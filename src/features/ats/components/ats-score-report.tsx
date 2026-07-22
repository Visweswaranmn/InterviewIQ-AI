import { Briefcase, Check, X } from 'lucide-react';
import { ATS_DIMENSION_META, type AtsScore } from '@/types/ats';
import { cn, scoreBand } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScoreRing } from '@/components/ui/score-ring';
import { GeneratedByBadge } from '@/components/ai/generated-by-badge';
import { AtsRadarChart } from './ats-radar-chart';
import { AtsChecklist } from './ats-checklist';

/** Full ATS scoring report with overview, radar, dimension bars, and checklist. */
export function AtsScoreReport({ score }: { score: AtsScore }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <OverviewCard score={score} />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dimension overview</CardTitle>
          </CardHeader>
          <CardContent>
            <AtsRadarChart dimensions={score.dimensions} />
          </CardContent>
        </Card>
      </div>

      <DimensionBreakdown score={score} />

      <div className="grid gap-6 lg:grid-cols-2">
        <MatchCard
          title="Keyword match"
          matched={score.dimensions.keywordMatch.matched ?? []}
          missing={score.dimensions.keywordMatch.missing ?? []}
        />
        <MatchCard
          title="Skills match"
          matched={score.dimensions.skillsMatch.matched ?? []}
          missing={score.dimensions.skillsMatch.missing ?? []}
        />
      </div>

      <AtsChecklist resumeId={score.resumeId} checklist={score.checklist} />
    </div>
  );
}

function OverviewCard({ score }: { score: AtsScore }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <ScoreRing value={score.overallScore} sublabel="ATS" size={132} />
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">ATS compatibility</h2>
            <GeneratedByBadge by={score.generatedBy} />
          </div>
          {score.jobTitle && (
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Briefcase className="size-4 text-muted-foreground" aria-hidden />
              {score.jobTitle}
            </p>
          )}
          <p className="text-sm leading-relaxed text-muted-foreground">
            {score.summary}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function DimensionBreakdown({ score }: { score: AtsScore }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Score breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {ATS_DIMENSION_META.map(({ key, label }) => {
          const dim = score.dimensions[key];
          return (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between gap-4">
                <span className="text-sm font-medium">{label}</span>
                <span className="text-sm font-semibold tabular-nums">
                  {dim.score}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn('h-full rounded-full', barTone(dim.score))}
                  style={{ width: `${dim.score}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{dim.detail}</p>
            </div>
          );
        })}
      </CardContent>
    </Card>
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

function MatchCard({
  title,
  matched,
  missing,
}: {
  title: string;
  matched: string[];
  missing: string[];
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ChipGroup
          icon={<Check className="size-3.5 text-success" aria-hidden />}
          label="Matched"
          items={matched}
          tone="success"
          empty="No matches found."
        />
        <ChipGroup
          icon={<X className="size-3.5 text-muted-foreground" aria-hidden />}
          label="Missing"
          items={missing}
          tone="muted"
          empty="Nothing important missing."
        />
      </CardContent>
    </Card>
  );
}

function ChipGroup({
  icon,
  label,
  items,
  tone,
  empty,
}: {
  icon: React.ReactNode;
  label: string;
  items: string[];
  tone: 'success' | 'muted';
  empty: string;
}) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {icon}
        {label}
      </p>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <span
              key={item}
              className={cn(
                'rounded-md px-2 py-0.5 text-xs font-medium',
                tone === 'success'
                  ? 'bg-success/12 text-success'
                  : 'border border-dashed border-border text-muted-foreground',
              )}
            >
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
