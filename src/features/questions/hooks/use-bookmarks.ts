import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookmarkedQuestion, InterviewQuestion } from '@/types/question';
import type { ApiError } from '@/services/api/errors';
import { bookmarksApi } from '../api/questions-api';

const bookmarkKeys = { all: ['bookmarks'] as const };

export function useBookmarks() {
  return useQuery({
    queryKey: bookmarkKeys.all,
    queryFn: bookmarksApi.list,
  });
}

/** Set of bookmarked question ids, for rendering toggle state efficiently. */
export function useBookmarkedIds(): Set<string> {
  const { data } = useBookmarks();
  return useMemo(() => new Set(data?.map((b) => b.id)), [data]);
}

export function useAddBookmark() {
  const queryClient = useQueryClient();
  return useMutation<
    BookmarkedQuestion,
    ApiError,
    { question: InterviewQuestion; role: string },
    { previous?: BookmarkedQuestion[] }
  >({
    mutationFn: ({ question, role }) => bookmarksApi.add(question, role),
    onMutate: async ({ question, role }) => {
      await queryClient.cancelQueries({ queryKey: bookmarkKeys.all });
      const previous = queryClient.getQueryData<BookmarkedQuestion[]>(
        bookmarkKeys.all,
      );
      const optimistic: BookmarkedQuestion = {
        ...question,
        role,
        bookmarkedAt: new Date().toISOString(),
      };
      queryClient.setQueryData<BookmarkedQuestion[]>(bookmarkKeys.all, [
        optimistic,
        ...(previous ?? []),
      ]);
      return { previous };
    },
    onError: (_e, _v, context) => {
      if (context) queryClient.setQueryData(bookmarkKeys.all, context.previous);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: bookmarkKeys.all }),
  });
}

export function useRemoveBookmark() {
  const queryClient = useQueryClient();
  return useMutation<
    void,
    ApiError,
    string,
    { previous?: BookmarkedQuestion[] }
  >({
    mutationFn: (id) => bookmarksApi.remove(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: bookmarkKeys.all });
      const previous = queryClient.getQueryData<BookmarkedQuestion[]>(
        bookmarkKeys.all,
      );
      queryClient.setQueryData<BookmarkedQuestion[]>(
        bookmarkKeys.all,
        (previous ?? []).filter((b) => b.id !== id),
      );
      return { previous };
    },
    onError: (_e, _id, context) => {
      if (context) queryClient.setQueryData(bookmarkKeys.all, context.previous);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: bookmarkKeys.all }),
  });
}
