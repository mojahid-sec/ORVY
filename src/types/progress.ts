import type { LearningModule } from './common.ts';
import type { DailyCourseStageId } from './dailyCourse.ts';

export type ProgressUiLanguage = 'en' | 'bn';

export type ProgressWorkspaceTab =
  | 'overview'
  | 'course'
  | 'modules'
  | 'mistakes'
  | 'history'
  | 'achievements';

export interface ProgressLearningOverview {
  completedCourseDays: number;
  totalCourseDays: number;
  courseCompletionPercent: number;
  totalPracticeSessions: number;
  totalPracticeAttempts: number;
  totalCorrectAnswers: number;
  totalIncorrectAnswers: number;
  overallPracticeAccuracyPercent: number | null;
  totalRecordedLearningSeconds: number;
  sessionsWithDurationCount: number;
  currentStreakDays: number;
  longestStreakDays: number;
  activeDaysCount: number;
  hasAnyRealActivity: boolean;
}

export interface ProgressCourseStageSummary {
  stageId: DailyCourseStageId;
  nameEn: string;
  nameBn: string;
  dayStart: number;
  dayEnd: number;
  totalDays: number;
  completedDays: number;
  inProgressDays: number;
  percent: number;
}

export interface ProgressCompletedLessonItem {
  dayNumber: number;
  titleEn: string;
  titleBn: string;
  stageId: DailyCourseStageId;
  completedAt?: number;
}

export interface ProgressDailyCourseSummary {
  completedDays: number;
  remainingDays: number;
  inProgressDays: number;
  totalDays: number;
  completionPercent: number;
  currentStageId: DailyCourseStageId;
  currentStageNameEn: string;
  currentStageNameBn: string;
  stages: ProgressCourseStageSummary[];
  recentCompletedLessons: ProgressCompletedLessonItem[];
}

export type ModuleEvaluationKind = 'session_quiz' | 'word_mastery' | 'spaced_revision';

export interface ProgressModuleBreakdown {
  moduleId:
    | 'vocabulary'
    | 'grammar'
    | 'spelling'
    | 'sentence-building'
    | 'technical-english'
    | 'games'
    | 'revision';
  titleEn: string;
  titleBn: string;
  routePath: string;
  evaluationKind: ModuleEvaluationKind;
  hasData: boolean;
  // Session-based metrics (Grammar, Spelling, Sentence Building, Games, Revision)
  sessionsCount: number;
  attemptsCount: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercent: number | null;
  recordedMinutes: number;
  trendDeltaPercent: number | null; // Positive = improved, negative = declined over comparable sessions
  // Word-mastery metrics (Vocabulary & Technical English)
  trackedItemsCount: number;
  masteredCount: number;
  familiarCount: number;
  learningCount: number;
  difficultCount: number;
  favoritesCount: number;
  lastActivityAt?: number;
}

export interface ProgressMistakeEntry {
  id: string;
  module: LearningModule;
  itemType: string;
  topicLabelEn: string;
  topicLabelBn: string;
  prompt: string;
  userAnswer: string;
  expectedAnswer: string;
  errorCount: number;
  resolved: boolean;
  lastOccurredAt: number;
}

export interface ProgressMistakeTopicGroup {
  key: string;
  module: LearningModule;
  topicLabelEn: string;
  topicLabelBn: string;
  unresolvedCount: number;
  resolvedCount: number;
  totalErrorOccurrences: number;
  lastOccurredAt: number;
}

export interface ProgressMistakeSummary {
  totalMistakeRecords: number;
  unresolvedCount: number;
  resolvedLaterCount: number;
  totalErrorOccurrences: number;
  frequentlyMisspelled: ProgressMistakeEntry[];
  grammarDifficultyTopics: ProgressMistakeTopicGroup[];
  sentenceErrors: ProgressMistakeEntry[];
  vocabularyMistakes: ProgressMistakeEntry[];
  technicalNeedsPractice: Array<{
    wordId: string;
    headword: string;
    banglaMeaning: string;
    errorCount: number;
    isDifficult: boolean;
  }>;
  recentMistakes: ProgressMistakeEntry[];
}

export interface ProgressPeriodBucket {
  periodKey: string;
  labelEn: string;
  labelBn: string;
  sessionsCount: number;
  completedLessonsCount: number;
  attemptsCount: number;
  recordedMinutes: number;
}

export interface ProgressActivitySessionItem {
  id: string;
  module: LearningModule;
  titleEn: string;
  titleBn: string;
  scope?: string;
  timestamp: number;
  durationSeconds: number;
  questionsAttempted: number;
  questionsCorrect: number;
  accuracyPercent: number;
}

export type ProgressTimeRange = '7d' | '30d' | '90d' | 'all';

export interface ProgressDayActivityPoint {
  dateKey: string;
  sessionsCount: number;
  completedLessonsCount: number;
  attemptsCount: number;
  correctCount: number;
  recordedMinutes: number;
  hasActivity: boolean;
}

export interface ProgressCompletedCourseEvent {
  dayNumber: number;
  completedAt: number;
  dateKey: string;
}

export interface ProgressHistoryTimeline {
  dailyBuckets: ProgressPeriodBucket[];
  weeklyBuckets: ProgressPeriodBucket[];
  monthlyBuckets: ProgressPeriodBucket[];
  recentSessions: ProgressActivitySessionItem[];
  allSessions: ProgressActivitySessionItem[];
  completedCourseEvents: ProgressCompletedCourseEvent[];
  activityByDateKey: Record<string, ProgressDayActivityPoint>;
}

export interface ProgressAchievementItem {
  id: string;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
  earnedAt?: number;
}

export interface ProgressInsightItem {
  id: string;
  kind: 'strength' | 'needs_practice' | 'mistake_focus' | 'revision_due' | 'getting_started';
  titleEn: string;
  titleBn: string;
  detailEn: string;
  detailBn: string;
  evidenceEn: string;
  evidenceBn: string;
  actionLabelEn: string;
  actionLabelBn: string;
  routePath: string;
}

export interface ProgressAnalyticsSnapshot {
  generatedAt: number;
  todayKey: string;
  overview: ProgressLearningOverview;
  dailyCourse: ProgressDailyCourseSummary;
  modules: ProgressModuleBreakdown[];
  mistakes: ProgressMistakeSummary;
  history: ProgressHistoryTimeline;
  achievements: ProgressAchievementItem[];
  insights: ProgressInsightItem[];
}

