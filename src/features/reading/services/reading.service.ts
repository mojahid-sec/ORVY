import { READING_CATEGORY_BY_SLUG } from '@/src/data/reading/registry.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import type {
  DifficultyLevel,
  PaginatedResult,
  ReadingFilterState,
  ReadingLibraryItem,
  ReadingOverviewMetrics,
  ReadingPassage,
  ReadingProgressRecord,
  ReadingQuestion,
  ReadingVocabularyItem,
  ReadingVocabularyLookupResult,
  ReadingWritingEntry,
  Word,
} from '@/src/types/index.ts';
import { generateId, normalizeWordKey } from '@/src/utils/index.ts';

const DIFFICULTY_RANK: Record<DifficultyLevel, number> = {
  beginner: 1,
  elementary: 2,
  intermediate: 3,
  upper_intermediate: 4,
  advanced: 5,
};

export function getDifficultyDisplayLabel(difficulty: DifficultyLevel): string {
  switch (difficulty) {
    case 'beginner':
      return 'Beginner';
    case 'elementary':
      return 'Elementary';
    case 'intermediate':
      return 'Intermediate';
    case 'upper_intermediate':
      return 'Upper Intermediate';
    case 'advanced':
      return 'Advanced';
  }
}

export function normalizeComparisonAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'()]/g, '')
    .replace(/\s+/g, ' ');
}

export function evaluateReadingQuestionAnswer(
  question: ReadingQuestion,
  rawUserAnswer: string
): boolean {
  const normalizedUser = normalizeComparisonAnswer(rawUserAnswer);
  if (!normalizedUser) {
    return false;
  }

  const normalizedCorrect = normalizeComparisonAnswer(question.correctAnswer);
  if (normalizedUser === normalizedCorrect) {
    return true;
  }

  if (question.acceptableAnswers && question.acceptableAnswers.length > 0) {
    for (const candidate of question.acceptableAnswers) {
      if (normalizedUser === normalizeComparisonAnswer(candidate)) {
        return true;
      }
    }
  }

  if (question.type === 'short_answer') {
    if (
      normalizedUser.includes(normalizedCorrect) ||
      (question.acceptableAnswers?.some((candidate) =>
        normalizedUser.includes(normalizeComparisonAnswer(candidate))
      ) ??
        false)
    ) {
      return true;
    }

    if (question.keywords && question.keywords.length > 0) {
      const normalizedKeywords = question.keywords
        .map((kw) => normalizeComparisonAnswer(kw))
        .filter(Boolean);
      if (normalizedKeywords.length === 1) {
        return normalizedUser.includes(normalizedKeywords[0] ?? '');
      }
      // For multi-keyword answers, accept if at least half (or 2) key terms appear,
      // or if all short keywords match.
      const matchedCount = normalizedKeywords.filter((kw) => normalizedUser.includes(kw)).length;
      const requiredMatches =
        normalizedKeywords.length <= 2
          ? normalizedKeywords.length
          : Math.ceil(normalizedKeywords.length / 2);
      if (matchedCount >= requiredMatches) {
        return true;
      }
    }
  }

  return false;
}

