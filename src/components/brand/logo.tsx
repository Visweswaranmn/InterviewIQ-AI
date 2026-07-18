import { Link } from 'react-router-dom';
import { BrainCircuit } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { APP } from '@/constants/app';
import { cn } from '@/lib/utils';

interface LogoProps {
  /** Hide the wordmark and show only the mark (useful in collapsed sidebars). */
  iconOnly?: boolean;
  className?: string;
  to?: string;
}

/** Brand lockup: gradient mark + wordmark, links home by default. */
export function Logo({ iconOnly = false, className, to = ROUTES.home }: LogoProps) {
  return (
    <Link
      to={to}
      aria-label={`${APP.name} home`}
      className={cn(
        'group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-chart-5 text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
        <BrainCircuit className="size-5" aria-hidden />
      </span>
      {!iconOnly && (
        <span className="text-lg font-semibold tracking-tight">
          Interview<span className="text-primary">IQ</span>
        </span>
      )}
    </Link>
  );
}
