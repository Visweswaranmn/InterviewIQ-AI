import { ArrowUpRight, Check, Clock } from 'lucide-react';
import type { InterviewSession } from '@/types/interview';
import { formatDuration } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScoreRing } from '@/components/ui/score-ring';
import { GeneratedByBadge } from '@/components/ai/generated-by-badge';

/** End-of-interview summary: overall score, narrative, strengths, and fixes. */
export function InterviewSummaryCard({ session }: { session: InterviewSession }) {
  const { summary } = session;
  const answers = session.messages.filter((m) => m.role === 'candidate').length;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Session summary</CardTitle>
          <GeneratedByBadge by={session.generatedBy} />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <ScoreRing value={summary.overallScore} sublabel="/ 100" size={120} />
          <div className="flex-1 space-y-2">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {summary.summary}
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden />
                {formatDuration(session.durationSec)}
              </span>
              <span>{answers} answers</span>
            </div>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <PointList
            title="What went well"
            items={summary.strengths}
            tone="success"
          />
          <PointList
            title="Focus next time"
            items={summary.improvements}
            tone="primary"
          />
        </div>
      </CardContent>
    </Card>
  );
}

function PointList({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: 'success' | 'primary';
}) {
  const Icon = tone === 'success' ? Check : ArrowUpRight;
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <Icon
              className={tone === 'success' ? 'mt-0.5 size-4 shrink-0 text-success' : 'mt-0.5 size-4 shrink-0 text-primary'}
              aria-hidden
            />
            <span className="text-foreground/90">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
