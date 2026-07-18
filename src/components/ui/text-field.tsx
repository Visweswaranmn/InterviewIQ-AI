import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input, type InputProps } from './input';
import { Label } from './label';

export interface TextFieldProps extends Omit<InputProps, 'hasError' | 'id'> {
  label: string;
  /** Validation message; when present the field renders in its error state. */
  error?: string;
  /** Helper text shown below the field when there's no error. */
  description?: string;
  containerClassName?: string;
}

/**
 * A complete, accessible form control: label, input, and error/description text
 * wired together with `htmlFor`, `aria-describedby`, and `aria-invalid`. Password
 * fields gain a show/hide toggle automatically. Designed to spread React Hook
 * Form's `register()` directly onto it.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    { label, error, description, type = 'text', containerClassName, className, ...props },
    ref,
  ) => {
    const id = useId();
    const errorId = `${id}-error`;
    const descriptionId = `${id}-description`;
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === 'password';
    const resolvedType = isPassword && showPassword ? 'text' : type;

    const describedBy = error
      ? errorId
      : description
        ? descriptionId
        : undefined;

    return (
      <div className={cn('space-y-1.5', containerClassName)}>
        <Label htmlFor={id}>{label}</Label>
        <div className="relative">
          <Input
            ref={ref}
            id={id}
            type={resolvedType}
            hasError={Boolean(error)}
            aria-describedby={describedBy}
            className={cn(isPassword && 'pr-10', className)}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </button>
          )}
        </div>
        {error ? (
          <p id={errorId} className="text-xs font-medium text-destructive">
            {error}
          </p>
        ) : description ? (
          <p id={descriptionId} className="text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    );
  },
);
TextField.displayName = 'TextField';
