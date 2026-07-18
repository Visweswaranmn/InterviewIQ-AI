import { AlertCircle, CheckCircle2, Info, type LucideIcon } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const alertVariants = cva(
  'flex items-start gap-3 rounded-lg border p-3 text-sm',
  {
    variants: {
      variant: {
        info: 'border-primary/20 bg-primary/5 text-foreground',
        success: 'border-success/25 bg-success/10 text-foreground',
        error: 'border-destructive/25 bg-destructive/10 text-foreground',
      },
    },
    defaultVariants: { variant: 'info' },
  },
);

const ICONS: Record<NonNullable<VariantProps<typeof alertVariants>['variant']>, LucideIcon> = {
  info: Info,
  success: CheckCircle2,
  error: AlertCircle,
};

const ICON_COLOR = {
  info: 'text-primary',
  success: 'text-success',
  error: 'text-destructive',
} as const;

export interface AlertProps extends VariantProps<typeof alertVariants> {
  children: React.ReactNode;
  className?: string;
}

/** Inline status message for form-level errors, confirmations, and hints. */
export function Alert({ variant = 'info', children, className }: AlertProps) {
  const resolved = variant ?? 'info';
  const Icon = ICONS[resolved];
  return (
    <div role="alert" className={cn(alertVariants({ variant }), className)}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', ICON_COLOR[resolved])} aria-hidden />
      <div className="flex-1">{children}</div>
    </div>
  );
}
