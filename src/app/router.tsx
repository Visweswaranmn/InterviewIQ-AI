import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { PageLoader } from '@/components/feedback/page-loader';
import { NotFoundPage } from '@/features/errors/pages/not-found-page';

// Route-level code splitting: each page ships in its own chunk and loads on demand.
const LandingPage = lazy(() =>
  import('@/features/landing/pages/landing-page').then((m) => ({
    default: m.LandingPage,
  })),
);

/** Wraps a lazily-loaded element in a Suspense boundary with a page fallback. */
function withSuspense(element: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: withSuspense(<LandingPage />),
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
