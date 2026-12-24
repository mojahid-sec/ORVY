import {
  DAILY_COURSE_METADATA,
  DAILY_COURSE_STAGES,
  TOTAL_DAILY_COURSE_DAYS,
} from '@/src/data/daily-course/index.ts';
import { GRAMMAR_LESSON_MAP } from '@/src/data/grammar/index.ts';
import { TECHNICAL_CATEGORIES } from '@/src/data/technical-english/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { getLocalDateKey } from '@/src/features/dashboard/services/dashboard.service.ts';
import type {
  DailyActivityRecord,
  DailyCourseDayProgress,
  DailyCourseStageId,
  LearningModule,
  Mistake,
  PracticeHistoryRecord,
  ProgressAchievementItem,
  ProgressActivitySessionItem,
  ProgressAnalyticsSnapshot,
  ProgressCompletedCourseEvent,
  ProgressCompletedLessonItem,
  ProgressCourseStageSummary,
  ProgressDailyCourseSummary,
  ProgressDayActivityPoint,
  ProgressHistoryTimeline,
  ProgressInsightItem,
  ProgressMistakeEntry,
  ProgressMistakeSummary,
  ProgressMistakeTopicGroup,
  ProgressModuleBreakdown,
  ProgressPeriodBucket,
  UserProgress,
  Word,
} from '@/src/types/index.ts';

const RETIRED_MODULES = new Set<LearningModule>(['reading', 'listening', 'speaking']);

const MODULE_META: Readonly<
  Record<
    string,
    { titleEn: string; titleBn: string; routePath: string }
  >
> = {
  'daily-course': {
    titleEn: 'Daily English Course',
    titleBn: 'দৈনিক ইংরেজি কোর্স',
    routePath: '/daily-course',
  },
  vocabulary: {
    titleEn: 'Vocabulary',
    titleBn: 'শব্দভাণ্ডার',
    routePath: '/vocabulary',
  },
  grammar: {
    titleEn: 'Grammar',
    titleBn: 'ব্যাকরণ',
    routePath: '/grammar',
  },
  spelling: {
    titleEn: 'Spelling',
    titleBn: 'বানান অনুশীলন',
    routePath: '/spelling',
  },
  'sentence-building': {
    titleEn: 'Sentence Building',
    titleBn: 'বাক্য গঠন',
    routePath: '/sentence-building',
  },
  'technical-english': {
    titleEn: 'Technical English',
    titleBn: 'টেকনিক্যাল ইংরেজি',
    routePath: '/technical-english',
  },
  games: {
    titleEn: 'Speaking & Games',
    titleBn: 'স্পিকিং ও গেমস',
    routePath: '/games',
  },
  revision: {
    titleEn: 'Smart Revision',
    titleBn: 'স্মার্ট রিভিশন',
    routePath: '/revision',
  },
};

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const base = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
  base.setDate(base.getDate() + deltaDays);
  return getLocalDateKey(base);
}

