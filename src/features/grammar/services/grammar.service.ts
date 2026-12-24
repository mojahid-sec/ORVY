import {
  ALL_GRAMMAR_LESSONS,
  GRAMMAR_ALL_QUESTIONS,
  GRAMMAR_LESSON_MAP,
  GRAMMAR_QUESTION_MAP,
} from '@/src/data/grammar/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { getLocalDateKey } from '@/src/features/dashboard/services/dashboard.service.ts';
import type {
  GrammarAttemptRecord,
  GrammarCategoryId,
  GrammarDailyHistoryPoint,
  GrammarDataOperationResult,
  GrammarEvaluationResult,
  GrammarLinkedVocabWord,
  GrammarMistakeItem,
  GrammarOverviewMetrics,
  GrammarPracticeConfig,
  GrammarPracticeMode,
  GrammarQuestion,
  GrammarRevisionSuggestion,
  GrammarTopicProgressItem,
  MasteryLevel,
  Mistake,
  PracticeHistoryRecord,
  RevisionRecord,
  UserProgress,
  Word,
} from '@/src/types/index.ts';
import { generateId } from '@/src/utils/index.ts';

export const GRAMMAR_UI_LANG_STORAGE_KEY = 'orvy:grammarUiLanguage';

const PARTS_OF_SPEECH_LESSON_IDS = new Set<string>([
  'basic_01_what_is_grammar',
  'basic_02_parts_of_speech_overview',
  'basic_03_nouns',
  'basic_04_pronouns',
  'basic_05_verbs',
  'basic_06_adjectives',
  'basic_07_adverbs',
  'basic_08_prepositions',
  'basic_09_conjunctions',
  'basic_10_interjections',
]);

const CONTRACTION_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["don't", 'do not'],
  ["doesn't", 'does not'],
  ["didn't", 'did not'],
  ["isn't", 'is not'],
  ["aren't", 'are not'],
  ["wasn't", 'was not'],
  ["weren't", 'were not'],
  ["haven't", 'have not'],
  ["hasn't", 'has not'],
  ["hadn't", 'had not'],
  ["won't", 'will not'],
  ["wouldn't", 'would not'],
  ["can't", 'cannot'],
  ["can't", 'can not'],
  ["couldn't", 'could not'],
  ["shouldn't", 'should not'],
  ["mustn't", 'must not'],
  ["i'm", 'i am'],
  ["you're", 'you are'],
  ["he's", 'he is'],
  ["she's", 'she is'],
  ["it's", 'it is'],
  ["we're", 'we are'],
  ["they're", 'they are'],
  ["i've", 'i have'],
  ["you've", 'you have'],
  ["we've", 'we have'],
  ["they've", 'they have'],
  ["i'll", 'i will'],
  ["you'll", 'you will'],
  ["he'll", 'he will'],
  ["she'll", 'she will'],
  ["we'll", 'we will'],
  ["they'll", 'they will'],
  ["i'd", 'i would'],
  ["you'd", 'you would'],
  ["he'd", 'he would'],
  ["she'd", 'she would'],
  ["we'd", 'we would'],
  ["they'd", 'they would'],
  ["there's", 'there is'],
  ["that's", 'that is'],
  ["what's", 'what is'],
  ["who's", 'who is'],
  ["let's", 'let us'],
];

