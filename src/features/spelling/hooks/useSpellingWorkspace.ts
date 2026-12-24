import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import {
  ensureOxford3000VocabularySynced,
  ensureStarterVocabularySeeded,
} from '@/src/features/vocabulary/services/vocabularyExplorer.service.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  SpellingAttemptRecord,
  SpellingBackupExportPayload,
  SpellingChallengeMinutes,
  SpellingDataOperationResult,
  SpellingFilterState,
  SpellingQuestionItem,
  SpellingSessionResultMeta,
  SpellingSessionSource,
  SpellingUiLanguage,
  SpellingWorkspaceTab,
  WrongAnswersFilterState,
} from '@/src/types/index.ts';
import {
  buildSavedWordsPracticeQuestions,
  buildSpellingSessionQuestions,
  buildWrongWordsPracticeQuestions,
  clearAllWrongAnswers,
  clearSpellingPracticeHistory,
  deleteWrongWordRecords,
  exportSpellingDataAsJson,
  getMatchingSpellingPoolCount,
  getPersonalSavedWords,
  getSpellingCategories,
  getSpellingDataSummary,
  getSpellingOverviewMetrics,
  performCompleteSpellingReset,
  queryWrongWordsManager,
  recordSpellingAttempt,
  recordSpellingSessionCompleted,
  resetSpellingProgress,
  resolveWrongWordManually,
  SPELLING_PREFS_STORAGE_KEY,
  SPELLING_UI_LANG_STORAGE_KEY,
  toggleSavedSpellingWord,
} from '../services/spelling.service.ts';

export const DEFAULT_SPELLING_FILTERS: SpellingFilterState = {
  mode: 'meaning_to_spelling',
  sessionSize: 10,
  practiceScope: 'all',
  challengeMinutes: 0,
  categoryId: 'all',
  difficulty: 'all',
  partOfSpeech: 'all',
  oxfordOnly: false,
};

export const DEFAULT_WRONG_ANSWERS_FILTERS: WrongAnswersFilterState = {
  searchQuery: '',
  categoryId: 'all',
  dateFilter: 'all',
  includeResolved: false,
  page: 1,
  pageSize: 8,
};

export type SpellingSessionPhase = 'setup' | 'practicing' | 'summary';

