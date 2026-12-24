import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import {
  adjustLastRevisionRating,
  buildRevisionSession,
  evaluateRevisionAnswer,
  getRevisionOverview,
  recordRevisionAttempt,
  recordRevisionSessionCompleted,
  syncRevisionQueue,
} from '@/src/features/revision/services/revision.service.ts';
import type {
  RevisionEvaluationResult,
  RevisionOverviewMetrics,
  RevisionPromptCard,
  RevisionQueueFilter,
  RevisionQueueItem,
  RevisionRating,
  RevisionSourceModule,
  RevisionUiLanguage,
} from '@/src/types/index.ts';

export const REVISION_UI_LANG_KEY = 'orvy:revisionUiLanguage';

export type RevisionPhase = 'overview' | 'session' | 'summary';

export interface RevisionCardAttempt extends RevisionEvaluationResult {
  userAnswer: string;
  ratingUsed?: RevisionRating;
  isSkipped?: boolean;
}

function readInitialLanguage(): RevisionUiLanguage {
  if (typeof window === 'undefined') return 'bn';
  try {
    const saved = window.localStorage.getItem(REVISION_UI_LANG_KEY);
    return saved === 'en' || saved === 'bn' ? saved : 'bn';
  } catch {
    return 'bn';
  }
}

const PAGE_SIZE = 12;

