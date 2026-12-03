import {
  INITIAL_GALLERY,
  INITIAL_QUEUES,
  INITIAL_RATES,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  TOS_SECTIONS,
} from './lib/mockData';
import type { ReviewItem, ShopSettings } from './lib/types';
import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  clearLoginRateLimit,
  consumeReviewRateLimit,
  extractSessionCookie,
  getClientIpHash,
  isLoginRateLimited,
  recordFailedLoginAttempt,
  revokeSessionToken,
  signSessionToken,
  verifyAdminPassword,
  verifySessionToken,
  type WorkerEnv,
  type WorkerKVNamespace,
} from './worker/security';
import {
  ALLOWED_SAVE_KEYS,
  filterPublicShopData,
  isValidGalleryList,
  isValidQueuesList,
  isValidRatesList,
  isValidReviewsList,
  isValidServicesList,
  isValidSettings,
  isValidTosList,
  MAX_ADMIN_PAYLOAD_BYTES,
  MAX_LOGIN_PAYLOAD_BYTES,
  MAX_REVIEW_PAYLOAD_BYTES,
  readJsonBody,
  safeParseKvJson,
  validateReviewSubmission,
  validateSavePayload,
  type SaveKey,
  type ShopDataPayload,
} from './worker/validation';

export type Env = WorkerEnv;

const KV_KEYS: Record<SaveKey, string> = {
  settings: 'safelonize_settings',
  gallery: 'safelonize_gallery',
  services: 'safelonize_services',
  rates: 'safelonize_rates',
  queues: 'safelonize_queues',
  reviews: 'safelonize_reviews',
  tos: 'safelonize_tos',
};

const API_BASE_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'X-Content-Type-Options': 'nosniff',
};

function jsonResponse(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...API_BASE_HEADERS,
      ...(extraHeaders || {}),
    },
  });
}

async function seedIfMissing(kv: WorkerKVNamespace, key: string, defaultValue: unknown): Promise<string | null> {
  const existing = await kv.get(key);
  if (existing !== null) {
    return existing;
  }
  const serialized = JSON.stringify(defaultValue);
  await kv.put(key, serialized);
  return serialized;
}

async function loadAllShopDataFromKv(kv: WorkerKVNamespace): Promise<ShopDataPayload> {
  const [settingsRaw, galleryRaw, servicesRaw, ratesRaw, queuesRaw, reviewsRaw, tosRaw] = await Promise.all([
    seedIfMissing(kv, KV_KEYS.settings, INITIAL_SETTINGS),
    seedIfMissing(kv, KV_KEYS.gallery, INITIAL_GALLERY),
    seedIfMissing(kv, KV_KEYS.services, INITIAL_SERVICES),
    seedIfMissing(kv, KV_KEYS.rates, INITIAL_RATES),
    seedIfMissing(kv, KV_KEYS.queues, INITIAL_QUEUES),
    seedIfMissing(kv, KV_KEYS.reviews, INITIAL_REVIEWS),
    seedIfMissing(kv, KV_KEYS.tos, TOS_SECTIONS),
  ]);

  const settings: ShopSettings = safeParseKvJson(settingsRaw, isValidSettings, INITIAL_SETTINGS);
  if (!settings.avatarUrl || settings.avatarUrl === '/decor/cms.png') {
    settings.avatarUrl = '/decor/avatar.svg';
  }
  if (!settings.scale01ImageUrl) {
    settings.scale01ImageUrl = INITIAL_SETTINGS.scale01ImageUrl;
  }
  if (!settings.scale02ImageUrl) {
    settings.scale02ImageUrl = INITIAL_SETTINGS.scale02ImageUrl;
  }

  return {
    settings,
    gallery: safeParseKvJson(galleryRaw, isValidGalleryList, INITIAL_GALLERY),
    services: safeParseKvJson(servicesRaw, isValidServicesList, INITIAL_SERVICES),
    rates: safeParseKvJson(ratesRaw, isValidRatesList, INITIAL_RATES),
    queues: safeParseKvJson(queuesRaw, isValidQueuesList, INITIAL_QUEUES),
    reviews: safeParseKvJson(reviewsRaw, isValidReviewsList, INITIAL_REVIEWS),
    tos: safeParseKvJson(tosRaw, isValidTosList, TOS_SECTIONS),
  };
}