function readInitialLanguage(): SpellingUiLanguage {
  if (typeof window === 'undefined') {
    return 'en';
  }
  try {
    return window.localStorage.getItem(SPELLING_UI_LANG_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

function readInitialFilters(): SpellingFilterState {
  if (typeof window === 'undefined') {
    return DEFAULT_SPELLING_FILTERS;
  }
  try {
    const raw = window.localStorage.getItem(SPELLING_PREFS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SPELLING_FILTERS;
    }
    const parsed = JSON.parse(raw) as Partial<SpellingFilterState> | null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return DEFAULT_SPELLING_FILTERS;
    }
    const validModes: readonly SpellingFilterState['mode'][] = [
      'meaning_to_spelling',
      'listen_and_spell',
      'missing_letters',
      'word_correction',
      'mixed',
    ];
    const validSizes = [10, 20, 30, 50];
    const validChallenges = [0, 1, 3, 5];
    const validScopes = ['all', 'difficult_only', 'wrong_only', 'saved_only'];
    const validDifficulties: readonly SpellingFilterState['difficulty'][] = [
      'all',
      'beginner',
      'elementary',
      'intermediate',
      'upper_intermediate',
      'advanced',
    ];
    const validPartsOfSpeech: readonly SpellingFilterState['partOfSpeech'][] = [
      'all',
      'noun',
      'verb',
      'adjective',
      'adverb',
      'pronoun',
      'preposition',
      'conjunction',
      'interjection',
      'determiner',
      'phrase',
      'idiom',
      'phrasal_verb',
      'other',
    ];
    return {
      mode:
        typeof parsed.mode === 'string' && validModes.includes(parsed.mode)
          ? parsed.mode
          : DEFAULT_SPELLING_FILTERS.mode,
      sessionSize: validSizes.includes(Number(parsed.sessionSize))
        ? (Number(parsed.sessionSize) as SpellingFilterState['sessionSize'])
        : DEFAULT_SPELLING_FILTERS.sessionSize,
      practiceScope:
        typeof parsed.practiceScope === 'string' && validScopes.includes(parsed.practiceScope)
          ? (parsed.practiceScope as SpellingFilterState['practiceScope'])
          : DEFAULT_SPELLING_FILTERS.practiceScope,
      challengeMinutes: validChallenges.includes(Number(parsed.challengeMinutes))
        ? (Number(parsed.challengeMinutes) as SpellingChallengeMinutes)
        : DEFAULT_SPELLING_FILTERS.challengeMinutes,
      categoryId:
        typeof parsed.categoryId === 'string' && parsed.categoryId.trim()
          ? parsed.categoryId
          : 'all',
      difficulty:
        typeof parsed.difficulty === 'string' && validDifficulties.includes(parsed.difficulty)
          ? parsed.difficulty
          : 'all',
      partOfSpeech:
        typeof parsed.partOfSpeech === 'string' &&
        validPartsOfSpeech.includes(parsed.partOfSpeech)
          ? parsed.partOfSpeech
          : 'all',
      oxfordOnly: Boolean(parsed.oxfordOnly),
    };
  } catch {
    return DEFAULT_SPELLING_FILTERS;
  }
}

export function useSpellingWorkspace() {
  const [uiLanguage, setUiLanguageState] = useState<SpellingUiLanguage>(readInitialLanguage);
  const [activeTab, setActiveTab] = useState<SpellingWorkspaceTab>('practice');
  const [filters, setFilters] = useState<SpellingFilterState>(readInitialFilters);
  const [wrongFilters, setWrongFilters] = useState<WrongAnswersFilterState>(
    DEFAULT_WRONG_ANSWERS_FILTERS
  );
  const [isSeeding, setIsSeeding] = useState(true);
  const [seedError, setSeedError] = useState<string | null>(null);

  // Active session state
  const [phase, setPhase] = useState<SpellingSessionPhase>('setup');
  const [sessionRunId, setSessionRunId] = useState(0);
  const [sessionSource, setSessionSource] = useState<SpellingSessionSource>('library');
  const [sessionQuestions, setSessionQuestions] = useState<SpellingQuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptsByQuestionId, setAttemptsByQuestionId] = useState<
    Record<string, SpellingAttemptRecord>
  >({});
  const [sessionStartedAt, setSessionStartedAt] = useState<number>(Date.now());
  const [sessionMeta, setSessionMeta] = useState<SpellingSessionResultMeta>({
    challengeMinutes: 0,
    timedOut: false,
    elapsedSeconds: 0,
  });
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const sessionSavedRef = useRef(false);
  const isSavingSessionRef = useRef(false);

  // Data operation lock
  const [isDataActionPending, setIsDataActionPending] = useState(false);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        await ensureStarterVocabularySeeded();
        if (active) {
          setIsSeeding(false);
        }
        await ensureOxford3000VocabularySynced();
      } catch (err: unknown) {
        if (active) {
          setSeedError(
            err instanceof Error
              ? err.message
              : 'Failed to prepare vocabulary database for spelling practice.'
          );
          setIsSeeding(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const setUiLanguage = useCallback((lang: SpellingUiLanguage) => {
    setUiLanguageState(lang);
    try {
      window.localStorage.setItem(SPELLING_UI_LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors.
    }
  }, []);

  const persistFilters = useCallback((nextFilters: SpellingFilterState) => {
    try {
      window.localStorage.setItem(SPELLING_PREFS_STORAGE_KEY, JSON.stringify(nextFilters));
    } catch {
      // Ignore storage write errors.
    }
  }, []);

  const categoriesQuery = useLiveQuery(
    () => (isSeeding ? [] : getSpellingCategories()),
    [isSeeding]
  );

  const poolCountQuery = useLiveQuery(
    () => (isSeeding ? 0 : getMatchingSpellingPoolCount(filters, DEFAULT_LOCAL_USER_ID)),
    [
      isSeeding,
      filters.practiceScope,
      filters.categoryId,
      filters.difficulty,
      filters.partOfSpeech,
      filters.oxfordOnly,
    ]
  );

  const metricsQuery = useLiveQuery(
    () => (isSeeding ? undefined : getSpellingOverviewMetrics(DEFAULT_LOCAL_USER_ID)),
    [isSeeding]
  );

  const wrongWordsQuery = useLiveQuery(
    () =>
      isSeeding
        ? undefined
        : queryWrongWordsManager(wrongFilters, DEFAULT_LOCAL_USER_ID),
    [
      isSeeding,
      wrongFilters.searchQuery,
      wrongFilters.categoryId,
      wrongFilters.dateFilter,
      wrongFilters.includeResolved,
      wrongFilters.page,
      wrongFilters.pageSize,
    ]
  );

  const savedWordsQuery = useLiveQuery(
    () => (isSeeding ? [] : getPersonalSavedWords(DEFAULT_LOCAL_USER_ID)),
    [isSeeding]
  );

  const dataSummaryQuery = useLiveQuery(
    () => (isSeeding ? undefined : getSpellingDataSummary(DEFAULT_LOCAL_USER_ID)),
    [isSeeding]
  );

  const savedWordIds = useMemo(
    () => new Set((savedWordsQuery.data ?? []).map((item) => item.wordId)),
    [savedWordsQuery.data]
  );

  const updateFilter = useCallback(
    <K extends keyof SpellingFilterState>(key: K, value: SpellingFilterState[K]) => {
      setFilters((prev) => {
        const next = {
          ...prev,
          [key]: value,
        };
        persistFilters(next);
        return next;
      });
      setSessionError(null);
    },
    [persistFilters]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_SPELLING_FILTERS);
    persistFilters(DEFAULT_SPELLING_FILTERS);
    setSessionError(null);
  }, [persistFilters]);

  const updateWrongFilter = useCallback(
    <K extends keyof WrongAnswersFilterState>(
      key: K,
      value: WrongAnswersFilterState[K]
    ) => {
      setWrongFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === 'page' ? (value as number) : 1,
      }));
    },
    []
  );

  const resetWrongFilters = useCallback(() => {
    setWrongFilters(DEFAULT_WRONG_ANSWERS_FILTERS);
  }, []);

  const beginSession = useCallback(
    (
      questions: SpellingQuestionItem[],
      source: SpellingSessionSource,
      challengeMinutes: SpellingChallengeMinutes = filters.challengeMinutes
    ) => {
      sessionSavedRef.current = false;
      isSavingSessionRef.current = false;
      setSessionRunId((id) => id + 1);
      setSessionSource(source);
      setSessionQuestions(questions);
      setCurrentIndex(0);
      setAttemptsByQuestionId({});
      setSessionStartedAt(Date.now());
      setSessionMeta({
        challengeMinutes,
        timedOut: false,
        elapsedSeconds: 0,
      });
      setSessionError(null);
      setPhase('practicing');
    },
    [filters.challengeMinutes]
  );

  const startLibrarySession = useCallback(async () => {
    setIsStartingSession(true);
    setSessionError(null);
    try {
      const questions = await buildSpellingSessionQuestions(
        filters,
        DEFAULT_LOCAL_USER_ID
      );
      if (questions.length === 0) {
        setSessionError(
          uiLanguage === 'bn'
            ? 'নির্বাচিত ফিল্টার বা শব্দ-উৎসে উপযোগী কোনো শব্দ পাওয়া যায়নি। ফিল্টার পরিবর্তন করে চেষ্টা করুন।'
            : 'No eligible words matched your active filters or practice scope. Try widening your selection.'
        );
        return;
      }
      const source: SpellingSessionSource =
        filters.practiceScope === 'wrong_only'
          ? 'wrong_words'
          : filters.practiceScope === 'saved_only'
            ? 'saved_words'
            : filters.practiceScope === 'difficult_only'
              ? 'difficult_words'
              : 'library';
      beginSession(questions, source, filters.challengeMinutes);
    } catch (err: unknown) {
      setSessionError(
        err instanceof Error ? err.message : 'Could not build spelling session.'
      );
    } finally {
      setIsStartingSession(false);
    }
  }, [filters, beginSession, uiLanguage]);

  const startWrongWordsSession = useCallback(
    async (
      specificWordIds?: readonly string[],
      overrideChallengeMinutes: SpellingChallengeMinutes = 0
    ) => {
      setIsStartingSession(true);
      setSessionError(null);
      try {
        const limit = specificWordIds?.length
          ? Math.max(filters.sessionSize, specificWordIds.length)
          : filters.sessionSize;
        const questions = await buildWrongWordsPracticeQuestions(
          filters.mode,
          limit,
          specificWordIds,
          DEFAULT_LOCAL_USER_ID
        );
        if (questions.length === 0) {
          setSessionError(
            uiLanguage === 'bn'
              ? 'অনুশীলনের জন্য কোনো ভুল শব্দ পাওয়া যায়নি।'
              : 'No wrong words are available for revision right now.'
          );
          return;
        }
        beginSession(questions, 'wrong_words', overrideChallengeMinutes);
      } catch (err: unknown) {
        setSessionError(
          err instanceof Error ? err.message : 'Could not load wrong words session.'
        );
      } finally {
        setIsStartingSession(false);
      }
    },
    [filters.mode, filters.sessionSize, beginSession, uiLanguage]
  );

  const startSavedWordsSession = useCallback(
    async (
      specificWordIds?: readonly string[],
      overrideChallengeMinutes: SpellingChallengeMinutes = 0
    ) => {
      setIsStartingSession(true);
      setSessionError(null);
      try {
        const limit = specificWordIds?.length
          ? Math.max(filters.sessionSize, specificWordIds.length)
          : filters.sessionSize;
        const questions = await buildSavedWordsPracticeQuestions(
          filters.mode,
          limit,
          specificWordIds,
          DEFAULT_LOCAL_USER_ID
        );
        if (questions.length === 0) {
          setSessionError(
            uiLanguage === 'bn'
              ? 'আপনার ব্যক্তিগত শব্দ তালিকায় এখনো কোনো শব্দ সংরক্ষিত নেই।'
              : 'Your Personal Word List has no saved words yet.'
          );
          return;
        }
        beginSession(questions, 'saved_words', overrideChallengeMinutes);
      } catch (err: unknown) {
        setSessionError(
          err instanceof Error ? err.message : 'Could not load saved words session.'
        );
      } finally {
        setIsStartingSession(false);
      }
    },
    [filters.mode, filters.sessionSize, beginSession, uiLanguage]
  );

  const submitCurrentAnswer = useCallback(
    async (question: SpellingQuestionItem, userAnswer: string) => {
      const evaluation = await recordSpellingAttempt(
        question,
        userAnswer,
        false,
        DEFAULT_LOCAL_USER_ID
      );

      const record: SpellingAttemptRecord = {
        questionId: question.id,
        wordId: question.wordId,
        headword: question.headword,
        banglaMeaning: question.banglaMeaning,
        cardMode: question.cardMode,
        userAnswer: userAnswer.trim(),
        isCorrect: evaluation.isCorrect,
        isSkipped: false,
        isNearMiss: evaluation.isNearMiss,
        feedbackDetailEn: evaluation.feedbackDetailEn,
        feedbackDetailBn: evaluation.feedbackDetailBn,
        attemptedAt: Date.now(),
      };

      setAttemptsByQuestionId((prev) => ({
        ...prev,
        [question.id]: record,
      }));

      return evaluation;
    },
    []
  );

  const skipCurrentQuestion = useCallback((question: SpellingQuestionItem) => {
    const record: SpellingAttemptRecord = {
      questionId: question.id,
      wordId: question.wordId,
      headword: question.headword,
      banglaMeaning: question.banglaMeaning,
      cardMode: question.cardMode,
      userAnswer: '',
      isCorrect: false,
      isSkipped: true,
      isNearMiss: false,
      feedbackDetailEn: `Skipped for now. Correct spelling: "${question.headword}".`,
      feedbackDetailBn: `আপাতত স্কিপ করা হয়েছে। সঠিক বানান: "${question.headword}"।`,
      attemptedAt: Date.now(),
    };

    setAttemptsByQuestionId((prev) => ({
      ...prev,
      [question.id]: record,
    }));
  }, []);

  const retryCurrentQuestion = useCallback((questionId: string) => {
    setAttemptsByQuestionId((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }, []);

  const goToQuestion = useCallback(
    (nextIndex: number) => {
      if (sessionQuestions.length === 0) {
        return;
      }
      const clamped = Math.max(0, Math.min(nextIndex, sessionQuestions.length - 1));
      setCurrentIndex(clamped);
    },
    [sessionQuestions.length]
  );

  const finishSession = useCallback(
    async (options?: { timedOut?: boolean }) => {
      const elapsedSeconds = Math.max(1, Math.round((Date.now() - sessionStartedAt) / 1000));
      setSessionMeta((prev) => ({
        challengeMinutes: prev.challengeMinutes,
        timedOut: Boolean(options?.timedOut),
        elapsedSeconds,
      }));

      if (!sessionSavedRef.current && !isSavingSessionRef.current) {
        isSavingSessionRef.current = true;
        try {
          const attemptList = Object.values(attemptsByQuestionId);
          await recordSpellingSessionCompleted(sessionStartedAt, attemptList, {
            userId: DEFAULT_LOCAL_USER_ID,
            challengeDurationMinutes: sessionMeta.challengeMinutes,
            practiceScope: filters.practiceScope,
          });
          sessionSavedRef.current = true;
        } finally {
          isSavingSessionRef.current = false;
        }
      }
      setPhase('summary');
    },
    [
      attemptsByQuestionId,
      filters.practiceScope,
      sessionMeta.challengeMinutes,
      sessionStartedAt,
    ]
  );

  const restartSameSession = useCallback(() => {
    sessionSavedRef.current = false;
    isSavingSessionRef.current = false;
    setSessionRunId((id) => id + 1);
    setCurrentIndex(0);
    setAttemptsByQuestionId({});
    setSessionStartedAt(Date.now());
    setSessionMeta((prev) => ({
      challengeMinutes: prev.challengeMinutes,
      timedOut: false,
      elapsedSeconds: 0,
    }));
    setPhase('practicing');
  }, []);

  const retryMissedFromSummary = useCallback(async () => {
    const missedWordIds = Object.values(attemptsByQuestionId)
      .filter((a) => !a.isCorrect)
      .map((a) => a.wordId);

    if (missedWordIds.length === 0) {
      return;
    }

    await startWrongWordsSession(missedWordIds, 0);
  }, [attemptsByQuestionId, startWrongWordsSession]);

  const exitToSetup = useCallback(() => {
    setPhase('setup');
    setSessionQuestions([]);
    setAttemptsByQuestionId({});
    setCurrentIndex(0);
  }, []);

  const handleResolveWrongWord = useCallback(async (wordId: string) => {
    await resolveWrongWordManually(wordId, DEFAULT_LOCAL_USER_ID);
  }, []);

  const handleToggleSavedWord = useCallback(async (wordId: string) => {
    return toggleSavedSpellingWord(wordId, DEFAULT_LOCAL_USER_ID);
  }, []);

  const deleteSelectedWrongWords = useCallback(
    async (wordIds: readonly string[]): Promise<SpellingDataOperationResult> => {
      if (isDataActionPending) {
        return {
          ok: false,
          action: 'delete_wrong_words',
          affectedCount: 0,
          messageEn: 'Another data operation is currently in progress.',
          messageBn: 'আরেকটি ডেটা অপারেশন চলছে, অনুগ্রহ করে অপেক্ষা করুন।',
        };
      }
      setIsDataActionPending(true);
      try {
        return await deleteWrongWordRecords(wordIds, DEFAULT_LOCAL_USER_ID);
      } finally {
        setIsDataActionPending(false);
      }
    },
    [isDataActionPending]
  );

  const clearAllWrongWordsAction =
    useCallback(async (): Promise<SpellingDataOperationResult> => {
      if (isDataActionPending) {
        return {
          ok: false,
          action: 'clear_wrong_answers',
          affectedCount: 0,
          messageEn: 'Another data operation is currently in progress.',
          messageBn: 'আরেকটি ডেটা অপারেশন চলছে।',
        };
      }
      setIsDataActionPending(true);
      try {
        return await clearAllWrongAnswers(DEFAULT_LOCAL_USER_ID);
      } finally {
        setIsDataActionPending(false);
      }
    }, [isDataActionPending]);

  const resetProgressAction =
    useCallback(async (): Promise<SpellingDataOperationResult> => {
      if (isDataActionPending) {
        return {
          ok: false,
          action: 'reset_progress',
          affectedCount: 0,
          messageEn: 'Another data operation is currently in progress.',
          messageBn: 'আরেকটি ডেটা অপারেশন চলছে।',
        };
      }
      setIsDataActionPending(true);
      try {
        return await resetSpellingProgress(DEFAULT_LOCAL_USER_ID);
      } finally {
        setIsDataActionPending(false);
      }
    }, [isDataActionPending]);

  const clearHistoryAction =
    useCallback(async (): Promise<SpellingDataOperationResult> => {
      if (isDataActionPending) {
        return {
          ok: false,
          action: 'clear_history',
          affectedCount: 0,
          messageEn: 'Another data operation is currently in progress.',
          messageBn: 'আরেকটি ডেটা অপারেশন চলছে।',
        };
      }
      setIsDataActionPending(true);
      try {
        return await clearSpellingPracticeHistory(DEFAULT_LOCAL_USER_ID);
      } finally {
        setIsDataActionPending(false);
      }
    }, [isDataActionPending]);

  const completeResetAction =
    useCallback(async (): Promise<SpellingDataOperationResult> => {
      if (isDataActionPending) {
        return {
          ok: false,
          action: 'complete_reset',
          affectedCount: 0,
          messageEn: 'Another data operation is currently in progress.',
          messageBn: 'আরেকটি ডেটা অপারেশন চলছে।',
        };
      }
      setIsDataActionPending(true);
      try {
        const result = await performCompleteSpellingReset(DEFAULT_LOCAL_USER_ID);
        if (result.ok) {
          setFilters(DEFAULT_SPELLING_FILTERS);
          setWrongFilters(DEFAULT_WRONG_ANSWERS_FILTERS);
          setUiLanguageState('en');
          setPhase('setup');
          setSessionQuestions([]);
          setAttemptsByQuestionId({});
          setCurrentIndex(0);
        }
        return result;
      } finally {
        setIsDataActionPending(false);
      }
    }, [isDataActionPending]);

  const exportBackupAction =
    useCallback(async (): Promise<SpellingBackupExportPayload> => {
      return exportSpellingDataAsJson(DEFAULT_LOCAL_USER_ID);
    }, []);

  return {
    uiLanguage,
    setUiLanguage,
    activeTab,
    setActiveTab,
    filters,
    updateFilter,
    resetFilters,
    wrongFilters,
    updateWrongFilter,
    resetWrongFilters,
    isSeeding,
    seedError,
    categories: categoriesQuery.data ?? [],
    matchingPoolCount: poolCountQuery.data ?? 0,
    metrics: metricsQuery.data,
    wrongWordsResult: wrongWordsQuery.data,
    isLoadingWrongWords: isSeeding || wrongWordsQuery.isLoading,
    savedWords: savedWordsQuery.data ?? [],
    savedWordIds,
    isLoadingSavedWords: isSeeding || savedWordsQuery.isLoading,
    dataSummary: dataSummaryQuery.data,
    isDataActionPending,
    phase,
    sessionRunId,
    sessionSource,
    sessionQuestions,
    currentIndex,
    attemptsByQuestionId,
    sessionMeta,
    isStartingSession,
    sessionError,
    startLibrarySession,
    startWrongWordsSession,
    startSavedWordsSession,
    submitCurrentAnswer,
    skipCurrentQuestion,
    retryCurrentQuestion,
    goToQuestion,
    finishSession,
    restartSameSession,
    retryMissedFromSummary,
    exitToSetup,
    handleResolveWrongWord,
    handleToggleSavedWord,
    deleteSelectedWrongWords,
    clearAllWrongWordsAction,
    resetProgressAction,
    clearHistoryAction,
    completeResetAction,
    exportBackupAction,
  };
}
