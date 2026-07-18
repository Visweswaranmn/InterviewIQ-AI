import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { useAuthHydrating, useIsAuthenticated } from '../hooks/use-auth';

interface LocationState {
  from?: { pathname: string };
}

/**
 * Wraps auth screens (login, register, …). Signed-in users are redirected to
 * the app — back to where they were headed if they were bounced here by the
 * protected-route guard.
 */
export function PublicOnlyRoute() {
  const isAuthenticated = useIsAuthenticated();
  const isHydrating = useAuthHydrating();
  const location = useLocation();

  if (isHydrating) return null;

  if (isAuthenticated) {
    const state = location.state as LocationState | null;
    return <Navigate to={state?.from?.pathname ?? ROUTES.dashboard} replace />;
  }

  return <Outlet />;
}
