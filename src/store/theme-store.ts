import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeState {
  /** User's chosen preference, including "follow the OS". */
  mode: ThemeMode;
  /** The concrete theme currently applied to the document. */
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
  /** Internal: called by the provider when the OS preference changes. */
  applyResolved: (resolved: ResolvedTheme) => void;
}

const STORAGE_KEY = 'interviewiq-theme';

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'system',
      resolved: 'light',
      setMode: (mode) => set({ mode }),
      toggle: () => set({ mode: get().resolved === 'dark' ? 'light' : 'dark' }),
      applyResolved: (resolved) => set({ resolved }),
    }),
    {
      name: STORAGE_KEY,
      // `resolved` is derived from `mode` + OS, so only persist the preference.
      partialize: (state) => ({ mode: state.mode }),
    },
  ),
);
