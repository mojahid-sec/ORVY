import type { AppSettings } from '@/src/types/index.ts';

export const DATABASE_NAME = 'OrvyDB';
export const DATABASE_VERSION = 10;
export const DEFAULT_LOCAL_USER_ID = 'local-user';
export const IMPORT_CHUNK_SIZE = 250;
export const DEFAULT_PAGE_SIZE = 25;

export function createDefaultAppSettings(
  userId: string = DEFAULT_LOCAL_USER_ID
): AppSettings {
  return {
    id: `settings_${userId}`,
    userId,
    theme: 'system',
    preferredAccent: 'us',
    preferredVoiceURI: null,
    preferredVoiceName: null,
    speechRate: 0.85,
    dailyGoalMinutes: 20,
    dailyNewWordsGoal: 10,
    dailyReviewGoal: 25,
    autoPlayAudio: false,
    showPhonetics: true,
    offlineModeEnabled: true,
    updatedAt: Date.now(),
  };
}
