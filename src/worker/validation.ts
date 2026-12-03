import type {
  GalleryItem,
  QueueItem,
  QueueStep,
  RateItem,
  ReviewItem,
  ServiceItem,
  ShopSettings,
  ShopStatus,
  TosSection,
} from '../lib/types';

export const ALLOWED_SAVE_KEYS = [
  'settings',
  'gallery',
  'services',
  'rates',
  'queues',
  'reviews',
  'tos',
] as const;

export type SaveKey = (typeof ALLOWED_SAVE_KEYS)[number];

export interface ShopDataPayload {
  settings: ShopSettings;
  gallery: GalleryItem[];
  services: ServiceItem[];
  rates: RateItem[];
  queues: QueueItem[];
  reviews: ReviewItem[];
  tos: TosSection[];
}

export const MAX_ADMIN_PAYLOAD_BYTES = 3 * 1024 * 1024; // 3 MB
export const MAX_REVIEW_PAYLOAD_BYTES = 16 * 1024; // 16 KB
export const MAX_LOGIN_PAYLOAD_BYTES = 4 * 1024; // 4 KB

const VALID_SHOP_STATUSES: readonly ShopStatus[] = ['OPEN', 'CLOSED', 'OPEN_BY_QUEUE'];
const VALID_GALLERY_CATEGORIES = new Set(['SCALE_01', 'SCALE_02', 'FORM', 'ACCOUNT', 'OTHER']);
const VALID_SERVICE_CATEGORIES = new Set(['CHIBI_01', 'CHIBI_02', 'FORM', 'ACCOUNT', 'OTHER']);
const VALID_RATE_SCALES = new Set(['SCALE_01', 'SCALE_02', 'FORM', 'ACCOUNT']);
const VALID_EXTRA_CHAR_MODES = new Set(['PERCENT_80', 'FULL_100', 'DOUBLE_EACH', 'CUSTOM_FIXED']);
const VALID_QUEUE_SCALES = new Set(['SCALE_01', 'SCALE_02', 'OTHER']);
const VALID_QUEUE_STEPS: readonly QueueStep[] = ['WAITING', 'SKETCH', 'LINEART', 'COLORING', 'DONE'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringWithMax(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.length <= maxLength;
}

function isSafeImageOrLinkUrl(value: unknown, maxLength = 750_000, allowEmpty = false): value is string {
  if (typeof value !== 'string' || value.length > maxLength) return false;
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);/i.test(trimmed)) return true;
  return false;
}

function isSafeExternalUrl(value: unknown, maxLength = 500): value is string {
  if (typeof value !== 'string' || value.length > maxLength) return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^https?:\/\//i.test(trimmed);
}

function isStringArray(value: unknown, maxItems: number, maxItemLen: number): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= maxItems &&
    value.every((item) => typeof item === 'string' && item.length <= maxItemLen)
  );
}

export function isValidSettings(value: unknown): value is ShopSettings {
  if (!isRecord(value)) return false;
  if (value.id !== undefined && !isStringWithMax(value.id, 120)) return false;
  if (value.updatedAt !== undefined && !isStringWithMax(value.updatedAt, 64)) return false;
  if (value.avatarUrl !== undefined && !isSafeImageOrLinkUrl(value.avatarUrl, 950_000, true)) return false;
  if (value.scale01ImageUrl !== undefined && !isSafeImageOrLinkUrl(value.scale01ImageUrl, 950_000, true)) return false;
  if (value.scale02ImageUrl !== undefined && !isSafeImageOrLinkUrl(value.scale02ImageUrl, 950_000, true)) return false;
  if (value.bgmYoutubeUrl !== undefined && !isSafeExternalUrl(value.bgmYoutubeUrl, 500)) return false;
  if (value.bgmTitle !== undefined && !isStringWithMax(value.bgmTitle, 140)) return false;

  return (
    isStringWithMax(value.shopName, 80) &&
    isStringWithMax(value.ownerNickname, 80) &&
    isStringWithMax(value.bio, 1200) &&
    typeof value.status === 'string' &&
    VALID_SHOP_STATUSES.includes(value.status as ShopStatus) &&
    isStringWithMax(value.announcement, 500) &&
    isSafeExternalUrl(value.contactFacebook, 300) &&
    isSafeExternalUrl(value.contactInstagram, 300) &&
    isStringWithMax(value.contactLine, 120) &&
    isStringWithMax(value.phone, 40) &&
    isStringArray(value.paymentMethods, 20, 200) &&
    isStringWithMax(value.noticeText, 400)
  );
}

