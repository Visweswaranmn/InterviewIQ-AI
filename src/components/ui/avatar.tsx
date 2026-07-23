import { getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface AvatarProps {
  name: string;
  color?: string; // comes off the user record
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-16 text-xl',
} as const;

// Initials fallback avatar. Marked aria-hidden — whatever wraps it (a button,
// a link) is expected to carry the real accessible name.
export function Avatar({ name, color, size = 'md', className }: AvatarProps) {
  return (
    <span
      aria-hidden
      style={color ? { backgroundColor: color } : undefined}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white',
        !color && 'bg-primary',
        SIZES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
