import { Bot, TrendingUp, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const WEEKLY_BARS = [42, 55, 48, 67, 61, 78, 84];

/**
 * A decorative, non-interactive mock of the product dashboard used in the
 * marketing hero. Built from primitives (no screenshots) so it stays crisp at
 * any resolution and adapts to light/dark automatically. Hidden from the
 * accessibility tree since it conveys no real content.
 */
export function AppPreview({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'w-full rounded-xl border bg-card p-4 shadow-lg sm:p-5',
        className,
      )}
    >
      {/* Readiness score + weekly progress */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-4 rounded-lg border bg-background/60 p-4">
          <ScoreRing value={78} />
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Interview Readiness
            </p>
            <p className="text-2xl font-bold">78%</p>
            <p className="inline-flex items-center gap-1 text-xs font-medium text-success">
              <TrendingUp className="size-3" /> +12 this week
            </p>
          </div>
        </div>

        <div className="flex-1 rounded-lg border bg-background/60 p-4">
          <p className="mb-3 text-xs font-medium text-muted-foreground">
            Weekly progress
          </p>
          <div className="flex h-16 items-end gap-1.5">
            {WEEKLY_BARS.map((height, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm bg-gradient-to-t from-primary/40 to-primary"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Mock interview transcript snippet */}
      <div className="mt-4 space-y-3 rounded-lg border bg-background/60 p-4">
        <ChatBubble role="ai">
          Tell me about a time you resolved a conflict within your team.
        </ChatBubble>
        <ChatBubble role="user">
          Sure — during a launch crunch two engineers disagreed on the caching
          strategy, so I set up a quick spike to measure both…
        </ChatBubble>
        <div className="flex items-center gap-2 pt-1">
          <span className="rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
            Clarity 8.5
          </span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
            Structure 9.0
          </span>
          <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-warning">
            Filler words 3
          </span>
        </div>
      </div>
    </div>
  );
}

function ScoreRing({ value }: { value: number }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative size-16 shrink-0">
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="6"
          className="stroke-muted"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-primary"
        />
      </svg>
    </div>
  );
}

function ChatBubble({
  role,
  children,
}: {
  role: 'ai' | 'user';
  children: React.ReactNode;
}) {
  const isAi = role === 'ai';
  return (
    <div className={cn('flex gap-2.5', !isAi && 'flex-row-reverse')}>
      <span
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-full',
          isAi
            ? 'bg-primary/10 text-primary'
            : 'bg-secondary text-secondary-foreground',
        )}
      >
        {isAi ? <Bot className="size-4" /> : <User className="size-4" />}
      </span>
      <p
        className={cn(
          'max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed',
          isAi
            ? 'rounded-tl-sm bg-muted text-foreground'
            : 'rounded-tr-sm bg-primary text-primary-foreground',
        )}
      >
        {children}
      </p>
    </div>
  );
}
