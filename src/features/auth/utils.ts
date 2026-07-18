import type { Path, UseFormSetError, FieldValues } from 'react-hook-form';
import { isApiError } from '@/services/api/errors';

/**
 * Maps an ApiError's field-level messages onto a React Hook Form, so
 * server-side validation (e.g. "email already registered") lands on the right
 * input. Returns true if any field error was applied.
 */
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  if (!isApiError(error) || !error.fieldErrors) return false;
  let applied = false;
  for (const [field, message] of Object.entries(error.fieldErrors)) {
    setError(field as Path<T>, { type: 'server', message });
    applied = true;
  }
  return applied;
}
