import type { NotificationPreferences } from './notification';

/**
 * Languages the app can genuinely honor: they set `<html lang>` and switch the
 * date-fns locale used for relative/absolute date formatting app-wide. This is
 * intentionally not a claim of full UI translation — there's no i18n library
 * in the stack — just real, verifiable locale behavior.
 */
export type AppLanguage = 'en' | 'es' | 'fr' | 'de' | 'ja';

export const DEFAULT_LANGUAGE: AppLanguage = 'en';

/** Account-level settings, persisted server-side (unlike theme, which is a local UI preference). */
export interface UserSettings {
  language: AppLanguage;
  notificationPreferences: NotificationPreferences;
}

export type UpdateSettingsRequest = Partial<{
  language: AppLanguage;
  notificationPreferences: Partial<NotificationPreferences>;
}>;
