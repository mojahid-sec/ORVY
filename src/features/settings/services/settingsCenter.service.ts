import {
  createDefaultAppSettings,
  db,
  DEFAULT_LOCAL_USER_ID,
} from '@/src/database/index.ts';
import { ensureDailyCourseInitialized } from '@/src/features/daily-course/services/dailyCourse.service.ts';
import {
  exportUserData,
  importUserData,
  speechPronunciationController,
} from '@/src/services/index.ts';
import type {
  DailyCourseDayProgress,
  SpellingFilterState,
  UserDataExportPackage,
} from '@/src/types/index.ts';
import { validateUserDataExportPackage } from '@/src/utils/index.ts';

export const RESET_ORVY_PHRASE = 'RESET ORVY' as const;

export const REDUCED_MOTION_STORAGE_KEY = 'orvy:reducedMotion';
export const READABLE_SCALE_STORAGE_KEY = 'orvy:readableScale';
export const SETTINGS_UI_LANG_STORAGE_KEY = 'orvy:settingsUiLanguage';
export const GLOBAL_UI_LANG_STORAGE_KEY = 'orvy:globalUiLanguage';
export const SPELLING_PREFS_STORAGE_KEY = 'orvy:spellingPrefs';

export const MODULE_UI_LANGUAGE_KEYS: readonly string[] = [
  'orvy:grammarUiLanguage',
  'orvy:spellingUiLanguage',
  'orvy:sentenceBuildingUiLanguage',
  'orvy:technicalUiLang',
  'orvy:gamesUiLanguage',
  'orvy:revisionUiLanguage',
  'orvy:notebookUiLanguage',
  'orvy:progressUiLanguage',
  SETTINGS_UI_LANG_STORAGE_KEY,
  GLOBAL_UI_LANG_STORAGE_KEY,
];

/**
 * Explicit allowlist of ORVY-owned personal preference & UI state keys.
 * Built-in dataset seeding checkpoints ('orvy_oxford3000_sync_v1', 'orvy_technical_english_seed_v2')
 * and any unrelated third-party browser storage keys are intentionally EXCLUDED.
 */
export const ORVY_PERSONAL_LOCAL_STORAGE_KEYS: readonly string[] = [
  'orvy:theme',
  'orvy:sidebarCollapsed',
  'orvy:lastVisitedRoute',
  'orvy_sidebar_collapsed',
  'orvy:preferredAccent',
  'orvy:preferredVoiceURI',
  'orvy:preferredVoiceName',
  'orvy:speechRate',
  SPELLING_PREFS_STORAGE_KEY,
  REDUCED_MOTION_STORAGE_KEY,
  READABLE_SCALE_STORAGE_KEY,
  ...MODULE_UI_LANGUAGE_KEYS,
];

export const ORVY_PROTECTED_DATASET_CHECKPOINT_KEYS: readonly string[] = [
  'orvy_oxford3000_sync_v1',
  'orvy_technical_english_seed_v2',
];

export const ORVY_PERSONAL_DB_TABLES = [
  'dailyCourseProgress',
  'legacyDailyCourseProgress',
  'favorites',
  'userProgress',
  'mistakes',
  'notebook',
  'revision',
  'practiceHistory',
  'settings',
  'dailyActivities',
  'moduleAccess',
  'recentWords',
  'readingProgress',
  'readingWritingEntries',
  'listeningProgress',
] as const;

export const ORVY_PROTECTED_DATASET_TABLES = [
  'words',
  'meanings',
  'examples',
  'wordForms',
  'categories',
  'readingPassages',
  'listeningExercises',
  'sentenceExercises',
] as const;

export interface SettingsStorageOverview {
  personalCounts: {
    dailyCourseDays: number;
    userProgress: number;
    practiceHistory: number;
    favorites: number;
    mistakes: number;
    revision: number;
    notebook: number;
    dailyActivities: number;
    otherPersonal: number;
    totalPersonalRecords: number;
  };
  protectedCounts: {
    words: number;
    categories: number;
    sentenceExercises: number;
  };
  localStorageKeyCount: number;
  storageQuotaBytes: number | null;
  storageUsageBytes: number | null;
}

export interface BackupInspectionSummary {
  package: UserDataExportPackage;
  totalRecords: number;
  counts: {
    dailyCourseDays: number;
    userProgress: number;
    practiceHistory: number;
    favorites: number;
    mistakes: number;
    revision: number;
    notebook: number;
    dailyActivities: number;
    settings: number;
  };
}

export interface FullResetResult {
  ok: true;
  deletedPersonalRecords: number;
  removedLocalStorageKeys: string[];
  day1Unlocked: boolean;
  protectedWordsRemaining: number;
}

let activeResetInFlight = false;

