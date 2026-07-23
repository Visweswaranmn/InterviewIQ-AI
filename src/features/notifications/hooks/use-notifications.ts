import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NotificationsResponse } from '@/types/notification';
import type { ApiError } from '@/services/api/errors';
import { notificationsApi } from '../api/notifications-api';

// Exported so mutations elsewhere (finishing an interview, completing a plan)
// can invalidate this and pop new notifications right away rather than waiting
// out the poll interval.
export const notificationsKey = ['notifications'] as const;

const POLL_INTERVAL_MS = 60_000;

// Polled, not pushed — there's no real push channel behind a mock backend, so
// polling while the bell is mounted (which is the whole authenticated session)
// is the honest stand-in.
export function useNotifications() {
  return useQuery({
    queryKey: notificationsKey,
    queryFn: notificationsApi.list,
    refetchInterval: POLL_INTERVAL_MS,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation<
    NotificationsResponse,
    ApiError,
    string,
    { previous: NotificationsResponse | undefined }
  >({
    mutationFn: (id) => notificationsApi.markRead(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationsKey });
      const previous =
        queryClient.getQueryData<NotificationsResponse>(notificationsKey);
      if (previous) {
        const items = previous.items.map((n) =>
          n.id === id ? { ...n, read: true } : n,
        );
        queryClient.setQueryData<NotificationsResponse>(notificationsKey, {
          items,
          unreadCount: items.filter((n) => !n.read).length,
        });
      }
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context) queryClient.setQueryData(notificationsKey, context.previous);
    },
    onSuccess: (data) => queryClient.setQueryData(notificationsKey, data),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation<
    NotificationsResponse,
    ApiError,
    void,
    { previous: NotificationsResponse | undefined }
  >({
    mutationFn: () => notificationsApi.markAllRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationsKey });
      const previous =
        queryClient.getQueryData<NotificationsResponse>(notificationsKey);
      if (previous) {
        queryClient.setQueryData<NotificationsResponse>(notificationsKey, {
          items: previous.items.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        });
      }
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context) queryClient.setQueryData(notificationsKey, context.previous);
    },
    onSuccess: (data) => queryClient.setQueryData(notificationsKey, data),
  });
}
