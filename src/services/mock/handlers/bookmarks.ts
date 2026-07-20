import { http, HttpResponse } from 'msw';
import type { BookmarkedQuestion, InterviewQuestion } from '@/types/question';
import { bookmarksDb, toPublicBookmark, type StoredBookmark } from '../bookmarks-db';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

interface AddBookmarkBody {
  question: InterviewQuestion;
  role?: string;
}

export const bookmarkHandlers = [
  http.get(url('/bookmarks'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const bookmarks = await bookmarksDb.listByUser(userId);
    return HttpResponse.json<BookmarkedQuestion[]>(
      bookmarks.map(toPublicBookmark),
    );
  }),

  http.post(url('/bookmarks'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const body = (await request.json()) as AddBookmarkBody;
    const q = body.question;
    if (!q?.id || !q.question) {
      return errorResponse(400, 'bad_request', 'A valid question is required.');
    }

    const bookmark: StoredBookmark = {
      ...q,
      userId,
      role: body.role?.slice(0, 120) ?? '',
      bookmarkedAt: new Date().toISOString(),
    };
    await bookmarksDb.save(bookmark);
    return HttpResponse.json(toPublicBookmark(bookmark), { status: 201 });
  }),

  http.delete(url('/bookmarks/:id'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const id = params.id;
    if (typeof id !== 'string') {
      return errorResponse(400, 'bad_request', 'Invalid bookmark id.');
    }
    const existing = await bookmarksDb.get(id);
    if (!existing || existing.userId !== userId) {
      return errorResponse(404, 'not_found', 'Bookmark not found.');
    }
    await bookmarksDb.remove(id);
    return new HttpResponse(null, { status: 204 });
  }),
];
