import { createClient } from '@supabase/supabase-js';
import type {
  GalleryItem,
  QueueItem,
  RateItem,
  ReviewItem,
  ServiceItem,
  ShopSettings,
  TosSection,
} from './types';
import {
  INITIAL_GALLERY,
  INITIAL_QUEUES,
  INITIAL_RATES,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  TOS_SECTIONS,
} from './mockData';

// Optional Supabase client (not used by active Cloudflare Worker + KV runtime unless integrated separately)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const STORAGE_KEYS = {
  SETTINGS: 'safelonize_settings',
  SERVICES: 'safelonize_services',
  RATES: 'safelonize_rates',
  QUEUES: 'safelonize_queues',
  REVIEWS: 'safelonize_reviews',
  TOS: 'safelonize_tos',
  GALLERY: 'safelonize_gallery',
} as const;

export const dataStore = {
  getSettings(): ShopSettings {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ShopSettings>;
        return { ...INITIAL_SETTINGS, ...parsed };
      }
      return INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  },
  saveSettings(data: ShopSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  },

  getGallery(): GalleryItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GALLERY);
      if (saved) return JSON.parse(saved) as GalleryItem[];
      return INITIAL_GALLERY;
    } catch {
      return INITIAL_GALLERY;
    }
  },
  saveGallery(data: GalleryItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  },

  getServices(): ServiceItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SERVICES);
      if (saved) return JSON.parse(saved) as ServiceItem[];
      return INITIAL_SERVICES;
    } catch {
      return INITIAL_SERVICES;
    }
  },
  saveServices(data: ServiceItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  },

  getRates(): RateItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RATES);
      if (saved) return JSON.parse(saved) as RateItem[];
      return INITIAL_RATES;
    } catch {
      return INITIAL_RATES;
    }
  },
  saveRates(data: RateItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.RATES, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  },

  getQueues(): QueueItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.QUEUES);
      if (saved) return JSON.parse(saved) as QueueItem[];
      return INITIAL_QUEUES;
    } catch {
      return INITIAL_QUEUES;
    }
  },
  saveQueues(data: QueueItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.QUEUES, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  },

  getReviews(): ReviewItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REVIEWS);
      if (saved) return JSON.parse(saved) as ReviewItem[];
      return INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  },
  saveReviews(data: ReviewItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  },

  getTosSections(): TosSection[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TOS);
      if (saved) return JSON.parse(saved) as TosSection[];
      return TOS_SECTIONS;
    } catch {
      return TOS_SECTIONS;
    }
  },
  saveTosSections(data: TosSection[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TOS, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  },

  clearCache(): void {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key);
      });
    } catch {
      // Ignore storage errors
    }
  },
};