export function isValidGalleryItem(value: unknown): value is GalleryItem {
  if (!isRecord(value)) return false;
  if (value.description !== undefined && !isStringWithMax(value.description, 1000)) return false;
  if (value.featured !== undefined && typeof value.featured !== 'boolean') return false;

  return (
    isStringWithMax(value.id, 100) &&
    value.id.trim().length > 0 &&
    isStringWithMax(value.title, 160) &&
    value.title.trim().length > 0 &&
    typeof value.category === 'string' &&
    VALID_GALLERY_CATEGORIES.has(value.category) &&
    isStringWithMax(value.categoryLabel, 120) &&
    isSafeImageOrLinkUrl(value.imageUrl, 1_500_000, false) &&
    isStringArray(value.tags, 20, 60) &&
    isStringWithMax(value.createdAt, 64) &&
    typeof value.sortOrder === 'number' &&
    Number.isFinite(value.sortOrder)
  );
}

export function isValidGalleryList(value: unknown): value is GalleryItem[] {
  return Array.isArray(value) && value.length <= 150 && value.every(isValidGalleryItem);
}

export function isValidServiceItem(value: unknown): value is ServiceItem {
  if (!isRecord(value)) return false;
  if (value.scaleName !== undefined && !isStringWithMax(value.scaleName, 80)) return false;
  if (
    value.sampleImages !== undefined &&
    (!Array.isArray(value.sampleImages) ||
      value.sampleImages.length > 20 ||
      !value.sampleImages.every((url) => isSafeImageOrLinkUrl(url, 750_000, false)))
  ) {
    return false;
  }

  return (
    isStringWithMax(value.id, 100) &&
    isStringWithMax(value.title, 160) &&
    typeof value.category === 'string' &&
    VALID_SERVICE_CATEGORIES.has(value.category) &&
    isStringWithMax(value.shortDesc, 400) &&
    isStringWithMax(value.fullDesc, 2000) &&
    typeof value.startingPrice === 'number' &&
    Number.isFinite(value.startingPrice) &&
    value.startingPrice >= 0 &&
    typeof value.isRushAllowed === 'boolean' &&
    isStringArray(value.features, 25, 240) &&
    typeof value.active === 'boolean' &&
    typeof value.sortOrder === 'number' &&
    Number.isFinite(value.sortOrder)
  );
}

export function isValidServicesList(value: unknown): value is ServiceItem[] {
  return Array.isArray(value) && value.length <= 50 && value.every(isValidServiceItem);
}

export function isValidRateItem(value: unknown): value is RateItem {
  if (!isRecord(value)) return false;
  if (value.isSampleOnly !== undefined && typeof value.isSampleOnly !== 'boolean') return false;
  if (
    value.extraCharMode !== undefined &&
    (typeof value.extraCharMode !== 'string' || !VALID_EXTRA_CHAR_MODES.has(value.extraCharMode))
  ) {
    return false;
  }
  if (
    value.extraCharFixedPrice !== undefined &&
    (typeof value.extraCharFixedPrice !== 'number' ||
      !Number.isFinite(value.extraCharFixedPrice) ||
      value.extraCharFixedPrice < 0 ||
      value.extraCharFixedPrice > 1_000_000)
  ) {
    return false;
  }
  if (
    !Array.isArray(value.bgOptions) ||
    value.bgOptions.length > 20 ||
    !value.bgOptions.every(
      (opt) =>
        isRecord(opt) &&
        isStringWithMax(opt.name, 120) &&
        typeof opt.price === 'number' &&
        Number.isFinite(opt.price) &&
        opt.price >= 0
    )
  ) {
    return false;
  }

  return (
    isStringWithMax(value.id, 100) &&
    isStringWithMax(value.name, 160) &&
    typeof value.scaleCode === 'string' &&
    VALID_RATE_SCALES.has(value.scaleCode) &&
    isStringWithMax(value.scaleTitle, 120) &&
    isStringWithMax(value.characterScaleNote, 300) &&
    typeof value.personalPrice === 'number' &&
    Number.isFinite(value.personalPrice) &&
    value.personalPrice >= 0 &&
    typeof value.commercialPrice === 'number' &&
    Number.isFinite(value.commercialPrice) &&
    value.commercialPrice >= 0 &&
    isStringWithMax(value.turnaroundTime, 200) &&
    isStringWithMax(value.rushNote, 200) &&
    isStringArray(value.details, 30, 240)
  );
}

