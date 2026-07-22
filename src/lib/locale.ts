import { de, enUS, es, fr, ja, type Locale } from 'date-fns/locale';
import type { AppLanguage } from '@/types/settings';

/** Display metadata for the languages the app genuinely supports. */
export const LANGUAGE_META: { value: AppLanguage; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'ja', label: '日本語' },
];

const DATE_FNS_LOCALES: Record<AppLanguage, Locale> = {
  en: enUS,
  es,
  fr,
  de,
  ja,
};

/** The date-fns locale object for a language, used by relative/absolute date formatting. */
export function dateLocaleFor(language: AppLanguage): Locale {
  return DATE_FNS_LOCALES[language];
}
