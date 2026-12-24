import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CONVERSATION_EXERCISES,
  PARAGRAPH_EXERCISES,
  SENTENCE_EXERCISE_MAP,
} from '@/src/data/sentence-building/index.ts';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import {
  ensureOxford3000VocabularySynced,
  ensureStarterVocabularySeeded,
} from '@/src/features/vocabulary/services/vocabularyExplorer.service.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  SentenceCategoryId,
  SentenceDataOperationResult,
  SentenceEvaluationResult,
  SentenceExercise,
  SentenceLibraryFilter,
  SentencePracticeFilter,
  SentenceUiLanguage,
  SentenceWorkspaceTab,
} from '@/src/types/index.ts';
import {
  buildSentencePracticeSession,
  clearAllSentenceMistakes,
  deleteSentenceMistakes,
  deleteSentenceNotebookPair,
  ensureSentenceDatasetSeeded,
  type EnrichedSentenceVocabItem,
  getSentenceNotebookPairs,
  getSentenceOverviewMetrics,
  getSentenceProgressMap,
  importSentenceExercisesBatch,
  lookupSentenceVocabulary,
  performCompleteSentenceReset,
  querySentenceLibraryPage,
  querySentenceMistakes,
  recordSentenceAttempt,
  recordSentenceSessionCompleted,
  resetSentenceProgress,
  saveSentenceNotebookPair,
  SENTENCE_UI_LANG_STORAGE_KEY,
  toggleSentenceLearned,
  toggleSentenceSaved,
} from '../services/sentenceBuilding.service.ts';
import { evaluateSentenceAttempt } from '../services/sentenceEvaluator.ts';

export type SentenceSessionPhase = 'setup' | 'practicing' | 'summary';

export interface SentenceSessionAttempt {
  exercise: SentenceExercise;
  userAnswer: string;
  evaluation: SentenceEvaluationResult;
  isSkipped: boolean;
  isRevealed: boolean;
  attemptedAt: number;
}

export const DEFAULT_SENTENCE_PRACTICE_FILTER: SentencePracticeFilter = {
  mode: 'bangla_to_english',
  categoryId: 'all',
  difficulty: 'all',
  grammarTopic: 'all',
  sessionSize: 10,
  challengeType: 'custom',
  timedMinutes: 0,
  revisionOnly: false,
  mistakesOnly: false,
};

export const DEFAULT_SENTENCE_LIBRARY_FILTER: SentenceLibraryFilter = {
  searchQuery: '',
  categoryId: 'all',
  difficulty: 'all',
  grammarTopic: 'all',
  savedOnly: false,
  learnedOnly: false,
  page: 1,
  pageSize: 20,
};

export interface SentenceMistakesFilterState {
  searchQuery: string;
  categoryId: SentenceCategoryId | 'all';
  includeResolved: boolean;
}

export const DEFAULT_SENTENCE_MISTAKES_FILTER: SentenceMistakesFilterState = {
  searchQuery: '',
  categoryId: 'all',
  includeResolved: false,
};

