import { describe, expect, it } from 'vitest';
import type { InterviewSession } from '@/types/interview';
import type { InterviewFeedback, FeedbackDimensionKey } from '@/types/feedback';
import type { Resume } from '@/types/resume';
import type { LearningPlan } from '@/types/learning';
import { buildAnalyticsSummary, type AnalyticsInputs } from './build-summary';

const NOW = new Date('2026-07-21T12:00:00Z'); // a Tuesday

function makeInterview(
  completedAt: string,
  overallScore: number,
  overrides: Partial<InterviewSession> = {},
): InterviewSession {
  return {
    id: `int_${completedAt}`,
    config: {
      role: 'Backend Engineer',
      experienceLevel: 'mid',
      focus: ['technical'],
      questionCount: 3,
    },
    messages: [],
    startedAt: completedAt,
    completedAt,
    durationSec: 600,
    summary: { overallScore, summary: 'x', strengths: [], improvements: [] },
    generatedBy: 'mock',
    ...overrides,
  };
}

function makeFeedback(
  sessionId: string,
  createdAt: string,
  scores: Partial<Record<FeedbackDimensionKey, number>>,
): InterviewFeedback {
  const dim = (score: number) => ({ score, assessment: 'x', suggestions: [] });
  const at = (key: FeedbackDimensionKey) => dim(scores[key] ?? 60);
  return {
    id: `fb_${sessionId}`,
    sessionId,
    createdAt,
    generatedBy: 'mock',
    overallScore: 60,
    summary: 'x',
    dimensions: {
      confidence: at('confidence'),
      communication: at('communication'),
      technicalAccuracy: at('technicalAccuracy'),
      grammar: at('grammar'),
      clarity: at('clarity'),
      completeness: at('completeness'),
      professionalism: at('professionalism'),
    },
    improvementPlan: [],
  };
}

function makeResume(createdAt: string): Resume {
  return {
    id: `res_${createdAt}`,
    name: 'My Resume',
    isPrimary: true,
    createdAt,
    updatedAt: createdAt,
    currentVersionId: 'rev_1',
    versions: [
      {
        id: 'rev_1',
        versionNumber: 1,
        fileName: 'resume.pdf',
        fileType: 'pdf',
        fileSize: 1000,
        uploadedAt: createdAt,
        extractedText: 'text',
      },
    ],
  };
}

function makePlan(overrides: Partial<LearningPlan> = {}): LearningPlan {
  return {
    id: 'plan_1',
    createdAt: '2026-07-01T00:00:00Z',
    generatedBy: 'mock',
    weakAreas: [],
    weeklyGoals: [],
    dailyTasks: [],
    recommendedTopics: [],
    config: {
      role: 'Backend Engineer',
      experienceLevel: 'mid',
      focusAreas: [],
      durationWeeks: 1,
    },
    ...overrides,
  };
}

const baseInputs: AnalyticsInputs = {
  resumes: [],
  primaryAnalysis: null,
  primaryAts: null,
  interviews: [],
  feedbackBySession: new Map(),
  plan: null,
  now: NOW,
};

