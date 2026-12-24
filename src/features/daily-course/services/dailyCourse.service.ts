import {
  DAILY_COURSE_METADATA,
  TOTAL_DAILY_COURSE_DAYS,
  loadDailyLessonByNumber,
} from '@/src/data/daily-course/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import type {
  DailyCourseChallengeState,
  DailyCourseDayProgress,
  DailyCourseDayStatus,
  DailyCourseExerciseState,
  DailyCourseSummaryMetrics,
  LegacyDailyCourseProgressRecord,
} from '@/src/types/index.ts';
import { generateId } from '@/src/utils/index.ts';
import { syncCompletedDailyCourseDayToRevision } from '@/src/features/revision/services/revision.service.ts';

export interface DailyCourseSnapshot {
  recordsByDay: Record<number, DailyCourseDayProgress>;
  metrics: DailyCourseSummaryMetrics;
}

function buildProgressId(userId: string, dayNumber: number): string {
  return `daily_course_${userId}_day_${dayNumber}`;
}

function createInitialRecord(
  dayNumber: number,
  status: DailyCourseDayStatus,
  userId: string
): DailyCourseDayProgress {
  return {
    id: buildProgressId(userId, dayNumber),
    userId,
    dayNumber,
    status,
    exerciseStates: {},
    updatedAt: Date.now(),
    syncStatus: 'local',
  };
}

function assertValidDayNumber(dayNumber: number): void {
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > TOTAL_DAILY_COURSE_DAYS) {
    throw new Error(
      `Invalid day number ${dayNumber}. Must be between 1 and ${TOTAL_DAILY_COURSE_DAYS}.`
    );
  }
}

function isDayUnlockedByRecords(
  dayNumber: number,
  existing: DailyCourseDayProgress | undefined,
  prevDay: DailyCourseDayProgress | undefined
): boolean {
  if (dayNumber === 1) return true;
  if (prevDay?.status === 'completed') return true;
  if (existing && existing.status !== 'locked') return true;
  return false;
}

export async function ensureDailyCourseInitialized(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  await db.transaction('rw', db.dailyCourseProgress, async () => {
    const existing = await db.dailyCourseProgress.where('userId').equals(userId).toArray();
    const byDay = new Map<number, DailyCourseDayProgress>();
    for (const row of existing) {
      byDay.set(row.dayNumber, row);
    }

    const toPut: DailyCourseDayProgress[] = [];

    // Ensure Day 1 is always unlocked for beginners
    const day1 = byDay.get(1);
    if (!day1) {
      const created = createInitialRecord(1, 'unlocked', userId);
      byDay.set(1, created);
      toPut.push(created);
    } else if (day1.status === 'locked') {
      const repaired: DailyCourseDayProgress = {
        ...day1,
        status: 'unlocked',
        updatedAt: Date.now(),
        syncStatus: 'local',
      };
      byDay.set(1, repaired);
      toPut.push(repaired);
    }

    // Ensure sequential unlock invariant: if Day N-1 is completed, Day N cannot remain locked
    for (const lesson of DAILY_COURSE_METADATA) {
      const dayNum = lesson.dayNumber;
      const prev = byDay.get(dayNum - 1);
      const curr = byDay.get(dayNum);

      if (dayNum > 1 && prev?.status === 'completed') {
        if (!curr) {
          const unlocked = createInitialRecord(dayNum, 'unlocked', userId);
          byDay.set(dayNum, unlocked);
          toPut.push(unlocked);
        } else if (curr.status === 'locked') {
          const unlocked: DailyCourseDayProgress = {
            ...curr,
            status: 'unlocked',
            updatedAt: Date.now(),
            syncStatus: 'local',
          };
          byDay.set(dayNum, unlocked);
          toPut.push(unlocked);
        }
      }
    }

    if (toPut.length > 0) {
      await db.dailyCourseProgress.bulkPut(toPut);
    }
  });
}

