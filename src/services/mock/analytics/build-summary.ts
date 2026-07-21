import { format, startOfDay, startOfWeek, subWeeks } from 'date-fns';
import { FEEDBACK_DIMENSION_META, type InterviewFeedback } from '@/types/feedback';
import type { LearningPlan } from '@/types/learning';
import type { Resume } from '@/types/resume';
import type { ResumeAnalysis } from '@/types/analysis';
import type { AtsScore } from '@/types/ats';
import type { InterviewSession } from '@/types/interview';
import type {
  Achievement,
  ActivityItem,
  AnalyticsSummary,
  ScoreTrendPoint,
  SkillSnapshotPoint,
  WeeklyProgressPoint,
} from '@/types/analytics';
import { clamp } from '@/lib/utils';

export interface AnalyticsInputs {
  resumes: Resume[];
  /** Latest analysis for the primary resume's current version, if any. */
  primaryAnalysis: ResumeAnalysis | null;
  /** Latest ATS score for the primary resume's current version, if any. */
  primaryAts: AtsScore | null;
  interviews: InterviewSession[];
  /** Feedback for the same sessions, keyed by session id (may be sparse). */
  feedbackBySession: Map<string, InterviewFeedback>;
  plan: LearningPlan | null;
  /** Injected for deterministic tests; defaults to `new Date()`. */
  now?: Date;
}

const WEEKS_SHOWN = 8;
const TREND_POINTS_SHOWN = 12;

function weeklyProgress(interviews: InterviewSession[], now: Date): WeeklyProgressPoint[] {
  const buckets: WeeklyProgressPoint[] = [];
  for (let i = WEEKS_SHOWN - 1; i >= 0; i -= 1) {
    const weekStart = startOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
    buckets.push({
      weekLabel: format(weekStart, 'MMM d'),
      weekStart: weekStart.toISOString(),
      interviewCount: 0,
    });
  }
  for (const session of interviews) {
    const weekStart = startOfWeek(new Date(session.completedAt), {
      weekStartsOn: 1,
    }).toISOString();
    const bucket = buckets.find((b) => b.weekStart === weekStart);
    if (bucket) bucket.interviewCount += 1;
  }
  return buckets;
}

function scoreTrend(interviews: InterviewSession[]): ScoreTrendPoint[] {
  return [...interviews]
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt))
    .slice(-TREND_POINTS_SHOWN)
    .map((session) => ({
      sessionId: session.id,
      date: session.completedAt,
      label: format(new Date(session.completedAt), 'MMM d'),
      score: session.summary.overallScore,
    }));
}

function skillSnapshot(feedbacks: InterviewFeedback[]): SkillSnapshotPoint[] {
  if (feedbacks.length === 0) return [];
  const sorted = [...feedbacks].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );

  return FEEDBACK_DIMENSION_META.map(({ key, label }) => {
    const scores = sorted.map((f) => f.dimensions[key].score);
    const average = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

    let delta = 0;
    if (scores.length >= 2) {
      const mid = Math.floor(scores.length / 2);
      const firstHalf = scores.slice(0, mid);
      const secondHalf = scores.slice(mid);
      const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
      delta = Math.round(avg(secondHalf) - avg(firstHalf));
    }

    return { key, label, average, delta };
  });
}

