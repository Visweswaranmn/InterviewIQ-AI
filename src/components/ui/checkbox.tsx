import { forwardRef, useId } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: React.ReactNode;
}

/**
 * A styled checkbox built on a visually-hidden native input, so it keeps full
 * keyboard, focus, and form semantics while showing a custom checkmark.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex items-center gap-2">
        <span className="relative inline-flex">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            className="peer size-4 cursor-pointer appearance-none rounded border border-input bg-background shadow-xs transition-colors checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
            {...props}
          />
          <Check
            className="pointer-events-none absolute left-0 top-0 size-4 scale-90 p-0.5 text-primary-foreground opacity-0 transition-opacity peer-checked:opacity-100"
            aria-hidden
          />
        </span>
        {label && (
          <label
            htmlFor={inputId}
            className={cn('cursor-pointer text-sm text-foreground', className)}
          >
            {label}
          </label>
        )}
      </div>
    );
  },
);
Checkbox.displayName = 'Checkbox';
