import { Bot } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '@/types/interview';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { useCurrentUser } from '@/features/auth/hooks/use-auth';
import { TypewriterText } from './typewriter-text';

interface ChatMessageProps {
  message: ChatMessageType;
  /** Animate the interviewer's text as it "types". */
  animate?: boolean;
  onTick?: () => void;
}

export function ChatMessage({ message, animate = false, onTick }: ChatMessageProps) {
  const user = useCurrentUser();
  const isInterviewer = message.role === 'interviewer';

  return (
    <div className={cn('flex gap-3', !isInterviewer && 'flex-row-reverse')}>
      {isInterviewer ? (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Bot className="size-4" aria-hidden />
        </span>
      ) : (
        <Avatar
          name={user?.name ?? 'You'}
          color={user?.avatarColor}
          size="sm"
          className="size-8"
        />
      )}
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
          isInterviewer
            ? 'rounded-tl-sm bg-muted text-foreground'
            : 'rounded-tr-sm bg-primary text-primary-foreground',
        )}
      >
        {isInterviewer ? (
          <TypewriterText text={message.content} animate={animate} onTick={onTick} />
        ) : (
          <span className="whitespace-pre-wrap">{message.content}</span>
        )}
      </div>
    </div>
  );
}
