import { useEffect, useState } from 'react';
import { liveQuery } from 'dexie';

export interface LiveQueryState<T> {
  data: T | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function useLiveQuery<T>(
  querier: () => Promise<T> | T,
  deps: readonly unknown[] = []
): LiveQueryState<T> {
  const [state, setState] = useState<LiveQueryState<T>>({
    data: undefined,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isSubscribed = true;
    setState((prev) => ({ ...prev, isLoading: prev.data === undefined, error: null }));

    const observable = liveQuery(querier);
    const subscription = observable.subscribe({
      next: (result) => {
        if (isSubscribed) {
          setState({ data: result, isLoading: false, error: null });
        }
      },
      error: (err: unknown) => {
        if (isSubscribed) {
          setState((prev) => ({
            data: prev.data,
            isLoading: false,
            error: err instanceof Error ? err : new Error('Failed to load local database query.'),
          }));
        }
      },
    });

    return () => {
      isSubscribed = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
