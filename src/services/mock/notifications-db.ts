import type { AppNotification } from '@/types/notification';
import { idbDelete, idbGet, idbGetAll, idbPut, STORES } from './idb';

// Adds the owner; that field never gets sent to the client.
export interface StoredNotification extends AppNotification {
  userId: string;
}

export function toPublicNotification(n: StoredNotification): AppNotification {
  const { userId: _userId, ...rest } = n;
  return rest;
}

export const notificationsDb = {
  async listByUser(userId: string): Promise<StoredNotification[]> {
    const all = await idbGetAll<StoredNotification>(STORES.notifications);
    return all
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async save(notification: StoredNotification): Promise<StoredNotification> {
    await idbPut(STORES.notifications, notification);
    return notification;
  },

  // Mark a single notification read (only if it belongs to this user).
  async markRead(
    userId: string,
    id: string,
  ): Promise<StoredNotification | undefined> {
    const notification = await idbGet<StoredNotification>(STORES.notifications, id);
    if (!notification || notification.userId !== userId) return undefined;
    const updated: StoredNotification = { ...notification, read: true };
    await idbPut(STORES.notifications, updated);
    return updated;
  },

  // Mark all of a user's notifications read.
  async markAllRead(userId: string): Promise<StoredNotification[]> {
    const all = await this.listByUser(userId);
    const updated = all.map((n) => ({ ...n, read: true }));
    await Promise.all(updated.map((n) => idbPut(STORES.notifications, n)));
    return updated;
  },

  // Wipe a user's notifications — called during account deletion.
  async removeAllForUser(userId: string): Promise<void> {
    const all = await this.listByUser(userId);
    await Promise.all(all.map((n) => idbDelete(STORES.notifications, n.id)));
  },
};
