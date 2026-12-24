import type { CefrLevel, PartOfSpeech, SyncStatus, TranslationVerificationStatus } from './common.ts';

export type ListeningCategorySlug =
  | 'daily-conversations'
  | 'everyday-english'
  | 'greetings-and-introductions'
  | 'questions-and-answers'
  | 'short-stories'
  | 'educational-conversations'
  | 'academic-english'
  | 'travel-and-shopping'
  | 'workplace-english'
  | 'computer-science'
  | 'programming'
  | 'networking'
  | 'linux'
  | 'cybersecurity'
  | 'technology-and-science';

export type ListeningDifficultyLevel = 'beginner' | 'elementary' | 'intermediate' | 'advanced';

export type ListeningPracticeMode =
  | 'listen_and_understand'
  | 'listen_and_choose'
  | 'listen_and_fill_blank'
  | 'listen_and_type'
  | 'listen_and_identify';

export type ListeningQuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_blank'
  | 'short_answer'
  | 'sentence_transcription'
  | 'meaning_identification';

export interface ListeningCategoryMeta {
  slug: ListeningCategorySlug;
  name: string;
  banglaName: string;
  description: string;
  order: number;
}

export interface ListeningScriptLine {
  id: string;
  speaker?: string;
  english: string;
  bangla: string;
}

export interface ListeningVocabularyItem {
  word: string;
  partOfSpeech?: PartOfSpeech;
  banglaMeaning: string;
  banglaPronunciation: string;
  contextNote?: string;
}

export interface ListeningQuestion {
  id: string;
  type: ListeningQuestionType;
  practiceMode: ListeningPracticeMode;
  audioText?: string;
  prompt: string;
  promptBangla?: string;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  keywords?: string[];
  explanationBangla: string;
}

export interface ListeningExercise {
  id: string;
  title: string;
  banglaTitle: string;
  titleNormalized: string;
  categorySlug: ListeningCategorySlug;
  difficulty: ListeningDifficultyLevel;
  cefrLevel?: CefrLevel;
  primaryMode: ListeningPracticeMode;
  recommendedRate: number;
  estimatedMinutes: number;
  summaryEnglish?: string;
  summaryBangla?: string;
  scriptLines: ListeningScriptLine[];
  importantVocabulary: ListeningVocabularyItem[];
  questions: ListeningQuestion[];
  technicalTopic?: string;
  tags: string[];
  sourceDatasetId: string;
  createdAt: number;
  updatedAt: number;
}

export interface ListeningExerciseImportItem {
  id: string;
  title: string;
  banglaTitle: string;
  categorySlug: ListeningCategorySlug;
  difficulty: ListeningDifficultyLevel;
  cefrLevel?: CefrLevel;
  primaryMode: ListeningPracticeMode;
  recommendedRate?: number;
  estimatedMinutes: number;
  summaryEnglish?: string;
  summaryBangla?: string;
  scriptLines: Array<{
    id?: string;
    speaker?: string;
    english: string;
    bangla: string;
  }>;
  importantVocabulary: ListeningVocabularyItem[];
  questions: ListeningQuestion[];
  technicalTopic?: string;
  tags?: string[];
}

export interface ListeningDatasetPackage {
  schemaVersion: 1;
  datasetId: string;
  name: string;
  version: string;
  exportedAt: string;
  exercises: ListeningExerciseImportItem[];
}

export type ListeningExerciseStatus = 'not_started' | 'in_progress' | 'completed';

export interface ListeningQuestionAttempt {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  attemptedAt: number;
}

export interface ListeningProgressRecord {
  id: string;
  userId: string;
  exerciseId: string;
  status: ListeningExerciseStatus;
  playCount: number;
  repeatCount: number;
  isDifficult: boolean;
  questionsAttempted: number;
  correctAnswers: number;
  questionAttempts: Record<string, ListeningQuestionAttempt>;
  startedAt?: number;
  completedAt?: number;
  lastPracticedAt?: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export interface ListeningLibraryItem {
  exercise: ListeningExercise;
  progress: ListeningProgressRecord | null;
}

export interface ListeningFilterState {
  searchQuery: string;
  categorySlug: ListeningCategorySlug | 'all';
  difficulty: ListeningDifficultyLevel | 'all';
  practiceMode: ListeningPracticeMode | 'all';
  progressFilter: 'all' | 'in_progress' | 'completed' | 'difficult' | 'repeated' | 'not_started';
  page: number;
  pageSize: number;
}

export interface ListeningOverviewMetrics {
  totalExercises: number;
  exercisesStarted: number;
  exercisesCompleted: number;
  questionsAttempted: number;
  correctAnswers: number;
  listeningAccuracyPercent: number | null;
  repeatedExercisesCount: number;
  difficultExercisesCount: number;
  totalAudioPlays: number;
}

export interface ListeningImportValidationError {
  index: number;
  exerciseId?: string;
  reason: string;
}

export interface ListeningImportSummary {
  datasetId: string;
  processedExercises: number;
  insertedExercises: number;
  skippedDuplicates: number;
  errors: ListeningImportValidationError[];
}

export interface ListeningVocabularyLookupResult {
  word: string;
  source: 'orvy_db' | 'exercise_note';
  matchedWordId?: string;
  partOfSpeech?: PartOfSpeech;
  banglaMeaning: string;
  banglaPronunciation?: string;
  englishDefinition?: string;
  contextNote?: string;
  verificationStatus?: TranslationVerificationStatus;
}

export interface TranscriptionComparisonResult {
  isExactMatch: boolean;
  isAcceptableMatch: boolean;
  punctuationOnlyDiff: boolean;
  wordComparisons: Array<{
    expected?: string;
    actual?: string;
    matched: boolean;
  }>;
}
