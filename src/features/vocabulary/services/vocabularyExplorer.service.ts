import {
  loadStarterCategories,
  OXFORD_3000_CHUNKS,
  STARTER_VOCABULARY_LOADERS,
} from '@/src/data/vocabulary/registry.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { importVocabularyDataset } from '@/src/services/index.ts';
import type {
  Category,
  CefrLevel,
  DifficultyLevel,
  MasteryLevel,
  NotebookEntry,
  PaginatedResult,
  PartOfSpeech,
  RevisionRecord,
  RevisionStatus,
  TranslationVerificationStatus,
  UserProgress,
  Word,
  WordExample,
  WordForm,
  WordMeaning,
} from '@/src/types/index.ts';
import {
  extractBanglaSearchTokens,
  generateId,
  normalizeWordKey,
} from '@/src/utils/index.ts';

export type VocabularyUserFilter =
  | 'all'
  | 'favorites'
  | 'learning'
  | 'learned'
  | 'difficult'
  | 'needs_review'
  | 'recent';

export type VocabularySortOrder = 'az' | 'za' | 'difficulty' | 'recent';

export interface VocabularyFilterState {
  searchQuery: string;
  categoryId: string;
  partOfSpeech: PartOfSpeech | 'all';
  difficulty: DifficultyLevel | 'all';
  cefrLevel: CefrLevel | 'all';
  userFilter: VocabularyUserFilter;
  sortOrder: VocabularySortOrder;
  page: number;
  pageSize: number;
}

export interface WordUserState {
  isFavorite: boolean;
  masteryLevel: MasteryLevel;
  isDifficult: boolean;
  reviewStatus: RevisionStatus | null;
  noteCount: number;
}

export interface VocabularyListItem {
  word: Word;
  primaryMeaning: WordMeaning | null;
  meaningCount: number;
  firstExample: WordExample | null;
  categories: Category[];
  userState: WordUserState;
}

export interface VocabularyWordDetail {
  word: Word;
  meanings: WordMeaning[];
  examples: WordExample[];
  forms: WordForm[];
  categories: Category[];
  isFavorite: boolean;
  progress: UserProgress | null;
  revision: RevisionRecord | null;
  notes: NotebookEntry[];
}

export interface VocabularyOverviewMetrics {
  totalWords: number;
  totalCategories: number;
  favoritesCount: number;
  learningCount: number;
  learnedCount: number;
  difficultCount: number;
  needsReviewCount: number;
}

const DIFFICULTY_RANK: Record<DifficultyLevel, number> = {
  beginner: 1,
  elementary: 2,
  intermediate: 3,
  upper_intermediate: 4,
  advanced: 5,
};

let categoriesCache: {
  count: number;
  ordered: Category[];
  byId: Map<string, Category>;
} | null = null;

async function getCachedCategories(): Promise<{
  ordered: Category[];
  byId: Map<string, Category>;
}> {
  const count = await db.categories.count();
  if (categoriesCache && categoriesCache.count === count) {
    return { ordered: categoriesCache.ordered, byId: categoriesCache.byId };
  }
  const ordered = await db.categories.orderBy('order').toArray();
  const byId = new Map(ordered.map((c) => [c.id, c]));
  categoriesCache = { count, ordered, byId };
  return { ordered, byId };
}

let seedPromise: Promise<void> | null = null;

