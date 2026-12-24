import {
  ALL_TECHNICAL_CATEGORIES,
  loadTechnicalEnglishCategories,
  loadTechnicalEnglishDataset,
  TECHNICAL_BATCH_CHUNKS,
} from '@/src/data/technical-english/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { importVocabularyDataset } from '@/src/services/index.ts';
import type {
  DifficultyLevel,
  MasteryLevel,
  PaginatedResult,
  VocabularyDatasetImportItem,
  Word,
  WordExample,
  WordMeaning,
} from '@/src/types/index.ts';
import {
  generateId,
  normalizeWordKey,
  toSlug,
} from '@/src/utils/index.ts';

const TECHNICAL_SEED_CHECKPOINT_KEY = 'orvy_technical_english_seed_v2';

interface TechnicalSeedCheckpoint {
  version: 2;
  coreSeeded: boolean;
  completedBatchIds: string[];
}

function readSeedCheckpoint(): TechnicalSeedCheckpoint {
  if (typeof window === 'undefined') {
    return { version: 2, coreSeeded: false, completedBatchIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(TECHNICAL_SEED_CHECKPOINT_KEY);
    if (!raw) return { version: 2, coreSeeded: false, completedBatchIds: [] };
    const parsed = JSON.parse(raw) as Partial<TechnicalSeedCheckpoint>;
    if (parsed.version !== 2) {
      return { version: 2, coreSeeded: false, completedBatchIds: [] };
    }
    return {
      version: 2,
      coreSeeded: Boolean(parsed.coreSeeded),
      completedBatchIds: Array.isArray(parsed.completedBatchIds) ? parsed.completedBatchIds : [],
    };
  } catch {
    return { version: 2, coreSeeded: false, completedBatchIds: [] };
  }
}

function writeSeedCheckpoint(checkpoint: TechnicalSeedCheckpoint): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TECHNICAL_SEED_CHECKPOINT_KEY, JSON.stringify(checkpoint));
  } catch {
    // Ignore storage quota issues
  }
}

let technicalSeedPromise: Promise<void> | null = null;

export async function ensureTechnicalDatasetSeeded(): Promise<void> {
  if (technicalSeedPromise) {
    return technicalSeedPromise;
  }

  technicalSeedPromise = (async () => {
    await db.open();

    let checkpoint = readSeedCheckpoint();
    const hasAnyWords = (await db.words.limit(1).count()) > 0;

    if (!hasAnyWords) {
      checkpoint = { version: 2, coreSeeded: false, completedBatchIds: [] };
      writeSeedCheckpoint(checkpoint);
    }

    const completedSet = new Set(checkpoint.completedBatchIds);
    const pendingBatches = TECHNICAL_BATCH_CHUNKS.filter((b) => !completedSet.has(b.batchId));

    // Fast path when all core + batch datasets are already seeded.
    if (checkpoint.coreSeeded && pendingBatches.length === 0 && hasAnyWords) {
      return;
    }

    const categories = await loadTechnicalEnglishCategories();

    if (!checkpoint.coreSeeded) {
      const coreWords = await loadTechnicalEnglishDataset();
      await importVocabularyDataset(
        {
          schemaVersion: 1,
          datasetId: 'orvy-technical-english-v1',
          name: 'ORVY Technical English',
          version: '1.0.0',
          exportedAt: new Date().toISOString(),
          categories,
          words: coreWords,
        },
        { duplicateStrategy: 'merge', chunkSize: 250 }
      );
      checkpoint = { ...checkpoint, coreSeeded: true };
      writeSeedCheckpoint(checkpoint);
      invalidateTechnicalCaches();
    }

    // Group batches into ~8 chunks (~400 words) per import call to avoid 43 repeated category scans & transactions.
    const GROUP_SIZE = 8;
    for (let i = 0; i < pendingBatches.length; i += GROUP_SIZE) {
      const group = pendingBatches.slice(i, i + GROUP_SIZE);
      const loadedArrays = await Promise.all(group.map((batch) => batch.loader()));
      const combinedWords: VocabularyDatasetImportItem[] = [];
      for (const arr of loadedArrays) {
        combinedWords.push(...arr);
      }

      if (combinedWords.length > 0) {
        await importVocabularyDataset(
          {
            schemaVersion: 1,
            datasetId: `orvy-technical-english-group-${group[0]?.batchId ?? i}`,
            name: `Technical English Batches (${group[0]?.batchId}..${group[group.length - 1]?.batchId})`,
            version: '1.2.0',
            exportedAt: new Date().toISOString(),
            categories,
            words: combinedWords,
          },
          { duplicateStrategy: 'skip', chunkSize: 300 }
        );
      }

      for (const batch of group) {
        completedSet.add(batch.batchId);
      }
      checkpoint = {
        ...checkpoint,
        completedBatchIds: Array.from(completedSet),
      };
      writeSeedCheckpoint(checkpoint);
      invalidateTechnicalCaches();
    }
  })().finally(() => {
    technicalSeedPromise = null;
  });

  return technicalSeedPromise;
}