function readInitialLanguage(): SentenceUiLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    return window.localStorage.getItem(SENTENCE_UI_LANG_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function useSentenceWorkspace() {
  const [uiLanguage, setUiLanguageState] = useState<SentenceUiLanguage>(readInitialLanguage);
  const [activeTab, setActiveTab] = useState<SentenceWorkspaceTab>('practice');
  const [isDatasetReady, setIsDatasetReady] = useState(false);

  // Practice setup & active session
  const [practiceFilter, setPracticeFilter] = useState<SentencePracticeFilter>(
    DEFAULT_SENTENCE_PRACTICE_FILTER
  );
  const [phase, setPhase] = useState<SentenceSessionPhase>('setup');
  const [sessionExercises, setSessionExercises] = useState<SentenceExercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptsBySentenceId, setAttemptsBySentenceId] = useState<
    Record<string, SentenceSessionAttempt>
  >({});
  const [pendingSelfReview, setPendingSelfReview] = useState<{
    exercise: SentenceExercise;
    userAnswer: string;
    evaluation: SentenceEvaluationResult;
  } | null>(null);
  const [hintLevelBySentenceId, setHintLevelBySentenceId] = useState<Record<string, 1 | 2 | 3>>({});
  const [sessionLabel, setSessionLabel] = useState('Bangla to English Practice');
  const [sessionTimedMinutes, setSessionTimedMinutes] = useState(0);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number | null>(null);
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const sessionStartedAtRef = useRef<number>(Date.now());
  const sessionRecordedRef = useRef<boolean>(false);

  // Enriched vocabulary for current active sentence
  const [enrichedVocab, setEnrichedVocab] = useState<EnrichedSentenceVocabItem[]>([]);
  const [isLoadingVocab, setIsLoadingVocab] = useState(false);

  // Library filters & JSON import
  const [libraryFilter, setLibraryFilter] = useState<SentenceLibraryFilter>(
    DEFAULT_SENTENCE_LIBRARY_FILTER
  );
  const [isImportingBatch, setIsImportingBatch] = useState(false);

  // Mistakes & Reset
  const [mistakeFilters, setMistakeFilters] = useState<SentenceMistakesFilterState>(
    DEFAULT_SENTENCE_MISTAKES_FILTER
  );
  const [isDataActionPending, setIsDataActionPending] = useState(false);
  const [lastDataOperationResult, setLastDataOperationResult] =
    useState<SentenceDataOperationResult | null>(null);

  // Seed sentenceExercises + Oxford 3000 vocab in background on mount
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        await ensureSentenceDatasetSeeded();
        if (active) setIsDatasetReady(true);
        await ensureStarterVocabularySeeded();
        await ensureOxford3000VocabularySynced();
      } catch {
        if (active) setIsDatasetReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const setUiLanguage = useCallback((lang: SentenceUiLanguage) => {
    setUiLanguageState(lang);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SENTENCE_UI_LANG_STORAGE_KEY, lang);
      } catch {
        // Ignore storage error
      }
    }
  }, []);

  // Reactive DB queries
  const metricsState = useLiveQuery(
    () => getSentenceOverviewMetrics(DEFAULT_LOCAL_USER_ID),
    [isDatasetReady]
  );
  const metrics = metricsState.data;

  const progressMapState = useLiveQuery(
    () => getSentenceProgressMap(DEFAULT_LOCAL_USER_ID),
    [isDatasetReady]
  );
  const progressMap = progressMapState.data;

  const libraryPageState = useLiveQuery(
    () => querySentenceLibraryPage(libraryFilter, DEFAULT_LOCAL_USER_ID),
    [libraryFilter, isDatasetReady]
  );
  const libraryPage = libraryPageState.data;

  const mistakesState = useLiveQuery(
    () => querySentenceMistakes(mistakeFilters, DEFAULT_LOCAL_USER_ID),
    [mistakeFilters, isDatasetReady]
  );
  const mistakes = mistakesState.data ?? [];

  const notebookPairsState = useLiveQuery(
    () => getSentenceNotebookPairs(DEFAULT_LOCAL_USER_ID),
    []
  );
  const notebookPairs = notebookPairsState.data ?? [];

  const currentExercise = sessionExercises[currentIndex] ?? null;

  useEffect(() => {
    if (!currentExercise) {
      setEnrichedVocab([]);
      return;
    }
    let cancelled = false;
    setIsLoadingVocab(true);
    void lookupSentenceVocabulary(currentExercise.vocabulary)
      .then((items) => {
        if (!cancelled) setEnrichedVocab(items);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingVocab(false);
      });
    return () => {
      cancelled = true;
    };
  }, [currentExercise]);

  const updatePracticeFilter = useCallback(
    <K extends keyof SentencePracticeFilter>(key: K, value: SentencePracticeFilter[K]) => {
      setPracticeFilter((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const updateLibraryFilter = useCallback(
    <K extends keyof SentenceLibraryFilter>(key: K, value: SentenceLibraryFilter[K]) => {
      setLibraryFilter((prev) => ({
        ...prev,
        [key]: value,
        page: key === 'page' ? (value as number) : 1,
      }));
    },
    []
  );

  const updateMistakeFilter = useCallback(
    <K extends keyof SentenceMistakesFilterState>(
      key: K,
      value: SentenceMistakesFilterState[K]
    ) => {
      setMistakeFilters((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const finishSession = useCallback(async () => {
    setPhase('summary');
    setTimerSecondsLeft(null);
    setPendingSelfReview(null);

    if (sessionRecordedRef.current) return;
    const attempts = Object.values(attemptsBySentenceId).map((item) => ({
      sentenceId: item.exercise.id,
      isCorrect: item.evaluation.isCorrect,
    }));

    if (attempts.length > 0) {
      sessionRecordedRef.current = true;
      await recordSentenceSessionCompleted(sessionStartedAtRef.current, attempts, {
        practiceScope: sessionLabel,
        challengeDurationMinutes: sessionTimedMinutes,
        userId: DEFAULT_LOCAL_USER_ID,
      });
    }
  }, [attemptsBySentenceId, sessionLabel, sessionTimedMinutes]);

  const finishSessionRef = useRef(finishSession);
  finishSessionRef.current = finishSession;
  const hasActiveTimer = phase === 'practicing' && timerSecondsLeft !== null;

  // Countdown timer for Timed Challenge
  useEffect(() => {
    if (!hasActiveTimer) {
      return;
    }
    const timerId = window.setInterval(() => {
      setTimerSecondsLeft((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [hasActiveTimer]);

  useEffect(() => {
    if (phase === 'practicing' && timerSecondsLeft !== null && timerSecondsLeft <= 0) {
      void finishSessionRef.current();
    }
  }, [phase, timerSecondsLeft]);

  const beginLoadedSession = useCallback(
    (exercises: SentenceExercise[], label: string, timedMinutes: number) => {
      setSessionExercises(exercises);
      setCurrentIndex(0);
      setAttemptsBySentenceId({});
      setPendingSelfReview(null);
      setHintLevelBySentenceId({});
      setSessionLabel(label);
      setSessionTimedMinutes(timedMinutes);
      setTimerSecondsLeft(timedMinutes > 0 ? timedMinutes * 60 : null);
      sessionStartedAtRef.current = Date.now();
      sessionRecordedRef.current = false;
      setSessionError(null);
      setActiveTab('practice');
      setPhase('practicing');
    },
    []
  );

  const startPracticeSession = useCallback(
    async (override?: Partial<SentencePracticeFilter>, label?: string) => {
      setIsStartingSession(true);
      setSessionError(null);
      try {
        const merged: SentencePracticeFilter = {
          ...practiceFilter,
          ...override,
        };
        if (override) {
          setPracticeFilter(merged);
        }
        const exercises = await buildSentencePracticeSession(merged, DEFAULT_LOCAL_USER_ID);
        if (exercises.length === 0) {
          setSessionError(
            uiLanguage === 'bn'
              ? 'নির্বাচিত ফিল্টারে কোনো বাক্য পাওয়া যায়নি। অনুগ্রহ করে ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।'
              : 'No sentence exercises matched the selected filters. Adjust your filters and try again.'
          );
          return;
        }
        const resolvedLabel =
          label ??
          (merged.challengeType !== 'custom'
            ? merged.challengeType.replace(/_/g, ' ')
            : merged.mode.replace(/_/g, ' '));
        beginLoadedSession(exercises, resolvedLabel, merged.timedMinutes);
      } finally {
        setIsStartingSession(false);
      }
    },
    [practiceFilter, uiLanguage, beginLoadedSession]
  );

  const startSpecificSentencesSession = useCallback(
    (exercisesOrIds: readonly (SentenceExercise | string)[], label: string) => {
      const resolved: SentenceExercise[] = [];
      for (const item of exercisesOrIds) {
        if (typeof item === 'string') {
          const found = SENTENCE_EXERCISE_MAP.get(item);
          if (found) resolved.push(found);
        } else {
          resolved.push(item);
        }
      }
      if (resolved.length === 0) {
        setSessionError(
          uiLanguage === 'bn'
            ? 'অনুশীলনের জন্য কোনো বাক্য পাওয়া যায়নি।'
            : 'No matching sentences found for this practice session.'
        );
        return;
      }
      beginLoadedSession(resolved, label, 0);
    },
    [beginLoadedSession, uiLanguage]
  );

  const submitAnswer = useCallback(
    async (rawAnswer: string) => {
      if (!currentExercise) return;
      const previewEval = evaluateSentenceAttempt(
        currentExercise,
        rawAnswer,
        practiceFilter.mode
      );

      if (previewEval.status === 'needs_self_review') {
        setPendingSelfReview({
          exercise: currentExercise,
          userAnswer: rawAnswer,
          evaluation: previewEval,
        });
        return;
      }

      const savedEval = await recordSentenceAttempt(
        currentExercise,
        rawAnswer,
        practiceFilter.mode,
        false,
        undefined,
        DEFAULT_LOCAL_USER_ID
      );
      setAttemptsBySentenceId((prev) => ({
        ...prev,
        [currentExercise.id]: {
          exercise: currentExercise,
          userAnswer: rawAnswer,
          evaluation: savedEval,
          isSkipped: false,
          isRevealed: false,
          attemptedAt: Date.now(),
        },
      }));
    },
    [currentExercise, practiceFilter.mode]
  );

  const resolveSelfReview = useCallback(
    async (acceptAsCorrect: boolean) => {
      if (!pendingSelfReview) return;
      const { exercise, userAnswer } = pendingSelfReview;
      const savedEval = await recordSentenceAttempt(
        exercise,
        userAnswer,
        practiceFilter.mode,
        false,
        acceptAsCorrect,
        DEFAULT_LOCAL_USER_ID
      );
      setPendingSelfReview(null);
      setAttemptsBySentenceId((prev) => ({
        ...prev,
        [exercise.id]: {
          exercise,
          userAnswer,
          evaluation: savedEval,
          isSkipped: false,
          isRevealed: false,
          attemptedAt: Date.now(),
        },
      }));
    },
    [pendingSelfReview, practiceFilter.mode]
  );

  const skipSentence = useCallback(async () => {
    if (!currentExercise) return;
    setPendingSelfReview(null);
    const savedEval = await recordSentenceAttempt(
      currentExercise,
      '',
      practiceFilter.mode,
      true,
      false,
      DEFAULT_LOCAL_USER_ID
    );
    setAttemptsBySentenceId((prev) => ({
      ...prev,
      [currentExercise.id]: {
        exercise: currentExercise,
        userAnswer: '',
        evaluation: savedEval,
        isSkipped: true,
        isRevealed: false,
        attemptedAt: Date.now(),
      },
    }));
  }, [currentExercise, practiceFilter.mode]);

  const revealAnswer = useCallback(async () => {
    if (!currentExercise) return;
    setPendingSelfReview(null);
    const savedEval = await recordSentenceAttempt(
      currentExercise,
      '',
      practiceFilter.mode,
      true,
      false,
      DEFAULT_LOCAL_USER_ID
    );
    setAttemptsBySentenceId((prev) => ({
      ...prev,
      [currentExercise.id]: {
        exercise: currentExercise,
        userAnswer: '',
        evaluation: savedEval,
        isSkipped: false,
        isRevealed: true,
        attemptedAt: Date.now(),
      },
    }));
  }, [currentExercise, practiceFilter.mode]);

  const advanceHint = useCallback((sentenceId: string) => {
    setHintLevelBySentenceId((prev) => {
      const curr = prev[sentenceId] ?? 0;
      const next = Math.min(3, curr + 1) as 1 | 2 | 3;
      return { ...prev, [sentenceId]: next };
    });
  }, []);

  const retryCurrentSentence = useCallback(() => {
    if (!currentExercise) return;
    setPendingSelfReview(null);
    setAttemptsBySentenceId((prev) => {
      const next = { ...prev };
      delete next[currentExercise.id];
      return next;
    });
  }, [currentExercise]);

  const goToSentence = useCallback(
    (index: number) => {
      if (index < 0 || index >= sessionExercises.length) return;
      setPendingSelfReview(null);
      setCurrentIndex(index);
    },
    [sessionExercises.length]
  );

  const exitSession = useCallback(() => {
    setPhase('setup');
    setTimerSecondsLeft(null);
    setPendingSelfReview(null);
  }, []);

  const toggleSavedAction = useCallback(async (sentenceId: string) => {
    return toggleSentenceSaved(sentenceId, DEFAULT_LOCAL_USER_ID);
  }, []);

  const toggleLearnedAction = useCallback(async (sentenceId: string) => {
    return toggleSentenceLearned(sentenceId, DEFAULT_LOCAL_USER_ID);
  }, []);

  const importBatchAction = useCallback(async (rawJson: string) => {
    setIsImportingBatch(true);
    try {
      return await importSentenceExercisesBatch(rawJson);
    } finally {
      setIsImportingBatch(false);
    }
  }, []);

  const deleteMistakesAction = useCallback(async (sentenceIds: readonly string[]) => {
    setIsDataActionPending(true);
    try {
      const res = await deleteSentenceMistakes(sentenceIds, DEFAULT_LOCAL_USER_ID);
      setLastDataOperationResult(res);
      return res;
    } finally {
      setIsDataActionPending(false);
    }
  }, []);

  const clearAllMistakesAction = useCallback(async () => {
    setIsDataActionPending(true);
    try {
      const res = await clearAllSentenceMistakes(DEFAULT_LOCAL_USER_ID);
      setLastDataOperationResult(res);
      return res;
    } finally {
      setIsDataActionPending(false);
    }
  }, []);

  const resetProgressAction = useCallback(async () => {
    setIsDataActionPending(true);
    try {
      const res = await resetSentenceProgress(DEFAULT_LOCAL_USER_ID);
      setLastDataOperationResult(res);
      return res;
    } finally {
      setIsDataActionPending(false);
    }
  }, []);

  const completeResetAction = useCallback(async () => {
    setIsDataActionPending(true);
    try {
      const res = await performCompleteSentenceReset(DEFAULT_LOCAL_USER_ID);
      setLastDataOperationResult(res);
      setPhase('setup');
      setSessionExercises([]);
      setAttemptsBySentenceId({});
      return res;
    } finally {
      setIsDataActionPending(false);
    }
  }, []);

  const saveNotebookPairAction = useCallback(
    async (input: {
      id?: string;
      category: SentenceCategoryId;
      banglaSentence: string;
      englishSentence: string;
      personalNote: string;
    }) => {
      return saveSentenceNotebookPair(input, DEFAULT_LOCAL_USER_ID);
    },
    []
  );

  const deleteNotebookPairAction = useCallback(async (id: string) => {
    await deleteSentenceNotebookPair(id);
  }, []);

  const paragraphCount = useMemo(() => PARAGRAPH_EXERCISES.length, []);
  const conversationCount = useMemo(() => CONVERSATION_EXERCISES.length, []);

  return {
    uiLanguage,
    setUiLanguage,
    activeTab,
    setActiveTab,
    isDatasetReady,
    metrics,
    progressMap,
    practiceFilter,
    updatePracticeFilter,
    phase,
    sessionExercises,
    currentIndex,
    currentExercise,
    attemptsBySentenceId,
    pendingSelfReview,
    hintLevelBySentenceId,
    sessionLabel,
    timerSecondsLeft,
    isStartingSession,
    sessionError,
    enrichedVocab,
    isLoadingVocab,
    startPracticeSession,
    startSpecificSentencesSession,
    submitAnswer,
    resolveSelfReview,
    skipSentence,
    revealAnswer,
    advanceHint,
    retryCurrentSentence,
    goToSentence,
    finishSession,
    exitSession,
    libraryFilter,
    updateLibraryFilter,
    libraryPage,
    isImportingBatch,
    importBatchAction,
    mistakes,
    mistakeFilters,
    updateMistakeFilter,
    isDataActionPending,
    lastDataOperationResult,
    deleteMistakesAction,
    clearAllMistakesAction,
    resetProgressAction,
    completeResetAction,
    notebookPairs,
    saveNotebookPairAction,
    deleteNotebookPairAction,
    toggleSavedAction,
    toggleLearnedAction,
    paragraphCount,
    conversationCount,
  };
}
