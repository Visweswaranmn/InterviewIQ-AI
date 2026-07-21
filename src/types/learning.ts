import type { ExperienceLevel } from './question';

export type TaskCategory = 'study' | 'practice' | 'mock' | 'review';

export interface LearningTask {
  id: string;
  /** 1-based day index within the whole plan. */
  day: number;
  title: string;
  description: string;
  category: TaskCategory;
  estimatedMinutes: number;
  done: boolean;
}

export interface WeeklyGoal {
  week: number;
  goal: string;
  topics: string[];
}

export interface RecommendedTopic {
  title: string;
  reason: string;
}

/** The AI/heuristic-generated plan payload. */
export interface LearningPlanContent {
  weakAreas: string[];
  weeklyGoals: WeeklyGoal[];
  dailyTasks: LearningTask[];
  recommendedTopics: RecommendedTopic[];
}

export interface LearningPlanConfig {
  role: string;
  experienceLevel: ExperienceLevel;
  /** Areas/skills the user wants to improve. */
  focusAreas: string[];
  /** Plan length in weeks (1–4). */
  durationWeeks: number;
}

/** A stored, trackable learning plan. */
export interface LearningPlan extends LearningPlanContent {
  id: string;
  createdAt: string;
  generatedBy: 'gemini' | 'openai' | 'mock';
  config: LearningPlanConfig;
}
