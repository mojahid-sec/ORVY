import type { RevisionRecord, RevisionStatus } from './learning.ts';

export type RevisionSourceModule =
  | 'daily-course'
  | 'vocabulary'
  | 'grammar'
  | 'spelling'
  | 'sentence-building'
  | 'technical-english';

export type RevisionMethod =
  | 'bn_to_word'
  | 'word_to_bn'
  | 'word_sentence_use'
  | 'formula_recall'
  | 'fix_previous_mistake'
  | 'grammar_question'
  | 'spelling_review'
  | 'technical_usage';

export type RevisionLearningState =
  | 'viewed'
  | 'practiced'
  | 'completed'
  | 'mastered'
  | 'needs_review';

export type RevisionRating = 'again' | 'hard' | 'good' | 'easy';

export type RevisionUiLanguage = 'en' | 'bn';

export interface RevisionQueueFilter {
  sourceModule: RevisionSourceModule | 'all';
  dueScope: 'due_now' | 'all_learned';
  searchQuery: string;
}

export interface RevisionQueueItem {
  revisionId: string;
  itemType: RevisionRecord['itemType'];
  itemId: string;
  normalizedKey: string;
  primarySource: RevisionSourceModule;
  sourceModules: RevisionSourceModule[];
  sourceContexts: string[];
  learningState: RevisionLearningState;
  title: string;
  subtitleBn?: string;
  partOfSpeech?: string;
  status: RevisionStatus;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  dueAt: number;
  lastReviewedAt?: number;
  unresolvedMistakesCount: number;
  priorityScore: number;
  isDueNow: boolean;
  availableMethods: RevisionMethod[];
}

export interface RevisionPromptCard {
  cardId: string;
  queueItem: RevisionQueueItem;
  method: RevisionMethod;
  methodLabelEn: string;
  methodLabelBn: string;
  instructionEn: string;
  instructionBn: string;
  promptEn?: string;
  promptBn?: string;
  contextNoteEn?: string;
  contextNoteBn?: string;
  audioText?: string;
  choices?: readonly string[];
  targetWord?: string;
  previousWrongAnswer?: string;
  expectedAnswer: string;
  acceptedAnswers: readonly string[];
  hintEn?: string;
  hintBn?: string;
  explanationEn?: string;
  explanationBn?: string;
  exampleSentence?: string;
  exampleBangla?: string;
  allowSelfReview?: boolean;
  mistakeIds?: readonly string[];
  grammarQuestionId?: string;
  courseDayNumber?: number;
  courseExerciseId?: string;
}

export interface RevisionEvaluationResult {
  status: 'correct' | 'incorrect' | 'needs_self_review';
  isCorrect: boolean;
  isSelfReviewed?: boolean;
  normalizedUserAnswer: string;
  expectedAnswer: string;
  alternativeAnswers: readonly string[];
  feedbackTitleEn: string;
  feedbackTitleBn: string;
  explanationEn?: string;
  explanationBn?: string;
  exampleSentence?: string;
  exampleBangla?: string;
  reviewGuidanceEn: string;
  reviewGuidanceBn: string;
  nextIntervalDays?: number;
  nextDueAt?: number;
  nextStatus?: RevisionStatus;
}

export interface RevisionOverviewMetrics {
  totalCollectedCount: number;
  dueNowCount: number;
  scheduledCount: number;
  masteredCount: number;
  needsReviewCount: number;
  bySource: Record<RevisionSourceModule, number>;
}