/** Longest run of consecutive calendar days ending at the most recent date. */
function computeStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;
  const MS_PER_DAY = 86_400_000;
  const dayNumbers = new Set(
    dates.map((d) => Math.floor(startOfDay(d).getTime() / MS_PER_DAY)),
  );
  const maxDay = Math.max(...dayNumbers);
  let streak = 0;
  let day = maxDay;
  while (dayNumbers.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

function recentActivity(
  resumes: Resume[],
  interviews: InterviewSession[],
  plan: LearningPlan | null,
): ActivityItem[] {
  const items: ActivityItem[] = [];

  for (const resume of resumes) {
    items.push({
      id: `resume-${resume.id}`,
      type: 'resume',
      title: `Uploaded "${resume.name}"`,
      at: resume.createdAt,
      href: `/app/resumes/${resume.id}/analysis`,
    });
  }
  for (const session of interviews) {
    items.push({
      id: `interview-${session.id}`,
      type: 'interview',
      title: `Completed interview: ${session.config.role || 'Practice session'}`,
      detail: `Score ${session.summary.overallScore}/100`,
      at: session.completedAt,
      href: `/app/mock-interview/${session.id}`,
    });
  }
  if (plan) {
    items.push({
      id: `plan-${plan.id}`,
      type: 'plan',
      title: `Generated a ${plan.config.durationWeeks}-week learning plan`,
      at: plan.createdAt,
      href: '/app/learning-plan',
    });
  }

  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
}

function buildAchievements(
  stats: AnalyticsSummary['stats'],
  resumeCount: number,
  hasPlan: boolean,
): Achievement[] {
  return [
    {
      id: 'first-interview',
      title: 'First Steps',
      description: 'Complete your first mock interview.',
      unlocked: stats.completedInterviews >= 1,
    },
    {
      id: 'five-interviews',
      title: 'Getting Reps In',
      description: 'Complete 5 mock interviews.',
      unlocked: stats.completedInterviews >= 5,
    },
    {
      id: 'resume-ready',
      title: 'Resume Ready',
      description: 'Upload your first resume.',
      unlocked: resumeCount >= 1,
    },
    {
      id: 'ats-approved',
      title: 'ATS Approved',
      description: 'Reach an ATS score of 80 or higher.',
      unlocked: (stats.atsScore ?? 0) >= 80,
    },
    {
      id: 'interview-ace',
      title: 'Interview Ace',
      description: 'Reach an average interview score of 80 or higher.',
      unlocked: (stats.averageInterviewScore ?? 0) >= 80,
    },
    {
      id: 'roadmap-set',
      title: 'Roadmap Set',
      description: 'Generate a personalized learning plan.',
      unlocked: hasPlan,
    },
    {
      id: 'plan-complete',
      title: 'Plan Complete',
      description: 'Finish every task in your learning plan.',
      unlocked: (stats.planCompletionRate ?? 0) >= 100,
    },
    {
      id: 'on-a-roll',
      title: 'On a Roll',
      description: 'Practice on 3 consecutive days.',
      unlocked: stats.learningStreakDays >= 3,
    },
  ];
}

/**
 * Pure aggregation over already-fetched domain records. Kept free of any
 * IndexedDB access so it's fully unit-testable; the handler is responsible for
 * fetching the inputs and calling this.
 */
export function buildAnalyticsSummary(inputs: AnalyticsInputs): AnalyticsSummary {
  const { resumes, primaryAnalysis, primaryAts, interviews, feedbackBySession, plan } =
    inputs;
  const now = inputs.now ?? new Date();

  const averageInterviewScore =
    interviews.length > 0
      ? Math.round(
          interviews.reduce((sum, s) => sum + s.summary.overallScore, 0) /
            interviews.length,
        )
      : null;

  const totalPracticeMinutes = Math.round(
    interviews.reduce((sum, s) => sum + s.durationSec, 0) / 60,
  );

  const planCompletionRate = plan
    ? plan.dailyTasks.length > 0
      ? Math.round(
          (plan.dailyTasks.filter((t) => t.done).length / plan.dailyTasks.length) *
            100,
        )
      : 0
    : null;

  const learningStreakDays = computeStreak(
    interviews.map((s) => new Date(s.completedAt)),
  );

  const feedbacks = [...feedbackBySession.values()];
  const skills = skillSnapshot(feedbacks);

  const weakAreas =
    plan && plan.weakAreas.length > 0
      ? plan.weakAreas
      : skills.length > 0
        ? [...skills].sort((a, b) => a.average - b.average).slice(0, 3).map((s) => s.label)
        : [];

  const stats: AnalyticsSummary['stats'] = {
    completedInterviews: interviews.length,
    averageInterviewScore,
    atsScore: primaryAts?.overallScore ?? null,
    resumeQualityScore: primaryAnalysis?.overallScore ?? null,
    learningStreakDays,
    planCompletionRate,
    totalPracticeMinutes: clamp(totalPracticeMinutes, 0, Number.MAX_SAFE_INTEGER),
  };

  return {
    stats,
    weeklyProgress: weeklyProgress(interviews, now),
    scoreTrend: scoreTrend(interviews),
    skillSnapshot: skills,
    weakAreas,
    upcomingTasks: plan
      ? [...plan.dailyTasks]
          .filter((t) => !t.done)
          .sort((a, b) => a.day - b.day)
          .slice(0, 3)
      : [],
    recentActivity: recentActivity(resumes, interviews, plan),
    achievements: buildAchievements(stats, resumes.length, Boolean(plan)),
  };
}
