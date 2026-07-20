import { useEffect } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { useInterview } from '../hooks/use-interview';
import { questionsAsked } from '../store/interview-store';
import { InterviewSetupForm } from '../components/interview-setup-form';
import { InterviewHeader } from '../components/interview-header';
import { ChatWindow } from '../components/chat-window';
import { ChatInput } from '../components/chat-input';
import { ChatTranscript } from '../components/chat-transcript';
import { InterviewSummaryCard } from '../components/interview-summary-card';
import { RecentInterviews } from '../components/recent-interviews';

export function MockInterviewPage() {
  const interview = useInterview();
  const { phase, reset } = interview;

  // Ephemeral: start fresh each visit, and clean up on leave.
  useEffect(() => reset, [reset]);

  return (
    <>
      <title>Mock interview · InterviewIQ AI</title>
      <PageHeader
        title="Mock Interview"
        description="Practice a realistic, conversational interview with an AI interviewer."
      />

      <Container className="py-8">
        {phase === 'setup' ? (
          <div className="mx-auto max-w-2xl space-y-6">
            <InterviewSetupForm onStart={interview.start} />
            <RecentInterviews />
          </div>
        ) : phase === 'completed' && interview.session ? (
          <CompletedView interview={interview} />
        ) : (
          <ActiveView interview={interview} />
        )}
      </Container>
    </>
  );
}

function ActiveView({ interview }: { interview: ReturnType<typeof useInterview> }) {
  const { config, messages, startedAt, isInterviewerTyping, isSummarizing } =
    interview;
  if (!config) return null;

  return (
    <Card className="mx-auto flex h-[72vh] max-w-3xl flex-col overflow-hidden p-0">
      <InterviewHeader
        role={config.role}
        questionsAsked={questionsAsked(messages)}
        total={config.questionCount}
        startedAt={startedAt}
        running={!isSummarizing}
        onEnd={interview.endEarly}
        canEnd={!isSummarizing && messages.length > 0}
      />

      <ChatWindow messages={messages} isTyping={isInterviewerTyping} />

      <div className="border-t p-4">
        {isSummarizing ? (
          <div className="flex items-center justify-center gap-2 py-1.5 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Wrapping up and scoring your interview…
          </div>
        ) : (
          <ChatInput
            onSend={interview.sendAnswer}
            disabled={isInterviewerTyping}
          />
        )}
      </div>
    </Card>
  );
}

function CompletedView({
  interview,
}: {
  interview: ReturnType<typeof useInterview>;
}) {
  const { session, reset } = interview;
  if (!session) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <InterviewSummaryCard session={session} />

      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold">Transcript</h2>
        <ChatTranscript messages={session.messages} />
      </Card>

      <div className="flex justify-center">
        <Button onClick={reset} variant="outline">
          <RotateCcw aria-hidden />
          Start a new interview
        </Button>
      </div>
    </div>
  );
}
