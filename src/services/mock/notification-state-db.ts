import { idbDelete, idbGet, idbPut, STORES } from './idb';
import { EMPTY_SYNC_STATE, type NotificationSyncState } from './notifications/sync';

interface StoredSyncState extends NotificationSyncState {
  userId: string;
}

export const notificationStateDb = {
  async getByUser(userId: string): Promise<NotificationSyncState> {
    const stored = await idbGet<StoredSyncState>(STORES.notificationState, userId);
    return stored ?? EMPTY_SYNC_STATE;
  },

  async save(userId: string, state: NotificationSyncState): Promise<void> {
    await idbPut<StoredSyncState>(STORES.notificationState, { userId, ...state });
  },

  remove(userId: string): Promise<undefined> {
    return idbDelete(STORES.notificationState, userId);
  },
};
