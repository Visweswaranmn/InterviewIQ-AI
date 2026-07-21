import type { InterviewFeedback } from '@/types/feedback';
import { resumeDb, toPublicResume } from '../resume-db';
import { analysisDb } from '../analysis-db';
import { atsDb } from '../ats-db';
import { interviewDb, toPublicInterview } from '../interview-db';
import { feedbackDb } from '../feedback-db';
import { learningDb, toPublicPlan } from '../learning-db';
import type { AnalyticsInputs } from './build-summary';

/**
 * Fetches every record {@link buildAnalyticsSummary} needs for a user, across
 * the resume/analysis/ATS/interview/feedback/learning-plan stores. Shared by
 * the analytics summary handler and the notifications handler so both derive
 * from one source of truth instead of duplicating the aggregation fetch.
 */
export async function loadAnalyticsInputs(
  userId: string,
): Promise<Omit<AnalyticsInputs, 'now'>> {
  const storedResumes = await resumeDb.listByUser(userId);
  const primary = storedResumes.find((r) => r.isPrimary) ?? storedResumes[0];
  const [analysisResult, atsResult] = primary
    ? await Promise.all([
        analysisDb.getByVersion(primary.currentVersionId),
        atsDb.getByVersion(primary.currentVersionId),
      ])
    : [undefined, undefined];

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

  return {
    resumes: storedResumes.map(toPublicResume),
    primaryAnalysis: analysisResult ?? null,
    primaryAts: atsResult ?? null,
    interviews: storedInterviews.map(toPublicInterview),
    feedbackBySession,
    plan: storedPlan ? toPublicPlan(storedPlan) : null,
  };
}
