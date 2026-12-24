import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery, useSpeechPronunciation } from '@/src/hooks/index.ts';
import type {
  GameCategoryId,
  GameDefinition,
  GameDifficultyFilter,
  GameDifficultyLevel,
  GameEvaluationResult,
  GameId,
  GameInputOrigin,
  GameRoundPrompt,
  GameUiLanguage,
} from '@/src/types/index.ts';
import { GAME_DEFINITION_MAP } from '../data/gameCatalog.ts';
import { buildGameSessionPrompts } from '../services/gamesContent.service.ts';
import {
  getGamesDashboardSnapshot,
  recordGameRoundAttempt,
  recordGameSessionCompleted,
} from '../services/gamesProgress.service.ts';
import { evaluateGameResponse } from '../services/speakingEvaluator.ts';
import { useSpeechRecognition } from './useSpeechRecognition.ts';

export const GAMES_UI_LANG_KEY = 'orvy:gamesUiLanguage';
export type GamesPhase = 'hub' | 'session' | 'summary';
export type GameTimerOption = 0 | 2 | 3 | 5;

function readInitialLanguage(): GameUiLanguage {
  if (typeof window === 'undefined') return 'bn';
  try {
    const saved = window.localStorage.getItem(GAMES_UI_LANG_KEY);
    return saved === 'en' || saved === 'bn' ? saved : 'bn';
  } catch {
    return 'bn';
  }
}

export interface RecordedRoundOutcome {
  promptId: string;
  isPassed: boolean;
  usedMic: boolean;
  recognizedSpeech: boolean;
  wordCount: number;
}

