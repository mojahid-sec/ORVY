import type {
  CefrLevel,
  LearningModule,
  MasteryLevel,
  SyncStatus,
  TrackableItemType,
} from './common.ts';

export interface FavoriteRecord {
  id: string;
  userId: string;
  itemType: Extract<
    TrackableItemType,
    'word' | 'meaning' | 'example' | 'grammar' | 'reading' | 'technical' | 'sentence_checklist'
  >;
  itemId: string;
  note?: string;
  createdAt: number;
  syncStatus: SyncStatus;
}

export interface UserProgress {
  id: string;
  userId: string;
  itemType: Extract<
    TrackableItemType,
    'word' | 'grammar' | 'spelling' | 'sentence' | 'reading' | 'listening' | 'speaking' | 'technical'
  >;
  itemId: string;
  masteryLevel: MasteryLevel;
  masteryScore: number;
  attemptsCount: number;
  correctCount: number;
  incorrectCount: number;
  streakCount: number;
  isDifficult?: boolean;
  savedForSpelling?: boolean;
  lessonViewed?: boolean;
  lessonCompleted?: boolean;
  savedLesson?: boolean;
  lastViewedAt?: number;
  lastPracticedAt?: number;
  nextReviewAt?: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export type PracticeQuestionType =
  | 'multiple_choice'
  | 'fill_in_blank'
  | 'spelling_dictation'
  | 'sentence_reorder'
  | 'matching'
  | 'listening_comprehension'
  | 'reading_comprehension'
  | 'speaking_prompt';

export interface PracticeQuestion {
  id: string;
  module: LearningModule;
  questionType: PracticeQuestionType;
  prompt: string;
  targetWordId?: string;
  targetMeaningId?: string;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  explanation?: string;
  hint?: string;
  difficulty: CefrLevel;
  tags: string[];
}

export interface Mistake {
  id: string;
  userId: string;
  module: LearningModule;
  itemType: Extract<
    TrackableItemType,
    'word' | 'spelling' | 'grammar' | 'sentence' | 'listening' | 'speaking' | 'technical'
  >;
  itemId: string;
  questionId?: string;
  topicId?: string;
  grammarMode?: string;
  prompt: string;
  userAnswer: string;
  expectedAnswer: string;
  explanationEn?: string;
  explanationBn?: string;
  errorCount: number;
  resolved: boolean;
  lastOccurredAt: number;
  createdAt: number;
  syncStatus: SyncStatus;
}

export interface NotebookEntry {
  id: string;
  userId: string;
  entryType?: 'study_note' | 'vocabulary_note' | 'useful_expression';
  title: string;
  content: string;
  banglaSentence?: string;
  englishSentence?: string;
  personalNote?: string;
  category?: string;
  englishWord?: string;
  banglaMeaning?: string;
  banglaPronunciation?: string;
  partOfSpeech?: string;
  exampleSentence?: string;
  exampleBangla?: string;
  memoryHint?: string;
  expressionCategory?: string;
  usageContext?: string;
  linkedLessonDay?: number;
  linkedLessonTitle?: string;
  linkedWordId?: string;
  linkedModule?: LearningModule;
  tags: string[];
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export type RevisionStatus = 'due' | 'scheduled' | 'suspended' | 'graduated';

export interface RevisionRecord {
  id: string;
  userId: string;
  itemType: Extract<
    TrackableItemType,
    | 'word'
    | 'grammar'
    | 'spelling'
    | 'sentence'
    | 'course_day'
    | 'technical'
    | 'mistake'
    | 'notebook'
  >;
  itemId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  status: RevisionStatus;
  dueAt: number;
  lastReviewedAt?: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export interface PracticeHistoryRecord {
  id: string;
  userId: string;
  module: LearningModule;
  sessionStartedAt: number;
  sessionEndedAt: number;
  durationSeconds: number;
  questionsAttempted: number;
  questionsCorrect: number;
  accuracyPercent: number;
  itemIds: string[];
  challengeDurationMinutes?: number;
  practiceScope?: string;
  syncStatus: SyncStatus;
}

export type ThemePreference = 'system' | 'light' | 'dark';
export type AccentPreference = 'uk' | 'us';

export interface AppSettings {
  id: string;
  userId: string;
  theme: ThemePreference;
  preferredAccent: AccentPreference;
  preferredVoiceURI?: string | null;
  preferredVoiceName?: string | null;
  speechRate?: number;
  dailyGoalMinutes: number;
  dailyNewWordsGoal: number;
  dailyReviewGoal: number;
  autoPlayAudio: boolean;
  showPhonetics: boolean;
  offlineModeEnabled: boolean;
  updatedAt: number;
}

export interface DailyPlanActivityItem {
  id: string;
  title: string;
  estimatedMinutes: number;
  module: LearningModule;
  routePath: string;
  description: string;
}

export interface DailyActivityRecord {
  id: string;
  userId: string;
  dateKey: string;
  activityId: string;
  title: string;
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export interface ModuleAccessRecord {
  id: string;
  userId: string;
  moduleId: LearningModule;
  routePath: string;
  title: string;
  lastAccessedAt: number;
  accessCount: number;
  syncStatus: SyncStatus;
}

