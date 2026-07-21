import type { AnalyticsSummary } from '@/types/analytics';
import { apiFetch } from '@/services/api/http';

export const analyticsApi = {
  summary(): Promise<AnalyticsSummary> {
    return apiFetch<AnalyticsSummary>('/analytics/summary');
  },
};
