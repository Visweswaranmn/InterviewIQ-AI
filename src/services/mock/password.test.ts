import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password';

describe('password hashing', () => {
  it('produces a salted hash, not the plaintext', async () => {
    const stored = await hashPassword('secret123');
    expect(stored).toContain(':');
    expect(stored).not.toContain('secret123');
  });

  it('uses a unique salt per hash', async () => {
    const a = await hashPassword('secret123');
    const b = await hashPassword('secret123');
    expect(a).not.toEqual(b);
  });

  it('verifies a correct password', async () => {
    const stored = await hashPassword('secret123');
    expect(await verifyPassword('secret123', stored)).toBe(true);
  });

  it('rejects an incorrect password', async () => {
    const stored = await hashPassword('secret123');
    expect(await verifyPassword('wrong', stored)).toBe(false);
  });
});
