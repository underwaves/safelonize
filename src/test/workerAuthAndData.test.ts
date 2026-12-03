import { describe, expect, it } from 'vitest';
import { handleWorkerRequest } from '../worker';
import { createPbkdf2Hash, signSessionToken, type WorkerEnv, type WorkerKVNamespace } from '../worker/security';
import { INITIAL_QUEUES, INITIAL_REVIEWS } from '../lib/mockData';

class MemoryKV implements WorkerKVNamespace {
  store = new Map<string, string>();

  async get(key: string): Promise<string | null> {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  async put(key: string, value: string): Promise<void> {
    this.store.set(key, value);
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }
}

const TEST_SESSION_SECRET = 'test-session-secret-with-more-than-32-chars!!';

function createTestEnv(overrides?: Partial<WorkerEnv>): WorkerEnv {
  return {
    SAFELONIZE_KV: new MemoryKV(),
    SESSION_SECRET: TEST_SESSION_SECRET,
    ADMIN_PASSWORD: 'correct-horse-battery-staple',
    ...overrides,
  };
}

function extractCookieValue(setCookieHeader: string | null): string {
  if (!setCookieHeader) return '';
  const firstSegment = setCookieHeader.split(';')[0] || '';
  return firstSegment.trim();
}

describe('Worker Security, Auth & Public/Admin Data Separation', () => {
  it('returns 401 for unauthenticated admin mutations and admin data endpoints', async () => {
    const env = createTestEnv();

    const saveRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'reviews', data: [] }),
      }),
      env
    );
    expect(saveRes.status).toBe(401);

    const resetRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/reset', { method: 'POST' }),
      env
    );
    expect(resetRes.status).toBe(401);

    const adminDataRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/data', { method: 'GET' }),
      env
    );
    expect(adminDataRes.status).toBe(401);

    const sessionRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/session', { method: 'GET' }),
      env
    );
    expect(sessionRes.status).toBe(200);
    expect(await sessionRes.json()).toEqual({ authenticated: false });
  });

  it('fails closed (503) when admin secrets are not configured', async () => {
    const env = createTestEnv({ ADMIN_PASSWORD: '', ADMIN_PASSWORD_HASH: '' });
    const loginRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'safelonize@2026' }),
      }),
      env
    );
    expect(loginRes.status).toBe(503);
  });

  it('issues HttpOnly Secure SameSite cookie on valid PBKDF2 password, allows save, and revokes on logout', async () => {
    const hash = await createPbkdf2Hash('my-ultra-secret-pass', new Uint8Array(16).fill(7), 20_000);
    const env = createTestEnv({
      ADMIN_PASSWORD: undefined,
      ADMIN_PASSWORD_HASH: hash,
    });

    const badLogin = await handleWorkerRequest(
      new Request('https://example.com/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' },
        body: JSON.stringify({ password: 'wrong-password' }),
      }),
      env
    );
    expect(badLogin.status).toBe(401);

    const okLogin = await handleWorkerRequest(
      new Request('https://example.com/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' },
        body: JSON.stringify({ password: 'my-ultra-secret-pass' }),
      }),
      env
    );
    expect(okLogin.status).toBe(200);

    const setCookie = okLogin.headers.get('Set-Cookie');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Secure');

    const cookiePair = extractCookieValue(setCookie);
    expect(cookiePair).toContain('safelonize_session=');

    const saveRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiePair,
        },
        body: JSON.stringify({ key: 'reviews', data: INITIAL_REVIEWS }),
      }),
      env
    );
    expect(saveRes.status).toBe(200);

    // Logout should clear cookie AND revoke token jti server-side
    const logoutRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/logout', {
        method: 'POST',
        headers: { Cookie: cookiePair },
      }),
      env
    );
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers.get('Set-Cookie')).toContain('Max-Age=0');

    // Replaying revoked session cookie must be rejected
    const replayRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiePair,
        },
        body: JSON.stringify({ key: 'reviews', data: [] }),
      }),
      env
    );
    expect(replayRes.status).toBe(401);
  });

  it('rejects tampered or expired session tokens and rate-limits login brute force', async () => {
    const env = createTestEnv();

    // Expired token (1 hour ago)
    const { token: expiredToken } = await signSessionToken(
      TEST_SESSION_SECRET,
      Date.now() - 7_200_000,
      60
    );
    const expiredRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/data', {
        method: 'GET',
        headers: { Cookie: `safelonize_session=${encodeURIComponent(expiredToken)}` },
      }),
      env
    );
    expect(expiredRes.status).toBe(401);

    // Tampered token
    const { token: validToken } = await signSessionToken(TEST_SESSION_SECRET);
    const tampered = `${validToken.slice(0, -3)}xxx`;
    const tamperedRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/data', {
        method: 'GET',
        headers: { Cookie: `safelonize_session=${encodeURIComponent(tampered)}` },
      }),
      env
    );
    expect(tamperedRes.status).toBe(401);

    // Brute force lockout after 5 failures
    for (let i = 0; i < 5; i += 1) {
      const attempt = await handleWorkerRequest(
        new Request('https://example.com/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '9.9.9.9' },
          body: JSON.stringify({ password: 'bad' }),
        }),
        env
      );
      expect(attempt.status).toBe(401);
    }

    const blockedAttempt = await handleWorkerRequest(
      new Request('https://example.com/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '9.9.9.9' },
        body: JSON.stringify({ password: 'correct-horse-battery-staple' }),
      }),
      env
    );
    expect(blockedAttempt.status).toBe(429);
  });

  it('excludes pending/hidden reviews and hidden queues from public GET /api/data while exposing them to admin', async () => {
    const kv = new MemoryKV();
    const mixedReviews = [
      { ...INITIAL_REVIEWS[0], id: 'rev-public', isApproved: true, isVisible: true },
      { ...INITIAL_REVIEWS[0], id: 'rev-pending', isApproved: false, isVisible: true },
      { ...INITIAL_REVIEWS[0], id: 'rev-hidden', isApproved: true, isVisible: false },
    ];
    const mixedQueues = [
      { ...INITIAL_QUEUES[0], id: 'q-public', isHidden: false },
      { ...INITIAL_QUEUES[0], id: 'q-hidden', queueCode: 'Q-SECRET', isHidden: true },
    ];

    await kv.put('safelonize_reviews', JSON.stringify(mixedReviews));
    await kv.put('safelonize_queues', JSON.stringify(mixedQueues));

    const env = createTestEnv({ SAFELONIZE_KV: kv });

    const publicRes = await handleWorkerRequest(
      new Request('https://example.com/api/data', { method: 'GET' }),
      env
    );
    expect(publicRes.status).toBe(200);
    expect(publicRes.headers.get('Cache-Control')).toContain('no-store');

    const publicBody = (await publicRes.json()) as {
      reviews: { id: string; isApproved: boolean; isVisible: boolean }[];
      queues: { id: string; isHidden: boolean }[];
    };

    expect(publicBody.reviews.map((r) => r.id)).toEqual(['rev-public']);
    expect(publicBody.reviews.some((r) => !r.isApproved || !r.isVisible)).toBe(false);
    expect(publicBody.queues.map((q) => q.id)).toEqual(['q-public']);
    expect(publicBody.queues.some((q) => q.isHidden)).toBe(false);

    // Authenticated admin receives unfiltered data
    const { token } = await signSessionToken(TEST_SESSION_SECRET);
    const adminRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/data', {
        method: 'GET',
        headers: { Cookie: `safelonize_session=${encodeURIComponent(token)}` },
      }),
      env
    );
    expect(adminRes.status).toBe(200);
    const adminBody = (await adminRes.json()) as {
      reviews: { id: string }[];
      queues: { id: string }[];
    };
    expect(adminBody.reviews).toHaveLength(3);
    expect(adminBody.queues).toHaveLength(2);
  });

  it('validates public review submissions, enforces server fields, rate-limits, and resists corrupt KV JSON', async () => {
    const kv = new MemoryKV();
    await kv.put('safelonize_reviews', '{corrupted json not an array');
    const env = createTestEnv({ SAFELONIZE_KV: kv });

    // Invalid JSON -> 400
    const badJson = await handleWorkerRequest(
      new Request('https://example.com/api/reviews/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '5.5.5.5' },
        body: '{oops',
      }),
      env
    );
    expect(badJson.status).toBe(400);

    // Invalid rating (float / out of range) -> 400 and does NOT corrupt KV further
    const badRating = await handleWorkerRequest(
      new Request('https://example.com/api/reviews/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '5.5.5.5' },
        body: JSON.stringify({
          clientName: 'Tester',
          serviceType: 'SCALE 01',
          rating: 6,
          comment: 'Nice art',
        }),
      }),
      env
    );
    expect(badRating.status).toBe(400);
    expect(await kv.get('safelonize_reviews')).toBe('{corrupted json not an array');

    // Valid submit ignores client-supplied isApproved: true and custom id, and handles corrupt KV safely
    const okSubmit = await handleWorkerRequest(
      new Request('https://example.com/api/reviews/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '5.5.5.6' },
        body: JSON.stringify({
          id: 'rev-spoofed',
          clientName: 'น้องเอม',
          serviceType: 'SCALE 01',
          rating: 5,
          comment: 'งานน่ารักมากเลยค่ะ ตรงเวลาสุดๆ',
          isApproved: true,
          isVisible: false,
        }),
      }),
      env
    );
    expect(okSubmit.status).toBe(201);
    const submitJson = (await okSubmit.json()) as {
      review: { id: string; isApproved: boolean; isVisible: boolean };
    };
    expect(submitJson.review.id).not.toBe('rev-spoofed');
    expect(submitJson.review.isApproved).toBe(false);
    expect(submitJson.review.isVisible).toBe(true);

    // Confirm corrupt KV didn't crash GET /api/data either
    const getRes = await handleWorkerRequest(
      new Request('https://example.com/api/data', { method: 'GET' }),
      env
    );
    expect(getRes.status).toBe(200);
  });

  it('enforces key allowlist and schema validation on POST /api/admin/save', async () => {
    const env = createTestEnv();
    const { token } = await signSessionToken(TEST_SESSION_SECRET);
    const cookie = `safelonize_session=${encodeURIComponent(token)}`;

    const disallowedKeyRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify({ key: 'adminPassword', data: 'hacked' }),
      }),
      env
    );
    expect(disallowedKeyRes.status).toBe(400);

    const invalidSchemaRes = await handleWorkerRequest(
      new Request('https://example.com/api/admin/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify({ key: 'queues', data: { notAnArray: true } }),
      }),
      env
    );
    expect(invalidSchemaRes.status).toBe(400);
  });
});
