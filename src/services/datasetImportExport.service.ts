import {
  db,
  DEFAULT_LOCAL_USER_ID,
  IMPORT_CHUNK_SIZE,
} from '@/src/database/index.ts';
import type {
  Category,
  CefrLevel,
  DifficultyLevel,
  ImportSummary,
  ImportValidationError,
  PartOfSpeech,
  TranslationVerificationStatus,
  UserDataExportPackage,
  VocabularyDatasetImportItem,
  VocabularyDatasetPackage,
  VocabularyNormalizedExportPackage,
  Word,
  WordExample,
  WordForm,
  WordMeaning,
} from '@/src/types/index.ts';
import {
  extractBanglaSearchTokens,
  extractEnglishSearchTokens,
  generateId,
  inspectVocabularyImportItem,
  isNonEmptyString,
  normalizeWordKey,
  toSlug,
  validateUserDataExportPackage,
  validateVocabularyDatasetPackage,
} from '@/src/utils/index.ts';

export interface ImportDatasetOptions {
  chunkSize?: number;
  duplicateStrategy?: 'skip' | 'merge';
  onProgress?: (processed: number, total: number) => void;
}

const CEFR_RANK: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

function sortCefrLevels(levels: readonly CefrLevel[]): CefrLevel[] {
  return Array.from(new Set(levels)).sort((a, b) => CEFR_RANK[a] - CEFR_RANK[b]);
}

function resolveWordCefrLevels(
  explicitPrimary: CefrLevel | undefined,
  explicitList: readonly CefrLevel[] | undefined,
  meanings: ReadonlyArray<{ cefrLevel?: CefrLevel }>
): CefrLevel[] {
  const collected: CefrLevel[] = [];
  if (explicitPrimary) {
    collected.push(explicitPrimary);
  }
  if (explicitList) {
    collected.push(...explicitList);
  }
  for (const m of meanings) {
    if (m.cefrLevel) {
      collected.push(m.cefrLevel);
    }
  }
  return sortCefrLevels(collected);
}

function inferDifficultyFromCefr(cefrLevel?: string): DifficultyLevel {
  switch (cefrLevel) {
    case 'A1':
      return 'beginner';
    case 'A2':
      return 'elementary';
    case 'B1':
      return 'intermediate';
    case 'B2':
      return 'upper_intermediate';
    case 'C1':
    case 'C2':
      return 'advanced';
    default:
      return 'intermediate';
  }
}

function deriveOverallVerificationStatus(
  explicitStatus: TranslationVerificationStatus | undefined,
  meanings: readonly WordMeaning[]
): TranslationVerificationStatus {
  if (meanings.length > 0 && meanings.every((m) => m.verificationStatus === 'verified')) {
    return 'verified';
  }
  if (meanings.some((m) => m.verificationStatus === 'needs_review')) {
    return 'needs_review';
  }
  if (meanings.some((m) => m.verificationStatus === 'draft')) {
    return 'draft';
  }
  return explicitStatus ?? 'needs_review';
}

function getNormalizedKeyForItem(item: VocabularyDatasetImportItem): string {
  if (isNonEmptyString(item.normalizedHeadword)) {
    return normalizeWordKey(item.normalizedHeadword);
  }
  return normalizeWordKey(item.headword);
}

function buildMeaningMatchKey(partOfSpeech: PartOfSpeech, contextNote?: string): string {
  return `${partOfSpeech}::${(contextNote ?? '').trim().toLowerCase()}`;
}