export function normalizeGrammarText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function canonicalizeGrammarComparison(raw: string): string {
  return normalizeGrammarText(raw)
    .toLowerCase()
    .replace(/[,;]/g, ' ')
    .replace(/\s+([.!?])/g, '$1')
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function expandContractionVariants(text: string): string[] {
  const base = canonicalizeGrammarComparison(text);
  const variants = new Set<string>([base]);

  let expandedToFull = base;
  for (const [shortForm, fullForm] of CONTRACTION_PAIRS) {
    const escaped = shortForm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    expandedToFull = expandedToFull.replace(new RegExp(`\\b${escaped}\\b`, 'g'), fullForm);
  }
  variants.add(expandedToFull);

  let collapsedToShort = base;
  for (const [shortForm, fullForm] of CONTRACTION_PAIRS) {
    const escaped = fullForm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    collapsedToShort = collapsedToShort.replace(new RegExp(`\\b${escaped}\\b`, 'g'), shortForm);
  }
  variants.add(collapsedToShort);

  return Array.from(variants);
}

/**
 * Evaluates any of the 8 Grammar practice modes cleanly, handling apostrophes,
 * contractions, trailing punctuation tolerance, and explicit self-review for open translations.
 */
export function evaluateGrammarAnswer(
  question: GrammarQuestion,
  rawUserAnswer: string
): GrammarEvaluationResult {
  const cleanUser = normalizeGrammarText(rawUserAnswer);
  const cleanExpected = normalizeGrammarText(question.correctAnswer);

  if (!cleanUser) {
    return {
      status: 'incorrect',
      isCorrect: false,
      normalizedUserAnswer: '',
      expectedAnswer: cleanExpected,
      feedbackTitleEn: 'No answer entered',
      feedbackTitleBn: 'কোনো উত্তর দেওয়া হয়নি',
      feedbackDetailEn: question.explanationEn,
      feedbackDetailBn: question.explanationBn,
    };
  }

  const candidateAnswers = [
    question.correctAnswer,
    ...(question.acceptedAnswers ?? []),
  ];

  const expectedVariants = new Set<string>();
  for (const candidate of candidateAnswers) {
    for (const variant of expandContractionVariants(candidate)) {
      expectedVariants.add(variant);
    }
  }

  const userVariants = expandContractionVariants(cleanUser);
  const matched = userVariants.some((variant) => expectedVariants.has(variant));

  if (matched) {
    return {
      status: 'correct',
      isCorrect: true,
      normalizedUserAnswer: cleanUser,
      expectedAnswer: cleanExpected,
      feedbackTitleEn: 'Correct Answer!',
      feedbackTitleBn: 'সঠিক উত্তর!',
      feedbackDetailEn: question.explanationEn,
      feedbackDetailBn: question.explanationBn,
    };
  }

  // Transparent Self-Review for open-ended Bangla-to-English translations and free real-life responses
  if (
    question.supportsSelfReview &&
    (!question.options || question.options.length === 0) &&
    cleanUser.length >= 3
  ) {
    return {
      status: 'needs_self_review',
      isCorrect: false,
      normalizedUserAnswer: cleanUser,
      expectedAnswer: cleanExpected,
      feedbackTitleEn: 'Compare Your Sentence With the Model Answer',
      feedbackTitleBn: 'নমুনা উত্তরের সাথে আপনার বাক্যটি মিলিয়ে দেখুন',
      feedbackDetailEn: question.explanationEn,
      feedbackDetailBn: question.explanationBn,
    };
  }

  return {
    status: 'incorrect',
    isCorrect: false,
    normalizedUserAnswer: cleanUser,
    expectedAnswer: cleanExpected,
    feedbackTitleEn: 'Needs Correction',
    feedbackTitleBn: 'উত্তরটি সংশোধন প্রয়োজন',
    feedbackDetailEn: question.whyIncorrectEn || question.explanationEn,
    feedbackDetailBn: question.whyIncorrectBn || question.explanationBn,
  };
}

function computeMasteryLevel(
  attemptsCount: number,
  correctCount: number,
  streakCount: number
): { masteryScore: number; masteryLevel: MasteryLevel } {
  if (attemptsCount <= 0) {
    return { masteryScore: 0, masteryLevel: 'new' };
  }
  const ratio = correctCount / attemptsCount;
  const streakBonus = Math.min(20, streakCount * 5);
  const score = Math.max(0, Math.min(100, Math.round(ratio * 80 + streakBonus)));
  let masteryLevel: MasteryLevel = 'learning';
  if (attemptsCount >= 3 && ratio >= 0.85 && streakCount >= 2) {
    masteryLevel = 'mastered';
  } else if (attemptsCount >= 2 && ratio >= 0.6) {
    masteryLevel = 'familiar';
  }
  return { masteryScore: score, masteryLevel };
}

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

export async function lookupGrammarVocabWords(
  keywords: readonly string[]
): Promise<GrammarLinkedVocabWord[]> {
  const normalizedKeys = Array.from(
    new Set(
      keywords
        .map((k) => normalizeGrammarText(k).toLowerCase())
        .filter((k) => k.length > 0)
    )
  );

  if (normalizedKeys.length === 0) {
    return [];
  }

  const rows = await db.words
    .where('normalizedHeadword')
    .anyOf(normalizedKeys)
    .toArray();

  const wordByNormalized = new Map<string, Word>();
  for (const row of rows) {
    if (!wordByNormalized.has(row.normalizedHeadword)) {
      wordByNormalized.set(row.normalizedHeadword, row);
    }
  }

  const result: GrammarLinkedVocabWord[] = [];
  for (const key of normalizedKeys) {
    const word = wordByNormalized.get(key);
    if (!word || !word.primaryBanglaMeaning?.trim()) {
      continue;
    }
    result.push({
      wordId: word.id,
      headword: word.headword,
      primaryBanglaMeaning: word.primaryBanglaMeaning,
      banglaPronunciation: word.pronunciation?.trim() || undefined,
      cefrLevel: word.cefrLevel,
      partOfSpeech: word.partsOfSpeech[0],
    });
  }

  return result;
}

export async function getDeduplicatedGrammarMistakes(
  userId: string = DEFAULT_LOCAL_USER_ID,
  includeResolved: boolean = true
): Promise<Mistake[]> {
  const rows = await db.mistakes
    .where('userId')
    .equals(userId)
    .filter((m) => m.module === 'grammar' || m.itemType === 'grammar')
    .toArray();

  const canonicalMap = new Map<string, Mistake>();
  for (const row of rows) {
    const key = row.questionId ?? row.itemId;
    const existing = canonicalMap.get(key);
    if (!existing) {
      canonicalMap.set(key, row);
      continue;
    }
    const useIncoming =
      row.lastOccurredAt > existing.lastOccurredAt ||
      (row.lastOccurredAt === existing.lastOccurredAt && row.errorCount >= existing.errorCount);
    canonicalMap.set(key, {
      ...(useIncoming ? row : existing),
      errorCount: Math.max(existing.errorCount, row.errorCount),
      createdAt: Math.min(existing.createdAt, row.createdAt),
    });
  }

  const list = Array.from(canonicalMap.values());
  return includeResolved ? list : list.filter((m) => !m.resolved);
}

export async function markGrammarLessonViewed(
  lessonId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  if (!GRAMMAR_LESSON_MAP.has(lessonId)) {
    return;
  }
  const now = Date.now();

  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'grammar', lessonId])
      .first();

    if (existing) {
      await db.userProgress.put({
        ...existing,
        lessonViewed: true,
        lastViewedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      await db.userProgress.add({
        id: generateId('gprog'),
        userId,
        itemType: 'grammar',
        itemId: lessonId,
        masteryLevel: 'new',
        masteryScore: 0,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        streakCount: 0,
        lessonViewed: true,
        lessonCompleted: false,
        savedLesson: false,
        isDifficult: false,
        lastViewedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });
}

export async function toggleGrammarLessonCompleted(
  lessonId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const now = Date.now();
  let nextCompleted = true;

  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'grammar', lessonId])
      .first();

    if (existing) {
      nextCompleted = !Boolean(existing.lessonCompleted);
      await db.userProgress.put({
        ...existing,
        lessonViewed: true,
        lessonCompleted: nextCompleted,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      nextCompleted = true;
      await db.userProgress.add({
        id: generateId('gprog'),
        userId,
        itemType: 'grammar',
        itemId: lessonId,
        masteryLevel: 'familiar',
        masteryScore: 60,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        streakCount: 0,
        lessonViewed: true,
        lessonCompleted: true,
        savedLesson: false,
        isDifficult: false,
        lastViewedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });

  return nextCompleted;
}

export async function toggleGrammarLessonSaved(
  lessonId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const now = Date.now();
  let nextSaved = true;

  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'grammar', lessonId])
      .first();

    if (existing) {
      nextSaved = !Boolean(existing.savedLesson);
      if (
        !nextSaved &&
        existing.attemptsCount === 0 &&
        !existing.lessonViewed &&
        !existing.lessonCompleted &&
        !existing.isDifficult
      ) {
        await db.userProgress.delete(existing.id);
      } else {
        await db.userProgress.put({
          ...existing,
          savedLesson: nextSaved,
          updatedAt: now,
          syncStatus: 'local',
        });
      }
    } else {
      nextSaved = true;
      await db.userProgress.add({
        id: generateId('gprog'),
        userId,
        itemType: 'grammar',
        itemId: lessonId,
        masteryLevel: 'new',
        masteryScore: 0,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        streakCount: 0,
        lessonViewed: false,
        lessonCompleted: false,
        savedLesson: true,
        isDifficult: false,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });

  return nextSaved;
}

export async function toggleGrammarTopicDifficult(
  lessonId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const now = Date.now();
  let nextDifficult = true;

  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'grammar', lessonId])
      .first();

    if (existing) {
      nextDifficult = !Boolean(existing.isDifficult);
      await db.userProgress.put({
        ...existing,
        isDifficult: nextDifficult,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      nextDifficult = true;
      await db.userProgress.add({
        id: generateId('gprog'),
        userId,
        itemType: 'grammar',
        itemId: lessonId,
        masteryLevel: 'learning',
        masteryScore: 0,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        streakCount: 0,
        lessonViewed: false,
        lessonCompleted: false,
        savedLesson: false,
        isDifficult: true,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });

  return nextDifficult;
}

export async function recordGrammarAttempt(
  question: GrammarQuestion,
  userAnswer: string,
  isSkipped: boolean,
  isCorrectOverride?: boolean,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarEvaluationResult> {
  const evaluated = evaluateGrammarAnswer(question, userAnswer);
  const effectiveCorrect =
    isCorrectOverride !== undefined ? isCorrectOverride && !isSkipped : evaluated.isCorrect && !isSkipped;

  const finalResult: GrammarEvaluationResult =
    isCorrectOverride === true
      ? {
          status: 'correct',
          isCorrect: true,
          isSelfReviewed: true,
          normalizedUserAnswer: evaluated.normalizedUserAnswer,
          expectedAnswer: evaluated.expectedAnswer,
          feedbackTitleEn: 'Accepted via Self-Review',
          feedbackTitleBn: 'স্ব-মূল্যায়নে সঠিক হিসেবে গ্রহণ করা হয়েছে',
          feedbackDetailEn: question.explanationEn,
          feedbackDetailBn: question.explanationBn,
        }
      : isCorrectOverride === false
        ? {
            status: 'incorrect',
            isCorrect: false,
            isSelfReviewed: true,
            normalizedUserAnswer: evaluated.normalizedUserAnswer,
            expectedAnswer: evaluated.expectedAnswer,
            feedbackTitleEn: 'Marked for More Practice',
            feedbackTitleBn: 'আরও অনুশীলনের জন্য ভুল তালিকায় সংরক্ষিত',
            feedbackDetailEn: question.explanationEn,
            feedbackDetailBn: question.explanationBn,
          }
        : evaluated;

  const now = Date.now();
  const lessonId = question.lessonId;
  const DAY_MS = 86_400_000;

  await db.transaction('rw', [db.userProgress, db.mistakes, db.revision], async () => {
    // 1. Update lesson-level UserProgress
    const existingProg = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'grammar', lessonId])
      .first();

    const nextAttempts = (existingProg?.attemptsCount ?? 0) + 1;
    const nextCorrect = (existingProg?.correctCount ?? 0) + (effectiveCorrect ? 1 : 0);
    const nextIncorrect = (existingProg?.incorrectCount ?? 0) + (effectiveCorrect ? 0 : 1);
    const nextStreak = effectiveCorrect ? (existingProg?.streakCount ?? 0) + 1 : 0;
    const { masteryScore, masteryLevel } = computeMasteryLevel(
      nextAttempts,
      nextCorrect,
      nextStreak
    );

    const existingRev = await db.revision
      .where('[userId+itemType+itemId]')
      .equals([userId, 'grammar', lessonId])
      .first();

    let nextIntervalDays = existingRev?.intervalDays ?? 1;
    let nextEaseFactor = existingRev?.easeFactor ?? 2.5;
    let nextRepetitions = existingRev?.repetitions ?? 0;
    let nextLapses = existingRev?.lapses ?? 0;

    if (effectiveCorrect) {
      nextRepetitions += 1;
      if (nextRepetitions === 1) {
        nextIntervalDays = 1;
      } else if (nextRepetitions === 2) {
        nextIntervalDays = 3;
      } else if (nextRepetitions === 3) {
        nextIntervalDays = 7;
      } else {
        nextIntervalDays = Math.min(30, Math.round(nextIntervalDays * nextEaseFactor));
      }
      nextEaseFactor = Math.min(2.8, Number((nextEaseFactor + 0.05).toFixed(2)));
    } else {
      nextRepetitions = 0;
      nextLapses += 1;
      nextIntervalDays = 1;
      nextEaseFactor = Math.max(1.3, Number((nextEaseFactor - 0.15).toFixed(2)));
    }

    const nextDueAt = effectiveCorrect ? now + nextIntervalDays * DAY_MS : now;

    await db.userProgress.put({
      id: existingProg?.id ?? generateId('gprog'),
      userId,
      itemType: 'grammar',
      itemId: lessonId,
      masteryLevel,
      masteryScore,
      attemptsCount: nextAttempts,
      correctCount: nextCorrect,
      incorrectCount: nextIncorrect,
      streakCount: nextStreak,
      isDifficult: effectiveCorrect
        ? Boolean(existingProg?.isDifficult && nextIncorrect > nextCorrect)
        : true,
      lessonViewed: existingProg?.lessonViewed ?? true,
      lessonCompleted: existingProg?.lessonCompleted ?? false,
      savedLesson: existingProg?.savedLesson ?? false,
      lastViewedAt: existingProg?.lastViewedAt ?? now,
      lastPracticedAt: now,
      nextReviewAt: nextDueAt,
      updatedAt: now,
      syncStatus: 'local',
    });

    await db.revision.put({
      id: existingRev?.id ?? generateId('grev'),
      userId,
      itemType: 'grammar',
      itemId: lessonId,
      intervalDays: nextIntervalDays,
      easeFactor: nextEaseFactor,
      repetitions: nextRepetitions,
      lapses: nextLapses,
      status: effectiveCorrect
        ? nextRepetitions >= 4
          ? 'graduated'
          : 'scheduled'
        : 'due',
      dueAt: nextDueAt,
      lastReviewedAt: now,
      updatedAt: now,
      syncStatus: 'local',
    });

    // 2. Canonical per-question Mistake management (deduplicating non-unique compound index)
    const matchingMistakes = await db.mistakes
      .where('[userId+itemType+itemId]')
      .equals([userId, 'grammar', question.id])
      .toArray();

    if (matchingMistakes.length > 0) {
      const sorted = [...matchingMistakes].sort((a, b) => b.lastOccurredAt - a.lastOccurredAt);
      const primary = sorted[0]!;
      const duplicateIds = sorted.slice(1).map((m) => m.id);
      if (duplicateIds.length > 0) {
        await db.mistakes.bulkDelete(duplicateIds);
      }

      if (effectiveCorrect) {
        await db.mistakes.put({
          ...primary,
          topicId: lessonId,
          grammarMode: question.mode,
          explanationEn: question.explanationEn,
          explanationBn: question.explanationBn,
          resolved: true,
          lastOccurredAt: now,
          syncStatus: 'local',
        });
      } else {
        await db.mistakes.put({
          ...primary,
          topicId: lessonId,
          grammarMode: question.mode,
          prompt: `${question.promptEn} — ${question.promptBn}`,
          userAnswer: isSkipped ? '(Skipped)' : finalResult.normalizedUserAnswer || '(Empty)',
          expectedAnswer: question.correctAnswer,
          explanationEn: question.whyIncorrectEn || question.explanationEn,
          explanationBn: question.whyIncorrectBn || question.explanationBn,
          errorCount:
            sorted.reduce((maxErr, m) => Math.max(maxErr, m.errorCount), primary.errorCount) + 1,
          resolved: false,
          lastOccurredAt: now,
          syncStatus: 'local',
        });
      }
    } else if (!effectiveCorrect) {
      await db.mistakes.add({
        id: generateId('gmist'),
        userId,
        module: 'grammar',
        itemType: 'grammar',
        itemId: question.id,
        questionId: question.id,
        topicId: lessonId,
        grammarMode: question.mode,
        prompt: `${question.promptEn} — ${question.promptBn}`,
        userAnswer: isSkipped ? '(Skipped)' : finalResult.normalizedUserAnswer || '(Empty)',
        expectedAnswer: question.correctAnswer,
        explanationEn: question.whyIncorrectEn || question.explanationEn,
        explanationBn: question.whyIncorrectBn || question.explanationBn,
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

export async function recordGrammarSessionCompleted(
  sessionStartedAt: number,
  attempts: readonly GrammarAttemptRecord[],
  options?: {
    practiceScope?: string;
    challengeDurationMinutes?: number;
    userId?: string;
  }
): Promise<void> {
  if (attempts.length === 0) {
    return;
  }
  const userId = options?.userId ?? DEFAULT_LOCAL_USER_ID;
  const sessionEndedAt = Date.now();
  const durationSeconds = Math.max(1, Math.round((sessionEndedAt - sessionStartedAt) / 1000));
  const questionsAttempted = attempts.length;
  const questionsCorrect = attempts.filter((a) => a.isCorrect).length;
  const accuracyPercent = Math.round((questionsCorrect / questionsAttempted) * 100);
  const uniqueLessonIds = Array.from(new Set(attempts.map((a) => a.lessonId)));

  const record: PracticeHistoryRecord = {
    id: generateId('ghist'),
    userId,
    module: 'grammar',
    sessionStartedAt,
    sessionEndedAt,
    durationSeconds,
    questionsAttempted,
    questionsCorrect,
    accuracyPercent,
    itemIds: uniqueLessonIds,
    challengeDurationMinutes:
      options?.challengeDurationMinutes && options.challengeDurationMinutes > 0
        ? options.challengeDurationMinutes
        : undefined,
    practiceScope: options?.practiceScope,
    syncStatus: 'local',
  };

  await db.practiceHistory.add(record);
}

/**
 * Selects & prioritizes grammar practice questions using Smart Revision:
 * 1. Unresolved mistakes & due revision / difficult topics first
 * 2. Unpracticed / learning topics second
 * 3. Mastered topics last (to reduce repeating already-mastered material)
 */
export async function buildGrammarPracticeQuestions(
  config: GrammarPracticeConfig,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarQuestion[]> {
  const now = Date.now();
  const [progressRows, unresolvedMistakes, revisionRows] = await Promise.all([
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'grammar')
      .toArray(),
    getDeduplicatedGrammarMistakes(userId, false),
    db.revision
      .where('userId')
      .equals(userId)
      .filter((r) => r.itemType === 'grammar')
      .toArray(),
  ]);

  const progressByLesson = new Map<string, UserProgress>(
    progressRows.map((p) => [p.itemId, p])
  );
  const revisionByLesson = new Map<string, RevisionRecord>(
    revisionRows.map((r) => [r.itemId, r])
  );
  const unresolvedQuestionIds = new Set<string>(
    unresolvedMistakes.map((m) => m.questionId ?? m.itemId)
  );
  const unresolvedLessonIds = new Set<string>(
    unresolvedMistakes
      .map((m) => m.topicId ?? GRAMMAR_QUESTION_MAP.get(m.questionId ?? m.itemId)?.lessonId)
      .filter((id): id is string => Boolean(id))
  );

  let pool = GRAMMAR_ALL_QUESTIONS.slice();

  // Challenge preset scopes
  if (config.challengeType === 'tense_challenge') {
    pool = pool.filter((q) => q.categoryId === 'tenses');
  } else if (config.challengeType === 'parts_of_speech') {
    pool = pool.filter((q) => PARTS_OF_SPEECH_LESSON_IDS.has(q.lessonId));
  } else if (config.challengeType === 'sentence_correction_challenge') {
    pool = pool.filter(
      (q) => q.mode === 'sentence_correction' || q.mode === 'correct_mistake'
    );
  }

  // Granular user filters
  if (config.categoryId !== 'all') {
    pool = pool.filter((q) => q.categoryId === config.categoryId);
  }
  if (config.lessonId !== 'all') {
    pool = pool.filter((q) => q.lessonId === config.lessonId);
  }
  if (config.mode !== 'mixed') {
    pool = pool.filter((q) => q.mode === config.mode);
  }
  if (config.difficulty !== 'all') {
    pool = pool.filter((q) => q.difficulty === config.difficulty);
  }

  if (config.mistakesOnly) {
    pool = pool.filter((q) => unresolvedQuestionIds.has(q.id));
  } else if (config.revisionOnly) {
    const revisionFiltered = pool.filter((q) => {
      if (unresolvedQuestionIds.has(q.id) || unresolvedLessonIds.has(q.lessonId)) {
        return true;
      }
      const prog = progressByLesson.get(q.lessonId);
      const rev = revisionByLesson.get(q.lessonId);
      if (prog?.isDifficult) {
        return true;
      }
      if (rev && rev.dueAt <= now) {
        return true;
      }
      return false;
    });
    if (revisionFiltered.length > 0) {
      pool = revisionFiltered;
    }
  }

  if (pool.length === 0) {
    return [];
  }

  // Tiered prioritization for Smart Revision
  const tierPriorityMistakes: GrammarQuestion[] = [];
  const tierDueOrDifficult: GrammarQuestion[] = [];
  const tierLearningOrNew: GrammarQuestion[] = [];
  const tierMastered: GrammarQuestion[] = [];

  for (const question of pool) {
    const prog = progressByLesson.get(question.lessonId);
    const rev = revisionByLesson.get(question.lessonId);

    if (unresolvedQuestionIds.has(question.id)) {
      tierPriorityMistakes.push(question);
    } else if (
      unresolvedLessonIds.has(question.lessonId) ||
      prog?.isDifficult ||
      (rev && rev.dueAt <= now)
    ) {
      tierDueOrDifficult.push(question);
    } else if (!prog || prog.masteryLevel !== 'mastered') {
      tierLearningOrNew.push(question);
    } else {
      tierMastered.push(question);
    }
  }

  const ordered = [
    ...shuffleArray(tierPriorityMistakes),
    ...shuffleArray(tierDueOrDifficult),
    ...shuffleArray(tierLearningOrNew),
    ...shuffleArray(tierMastered),
  ];

  // When practicing a specific single topic, return its focused questions directly (up to config.questionCount)
  if (config.lessonId !== 'all') {
    return ordered.slice(0, Math.min(config.questionCount, ordered.length));
  }

  // Spread across different lessons in mixed/category sessions so consecutive questions feel varied
  const interleaved: GrammarQuestion[] = [];
  const remaining = [...ordered];
  let lastLessonId: string | null = null;

  while (remaining.length > 0 && interleaved.length < config.questionCount) {
    const diffLessonIndex = remaining.findIndex((q) => q.lessonId !== lastLessonId);
    const pickIndex = diffLessonIndex >= 0 ? diffLessonIndex : 0;
    const [picked] = remaining.splice(pickIndex, 1);
    if (picked) {
      interleaved.push(picked);
      lastLessonId = picked.lessonId;
    }
  }

  return interleaved;
}

export async function getGrammarTopicProgressList(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarTopicProgressItem[]> {
  const progressRows = await db.userProgress
    .where('userId')
    .equals(userId)
    .filter((p) => p.itemType === 'grammar')
    .toArray();

  const progressMap = new Map<string, UserProgress>(
    progressRows.map((p) => [p.itemId, p])
  );

  return ALL_GRAMMAR_LESSONS.map((lesson) => {
    const row = progressMap.get(lesson.id);
    const attempts = row?.attemptsCount ?? 0;
    const correct = row?.correctCount ?? 0;
    const incorrect = row?.incorrectCount ?? 0;
    return {
      lessonId: lesson.id,
      categoryId: lesson.categoryId,
      titleEn: lesson.titleEn,
      titleBn: lesson.titleBn,
      difficulty: lesson.difficulty,
      lessonViewed: Boolean(row?.lessonViewed),
      lessonCompleted: Boolean(row?.lessonCompleted),
      savedLesson: Boolean(row?.savedLesson),
      isDifficult: Boolean(row?.isDifficult),
      attemptsCount: attempts,
      correctCount: correct,
      incorrectCount: incorrect,
      accuracyPercent: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
      masteryLevel: row?.masteryLevel ?? 'new',
      masteryScore: row?.masteryScore ?? 0,
      streakCount: row?.streakCount ?? 0,
      lastPracticedAt: row?.lastPracticedAt,
      nextReviewAt: row?.nextReviewAt,
    };
  });
}

export async function getGrammarSavedTopics(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarTopicProgressItem[]> {
  const allTopics = await getGrammarTopicProgressList(userId);
  return allTopics.filter((item) => item.savedLesson || item.isDifficult);
}

export async function queryGrammarMistakes(
  filters: {
    searchQuery?: string;
    categoryId?: GrammarCategoryId | 'all';
    mode?: GrammarPracticeMode | 'all';
    includeResolved?: boolean;
  },
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarMistakeItem[]> {
  const [dedupedMistakes, progressRows] = await Promise.all([
    getDeduplicatedGrammarMistakes(userId, filters.includeResolved ?? false),
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'grammar')
      .toArray(),
  ]);

  const progressByLesson = new Map<string, UserProgress>(
    progressRows.map((p) => [p.itemId, p])
  );

  const search = (filters.searchQuery ?? '').trim().toLowerCase();
  const items: GrammarMistakeItem[] = [];

  for (const row of dedupedMistakes) {
    const qId = row.questionId ?? row.itemId;
    const question = GRAMMAR_QUESTION_MAP.get(qId);
    const lessonId = row.topicId ?? question?.lessonId ?? '';
    const lesson = GRAMMAR_LESSON_MAP.get(lessonId);

    if (!question || !lesson) {
      continue;
    }
    if (filters.categoryId && filters.categoryId !== 'all' && lesson.categoryId !== filters.categoryId) {
      continue;
    }
    if (filters.mode && filters.mode !== 'all' && question.mode !== filters.mode) {
      continue;
    }

    if (search) {
      const haystack = [
        lesson.titleEn,
        lesson.titleBn,
        question.promptEn,
        question.promptBn,
        row.userAnswer,
        row.expectedAnswer,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) {
        continue;
      }
    }

    const prog = progressByLesson.get(lesson.id);

    items.push({
      mistakeId: row.id,
      questionId: question.id,
      lessonId: lesson.id,
      categoryId: lesson.categoryId,
      lessonTitleEn: lesson.titleEn,
      lessonTitleBn: lesson.titleBn,
      mode: question.mode,
      promptEn: question.promptEn,
      promptBn: question.promptBn,
      userAnswer: row.userAnswer,
      expectedAnswer: row.expectedAnswer,
      explanationEn: row.explanationEn || question.explanationEn,
      explanationBn: row.explanationBn || question.explanationBn,
      errorCount: row.errorCount,
      resolved: row.resolved,
      lastOccurredAt: row.lastOccurredAt,
      createdAt: row.createdAt,
      isTopicSaved: Boolean(prog?.savedLesson),
      isTopicDifficult: Boolean(prog?.isDifficult),
    });
  }

  items.sort((a, b) => {
    if (a.resolved !== b.resolved) {
      return a.resolved ? 1 : -1;
    }
    if (b.errorCount !== a.errorCount) {
      return b.errorCount - a.errorCount;
    }
    return b.lastOccurredAt - a.lastOccurredAt;
  });

  return items;
}

export async function getGrammarRevisionSuggestions(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarRevisionSuggestion[]> {
  const now = Date.now();
  const [topicList, unresolvedMistakes, revisionRows] = await Promise.all([
    getGrammarTopicProgressList(userId),
    getDeduplicatedGrammarMistakes(userId, false),
    db.revision
      .where('userId')
      .equals(userId)
      .filter((r) => r.itemType === 'grammar')
      .toArray(),
  ]);

  const revisionMap = new Map<string, RevisionRecord>(
    revisionRows.map((r) => [r.itemId, r])
  );

  const mistakeCountByLesson = new Map<string, number>();
  for (const mistake of unresolvedMistakes) {
    const qId = mistake.questionId ?? mistake.itemId;
    const lessonId = mistake.topicId ?? GRAMMAR_QUESTION_MAP.get(qId)?.lessonId;
    if (lessonId) {
      mistakeCountByLesson.set(lessonId, (mistakeCountByLesson.get(lessonId) ?? 0) + 1);
    }
  }

  const suggestions: GrammarRevisionSuggestion[] = [];

  for (const topic of topicList) {
    const unresolvedCount = mistakeCountByLesson.get(topic.lessonId) ?? 0;
    const rev = revisionMap.get(topic.lessonId);
    const isDue = Boolean(rev && rev.dueAt <= now);

    let priorityScore = 0;
    let reasonEn = '';
    let reasonBn = '';

    if (unresolvedCount > 0) {
      priorityScore += unresolvedCount * 50;
      reasonEn = `${unresolvedCount} unresolved ${unresolvedCount === 1 ? 'mistake' : 'mistakes'} to review`;
      reasonBn = `সংশোধনের জন্য ${unresolvedCount}টি অমীমাংসিত ভুল রয়েছে`;
    }
    if (isDue) {
      priorityScore += 30;
      if (!reasonEn) {
        reasonEn = 'Scheduled for spaced repetition today';
        reasonBn = 'আজকের স্মার্ট রিভিশনের সময় হয়েছে';
      }
    }
    if (topic.isDifficult) {
      priorityScore += 20;
      if (!reasonEn) {
        reasonEn = 'Marked as difficult for extra practice';
        reasonBn = 'কঠিন অধ্যায় হিসেবে চিহ্নিত';
      }
    }
    if (topic.accuracyPercent !== null && topic.accuracyPercent < 75) {
      priorityScore += 75 - topic.accuracyPercent;
      if (!reasonEn) {
        reasonEn = `Current accuracy is ${topic.accuracyPercent}% — strengthen this rule`;
        reasonBn = `বর্তমান নির্ভুলতা ${topic.accuracyPercent}% — নিয়মটি ঝালাই করুন`;
      }
    }

    if (priorityScore > 0) {
      suggestions.push({
        lessonId: topic.lessonId,
        categoryId: topic.categoryId,
        titleEn: topic.titleEn,
        titleBn: topic.titleBn,
        reasonEn,
        reasonBn,
        priorityScore,
        unresolvedMistakesCount: unresolvedCount,
        accuracyPercent: topic.accuracyPercent,
        isDue,
        isDifficult: topic.isDifficult,
      });
    }
  }

  suggestions.sort((a, b) => b.priorityScore - a.priorityScore);
  return suggestions;
}

export async function getGrammarOverviewMetrics(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarOverviewMetrics> {
  const now = Date.now();
  const [topicList, unresolvedMistakes, revisionRows, historyRows] = await Promise.all([
    getGrammarTopicProgressList(userId),
    getDeduplicatedGrammarMistakes(userId, false),
    db.revision
      .where('userId')
      .equals(userId)
      .filter((r) => r.itemType === 'grammar' && r.status === 'due' && r.dueAt <= now)
      .toArray(),
    db.practiceHistory
      .where('userId')
      .equals(userId)
      .filter((h) => h.module === 'grammar')
      .toArray(),
  ]);

  let lessonsViewedCount = 0;
  let lessonsCompletedCount = 0;
  let savedLessonsCount = 0;
  let difficultTopicsCount = 0;
  let totalAttempts = 0;
  let correctAnswers = 0;
  let incorrectAnswers = 0;

  for (const item of topicList) {
    if (item.lessonViewed) {
      lessonsViewedCount += 1;
    }
    if (item.lessonCompleted) {
      lessonsCompletedCount += 1;
    }
    if (item.savedLesson) {
      savedLessonsCount += 1;
    }
    if (item.isDifficult) {
      difficultTopicsCount += 1;
    }
    totalAttempts += item.attemptsCount;
    correctAnswers += item.correctCount;
    incorrectAnswers += item.incorrectCount;
  }

  const accuracyPercent =
    totalAttempts > 0 ? Math.round((correctAnswers / totalAttempts) * 100) : null;

  const dueTopicSet = new Set<string>(revisionRows.map((r) => r.itemId));
  for (const mistake of unresolvedMistakes) {
    const qId = mistake.questionId ?? mistake.itemId;
    const lessonId = mistake.topicId ?? GRAMMAR_QUESTION_MAP.get(qId)?.lessonId;
    if (lessonId) {
      dueTopicSet.add(lessonId);
    }
  }

  const weakTopics = topicList
    .filter((t) => t.attemptsCount > 0 && (t.incorrectCount > 0 || (t.accuracyPercent ?? 100) < 75))
    .sort((a, b) => (a.accuracyPercent ?? 100) - (b.accuracyPercent ?? 100))
    .slice(0, 6);

  const dailyMap = new Map<
    string,
    { sessionsCount: number; attempts: number; correct: number }
  >();

  for (const session of historyRows) {
    const dateKey = getLocalDateKey(
      new Date(session.sessionEndedAt || session.sessionStartedAt)
    );
    const curr = dailyMap.get(dateKey) ?? { sessionsCount: 0, attempts: 0, correct: 0 };
    curr.sessionsCount += 1;
    curr.attempts += session.questionsAttempted;
    curr.correct += session.questionsCorrect;
    dailyMap.set(dateKey, curr);
  }

  const dailyHistory: GrammarDailyHistoryPoint[] = Array.from(dailyMap.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 7)
    .map(([dateKey, agg]) => ({
      dateKey,
      sessionsCount: agg.sessionsCount,
      attempts: agg.attempts,
      correct: agg.correct,
      accuracyPercent:
        agg.attempts > 0 ? Math.round((agg.correct / agg.attempts) * 100) : 0,
    }));

  return {
    totalLessons: ALL_GRAMMAR_LESSONS.length,
    totalQuestions: GRAMMAR_ALL_QUESTIONS.length,
    lessonsViewedCount,
    lessonsCompletedCount,
    savedLessonsCount,
    difficultTopicsCount,
    totalAttempts,
    correctAnswers,
    incorrectAnswers,
    accuracyPercent,
    unresolvedMistakesCount: unresolvedMistakes.length,
    dueRevisionTopicsCount: dueTopicSet.size,
    sessionsCompletedCount: historyRows.length,
    weakTopics,
    dailyHistory,
  };
}

export async function deleteGrammarMistakeRecords(
  questionIds: readonly string[],
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarDataOperationResult> {
  if (questionIds.length === 0) {
    return {
      ok: true,
      action: 'delete_selected_mistakes',
      affectedCount: 0,
      messageEn: 'No grammar mistakes were selected.',
      messageBn: 'মুছে ফেলার জন্য কোনো ভুল উত্তর নির্বাচন করা হয়নি।',
    };
  }

  const targetSet = new Set(questionIds);
  let deletedCount = 0;

  try {
    await db.transaction('rw', db.mistakes, async () => {
      const rows = await db.mistakes
        .where('userId')
        .equals(userId)
        .filter(
          (m) =>
            (m.module === 'grammar' || m.itemType === 'grammar') &&
            targetSet.has(m.questionId ?? m.itemId)
        )
        .toArray();

      if (rows.length > 0) {
        await db.mistakes.bulkDelete(rows.map((r) => r.id));
        deletedCount = rows.length;
      }
    });

    return {
      ok: true,
      action: 'delete_selected_mistakes',
      affectedCount: deletedCount,
      messageEn: `Removed ${deletedCount} selected grammar ${deletedCount === 1 ? 'mistake' : 'mistakes'}.`,
      messageBn: `নির্বাচিত ${deletedCount}টি ব্যাকরণের ভুল উত্তর মুছে ফেলা হয়েছে।`,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'delete_selected_mistakes',
      affectedCount: 0,
      messageEn: 'Failed to delete selected grammar mistakes.',
      messageBn: 'নির্বাচিত ভুল উত্তরগুলো মুছে ফেলা যায়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

export async function clearAllGrammarMistakes(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarDataOperationResult> {
  let deletedCount = 0;
  try {
    await db.transaction('rw', db.mistakes, async () => {
      const rows = await db.mistakes
        .where('userId')
        .equals(userId)
        .filter((m) => m.module === 'grammar' || m.itemType === 'grammar')
        .toArray();
      if (rows.length > 0) {
        await db.mistakes.bulkDelete(rows.map((r) => r.id));
        deletedCount = rows.length;
      }
    });

    return {
      ok: true,
      action: 'clear_mistakes',
      affectedCount: deletedCount,
      messageEn:
        deletedCount > 0
          ? `Cleared all ${deletedCount} grammar mistake records. Saved lessons and other modules remain intact.`
          : 'No grammar mistakes to clear.',
      messageBn:
        deletedCount > 0
          ? `সব ${deletedCount}টি ব্যাকরণের ভুল উত্তর মুছে ফেলা হয়েছে। সংরক্ষিত অধ্যায় ও অন্যান্য মডিউল অক্ষত আছে।`
          : 'মুছে ফেলার মতো কোনো ব্যাকরণের ভুল উত্তর নেই।',
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'clear_mistakes',
      affectedCount: 0,
      messageEn: 'Failed to clear grammar mistakes.',
      messageBn: 'ব্যাকরণের ভুল উত্তরগুলো মুছে ফেলা যায়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

/**
 * Resets Grammar progress, accuracy, revision schedules, and session history
 * while preserving the user's Saved Lessons bookmarks and never touching other modules.
 */
export async function resetGrammarProgress(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarDataOperationResult> {
  let affectedCount = 0;

  try {
    await db.transaction(
      'rw',
      [db.userProgress, db.revision, db.practiceHistory],
      async () => {
        const [progressRows, revisionRows, historyRows] = await Promise.all([
          db.userProgress
            .where('userId')
            .equals(userId)
            .filter((p) => p.itemType === 'grammar')
            .toArray(),
          db.revision
            .where('userId')
            .equals(userId)
            .filter((r) => r.itemType === 'grammar')
            .toArray(),
          db.practiceHistory
            .where('userId')
            .equals(userId)
            .filter((h) => h.module === 'grammar')
            .toArray(),
        ]);

        const toDeleteProgressIds: string[] = [];
        const toUpdateProgress: UserProgress[] = [];
        const now = Date.now();

        for (const row of progressRows) {
          if (row.savedLesson) {
            toUpdateProgress.push({
              ...row,
              masteryLevel: 'new',
              masteryScore: 0,
              attemptsCount: 0,
              correctCount: 0,
              incorrectCount: 0,
              streakCount: 0,
              isDifficult: false,
              lessonViewed: false,
              lessonCompleted: false,
              lastPracticedAt: undefined,
              nextReviewAt: undefined,
              updatedAt: now,
              syncStatus: 'local',
            });
          } else {
            toDeleteProgressIds.push(row.id);
          }
        }

        if (toDeleteProgressIds.length > 0) {
          await db.userProgress.bulkDelete(toDeleteProgressIds);
        }
        if (toUpdateProgress.length > 0) {
          await db.userProgress.bulkPut(toUpdateProgress);
        }
        if (revisionRows.length > 0) {
          await db.revision.bulkDelete(revisionRows.map((r) => r.id));
        }
        if (historyRows.length > 0) {
          await db.practiceHistory.bulkDelete(historyRows.map((h) => h.id));
        }

        affectedCount =
          toDeleteProgressIds.length +
          toUpdateProgress.length +
          revisionRows.length +
          historyRows.length;
      }
    );

    return {
      ok: true,
      action: 'reset_progress',
      affectedCount,
      messageEn:
        'Grammar progress and revision statistics were reset. Saved lessons, Vocabulary, Spelling, Reading, and Listening remain untouched.',
      messageBn:
        'ব্যাকরণের অগ্রগতি ও রিভিশন পরিসংখ্যান রিসেট করা হয়েছে। সংরক্ষিত অধ্যায় ও অন্যান্য সব মডিউল সম্পূর্ণ অক্ষত আছে।',
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'reset_progress',
      affectedCount: 0,
      messageEn: 'Failed to reset grammar progress.',
      messageBn: 'ব্যাকরণের অগ্রগতি রিসেট করা যায়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

/**
 * Complete Grammar Reset: removes ONLY grammar-scoped user records across shared tables.
 * Never deletes Oxford 3000 words, Bangla meanings, Spelling, Reading, Listening, or Voice Studio settings.
 */
export async function performCompleteGrammarReset(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GrammarDataOperationResult> {
  let totalDeleted = 0;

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
        const [mistakes, progress, revisions, history, dailyGrammar, grammarAccess] =
          await Promise.all([
            db.mistakes
              .where('userId')
              .equals(userId)
              .filter((m) => m.module === 'grammar' || m.itemType === 'grammar')
              .toArray(),
            db.userProgress
              .where('userId')
              .equals(userId)
              .filter((p) => p.itemType === 'grammar')
              .toArray(),
            db.revision
              .where('userId')
              .equals(userId)
              .filter((r) => r.itemType === 'grammar')
              .toArray(),
            db.practiceHistory
              .where('userId')
              .equals(userId)
              .filter((h) => h.module === 'grammar')
              .toArray(),
            db.dailyActivities
              .where('userId')
              .equals(userId)
              .filter((d) => d.activityId === 'daily-grammar')
              .toArray(),
            db.moduleAccess
              .where('[userId+moduleId]')
              .equals([userId, 'grammar'])
              .toArray(),
          ]);

        if (mistakes.length > 0) {
          await db.mistakes.bulkDelete(mistakes.map((m) => m.id));
        }
        if (progress.length > 0) {
          await db.userProgress.bulkDelete(progress.map((p) => p.id));
        }
        if (revisions.length > 0) {
          await db.revision.bulkDelete(revisions.map((r) => r.id));
        }
        if (history.length > 0) {
          await db.practiceHistory.bulkDelete(history.map((h) => h.id));
        }
        if (dailyGrammar.length > 0) {
          await db.dailyActivities.bulkDelete(dailyGrammar.map((d) => d.id));
        }
        if (grammarAccess.length > 0) {
          await db.moduleAccess.bulkDelete(grammarAccess.map((a) => a.id));
        }

        totalDeleted =
          mistakes.length +
          progress.length +
          revisions.length +
          history.length +
          dailyGrammar.length +
          grammarAccess.length;
      }
    );

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(GRAMMAR_UI_LANG_STORAGE_KEY);
      } catch {
        // Ignore storage error.
      }
    }

    return {
      ok: true,
      action: 'complete_reset',
      affectedCount: totalDeleted,
      messageEn:
        'Complete Grammar Reset finished. Vocabulary, Spelling, Reading, Listening, and Voice Studio remain completely intact.',
      messageBn:
        'সম্পূর্ণ ব্যাকরণ রিসেট সম্পন্ন হয়েছে। শব্দভান্ডার, বানান, রিডিং, লিসেনিং এবং ভয়েস স্টুডিও সম্পূর্ণ অক্ষত রয়েছে।',
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'complete_reset',
      affectedCount: 0,
      messageEn: 'Complete grammar reset failed. No records were altered.',
      messageBn: 'সম্পূর্ণ ব্যাকরণ রিসেট ব্যর্থ হয়েছে। কোনো ডেটা পরিবর্তিত হয়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}
