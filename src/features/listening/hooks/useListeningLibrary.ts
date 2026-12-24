import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type { ListeningFilterState } from '@/src/types/index.ts';
import { ensureListeningLibrarySeeded } from '../services/listeningDataset.service.ts';
import {
  getListeningOverviewMetrics,
  queryListeningExercisesPage,
  toggleListeningDifficult,
} from '../services/listening.service.ts';

export const DEFAULT_LISTENING_FILTERS: ListeningFilterState = {
  searchQuery: '',
  categorySlug: 'all',
  difficulty: 'all',
  practiceMode: 'all',
  progressFilter: 'all',
  page: 1,
  pageSize: 6,
};

export function useListeningLibrary() {
  const [filters, setFilters] = useState<ListeningFilterState>(DEFAULT_LISTENING_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isSeeding, setIsSeeding] = useState(true);
  const [seedError, setSeedError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        await ensureListeningLibrarySeeded();
      } catch (error) {
        if (active) {
          setSeedError(
            error instanceof Error ? error.message : 'Failed to load listening library.'
          );
        }
      } finally {
        if (active) {
          setIsSeeding(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.searchQuery);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [filters.searchQuery]);

  const effectiveFilters: ListeningFilterState = {
    ...filters,
    searchQuery: debouncedSearch,
  };

  const pageQuery = useLiveQuery(
    () =>
      isSeeding
        ? undefined
        : queryListeningExercisesPage(effectiveFilters, DEFAULT_LOCAL_USER_ID),
    [
      isSeeding,
      effectiveFilters.searchQuery,
      effectiveFilters.categorySlug,
      effectiveFilters.difficulty,
      effectiveFilters.practiceMode,
      effectiveFilters.progressFilter,
      effectiveFilters.page,
      effectiveFilters.pageSize,
    ]
  );

  const metricsQuery = useLiveQuery(
    () => (isSeeding ? undefined : getListeningOverviewMetrics(DEFAULT_LOCAL_USER_ID)),
    [isSeeding]
  );

  const updateFilter = useCallback(
    <K extends keyof ListeningFilterState>(key: K, value: ListeningFilterState[K]) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === 'page' ? Number(value) : 1,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_LISTENING_FILTERS);
  }, []);

  const handleToggleDifficult = useCallback(async (exerciseId: string) => {
    await toggleListeningDifficult(exerciseId, DEFAULT_LOCAL_USER_ID);
  }, []);

  return {
    filters,
    isSeeding,
    seedError: seedError ?? pageQuery.error?.message ?? null,
    isLoadingPage: isSeeding || pageQuery.isLoading,
    pageResult: pageQuery.data,
    metrics: metricsQuery.data,
    updateFilter,
    resetFilters,
    handleToggleDifficult,
  };
}
