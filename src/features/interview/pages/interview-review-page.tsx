import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { ROUTES } from '@/constants/routes';
import { Container } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/layout/page-header';
import { FeedbackSection } from '@/features/feedback/components/feedback-section';
import { useInterviewSession } from '../hooks/use-interview-history';
import { InterviewSummaryCard } from '../components/interview-summary-card';
import { ChatTranscript } from '../components/chat-transcript';

export function InterviewReviewPage() {
  const { id = '' } = useParams();
  const { data: session, isLoading } = useInterviewSession(id);

  return (
    <>
      <title>Interview review · InterviewIQ AI</title>
      <PageHeader
        title={session ? `Review · ${session.config.role}` : 'Interview review'}
        description={
          session
            ? `Completed ${format(new Date(session.completedAt), "MMM d, yyyy 'at' h:mm a")}`
            : 'Review a past interview session.'
        }
        actions={
          <Link
            to={ROUTES.mockInterview}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="mr-1 inline size-4" aria-hidden />
            Mock interview
          </Link>
        }
      />

      <Container className="py-8">
        {isLoading ? (
          <div className="mx-auto max-w-3xl space-y-6">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        ) : !session ? (
          <NotFound />
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            <InterviewSummaryCard session={session} />
            <FeedbackSection sessionId={session.id} />
            <Card className="p-5">
              <h2 className="mb-4 text-base font-semibold">Transcript</h2>
              <ChatTranscript messages={session.messages} />
            </Card>
          </div>
        )}
      </Container>
    </>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-muted-foreground">
        This interview doesn't exist or was deleted.
      </p>
      <Link
        to={ROUTES.mockInterview}
        className="text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="mr-1 inline size-4" aria-hidden />
        Back to mock interview
      </Link>
    </div>
  );
}
