import { HttpResponse } from 'msw';
import { API_BASE_URL } from '@/services/api/http';
import type { ApiErrorCode } from '@/services/api/errors';
import { verifyJwt } from './jwt';

/** Prefix a path with the shared API base (mirrors the real client). */
export const url = (path: string) => `${API_BASE_URL}${path}`;

/** Build a normalized error response the HTTP client knows how to parse. */
export function errorResponse(
  status: number,
  code: ApiErrorCode,
  message: string,
  fieldErrors?: Record<string, string>,
) {
  return HttpResponse.json({ code, message, fieldErrors }, { status });
}

/** Resolve the authenticated user id from the Authorization header, or null. */
export async function authenticate(request: Request): Promise<string | null> {
  const header = request.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) return null;
  const payload = await verifyJwt(header.slice(7));
  return payload?.sub ?? null;
}

/** 401 response used when a protected handler has no valid session. */
export const unauthorized = () =>
  errorResponse(401, 'unauthorized', 'Your session has expired.');
