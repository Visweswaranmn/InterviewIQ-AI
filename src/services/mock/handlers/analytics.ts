import { http, HttpResponse } from 'msw';
import { buildAnalyticsSummary } from '../analytics/build-summary';
import { loadAnalyticsInputs } from '../analytics/load-inputs';
import { authenticate, unauthorized, url } from '../shared';

export const analyticsHandlers = [
  http.get(url('/analytics/summary'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const inputs = await loadAnalyticsInputs(userId);
    const summary = buildAnalyticsSummary(inputs);

    return HttpResponse.json(summary);
  }),
];
