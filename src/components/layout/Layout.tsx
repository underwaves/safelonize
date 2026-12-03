import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { FloatingBottomNav } from './FloatingBottomNav';
import { Footer } from './Footer';
import { ShopStatusBanner } from './ShopStatusBanner';
import { FloatingDecor } from '../decor/FloatingDecor';
import { SparkleTrail } from '../decor/SparkleTrail';
import { MascotCornerWidget } from '../decor/CuteStickers';
import { MusicPlayerWidget } from '../common/MusicPlayerWidget';

export const Layout: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isAdminDashboard = location.pathname.startsWith('/admin/dashboard');

  return (
    <div className="min-h-screen flex flex-col relative bg-polka-pink">
      <SparkleTrail />
      <FloatingDecor />
      <ShopStatusBanner />
      <Navbar />

      <main className="flex-1 relative z-10">
        <Outlet />
      </main>

      {!isAdminDashboard && <MusicPlayerWidget />}
      {!isAdminDashboard && <FloatingBottomNav />}
      {!isAdminDashboard && <MascotCornerWidget />}
      {!isAdminRoute && <Footer />}
    </div>
  );
};
