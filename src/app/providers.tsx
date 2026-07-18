import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/app/query-client';
import { ThemeProvider } from '@/components/theme/theme-provider';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { useSessionSync } from '@/features/auth/hooks/use-session-sync';

/** Revalidates the persisted session once the query client is available. */
function SessionSync() {
  useSessionSync();
  return null;
}

/**
 * Composes the app-wide context providers in a single place. Order matters:
 * the error boundary sits outermost so it can catch failures from any provider
 * or route below it.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <SessionSync />
          {children}
          <Toaster />
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
