import React from 'react';
import { useShopData } from '../../lib/useShopData';

export const ShopStatusBanner: React.FC = () => {
  const { settings, isOffline, loadError } = useShopData();

  return (
    <>
      {settings.announcement && (
        <div className="bg-gradient-to-r from-pastel-pink-100/95 via-pastel-cream-100/95 to-pastel-blue-100/95 border-b border-pastel-pink-200/80 px-3 py-1.5 sm:px-4 sm:py-2 text-center text-xs md:text-sm font-cute text-pastel-text-main font-semibold shadow-2xs">
          <div className="max-w-4xl mx-auto flex items-center justify-center gap-1.5 sm:gap-2 leading-snug">
            <span className="shrink-0 text-xs sm:text-sm animate-bounce-soft" aria-hidden="true">
              ✨
            </span>
            <span className="truncate sm:whitespace-normal">{settings.announcement}</span>
          </div>
        </div>
      )}
      {isOffline && loadError && (
        <div
          role="status"
          aria-live="polite"
          className="bg-pastel-yellow-200/95 border-b border-pastel-yellow-300 px-3 py-1 text-center text-xs font-cute font-bold text-amber-900"
        >
          ⚠️ {loadError}
        </div>
      )}
    </>
  );
};
