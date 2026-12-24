import { getLocalDateKey } from '@/src/features/dashboard/services/dashboard.service.ts';
import type {
  ProgressAnalyticsSnapshot,
  ProgressDayActivityPoint,
  ProgressModuleBreakdown,
  ProgressTimeRange,
} from '@/src/types/index.ts';

export interface ActivityBarDatum {
  key: string;
  label: string;
  shortLabel: string;
  sessionsCount: number;
  completedLessonsCount: number;
  attemptsCount: number;
  recordedMinutes: number;
  activityScore: number;
  hasActivity: boolean;
}

export interface ProgressLineDatum {
  key: string;
  label: string;
  fullLabel: string;
  cumulativeCompletedUnits: number;
  dailyAccuracyPercent: number | null;
  sessionsCount: number;
  completedLessonsCount: number;
  attemptsCount: number;
}

export interface HeatmapCellDatum {
  dateKey: string;
  dayOfMonth: number;
  isOutsideRange: boolean;
  isFuture: boolean;
  sessionsCount: number;
  completedLessonsCount: number;
  attemptsCount: number;
  recordedMinutes: number;
  intensity: 0 | 1 | 2 | 3 | 4;
}

export interface ModuleComparisonDatum {
  moduleId: ProgressModuleBreakdown['moduleId'];
  titleEn: string;
  titleBn: string;
  routePath: string;
  evaluationKind: ProgressModuleBreakdown['evaluationKind'];
  primaryPercent: number;
  sessionsCount: number;
  attemptsCount: number;
  correctCount: number;
  recordedMinutes: number;
  trackedItemsCount: number;
  masteredCount: number;
  familiarCount: number;
  learningCount: number;
  hasData: boolean;
}

export function parseDateKeyLocal(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
}

