export type ShopStatus = 'OPEN' | 'CLOSED' | 'OPEN_BY_QUEUE';

export type QueueStep = 'WAITING' | 'SKETCH' | 'LINEART' | 'COLORING' | 'DONE';

export interface ShopSettings {
  id?: string;
  shopName: string;
  ownerNickname: string;
  avatarUrl?: string; // Shop avatar / mascot image
  scale01ImageUrl?: string; // Preview image for SCALE 01 (จิบิตัวหด)
  scale02ImageUrl?: string; // Preview image for SCALE 02 (จิบิตัวใหญ่ขึ้น)
  bio: string;
  status: ShopStatus;
  announcement: string;
  contactFacebook: string;
  contactInstagram: string;
  contactLine: string;
  phone: string;
  paymentMethods: string[];
  noticeText: string;
  bgmYoutubeUrl?: string; // Background music YouTube link
  bgmTitle?: string; // Custom title for background music
  updatedAt?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'SCALE_01' | 'SCALE_02' | 'FORM' | 'ACCOUNT' | 'OTHER';
  categoryLabel: string;
  imageUrl: string;
  description?: string;
  tags: string[];
  createdAt: string;
  sortOrder: number;
  featured?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: 'CHIBI_01' | 'CHIBI_02' | 'FORM' | 'ACCOUNT' | 'OTHER';
  scaleName?: string;
  shortDesc: string;
  fullDesc: string;
  startingPrice: number;
  sampleImages?: string[];
  isRushAllowed: boolean;
  features: string[];
  active: boolean;
  sortOrder: number;
}

export type ExtraCharMode = 'PERCENT_80' | 'FULL_100' | 'DOUBLE_EACH' | 'CUSTOM_FIXED';

export interface RateItem {
  id: string;
  name: string;
  scaleCode: 'SCALE_01' | 'SCALE_02' | 'FORM' | 'ACCOUNT';
  scaleTitle: string;
  characterScaleNote: string;
  personalPrice: number;
  commercialPrice: number; // typically personalPrice * 2
  extraCharMode?: ExtraCharMode; // how extra characters are priced in PriceCalculator
  extraCharFixedPrice?: number; // used when extraCharMode === 'CUSTOM_FIXED'
  turnaroundTime: string;
  rushNote: string;
  bgOptions: {
    name: string;
    price: number;
  }[];
  details: string[];
  isSampleOnly?: boolean;
}

export interface QueueItem {
  id: string;
  queueCode: string;
  clientHandle: string;
  serviceName: string;
  scaleType: 'SCALE_01' | 'SCALE_02' | 'OTHER';
  characterCount: number;
  currentStep: QueueStep;
  customStatus?: string; // Free-form status text configured by shop owner
  progressPercent: number;
  isRush: boolean;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
  publicNote?: string;
  sortOrder: number;
}

export interface ReviewItem {
  id: string;
  clientName: string;
  serviceType: string;
  rating: number;
  comment: string;
  screenshotUrl?: string;
  isApproved: boolean;
  isVisible: boolean;
  createdAt: string;
}

export interface TosSection {
  id: string;
  key: string;
  titleTh: string;
  titleEn: string;
  items: string[];
  sortOrder: number;
  badge?: string;
}

export interface PriceCalculationParams {
  serviceScale: 'SCALE_01' | 'SCALE_02' | 'FORM' | 'ACCOUNT';
  characterCount: number;
  backgroundType: 'none' | 'simple' | 'detailed';
  usageType: 'personal' | 'commercial';
  isRush: boolean;
}

export interface PriceCalculationResult {
  basePrice: number;
  characterMultiplierCost: number;
  backgroundCost: number;
  subtotal: number;
  commercialMultiplier: number;
  commercialAddedCost: number;
  rushCost: number;
  totalEstimatedPrice: number;
  rushAllowed: boolean;
  isEstimated: boolean;
  breakdown: {
    label: string;
    amount: number;
    description?: string;
  }[];
}
