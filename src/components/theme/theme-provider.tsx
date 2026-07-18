import { useEffect } from 'react';
import { useThemeStore, type ResolvedTheme } from '@/store/theme-store';

const MEDIA_QUERY = '(prefers-color-scheme: dark)';

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia(MEDIA_QUERY).matches ? 'dark' : 'light';
}

/**
 * Bridges the theme preference in the Zustand store to the DOM. It resolves
 * `system` against the OS, toggles the `.dark` class on <html>, keeps the
 * browser UI (`color-scheme`) in sync, and reacts to OS changes live.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useThemeStore((state) => state.mode);
  const applyResolved = useThemeStore((state) => state.applyResolved);

  useEffect(() => {
    const resolved: ResolvedTheme = mode === 'system' ? getSystemTheme() : mode;
    const root = document.documentElement;

    root.classList.toggle('dark', resolved === 'dark');
    root.style.colorScheme = resolved;
    applyResolved(resolved);
  }, [mode, applyResolved]);

  // When following the system, respond to OS-level theme changes at runtime.
  useEffect(() => {
    if (mode !== 'system') return;

    const media = window.matchMedia(MEDIA_QUERY);
    const handleChange = () => {
      const resolved = getSystemTheme();
      document.documentElement.classList.toggle('dark', resolved === 'dark');
      document.documentElement.style.colorScheme = resolved;
      applyResolved(resolved);
    };

    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [mode, applyResolved]);

  return <>{children}</>;
}
