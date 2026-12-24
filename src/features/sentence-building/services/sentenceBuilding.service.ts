import {
  hydrateSentenceSeed,
  SENTENCE_CATEGORIES,
  SENTENCE_EXERCISES,
  SENTENCE_EXERCISE_MAP,
  SENTENCE_GRAMMAR_TOPICS,
} from '@/src/data/sentence-building/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { getLocalDateKey } from '@/src/features/dashboard/services/dashboard.service.ts';
import type {
  CompactSentenceSeed,
  Mistake,
  NotebookEntry,
  PaginatedResult,
  PracticeHistoryRecord,
  RevisionRecord,
  SentenceCategoryId,
  SentenceDailyHistoryItem,
  SentenceDataOperationResult,
  SentenceEvaluationResult,
  SentenceExercise,
  SentenceLibraryFilter,
  SentenceLibraryItem,
  SentenceMistakeItem,
  SentenceNotebookPair,
  SentenceOverviewMetrics,
  SentencePracticeFilter,
  SentenceTopicProgressSummary,
  SentenceVocabItem,
  UserProgress,
  Word,
} from '@/src/types/index.ts';
import { generateId } from '@/src/utils/index.ts';
import { evaluateSentenceAttempt, normalizeSentenceText } from './sentenceEvaluator.ts';

export const SENTENCE_UI_LANG_STORAGE_KEY = 'orvy:sentenceBuildingUiLanguage';

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

function computeMastery(
  attemptsCount: number,
  correctCount: number,
  streakCount: number
): { masteryScore: number; masteryLevel: UserProgress['masteryLevel'] } {
  if (attemptsCount <= 0) {
    return { masteryScore: 0, masteryLevel: 'new' };
  }
  const ratio = correctCount / attemptsCount;
  const streakBonus = Math.min(20, streakCount * 5);
  const masteryScore = Math.max(0, Math.min(100, Math.round(ratio * 80 + streakBonus)));
  let masteryLevel: UserProgress['masteryLevel'] = 'learning';
  if (attemptsCount >= 3 && ratio >= 0.85 && streakCount >= 2) {
    masteryLevel = 'mastered';
  } else if (attemptsCount >= 2 && ratio >= 0.6) {
    masteryLevel = 'familiar';
  }
  return { masteryScore, masteryLevel };
}

let seedPromise: Promise<void> | null = null;

/**
 * Ensures all 1,100+ verified Sentence Building records exist in IndexedDB (db.sentenceExercises)
 * for indexed queries, pagination, and extensible future JSON imports.
 */
export async function ensureSentenceDatasetSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }
  seedPromise = (async () => {
    try {
      const existingCount = await db.sentenceExercises.count();
      if (existingCount >= SENTENCE_EXERCISES.length) {
        return;
      }
      const existingIds = new Set(await db.sentenceExercises.toCollection().primaryKeys());
      const missing = SENTENCE_EXERCISES.filter((ex) => !existingIds.has(ex.id));
      const CHUNK_SIZE = 250;
      for (let i = 0; i < missing.length; i += CHUNK_SIZE) {
        const chunk = missing.slice(i, i + CHUNK_SIZE);
        await db.sentenceExercises.bulkPut(chunk);
      }
    } finally {
      seedPromise = null;
    }
  })();
  return seedPromise;
}

export interface SentenceBatchImportSummary {
  insertedCount: number;
  skippedCount: number;
  errors: string[];
}

function isCompactSeed(item: unknown): item is CompactSentenceSeed {
  if (!item || typeof item !== 'object') return false;
  const record = item as Record<string, unknown>;
  return typeof record.bn === 'string' && typeof record.en === 'string' && typeof record.cat === 'string';
}

