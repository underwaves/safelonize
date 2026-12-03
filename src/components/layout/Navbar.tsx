import React from 'react';
import { Link } from 'react-router-dom';
import { useShopData } from '../../lib/useShopData';
import { ShopStatusBadge } from '../common/Badge';
import { useToast } from '../common/useToast';
import { DessertSticker } from '../decor/CuteStickers';

export const Navbar: React.FC = () => {
  const { settings, isAdmin } = useShopData();
  const { showToast } = useToast();

  const quickContactText = (settings.phone || settings.contactLine || '').trim();

  const handleCopyQuickContact = async () => {
    if (!quickContactText) return;
    try {
      await navigator.clipboard.writeText(quickContactText);
      showToast(`คัดลอกช่องทางติดต่อ (${quickContactText}) แล้วค่ะ ♡`, 'heart');
    } catch {
      showToast(`ช่องทางติดต่อ: ${quickContactText}`, 'info');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b-2 border-pastel-pink-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-16 md:h-20 gap-2 lg:gap-3">
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center gap-2 group shrink-0 min-h-[44px]">
            <div className="w-10 h-10 rounded-full bg-pastel-pink-100 border-2 border-pastel-pink-300 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform overflow-hidden shrink-0">
              <img
                src={settings.avatarUrl || '/decor/avatar.svg'}
                alt="โลโก้ safelonize"
                width={40}
                height={40}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/decor/avatar.svg';
                }}
              />
            </div>
            <div className="flex flex-col">
              <span className="font-cute font-extrabold text-lg sm:text-xl md:text-2xl text-pastel-text-main tracking-tight flex items-center gap-1.5 leading-none whitespace-nowrap">
                <span>safelonize</span>
                <span className="text-[11px] leading-tight font-bold px-2 py-0.5 bg-pastel-pink-200 text-pastel-text-main rounded-full hidden sm:inline-block whitespace-nowrap">
                  chibi
                </span>
              </span>
              <span className="text-[11px] sm:text-xs font-body text-pastel-text-muted hidden sm:block mt-0.5 whitespace-nowrap">
                by เซฟ (Safe) ♡ commission &amp; art
              </span>
            </div>
          </Link>

          {/* Center Cute Stickers & External Social Channels (non-nav, zero overlap with bottom dock) */}
          <div className="hidden md:flex items-center gap-1.5 lg:gap-2 px-3 py-1 rounded-full bg-pastel-pink-50/90 border border-pastel-pink-200 shadow-2xs min-w-0">
            <DessertSticker
              name="whipped-cherry"
              size="xs"
              rotate={-6}
              interactive
              speech="จิ้มเล่นได้น้า ♡"
              bubblePlacement="bottom"
              className="hidden lg:inline-flex shrink-0"
              eager
            />

            {settings.contactFacebook && (
              <a
                href={settings.contactFacebook}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-cute font-bold text-pastel-text-main hover:bg-white hover:shadow-2xs hover:-translate-y-0.5 active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0"
              >
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:scale-125 group-hover:-rotate-12">📘</span>
                <span>Facebook</span>
              </a>
            )}

            {settings.contactInstagram && (
              <a
                href={settings.contactInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-cute font-bold text-pastel-text-main hover:bg-white hover:shadow-2xs hover:-translate-y-0.5 active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0"
              >
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:scale-125 group-hover:rotate-12">📷</span>
                <span>Instagram</span>
              </a>
            )}

            {quickContactText && (
              <button
                type="button"
                onClick={handleCopyQuickContact}
                title="คลิกเพื่อคัดลอก Line / เบอร์โทร"
                className="group hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-cute font-bold text-pastel-pink-700 hover:bg-white hover:shadow-2xs hover:-translate-y-0.5 active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:scale-125 group-hover:-rotate-12">💬</span>
                <span>Line / Tel: {quickContactText}</span>
              </button>
            )}

            {!settings.contactFacebook && !settings.contactInstagram && !quickContactText && (
              <span className="px-2 py-1 text-xs font-cute font-bold text-pastel-text-muted whitespace-nowrap">
                ✨ Chibi Scale 01–02 &amp; Pastel Design ♡
              </span>
            )}

            <DessertSticker
              name="strawberry-duo"
              size="xs"
              rotate={8}
              interactive
              speech="แวะมาทักทายได้เสมอนะคะ 🍓"
              bubblePlacement="bottom"
              className="hidden xl:inline-flex shrink-0"
              eager
            />
          </div>

          {/* Right Status Badge + Admin Entry */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link to="/queue" className="shrink-0 min-h-[44px] inline-flex items-center hover:-translate-y-0.5 active:scale-95 transition-transform duration-200">
              <ShopStatusBadge status={settings.status} size="sm" compactOnMobile={true} />
            </Link>

            <Link
              to={isAdmin ? '/admin/dashboard' : '/admin'}
              aria-label={isAdmin ? 'ไปยังแดชบอร์ดหลังบ้าน' : 'เข้าสู่ระบบหลังบ้าน'}
              className="group min-w-[44px] min-h-[44px] rounded-full bg-pastel-cream-100 hover:bg-pastel-pink-200 border border-b-[3px] active:border-b border-pastel-pink-300 flex items-center justify-center text-pastel-text-main hover:-translate-y-0.5 active:scale-95 transition-all duration-200 shadow-2xs shrink-0"
              title={isAdmin ? 'ไปยัง Dashboard Admin' : 'เข้าสู่ระบบหลังบ้าน'}
            >
              <span aria-hidden="true" className="text-sm transition-transform duration-200 group-hover:scale-125 group-hover:-rotate-12">{isAdmin ? '⚙️' : '🔒'}</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};
