import type { ChatMessage as ChatMessageType } from '@/types/interview';
import { ChatMessage } from './chat-message';

/** Renders a completed conversation statically (no typing animation). */
export function ChatTranscript({ messages }: { messages: ChatMessageType[] }) {
  return (
    <div className="space-y-5">
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} animate={false} />
      ))}
    </div>
  );
}
