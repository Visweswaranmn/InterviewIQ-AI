import { Bot } from 'lucide-react';

/** Interviewer "is typing" bubble with animated dots. */
export function TypingIndicator() {
  return (
    <div className="flex gap-3" aria-live="polite">
      <span className="sr-only">The interviewer is typing…</span>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Bot className="size-4" aria-hidden />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-muted px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
            style={{ animationDelay: `${i * 0.15}s` }}
            aria-hidden
          />
        ))}
      </div>
    </div>
  );
}