describe('buildAnalyticsSummary', () => {
  it('returns zeroed/null stats and empty collections with no data', () => {
    const summary = buildAnalyticsSummary(baseInputs);
    expect(summary.stats.completedInterviews).toBe(0);
    expect(summary.stats.averageInterviewScore).toBeNull();
    expect(summary.stats.atsScore).toBeNull();
    expect(summary.stats.resumeQualityScore).toBeNull();
    expect(summary.stats.planCompletionRate).toBeNull();
    expect(summary.stats.learningStreakDays).toBe(0);
    expect(summary.weeklyProgress).toHaveLength(8);
    expect(summary.recentActivity).toHaveLength(0);
    expect(summary.skillSnapshot).toHaveLength(0);
    expect(summary.weakAreas).toHaveLength(0);
  });

  it('averages interview scores and sums practice time', () => {
    const summary = buildAnalyticsSummary({
      ...baseInputs,
      interviews: [
        makeInterview('2026-07-18T10:00:00Z', 80, { durationSec: 300 }),
        makeInterview('2026-07-19T10:00:00Z', 60, { durationSec: 600 }),
      ],
    });
    expect(summary.stats.completedInterviews).toBe(2);
    expect(summary.stats.averageInterviewScore).toBe(70);
    expect(summary.stats.totalPracticeMinutes).toBe(15);
  });

  it('buckets interviews into the correct week and orders the score trend chronologically', () => {
    const summary = buildAnalyticsSummary({
      ...baseInputs,
      interviews: [
        makeInterview('2026-07-19T10:00:00Z', 50), // last week (Sun)
        makeInterview('2026-07-21T09:00:00Z', 90), // this week (Tue, before "now")
      ],
    });
    const nonZeroWeeks = summary.weeklyProgress.filter((w) => w.interviewCount > 0);
    expect(nonZeroWeeks).toHaveLength(2);
    expect(summary.weeklyProgress[summary.weeklyProgress.length - 1]!.interviewCount).toBe(1);

    expect(summary.scoreTrend.map((p) => p.score)).toEqual([50, 90]);
  });

  it('computes a per-dimension average and a first-half vs second-half delta', () => {
    const summary = buildAnalyticsSummary({
      ...baseInputs,
      interviews: [makeInterview('2026-07-19T10:00:00Z', 70)],
      feedbackBySession: new Map([
        [
          'a',
          makeFeedback('a', '2026-07-01T00:00:00Z', { confidence: 40 }),
        ],
        [
          'b',
          makeFeedback('b', '2026-07-10T00:00:00Z', { confidence: 80 }),
        ],
      ]),
    });
    const confidence = summary.skillSnapshot.find((s) => s.key === 'confidence')!;
    expect(confidence.average).toBe(60);
    expect(confidence.delta).toBe(40); // improved from 40 -> 80
  });

  it('falls back to plan weak areas, then lowest skill snapshot dimensions, then empty', () => {
    const withPlan = buildAnalyticsSummary({
      ...baseInputs,
      plan: makePlan({ weakAreas: ['System design'] }),
    });
    expect(withPlan.weakAreas).toEqual(['System design']);

    const withSkills = buildAnalyticsSummary({
      ...baseInputs,
      feedbackBySession: new Map([
        ['a', makeFeedback('a', '2026-07-01T00:00:00Z', { confidence: 20, grammar: 90 })],
      ]),
    });
    expect(withSkills.weakAreas).toContain('Confidence');
    expect(withSkills.weakAreas).not.toContain('Grammar');

    expect(buildAnalyticsSummary(baseInputs).weakAreas).toEqual([]);
  });

  it('computes plan completion rate and upcoming (incomplete) tasks in day order', () => {
    const plan = makePlan({
      dailyTasks: [
        { id: 't3', day: 3, title: 'C', description: '', category: 'study', estimatedMinutes: 10, done: false },
        { id: 't1', day: 1, title: 'A', description: '', category: 'study', estimatedMinutes: 10, done: true },
        { id: 't2', day: 2, title: 'B', description: '', category: 'study', estimatedMinutes: 10, done: false },
      ],
    });
    const summary = buildAnalyticsSummary({ ...baseInputs, plan });
    expect(summary.stats.planCompletionRate).toBe(33); // 1 of 3 done, rounded
    expect(summary.upcomingTasks.map((t) => t.id)).toEqual(['t2', 't3']);
  });

  it('computes the longest streak of consecutive days ending at the latest activity', () => {
    const consecutive = buildAnalyticsSummary({
      ...baseInputs,
      interviews: [
        makeInterview('2026-07-19T09:00:00Z', 70),
        makeInterview('2026-07-20T09:00:00Z', 70),
        makeInterview('2026-07-21T09:00:00Z', 70),
      ],
    });
    expect(consecutive.stats.learningStreakDays).toBe(3);

    const gapped = buildAnalyticsSummary({
      ...baseInputs,
      interviews: [
        makeInterview('2026-07-01T09:00:00Z', 70),
        makeInterview('2026-07-21T09:00:00Z', 70),
      ],
    });
    expect(gapped.stats.learningStreakDays).toBe(1);
  });

  it('merges resumes, interviews, and the plan into recent activity, newest first and capped at 6', () => {
    const summary = buildAnalyticsSummary({
      ...baseInputs,
      resumes: [makeResume('2026-07-01T00:00:00Z')],
      interviews: [
        makeInterview('2026-07-05T00:00:00Z', 70),
        makeInterview('2026-07-10T00:00:00Z', 70),
        makeInterview('2026-07-15T00:00:00Z', 70),
        makeInterview('2026-07-16T00:00:00Z', 70),
        makeInterview('2026-07-17T00:00:00Z', 70),
        makeInterview('2026-07-18T00:00:00Z', 70),
      ],
      plan: makePlan({ createdAt: '2026-07-20T00:00:00Z' }),
    });
    expect(summary.recentActivity).toHaveLength(6);
    expect(summary.recentActivity[0]!.type).toBe('plan');
    const timestamps = summary.recentActivity.map((a) => a.at);
    expect([...timestamps].sort().reverse()).toEqual(timestamps);
  });

  it('unlocks achievements based on the computed stats', () => {
    const summary = buildAnalyticsSummary({
      ...baseInputs,
      resumes: [makeResume('2026-07-01T00:00:00Z')],
      primaryAts: {
        id: 'ats_1',
        resumeId: 'res_1',
        versionId: 'rev_1',
        createdAt: '2026-07-01T00:00:00Z',
        generatedBy: 'mock',
        hasJobDescription: false,
        overallScore: 85,
        summary: 'x',
        jobTitle: undefined,
        dimensions: {
          keywordMatch: { score: 80, detail: 'x' },
          skillsMatch: { score: 80, detail: 'x' },
          experienceMatch: { score: 80, detail: 'x' },
          formatting: { score: 80, detail: 'x' },
          education: { score: 80, detail: 'x' },
        },
        checklist: [],
      },
      interviews: [makeInterview('2026-07-19T09:00:00Z', 90)],
    });

    const unlocked = new Set(
      summary.achievements.filter((a) => a.unlocked).map((a) => a.id),
    );
    expect(unlocked.has('first-interview')).toBe(true);
    expect(unlocked.has('resume-ready')).toBe(true);
    expect(unlocked.has('ats-approved')).toBe(true);
    expect(unlocked.has('interview-ace')).toBe(true);
    expect(unlocked.has('five-interviews')).toBe(false);
    expect(unlocked.has('roadmap-set')).toBe(false);
  });
});
