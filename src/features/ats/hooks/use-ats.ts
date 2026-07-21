import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AtsScore } from '@/types/ats';
import type { ApiError } from '@/services/api/errors';
import { analyticsSummaryKey } from '@/features/dashboard/hooks/use-analytics-summary';
import { notificationsKey } from '@/features/notifications/hooks/use-notifications';
import { atsApi } from '../api/ats-api';

export const atsKeys = {
  all: ['ats'] as const,
  detail: (resumeId: string) => [...atsKeys.all, resumeId] as const,
};

/** Load the stored ATS score for a resume's current version (null if none). */
export function useAtsScore(resumeId: string | undefined) {
  return useQuery({
    queryKey: atsKeys.detail(resumeId ?? 'unknown'),
    queryFn: () => atsApi.get(resumeId as string),
    enabled: Boolean(resumeId),
  });
}

/** Generate/re-generate a score and prime the cache. */
export function useGenerateAts(resumeId: string) {
  const queryClient = useQueryClient();
  return useMutation<AtsScore, ApiError, { jobDescription?: string }>({
    mutationFn: ({ jobDescription }) => atsApi.generate(resumeId, jobDescription),
    onSuccess: (score) => {
      queryClient.setQueryData(atsKeys.detail(resumeId), score);
      queryClient.invalidateQueries({ queryKey: analyticsSummaryKey });
      queryClient.invalidateQueries({ queryKey: notificationsKey });
    },
  });
}

/**
 * Toggle a checklist item with an optimistic update, so ticking a box feels
 * instant. Rolls back if the request fails.
 */
export function useToggleChecklist(resumeId: string) {
  const queryClient = useQueryClient();
  const key = atsKeys.detail(resumeId);

  return useMutation<
    AtsScore,
    ApiError,
    { itemId: string; done: boolean },
    { previous: AtsScore | null | undefined }
  >({
    mutationFn: ({ itemId, done }) =>
      atsApi.toggleChecklist(resumeId, itemId, done),
    onMutate: async ({ itemId, done }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<AtsScore | null>(key);
      if (previous) {
        queryClient.setQueryData<AtsScore>(key, {
          ...previous,
          checklist: previous.checklist.map((item) =>
            item.id === itemId ? { ...item, done } : item,
          ),
        });
      }
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (score) => queryClient.setQueryData(key, score),
  });
}
