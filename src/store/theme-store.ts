import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode; // what the user picked, "system" included
  resolved: ResolvedTheme; // the actual theme on the document right now
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
  // internal — the provider calls this when the OS preference flips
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
