import {
  READING_CATEGORY_BY_SLUG,
  READING_DATASET_CHUNKS,
} from '@/src/data/reading/registry.ts';
import { db, IMPORT_CHUNK_SIZE } from '@/src/database/index.ts';
import type {
  DifficultyLevel,
  ReadingDatasetPackage,
  ReadingImportSummary,
  ReadingImportValidationError,
  ReadingPassage,
  ReadingPassageImportItem,
  ReadingQuestionType,
} from '@/src/types/index.ts';
import { isNonEmptyString, isRecord, normalizeWordKey } from '@/src/utils/index.ts';

const VALID_DIFFICULTIES = new Set<DifficultyLevel>([
  'beginner',
  'elementary',
  'intermediate',
  'upper_intermediate',
  'advanced',
]);

const VALID_QUESTION_TYPES = new Set<ReadingQuestionType>([
  'mcq',
  'true_false',
  'fill_blank',
  'short_answer',
  'find_meaning',
  'sentence_understanding',
]);

const OPTION_REQUIRED_TYPES = new Set<ReadingQuestionType>([
  'mcq',
  'true_false',
  'find_meaning',
  'sentence_understanding',
]);

export interface ReadingItemValidationResult {
  valid: boolean;
  reason?: string;
}

export function validateReadingDatasetPackage(
  payload: unknown
): payload is ReadingDatasetPackage {
  if (!isRecord(payload)) {
    return false;
  }

  return (
    payload.schemaVersion === 1 &&
    isNonEmptyString(payload.datasetId) &&
    isNonEmptyString(payload.name) &&
    isNonEmptyString(payload.version) &&
    Array.isArray(payload.passages)
  );
}

export function inspectReadingPassageImportItem(
  item: unknown
): ReadingItemValidationResult {
  if (!isRecord(item)) {
    return { valid: false, reason: 'Passage record is not a valid JSON object.' };
  }

  if (!isNonEmptyString(item.id)) {
    return { valid: false, reason: 'Missing unique passage id.' };
  }

  if (!isNonEmptyString(item.title)) {
    return { valid: false, reason: 'Missing English passage title.' };
  }

  if (!isNonEmptyString(item.banglaTitle)) {
    return { valid: false, reason: 'Missing Bangla passage title.' };
  }

  if (
    typeof item.categorySlug !== 'string' ||
    !(item.categorySlug in READING_CATEGORY_BY_SLUG)
  ) {
    return { valid: false, reason: 'Invalid or unsupported reading categorySlug.' };
  }

  if (
    typeof item.difficulty !== 'string' ||
    !VALID_DIFFICULTIES.has(item.difficulty as DifficultyLevel)
  ) {
    return { valid: false, reason: 'Invalid reading difficulty level.' };
  }

  if (
    typeof item.estimatedMinutes !== 'number' ||
    !Number.isFinite(item.estimatedMinutes) ||
    item.estimatedMinutes <= 0
  ) {
    return { valid: false, reason: 'estimatedMinutes must be a positive number.' };
  }

  if (!Array.isArray(item.paragraphs) || item.paragraphs.length === 0) {
    return { valid: false, reason: 'Passage must contain at least one paragraph.' };
  }

  for (let i = 0; i < item.paragraphs.length; i += 1) {
    const paragraph = item.paragraphs[i];
    if (!isRecord(paragraph)) {
      return { valid: false, reason: `Paragraph #${i + 1} is not a valid object.` };
    }
    if (!isNonEmptyString(paragraph.english)) {
      return { valid: false, reason: `Paragraph #${i + 1} is missing English text.` };
    }
    if (!isNonEmptyString(paragraph.bangla)) {
      return { valid: false, reason: `Paragraph #${i + 1} is missing Bangla translation.` };
    }
  }

  if (!Array.isArray(item.importantVocabulary)) {
    return { valid: false, reason: 'importantVocabulary must be an array.' };
  }

  for (let i = 0; i < item.importantVocabulary.length; i += 1) {
    const vocab = item.importantVocabulary[i];
    if (!isRecord(vocab)) {
      return { valid: false, reason: `Vocabulary item #${i + 1} is not an object.` };
    }
    if (!isNonEmptyString(vocab.word)) {
      return { valid: false, reason: `Vocabulary item #${i + 1} is missing word.` };
    }
    if (!isNonEmptyString(vocab.banglaMeaning)) {
      return {
        valid: false,
        reason: `Vocabulary item #${i + 1} (${vocab.word}) is missing Bangla meaning.`,
      };
    }
    if (!isNonEmptyString(vocab.banglaPronunciation)) {
      return {
        valid: false,
        reason: `Vocabulary item #${i + 1} (${vocab.word}) is missing Bangla pronunciation.`,
      };
    }
  }

  if (!Array.isArray(item.comprehensionQuestions) || item.comprehensionQuestions.length === 0) {
    return {
      valid: false,
      reason: 'Passage must include at least one comprehension question.',
    };
  }

  for (let i = 0; i < item.comprehensionQuestions.length; i += 1) {
    const question = item.comprehensionQuestions[i];
    if (!isRecord(question)) {
      return { valid: false, reason: `Question #${i + 1} is not a valid object.` };
    }
    if (!isNonEmptyString(question.id)) {
      return { valid: false, reason: `Question #${i + 1} is missing id.` };
    }
    if (
      typeof question.type !== 'string' ||
      !VALID_QUESTION_TYPES.has(question.type as ReadingQuestionType)
    ) {
      return { valid: false, reason: `Question #${i + 1} has unsupported type.` };
    }
    if (!isNonEmptyString(question.prompt)) {
      return { valid: false, reason: `Question #${i + 1} is missing prompt.` };
    }
    if (!isNonEmptyString(question.correctAnswer)) {
      return { valid: false, reason: `Question #${i + 1} is missing correctAnswer.` };
    }
    if (!isNonEmptyString(question.explanationBangla)) {
      return {
        valid: false,
        reason: `Question #${i + 1} is missing explanationBangla.`,
      };
    }
    if (OPTION_REQUIRED_TYPES.has(question.type as ReadingQuestionType)) {
      if (!Array.isArray(question.options) || question.options.length < 2) {
        return {
          valid: false,
          reason: `Question #${i + 1} requires at least two answer options.`,
        };
      }
    }
  }

  if (!isNonEmptyString(item.writingPrompt)) {
    return { valid: false, reason: 'Passage is missing writingPrompt.' };
  }

  return { valid: true };
}

