import { Link } from 'react-router-dom';
import { ChevronRight, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { paths } from '@/constants/routes';
import { cn, formatDuration } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useInterviewHistory } from '../hooks/use-interview-history';

/** Small score band color, matching the ScoreRing thresholds. */
function scoreTone(score: number): string {
  if (score >= 75) return 'text-success';
  if (score >= 50) return 'text-warning';
  return 'text-destructive';
}

export function RecentInterviews() {
  const { data, isLoading } = useInterviewHistory();

  if (isLoading) {
    return <Skeleton className="h-40 w-full rounded-xl" />;
  }
  if (!data || data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent sessions</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ul className="divide-y divide-border">
          {data.slice(0, 5).map((session) => (
            <li key={session.id}>
              <Link
                to={paths.interviewReview(session.id)}
                className="flex items-center gap-4 px-6 py-3 transition-colors hover:bg-accent/50"
              >
                <span
                  className={cn(
                    'text-lg font-bold tabular-nums',
                    scoreTone(session.summary.overallScore),
                  )}
                >
                  {session.summary.overallScore}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {session.config.role}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(session.completedAt), {
                      addSuffix: true,
                    })}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" aria-hidden />
                      {formatDuration(session.durationSec)}
                    </span>
                  </p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
