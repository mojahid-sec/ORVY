import type { SyncStatus } from './common.ts';

export type DailyCourseStageId = 1 | 2 | 3 | 4 | 5 | 6;

export interface DailyCourseStageInfo {
  id: DailyCourseStageId;
  nameEn: string;
  nameBn: string;
  goalEn: string;
  descriptionBn: string;
  dayRange: readonly [number, number];
}

export interface DailyLessonWordExample {
  en: string;
  bn: string;
}

export interface DailyLessonWordItem {
  word: string;
  banglaMeaning: string;
  banglaPronunciation: string;
  explanationBn: string;
  partOfSpeech: string;
  usageContextBn: string;
  examples: readonly DailyLessonWordExample[];
}

export interface DailyLessonFormula {
  formula: string;
  meaningBn: string;
  usageNoteBn: string;
}

export interface DailyWordBreakdownItem {
  token: string;
  roleEn: string;
  explanationBn: string;
}

export interface DailyLessonExample {
  id: string;
  english: string;
  bangla: string;
  noteBn?: string;
  wordBreakdown: readonly DailyWordBreakdownItem[];
}

export interface DailyLessonUsageSituation {
  situationEn: string;
  situationBn: string;
  sampleEn: string;
  sampleBn: string;
}

export interface DailyLessonMistake {
  wrongSentence: string;
  correctSentence: string;
  explanationBn: string;
}

export interface DailyLessonShortRevision {
  summaryBn: string;
  checkpointsBn: readonly string[];
}

export type DailyExerciseType =
  | 'choose_word'
  | 'fill_blank'
  | 'arrange_words'
  | 'bn_to_en'
  | 'fix_mistake'
  | 'question_formation'
  | 'sentence_expansion'
  | 'make_sentence'
  | 'complete_conversation'
  | 'write_own'
  | 'mixed_revision';

export interface DailyCourseExercise {
  id: string;
  type: DailyExerciseType;
  instructionEn: string;
  instructionBn: string;
  promptEn?: string;
  promptBn?: string;
  /** Used by complete_conversation to show the first speaker turn */
  dialogueContextEn?: string;
  dialogueContextBn?: string;
  /** Used by fix_mistake to show the broken sentence */
  incorrectSentence?: string;
  /** Used by sentence_expansion to show the base short sentence to expand */
  baseSentence?: string;
  /** Used by choose_word / mixed_revision / arrange_words */
  options?: readonly string[];
  /** Used by make_sentence / write_own to show target words or topic */
  targetWords?: readonly string[];
  /** Primary expected English sentence or word */
  expectedAnswer: string;
  /** Natural alternative English sentences that should also be accepted */
  acceptedAnswers: readonly string[];
  /** Shown BEFORE revealing the final answer */
  hintBn: string;
  /** Shown AFTER submission */
  explanationBn: string;
}

export interface DailyCourseChallenge {
  id: string;
  titleEn: string;
  titleBn: string;
  promptEn: string;
  promptBn: string;
  targetWords?: readonly string[];
  minWordCount?: number;
  expectedAnswer: string;
  acceptedAnswers: readonly string[];
  /** Whether open-ended original writing is valid (e.g. write your own sentences) */
  allowFreeComposition: boolean;
  hintBn: string;
  explanationBn: string;
}

export interface DailyCourseLessonMeta {
  dayNumber: number;
  stageId: DailyCourseStageId;
  titleEn: string;
  titleBn: string;
  estimatedMinutes: number;
  objectiveEn: string;
}

export interface DailyCourseLesson extends DailyCourseLessonMeta {
  objectiveBn: string;
  explanationBn: string;
  quickSummaryBn: string;
  words: readonly DailyLessonWordItem[];
  formulas: readonly DailyLessonFormula[];
  examples: readonly DailyLessonExample[];
  usageSituations: readonly DailyLessonUsageSituation[];
  commonMistakes: readonly DailyLessonMistake[];
  exercises: readonly DailyCourseExercise[];
  shortRevision: DailyLessonShortRevision;
  dailyChallenge: DailyCourseChallenge;
}

export type DailyCourseDayStatus = 'locked' | 'unlocked' | 'in_progress' | 'completed';

export interface DailyCourseExerciseState {
  exerciseId: string;
  userAnswer: string;
  isSubmitted: boolean;
  isCorrect: boolean;
  attempts: number;
  hintShown: boolean;
  answerRevealed: boolean;
  feedbackBn?: string;
  updatedAt: number;
}

export interface DailyCourseChallengeState {
  userAnswer: string;
  isSubmitted: boolean;
  isCorrect: boolean;
  attempts: number;
  hintShown: boolean;
  answerRevealed: boolean;
  feedbackBn?: string;
  updatedAt: number;
}

export interface DailyCourseDayProgress {
  id: string;
  userId: string;
  dayNumber: number;
  status: DailyCourseDayStatus;
  exerciseStates: Record<string, DailyCourseExerciseState>;
  challengeState?: DailyCourseChallengeState;
  startedAt?: number;
  completedAt?: number;
  migratedFromLegacyDay?: number;
  updatedAt: number;
  syncStatus: SyncStatus;
}

export interface LegacyDailyCourseProgressRecord {
  id: string;
  userId: string;
  legacyDayNumber: number;
  mappedToNewDay: number | null;
  status: DailyCourseDayStatus;
  exerciseStates: Record<string, DailyCourseExerciseState>;
  challengeState?: DailyCourseChallengeState;
  startedAt?: number;
  completedAt?: number;
  archivedAt: number;
}

export interface DailyCourseEvaluationResult {
  isCorrect: boolean;
  isExactMatch: boolean;
  matchedVariant?: string;
  modelAnswer: string;
  feedbackBn: string;
  grammarTipBn?: string;
  usedAlternativeAccepted: boolean;
}

export interface DailyCourseSummaryMetrics {
  totalDays: number;
  completedDays: number;
  inProgressDays: number;
  unlockedDays: number;
  currentDayNumber: number;
  completionPercent: number;
  legacyMigratedCount: number;
}