export type TechnicalUserFilter = 'all' | 'favorites' | 'learning' | 'learned' | 'difficult';

export interface TechnicalFilterState {
  searchQuery: string;
  categoryId: string;
  difficulty: DifficultyLevel | 'all';
  userFilter: TechnicalUserFilter;
  page: number;
  pageSize: number;
}

export interface TechnicalListItem {
  word: Word;
  primaryMeaning: WordMeaning | null;
  firstExample: WordExample | null;
  categoryIds: string[];
  isFavorite: boolean;
  masteryLevel: MasteryLevel;
  isDifficult: boolean;
}

export interface TechnicalOverviewMetrics {
  totalTechnicalWords: number;
  favoritesCount: number;
  learnedCount: number;
  learningCount: number;
  difficultCount: number;
  categoriesCount: number;
}

const NORMALIZED_TECHNICAL_SLUGS = new Set([
  ...ALL_TECHNICAL_CATEGORIES.map((c) => toSlug(c.slug)),
  'programming',
  'python',
  'oop',
  'html',
  'css',
  'javascript',
  'linux',
  'operating-systems',
]);

interface CachedTechnicalCategoryData {
  categoryCount: number;
  technicalCategoryIds: Set<string>;
  technicalMatchKeys: string[];
  idBySlug: Map<string, string>;
}

interface CachedTechnicalWordIdSet {
  totalWordsCount: number;
  techCategoryCount: number;
  idsSet: Set<string>;
}

let categoryCache: CachedTechnicalCategoryData | null = null;
let techWordIdCache: CachedTechnicalWordIdSet | null = null;

export function invalidateTechnicalCaches(): void {
  categoryCache = null;
  techWordIdCache = null;
}

async function resolveTechnicalCategories(): Promise<CachedTechnicalCategoryData> {
  const currentCatCount = await db.categories.count();
  if (categoryCache && categoryCache.categoryCount === currentCatCount) {
    return categoryCache;
  }

  const allCats = await db.categories.toArray();
  const technicalCategoryIds = new Set<string>();
  const idBySlug = new Map<string, string>();
  const matchKeysSet = new Set<string>();

  for (const slug of NORMALIZED_TECHNICAL_SLUGS) {
    matchKeysSet.add(slug);
  }

  for (const cat of allCats) {
    const normalizedSlug = toSlug(cat.slug);
    idBySlug.set(normalizedSlug, cat.id);
    if (cat.groupName === 'Technical English' || NORMALIZED_TECHNICAL_SLUGS.has(normalizedSlug)) {
      technicalCategoryIds.add(cat.id);
      matchKeysSet.add(cat.id);
      matchKeysSet.add(cat.slug);
    }
  }

  categoryCache = {
    categoryCount: currentCatCount,
    technicalCategoryIds,
    technicalMatchKeys: Array.from(matchKeysSet),
    idBySlug,
  };
  return categoryCache;
}

async function getTechnicalWordIdSet(
  catData: CachedTechnicalCategoryData
): Promise<Set<string>> {
  const totalWordsCount = await db.words.count();
  if (
    techWordIdCache &&
    techWordIdCache.totalWordsCount === totalWordsCount &&
    techWordIdCache.techCategoryCount === catData.technicalCategoryIds.size
  ) {
    return techWordIdCache.idsSet;
  }

  // Key-only IndexedDB index scan: never deserializes full Word objects.
  const keys =
    catData.technicalMatchKeys.length > 0
      ? await db.words.where('categoryIds').anyOf(catData.technicalMatchKeys).primaryKeys()
      : [];

  const idsSet = new Set<string>(keys);
  techWordIdCache = {
    totalWordsCount,
    techCategoryCount: catData.technicalCategoryIds.size,
    idsSet,
  };
  return idsSet;
}

function isTechnicalWord(
  word: Word,
  technicalCategoryIds: ReadonlySet<string>
): boolean {
  return word.categoryIds.some(
    (cId) => technicalCategoryIds.has(cId) || NORMALIZED_TECHNICAL_SLUGS.has(toSlug(cId))
  );
}

