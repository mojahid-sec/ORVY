import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  MasteryLevel,
  RevisionStatus,
  TranslationVerificationStatus,
} from '@/src/types/index.ts';
import type { WordUserState } from '../services/vocabularyExplorer.service.ts';
import { OXFORD_3000_CHUNKS } from '@/src/data/vocabulary/registry.ts';
import {
  deleteWordPersonalNote,
  ensureOxford3000VocabularySynced,
  ensureStarterVocabularySeeded,
  getAllVocabularyCategories,
  getOxford3000SyncStatus,
  getRecentViewedWords,
  getVocabularyOverviewMetrics,
  getVocabularyWordDetail,
  queryVocabularyPage,
  recordWordViewed,
  saveWordPersonalNote,
  setWordMasteryStatus,
  setWordReviewStatus,
  toggleWordDifficult,
  toggleWordFavorite,
  updateMeaningBanglaTranslation,
  type OxfordSyncProgress,
  type VocabularyFilterState,
} from '../services/vocabularyExplorer.service.ts';

export const DEFAULT_VOCABULARY_FILTERS: VocabularyFilterState = {
  searchQuery: '',
  categoryId: 'all',
  partOfSpeech: 'all',
  difficulty: 'all',
  cefrLevel: 'all',
  userFilter: 'all',
  sortOrder: 'az',
  page: 1,
  pageSize: 30,
};

