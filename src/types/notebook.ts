import type { SyncStatus } from './common.ts';

export type NotebookUiLanguage = 'en' | 'bn';

export type NotebookEntryType =
  | 'study_note'
  | 'vocabulary_note'
  | 'useful_expression';

export type NotebookExpressionCategory =
  | 'daily_conversation'
  | 'college_education'
  | 'social_communication'
  | 'job_interviews'
  | 'professional_communication'
  | 'programming_technology'
  | 'networking_cybersecurity';

export type NotebookNoteCategory =
  | 'general'
  | 'grammar'
  | 'speaking'
  | 'listening_reading'
  | 'daily_course'
  | 'vocabulary'
  | 'expression'
  | 'technical';

export type NotebookSortOrder = 'updated_desc' | 'newest_desc' | 'oldest_asc';

export interface NotebookFilterState {
  searchQuery: string;
  entryType: 'all' | NotebookEntryType;
  category: 'all' | NotebookNoteCategory;
  expressionCategory: 'all' | NotebookExpressionCategory;
  pinnedOnly: boolean;
  lessonDay: number | 'all';
  sortBy: NotebookSortOrder;
}

export interface NotebookDraftInput {
  id?: string;
  entryType: NotebookEntryType;
  title: string;
  content: string;
  category?: string;
  isPinned?: boolean;
  tags: string[];
  // Vocabulary Note fields
  englishWord?: string;
  banglaMeaning?: string;
  banglaPronunciation?: string;
  partOfSpeech?: string;
  exampleSentence?: string;
  exampleBangla?: string;
  memoryHint?: string;
  // Useful Expression fields
  expressionCategory?: NotebookExpressionCategory;
  usageContext?: string;
  // Lesson-linked Note fields
  linkedLessonDay?: number;
  linkedLessonTitle?: string;
}

export interface NotebookNormalizedItem {
  id: string;
  userId: string;
  entryType: NotebookEntryType;
  title: string;
  content: string;
  category: NotebookNoteCategory;
  tags: string[];
  isPinned: boolean;
  englishWord?: string;
  banglaMeaning?: string;
  banglaPronunciation?: string;
  partOfSpeech?: string;
  exampleSentence?: string;
  exampleBangla?: string;
  memoryHint?: string;
  expressionCategory?: NotebookExpressionCategory;
  usageContext?: string;
  linkedLessonDay?: number;
  linkedLessonTitle?: string;
  linkedModule?: string;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export interface NotebookOverviewMetrics {
  totalCount: number;
  studyNotesCount: number;
  vocabularyNotesCount: number;
  usefulExpressionsCount: number;
  pinnedCount: number;
  lessonLinkedCount: number;
}

export interface NotebookBackupPackage {
  format: 'orvy-notebook-backup';
  schemaVersion: 1;
  exportedAt: string;
  userId: string;
  entriesCount: number;
  entries: Record<string, unknown>[];
}

export interface NotebookImportSummary {
  importedCount: number;
  updatedCount: number;
  skippedDuplicateCount: number;
  invalidCount: number;
}
