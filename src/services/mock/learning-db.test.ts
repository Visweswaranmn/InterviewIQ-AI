import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { createId } from '@/lib/utils';
import { learningDb, toPublicPlan, type StoredLearningPlan } from './learning-db';

function makePlan(userId: string): StoredLearningPlan {
  return {
    id: createId('plan'),
    userId,
    createdAt: new Date().toISOString(),
    generatedBy: 'mock',
    weakAreas: ['System design'],
    weeklyGoals: [{ week: 1, goal: 'Build confidence', topics: ['System design'] }],
    dailyTasks: [
      {
        id: createId('task'),
        day: 1,
        title: 'Study: System design',
        description: 'Read up.',
        category: 'study',
        estimatedMinutes: 30,
        done: false,
      },
    ],
    recommendedTopics: [],
    config: {
      role: 'Backend Engineer',
      experienceLevel: 'mid',
      focusAreas: ['System design'],
      durationWeeks: 1,
    },
  };
}

describe('learningDb', () => {
  it('saves and fetches one plan per user', async () => {
    const userId = createId('usr');
    await learningDb.save(makePlan(userId));
    expect((await learningDb.getByUser(userId))?.userId).toBe(userId);
  });

  it('overwrites the previous plan on regenerate', async () => {
    const userId = createId('usr');
    const first = makePlan(userId);
    await learningDb.save(first);
    const second = { ...makePlan(userId), id: createId('plan') };
    await learningDb.save(second);
    expect((await learningDb.getByUser(userId))?.id).toBe(second.id);
  });

  it('toggles a task and persists the change', async () => {
    const userId = createId('usr');
    const plan = makePlan(userId);
    await learningDb.save(plan);
    const taskId = plan.dailyTasks[0]!.id;

    const updated = await learningDb.toggleTask(userId, taskId, true);
    expect(updated?.dailyTasks[0]?.done).toBe(true);

    const refetched = await learningDb.getByUser(userId);
    expect(refetched?.dailyTasks[0]?.done).toBe(true);
  });

  it('returns undefined when toggling a task with no existing plan', async () => {
    const result = await learningDb.toggleTask(createId('usr'), 'task_x', true);
    expect(result).toBeUndefined();
  });

  it('omits userId from public plans', () => {
    const userId = createId('usr');
    expect('userId' in toPublicPlan(makePlan(userId))).toBe(false);
  });

  it('removes a user\'s plan', async () => {
    const userId = createId('usr');
    await learningDb.save(makePlan(userId));
    await learningDb.remove(userId);
    expect(await learningDb.getByUser(userId)).toBeUndefined();
  });
});
