import { Link } from 'react-router-dom';
import { BrainCircuit } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { APP } from '@/constants/app';
import { cn } from '@/lib/utils';

interface LogoProps {
  iconOnly?: boolean; // drop the wordmark — for the collapsed sidebar
  className?: string;
  to?: string;
}

// Gradient mark + wordmark. Links home unless you point it somewhere else.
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
