import { RefreshCw, Target } from 'lucide-react';
import type { LearningPlan } from '@/types/learning';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GeneratedByBadge } from '@/components/ai/generated-by-badge';

interface PlanHeaderProps {
  plan: LearningPlan;
  onRegenerate: () => void;
}

export function PlanHeader({ plan, onRegenerate }: PlanHeaderProps) {
  const total = plan.dailyTasks.length;
  const done = plan.dailyTasks.filter((t) => t.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>
                {plan.config.durationWeeks}-week plan · {plan.config.role}
              </CardTitle>
              <GeneratedByBadge by={plan.generatedBy} />
            </div>
            <p className="text-sm text-muted-foreground">
              {done} of {total} tasks complete
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onRegenerate}>
            <RefreshCw aria-hidden />
            Regenerate
          </Button>
        </div>

        <div
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Plan completion"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </CardHeader>

      {plan.weakAreas.length > 0 && (
        <CardContent>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Target className="size-3.5" aria-hidden />
            Targeting your weak areas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {plan.weakAreas.map((area) => (
              <span
                key={area}
                className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
              >
                {area}
              </span>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
