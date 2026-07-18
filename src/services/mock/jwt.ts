/**
 * A small, dependency-free HS256 JWT implementation used by the mock backend.
 * It signs and verifies tokens with Web Crypto (HMAC-SHA256) so the mock
 * behaves like a real JWT-issuing API — tokens are structurally valid and
 * tamper-evident, not just opaque strings.
 *
 * The secret is a build-time constant purely because this is a client-side
 * mock; a real backend would keep it server-side.
 */
const MOCK_JWT_SECRET = 'interviewiq-mock-secret-do-not-use-in-prod';

export interface JwtPayload {
  /** Subject — the user id. */
  sub: string;
  email: string;
  name: string;
  /** Issued-at (seconds since epoch). */
  iat: number;
  /** Expiry (seconds since epoch). */
  exp: number;
}

const encoder = new TextEncoder();

function base64UrlEncode(input: string): string {
  return btoa(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(input: string): string {
  const padded = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(input.length / 4) * 4, '=');
  return atob(padded);
}

async function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(MOCK_JWT_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function sign(data: string): Promise<string> {
  const key = await getKey();
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  const bytes = new Uint8Array(signature);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return base64UrlEncode(binary);
}

/** Issue a signed token for `claims`, expiring `ttlSeconds` from now. */
export async function signJwt(
  claims: Pick<JwtPayload, 'sub' | 'email' | 'name'>,
  ttlSeconds: number,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: JwtPayload = {
    ...claims,
    iat: now,
    exp: now + ttlSeconds,
  };

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = await sign(`${header}.${body}`);
  return `${header}.${body}.${signature}`;
}

/**
 * Verify a token's signature and expiry. Returns the decoded payload, or
 * `null` if the token is malformed, tampered with, or expired.
 */
export async function verifyJwt(token: string): Promise<JwtPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts as [string, string, string];

  const expected = await sign(`${header}.${body}`);
  if (expected !== signature) return null;

  let payload: JwtPayload;
  try {
    payload = JSON.parse(base64UrlDecode(body)) as JwtPayload;
  } catch {
    return null;
  }

  if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) {
    return null;
  }

  return payload;
}

/**
 * Decode a token's payload without verifying it. Handy on the client for
 * reading expiry to decide whether a stored session is still worth trusting.
 */
export function decodeJwt(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(base64UrlDecode(parts[1] as string)) as JwtPayload;
  } catch {
    return null;
  }
}
