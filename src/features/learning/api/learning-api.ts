import type { LearningPlan, LearningPlanConfig } from '@/types/learning';
import { apiFetch } from '@/services/api/http';
import { isApiError } from '@/services/api/errors';

export const learningApi = {
  /** The user's current learning plan, or null if none exists. */
  async get(): Promise<LearningPlan | null> {
    try {
      return await apiFetch<LearningPlan>('/learning-plan');
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },

  /** Generate (and replace) the learning plan. */
  generate(config: LearningPlanConfig): Promise<LearningPlan> {
    return apiFetch<LearningPlan>('/learning-plan', {
      method: 'POST',
      body: config,
    });
  },

  /** Toggle a task's completion state. */
  toggleTask(taskId: string, done: boolean): Promise<LearningPlan> {
    return apiFetch<LearningPlan>(`/learning-plan/tasks/${taskId}`, {
      method: 'PATCH',
      body: { done },
    });
  },
};
