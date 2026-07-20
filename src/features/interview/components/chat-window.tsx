import { useCallback, useEffect, useRef } from 'react';
import type { ChatMessage as ChatMessageType } from '@/types/interview';
import { ChatMessage } from './chat-message';
import { TypingIndicator } from './typing-indicator';

interface ChatWindowProps {
  messages: ChatMessageType[];
  isTyping: boolean;
  /** Animate the most recent interviewer message as it arrives. */
  animateLatest?: boolean;
}

export function ChatWindow({ messages, isTyping, animateLatest = true }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, isTyping, scrollToBottom]);

  // The id of the last interviewer message, which is the one that "types in".
  const lastInterviewerId = [...messages]
    .reverse()
    .find((m) => m.role === 'interviewer')?.id;

  return (
    <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
      {messages.map((msg) => (
        <ChatMessage
          key={msg.id}
          message={msg}
          animate={animateLatest && msg.id === lastInterviewerId}
          onTick={scrollToBottom}
        />
      ))}
      {isTyping && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
}
