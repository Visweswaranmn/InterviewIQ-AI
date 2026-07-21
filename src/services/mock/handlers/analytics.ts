import { http, HttpResponse } from 'msw';
import type { InterviewFeedback } from '@/types/feedback';
import { buildAnalyticsSummary } from '../analytics/build-summary';
import { resumeDb, toPublicResume } from '../resume-db';
import { analysisDb } from '../analysis-db';
import { atsDb } from '../ats-db';
import { interviewDb, toPublicInterview } from '../interview-db';
import { feedbackDb } from '../feedback-db';
import { learningDb, toPublicPlan } from '../learning-db';
import { authenticate, unauthorized, url } from '../shared';

export const analyticsHandlers = [
  http.get(url('/analytics/summary'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const storedResumes = await resumeDb.listByUser(userId);
    const primary = storedResumes.find((r) => r.isPrimary) ?? storedResumes[0];
    const [analysisResult, atsResult] = primary
      ? await Promise.all([
          analysisDb.getByVersion(primary.currentVersionId),
          atsDb.getByVersion(primary.currentVersionId),
        ])
      : [undefined, undefined];
    const primaryAnalysis = analysisResult ?? null;
    const primaryAts = atsResult ?? null;

    const storedInterviews = await interviewDb.listByUser(userId);
    const feedbackEntries = await Promise.all(
      storedInterviews.map(async (session) => {
        const feedback = await feedbackDb.getBySession(session.id);
        return [session.id, feedback] as const;
      }),
    );
    const feedbackBySession = new Map<string, InterviewFeedback>();
    for (const [sessionId, feedback] of feedbackEntries) {
      if (feedback) feedbackBySession.set(sessionId, feedback);
    }

    const storedPlan = await learningDb.getByUser(userId);

    const summary = buildAnalyticsSummary({
      resumes: storedResumes.map(toPublicResume),
      primaryAnalysis,
      primaryAts,
      interviews: storedInterviews.map(toPublicInterview),
      feedbackBySession,
      plan: storedPlan ? toPublicPlan(storedPlan) : null,
    });

    return HttpResponse.json(summary);
  }),
];
