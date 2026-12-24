import { createDefaultAppSettings, db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import type { AppSettings } from '@/src/types/index.ts';

export async function getAppSettings(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<AppSettings> {
  const existing = await db.settings.where('userId').equals(userId).first();
  if (existing) {
    return existing;
  }

  const defaults = createDefaultAppSettings(userId);
  await db.settings.put(defaults);
  return defaults;
}

export async function updateAppSettings(
  patch: Partial<Omit<AppSettings, 'id' | 'userId'>>,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<AppSettings> {
  const current = await getAppSettings(userId);
  const updated: AppSettings = {
    ...current,
    ...patch,
    updatedAt: Date.now(),
  };

  await db.settings.put(updated);
  return updated;
}
