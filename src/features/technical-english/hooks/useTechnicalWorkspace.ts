import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type { MasteryLevel } from '@/src/types/index.ts';
import {
  ensureTechnicalDatasetSeeded,
  getTechnicalOverviewMetrics,
  markTechnicalLearned,
  queryTechnicalVocabularyPage,
  toggleTechnicalDifficult,
  toggleTechnicalFavorite,
  type TechnicalFilterState,
} from '../services/technicalEnglish.service.ts';

export type TechnicalWorkspaceTab =
  | 'vocabulary'
  | 'multi_meaning'
  | 'practice'
  | 'notebook'
  | 'progress';

export type TechnicalUiLanguage = 'en' | 'bn';

export const TECHNICAL_UI_LANG_STORAGE = 'orvy:technicalUiLang';

function readInitialLang(): TechnicalUiLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    return window.localStorage.getItem(TECHNICAL_UI_LANG_STORAGE) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export const DEFAULT_TECHNICAL_FILTER: TechnicalFilterState = {
  searchQuery: '',
  categoryId: 'all',
  difficulty: 'all',
  userFilter: 'all',
  page: 1,
  pageSize: 30,
};

export function useTechnicalWorkspace() {
  const [uiLanguage, setUiLanguageState] = useState<TechnicalUiLanguage>(readInitialLang);
  const [activeTab, setActiveTab] = useState<TechnicalWorkspaceTab>('vocabulary');
  const [isDatasetReady, setIsDatasetReady] = useState(false);

  const [filter, setFilter] = useState<TechnicalFilterState>(DEFAULT_TECHNICAL_FILTER);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [optimisticFavorites, setOptimisticFavorites] = useState<Record<string, boolean>>({});
  const [optimisticMastery, setOptimisticMastery] = useState<Record<string, MasteryLevel>>({});
  const [optimisticDifficult, setOptimisticDifficult] = useState<Record<string, boolean>>({});
  const pendingFavRef = useRef<Set<string>>(new Set());
  const pendingMarkRef = useRef<Set<string>>(new Set());
  const pendingDiffRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        await ensureTechnicalDatasetSeeded();
        if (active) setIsDatasetReady(true);
      } catch (err) {
        if (active) {
          setActionError(
            err instanceof Error ? err.message : 'Failed to initialize technical dictionary.'
          );
          setIsDatasetReady(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filter.searchQuery);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [filter.searchQuery]);

  const setUiLanguage = useCallback((lang: TechnicalUiLanguage) => {
    setUiLanguageState(lang);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(TECHNICAL_UI_LANG_STORAGE, lang);
      } catch {
        // Ignore
      }
    }
  }, []);

  const metricsState = useLiveQuery(
    () => (isDatasetReady ? getTechnicalOverviewMetrics(DEFAULT_LOCAL_USER_ID) : undefined),
    [isDatasetReady]
  );
  const metrics = metricsState.data;

  const pageState = useLiveQuery(
    () =>
      isDatasetReady
        ? queryTechnicalVocabularyPage(
            {
              ...filter,
              searchQuery: debouncedSearch,
            },
            DEFAULT_LOCAL_USER_ID
          )
        : undefined,
    [
      isDatasetReady,
      debouncedSearch,
      filter.categoryId,
      filter.difficulty,
      filter.userFilter,
      filter.page,
      filter.pageSize,
    ]
  );

  const pageResult = useMemo(() => {
    const raw = pageState.data;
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
          isFavorite: optimisticFavorites[id] ?? item.isFavorite,
          masteryLevel: optimisticMastery[id] ?? item.masteryLevel,
          isDifficult: optimisticDifficult[id] ?? item.isDifficult,
        };
      }),
    };
  }, [pageState.data, optimisticFavorites, optimisticMastery, optimisticDifficult]);

  const updateFilter = useCallback(
    <K extends keyof TechnicalFilterState>(key: K, value: TechnicalFilterState[K]) => {
      setFilter((prev) => ({
        ...prev,
        [key]: value,
        page: key === 'page' ? (value as number) : 1,
      }));
    },
    []
  );

  const clearActionError = useCallback(() => {
    setActionError(null);
  }, []);

  const toggleFavAction = useCallback(
    async (wordId: string, currentFavorite?: boolean): Promise<boolean> => {
      if (pendingFavRef.current.has(wordId)) {
        return Boolean(currentFavorite);
      }
      pendingFavRef.current.add(wordId);
      setActionError(null);
      if (typeof currentFavorite === 'boolean') {
        setOptimisticFavorites((prev) => ({ ...prev, [wordId]: !currentFavorite }));
      }
      try {
        const nextFav = await toggleTechnicalFavorite(wordId, DEFAULT_LOCAL_USER_ID);
        return nextFav;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to update favorite status.';
        setActionError(msg);
        throw err;
      } finally {
        pendingFavRef.current.delete(wordId);
        setOptimisticFavorites((prev) => {
          if (!(wordId in prev)) return prev;
          const next = { ...prev };
          delete next[wordId];
          return next;
        });
      }
    },
    []
  );

  const toggleDiffAction = useCallback(
    async (wordId: string, currentDifficult?: boolean): Promise<boolean> => {
      if (pendingDiffRef.current.has(wordId)) {
        return Boolean(currentDifficult);
      }
      pendingDiffRef.current.add(wordId);
      setActionError(null);
      if (typeof currentDifficult === 'boolean') {
        setOptimisticDifficult((prev) => ({ ...prev, [wordId]: !currentDifficult }));
      }
      try {
        const nextDiff = await toggleTechnicalDifficult(wordId, DEFAULT_LOCAL_USER_ID);
        return nextDiff;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to update difficult status.';
        setActionError(msg);
        throw err;
      } finally {
        pendingDiffRef.current.delete(wordId);
        setOptimisticDifficult((prev) => {
          if (!(wordId in prev)) return prev;
          const next = { ...prev };
          delete next[wordId];
          return next;
        });
      }
    },
    []
  );

  const markLearnedAction = useCallback(
    async (wordId: string, currentLearned?: boolean): Promise<boolean> => {
      if (pendingMarkRef.current.has(wordId)) {
        return Boolean(currentLearned);
      }
      pendingMarkRef.current.add(wordId);
      setActionError(null);
      if (typeof currentLearned === 'boolean') {
        setOptimisticMastery((prev) => ({
          ...prev,
          [wordId]: currentLearned ? 'learning' : 'mastered',
        }));
      }
      try {
        const nextLearned = await markTechnicalLearned(wordId, DEFAULT_LOCAL_USER_ID);
        return nextLearned;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to update learned status.';
        setActionError(msg);
        throw err;
      } finally {
        pendingMarkRef.current.delete(wordId);
        setOptimisticMastery((prev) => {
          if (!(wordId in prev)) return prev;
          const next = { ...prev };
          delete next[wordId];
          return next;
        });
      }
    },
    []
  );

  const isLoading = !isDatasetReady || pageState.isLoading;

  return {
    uiLanguage,
    setUiLanguage,
    activeTab,
    setActiveTab,
    isDatasetReady,
    isLoading,
    actionError: actionError ?? pageState.error?.message ?? null,
    clearActionError,
    metrics,
    filter,
    updateFilter,
    pageResult,
    selectedWordId,
    setSelectedWordId,
    toggleFavAction,
    toggleDiffAction,
    markLearnedAction,
  };
}