export async function getDailyCourseSnapshot(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<DailyCourseSnapshot> {
  const [rows, legacyMigratedCount] = await Promise.all([
    db.dailyCourseProgress.where('userId').equals(userId).toArray(),
    db.legacyDailyCourseProgress.where('userId').equals(userId).count(),
  ]);

  const recordsByDay: Record<number, DailyCourseDayProgress> = {};
  for (const row of rows) {
    recordsByDay[row.dayNumber] = row;
  }

  // Synthesize placeholders in memory for unstored days and enforce sequential unlock display
  for (const lesson of DAILY_COURSE_METADATA) {
    const existing = recordsByDay[lesson.dayNumber];
    const prevStatus = recordsByDay[lesson.dayNumber - 1]?.status;
    const shouldBeUnlocked = lesson.dayNumber === 1 || prevStatus === 'completed';

    if (!existing) {
      const fallbackStatus: DailyCourseDayStatus = shouldBeUnlocked ? 'unlocked' : 'locked';
      recordsByDay[lesson.dayNumber] = createInitialRecord(
        lesson.dayNumber,
        fallbackStatus,
        userId
      );
    } else if (existing.status === 'locked' && shouldBeUnlocked) {
      recordsByDay[lesson.dayNumber] = {
        ...existing,
        status: 'unlocked',
      };
    }
  }

  let completedDays = 0;
  let inProgressDays = 0;
  let unlockedDays = 0;
  let firstInProgress: number | null = null;
  let firstUnlocked: number | null = null;

  for (const lesson of DAILY_COURSE_METADATA) {
    const rec = recordsByDay[lesson.dayNumber];
    if (!rec) continue;
    if (rec.status === 'completed') {
      completedDays += 1;
    } else if (rec.status === 'in_progress') {
      inProgressDays += 1;
      unlockedDays += 1;
      if (firstInProgress === null) firstInProgress = lesson.dayNumber;
    } else if (rec.status === 'unlocked') {
      unlockedDays += 1;
      if (firstUnlocked === null) firstUnlocked = lesson.dayNumber;
    }
  }

  const currentDayNumber =
    firstInProgress ?? firstUnlocked ?? Math.max(1, TOTAL_DAILY_COURSE_DAYS);

  const completionPercent =
    TOTAL_DAILY_COURSE_DAYS > 0
      ? Math.round((completedDays / TOTAL_DAILY_COURSE_DAYS) * 100)
      : 0;

  return {
    recordsByDay,
    metrics: {
      totalDays: TOTAL_DAILY_COURSE_DAYS,
      completedDays,
      inProgressDays,
      unlockedDays: unlockedDays + completedDays,
      currentDayNumber,
      completionPercent,
      legacyMigratedCount,
    },
  };
}

export async function getLegacyCourseArchive(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<readonly LegacyDailyCourseProgressRecord[]> {
  return db.legacyDailyCourseProgress.where('userId').equals(userId).toArray();
}

export async function saveDailyExerciseState(
  dayNumber: number,
  exerciseState: DailyCourseExerciseState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<DailyCourseDayProgress> {
  assertValidDayNumber(dayNumber);
  const now = Date.now();
  let savedRecord!: DailyCourseDayProgress;

  await db.transaction('rw', db.dailyCourseProgress, async () => {
    const [existing, prevDay] = await Promise.all([
      db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber]).first(),
      dayNumber > 1
        ? db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber - 1]).first()
        : Promise.resolve(undefined),
    ]);

    if (!isDayUnlockedByRecords(dayNumber, existing, prevDay)) {
      throw new Error(`Day ${dayNumber} is locked. Complete Day ${dayNumber - 1} first.`);
    }

    const base = existing ?? createInitialRecord(dayNumber, 'unlocked', userId);
    const prevExercise = base.exerciseStates[exerciseState.exerciseId];

    const mergedExerciseState: DailyCourseExerciseState = {
      ...exerciseState,
      attempts: exerciseState.isSubmitted
        ? Math.max(exerciseState.attempts, (prevExercise?.attempts ?? 0) + 1)
        : (prevExercise?.attempts ?? exerciseState.attempts),
      hintShown: Boolean(exerciseState.hintShown || prevExercise?.hintShown),
      answerRevealed: Boolean(exerciseState.answerRevealed || prevExercise?.answerRevealed),
      updatedAt: now,
    };

    const nextStatus: DailyCourseDayStatus =
      base.status === 'completed' ? 'completed' : 'in_progress';

    savedRecord = {
      ...base,
      status: nextStatus,
      startedAt: base.startedAt ?? now,
      exerciseStates: {
        ...base.exerciseStates,
        [exerciseState.exerciseId]: mergedExerciseState,
      },
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.dailyCourseProgress.put(savedRecord);
  });

  return savedRecord;
}

