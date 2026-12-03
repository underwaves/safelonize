export interface WorkerKVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete?(key: string): Promise<void>;
}

export interface WorkerEnv {
  SAFELONIZE_KV?: WorkerKVNamespace;
  ASSETS?: {
    fetch: typeof fetch;
  };
  SESSION_SECRET?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_PASSWORD_HASH?: string;
  ENVIRONMENT?: string;
}

export const SESSION_COOKIE_NAME = 'safelonize_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const REVOKED_SESSION_PREFIX = 'safelonize_revoked_jti:';
const LOGIN_RL_PREFIX = 'safelonize_rl_login:';
const REVIEW_RL_PREFIX = 'safelonize_rl_review:';

export interface SessionPayload {
  sub: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

interface RateLimitState {
  count: number;
  resetAt: number;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest('SHA-256', toArrayBuffer(textEncoder.encode(value)));
  return new Uint8Array(digest);
}

export async function sha256Hex(value: string): Promise<string> {
  const bytes = await sha256Bytes(value);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    toArrayBuffer(textEncoder.encode(secret)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function createPbkdf2Hash(
  password: string,
  saltBytes: Uint8Array = crypto.getRandomValues(new Uint8Array(16)),
  iterations = 100_000
): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(textEncoder.encode(password)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: toArrayBuffer(saltBytes),
      iterations,
    },
    keyMaterial,
    256
  );
  const hashBytes = new Uint8Array(derivedBits);
  return `pbkdf2_sha256$${iterations}$${toBase64Url(saltBytes)}$${toBase64Url(hashBytes)}`;
}

/**
 * Verifies a plaintext password against Worker secret bindings.
 * Supports:
 * - ADMIN_PASSWORD_HASH in `pbkdf2_sha256$<iterations>$<b64url_salt>$<b64url_hash>` format
 * - ADMIN_PASSWORD_HASH in `sha256$<hex>` format
 * - ADMIN_PASSWORD plain secret (compared via SHA-256 constant-time digest)
 */
export async function verifyAdminPassword(
  candidatePassword: string,
  env: WorkerEnv
): Promise<{ configured: boolean; valid: boolean }> {
  if (typeof candidatePassword !== 'string' || candidatePassword.length === 0 || candidatePassword.length > 256) {
    const hasConfig = Boolean(env.ADMIN_PASSWORD_HASH?.trim() || env.ADMIN_PASSWORD?.trim());
    return { configured: hasConfig, valid: false };
  }

  const configuredHash = env.ADMIN_PASSWORD_HASH?.trim();
  if (configuredHash) {
    if (configuredHash.startsWith('pbkdf2_sha256$')) {
      const parts = configuredHash.split('$');
      if (parts.length !== 4) {
        return { configured: true, valid: false };
      }
      const iterations = Number.parseInt(parts[1], 10);
      const saltBytes = fromBase64Url(parts[2]);
      const expectedHashBytes = fromBase64Url(parts[3]);
      if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > 500_000 || !saltBytes || !expectedHashBytes) {
        return { configured: true, valid: false };
      }
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        toArrayBuffer(textEncoder.encode(candidatePassword)),
        'PBKDF2',
        false,
        ['deriveBits']
      );
      const derived = await crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          hash: 'SHA-256',
          salt: toArrayBuffer(saltBytes),
          iterations,
        },
        keyMaterial,
        expectedHashBytes.length * 8
      );
      return {
        configured: true,
        valid: constantTimeEqualBytes(new Uint8Array(derived), expectedHashBytes),
      };
    }

    if (configuredHash.startsWith('sha256$')) {
      const expectedHex = configuredHash.slice('sha256$'.length).toLowerCase();
      if (!/^[a-f0-9]{64}$/.test(expectedHex)) {
        return { configured: true, valid: false };
      }
      const actualHex = await sha256Hex(candidatePassword);
      return {
        configured: true,
        valid: constantTimeEqualBytes(textEncoder.encode(actualHex), textEncoder.encode(expectedHex)),
      };
    }

    return { configured: true, valid: false };
  }

  const configuredPlain = env.ADMIN_PASSWORD?.trim();
  if (configuredPlain) {
    const [candidateDigest, expectedDigest] = await Promise.all([
      sha256Bytes(candidatePassword),
      sha256Bytes(configuredPlain),
    ]);
    return {
      configured: true,
      valid: constantTimeEqualBytes(candidateDigest, expectedDigest),
    };
  }

  return { configured: false, valid: false };
}