export function getAccessibilityPreferences(): {
  reducedMotion: boolean;
  readableScale: boolean;
} {
  if (typeof window === 'undefined') {
    return { reducedMotion: false, readableScale: false };
  }
  try {
    return {
      reducedMotion: window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY) === 'true',
      readableScale: window.localStorage.getItem(READABLE_SCALE_STORAGE_KEY) === 'true',
    };
  } catch {
    return { reducedMotion: false, readableScale: false };
  }
}

export function applyAccessibilityClassesToDocument(prefs: {
  reducedMotion: boolean;
  readableScale: boolean;
}): void {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  root.classList.toggle('orvy-reduced-motion', prefs.reducedMotion);
  root.classList.toggle('orvy-readable-scale', prefs.readableScale);
}

export function hydrateAccessibilityPreferences(): void {
  applyAccessibilityClassesToDocument(getAccessibilityPreferences());
}

export function setReducedMotionPreference(enabled: boolean): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore quota errors
    }
  }
  const current = getAccessibilityPreferences();
  applyAccessibilityClassesToDocument({
    reducedMotion: enabled,
    readableScale: current.readableScale,
  });
}

export function setReadableScalePreference(enabled: boolean): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(READABLE_SCALE_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore quota errors
    }
  }
  const current = getAccessibilityPreferences();
  applyAccessibilityClassesToDocument({
    reducedMotion: current.reducedMotion,
    readableScale: enabled,
  });
}

export function getGlobalModuleLanguagePreference(): 'en' | 'bn' {
  if (typeof window === 'undefined') return 'en';
  try {
    return window.localStorage.getItem(GLOBAL_UI_LANG_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function setGlobalModuleLanguagePreference(lang: 'en' | 'bn'): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of MODULE_UI_LANGUAGE_KEYS) {
      window.localStorage.setItem(key, lang);
    }
  } catch {
    // Ignore storage errors
  }
}

export interface SpellingDefaultPrefsView {
  difficulty: SpellingFilterState['difficulty'];
  sessionSize: SpellingFilterState['sessionSize'];
}

export function getSpellingDefaultPrefsView(): SpellingDefaultPrefsView {
  const fallback: SpellingDefaultPrefsView = { difficulty: 'all', sessionSize: 10 };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(SPELLING_PREFS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SpellingFilterState> | null;
    if (!parsed || typeof parsed !== 'object') return fallback;
    const validDifficulties: readonly SpellingFilterState['difficulty'][] = [
      'all',
      'beginner',
      'elementary',
      'intermediate',
      'upper_intermediate',
      'advanced',
    ];
    const validSizes: readonly SpellingFilterState['sessionSize'][] = [10, 20, 30, 50];
    return {
      difficulty:
        parsed.difficulty && validDifficulties.includes(parsed.difficulty)
          ? parsed.difficulty
          : 'all',
      sessionSize:
        parsed.sessionSize && validSizes.includes(parsed.sessionSize)
          ? parsed.sessionSize
          : 10,
    };
  } catch {
    return fallback;
  }
}

