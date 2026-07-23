import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/app/query-client';
import { ThemeProvider } from '@/components/theme/theme-provider';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { useSessionSync } from '@/features/auth/hooks/use-session-sync';

// Revalidates the stored session once the query client exists.
function SessionSync() {
  useSessionSync();
  return null;
}

// All the app-wide providers in one place. The nesting order matters — the
// error boundary is outermost so it catches anything thrown by a provider or
// route underneath it.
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