function matchesTechnicalSearch(
  word: Word,
  rawSearch: string,
  normalizedSearch: string,
  isBanglaQuery: boolean
): boolean {
  if (!rawSearch) {
    return true;
  }
  if (isBanglaQuery) {
    const cleanBangla = rawSearch.normalize('NFC');
    return (
      word.primaryBanglaMeaning.includes(cleanBangla) ||
      word.banglaTokens.some((token) => token.includes(cleanBangla))
    );
  }
  return (
    word.normalizedHeadword.includes(normalizedSearch) ||
    word.primaryBanglaMeaning.toLowerCase().includes(normalizedSearch) ||
    word.tags.some((tag) => tag.toLowerCase().includes(normalizedSearch))
  );
}

export async function queryTechnicalVocabularyPage(
  filter: TechnicalFilterState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<PaginatedResult<TechnicalListItem>> {
  const pageSize = Math.max(1, Math.min(50, filter.pageSize || 30));
  const requestedPage = Math.max(1, filter.page || 1);
  const rawSearch = filter.searchQuery.trim();
  const normalizedSearch = normalizeWordKey(rawSearch);
  const isBanglaQuery = /[\u0980-\u09FF]/.test(rawSearch);

  const catData = await resolveTechnicalCategories();
  const targetCategoryId =
    filter.categoryId !== 'all'
      ? catData.idBySlug.get(toSlug(filter.categoryId)) ?? filter.categoryId
      : null;

  const matchesNonUserFilters = (w: Word): boolean => {
    if (!isTechnicalWord(w, catData.technicalCategoryIds)) {
      return false;
    }
    if (
      targetCategoryId &&
      !w.categoryIds.includes(targetCategoryId) &&
      !w.categoryIds.includes(filter.categoryId)
    ) {
      return false;
    }
    if (filter.difficulty !== 'all' && w.difficulty !== filter.difficulty) {
      return false;
    }
    if (rawSearch && !matchesTechnicalSearch(w, rawSearch, normalizedSearch, isBanglaQuery)) {
      return false;
    }
    return true;
  };

  let total = 0;
  let totalPages = 1;
  let safePage = 1;
  let slice: Word[] = [];

  const isPureUnfilteredAlpha =
    filter.userFilter === 'all' &&
    filter.categoryId === 'all' &&
    filter.difficulty === 'all' &&
    rawSearch.length === 0;

  if (isPureUnfilteredAlpha) {
    const techIdSet = await getTechnicalWordIdSet(catData);
    total = techIdSet.size;
    totalPages = Math.max(1, Math.ceil(total / pageSize));
    safePage = Math.min(requestedPage, totalPages);
    const offset = (safePage - 1) * pageSize;

    if (total > 0) {
      slice = await db.words
        .orderBy('normalizedHeadword')
        .filter((w) => techIdSet.has(w.id))
        .offset(offset)
        .limit(pageSize)
        .toArray();
    }
  } else {
    let candidateWords: Word[] = [];

    if (filter.userFilter !== 'all') {
      let matchedIds: string[] = [];
      if (filter.userFilter === 'favorites') {
        const favs = await db.favorites
          .where('[userId+itemType]')
          .equals([userId, 'word'])
          .toArray();
        matchedIds = favs.map((f) => f.itemId);
      } else {
        const progressRows = await db.userProgress
          .where('[userId+itemType]')
          .equals([userId, 'word'])
          .toArray();
        matchedIds = progressRows
          .filter((p) => {
            if (filter.userFilter === 'learning') {
              return p.masteryLevel === 'learning' || p.masteryLevel === 'familiar';
            }
            if (filter.userFilter === 'learned') {
              return p.masteryLevel === 'mastered';
            }
            return Boolean(p.isDifficult);
          })
          .map((p) => p.itemId);
      }

      if (matchedIds.length === 0) {
        return {
          items: [],
          total: 0,
          page: 1,
          pageSize,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        };
      }

      const records = await db.words.bulkGet(matchedIds);
      candidateWords = records.filter((w): w is Word => Boolean(w));
    } else if (rawSearch.length > 0) {
      if (isBanglaQuery) {
        const cleanBangla = rawSearch.normalize('NFC');
        const tokens = cleanBangla.split(/[\s,;|/()—-]+/).filter(Boolean);
        const primaryToken = [...tokens].sort((a, b) => b.length - a.length)[0] ?? cleanBangla;

        const tokenKeys = await db.words.where('banglaTokens').startsWith(primaryToken).primaryKeys();
        const phraseKeys =
          cleanBangla !== primaryToken
            ? await db.words.where('banglaTokens').startsWith(cleanBangla).primaryKeys()
            : [];
        const uniqueKeys = Array.from(new Set([...tokenKeys, ...phraseKeys]));

        if (uniqueKeys.length > 0) {
          const found = await db.words.bulkGet(uniqueKeys);
          candidateWords = found.filter((w): w is Word => Boolean(w));
        } else if (cleanBangla.length >= 2) {
          const techIdSet = await getTechnicalWordIdSet(catData);
          candidateWords = await db.words
            .filter(
              (w) =>
                techIdSet.has(w.id) &&
                (w.primaryBanglaMeaning.includes(cleanBangla) ||
                  w.banglaTokens.some((t) => t.includes(cleanBangla)))
            )
            .toArray();
        }
      } else {
        const tokens = normalizedSearch.split(/[\s/_.,:;()-]+/).filter(Boolean);
        const longestToken =
          [...tokens].sort((a, b) => b.length - a.length)[0] ?? normalizedSearch;

        const [headwordKeys, searchTokenKeys, formMatches] = await Promise.all([
          db.words.where('normalizedHeadword').startsWith(normalizedSearch).primaryKeys(),
          db.words.where('searchTokens').startsWith(longestToken).primaryKeys(),
          tokens.length === 1 && normalizedSearch.length >= 2
            ? db.wordForms.where('normalizedForm').startsWith(normalizedSearch).toArray()
            : Promise.resolve([]),
        ]);

        const uniqueKeys = Array.from(
          new Set([
            ...headwordKeys,
            ...searchTokenKeys,
            ...formMatches.map((f) => f.wordId),
          ])
        );

        if (uniqueKeys.length > 0) {
          const found = await db.words.bulkGet(uniqueKeys);
          candidateWords = found.filter((w): w is Word => Boolean(w));
        } else if (normalizedSearch.length >= 3) {
          const techIdSet = await getTechnicalWordIdSet(catData);
          candidateWords = await db.words
            .filter(
              (w) =>
                techIdSet.has(w.id) &&
                (w.normalizedHeadword.includes(normalizedSearch) ||
                  w.primaryBanglaMeaning.toLowerCase().includes(normalizedSearch) ||
                  w.tags.some((t) => t.toLowerCase().includes(normalizedSearch)))
            )
            .toArray();
        }
      }
    } else if (targetCategoryId) {
      const catKeys = Array.from(new Set([targetCategoryId, filter.categoryId]));
      candidateWords = await db.words.where('categoryIds').anyOf(catKeys).distinct().toArray();
    } else if (filter.difficulty !== 'all') {
      candidateWords = await db.words.where('difficulty').equals(filter.difficulty).toArray();
    }

    const filtered = candidateWords.filter(matchesNonUserFilters);
    filtered.sort((a, b) => a.normalizedHeadword.localeCompare(b.normalizedHeadword));

    total = filtered.length;
    totalPages = Math.max(1, Math.ceil(total / pageSize));
    safePage = Math.min(requestedPage, totalPages);
    const offset = (safePage - 1) * pageSize;
    slice = filtered.slice(offset, offset + pageSize);
  }

  if (slice.length === 0) {
    return {
      items: [],
      total,
      page: safePage,
      pageSize,
      totalPages,
      hasPreviousPage: safePage > 1,
      hasNextPage: false,
    };
  }

  const sliceWordIds = slice.map((w) => w.id);
  const compoundKeys = sliceWordIds.map((id) => [userId, 'word', id] as [string, 'word', string]);

  const [sliceMeanings, sliceExamples, sliceFavorites, sliceProgress] = await Promise.all([
    db.meanings.where('wordId').anyOf(sliceWordIds).toArray(),
    db.examples.where('wordId').anyOf(sliceWordIds).toArray(),
    db.favorites.where('[userId+itemType+itemId]').anyOf(compoundKeys).toArray(),
    db.userProgress.where('[userId+itemType+itemId]').anyOf(compoundKeys).toArray(),
  ]);

  sliceMeanings.sort((a, b) => a.order - b.order);
  sliceExamples.sort((a, b) => a.order - b.order);

  const meaningMap = new Map<string, WordMeaning>();
  for (const m of sliceMeanings) {
    if (!meaningMap.has(m.wordId)) {
      meaningMap.set(m.wordId, m);
    }
  }

  const exampleMap = new Map<string, WordExample>();
  for (const ex of sliceExamples) {
    if (!exampleMap.has(ex.wordId)) {
      exampleMap.set(ex.wordId, ex);
    }
  }

  const favSet = new Set(sliceFavorites.map((f) => f.itemId));
  const progressMap = new Map(sliceProgress.map((p) => [p.itemId, p]));

  const items: TechnicalListItem[] = slice.map((word) => {
    const prog = progressMap.get(word.id);
    return {
      word,
      primaryMeaning: meaningMap.get(word.id) ?? null,
      firstExample: exampleMap.get(word.id) ?? null,
      categoryIds: word.categoryIds,
      isFavorite: favSet.has(word.id),
      masteryLevel: prog?.masteryLevel ?? 'new',
      isDifficult: Boolean(prog?.isDifficult),
    };
  });

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    hasPreviousPage: safePage > 1,
    hasNextPage: safePage < totalPages,
  };
}

