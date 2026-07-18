/**
 * Password hashing for the mock backend. Uses PBKDF2 (SHA-256) via Web Crypto
 * with a per-user random salt, so the mock never stores plaintext passwords —
 * mirroring how a real backend would treat credentials.
 */
const encoder = new TextEncoder();
const ITERATIONS = 100_000;
const KEY_LENGTH = 32;

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function deriveHash(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    KEY_LENGTH * 8,
  );
  return toHex(bits);
}

/** Hash a password, returning a `salt:hash` record for storage. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await deriveHash(password, salt);
  return `${toHex(salt.buffer)}:${hash}`;
}

/** Constant-work verification of a password against a stored `salt:hash`. */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [saltHex, expected] = stored.split(':');
  if (!saltHex || !expected) return false;
  const salt = new Uint8Array(
    saltHex.match(/.{2}/g)?.map((byte) => parseInt(byte, 16)) ?? [],
  );
  const actual = await deriveHash(password, salt);
  return actual === expected;
}
