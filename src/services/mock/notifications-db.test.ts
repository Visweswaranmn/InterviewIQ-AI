import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { createId } from '@/lib/utils';
import {
  notificationsDb,
  toPublicNotification,
  type StoredNotification,
} from './notifications-db';

function makeNotification(
  userId: string,
  overrides: Partial<StoredNotification> = {},
): StoredNotification {
  return {
    id: createId('notif'),
    userId,
    type: 'achievement_unlocked',
    title: 'Achievement unlocked',
    message: 'Nice work.',
    href: '/app',
    createdAt: new Date().toISOString(),
    read: false,
    ...overrides,
  };
}

describe('notificationsDb', () => {
  it('saves and lists notifications per user, newest first', async () => {
    const userId = createId('usr');
    await notificationsDb.save(
      makeNotification(userId, { createdAt: '2026-07-01T00:00:00Z' }),
    );
    await notificationsDb.save(
      makeNotification(userId, { createdAt: '2026-07-10T00:00:00Z' }),
    );
    await notificationsDb.save(makeNotification(createId('usr')));

    const list = await notificationsDb.listByUser(userId);
    expect(list).toHaveLength(2);
    expect(list[0]?.createdAt).toBe('2026-07-10T00:00:00Z');
  });

  it('marks a single notification read, scoped to its owner', async () => {
    const userId = createId('usr');
    const notification = makeNotification(userId);
    await notificationsDb.save(notification);

    const updated = await notificationsDb.markRead(userId, notification.id);
    expect(updated?.read).toBe(true);

    const otherUserAttempt = await notificationsDb.markRead(
      createId('usr'),
      notification.id,
    );
    expect(otherUserAttempt).toBeUndefined();
  });

  it('marks every notification read for a user', async () => {
    const userId = createId('usr');
    await notificationsDb.save(makeNotification(userId));
    await notificationsDb.save(makeNotification(userId));

    await notificationsDb.markAllRead(userId);
    const list = await notificationsDb.listByUser(userId);
    expect(list.every((n) => n.read)).toBe(true);
  });

  it('omits userId from public notifications', () => {
    const userId = createId('usr');
    expect('userId' in toPublicNotification(makeNotification(userId))).toBe(false);
  });

  it('removes every notification for a user, leaving others untouched', async () => {
    const userId = createId('usr');
    const otherUserId = createId('usr');
    await notificationsDb.save(makeNotification(userId));
    await notificationsDb.save(makeNotification(userId));
    await notificationsDb.save(makeNotification(otherUserId));

    await notificationsDb.removeAllForUser(userId);

    expect(await notificationsDb.listByUser(userId)).toHaveLength(0);
    expect(await notificationsDb.listByUser(otherUserId)).toHaveLength(1);
  });
});
