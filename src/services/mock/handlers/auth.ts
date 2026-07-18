import { http, HttpResponse, delay } from 'msw';
import type {
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
} from '@/types/auth';
import type { User } from '@/types/user';
import { env } from '@/lib/env';
import { createId } from '@/lib/utils';
import { API_BASE_URL } from '@/services/api/http';
import type { ApiErrorCode } from '@/services/api/errors';
import { signJwt, verifyJwt } from '../jwt';
import { hashPassword, verifyPassword } from '../password';
import {
  avatarColorFor,
  db,
  ensureSeeded,
  toPublicUser,
} from '../db';

const DAY_SECONDS = 60 * 60 * 24;
const RESET_TTL_MS = 1000 * 60 * 30; // 30 minutes

/** Build a normalized error response the HTTP client knows how to parse. */
function errorResponse(
  status: number,
  code: ApiErrorCode,
  message: string,
  fieldErrors?: Record<string, string>,
) {
  return HttpResponse.json({ code, message, fieldErrors }, { status });
}

async function issueSession(user: User, rememberMe: boolean): Promise<AuthResponse> {
  const ttlSeconds = rememberMe ? DAY_SECONDS * 30 : DAY_SECONDS;
  const token = await signJwt(
    { sub: user.id, email: user.email, name: user.name },
    ttlSeconds,
  );
  return { user, token, expiresAt: Date.now() + ttlSeconds * 1000 };
}

/** Resolve the authenticated user id from the Authorization header, or null. */
async function authenticate(request: Request): Promise<string | null> {
  const header = request.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) return null;
  const payload = await verifyJwt(header.slice(7));
  return payload?.sub ?? null;
}

const url = (path: string) => `${API_BASE_URL}${path}`;

export const authHandlers = [
  http.post(url('/auth/register'), async ({ request }) => {
    await ensureSeeded();
    await delay(env.VITE_API_LATENCY_MS);
    const body = (await request.json()) as RegisterRequest;

    if (db.findByEmail(body.email)) {
      return errorResponse(409, 'conflict', 'That email is already registered.', {
        email: 'An account with this email already exists.',
      });
    }

    const user: User = {
      id: createId('usr'),
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      avatarColor: avatarColorFor(body.email),
      createdAt: new Date().toISOString(),
    };
    db.insert({ ...user, passwordHash: await hashPassword(body.password) });

    return HttpResponse.json(await issueSession(user, true), { status: 201 });
  }),

  http.post(url('/auth/login'), async ({ request }) => {
    await ensureSeeded();
    await delay(env.VITE_API_LATENCY_MS);
    const body = (await request.json()) as LoginRequest;

    const record = db.findByEmail(body.email);
    const valid =
      record && (await verifyPassword(body.password, record.passwordHash));
    if (!record || !valid) {
      return errorResponse(
        401,
        'unauthorized',
        'Incorrect email or password.',
      );
    }

    return HttpResponse.json(
      await issueSession(toPublicUser(record), Boolean(body.rememberMe)),
    );
  }),

  http.post(url('/auth/forgot-password'), async ({ request }) => {
    await ensureSeeded();
    await delay(env.VITE_API_LATENCY_MS);
    const body = (await request.json()) as ForgotPasswordRequest;

    const record = db.findByEmail(body.email);
    // Always succeed to avoid leaking which emails are registered.
    const resetToken = createId('rst');
    if (record) db.createResetToken(record.id, resetToken, RESET_TTL_MS);

    return HttpResponse.json<ForgotPasswordResponse>({
      devResetToken: resetToken,
    });
  }),

  http.post(url('/auth/reset-password'), async ({ request }) => {
    await delay(env.VITE_API_LATENCY_MS);
    const body = (await request.json()) as ResetPasswordRequest;

    const userId = db.consumeResetToken(body.token);
    if (!userId) {
      return errorResponse(
        400,
        'bad_request',
        'This reset link is invalid or has expired.',
      );
    }

    db.update(userId, { passwordHash: await hashPassword(body.password) });
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(url('/auth/me'), async ({ request }) => {
    await delay(env.VITE_API_LATENCY_MS);
    const userId = await authenticate(request);
    const record = userId ? db.findById(userId) : undefined;
    if (!record) {
      return errorResponse(401, 'unauthorized', 'Your session has expired.');
    }
    return HttpResponse.json(toPublicUser(record));
  }),

  http.patch(url('/auth/profile'), async ({ request }) => {
    await delay(env.VITE_API_LATENCY_MS);
    const userId = await authenticate(request);
    if (!userId) {
      return errorResponse(401, 'unauthorized', 'Your session has expired.');
    }
    const body = (await request.json()) as UpdateProfileRequest;
    const updated = db.update(userId, {
      name: body.name.trim(),
      headline: body.headline?.trim() || undefined,
    });
    if (!updated) {
      return errorResponse(404, 'not_found', 'Account not found.');
    }
    return HttpResponse.json(toPublicUser(updated));
  }),

  http.post(url('/auth/change-password'), async ({ request }) => {
    await delay(env.VITE_API_LATENCY_MS);
    const userId = await authenticate(request);
    const record = userId ? db.findById(userId) : undefined;
    if (!record) {
      return errorResponse(401, 'unauthorized', 'Your session has expired.');
    }
    const body = (await request.json()) as ChangePasswordRequest;

    if (!(await verifyPassword(body.currentPassword, record.passwordHash))) {
      return errorResponse(422, 'validation_error', 'Current password is incorrect.', {
        currentPassword: 'Current password is incorrect.',
      });
    }

    db.update(record.id, { passwordHash: await hashPassword(body.newPassword) });
    return new HttpResponse(null, { status: 204 });
  }),
];
