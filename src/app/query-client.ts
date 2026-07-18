import { QueryClient } from '@tanstack/react-query';

/**
 * Shared TanStack Query client. Defaults are tuned for a data app where most
 * reads tolerate short staleness and we don't want a refetch storm on every
 * window focus.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
