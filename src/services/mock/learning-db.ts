import type { LearningPlan } from '@/types/learning';
import { idbDelete, idbGet, idbPut, STORES } from './idb';

/** Stored plan is keyed by user (one active plan each); never exposes userId. */
export interface StoredLearningPlan extends LearningPlan {
  userId: string;
}

export function toPublicPlan(plan: StoredLearningPlan): LearningPlan {
  const { userId: _userId, ...rest } = plan;
  return rest;
}

export const learningDb = {
  getByUser(userId: string): Promise<StoredLearningPlan | undefined> {
    return idbGet<StoredLearningPlan>(STORES.learningPlans, userId);
  },

  async save(plan: StoredLearningPlan): Promise<StoredLearningPlan> {
    await idbPut(STORES.learningPlans, plan);
    return plan;
  },

  /** Toggle one task's completion state and persist the plan. */
  async toggleTask(
    userId: string,
    taskId: string,
    done: boolean,
  ): Promise<StoredLearningPlan | undefined> {
    const plan = await this.getByUser(userId);
    if (!plan) return undefined;
    const updated: StoredLearningPlan = {
      ...plan,
      dailyTasks: plan.dailyTasks.map((task) =>
        task.id === taskId ? { ...task, done } : task,
      ),
    };
    return this.save(updated);
  },

  remove(userId: string): Promise<undefined> {
    return idbDelete(STORES.learningPlans, userId);
  },
};
