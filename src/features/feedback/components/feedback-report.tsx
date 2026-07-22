import { ArrowUpRight, Lightbulb } from 'lucide-react';
import {
  FEEDBACK_DIMENSION_META,
  type ImprovementStep,
  type InterviewFeedback,
} from '@/types/feedback';
import { cn, scoreBand } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScoreRing } from '@/components/ui/score-ring';
import { GeneratedByBadge } from '@/components/ai/generated-by-badge';
import { FeedbackRadar } from './feedback-radar';

const PRIORITY_VARIANT: Record<
  ImprovementStep['priority'],
  'destructive' | 'warning' | 'secondary'
> = {
  high: 'destructive',
  medium: 'warning',
  low: 'secondary',
};

/** Full multi-dimension feedback report for an interview session. */
export function FeedbackReport({ feedback }: { feedback: InterviewFeedback }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
            <ScoreRing value={feedback.overallScore} sublabel="/ 100" size={124} />
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold">Detailed feedback</h2>
                <GeneratedByBadge by={feedback.generatedBy} />
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feedback.summary}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dimension overview</CardTitle>
          </CardHeader>
          <CardContent>
            <FeedbackRadar dimensions={feedback.dimensions} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FEEDBACK_DIMENSION_META.map(({ key, label }) => (
          <DimensionCard
            key={key}
            label={label}
            dimension={feedback.dimensions[key]}
          />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lightbulb className="size-4 text-muted-foreground" aria-hidden />
            Improvement plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3">
            {feedback.improvementPlan.map((step, i) => (
              <li key={i} className="flex items-start gap-3 rounded-lg border p-3">
                <Badge
                  variant={PRIORITY_VARIANT[step.priority]}
                  className="mt-0.5 shrink-0 capitalize"
                >
                  {step.priority}
                </Badge>
                <div>
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

const BAR_TONE = {
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
} as const;

function barTone(score: number): string {
  return BAR_TONE[scoreBand(score)];
}

function DimensionCard({
  label,
  dimension,
}: {
  label: string;
  dimension: InterviewFeedback['dimensions'][keyof InterviewFeedback['dimensions']];
}) {
  return (
    <Card className="p-5">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">{label}</h3>
        <span className="text-sm font-semibold tabular-nums">
          {dimension.score}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full', barTone(dimension.score))}
          style={{ width: `${dimension.score}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{dimension.assessment}</p>
      {dimension.suggestions.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {dimension.suggestions.map((suggestion, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <ArrowUpRight
                className="mt-0.5 size-3.5 shrink-0 text-primary"
                aria-hidden
              />
              <span className="text-foreground/90">{suggestion}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
