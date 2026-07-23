// Machine-readable error codes the mock backend can hand back.
export type ApiErrorCode =
  | 'bad_request'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'validation_error'
  | 'network_error'
  | 'server_error';

// Validation messages keyed by form field name.
export type FieldErrors = Record<string, string>;

// What the HTTP client throws for any non-2xx (or a transport failure).
// Everything above the client can count on this shape, which keeps error
// handling uniform across features.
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

// Best-effort readable message out of any thrown value — the toast layer and
// error fallbacks use it so nobody ever sees "[object Object]".
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Something went wrong. Please try again.';
}