export function useRevisionWorkspace() {
  const [uiLanguage, setUiLanguageState] = useState<RevisionUiLanguage>(readInitialLanguage);
  const [filter, setFilter] = useState<RevisionQueueFilter>({
    sourceModule: 'all',
    dueScope: 'due_now',
    searchQuery: '',
  });
  const [page, setPage] = useState(1);
  const [isSyncing, setIsSyncing] = useState(true);
  const [queryError, setQueryError] = useState<string | null>(null);

  // Active session state
  const [phase, setPhase] = useState<RevisionPhase>('overview');
  const [cards, setCards] = useState<RevisionPromptCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptsByCardId, setAttemptsByCardId] = useState<Record<string, RevisionCardAttempt>>({});
  const [showHint, setShowHint] = useState(false);
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<number>(() => Date.now());
  const summaryRecordedRef = useRef(false);

  const setUiLanguage = useCallback((lang: RevisionUiLanguage) => {
    setUiLanguageState(lang);
    try {
      window.localStorage.setItem(REVISION_UI_LANG_KEY, lang);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, []);

  const refreshSync = useCallback(async () => {
    setIsSyncing(true);
    setQueryError(null);
    try {
      await syncRevisionQueue(DEFAULT_LOCAL_USER_ID);
    } catch (error) {
      setQueryError(
        error instanceof Error ? error.message : 'Could not synchronize revision items.'
      );
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshSync();
  }, [refreshSync]);

  const overviewQuery = useLiveQuery(
    () =>
      getRevisionOverview(filter, page, PAGE_SIZE, DEFAULT_LOCAL_USER_ID, {
        skipSync: true,
      }),
    [filter.sourceModule, filter.dueScope, filter.searchQuery, page]
  );
  const overview = overviewQuery.data;

  const updateSourceFilter = useCallback((sourceModule: RevisionSourceModule | 'all') => {
    setFilter((prev) => ({ ...prev, sourceModule }));
    setPage(1);
    setSessionError(null);
  }, []);

  const updateDueScope = useCallback((dueScope: 'due_now' | 'all_learned') => {
    setFilter((prev) => ({ ...prev, dueScope }));
    setPage(1);
    setSessionError(null);
  }, []);

  const updateSearchQuery = useCallback((searchQuery: string) => {
    setFilter((prev) => ({ ...prev, searchQuery }));
    setPage(1);
  }, []);

  const startSession = useCallback(
    async (overrides?: {
      sourceModule?: RevisionSourceModule | 'all';
      dueScope?: 'due_now' | 'all_learned';
      focusRevisionId?: string;
      sessionSize?: number;
    }) => {
      setIsStartingSession(true);
      setSessionError(null);
      try {
        const builtCards = await buildRevisionSession(
          {
            sourceModule: overrides?.sourceModule ?? filter.sourceModule,
            dueScope: overrides?.dueScope ?? filter.dueScope,
            focusRevisionId: overrides?.focusRevisionId,
            sessionSize: overrides?.sessionSize ?? 12,
          },
          DEFAULT_LOCAL_USER_ID
        );

        if (builtCards.length === 0) {
          setSessionError(
            uiLanguage === 'bn'
              ? 'নির্বাচিত ফিল্টারে এখন কোনো রিভিশন উপকরণ পাওয়া যায়নি। "সব শেখা উপকরণ" মোড ব্যবহার করে দেখতে পারেন।'
              : 'No revision items matched this filter right now. Try switching to All Learned Material.'
          );
          return;
        }

        summaryRecordedRef.current = false;
        setCards(builtCards);
        setCurrentIndex(0);
        setAttemptsByCardId({});
        setShowHint(false);
        setSessionStartedAt(Date.now());
        setPhase('session');
      } catch (error) {
        setSessionError(
          error instanceof Error ? error.message : 'Could not build revision session.'
        );
      } finally {
        setIsStartingSession(false);
      }
    },
    [filter.dueScope, filter.sourceModule, uiLanguage]
  );

  const currentCard = cards[currentIndex] ?? null;
  const currentAttempt = currentCard ? attemptsByCardId[currentCard.cardId] : undefined;

  const submitAnswer = useCallback(
    async (rawAnswer: string) => {
      if (!currentCard || isSubmitting) return;
      const trimmed = rawAnswer.trim();
      if (!trimmed) return;

      setIsSubmitting(true);
      setSessionError(null);
      try {
        const evaluated = evaluateRevisionAnswer(currentCard, trimmed);
        if (evaluated.status === 'needs_self_review') {
          setAttemptsByCardId((prev) => ({
            ...prev,
            [currentCard.cardId]: {
              ...evaluated,
              userAnswer: trimmed,
            },
          }));
          return;
        }

        const recorded = await recordRevisionAttempt(
          currentCard,
          trimmed,
          {},
          DEFAULT_LOCAL_USER_ID
        );
        setAttemptsByCardId((prev) => ({
          ...prev,
          [currentCard.cardId]: {
            ...recorded,
            userAnswer: trimmed,
            ratingUsed: recorded.isCorrect
              ? currentCard.queueItem.lapses > 0
                ? 'hard'
                : 'good'
              : 'again',
          },
        }));
      } catch (error) {
        setSessionError(
          error instanceof Error ? error.message : 'Could not save revision attempt.'
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [currentCard, isSubmitting]
  );

  const confirmSelfReview = useCallback(
    async (accepted: boolean) => {
      if (!currentCard || !currentAttempt || isSubmitting) return;
      setIsSubmitting(true);
      setSessionError(null);
      try {
        const recorded = await recordRevisionAttempt(
          currentCard,
          currentAttempt.userAnswer,
          { selfReviewAcceptOverride: accepted },
          DEFAULT_LOCAL_USER_ID
        );
        setAttemptsByCardId((prev) => ({
          ...prev,
          [currentCard.cardId]: {
            ...recorded,
            userAnswer: currentAttempt.userAnswer,
            ratingUsed: accepted ? 'good' : 'again',
          },
        }));
      } catch (error) {
        setSessionError(
          error instanceof Error ? error.message : 'Could not save self-review status.'
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [currentAttempt, currentCard, isSubmitting]
  );

  const markCurrentAsHard = useCallback(async () => {
    if (!currentCard || !currentAttempt || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const updated = await adjustLastRevisionRating(
        currentCard,
        'hard',
        DEFAULT_LOCAL_USER_ID
      );
      setAttemptsByCardId((prev) => ({
        ...prev,
        [currentCard.cardId]: {
          ...currentAttempt,
          ratingUsed: 'hard',
          nextIntervalDays: updated.intervalDays,
          nextDueAt: updated.dueAt,
          nextStatus: updated.status,
          reviewGuidanceEn: 'Adjusted: scheduled again for tomorrow (1 day) for extra reinforcement.',
          reviewGuidanceBn: 'সমন্বয় করা হয়েছে: বাড়তি ঝালাইয়ের জন্য আগামীকাল (১ দিন পর) আবার রিভিশন হবে।',
        },
      }));
    } catch (error) {
      setSessionError(
        error instanceof Error ? error.message : 'Could not adjust review interval.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [currentAttempt, currentCard, isSubmitting]);

  const finalizeSessionRecord = useCallback(
    async (attemptMap: Record<string, RevisionCardAttempt>) => {
      if (summaryRecordedRef.current) return;
      const completedAttempts = Object.entries(attemptMap)
        .filter(([, val]) => !val.isSkipped && val.status !== 'needs_self_review')
        .map(([cardId, val]) => {
          const matchedCard = cards.find((c) => c.cardId === cardId);
          return {
            itemId: matchedCard?.queueItem.itemId ?? cardId,
            isCorrect: val.isCorrect,
          };
        });

      if (completedAttempts.length === 0) return;
      summaryRecordedRef.current = true;
      await recordRevisionSessionCompleted(
        sessionStartedAt,
        completedAttempts,
        DEFAULT_LOCAL_USER_ID
      );
    },
    [cards, sessionStartedAt]
  );

  const nextCard = useCallback(async () => {
    if (currentIndex + 1 < cards.length) {
      setCurrentIndex((prev) => prev + 1);
      setShowHint(false);
      setSessionError(null);
      return;
    }

    await finalizeSessionRecord(attemptsByCardId);
    setPhase('summary');
  }, [attemptsByCardId, cards.length, currentIndex, finalizeSessionRecord]);

  const skipCurrentCard = useCallback(async () => {
    if (!currentCard || isSubmitting) return;
    const updatedMap: Record<string, RevisionCardAttempt> = {
      ...attemptsByCardId,
      [currentCard.cardId]: {
        status: 'incorrect',
        isCorrect: false,
        isSkipped: true,
        normalizedUserAnswer: '',
        expectedAnswer: currentCard.expectedAnswer,
        alternativeAnswers: [],
        feedbackTitleEn: 'Skipped for now',
        feedbackTitleBn: 'আপাতত এড়িয়ে যাওয়া হয়েছে',
        reviewGuidanceEn: 'Schedule left unchanged.',
        reviewGuidanceBn: 'রিভিশন সময়সূচি অপরিবর্তিত রাখা হয়েছে।',
        userAnswer: '',
      },
    };
    setAttemptsByCardId(updatedMap);

    if (currentIndex + 1 < cards.length) {
      setCurrentIndex((prev) => prev + 1);
      setShowHint(false);
    } else {
      await finalizeSessionRecord(updatedMap);
      setPhase('summary');
    }
  }, [attemptsByCardId, cards.length, currentCard, currentIndex, finalizeSessionRecord, isSubmitting]);

  const exitToOverview = useCallback(async () => {
    await finalizeSessionRecord(attemptsByCardId);
    setPhase('overview');
    setCards([]);
    setCurrentIndex(0);
    setAttemptsByCardId({});
    setShowHint(false);
    setSessionError(null);
    await refreshSync();
  }, [attemptsByCardId, finalizeSessionRecord, refreshSync]);

  const defaultMetrics: RevisionOverviewMetrics = {
    totalCollectedCount: 0,
    dueNowCount: 0,
    scheduledCount: 0,
    masteredCount: 0,
    needsReviewCount: 0,
    bySource: {
      'daily-course': 0,
      vocabulary: 0,
      grammar: 0,
      spelling: 0,
      'sentence-building': 0,
      'technical-english': 0,
    },
  };

  return {
    uiLanguage,
    setUiLanguage,
    filter,
    updateSourceFilter,
    updateDueScope,
    updateSearchQuery,
    page,
    setPage,
    isLoadingOverview: overviewQuery.isLoading || (overview === undefined && isSyncing),
    isSyncing,
    queryError: queryError ?? overviewQuery.error?.message ?? null,
    metrics: overview?.metrics ?? defaultMetrics,
    items: (overview?.items ?? []) as RevisionQueueItem[],
    totalFiltered: overview?.total ?? 0,
    totalPages: overview?.totalPages ?? 1,
    phase,
    cards,
    currentIndex,
    currentCard,
    currentAttempt,
    attemptsByCardId,
    showHint,
    setShowHint,
    isStartingSession,
    isSubmitting,
    sessionError,
    startSession,
    submitAnswer,
    confirmSelfReview,
    markCurrentAsHard,
    nextCard,
    skipCurrentCard,
    exitToOverview,
    refreshSync,
  };
}
