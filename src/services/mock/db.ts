import type { User } from '@/types/user';
import { hashPassword } from './password';

/**
 * A tiny localStorage-backed "database" for the mock backend. It persists users
 * (with hashed passwords) and password-reset tokens so accounts survive reloads,
 * exactly like the MSW + localStorage layer the app is designed around.
 */

interface StoredUser extends User {
  passwordHash: string;
}

interface ResetToken {
  userId: string;
  expiresAt: number;
}

const USERS_KEY = 'interviewiq-mock-users';
const RESET_KEY = 'interviewiq-mock-reset-tokens';

const AVATAR_COLORS = [
  '#6d5bf5',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
];

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

/** Pick a stable accent color from the user's email. */
export function avatarColorFor(email: string): string {
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] as string;
}

/** Strip the password hash before a user crosses the network boundary. */
export function toPublicUser(user: StoredUser): User {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

let seeded = false;

/** Seed a demo account once, so the login screen works on first visit. */
export async function ensureSeeded(): Promise<void> {
  if (seeded) return;
  seeded = true;

  const users = read<StoredUser[]>(USERS_KEY, []);
  if (users.some((u) => u.email === 'demo@interviewiq.ai')) return;

  users.push({
    id: 'usr_demo',
    name: 'Demo Candidate',
    email: 'demo@interviewiq.ai',
    headline: 'Aspiring Senior Frontend Engineer',
    avatarColor: avatarColorFor('demo@interviewiq.ai'),
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword('demo1234'),
  });
  write(USERS_KEY, users);
}

export const db = {
  listUsers(): StoredUser[] {
    return read<StoredUser[]>(USERS_KEY, []);
  },

  findByEmail(email: string): StoredUser | undefined {
    return this.listUsers().find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
  },

  findById(id: string): StoredUser | undefined {
    return this.listUsers().find((u) => u.id === id);
  },

  insert(user: StoredUser): StoredUser {
    const users = this.listUsers();
    users.push(user);
    write(USERS_KEY, users);
    return user;
  },

  update(id: string, patch: Partial<StoredUser>): StoredUser | undefined {
    const users = this.listUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return undefined;
    const updated = { ...(users[index] as StoredUser), ...patch };
    users[index] = updated;
    write(USERS_KEY, users);
    return updated;
  },

  remove(id: string): void {
    write(
      USERS_KEY,
      this.listUsers().filter((u) => u.id !== id),
    );
  },

  createResetToken(userId: string, token: string, ttlMs: number): void {
    const tokens = read<Record<string, ResetToken>>(RESET_KEY, {});
    tokens[token] = { userId, expiresAt: Date.now() + ttlMs };
    write(RESET_KEY, tokens);
  },

  consumeResetToken(token: string): string | undefined {
    const tokens = read<Record<string, ResetToken>>(RESET_KEY, {});
    const entry = tokens[token];
    if (!entry || entry.expiresAt <= Date.now()) return undefined;
    delete tokens[token];
    write(RESET_KEY, tokens);
    return entry.userId;
  },
};