export function updateSpellingDefaultPrefsView(patch: Partial<SpellingDefaultPrefsView>): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(SPELLING_PREFS_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    const existing: Record<string, unknown> =
      parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    const next = {
      mode: existing.mode ?? 'meaning_to_spelling',
      sessionSize: patch.sessionSize ?? existing.sessionSize ?? 10,
      practiceScope: existing.practiceScope ?? 'all',
      challengeMinutes: existing.challengeMinutes ?? 0,
      categoryId: existing.categoryId ?? 'all',
      difficulty: patch.difficulty ?? existing.difficulty ?? 'all',
      partOfSpeech: existing.partOfSpeech ?? 'all',
      oxfordOnly: existing.oxfordOnly ?? false,
    };
    window.localStorage.setItem(SPELLING_PREFS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export async function getSettingsStorageOverview(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SettingsStorageOverview> {
  const [
    dailyCourseDays,
    legacyCourseDays,
    userProgress,
    practiceHistory,
    favorites,
    mistakes,
    revision,
    notebook,
    dailyActivities,
    moduleAccess,
    recentWords,
    wordsCount,
    categoriesCount,
    sentenceCount,
  ] = await Promise.all([
    db.dailyCourseProgress.where('userId').equals(userId).count(),
    db.legacyDailyCourseProgress.where('userId').equals(userId).count(),
    db.userProgress.where('userId').equals(userId).count(),
    db.practiceHistory.where('userId').equals(userId).count(),
    db.favorites.where('userId').equals(userId).count(),
    db.mistakes.where('userId').equals(userId).count(),
    db.revision.where('userId').equals(userId).count(),
    db.notebook.where('userId').equals(userId).count(),
    db.dailyActivities.where('userId').equals(userId).count(),
    db.moduleAccess.where('userId').equals(userId).count(),
    db.recentWords.where('userId').equals(userId).count(),
    db.words.count(),
    db.categories.count(),
    db.sentenceExercises.count(),
  ]);

  const otherPersonal = legacyCourseDays + moduleAccess + recentWords;
  const totalPersonalRecords =
    dailyCourseDays +
    userProgress +
    practiceHistory +
    favorites +
    mistakes +
    revision +
    notebook +
    dailyActivities +
    otherPersonal;

  let localStorageKeyCount = 0;
  if (typeof window !== 'undefined') {
    try {
      localStorageKeyCount = ORVY_PERSONAL_LOCAL_STORAGE_KEYS.filter(
        (key) => window.localStorage.getItem(key) !== null
      ).length;
    } catch {
      localStorageKeyCount = 0;
    }
  }

  let storageQuotaBytes: number | null = null;
  let storageUsageBytes: number | null = null;
  if (
    typeof navigator !== 'undefined' &&
    navigator.storage &&
    typeof navigator.storage.estimate === 'function'
  ) {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.quota === 'number') storageQuotaBytes = est.quota;
      if (typeof est.usage === 'number') storageUsageBytes = est.usage;
    } catch {
      // Optional browser API
    }
  }

  return {
    personalCounts: {
      dailyCourseDays,
      userProgress,
      practiceHistory,
      favorites,
      mistakes,
      revision,
      notebook,
      dailyActivities,
      otherPersonal,
      totalPersonalRecords,
    },
    protectedCounts: {
      words: wordsCount,
      categories: categoriesCount,
      sentenceExercises: sentenceCount,
    },
    localStorageKeyCount,
    storageQuotaBytes,
    storageUsageBytes,
  };
}

export async function exportCompleteOrvyBackup(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<UserDataExportPackage> {
  const pkg = await exportUserData(userId);
  const orvyPreferences: Record<string, string> = {};

  if (typeof window !== 'undefined') {
    try {
      for (const key of ORVY_PERSONAL_LOCAL_STORAGE_KEYS) {
        const val = window.localStorage.getItem(key);
        if (val !== null) {
          orvyPreferences[key] = val;
        }
      }
    } catch {
      // Ignore restricted storage reads
    }
  }

  return {
    ...pkg,
    orvyPreferences,
  };
}

export function inspectBackupFileText(rawJsonText: string): BackupInspectionSummary {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch {
    throw new Error('Selected file is not valid JSON.');
  }

  if (!validateUserDataExportPackage(parsed)) {
    throw new Error(
      'Invalid ORVY backup file. Missing required personal data fields or unsupported schema version.'
    );
  }

  const dailyCourseDays = parsed.dailyCourseProgress?.length ?? 0;
  const userProgress = parsed.userProgress.length;
  const practiceHistory = parsed.practiceHistory.length;
  const favorites = parsed.favorites.length;
  const mistakes = parsed.mistakes.length;
  const revision = parsed.revision.length;
  const notebook = parsed.notebook.length;
  const dailyActivities = parsed.dailyActivities?.length ?? 0;
  const settings = parsed.settings.length;

  const totalRecords =
    dailyCourseDays +
    userProgress +
    practiceHistory +
    favorites +
    mistakes +
    revision +
    notebook +
    dailyActivities +
    settings +
    (parsed.moduleAccess?.length ?? 0) +
    (parsed.recentWords?.length ?? 0) +
    (parsed.legacyDailyCourseProgress?.length ?? 0);

  return {
    package: parsed,
    totalRecords,
    counts: {
      dailyCourseDays,
      userProgress,
      practiceHistory,
      favorites,
      mistakes,
      revision,
      notebook,
      dailyActivities,
      settings,
    },
  };
}

export async function restoreOrvyBackup(
  pkg: UserDataExportPackage,
  mode: 'merge' | 'replace',
  targetUserId: string = DEFAULT_LOCAL_USER_ID
): Promise<{ importedRecords: number; skippedExisting: number }> {
  const result = await importUserData(pkg, { mode, targetUserId });

  if (pkg.orvyPreferences && typeof window !== 'undefined') {
    const allowedSet = new Set(ORVY_PERSONAL_LOCAL_STORAGE_KEYS);
    try {
      for (const [key, val] of Object.entries(pkg.orvyPreferences)) {
        if (!allowedSet.has(key) || typeof val !== 'string' || val.length > 2048) continue;
        if (key === 'orvy:theme') {
          try {
            const parsedTheme: unknown = JSON.parse(val);
            if (
              parsedTheme !== 'light' &&
              parsedTheme !== 'dark' &&
              parsedTheme !== 'system'
            ) {
              continue;
            }
          } catch {
            continue;
          }
        }
        if (mode === 'replace' || window.localStorage.getItem(key) === null) {
          window.localStorage.setItem(key, val);
        }
      }
      hydrateAccessibilityPreferences();
      window.dispatchEvent(new CustomEvent('orvy:theme-change'));
    } catch {
      // Ignore restricted storage errors
    }
  }

  await speechPronunciationController.hydratePreferencesFromSettings(targetUserId);
  return result;
}

/**
 * Safely clears ALL ORVY-owned personal learning data & preferences while
 * preserving built-in datasets (words, meanings, examples, categories,
 * sentenceExercises, reading/listening built-in tables, schema/migrations)
 * and unrelated browser storage.
 */
export async function performFullOrvyReset(
  confirmationText: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<FullResetResult> {
  if (confirmationText.trim() !== RESET_ORVY_PHRASE) {
    throw new Error(`Confirmation phrase must match "${RESET_ORVY_PHRASE}" exactly.`);
  }

  if (typeof userId !== 'string' || userId.trim().length === 0) {
    throw new Error('Invalid user identifier for reset operation.');
  }

  if (activeResetInFlight) {
    throw new Error('A reset operation is already in progress.');
  }

  activeResetInFlight = true;
  try {
    let deletedPersonalRecords = 0;

    await db.transaction(
      'rw',
      [
        db.dailyCourseProgress,
        db.legacyDailyCourseProgress,
        db.favorites,
        db.userProgress,
        db.mistakes,
        db.notebook,
        db.revision,
        db.practiceHistory,
        db.settings,
        db.dailyActivities,
        db.moduleAccess,
        db.recentWords,
        db.readingProgress,
        db.readingWritingEntries,
        db.listeningProgress,
      ],
      async () => {
        const counts = await Promise.all([
          db.dailyCourseProgress.where('userId').equals(userId).delete(),
          db.legacyDailyCourseProgress.where('userId').equals(userId).delete(),
          db.favorites.where('userId').equals(userId).delete(),
          db.userProgress.where('userId').equals(userId).delete(),
          db.mistakes.where('userId').equals(userId).delete(),
          db.notebook.where('userId').equals(userId).delete(),
          db.revision.where('userId').equals(userId).delete(),
          db.practiceHistory.where('userId').equals(userId).delete(),
          db.settings.where('userId').equals(userId).delete(),
          db.dailyActivities.where('userId').equals(userId).delete(),
          db.moduleAccess.where('userId').equals(userId).delete(),
          db.recentWords.where('userId').equals(userId).delete(),
          db.readingProgress.where('userId').equals(userId).delete(),
          db.readingWritingEntries.where('userId').equals(userId).delete(),
          db.listeningProgress.where('userId').equals(userId).delete(),
        ]);

        deletedPersonalRecords = counts.reduce((sum, n) => sum + n, 0);

        // Restore clean default settings & fresh Day 1 unlocked state atomically
        const freshSettings = createDefaultAppSettings(userId);
        await db.settings.put(freshSettings);

        const freshDay1: DailyCourseDayProgress = {
          id: `daily_course_${userId}_day_1`,
          userId,
          dayNumber: 1,
          status: 'unlocked',
          exerciseStates: {},
          updatedAt: Date.now(),
          syncStatus: 'local',
        };
        await db.dailyCourseProgress.put(freshDay1);
      }
    );

    // Ensure Daily Course invariants cleanly initialized
    await ensureDailyCourseInitialized(userId);

    const removedLocalStorageKeys: string[] = [];
    if (typeof window !== 'undefined') {
      try {
        for (const key of ORVY_PERSONAL_LOCAL_STORAGE_KEYS) {
          if (window.localStorage.getItem(key) !== null) {
            window.localStorage.removeItem(key);
            removedLocalStorageKeys.push(key);
          }
        }
      } catch {
        // Ignore restricted storage errors after database reset completes.
      }
      applyAccessibilityClassesToDocument({
        reducedMotion: false,
        readableScale: false,
      });
      window.dispatchEvent(new CustomEvent('orvy:theme-change', { detail: 'light' }));
    }

    await speechPronunciationController.resetToDefaultVoice(userId);

    const day1Record = await db.dailyCourseProgress
      .where('[userId+dayNumber]')
      .equals([userId, 1])
      .first();
    const protectedWordsRemaining = await db.words.count();

    return {
      ok: true,
      deletedPersonalRecords,
      removedLocalStorageKeys,
      day1Unlocked: day1Record?.status === 'unlocked',
      protectedWordsRemaining,
    };
  } finally {
    activeResetInFlight = false;
  }
}
