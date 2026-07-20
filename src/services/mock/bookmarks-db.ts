import type { BookmarkedQuestion } from '@/types/question';
import { idbDelete, idbGet, idbGetAll, idbPut, STORES } from './idb';

/** Stored bookmark adds the owning user (never sent to the client). */
export interface StoredBookmark extends BookmarkedQuestion {
  userId: string;
}

export function toPublicBookmark(bookmark: StoredBookmark): BookmarkedQuestion {
  const { userId: _userId, ...rest } = bookmark;
  return rest;
}

export const bookmarksDb = {
  async listByUser(userId: string): Promise<StoredBookmark[]> {
    const all = await idbGetAll<StoredBookmark>(STORES.bookmarks);
    return all
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.bookmarkedAt.localeCompare(a.bookmarkedAt));
  },

  get(id: string): Promise<StoredBookmark | undefined> {
    return idbGet<StoredBookmark>(STORES.bookmarks, id);
  },

  async save(bookmark: StoredBookmark): Promise<StoredBookmark> {
    await idbPut(STORES.bookmarks, bookmark);
    return bookmark;
  },

  remove(id: string): Promise<undefined> {
    return idbDelete(STORES.bookmarks, id);
  },
};
