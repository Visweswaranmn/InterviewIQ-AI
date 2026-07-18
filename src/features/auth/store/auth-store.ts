import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/user';
import type { AuthResponse } from '@/types/auth';
import { registerAuthTokenGetter } from '@/services/api/http';
import { decodeJwt } from '@/services/mock/jwt';

interface AuthState {
  user: User | null;
  token: string | null;
  expiresAt: number | null;
  /** True until the initial session-restore check completes. */
  isHydrating: boolean;

  setSession: (session: AuthResponse) => void;
  setUser: (user: User) => void;
  clearSession: () => void;
  setHydrated: () => void;
  /** Whether a non-expired token is present. */
  isAuthenticated: () => boolean;
}

const STORAGE_KEY = 'interviewiq-auth';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      expiresAt: null,
      isHydrating: true,

      setSession: ({ user, token, expiresAt }) =>
        set({ user, token, expiresAt }),
      setUser: (user) => set({ user }),
      clearSession: () => set({ user: null, token: null, expiresAt: null }),
      setHydrated: () => set({ isHydrating: false }),

      isAuthenticated: () => {
        const { token } = get();
        if (!token) return false;
        const payload = decodeJwt(token);
        return Boolean(payload && payload.exp * 1000 > Date.now());
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        expiresAt: state.expiresAt,
      }),
      // After rehydrating from storage, drop any session whose token has expired.
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (state.token && !state.isAuthenticated()) {
          state.clearSession();
        }
        state.setHydrated();
      },
    },
  ),
);

// The HTTP client pulls the bearer token from here without importing the store
// type directly, keeping the services layer independent of features.
registerAuthTokenGetter(() => useAuthStore.getState().token);
