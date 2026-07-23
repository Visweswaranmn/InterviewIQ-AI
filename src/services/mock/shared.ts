import { HttpResponse } from 'msw';
import { API_BASE_URL } from '@/services/api/http';
import type { ApiErrorCode } from '@/services/api/errors';
import { verifyJwt } from './jwt';

// Prefix a path with the shared API base, same as the real client does.
export const url = (path: string) => `${API_BASE_URL}${path}`;

// Error response shaped the way the HTTP client expects to parse it.
export function errorResponse(
  status: number,
  code: ApiErrorCode,
  message: string,
  fieldErrors?: Record<string, string>,
) {
  return HttpResponse.json({ code, message, fieldErrors }, { status });
}

// Pull the user id out of the Authorization header, or null if there's none.
export async function authenticate(request: Request): Promise<string | null> {
  const header = request.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) return null;
  const payload = await verifyJwt(header.slice(7));
  return payload?.sub ?? null;
}

// 401 for when a protected handler can't find a valid session.
export const unauthorized = () =>
  errorResponse(401, 'unauthorized', 'Your session has expired.');
