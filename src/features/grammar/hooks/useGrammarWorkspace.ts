import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_GRAMMAR_LESSONS,
  GRAMMAR_LESSON_MAP,
  GRAMMAR_QUESTION_MAP,
} from '@/src/data/grammar/index.ts';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import {
  ensureOxford3000VocabularySynced,
  ensureStarterVocabularySeeded,
} from '@/src/features/vocabulary/services/vocabularyExplorer.service.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  DifficultyLevel,
  GrammarAttemptRecord,
  GrammarCategoryId,
  GrammarDataOperationResult,
  GrammarEvaluationResult,
  GrammarLesson,
  GrammarLinkedVocabWord,
  GrammarPracticeConfig,
  GrammarPracticeMode,
  GrammarQuestion,
  GrammarTopicProgressItem,
  GrammarUiLanguage,
  GrammarWorkspaceTab,
} from '@/src/types/index.ts';
import {
  buildGrammarPracticeQuestions,
  clearAllGrammarMistakes,
  deleteGrammarMistakeRecords,
  evaluateGrammarAnswer,
  getGrammarOverviewMetrics,
  getGrammarRevisionSuggestions,
  getGrammarSavedTopics,
  getGrammarTopicProgressList,
  GRAMMAR_UI_LANG_STORAGE_KEY,
  lookupGrammarVocabWords,
  markGrammarLessonViewed,
  performCompleteGrammarReset,
  queryGrammarMistakes,
  recordGrammarAttempt,
  recordGrammarSessionCompleted,
  resetGrammarProgress,
  toggleGrammarLessonCompleted,
  toggleGrammarLessonSaved,
  toggleGrammarTopicDifficult,
} from '../services/grammar.service.ts';

export type GrammarSessionPhase = 'setup' | 'practicing' | 'summary';

export interface GrammarSessionAttemptState {
  question: GrammarQuestion;
  userAnswer: string;
  evaluation: GrammarEvaluationResult;
  isSkipped: boolean;
  attemptedAt: number;
}

export interface GrammarMistakesFilterState {
  searchQuery: string;
  categoryId: GrammarCategoryId | 'all';
  mode: GrammarPracticeMode | 'all';
  includeResolved: boolean;
}

export const DEFAULT_GRAMMAR_PRACTICE_CONFIG: GrammarPracticeConfig = {
  mode: 'mixed',
  categoryId: 'all',
  lessonId: 'all',
  difficulty: 'all',
  challengeType: 'custom',
  questionCount: 10,
  timedMinutes: 0,
  revisionOnly: false,
  mistakesOnly: false,
};

export const DEFAULT_GRAMMAR_MISTAKES_FILTERS: GrammarMistakesFilterState = {
  searchQuery: '',
  categoryId: 'all',
  mode: 'all',
  includeResolved: false,
};