export async function importVocabularyDataset(
  payload: unknown,
  options: ImportDatasetOptions = {}
): Promise<ImportSummary> {
  if (!validateVocabularyDatasetPackage(payload)) {
    throw new Error('Invalid vocabulary dataset package format.');
  }

  const chunkSize = Math.max(1, options.chunkSize ?? IMPORT_CHUNK_SIZE);
  const duplicateStrategy = options.duplicateStrategy ?? 'skip';
  const now = Date.now();
  const summary: ImportSummary = {
    datasetId: payload.datasetId,
    processedWords: 0,
    insertedWords: 0,
    mergedWords: 0,
    skippedDuplicates: 0,
    insertedMeanings: 0,
    insertedExamples: 0,
    insertedForms: 0,
    insertedCategories: 0,
    errors: [],
  };

  const categoryIdBySlug = new Map<string, string>();
  const existingCategories = await db.categories.toArray();
  for (const category of existingCategories) {
    categoryIdBySlug.set(category.slug, category.id);
  }

  if (payload.categories && payload.categories.length > 0) {
    const newCategories: Category[] = [];
    for (const [index, input] of payload.categories.entries()) {
      const slug = toSlug(input.slug || input.name);
      if (!slug || categoryIdBySlug.has(slug)) {
        continue;
      }

      const id = generateId('cat');
      const parentId = input.parentSlug
        ? categoryIdBySlug.get(toSlug(input.parentSlug))
        : undefined;

      const category: Category = {
        id,
        slug,
        name: input.name.trim(),
        description: input.description.trim(),
        domain: input.domain,
        groupName: input.groupName,
        parentId,
        order: input.order ?? index,
        createdAt: now,
        updatedAt: now,
      };
      categoryIdBySlug.set(slug, id);
      newCategories.push(category);
    }

    if (newCategories.length > 0) {
      await db.categories.bulkPut(newCategories);
      summary.insertedCategories = newCategories.length;
    }
  }

  const totalWords = payload.words.length;

  for (let start = 0; start < totalWords; start += chunkSize) {
    const chunk = payload.words.slice(start, start + chunkSize);
    const validEntries: Array<{ index: number; item: VocabularyDatasetImportItem }> = [];
    const normalizedKeys: string[] = [];

    for (let i = 0; i < chunk.length; i += 1) {
      const globalIndex = start + i;
      const rawItem = chunk[i];
      const validation = inspectVocabularyImportItem(rawItem);

      if (!validation.valid) {
        const error: ImportValidationError = {
          index: globalIndex,
          headword:
            typeof rawItem === 'object' &&
            rawItem !== null &&
            'headword' in rawItem &&
            typeof (rawItem as { headword?: unknown }).headword === 'string'
              ? (rawItem as { headword: string }).headword
              : undefined,
          reason: validation.reason ?? 'Invalid vocabulary item.',
        };
        summary.errors.push(error);
        continue;
      }

      const validItem = rawItem as VocabularyDatasetImportItem;
      const normalized = getNormalizedKeyForItem(validItem);
      validEntries.push({ index: globalIndex, item: validItem });
      normalizedKeys.push(normalized);
    }

    if (validEntries.length > 0) {
      await db.transaction(
        'rw',
        db.words,
        db.meanings,
        db.examples,
        db.wordForms,
        async () => {
          const existingWords = await db.words
            .where('normalizedHeadword')
            .anyOf(normalizedKeys)
            .toArray();
          const existingWordByKey = new Map(existingWords.map((w) => [w.normalizedHeadword, w]));

          const existingWordIds = existingWords.map((w) => w.id);
          const existingMeaningsList =
            duplicateStrategy === 'merge' && existingWordIds.length > 0
              ? await db.meanings.where('wordId').anyOf(existingWordIds).toArray()
              : [];
          const existingExamplesList =
            duplicateStrategy === 'merge' && existingWordIds.length > 0
              ? await db.examples.where('wordId').anyOf(existingWordIds).toArray()
              : [];

          const existingMeaningsByWord = new Map<string, WordMeaning[]>();
          for (const m of existingMeaningsList) {
            const list = existingMeaningsByWord.get(m.wordId) ?? [];
            list.push(m);
            existingMeaningsByWord.set(m.wordId, list);
          }
          const existingExamplesByWord = new Map<string, WordExample[]>();
          for (const ex of existingExamplesList) {
            const list = existingExamplesByWord.get(ex.wordId) ?? [];
            list.push(ex);
            existingExamplesByWord.set(ex.wordId, list);
          }

          const wordsToInsert: Word[] = [];
          const wordsToUpdate: Word[] = [];
          const meaningsToInsert: WordMeaning[] = [];
          const meaningsToUpdate: WordMeaning[] = [];
          const examplesToInsert: WordExample[] = [];
          const formsToInsert: WordForm[] = [];

          for (const { item } of validEntries) {
            const normalizedHeadword = getNormalizedKeyForItem(item);
            const existingWord = existingWordByKey.get(normalizedHeadword);

            if (existingWord) {
              if (duplicateStrategy === 'skip') {
                summary.skippedDuplicates += 1;
                continue;
              }

              // Merge mode: preserve existing user-linked wordId and verified meanings,
              // while merging missing meanings/examples/CEFR levels/tags/categories.
              const wordId = existingWord.id;
              const currentMeanings = existingMeaningsByWord.get(wordId) ?? [];
              const currentExamples = existingExamplesByWord.get(wordId) ?? [];
              const existingMeaningKeys = new Set(
                currentMeanings.map((m) => buildMeaningMatchKey(m.partOfSpeech, m.contextNote))
              );
              const existingExampleTexts = new Set(
                currentExamples.map((e) => e.sentence.trim().toLowerCase())
              );

              let nextMeaningOrder = currentMeanings.length;
              let nextExampleOrder = currentExamples.length;
              let changedMeaningsOrTags = false;

              const updatedMeaningsForWord: WordMeaning[] = [...currentMeanings];

              for (const meaningInput of item.meanings) {
                const key = buildMeaningMatchKey(
                  meaningInput.partOfSpeech,
                  meaningInput.contextNote
                );
                const samePosWithoutContext = currentMeanings.find(
                  (m) =>
                    m.partOfSpeech === meaningInput.partOfSpeech &&
                    !m.contextNote &&
                    !meaningInput.contextNote
                );

                if (existingMeaningKeys.has(key) || samePosWithoutContext) {
                  const target =
                    currentMeanings.find(
                      (m) =>
                        buildMeaningMatchKey(m.partOfSpeech, m.contextNote) === key
                    ) ?? samePosWithoutContext;
                  if (target && meaningInput.cefrLevel && !target.cefrLevel) {
                    const updatedTarget: WordMeaning = {
                      ...target,
                      cefrLevel: meaningInput.cefrLevel,
                      updatedAt: now,
                    };
                    meaningsToUpdate.push(updatedTarget);
                    const idx = updatedMeaningsForWord.findIndex((m) => m.id === target.id);
                    if (idx !== -1) {
                      updatedMeaningsForWord[idx] = updatedTarget;
                    }
                    changedMeaningsOrTags = true;
                  }
                  continue;
                }

                existingMeaningKeys.add(key);
                const meaningId = generateId('mean');
                const cleanedBangla = meaningInput.banglaMeanings
                  .map((entry) => entry.trim())
                  .filter((entry) => entry.length > 0);
                const meaningStatus: TranslationVerificationStatus =
                  meaningInput.verificationStatus ?? item.verificationStatus ?? 'needs_review';

                const newMeaning: WordMeaning = {
                  id: meaningId,
                  wordId,
                  partOfSpeech: meaningInput.partOfSpeech,
                  cefrLevel: meaningInput.cefrLevel ?? item.cefrLevel,
                  definition: meaningInput.definition.trim(),
                  simpleDefinition: meaningInput.simpleDefinition?.trim(),
                  banglaMeanings: cleanedBangla,
                  primaryBanglaMeaning: cleanedBangla.join(', '),
                  contextNote: meaningInput.contextNote?.trim(),
                  synonyms: meaningInput.synonyms ?? [],
                  antonyms: meaningInput.antonyms ?? [],
                  register: meaningInput.register,
                  verificationStatus: meaningStatus,
                  order: nextMeaningOrder,
                  createdAt: now,
                  updatedAt: now,
                };
                nextMeaningOrder += 1;
                meaningsToInsert.push(newMeaning);
                updatedMeaningsForWord.push(newMeaning);
                changedMeaningsOrTags = true;

                meaningInput.examples?.forEach((exInput) => {
                  if (!isNonEmptyString(exInput.sentence)) {
                    return;
                  }
                  const trimmedSentence = exInput.sentence.trim();
                  if (existingExampleTexts.has(trimmedSentence.toLowerCase())) {
                    return;
                  }
                  existingExampleTexts.add(trimmedSentence.toLowerCase());
                  examplesToInsert.push({
                    id: generateId('ex'),
                    wordId,
                    meaningId,
                    sentence: trimmedSentence,
                    banglaTranslation: exInput.banglaTranslation?.trim(),
                    translationOrNote:
                      exInput.translationOrNote?.trim() ?? exInput.banglaTranslation?.trim(),
                    context: exInput.context?.trim(),
                    source: exInput.source?.trim(),
                    order: nextExampleOrder,
                    createdAt: now,
                  });
                  nextExampleOrder += 1;
                });
              }

              const newCatIds = (item.categorySlugs ?? [])
                .map((slug) => categoryIdBySlug.get(toSlug(slug)))
                .filter((id): id is string => Boolean(id));
              const mergedCategoryIds = Array.from(
                new Set([...existingWord.categoryIds, ...newCatIds])
              );
              const mergedTags = Array.from(
                new Set([...existingWord.tags, ...(item.tags ?? [])])
              );
              const mergedCefrLevels = resolveWordCefrLevels(
                existingWord.cefrLevel ?? item.cefrLevel,
                [...(existingWord.cefrLevels ?? []), ...(item.cefrLevels ?? [])],
                updatedMeaningsForWord
              );
              const mergedPos = Array.from(
                new Set([
                  ...existingWord.partsOfSpeech,
                  ...updatedMeaningsForWord.map((m) => m.partOfSpeech),
                ])
              );

              if (
                changedMeaningsOrTags ||
                mergedCategoryIds.length !== existingWord.categoryIds.length ||
                mergedTags.length !== existingWord.tags.length ||
                mergedCefrLevels.length !== (existingWord.cefrLevels?.length ?? 0)
              ) {
                const allBangla = updatedMeaningsForWord.flatMap((m) => m.banglaMeanings);
                const uniquePrimaryBangla = Array.from(new Set(allBangla));
                const nextCefr = mergedCefrLevels[0] ?? existingWord.cefrLevel ?? item.cefrLevel;

                const updatedWord: Word = {
                  ...existingWord,
                  primaryBanglaMeaning:
                    uniquePrimaryBangla.slice(0, 4).join(', ') ||
                    existingWord.primaryBanglaMeaning,
                  banglaTokens: extractBanglaSearchTokens(allBangla),
                  searchTokens: extractEnglishSearchTokens(existingWord.headword, mergedTags),
                  partsOfSpeech: mergedPos,
                  cefrLevel: nextCefr,
                  cefrLevels: mergedCefrLevels,
                  categoryIds: mergedCategoryIds,
                  tags: mergedTags,
                  sourceName:
                    existingWord.sourceName &&
                    item.sourceName &&
                    !existingWord.sourceName.includes(item.sourceName.trim())
                      ? `${existingWord.sourceName} · ${item.sourceName.trim()}`
                      : existingWord.sourceName ?? item.sourceName?.trim() ?? payload.sourceName?.trim(),
                  verificationStatus: deriveOverallVerificationStatus(
                    undefined,
                    updatedMeaningsForWord
                  ),
                  updatedAt: now,
                };
                existingWordByKey.set(normalizedHeadword, updatedWord);
                existingMeaningsByWord.set(wordId, updatedMeaningsForWord);
                wordsToUpdate.push(updatedWord);
                summary.mergedWords = (summary.mergedWords ?? 0) + 1;
              } else {
                summary.skippedDuplicates += 1;
              }
              continue;
            }

            const wordId = item.id?.trim() || generateId('word');
            const categoryIds = (item.categorySlugs ?? [])
              .map((slug) => categoryIdBySlug.get(toSlug(slug)))
              .filter((id): id is string => Boolean(id));

            let exampleOrder = 0;
            const wordMeanings: WordMeaning[] = [];
            const allBanglaStrings: string[] = [];
            const posSet = new Set<PartOfSpeech>();

            item.meanings.forEach((meaningInput, meaningOrder) => {
              const meaningId = generateId('mean');
              const cleanedBangla = meaningInput.banglaMeanings
                .map((entry) => entry.trim())
                .filter((entry) => entry.length > 0);
              const primaryBangla = cleanedBangla.join(', ');
              const meaningStatus: TranslationVerificationStatus =
                meaningInput.verificationStatus ?? item.verificationStatus ?? 'needs_review';

              allBanglaStrings.push(...cleanedBangla);
              posSet.add(meaningInput.partOfSpeech);

              const meaningRecord: WordMeaning = {
                id: meaningId,
                wordId,
                partOfSpeech: meaningInput.partOfSpeech,
                cefrLevel: meaningInput.cefrLevel ?? item.cefrLevel,
                definition: meaningInput.definition.trim(),
                simpleDefinition: meaningInput.simpleDefinition?.trim(),
                banglaMeanings: cleanedBangla,
                primaryBanglaMeaning: primaryBangla,
                contextNote: meaningInput.contextNote?.trim(),
                synonyms: meaningInput.synonyms ?? [],
                antonyms: meaningInput.antonyms ?? [],
                register: meaningInput.register,
                verificationStatus: meaningStatus,
                order: meaningOrder,
                createdAt: now,
                updatedAt: now,
              };

              wordMeanings.push(meaningRecord);
              meaningsToInsert.push(meaningRecord);

              meaningInput.examples?.forEach((exInput) => {
                if (!isNonEmptyString(exInput.sentence)) {
                  return;
                }
                examplesToInsert.push({
                  id: generateId('ex'),
                  wordId,
                  meaningId,
                  sentence: exInput.sentence.trim(),
                  banglaTranslation: exInput.banglaTranslation?.trim(),
                  translationOrNote:
                    exInput.translationOrNote?.trim() ?? exInput.banglaTranslation?.trim(),
                  context: exInput.context?.trim(),
                  source: exInput.source?.trim(),
                  order: exampleOrder,
                  createdAt: now,
                });
                exampleOrder += 1;
              });
            });

            item.examples?.forEach((exInput) => {
              if (!isNonEmptyString(exInput.sentence)) {
                return;
              }
              examplesToInsert.push({
                id: generateId('ex'),
                wordId,
                sentence: exInput.sentence.trim(),
                banglaTranslation: exInput.banglaTranslation?.trim(),
                translationOrNote:
                  exInput.translationOrNote?.trim() ?? exInput.banglaTranslation?.trim(),
                context: exInput.context?.trim(),
                source: exInput.source?.trim(),
                order: exampleOrder,
                createdAt: now,
              });
              exampleOrder += 1;
            });

            item.forms?.forEach((formInput) => {
              if (!isNonEmptyString(formInput.form)) {
                return;
              }
              formsToInsert.push({
                id: generateId('form'),
                wordId,
                form: formInput.form.trim(),
                normalizedForm: normalizeWordKey(formInput.form),
                formType: formInput.formType,
                phonetic: formInput.phonetic?.trim(),
                notes: formInput.notes?.trim(),
              });
            });

            const uniquePrimaryBangla = Array.from(
              new Set(wordMeanings.flatMap((m) => m.banglaMeanings))
            );
            const banglaSummary = uniquePrimaryBangla.slice(0, 4).join(', ');
            const banglaTokens = extractBanglaSearchTokens(allBanglaStrings);
            const cefrLevels = resolveWordCefrLevels(
              item.cefrLevel,
              item.cefrLevels,
              wordMeanings
            );
            const primaryCefr = item.cefrLevel ?? cefrLevels[0];

            const newWord: Word = {
              id: wordId,
              headword: item.headword.trim(),
              normalizedHeadword,
              searchTokens: extractEnglishSearchTokens(item.headword, item.tags ?? []),
              primaryBanglaMeaning: banglaSummary,
              banglaTokens,
              partsOfSpeech: Array.from(posSet),
              pronunciation: item.pronunciation?.trim(),
              phoneticUk: item.phoneticUk?.trim(),
              phoneticUs: item.phoneticUs?.trim(),
              audioUkUrl: item.audioUkUrl?.trim(),
              audioUsUrl: item.audioUsUrl?.trim(),
              difficulty: item.difficulty ?? inferDifficultyFromCefr(primaryCefr),
              cefrLevel: primaryCefr,
              cefrLevels,
              frequencyRank: item.frequencyRank,
              categoryIds,
              tags: item.tags ?? [],
              sourceDatasetId: payload.datasetId,
              sourceName: item.sourceName?.trim() ?? payload.sourceName?.trim(),
              sourceLicense: item.sourceLicense?.trim() ?? payload.sourceLicense?.trim(),
              verificationStatus: deriveOverallVerificationStatus(
                item.verificationStatus,
                wordMeanings
              ),
              createdAt: now,
              updatedAt: now,
            };

            existingWordByKey.set(normalizedHeadword, newWord);
            wordsToInsert.push(newWord);
          }

          if (wordsToInsert.length > 0) {
            await db.words.bulkAdd(wordsToInsert);
            summary.insertedWords += wordsToInsert.length;
          }
          if (wordsToUpdate.length > 0) {
            await db.words.bulkPut(wordsToUpdate);
          }
          if (meaningsToInsert.length > 0) {
            await db.meanings.bulkAdd(meaningsToInsert);
            summary.insertedMeanings += meaningsToInsert.length;
          }
          if (meaningsToUpdate.length > 0) {
            await db.meanings.bulkPut(meaningsToUpdate);
          }
          if (examplesToInsert.length > 0) {
            await db.examples.bulkAdd(examplesToInsert);
            summary.insertedExamples += examplesToInsert.length;
          }
          if (formsToInsert.length > 0) {
            await db.wordForms.bulkAdd(formsToInsert);
            summary.insertedForms += formsToInsert.length;
          }
        }
      );
    }

    summary.processedWords = Math.min(start + chunk.length, totalWords);
    options.onProgress?.(summary.processedWords, totalWords);
  }

  return summary;
}

