import { useEffect, useRef, useState } from 'react';
import { Loader2, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';
import { PageHeader } from '@/components/layout/page-header';
import { useInterview } from '@/features/interview/hooks/use-interview';
import { questionsAsked } from '@/features/interview/store/interview-store';
import { InterviewSetupForm } from '@/features/interview/components/interview-setup-form';
import { InterviewHeader } from '@/features/interview/components/interview-header';
import { ChatWindow } from '@/features/interview/components/chat-window';
import { InterviewOutcome } from '@/features/interview/components/interview-outcome';
import { RecentInterviews } from '@/features/interview/components/recent-interviews';
import { useSpeechSynthesis } from '../hooks/use-speech-synthesis';
import { VoiceAnswerPanel } from '../components/voice-answer-panel';

export function VoiceInterviewPage() {
  const interview = useInterview();
  const { phase, reset } = interview;

  useEffect(() => reset, [reset]);

  return (
    <>
      <title>Voice interview · InterviewIQ AI</title>
      <PageHeader
        title="Voice Interview"
        description="Hear each question and answer out loud — a hands-free mock interview."
      />

      <Container className="py-8">
        {phase === 'setup' ? (
          <div className="mx-auto max-w-2xl space-y-6">
            <Alert variant="info">
              The interviewer speaks each question aloud, and your spoken answers
              are transcribed. You'll be asked for microphone access.
            </Alert>
            <InterviewSetupForm onStart={interview.start} />
            <RecentInterviews />
          </div>
        ) : phase === 'completed' && interview.session ? (
          <InterviewOutcome
            session={interview.session}
            onRestart={reset}
            restartLabel="Start a new voice interview"
          />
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
  const tts = useSpeechSynthesis();
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const spokenIdRef = useRef<string | null>(null);

  const lastInterviewer = [...messages]
    .reverse()
    .find((m) => m.role === 'interviewer');

  // Speak each new interviewer message once, when voice is enabled.
  useEffect(() => {
    if (!voiceEnabled || !tts.supported || !lastInterviewer) return;
    if (lastInterviewer.id !== spokenIdRef.current) {
      spokenIdRef.current = lastInterviewer.id;
      tts.speak(lastInterviewer.content);
    }
  }, [lastInterviewer, voiceEnabled, tts]);

  const toggleVoice = () => {
    setVoiceEnabled((enabled) => {
      if (enabled) tts.cancel();
      return !enabled;
    });
  };

  if (!config) return null;

  return (
    <Card className="mx-auto flex h-[74vh] max-w-3xl flex-col overflow-hidden p-0">
      <InterviewHeader
        role={config.role}
        questionsAsked={questionsAsked(messages)}
        total={config.questionCount}
        startedAt={startedAt}
        running={!isSummarizing}
        onEnd={interview.endEarly}
        canEnd={!isSummarizing && messages.length > 0}
      />

      {tts.supported && (
        <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2">
          <span className="text-xs text-muted-foreground">
            {tts.speaking ? 'Speaking…' : 'Interviewer voice'}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => lastInterviewer && tts.speak(lastInterviewer.content)}
              disabled={!voiceEnabled || !lastInterviewer}
            >
              <RefreshCw aria-hidden />
              Replay
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleVoice}
              aria-pressed={voiceEnabled}
              aria-label={voiceEnabled ? 'Mute interviewer voice' : 'Unmute interviewer voice'}
            >
              {voiceEnabled ? <Volume2 /> : <VolumeX />}
            </Button>
          </div>
        </div>
      )}

      <ChatWindow
        messages={messages}
        isTyping={isInterviewerTyping}
        animateLatest={false}
      />

      <div className="border-t p-4">
        {isSummarizing ? (
          <div className="flex items-center justify-center gap-2 py-1.5 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Wrapping up and scoring your interview…
          </div>
        ) : (
          <VoiceAnswerPanel
            onSend={interview.sendAnswer}
            disabled={isInterviewerTyping}
          />
        )}
      </div>
    </Card>
  );
}
