import { describe, expect, it } from 'vitest';
import type { LearningPlanConfig } from '@/types/learning';
import { generateLearningPlanHeuristic } from './heuristic';
import { learningPlanSchema } from './schema';

const config: LearningPlanConfig = {
  role: 'Senior Backend Engineer',
  experienceLevel: 'senior',
  focusAreas: ['System design', 'Concurrency'],
  durationWeeks: 2,
};

/** Compare plans ignoring the random task ids. */
const withoutIds = (plan: ReturnType<typeof generateLearningPlanHeuristic>) => ({
  ...plan,
  dailyTasks: plan.dailyTasks.map(({ id: _id, ...rest }) => rest),
});

describe('generateLearningPlanHeuristic', () => {
  it('returns schema-valid content', () => {
    expect(() =>
      learningPlanSchema.parse(generateLearningPlanHeuristic(config, 1)),
    ).not.toThrow();
  });

  it('creates one task per day for the whole duration', () => {
    const plan = generateLearningPlanHeuristic(config, 1);
    expect(plan.dailyTasks).toHaveLength(config.durationWeeks * 7);
    expect(plan.weeklyGoals).toHaveLength(config.durationWeeks);
  });

  it('targets the given focus areas', () => {
    const plan = generateLearningPlanHeuristic(config, 1);
    expect(plan.weakAreas).toEqual(config.focusAreas);
    expect(
      plan.dailyTasks.some((t) => t.title.includes('System design')),
    ).toBe(true);
  });

  it('starts with every task incomplete', () => {
    const plan = generateLearningPlanHeuristic(config, 1);
    expect(plan.dailyTasks.every((t) => t.done === false)).toBe(true);
  });

  it('is deterministic for a fixed seed (ignoring ids)', () => {
    expect(withoutIds(generateLearningPlanHeuristic(config, 3))).toEqual(
      withoutIds(generateLearningPlanHeuristic(config, 3)),
    );
  });

  it('falls back to default focus areas when none are given', () => {
    const plan = generateLearningPlanHeuristic(
      { ...config, focusAreas: [] },
      0,
    );
    expect(plan.weakAreas.length).toBeGreaterThan(0);
  });

  it('clamps duration to the supported range', () => {
    const plan = generateLearningPlanHeuristic(
      { ...config, durationWeeks: 9 },
      0,
    );
    expect(plan.weeklyGoals).toHaveLength(4);
  });
});
