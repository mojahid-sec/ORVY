import { useCallback, useEffect, useState } from 'react';
import { getLocalPreference, setLocalPreference } from '@/src/services/index.ts';
import type { ThemePreference } from '@/src/types/index.ts';

const THEME_SYNC_EVENT = 'orvy:theme-change';

function resolveEffectiveTheme(preference: ThemePreference): 'light' | 'dark' {
  if (preference === 'dark') {
    return 'dark';
  }
  if (preference === 'light') {
    return 'light';
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function applyThemeToDocument(effectiveTheme: 'light' | 'dark'): void {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  if (effectiveTheme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() =>
    getLocalPreference('theme')
  );
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    resolveEffectiveTheme(getLocalPreference('theme'))
  );

  useEffect(() => {
    const syncFromPreference = (pref: ThemePreference) => {
      const nextResolved = resolveEffectiveTheme(pref);
      setResolvedTheme(nextResolved);
      applyThemeToDocument(nextResolved);
    };

    syncFromPreference(preference);

    if (typeof window === 'undefined') {
      return;
    }

    const handleThemeEvent = (event: Event) => {
      const customEvent = event as CustomEvent<ThemePreference>;
      const nextPref = customEvent.detail ?? getLocalPreference('theme');
      setPreference(nextPref);
      syncFromPreference(nextPref);
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'orvy:theme') {
        const nextPref = getLocalPreference('theme');
        setPreference(nextPref);
        syncFromPreference(nextPref);
      }
    };

    window.addEventListener(THEME_SYNC_EVENT, handleThemeEvent);
    window.addEventListener('storage', handleStorage);

    let mediaQuery: MediaQueryList | null = null;
    const handleMediaChange = () => syncFromPreference(preference);
    if (preference === 'system' && window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', handleMediaChange);
    }

    return () => {
      window.removeEventListener(THEME_SYNC_EVENT, handleThemeEvent);
      window.removeEventListener('storage', handleStorage);
      if (mediaQuery) {
        mediaQuery.removeEventListener('change', handleMediaChange);
      }
    };
  }, [preference]);

  const setTheme = useCallback((nextTheme: ThemePreference) => {
    setPreference(nextTheme);
    setLocalPreference('theme', nextTheme);
    const nextResolved = resolveEffectiveTheme(nextTheme);
    setResolvedTheme(nextResolved);
    applyThemeToDocument(nextResolved);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent<ThemePreference>(THEME_SYNC_EVENT, { detail: nextTheme }));
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  return {
    themePreference: preference,
    resolvedTheme,
    isDark: resolvedTheme === 'dark',
    setTheme,
    toggleTheme,
  };
}
