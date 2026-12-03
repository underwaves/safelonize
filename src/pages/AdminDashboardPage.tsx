import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { useToast } from '../components/common/useToast';
import { AdminGalleryTab } from '../features/admin/AdminGalleryTab';
import { AdminQueuesTab } from '../features/admin/AdminQueuesTab';
import { AdminRatesTab } from '../features/admin/AdminRatesTab';
import { AdminReviewsTab } from '../features/admin/AdminReviewsTab';
import { AdminSettingsTab } from '../features/admin/AdminSettingsTab';
import { AdminStatusTab } from '../features/admin/AdminStatusTab';
import { AdminTosTab } from '../features/admin/AdminTosTab';
import { usePageMeta } from '../lib/usePageMeta';
import { useShopData } from '../lib/useShopData';

type AdminTab = 'status' | 'gallery' | 'queues' | 'rates' | 'reviews' | 'tos' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const {
    settings,
    gallery,
    queues,
    reviews,
    rates,
    tosSections,
    isAdmin,
    isLoading,
    isOffline,
    logoutAdmin,
  } = useShopData();

  const { showToast } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('status');

  usePageMeta(
    'ระบบจัดการหลังบ้าน — safelonize',
    'แดชบอร์ดผู้ดูแลร้าน safelonize สำหรับจัดการสถานะ คิวงาน แกลเลอรี เรทราคา รีวิว และ ToS'
  );

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4">
        <span className="text-3xl animate-bounce" aria-hidden="true">🔐</span>
        <p className="font-cute font-bold text-sm text-pastel-text-main">
          กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...
        </p>
      </div>
    );
  }

  if (!isAdmin) return null;

  const pendingReviewsCount = reviews.filter((r) => !r.isApproved).length;

  const handleLogout = async () => {
    await logoutAdmin();
    showToast('ออกจากระบบเรียบร้อยแล้วค่ะ', 'info');
    navigate('/admin');
  };

  const tabs: { key: AdminTab; label: string }[] = [
    { key: 'status', label: '📣 สถานะร้าน & ประกาศ' },
    { key: 'gallery', label: `🎨 ผลงาน (${gallery.length})` },
    { key: 'queues', label: `⏳ จัดการคิวงาน (${queues.length})` },
    { key: 'rates', label: '🏷️ เรทราคา & บริการ' },
    { key: 'reviews', label: `💌 รีวิวลูกค้า (${pendingReviewsCount} รอตรวจ)` },
    { key: 'tos', label: '📜 แก้ไขข้อตกลง ToS' },
    { key: 'settings', label: '⚙️ ตั้งค่าร้าน, ติดต่อ & เพลง' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      {/* Header Card */}
      <div className="bg-white/95 rounded-3xl border-2 border-pastel-pink-300 p-5 md:p-6 shadow-fluffy mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-pastel-pink-100 border-2 border-pastel-pink-300 flex items-center justify-center text-2xl shadow-xs">
            <span aria-hidden="true">🌸</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-heading font-extrabold text-xl md:text-2xl text-pastel-text-main">
                ระบบจัดการหลังบ้าน safelonize
              </h1>
              <span
                className={`text-xs font-cute font-bold px-2.5 py-0.5 rounded-full ${
                  isOffline ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                }`}
              >
                {isOffline ? 'Offline' : 'Online'}
              </span>
            </div>
            <p className="text-xs font-body text-pastel-text-muted mt-0.5">
              ยินดีต้อนรับคุณเซฟ ♡ อัปเดตคิวและราคาได้สะดวกรวดเร็วบนมือถือและคอมพิวเตอร์
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/">
            <Button variant="outline" size="sm" icon={<span>👀</span>}>
              ดูหน้าเว็บ
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} icon={<span>🚪</span>}>
            ออกจากระบบ
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="หมวดหมู่การจัดการหลังบ้าน"
        className="flex flex-wrap gap-2 mb-8 justify-center"
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs md:text-sm font-cute font-bold transition-all border ${
              activeTab === tab.key
                ? 'bg-pastel-pink-600 text-white border-pastel-pink-700 shadow-fluffy scale-105'
                : 'bg-white text-pastel-text-main border-pastel-pink-200 hover:bg-pastel-pink-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Tab Content */}
      <div role="tabpanel">
        {activeTab === 'status' && <AdminStatusTab key={`status-${settings.updatedAt ?? ''}`} />}
        {activeTab === 'gallery' && <AdminGalleryTab />}
        {activeTab === 'queues' && <AdminQueuesTab />}
        {activeTab === 'rates' && (
          <AdminRatesTab key={`rates-${rates.length}-${settings.updatedAt ?? ''}`} />
        )}
        {activeTab === 'reviews' && <AdminReviewsTab />}
        {activeTab === 'tos' && <AdminTosTab key={`tos-${tosSections.length}`} />}
        {activeTab === 'settings' && (
          <AdminSettingsTab key={`settings-${settings.updatedAt ?? ''}`} />
        )}
      </div>
    </div>
  );
};
