import { useAuthStore } from '../store/auth-store';

/**
 * Convenience selectors for auth state. Components read exactly what they need,
 * so unrelated auth changes don't trigger extra re-renders.
 */
export function useCurrentUser() {
  return useAuthStore((state) => state.user);
}

export function useIsAuthenticated() {
  // Subscribe to token so this recomputes when the session changes.
  return useAuthStore((state) =>
    Boolean(state.token) && state.isAuthenticated(),
  );
}

export function useAuthHydrating() {
  return useAuthStore((state) => state.isHydrating);
}
