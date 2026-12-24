import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type { ReadingFilterState } from '@/src/types/index.ts';
import { ensureReadingLibrarySeeded } from '../services/readingDataset.service.ts';
import {
  getReadingOverviewMetrics,
  queryReadingPassagesPage,
  togglePassageBookmark,
} from '../services/reading.service.ts';

export const DEFAULT_READING_FILTERS: ReadingFilterState = {
  searchQuery: '',
  categorySlug: 'all',
  difficulty: 'all',
  progressFilter: 'all',
  page: 1,
  pageSize: 6,
};

export function useReadingLibrary() {
  const [filters, setFilters] = useState<ReadingFilterState>(DEFAULT_READING_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isSeeding, setIsSeeding] = useState(true);
  const [seedError, setSeedError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        await ensureReadingLibrarySeeded();
      } catch (error) {
        if (active) {
          setSeedError(
            error instanceof Error ? error.message : 'Failed to load reading library.'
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

  const effectiveFilters: ReadingFilterState = {
    ...filters,
    searchQuery: debouncedSearch,
  };

  const pageQuery = useLiveQuery(
    () =>
      isSeeding
        ? undefined
        : queryReadingPassagesPage(effectiveFilters, DEFAULT_LOCAL_USER_ID),
    [
      isSeeding,
      effectiveFilters.searchQuery,
      effectiveFilters.categorySlug,
      effectiveFilters.difficulty,
      effectiveFilters.progressFilter,
      effectiveFilters.page,
      effectiveFilters.pageSize,
    ]
  );

  const metricsQuery = useLiveQuery(
    () => (isSeeding ? undefined : getReadingOverviewMetrics(DEFAULT_LOCAL_USER_ID)),
    [isSeeding]
  );

  const updateFilter = useCallback(
    <K extends keyof ReadingFilterState>(key: K, value: ReadingFilterState[K]) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === 'page' ? Number(value) : 1,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_READING_FILTERS);
  }, []);

  const handleToggleBookmark = useCallback(async (passageId: string) => {
    await togglePassageBookmark(passageId, DEFAULT_LOCAL_USER_ID);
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
    handleToggleBookmark,
  };
}
