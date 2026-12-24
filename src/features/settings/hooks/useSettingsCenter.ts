import { useCallback, useEffect, useRef, useState } from 'react';
import { createDefaultAppSettings, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useTheme } from '@/src/hooks/index.ts';
import { getAppSettings, updateAppSettings } from '@/src/services/index.ts';
import type { AppSettings, ThemePreference } from '@/src/types/index.ts';
import {
  type BackupInspectionSummary,
  exportCompleteOrvyBackup,
  type FullResetResult,
  getAccessibilityPreferences,
  getGlobalModuleLanguagePreference,
  getSettingsStorageOverview,
  getSpellingDefaultPrefsView,
  inspectBackupFileText,
  performFullOrvyReset,
  restoreOrvyBackup,
  setGlobalModuleLanguagePreference,
  setReadableScalePreference,
  setReducedMotionPreference,
  SETTINGS_UI_LANG_STORAGE_KEY,
  type SettingsStorageOverview,
  type SpellingDefaultPrefsView,
  updateSpellingDefaultPrefsView,
} from '../services/settingsCenter.service.ts';

export type SettingsCategoryId =
  | 'all'
  | 'general'
  | 'appearance'
  | 'voice'
  | 'learning'
  | 'data'
  | 'accessibility';

function getInitialSettingsUiLang(): 'en' | 'bn' {
  if (typeof window === 'undefined') return 'en';
  try {
    return window.localStorage.getItem(SETTINGS_UI_LANG_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

function triggerJsonDownload(filename: string, payload: unknown): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function useSettingsCenter() {
  const { themePreference, resolvedTheme, setTheme } = useTheme();

  const [activeCategory, setActiveCategory] = useState<SettingsCategoryId>('all');
  const [uiLanguage, setUiLanguageState] = useState<'en' | 'bn'>(getInitialSettingsUiLang);
  const [globalLanguage, setGlobalLanguageState] = useState<'en' | 'bn'>(
    getGlobalModuleLanguagePreference
  );
  const [spellingDefaults, setSpellingDefaults] = useState<SpellingDefaultPrefsView>(
    getSpellingDefaultPrefsView
  );
  const [accessibility, setAccessibility] = useState(getAccessibilityPreferences);
  const [appSettings, setAppSettings] = useState<AppSettings>(() =>
    createDefaultAppSettings(DEFAULT_LOCAL_USER_ID)
  );
  const [storageOverview, setStorageOverview] = useState<SettingsStorageOverview | undefined>(
    undefined
  );
  const [overviewTick, setOverviewTick] = useState(0);

  const [generalFeedback, setGeneralFeedback] = useState<string | null>(null);
  const [learningFeedback, setLearningFeedback] = useState<string | null>(null);

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<FullResetResult | null>(null);

  const generalTimerRef = useRef<number | null>(null);
  const learningTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (generalTimerRef.current) window.clearTimeout(generalTimerRef.current);
      if (learningTimerRef.current) window.clearTimeout(learningTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      getAppSettings(DEFAULT_LOCAL_USER_ID),
      getSettingsStorageOverview(DEFAULT_LOCAL_USER_ID),
    ]).then(([loadedSettings, loadedOverview]) => {
      if (cancelled) return;
      setAppSettings(loadedSettings);
      setStorageOverview(loadedOverview);
    });
    return () => {
      cancelled = true;
    };
  }, [overviewTick]);

  const showGeneralSaved = useCallback((lang: 'en' | 'bn') => {
    setGeneralFeedback(lang === 'bn' ? 'সংরক্ষিত' : 'Saved');
    if (generalTimerRef.current) window.clearTimeout(generalTimerRef.current);
    generalTimerRef.current = window.setTimeout(() => setGeneralFeedback(null), 2200);
  }, []);

  const showLearningSaved = useCallback((lang: 'en' | 'bn') => {
    setLearningFeedback(lang === 'bn' ? 'সংরক্ষিত' : 'Saved');
    if (learningTimerRef.current) window.clearTimeout(learningTimerRef.current);
    learningTimerRef.current = window.setTimeout(() => setLearningFeedback(null), 2200);
  }, []);

  const setUiLanguage = useCallback((lang: 'en' | 'bn') => {
    setUiLanguageState(lang);
    try {
      window.localStorage.setItem(SETTINGS_UI_LANG_STORAGE_KEY, lang);
      setOverviewTick((n) => n + 1);
    } catch {
      // Ignore restricted storage errors
    }
  }, []);

  const handleGlobalLanguageChange = useCallback(
    (lang: 'en' | 'bn') => {
      setGlobalLanguageState(lang);
      setGlobalModuleLanguagePreference(lang);
      setUiLanguageState(lang);
      setOverviewTick((n) => n + 1);
      showGeneralSaved(lang);
    },
    [showGeneralSaved]
  );

  const handleOfflineModeChange = useCallback(
    async (enabled: boolean) => {
      const updated = await updateAppSettings(
        { offlineModeEnabled: enabled },
        DEFAULT_LOCAL_USER_ID
      );
      setAppSettings(updated);
      showGeneralSaved(uiLanguage);
    },
    [showGeneralSaved, uiLanguage]
  );

  const handleThemeChange = useCallback(
    (nextTheme: ThemePreference) => {
      setTheme(nextTheme);
      setOverviewTick((n) => n + 1);
      void updateAppSettings({ theme: nextTheme }, DEFAULT_LOCAL_USER_ID).then((updated) => {
        setAppSettings(updated);
      });
    },
    [setTheme]
  );

  const handleUpdateLearningSettings = useCallback(
    async (
      patch: Partial<
        Pick<
          AppSettings,
          | 'dailyGoalMinutes'
          | 'dailyNewWordsGoal'
          | 'dailyReviewGoal'
          | 'autoPlayAudio'
          | 'showPhonetics'
        >
      >
    ) => {
      const updated = await updateAppSettings(patch, DEFAULT_LOCAL_USER_ID);
      setAppSettings(updated);
      showLearningSaved(uiLanguage);
    },
    [showLearningSaved, uiLanguage]
  );

  const handleUpdateSpellingDefaults = useCallback(
    (patch: Partial<SpellingDefaultPrefsView>) => {
      updateSpellingDefaultPrefsView(patch);
      setSpellingDefaults(getSpellingDefaultPrefsView());
      setOverviewTick((n) => n + 1);
      showLearningSaved(uiLanguage);
    },
    [showLearningSaved, uiLanguage]
  );

  const handleReducedMotionChange = useCallback((enabled: boolean) => {
    setReducedMotionPreference(enabled);
    setAccessibility(getAccessibilityPreferences());
    setOverviewTick((n) => n + 1);
  }, []);

  const handleReadableScaleChange = useCallback((enabled: boolean) => {
    setReadableScalePreference(enabled);
    setAccessibility(getAccessibilityPreferences());
    setOverviewTick((n) => n + 1);
  }, []);

  const handleExportBackup = useCallback(async () => {
    const pkg = await exportCompleteOrvyBackup(DEFAULT_LOCAL_USER_ID);
    const dateSlug = new Date(pkg.exportedAt).toISOString().slice(0, 10);
    triggerJsonDownload(`orvy-backup-${dateSlug}.json`, pkg);
  }, []);

  const handleInspectBackupFile = useCallback((rawText: string): BackupInspectionSummary => {
    return inspectBackupFileText(rawText);
  }, []);

  const handleApplyBackupImport = useCallback(
    async (summary: BackupInspectionSummary, mode: 'merge' | 'replace') => {
      const result = await restoreOrvyBackup(summary.package, mode, DEFAULT_LOCAL_USER_ID);
      setGlobalLanguageState(getGlobalModuleLanguagePreference());
      setSpellingDefaults(getSpellingDefaultPrefsView());
      setAccessibility(getAccessibilityPreferences());
      setUiLanguageState(getInitialSettingsUiLang());
      setOverviewTick((n) => n + 1);
      return result;
    },
    []
  );

  const openResetModal = useCallback(() => {
    setResetError(null);
    setIsResetModalOpen(true);
  }, []);

  const closeResetModal = useCallback(() => {
    if (isResetting) return;
    setResetError(null);
    setIsResetModalOpen(false);
  }, [isResetting]);

  const confirmFullReset = useCallback(async (typedPhrase: string) => {
    setIsResetting(true);
    setResetError(null);
    try {
      const result = await performFullOrvyReset(typedPhrase, DEFAULT_LOCAL_USER_ID);
      setGlobalLanguageState('en');
      setUiLanguageState('en');
      setSpellingDefaults(getSpellingDefaultPrefsView());
      setAccessibility({ reducedMotion: false, readableScale: false });
      setOverviewTick((n) => n + 1);
      setResetSuccess(result);
      setIsResetModalOpen(false);
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'Failed to reset ORVY data.');
    } finally {
      setIsResetting(false);
    }
  }, []);

  const dismissResetSuccess = useCallback(() => {
    setResetSuccess(null);
  }, []);

  return {
    activeCategory,
    setActiveCategory,
    uiLanguage,
    isBn: uiLanguage === 'bn',
    setUiLanguage,
    globalLanguage,
    handleGlobalLanguageChange,
    appSettings,
    storageOverview,
    themePreference,
    resolvedTheme,
    handleThemeChange,
    handleOfflineModeChange,
    spellingDefaults,
    handleUpdateLearningSettings,
    handleUpdateSpellingDefaults,
    generalFeedback,
    learningFeedback,
    accessibility,
    handleReducedMotionChange,
    handleReadableScaleChange,
    handleExportBackup,
    handleInspectBackupFile,
    handleApplyBackupImport,
    isResetModalOpen,
    isResetting,
    resetError,
    resetSuccess,
    openResetModal,
    closeResetModal,
    confirmFullReset,
    dismissResetSuccess,
  };
}