export function useGamesWorkspace() {
  const [uiLanguage, setUiLanguageState] = useState<GameUiLanguage>(readInitialLanguage);
  const [categoryFilter, setCategoryFilter] = useState<'all' | GameCategoryId>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<GameDifficultyFilter>('auto');
  const [timedMinutes, setTimedMinutes] = useState<GameTimerOption>(0);

  const [phase, setPhase] = useState<GamesPhase>('hub');
  const [activeGame, setActiveGame] = useState<GameDefinition | null>(null);
  const [effectiveDifficulty, setEffectiveDifficulty] =
    useState<GameDifficultyLevel>('beginner');
  const [prompts, setPrompts] = useState<GameRoundPrompt[]>([]);
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [currentDialogueTurnIndex, setCurrentDialogueTurnIndex] = useState(0);
  const [draftText, setDraftText] = useState('');
  const [inputOrigin, setInputOrigin] = useState<GameInputOrigin>('typed');
  const [showHint, setShowHint] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] =
    useState<GameEvaluationResult | null>(null);

  const [isStartingSession, setIsStartingSession] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(null);

  const [roundOutcomes, setRoundOutcomes] = useState<Record<string, RecordedRoundOutcome>>({});
  const sessionStartedAtRef = useRef<number>(Date.now());
  const sessionKeyRef = useRef<string>('');
  const sessionSavedRef = useRef<boolean>(false);

  const { stopSpeaking } = useSpeechPronunciation();
  const speech = useSpeechRecognition();

  const snapshotQuery = useLiveQuery(
    () => getGamesDashboardSnapshot(DEFAULT_LOCAL_USER_ID),
    []
  );

  const setUiLanguage = useCallback((lang: GameUiLanguage) => {
    setUiLanguageState(lang);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(GAMES_UI_LANG_KEY, lang);
      } catch {
        // Ignore storage write errors
      }
    }
  }, []);

  // Sync microphone live transcript into the editable draft box while recording
  useEffect(() => {
    if (
      phase === 'session' &&
      (speech.lifecycleState === 'listening' || speech.lifecycleState === 'stopped') &&
      speech.combinedTranscript.trim().length > 0
    ) {
      setDraftText(speech.combinedTranscript);
      setInputOrigin('microphone');
    }
  }, [phase, speech.combinedTranscript, speech.lifecycleState]);

  const currentPrompt: GameRoundPrompt | null = prompts[currentRoundIndex] ?? null;

  // Build active turn-adapted prompt when playing multi-turn dialogue games
  const activePromptForRound: GameRoundPrompt | null = (() => {
    if (!currentPrompt) return null;
    if (
      currentPrompt.dialogueTurns &&
      currentPrompt.dialogueTurns.length > 0
    ) {
      const turn =
        currentPrompt.dialogueTurns[currentDialogueTurnIndex] ??
        currentPrompt.dialogueTurns[0];
      if (!turn) return currentPrompt;
      return {
        ...currentPrompt,
        promptEn: `${turn.speakerRoleEn}: "${turn.partnerLineEn}"`,
        promptBn: `${turn.speakerRoleBn}: "${turn.partnerLineBn}" — আপনার করণীয়: ${turn.expectedUserCueBn}`,
        listenExampleEn: turn.partnerLineEn,
        sampleAnswerEn: turn.sampleResponseEn,
        acceptedAnswers: turn.acceptedResponses,
        keyConcepts: turn.keyWords,
        grammarRuleEn: turn.grammarTipEn,
        grammarRuleBn: turn.grammarTipBn,
        sampleBangla: turn.expectedUserCueBn,
      };
    }
    return currentPrompt;
  })();

  const finalizeSession = useCallback(async () => {
    if (sessionSavedRef.current || !activeGame) return;
    sessionSavedRef.current = true;
    speech.stopListening();
    stopSpeaking();

    const values = Object.values(roundOutcomes);
    const questionsAttempted = values.length;
    const questionsCorrect = values.filter((v) => v.isPassed).length;
    const speakingAttempts = values.filter((v) => v.usedMic).length;
    const recognizedResponses = values.filter((v) => v.recognizedSpeech).length;
    const wordsUsedCount = values.reduce((acc, v) => acc + v.wordCount, 0);

    try {
      await recordGameSessionCompleted({
        userId: DEFAULT_LOCAL_USER_ID,
        sessionKey: sessionKeyRef.current,
        gameId: activeGame.id,
        difficulty: effectiveDifficulty,
        startedAt: sessionStartedAtRef.current,
        endedAt: Date.now(),
        questionsAttempted,
        questionsCorrect,
        speakingAttempts,
        recognizedResponses,
        wordsUsedCount,
        timedMinutes,
        promptIds: prompts.map((p) => p.id),
      });
    } catch {
      // Do not break summary display if write fails
    }

    setPhase('summary');
  }, [
    activeGame,
    effectiveDifficulty,
    prompts,
    roundOutcomes,
    speech,
    stopSpeaking,
    timedMinutes,
  ]);

  // Optional countdown timer for timed rounds (disabled by default when timedMinutes === 0)
  useEffect(() => {
    if (phase !== 'session' || countdownSeconds === null) {
      return;
    }
    if (countdownSeconds <= 0) {
      void finalizeSession();
      return;
    }
    const timer = window.setInterval(() => {
      setCountdownSeconds((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdownSeconds, finalizeSession, phase]);

  const startGame = useCallback(
    async (gameId: GameId, customDifficulty?: GameDifficultyFilter) => {
      const game = GAME_DEFINITION_MAP.get(gameId);
      if (!game) return;
      setIsStartingSession(true);
      setSessionError(null);
      speech.resetTranscript();
      stopSpeaking();

      try {
        const chosenDiff = customDifficulty ?? difficultyFilter;
        const roundCount = game.interactionType === 'word_match' ? 3 : 5;
        const built = await buildGameSessionPrompts(
          {
            gameId,
            difficultyFilter: chosenDiff,
            roundCount,
          },
          DEFAULT_LOCAL_USER_ID
        );

        if (built.prompts.length === 0) {
          setSessionError(
            uiLanguage === 'bn'
              ? 'এই গেমটির জন্য অনুশীলন প্রশ্ন লোড করা যায়নি।'
              : 'Could not load prompts for this game.'
          );
          setIsStartingSession(false);
          return;
        }

        sessionStartedAtRef.current = Date.now();
        sessionKeyRef.current = `${gameId}_${sessionStartedAtRef.current}`;
        sessionSavedRef.current = false;

        setActiveGame(game);
        setEffectiveDifficulty(built.effectiveDifficulty);
        setPrompts(built.prompts);
        setCurrentRoundIndex(0);
        setCurrentDialogueTurnIndex(0);
        setDraftText('');
        setInputOrigin('typed');
        setShowHint(false);
        setCurrentEvaluation(null);
        setRoundOutcomes({});
        setCountdownSeconds(timedMinutes > 0 ? timedMinutes * 60 : null);
        setPhase('session');
      } catch (err) {
        setSessionError(
          err instanceof Error
            ? err.message
            : 'Unable to start the game session right now.'
        );
      } finally {
        setIsStartingSession(false);
      }
    },
    [difficultyFilter, speech, stopSpeaking, timedMinutes, uiLanguage]
  );

  const handleStartMicrophone = useCallback(async () => {
    stopSpeaking();
    setCurrentEvaluation(null);
    setInputOrigin('microphone');
    await speech.startListening();
  }, [speech, stopSpeaking]);

  const handleStopMicrophone = useCallback(() => {
    speech.stopListening();
  }, [speech]);

  const handleDraftChange = useCallback(
    (nextText: string) => {
      setDraftText(nextText);
      if (speech.combinedTranscript.trim().length === 0) {
        setInputOrigin('typed');
      }
    },
    [speech.combinedTranscript]
  );

  const submitCurrentResponse = useCallback(
    async (explicitText?: string, overrideOrigin?: GameInputOrigin) => {
      if (!activeGame || !activePromptForRound) return;
      if (speech.lifecycleState === 'listening') {
        speech.stopListening();
      }
      stopSpeaking();
      setIsSubmitting(true);

      const textToEvaluate = (explicitText ?? draftText).trim();
      const effectiveOrigin =
        overrideOrigin ??
        (speech.combinedTranscript.trim().length > 0 ? 'microphone' : inputOrigin);

      const result = evaluateGameResponse(
        activePromptForRound,
        textToEvaluate,
        effectiveOrigin
      );

      setCurrentEvaluation(result);

      const outcomeKey =
        currentPrompt?.dialogueTurns && currentPrompt.dialogueTurns.length > 0
          ? `${activePromptForRound.id}::turn_${currentDialogueTurnIndex}`
          : activePromptForRound.id;

      const wordsInReply = textToEvaluate
        ? textToEvaluate.split(/\s+/).filter(Boolean).length
        : 0;

      setRoundOutcomes((prev) => ({
        ...prev,
        [outcomeKey]: {
          promptId: activePromptForRound.id,
          isPassed:
            result.isPassed || result.status === 'good_with_tips',
          usedMic: effectiveOrigin === 'microphone',
          recognizedSpeech:
            effectiveOrigin === 'microphone' && textToEvaluate.length > 0,
          wordCount: wordsInReply,
        },
      }));

      try {
        await recordGameRoundAttempt({
          userId: DEFAULT_LOCAL_USER_ID,
          gameId: activeGame.id,
          prompt: activePromptForRound,
          evaluation: result,
        });
      } catch {
        // Keep feedback visible even if storage fails
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      activeGame,
      activePromptForRound,
      currentDialogueTurnIndex,
      currentPrompt,
      draftText,
      inputOrigin,
      speech,
      stopSpeaking,
    ]
  );

  const confirmSelfReview = useCallback(
    async (passed: boolean) => {
      if (!activeGame || !activePromptForRound || !currentEvaluation) return;
      const updated: GameEvaluationResult = {
        ...currentEvaluation,
        status: passed ? 'strong' : 'try_again',
        isPassed: passed,
        isSelfReviewed: true,
        headlineEn: passed
          ? 'Marked as Spoken Confidently!'
          : 'Noted for Extra Practice',
        headlineBn: passed
          ? 'দারুণ! আত্মবিশ্বাসের সাথে বলা হয়েছে।'
          : 'ঠিক আছে — পুনরায় অনুশীলনের জন্য চিহ্নিত হয়েছে।',
      };
      setCurrentEvaluation(updated);

      const outcomeKey =
        currentPrompt?.dialogueTurns && currentPrompt.dialogueTurns.length > 0
          ? `${activePromptForRound.id}::turn_${currentDialogueTurnIndex}`
          : activePromptForRound.id;
      const wordsInReply = currentEvaluation.transcriptText
        ? currentEvaluation.transcriptText.split(/\s+/).filter(Boolean).length
        : 0;

      setRoundOutcomes((prev) => ({
        ...prev,
        [outcomeKey]: {
          promptId: activePromptForRound.id,
          isPassed: passed,
          usedMic: currentEvaluation.inputOrigin === 'microphone',
          recognizedSpeech:
            currentEvaluation.inputOrigin === 'microphone' &&
            currentEvaluation.transcriptText.length > 0,
          wordCount: wordsInReply,
        },
      }));

      try {
        await recordGameRoundAttempt({
          userId: DEFAULT_LOCAL_USER_ID,
          gameId: activeGame.id,
          prompt: activePromptForRound,
          evaluation: updated,
        });
      } catch {
        // Ignore non-fatal storage error
      }
    },
    [activeGame, activePromptForRound, currentDialogueTurnIndex, currentEvaluation, currentPrompt]
  );

  const retryCurrentRound = useCallback(() => {
    speech.resetTranscript();
    stopSpeaking();
    setDraftText('');
    setInputOrigin('typed');
    setCurrentEvaluation(null);
  }, [speech, stopSpeaking]);

  const advanceRound = useCallback(() => {
    speech.resetTranscript();
    stopSpeaking();
    setDraftText('');
    setInputOrigin('typed');
    setShowHint(false);
    setCurrentEvaluation(null);

    if (
      currentPrompt?.dialogueTurns &&
      currentDialogueTurnIndex + 1 < currentPrompt.dialogueTurns.length
    ) {
      setCurrentDialogueTurnIndex((t) => t + 1);
      return;
    }

    if (currentRoundIndex + 1 < prompts.length) {
      setCurrentRoundIndex((idx) => idx + 1);
      setCurrentDialogueTurnIndex(0);
      return;
    }

    void finalizeSession();
  }, [
    currentDialogueTurnIndex,
    currentPrompt,
    currentRoundIndex,
    finalizeSession,
    prompts.length,
    speech,
    stopSpeaking,
  ]);

  const exitToHub = useCallback(() => {
    speech.resetTranscript();
    stopSpeaking();
    setCountdownSeconds(null);
    setPhase('hub');
    setActiveGame(null);
    setPrompts([]);
    setCurrentEvaluation(null);
    setDraftText('');
  }, [speech, stopSpeaking]);

  return {
    uiLanguage,
    setUiLanguage,
    categoryFilter,
    setCategoryFilter,
    difficultyFilter,
    setDifficultyFilter,
    timedMinutes,
    setTimedMinutes,
    snapshot: snapshotQuery.data,
    isLoadingSnapshot: snapshotQuery.isLoading,
    snapshotError: snapshotQuery.error,
    phase,
    activeGame,
    effectiveDifficulty,
    prompts,
    currentRoundIndex,
    currentDialogueTurnIndex,
    currentPrompt,
    activePromptForRound,
    draftText,
    handleDraftChange,
    inputOrigin,
    showHint,
    setShowHint,
    currentEvaluation,
    roundOutcomes,
    countdownSeconds,
    isStartingSession,
    isSubmitting,
    sessionError,
    speech,
    startGame,
    handleStartMicrophone,
    handleStopMicrophone,
    submitCurrentResponse,
    confirmSelfReview,
    retryCurrentRound,
    advanceRound,
    finalizeSession,
    exitToHub,
  };
}