function toReadingPassageRecord(
  item: ReadingPassageImportItem,
  datasetId: string,
  now: number
): ReadingPassage {
  return {
    id: item.id.trim(),
    title: item.title.trim(),
    banglaTitle: item.banglaTitle.trim(),
    titleNormalized: normalizeWordKey(item.title),
    categorySlug: item.categorySlug,
    difficulty: item.difficulty,
    cefrLevel: item.cefrLevel,
    estimatedMinutes: Math.max(1, Math.round(item.estimatedMinutes)),
    summaryEnglish: item.summaryEnglish?.trim(),
    summaryBangla: item.summaryBangla?.trim(),
    paragraphs: item.paragraphs.map((p, index) => ({
      id: p.id?.trim() || `p${index + 1}`,
      order: p.order ?? index + 1,
      english: p.english.trim(),
      bangla: p.bangla.trim(),
    })),
    importantVocabulary: item.importantVocabulary.map((v) => ({
      word: v.word.trim(),
      partOfSpeech: v.partOfSpeech,
      banglaMeaning: v.banglaMeaning.trim(),
      banglaPronunciation: v.banglaPronunciation.trim(),
      contextNote: v.contextNote?.trim(),
    })),
    comprehensionQuestions: item.comprehensionQuestions.map((q) => ({
      ...q,
      id: q.id.trim(),
      prompt: q.prompt.trim(),
      promptBangla: q.promptBangla?.trim(),
      options: q.options?.map((opt) => opt.trim()),
      correctAnswer: q.correctAnswer.trim(),
      acceptableAnswers: q.acceptableAnswers?.map((ans) => ans.trim()),
      keywords: q.keywords?.map((kw) => kw.trim()),
      explanationBangla: q.explanationBangla.trim(),
      explanationEnglish: q.explanationEnglish?.trim(),
    })),
    writingPrompt: item.writingPrompt.trim(),
    writingPromptBangla: item.writingPromptBangla?.trim(),
    writingGuidanceBangla: item.writingGuidanceBangla?.trim(),
    tags: Array.from(
      new Set((item.tags ?? []).map((tag) => tag.trim().toLowerCase()).filter(Boolean))
    ),
    sourceDatasetId: datasetId,
    createdAt: now,
    updatedAt: now,
  };
}

export interface ImportReadingDatasetOptions {
  chunkSize?: number;
  onProgress?: (processed: number, total: number) => void;
}

