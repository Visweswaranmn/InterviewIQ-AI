import { RefreshCw, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { getErrorMessage } from '@/services/api/errors';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/store/toast-store';
import { useFeedback, useGenerateFeedback } from '../hooks/use-feedback';
import { FeedbackReport } from './feedback-report';

/**
 * Detailed-feedback area for a completed session. Fetches any stored feedback
 * and lets the user generate (or re-generate) a full evaluation.
 */
export function FeedbackSection({ sessionId }: { sessionId: string }) {
  const { data: feedback, isLoading } = useFeedback(sessionId);
  const generate = useGenerateFeedback(sessionId);

  const handleGenerate = () => {
    generate.mutate(undefined, {
      onSuccess: () => toast.success('Feedback ready'),
      onError: (error) =>
        toast.error('Could not generate feedback', {
          description: getErrorMessage(error),
        }),
    });
  };

  if (isLoading) {
    return <Skeleton className="h-48 w-full rounded-xl" />;
  }

  if (generate.isPending) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <Sparkles className="size-8 animate-pulse text-primary" aria-hidden />
          <p className="font-medium">Evaluating your interview…</p>
          <p className="text-sm text-muted-foreground">
            Scoring confidence, communication, technical depth, and more.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!feedback) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles className="size-7" aria-hidden />
          </span>
          <div className="max-w-sm space-y-1.5">
            <h2 className="text-lg font-semibold">Get detailed feedback</h2>
            <p className="text-sm text-muted-foreground">
              A full evaluation across confidence, communication, technical
              accuracy, clarity, and more — with an improvement plan.
            </p>
          </div>
          <Button size="lg" onClick={handleGenerate}>
            <Sparkles aria-hidden />
            Generate detailed feedback
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Generated {format(new Date(feedback.createdAt), "MMM d, yyyy 'at' h:mm a")}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={handleGenerate}
          isLoading={generate.isPending}
        >
          <RefreshCw aria-hidden />
          Re-generate
        </Button>
      </div>
      <FeedbackReport feedback={feedback} />
    </div>
  );
}
