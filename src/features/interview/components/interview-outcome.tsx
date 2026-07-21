import { Link } from 'react-router-dom';
import { RotateCcw, Sparkles } from 'lucide-react';
import type { InterviewSession } from '@/types/interview';
import { paths } from '@/constants/routes';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { InterviewSummaryCard } from './interview-summary-card';
import { ChatTranscript } from './chat-transcript';

/** End-of-interview view: summary, transcript, and a restart action. */
export function InterviewOutcome({
  session,
  onRestart,
  restartLabel = 'Start a new interview',
}: {
  session: InterviewSession;
  onRestart: () => void;
  restartLabel?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <InterviewSummaryCard session={session} />
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold">Transcript</h2>
        <ChatTranscript messages={session.messages} />
      </Card>
      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          to={paths.interviewReview(session.id)}
          className={buttonVariants()}
        >
          <Sparkles aria-hidden />
          Get detailed feedback
        </Link>
        <Button onClick={onRestart} variant="outline">
          <RotateCcw aria-hidden />
          {restartLabel}
        </Button>
      </div>
    </div>
  );
}
