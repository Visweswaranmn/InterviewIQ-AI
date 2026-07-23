import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../api/analytics-api';

// Exported so anything that touches dashboard-relevant data — resumes, ATS
// scores, interviews, feedback, the learning plan — can invalidate the summary
// and keep the dashboard current without the user hitting refresh.
export const analyticsSummaryKey = ['analytics', 'summary'] as const;

// Everything the dashboard needs: stats, charts, activity, achievements.
export function useAnalyticsSummary() {
  return useQuery({
    queryKey: analyticsSummaryKey,
    queryFn: analyticsApi.summary,
  });
}
