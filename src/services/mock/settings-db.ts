import { DEFAULT_NOTIFICATION_PREFERENCES } from '@/types/notification';
import { DEFAULT_LANGUAGE, type UserSettings } from '@/types/settings';
import { idbDelete, idbGet, idbPut, STORES } from './idb';

interface StoredSettings extends UserSettings {
  userId: string;
}

export const DEFAULT_SETTINGS: UserSettings = {
  language: DEFAULT_LANGUAGE,
  notificationPreferences: DEFAULT_NOTIFICATION_PREFERENCES,
};

export const settingsDb = {
  async getByUser(userId: string): Promise<UserSettings> {
    const stored = await idbGet<StoredSettings>(STORES.settings, userId);
    return stored ?? DEFAULT_SETTINGS;
  },

  async save(userId: string, settings: UserSettings): Promise<UserSettings> {
    await idbPut<StoredSettings>(STORES.settings, { userId, ...settings });
    return settings;
  },

  remove(userId: string): Promise<undefined> {
    return idbDelete(STORES.settings, userId);
  },
};
