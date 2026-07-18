import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { PageLoader } from '@/components/feedback/page-loader';
import { useAuthHydrating, useIsAuthenticated } from '../hooks/use-auth';

/**
 * Guards the authenticated area. While the persisted session is rehydrating we
 * hold with a loader (so a valid user isn't briefly bounced to login), then
 * either render the nested routes or redirect to login — preserving the
 * originally-requested location so we can return there after sign-in.
 */
export function ProtectedRoute() {
  const isAuthenticated = useIsAuthenticated();
  const isHydrating = useAuthHydrating();
  const location = useLocation();

  if (isHydrating) return <PageLoader label="Restoring your session…" />;

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />;
  }

  return <Outlet />;
}
