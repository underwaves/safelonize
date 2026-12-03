import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  INITIAL_GALLERY,
  INITIAL_QUEUES,
  INITIAL_RATES,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  TOS_SECTIONS,
} from './mockData';
import { ShopDataContext, type LoginResult } from './shopDataContextDef';
import { dataStore } from './supabase';
import type {
  GalleryItem,
  QueueItem,
  RateItem,
  ReviewItem,
  ServiceItem,
  ShopSettings,
  TosSection,
} from './types';

interface ApiShopData {
  settings: ShopSettings;
  gallery: GalleryItem[];
  services: ServiceItem[];
  rates: RateItem[];
  queues: QueueItem[];
  reviews: ReviewItem[];
  tos: TosSection[];
}

type AdminSaveKey = 'settings' | 'gallery' | 'services' | 'rates' | 'queues' | 'reviews' | 'tos';

interface ApiErrorPayload {
  error?: string;
  success?: boolean;
}

function isJsonResponse(res: Response): boolean {
  const contentType = res.headers.get('content-type') || '';
  return contentType.includes('application/json');
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  if (!isJsonResponse(res)) return fallback;
  try {
    const body = (await res.json()) as ApiErrorPayload;
    return body.error || fallback;
  } catch {
    return fallback;
  }
}

export const ShopDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<ShopSettings>(INITIAL_SETTINGS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [rates, setRates] = useState<RateItem[]>(INITIAL_RATES);
  const [queues, setQueues] = useState<QueueItem[]>(INITIAL_QUEUES);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [tosSections, setTosSections] = useState<TosSection[]>(TOS_SECTIONS);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const settingsRef = useRef(settings);
  const galleryRef = useRef(gallery);
  const servicesRef = useRef(services);
  const ratesRef = useRef(rates);
  const queuesRef = useRef(queues);
  const reviewsRef = useRef(reviews);
  const tosRef = useRef(tosSections);

  useEffect(() => {
    settingsRef.current = settings;
    galleryRef.current = gallery;
    servicesRef.current = services;
    ratesRef.current = rates;
    queuesRef.current = queues;
    reviewsRef.current = reviews;
    tosRef.current = tosSections;
  }, [settings, gallery, services, rates, queues, reviews, tosSections]);

  const applyShopData = useCallback((data: Partial<ApiShopData>) => {
    if (data.settings) {
      const mergedSettings: ShopSettings = {
        ...INITIAL_SETTINGS,
        ...data.settings,
        avatarUrl:
          data.settings.avatarUrl === '/decor/cms.png' || !data.settings.avatarUrl
            ? INITIAL_SETTINGS.avatarUrl
            : data.settings.avatarUrl,
      };
      setSettings(mergedSettings);
      settingsRef.current = mergedSettings;
      dataStore.saveSettings(mergedSettings);
    }
    if (Array.isArray(data.gallery)) {
      setGallery(data.gallery);
      galleryRef.current = data.gallery;
      dataStore.saveGallery(data.gallery);
    }
    if (Array.isArray(data.services)) {
      setServices(data.services);
      servicesRef.current = data.services;
      dataStore.saveServices(data.services);
    }
    if (Array.isArray(data.rates)) {
      setRates(data.rates);
      ratesRef.current = data.rates;
      dataStore.saveRates(data.rates);
    }
    if (Array.isArray(data.queues)) {
      setQueues(data.queues);
      queuesRef.current = data.queues;
      dataStore.saveQueues(data.queues);
    }
    if (Array.isArray(data.reviews)) {
      setReviews(data.reviews);
      reviewsRef.current = data.reviews;
      dataStore.saveReviews(data.reviews);
    }
    if (Array.isArray(data.tos)) {
      setTosSections(data.tos);
      tosRef.current = data.tos;
      dataStore.saveTosSections(data.tos);
    }
  }, []);

  const loadOfflineCache = useCallback(() => {
    const cachedSettings = dataStore.getSettings();
    const cachedGallery = dataStore.getGallery();
    const cachedServices = dataStore.getServices();
    const cachedRates = dataStore.getRates();
    const cachedQueues = dataStore.getQueues();
    const cachedReviews = dataStore.getReviews();
    const cachedTos = dataStore.getTosSections();

    setSettings(cachedSettings);
    setGallery(cachedGallery);
    setServices(cachedServices);
    setRates(cachedRates);
    setQueues(cachedQueues);
    setReviews(cachedReviews);
    setTosSections(cachedTos);
  }, []);

  const syncShopData = useCallback(async () => {
    try {
      let authenticated = false;
      try {
        const sessionRes = await fetch('/api/admin/session', {
          method: 'GET',
          credentials: 'same-origin',
        });
        if (sessionRes.ok && isJsonResponse(sessionRes)) {
          const sessionData = (await sessionRes.json()) as { authenticated?: boolean };
          authenticated = sessionData.authenticated === true;
        }
      } catch {
        authenticated = false;
      }

      setIsAdmin(authenticated);

      const endpoint = authenticated ? '/api/admin/data' : '/api/data';
      const dataRes = await fetch(endpoint, {
        method: 'GET',
        credentials: 'same-origin',
      });

      if (!dataRes.ok || !isJsonResponse(dataRes)) {
        if (dataRes.status === 401 && authenticated) {
          setIsAdmin(false);
          const publicRes = await fetch('/api/data', { method: 'GET', credentials: 'same-origin' });
          if (publicRes.ok && isJsonResponse(publicRes)) {
            applyShopData((await publicRes.json()) as ApiShopData);
            setIsOffline(false);
            return;
          }
        }
        throw new Error('ไม่สามารถโหลดข้อมูลจากเซิร์ฟเวอร์ได้');
      }

      const payload = (await dataRes.json()) as ApiShopData;
      applyShopData(payload);
      setIsOffline(false);
    } catch {
      setIsOffline(true);
      setLoadError('กำลังแสดงข้อมูลแคชชั่วคราว (ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้)');
      loadOfflineCache();
    } finally {
      setIsLoading(false);
    }
  }, [applyShopData, loadOfflineCache]);

  const fetchShopData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    await syncShopData();
  }, [syncShopData]);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        return syncShopData();
      }
      return undefined;
    });
    return () => {
      cancelled = true;
    };
  }, [syncShopData]);

  const persistAdminSection = useCallback(
    async <K extends AdminSaveKey>(key: K, payload: ApiShopData[K extends 'tos' ? 'tos' : K]) => {
      let res: Response;
      try {
        res = await fetch('/api/admin/save', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key, data: payload }),
        });
      } catch {
        setIsOffline(true);
        throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ การบันทึกไม่สำเร็จค่ะ');
      }

      if (res.status === 401 || res.status === 403) {
        setIsAdmin(false);
        throw new Error('เซสชันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบผู้ดูแลใหม่ค่ะ');
      }

      if (!res.ok) {
        const message = await readErrorMessage(res, 'เกิดข้อผิดพลาดในการบันทึกข้อมูลบนเซิร์ฟเวอร์ค่ะ');
        throw new Error(message);
      }

      setIsOffline(false);
    },
    []
  );

  const updateSettings = useCallback(
    async (newSettings: ShopSettings) => {
      const updated: ShopSettings = { ...newSettings, updatedAt: new Date().toISOString() };
      const previous = settingsRef.current;
      setSettings(updated);
      settingsRef.current = updated;
      try {
        await persistAdminSection('settings', updated);
        dataStore.saveSettings(updated);
      } catch (err) {
        setSettings(previous);
        settingsRef.current = previous;
        throw err;
      }
    },
    [persistAdminSection]
  );

  const updateGallery = useCallback(
    async (newGallery: GalleryItem[]) => {
      const previous = galleryRef.current;
      setGallery(newGallery);
      galleryRef.current = newGallery;
      try {
        await persistAdminSection('gallery', newGallery);
        dataStore.saveGallery(newGallery);
      } catch (err) {
        setGallery(previous);
        galleryRef.current = previous;
        throw err;
      }
    },
    [persistAdminSection]
  );

  const addGalleryItem = useCallback(
    async (item: Omit<GalleryItem, 'id' | 'createdAt' | 'sortOrder'>) => {
      const current = galleryRef.current;
      const newItem: GalleryItem = {
        ...item,
        id: `art-${crypto.randomUUID()}`,
        createdAt: new Date().toISOString().split('T')[0],
        sortOrder: current.length + 1,
      };
      await updateGallery([newItem, ...current]);
    },
    [updateGallery]
  );

  const updateGalleryItem = useCallback(
    async (id: string, updatedFields: Partial<Omit<GalleryItem, 'id'>>) => {
      const next = galleryRef.current.map((item) =>
        item.id === id ? { ...item, ...updatedFields } : item
      );
      await updateGallery(next);
    },
    [updateGallery]
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      const next = galleryRef.current.filter((item) => item.id !== id);
      await updateGallery(next);
    },
    [updateGallery]
  );

  const updateServices = useCallback(
    async (newServices: ServiceItem[]) => {
      const previous = servicesRef.current;
      setServices(newServices);
      servicesRef.current = newServices;
      try {
        await persistAdminSection('services', newServices);
        dataStore.saveServices(newServices);
      } catch (err) {
        setServices(previous);
        servicesRef.current = previous;
        throw err;
      }
    },
    [persistAdminSection]
  );

  const updateRates = useCallback(
    async (newRates: RateItem[]) => {
      const previous = ratesRef.current;
      setRates(newRates);
      ratesRef.current = newRates;
      try {
        await persistAdminSection('rates', newRates);
        dataStore.saveRates(newRates);
      } catch (err) {
        setRates(previous);
        ratesRef.current = previous;
        throw err;
      }
    },
    [persistAdminSection]
  );

  const updateQueues = useCallback(
    async (newQueues: QueueItem[]) => {
      const previous = queuesRef.current;
      setQueues(newQueues);
      queuesRef.current = newQueues;
      try {
        await persistAdminSection('queues', newQueues);
        dataStore.saveQueues(newQueues);
      } catch (err) {
        setQueues(previous);
        queuesRef.current = previous;
        throw err;
      }
    },
    [persistAdminSection]
  );

  const updateReviews = useCallback(
    async (newReviews: ReviewItem[]) => {
      const previous = reviewsRef.current;
      setReviews(newReviews);
      reviewsRef.current = newReviews;
      try {
        await persistAdminSection('reviews', newReviews);
        dataStore.saveReviews(newReviews);
      } catch (err) {
        setReviews(previous);
        reviewsRef.current = previous;
        throw err;
      }
    },
    [persistAdminSection]
  );

  const submitPublicReview = useCallback(
    async (reviewData: Omit<ReviewItem, 'id' | 'createdAt' | 'isApproved' | 'isVisible'>) => {
      let res: Response;
      try {
        res = await fetch('/api/reviews/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reviewData),
        });
      } catch {
        throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อส่งรีวิวได้ในขณะนี้ค่ะ');
      }

      if (!res.ok) {
        const message = await readErrorMessage(res, 'ไม่สามารถส่งรีวิวได้ กรุณาลองใหม่อีกครั้งค่ะ');
        throw new Error(message);
      }

      if (!isJsonResponse(res)) {
        throw new Error('ระบบหลังบ้านไม่พร้อมรับข้อมูลรีวิวค่ะ');
      }

      const data = (await res.json()) as { success?: boolean; review?: ReviewItem };
      if (!data.success || !data.review) {
        throw new Error('ไม่สามารถบันทึกรีวิวได้ค่ะ');
      }
      return data.review;
    },
    []
  );

  const updateTosSections = useCallback(
    async (newTos: TosSection[]) => {
      const previous = tosRef.current;
      setTosSections(newTos);
      tosRef.current = newTos;
      try {
        await persistAdminSection('tos', newTos);
        dataStore.saveTosSections(newTos);
      } catch (err) {
        setTosSections(previous);
        tosRef.current = previous;
        throw err;
      }
    },
    [persistAdminSection]
  );

  const loginAdmin = useCallback(
    async (password: string): Promise<LoginResult> => {
      let res: Response;
      try {
        res = await fetch('/api/admin/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
      } catch {
        return {
          ok: false,
          error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ยืนยันตัวตนได้ค่ะ',
        };
      }

      if (!isJsonResponse(res)) {
        return {
          ok: false,
          error: 'เซิร์ฟเวอร์หลังบ้านไม่พร้อมใช้งาน กรุณาตรวจสอบการ deploy Worker ค่ะ',
        };
      }

      if (!res.ok) {
        const msg = await readErrorMessage(res, 'รหัสผ่านไม่ถูกต้องค่ะ');
        return { ok: false, error: msg };
      }

      setIsAdmin(true);
      await fetchShopData();
      return { ok: true };
    },
    [fetchShopData]
  );

  const logoutAdmin = useCallback(async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } catch {
      // Clear local session flag regardless of network glitch
    } finally {
      setIsAdmin(false);
      dataStore.clearCache();
      await fetchShopData();
    }
  }, [fetchShopData]);

  const resetAllDefaults = useCallback(async () => {
    let res: Response;
    try {
      res = await fetch('/api/admin/reset', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } catch {
      throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อรีเซ็ตข้อมูลได้ค่ะ');
    }

    if (res.status === 401 || res.status === 403) {
      setIsAdmin(false);
      throw new Error('เซสชันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่ค่ะ');
    }

    if (!res.ok) {
      const msg = await readErrorMessage(res, 'ไม่สามารถรีเซ็ตข้อมูลได้ค่ะ');
      throw new Error(msg);
    }

    dataStore.clearCache();
    applyShopData({
      settings: INITIAL_SETTINGS,
      gallery: INITIAL_GALLERY,
      services: INITIAL_SERVICES,
      rates: INITIAL_RATES,
      queues: INITIAL_QUEUES,
      reviews: INITIAL_REVIEWS,
      tos: TOS_SECTIONS,
    });
  }, [applyShopData]);

  return (
    <ShopDataContext.Provider
      value={{
        settings,
        gallery,
        services,
        rates,
        queues,
        reviews,
        tosSections,
        isAdmin,
        isLoading,
        isOffline,
        loadError,
        updateSettings,
        updateGallery,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        updateServices,
        updateRates,
        updateQueues,
        updateReviews,
        submitPublicReview,
        updateTosSections,
        refreshData: fetchShopData,
        loginAdmin,
        logoutAdmin,
        resetAllDefaults,
      }}
    >
      {children}
    </ShopDataContext.Provider>
  );
};
