export type GameCategoryId =
  | 'speaking_conversation'
  | 'sentence_communication'
  | 'classic_recall';

export type GameDifficultyLevel =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'advanced';

export type GameDifficultyFilter = GameDifficultyLevel | 'auto';

export type GameUiLanguage = 'en' | 'bn';

export type GameId =
  // 10 Speaking & Conversation Games
  | 'quick_talk'
  | 'real_life_roleplay'
  | 'speak_and_repeat'
  | 'bn_to_en_speaking'
  | 'interview_master'
  | 'describe_anything'
  | 'continue_conversation'
  | 'story_builder'
  | 'technical_speaking'
  | 'fast_answer'
  // 5 Sentence & Communication Games
  | 'question_maker'
  | 'sentence_expansion'
  | 'what_would_you_say'
  | 'daily_life_challenge'
  | 'explain_this_word'
  // 5 Preserved Original Games
  | 'word_match'
  | 'missing_word'
  | 'sentence_puzzle'
  | 'word_challenge'
  | 'guess_the_meaning';

export type GameInteractionType =
  | 'speech_open'
  | 'speech_repeat'
  | 'speech_dialogue'
  | 'speech_puzzle'
  | 'word_match'
  | 'missing_word'
  | 'meaning_quiz';

export interface GameDefinition {
  id: GameId;
  category: GameCategoryId;
  interactionType: GameInteractionType;
  order: number;
  titleEn: string;
  titleBn: string;
  shortDescEn: string;
  shortDescBn: string;
  focusEn: string;
  focusBn: string;
  supportsFastMode?: boolean;
}

export interface GameDialogueTurnPrompt {
  speakerRoleEn: string;
  speakerRoleBn: string;
  partnerLineEn: string;
  partnerLineBn: string;
  expectedUserCueBn: string;
  sampleResponseEn: string;
  acceptedResponses: readonly string[];
  keyWords: readonly string[];
  grammarTipBn: string;
  grammarTipEn: string;
}

export interface GameMatchPair {
  id: string;
  english: string;
  bangla: string;
  partOfSpeech?: string;
  exampleEn?: string;
}

export interface GameRoundPrompt {
  id: string;
  gameId: GameId;
  difficulty: GameDifficultyLevel;
  sourceKind: 'learned_course' | 'learned_vocab' | 'learned_sentence' | 'learned_grammar' | 'learned_technical' | 'starter';
  sourceLabelEn: string;
  sourceLabelBn: string;
  instructionEn: string;
  instructionBn: string;
  situationEn?: string;
  situationBn?: string;
  /** Main English prompt or base sentence shown / spoken */
  promptEn?: string;
  /** Main Bangla prompt or meaning */
  promptBn?: string;
  /** Audio clip to play in Step 1 of the speaking cycle */
  listenExampleEn?: string;
  /** Target words to weave in (Story Builder / Word Challenge / Describe Anything) */
  targetWords?: readonly string[];
  /** Forbidden words that must NOT be spoken directly (Explain This Word) */
  forbiddenWords?: readonly string[];
  /** Base sentence before expansion (Sentence Expansion) */
  baseSentenceEn?: string;
  /** Answer given so learner must form the question (Question Maker) */
  answerContextEn?: string;
  /** Primary sample response */
  sampleAnswerEn: string;
  /** Natural alternative valid answers */
  acceptedAnswers: readonly string[];
  /** Key content words/phrases used to check relevance on open speaking */
  keyConcepts?: readonly string[];
  /** Useful phrases or hints shown on demand */
  usefulPhrases?: readonly string[];
  hintEn?: string;
  hintBn?: string;
  grammarRuleEn: string;
  grammarRuleBn: string;
  sampleBangla?: string;
  /** Optional multi-turn sequence for Roleplay & Continue Conversation */
  dialogueTurns?: readonly GameDialogueTurnPrompt[];
  /** Pairs for Word Match */
  matchPairs?: readonly GameMatchPair[];
  /** Shuffled tokens & target sentence for Sentence Puzzle */
  puzzleTokens?: readonly string[];
  /** Missing-word template & choices */
  missingTemplateEn?: string;
  choices?: readonly string[];
  /** Link back to existing ORVY record ID if personalized */
  linkedSourceId?: string;
}

export type GameInputOrigin = 'microphone' | 'typed' | 'interactive';

export type SpeakingIssueKind =
  | 'possible_transcription'
  | 'grammar_structure'
  | 'missing_concept'
  | 'taboo_violation'
  | 'needs_expansion'
  | 'question_form';

export interface SpeakingDiagnosticNote {
  kind: SpeakingIssueKind;
  messageEn: string;
  messageBn: string;
}

export interface GameEvaluationResult {
  status: 'strong' | 'good_with_tips' | 'needs_self_review' | 'try_again';
  isPassed: boolean;
  isSelfReviewed?: boolean;
  inputOrigin: GameInputOrigin;
  transcriptText: string;
  detectedConceptHits: string[];
  missingConcepts: string[];
  diagnostics: SpeakingDiagnosticNote[];
  headlineEn: string;
  headlineBn: string;
  guidanceEn: string;
  guidanceBn: string;
  grammarRuleEn: string;
  grammarRuleBn: string;
  sampleAnswerEn: string;
  sampleBangla?: string;
  otherSamples: readonly string[];
  honestSpeechNoticeEn?: string;
  honestSpeechNoticeBn?: string;
}

export interface GameProgressSummary {
  gameId: GameId;
  attemptsCount: number;
  completedSessionsCount: number;
  speakingAttemptsCount: number;
  recognizedResponsesCount: number;
  accuracyPercent: number | null;
  bestAccuracyPercent: number | null;
  recommendedDifficulty: GameDifficultyLevel;
  lastPlayedAt?: number;
}

export interface GamesOverviewMetrics {
  totalSpeakingAttempts: number;
  totalRecognizedResponses: number;
  totalSessionsCompleted: number;
  overallAccuracyPercent: number | null;
  gamesPlayedCount: number;
  totalVocabularyUsedCount: number;
  repeatedMistakesCount: number;
  recommendedDifficulty: GameDifficultyLevel;
}

export interface GameMistakeSummary {
  id: string;
  gameId?: string;
  prompt: string;
  userAnswer: string;
  expectedAnswer: string;
  explanationBn?: string;
  errorCount: number;
  lastOccurredAt: number;
}
