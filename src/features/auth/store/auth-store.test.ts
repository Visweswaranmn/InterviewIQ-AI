import { beforeEach, describe, expect, it } from 'vitest';
import type { AuthResponse } from '@/types/auth';
import { signJwt } from '@/services/mock/jwt';
import { useAuthStore } from './auth-store';

function sessionWith(token: string): AuthResponse {
  return {
    token,
    expiresAt: Date.now() + 60_000,
    user: {
      id: 'usr_1',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      avatarColor: '#6d5bf5',
      createdAt: new Date().toISOString(),
    },
  };
}

describe('auth store', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('starts unauthenticated', () => {
    expect(useAuthStore.getState().isAuthenticated()).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('stores a session and reports authenticated for a valid token', async () => {
    const token = await signJwt(
      { sub: 'usr_1', email: 'ada@example.com', name: 'Ada Lovelace' },
      60,
    );
    useAuthStore.getState().setSession(sessionWith(token));

    expect(useAuthStore.getState().isAuthenticated()).toBe(true);
    expect(useAuthStore.getState().user?.email).toBe('ada@example.com');
  });

  it('treats an expired token as unauthenticated', async () => {
    const token = await signJwt(
      { sub: 'usr_1', email: 'ada@example.com', name: 'Ada Lovelace' },
      -10,
    );
    useAuthStore.getState().setSession(sessionWith(token));
    expect(useAuthStore.getState().isAuthenticated()).toBe(false);
  });

  it('clears the session', async () => {
    const token = await signJwt(
      { sub: 'usr_1', email: 'ada@example.com', name: 'Ada Lovelace' },
      60,
    );
    useAuthStore.getState().setSession(sessionWith(token));
    useAuthStore.getState().clearSession();

    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().isAuthenticated()).toBe(false);
  });
});