function getIsoWeekKey(date: Date): { key: string; labelEn: string } {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diffToMonday = (day + 6) % 7;
  copy.setDate(copy.getDate() - diffToMonday);
  const mondayKey = getLocalDateKey(copy);
  return {
    key: mondayKey,
    labelEn: `Week of ${copy.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
  };
}

function getMonthKey(date: Date): { key: string; labelEn: string } {
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const labelEn = date.toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
  return { key, labelEn };
}

function computeStreaks(
  activeDateKeys: Set<string>,
  todayKey: string
): { currentStreakDays: number; longestStreakDays: number } {
  if (activeDateKeys.size === 0) {
    return { currentStreakDays: 0, longestStreakDays: 0 };
  }

  let cursor = activeDateKeys.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  let currentStreakDays = 0;
  if (activeDateKeys.has(cursor)) {
    while (activeDateKeys.has(cursor)) {
      currentStreakDays += 1;
      cursor = shiftDateKey(cursor, -1);
    }
  }

  const sorted = Array.from(activeDateKeys).sort();
  let longestStreakDays = 0;
  let running = 0;
  let prevKey: string | null = null;
  for (const key of sorted) {
    if (prevKey && shiftDateKey(prevKey, 1) === key) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreakDays) {
      longestStreakDays = running;
    }
    prevKey = key;
  }

  return { currentStreakDays, longestStreakDays };
}

function computeTrendDeltaPercent(
  sessionsChronological: readonly PracticeHistoryRecord[]
): number | null {
  if (sessionsChronological.length < 2) {
    return null;
  }
  const mid = Math.floor(sessionsChronological.length / 2);
  const earlier = sessionsChronological.slice(0, mid);
  const recent = sessionsChronological.slice(mid);
  if (earlier.length === 0 || recent.length === 0) {
    return null;
  }

  const avg = (list: readonly PracticeHistoryRecord[]) =>
    list.reduce((sum, s) => sum + s.accuracyPercent, 0) / list.length;

  return Math.round(avg(recent) - avg(earlier));
}

function isWordTechnical(
  word: Word | undefined,
  techCategoryIds: ReadonlySet<string>,
  techSlugs: ReadonlySet<string>
): boolean {
  if (!word) return false;
  if (
    word.categoryIds.some(
      (cid) => techCategoryIds.has(cid) || techSlugs.has(cid.toLowerCase())
    )
  ) {
    return true;
  }
  return word.tags.some((t) => {
    const lower = t.toLowerCase();
    return lower === 'technical-english' || lower === 'technical' || techSlugs.has(lower);
  });
}

function resolveMistakeTopicLabel(
  mistake: Mistake,
  wordsById: ReadonlyMap<string, Word>
): { en: string; bn: string } {
  if (mistake.module === 'grammar' && mistake.topicId) {
    const lesson = GRAMMAR_LESSON_MAP.get(mistake.topicId);
    if (lesson) {
      return { en: lesson.titleEn, bn: lesson.titleBn };
    }
  }
  if (mistake.itemType === 'spelling' || mistake.itemType === 'word' || mistake.itemType === 'technical') {
    const w = wordsById.get(mistake.itemId);
    if (w) {
      return { en: w.headword, bn: `${w.headword} (${w.primaryBanglaMeaning})` };
    }
  }
  if (mistake.topicId) {
    return { en: mistake.topicId, bn: mistake.topicId };
  }
  return {
    en: MODULE_META[mistake.module]?.titleEn ?? mistake.module,
    bn: MODULE_META[mistake.module]?.titleBn ?? mistake.module,
  };
}

export async function getProgressAnalyticsSnapshot(
  userId: string = DEFAULT_LOCAL_USER_ID,
  todayKey: string = getLocalDateKey()
): Promise<ProgressAnalyticsSnapshot> {
  const now = Date.now();

  // Efficient indexed per-user queries only — NEVER scans entire db.words or db.meanings
  const [
    courseRows,
    rawPracticeRows,
    progressRows,
    mistakeRows,
    revisionRows,
    favoriteRows,
    dailyActivityRows,
    categories,
  ] = await Promise.all([
    db.dailyCourseProgress.where('userId').equals(userId).toArray(),
    db.practiceHistory.where('userId').equals(userId).toArray(),
    db.userProgress.where('userId').equals(userId).toArray(),
    db.mistakes.where('userId').equals(userId).toArray(),
    db.revision.where('userId').equals(userId).toArray(),
    db.favorites.where('userId').equals(userId).toArray(),
    db.dailyActivities.where('userId').equals(userId).toArray(),
    db.categories.toArray(),
  ]);

  // Deduplicate practice history cleanly and exclude retired modules
  const practiceById = new Map<string, PracticeHistoryRecord>();
  for (const row of rawPracticeRows) {
    if (RETIRED_MODULES.has(row.module)) continue;
    practiceById.set(row.id, row);
  }
  const practiceSessions = Array.from(practiceById.values()).sort(
    (a, b) => (a.sessionEndedAt || a.sessionStartedAt) - (b.sessionEndedAt || b.sessionStartedAt)
  );

  // Batch-load ONLY words actually touched in userProgress, favorites, or mistakes
  const touchedWordIds = new Set<string>();
  for (const p of progressRows) {
    if (p.itemType === 'word' || p.itemType === 'technical') touchedWordIds.add(p.itemId);
  }
  for (const f of favoriteRows) {
    if (f.itemType === 'word' || f.itemType === 'technical') touchedWordIds.add(f.itemId);
  }
  for (const m of mistakeRows) {
    if (m.itemType === 'word' || m.itemType === 'spelling' || m.itemType === 'technical') {
      touchedWordIds.add(m.itemId);
    }
  }

  const touchedWordsList =
    touchedWordIds.size > 0 ? await db.words.bulkGet(Array.from(touchedWordIds)) : [];
  const wordsById = new Map<string, Word>();
  for (const w of touchedWordsList) {
    if (w) wordsById.set(w.id, w);
  }

  const techSlugs = new Set(TECHNICAL_CATEGORIES.map((c) => c.slug.toLowerCase()));
  const techCategoryIds = new Set(
    categories
      .filter(
        (c) =>
          c.groupName === 'Technical English' || techSlugs.has(c.slug.toLowerCase())
      )
      .map((c) => c.id)
  );

  // -------------------------------------------------------------------------
  // 1. DAILY COURSE PROGRESS (strictly status === 'completed')
  // -------------------------------------------------------------------------
  const courseByDay = new Map<number, DailyCourseDayProgress>();
  for (const row of courseRows) {
    courseByDay.set(row.dayNumber, row);
  }

  const completedCourseRows = courseRows.filter((r) => r.status === 'completed');
  const inProgressCourseRows = courseRows.filter((r) => r.status === 'in_progress');
  const completedDaysCount = completedCourseRows.length;
  const remainingDays = Math.max(0, TOTAL_DAILY_COURSE_DAYS - completedDaysCount);
  const courseCompletionPercent = Math.round(
    (completedDaysCount / TOTAL_DAILY_COURSE_DAYS) * 100
  );

  const stageSummaries: ProgressCourseStageSummary[] = DAILY_COURSE_STAGES.map((stage) => {
    const [start, end] = stage.dayRange;
    const totalInStage = end - start + 1;
    let completed = 0;
    let inProgress = 0;
    for (let d = start; d <= end; d += 1) {
      const rec = courseByDay.get(d);
      if (rec?.status === 'completed') completed += 1;
      else if (rec?.status === 'in_progress') inProgress += 1;
    }
    return {
      stageId: stage.id,
      nameEn: stage.nameEn,
      nameBn: stage.nameBn,
      dayStart: start,
      dayEnd: end,
      totalDays: totalInStage,
      completedDays: completed,
      inProgressDays: inProgress,
      percent: Math.round((completed / totalInStage) * 100),
    };
  });

  const activeStage =
    stageSummaries.find((s) => s.completedDays < s.totalDays) ??
    stageSummaries[stageSummaries.length - 1]!;

  const recentCompletedLessons: ProgressCompletedLessonItem[] = [...completedCourseRows]
    .sort((a, b) => (b.completedAt ?? b.dayNumber) - (a.completedAt ?? a.dayNumber))
    .slice(0, 8)
    .map((r) => {
      const meta = DAILY_COURSE_METADATA.find((m) => m.dayNumber === r.dayNumber);
      return {
        dayNumber: r.dayNumber,
        titleEn: meta?.titleEn ?? `Day ${r.dayNumber}`,
        titleBn: meta?.titleBn ?? `দিন ${r.dayNumber}`,
        stageId: (meta?.stageId ?? 1) as DailyCourseStageId,
        completedAt: r.completedAt,
      };
    });

  const dailyCourse: ProgressDailyCourseSummary = {
    completedDays: completedDaysCount,
    remainingDays,
    inProgressDays: inProgressCourseRows.length,
    totalDays: TOTAL_DAILY_COURSE_DAYS,
    completionPercent: courseCompletionPercent,
    currentStageId: activeStage.stageId,
    currentStageNameEn: activeStage.nameEn,
    currentStageNameBn: activeStage.nameBn,
    stages: stageSummaries,
    recentCompletedLessons,
  };

  // -------------------------------------------------------------------------
  // 2. MODULE-WISE ANALYTICS (no cross-module double counting)
  // -------------------------------------------------------------------------
  const sessionsByModule = new Map<LearningModule, PracticeHistoryRecord[]>();
  for (const s of practiceSessions) {
    const arr = sessionsByModule.get(s.module) ?? [];
    arr.push(s);
    sessionsByModule.set(s.module, arr);
  }

  const buildSessionModuleBreakdown = (
    moduleId: 'grammar' | 'spelling' | 'sentence-building' | 'games' | 'revision',
    userProgressItemType: UserProgress['itemType'] | null
  ): ProgressModuleBreakdown => {
    const meta = MODULE_META[moduleId]!;
    const modSessions = sessionsByModule.get(moduleId) ?? [];
    const modProgress = userProgressItemType
      ? progressRows.filter((p) => p.itemType === userProgressItemType)
      : [];

    const sessionAttempts = modSessions.reduce((s, r) => s + r.questionsAttempted, 0);
    const sessionCorrect = modSessions.reduce((s, r) => s + r.questionsCorrect, 0);
    const sessionSeconds = modSessions.reduce((s, r) => s + Math.max(0, r.durationSeconds), 0);

    // Fallback to item-level userProgress ONLY when no session history exists for that module yet
    const itemAttempts = modProgress.reduce((s, r) => s + r.attemptsCount, 0);
    const itemCorrect = modProgress.reduce((s, r) => s + r.correctCount, 0);
    const itemIncorrect = modProgress.reduce((s, r) => s + r.incorrectCount, 0);

    const useSessions = modSessions.length > 0;
    const attemptsCount = useSessions ? sessionAttempts : itemAttempts;
    const correctCount = useSessions ? sessionCorrect : itemCorrect;
    const incorrectCount = useSessions
      ? Math.max(0, sessionAttempts - sessionCorrect)
      : itemIncorrect;

    const accuracyPercent =
      attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 100) : null;

    const lastSessionTs =
      modSessions.length > 0
        ? modSessions[modSessions.length - 1]!.sessionEndedAt
        : undefined;
    const lastProgressTs = modProgress.reduce<number | undefined>(
      (max, p) => (p.lastPracticedAt && (!max || p.lastPracticedAt > max) ? p.lastPracticedAt : max),
      undefined
    );

    const trackedCount = modProgress.filter(
      (p) => p.attemptsCount > 0 || p.masteryLevel !== 'new'
    ).length;

    return {
      moduleId,
      titleEn: meta.titleEn,
      titleBn: meta.titleBn,
      routePath: meta.routePath,
      evaluationKind: moduleId === 'revision' ? 'spaced_revision' : 'session_quiz',
      hasData: attemptsCount > 0 || modSessions.length > 0 || trackedCount > 0,
      sessionsCount: modSessions.length,
      attemptsCount,
      correctCount,
      incorrectCount,
      accuracyPercent,
      recordedMinutes: Math.round(sessionSeconds / 60),
      trendDeltaPercent: computeTrendDeltaPercent(modSessions),
      trackedItemsCount: trackedCount,
      masteredCount: modProgress.filter((p) => p.masteryLevel === 'mastered').length,
      familiarCount: modProgress.filter((p) => p.masteryLevel === 'familiar').length,
      learningCount: modProgress.filter((p) => p.masteryLevel === 'learning').length,
      difficultCount: modProgress.filter((p) => Boolean(p.isDifficult)).length,
      favoritesCount: 0,
      lastActivityAt: lastSessionTs ?? lastProgressTs,
    };
  };

  // Word-study modules (Vocabulary vs Technical English)
  const buildWordModuleBreakdown = (isTech: boolean): ProgressModuleBreakdown => {
    const moduleId = isTech ? 'technical-english' : 'vocabulary';
    const meta = MODULE_META[moduleId]!;
    const matchingProgress = progressRows.filter((p) => {
      if (p.itemType !== 'word' && p.itemType !== 'technical') return false;
      const w = wordsById.get(p.itemId);
      const wordIsTech = p.itemType === 'technical' || isWordTechnical(w, techCategoryIds, techSlugs);
      return isTech ? wordIsTech : !wordIsTech;
    });

    const matchingFavs = favoriteRows.filter((f) => {
      if (f.itemType !== 'word' && f.itemType !== 'technical') return false;
      const w = wordsById.get(f.itemId);
      const favIsTech = f.itemType === 'technical' || isWordTechnical(w, techCategoryIds, techSlugs);
      return isTech ? favIsTech : !favIsTech;
    });

    const masteredCount = matchingProgress.filter((p) => p.masteryLevel === 'mastered').length;
    const familiarCount = matchingProgress.filter((p) => p.masteryLevel === 'familiar').length;
    const learningCount = matchingProgress.filter((p) => p.masteryLevel === 'learning').length;
    const difficultCount = matchingProgress.filter((p) => Boolean(p.isDifficult)).length;
    const trackedItemsCount = matchingProgress.filter(
      (p) => p.masteryLevel !== 'new' || p.attemptsCount > 0 || p.isDifficult
    ).length;

    const attemptsCount = matchingProgress.reduce((s, p) => s + p.attemptsCount, 0);
    const correctCount = matchingProgress.reduce((s, p) => s + p.correctCount, 0);
    const incorrectCount = matchingProgress.reduce((s, p) => s + p.incorrectCount, 0);
    const accuracyPercent =
      attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 100) : null;

    const lastActivityAt = matchingProgress.reduce<number | undefined>(
      (max, p) => {
        const ts = p.lastPracticedAt ?? p.updatedAt;
        return !max || ts > max ? ts : max;
      },
      undefined
    );

    return {
      moduleId,
      titleEn: meta.titleEn,
      titleBn: meta.titleBn,
      routePath: meta.routePath,
      evaluationKind: 'word_mastery',
      hasData: trackedItemsCount > 0 || matchingFavs.length > 0,
      sessionsCount: 0,
      attemptsCount,
      correctCount,
      incorrectCount,
      accuracyPercent,
      recordedMinutes: 0,
      trendDeltaPercent: null,
      trackedItemsCount,
      masteredCount,
      familiarCount,
      learningCount,
      difficultCount,
      favoritesCount: matchingFavs.length,
      lastActivityAt,
    };
  };

  const modules: ProgressModuleBreakdown[] = [
    buildWordModuleBreakdown(false),
    buildSessionModuleBreakdown('grammar', 'grammar'),
    buildSessionModuleBreakdown('spelling', 'spelling'),
    buildSessionModuleBreakdown('sentence-building', 'sentence'),
    buildWordModuleBreakdown(true),
    buildSessionModuleBreakdown('games', 'speaking'),
    buildSessionModuleBreakdown('revision', null),
  ];

  // -------------------------------------------------------------------------
  // 3. OVERVIEW TOTALS & STREAKS (strictly real records)
  // -------------------------------------------------------------------------
  const totalPracticeSessions = practiceSessions.length;
  const totalPracticeAttempts = practiceSessions.reduce(
    (sum, s) => sum + s.questionsAttempted,
    0
  );
  const totalCorrectAnswers = practiceSessions.reduce(
    (sum, s) => sum + s.questionsCorrect,
    0
  );
  const totalIncorrectAnswers = Math.max(0, totalPracticeAttempts - totalCorrectAnswers);
  const overallPracticeAccuracyPercent =
    totalPracticeAttempts > 0
      ? Math.round((totalCorrectAnswers / totalPracticeAttempts) * 100)
      : null;

  const sessionsWithDurationCount = practiceSessions.filter(
    (s) => s.durationSeconds > 0
  ).length;
  const totalRecordedLearningSeconds = practiceSessions.reduce(
    (sum, s) => sum + Math.max(0, s.durationSeconds),
    0
  );

  // Active dates ONLY from real completions, practice sessions, and completed daily activities
  const activeDateKeys = new Set<string>();
  for (const s of practiceSessions) {
    activeDateKeys.add(getLocalDateKey(new Date(s.sessionEndedAt || s.sessionStartedAt)));
  }
  for (const c of completedCourseRows) {
    if (c.completedAt) {
      activeDateKeys.add(getLocalDateKey(new Date(c.completedAt)));
    }
  }
  for (const a of dailyActivityRows as DailyActivityRecord[]) {
    if (a.completed && a.dateKey) {
      activeDateKeys.add(a.dateKey);
    }
  }

  const { currentStreakDays, longestStreakDays } = computeStreaks(
    activeDateKeys,
    todayKey
  );

  const hasAnyRealActivity =
    completedDaysCount > 0 ||
    totalPracticeSessions > 0 ||
    mistakeRows.length > 0 ||
    modules.some((m) => m.hasData) ||
    activeDateKeys.size > 0;

  // -------------------------------------------------------------------------
  // 4. MISTAKE ANALYTICS (actual incorrect records, resolved vs unresolved)
  // -------------------------------------------------------------------------
  const mappedMistakes: ProgressMistakeEntry[] = mistakeRows
    .filter((m) => !RETIRED_MODULES.has(m.module))
    .map((m) => {
      const label = resolveMistakeTopicLabel(m, wordsById);
      return {
        id: m.id,
        module: m.module,
        itemType: m.itemType,
        topicLabelEn: label.en,
        topicLabelBn: label.bn,
        prompt: m.prompt,
        userAnswer: m.userAnswer,
        expectedAnswer: m.expectedAnswer,
        errorCount: m.errorCount,
        resolved: Boolean(m.resolved),
        lastOccurredAt: m.lastOccurredAt,
      };
    });

  const unresolvedCount = mappedMistakes.filter((m) => !m.resolved).length;
  const resolvedLaterCount = mappedMistakes.filter((m) => m.resolved).length;
  const totalErrorOccurrences = mappedMistakes.reduce((s, m) => s + m.errorCount, 0);

  const frequentlyMisspelled = mappedMistakes
    .filter((m) => m.module === 'spelling' || m.itemType === 'spelling')
    .sort((a, b) => b.errorCount - a.errorCount || b.lastOccurredAt - a.lastOccurredAt)
    .slice(0, 8);

  const grammarGroupMap = new Map<string, ProgressMistakeTopicGroup>();
  for (const m of mappedMistakes) {
    if (m.module !== 'grammar') continue;
    const key = m.topicLabelEn;
    const existing = grammarGroupMap.get(key) ?? {
      key,
      module: 'grammar',
      topicLabelEn: m.topicLabelEn,
      topicLabelBn: m.topicLabelBn,
      unresolvedCount: 0,
      resolvedCount: 0,
      totalErrorOccurrences: 0,
      lastOccurredAt: 0,
    };
    if (m.resolved) existing.resolvedCount += 1;
    else existing.unresolvedCount += 1;
    existing.totalErrorOccurrences += m.errorCount;
    existing.lastOccurredAt = Math.max(existing.lastOccurredAt, m.lastOccurredAt);
    grammarGroupMap.set(key, existing);
  }
  const grammarDifficultyTopics = Array.from(grammarGroupMap.values())
    .sort((a, b) => b.unresolvedCount - a.unresolvedCount || b.totalErrorOccurrences - a.totalErrorOccurrences)
    .slice(0, 8);

  const sentenceErrors = mappedMistakes
    .filter((m) => m.module === 'sentence-building' || m.itemType === 'sentence')
    .sort((a, b) => b.errorCount - a.errorCount || b.lastOccurredAt - a.lastOccurredAt)
    .slice(0, 8);

  const vocabularyMistakes = mappedMistakes
    .filter((m) => m.itemType === 'word' || (m.module === 'revision' && m.itemType === 'word'))
    .sort((a, b) => b.errorCount - a.errorCount || b.lastOccurredAt - a.lastOccurredAt)
    .slice(0, 8);

  const techErrorMap = new Map<
    string,
    { wordId: string; headword: string; banglaMeaning: string; errorCount: number; isDifficult: boolean }
  >();
  for (const m of mistakeRows) {
    const w = wordsById.get(m.itemId);
    if (m.itemType === 'technical' || isWordTechnical(w, techCategoryIds, techSlugs)) {
      if (!m.resolved) {
        techErrorMap.set(m.itemId, {
          wordId: m.itemId,
          headword: w?.headword ?? m.prompt,
          banglaMeaning: w?.primaryBanglaMeaning ?? m.expectedAnswer,
          errorCount: m.errorCount,
          isDifficult: false,
        });
      }
    }
  }
  for (const p of progressRows) {
    if (!p.isDifficult) continue;
    const w = wordsById.get(p.itemId);
    if (p.itemType === 'technical' || isWordTechnical(w, techCategoryIds, techSlugs)) {
      const prev = techErrorMap.get(p.itemId);
      techErrorMap.set(p.itemId, {
        wordId: p.itemId,
        headword: w?.headword ?? prev?.headword ?? p.itemId,
        banglaMeaning: w?.primaryBanglaMeaning ?? prev?.banglaMeaning ?? '',
        errorCount: prev?.errorCount ?? p.incorrectCount,
        isDifficult: true,
      });
    }
  }

  const mistakes: ProgressMistakeSummary = {
    totalMistakeRecords: mappedMistakes.length,
    unresolvedCount,
    resolvedLaterCount,
    totalErrorOccurrences,
    frequentlyMisspelled,
    grammarDifficultyTopics,
    sentenceErrors,
    vocabularyMistakes,
    technicalNeedsPractice: Array.from(techErrorMap.values()).slice(0, 8),
    recentMistakes: [...mappedMistakes]
      .sort((a, b) => b.lastOccurredAt - a.lastOccurredAt)
      .slice(0, 12),
  };

  // -------------------------------------------------------------------------
  // 5. ACTIVITY HISTORY TIMELINE (real timestamps only, no fabricated dates)
  // -------------------------------------------------------------------------
  const dailyMap = new Map<string, ProgressPeriodBucket>();
  const weeklyMap = new Map<string, ProgressPeriodBucket>();
  const monthlyMap = new Map<string, ProgressPeriodBucket>();

  const ensureBucket = (
    map: Map<string, ProgressPeriodBucket>,
    key: string,
    labelEn: string,
    labelBn: string
  ): ProgressPeriodBucket => {
    const existing = map.get(key);
    if (existing) return existing;
    const created: ProgressPeriodBucket = {
      periodKey: key,
      labelEn,
      labelBn,
      sessionsCount: 0,
      completedLessonsCount: 0,
      attemptsCount: 0,
      recordedMinutes: 0,
    };
    map.set(key, created);
    return created;
  };

  for (const s of practiceSessions) {
    const d = new Date(s.sessionEndedAt || s.sessionStartedAt);
    const dKey = getLocalDateKey(d);
    const w = getIsoWeekKey(d);
    const m = getMonthKey(d);
    const mins = Math.round(Math.max(0, s.durationSeconds) / 60);

    const dbucket = ensureBucket(dailyMap, dKey, dKey, dKey);
    dbucket.sessionsCount += 1;
    dbucket.attemptsCount += s.questionsAttempted;
    dbucket.recordedMinutes += mins;

    const wbucket = ensureBucket(weeklyMap, w.key, w.labelEn, w.labelEn);
    wbucket.sessionsCount += 1;
    wbucket.attemptsCount += s.questionsAttempted;
    wbucket.recordedMinutes += mins;

    const mbucket = ensureBucket(monthlyMap, m.key, m.labelEn, m.labelEn);
    mbucket.sessionsCount += 1;
    mbucket.attemptsCount += s.questionsAttempted;
    mbucket.recordedMinutes += mins;
  }

  for (const c of completedCourseRows) {
    if (!c.completedAt) continue;
    const d = new Date(c.completedAt);
    const dKey = getLocalDateKey(d);
    const w = getIsoWeekKey(d);
    const m = getMonthKey(d);

    ensureBucket(dailyMap, dKey, dKey, dKey).completedLessonsCount += 1;
    ensureBucket(weeklyMap, w.key, w.labelEn, w.labelEn).completedLessonsCount += 1;
    ensureBucket(monthlyMap, m.key, m.labelEn, m.labelEn).completedLessonsCount += 1;
  }

  const sortBucketsDesc = (map: Map<string, ProgressPeriodBucket>, limit: number) =>
    Array.from(map.values())
      .sort((a, b) => b.periodKey.localeCompare(a.periodKey))
      .slice(0, limit);

  const allSessions: ProgressActivitySessionItem[] = practiceSessions.map((s) => ({
    id: s.id,
    module: s.module,
    titleEn: MODULE_META[s.module]?.titleEn ?? s.module,
    titleBn: MODULE_META[s.module]?.titleBn ?? s.module,
    scope: s.practiceScope,
    timestamp: s.sessionEndedAt || s.sessionStartedAt,
    durationSeconds: s.durationSeconds,
    questionsAttempted: s.questionsAttempted,
    questionsCorrect: s.questionsCorrect,
    accuracyPercent: s.accuracyPercent,
  }));

  const recentSessions: ProgressActivitySessionItem[] = [...allSessions]
    .reverse()
    .slice(0, 20);

  const activityByDateKey: Record<string, ProgressDayActivityPoint> = {};
  const ensureDayActivity = (dateKey: string): ProgressDayActivityPoint => {
    const existing = activityByDateKey[dateKey];
    if (existing) return existing;
    const created: ProgressDayActivityPoint = {
      dateKey,
      sessionsCount: 0,
      completedLessonsCount: 0,
      attemptsCount: 0,
      correctCount: 0,
      recordedMinutes: 0,
      hasActivity: false,
    };
    activityByDateKey[dateKey] = created;
    return created;
  };

  for (const s of practiceSessions) {
    const dKey = getLocalDateKey(new Date(s.sessionEndedAt || s.sessionStartedAt));
    const entry = ensureDayActivity(dKey);
    entry.sessionsCount += 1;
    entry.attemptsCount += s.questionsAttempted;
    entry.correctCount += s.questionsCorrect;
    entry.recordedMinutes += Math.round(Math.max(0, s.durationSeconds) / 60);
    entry.hasActivity = true;
  }

  const completedCourseEvents: ProgressCompletedCourseEvent[] = [];
  for (const c of completedCourseRows) {
    const ts = c.completedAt ?? c.updatedAt;
    if (!ts) continue;
    const dKey = getLocalDateKey(new Date(ts));
    completedCourseEvents.push({
      dayNumber: c.dayNumber,
      completedAt: ts,
      dateKey: dKey,
    });
    const entry = ensureDayActivity(dKey);
    entry.completedLessonsCount += 1;
    entry.hasActivity = true;
  }

  for (const a of dailyActivityRows as DailyActivityRecord[]) {
    if (a.completed && a.dateKey) {
      const entry = ensureDayActivity(a.dateKey);
      entry.hasActivity = true;
    }
  }

  completedCourseEvents.sort((a, b) => a.completedAt - b.completedAt);

  const history: ProgressHistoryTimeline = {
    dailyBuckets: sortBucketsDesc(dailyMap, 14),
    weeklyBuckets: sortBucketsDesc(weeklyMap, 8),
    monthlyBuckets: sortBucketsDesc(monthlyMap, 6),
    recentSessions,
    allSessions,
    completedCourseEvents,
    activityByDateKey,
  };

  // -------------------------------------------------------------------------
  // 6. ACHIEVEMENTS & MILESTONES (earned ONLY when real conditions hold)
  // -------------------------------------------------------------------------
  const stage1Completed = stageSummaries[0]?.completedDays ?? 0;
  const vocabMod = modules.find((m) => m.moduleId === 'vocabulary');
  const revisionMod = modules.find((m) => m.moduleId === 'revision');
  const vocabPracticedCount =
    (vocabMod?.learningCount ?? 0) +
    (vocabMod?.familiarCount ?? 0) +
    (vocabMod?.masteredCount ?? 0);

  const firstCompletedTs = [...completedCourseRows]
    .map((c) => c.completedAt)
    .filter((t): t is number => typeof t === 'number')
    .sort((a, b) => a - b)[0];

  const achievements: ProgressAchievementItem[] = [
    {
      id: 'first_course_lesson',
      titleEn: 'First Lesson Completed',
      titleBn: 'প্রথম পাঠ সম্পন্ন',
      descriptionEn: 'Complete Day 1 or your first full lesson in the 90-day Daily Course.',
      descriptionBn: '৯০ দিনের দৈনিক কোর্সের প্রথম একটি পাঠ সম্পূর্ণ করুন।',
      unlocked: completedDaysCount >= 1,
      progressCurrent: Math.min(1, completedDaysCount),
      progressTarget: 1,
      earnedAt: completedDaysCount >= 1 ? firstCompletedTs : undefined,
    },
    {
      id: 'first_stage_complete',
      titleEn: 'Stage 1 Foundation Complete',
      titleBn: 'ধাপ ১ সম্পন্ন',
      descriptionEn: 'Complete all 15 lessons of Stage 1: Absolute Beginner.',
      descriptionBn: 'ধাপ ১-এর সব ১৫টি পাঠ সফলভাবে শেষ করুন।',
      unlocked: stage1Completed >= 15,
      progressCurrent: stage1Completed,
      progressTarget: 15,
    },
    {
      id: 'practice_ten_sessions',
      titleEn: 'Steady Practice Habit',
      titleBn: 'নিয়মিত অনুশীলনকারী',
      descriptionEn: 'Complete 5 recorded practice, game, or revision sessions.',
      descriptionBn: 'কমপক্ষে ৫টি অনুশীলন, গেম বা রিভিশন সেশন সম্পন্ন করুন।',
      unlocked: totalPracticeSessions >= 5,
      progressCurrent: Math.min(5, totalPracticeSessions),
      progressTarget: 5,
      earnedAt:
        totalPracticeSessions >= 5 ? practiceSessions[4]?.sessionEndedAt : undefined,
    },
    {
      id: 'streak_three_days',
      titleEn: '3-Day Learning Streak',
      titleBn: '৩ দিনের ধারাবাহিকতা',
      descriptionEn: 'Learn or practice on 3 consecutive calendar days.',
      descriptionBn: 'টানা ৩ দিন ধারাবাহিকভাবে ইংরেজি অনুশীলন করুন।',
      unlocked: longestStreakDays >= 3,
      progressCurrent: Math.min(3, longestStreakDays),
      progressTarget: 3,
    },
    {
      id: 'vocab_ten_words',
      titleEn: 'Vocabulary Collector',
      titleBn: 'শব্দভাণ্ডার সংগ্রাহক',
      descriptionEn: 'Study and track at least 10 vocabulary words beyond "New".',
      descriptionBn: 'শব্দভাণ্ডারে কমপক্ষে ১০টি শব্দ অনুশীলন বা আয়ত্ত করুন।',
      unlocked: vocabPracticedCount >= 10,
      progressCurrent: Math.min(10, vocabPracticedCount),
      progressTarget: 10,
    },
    {
      id: 'mistake_conqueror',
      titleEn: 'Mistake Conqueror',
      titleBn: 'ভুল সংশোধনকারী',
      descriptionEn: 'Correctly solve 5 items that were previously logged as mistakes.',
      descriptionBn: 'আগে ভুল হওয়া অন্তত ৫টি প্রশ্ন পরে সঠিকভাবে সমাধান করুন।',
      unlocked: resolvedLaterCount >= 5,
      progressCurrent: Math.min(5, resolvedLaterCount),
      progressTarget: 5,
    },
    {
      id: 'revision_consistency',
      titleEn: 'Memory Keeper',
      titleBn: 'নিয়মিত রিভিশন',
      descriptionEn: 'Complete 3 Smart Revision sessions.',
      descriptionBn: 'কমপক্ষে ৩টি স্মার্ট রিভিশন সেশন সম্পন্ন করুন।',
      unlocked: (revisionMod?.sessionsCount ?? 0) >= 3,
      progressCurrent: Math.min(3, revisionMod?.sessionsCount ?? 0),
      progressTarget: 3,
    },
  ];

  // -------------------------------------------------------------------------
  // 7. PERSONAL LEARNING INSIGHTS (evidence-based, transparent rules)
  // -------------------------------------------------------------------------
  const insights: ProgressInsightItem[] = [];
  const dueRevisionCount = revisionRows.filter(
    (r) => r.status === 'due' || (r.status === 'scheduled' && r.dueAt <= now)
  ).length;

  if (!hasAnyRealActivity) {
    insights.push({
      id: 'get_started',
      kind: 'getting_started',
      titleEn: 'Begin building real learning records',
      titleBn: 'আপনার প্রকৃত শেখার রেকর্ড শুরু করুন',
      detailEn:
        'Your analytics will update automatically as you complete Daily Course lessons, practice Grammar, Spelling, Sentence Building, or Speaking Games.',
      detailBn:
        'দৈনিক কোর্সের পাঠ সম্পন্ন করলে কিংবা ব্যাকরণ, বানান, বাক্য গঠন বা স্পিকিং গেম খেললে এখানে আপনার আসল অগ্রগতি দেখাবে।',
      evidenceEn: '0 recorded practice sessions or completed lessons so far.',
      evidenceBn: 'এখনো কোনো অনুশীলন সেশন বা সম্পন্ন পাঠ নেই।',
      actionLabelEn: 'Start Day 1 Lesson',
      actionLabelBn: 'দিন ১-এর পাঠ শুরু করুন',
      routePath: '/daily-course',
    });
  } else {
    if (dueRevisionCount > 0) {
      insights.push({
        id: 'revision_due',
        kind: 'revision_due',
        titleEn: `${dueRevisionCount} item(s) ready for Smart Revision`,
        titleBn: `${dueRevisionCount}টি বিষয় স্মার্ট রিভিশনের জন্য প্রস্তুত`,
        detailEn:
          'Reviewing scheduled items right when they become due strengthens long-term recall.',
        detailBn:
          'নির্ধারিত সময়ে পুনরায় অনুশীলন করলে শেখা শব্দ ও নিয়ম দীর্ঘদিন মনে থাকে।',
        evidenceEn: `${dueRevisionCount} record(s) currently due in your revision schedule.`,
        evidenceBn: `আপনার রিভিশন তালিকায় ${dueRevisionCount}টি আইটেম বাকি আছে।`,
        actionLabelEn: 'Open Smart Revision',
        actionLabelBn: 'স্মার্ট রিভিশন শুরু করুন',
        routePath: '/revision',
      });
    }

    if (grammarDifficultyTopics.length > 0 && grammarDifficultyTopics[0]!.unresolvedCount > 0) {
      const topGrammar = grammarDifficultyTopics[0]!;
      insights.push({
        id: 'grammar_focus',
        kind: 'mistake_focus',
        titleEn: `Focus on Grammar: ${topGrammar.topicLabelEn}`,
        titleBn: `ব্যাকরণে মনোযোগ দিন: ${topGrammar.topicLabelBn}`,
        detailEn:
          'This topic currently has your highest number of unresolved mistakes.',
        detailBn: 'এই বিষয়ে আপনার সবচেয়ে বেশি অমীমাংসিত ভুল জমে আছে।',
        evidenceEn: `${topGrammar.unresolvedCount} unresolved mistake(s), ${topGrammar.totalErrorOccurrences} total error occurrence(s).`,
        evidenceBn: `${topGrammar.unresolvedCount}টি অমীমাংসিত ভুল (মোট ${topGrammar.totalErrorOccurrences} বার)।`,
        actionLabelEn: 'Practice Grammar',
        actionLabelBn: 'ব্যাকরণ অনুশীলন করুন',
        routePath: '/grammar',
      });
    }

    if (frequentlyMisspelled.length > 0 && frequentlyMisspelled.some((m) => !m.resolved)) {
      const activeSpellCount = frequentlyMisspelled.filter((m) => !m.resolved).length;
      insights.push({
        id: 'spelling_focus',
        kind: 'mistake_focus',
        titleEn: `Review ${activeSpellCount} misspelled word(s)`,
        titleBn: `ভুল হওয়া ${activeSpellCount}টি বানান আবার দেখুন`,
        detailEn:
          'Practicing missed spellings in Spelling or Smart Revision turns errors into mastered words.',
        detailBn: 'আগে ভুল হওয়া বানানগুলো অনুশীলন করলে দ্রুত নির্ভুল হবে।',
        evidenceEn: `Top repeated spelling item: "${frequentlyMisspelled[0]!.topicLabelEn}" (${frequentlyMisspelled[0]!.errorCount}x).`,
        evidenceBn: `সবচেয়ে বেশি ভুল: "${frequentlyMisspelled[0]!.topicLabelEn}" (${frequentlyMisspelled[0]!.errorCount} বার)।`,
        actionLabelEn: 'Practice Spelling',
        actionLabelBn: 'বানান অনুশীলন করুন',
        routePath: '/spelling',
      });
    }

    const comparableSessionModules = modules.filter(
      (m) => m.evaluationKind !== 'word_mastery' && m.attemptsCount >= 4 && m.accuracyPercent !== null
    );
    const lowestAccuracyMod = [...comparableSessionModules].sort(
      (a, b) => (a.accuracyPercent ?? 100) - (b.accuracyPercent ?? 100)
    )[0];
    if (lowestAccuracyMod && (lowestAccuracyMod.accuracyPercent ?? 100) < 75) {
      insights.push({
        id: `needs_practice_${lowestAccuracyMod.moduleId}`,
        kind: 'needs_practice',
        titleEn: `${lowestAccuracyMod.titleEn} needs extra practice`,
        titleBn: `${lowestAccuracyMod.titleBn}-এ আরও অনুশীলন দরকার`,
        detailEn:
          'Among modules with recorded practice sessions, this skill currently shows your lowest accuracy.',
        detailBn: 'আপনার অনুশীলনকৃত মডিউলগুলোর মধ্যে এখানে নির্ভুলতা তুলনামূলক কম।',
        evidenceEn: `${lowestAccuracyMod.accuracyPercent}% accuracy across ${lowestAccuracyMod.attemptsCount} attempt(s).`,
        evidenceBn: `${lowestAccuracyMod.attemptsCount}টি চেষ্টায় ${lowestAccuracyMod.accuracyPercent}% নির্ভুলতা।`,
        actionLabelEn: `Go to ${lowestAccuracyMod.titleEn}`,
        actionLabelBn: `${lowestAccuracyMod.titleBn} খুলুন`,
        routePath: lowestAccuracyMod.routePath,
      });
    }

    const improvedMod = [...modules]
      .filter((m) => m.trendDeltaPercent !== null && m.trendDeltaPercent >= 5)
      .sort((a, b) => (b.trendDeltaPercent ?? 0) - (a.trendDeltaPercent ?? 0))[0];
    if (improvedMod) {
      insights.push({
        id: `improved_${improvedMod.moduleId}`,
        kind: 'strength',
        titleEn: `Clear improvement in ${improvedMod.titleEn}`,
        titleBn: `${improvedMod.titleBn}-এ স্পষ্ট উন্নতি হয়েছে`,
        detailEn:
          'Your accuracy in recent comparable sessions is higher than in your earlier sessions.',
        detailBn: 'আগের সেশনগুলোর তুলনায় সাম্প্রতিক সেশনগুলোতে আপনার নির্ভুলতা বেড়েছে।',
        evidenceEn: `+${improvedMod.trendDeltaPercent}% accuracy gain across ${improvedMod.sessionsCount} sessions.`,
        evidenceBn: `${improvedMod.sessionsCount}টি সেশনে +${improvedMod.trendDeltaPercent}% উন্নতি।`,
        actionLabelEn: `Continue ${improvedMod.titleEn}`,
        actionLabelBn: `${improvedMod.titleBn} চালিয়ে যান`,
        routePath: improvedMod.routePath,
      });
    }
  }

  return {
    generatedAt: now,
    todayKey,
    overview: {
      completedCourseDays: completedDaysCount,
      totalCourseDays: TOTAL_DAILY_COURSE_DAYS,
      courseCompletionPercent,
      totalPracticeSessions,
      totalPracticeAttempts,
      totalCorrectAnswers,
      totalIncorrectAnswers,
      overallPracticeAccuracyPercent,
      totalRecordedLearningSeconds,
      sessionsWithDurationCount,
      currentStreakDays,
      longestStreakDays,
      activeDaysCount: activeDateKeys.size,
      hasAnyRealActivity,
    },
    dailyCourse,
    modules,
    mistakes,
    history,
    achievements,
    insights,
  };
}
