import { cn } from '@/lib/utils';

/**
 * Content placeholder shown while data loads. Uses a shimmer sweep rather than
 * a bare pulse so long lists feel intentional instead of broken.
 */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md bg-muted',
        'after:absolute after:inset-0 after:-translate-x-full after:animate-shimmer',
        'after:bg-gradient-to-r after:from-transparent after:via-foreground/5 after:to-transparent',
        className,
      )}
      aria-hidden
      {...props}
    />
  );
}
