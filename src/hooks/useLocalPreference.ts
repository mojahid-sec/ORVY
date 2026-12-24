import { useCallback, useState } from 'react';
import {
  getLocalPreference,
  type LocalPreferences,
  setLocalPreference,
} from '@/src/services/index.ts';

export function useLocalPreference<K extends keyof LocalPreferences>(key: K) {
  const [value, setValue] = useState<LocalPreferences[K]>(() => getLocalPreference(key));

  const updateValue = useCallback(
    (nextValue: LocalPreferences[K]) => {
      setValue(nextValue);
      setLocalPreference(key, nextValue);
    },
    [key]
  );

  return [value, updateValue] as const;
}
