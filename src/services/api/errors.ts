/** Machine-readable error codes the mock backend can return. */
export type ApiErrorCode =
  | 'bad_request'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'validation_error'
  | 'network_error'
  | 'server_error';

/** Field-level validation messages keyed by form field name. */
export type FieldErrors = Record<string, string>;

/**
 * Normalized error thrown by the HTTP client for any non-2xx response (or a
 * transport failure). Every layer above the client can rely on this shape,
 * so error handling stays consistent across features.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly fieldErrors?: FieldErrors;

  constructor(
    message: string,
    options: { status: number; code: ApiErrorCode; fieldErrors?: FieldErrors },
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Best-effort, human-friendly message for any thrown value. Used by the toast
 * layer and error fallbacks so users never see `[object Object]`.
 */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Something went wrong. Please try again.';
}