export async function exportVocabularyDataset(): Promise<VocabularyNormalizedExportPackage> {
  const [categories, words, meanings, examples, wordForms] = await Promise.all([
    db.categories.toArray(),
    db.words.toArray(),
    db.meanings.toArray(),
    db.examples.toArray(),
    db.wordForms.toArray(),
  ]);

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    categories,
    words,
    meanings,
    examples,
    wordForms,
  };
}

/**
 * Exports local vocabulary as a clean, re-importable VocabularyDatasetPackage.
 */
export async function exportVocabularyAsPackage(): Promise<VocabularyDatasetPackage> {
  const [categories, words, meanings, examples, wordForms] = await Promise.all([
    db.categories.toArray(),
    db.words.orderBy('normalizedHeadword').toArray(),
    db.meanings.toArray(),
    db.examples.toArray(),
    db.wordForms.toArray(),
  ]);

  const categorySlugById = new Map(categories.map((c) => [c.id, c.slug]));
  const meaningsByWord = new Map<string, WordMeaning[]>();
  const examplesByWord = new Map<string, WordExample[]>();
  const examplesByMeaning = new Map<string, WordExample[]>();
  const formsByWord = new Map<string, WordForm[]>();

  for (const m of meanings) {
    const list = meaningsByWord.get(m.wordId) ?? [];
    list.push(m);
    meaningsByWord.set(m.wordId, list);
  }
  for (const ex of examples) {
    if (ex.meaningId) {
      const list = examplesByMeaning.get(ex.meaningId) ?? [];
      list.push(ex);
      examplesByMeaning.set(ex.meaningId, list);
    } else {
      const list = examplesByWord.get(ex.wordId) ?? [];
      list.push(ex);
      examplesByWord.set(ex.wordId, list);
    }
  }
  for (const f of wordForms) {
    const list = formsByWord.get(f.wordId) ?? [];
    list.push(f);
    formsByWord.set(f.wordId, list);
  }

  const exportItems: VocabularyDatasetImportItem[] = words.map((word) => {
    const wordMeanings = (meaningsByWord.get(word.id) ?? []).sort((a, b) => a.order - b.order);
    const generalExamples = (examplesByWord.get(word.id) ?? []).sort((a, b) => a.order - b.order);
    const forms = formsByWord.get(word.id) ?? [];

    return {
      id: word.id,
      headword: word.headword,
      normalizedHeadword:
        word.normalizedHeadword !== normalizeWordKey(word.headword)
          ? word.normalizedHeadword
          : undefined,
      pronunciation: word.pronunciation,
      phoneticUk: word.phoneticUk,
      phoneticUs: word.phoneticUs,
      difficulty: word.difficulty,
      cefrLevel: word.cefrLevel,
      cefrLevels: word.cefrLevels,
      frequencyRank: word.frequencyRank,
      categorySlugs: word.categoryIds
        .map((id) => categorySlugById.get(id))
        .filter((slug): slug is string => Boolean(slug)),
      tags: word.tags,
      sourceName: word.sourceName,
      sourceLicense: word.sourceLicense,
      verificationStatus: word.verificationStatus,
      meanings: wordMeanings.map((meaning) => ({
        partOfSpeech: meaning.partOfSpeech,
        cefrLevel: meaning.cefrLevel,
        definition: meaning.definition,
        simpleDefinition: meaning.simpleDefinition,
        banglaMeanings: meaning.banglaMeanings,
        contextNote: meaning.contextNote,
        synonyms: meaning.synonyms,
        antonyms: meaning.antonyms,
        register: meaning.register,
        verificationStatus: meaning.verificationStatus,
        examples: (examplesByMeaning.get(meaning.id) ?? [])
          .sort((a, b) => a.order - b.order)
          .map((ex) => ({
            sentence: ex.sentence,
            banglaTranslation: ex.banglaTranslation,
            context: ex.context,
            source: ex.source,
          })),
      })),
      examples: generalExamples.map((ex) => ({
        sentence: ex.sentence,
        banglaTranslation: ex.banglaTranslation,
        context: ex.context,
        source: ex.source,
      })),
      forms: forms.map((form) => ({
        form: form.form,
        formType: form.formType,
        phonetic: form.phonetic,
        notes: form.notes,
      })),
    };
  });

  return {
    schemaVersion: 1,
    datasetId: 'orvy-vocabulary-export',
    name: 'ORVY Vocabulary Export',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    categories: categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      description: c.description,
      domain: c.domain,
      groupName: c.groupName,
      order: c.order,
    })),
    words: exportItems,
  };
}

