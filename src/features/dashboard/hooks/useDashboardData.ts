import { useCallback, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type { DailyPlanActivityItem } from '@/src/types/index.ts';
import {
  getDashboardSnapshot,
  getLocalDateKey,
  resetDailyPlanForDate,
  toggleDailyPlanActivity,
} from '../services/dashboard.service.ts';

export function useDashboardData() {
  const dateKey = getLocalDateKey();
  const [pendingActivityId, setPendingActivityId] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, error } = useLiveQuery(
    () => getDashboardSnapshot(DEFAULT_LOCAL_USER_ID, dateKey),
    [dateKey]
  );

  const toggleActivity = useCallback(
    async (activity: DailyPlanActivityItem) => {
      setActionError(null);
      setPendingActivityId(activity.id);
      try {
        await toggleDailyPlanActivity(activity, dateKey, DEFAULT_LOCAL_USER_ID);
      } catch (err) {
        setActionError(
          err instanceof Error ? err.message : 'Unable to save activity completion.'
        );
      } finally {
        setPendingActivityId(null);
      }
    },
    [dateKey]
  );

  const resetTodayPlan = useCallback(async () => {
    setActionError(null);
    setIsResetting(true);
    try {
      await resetDailyPlanForDate(dateKey, DEFAULT_LOCAL_USER_ID);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to reset daily plan.');
    } finally {
      setIsResetting(false);
    }
  }, [dateKey]);

  return {
    snapshot: data,
    isLoading,
    loadError: error ? error.message : null,
    actionError,
    pendingActivityId,
    isResetting,
    toggleActivity,
    resetTodayPlan,
  };
}
