import { ApiError, type ApiErrorCode } from './errors';

// Everything goes through one base path so the MSW mock (or a real backend
// later) owns a single namespace.
export const API_BASE_URL = '/api';

// Rather than import the auth store here — services depending on features would
// invert the dependency graph — we read the token through a getter the auth
// layer registers at startup.
let authTokenGetter: () => string | null = () => null;

export function registerAuthTokenGetter(getter: () => string | null): void {
  authTokenGetter = getter;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown; // JSON-serializable, or FormData for multipart uploads
  skipAuth?: boolean; // don't attach Authorization (login/register)
}

const CODE_BY_STATUS: Record<number, ApiErrorCode> = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  422: 'validation_error',
};

// Fire the request, attach auth, and turn transport failures into ApiError.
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

// Typed JSON fetch: serializes the body, attaches the bearer token, and turns
// any failure (HTTP or transport) into a normalized ApiError.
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

// For file previews/downloads — binary content as a Blob.
export async function apiFetchBlob(
  path: string,
  options: RequestOptions = {},
): Promise<Blob> {
  const response = await request(path, options);
  if (!response.ok) await throwApiError(response);
  return response.blob();
}
