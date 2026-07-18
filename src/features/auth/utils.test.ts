import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/services/api/errors';
import { applyFieldErrors } from './utils';

describe('applyFieldErrors', () => {
  it('maps ApiError field messages onto the form', () => {
    const setError = vi.fn();
    const error = new ApiError('Conflict', {
      status: 409,
      code: 'conflict',
      fieldErrors: { email: 'Already registered' },
    });

    const applied = applyFieldErrors(error, setError);

    expect(applied).toBe(true);
    expect(setError).toHaveBeenCalledWith('email', {
      type: 'server',
      message: 'Already registered',
    });
  });

  it('does nothing for errors without field details', () => {
    const setError = vi.fn();
    const error = new ApiError('Unauthorized', {
      status: 401,
      code: 'unauthorized',
    });

    expect(applyFieldErrors(error, setError)).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });

  it('ignores non-API errors', () => {
    const setError = vi.fn();
    expect(applyFieldErrors(new Error('boom'), setError)).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});
