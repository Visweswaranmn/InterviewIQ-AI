import { describe, expect, it } from 'vitest';
import { decodeJwt, signJwt, verifyJwt } from './jwt';

const claims = { sub: 'usr_1', email: 'a@b.com', name: 'Ada' };

describe('jwt', () => {
  it('signs a token that it can verify', async () => {
    const token = await signJwt(claims, 60);
    const payload = await verifyJwt(token);
    expect(payload).toMatchObject(claims);
    expect(payload?.exp).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it('rejects a tampered token', async () => {
    const token = await signJwt(claims, 60);
    const tampered = `${token}x`;
    expect(await verifyJwt(tampered)).toBeNull();
  });

  it('rejects an expired token', async () => {
    const token = await signJwt(claims, -1);
    expect(await verifyJwt(token)).toBeNull();
  });

  it('returns null for malformed tokens', async () => {
    expect(await verifyJwt('not-a-token')).toBeNull();
    expect(decodeJwt('not-a-token')).toBeNull();
  });

  it('decodes without verifying', async () => {
    const token = await signJwt(claims, 60);
    expect(decodeJwt(token)).toMatchObject(claims);
  });
});
