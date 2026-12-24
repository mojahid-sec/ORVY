import type {
  DifficultyLevel,
  MasteryLevel,
  SyncStatus,
  TranslationVerificationStatus,
} from './common.ts';

export type SentenceCategoryId =
  | 'daily_life'
  | 'personal_conversation'
  | 'education_student'
  | 'grammar_based'
  | 'practical_situations'
  | 'technology_cs';

export type SentencePracticeMode =
  | 'bangla_to_english'
  | 'word_arrangement'
  | 'missing_words'
  | 'sentence_transformation'
  | 'situation_writing'
  | 'technical_building'
  | 'free_writing';

export type SentenceWorkspaceTab =
  | 'practice'
  | 'library'
  | 'paragraphs'
  | 'conversations'
  | 'mistakes'
  | 'progress'
  | 'notebook';

export type SentenceUiLanguage = 'en' | 'bn';

export interface SentenceVocabItem {
  word: string;
  banglaMeaning: string;
  banglaPronunciation?: string;
  partOfSpeech?: string;
}

export interface SentenceExercise {
  id: string;
  categoryId: SentenceCategoryId;
  subtopic: string;
  difficulty: DifficultyLevel;
  grammarTopic: string;
  grammarLessonId?: string;
  bangla: string;
  english: string;
  acceptedEnglish: readonly string[];
  structure: string;
  explanationBn: string;
  explanationEn?: string;
  contextBn?: string;
  contextEn?: string;
  hintBn: string;
  vocabulary: readonly SentenceVocabItem[];
  /** Optional transformation prompt for Mode D (e.g., convert positive to negative/question) */
  transformationSourceEn?: string;
  transformationInstructionBn?: string;
  transformationInstructionEn?: string;
  /** Optional missing-word template for Mode C */
  missingWordsTemplate?: string;
  missingWordsAnswer?: string;
  modes: readonly SentencePracticeMode[];
  verificationStatus: TranslationVerificationStatus;
  sourceDatasetId: string;
  searchTokens: string[];
  updatedAt: number;
}

export interface CompactSentenceSeed {
  id: string;
  cat: SentenceCategoryId;
  sub: string;
  diff: DifficultyLevel;
  gTopic: string;
  gLessonId?: string;
  bn: string;
  en: string;
  alt?: readonly string[];
  struct: string;
  expBn: string;
  ctxBn?: string;
  ctxEn?: string;
  hintBn: string;
  vocab: readonly [string, string, string?][];
  trSrc?: string;
  trInstBn?: string;
  trInstEn?: string;
  missTpl?: string;
  missAns?: string;
  modes?: readonly SentencePracticeMode[];
}

export interface SentenceCategoryDescriptor {
  id: SentenceCategoryId;
  order: number;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
}

export interface SentenceModeDescriptor {
  id: SentencePracticeMode;
  code: string;
  labelEn: string;
  labelBn: string;
  descriptionEn: string;
  descriptionBn: string;
}

export interface ParagraphSentenceBreakdown {
  bn: string;
  en: string;
  acceptedEn?: readonly string[];
  structure: string;
  noteBn: string;
}

export interface ParagraphBuildingExercise {
  id: string;
  categoryId: SentenceCategoryId;
  difficulty: DifficultyLevel;
  titleEn: string;
  titleBn: string;
  contextBn: string;
  banglaParagraph: string;
  englishParagraph: string;
  acceptedParagraphs?: readonly string[];
  keyStructures: readonly string[];
  explanationBn: string;
  vocabulary: readonly SentenceVocabItem[];
  sentences: readonly ParagraphSentenceBreakdown[];
}

export interface ConversationTurn {
  speaker: 'A' | 'B';
  speakerLabelEn: string;
  speakerLabelBn: string;
  bangla: string;
  english: string;
  acceptedEnglish?: readonly string[];
  structure: string;
  noteBn: string;
}

export interface ConversationBuildingExercise {
  id: string;
  categoryId: SentenceCategoryId;
  difficulty: DifficultyLevel;
  titleEn: string;
  titleBn: string;
  situationEn: string;
  situationBn: string;
  turns: readonly ConversationTurn[];
  vocabulary: readonly SentenceVocabItem[];
}