export async function toggleTechnicalFavorite(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const wordExists = await db.words.get(wordId);
  if (!wordExists) {
    throw new Error('Vocabulary word not found in database.');
  }

  let nextFavorite = false;
  await db.transaction('rw', db.favorites, async () => {
    const existingRows = await db.favorites
      .where('[userId+itemType+itemId]')
      .equals([userId, 'word', wordId])
      .toArray();

    if (existingRows.length > 0) {
      await db.favorites.bulkDelete(existingRows.map((row) => row.id));
      nextFavorite = false;
    } else {
      await db.favorites.add({
        id: generateId('fav'),
        userId,
        itemType: 'word',
        itemId: wordId,
        createdAt: Date.now(),
        syncStatus: 'local',
      });
      nextFavorite = true;
    }
  });

  return nextFavorite;
}

export async function toggleTechnicalDifficult(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const wordExists = await db.words.get(wordId);
  if (!wordExists) {
    throw new Error('Vocabulary word not found in database.');
  }

  const now = Date.now();
  let nextDifficult = true;

  await db.transaction('rw', db.userProgress, async () => {
    const prog = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'word', wordId])
      .first();

    if (prog) {
      nextDifficult = !prog.isDifficult;
      await db.userProgress.update(prog.id, {
        isDifficult: nextDifficult,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      await db.userProgress.add({
        id: generateId('prog'),
        userId,
        itemType: 'word',
        itemId: wordId,
        masteryLevel: 'new',
        masteryScore: 0,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        streakCount: 0,
        isDifficult: true,
        updatedAt: now,
        syncStatus: 'local',
      });
      nextDifficult = true;
    }
  });

  return nextDifficult;
}