function readInitialLanguage(): GrammarUiLanguage {
  if (typeof window === 'undefined') {
    return 'en';
  }
  try {
    return window.localStorage.getItem(GRAMMAR_UI_LANG_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function useGrammarWorkspace() {
  const [uiLanguage, setUiLanguageState] = useState<GrammarUiLanguage>(readInitialLanguage);
  const [activeTab, setActiveTab] = useState<GrammarWorkspaceTab>('learning');

  // Learning Library filters & active lesson detail
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<GrammarCategoryId | 'all'>(
    'all'
  );
  const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState<DifficultyLevel | 'all'>(
    'all'
  );
  const [lessonSearchQuery, setLessonSearchQuery] = useState('');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [linkedVocabWords, setLinkedVocabWords] = useState<GrammarLinkedVocabWord[]>([]);
  const [isLoadingVocab, setIsLoadingVocab] = useState(false);

  // Practice setup & active runner
  const [practiceConfig, setPracticeConfig] = useState<GrammarPracticeConfig>(
    DEFAULT_GRAMMAR_PRACTICE_CONFIG
  );
  const [phase, setPhase] = useState<GrammarSessionPhase>('setup');
  const [sessionQuestions, setSessionQuestions] = useState<GrammarQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptsByQuestionId, setAttemptsByQuestionId] = useState<
    Record<string, GrammarSessionAttemptState>
  >({});
  const [pendingSelfReview, setPendingSelfReview] = useState<{
    question: GrammarQuestion;
    userAnswer: string;
    evaluation: GrammarEvaluationResult;
  } | null>(null);
  const [sessionLabel, setSessionLabel] = useState<string>('Custom Practice');
  const [sessionTimedMinutes, setSessionTimedMinutes] = useState<number>(0);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number | null>(null);
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const sessionStartedAtRef = useRef<number>(Date.now());
  const sessionRecordedRef = useRef<boolean>(false);

  // Mistakes manager & data operations
  const [mistakeFilters, setMistakeFilters] = useState<GrammarMistakesFilterState>(
    DEFAULT_GRAMMAR_MISTAKES_FILTERS
  );
  const [isDataActionPending, setIsDataActionPending] = useState(false);
  const [lastDataOperationResult, setLastDataOperationResult] =
    useState<GrammarDataOperationResult | null>(null);

  // Background seed/sync of Oxford 3000 + Starter vocabulary so linked vocab cards populate automatically
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        await ensureStarterVocabularySeeded();
        await ensureOxford3000VocabularySynced();
      } catch {
        // Non-blocking: Grammar lessons and questions still operate offline even without vocab sync
      }
      if (!active) {
        return;
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const setUiLanguage = useCallback((lang: GrammarUiLanguage) => {
    setUiLanguageState(lang);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(GRAMMAR_UI_LANG_STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  // Live reactive DB queries
  const metricsState = useLiveQuery(
    () => getGrammarOverviewMetrics(DEFAULT_LOCAL_USER_ID),
    []
  );
  const metrics = metricsState.data;

  const topicProgressListState = useLiveQuery(
    () => getGrammarTopicProgressList(DEFAULT_LOCAL_USER_ID),
    []
  );
  const topicProgressList = useMemo(
    () => topicProgressListState.data ?? ([] as GrammarTopicProgressItem[]),
    [topicProgressListState.data]
  );

  const savedTopicsState = useLiveQuery(
    () => getGrammarSavedTopics(DEFAULT_LOCAL_USER_ID),
    []
  );
  const savedTopics = savedTopicsState.data ?? ([] as GrammarTopicProgressItem[]);

  const revisionSuggestionsState = useLiveQuery(
    () => getGrammarRevisionSuggestions(DEFAULT_LOCAL_USER_ID),
    []
  );
  const revisionSuggestions = revisionSuggestionsState.data ?? [];

  const mistakesState = useLiveQuery(
    () => queryGrammarMistakes(mistakeFilters, DEFAULT_LOCAL_USER_ID),
    [mistakeFilters]
  );
  const mistakes = mistakesState.data ?? [];

  const topicProgressMap = useMemo(() => {
    const map: Record<string, GrammarTopicProgressItem> = {};
    for (const item of topicProgressList) {
      map[item.lessonId] = item;
    }
    return map;
  }, [topicProgressList]);

  const filteredLessons = useMemo<GrammarLesson[]>(() => {
    const query = lessonSearchQuery.trim().toLowerCase();
    return ALL_GRAMMAR_LESSONS.filter((lesson) => {
      if (selectedCategoryFilter !== 'all' && lesson.categoryId !== selectedCategoryFilter) {
        return false;
      }
      if (selectedDifficultyFilter !== 'all' && lesson.difficulty !== selectedDifficultyFilter) {
        return false;
      }
      if (query) {
        const haystack = [
          lesson.titleEn,
          lesson.titleBn,
          lesson.summaryEn,
          lesson.summaryBn,
          ...lesson.vocabKeywords,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [selectedCategoryFilter, selectedDifficultyFilter, lessonSearchQuery]);

  const activeLesson = useMemo(
    () => (activeLessonId ? GRAMMAR_LESSON_MAP.get(activeLessonId) ?? null : null),
    [activeLessonId]
  );

  useEffect(() => {
    if (!activeLesson) {
      setLinkedVocabWords([]);
      return;
    }
    let cancelled = false;
    setIsLoadingVocab(true);
    void lookupGrammarVocabWords(activeLesson.vocabKeywords)
      .then((words) => {
        if (!cancelled) {
          setLinkedVocabWords(words);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingVocab(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeLesson]);

  const openLesson = useCallback(async (lessonId: string) => {
    setActiveLessonId(lessonId);
    setActiveTab('learning');
    await markGrammarLessonViewed(lessonId, DEFAULT_LOCAL_USER_ID);
  }, []);

  const closeLesson = useCallback(() => {
    setActiveLessonId(null);
  }, []);

  const handleToggleCompleted = useCallback(async (lessonId: string) => {
    return toggleGrammarLessonCompleted(lessonId, DEFAULT_LOCAL_USER_ID);
  }, []);

  const handleToggleSaved = useCallback(async (lessonId: string) => {
    return toggleGrammarLessonSaved(lessonId, DEFAULT_LOCAL_USER_ID);
  }, []);

  const handleToggleDifficult = useCallback(async (lessonId: string) => {
    return toggleGrammarTopicDifficult(lessonId, DEFAULT_LOCAL_USER_ID);
  }, []);

  const updatePracticeConfig = useCallback(
    <K extends keyof GrammarPracticeConfig>(key: K, value: GrammarPracticeConfig[K]) => {
      setPracticeConfig((prev) => ({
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

    if (sessionRecordedRef.current) {
      return;
    }
    const attempts: GrammarAttemptRecord[] = Object.values(attemptsByQuestionId).map((item) => ({
      questionId: item.question.id,
      lessonId: item.question.lessonId,
      categoryId: item.question.categoryId,
      mode: item.question.mode,
      userAnswer: item.userAnswer,
      isCorrect: item.evaluation.isCorrect,
      isSkipped: item.isSkipped,
      isSelfReviewed: Boolean(item.evaluation.isSelfReviewed),
      attemptedAt: item.attemptedAt,
    }));

    if (attempts.length > 0) {
      sessionRecordedRef.current = true;
      await recordGrammarSessionCompleted(sessionStartedAtRef.current, attempts, {
        practiceScope: sessionLabel,
        challengeDurationMinutes: sessionTimedMinutes,
        userId: DEFAULT_LOCAL_USER_ID,
      });
    }
  }, [attemptsByQuestionId, sessionLabel, sessionTimedMinutes]);

  const finishSessionRef = useRef(finishSession);
  finishSessionRef.current = finishSession;
  const hasActiveTimer = phase === 'practicing' && timerSecondsLeft !== null;

  // Countdown timer effect for Timed Challenge sessions
  useEffect(() => {
    if (!hasActiveTimer) {
      return;
    }
    const id = window.setInterval(() => {
      setTimerSecondsLeft((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [hasActiveTimer]);

  useEffect(() => {
    if (phase === 'practicing' && timerSecondsLeft !== null && timerSecondsLeft <= 0) {
      void finishSessionRef.current();
    }
  }, [phase, timerSecondsLeft]);

  const beginLoadedSession = useCallback(
    (questions: GrammarQuestion[], label: string, timedMinutes: number) => {
      setSessionQuestions(questions);
      setCurrentIndex(0);
      setAttemptsByQuestionId({});
      setPendingSelfReview(null);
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
    async (overrideConfig?: Partial<GrammarPracticeConfig>, label?: string) => {
      setIsStartingSession(true);
      setSessionError(null);
      try {
        const mergedConfig: GrammarPracticeConfig = {
          ...practiceConfig,
          ...overrideConfig,
        };
        if (overrideConfig) {
          setPracticeConfig(mergedConfig);
        }
        const questions = await buildGrammarPracticeQuestions(
          mergedConfig,
          DEFAULT_LOCAL_USER_ID
        );
        if (questions.length === 0) {
          setSessionError(
            uiLanguage === 'bn'
              ? 'নির্বাচিত ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি। অনুগ্রহ করে ফিল্টার পরিবর্তন করুন।'
              : 'No grammar questions matched the selected filters. Adjust your filters and try again.'
          );
          return;
        }
        const resolvedLabel =
          label ??
          (mergedConfig.challengeType !== 'custom'
            ? mergedConfig.challengeType
            : mergedConfig.mode === 'mixed'
              ? 'Mixed Grammar Practice'
              : `Mode: ${mergedConfig.mode}`);
        beginLoadedSession(questions, resolvedLabel, mergedConfig.timedMinutes);
      } finally {
        setIsStartingSession(false);
      }
    },
    [practiceConfig, uiLanguage, beginLoadedSession]
  );

  const startLessonPractice = useCallback(
    async (lessonId: string) => {
      const lesson = GRAMMAR_LESSON_MAP.get(lessonId);
      if (!lesson) {
        return;
      }
      await startPracticeSession(
        {
          mode: 'mixed',
          categoryId: lesson.categoryId,
          lessonId,
          difficulty: 'all',
          challengeType: 'custom',
          questionCount: 10,
          timedMinutes: 0,
          revisionOnly: false,
          mistakesOnly: false,
        },
        lesson.titleEn
      );
    },
    [startPracticeSession]
  );

  const startSpecificQuestionsSession = useCallback(
    (questionIds: readonly string[], label: string) => {
      const questions = questionIds
        .map((id) => GRAMMAR_QUESTION_MAP.get(id))
        .filter((q): q is GrammarQuestion => Boolean(q));
      if (questions.length === 0) {
        setSessionError(
          uiLanguage === 'bn'
            ? 'পুনরায় অনুশীলনের জন্য কোনো প্রশ্ন পাওয়া যায়নি।'
            : 'No matching questions found for this retry session.'
        );
        return;
      }
      beginLoadedSession(questions, label, 0);
    },
    [beginLoadedSession, uiLanguage]
  );

  const currentQuestion = sessionQuestions[currentIndex] ?? null;

  const submitAnswer = useCallback(
    async (rawAnswer: string) => {
      if (!currentQuestion) {
        return;
      }
      const previewEval = evaluateGrammarAnswer(currentQuestion, rawAnswer);
      if (previewEval.status === 'needs_self_review') {
        setPendingSelfReview({
          question: currentQuestion,
          userAnswer: rawAnswer,
          evaluation: previewEval,
        });
        return;
      }

      const savedEval = await recordGrammarAttempt(
        currentQuestion,
        rawAnswer,
        false,
        undefined,
        DEFAULT_LOCAL_USER_ID
      );
      setAttemptsByQuestionId((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          question: currentQuestion,
          userAnswer: rawAnswer,
          evaluation: savedEval,
          isSkipped: false,
          attemptedAt: Date.now(),
        },
      }));
    },
    [currentQuestion]
  );

  const resolveSelfReview = useCallback(
    async (acceptAsCorrect: boolean) => {
      if (!pendingSelfReview) {
        return;
      }
      const { question, userAnswer } = pendingSelfReview;
      const savedEval = await recordGrammarAttempt(
        question,
        userAnswer,
        false,
        acceptAsCorrect,
        DEFAULT_LOCAL_USER_ID
      );
      setPendingSelfReview(null);
      setAttemptsByQuestionId((prev) => ({
        ...prev,
        [question.id]: {
          question,
          userAnswer,
          evaluation: savedEval,
          isSkipped: false,
          attemptedAt: Date.now(),
        },
      }));
    },
    [pendingSelfReview]
  );

  const skipQuestion = useCallback(async () => {
    if (!currentQuestion) {
      return;
    }
    setPendingSelfReview(null);
    const savedEval = await recordGrammarAttempt(
      currentQuestion,
      '',
      true,
      false,
      DEFAULT_LOCAL_USER_ID
    );
    setAttemptsByQuestionId((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        question: currentQuestion,
        userAnswer: '',
        evaluation: savedEval,
        isSkipped: true,
        attemptedAt: Date.now(),
      },
    }));
  }, [currentQuestion]);

  const retryCurrentQuestion = useCallback(() => {
    if (!currentQuestion) {
      return;
    }
    setPendingSelfReview(null);
    setAttemptsByQuestionId((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  }, [currentQuestion]);

  const goToQuestion = useCallback(
    (index: number) => {
      if (index < 0 || index >= sessionQuestions.length) {
        return;
      }
      setPendingSelfReview(null);
      setCurrentIndex(index);
    },
    [sessionQuestions.length]
  );

  const exitSession = useCallback(() => {
    setPhase('setup');
    setTimerSecondsLeft(null);
    setPendingSelfReview(null);
  }, []);

  const updateMistakeFilter = useCallback(
    <K extends keyof GrammarMistakesFilterState>(
      key: K,
      value: GrammarMistakesFilterState[K]
    ) => {
      setMistakeFilters((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const deleteMistakeRecordsAction = useCallback(async (questionIds: readonly string[]) => {
    setIsDataActionPending(true);
    try {
      const res = await deleteGrammarMistakeRecords(questionIds, DEFAULT_LOCAL_USER_ID);
      setLastDataOperationResult(res);
      return res;
    } finally {
      setIsDataActionPending(false);
    }
  }, []);

  const clearAllMistakesAction = useCallback(async () => {
    setIsDataActionPending(true);
    try {
      const res = await clearAllGrammarMistakes(DEFAULT_LOCAL_USER_ID);
      setLastDataOperationResult(res);
      return res;
    } finally {
      setIsDataActionPending(false);
    }
  }, []);

  const resetProgressAction = useCallback(async () => {
    setIsDataActionPending(true);
    try {
      const res = await resetGrammarProgress(DEFAULT_LOCAL_USER_ID);
      setLastDataOperationResult(res);
      return res;
    } finally {
      setIsDataActionPending(false);
    }
  }, []);

  const completeResetAction = useCallback(async () => {
    setIsDataActionPending(true);
    try {
      const res = await performCompleteGrammarReset(DEFAULT_LOCAL_USER_ID);
      setLastDataOperationResult(res);
      setActiveLessonId(null);
      setPhase('setup');
      setSessionQuestions([]);
      setAttemptsByQuestionId({});
      setUiLanguageState('en');
      return res;
    } finally {
      setIsDataActionPending(false);
    }
  }, []);

  return {
    uiLanguage,
    setUiLanguage,
    activeTab,
    setActiveTab,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    selectedDifficultyFilter,
    setSelectedDifficultyFilter,
    lessonSearchQuery,
    setLessonSearchQuery,
    filteredLessons,
    activeLessonId,
    activeLesson,
    linkedVocabWords,
    isLoadingVocab,
    openLesson,
    closeLesson,
    handleToggleCompleted,
    handleToggleSaved,
    handleToggleDifficult,
    metrics,
    topicProgressList,
    topicProgressMap,
    savedTopics,
    revisionSuggestions,
    mistakes,
    mistakeFilters,
    updateMistakeFilter,
    practiceConfig,
    updatePracticeConfig,
    phase,
    sessionQuestions,
    currentIndex,
    currentQuestion,
    attemptsByQuestionId,
    pendingSelfReview,
    sessionLabel,
    sessionTimedMinutes,
    timerSecondsLeft,
    isStartingSession,
    sessionError,
    startPracticeSession,
    startLessonPractice,
    startSpecificQuestionsSession,
    submitAnswer,
    resolveSelfReview,
    skipQuestion,
    retryCurrentQuestion,
    goToQuestion,
    finishSession,
    exitSession,
    isDataActionPending,
    lastDataOperationResult,
    setLastDataOperationResult,
    deleteMistakeRecordsAction,
    clearAllMistakesAction,
    resetProgressAction,
    completeResetAction,
  };
}
