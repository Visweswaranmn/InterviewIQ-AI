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
  /** JSON-serializable request body; sets the Content-Type automatically. */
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

/**
 * Typed fetch wrapper. Serializes JSON, attaches the bearer token, and converts
 * every failure — HTTP or transport — into a normalized {@link ApiError}.
 */
export async function apiFetch<TResponse>(
  path: string,
  { body, skipAuth, headers, ...init }: RequestOptions = {},
): Promise<TResponse> {
  const finalHeaders = new Headers(headers);

  if (body !== undefined) {
    finalHeaders.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = authTokenGetter();
    if (token) finalHeaders.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Network request failed. Check your connection.', {
      status: 0,
      code: 'network_error',
    });
  }

  // 204 and empty bodies resolve to `undefined`.
  const raw = await response.text();
  const data: unknown = raw ? JSON.parse(raw) : undefined;

  if (!response.ok) {
    const payload = (data ?? {}) as {
      message?: string;
      code?: ApiErrorCode;
      fieldErrors?: Record<string, string>;
    };
    throw new ApiError(payload.message ?? 'Request failed', {
      status: response.status,
      code: payload.code ?? CODE_BY_STATUS[response.status] ?? 'server_error',
      fieldErrors: payload.fieldErrors,
    });
  }

  return data as TResponse;
}
