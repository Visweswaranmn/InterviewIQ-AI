import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { isApiError } from '@/services/api/errors';
import { authApi } from '../api/auth-api';
import { useAuthStore } from '../store/auth-store';

/**
 * On boot (and whenever a token exists), revalidate the stored session against
 * the backend. A fresh user record keeps the UI in sync across devices/tabs;
 * a 401 means the token is no longer valid, so we sign the user out.
 */
export function useSessionSync(): void {
  const token = useAuthStore((s) => s.token);
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);

  const { data, error } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.me,
    enabled: Boolean(token),
    staleTime: 60_000,
    retry: false,
  });

  useEffect(() => {
    if (data) setUser(data);
  }, [data, setUser]);

  useEffect(() => {
    if (isApiError(error) && error.status === 401) clearSession();
  }, [error, clearSession]);
}
