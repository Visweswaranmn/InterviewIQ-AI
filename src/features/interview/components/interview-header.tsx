import { Clock, Square } from 'lucide-react';
import { cn, formatDuration } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useElapsedSeconds } from '../hooks/use-elapsed-seconds';

interface InterviewHeaderProps {
  role: string;
  questionsAsked: number;
  total: number;
  startedAt: number | null;
  running: boolean;
  onEnd: () => void;
  canEnd: boolean;
}

/** Sticky interview status bar: title, elapsed timer, progress, and end control. */
export function InterviewHeader({
  role,
  questionsAsked,
  total,
  startedAt,
  running,
  onEnd,
  canEnd,
}: InterviewHeaderProps) {
  const elapsed = useElapsedSeconds(startedAt, running);
  const current = Math.min(questionsAsked, total);
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="border-b bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">{role || 'Mock interview'}</h2>
          <p className="text-xs text-muted-foreground">
            Question {current} of {total}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-sm font-medium tabular-nums">
            <Clock className="size-4 text-muted-foreground" aria-hidden />
            {formatDuration(elapsed)}
          </span>
          <Button variant="outline" size="sm" onClick={onEnd} disabled={!canEnd}>
            <Square aria-hidden />
            End
          </Button>
        </div>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Interview progress"
      >
        <div
          className={cn('h-full rounded-full bg-primary transition-[width] duration-500')}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