export async function signSessionToken(
  secret: string,
  nowMs = Date.now(),
  ttlSeconds = SESSION_TTL_SECONDS
): Promise<{ token: string; payload: SessionPayload }> {
  const iat = Math.floor(nowMs / 1000);
  const exp = iat + ttlSeconds;
  const payload: SessionPayload = {
    sub: 'admin',
    jti: crypto.randomUUID(),
    iat,
    exp,
  };
  const payloadSegment = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, toArrayBuffer(textEncoder.encode(payloadSegment)));
  const sigSegment = toBase64Url(new Uint8Array(sig));
  return {
    token: `${payloadSegment}.${sigSegment}`,
    payload,
  };
}

export async function verifySessionToken(
  token: string | null | undefined,
  secret: string | undefined,
  kv?: WorkerKVNamespace,
  nowMs = Date.now()
): Promise<SessionPayload | null> {
  if (!token || !secret || secret.trim().length < 16) return null;

  const dotIndex = token.indexOf('.');
  if (dotIndex <= 0 || dotIndex !== token.lastIndexOf('.')) return null;

  const payloadSegment = token.slice(0, dotIndex);
  const sigSegment = token.slice(dotIndex + 1);
  const sigBytes = fromBase64Url(sigSegment);
  const payloadBytes = fromBase64Url(payloadSegment);
  if (!sigBytes || !payloadBytes) return null;

  const key = await importHmacKey(secret);
  const sigValid = await crypto.subtle.verify(
    'HMAC',
    key,
    toArrayBuffer(sigBytes),
    toArrayBuffer(textEncoder.encode(payloadSegment))
  );
  if (!sigValid) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(textDecoder.decode(payloadBytes));
  } catch {
    return null;
  }

  if (typeof parsed !== 'object' || parsed === null) return null;
  const obj = parsed as Record<string, unknown>;
  if (
    obj.sub !== 'admin' ||
    typeof obj.jti !== 'string' ||
    obj.jti.length < 8 ||
    typeof obj.iat !== 'number' ||
    typeof obj.exp !== 'number'
  ) {
    return null;
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (obj.exp <= nowSec || obj.iat > nowSec + 60) {
    return null;
  }

  if (kv) {
    const revoked = await kv.get(`${REVOKED_SESSION_PREFIX}${obj.jti}`);
    if (revoked === '1') {
      return null;
    }
  }

  return {
    sub: 'admin',
    jti: obj.jti,
    iat: obj.iat,
    exp: obj.exp,
  };
}

export async function revokeSessionToken(
  token: string | null,
  secret: string | undefined,
  kv?: WorkerKVNamespace,
  nowMs = Date.now()
): Promise<void> {
  if (!kv || !token || !secret) return;
  const payload = await verifySessionToken(token, secret, undefined, nowMs);
  if (!payload) return;
  const remaining = Math.max(60, payload.exp - Math.floor(nowMs / 1000));
  await kv.put(`${REVOKED_SESSION_PREFIX}${payload.jti}`, '1', { expirationTtl: remaining });
}

export function extractSessionCookie(request: Request): string | null {
  const cookieHeader = request.headers.get('Cookie');
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const name = part.slice(0, eqIndex).trim();
    if (name === SESSION_COOKIE_NAME) {
      return decodeURIComponent(part.slice(eqIndex + 1).trim());
    }
  }
  return null;
}