export function isValidRatesList(value: unknown): value is RateItem[] {
  return Array.isArray(value) && value.length <= 30 && value.every(isValidRateItem);
}

export function isValidQueueItem(value: unknown): value is QueueItem {
  if (!isRecord(value)) return false;
  if (value.publicNote !== undefined && !isStringWithMax(value.publicNote, 300)) return false;
  if (value.customStatus !== undefined && !isStringWithMax(value.customStatus, 120)) return false;

  return (
    isStringWithMax(value.id, 100) &&
    isStringWithMax(value.queueCode, 60) &&
    isStringWithMax(value.clientHandle, 100) &&
    isStringWithMax(value.serviceName, 160) &&
    typeof value.scaleType === 'string' &&
    VALID_QUEUE_SCALES.has(value.scaleType) &&
    typeof value.characterCount === 'number' &&
    Number.isInteger(value.characterCount) &&
    value.characterCount >= 1 &&
    value.characterCount <= 50 &&
    typeof value.currentStep === 'string' &&
    VALID_QUEUE_STEPS.includes(value.currentStep as QueueStep) &&
    typeof value.progressPercent === 'number' &&
    Number.isFinite(value.progressPercent) &&
    value.progressPercent >= 0 &&
    value.progressPercent <= 100 &&
    typeof value.isRush === 'boolean' &&
    typeof value.isHidden === 'boolean' &&
    isStringWithMax(value.createdAt, 64) &&
    isStringWithMax(value.updatedAt, 64) &&
    typeof value.sortOrder === 'number' &&
    Number.isFinite(value.sortOrder)
  );
}

export function isValidQueuesList(value: unknown): value is QueueItem[] {
  return Array.isArray(value) && value.length <= 300 && value.every(isValidQueueItem);
}

export function isValidReviewItem(value: unknown): value is ReviewItem {
  if (!isRecord(value)) return false;
  if (value.screenshotUrl !== undefined && !isSafeImageOrLinkUrl(value.screenshotUrl, 750_000, true)) {
    return false;
  }

  return (
    isStringWithMax(value.id, 100) &&
    isStringWithMax(value.clientName, 80) &&
    isStringWithMax(value.serviceType, 100) &&
    typeof value.rating === 'number' &&
    Number.isInteger(value.rating) &&
    value.rating >= 1 &&
    value.rating <= 5 &&
    isStringWithMax(value.comment, 1200) &&
    typeof value.isApproved === 'boolean' &&
    typeof value.isVisible === 'boolean' &&
    isStringWithMax(value.createdAt, 64)
  );
}

export function isValidReviewsList(value: unknown): value is ReviewItem[] {
  return Array.isArray(value) && value.length <= 500 && value.every(isValidReviewItem);
}

export function isValidTosSection(value: unknown): value is TosSection {
  if (!isRecord(value)) return false;
  if (value.badge !== undefined && !isStringWithMax(value.badge, 80)) return false;

  return (
    isStringWithMax(value.id, 100) &&
    isStringWithMax(value.key, 60) &&
    isStringWithMax(value.titleTh, 200) &&
    isStringWithMax(value.titleEn, 200) &&
    isStringArray(value.items, 40, 500) &&
    typeof value.sortOrder === 'number' &&
    Number.isFinite(value.sortOrder)
  );
}

export function isValidTosList(value: unknown): value is TosSection[] {
  return Array.isArray(value) && value.length <= 40 && value.every(isValidTosSection);
}