export async function toggleDailyExerciseHint(
  dayNumber: number,
  exerciseId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<DailyCourseDayProgress> {
  assertValidDayNumber(dayNumber);
  const now = Date.now();
  let savedRecord!: DailyCourseDayProgress;

  await db.transaction('rw', db.dailyCourseProgress, async () => {
    const [existing, prevDay] = await Promise.all([
      db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber]).first(),
      dayNumber > 1
        ? db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber - 1]).first()
        : Promise.resolve(undefined),
    ]);

    if (!isDayUnlockedByRecords(dayNumber, existing, prevDay)) {
      throw new Error(`Day ${dayNumber} is locked. Complete Day ${dayNumber - 1} first.`);
    }

    const base = existing ?? createInitialRecord(dayNumber, 'unlocked', userId);
    const prevEx = base.exerciseStates[exerciseId];
    const nextEx: DailyCourseExerciseState = {
      exerciseId,
      userAnswer: prevEx?.userAnswer ?? '',
      isSubmitted: prevEx?.isSubmitted ?? false,
      isCorrect: prevEx?.isCorrect ?? false,
      attempts: prevEx?.attempts ?? 0,
      hintShown: !(prevEx?.hintShown ?? false),
      answerRevealed: prevEx?.answerRevealed ?? false,
      feedbackBn: prevEx?.feedbackBn,
      updatedAt: now,
    };

    savedRecord = {
      ...base,
      status: base.status === 'completed' ? 'completed' : 'in_progress',
      startedAt: base.startedAt ?? now,
      exerciseStates: {
        ...base.exerciseStates,
        [exerciseId]: nextEx,
      },
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.dailyCourseProgress.put(savedRecord);
  });

  return savedRecord;
}

export async function revealDailyExerciseAnswer(
  dayNumber: number,
  exerciseId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<DailyCourseDayProgress> {
  assertValidDayNumber(dayNumber);
  const now = Date.now();
  let savedRecord!: DailyCourseDayProgress;

  await db.transaction('rw', db.dailyCourseProgress, async () => {
    const [existing, prevDay] = await Promise.all([
      db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber]).first(),
      dayNumber > 1
        ? db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber - 1]).first()
        : Promise.resolve(undefined),
    ]);

    if (!isDayUnlockedByRecords(dayNumber, existing, prevDay)) {
      throw new Error(`Day ${dayNumber} is locked. Complete Day ${dayNumber - 1} first.`);
    }

    const base = existing ?? createInitialRecord(dayNumber, 'unlocked', userId);
    const prevEx = base.exerciseStates[exerciseId];
    const nextEx: DailyCourseExerciseState = {
      exerciseId,
      userAnswer: prevEx?.userAnswer ?? '',
      isSubmitted: prevEx?.isSubmitted ?? false,
      isCorrect: prevEx?.isCorrect ?? false,
      attempts: prevEx?.attempts ?? 0,
      hintShown: true,
      answerRevealed: true,
      feedbackBn: prevEx?.feedbackBn,
      updatedAt: now,
    };

    savedRecord = {
      ...base,
      status: base.status === 'completed' ? 'completed' : 'in_progress',
      startedAt: base.startedAt ?? now,
      exerciseStates: {
        ...base.exerciseStates,
        [exerciseId]: nextEx,
      },
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.dailyCourseProgress.put(savedRecord);
  });

  return savedRecord;
}

