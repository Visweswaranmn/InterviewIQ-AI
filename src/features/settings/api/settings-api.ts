import type { UpdateSettingsRequest, UserSettings } from '@/types/settings';
import { apiFetch } from '@/services/api/http';

export const settingsApi = {
  get(): Promise<UserSettings> {
    return apiFetch<UserSettings>('/settings');
  },

  update(patch: UpdateSettingsRequest): Promise<UserSettings> {
    return apiFetch<UserSettings>('/settings', { method: 'PATCH', body: patch });
  },

  /** Permanently deletes the account and every record it owns. Irreversible. */
  deleteAccount(): Promise<void> {
    return apiFetch<void>('/account', { method: 'DELETE' });
  },
};
