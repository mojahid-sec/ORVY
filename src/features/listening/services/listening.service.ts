import { LISTENING_CATEGORY_BY_SLUG } from '@/src/data/listening/registry.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import type {
  ListeningDifficultyLevel,
  ListeningExercise,
  ListeningFilterState,
  ListeningLibraryItem,
  ListeningOverviewMetrics,
  ListeningProgressRecord,
  ListeningQuestion,
  ListeningVocabularyItem,
  ListeningVocabularyLookupResult,
  PaginatedResult,
  TranscriptionComparisonResult,
  Word,
} from '@/src/types/index.ts';
import { generateId, normalizeWordKey } from '@/src/utils/index.ts';

const DIFFICULTY_RANK: Record<ListeningDifficultyLevel, number> = {
  beginner: 1,
  elementary: 2,
  intermediate: 3,
  advanced: 4,
};

export function getListeningDifficultyLabel(difficulty: ListeningDifficultyLevel): string {
  switch (difficulty) {
    case 'beginner':
      return 'Beginner';
    case 'elementary':
      return 'Elementary';
    case 'intermediate':
      return 'Intermediate';
    case 'advanced':
      return 'Advanced';
  }
}

export function normalizeListeningAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'()]/g, '')
    .replace(/\s+/g, ' ');
}

function normalizeSpacingAndCase(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function stripBasicPunctuation(word: string): string {
  return word.replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/g, '');
}

function extractTerminalPunctuation(value: string): string {
  const match = value.trim().match(/([.!?]+)$/);
  return match ? match[1] ?? '' : '';
}

function buildSingleTranscriptionComparison(
  expectedSentence: string,
  userInput: string
): TranscriptionComparisonResult {
  const trimmedExpected = expectedSentence.trim().replace(/\s+/g, ' ');
  const trimmedUser = userInput.trim().replace(/\s+/g, ' ');

  const isExactMatch = trimmedExpected === trimmedUser;
  const caseNormalizedExpected = normalizeSpacingAndCase(trimmedExpected);
  const caseNormalizedUser = normalizeSpacingAndCase(trimmedUser);

  const normalizedExpectedWords = normalizeListeningAnswer(trimmedExpected);
  const normalizedUserWords = normalizeListeningAnswer(trimmedUser);
  const spellingMatches =
    normalizedExpectedWords.length > 0 && normalizedExpectedWords === normalizedUserWords;

  const expectedTerminalPunct = extractTerminalPunctuation(trimmedExpected);
  const userTerminalPunct = extractTerminalPunctuation(trimmedUser);
  const punctuationMatches =
    caseNormalizedExpected === caseNormalizedUser ||
    (spellingMatches &&
      expectedTerminalPunct === userTerminalPunct &&
      trimmedExpected.replace(/,/g, '').toLowerCase() ===
        trimmedUser.replace(/,/g, '').toLowerCase());

  const punctuationOnlyDiff = spellingMatches && !punctuationMatches;
  const isAcceptableMatch = isExactMatch || (spellingMatches && punctuationMatches);

  const expectedTokens = trimmedExpected.split(/\s+/).filter(Boolean);
  const actualTokens = trimmedUser.split(/\s+/).filter(Boolean);
  const maxLen = Math.max(expectedTokens.length, actualTokens.length);
  const wordComparisons: TranscriptionComparisonResult['wordComparisons'] = [];

  for (let i = 0; i < maxLen; i += 1) {
    const expectedToken = expectedTokens[i];
    const actualToken = actualTokens[i];
    const matched =
      expectedToken !== undefined &&
      actualToken !== undefined &&
      stripBasicPunctuation(expectedToken).toLowerCase() ===
        stripBasicPunctuation(actualToken).toLowerCase();

    wordComparisons.push({
      expected: expectedToken,
      actual: actualToken,
      matched,
    });
  }

  return {
    isExactMatch,
    isAcceptableMatch,
    punctuationOnlyDiff,
    wordComparisons,
  };
}

