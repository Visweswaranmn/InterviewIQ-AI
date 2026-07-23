import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LearningPlan, LearningPlanConfig } from '@/types/learning';
import type { ApiError } from '@/services/api/errors';
import { analyticsSummaryKey } from '@/features/dashboard/hooks/use-analytics-summary';
import { notificationsKey } from '@/features/notifications/hooks/use-notifications';
import { learningApi } from '../api/learning-api';

const learningKeys = { plan: ['learning-plan'] as const };

// The user's current plan, or null if they haven't made one.
export function useLearningPlan() {
  return useQuery({
    queryKey: learningKeys.plan,
    queryFn: learningApi.get,
  });
}

// Build (or replace) the plan and drop it straight into the cache.
export function useGeneratePlan() {
  const queryClient = useQueryClient();
  return useMutation<LearningPlan, ApiError, LearningPlanConfig>({
    mutationFn: (config) => learningApi.generate(config),
    onSuccess: (plan) => {
      queryClient.setQueryData(learningKeys.plan, plan);
      queryClient.invalidateQueries({ queryKey: analyticsSummaryKey });
      queryClient.invalidateQueries({ queryKey: notificationsKey });
    },
  });
}

// Optimistic toggle so ticking a task off feels instant.
export function useToggleTask() {
  const queryClient = useQueryClient();
  const key = learningKeys.plan;

  return useMutation<
    LearningPlan,
    ApiError,
    { taskId: string; done: boolean },
    { previous: LearningPlan | null | undefined }
  >({
    mutationFn: ({ taskId, done }) => learningApi.toggleTask(taskId, done),
    onMutate: async ({ taskId, done }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<LearningPlan | null>(key);
      if (previous) {
        queryClient.setQueryData<LearningPlan>(key, {
          ...previous,
          dailyTasks: previous.dailyTasks.map((task) =>
            task.id === taskId ? { ...task, done } : task,
          ),
        });
      }
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (plan) => {
      queryClient.setQueryData(key, plan);
      queryClient.invalidateQueries({ queryKey: analyticsSummaryKey });
      queryClient.invalidateQueries({ queryKey: notificationsKey });
    },
  });
}
