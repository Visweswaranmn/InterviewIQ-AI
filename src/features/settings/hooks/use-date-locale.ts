import { enUS } from 'date-fns/locale';
import { dateLocaleFor } from '@/lib/locale';
import { useSettings } from './use-settings';

/** The date-fns locale for the user's language setting (English until settings load). */
export function useDateLocale() {
  const { data: settings } = useSettings();
  return settings ? dateLocaleFor(settings.language) : enUS;
}
