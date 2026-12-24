import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import type {
  DailyActivityRecord,
  DailyPlanActivityItem,
  LearningModule,
  ModuleAccessRecord,
} from '@/src/types/index.ts';
import { generateId } from '@/src/utils/index.ts';

export interface DashboardStatistics {
  totalWordsLearned: number;
  totalTrackedWords: number;
  practiceSessionsCount: number;
  totalPracticeMinutes: number;
  currentStreakDays: number;
  overallProgressPercent: number;
  hasAnyActivity: boolean;
}

export interface DashboardSnapshot {
  dateKey: string;
  dailyActivityMap: Record<string, DailyActivityRecord>;
  stats: DashboardStatistics;
  recentModules: ModuleAccessRecord[];
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [yearPart, monthPart, dayPart] = dateKey.split('-').map(Number);
  const baseDate = new Date(yearPart ?? 2026, (monthPart ?? 1) - 1, dayPart ?? 1);
  baseDate.setDate(baseDate.getDate() + deltaDays);
  return getLocalDateKey(baseDate);
}

function computeStreakDays(activeDateKeys: Set<string>, todayKey: string): number {
  if (activeDateKeys.size === 0) {
    return 0;
  }

  let cursor = activeDateKeys.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  if (!activeDateKeys.has(cursor)) {
    return 0;
  }

  let streak = 0;
  while (activeDateKeys.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export async function getDashboardSnapshot(
  userId: string = DEFAULT_LOCAL_USER_ID,
  dateKey: string = getLocalDateKey()
): Promise<DashboardSnapshot> {
  const [todayActivities, userProgressRecords, practiceRecords, completedActivities, recentModules] =
    await Promise.all([
      db.dailyActivities.where('[userId+dateKey]').equals([userId, dateKey]).toArray(),
      db.userProgress.where('userId').equals(userId).toArray(),
      db.practiceHistory.where('userId').equals(userId).toArray(),
      db.dailyActivities
        .where('userId')
        .equals(userId)
        .filter((record) => record.completed)
        .toArray(),
      db.moduleAccess
        .where('[userId+lastAccessedAt]')
        .between([userId, 0], [userId, Number.MAX_SAFE_INTEGER])
        .reverse()
        .filter(
          (entry) =>
            entry.moduleId !== 'reading' &&
            entry.moduleId !== 'listening' &&
            entry.moduleId !== 'speaking'
        )
        .limit(4)
        .toArray(),
    ]);

  const dailyActivityMap: Record<string, DailyActivityRecord> = {};
  for (const record of todayActivities) {
    dailyActivityMap[record.activityId] = record;
  }

  const wordProgress = userProgressRecords.filter((item) => item.itemType === 'word');
  const totalWordsLearned = wordProgress.filter(
    (item) => item.masteryLevel === 'familiar' || item.masteryLevel === 'mastered'
  ).length;

  const totalPracticeSeconds = practiceRecords.reduce(
    (sum, session) => sum + Math.max(0, session.durationSeconds),
    0
  );

  const activeDates = new Set<string>();
  for (const session of practiceRecords) {
    activeDates.add(getLocalDateKey(new Date(session.sessionEndedAt || session.sessionStartedAt)));
  }
  for (const activity of completedActivities) {
    activeDates.add(activity.dateKey);
  }

  const currentStreakDays = computeStreakDays(activeDates, dateKey);

  const overallProgressPercent =
    userProgressRecords.length > 0
      ? Math.round(
          userProgressRecords.reduce((sum, item) => sum + item.masteryScore, 0) /
            userProgressRecords.length
        )
      : 0;

  const hasAnyActivity =
    userProgressRecords.length > 0 ||
    practiceRecords.length > 0 ||
    completedActivities.length > 0;

  return {
    dateKey,
    dailyActivityMap,
    stats: {
      totalWordsLearned,
      totalTrackedWords: wordProgress.length,
      practiceSessionsCount: practiceRecords.length,
      totalPracticeMinutes: Math.round(totalPracticeSeconds / 60),
      currentStreakDays,
      overallProgressPercent,
      hasAnyActivity,
    },
    recentModules,
  };
}

export async function toggleDailyPlanActivity(
  activity: DailyPlanActivityItem,
  dateKey: string = getLocalDateKey(),
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const now = Date.now();
  let nextCompleted = true;

  await db.transaction('rw', db.dailyActivities, async () => {
    const existing = await db.dailyActivities
      .where('[userId+dateKey+activityId]')
      .equals([userId, dateKey, activity.id])
      .first();

    if (existing) {
      nextCompleted = !existing.completed;
      await db.dailyActivities.put({
        ...existing,
        completed: nextCompleted,
        completedAt: nextCompleted ? now : undefined,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      await db.dailyActivities.add({
        id: generateId('daily'),
        userId,
        dateKey,
        activityId: activity.id,
        title: activity.title,
        estimatedMinutes: activity.estimatedMinutes,
        completed: true,
        completedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });

  return nextCompleted;
}

export async function resetDailyPlanForDate(
  dateKey: string = getLocalDateKey(),
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  const now = Date.now();

  await db.transaction('rw', db.dailyActivities, async () => {
    const records = await db.dailyActivities
      .where('[userId+dateKey]')
      .equals([userId, dateKey])
      .toArray();

    if (records.length === 0) {
      return;
    }

    const updatedRecords: DailyActivityRecord[] = records.map((record) => ({
      ...record,
      completed: false,
      completedAt: undefined,
      updatedAt: now,
      syncStatus: 'local',
    }));

    await db.dailyActivities.bulkPut(updatedRecords);
  });
}

export async function recordModuleAccess(
  moduleId: LearningModule,
  title: string,
  routePath: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  if (moduleId === 'dashboard' || moduleId === 'settings') {
    return;
  }

  const now = Date.now();

  await db.transaction('rw', db.moduleAccess, async () => {
    const existing = await db.moduleAccess
      .where('[userId+moduleId]')
      .equals([userId, moduleId])
      .first();

    if (existing) {
      await db.moduleAccess.put({
        ...existing,
        title,
        routePath,
        lastAccessedAt: now,
        accessCount: existing.accessCount + 1,
        syncStatus: 'local',
      });
    } else {
      await db.moduleAccess.add({
        id: generateId('mod'),
        userId,
        moduleId,
        title,
        routePath,
        lastAccessedAt: now,
        accessCount: 1,
        syncStatus: 'local',
      });
    }
  });
}