export async function ensureStarterVocabularySeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    await db.open();

    const categoryInputs = await loadStarterCategories();
    const existingCategories = await db.categories.toArray();
    const existingSlugs = new Set(existingCategories.map((c) => c.slug));
    const now = Date.now();

    const missingCategories: Category[] = [];
    for (const input of categoryInputs) {
      if (!existingSlugs.has(input.slug)) {
        missingCategories.push({
          id: generateId('cat'),
          slug: input.slug,
          name: input.name,
          description: input.description,
          domain: input.domain,
          groupName: input.groupName,
          order: input.order ?? 0,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    if (missingCategories.length > 0) {
      await db.categories.bulkPut(missingCategories);
      categoriesCache = null;
    }

    const existingWordsCount = await db.words.limit(1).count();
    if (existingWordsCount === 0) {
      for (const loadPack of STARTER_VOCABULARY_LOADERS) {
        const pack = await loadPack();
        await importVocabularyDataset(pack);
      }
    }
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}

const OXFORD_SYNC_CHECKPOINT_KEY = 'orvy_oxford3000_sync_v1';

interface OxfordSyncCheckpoint {
  version: 1;
  completedChunkIds: string[];
  insertedWords: number;
  mergedWords: number;
  insertedMeanings: number;
  insertedExamples: number;
  lastError?: string;
  completedAt?: number;
}

export interface OxfordSyncProgress {
  isSyncing: boolean;
  isComplete: boolean;
  completedChunks: number;
  totalChunks: number;
  currentChunkLabel: string | null;
  insertedWords: number;
  mergedWords: number;
  insertedMeanings: number;
  insertedExamples: number;
  error: string | null;
}

function createEmptyOxfordCheckpoint(): OxfordSyncCheckpoint {
  return {
    version: 1,
    completedChunkIds: [],
    insertedWords: 0,
    mergedWords: 0,
    insertedMeanings: 0,
    insertedExamples: 0,
  };
}

function readOxfordCheckpoint(): OxfordSyncCheckpoint {
  try {
    const raw = window.localStorage.getItem(OXFORD_SYNC_CHECKPOINT_KEY);
    if (!raw) {
      return createEmptyOxfordCheckpoint();
    }
    const parsed = JSON.parse(raw) as Partial<OxfordSyncCheckpoint> | null;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.completedChunkIds)) {
      return createEmptyOxfordCheckpoint();
    }
    return {
      version: 1,
      completedChunkIds: parsed.completedChunkIds.filter(
        (id): id is string => typeof id === 'string'
      ),
      insertedWords: typeof parsed.insertedWords === 'number' ? parsed.insertedWords : 0,
      mergedWords: typeof parsed.mergedWords === 'number' ? parsed.mergedWords : 0,
      insertedMeanings: typeof parsed.insertedMeanings === 'number' ? parsed.insertedMeanings : 0,
      insertedExamples: typeof parsed.insertedExamples === 'number' ? parsed.insertedExamples : 0,
      lastError: typeof parsed.lastError === 'string' ? parsed.lastError : undefined,
      completedAt: typeof parsed.completedAt === 'number' ? parsed.completedAt : undefined,
    };
  } catch {
    return createEmptyOxfordCheckpoint();
  }
}

function writeOxfordCheckpoint(checkpoint: OxfordSyncCheckpoint): void {
  try {
    window.localStorage.setItem(OXFORD_SYNC_CHECKPOINT_KEY, JSON.stringify(checkpoint));
  } catch {
    // Ignore storage quota errors in restricted environments.
  }
}

function toOxfordSyncProgress(
  checkpoint: OxfordSyncCheckpoint,
  isSyncing: boolean,
  currentChunkLabel: string | null,
  errorOverride?: string | null
): OxfordSyncProgress {
  const totalChunks = OXFORD_3000_CHUNKS.length;
  const completedChunks = Math.min(checkpoint.completedChunkIds.length, totalChunks);
  const resolvedError =
    errorOverride !== undefined ? errorOverride : (checkpoint.lastError ?? null);
  return {
    isSyncing,
    isComplete: !isSyncing && completedChunks >= totalChunks && !resolvedError,
    completedChunks,
    totalChunks,
    currentChunkLabel,
    insertedWords: checkpoint.insertedWords,
    mergedWords: checkpoint.mergedWords,
    insertedMeanings: checkpoint.insertedMeanings,
    insertedExamples: checkpoint.insertedExamples,
    error: resolvedError,
  };
}

let oxfordSyncPromise: Promise<OxfordSyncProgress> | null = null;

export async function getOxford3000SyncStatus(): Promise<OxfordSyncProgress> {
  const checkpoint = readOxfordCheckpoint();
  const existingOxfordCount = await db.words.where('tags').equals('oxford-3000').count();
  if (existingOxfordCount === 0 && checkpoint.completedChunkIds.length > 0) {
    const reset = createEmptyOxfordCheckpoint();
    writeOxfordCheckpoint(reset);
    return toOxfordSyncProgress(reset, false, null, null);
  }
  return toOxfordSyncProgress(checkpoint, Boolean(oxfordSyncPromise), null);
}

export async function ensureOxford3000VocabularySynced(options?: {
  onProgress?: (progress: OxfordSyncProgress) => void;
  forceResync?: boolean;
}): Promise<OxfordSyncProgress> {
  if (oxfordSyncPromise) {
    return oxfordSyncPromise;
  }

  oxfordSyncPromise = (async () => {
    await ensureStarterVocabularySeeded();

    let checkpoint = readOxfordCheckpoint();
    const existingOxfordCount = await db.words.where('tags').equals('oxford-3000').count();

    if (options?.forceResync || (existingOxfordCount === 0 && checkpoint.completedChunkIds.length > 0)) {
      checkpoint = createEmptyOxfordCheckpoint();
      writeOxfordCheckpoint(checkpoint);
    }

    const completedSet = new Set(checkpoint.completedChunkIds);
    const pendingChunks = OXFORD_3000_CHUNKS.filter(
      (chunk) => !completedSet.has(chunk.chunkId)
    );

    if (pendingChunks.length === 0) {
      const doneProgress = toOxfordSyncProgress(checkpoint, false, null, null);
      options?.onProgress?.(doneProgress);
      return doneProgress;
    }

    options?.onProgress?.(
      toOxfordSyncProgress(checkpoint, true, pendingChunks[0]?.label ?? null, null)
    );

    for (const chunk of pendingChunks) {
      options?.onProgress?.(toOxfordSyncProgress(checkpoint, true, chunk.label, null));

      try {
        const pack = await chunk.loader();
        const summary = await importVocabularyDataset(pack, {
          duplicateStrategy: 'merge',
          chunkSize: 250,
        });

        if (summary.errors.length > 0 && summary.insertedWords + (summary.mergedWords ?? 0) === 0) {
          const reason =
            summary.errors[0]?.reason ?? `Validation failed while importing ${chunk.label}.`;
          checkpoint = {
            ...checkpoint,
            lastError: reason,
          };
          writeOxfordCheckpoint(checkpoint);
          const errorProgress = toOxfordSyncProgress(checkpoint, false, null, reason);
          options?.onProgress?.(errorProgress);
          return errorProgress;
        }

        completedSet.add(chunk.chunkId);
        checkpoint = {
          version: 1,
          completedChunkIds: Array.from(completedSet),
          insertedWords: checkpoint.insertedWords + summary.insertedWords,
          mergedWords: checkpoint.mergedWords + (summary.mergedWords ?? 0),
          insertedMeanings: checkpoint.insertedMeanings + summary.insertedMeanings,
          insertedExamples: checkpoint.insertedExamples + summary.insertedExamples,
          lastError: summary.errors[0]?.reason,
        };
        writeOxfordCheckpoint(checkpoint);
        options?.onProgress?.(toOxfordSyncProgress(checkpoint, true, chunk.label, null));
      } catch (err) {
        const reason =
          err instanceof Error
            ? err.message
            : `Failed while importing ${chunk.label}.`;
        checkpoint = {
          ...checkpoint,
          lastError: reason,
        };
        writeOxfordCheckpoint(checkpoint);
        const errorProgress = toOxfordSyncProgress(checkpoint, false, null, reason);
        options?.onProgress?.(errorProgress);
        return errorProgress;
      }
    }

    checkpoint = {
      ...checkpoint,
      lastError: undefined,
      completedAt: Date.now(),
    };
    writeOxfordCheckpoint(checkpoint);
    const completedProgress = toOxfordSyncProgress(checkpoint, false, null, null);
    options?.onProgress?.(completedProgress);
    return completedProgress;
  })().finally(() => {
    oxfordSyncPromise = null;
  });

  return oxfordSyncPromise;
}

export async function getAllVocabularyCategories(): Promise<Category[]> {
  const { ordered } = await getCachedCategories();
  return ordered;
}

export async function getVocabularyOverviewMetrics(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<VocabularyOverviewMetrics> {
  const [
    totalWords,
    totalCategories,
    favoritesCount,
    userWordProgress,
    needsReviewCount,
  ] = await Promise.all([
    db.words.count(),
    db.categories.count(),
    db.favorites.where('[userId+itemType]').equals([userId, 'word']).count(),
    db.userProgress.where('[userId+itemType]').equals([userId, 'word']).toArray(),
    db.words.where('verificationStatus').equals('needs_review').count(),
  ]);

  let learningCount = 0;
  let learnedCount = 0;
  let difficultCount = 0;

  for (const entry of userWordProgress) {
    if (entry.masteryLevel === 'learning' || entry.masteryLevel === 'familiar') {
      learningCount += 1;
    } else if (entry.masteryLevel === 'mastered') {
      learnedCount += 1;
    }
    if (entry.isDifficult) {
      difficultCount += 1;
    }
  }

  return {
    totalWords,
    totalCategories,
    favoritesCount,
    learningCount,
    learnedCount,
    difficultCount,
    needsReviewCount,
  };
}

export async function getRecentViewedWords(
  limitCount: number = 8,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<Word[]> {
  const recentRecords = await db.recentWords
    .where('[userId+viewedAt]')
    .between([userId, 0], [userId, Number.MAX_SAFE_INTEGER])
    .reverse()
    .limit(limitCount)
    .toArray();

  if (recentRecords.length === 0) {
    return [];
  }

  const words = await db.words.bulkGet(recentRecords.map((r) => r.wordId));
  return words.filter((w): w is Word => Boolean(w));
}

function intersectKeySets(sets: Set<string>[]): Set<string> {
  if (sets.length === 0) {
    return new Set<string>();
  }
  const sorted = [...sets].sort((a, b) => a.size - b.size);
  const smallest = sorted[0]!;
  const result = new Set<string>();

  for (const id of smallest) {
    let inAll = true;
    for (let i = 1; i < sorted.length; i += 1) {
      if (!sorted[i]!.has(id)) {
        inAll = false;
        break;
      }
    }
    if (inAll) {
      result.add(id);
    }
  }
  return result;
}

export async function queryVocabularyPage(
  filters: VocabularyFilterState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<PaginatedResult<VocabularyListItem>> {
  const page = Math.max(1, filters.page);
  const pageSize = Math.max(1, Math.min(50, filters.pageSize));
  const rawSearch = filters.searchQuery.trim();
  const normalizedSearch = normalizeWordKey(rawSearch);
  const isBanglaQuery = /[\u0980-\u09FF]/.test(rawSearch);

  // Build user-scoped ID sets using [userId+itemType] compound index.
  let allowedWordIds: Set<string> | null = null;
  let recentTimestampByWordId: Map<string, number> | null = null;

  if (filters.userFilter === 'favorites') {
    const favs = await db.favorites
      .where('[userId+itemType]')
      .equals([userId, 'word'])
      .toArray();
    allowedWordIds = new Set(favs.map((f) => f.itemId));
  } else if (
    filters.userFilter === 'learning' ||
    filters.userFilter === 'learned' ||
    filters.userFilter === 'difficult'
  ) {
    const progressList = await db.userProgress
      .where('[userId+itemType]')
      .equals([userId, 'word'])
      .toArray();

    allowedWordIds = new Set(
      progressList
        .filter((p) => {
          if (filters.userFilter === 'learning') {
            return p.masteryLevel === 'learning' || p.masteryLevel === 'familiar';
          }
          if (filters.userFilter === 'learned') {
            return p.masteryLevel === 'mastered';
          }
          return Boolean(p.isDifficult);
        })
        .map((p) => p.itemId)
    );
  } else if (filters.userFilter === 'recent' || filters.sortOrder === 'recent') {
    const recent = await db.recentWords
      .where('[userId+viewedAt]')
      .between([userId, 0], [userId, Number.MAX_SAFE_INTEGER])
      .reverse()
      .toArray();
    recentTimestampByWordId = new Map(recent.map((r) => [r.wordId, r.viewedAt]));
    if (filters.userFilter === 'recent') {
      allowedWordIds = new Set(recent.map((r) => r.wordId));
    }
  }

  if (allowedWordIds !== null && allowedWordIds.size === 0) {
    return {
      items: [],
      total: 0,
      page: 1,
      pageSize,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    };
  }

  const isUnfilteredAlphaFastPath =
    allowedWordIds === null &&
    filters.categoryId === 'all' &&
    filters.partOfSpeech === 'all' &&
    filters.cefrLevel === 'all' &&
    filters.difficulty === 'all' &&
    filters.userFilter === 'all' &&
    rawSearch.length === 0 &&
    (filters.sortOrder === 'az' || filters.sortOrder === 'za');

  let total: number;
  let totalPages: number;
  let safePage: number;
  let pageWords: Word[];

  if (isUnfilteredAlphaFastPath) {
    total = await db.words.count();
    totalPages = Math.max(1, Math.ceil(total / pageSize));
    safePage = Math.min(page, totalPages);
    const offset = (safePage - 1) * pageSize;
    let collection = db.words.orderBy('normalizedHeadword');
    if (filters.sortOrder === 'za') {
      collection = collection.reverse();
    }
    pageWords = await collection.offset(offset).limit(pageSize).toArray();
  } else if (rawSearch.length === 0) {
    // Facet/User filter path without search: intersect key-only IndexedDB index scans
    // so we never load thousands of irrelevant Word records into memory.
    const keySetPromises: Promise<Set<string>>[] = [];

    if (allowedWordIds !== null) {
      keySetPromises.push(Promise.resolve(allowedWordIds));
    }
    if (filters.categoryId !== 'all') {
      keySetPromises.push(
        db.words
          .where('categoryIds')
          .equals(filters.categoryId)
          .primaryKeys()
          .then((keys) => new Set(keys))
      );
    }
    if (filters.partOfSpeech !== 'all') {
      keySetPromises.push(
        db.words
          .where('partsOfSpeech')
          .equals(filters.partOfSpeech)
          .primaryKeys()
          .then((keys) => new Set(keys))
      );
    }
    if (filters.cefrLevel !== 'all') {
      keySetPromises.push(
        db.words
          .where('cefrLevels')
          .equals(filters.cefrLevel)
          .primaryKeys()
          .then((keys) => new Set(keys))
      );
    }
    if (filters.difficulty !== 'all') {
      keySetPromises.push(
        db.words
          .where('difficulty')
          .equals(filters.difficulty)
          .primaryKeys()
          .then((keys) => new Set(keys))
      );
    }
    if (filters.userFilter === 'needs_review') {
      keySetPromises.push(
        db.words
          .where('verificationStatus')
          .equals('needs_review')
          .primaryKeys()
          .then((keys) => new Set(keys))
      );
    }

    const matchedKeySet =
      keySetPromises.length > 0
        ? intersectKeySets(await Promise.all(keySetPromises))
        : null;

    if (matchedKeySet !== null && matchedKeySet.size === 0) {
      return {
        items: [],
        total: 0,
        page: 1,
        pageSize,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      };
    }

    if (
      matchedKeySet !== null &&
      matchedKeySet.size > 250 &&
      (filters.sortOrder === 'az' || filters.sortOrder === 'za')
    ) {
      total = matchedKeySet.size;
      totalPages = Math.max(1, Math.ceil(total / pageSize));
      safePage = Math.min(page, totalPages);
      const offset = (safePage - 1) * pageSize;
      let collection = db.words.orderBy('normalizedHeadword');
      if (filters.sortOrder === 'za') {
        collection = collection.reverse();
      }
      pageWords = await collection
        .filter((w) => matchedKeySet.has(w.id))
        .offset(offset)
        .limit(pageSize)
        .toArray();
    } else {
      const candidateWords =
        matchedKeySet !== null
          ? (await db.words.bulkGet(Array.from(matchedKeySet))).filter((w): w is Word => Boolean(w))
          : await db.words.orderBy('normalizedHeadword').toArray();

      candidateWords.sort((a, b) => {
        if (filters.sortOrder === 'za') {
          return b.normalizedHeadword.localeCompare(a.normalizedHeadword);
        }
        if (filters.sortOrder === 'difficulty') {
          const diffDelta = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
          return diffDelta !== 0
            ? diffDelta
            : a.normalizedHeadword.localeCompare(b.normalizedHeadword);
        }
        if (filters.sortOrder === 'recent' && recentTimestampByWordId) {
          const timeA = recentTimestampByWordId.get(a.id) ?? 0;
          const timeB = recentTimestampByWordId.get(b.id) ?? 0;
          if (timeA !== timeB) {
            return timeB - timeA;
          }
        }
        return a.normalizedHeadword.localeCompare(b.normalizedHeadword);
      });

      total = candidateWords.length;
      totalPages = Math.max(1, Math.ceil(total / pageSize));
      safePage = Math.min(page, totalPages);
      const offset = (safePage - 1) * pageSize;
      pageWords = candidateWords.slice(offset, offset + pageSize);
    }
  } else {
    // Search path (single-word English, multi-word English, or Bangla) using IndexedDB indexes.
    let candidateWords: Word[];
    const wordFormMatchedIds = new Set<string>();

    if (allowedWordIds !== null && allowedWordIds.size <= 300) {
      const records = await db.words.bulkGet(Array.from(allowedWordIds));
      candidateWords = records.filter((w): w is Word => Boolean(w));
    } else if (isBanglaQuery) {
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
        const records = await db.words.bulkGet(uniqueKeys);
        candidateWords = records.filter((w): w is Word => Boolean(w));
      } else if (cleanBangla.length >= 2) {
        candidateWords = await db.words
          .filter(
            (w) =>
              w.primaryBanglaMeaning.includes(cleanBangla) ||
              w.banglaTokens.some((token) => token.includes(cleanBangla))
          )
          .toArray();
      } else {
        candidateWords = [];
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

      for (const f of formMatches) {
        wordFormMatchedIds.add(f.wordId);
      }

      const uniqueKeys = Array.from(
        new Set([...headwordKeys, ...searchTokenKeys, ...wordFormMatchedIds])
      );

      if (uniqueKeys.length > 0) {
        const records = await db.words.bulkGet(uniqueKeys);
        candidateWords = records.filter((w): w is Word => Boolean(w));
      } else if (normalizedSearch.length >= 3) {
        candidateWords = await db.words
          .filter((w) => w.normalizedHeadword.includes(normalizedSearch))
          .toArray();
      } else {
        candidateWords = [];
      }
    }

    const filtered = candidateWords.filter((word) => {
      if (allowedWordIds !== null && !allowedWordIds.has(word.id)) {
        return false;
      }
      if (filters.categoryId !== 'all' && !word.categoryIds.includes(filters.categoryId)) {
        return false;
      }
      if (filters.partOfSpeech !== 'all' && !word.partsOfSpeech.includes(filters.partOfSpeech)) {
        return false;
      }
      if (
        filters.cefrLevel !== 'all' &&
        !(word.cefrLevels?.includes(filters.cefrLevel) ?? word.cefrLevel === filters.cefrLevel)
      ) {
        return false;
      }
      if (filters.difficulty !== 'all' && word.difficulty !== filters.difficulty) {
        return false;
      }
      if (filters.userFilter === 'needs_review' && word.verificationStatus !== 'needs_review') {
        return false;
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
        wordFormMatchedIds.has(word.id) ||
        word.tags.some((t) => t.toLowerCase().includes(normalizedSearch))
      );
    });

    filtered.sort((a, b) => {
      if (filters.sortOrder === 'za') {
        return b.normalizedHeadword.localeCompare(a.normalizedHeadword);
      }
      if (filters.sortOrder === 'difficulty') {
        const diffDelta = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
        return diffDelta !== 0
          ? diffDelta
          : a.normalizedHeadword.localeCompare(b.normalizedHeadword);
      }
      if (filters.sortOrder === 'recent' && recentTimestampByWordId) {
        const timeA = recentTimestampByWordId.get(a.id) ?? 0;
        const timeB = recentTimestampByWordId.get(b.id) ?? 0;
        if (timeA !== timeB) {
          return timeB - timeA;
        }
      }
      return a.normalizedHeadword.localeCompare(b.normalizedHeadword);
    });

    total = filtered.length;
    totalPages = Math.max(1, Math.ceil(total / pageSize));
    safePage = Math.min(page, totalPages);
    const offset = (safePage - 1) * pageSize;
    pageWords = filtered.slice(offset, offset + pageSize);
  }

  if (pageWords.length === 0) {
    return {
      items: [],
      total,
      page: safePage,
      pageSize,
      totalPages,
      hasNextPage: false,
      hasPreviousPage: safePage > 1,
    };
  }

  // Hydrate ONLY the current page slice using exact compound indexes.
  const pageWordIds = pageWords.map((w) => w.id);
  const compoundKeys = pageWordIds.map((id) => [userId, 'word', id] as [string, 'word', string]);
  const noteKeys = pageWordIds.map((id) => [userId, id] as [string, string]);

  const [{ byId: categoryById }, pageMeanings, pageExamples, pageFavs, pageProgress, pageRevisions, pageNotes] =
    await Promise.all([
      getCachedCategories(),
      db.meanings.where('wordId').anyOf(pageWordIds).toArray(),
      db.examples.where('wordId').anyOf(pageWordIds).toArray(),
      db.favorites.where('[userId+itemType+itemId]').anyOf(compoundKeys).toArray(),
      db.userProgress.where('[userId+itemType+itemId]').anyOf(compoundKeys).toArray(),
      db.revision.where('[userId+itemType+itemId]').anyOf(compoundKeys).toArray(),
      db.notebook.where('[userId+linkedWordId]').anyOf(noteKeys).toArray(),
    ]);

  const meaningsByWord = new Map<string, WordMeaning[]>();
  const firstExampleByWord = new Map<string, WordExample>();

  for (const m of pageMeanings) {
    const list = meaningsByWord.get(m.wordId) ?? [];
    list.push(m);
    meaningsByWord.set(m.wordId, list);
  }
  for (const ex of pageExamples.sort((a, b) => a.order - b.order)) {
    if (!firstExampleByWord.has(ex.wordId)) {
      firstExampleByWord.set(ex.wordId, ex);
    }
  }

  const favWordSet = new Set(pageFavs.map((f) => f.itemId));
  const progressByWord = new Map(pageProgress.map((p) => [p.itemId, p]));
  const revisionByWord = new Map(pageRevisions.map((r) => [r.itemId, r]));
  const noteCountByWord = new Map<string, number>();
  for (const n of pageNotes) {
    if (n.linkedWordId) {
      noteCountByWord.set(n.linkedWordId, (noteCountByWord.get(n.linkedWordId) ?? 0) + 1);
    }
  }

  const items: VocabularyListItem[] = pageWords.map((word) => {
    const wordMeanings = (meaningsByWord.get(word.id) ?? []).sort((a, b) => a.order - b.order);
    const prog = progressByWord.get(word.id);
    const rev = revisionByWord.get(word.id);

    return {
      word,
      primaryMeaning: wordMeanings[0] ?? null,
      meaningCount: wordMeanings.length,
      firstExample: firstExampleByWord.get(word.id) ?? null,
      categories: word.categoryIds
        .map((id) => categoryById.get(id))
        .filter((cat): cat is Category => Boolean(cat)),
      userState: {
        isFavorite: favWordSet.has(word.id),
        masteryLevel: prog?.masteryLevel ?? 'new',
        isDifficult: Boolean(prog?.isDifficult),
        reviewStatus: rev?.status ?? null,
        noteCount: noteCountByWord.get(word.id) ?? 0,
      },
    };
  });

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };
}

export async function getVocabularyWordDetail(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<VocabularyWordDetail | null> {
  const word = await db.words.get(wordId);
  if (!word) {
    return null;
  }

  const [meanings, examples, forms, { byId: categoryById }, favorite, progress, revision, notes] =
    await Promise.all([
      db.meanings.where('wordId').equals(wordId).sortBy('order'),
      db.examples.where('wordId').equals(wordId).sortBy('order'),
      db.wordForms.where('wordId').equals(wordId).toArray(),
      getCachedCategories(),
      db.favorites.where('[userId+itemType+itemId]').equals([userId, 'word', wordId]).first(),
      db.userProgress.where('[userId+itemType+itemId]').equals([userId, 'word', wordId]).first(),
      db.revision.where('[userId+itemType+itemId]').equals([userId, 'word', wordId]).first(),
      db.notebook.where('[userId+linkedWordId]').equals([userId, wordId]).toArray(),
    ]);

  return {
    word,
    meanings,
    examples,
    forms,
    categories: word.categoryIds
      .map((id) => categoryById.get(id))
      .filter((c): c is Category => Boolean(c)),
    isFavorite: Boolean(favorite),
    progress: progress ?? null,
    revision: revision ?? null,
    notes: notes.sort((a, b) => b.updatedAt - a.updatedAt),
  };
}

export async function recordWordViewed(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.recentWords, async () => {
    const existing = await db.recentWords
      .where('[userId+wordId]')
      .equals([userId, wordId])
      .first();

    if (existing) {
      await db.recentWords.put({
        ...existing,
        viewedAt: now,
        viewCount: existing.viewCount + 1,
        syncStatus: 'local',
      });
    } else {
      await db.recentWords.add({
        id: generateId('recw'),
        userId,
        wordId,
        viewedAt: now,
        viewCount: 1,
        syncStatus: 'local',
      });
    }
  });
}

export async function toggleWordFavorite(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const word = await db.words.get(wordId);
  if (!word) {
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

export async function setWordMasteryStatus(
  wordId: string,
  masteryLevel: MasteryLevel,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  const word = await db.words.get(wordId);
  if (!word) {
    throw new Error('Vocabulary word not found in database.');
  }

  const now = Date.now();
  const scoreByLevel: Record<MasteryLevel, number> = {
    new: 0,
    learning: 40,
    familiar: 70,
    mastered: 100,
  };

  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'word', wordId])
      .first();

    if (existing) {
      await db.userProgress.put({
        ...existing,
        masteryLevel,
        masteryScore: scoreByLevel[masteryLevel],
        lessonCompleted: masteryLevel === 'mastered',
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
        masteryLevel,
        masteryScore: scoreByLevel[masteryLevel],
        attemptsCount: masteryLevel === 'new' ? 0 : 1,
        correctCount: masteryLevel === 'mastered' ? 1 : 0,
        incorrectCount: 0,
        streakCount: masteryLevel === 'mastered' ? 1 : 0,
        isDifficult: false,
        lessonCompleted: masteryLevel === 'mastered',
        lastPracticedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });
}

export async function toggleWordDifficult(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const word = await db.words.get(wordId);
  if (!word) {
    throw new Error('Vocabulary word not found in database.');
  }

  const now = Date.now();
  let nextDifficult = true;

  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'word', wordId])
      .first();

    if (existing) {
      nextDifficult = !existing.isDifficult;
      await db.userProgress.put({
        ...existing,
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
    }
  });

  return nextDifficult;
}

export async function setWordReviewStatus(
  wordId: string,
  status: RevisionStatus,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  const now = Date.now();

  await db.transaction('rw', db.revision, async () => {
    const existing = await db.revision
      .where('[userId+itemType+itemId]')
      .equals([userId, 'word', wordId])
      .first();

    if (existing) {
      await db.revision.put({
        ...existing,
        status,
        dueAt: status === 'due' ? now : existing.dueAt,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      await db.revision.add({
        id: generateId('rev'),
        userId,
        itemType: 'word',
        itemId: wordId,
        intervalDays: status === 'graduated' ? 21 : 1,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        status,
        dueAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });
}

export async function saveWordPersonalNote(
  wordId: string,
  headword: string,
  content: string,
  noteId?: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  const cleaned = content.trim();
  if (!cleaned) {
    throw new Error('Note content cannot be empty.');
  }

  const now = Date.now();
  if (noteId) {
    const existing = await db.notebook.get(noteId);
    if (existing) {
      await db.notebook.put({
        ...existing,
        content: cleaned,
        updatedAt: now,
        syncStatus: 'local',
      });
      return;
    }
  }

  await db.notebook.add({
    id: generateId('note'),
    userId,
    title: `Vocabulary: ${headword}`,
    content: cleaned,
    linkedWordId: wordId,
    linkedModule: 'vocabulary',
    tags: ['vocabulary'],
    isPinned: false,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
  });
}

export async function deleteWordPersonalNote(noteId: string): Promise<void> {
  await db.notebook.delete(noteId);
}

export async function updateMeaningBanglaTranslation(
  wordId: string,
  meaningId: string,
  banglaMeaningsInput: string[],
  verificationStatus: TranslationVerificationStatus,
  contextNote?: string
): Promise<void> {
  const cleanedBangla = banglaMeaningsInput.map((s) => s.trim()).filter(Boolean);
  if (cleanedBangla.length === 0) {
    throw new Error('At least one non-empty Bangla meaning is required.');
  }

  const now = Date.now();

  await db.transaction('rw', db.words, db.meanings, async () => {
    const meaning = await db.meanings.get(meaningId);
    if (!meaning || meaning.wordId !== wordId) {
      throw new Error('Target word meaning could not be found.');
    }

    await db.meanings.put({
      ...meaning,
      banglaMeanings: cleanedBangla,
      primaryBanglaMeaning: cleanedBangla.join(', '),
      contextNote: contextNote?.trim() || undefined,
      verificationStatus,
      updatedAt: now,
    });

    const word = await db.words.get(wordId);
    const allMeanings = await db.meanings.where('wordId').equals(wordId).sortBy('order');
    if (word) {
      const allBangla = allMeanings.flatMap((m) => m.banglaMeanings);
      const uniqueSummary = Array.from(new Set(allBangla)).slice(0, 4).join(', ');
      const overallStatus: TranslationVerificationStatus = allMeanings.some(
        (m) => m.verificationStatus === 'needs_review'
      )
        ? 'needs_review'
        : allMeanings.some((m) => m.verificationStatus === 'draft')
          ? 'draft'
          : 'verified';

      await db.words.put({
        ...word,
        primaryBanglaMeaning: uniqueSummary,
        banglaTokens: extractBanglaSearchTokens(allBangla),
        verificationStatus: overallStatus,
        updatedAt: now,
      });
    }
  });
}