export async function importSentenceExercisesBatch(
  rawJson: string
): Promise<SentenceBatchImportSummary> {
  await ensureSentenceDatasetSeeded();
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      insertedCount: 0,
      skippedCount: 0,
      errors: ['Invalid JSON format. Provide a JSON array of sentence objects.'],
    };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown[] }).items)
      ? (parsed as { items: unknown[] }).items
      : null;

  if (!list) {
    return {
      insertedCount: 0,
      skippedCount: 0,
      errors: ['JSON root must be an array or an object containing an "items" array.'],
    };
  }

  const existingAll = await db.sentenceExercises.toArray();
  const existingIds = new Set(existingAll.map((e) => e.id));
  const existingEnglish = new Set(existingAll.map((e) => e.english.trim().toLowerCase()));

  const toInsert: SentenceExercise[] = [];
  const errors: string[] = [];
  let skippedCount = 0;

  list.forEach((rawItem, idx) => {
    if (isCompactSeed(rawItem)) {
      const id = rawItem.id?.trim() || generateId('sb_custom');
      const enNorm = rawItem.en.trim().toLowerCase();
      if (!rawItem.bn.trim() || !enNorm) {
        errors.push(`Row ${idx + 1}: Missing Bangla or English text.`);
        return;
      }
      if (existingIds.has(id) || existingEnglish.has(enNorm)) {
        skippedCount += 1;
        return;
      }
      existingIds.add(id);
      existingEnglish.add(enNorm);
      toInsert.push(
        hydrateSentenceSeed({
          ...rawItem,
          id,
          sub: rawItem.sub?.trim() || 'Custom Import',
          diff: rawItem.diff || 'elementary',
          gTopic: rawItem.gTopic?.trim() || 'Present Simple',
          struct: rawItem.struct?.trim() || 'Subject + Verb + Object',
          expBn: rawItem.expBn?.trim() || 'ব্যবহারকারীর যোগ করা বাক্য।',
          hintBn: rawItem.hintBn?.trim() || 'মূল শব্দগুলো ব্যবহার করে লিখুন।',
          vocab: Array.isArray(rawItem.vocab) ? rawItem.vocab : [],
        })
      );
      return;
    }

    if (rawItem && typeof rawItem === 'object') {
      const full = rawItem as Partial<SentenceExercise>;
      if (typeof full.bangla === 'string' && typeof full.english === 'string' && full.categoryId) {
        const id = full.id?.trim() || generateId('sb_custom');
        const enNorm = full.english.trim().toLowerCase();
        if (existingIds.has(id) || existingEnglish.has(enNorm)) {
          skippedCount += 1;
          return;
        }
        existingIds.add(id);
        existingEnglish.add(enNorm);
        toInsert.push({
          id,
          categoryId: full.categoryId,
          subtopic: full.subtopic || 'Custom Import',
          difficulty: full.difficulty || 'elementary',
          grammarTopic: full.grammarTopic || 'Present Simple',
          grammarLessonId: full.grammarLessonId,
          bangla: full.bangla.trim(),
          english: full.english.trim(),
          acceptedEnglish: full.acceptedEnglish ?? [],
          structure: full.structure || 'Subject + Verb + Object',
          explanationBn: full.explanationBn || 'কাস্টম ইমপোর্ট করা বাক্য।',
          hintBn: full.hintBn || 'মূল শব্দগুলো সাজিয়ে লিখুন।',
          vocabulary: full.vocabulary ?? [],
          modes: full.modes ?? ['bangla_to_english', 'word_arrangement', 'free_writing'],
          verificationStatus: 'verified',
          sourceDatasetId: 'user-batch-import',
          searchTokens: full.searchTokens ?? [],
          updatedAt: Date.now(),
        });
        return;
      }
    }
    errors.push(`Row ${idx + 1}: Unrecognized sentence object schema.`);
  });

  if (toInsert.length > 0) {
    await db.sentenceExercises.bulkPut(toInsert);
  }

  return {
    insertedCount: toInsert.length,
    skippedCount,
    errors,
  };
}

