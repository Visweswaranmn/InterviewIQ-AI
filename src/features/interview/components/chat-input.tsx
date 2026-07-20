import { useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

/** Answer composer: Enter sends, Shift+Enter inserts a newline. */
export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('');

  const send = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  };

  return (
    <div className="flex items-end gap-2">
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        placeholder="Type your answer…"
        disabled={disabled}
        rows={2}
        className="min-h-11 flex-1 resize-none"
        aria-label="Your answer"
      />
      <Button
        size="icon"
        className="size-11 shrink-0"
        onClick={send}
        disabled={disabled || value.trim() === ''}
        aria-label="Send answer"
      >
        <SendHorizontal aria-hidden />
      </Button>
    </div>
  );
}
