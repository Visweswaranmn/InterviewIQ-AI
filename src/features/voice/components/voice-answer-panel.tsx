import { useState } from 'react';
import { Mic, SendHorizontal, Square, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useSpeechRecognition } from '../hooks/use-speech-recognition';
import { useAudioRecorder } from '../hooks/use-audio-recorder';

interface VoiceAnswerPanelProps {
  onSend: (text: string) => void;
  /** Disabled while the interviewer is responding. */
  disabled?: boolean;
}

/**
 * Voice-first answer composer. Recording transcribes speech into the (editable)
 * answer box and captures audio for playback. Everything still works by typing,
 * so it degrades gracefully without a mic or speech support.
 */
export function VoiceAnswerPanel({ onSend, disabled }: VoiceAnswerPanelProps) {
  const [text, setText] = useState('');

  const recognition = useSpeechRecognition({
    onFinalTranscript: (chunk) =>
      setText((prev) => (prev ? `${prev} ${chunk}` : chunk)),
  });
  const recorder = useAudioRecorder();

  const isRecording = recognition.listening || recorder.recording;

  const toggleRecording = () => {
    if (isRecording) {
      recognition.stop();
      recorder.stop();
    } else {
      recognition.start();
      void recorder.start();
    }
  };

  const send = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    if (isRecording) {
      recognition.stop();
      recorder.stop();
    }
    onSend(trimmed);
    setText('');
    recorder.reset();
  };

  const clear = () => {
    setText('');
    recorder.reset();
  };

  const error = recognition.error ?? recorder.error;

  return (
    <div className="space-y-3">
      {!recognition.supported && (
        <p className="text-xs text-muted-foreground">
          Voice input isn't supported in this browser — type your answer below.
        </p>
      )}

      <div className="relative">
        <Textarea
          value={text + (recognition.interim ? ` ${recognition.interim}` : '')}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            isRecording ? 'Listening…' : 'Speak or type your answer…'
          }
          disabled={disabled}
          rows={3}
          className="min-h-24 resize-none pr-2"
          aria-label="Your answer"
        />
      </div>

      {recorder.audioUrl && (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-2">
          <span className="pl-1 text-xs font-medium text-muted-foreground">
            Your recording
          </span>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio controls src={recorder.audioUrl} className="h-8 flex-1" />
        </div>
      )}

      {error && <p className="text-xs font-medium text-destructive">{error}</p>}

      <div className="flex items-center gap-2">
        {recognition.supported && (
          <Button
            type="button"
            variant={isRecording ? 'destructive' : 'outline'}
            onClick={toggleRecording}
            disabled={disabled}
            className={cn(isRecording && 'animate-pulse')}
          >
            {isRecording ? <Square aria-hidden /> : <Mic aria-hidden />}
            {isRecording ? 'Stop' : 'Record'}
          </Button>
        )}

        {text && !isRecording && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={clear}
            aria-label="Clear answer"
          >
            <Trash2 aria-hidden />
          </Button>
        )}

        <Button
          type="button"
          className="ml-auto"
          onClick={send}
          disabled={disabled || text.trim() === ''}
        >
          <SendHorizontal aria-hidden />
          Send answer
        </Button>
      </div>
    </div>
  );
}
