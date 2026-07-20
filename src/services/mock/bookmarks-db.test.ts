import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { createId } from '@/lib/utils';
import { bookmarksDb, toPublicBookmark, type StoredBookmark } from './bookmarks-db';

function makeBookmark(userId: string, overrides: Partial<StoredBookmark> = {}): StoredBookmark {
  return {
    id: createId('q'),
    category: 'technical',
    difficulty: 'medium',
    question: 'Explain how React works.',
    hint: 'Cover the virtual DOM.',
    role: 'Frontend Engineer',
    userId,
    bookmarkedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('bookmarksDb', () => {
  let userId: string;
  beforeEach(() => {
    userId = createId('usr');
  });

  it('saves and lists bookmarks per user', async () => {
    await bookmarksDb.save(makeBookmark(userId));
    await bookmarksDb.save(makeBookmark(userId));
    await bookmarksDb.save(makeBookmark(createId('usr')));

    const list = await bookmarksDb.listByUser(userId);
    expect(list).toHaveLength(2);
    expect(list.every((b) => b.userId === userId)).toBe(true);
  });

  it('removes a bookmark by id', async () => {
    const bookmark = makeBookmark(userId);
    await bookmarksDb.save(bookmark);
    await bookmarksDb.remove(bookmark.id);
    expect(await bookmarksDb.get(bookmark.id)).toBeUndefined();
  });

  it('sorts newest first', async () => {
    await bookmarksDb.save(
      makeBookmark(userId, { bookmarkedAt: '2026-01-01T00:00:00Z', question: 'older' }),
    );
    await bookmarksDb.save(
      makeBookmark(userId, { bookmarkedAt: '2026-06-01T00:00:00Z', question: 'newer' }),
    );
    const list = await bookmarksDb.listByUser(userId);
    expect(list[0]?.question).toBe('newer');
  });

  it('omits userId from public bookmarks', () => {
    expect('userId' in toPublicBookmark(makeBookmark(userId))).toBe(false);
  });
});
