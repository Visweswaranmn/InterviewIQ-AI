import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ResumeAnalysis } from '@/types/analysis';
import type { ApiError } from '@/services/api/errors';
import { analyticsSummaryKey } from '@/features/dashboard/hooks/use-analytics-summary';
import { notificationsKey } from '@/features/notifications/hooks/use-notifications';
import { analysisApi } from '../api/analysis-api';

export const analysisKeys = {
  all: ['analysis'] as const,
  detail: (resumeId: string) => [...analysisKeys.all, resumeId] as const,
};

/** Load the stored analysis for a resume's current version (null if none). */
export function useAnalysis(resumeId: string | undefined) {
  return useQuery({
    queryKey: analysisKeys.detail(resumeId ?? 'unknown'),
    queryFn: () => analysisApi.get(resumeId as string),
    enabled: Boolean(resumeId),
  });
}

/** Run analysis and prime the cache with the fresh result. */
export function useRunAnalysis(resumeId: string) {
  const queryClient = useQueryClient();
  return useMutation<ResumeAnalysis, ApiError>({
    mutationFn: () => analysisApi.run(resumeId),
    onSuccess: (analysis) => {
      queryClient.setQueryData(analysisKeys.detail(resumeId), analysis);
      queryClient.invalidateQueries({ queryKey: analyticsSummaryKey });
      queryClient.invalidateQueries({ queryKey: notificationsKey });
    },
  });
}