export function buildSessionCookieHeader(request: Request, token: string, maxAgeSeconds = SESSION_TTL_SECONDS): string {
  const isHttps = new URL(request.url).protocol === 'https:';
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttps) {
    attrs.push('Secure');
  }
  return attrs.join('; ');
}

export function buildClearSessionCookieHeader(request: Request): string {
  const isHttps = new URL(request.url).protocol === 'https:';
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttps) {
    attrs.push('Secure');
  }
  return attrs.join('; ');
}

export async function getClientIpHash(request: Request): Promise<string> {
  const rawIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';
  return sha256Hex(rawIp);
}

async function readRateLimit(kv: WorkerKVNamespace, key: string, nowMs: number): Promise<RateLimitState> {
  const raw = await kv.get(key);
  if (!raw) {
    return { count: 0, resetAt: 0 };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<RateLimitState>;
    if (
      typeof parsed.count === 'number' &&
      typeof parsed.resetAt === 'number' &&
      parsed.resetAt > nowMs
    ) {
      return { count: parsed.count, resetAt: parsed.resetAt };
    }
  } catch {
    // Ignore malformed RL entry
  }
  return { count: 0, resetAt: 0 };
}

export async function isLoginRateLimited(
  kv: WorkerKVNamespace | undefined,
  ipHash: string,
  nowMs = Date.now(),
  maxAttempts = 5
): Promise<{ limited: boolean; retryAfterSeconds: number }> {
  if (!kv) return { limited: false, retryAfterSeconds: 0 };
  const state = await readRateLimit(kv, `${LOGIN_RL_PREFIX}${ipHash}`, nowMs);
  if (state.count >= maxAttempts && state.resetAt > nowMs) {
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((state.resetAt - nowMs) / 1000)),
    };
  }
  return { limited: false, retryAfterSeconds: 0 };
}

export async function recordFailedLoginAttempt(
  kv: WorkerKVNamespace | undefined,
  ipHash: string,
  nowMs = Date.now(),
  windowSeconds = 900
): Promise<void> {
  if (!kv) return;
  const key = `${LOGIN_RL_PREFIX}${ipHash}`;
  const state = await readRateLimit(kv, key, nowMs);
  const nextResetAt = state.resetAt > nowMs ? state.resetAt : nowMs + windowSeconds * 1000;
  const ttl = Math.max(60, Math.ceil((nextResetAt - nowMs) / 1000));
  await kv.put(key, JSON.stringify({ count: state.count + 1, resetAt: nextResetAt }), {
    expirationTtl: ttl,
  });
}

export async function clearLoginRateLimit(kv: WorkerKVNamespace | undefined, ipHash: string): Promise<void> {
  if (!kv) return;
  if (kv.delete) {
    await kv.delete(`${LOGIN_RL_PREFIX}${ipHash}`);
  } else {
    await kv.put(`${LOGIN_RL_PREFIX}${ipHash}`, JSON.stringify({ count: 0, resetAt: 0 }), {
      expirationTtl: 60,
    });
  }
}

export async function consumeReviewRateLimit(
  kv: WorkerKVNamespace | undefined,
  ipHash: string,
  nowMs = Date.now(),
  maxSubmissions = 3,
  windowSeconds = 3600
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  if (!kv) return { allowed: true, retryAfterSeconds: 0 };
  const key = `${REVIEW_RL_PREFIX}${ipHash}`;
  const state = await readRateLimit(kv, key, nowMs);
  if (state.count >= maxSubmissions && state.resetAt > nowMs) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((state.resetAt - nowMs) / 1000)),
    };
  }
  const nextResetAt = state.resetAt > nowMs ? state.resetAt : nowMs + windowSeconds * 1000;
  const ttl = Math.max(60, Math.ceil((nextResetAt - nowMs) / 1000));
  await kv.put(key, JSON.stringify({ count: state.count + 1, resetAt: nextResetAt }), {
    expirationTtl: ttl,
  });
  return { allowed: true, retryAfterSeconds: 0 };
}