export async function getSentenceProgressMap(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<Map<string, UserProgress>> {
  const rows = await db.userProgress
    .where('userId')
    .equals(userId)
    .filter((p) => p.itemType === 'sentence')
    .toArray();
  return new Map(rows.map((r) => [r.itemId, r]));
}

async function getDeduplicatedSentenceMistakes(
  userId: string = DEFAULT_LOCAL_USER_ID,
  includeResolved: boolean = true
): Promise<Mistake[]> {
  const rows = await db.mistakes
    .where('userId')
    .equals(userId)
    .filter((m) => m.module === 'sentence-building' || m.itemType === 'sentence')
    .toArray();

  const canonical = new Map<string, Mistake>();
  for (const row of rows) {
    const key = row.itemId;
    const existing = canonical.get(key);
    if (!existing) {
      canonical.set(key, row);
      continue;
    }
    const useIncoming =
      row.lastOccurredAt > existing.lastOccurredAt ||
      (row.lastOccurredAt === existing.lastOccurredAt && row.errorCount >= existing.errorCount);
    canonical.set(key, {
      ...(useIncoming ? row : existing),
      errorCount: Math.max(existing.errorCount, row.errorCount),
      createdAt: Math.min(existing.createdAt, row.createdAt),
    });
  }

  const list = Array.from(canonical.values());
  return includeResolved ? list : list.filter((m) => !m.resolved);
}

export async function querySentenceLibraryPage(
  filter: SentenceLibraryFilter,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<PaginatedResult<SentenceLibraryItem>> {
  await ensureSentenceDatasetSeeded();

  let baseCollection: SentenceExercise[];
  if (filter.categoryId !== 'all' && filter.difficulty !== 'all') {
    baseCollection = await db.sentenceExercises
      .where('[categoryId+difficulty]')
      .equals([filter.categoryId, filter.difficulty])
      .toArray();
  } else if (filter.categoryId !== 'all') {
    baseCollection = await db.sentenceExercises
      .where('categoryId')
      .equals(filter.categoryId)
      .toArray();
  } else if (filter.difficulty !== 'all') {
    baseCollection = await db.sentenceExercises
      .where('difficulty')
      .equals(filter.difficulty)
      .toArray();
  } else if (filter.grammarTopic !== 'all') {
    baseCollection = await db.sentenceExercises
      .where('grammarTopic')
      .equals(filter.grammarTopic)
      .toArray();
  } else {
    baseCollection = await db.sentenceExercises.toArray();
  }

  const progressMap = await getSentenceProgressMap(userId);
  const query = normalizeSentenceText(filter.searchQuery).toLowerCase();

  const filtered = baseCollection.filter((ex) => {
    if (filter.grammarTopic !== 'all' && ex.grammarTopic !== filter.grammarTopic) {
      return false;
    }
    const prog = progressMap.get(ex.id);
    if (filter.savedOnly && !prog?.savedLesson) {
      return false;
    }
    if (filter.learnedOnly && !prog?.lessonCompleted) {
      return false;
    }
    if (query) {
      const haystack = [
        ex.bangla,
        ex.english,
        ex.grammarTopic,
        ex.subtopic,
        ex.structure,
        ...ex.acceptedEnglish,
        ...ex.vocabulary.map((v) => `${v.word} ${v.banglaMeaning}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const total = filtered.length;
  const pageSize = Math.max(1, filter.pageSize);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, filter.page), totalPages);
  const start = (safePage - 1) * pageSize;
  const pageItems = filtered.slice(start, start + pageSize);

  const items: SentenceLibraryItem[] = pageItems.map((exercise) => {
    const prog = progressMap.get(exercise.id);
    const attempts = prog?.attemptsCount ?? 0;
    const correct = prog?.correctCount ?? 0;
    return {
      exercise,
      isSaved: Boolean(prog?.savedLesson),
      isLearned: Boolean(prog?.lessonCompleted),
      isDifficult: Boolean(prog?.isDifficult),
      attemptsCount: attempts,
      correctCount: correct,
      accuracyPercent: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
      masteryLevel: prog?.masteryLevel ?? 'new',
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

export async function buildSentencePracticeSession(
  filter: SentencePracticeFilter,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceExercise[]> {
  await ensureSentenceDatasetSeeded();

  const [allExercises, progressRows, unresolvedMistakes, revisionRows] = await Promise.all([
    db.sentenceExercises.toArray(),
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'sentence')
      .toArray(),
    getDeduplicatedSentenceMistakes(userId, false),
    db.revision
      .where('userId')
      .equals(userId)
      .filter((r) => r.itemType === 'sentence')
      .toArray(),
  ]);

  const progressMap = new Map<string, UserProgress>(progressRows.map((p) => [p.itemId, p]));
  const revisionMap = new Map<string, RevisionRecord>(revisionRows.map((r) => [r.itemId, r]));
  const mistakeIds = new Set<string>(unresolvedMistakes.map((m) => m.itemId));
  const now = Date.now();

  let pool = allExercises;

  // Challenge preset scopes
  if (filter.challengeType === 'daily_conversation') {
    pool = pool.filter(
      (ex) =>
        ex.categoryId === 'daily_life' ||
        ex.categoryId === 'personal_conversation' ||
        ex.categoryId === 'practical_situations'
    );
  } else if (filter.challengeType === 'technical_challenge') {
    pool = pool.filter((ex) => ex.categoryId === 'technology_cs');
  }

  // Category, difficulty, topic filters
  if (filter.categoryId !== 'all') {
    pool = pool.filter((ex) => ex.categoryId === filter.categoryId);
  }
  if (filter.difficulty !== 'all') {
    pool = pool.filter((ex) => ex.difficulty === filter.difficulty);
  }
  if (filter.grammarTopic !== 'all') {
    pool = pool.filter((ex) => ex.grammarTopic === filter.grammarTopic);
  }

  // Mode-specific pool compatibility
  if (filter.mode === 'missing_words') {
    pool = pool.filter((ex) => Boolean(ex.missingWordsTemplate && ex.missingWordsAnswer));
  } else if (filter.mode === 'sentence_transformation') {
    const transformItems = pool.filter((ex) => Boolean(ex.transformationSourceEn));
    if (transformItems.length > 0) {
      pool = transformItems;
    }
  } else if (filter.mode === 'technical_building') {
    const techItems = pool.filter((ex) => ex.categoryId === 'technology_cs');
    if (techItems.length > 0) {
      pool = techItems;
    }
  } else if (filter.mode === 'situation_writing') {
    const sitItems = pool.filter(
      (ex) =>
        Boolean(ex.contextBn) ||
        ex.categoryId === 'practical_situations' ||
        ex.categoryId === 'personal_conversation'
    );
    if (sitItems.length > 0) {
      pool = sitItems;
    }
  }

  if (filter.mistakesOnly) {
    pool = pool.filter((ex) => mistakeIds.has(ex.id));
  } else if (filter.revisionOnly) {
    const revFiltered = pool.filter((ex) => {
      if (mistakeIds.has(ex.id)) return true;
      const prog = progressMap.get(ex.id);
      const rev = revisionMap.get(ex.id);
      return Boolean(prog?.isDifficult || (rev && rev.dueAt <= now));
    });
    if (revFiltered.length > 0) {
      pool = revFiltered;
    }
  }

  if (pool.length === 0) {
    return [];
  }

  // Smart Revision prioritization
  const tierMistakes: SentenceExercise[] = [];
  const tierDueOrDifficult: SentenceExercise[] = [];
  const tierNewOrLearning: SentenceExercise[] = [];
  const tierMastered: SentenceExercise[] = [];

  for (const ex of pool) {
    const prog = progressMap.get(ex.id);
    const rev = revisionMap.get(ex.id);
    if (mistakeIds.has(ex.id)) {
      tierMistakes.push(ex);
    } else if (prog?.isDifficult || (rev && rev.dueAt <= now)) {
      tierDueOrDifficult.push(ex);
    } else if (!prog || prog.masteryLevel !== 'mastered') {
      tierNewOrLearning.push(ex);
    } else {
      tierMastered.push(ex);
    }
  }

  const ordered = [
    ...shuffleArray(tierMistakes),
    ...shuffleArray(tierDueOrDifficult),
    ...shuffleArray(tierNewOrLearning),
    ...shuffleArray(tierMastered),
  ];

  // Spread across topics so consecutive prompts vary naturally
  const interleaved: SentenceExercise[] = [];
  const remaining = [...ordered];
  let lastTopic: string | null = null;
  while (remaining.length > 0 && interleaved.length < filter.sessionSize) {
    const diffIdx = remaining.findIndex((item) => item.grammarTopic !== lastTopic);
    const pickIdx = diffIdx >= 0 ? diffIdx : 0;
    const [picked] = remaining.splice(pickIdx, 1);
    if (picked) {
      interleaved.push(picked);
      lastTopic = picked.grammarTopic;
    }
  }

  return interleaved;
}

export async function recordSentenceAttempt(
  exercise: SentenceExercise,
  rawUserAnswer: string,
  mode: SentencePracticeFilter['mode'],
  isSkipped: boolean,
  selfReviewAcceptOverride?: boolean,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceEvaluationResult> {
  const evaluated = evaluateSentenceAttempt(exercise, rawUserAnswer, mode);
  const effectiveCorrect =
    selfReviewAcceptOverride !== undefined
      ? selfReviewAcceptOverride && !isSkipped
      : evaluated.isCorrect && !isSkipped;

  const finalResult: SentenceEvaluationResult =
    selfReviewAcceptOverride === true
      ? {
          ...evaluated,
          status: 'correct',
          isCorrect: true,
          isSelfReviewed: true,
        }
      : selfReviewAcceptOverride === false
        ? {
            ...evaluated,
            status: 'incorrect',
            isCorrect: false,
            isSelfReviewed: true,
          }
        : evaluated;

  const now = Date.now();
  const DAY_MS = 86_400_000;

  await db.transaction('rw', [db.userProgress, db.mistakes, db.revision], async () => {
    const existingProg = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'sentence', exercise.id])
      .first();

    const nextAttempts = (existingProg?.attemptsCount ?? 0) + 1;
    const nextCorrect = (existingProg?.correctCount ?? 0) + (effectiveCorrect ? 1 : 0);
    const nextIncorrect = (existingProg?.incorrectCount ?? 0) + (effectiveCorrect ? 0 : 1);
    const nextStreak = effectiveCorrect ? (existingProg?.streakCount ?? 0) + 1 : 0;
    const { masteryScore, masteryLevel } = computeMastery(nextAttempts, nextCorrect, nextStreak);

    const existingRev = await db.revision
      .where('[userId+itemType+itemId]')
      .equals([userId, 'sentence', exercise.id])
      .first();

    let intervalDays = existingRev?.intervalDays ?? 1;
    let easeFactor = existingRev?.easeFactor ?? 2.5;
    let repetitions = existingRev?.repetitions ?? 0;
    let lapses = existingRev?.lapses ?? 0;

    if (effectiveCorrect) {
      repetitions += 1;
      if (repetitions === 1) intervalDays = 1;
      else if (repetitions === 2) intervalDays = 3;
      else if (repetitions === 3) intervalDays = 7;
      else intervalDays = Math.min(30, Math.round(intervalDays * easeFactor));
      easeFactor = Math.min(2.8, Number((easeFactor + 0.05).toFixed(2)));
    } else {
      repetitions = 0;
      lapses += 1;
      intervalDays = 1;
      easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
    }

    const nextDueAt = effectiveCorrect ? now + intervalDays * DAY_MS : now;

    await db.userProgress.put({
      id: existingProg?.id ?? generateId('sbprog'),
      userId,
      itemType: 'sentence',
      itemId: exercise.id,
      masteryLevel,
      masteryScore,
      attemptsCount: nextAttempts,
      correctCount: nextCorrect,
      incorrectCount: nextIncorrect,
      streakCount: nextStreak,
      isDifficult: effectiveCorrect
        ? Boolean(existingProg?.isDifficult && nextIncorrect > nextCorrect)
        : true,
      lessonViewed: true,
      lessonCompleted:
        Boolean(existingProg?.lessonCompleted) || masteryLevel === 'mastered',
      savedLesson: Boolean(existingProg?.savedLesson),
      lastViewedAt: existingProg?.lastViewedAt ?? now,
      lastPracticedAt: now,
      nextReviewAt: nextDueAt,
      updatedAt: now,
      syncStatus: 'local',
    });

    await db.revision.put({
      id: existingRev?.id ?? generateId('sbrev'),
      userId,
      itemType: 'sentence',
      itemId: exercise.id,
      intervalDays,
      easeFactor,
      repetitions,
      lapses,
      status: effectiveCorrect ? (repetitions >= 4 ? 'graduated' : 'scheduled') : 'due',
      dueAt: nextDueAt,
      lastReviewedAt: now,
      updatedAt: now,
      syncStatus: 'local',
    });

    const matchingMistakes = await db.mistakes
      .where('[userId+itemType+itemId]')
      .equals([userId, 'sentence', exercise.id])
      .toArray();

    if (matchingMistakes.length > 0) {
      const sorted = [...matchingMistakes].sort((a, b) => b.lastOccurredAt - a.lastOccurredAt);
      const primary = sorted[0]!;
      const dupIds = sorted.slice(1).map((m) => m.id);
      if (dupIds.length > 0) {
        await db.mistakes.bulkDelete(dupIds);
      }

      if (effectiveCorrect) {
        await db.mistakes.put({
          ...primary,
          topicId: exercise.grammarTopic,
          grammarMode: mode,
          explanationBn: exercise.explanationBn,
          resolved: true,
          lastOccurredAt: now,
          syncStatus: 'local',
        });
      } else {
        await db.mistakes.put({
          ...primary,
          topicId: exercise.grammarTopic,
          grammarMode: mode,
          prompt: exercise.bangla,
          userAnswer: isSkipped ? '(Skipped)' : finalResult.userAnswer || '(Empty)',
          expectedAnswer: exercise.english,
          explanationEn: finalResult.whyCorrectEn,
          explanationBn: exercise.explanationBn,
          errorCount:
            sorted.reduce((maxErr, m) => Math.max(maxErr, m.errorCount), primary.errorCount) + 1,
          resolved: false,
          lastOccurredAt: now,
          syncStatus: 'local',
        });
      }
    } else if (!effectiveCorrect) {
      await db.mistakes.add({
        id: generateId('sbmist'),
        userId,
        module: 'sentence-building',
        itemType: 'sentence',
        itemId: exercise.id,
        questionId: exercise.id,
        topicId: exercise.grammarTopic,
        grammarMode: mode,
        prompt: exercise.bangla,
        userAnswer: isSkipped ? '(Skipped)' : finalResult.userAnswer || '(Empty)',
        expectedAnswer: exercise.english,
        explanationEn: finalResult.whyCorrectEn,
        explanationBn: exercise.explanationBn,
        errorCount: 1,
        resolved: false,
        lastOccurredAt: now,
        createdAt: now,
        syncStatus: 'local',
      });
    }
  });

  return finalResult;
}

export async function recordSentenceSessionCompleted(
  sessionStartedAt: number,
  attempts: ReadonlyArray<{ sentenceId: string; isCorrect: boolean }>,
  options?: {
    practiceScope?: string;
    challengeDurationMinutes?: number;
    userId?: string;
  }
): Promise<void> {
  if (attempts.length === 0) return;

  const userId = options?.userId ?? DEFAULT_LOCAL_USER_ID;
  const sessionEndedAt = Date.now();
  const durationSeconds = Math.max(1, Math.round((sessionEndedAt - sessionStartedAt) / 1000));
  const questionsAttempted = attempts.length;
  const questionsCorrect = attempts.filter((a) => a.isCorrect).length;
  const accuracyPercent = Math.round((questionsCorrect / questionsAttempted) * 100);

  const record: PracticeHistoryRecord = {
    id: generateId('sbhist'),
    userId,
    module: 'sentence-building',
    sessionStartedAt,
    sessionEndedAt,
    durationSeconds,
    questionsAttempted,
    questionsCorrect,
    accuracyPercent,
    itemIds: Array.from(new Set(attempts.map((a) => a.sentenceId))),
    challengeDurationMinutes:
      options?.challengeDurationMinutes && options.challengeDurationMinutes > 0
        ? options.challengeDurationMinutes
        : undefined,
    practiceScope: options?.practiceScope,
    syncStatus: 'local',
  };

  await db.practiceHistory.add(record);
}

export async function toggleSentenceSaved(
  sentenceId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const now = Date.now();
  let nextSaved = true;
  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'sentence', sentenceId])
      .first();
    if (existing) {
      nextSaved = !Boolean(existing.savedLesson);
      await db.userProgress.put({
        ...existing,
        savedLesson: nextSaved,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      await db.userProgress.add({
        id: generateId('sbprog'),
        userId,
        itemType: 'sentence',
        itemId: sentenceId,
        masteryLevel: 'new',
        masteryScore: 0,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        streakCount: 0,
        savedLesson: true,
        lessonCompleted: false,
        isDifficult: false,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });
  return nextSaved;
}

export async function toggleSentenceLearned(
  sentenceId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const now = Date.now();
  let nextLearned = true;
  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'sentence', sentenceId])
      .first();
    if (existing) {
      nextLearned = !Boolean(existing.lessonCompleted);
      await db.userProgress.put({
        ...existing,
        lessonCompleted: nextLearned,
        masteryLevel: nextLearned ? 'mastered' : existing.masteryLevel,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      await db.userProgress.add({
        id: generateId('sbprog'),
        userId,
        itemType: 'sentence',
        itemId: sentenceId,
        masteryLevel: 'mastered',
        masteryScore: 90,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        streakCount: 0,
        savedLesson: false,
        lessonCompleted: true,
        isDifficult: false,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });
  return nextLearned;
}

export interface EnrichedSentenceVocabItem extends SentenceVocabItem {
  wordId?: string;
}

/**
 * Enriches sentence vocabulary chips with live Oxford 3000 / local dictionary entries in db.words (read-only).
 */
export async function lookupSentenceVocabulary(
  items: readonly SentenceVocabItem[]
): Promise<EnrichedSentenceVocabItem[]> {
  const keys = Array.from(
    new Set(
      items
        .map((item) => normalizeSentenceText(item.word).toLowerCase())
        .filter((k) => k.length > 0 && !k.includes(' '))
    )
  );

  if (keys.length === 0) {
    return items.map((item) => ({ ...item }));
  }

  const dbWords = await db.words
    .where('normalizedHeadword')
    .anyOf(keys)
    .toArray();
  const byNormalized = new Map<string, Word>();
  for (const w of dbWords) {
    if (!byNormalized.has(w.normalizedHeadword)) {
      byNormalized.set(w.normalizedHeadword, w);
    }
  }

  return items.map((item) => {
    const norm = normalizeSentenceText(item.word).toLowerCase();
    const match = byNormalized.get(norm);
    if (!match) {
      return { ...item };
    }
    return {
      word: item.word,
      banglaMeaning: item.banglaMeaning || match.primaryBanglaMeaning,
      banglaPronunciation: item.banglaPronunciation || match.pronunciation || undefined,
      partOfSpeech: item.partOfSpeech || match.partsOfSpeech[0],
      wordId: match.id,
    };
  });
}

export async function querySentenceMistakes(
  filters: {
    searchQuery?: string;
    categoryId?: SentenceCategoryId | 'all';
    includeResolved?: boolean;
  },
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceMistakeItem[]> {
  await ensureSentenceDatasetSeeded();

  const [deduped, progressMap, customDbExercises] = await Promise.all([
    getDeduplicatedSentenceMistakes(userId, filters.includeResolved ?? false),
    getSentenceProgressMap(userId),
    db.sentenceExercises.toArray(),
  ]);

  const exerciseById = new Map<string, SentenceExercise>(
    customDbExercises.map((e) => [e.id, e])
  );
  const search = (filters.searchQuery ?? '').trim().toLowerCase();

  const result: SentenceMistakeItem[] = [];
  for (const row of deduped) {
    const ex = exerciseById.get(row.itemId) ?? SENTENCE_EXERCISE_MAP.get(row.itemId);
    if (!ex) continue;
    if (filters.categoryId && filters.categoryId !== 'all' && ex.categoryId !== filters.categoryId) {
      continue;
    }
    if (search) {
      const haystack = [ex.bangla, ex.english, ex.grammarTopic, row.userAnswer]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) {
        continue;
      }
    }
    const prog = progressMap.get(ex.id);
    result.push({
      mistakeId: row.id,
      sentenceId: ex.id,
      categoryId: ex.categoryId,
      grammarTopic: ex.grammarTopic,
      grammarLessonId: ex.grammarLessonId,
      bangla: ex.bangla,
      english: ex.english,
      structure: ex.structure,
      userAnswer: row.userAnswer,
      explanationBn: row.explanationBn || ex.explanationBn,
      errorCount: row.errorCount,
      resolved: row.resolved,
      lastOccurredAt: row.lastOccurredAt,
      isSaved: Boolean(prog?.savedLesson),
      isLearned: Boolean(prog?.lessonCompleted),
    });
  }

  result.sort((a, b) => {
    if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
    return b.lastOccurredAt - a.lastOccurredAt;
  });

  return result;
}

export async function deleteSentenceMistakes(
  sentenceIds: readonly string[],
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceDataOperationResult> {
  if (sentenceIds.length === 0) {
    return {
      ok: true,
      action: 'delete_selected_mistakes',
      affectedCount: 0,
      messageEn: 'No sentence mistakes were selected.',
      messageBn: 'মুছে ফেলার জন্য কোনো ভুল বাক্য নির্বাচন করা হয়নি।',
    };
  }
  const target = new Set(sentenceIds);
  let deleted = 0;

  try {
    await db.transaction('rw', db.mistakes, async () => {
      const rows = await db.mistakes
        .where('userId')
        .equals(userId)
        .filter(
          (m) =>
            (m.module === 'sentence-building' || m.itemType === 'sentence') &&
            target.has(m.itemId)
        )
        .toArray();
      if (rows.length > 0) {
        await db.mistakes.bulkDelete(rows.map((r) => r.id));
        deleted = rows.length;
      }
    });
    return {
      ok: true,
      action: 'delete_selected_mistakes',
      affectedCount: deleted,
      messageEn: `Deleted ${deleted} sentence mistake ${deleted === 1 ? 'record' : 'records'}.`,
      messageBn: `নির্বাচিত ${deleted}টি ভুল বাক্য মুছে ফেলা হয়েছে।`,
    };
  } catch (err) {
    return {
      ok: false,
      action: 'delete_selected_mistakes',
      affectedCount: 0,
      messageEn: 'Failed to delete selected sentence mistakes.',
      messageBn: 'নির্বাচিত ভুল বাক্যগুলো মুছে ফেলা যায়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

export async function clearAllSentenceMistakes(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceDataOperationResult> {
  let deleted = 0;
  try {
    await db.transaction('rw', db.mistakes, async () => {
      const rows = await db.mistakes
        .where('userId')
        .equals(userId)
        .filter((m) => m.module === 'sentence-building' || m.itemType === 'sentence')
        .toArray();
      if (rows.length > 0) {
        await db.mistakes.bulkDelete(rows.map((r) => r.id));
        deleted = rows.length;
      }
    });
    return {
      ok: true,
      action: 'clear_all_mistakes',
      affectedCount: deleted,
      messageEn:
        deleted > 0
          ? `Cleared all ${deleted} sentence mistakes. Other modules remain completely untouched.`
          : 'No sentence mistakes to clear.',
      messageBn:
        deleted > 0
          ? `বাক্য গঠনের সব ${deleted}টি ভুল মুছে ফেলা হয়েছে। অন্যান্য মডিউল সম্পূর্ণ অক্ষত আছে।`
          : 'মুছে ফেলার মতো কোনো ভুল বাক্য নেই।',
    };
  } catch (err) {
    return {
      ok: false,
      action: 'clear_all_mistakes',
      affectedCount: 0,
      messageEn: 'Failed to clear sentence mistakes.',
      messageBn: 'ভুল বাক্যগুলো মুছে ফেলা যায়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

/**
 * Resets Sentence Building practice progress, revision schedule, and practice history ONLY.
 * Preserves Saved sentences, Personal Notebook entries, and NEVER modifies Vocabulary, Grammar, Spelling, Reading, Listening, or Voice Studio.
 */
export async function resetSentenceProgress(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceDataOperationResult> {
  let affected = 0;
  try {
    await db.transaction(
      'rw',
      [db.userProgress, db.revision, db.practiceHistory],
      async () => {
        const [progRows, revRows, histRows] = await Promise.all([
          db.userProgress
            .where('userId')
            .equals(userId)
            .filter((p) => p.itemType === 'sentence')
            .toArray(),
          db.revision
            .where('userId')
            .equals(userId)
            .filter((r) => r.itemType === 'sentence')
            .toArray(),
          db.practiceHistory
            .where('userId')
            .equals(userId)
            .filter((h) => h.module === 'sentence-building')
            .toArray(),
        ]);

        const toDeleteIds: string[] = [];
        const toPreserveSaved: UserProgress[] = [];
        const now = Date.now();

        for (const row of progRows) {
          if (row.savedLesson) {
            toPreserveSaved.push({
              ...row,
              masteryLevel: 'new',
              masteryScore: 0,
              attemptsCount: 0,
              correctCount: 0,
              incorrectCount: 0,
              streakCount: 0,
              isDifficult: false,
              lessonCompleted: false,
              lastPracticedAt: undefined,
              nextReviewAt: undefined,
              updatedAt: now,
              syncStatus: 'local',
            });
          } else {
            toDeleteIds.push(row.id);
          }
        }

        if (toDeleteIds.length > 0) await db.userProgress.bulkDelete(toDeleteIds);
        if (toPreserveSaved.length > 0) await db.userProgress.bulkPut(toPreserveSaved);
        if (revRows.length > 0) await db.revision.bulkDelete(revRows.map((r) => r.id));
        if (histRows.length > 0) await db.practiceHistory.bulkDelete(histRows.map((h) => h.id));

        affected =
          toDeleteIds.length + toPreserveSaved.length + revRows.length + histRows.length;
      }
    );
    return {
      ok: true,
      action: 'reset_progress',
      affectedCount: affected,
      messageEn:
        'Sentence Building practice progress was reset. Saved sentences, Notebook, Vocabulary, Grammar, Spelling, Reading, and Listening remain untouched.',
      messageBn:
        'বাক্য গঠন মডিউলের অগ্রগতি রিসেট করা হয়েছে। সংরক্ষিত বাক্য, নোটবুক ও অন্যান্য সব মডিউল সম্পূর্ণ অক্ষত আছে।',
    };
  } catch (err) {
    return {
      ok: false,
      action: 'reset_progress',
      affectedCount: 0,
      messageEn: 'Failed to reset Sentence Building progress.',
      messageBn: 'অগ্রগতি রিসেট করা যায়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

/**
 * Complete Sentence Building Reset: removes ONLY sentence-building user data (mistakes, progress, revision, history, moduleAccess, dailyActivity).
 * Personal Notebook entries can optionally stay or be cleared; keeping Notebook intact unless explicitly deleted, or strictly scoping to sentence-building.
 */
export async function performCompleteSentenceReset(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceDataOperationResult> {
  let affected = 0;
  try {
    await db.transaction(
      'rw',
      [
        db.mistakes,
        db.userProgress,
        db.revision,
        db.practiceHistory,
        db.dailyActivities,
        db.moduleAccess,
      ],
      async () => {
        const [mistakes, prog, rev, hist, daily, access] = await Promise.all([
          db.mistakes
            .where('userId')
            .equals(userId)
            .filter((m) => m.module === 'sentence-building' || m.itemType === 'sentence')
            .toArray(),
          db.userProgress
            .where('userId')
            .equals(userId)
            .filter((p) => p.itemType === 'sentence')
            .toArray(),
          db.revision
            .where('userId')
            .equals(userId)
            .filter((r) => r.itemType === 'sentence')
            .toArray(),
          db.practiceHistory
            .where('userId')
            .equals(userId)
            .filter((h) => h.module === 'sentence-building')
            .toArray(),
          db.dailyActivities
            .where('userId')
            .equals(userId)
            .filter((d) => d.activityId === 'daily-sentence-building')
            .toArray(),
          db.moduleAccess
            .where('[userId+moduleId]')
            .equals([userId, 'sentence-building'])
            .toArray(),
        ]);

        if (mistakes.length > 0) await db.mistakes.bulkDelete(mistakes.map((m) => m.id));
        if (prog.length > 0) await db.userProgress.bulkDelete(prog.map((p) => p.id));
        if (rev.length > 0) await db.revision.bulkDelete(rev.map((r) => r.id));
        if (hist.length > 0) await db.practiceHistory.bulkDelete(hist.map((h) => h.id));
        if (daily.length > 0) await db.dailyActivities.bulkDelete(daily.map((d) => d.id));
        if (access.length > 0) await db.moduleAccess.bulkDelete(access.map((a) => a.id));

        affected =
          mistakes.length +
          prog.length +
          rev.length +
          hist.length +
          daily.length +
          access.length;
      }
    );

    return {
      ok: true,
      action: 'complete_reset',
      affectedCount: affected,
      messageEn:
        'Sentence Building data was completely reset. All other modules (Vocabulary, Grammar, Spelling, Reading, Listening, Voice Studio) are untouched.',
      messageBn:
        'বাক্য গঠন মডিউলের ডেটা সম্পূর্ণ রিসেট করা হয়েছে। অন্য কোনো মডিউলের তথ্য পরিবর্তিত হয়নি।',
    };
  } catch (err) {
    return {
      ok: false,
      action: 'complete_reset',
      affectedCount: 0,
      messageEn: 'Failed to perform complete Sentence Building reset.',
      messageBn: 'সম্পূর্ণ রিসেট ব্যর্থ হয়েছে।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

export async function getSentenceOverviewMetrics(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceOverviewMetrics> {
  await ensureSentenceDatasetSeeded();

  const now = Date.now();
  const [exercises, progressRows, unresolvedMistakes, revisionRows, historyRows, notebookCount] =
    await Promise.all([
      db.sentenceExercises.toArray(),
      db.userProgress
        .where('userId')
        .equals(userId)
        .filter((p) => p.itemType === 'sentence')
        .toArray(),
      getDeduplicatedSentenceMistakes(userId, false),
      db.revision
        .where('userId')
        .equals(userId)
        .filter((r) => r.itemType === 'sentence' && r.status === 'due' && r.dueAt <= now)
        .toArray(),
      db.practiceHistory
        .where('userId')
        .equals(userId)
        .filter((h) => h.module === 'sentence-building')
        .toArray(),
      db.notebook
        .where('userId')
        .equals(userId)
        .filter((n) => n.linkedModule === 'sentence-building')
        .count(),
    ]);

  const exerciseMap = new Map<string, SentenceExercise>(exercises.map((e) => [e.id, e]));

  let attemptedSentencesCount = 0;
  let totalAttempts = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let learnedCount = 0;
  let savedCount = 0;

  const topicAgg = new Map<string, { attempts: number; correct: number }>();

  for (const prog of progressRows) {
    if (prog.attemptsCount > 0) attemptedSentencesCount += 1;
    if (prog.lessonCompleted) learnedCount += 1;
    if (prog.savedLesson) savedCount += 1;

    totalAttempts += prog.attemptsCount;
    correctCount += prog.correctCount;
    incorrectCount += prog.incorrectCount;

    const ex = exerciseMap.get(prog.itemId);
    if (ex && prog.attemptsCount > 0) {
      const curr = topicAgg.get(ex.grammarTopic) ?? { attempts: 0, correct: 0 };
      curr.attempts += prog.attemptsCount;
      curr.correct += prog.correctCount;
      topicAgg.set(ex.grammarTopic, curr);
    }
  }

  const accuracyPercent =
    totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : null;

  const totalPracticeSeconds = historyRows.reduce(
    (sum, item) => sum + (item.durationSeconds || 0),
    0
  );

  const dueSet = new Set<string>(revisionRows.map((r) => r.itemId));
  for (const m of unresolvedMistakes) {
    dueSet.add(m.itemId);
  }

  const topicStats: SentenceTopicProgressSummary[] = Array.from(topicAgg.entries())
    .map(([grammarTopic, agg]) => ({
      grammarTopic,
      attempts: agg.attempts,
      correct: agg.correct,
      accuracyPercent: agg.attempts > 0 ? Math.round((agg.correct / agg.attempts) * 100) : 0,
    }))
    .sort((a, b) => b.attempts - a.attempts);

  const difficultStructures = topicStats
    .filter((t) => t.accuracyPercent < 80)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
    .slice(0, 6);

  const dailyAgg = new Map<
    string,
    { sessionsCount: number; attempts: number; correct: number; durationSeconds: number }
  >();
  for (const session of historyRows) {
    const dateKey = getLocalDateKey(
      new Date(session.sessionEndedAt || session.sessionStartedAt)
    );
    const curr = dailyAgg.get(dateKey) ?? {
      sessionsCount: 0,
      attempts: 0,
      correct: 0,
      durationSeconds: 0,
    };
    curr.sessionsCount += 1;
    curr.attempts += session.questionsAttempted;
    curr.correct += session.questionsCorrect;
    curr.durationSeconds += session.durationSeconds || 0;
    dailyAgg.set(dateKey, curr);
  }

  const dailyHistory: SentenceDailyHistoryItem[] = Array.from(dailyAgg.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 10)
    .map(([dateKey, agg]) => ({
      dateKey,
      sessionsCount: agg.sessionsCount,
      attempts: agg.attempts,
      correct: agg.correct,
      accuracyPercent:
        agg.attempts > 0 ? Math.round((agg.correct / agg.attempts) * 100) : 0,
      durationSeconds: agg.durationSeconds,
    }));

  const verifiedSentencesCount = exercises.filter(
    (e) => e.verificationStatus === 'verified'
  ).length;
  const technicalSentencesCount = exercises.filter(
    (e) => e.categoryId === 'technology_cs'
  ).length;

  return {
    totalSentencesCount: exercises.length,
    verifiedSentencesCount,
    technicalSentencesCount,
    categoriesCount: SENTENCE_CATEGORIES.length,
    grammarTopicsCount: SENTENCE_GRAMMAR_TOPICS.length,
    attemptedSentencesCount,
    totalAttempts,
    correctCount,
    incorrectCount,
    accuracyPercent,
    totalPracticeSeconds,
    learnedCount,
    savedCount,
    unresolvedMistakesCount: unresolvedMistakes.length,
    dueRevisionCount: dueSet.size,
    notebookCount,
    difficultStructures,
    topicStats,
    dailyHistory,
  };
}

export async function getSentenceNotebookPairs(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceNotebookPair[]> {
  const rows = await db.notebook
    .where('userId')
    .equals(userId)
    .filter((n) => n.linkedModule === 'sentence-building')
    .toArray();

  return rows
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((row) => ({
      id: row.id,
      category: (row.category as SentenceCategoryId) || 'daily_life',
      banglaSentence: row.banglaSentence ?? row.title,
      englishSentence: row.englishSentence ?? row.content,
      personalNote: row.personalNote ?? '',
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      syncStatus: row.syncStatus,
    }));
}

export async function saveSentenceNotebookPair(
  input: {
    id?: string;
    category: SentenceCategoryId;
    banglaSentence: string;
    englishSentence: string;
    personalNote: string;
  },
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SentenceNotebookPair> {
  const now = Date.now();
  const existing = input.id ? await db.notebook.get(input.id) : undefined;
  const id = existing?.id ?? generateId('sbnote');

  const record: NotebookEntry = {
    id,
    userId,
    title: normalizeSentenceText(input.banglaSentence),
    content: normalizeSentenceText(input.englishSentence),
    banglaSentence: normalizeSentenceText(input.banglaSentence),
    englishSentence: normalizeSentenceText(input.englishSentence),
    personalNote: input.personalNote.trim(),
    category: input.category,
    linkedModule: 'sentence-building',
    tags: ['sentence-building', input.category],
    isPinned: existing?.isPinned ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    syncStatus: 'local',
  };

  await db.notebook.put(record);

  return {
    id: record.id,
    category: input.category,
    banglaSentence: record.banglaSentence ?? record.title,
    englishSentence: record.englishSentence ?? record.content,
    personalNote: record.personalNote ?? '',
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    syncStatus: record.syncStatus,
  };
}

export async function deleteSentenceNotebookPair(id: string): Promise<void> {
  await db.notebook.delete(id);
}