export function shiftDateKeyLocal(dateKey: string, deltaDays: number): string {
  const dt = parseDateKeyLocal(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

export function getRangeStartDateKey(
  snapshot: ProgressAnalyticsSnapshot,
  timeRange: ProgressTimeRange
): string | null {
  if (timeRange === 'all') {
    const keys = Object.keys(snapshot.history.activityByDateKey).sort();
    return keys[0] ?? shiftDateKeyLocal(snapshot.todayKey, -29);
  }
  const daysBack = timeRange === '7d' ? 6 : timeRange === '30d' ? 29 : 89;
  return shiftDateKeyLocal(snapshot.todayKey, -daysBack);
}

function getHeatmapIntensity(day: ProgressDayActivityPoint | undefined): 0 | 1 | 2 | 3 | 4 {
  if (!day || !day.hasActivity) return 0;
  const units = day.sessionsCount * 2 + day.completedLessonsCount * 3 + Math.floor(day.attemptsCount / 5);
  if (units >= 8 || day.attemptsCount >= 25) return 4;
  if (units >= 5 || day.attemptsCount >= 12) return 3;
  if (units >= 2 || day.attemptsCount >= 4) return 2;
  return 1;
}

/**
 * Builds daily or monthly vertical bar series strictly from real stored dates.
 */
export function buildActivityBarSeries(
  snapshot: ProgressAnalyticsSnapshot,
  timeRange: ProgressTimeRange,
  granularity: 'weekly' | 'monthly'
): ActivityBarDatum[] {
  const map = snapshot.history.activityByDateKey;
  const todayKey = snapshot.todayKey;

  if (granularity === 'weekly') {
    // When '7d', show exact 7 days up to todayKey. When 30d/90d/all, show last 7 days or weekly totals cleanly:
    // If timeRange is '7d', display 7 daily bars; otherwise group into recent weeks matching timeRange (up to 12 weeks).
    if (timeRange === '7d') {
      const result: ActivityBarDatum[] = [];
      for (let offset = -6; offset <= 0; offset += 1) {
        const dKey = shiftDateKeyLocal(todayKey, offset);
        const dt = parseDateKeyLocal(dKey);
        const rec = map[dKey];
        const attempts = rec?.attemptsCount ?? 0;
        const lessons = rec?.completedLessonsCount ?? 0;
        const sessions = rec?.sessionsCount ?? 0;
        const score = attempts > 0 ? attempts : sessions * 3 + lessons * 5;
        result.push({
          key: dKey,
          label: dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          shortLabel: dt.toLocaleDateString(undefined, { weekday: 'short' }),
          sessionsCount: sessions,
          completedLessonsCount: lessons,
          attemptsCount: attempts,
          recordedMinutes: rec?.recordedMinutes ?? 0,
          activityScore: rec?.hasActivity ? Math.max(1, score) : 0,
          hasActivity: Boolean(rec?.hasActivity),
        });
      }
      return result;
    }

    // Multi-week buckets covering 30d (5w), 90d (13w), or all time (up to 12 recent weeks from earliest active week)
    const numWeeks = timeRange === '30d' ? 5 : timeRange === '90d' ? 12 : 12;
    const todayDt = parseDateKeyLocal(todayKey);
    const dayOfWeek = (todayDt.getDay() + 6) % 7; // Monday = 0
    const currentWeekStart = shiftDateKeyLocal(todayKey, -dayOfWeek);

    const result: ActivityBarDatum[] = [];
    for (let w = numWeeks - 1; w >= 0; w -= 1) {
      const weekStart = shiftDateKeyLocal(currentWeekStart, -w * 7);
      let sessions = 0;
      let lessons = 0;
      let attempts = 0;
      let minutes = 0;
      let hasActivity = false;

      for (let d = 0; d < 7; d += 1) {
        const dk = shiftDateKeyLocal(weekStart, d);
        if (dk > todayKey) continue;
        const rec = map[dk];
        if (rec?.hasActivity) {
          hasActivity = true;
          sessions += rec.sessionsCount;
          lessons += rec.completedLessonsCount;
          attempts += rec.attemptsCount;
          minutes += rec.recordedMinutes;
        }
      }

      const startDt = parseDateKeyLocal(weekStart);
      const shortLabel = startDt.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      const score = attempts > 0 ? attempts : sessions * 3 + lessons * 5;

      result.push({
        key: weekStart,
        label: `Week of ${shortLabel}`,
        shortLabel,
        sessionsCount: sessions,
        completedLessonsCount: lessons,
        attemptsCount: attempts,
        recordedMinutes: minutes,
        activityScore: hasActivity ? Math.max(1, score) : 0,
        hasActivity,
      });
    }
    return result;
  }

  // Monthly view: show real calendar months within window (3 months for 7d/30d/90d, up to 12 months for All Time)
  const todayDt = parseDateKeyLocal(todayKey);
  const monthsToShow = timeRange === 'all' ? 12 : timeRange === '90d' ? 4 : 3;
  const result: ActivityBarDatum[] = [];

  for (let mOffset = monthsToShow - 1; mOffset >= 0; mOffset -= 1) {
    const monthStart = new Date(todayDt.getFullYear(), todayDt.getMonth() - mOffset, 1);
    const monthPrefix = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, '0')}`;
    let sessions = 0;
    let lessons = 0;
    let attempts = 0;
    let minutes = 0;
    let hasActivity = false;

    for (const [dk, rec] of Object.entries(map)) {
      if (dk.startsWith(monthPrefix) && rec.hasActivity) {
        hasActivity = true;
        sessions += rec.sessionsCount;
        lessons += rec.completedLessonsCount;
        attempts += rec.attemptsCount;
        minutes += rec.recordedMinutes;
      }
    }

    const shortLabel = monthStart.toLocaleDateString(undefined, { month: 'short' });
    const fullLabel = monthStart.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
    });
    const score = attempts > 0 ? attempts : sessions * 3 + lessons * 5;

    result.push({
      key: monthPrefix,
      label: fullLabel,
      shortLabel,
      sessionsCount: sessions,
      completedLessonsCount: lessons,
      attemptsCount: attempts,
      recordedMinutes: minutes,
      activityScore: hasActivity ? Math.max(1, score) : 0,
      hasActivity,
    });
  }

  return result;
}

/**
 * Builds calendar grid for current month (7d/30d) or rolling 90-day / all-time grid aligned Sun-Sat.
 */
export function buildMonthlyHeatmapGrid(
  snapshot: ProgressAnalyticsSnapshot,
  timeRange: ProgressTimeRange
): {
  titleSuffixEn: string;
  titleSuffixBn: string;
  cells: HeatmapCellDatum[];
  activeDaysInWindow: number;
} {
  const map = snapshot.history.activityByDateKey;
  const todayKey = snapshot.todayKey;
  const todayDt = parseDateKeyLocal(todayKey);

  if (timeRange === '7d' || timeRange === '30d') {
    const year = todayDt.getFullYear();
    const month = todayDt.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);
    const leadingBlanks = firstOfMonth.getDay(); // Sunday = 0
    const totalDaysInMonth = lastOfMonth.getDate();

    const cells: HeatmapCellDatum[] = [];
    for (let b = 0; b < leadingBlanks; b += 1) {
      const prevDt = new Date(year, month, 1 - (leadingBlanks - b));
      cells.push({
        dateKey: getLocalDateKey(prevDt),
        dayOfMonth: prevDt.getDate(),
        isOutsideRange: true,
        isFuture: false,
        sessionsCount: 0,
        completedLessonsCount: 0,
        attemptsCount: 0,
        recordedMinutes: 0,
        intensity: 0,
      });
    }

    let activeDays = 0;
    for (let d = 1; d <= totalDaysInMonth; d += 1) {
      const dt = new Date(year, month, d);
      const dk = getLocalDateKey(dt);
      const isFuture = dk > todayKey;
      const rec = isFuture ? undefined : map[dk];
      if (rec?.hasActivity) activeDays += 1;
      cells.push({
        dateKey: dk,
        dayOfMonth: d,
        isOutsideRange: false,
        isFuture,
        sessionsCount: rec?.sessionsCount ?? 0,
        completedLessonsCount: rec?.completedLessonsCount ?? 0,
        attemptsCount: rec?.attemptsCount ?? 0,
        recordedMinutes: rec?.recordedMinutes ?? 0,
        intensity: isFuture ? 0 : getHeatmapIntensity(rec),
      });
    }

    const trailingBlanks = (7 - (cells.length % 7)) % 7;
    for (let t = 1; t <= trailingBlanks; t += 1) {
      const nextDt = new Date(year, month + 1, t);
      cells.push({
        dateKey: getLocalDateKey(nextDt),
        dayOfMonth: nextDt.getDate(),
        isOutsideRange: true,
        isFuture: true,
        sessionsCount: 0,
        completedLessonsCount: 0,
        attemptsCount: 0,
        recordedMinutes: 0,
        intensity: 0,
      });
    }

    return {
      titleSuffixEn: firstOfMonth.toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      }),
      titleSuffixBn: firstOfMonth.toLocaleDateString('bn-BD', {
        month: 'long',
        year: 'numeric',
      }),
      cells,
      activeDaysInWindow: activeDays,
    };
  }

  // Rolling 90-day (or All-Time up to 126 days / 18 weeks) Sun-Sat calendar matrix
  const spanDays = timeRange === '90d' ? 89 : 118;
  const startKey = shiftDateKeyLocal(todayKey, -spanDays);
  const startDt = parseDateKeyLocal(startKey);
  const leadingBlanks = startDt.getDay();

  const cells: HeatmapCellDatum[] = [];
  for (let b = leadingBlanks; b > 0; b -= 1) {
    const dk = shiftDateKeyLocal(startKey, -b);
    const dt = parseDateKeyLocal(dk);
    cells.push({
      dateKey: dk,
      dayOfMonth: dt.getDate(),
      isOutsideRange: true,
      isFuture: false,
      sessionsCount: 0,
      completedLessonsCount: 0,
      attemptsCount: 0,
      recordedMinutes: 0,
      intensity: 0,
    });
  }

  let activeDays = 0;
  for (let i = 0; i <= spanDays; i += 1) {
    const dk = shiftDateKeyLocal(startKey, i);
    const dt = parseDateKeyLocal(dk);
    const rec = map[dk];
    if (rec?.hasActivity) activeDays += 1;
    cells.push({
      dateKey: dk,
      dayOfMonth: dt.getDate(),
      isOutsideRange: false,
      isFuture: false,
      sessionsCount: rec?.sessionsCount ?? 0,
      completedLessonsCount: rec?.completedLessonsCount ?? 0,
      attemptsCount: rec?.attemptsCount ?? 0,
      recordedMinutes: rec?.recordedMinutes ?? 0,
      intensity: getHeatmapIntensity(rec),
    });
  }

  const trailingBlanks = (7 - (cells.length % 7)) % 7;
  for (let t = 1; t <= trailingBlanks; t += 1) {
    const dk = shiftDateKeyLocal(todayKey, t);
    const dt = parseDateKeyLocal(dk);
    cells.push({
      dateKey: dk,
      dayOfMonth: dt.getDate(),
      isOutsideRange: true,
      isFuture: true,
      sessionsCount: 0,
      completedLessonsCount: 0,
      attemptsCount: 0,
      recordedMinutes: 0,
      intensity: 0,
    });
  }

  return {
    titleSuffixEn: timeRange === '90d' ? 'Last 90 Days' : 'Last 17 Weeks',
    titleSuffixBn: timeRange === '90d' ? 'গত ৯০ দিন' : 'সাম্প্রতিক ১৭ সপ্তাহ',
    cells,
    activeDaysInWindow: activeDays,
  };
}

/**
 * Builds time-scoped module comparison bars without mixing accuracy & course completion.
 */
export function buildModuleComparisonData(
  snapshot: ProgressAnalyticsSnapshot,
  timeRange: ProgressTimeRange
): ModuleComparisonDatum[] {
  const startKey = timeRange === 'all' ? null : getRangeStartDateKey(snapshot, timeRange);
  const startTs = startKey ? parseDateKeyLocal(startKey).getTime() : 0;

  return snapshot.modules.map((mod) => {
    if (mod.evaluationKind === 'word_mastery') {
      // Word mastery reflects real vocabulary/technical learning progress cleanly
      const masteredPct =
        mod.trackedItemsCount > 0
          ? Math.round(
              ((mod.masteredCount + mod.familiarCount * 0.5) / mod.trackedItemsCount) * 100
            )
          : 0;

      return {
        moduleId: mod.moduleId,
        titleEn: mod.titleEn,
        titleBn: mod.titleBn,
        routePath: mod.routePath,
        evaluationKind: mod.evaluationKind,
        primaryPercent: masteredPct,
        sessionsCount: 0,
        attemptsCount: mod.attemptsCount,
        correctCount: mod.correctCount,
        recordedMinutes: 0,
        trackedItemsCount: mod.trackedItemsCount,
        masteredCount: mod.masteredCount,
        familiarCount: mod.familiarCount,
        learningCount: mod.learningCount,
        hasData: mod.hasData,
      };
    }

    // Session modules filter cleanly by timeRange when startKey is set
    if (!startKey) {
      return {
        moduleId: mod.moduleId,
        titleEn: mod.titleEn,
        titleBn: mod.titleBn,
        routePath: mod.routePath,
        evaluationKind: mod.evaluationKind,
        primaryPercent: mod.accuracyPercent ?? 0,
        sessionsCount: mod.sessionsCount,
        attemptsCount: mod.attemptsCount,
        correctCount: mod.correctCount,
        recordedMinutes: mod.recordedMinutes,
        trackedItemsCount: mod.trackedItemsCount,
        masteredCount: mod.masteredCount,
        familiarCount: mod.familiarCount,
        learningCount: mod.learningCount,
        hasData: mod.hasData && mod.accuracyPercent !== null,
      };
    }

    const windowedSessions = snapshot.history.allSessions.filter(
      (s) => s.module === mod.moduleId && s.timestamp >= startTs
    );
    const sessionsCount = windowedSessions.length;
    const attemptsCount = windowedSessions.reduce((sum, s) => sum + s.questionsAttempted, 0);
    const correctCount = windowedSessions.reduce((sum, s) => sum + s.questionsCorrect, 0);
    const recordedMinutes = Math.round(
      windowedSessions.reduce((sum, s) => sum + Math.max(0, s.durationSeconds), 0) / 60
    );
    const accuracy =
      attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 100) : 0;

    return {
      moduleId: mod.moduleId,
      titleEn: mod.titleEn,
      titleBn: mod.titleBn,
      routePath: mod.routePath,
      evaluationKind: mod.evaluationKind,
      primaryPercent: accuracy,
      sessionsCount,
      attemptsCount,
      correctCount,
      recordedMinutes,
      trackedItemsCount: mod.trackedItemsCount,
      masteredCount: mod.masteredCount,
      familiarCount: mod.familiarCount,
      learningCount: mod.learningCount,
      hasData: attemptsCount > 0,
    };
  });
}

/**
 * Builds chronological line/area series strictly from recorded dates (no invented historical data).
 */
export function buildProgressOverTimeSeries(
  snapshot: ProgressAnalyticsSnapshot,
  timeRange: ProgressTimeRange
): ProgressLineDatum[] {
  const map = snapshot.history.activityByDateKey;
  const allKeys = Object.keys(map).filter((k) => map[k]?.hasActivity).sort();
  if (allKeys.length === 0) return [];

  const todayKey = snapshot.todayKey;
  const startKey =
    timeRange === 'all' ? allKeys[0]! : getRangeStartDateKey(snapshot, timeRange)!;

  // Baseline cumulative count BEFORE the selected window so All-Time and windowed curves stay mathematically true
  let baselineUnits = 0;
  for (const dk of allKeys) {
    if (dk < startKey) {
      const rec = map[dk]!;
      baselineUnits += rec.sessionsCount + rec.completedLessonsCount;
    }
  }

  // Generate calendar points from startKey..todayKey for smooth timeline (or sample weekly if > 95 days)
  const startDt = parseDateKeyLocal(startKey);
  const endDt = parseDateKeyLocal(todayKey);
  const diffDays = Math.max(
    1,
    Math.round((endDt.getTime() - startDt.getTime()) / (1000 * 60 * 60 * 24)) + 1
  );

  const stepDays = diffDays > 100 ? Math.ceil(diffDays / 45) : 1;
  const points: ProgressLineDatum[] = [];
  let runningCumulative = baselineUnits;

  let cursorKey = startKey;
  while (cursorKey <= todayKey) {
    const chunkEndKey =
      stepDays === 1 ? cursorKey : shiftDateKeyLocal(cursorKey, stepDays - 1);
    const boundedEndKey = chunkEndKey > todayKey ? todayKey : chunkEndKey;

    let sessions = 0;
    let lessons = 0;
    let attempts = 0;
    let correct = 0;

    let d = cursorKey;
    while (d <= boundedEndKey) {
      const rec = map[d];
      if (rec?.hasActivity) {
        sessions += rec.sessionsCount;
        lessons += rec.completedLessonsCount;
        attempts += rec.attemptsCount;
        correct += rec.correctCount;
      }
      d = shiftDateKeyLocal(d, 1);
    }

    runningCumulative += sessions + lessons;
    const dt = parseDateKeyLocal(cursorKey);
    const shortLabel = dt.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });

    points.push({
      key: cursorKey,
      label: shortLabel,
      fullLabel:
        stepDays === 1
          ? shortLabel
          : `${shortLabel} – ${parseDateKeyLocal(boundedEndKey).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
      cumulativeCompletedUnits: runningCumulative,
      dailyAccuracyPercent:
        attempts > 0 ? Math.round((correct / attempts) * 100) : null,
      sessionsCount: sessions,
      completedLessonsCount: lessons,
      attemptsCount: attempts,
    });

    cursorKey = shiftDateKeyLocal(boundedEndKey, 1);
  }

  return points;
}