export async function importReadingDataset(
  payload: unknown,
  options: ImportReadingDatasetOptions = {}
): Promise<ReadingImportSummary> {
  if (!validateReadingDatasetPackage(payload)) {
    throw new Error('Invalid reading dataset package format.');
  }

  const chunkSize = Math.max(1, Math.min(IMPORT_CHUNK_SIZE, options.chunkSize ?? 50));
  const now = Date.now();
  const seenPayloadIds = new Set<string>();

  const summary: ReadingImportSummary = {
    datasetId: payload.datasetId.trim(),
    processedPassages: 0,
    insertedPassages: 0,
    skippedDuplicates: 0,
    errors: [],
  };

  const totalPassages = payload.passages.length;

  for (let start = 0; start < totalPassages; start += chunkSize) {
    const chunk = payload.passages.slice(start, start + chunkSize);
    const candidateItems: ReadingPassageImportItem[] = [];

    for (let i = 0; i < chunk.length; i += 1) {
      const globalIndex = start + i;
      const rawItem = chunk[i];
      const check = inspectReadingPassageImportItem(rawItem);

      if (!check.valid) {
        const error: ReadingImportValidationError = {
          index: globalIndex,
          passageId:
            isRecord(rawItem) && typeof rawItem.id === 'string' ? rawItem.id : undefined,
          reason: check.reason ?? 'Invalid reading passage record.',
        };
        summary.errors.push(error);
        continue;
      }

      const validItem = rawItem as ReadingPassageImportItem;
      const cleanId = validItem.id.trim();

      if (seenPayloadIds.has(cleanId)) {
        summary.skippedDuplicates += 1;
        continue;
      }
      seenPayloadIds.add(cleanId);
      candidateItems.push(validItem);
    }

    if (candidateItems.length > 0) {
      await db.transaction('rw', db.readingPassages, async () => {
        const candidateIds = candidateItems.map((item) => item.id.trim());
        const existingRecords = await db.readingPassages
          .where('id')
          .anyOf(candidateIds)
          .toArray();
        const existingIdSet = new Set(existingRecords.map((record) => record.id));

        const toInsert: ReadingPassage[] = [];
        for (const item of candidateItems) {
          const cleanId = item.id.trim();
          if (existingIdSet.has(cleanId)) {
            summary.skippedDuplicates += 1;
            continue;
          }
          existingIdSet.add(cleanId);
          toInsert.push(toReadingPassageRecord(item, summary.datasetId, now));
        }

        if (toInsert.length > 0) {
          await db.readingPassages.bulkAdd(toInsert);
          summary.insertedPassages += toInsert.length;
        }
      });
    }

    summary.processedPassages = Math.min(start + chunk.length, totalPassages);
    options.onProgress?.(summary.processedPassages, totalPassages);
  }

  return summary;
}

export async function exportReadingDatasetAsPackage(): Promise<ReadingDatasetPackage> {
  const passages = await db.readingPassages.orderBy('categorySlug').toArray();

  return {
    schemaVersion: 1,
    datasetId: 'orvy-reading-export',
    name: 'ORVY Reading Passages Export',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    passages: passages.map((passage) => ({
      id: passage.id,
      title: passage.title,
      banglaTitle: passage.banglaTitle,
      categorySlug: passage.categorySlug,
      difficulty: passage.difficulty,
      cefrLevel: passage.cefrLevel,
      estimatedMinutes: passage.estimatedMinutes,
      summaryEnglish: passage.summaryEnglish,
      summaryBangla: passage.summaryBangla,
      paragraphs: passage.paragraphs,
      importantVocabulary: passage.importantVocabulary,
      comprehensionQuestions: passage.comprehensionQuestions,
      writingPrompt: passage.writingPrompt,
      writingPromptBangla: passage.writingPromptBangla,
      writingGuidanceBangla: passage.writingGuidanceBangla,
      tags: passage.tags,
    })),
  };
}

let activeReadingSeedPromise: Promise<void> | null = null;

export async function ensureReadingLibrarySeeded(): Promise<void> {
  if (activeReadingSeedPromise) {
    return activeReadingSeedPromise;
  }

  activeReadingSeedPromise = (async () => {
    const existingCount = await db.readingPassages.count();
    if (existingCount >= 12) {
      return;
    }

    for (const descriptor of READING_DATASET_CHUNKS) {
      const chunkPackage = await descriptor.loader();
      await importReadingDataset(chunkPackage);
    }
  })();

  try {
    await activeReadingSeedPromise;
  } finally {
    activeReadingSeedPromise = null;
  }
}
