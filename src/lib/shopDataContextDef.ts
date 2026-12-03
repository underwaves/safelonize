import { createContext } from 'react';
import type {
  GalleryItem,
  QueueItem,
  RateItem,
  ReviewItem,
  ServiceItem,
  ShopSettings,
  TosSection,
} from './types';

export interface LoginResult {
  ok: boolean;
  error?: string;
}

export interface ShopDataContextType {
  settings: ShopSettings;
  gallery: GalleryItem[];
  services: ServiceItem[];
  rates: RateItem[];
  queues: QueueItem[];
  reviews: ReviewItem[];
  tosSections: TosSection[];
  isAdmin: boolean;
  isLoading: boolean;
  isOffline: boolean;
  loadError: string | null;

  updateSettings: (newSettings: ShopSettings) => Promise<void>;
  updateGallery: (newGallery: GalleryItem[]) => Promise<void>;
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'createdAt' | 'sortOrder'>) => Promise<void>;
  updateGalleryItem: (id: string, item: Partial<Omit<GalleryItem, 'id'>>) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  updateServices: (newServices: ServiceItem[]) => Promise<void>;
  updateRates: (newRates: RateItem[]) => Promise<void>;
  updateQueues: (newQueues: QueueItem[]) => Promise<void>;
  updateReviews: (newReviews: ReviewItem[]) => Promise<void>;
  submitPublicReview: (
    review: Omit<ReviewItem, 'id' | 'createdAt' | 'isApproved' | 'isVisible'>
  ) => Promise<ReviewItem>;
  updateTosSections: (newTos: TosSection[]) => Promise<void>;
  refreshData: () => Promise<void>;
  loginAdmin: (password: string) => Promise<LoginResult>;
  logoutAdmin: () => Promise<void>;
  resetAllDefaults: () => Promise<void>;
}

export const ShopDataContext = createContext<ShopDataContextType | undefined>(undefined);
