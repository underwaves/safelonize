import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ShopDataProvider } from './lib/ShopDataContext';
import { ToastProvider } from './components/common/Toast';
import { Layout } from './components/layout/Layout';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((mod) => ({ default: mod.HomePage }))
);
const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((mod) => ({ default: mod.GalleryPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((mod) => ({ default: mod.ServicesPage }))
);
const RatesPage = lazy(() =>
  import('./pages/RatesPage').then((mod) => ({ default: mod.RatesPage }))
);
const QueuePage = lazy(() =>
  import('./pages/QueuePage').then((mod) => ({ default: mod.QueuePage }))
);
const ReviewsPage = lazy(() =>
  import('./pages/ReviewsPage').then((mod) => ({ default: mod.ReviewsPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((mod) => ({ default: mod.ContactPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((mod) => ({ default: mod.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((mod) => ({ default: mod.AdminDashboardPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 px-4">
    <span className="text-3xl animate-bounce" aria-hidden="true">
      🌸
    </span>
    <p className="font-cute font-bold text-sm text-pastel-text-main">กำลังโหลดหน้าเว็บ...</p>
  </div>
);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ShopDataProvider>
        <ToastProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="gallery" element={<GalleryPage />} />
                  <Route path="services" element={<ServicesPage />} />
                  <Route path="rates" element={<RatesPage />} />
                  <Route path="queue" element={<QueuePage />} />
                  <Route path="reviews" element={<ReviewsPage />} />
                  <Route path="contact" element={<ContactPage />} />

                  {/* Admin Routes */}
                  <Route path="admin" element={<AdminLoginPage />} />
                  <Route path="admin/dashboard" element={<AdminDashboardPage />} />

                  {/* Catch-all Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ToastProvider>
      </ShopDataProvider>
    </MotionConfig>
  );
}

export default App;
