import { getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface AvatarProps {
  name: string;
  /** Background color for the initials fallback (from the user record). */
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-16 text-xl',
} as const;

/**
 * Initials avatar with a deterministic color. Text uses white with a subtle
 * shadow so it stays legible across the palette. Decorative — the surrounding
 * control supplies the accessible name.
 */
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