export function useVocabularyExplorer() {
  const [filters, setFilters] = useState<VocabularyFilterState>(DEFAULT_VOCABULARY_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(true);
  const [seedError, setSeedError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [optimisticFavorites, setOptimisticFavorites] = useState<Record<string, boolean>>({});
  const [optimisticMastery, setOptimisticMastery] = useState<Record<string, MasteryLevel>>({});
  const [optimisticDifficult, setOptimisticDifficult] = useState<Record<string, boolean>>({});
  const pendingFavRef = useRef<Set<string>>(new Set());
  const pendingMasteryRef = useRef<Set<string>>(new Set());
  const pendingDiffRef = useRef<Set<string>>(new Set());
  const pageUserStateRef = useRef<Map<string, WordUserState>>(new Map());

  const [oxfordSyncState, setOxfordSyncState] = useState<OxfordSyncProgress>({
    isSyncing: false,
    isComplete: false,
    completedChunks: 0,
    totalChunks: OXFORD_3000_CHUNKS.length,
    currentChunkLabel: null,
    insertedWords: 0,
    mergedWords: 0,
    insertedMeanings: 0,
    insertedExamples: 0,
    error: null,
  });

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        await ensureStarterVocabularySeeded();
        const initialStatus = await getOxford3000SyncStatus();
        if (active) {
          setOxfordSyncState(initialStatus);
          setIsSeeding(false);
        }
        if (!initialStatus.isComplete) {
          const finalStatus = await ensureOxford3000VocabularySynced({
            onProgress: (progress) => {
              if (active) {
                setOxfordSyncState(progress);
              }
            },
          });
          if (active) {
            setOxfordSyncState(finalStatus);
          }
        }
      } catch (err: unknown) {
        if (active) {
          setSeedError(
            err instanceof Error ? err.message : 'Failed to initialize vocabulary dataset.'
          );
          setIsSeeding(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const retryOxfordSync = useCallback(async (forceResync: boolean = false) => {
    const finalStatus = await ensureOxford3000VocabularySynced({
      forceResync,
      onProgress: (progress) => {
        setOxfordSyncState(progress);
      },
    });
    setOxfordSyncState(finalStatus);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.searchQuery);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [filters.searchQuery]);

  const effectiveFilters: VocabularyFilterState = useMemo(
    () => ({
      ...filters,
      searchQuery: debouncedSearch,
    }),
    [filters, debouncedSearch]
  );

  const categoriesQuery = useLiveQuery(
    () => (isSeeding ? [] : getAllVocabularyCategories()),
    [isSeeding]
  );

  const metricsQuery = useLiveQuery(
    () => (isSeeding ? undefined : getVocabularyOverviewMetrics(DEFAULT_LOCAL_USER_ID)),
    [isSeeding]
  );

  const recentQuery = useLiveQuery(
    () => (isSeeding ? [] : getRecentViewedWords(6, DEFAULT_LOCAL_USER_ID)),
    [isSeeding]
  );

  const pageQuery = useLiveQuery(
    () =>
      isSeeding
        ? undefined
        : queryVocabularyPage(effectiveFilters, DEFAULT_LOCAL_USER_ID),
    [
      isSeeding,
      effectiveFilters.searchQuery,
      effectiveFilters.categoryId,
      effectiveFilters.partOfSpeech,
      effectiveFilters.difficulty,
      effectiveFilters.cefrLevel,
      effectiveFilters.userFilter,
      effectiveFilters.sortOrder,
      effectiveFilters.page,
      effectiveFilters.pageSize,
    ]
  );

  const pageResult = useMemo(() => {
    const raw = pageQuery.data;
    if (!raw) return undefined;
    const hasOverrides =
      Object.keys(optimisticFavorites).length > 0 ||
      Object.keys(optimisticMastery).length > 0 ||
      Object.keys(optimisticDifficult).length > 0;
    if (!hasOverrides) return raw;

    return {
      ...raw,
      items: raw.items.map((item) => {
        const id = item.word.id;
        return {
          ...item,
          userState: {
            ...item.userState,
            isFavorite: optimisticFavorites[id] ?? item.userState.isFavorite,
            masteryLevel: optimisticMastery[id] ?? item.userState.masteryLevel,
            isDifficult: optimisticDifficult[id] ?? item.userState.isDifficult,
          },
        };
      }),
    };
  }, [pageQuery.data, optimisticFavorites, optimisticMastery, optimisticDifficult]);

  useEffect(() => {
    const map = new Map<string, WordUserState>();
    if (pageResult) {
      for (const item of pageResult.items) {
        map.set(item.word.id, item.userState);
      }
    }
    pageUserStateRef.current = map;
  }, [pageResult]);

  const detailQuery = useLiveQuery(
    () =>
      selectedWordId && !isSeeding
        ? getVocabularyWordDetail(selectedWordId, DEFAULT_LOCAL_USER_ID)
        : null,
    [selectedWordId, isSeeding]
  );

  const updateFilter = useCallback(
    <K extends keyof VocabularyFilterState>(key: K, value: VocabularyFilterState[K]) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === 'page' ? (value as number) : 1,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_VOCABULARY_FILTERS);
  }, []);

  const clearActionError = useCallback(() => {
    setActionError(null);
  }, []);

  const openWordDetail = useCallback(async (wordId: string) => {
    setSelectedWordId(wordId);
    try {
      await recordWordViewed(wordId, DEFAULT_LOCAL_USER_ID);
    } catch {
      // Non-critical history recording
    }
  }, []);

  const closeWordDetail = useCallback(() => {
    setSelectedWordId(null);
  }, []);

  const handleToggleFavorite = useCallback(async (wordId: string) => {
    if (pendingFavRef.current.has(wordId)) return;
    pendingFavRef.current.add(wordId);
    setActionError(null);
    const knownState = pageUserStateRef.current.get(wordId);
    if (knownState) {
      setOptimisticFavorites((prev) => ({ ...prev, [wordId]: !knownState.isFavorite }));
    }
    try {
      await toggleWordFavorite(wordId, DEFAULT_LOCAL_USER_ID);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update favorite status.');
    } finally {
      pendingFavRef.current.delete(wordId);
      setOptimisticFavorites((prev) => {
        if (!(wordId in prev)) return prev;
        const next = { ...prev };
        delete next[wordId];
        return next;
      });
    }
  }, []);

  const handleSetMastery = useCallback(async (wordId: string, level: MasteryLevel) => {
    if (pendingMasteryRef.current.has(wordId)) return;
    pendingMasteryRef.current.add(wordId);
    setActionError(null);
    setOptimisticMastery((prev) => ({ ...prev, [wordId]: level }));
    try {
      await setWordMasteryStatus(wordId, level, DEFAULT_LOCAL_USER_ID);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update learning status.');
    } finally {
      pendingMasteryRef.current.delete(wordId);
      setOptimisticMastery((prev) => {
        if (!(wordId in prev)) return prev;
        const next = { ...prev };
        delete next[wordId];
        return next;
      });
    }
  }, []);

  const handleToggleDifficult = useCallback(async (wordId: string) => {
    if (pendingDiffRef.current.has(wordId)) return;
    pendingDiffRef.current.add(wordId);
    setActionError(null);
    const knownState = pageUserStateRef.current.get(wordId);
    if (knownState) {
      setOptimisticDifficult((prev) => ({ ...prev, [wordId]: !knownState.isDifficult }));
    }
    try {
      await toggleWordDifficult(wordId, DEFAULT_LOCAL_USER_ID);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update difficult status.');
    } finally {
      pendingDiffRef.current.delete(wordId);
      setOptimisticDifficult((prev) => {
        if (!(wordId in prev)) return prev;
        const next = { ...prev };
        delete next[wordId];
        return next;
      });
    }
  }, []);

  const handleSetReviewStatus = useCallback(async (wordId: string, status: RevisionStatus) => {
    try {
      await setWordReviewStatus(wordId, status, DEFAULT_LOCAL_USER_ID);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update review status.');
    }
  }, []);

  const handleSaveNote = useCallback(
    async (wordId: string, headword: string, content: string, noteId?: string) => {
      await saveWordPersonalNote(wordId, headword, content, noteId, DEFAULT_LOCAL_USER_ID);
    },
    []
  );

  const handleDeleteNote = useCallback(async (noteId: string) => {
    await deleteWordPersonalNote(noteId);
  }, []);

  const handleUpdateTranslation = useCallback(
    async (
      wordId: string,
      meaningId: string,
      banglaMeanings: string[],
      verificationStatus: TranslationVerificationStatus,
      contextNote?: string
    ) => {
      await updateMeaningBanglaTranslation(
        wordId,
        meaningId,
        banglaMeanings,
        verificationStatus,
        contextNote
      );
    },
    []
  );

  return {
    filters,
    isSeeding,
    seedError,
    actionError,
    clearActionError,
    oxfordSyncState,
    retryOxfordSync,
    categories: categoriesQuery.data ?? [],
    metrics: metricsQuery.data,
    recentWords: recentQuery.data ?? [],
    pageResult,
    isLoadingPage: isSeeding || pageQuery.isLoading,
    pageError: pageQuery.error?.message ?? null,
    selectedWordId,
    selectedDetail: detailQuery.data ?? null,
    isLoadingDetail: Boolean(selectedWordId) && detailQuery.isLoading,
    updateFilter,
    resetFilters,
    openWordDetail,
    closeWordDetail,
    handleToggleFavorite,
    handleSetMastery,
    handleToggleDifficult,
    handleSetReviewStatus,
    handleSaveNote,
    handleDeleteNote,
    handleUpdateTranslation,
  };
}