export async function queryReadingPassagesPage(
  filters: ReadingFilterState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<PaginatedResult<ReadingLibraryItem>> {
  const page = Math.max(1, filters.page);
  const pageSize = Math.max(1, Math.min(48, filters.pageSize));
  const searchNormalized = normalizeWordKey(filters.searchQuery);

  const baseCollection =
    filters.categorySlug !== 'all' && filters.difficulty !== 'all'
      ? db.readingPassages
          .where('[categorySlug+difficulty]')
          .equals([filters.categorySlug, filters.difficulty])
      : filters.categorySlug !== 'all'
        ? db.readingPassages.where('categorySlug').equals(filters.categorySlug)
        : filters.difficulty !== 'all'
          ? db.readingPassages.where('difficulty').equals(filters.difficulty)
          : db.readingPassages.toCollection();

  let matchedPassages = await baseCollection.toArray();

  if (searchNormalized) {
    matchedPassages = matchedPassages.filter((passage) => {
      const categoryMeta = READING_CATEGORY_BY_SLUG[passage.categorySlug];
      return (
        passage.titleNormalized.includes(searchNormalized) ||
        passage.banglaTitle.toLowerCase().includes(searchNormalized) ||
        (passage.summaryEnglish?.toLowerCase().includes(searchNormalized) ?? false) ||
        (passage.summaryBangla?.toLowerCase().includes(searchNormalized) ?? false) ||
        passage.tags.some((tag) => tag.includes(searchNormalized)) ||
        categoryMeta.name.toLowerCase().includes(searchNormalized) ||
        categoryMeta.banglaName.toLowerCase().includes(searchNormalized)
      );
    });
  }

  const userProgressRecords = await db.readingProgress.where('userId').equals(userId).toArray();
  const progressByPassageId = new Map(userProgressRecords.map((r) => [r.passageId, r]));

  if (filters.progressFilter !== 'all') {
    matchedPassages = matchedPassages.filter((passage) => {
      const record = progressByPassageId.get(passage.id);
      switch (filters.progressFilter) {
        case 'bookmarked':
          return Boolean(record?.isBookmarked);
        case 'completed':
          return record?.status === 'completed';
        case 'in_progress':
          return record?.status === 'in_progress';
        case 'not_started':
          return !record || record.status === 'not_started';
      }
    });
  }

  matchedPassages.sort((a, b) => {
    const diffRank = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
    if (diffRank !== 0) {
      return diffRank;
    }
    const catRank =
      READING_CATEGORY_BY_SLUG[a.categorySlug].order -
      READING_CATEGORY_BY_SLUG[b.categorySlug].order;
    if (catRank !== 0) {
      return catRank;
    }
    return a.title.localeCompare(b.title);
  });

  const total = matchedPassages.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * pageSize;
  const pagePassages = matchedPassages.slice(offset, offset + pageSize);

  const pagePassageIds = pagePassages.map((p) => p.id);
  const writingEntries =
    pagePassageIds.length > 0
      ? await db.readingWritingEntries
          .where('passageId')
          .anyOf(pagePassageIds)
          .filter((entry) => entry.userId === userId && entry.responseText.trim().length > 0)
          .toArray()
      : [];
  const writingPassageSet = new Set(writingEntries.map((entry) => entry.passageId));

  const items: ReadingLibraryItem[] = pagePassages.map((passage) => ({
    passage,
    progress: progressByPassageId.get(passage.id) ?? null,
    hasWritingEntry: writingPassageSet.has(passage.id),
  }));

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

export async function getReadingPassageDetail(
  passageId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<{
  passage: ReadingPassage | null;
  progress: ReadingProgressRecord | null;
  writingEntry: ReadingWritingEntry | null;
}> {
  const [passage, progress, writingEntry] = await Promise.all([
    db.readingPassages.get(passageId),
    db.readingProgress.where('[userId+passageId]').equals([userId, passageId]).first(),
    db.readingWritingEntries.where('[userId+passageId]').equals([userId, passageId]).first(),
  ]);

  return {
    passage: passage ?? null,
    progress: progress ?? null,
    writingEntry: writingEntry ?? null,
  };
}

function buildLookupCandidates(rawWord: string): string[] {
  const normalized = normalizeWordKey(rawWord).replace(/^[^a-z0-9]+|[^a-z0-9-]+$/g, '');
  if (!normalized) {
    return [];
  }

  const candidates = new Set<string>([normalized]);
  if (normalized.endsWith('ies') && normalized.length > 4) {
    candidates.add(`${normalized.slice(0, -3)}y`);
  }
  if (normalized.endsWith('es') && normalized.length > 3) {
    candidates.add(normalized.slice(0, -2));
  }
  if (normalized.endsWith('s') && normalized.length > 3) {
    candidates.add(normalized.slice(0, -1));
  }
  if (normalized.endsWith('ed') && normalized.length > 4) {
    candidates.add(normalized.slice(0, -2));
    candidates.add(`${normalized.slice(0, -1)}`);
  }
  if (normalized.endsWith('ing') && normalized.length > 5) {
    candidates.add(normalized.slice(0, -3));
    candidates.add(`${normalized.slice(0, -3)}e`);
  }

  return Array.from(candidates);
}

/**
 * Looks up a clicked passage word inside the existing OrvyDB vocabulary tables first,
 * without creating duplicate vocabulary records. Falls back cleanly to the passage's
 * contextual note if the word is not yet present in OrvyDB.
 */
export async function lookupReadingVocabularyWord(
  rawWord: string,
  passageItem?: ReadingVocabularyItem
): Promise<ReadingVocabularyLookupResult> {
  const displayWord = (passageItem?.word ?? rawWord).trim();
  const candidates = buildLookupCandidates(displayWord);

  let matchedWord: Word | undefined;

  for (const candidate of candidates) {
    const direct = await db.words.where('normalizedHeadword').equals(candidate).first();
    if (direct) {
      matchedWord = direct;
      break;
    }
    const formMatch = await db.wordForms.where('normalizedForm').equals(candidate).first();
    if (formMatch) {
      const parent = await db.words.get(formMatch.wordId);
      if (parent) {
        matchedWord = parent;
        break;
      }
    }
  }

  if (matchedWord) {
    const meanings = await db.meanings
      .where('wordId')
      .equals(matchedWord.id)
      .sortBy('order');

    const preferredMeaning =
      (passageItem?.partOfSpeech
        ? meanings.find((m) => m.partOfSpeech === passageItem.partOfSpeech)
        : undefined) ?? meanings[0];

    const banglaMeaning =
      preferredMeaning?.primaryBanglaMeaning ||
      matchedWord.primaryBanglaMeaning ||
      passageItem?.banglaMeaning ||
      'বাংলা অর্থ যুক্ত করা হয়নি';

    const otherMeanings = meanings
      .filter((m) => m.id !== preferredMeaning?.id)
      .slice(0, 3)
      .map((m) => ({
        partOfSpeech: m.partOfSpeech,
        banglaMeaning: m.primaryBanglaMeaning,
        definition: m.simpleDefinition || m.definition,
      }));

    return {
      word: matchedWord.headword,
      source: 'orvy_db',
      matchedWordId: matchedWord.id,
      partOfSpeech:
        preferredMeaning?.partOfSpeech ??
        passageItem?.partOfSpeech ??
        matchedWord.partsOfSpeech[0],
      banglaMeaning,
      banglaPronunciation:
        matchedWord.pronunciation?.trim() || passageItem?.banglaPronunciation,
      englishDefinition:
        preferredMeaning?.simpleDefinition || preferredMeaning?.definition,
      contextNote: passageItem?.contextNote,
      verificationStatus:
        preferredMeaning?.verificationStatus ?? matchedWord.verificationStatus,
      otherMeanings,
    };
  }

  return {
    word: displayWord,
    source: 'passage_note',
    partOfSpeech: passageItem?.partOfSpeech,
    banglaMeaning: passageItem?.banglaMeaning ?? 'প্রাসঙ্গিক বাংলা অর্থ উপলব্ধ নেই',
    banglaPronunciation: passageItem?.banglaPronunciation,
    contextNote: passageItem?.contextNote,
    verificationStatus: 'needs_review',
  };
}

function createEmptyProgressRecord(
  passageId: string,
  userId: string,
  now: number
): ReadingProgressRecord {
  return {
    id: generateId('rprog'),
    userId,
    passageId,
    status: 'not_started',
    isBookmarked: false,
    lastParagraphIndex: 0,
    scrollProgressPercent: 0,
    questionsAttempted: 0,
    correctAnswers: 0,
    questionAttempts: {},
    updatedAt: now,
    syncStatus: 'local',
  };
}

export async function markPassageStarted(
  passageId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ReadingProgressRecord> {
  const now = Date.now();
  let updatedRecord!: ReadingProgressRecord;

  await db.transaction('rw', db.readingProgress, async () => {
    const existing = await db.readingProgress
      .where('[userId+passageId]')
      .equals([userId, passageId])
      .first();

    if (existing) {
      updatedRecord = {
        ...existing,
        status: existing.status === 'not_started' ? 'in_progress' : existing.status,
        startedAt: existing.startedAt ?? now,
        updatedAt: now,
        syncStatus: 'local',
      };
    } else {
      updatedRecord = {
        ...createEmptyProgressRecord(passageId, userId, now),
        status: 'in_progress',
        startedAt: now,
      };
    }

    await db.readingProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function updatePassageReadingPosition(
  passageId: string,
  paragraphIndex: number,
  scrollProgressPercent: number,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ReadingProgressRecord> {
  const now = Date.now();
  const clampedPercent = Math.max(0, Math.min(100, Math.round(scrollProgressPercent)));
  let updatedRecord!: ReadingProgressRecord;

  await db.transaction('rw', db.readingProgress, async () => {
    const existing =
      (await db.readingProgress
        .where('[userId+passageId]')
        .equals([userId, passageId])
        .first()) ?? createEmptyProgressRecord(passageId, userId, now);

    updatedRecord = {
      ...existing,
      status: existing.status === 'not_started' ? 'in_progress' : existing.status,
      startedAt: existing.startedAt ?? now,
      lastParagraphIndex: Math.max(0, paragraphIndex),
      scrollProgressPercent: Math.max(existing.scrollProgressPercent, clampedPercent),
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.readingProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function togglePassageBookmark(
  passageId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ReadingProgressRecord> {
  const now = Date.now();
  let updatedRecord!: ReadingProgressRecord;

  await db.transaction('rw', db.readingProgress, async () => {
    const existing =
      (await db.readingProgress
        .where('[userId+passageId]')
        .equals([userId, passageId])
        .first()) ?? createEmptyProgressRecord(passageId, userId, now);

    updatedRecord = {
      ...existing,
      isBookmarked: !existing.isBookmarked,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.readingProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function togglePassageCompleted(
  passageId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ReadingProgressRecord> {
  const now = Date.now();
  let updatedRecord!: ReadingProgressRecord;

  await db.transaction('rw', db.readingProgress, async () => {
    const existing =
      (await db.readingProgress
        .where('[userId+passageId]')
        .equals([userId, passageId])
        .first()) ?? createEmptyProgressRecord(passageId, userId, now);

    const nextCompleted = existing.status !== 'completed';
    updatedRecord = {
      ...existing,
      status: nextCompleted ? 'completed' : 'in_progress',
      startedAt: existing.startedAt ?? now,
      completedAt: nextCompleted ? now : undefined,
      scrollProgressPercent: nextCompleted ? 100 : existing.scrollProgressPercent,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.readingProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function submitComprehensionAnswer(
  passageId: string,
  question: ReadingQuestion,
  userAnswer: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<{
  progress: ReadingProgressRecord;
  isCorrect: boolean;
}> {
  const now = Date.now();
  const isCorrect = evaluateReadingQuestionAnswer(question, userAnswer);
  let updatedRecord!: ReadingProgressRecord;

  await db.transaction('rw', db.readingProgress, async () => {
    const existing =
      (await db.readingProgress
        .where('[userId+passageId]')
        .equals([userId, passageId])
        .first()) ?? createEmptyProgressRecord(passageId, userId, now);

    const nextAttempts = {
      ...existing.questionAttempts,
      [question.id]: {
        questionId: question.id,
        userAnswer: userAnswer.trim(),
        isCorrect,
        attemptedAt: now,
      },
    };

    const attemptList = Object.values(nextAttempts);
    const questionsAttempted = attemptList.length;
    const correctAnswers = attemptList.filter((item) => item.isCorrect).length;

    updatedRecord = {
      ...existing,
      status: existing.status === 'not_started' ? 'in_progress' : existing.status,
      startedAt: existing.startedAt ?? now,
      questionAttempts: nextAttempts,
      questionsAttempted,
      correctAnswers,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.readingProgress.put(updatedRecord);
  });

  return { progress: updatedRecord, isCorrect };
}

export async function resetPassageComprehension(
  passageId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ReadingProgressRecord | null> {
  const now = Date.now();
  let updatedRecord: ReadingProgressRecord | null = null;

  await db.transaction('rw', db.readingProgress, async () => {
    const existing = await db.readingProgress
      .where('[userId+passageId]')
      .equals([userId, passageId])
      .first();

    if (!existing) {
      return;
    }

    updatedRecord = {
      ...existing,
      questionAttempts: {},
      questionsAttempted: 0,
      correctAnswers: 0,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.readingProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export function countEnglishWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export async function saveReadingWritingEntry(
  passageId: string,
  responseText: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ReadingWritingEntry> {
  const now = Date.now();
  const cleanText = responseText.trim();
  const wordCount = countEnglishWords(cleanText);
  let savedEntry!: ReadingWritingEntry;

  await db.transaction('rw', [db.readingWritingEntries, db.readingProgress], async () => {
    const existing = await db.readingWritingEntries
      .where('[userId+passageId]')
      .equals([userId, passageId])
      .first();

    if (existing) {
      savedEntry = {
        ...existing,
        responseText: cleanText,
        wordCount,
        updatedAt: now,
        syncStatus: 'local',
      };
    } else {
      savedEntry = {
        id: generateId('rwrite'),
        userId,
        passageId,
        responseText: cleanText,
        wordCount,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      };
    }

    await db.readingWritingEntries.put(savedEntry);

    if (cleanText.length > 0) {
      const existingProgress = await db.readingProgress
        .where('[userId+passageId]')
        .equals([userId, passageId])
        .first();
      if (!existingProgress || existingProgress.status === 'not_started') {
        await db.readingProgress.put({
          ...(existingProgress ?? createEmptyProgressRecord(passageId, userId, now)),
          status: 'in_progress',
          startedAt: existingProgress?.startedAt ?? now,
          updatedAt: now,
          syncStatus: 'local',
        });
      }
    }
  });

  return savedEntry;
}

export async function getReadingOverviewMetrics(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ReadingOverviewMetrics> {
  const [totalPassages, progressRecords, writingEntries] = await Promise.all([
    db.readingPassages.count(),
    db.readingProgress.where('userId').equals(userId).toArray(),
    db.readingWritingEntries.where('userId').equals(userId).toArray(),
  ]);

  const passagesStarted = progressRecords.filter(
    (r) => r.status === 'in_progress' || r.status === 'completed'
  ).length;
  const passagesCompleted = progressRecords.filter((r) => r.status === 'completed').length;
  const bookmarkedPassages = progressRecords.filter((r) => r.isBookmarked).length;

  let questionsAttempted = 0;
  let correctAnswers = 0;

  for (const record of progressRecords) {
    questionsAttempted += record.questionsAttempted;
    correctAnswers += record.correctAnswers;
  }

  const readingAccuracyPercent =
    questionsAttempted > 0
      ? Math.round((correctAnswers / questionsAttempted) * 100)
      : null;

  const writtenResponsesCount = writingEntries.filter(
    (entry) => entry.responseText.trim().length > 0
  ).length;

  return {
    totalPassages,
    passagesStarted,
    passagesCompleted,
    bookmarkedPassages,
    questionsAttempted,
    correctAnswers,
    readingAccuracyPercent,
    writtenResponsesCount,
  };
}
