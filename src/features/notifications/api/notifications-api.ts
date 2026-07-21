import type { NotificationsResponse } from '@/types/notification';
import { apiFetch } from '@/services/api/http';

export const notificationsApi = {
  list(): Promise<NotificationsResponse> {
    return apiFetch<NotificationsResponse>('/notifications');
  },

  markRead(id: string): Promise<NotificationsResponse> {
    return apiFetch<NotificationsResponse>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  markAllRead(): Promise<NotificationsResponse> {
    return apiFetch<NotificationsResponse>('/notifications/read-all', {
      method: 'POST',
    });
  },
};