export async function saveDailyChallengeState(
  dayNumber: number,
  challengeState: DailyCourseChallengeState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<DailyCourseDayProgress> {
  assertValidDayNumber(dayNumber);
  const now = Date.now();
  let savedRecord!: DailyCourseDayProgress;

  await db.transaction('rw', db.dailyCourseProgress, async () => {
    const [existing, prevDay] = await Promise.all([
      db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber]).first(),
      dayNumber > 1
        ? db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber - 1]).first()
        : Promise.resolve(undefined),
    ]);

    if (!isDayUnlockedByRecords(dayNumber, existing, prevDay)) {
      throw new Error(`Day ${dayNumber} is locked. Complete Day ${dayNumber - 1} first.`);
    }

    const base = existing ?? createInitialRecord(dayNumber, 'unlocked', userId);
    const prevChallenge = base.challengeState;

    const mergedChallengeState: DailyCourseChallengeState = {
      ...challengeState,
      attempts: challengeState.isSubmitted
        ? Math.max(challengeState.attempts, (prevChallenge?.attempts ?? 0) + 1)
        : (prevChallenge?.attempts ?? challengeState.attempts),
      hintShown: Boolean(challengeState.hintShown || prevChallenge?.hintShown),
      answerRevealed: Boolean(challengeState.answerRevealed || prevChallenge?.answerRevealed),
      updatedAt: now,
    };

    const nextStatus: DailyCourseDayStatus =
      base.status === 'completed' ? 'completed' : 'in_progress';

    savedRecord = {
      ...base,
      status: nextStatus,
      startedAt: base.startedAt ?? now,
      challengeState: mergedChallengeState,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.dailyCourseProgress.put(savedRecord);
  });

  return savedRecord;
}

export async function toggleDailyChallengeHint(
  dayNumber: number,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<DailyCourseDayProgress> {
  assertValidDayNumber(dayNumber);
  const now = Date.now();
  let savedRecord!: DailyCourseDayProgress;

  await db.transaction('rw', db.dailyCourseProgress, async () => {
    const [existing, prevDay] = await Promise.all([
      db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber]).first(),
      dayNumber > 1
        ? db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber - 1]).first()
        : Promise.resolve(undefined),
    ]);

    if (!isDayUnlockedByRecords(dayNumber, existing, prevDay)) {
      throw new Error(`Day ${dayNumber} is locked. Complete Day ${dayNumber - 1} first.`);
    }

    const base = existing ?? createInitialRecord(dayNumber, 'unlocked', userId);
    const prevCh = base.challengeState;
    const nextCh: DailyCourseChallengeState = {
      userAnswer: prevCh?.userAnswer ?? '',
      isSubmitted: prevCh?.isSubmitted ?? false,
      isCorrect: prevCh?.isCorrect ?? false,
      attempts: prevCh?.attempts ?? 0,
      hintShown: !(prevCh?.hintShown ?? false),
      answerRevealed: prevCh?.answerRevealed ?? false,
      feedbackBn: prevCh?.feedbackBn,
      updatedAt: now,
    };

    savedRecord = {
      ...base,
      status: base.status === 'completed' ? 'completed' : 'in_progress',
      startedAt: base.startedAt ?? now,
      challengeState: nextCh,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.dailyCourseProgress.put(savedRecord);
  });

  return savedRecord;
}

