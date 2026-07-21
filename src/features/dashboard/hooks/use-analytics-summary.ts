import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../api/analytics-api';

/**
 * Shared key so any mutation that changes dashboard-relevant data (resumes,
 * ATS scores, interviews, feedback, learning plan) can invalidate the summary
 * and keep the dashboard in sync without a manual refresh.
 */
export const analyticsSummaryKey = ['analytics', 'summary'] as const;

/** Aggregated dashboard data: stats, charts, activity, and achievements. */
export function useAnalyticsSummary() {
  return useQuery({
    queryKey: analyticsSummaryKey,
    queryFn: analyticsApi.summary,
  });
}
