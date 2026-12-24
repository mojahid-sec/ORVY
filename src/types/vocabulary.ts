import type {
  CefrLevel,
  DifficultyLevel,
  LanguageRegister,
  LearningModule,
  PartOfSpeech,
  SyncStatus,
  TranslationVerificationStatus,
  WordFormType,
} from './common.ts';

export interface Word {
  id: string;
  headword: string;
  /** Lowercased trimmed headword indexed uniquely to prevent duplicates. */
  normalizedHeadword: string;
  /** Normalized English search tokens extracted from headword and tags for indexed lookup. */
  searchTokens?: string[];
  /** Primary Bangla meaning summary for fast list display and sorting. */
  primaryBanglaMeaning: string;
  /** Normalized Bangla tokens extracted from meanings for indexed Bangla search. */
  banglaTokens: string[];
  /** Distinct parts of speech across all meanings for fast indexed filtering. */
  partsOfSpeech: PartOfSpeech[];
  pronunciation?: string;
  phoneticUk?: string;
  phoneticUs?: string;
  audioUkUrl?: string;
  audioUsUrl?: string;
  difficulty: DifficultyLevel;
  cefrLevel?: CefrLevel;
  cefrLevels?: CefrLevel[];
  frequencyRank?: number;
  categoryIds: string[];
  tags: string[];
  sourceDatasetId?: string;
  sourceName?: string;
  sourceLicense?: string;
  verificationStatus: TranslationVerificationStatus;
  createdAt: number;
  updatedAt: number;
}

export interface WordMeaning {
  id: string;
  wordId: string;
  partOfSpeech: PartOfSpeech;
  cefrLevel?: CefrLevel;
  /** Context-specific English definition. */
  definition: string;
  simpleDefinition?: string;
  /** Required Bangla translations for this specific meaning/context. */
  banglaMeanings: string[];
  primaryBanglaMeaning: string;
  contextNote?: string;
  synonyms: string[];
  antonyms: string[];
  register?: LanguageRegister;
  verificationStatus: TranslationVerificationStatus;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface WordExample {
  id: string;
  wordId: string;
  meaningId?: string;
  sentence: string;
  banglaTranslation?: string;
  translationOrNote?: string;
  context?: string;
  source?: string;
  order: number;
  createdAt: number;
}

export interface WordForm {
  id: string;
  wordId: string;
  form: string;
  normalizedForm: string;
  formType: WordFormType;
  phonetic?: string;
  notes?: string;
}

export type CategoryGroupName =
  | 'General English'
  | 'Academic English'
  | 'Grammar-related Vocabulary'
  | 'Technical English';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  domain: LearningModule;
  groupName?: CategoryGroupName;
  parentId?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface RecentWordRecord {
  id: string;
  userId: string;
  wordId: string;
  viewedAt: number;
  viewCount: number;
  syncStatus: SyncStatus;
}

export interface WordAggregate {
  word: Word;
  meanings: WordMeaning[];
  examples: WordExample[];
  forms: WordForm[];
}