export async function markTechnicalLearned(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const wordExists = await db.words.get(wordId);
  if (!wordExists) {
    throw new Error('Vocabulary word not found in database.');
  }

  const now = Date.now();
  let nextLearned = true;

  await db.transaction('rw', db.userProgress, async () => {
    const prog = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'word', wordId])
      .first();

    const wasMastered = prog?.masteryLevel === 'mastered';
    const nextLevel: MasteryLevel = wasMastered ? 'learning' : 'mastered';
    nextLearned = !wasMastered;

    if (prog) {
      await db.userProgress.update(prog.id, {
        masteryLevel: nextLevel,
        masteryScore: nextLearned ? 100 : 40,
        lessonCompleted: nextLearned,
        lastPracticedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      await db.userProgress.add({
        id: generateId('prog'),
        userId,
        itemType: 'word',
        itemId: wordId,
        masteryLevel: 'mastered',
        masteryScore: 100,
        attemptsCount: 1,
        correctCount: 1,
        incorrectCount: 0,
        streakCount: 1,
        isDifficult: false,
        lessonCompleted: true,
        lastPracticedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });

  return nextLearned;
}

export async function getTechnicalOverviewMetrics(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<TechnicalOverviewMetrics> {
  const catData = await resolveTechnicalCategories();
  const [techIdSet, favorites, progress] = await Promise.all([
    getTechnicalWordIdSet(catData),
    db.favorites.where('[userId+itemType]').equals([userId, 'word']).toArray(),
    db.userProgress.where('[userId+itemType]').equals([userId, 'word']).toArray(),
  ]);

  let learnedCount = 0;
  let learningCount = 0;
  let difficultCount = 0;

  for (const p of progress) {
    if (!techIdSet.has(p.itemId)) continue;
    if (p.masteryLevel === 'mastered') {
      learnedCount += 1;
    } else if (p.masteryLevel === 'learning' || p.masteryLevel === 'familiar') {
      learningCount += 1;
    }
    if (p.isDifficult) {
      difficultCount += 1;
    }
  }

  let favoritesCount = 0;
  for (const f of favorites) {
    if (techIdSet.has(f.itemId)) {
      favoritesCount += 1;
    }
  }

  return {
    totalTechnicalWords: techIdSet.size,
    favoritesCount,
    learnedCount,
    learningCount,
    difficultCount,
    categoriesCount: ALL_TECHNICAL_CATEGORIES.length,
  };
}