export async function exportUserData(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<UserDataExportPackage> {
  const [
    favorites,
    userProgress,
    mistakes,
    notebook,
    revision,
    practiceHistory,
    settings,
    dailyActivities,
    moduleAccess,
    recentWords,
    dailyCourseProgress,
    legacyDailyCourseProgress,
  ] = await Promise.all([
    db.favorites.where('userId').equals(userId).toArray(),
    db.userProgress.where('userId').equals(userId).toArray(),
    db.mistakes.where('userId').equals(userId).toArray(),
    db.notebook.where('userId').equals(userId).toArray(),
    db.revision.where('userId').equals(userId).toArray(),
    db.practiceHistory.where('userId').equals(userId).toArray(),
    db.settings.where('userId').equals(userId).toArray(),
    db.dailyActivities.where('userId').equals(userId).toArray(),
    db.moduleAccess.where('userId').equals(userId).toArray(),
    db.recentWords.where('userId').equals(userId).toArray(),
    db.dailyCourseProgress.where('userId').equals(userId).toArray(),
    db.legacyDailyCourseProgress.where('userId').equals(userId).toArray(),
  ]);

  return {
    schemaVersion: 1,
    userId,
    exportedAt: new Date().toISOString(),
    favorites,
    userProgress,
    mistakes,
    notebook,
    revision,
    practiceHistory,
    settings,
    dailyActivities,
    moduleAccess,
    recentWords,
    dailyCourseProgress,
    legacyDailyCourseProgress,
  };
}

export interface ImportUserDataOptions {
  mode?: 'merge' | 'replace';
  targetUserId?: string;
}

export async function importUserData(
  payload: unknown,
  options: ImportUserDataOptions = {}
): Promise<{ importedRecords: number; skippedExisting: number }> {
  if (!validateUserDataExportPackage(payload)) {
    throw new Error('Invalid personal user data backup format.');
  }

  const mode = options.mode ?? 'merge';
  const sourceUserId = payload.userId;
  const targetUserId = options.targetUserId ?? sourceUserId ?? DEFAULT_LOCAL_USER_ID;

  if (typeof targetUserId !== 'string' || targetUserId.trim().length === 0) {
    throw new Error('Invalid target user identifier for backup import.');
  }

  let importedRecords = 0;
  let skippedExisting = 0;

  function sanitizeScopedRows<T extends { id: string; userId?: string }>(
    rows: readonly T[] | undefined,
    collectionName: string
  ): T[] {
    if (!rows || rows.length === 0) {
      return [];
    }

    const sanitized: T[] = [];
    for (const row of rows) {
      if (row.userId !== undefined && row.userId !== sourceUserId) {
        throw new Error(
          `Backup validation failed: mixed userId detected in "${collectionName}".`
        );
      }
      sanitized.push({
        ...row,
        userId: targetUserId,
      });
    }
    return sanitized;
  }

  async function writeCollection<T extends { id: string; userId?: string }>(
    table: import('dexie').Table<T, string>,
    rows: readonly T[]
  ): Promise<void> {
    if (rows.length === 0) {
      return;
    }

    if (mode === 'replace') {
      const existingRows = await table.bulkGet(rows.map((r) => r.id));
      for (const item of existingRows) {
        if (item && item.userId !== undefined && item.userId !== targetUserId) {
          throw new Error(
            `Backup import aborted: record ID "${item.id}" belongs to another user in "${table.name}".`
          );
        }
      }
      await table.bulkPut([...rows]);
      importedRecords += rows.length;
      return;
    }

    // Safe merge mode: never overwrite existing records, and never steal another user's ID
    const found = await table.bulkGet(rows.map((r) => r.id));
    const existingIds = new Set<string>();
    for (const item of found) {
      if (item) {
        existingIds.add(item.id);
      }
    }
    const newOnly = rows.filter((r) => !existingIds.has(r.id));
    skippedExisting += rows.length - newOnly.length;

    if (newOnly.length > 0) {
      await table.bulkPut(newOnly);
      importedRecords += newOnly.length;
    }
  }

  // Validate all collections before starting the write transaction
  const scopedFavorites = sanitizeScopedRows(payload.favorites, 'favorites');
  const scopedUserProgress = sanitizeScopedRows(payload.userProgress, 'userProgress');
  const scopedMistakes = sanitizeScopedRows(payload.mistakes, 'mistakes');
  const scopedNotebook = sanitizeScopedRows(payload.notebook, 'notebook');
  const scopedRevision = sanitizeScopedRows(payload.revision, 'revision');
  const scopedPracticeHistory = sanitizeScopedRows(payload.practiceHistory, 'practiceHistory');
  const scopedSettings = sanitizeScopedRows(payload.settings, 'settings');
  const scopedDailyActivities = sanitizeScopedRows(payload.dailyActivities, 'dailyActivities');
  const scopedModuleAccess = sanitizeScopedRows(payload.moduleAccess, 'moduleAccess');
  const scopedRecentWords = sanitizeScopedRows(payload.recentWords, 'recentWords');
  const scopedDailyCourseProgress = sanitizeScopedRows(
    payload.dailyCourseProgress,
    'dailyCourseProgress'
  );
  const scopedLegacyDailyCourseProgress = sanitizeScopedRows(
    payload.legacyDailyCourseProgress,
    'legacyDailyCourseProgress'
  );

  await db.transaction(
    'rw',
    [
      db.favorites,
      db.userProgress,
      db.mistakes,
      db.notebook,
      db.revision,
      db.practiceHistory,
      db.settings,
      db.dailyActivities,
      db.moduleAccess,
      db.recentWords,
      db.dailyCourseProgress,
      db.legacyDailyCourseProgress,
    ],
    async () => {
      if (mode === 'replace') {
        await Promise.all([
          db.favorites.where('userId').equals(targetUserId).delete(),
          db.userProgress.where('userId').equals(targetUserId).delete(),
          db.mistakes.where('userId').equals(targetUserId).delete(),
          db.notebook.where('userId').equals(targetUserId).delete(),
          db.revision.where('userId').equals(targetUserId).delete(),
          db.practiceHistory.where('userId').equals(targetUserId).delete(),
          db.settings.where('userId').equals(targetUserId).delete(),
          db.dailyActivities.where('userId').equals(targetUserId).delete(),
          db.moduleAccess.where('userId').equals(targetUserId).delete(),
          db.recentWords.where('userId').equals(targetUserId).delete(),
          db.dailyCourseProgress.where('userId').equals(targetUserId).delete(),
          db.legacyDailyCourseProgress.where('userId').equals(targetUserId).delete(),
        ]);
      }

      await writeCollection(db.favorites, scopedFavorites);
      await writeCollection(db.userProgress, scopedUserProgress);
      await writeCollection(db.mistakes, scopedMistakes);
      await writeCollection(db.notebook, scopedNotebook);
      await writeCollection(db.revision, scopedRevision);
      await writeCollection(db.practiceHistory, scopedPracticeHistory);
      await writeCollection(db.settings, scopedSettings);
      await writeCollection(db.dailyActivities, scopedDailyActivities);
      await writeCollection(db.moduleAccess, scopedModuleAccess);
      await writeCollection(db.recentWords, scopedRecentWords);
      await writeCollection(db.dailyCourseProgress, scopedDailyCourseProgress);
      await writeCollection(db.legacyDailyCourseProgress, scopedLegacyDailyCourseProgress);
    }
  );

  return { importedRecords, skippedExisting };
}

