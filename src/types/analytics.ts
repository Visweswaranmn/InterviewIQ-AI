import type { FeedbackDimensionKey } from './feedback';
import type { LearningTask } from './learning';

export interface WeeklyProgressPoint {
  weekLabel: string;
  weekStart: string;
  interviewCount: number;
}

export interface ScoreTrendPoint {
  sessionId: string;
  date: string;
  label: string;
  score: number;
}

export interface SkillSnapshotPoint {
  key: FeedbackDimensionKey;
  label: string;
  average: number;
  /** Second-half average minus first-half average across all feedback; 0 if fewer than 2 data points. */
  delta: number;
}

export type ActivityType = 'resume' | 'interview' | 'plan';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  detail?: string;
  at: string;
  href: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface AnalyticsStats {
  completedInterviews: number;
  averageInterviewScore: number | null;
  atsScore: number | null;
  resumeQualityScore: number | null;
  learningStreakDays: number;
  planCompletionRate: number | null;
  totalPracticeMinutes: number;
}

/** Fully aggregated dashboard payload — everything the UI needs in one request. */
export interface AnalyticsSummary {
  stats: AnalyticsStats;
  weeklyProgress: WeeklyProgressPoint[];
  scoreTrend: ScoreTrendPoint[];
  skillSnapshot: SkillSnapshotPoint[];
  weakAreas: string[];
  upcomingTasks: LearningTask[];
  recentActivity: ActivityItem[];
  achievements: Achievement[];
}