export function compareListeningTranscription(
  expectedSentence: string,
  userInput: string,
  acceptableAnswers?: readonly string[]
): TranscriptionComparisonResult {
  const candidates = [expectedSentence, ...(acceptableAnswers ?? [])].filter(
    (item) => item.trim().length > 0
  );

  let bestResult = buildSingleTranscriptionComparison(expectedSentence, userInput);

  for (const candidate of candidates) {
    const result = buildSingleTranscriptionComparison(candidate, userInput);
    if (result.isExactMatch) {
      return result;
    }
    if (result.isAcceptableMatch && !bestResult.isAcceptableMatch) {
      bestResult = result;
    } else if (result.punctuationOnlyDiff && !bestResult.isAcceptableMatch && !bestResult.punctuationOnlyDiff) {
      bestResult = result;
    }
  }

  return bestResult;
}

export function evaluateListeningQuestionAnswer(
  question: ListeningQuestion,
  rawUserAnswer: string
): boolean {
  const trimmedUser = rawUserAnswer.trim();
  if (!trimmedUser) {
    return false;
  }

  if (question.type === 'sentence_transcription') {
    const comparison = compareListeningTranscription(
      question.correctAnswer,
      trimmedUser,
      question.acceptableAnswers
    );
    return comparison.isAcceptableMatch;
  }

  const normalizedUser = normalizeListeningAnswer(trimmedUser);
  const normalizedCorrect = normalizeListeningAnswer(question.correctAnswer);
  if (normalizedUser === normalizedCorrect) {
    return true;
  }

  if (question.acceptableAnswers && question.acceptableAnswers.length > 0) {
    for (const candidate of question.acceptableAnswers) {
      if (normalizedUser === normalizeListeningAnswer(candidate)) {
        return true;
      }
    }
  }

  if (question.type === 'short_answer') {
    if (
      normalizedUser.includes(normalizedCorrect) ||
      (question.acceptableAnswers?.some((candidate) =>
        normalizedUser.includes(normalizeListeningAnswer(candidate))
      ) ??
        false)
    ) {
      return true;
    }

    if (question.keywords && question.keywords.length > 0) {
      const normalizedKeywords = question.keywords
        .map((kw) => normalizeListeningAnswer(kw))
        .filter(Boolean);
      if (normalizedKeywords.length === 1) {
        return normalizedUser.includes(normalizedKeywords[0] ?? '');
      }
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

export async function queryListeningExercisesPage(
  filters: ListeningFilterState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<PaginatedResult<ListeningLibraryItem>> {
  const page = Math.max(1, filters.page);
  const pageSize = Math.max(1, Math.min(48, filters.pageSize));
  const searchNormalized = normalizeWordKey(filters.searchQuery);

  const baseCollection =
    filters.categorySlug !== 'all' && filters.difficulty !== 'all'
      ? db.listeningExercises
          .where('[categorySlug+difficulty]')
          .equals([filters.categorySlug, filters.difficulty])
      : filters.categorySlug !== 'all'
        ? db.listeningExercises.where('categorySlug').equals(filters.categorySlug)
        : filters.difficulty !== 'all'
          ? db.listeningExercises.where('difficulty').equals(filters.difficulty)
          : filters.practiceMode !== 'all'
            ? db.listeningExercises.where('primaryMode').equals(filters.practiceMode)
            : db.listeningExercises.toCollection();

  let matchedExercises = await baseCollection.toArray();

  if (filters.practiceMode !== 'all') {
    matchedExercises = matchedExercises.filter(
      (exercise) => exercise.primaryMode === filters.practiceMode
    );
  }

  if (searchNormalized) {
    matchedExercises = matchedExercises.filter((exercise) => {
      const categoryMeta = LISTENING_CATEGORY_BY_SLUG[exercise.categorySlug];
      return (
        exercise.titleNormalized.includes(searchNormalized) ||
        exercise.banglaTitle.toLowerCase().includes(searchNormalized) ||
        (exercise.summaryEnglish?.toLowerCase().includes(searchNormalized) ?? false) ||
        (exercise.summaryBangla?.toLowerCase().includes(searchNormalized) ?? false) ||
        (exercise.technicalTopic?.toLowerCase().includes(searchNormalized) ?? false) ||
        exercise.tags.some((tag) => tag.includes(searchNormalized)) ||
        categoryMeta.name.toLowerCase().includes(searchNormalized) ||
        categoryMeta.banglaName.toLowerCase().includes(searchNormalized)
      );
    });
  }

  const userProgressRecords = await db.listeningProgress.where('userId').equals(userId).toArray();
  const progressByExerciseId = new Map(userProgressRecords.map((r) => [r.exerciseId, r]));

  if (filters.progressFilter !== 'all') {
    matchedExercises = matchedExercises.filter((exercise) => {
      const record = progressByExerciseId.get(exercise.id);
      switch (filters.progressFilter) {
        case 'difficult':
          return Boolean(record?.isDifficult);
        case 'repeated':
          return Boolean(record && record.repeatCount > 0);
        case 'completed':
          return record?.status === 'completed';
        case 'in_progress':
          return record?.status === 'in_progress';
        case 'not_started':
          return !record || record.status === 'not_started';
      }
    });
  }

  matchedExercises.sort((a, b) => {
    const diffRank = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
    if (diffRank !== 0) {
      return diffRank;
    }
    const catRank =
      LISTENING_CATEGORY_BY_SLUG[a.categorySlug].order -
      LISTENING_CATEGORY_BY_SLUG[b.categorySlug].order;
    if (catRank !== 0) {
      return catRank;
    }
    return a.title.localeCompare(b.title);
  });

  const total = matchedExercises.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * pageSize;
  const pageExercises = matchedExercises.slice(offset, offset + pageSize);

  const items: ListeningLibraryItem[] = pageExercises.map((exercise) => ({
    exercise,
    progress: progressByExerciseId.get(exercise.id) ?? null,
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

export async function getListeningExerciseDetail(
  exerciseId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<{
  exercise: ListeningExercise | null;
  progress: ListeningProgressRecord | null;
}> {
  const [exercise, progress] = await Promise.all([
    db.listeningExercises.get(exerciseId),
    db.listeningProgress.where('[userId+exerciseId]').equals([userId, exerciseId]).first(),
  ]);

  return {
    exercise: exercise ?? null,
    progress: progress ?? null,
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
    candidates.add(normalized.slice(0, -1));
  }
  if (normalized.endsWith('ing') && normalized.length > 5) {
    candidates.add(normalized.slice(0, -3));
    candidates.add(`${normalized.slice(0, -3)}e`);
  }

  return Array.from(candidates);
}

/**
 * Looks up a listening exercise vocabulary word in OrvyDB first without creating
 * duplicate vocabulary records, falling back cleanly to the exercise gloss.
 */
export async function lookupListeningVocabularyWord(
  rawWord: string,
  vocabItem?: ListeningVocabularyItem
): Promise<ListeningVocabularyLookupResult> {
  const displayWord = (vocabItem?.word ?? rawWord).trim();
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
      (vocabItem?.partOfSpeech
        ? meanings.find((m) => m.partOfSpeech === vocabItem.partOfSpeech)
        : undefined) ?? meanings[0];

    const banglaMeaning =
      preferredMeaning?.primaryBanglaMeaning ||
      matchedWord.primaryBanglaMeaning ||
      vocabItem?.banglaMeaning ||
      'বাংলা অর্থ যুক্ত করা হয়নি';

    return {
      word: matchedWord.headword,
      source: 'orvy_db',
      matchedWordId: matchedWord.id,
      partOfSpeech:
        preferredMeaning?.partOfSpeech ??
        vocabItem?.partOfSpeech ??
        matchedWord.partsOfSpeech[0],
      banglaMeaning,
      banglaPronunciation:
        matchedWord.pronunciation?.trim() || vocabItem?.banglaPronunciation,
      englishDefinition:
        preferredMeaning?.simpleDefinition || preferredMeaning?.definition,
      contextNote: vocabItem?.contextNote,
      verificationStatus:
        preferredMeaning?.verificationStatus ?? matchedWord.verificationStatus,
    };
  }

  return {
    word: displayWord,
    source: 'exercise_note',
    partOfSpeech: vocabItem?.partOfSpeech,
    banglaMeaning: vocabItem?.banglaMeaning ?? 'প্রাসঙ্গিক বাংলা অর্থ উপলব্ধ নেই',
    banglaPronunciation: vocabItem?.banglaPronunciation,
    contextNote: vocabItem?.contextNote,
    verificationStatus: 'needs_review',
  };
}

function createEmptyListeningProgress(
  exerciseId: string,
  userId: string,
  now: number
): ListeningProgressRecord {
  return {
    id: generateId('lprog'),
    userId,
    exerciseId,
    status: 'not_started',
    playCount: 0,
    repeatCount: 0,
    isDifficult: false,
    questionsAttempted: 0,
    correctAnswers: 0,
    questionAttempts: {},
    updatedAt: now,
    syncStatus: 'local',
  };
}

export async function markListeningStarted(
  exerciseId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ListeningProgressRecord> {
  const now = Date.now();
  let updatedRecord!: ListeningProgressRecord;

  await db.transaction('rw', db.listeningProgress, async () => {
    const existing = await db.listeningProgress
      .where('[userId+exerciseId]')
      .equals([userId, exerciseId])
      .first();

    if (existing) {
      updatedRecord = {
        ...existing,
        status: existing.status === 'not_started' ? 'in_progress' : existing.status,
        startedAt: existing.startedAt ?? now,
        lastPracticedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      };
    } else {
      updatedRecord = {
        ...createEmptyListeningProgress(exerciseId, userId, now),
        status: 'in_progress',
        startedAt: now,
        lastPracticedAt: now,
      };
    }

    await db.listeningProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function recordListeningAudioPlay(
  exerciseId: string,
  isReplayAction: boolean = false,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ListeningProgressRecord> {
  const now = Date.now();
  let updatedRecord!: ListeningProgressRecord;

  await db.transaction('rw', db.listeningProgress, async () => {
    const existing =
      (await db.listeningProgress
        .where('[userId+exerciseId]')
        .equals([userId, exerciseId])
        .first()) ?? createEmptyListeningProgress(exerciseId, userId, now);

    const nextPlayCount = existing.playCount + 1;
    const isRepeat = isReplayAction || existing.playCount >= 1;

    updatedRecord = {
      ...existing,
      status: existing.status === 'not_started' ? 'in_progress' : existing.status,
      playCount: nextPlayCount,
      repeatCount: isRepeat ? existing.repeatCount + 1 : existing.repeatCount,
      startedAt: existing.startedAt ?? now,
      lastPracticedAt: now,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.listeningProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function toggleListeningDifficult(
  exerciseId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ListeningProgressRecord> {
  const now = Date.now();
  let updatedRecord!: ListeningProgressRecord;

  await db.transaction('rw', db.listeningProgress, async () => {
    const existing =
      (await db.listeningProgress
        .where('[userId+exerciseId]')
        .equals([userId, exerciseId])
        .first()) ?? createEmptyListeningProgress(exerciseId, userId, now);

    updatedRecord = {
      ...existing,
      isDifficult: !existing.isDifficult,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.listeningProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function toggleListeningCompleted(
  exerciseId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ListeningProgressRecord> {
  const now = Date.now();
  let updatedRecord!: ListeningProgressRecord;

  await db.transaction('rw', db.listeningProgress, async () => {
    const existing =
      (await db.listeningProgress
        .where('[userId+exerciseId]')
        .equals([userId, exerciseId])
        .first()) ?? createEmptyListeningProgress(exerciseId, userId, now);

    const nextCompleted = existing.status !== 'completed';
    updatedRecord = {
      ...existing,
      status: nextCompleted ? 'completed' : 'in_progress',
      startedAt: existing.startedAt ?? now,
      completedAt: nextCompleted ? now : undefined,
      lastPracticedAt: now,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.listeningProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function submitListeningAnswer(
  exercise: ListeningExercise,
  question: ListeningQuestion,
  userAnswer: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<{
  progress: ListeningProgressRecord;
  isCorrect: boolean;
}> {
  const now = Date.now();
  const isCorrect = evaluateListeningQuestionAnswer(question, userAnswer);
  let updatedRecord!: ListeningProgressRecord;

  await db.transaction('rw', db.listeningProgress, async () => {
    const existing =
      (await db.listeningProgress
        .where('[userId+exerciseId]')
        .equals([userId, exercise.id])
        .first()) ?? createEmptyListeningProgress(exercise.id, userId, now);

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
    const allQuestionsAttempted = questionsAttempted >= exercise.questions.length;

    updatedRecord = {
      ...existing,
      status: allQuestionsAttempted
        ? 'completed'
        : existing.status === 'not_started'
          ? 'in_progress'
          : existing.status,
      startedAt: existing.startedAt ?? now,
      completedAt: allQuestionsAttempted ? (existing.completedAt ?? now) : existing.completedAt,
      lastPracticedAt: now,
      questionAttempts: nextAttempts,
      questionsAttempted,
      correctAnswers,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.listeningProgress.put(updatedRecord);
  });

  return { progress: updatedRecord, isCorrect };
}

export async function resetListeningExerciseAttempts(
  exerciseId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ListeningProgressRecord | null> {
  const now = Date.now();
  let updatedRecord: ListeningProgressRecord | null = null;

  await db.transaction('rw', db.listeningProgress, async () => {
    const existing = await db.listeningProgress
      .where('[userId+exerciseId]')
      .equals([userId, exerciseId])
      .first();

    if (!existing) {
      return;
    }

    updatedRecord = {
      ...existing,
      status: 'in_progress',
      repeatCount: existing.repeatCount + 1,
      questionAttempts: {},
      questionsAttempted: 0,
      correctAnswers: 0,
      lastPracticedAt: now,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.listeningProgress.put(updatedRecord);
  });

  return updatedRecord;
}

export async function getListeningOverviewMetrics(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<ListeningOverviewMetrics> {
  const [totalExercises, progressRecords] = await Promise.all([
    db.listeningExercises.count(),
    db.listeningProgress.where('userId').equals(userId).toArray(),
  ]);

  const exercisesStarted = progressRecords.filter(
    (r) => r.status === 'in_progress' || r.status === 'completed'
  ).length;
  const exercisesCompleted = progressRecords.filter((r) => r.status === 'completed').length;
  const difficultExercisesCount = progressRecords.filter((r) => r.isDifficult).length;
  const repeatedExercisesCount = progressRecords.filter((r) => r.repeatCount > 0).length;

  let questionsAttempted = 0;
  let correctAnswers = 0;
  let totalAudioPlays = 0;

  for (const record of progressRecords) {
    questionsAttempted += record.questionsAttempted;
    correctAnswers += record.correctAnswers;
    totalAudioPlays += record.playCount;
  }

  const listeningAccuracyPercent =
    questionsAttempted > 0
      ? Math.round((correctAnswers / questionsAttempted) * 100)
      : null;

  return {
    totalExercises,
    exercisesStarted,
    exercisesCompleted,
    questionsAttempted,
    correctAnswers,
    listeningAccuracyPercent,
    repeatedExercisesCount,
    difficultExercisesCount,
    totalAudioPlays,
  };
}
