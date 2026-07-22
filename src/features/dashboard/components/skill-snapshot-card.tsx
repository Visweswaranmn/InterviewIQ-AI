import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { SkillSnapshotPoint } from '@/types/analytics';
import { cn, scoreBand } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const BAR_TONE = {
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
} as const;

function barTone(score: number): string {
  return BAR_TONE[scoreBand(score)];
}

function DeltaBadge({ delta }: { delta: number }) {
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-success">
        <TrendingUp className="size-3" aria-hidden />+{delta}
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-destructive">
        <TrendingDown className="size-3" aria-hidden />
        {delta}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
      <Minus className="size-3" aria-hidden />
    </span>
  );
}

/** Average per feedback dimension across all sessions, with an improvement delta. */
export function SkillSnapshotCard({ skills }: { skills: SkillSnapshotPoint[] }) {
  if (skills.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Skill snapshot</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Complete a mock interview and generate feedback to see your skill
            breakdown here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Skill snapshot</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {skills.map((skill) => (
          <div key={skill.key}>
            <div className="mb-1 flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{skill.label}</span>
              <div className="flex items-center gap-2">
                <DeltaBadge delta={skill.delta} />
                <span className="text-sm font-semibold tabular-nums">
                  {skill.average}
                </span>
              </div>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn('h-full rounded-full', barTone(skill.average))}
                style={{ width: `${skill.average}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
