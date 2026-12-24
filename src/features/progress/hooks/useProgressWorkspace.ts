import { useCallback, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  ProgressTimeRange,
  ProgressUiLanguage,
} from '@/src/types/index.ts';
import { getProgressAnalyticsSnapshot } from '../services/progress.service.ts';

const PROGRESS_UI_LANG_KEY = 'orvy:progressUiLanguage';

function readStoredUiLanguage(): ProgressUiLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const val = window.localStorage.getItem(PROGRESS_UI_LANG_KEY);
    return val === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function useProgressWorkspace() {
  const [uiLanguage, setUiLanguageState] = useState<ProgressUiLanguage>(() =>
    readStoredUiLanguage()
  );
  const [timeRange, setTimeRange] = useState<ProgressTimeRange>('30d');
  const [activityGranularity, setActivityGranularity] = useState<'weekly' | 'monthly'>(
    'weekly'
  );

  const snapshotQuery = useLiveQuery(
    () => getProgressAnalyticsSnapshot(DEFAULT_LOCAL_USER_ID),
    []
  );

  const setUiLanguage = useCallback((lang: ProgressUiLanguage) => {
    setUiLanguageState(lang);
    try {
      window.localStorage.setItem(PROGRESS_UI_LANG_KEY, lang);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  return {
    uiLanguage,
    setUiLanguage,
    timeRange,
    setTimeRange,
    activityGranularity,
    setActivityGranularity,
    snapshot: snapshotQuery.data,
    isLoading: snapshotQuery.isLoading,
    error: snapshotQuery.error,
  };
}