export function validateSavePayload(key: SaveKey, data: unknown): boolean {
  switch (key) {
    case 'settings':
      return isValidSettings(data);
    case 'gallery':
      return isValidGalleryList(data);
    case 'services':
      return isValidServicesList(data);
    case 'rates':
      return isValidRatesList(data);
    case 'queues':
      return isValidQueuesList(data);
    case 'reviews':
      return isValidReviewsList(data);
    case 'tos':
      return isValidTosList(data);
  }
}

export interface ReviewSubmissionInput {
  clientName: string;
  serviceType: string;
  rating: number;
  comment: string;
}

export type ReviewSubmissionResult =
  | { ok: true; data: ReviewSubmissionInput }
  | { ok: false; error: string };

export function validateReviewSubmission(body: unknown): ReviewSubmissionResult {
  if (!isRecord(body)) {
    return { ok: false, error: 'รูปแบบข้อมูลรีวิวไม่ถูกต้องค่ะ' };
  }

  let clientName = 'คุณลูกค้าผู้ใจดี';
  if (body.clientName !== undefined) {
    if (typeof body.clientName !== 'string') {
      return { ok: false, error: 'ชื่อผู้รีวิวต้องเป็นข้อความค่ะ' };
    }
    const trimmedName = body.clientName.trim();
    if (trimmedName.length > 60) {
      return { ok: false, error: 'ชื่อผู้รีวิวต้องยาวไม่เกิน 60 ตัวอักษรค่ะ' };
    }
    if (trimmedName.length > 0) {
      clientName = trimmedName;
    }
  }

  if (typeof body.serviceType !== 'string') {
    return { ok: false, error: 'กรุณาระบุประเภทบริการค่ะ' };
  }
  const serviceType = body.serviceType.trim();
  if (!serviceType || serviceType.length > 80) {
    return { ok: false, error: 'ประเภทบริการต้องไม่ว่างและยาวไม่เกิน 80 ตัวอักษรค่ะ' };
  }

  if (typeof body.rating !== 'number' || !Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
    return { ok: false, error: 'คะแนนความพึงพอใจต้องเป็นจำนวนเต็ม 1 ถึง 5 ดาวค่ะ' };
  }

  if (typeof body.comment !== 'string') {
    return { ok: false, error: 'กรุณากรอกข้อความรีวิวค่ะ' };
  }
  const comment = body.comment.trim();
  if (comment.length < 2 || comment.length > 1000) {
    return { ok: false, error: 'ข้อความรีวิวต้องมีความยาวระหว่าง 2 ถึง 1,000 ตัวอักษรค่ะ' };
  }

  return {
    ok: true,
    data: {
      clientName,
      serviceType,
      rating: body.rating,
      comment,
    },
  };
}

export function safeParseKvJson<T>(
  raw: string | null,
  validator: (value: unknown) => value is T,
  fallback: T
): T {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    return validator(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function filterPublicShopData(data: ShopDataPayload): ShopDataPayload {
  return {
    ...data,
    queues: data.queues.filter((queue) => queue.isHidden !== true),
    reviews: data.reviews.filter((review) => review.isApproved === true && review.isVisible === true),
  };
}

export type ParsedJsonResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413; error: string };

export async function readJsonBody(request: Request, maxBytes: number): Promise<ParsedJsonResult> {
  const declaredLength = request.headers.get('Content-Length');
  if (declaredLength !== null) {
    const parsedLength = Number.parseInt(declaredLength, 10);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return { ok: false, status: 413, error: 'ขนาดข้อมูลเกินที่ระบบกำหนดค่ะ' };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return { ok: false, status: 400, error: 'ไม่สามารถอ่านข้อมูลคำขอได้ค่ะ' };
  }

  const byteLength = new TextEncoder().encode(rawText).byteLength;
  if (byteLength > maxBytes) {
    return { ok: false, status: 413, error: 'ขนาดข้อมูลเกินที่ระบบกำหนดค่ะ' };
  }

  if (!rawText.trim()) {
    return { ok: false, status: 400, error: 'ไม่พบข้อมูล JSON ในคำขอค่ะ' };
  }

  try {
    return { ok: true, value: JSON.parse(rawText) as unknown };
  } catch {
    return { ok: false, status: 400, error: 'รูปแบบข้อมูล JSON ไม่ถูกต้องค่ะ' };
  }
}
