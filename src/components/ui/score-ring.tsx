import { cn } from '@/lib/utils';

interface ScoreRingProps {
  /** 0–100. */
  value: number;
  size?: number;
  strokeWidth?: number;
  /** Large centered label; defaults to the value. */
  label?: string;
  sublabel?: string;
  className?: string;
}

/** Map a score to a semantic color band. */
function toneFor(value: number): string {
  if (value >= 75) return 'text-success';
  if (value >= 50) return 'text-warning';
  return 'text-destructive';
}

/**
 * Circular score gauge. The colored arc length encodes the value and its hue
 * encodes the band (good / needs work / poor), so it reads at a glance.
 */
export function ScoreRing({
  value,
  size = 120,
  strokeWidth = 10,
  label,
  sublabel,
  className,
}: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const tone = toneFor(clamped);

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Score ${clamped} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn('transition-[stroke-dashoffset] duration-700 ease-out', tone)}
          style={{ stroke: 'currentColor' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('text-2xl font-bold tabular-nums', tone)}>
          {label ?? clamped}
        </span>
        {sublabel && (
          <span className="text-[11px] font-medium text-muted-foreground">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