export interface SentenceDetectedIssue {
  type:
    | 'spelling'
    | 'subject_verb_agreement'
    | 'article'
    | 'preposition'
    | 'tense_verb'
    | 'missing_word'
    | 'extra_word'
    | 'word_order';
  userToken?: string;
  expectedToken?: string;
  messageBn: string;
  messageEn: string;
}

export interface SentenceEvaluationResult {
  status: 'correct' | 'incorrect' | 'needs_self_review';
  isCorrect: boolean;
  isSelfReviewed?: boolean;
  userAnswer: string;
  bestAnswer: string;
  otherAcceptedAnswers: string[];
  correctedVersion: string;
  incorrectPhrases: string[];
  missingPhrases: string[];
  issues: SentenceDetectedIssue[];
  grammarStructure: string;
  explanationBn: string;
  whyCorrectBn: string;
  whyCorrectEn: string;
  minorPunctuationNoteBn?: string;
}

export interface SentencePracticeFilter {
  mode: SentencePracticeMode;
  categoryId: SentenceCategoryId | 'all';
  difficulty: DifficultyLevel | 'all';
  grammarTopic: string | 'all';
  sessionSize: 10 | 20 | 30 | 50;
  challengeType:
    | 'custom'
    | 'mixed_challenge'
    | 'daily_conversation'
    | 'technical_challenge'
    | 'timed_challenge';
  timedMinutes: 0 | 3 | 5 | 10;
  revisionOnly: boolean;
  mistakesOnly: boolean;
}

export interface SentenceLibraryFilter {
  searchQuery: string;
  categoryId: SentenceCategoryId | 'all';
  difficulty: DifficultyLevel | 'all';
  grammarTopic: string | 'all';
  savedOnly: boolean;
  learnedOnly: boolean;
  page: number;
  pageSize: number;
}

export interface SentenceLibraryItem {
  exercise: SentenceExercise;
  isSaved: boolean;
  isLearned: boolean;
  isDifficult: boolean;
  attemptsCount: number;
  correctCount: number;
  accuracyPercent: number | null;
  masteryLevel: MasteryLevel;
}

export interface SentenceMistakeItem {
  mistakeId: string;
  sentenceId: string;
  categoryId: SentenceCategoryId;
  grammarTopic: string;
  grammarLessonId?: string;
  bangla: string;
  english: string;
  structure: string;
  userAnswer: string;
  explanationBn: string;
  errorCount: number;
  resolved: boolean;
  lastOccurredAt: number;
  isSaved: boolean;
  isLearned: boolean;
}

export interface SentenceTopicProgressSummary {
  grammarTopic: string;
  attempts: number;
  correct: number;
  accuracyPercent: number;
}

export interface SentenceDailyHistoryItem {
  dateKey: string;
  sessionsCount: number;
  attempts: number;
  correct: number;
  accuracyPercent: number;
  durationSeconds: number;
}

export interface SentenceOverviewMetrics {
  totalSentencesCount: number;
  verifiedSentencesCount: number;
  technicalSentencesCount: number;
  categoriesCount: number;
  grammarTopicsCount: number;
  attemptedSentencesCount: number;
  totalAttempts: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercent: number | null;
  totalPracticeSeconds: number;
  learnedCount: number;
  savedCount: number;
  unresolvedMistakesCount: number;
  dueRevisionCount: number;
  notebookCount: number;
  difficultStructures: SentenceTopicProgressSummary[];
  topicStats: SentenceTopicProgressSummary[];
  dailyHistory: SentenceDailyHistoryItem[];
}

export interface SentenceNotebookPair {
  id: string;
  category: SentenceCategoryId;
  banglaSentence: string;
  englishSentence: string;
  personalNote: string;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export interface SentenceDataOperationResult {
  ok: boolean;
  action: string;
  affectedCount: number;
  messageEn: string;
  messageBn: string;
  errorMessage?: string;
}
