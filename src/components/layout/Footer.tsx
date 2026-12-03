import React from 'react';
import { Link } from 'react-router-dom';
import { useShopData } from '../../lib/useShopData';
import { DessertSticker } from '../decor/CuteStickers';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  const { settings } = useShopData();

  const scrollToTos = () => {
    const tosElem = document.getElementById('tos-section');
    if (tosElem) {
      tosElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative bg-gradient-to-b from-white to-pastel-pink-100 border-t-2 border-pastel-pink-200 pt-12 pb-24 mt-16 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-3 bg-pastel-yellow-200/90 border-y border-dashed border-pastel-yellow-300 transform -rotate-1 rounded-sm shadow-xs"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center relative z-10">
        <div className="inline-flex items-center gap-2 mb-4 bg-white/90 px-5 py-1.5 rounded-full border border-pastel-pink-200 shadow-sm">
          <DessertSticker name="whipped-cherry" size="xs" rotate={-8} interactive />
          <span className="font-cute text-2xl font-bold text-pastel-text-main">safelonize</span>
          <DessertSticker name="strawberry-duo" size="xs" rotate={8} interactive />
        </div>

        <p className="font-body text-sm text-pastel-text-muted max-w-md mx-auto mb-6 leading-relaxed">
          {settings.bio}
        </p>

        {/* Social Links */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          {settings.contactFacebook && (
            <a
              href={settings.contactFacebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-white rounded-full text-xs font-cute font-bold text-pastel-text-main border border-pastel-pink-300 hover:bg-pastel-pink-200 transition-colors shadow-xs"
            >
              <span aria-hidden="true">📘</span> Facebook safelonize
            </a>
          )}

          {settings.contactInstagram && (
            <a
              href={settings.contactInstagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-white rounded-full text-xs font-cute font-bold text-pastel-text-main border border-pastel-pink-300 hover:bg-pastel-pink-200 transition-colors shadow-xs"
            >
              <span aria-hidden="true">📷</span> Instagram safelonize
            </a>
          )}

          {settings.contactLine && (
            <div className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-white rounded-full text-xs font-cute font-bold text-pastel-text-main border border-pastel-pink-300 shadow-xs">
              <span aria-hidden="true">💬</span> Line / Tel: {settings.phone || '0944734445'}
            </div>
          )}
        </div>

        {/* Navigation & ToS Link */}
        <nav aria-label="เมนูลิงก์ส่วนท้าย" className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm font-cute text-pastel-text-muted mb-6">
          <Link to="/" className="hover:text-pastel-pink-600 py-1">หน้าแรก</Link>
          <span aria-hidden="true">•</span>
          <Link to="/gallery" className="hover:text-pastel-pink-700 font-bold text-pastel-pink-600 py-1">ผลงาน (Gallery)</Link>
          <span aria-hidden="true">•</span>
          <Link to="/services" className="hover:text-pastel-pink-600 py-1">หมวดบริการ</Link>
          <span aria-hidden="true">•</span>
          <Link to="/rates" className="hover:text-pastel-pink-600 py-1">เช็คเรทราคา</Link>
          <span aria-hidden="true">•</span>
          <Link to="/queue" className="hover:text-pastel-pink-600 py-1">สถานะคิว</Link>
          <span aria-hidden="true">•</span>
          <Link to="/reviews" className="hover:text-pastel-pink-600 py-1">รีวิวจากลูกค้า</Link>
          <span aria-hidden="true">•</span>
          <Link to="/#tos-section" onClick={scrollToTos} className="text-pastel-pink-600 font-bold hover:underline py-1">
            ข้อตกลงการจ้างงาน (ToS)
          </Link>
        </nav>

        {/* TOS Notice Box */}
        <div className="bg-white/95 max-w-lg mx-auto p-3.5 rounded-2xl border border-dashed border-pastel-pink-300 text-xs sm:text-sm font-body text-pastel-text-muted shadow-xs mb-6 leading-relaxed">
          <span className="font-cute font-bold text-pastel-pink-600">♡ สำคัญมาก: </span>
          {settings.noticeText}
        </div>

        {/* Copyright */}
        <div className="text-xs font-cute text-pastel-text-muted flex items-center justify-center gap-1">
          <span>© {CURRENT_YEAR} safelonize. Handcrafted with</span>
          <span className="text-pastel-pink-600 animate-pulse" aria-hidden="true">♡</span>
          <span>for Chibi Lovers.</span>
        </div>
      </div>
    </footer>
  );
};
