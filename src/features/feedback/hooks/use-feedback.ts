import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { InterviewFeedback } from '@/types/feedback';
import type { ApiError } from '@/services/api/errors';
import { analyticsSummaryKey } from '@/features/dashboard/hooks/use-analytics-summary';
import { notificationsKey } from '@/features/notifications/hooks/use-notifications';
import { feedbackApi } from '../api/feedback-api';

export const feedbackKeys = {
  all: ['feedback'] as const,
  detail: (sessionId: string) => [...feedbackKeys.all, sessionId] as const,
};

// Stored feedback for a session — null until it's been generated.
export function useFeedback(sessionId: string | undefined) {
  return useQuery({
    queryKey: feedbackKeys.detail(sessionId ?? 'unknown'),
    queryFn: () => feedbackApi.get(sessionId as string),
    enabled: Boolean(sessionId),
  });
}

// Generate feedback, then stash it in the cache.
export function useGenerateFeedback(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation<InterviewFeedback, ApiError>({
    mutationFn: () => feedbackApi.generate(sessionId),
    onSuccess: (feedback) => {
      queryClient.setQueryData(feedbackKeys.detail(sessionId), feedback);
      queryClient.invalidateQueries({ queryKey: analyticsSummaryKey });
      queryClient.invalidateQueries({ queryKey: notificationsKey });
    },
  });
}