export async function completeDayAndUnlockNext(
  dayNumber: number,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<{
  completedDay: DailyCourseDayProgress;
  unlockedNextDayNumber: number | null;
}> {
  assertValidDayNumber(dayNumber);

  // Preload lesson BEFORE entering Dexie transaction so async dynamic imports never stall IndexedDB transactions
  const lesson = await loadDailyLessonByNumber(dayNumber);
  if (!lesson) {
    throw new Error(`Lesson content for Day ${dayNumber} could not be loaded.`);
  }

  const now = Date.now();
  let completedDay!: DailyCourseDayProgress;
  let unlockedNextDayNumber: number | null = null;

  await db.transaction('rw', [db.dailyCourseProgress, db.practiceHistory], async () => {
    const [existing, prevDay] = await Promise.all([
      db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber]).first(),
      dayNumber > 1
        ? db.dailyCourseProgress.where('[userId+dayNumber]').equals([userId, dayNumber - 1]).first()
        : Promise.resolve(undefined),
    ]);

    if (!isDayUnlockedByRecords(dayNumber, existing, prevDay)) {
      throw new Error(`Day ${dayNumber} is still locked. Complete Day ${dayNumber - 1} first.`);
    }

    const base = existing ?? createInitialRecord(dayNumber, 'unlocked', userId);
    const wasAlreadyCompleted = base.status === 'completed';
    const allExercisesSolved =
      lesson.exercises.length > 0 &&
      lesson.exercises.every((ex) => Boolean(base.exerciseStates[ex.id]?.isCorrect));
    const challengePassed = Boolean(base.challengeState?.isCorrect);

    if (!wasAlreadyCompleted && !challengePassed && !allExercisesSolved) {
      throw new Error(
        `Day ${dayNumber} cannot be completed yet. Complete the Final Daily Challenge or solve all ${lesson.exercises.length} exercises first.`
      );
    }

    completedDay = {
      ...base,
      status: 'completed',
      startedAt: base.startedAt ?? now,
      completedAt: base.completedAt ?? now,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.dailyCourseProgress.put(completedDay);

    // Immediately unlock the next sequential day on completion (zero calendar/time delay)
    const nextDay = dayNumber + 1;
    if (nextDay <= TOTAL_DAILY_COURSE_DAYS) {
      const nextExisting = await db.dailyCourseProgress
        .where('[userId+dayNumber]')
        .equals([userId, nextDay])
        .first();

      if (!nextExisting) {
        await db.dailyCourseProgress.put(createInitialRecord(nextDay, 'unlocked', userId));
        unlockedNextDayNumber = nextDay;
      } else if (nextExisting.status === 'locked') {
        await db.dailyCourseProgress.put({
          ...nextExisting,
          status: 'unlocked',
          updatedAt: now,
          syncStatus: 'local',
        });
        unlockedNextDayNumber = nextDay;
      }
    }

    // Record real practice history on first completion of the day only
    if (!wasAlreadyCompleted) {
      const exerciseValues = Object.values(completedDay.exerciseStates);
      const totalItems = exerciseValues.length + (completedDay.challengeState ? 1 : 0);
      const correctItems =
        exerciseValues.filter((item) => item.isCorrect).length +
        (completedDay.challengeState?.isCorrect ? 1 : 0);

      await db.practiceHistory.add({
        id: generateId('hist_course'),
        userId,
        module: 'daily-course',
        sessionStartedAt: completedDay.startedAt ?? now,
        sessionEndedAt: now,
        durationSeconds: Math.max(
          60,
          Math.min(3600, Math.round((now - (completedDay.startedAt ?? now - 300_000)) / 1000))
        ),
        questionsAttempted: Math.max(1, totalItems),
        questionsCorrect: correctItems,
        accuracyPercent: totalItems > 0 ? Math.round((correctItems / totalItems) * 100) : 100,
        itemIds: [`day_${dayNumber}`],
        practiceScope: `Day ${dayNumber}`,
        syncStatus: 'local',
      });
    }
  });

  try {
    await syncCompletedDailyCourseDayToRevision(dayNumber, lesson, userId);
  } catch {
    // Non-blocking: Revision queue will also sync idempotently when opened
  }

  return {
    completedDay,
    unlockedNextDayNumber,
  };
}
