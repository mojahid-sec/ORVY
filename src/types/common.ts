export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type DifficultyLevel =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'upper_intermediate'
  | 'advanced';

export type TranslationVerificationStatus = 'verified' | 'draft' | 'needs_review';

export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'pronoun'
  | 'preposition'
  | 'conjunction'
  | 'interjection'
  | 'determiner'
  | 'phrase'
  | 'idiom'
  | 'phrasal_verb'
  | 'other';

export type LanguageRegister =
  | 'neutral'
  | 'formal'
  | 'informal'
  | 'academic'
  | 'technical'
  | 'literary'
  | 'slang';

export type WordFormType =
  | 'plural'
  | 'past'
  | 'past_participle'
  | 'present_participle'
  | 'third_person_singular'
  | 'comparative'
  | 'superlative'
  | 'noun_form'
  | 'verb_form'
  | 'adjective_form'
  | 'adverb_form'
  | 'derived'
  | 'other';

export type LearningModule =
  | 'dashboard'
  | 'daily-course'
  | 'vocabulary'
  | 'spelling'
  | 'grammar'
  | 'sentence-building'
  | 'sentence'
  | 'speaking'
  | 'listening'
  | 'reading'
  | 'technical-english'
  | 'games'
  | 'notebook'
  | 'revision'
  | 'progress'
  | 'settings';

export type MasteryLevel = 'new' | 'learning' | 'familiar' | 'mastered';

export type SyncStatus = 'local' | 'pending' | 'synced';

export type TrackableItemType =
  | 'word'
  | 'meaning'
  | 'example'
  | 'grammar'
  | 'spelling'
  | 'sentence'
  | 'sentence_checklist'
  | 'course_day'
  | 'reading'
  | 'listening'
  | 'speaking'
  | 'technical'
  | 'mistake'
  | 'notebook';

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
