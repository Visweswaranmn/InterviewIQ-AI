import { ApiError, type ApiErrorCode } from './errors';

/**
 * All app requests go through this base path so the MSW mock layer (and, later,
 * a real backend) can own a single namespace.
 */
export const API_BASE_URL = '/api';

/**
 * The HTTP client stays decoupled from feature code: instead of importing the
 * auth store (services → features would invert the dependency graph), it reads
 * the current token through a getter that the auth layer registers at startup.
 */
let authTokenGetter: () => string | null = () => null;

export function registerAuthTokenGetter(getter: () => string | null): void {
  authTokenGetter = getter;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  /** JSON-serializable body, or a FormData for multipart uploads. */
  body?: unknown;
  /** Skip attaching the Authorization header (e.g. for login/register). */
  skipAuth?: boolean;
}

const CODE_BY_STATUS: Record<number, ApiErrorCode> = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  422: 'validation_error',
};

/** Issue a request, attaching auth and normalizing transport failures. */
async function request(
  path: string,
  { body, skipAuth, headers, ...init }: RequestOptions,
): Promise<Response> {
  const finalHeaders = new Headers(headers);
  const isFormData = body instanceof FormData;

  // Let the browser set multipart boundaries; only set JSON type ourselves.
  if (body !== undefined && !isFormData) {
    finalHeaders.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = authTokenGetter();
    if (token) finalHeaders.set('Authorization', `Bearer ${token}`);
  }

  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Network request failed. Check your connection.', {
      status: 0,
      code: 'network_error',
    });
  }
}

/** Parse an error response body into a thrown ApiError. */
async function throwApiError(response: Response): Promise<never> {
  let payload: {
    message?: string;
    code?: ApiErrorCode;
    fieldErrors?: Record<string, string>;
  } = {};
  try {
    payload = (await response.json()) as typeof payload;
  } catch {
    // Non-JSON error body; fall back to status-based defaults.
  }
  throw new ApiError(payload.message ?? 'Request failed', {
    status: response.status,
    code: payload.code ?? CODE_BY_STATUS[response.status] ?? 'server_error',
    fieldErrors: payload.fieldErrors,
  });
}

/**
 * Typed JSON fetch wrapper. Serializes the body, attaches the bearer token, and
 * converts every failure — HTTP or transport — into a normalized {@link ApiError}.
 */
export async function apiFetch<TResponse>(
  path: string,
  options: RequestOptions = {},
): Promise<TResponse> {
  const response = await request(path, options);
  const raw = await response.text();
  const data: unknown = raw ? JSON.parse(raw) : undefined;
  if (!response.ok) await throwApiError(response);
  return data as TResponse;
}

/** Fetch binary content (file previews/downloads) as a Blob. */
export async function apiFetchBlob(
  path: string,
  options: RequestOptions = {},
): Promise<Blob> {
  const response = await request(path, options);
  if (!response.ok) await throwApiError(response);
  return response.blob();
}
