const STORAGE_PREFIX = 'orvy:';

export interface LocalPreferences {
  theme: 'system' | 'light' | 'dark';
  sidebarCollapsed: boolean;
  lastVisitedRoute: string;
}

const DEFAULT_PREFERENCES: LocalPreferences = {
  theme: 'light',
  sidebarCollapsed: false,
  lastVisitedRoute: '/',
};

function getStorageKey(key: keyof LocalPreferences): string {
  return `${STORAGE_PREFIX}${key}`;
}

function isValidPreferenceValue<K extends keyof LocalPreferences>(
  key: K,
  value: unknown
): value is LocalPreferences[K] {
  if (key === 'theme') {
    return value === 'system' || value === 'light' || value === 'dark';
  }
  if (key === 'sidebarCollapsed') {
    return typeof value === 'boolean';
  }
  if (key === 'lastVisitedRoute') {
    return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//');
  }
  return false;
}

export function getLocalPreference<K extends keyof LocalPreferences>(
  key: K
): LocalPreferences[K] {
  if (typeof window === 'undefined') {
    return DEFAULT_PREFERENCES[key];
  }

  try {
    const raw = window.localStorage.getItem(getStorageKey(key));
    if (raw === null) {
      return DEFAULT_PREFERENCES[key];
    }
    const parsed: unknown = JSON.parse(raw);
    return isValidPreferenceValue(key, parsed) ? parsed : DEFAULT_PREFERENCES[key];
  } catch {
    return DEFAULT_PREFERENCES[key];
  }
}

export function setLocalPreference<K extends keyof LocalPreferences>(
  key: K,
  value: LocalPreferences[K]
): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(getStorageKey(key), JSON.stringify(value));
  } catch {
    // Ignore quota or private-browsing storage errors.
  }
}

export function removeLocalPreference<K extends keyof LocalPreferences>(key: K): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(getStorageKey(key));
  } catch {
    // Ignore storage removal errors.
  }
}