async function authenticateAdminRequest(request: Request, env: WorkerEnv): Promise<boolean> {
  const token = extractSessionCookie(request);
  const payload = await verifySessionToken(token, env.SESSION_SECRET, env.SAFELONIZE_KV);
  return payload !== null;
}

export async function handleWorkerRequest(request: Request, env: WorkerEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  try {
    if (path.startsWith('/api/')) {
      const kv = env.SAFELONIZE_KV;
      if (!kv) {
        return jsonResponse({ error: 'ระบบฐานข้อมูลยังไม่พร้อมใช้งานค่ะ' }, 503);
      }

      // 1. Public shop data (filtered to exclude unapproved/hidden reviews and hidden queues)
      if (path === '/api/data' && method === 'GET') {
        const fullData = await loadAllShopDataFromKv(kv);
        return jsonResponse(filterPublicShopData(fullData));
      }

      // 2. Check current admin session status
      if (path === '/api/admin/session' && method === 'GET') {
        const authenticated = await authenticateAdminRequest(request, env);
        return jsonResponse({ authenticated });
      }

      // 3. Full unfiltered shop data for authenticated admin
      if (path === '/api/admin/data' && method === 'GET') {
        const authenticated = await authenticateAdminRequest(request, env);
        if (!authenticated) {
          return jsonResponse({ error: 'กรุณาเข้าสู่ระบบผู้ดูแลก่อนค่ะ' }, 401);
        }
        const fullData = await loadAllShopDataFromKv(kv);
        return jsonResponse(fullData);
      }

      // 4. Admin Login (rate limited + secret store password check + HMAC signed HttpOnly cookie)
      if (path === '/api/admin/login' && method === 'POST') {
        const sessionSecret = env.SESSION_SECRET?.trim();
        if (!sessionSecret || sessionSecret.length < 16) {
          return jsonResponse({ error: 'ระบบยังไม่ได้ตั้งค่า session secret ค่ะ' }, 503);
        }

        const ipHash = await getClientIpHash(request);
        const rateLimit = await isLoginRateLimited(kv, ipHash);
        if (rateLimit.limited) {
          return jsonResponse(
            { error: 'พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่นะคะ' },
            429,
            { 'Retry-After': String(rateLimit.retryAfterSeconds) }
          );
        }

        const parsedBody = await readJsonBody(request, MAX_LOGIN_PAYLOAD_BYTES);
        if (!parsedBody.ok) {
          return jsonResponse({ error: parsedBody.error }, parsedBody.status);
        }

        const body = parsedBody.value as Record<string, unknown>;
        const password = typeof body?.password === 'string' ? body.password : '';
        const verifyResult = await verifyAdminPassword(password, env);

        if (!verifyResult.configured) {
          return jsonResponse({ error: 'ระบบยังไม่ได้ตั้งค่ารหัสผ่านผู้ดูแลค่ะ' }, 503);
        }

        if (!verifyResult.valid) {
          await recordFailedLoginAttempt(kv, ipHash);
          return jsonResponse({ success: false, error: 'รหัสผ่านไม่ถูกต้องค่ะ' }, 401);
        }

        await clearLoginRateLimit(kv, ipHash);
        const { token } = await signSessionToken(sessionSecret);
        return jsonResponse(
          { success: true },
          200,
          { 'Set-Cookie': buildSessionCookieHeader(request, token) }
        );
      }

      // 5. Admin Logout (revoke token in KV + expire cookie)
      if (path === '/api/admin/logout' && method === 'POST') {
        const token = extractSessionCookie(request);
        await revokeSessionToken(token, env.SESSION_SECRET, kv);
        return jsonResponse(
          { success: true },
          200,
          { 'Set-Cookie': buildClearSessionCookieHeader(request) }
        );
      }

      // 6. Save specific data category (authenticated admin + key allowlist + schema validation)
      if (path === '/api/admin/save' && method === 'POST') {
        const authenticated = await authenticateAdminRequest(request, env);
        if (!authenticated) {
          return jsonResponse({ error: 'ไม่มีสิทธิ์เข้าถึง กรุณาเข้าสู่ระบบผู้ดูแลค่ะ' }, 401);
        }

        const parsedBody = await readJsonBody(request, MAX_ADMIN_PAYLOAD_BYTES);
        if (!parsedBody.ok) {
          return jsonResponse({ error: parsedBody.error }, parsedBody.status);
        }

        const body = parsedBody.value;
        if (typeof body !== 'object' || body === null || Array.isArray(body)) {
          return jsonResponse({ error: 'รูปแบบคำขอบันทึกไม่ถูกต้องค่ะ' }, 400);
        }

        const { key, data } = body as { key?: unknown; data?: unknown };
        if (typeof key !== 'string' || !ALLOWED_SAVE_KEYS.includes(key as SaveKey)) {
          return jsonResponse({ error: 'หมวดหมู่ข้อมูลไม่อยู่ในรายการที่อนุญาตค่ะ' }, 400);
        }

        const validKey = key as SaveKey;
        if (!validateSavePayload(validKey, data)) {
          return jsonResponse({ error: 'โครงสร้างหรือค่าของข้อมูลไม่ผ่านการตรวจสอบค่ะ' }, 400);
        }

        await kv.put(KV_KEYS[validKey], JSON.stringify(data));
        return jsonResponse({ success: true });
      }

      // 7. Reset all data defaults (authenticated admin only)
      if (path === '/api/admin/reset' && method === 'POST') {
        const authenticated = await authenticateAdminRequest(request, env);
        if (!authenticated) {
          return jsonResponse({ error: 'ไม่มีสิทธิ์เข้าถึง กรุณาเข้าสู่ระบบผู้ดูแลค่ะ' }, 401);
        }

        await Promise.all([
          kv.put(KV_KEYS.settings, JSON.stringify(INITIAL_SETTINGS)),
          kv.put(KV_KEYS.gallery, JSON.stringify(INITIAL_GALLERY)),
          kv.put(KV_KEYS.services, JSON.stringify(INITIAL_SERVICES)),
          kv.put(KV_KEYS.rates, JSON.stringify(INITIAL_RATES)),
          kv.put(KV_KEYS.queues, JSON.stringify(INITIAL_QUEUES)),
          kv.put(KV_KEYS.reviews, JSON.stringify(INITIAL_REVIEWS)),
          kv.put(KV_KEYS.tos, JSON.stringify(TOS_SECTIONS)),
        ]);

        return jsonResponse({ success: true });
      }

      // 8. Public review submission (rate limited + validated + server forced pending/ID)
      if (path === '/api/reviews/submit' && method === 'POST') {
        const ipHash = await getClientIpHash(request);
        const rateLimit = await consumeReviewRateLimit(kv, ipHash);
        if (!rateLimit.allowed) {
          return jsonResponse(
            { error: 'ส่งรีวิวถี่เกินไป กรุณารอสักครู่แล้วลองใหม่นะคะ' },
            429,
            { 'Retry-After': String(rateLimit.retryAfterSeconds) }
          );
        }

        const parsedBody = await readJsonBody(request, MAX_REVIEW_PAYLOAD_BYTES);
        if (!parsedBody.ok) {
          return jsonResponse({ error: parsedBody.error }, parsedBody.status);
        }

        const validation = validateReviewSubmission(parsedBody.value);
        if (!validation.ok) {
          return jsonResponse({ error: validation.error }, 400);
        }

        const existingReviewsRaw = await kv.get(KV_KEYS.reviews);
        const existingReviews = safeParseKvJson(existingReviewsRaw, isValidReviewsList, [...INITIAL_REVIEWS]);

        const newReview: ReviewItem = {
          id: `rev-${crypto.randomUUID()}`,
          clientName: validation.data.clientName,
          serviceType: validation.data.serviceType,
          rating: validation.data.rating,
          comment: validation.data.comment,
          isApproved: false,
          isVisible: true,
          createdAt: new Date().toISOString().split('T')[0],
        };

        const updatedReviews = [newReview, ...existingReviews];
        await kv.put(KV_KEYS.reviews, JSON.stringify(updatedReviews));

        return jsonResponse({ success: true, review: newReview }, 201);
      }

      return jsonResponse({ error: 'Not Found' }, 404);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  } catch (err) {
    console.error('Worker request error:', err instanceof Error ? err.message : 'Unknown error');
    return jsonResponse({ error: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์ค่ะ' }, 500);
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    return handleWorkerRequest(request, env);
  },
};
