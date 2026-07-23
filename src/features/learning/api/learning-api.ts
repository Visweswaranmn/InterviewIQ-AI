import type { LearningPlan, LearningPlanConfig } from '@/types/learning';
import { apiFetch } from '@/services/api/http';
import { isApiError } from '@/services/api/errors';

export const learningApi = {
  // Current plan, or null when there isn't one.
  async get(): Promise<LearningPlan | null> {
    try {
      return await apiFetch<LearningPlan>('/learning-plan');
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },

  // Build a plan, replacing whatever was there.
  generate(config: LearningPlanConfig): Promise<LearningPlan> {
    return apiFetch<LearningPlan>('/learning-plan', {
      method: 'POST',
      body: config,
    });
  },

  // Flip one task done/undone.
  toggleTask(taskId: string, done: boolean): Promise<LearningPlan> {
    return apiFetch<LearningPlan>(`/learning-plan/tasks/${taskId}`, {
      method: 'PATCH',
      body: { done },
    });
  },
};
