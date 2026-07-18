import { handlers } from './handlers';

/**
 * Starts the MSW service worker that backs the entire app. Because the product
 * is intentionally frontend-only, the mock layer runs in every environment —
 * it *is* the backend — not just in development.
 */
export async function enableMocking(): Promise<void> {
  const { setupWorker } = await import('msw/browser');
  const worker = setupWorker(...handlers);

  await worker.start({
    // Don't spam the console for requests we don't mock (assets, fonts, …).
    onUnhandledRequest: 'bypass',
    quiet: true,
    serviceWorker: {
      // Respect a non-root deploy base (e.g. GitHub Pages project sites).
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },
  });
}
