import type {
  CefrLevel,
  DifficultyLevel,
  PartOfSpeech,
  SyncStatus,
  TranslationVerificationStatus,
} from './common.ts';

export type ReadingCategorySlug =
  | 'daily-life'
  | 'short-stories'
  | 'everyday-conversations'
  | 'education'
  | 'science-and-technology'
  | 'computer-science'
  | 'programming'
  | 'networking'
  | 'linux'
  | 'cybersecurity'
  | 'career-and-professional-life'
  | 'general-knowledge';

export interface ReadingCategoryMeta {
  slug: ReadingCategorySlug;
  name: string;
  banglaName: string;
  description: string;
  order: number;
}

export type ReadingQuestionType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'short_answer'
  | 'find_meaning'
  | 'sentence_understanding';

export interface ReadingParagraph {
  id: string;
  order: number;
  english: string;
  bangla: string;
}

export interface ReadingVocabularyItem {
  word: string;
  partOfSpeech?: PartOfSpeech;
  banglaMeaning: string;
  banglaPronunciation: string;
  contextNote?: string;
}

export interface ReadingQuestion {
  id: string;
  type: ReadingQuestionType;
  prompt: string;
  promptBangla?: string;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  keywords?: string[];
  explanationBangla: string;
  explanationEnglish?: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  banglaTitle: string;
  titleNormalized: string;
  categorySlug: ReadingCategorySlug;
  difficulty: DifficultyLevel;
  cefrLevel?: CefrLevel;
  estimatedMinutes: number;
  summaryEnglish?: string;
  summaryBangla?: string;
  paragraphs: ReadingParagraph[];
  importantVocabulary: ReadingVocabularyItem[];
  comprehensionQuestions: ReadingQuestion[];
  writingPrompt: string;
  writingPromptBangla?: string;
  writingGuidanceBangla?: string;
  tags: string[];
  sourceDatasetId: string;
  createdAt: number;
  updatedAt: number;
}

export interface ReadingPassageImportItem {
  id: string;
  title: string;
  banglaTitle: string;
  categorySlug: ReadingCategorySlug;
  difficulty: DifficultyLevel;
  cefrLevel?: CefrLevel;
  estimatedMinutes: number;
  summaryEnglish?: string;
  summaryBangla?: string;
  paragraphs: Array<{
    id?: string;
    order?: number;
    english: string;
    bangla: string;
  }>;
  importantVocabulary: ReadingVocabularyItem[];
  comprehensionQuestions: ReadingQuestion[];
  writingPrompt: string;
  writingPromptBangla?: string;
  writingGuidanceBangla?: string;
  tags?: string[];
}

export interface ReadingDatasetPackage {
  schemaVersion: 1;
  datasetId: string;
  name: string;
  version: string;
  exportedAt: string;
  passages: ReadingPassageImportItem[];
}

export type ReadingPassageStatus = 'not_started' | 'in_progress' | 'completed';

export interface ReadingQuestionAttempt {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  attemptedAt: number;
}

export interface ReadingProgressRecord {
  id: string;
  userId: string;
  passageId: string;
  status: ReadingPassageStatus;
  isBookmarked: boolean;
  lastParagraphIndex: number;
  scrollProgressPercent: number;
  questionsAttempted: number;
  correctAnswers: number;
  questionAttempts: Record<string, ReadingQuestionAttempt>;
  startedAt?: number;
  completedAt?: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export interface ReadingWritingEntry {
  id: string;
  userId: string;
  passageId: string;
  responseText: string;
  wordCount: number;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export interface ReadingOverviewMetrics {
  totalPassages: number;
  passagesStarted: number;
  passagesCompleted: number;
  bookmarkedPassages: number;
  questionsAttempted: number;
  correctAnswers: number;
  readingAccuracyPercent: number | null;
  writtenResponsesCount: number;
}

export interface ReadingFilterState {
  searchQuery: string;
  categorySlug: ReadingCategorySlug | 'all';
  difficulty: DifficultyLevel | 'all';
  progressFilter: 'all' | 'bookmarked' | 'in_progress' | 'completed' | 'not_started';
  page: number;
  pageSize: number;
}

export interface ReadingLibraryItem {
  passage: ReadingPassage;
  progress: ReadingProgressRecord | null;
  hasWritingEntry: boolean;
}

export interface ReadingImportValidationError {
  index: number;
  passageId?: string;
  reason: string;
}

export interface ReadingImportSummary {
  datasetId: string;
  processedPassages: number;
  insertedPassages: number;
  skippedDuplicates: number;
  errors: ReadingImportValidationError[];
}

export interface ReadingVocabularyLookupResult {
  word: string;
  source: 'orvy_db' | 'passage_note';
  matchedWordId?: string;
  partOfSpeech?: PartOfSpeech;
  banglaMeaning: string;
  banglaPronunciation?: string;
  englishDefinition?: string;
  contextNote?: string;
  verificationStatus?: TranslationVerificationStatus;
  otherMeanings?: Array<{
    partOfSpeech: PartOfSpeech;
    banglaMeaning: string;
    definition: string;
  }>;
}
