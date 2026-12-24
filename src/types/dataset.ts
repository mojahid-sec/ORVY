import type {
  CefrLevel,
  DifficultyLevel,
  LanguageRegister,
  LearningModule,
  PartOfSpeech,
  TranslationVerificationStatus,
  WordFormType,
} from './common.ts';
import type {
  DailyCourseDayProgress,
  LegacyDailyCourseProgressRecord,
} from './dailyCourse.ts';
import type {
  AppSettings,
  DailyActivityRecord,
  FavoriteRecord,
  Mistake,
  ModuleAccessRecord,
  NotebookEntry,
  PracticeHistoryRecord,
  RevisionRecord,
  UserProgress,
} from './learning.ts';
import type {
  Category,
  CategoryGroupName,
  RecentWordRecord,
  Word,
  WordExample,
  WordForm,
  WordMeaning,
} from './vocabulary.ts';

export interface DatasetManifest {
  datasetId: string;
  name: string;
  version: string;
  domain: LearningModule;
  description: string;
  recordCount: number;
  sourceName?: string;
  sourceLicense?: string;
  chunkFiles?: string[];
  createdAt: string;
}

export interface VocabularyExampleInput {
  sentence: string;
  banglaTranslation?: string;
  translationOrNote?: string;
  context?: string;
  source?: string;
}

export interface VocabularyMeaningInput {
  partOfSpeech: PartOfSpeech;
  cefrLevel?: CefrLevel;
  definition: string;
  simpleDefinition?: string;
  banglaMeanings: string[];
  contextNote?: string;
  synonyms?: string[];
  antonyms?: string[];
  register?: LanguageRegister;
  verificationStatus?: TranslationVerificationStatus;
  examples?: VocabularyExampleInput[];
}

export interface VocabularyWordFormInput {
  form: string;
  formType: WordFormType;
  phonetic?: string;
  notes?: string;
}

export interface VocabularyDatasetImportItem {
  id?: string;
  headword: string;
  /** Optional unique normalized lookup key for case-sensitive homographs (e.g. IT vs it, May vs may). */
  normalizedHeadword?: string;
  pronunciation?: string;
  phoneticUk?: string;
  phoneticUs?: string;
  audioUkUrl?: string;
  audioUsUrl?: string;
  difficulty?: DifficultyLevel;
  cefrLevel?: CefrLevel;
  cefrLevels?: CefrLevel[];
  frequencyRank?: number;
  categorySlugs?: string[];
  tags?: string[];
  sourceName?: string;
  sourceLicense?: string;
  verificationStatus?: TranslationVerificationStatus;
  meanings: VocabularyMeaningInput[];
  examples?: VocabularyExampleInput[];
  forms?: VocabularyWordFormInput[];
}

export interface CategoryImportInput {
  slug: string;
  name: string;
  description: string;
  domain: LearningModule;
  groupName?: CategoryGroupName;
  parentSlug?: string;
  order?: number;
}

export interface VocabularyDatasetPackage {
  schemaVersion: 1;
  datasetId: string;
  name: string;
  version: string;
  sourceName?: string;
  sourceLicense?: string;
  exportedAt: string;
  categories?: CategoryImportInput[];
  words: VocabularyDatasetImportItem[];
}

export interface VocabularyNormalizedExportPackage {
  schemaVersion: 1;
  exportedAt: string;
  categories: Category[];
  words: Word[];
  meanings: WordMeaning[];
  examples: WordExample[];
  wordForms: WordForm[];
}

export interface UserDataExportPackage {
  schemaVersion: 1;
  userId: string;
  exportedAt: string;
  favorites: FavoriteRecord[];
  userProgress: UserProgress[];
  mistakes: Mistake[];
  notebook: NotebookEntry[];
  revision: RevisionRecord[];
  practiceHistory: PracticeHistoryRecord[];
  settings: AppSettings[];
  dailyActivities?: DailyActivityRecord[];
  moduleAccess?: ModuleAccessRecord[];
  recentWords?: RecentWordRecord[];
  dailyCourseProgress?: DailyCourseDayProgress[];
  legacyDailyCourseProgress?: LegacyDailyCourseProgressRecord[];
  orvyPreferences?: Record<string, string>;
}

export interface ImportValidationError {
  index: number;
  headword?: string;
  reason: string;
}

export interface ImportSummary {
  datasetId: string;
  processedWords: number;
  insertedWords: number;
  mergedWords?: number;
  skippedDuplicates: number;
  insertedMeanings: number;
  insertedExamples: number;
  insertedForms: number;
  insertedCategories: number;
  errors: ImportValidationError[];
}
