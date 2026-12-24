import type { DifficultyLevel, MasteryLevel } from './common.ts';

export type GrammarCategoryId =
  | 'basic_grammar'
  | 'tenses'
  | 'sentence_structure'
  | 'advanced_grammar'
  | 'practical_english';

export type GrammarPracticeMode =
  | 'multiple_choice'
  | 'fill_in_blank'
  | 'sentence_correction'
  | 'bn_to_en_translation'
  | 'sentence_building'
  | 'identify_grammar'
  | 'correct_mistake'
  | 'real_life';

export type GrammarPracticeModeFilter = GrammarPracticeMode | 'mixed';

export type GrammarChallengeType =
  | 'custom'
  | 'mixed_grammar'
  | 'tense_challenge'
  | 'parts_of_speech'
  | 'sentence_correction_challenge'
  | 'timed_challenge';

export type GrammarChallengeSize = 10 | 20 | 30;
export type GrammarChallengeMinutes = 0 | 3 | 5 | 10;

export type GrammarUiLanguage = 'en' | 'bn';

export type GrammarWorkspaceTab =
  | 'learning'
  | 'practice'
  | 'mistakes'
  | 'revision'
  | 'saved'
  | 'progress';

export interface GrammarCategoryInfo {
  id: GrammarCategoryId;
  order: number;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  expectedLessonCount: number;
}

export interface GrammarFormula {
  labelEn: string;
  labelBn: string;
  pattern: string;
  noteBn?: string;
}

export interface GrammarExample {
  id: string;
  en: string;
  bn: string;
  highlight?: string;
  noteBn?: string;
}

export interface GrammarComparison {
  incorrect: string;
  correct: string;
  explanationEn: string;
  explanationBn: string;
}

export interface GrammarQuestion {
  id: string;
  lessonId: string;
  categoryId: GrammarCategoryId;
  mode: GrammarPracticeMode;
  difficulty: DifficultyLevel;
  promptEn: string;
  promptBn: string;
  /** Optional sentence with highlight or context for identify/correction/real-life */
  contextSentence?: string;
  /** Target highlighted span inside contextSentence for Mode F */
  targetSpan?: string;
  /** Options for Mode A (MCQ) and Mode F (Identify) or Mode H */
  options?: readonly string[];
  /** Word tokens to arrange for Mode E (Sentence Building) */
  wordTiles?: readonly string[];
  /** Canonical expected answer */
  correctAnswer: string;
  /** Accepted valid variations (useful for Modes B, C, D, G, H) */
  acceptedAnswers?: readonly string[];
  /** Hint shown on request */
  hintBn?: string;
  hintEn?: string;
  /** Detailed bilingual rule explanations shown after checking */
  explanationEn: string;
  explanationBn: string;
  /** Specific note explaining why incorrect answers fail */
  whyIncorrectEn: string;
  whyIncorrectBn: string;
  /** Extra reinforcing example shown after answering */
  extraExample: {
    en: string;
    bn: string;
  };
  /** Enables explicit transparent Self-Review option for open translation/writing (Modes D & H) */
  supportsSelfReview?: boolean;
}

export interface GrammarLesson {
  id: string;
  categoryId: GrammarCategoryId;
  order: number;
  difficulty: DifficultyLevel;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  explanationEn: string;
  explanationBn: string;
  formulas: readonly GrammarFormula[];
  examples: readonly GrammarExample[];
  commonMistakes: readonly GrammarComparison[];
  practicalUsageEn: string;
  practicalUsageBn: string;
  relatedTopicIds: readonly string[];
  vocabKeywords: readonly string[];
  questions: readonly GrammarQuestion[];
}

export interface GrammarEvaluationResult {
  status: 'correct' | 'incorrect' | 'needs_self_review';
  isCorrect: boolean;
  isSelfReviewed?: boolean;
  normalizedUserAnswer: string;
  expectedAnswer: string;
  feedbackTitleEn: string;
  feedbackTitleBn: string;
  feedbackDetailEn: string;
  feedbackDetailBn: string;
}

export interface GrammarAttemptRecord {
  questionId: string;
  lessonId: string;
  categoryId: GrammarCategoryId;
  mode: GrammarPracticeMode;
  userAnswer: string;
  isCorrect: boolean;
  isSkipped: boolean;
  isSelfReviewed: boolean;
  attemptedAt: number;
}

export interface GrammarPracticeConfig {
  mode: GrammarPracticeModeFilter;
  categoryId: GrammarCategoryId | 'all';
  lessonId: string | 'all';
  difficulty: DifficultyLevel | 'all';
  challengeType: GrammarChallengeType;
  questionCount: GrammarChallengeSize;
  timedMinutes: GrammarChallengeMinutes;
  revisionOnly: boolean;
  mistakesOnly: boolean;
}

export interface GrammarLinkedVocabWord {
  wordId: string;
  headword: string;
  primaryBanglaMeaning: string;
  banglaPronunciation?: string;
  cefrLevel?: string;
  partOfSpeech?: string;
}

export interface GrammarTopicProgressItem {
  lessonId: string;
  categoryId: GrammarCategoryId;
  titleEn: string;
  titleBn: string;
  difficulty: DifficultyLevel;
  lessonViewed: boolean;
  lessonCompleted: boolean;
  savedLesson: boolean;
  isDifficult: boolean;
  attemptsCount: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercent: number | null;
  masteryLevel: MasteryLevel;
  masteryScore: number;
  streakCount: number;
  lastPracticedAt?: number;
  nextReviewAt?: number;
}

export interface GrammarMistakeItem {
  mistakeId: string;
  questionId: string;
  lessonId: string;
  categoryId: GrammarCategoryId;
  lessonTitleEn: string;
  lessonTitleBn: string;
  mode: GrammarPracticeMode;
  promptEn: string;
  promptBn: string;
  userAnswer: string;
  expectedAnswer: string;
  explanationEn: string;
  explanationBn: string;
  errorCount: number;
  resolved: boolean;
  lastOccurredAt: number;
  createdAt: number;
  isTopicSaved: boolean;
  isTopicDifficult: boolean;
}

export interface GrammarDailyHistoryPoint {
  dateKey: string;
  sessionsCount: number;
  attempts: number;
  correct: number;
  accuracyPercent: number;
}

export interface GrammarOverviewMetrics {
  totalLessons: number;
  totalQuestions: number;
  lessonsViewedCount: number;
  lessonsCompletedCount: number;
  savedLessonsCount: number;
  difficultTopicsCount: number;
  totalAttempts: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracyPercent: number | null;
  unresolvedMistakesCount: number;
  dueRevisionTopicsCount: number;
  sessionsCompletedCount: number;
  weakTopics: GrammarTopicProgressItem[];
  dailyHistory: GrammarDailyHistoryPoint[];
}

export interface GrammarRevisionSuggestion {
  lessonId: string;
  categoryId: GrammarCategoryId;
  titleEn: string;
  titleBn: string;
  reasonEn: string;
  reasonBn: string;
  priorityScore: number;
  unresolvedMistakesCount: number;
  accuracyPercent: number | null;
  isDue: boolean;
  isDifficult: boolean;
}

export type GrammarResetActionType =
  | 'clear_mistakes'
  | 'reset_progress'
  | 'complete_reset';

export interface GrammarDataOperationResult {
  ok: boolean;
  action: string;
  affectedCount: number;
  messageEn: string;
  messageBn: string;
  errorMessage?: string;
}
