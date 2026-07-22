import { useEffect } from 'react';
import { useSettings } from '../hooks/use-settings';

/**
 * Applies account settings that need to take effect globally rather than just
 * on the Settings page — currently, the document's language attribute (real,
 * verifiable browser behavior that also drives assistive-tech pronunciation).
 * Mount once, high in the authenticated app tree.
 */
export function SettingsEffects() {
  const { data: settings } = useSettings();

  useEffect(() => {
    if (settings) document.documentElement.lang = settings.language;
  }, [settings]);

  return null;
}
