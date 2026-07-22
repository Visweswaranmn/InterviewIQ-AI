import { http, HttpResponse } from 'msw';
import type { NotificationsResponse } from '@/types/notification';
import { createId } from '@/lib/utils';
import { buildAnalyticsSummary } from '../analytics/build-summary';
import { loadAnalyticsInputs } from '../analytics/load-inputs';
import { syncNotifications } from '../notifications/sync';
import {
  notificationsDb,
  toPublicNotification,
  type StoredNotification,
} from '../notifications-db';
import { notificationStateDb } from '../notification-state-db';
import { settingsDb } from '../settings-db';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

/** Run the deterministic generator, persist any new notifications, and return the full list. */
async function syncAndList(userId: string): Promise<NotificationsResponse> {
  const inputs = await loadAnalyticsInputs(userId);
  const now = new Date();
  const summary = buildAnalyticsSummary({ ...inputs, now });
  const [state, settings] = await Promise.all([
    notificationStateDb.getByUser(userId),
    settingsDb.getByUser(userId),
  ]);

  const { created, nextState } = syncNotifications(
    {
      achievements: summary.achievements,
      planId: inputs.plan?.id ?? null,
      planCreatedAt: inputs.plan?.createdAt ?? null,
      planCompletionRate: summary.stats.planCompletionRate,
      interviews: inputs.interviews,
      now,
      preferences: settings.notificationPreferences,
    },
    state,
  );

  for (const notification of created) {
    const stored: StoredNotification = {
      ...notification,
      id: createId('notif'),
      userId,
      createdAt: now.toISOString(),
      read: false,
    };
    await notificationsDb.save(stored);
  }
  await notificationStateDb.save(userId, nextState);

  const items = await notificationsDb.listByUser(userId);
  return {
    items: items.map(toPublicNotification),
    unreadCount: items.filter((n) => !n.read).length,
  };
}

export const notificationHandlers = [
  http.get(url('/notifications'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    return HttpResponse.json(await syncAndList(userId));
  }),

  http.patch(url('/notifications/:id/read'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const id = params.id;
    if (typeof id !== 'string') {
      return errorResponse(400, 'bad_request', 'Invalid notification id.');
    }
    const updated = await notificationsDb.markRead(userId, id);
    if (!updated) {
      return errorResponse(404, 'not_found', 'Notification not found.');
    }
    const items = await notificationsDb.listByUser(userId);
    return HttpResponse.json<NotificationsResponse>({
      items: items.map(toPublicNotification),
      unreadCount: items.filter((n) => !n.read).length,
    });
  }),

  http.post(url('/notifications/read-all'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    await notificationsDb.markAllRead(userId);
    const items = await notificationsDb.listByUser(userId);
    return HttpResponse.json<NotificationsResponse>({
      items: items.map(toPublicNotification),
      unreadCount: 0,
    });
  }),
];
