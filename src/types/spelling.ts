import type { CefrLevel, DifficultyLevel, PartOfSpeech } from './common.ts';

export type SpellingCardMode =
  | 'meaning_to_spelling'
  | 'listen_and_spell'
  | 'missing_letters'
  | 'word_correction';

export type SpellingPracticeMode = SpellingCardMode | 'mixed';

export type SpellingSessionSize = 10 | 20 | 30 | 50;

export type SpellingPracticeScope =
  | 'all'
  | 'difficult_only'
  | 'wrong_only'
  | 'saved_only';

export type SpellingChallengeMinutes = 0 | 1 | 3 | 5;

export type SpellingSessionSource =
  | 'library'
  | 'wrong_words'
  | 'saved_words'
  | 'difficult_words';

export type SpellingUiLanguage = 'en' | 'bn';

export type SpellingWorkspaceTab =
  | 'practice'
  | 'wrong_answers'
  | 'saved_words'
  | 'data_settings';

export type WrongAnswersDateFilter = 'all' | 'today' | '7d' | '30d';

export interface SpellingFilterState {
  mode: SpellingPracticeMode;
  sessionSize: SpellingSessionSize;
  practiceScope: SpellingPracticeScope;
  challengeMinutes: SpellingChallengeMinutes;
  categoryId: string;
  difficulty: DifficultyLevel | 'all';
  partOfSpeech: PartOfSpeech | 'all';
  oxfordOnly: boolean;
}

export interface WrongAnswersFilterState {
  searchQuery: string;
  categoryId: string;
  dateFilter: WrongAnswersDateFilter;
  includeResolved: boolean;
  page: number;
  pageSize: number;
}

export interface SpellingQuestionItem {
  id: string;
  wordId: string;
  headword: string;
  normalizedHeadword: string;
  banglaMeaning: string;
  banglaPronunciation?: string;
  partOfSpeech?: PartOfSpeech;
  difficulty: DifficultyLevel;
  cefrLevel?: CefrLevel;
  englishDefinition?: string;
  cardMode: SpellingCardMode;
  maskedPattern?: string;
  misspelledPrompt?: string;
  explanationBangla: string;
  explanationEnglish: string;
}

export interface SpellingEvaluationResult {
  isCorrect: boolean;
  isNearMiss: boolean;
  normalizedUserAnswer: string;
  normalizedExpected: string;
  feedbackTitleEn: string;
  feedbackTitleBn: string;
  feedbackDetailEn: string;
  feedbackDetailBn: string;
}

export interface SpellingAttemptRecord {
  questionId: string;
  wordId: string;
  headword: string;
  banglaMeaning: string;
  cardMode: SpellingCardMode;
  userAnswer: string;
  isCorrect: boolean;
  isSkipped: boolean;
  isNearMiss: boolean;
  feedbackDetailEn: string;
  feedbackDetailBn: string;
  attemptedAt: number;
}

export interface SpellingSessionResultMeta {
  challengeMinutes: SpellingChallengeMinutes;
  timedOut: boolean;
  elapsedSeconds: number;
}

export interface SpellingDailyHistoryPoint {
  dateKey: string;
  sessionsCount: number;
  attempts: number;
  correct: number;
  accuracyPercent: number;
}

export interface SpellingDifficultWordItem {
  wordId: string;
  headword: string;
  primaryBanglaMeaning: string;
  difficulty: DifficultyLevel;
  errorCount: number;
  attemptsCount: number;
  accuracyPercent: number;
  resolved: boolean;
  lastOccurredAt: number;
}

export interface SpellingOverviewMetrics {
  totalVocabularyCount: number;
  totalAttempts: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracyPercent: number | null;
  practicedWordsCount: number;
  wrongWordsToReviseCount: number;
  savedWordsCount: number;
  dueRevisionCount: number;
  sessionsCompletedCount: number;
  recentAccuracyPercent: number | null;
  previousAccuracyPercent: number | null;
  improvementDeltaPercent: number | null;
  dailyHistory: SpellingDailyHistoryPoint[];
  difficultWords: SpellingDifficultWordItem[];
}

export interface WrongWordListItem {
  mistakeId: string;
  wordId: string;
  headword: string;
  primaryBanglaMeaning: string;
  banglaPronunciation?: string;
  difficulty: DifficultyLevel;
  partsOfSpeech: PartOfSpeech[];
  categoryIds: string[];
  categoryNames: string[];
  errorCount: number;
  lastWrongAnswer: string;
  lastOccurredAt: number;
  createdAt: number;
  resolved: boolean;
  isSaved: boolean;
}

export interface SavedSpellingWordItem {
  wordId: string;
  headword: string;
  primaryBanglaMeaning: string;
  banglaPronunciation?: string;
  difficulty: DifficultyLevel;
  partsOfSpeech: PartOfSpeech[];
  attemptsCount: number;
  correctCount: number;
  incorrectCount: number;
  masteryLevel: 'new' | 'learning' | 'familiar' | 'mastered';
  updatedAt: number;
}

export interface SpellingSearchWordSuggestion {
  wordId: string;
  headword: string;
  primaryBanglaMeaning: string;
  banglaPronunciation?: string;
  difficulty: DifficultyLevel;
  isSaved: boolean;
}

export interface SpellingDataSummary {
  wrongAnswersCount: number;
  unresolvedWrongAnswersCount: number;
  progressRecordsCount: number;
  savedWordsCount: number;
  revisionRecordsCount: number;
  practiceHistoryCount: number;
  dailyChecklistCompletedCount: number;
  moduleAccessCount: number;
  totalVocabularyCount: number;
}

export type SpellingResetActionType =
  | 'clear_wrong_answers'
  | 'reset_progress'
  | 'clear_history'
  | 'complete_reset';

export interface SpellingDataOperationResult {
  ok: boolean;
  action: string;
  affectedCount: number;
  messageEn: string;
  messageBn: string;
  errorMessage?: string;
}

export interface SpellingBackupExportPayload {
  schemaVersion: 1;
  app: 'ORVY';
  module: 'spelling';
  exportedAt: string;
  summary: SpellingDataSummary;
  preferences: {
    uiLanguage: SpellingUiLanguage;
    filters: SpellingFilterState | null;
  };
  progress: Array<Record<string, unknown>>;
  mistakes: Array<Record<string, unknown>>;
  revision: Array<Record<string, unknown>>;
  practiceHistory: Array<Record<string, unknown>>;
}
