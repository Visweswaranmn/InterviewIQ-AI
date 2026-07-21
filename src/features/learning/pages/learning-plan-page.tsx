import { useState } from 'react';
import type { LearningPlanConfig } from '@/types/learning';
import { getErrorMessage } from '@/services/api/errors';
import { Container } from '@/components/ui/container';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/layout/page-header';
import { toast } from '@/store/toast-store';
import {
  useGeneratePlan,
  useLearningPlan,
} from '../hooks/use-learning-plan';
import { PlanSetupForm } from '../components/plan-setup-form';
import { PlanHeader } from '../components/plan-header';
import { WeeklySection } from '../components/weekly-section';
import { RecommendedTopics } from '../components/recommended-topics';

export function LearningPlanPage() {
  const { data: plan, isLoading } = useLearningPlan();
  const generate = useGeneratePlan();
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);

  const runGenerate = (config: LearningPlanConfig, message: string) => {
    generate.mutate(config, {
      onSuccess: () => toast.success(message),
      onError: (error) =>
        toast.error('Could not build your plan', {
          description: getErrorMessage(error),
        }),
    });
  };

  return (
    <>
      <title>Learning plan · InterviewIQ AI</title>
      <PageHeader
        title="Learning Plan"
        description="A personalized roadmap that turns your weak areas into daily progress."
      />

      <Container className="py-8">
        {isLoading ? (
          <PlanSkeleton />
        ) : !plan ? (
          <div className="mx-auto max-w-2xl">
            <PlanSetupForm
              onGenerate={(config) => runGenerate(config, 'Your plan is ready')}
              isGenerating={generate.isPending}
            />
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            <PlanHeader
              plan={plan}
              onRegenerate={() => setConfirmRegenerate(true)}
            />
            {plan.weeklyGoals.map((goal) => (
              <WeeklySection
                key={goal.week}
                goal={goal}
                tasks={plan.dailyTasks.filter(
                  (t) => Math.ceil(t.day / 7) === goal.week,
                )}
              />
            ))}
            <RecommendedTopics topics={plan.recommendedTopics} />
          </div>
        )}
      </Container>

      <ConfirmDialog
        open={confirmRegenerate}
        onClose={() => setConfirmRegenerate(false)}
        onConfirm={() => {
          if (plan) runGenerate(plan.config, 'Fresh plan generated');
          setConfirmRegenerate(false);
        }}
        title="Regenerate your plan?"
        description="This builds a new plan and resets your current progress. This can't be undone."
        confirmLabel="Regenerate"
        isLoading={generate.isPending}
      />
    </>
  );
}

function PlanSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-72 w-full rounded-xl" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}
