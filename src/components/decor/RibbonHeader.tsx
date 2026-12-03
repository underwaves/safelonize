import React from 'react';
import { DessertSticker, type DessertStickerName } from './CuteStickers';

export type RibbonVariant = 'pink-ribbon' | 'scallop-badge' | 'washi-banner' | 'cloud-tag' | 'heart-plate';

interface RibbonHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  variant?: RibbonVariant;
  sticker?: DessertStickerName;
  className?: string;
}

export const RibbonHeader: React.FC<RibbonHeaderProps> = ({
  title,
  subtitle,
  badge,
  variant = 'pink-ribbon',
  sticker,
  className = '',
}) => {
  const renderRibbonSticker = () =>
    sticker ? (
      <DessertSticker
        name={sticker}
        size="sm"
        rotate={10}
        float
        floatDuration={4.8}
        interactive
        className="absolute -top-5 -right-4 sm:-top-6 sm:-right-8 z-10"
      />
    ) : null;

  return (
    <div className={`flex flex-col items-center justify-center text-center my-6 md:my-8 ${className}`}>
      {badge && (
        <span className="inline-block px-3 py-0.5 mb-2 text-xs font-cute font-bold text-pastel-text-main bg-pastel-pink-200 border border-pastel-pink-300 rounded-full shadow-sm tracking-wide">
          ★ {badge} ★
        </span>
      )}

      {variant === 'pink-ribbon' && (
        <div className="relative inline-flex items-center justify-center px-8 py-3 bg-gradient-to-r from-pastel-pink-200 via-pastel-pink-100 to-pastel-pink-200 rounded-full border-2 border-pastel-pink-300 shadow-fluffy">
          <span aria-hidden="true" className="absolute -left-3 text-pastel-pink-600 text-xl font-cute select-none">
            🎀
          </span>
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-pastel-text-main tracking-tight drop-shadow-sm">
            {title}
          </h2>
          <span aria-hidden="true" className="absolute -right-3 text-pastel-pink-600 text-xl font-cute select-none">
            🎀
          </span>
          {renderRibbonSticker()}
        </div>
      )}

      {variant === 'washi-banner' && (
        <div className="relative inline-flex items-center justify-center px-8 py-3 bg-pastel-yellow-100 border-y-2 border-dashed border-pastel-yellow-300 shadow-washi transform -rotate-1 rounded-sm">
          <span aria-hidden="true" className="text-pastel-pink-600 mr-2">✦</span>
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-pastel-text-main tracking-wide">
            {title}
          </h2>
          <span aria-hidden="true" className="text-pastel-pink-600 ml-2">✦</span>
          {renderRibbonSticker()}
        </div>
      )}

      {variant === 'scallop-badge' && (
        <div className="relative inline-flex items-center justify-center px-8 py-3 bg-gradient-to-r from-pastel-blue-100 via-pastel-lavender-100 to-pastel-blue-100 rounded-3xl border-2 border-dashed border-pastel-blue-300 shadow-fluffy-blue">
          <span aria-hidden="true" className="text-pastel-blue-600 mr-2">✧</span>
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-pastel-text-main">
            {title}
          </h2>
          <span aria-hidden="true" className="text-pastel-blue-600 ml-2">✧</span>
          {renderRibbonSticker()}
        </div>
      )}

      {variant === 'cloud-tag' && (
        <div className="relative inline-flex items-center justify-center px-8 py-3 bg-white/90 backdrop-blur-sm rounded-bubble border-2 border-pastel-pink-200 shadow-fluffy">
          <span aria-hidden="true" className="text-pastel-pink-600 mr-2 text-lg">☁️</span>
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-pastel-text-main">
            {title}
          </h2>
          <span aria-hidden="true" className="text-pastel-pink-600 ml-2 text-lg">☁️</span>
          {renderRibbonSticker()}
        </div>
      )}

      {variant === 'heart-plate' && (
        <div className="relative inline-flex items-center justify-center px-8 py-3 bg-pastel-lavender-100 rounded-full border-2 border-pastel-lavender-300 shadow-fluffy-lavender">
          <span aria-hidden="true" className="text-pastel-pink-600 mr-2">♡</span>
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-pastel-text-main">
            {title}
          </h2>
          <span aria-hidden="true" className="text-pastel-pink-600 ml-2">♡</span>
          {renderRibbonSticker()}
        </div>
      )}

      {subtitle && (
        <p className="mt-2.5 text-sm md:text-base font-body text-pastel-text-muted max-w-xl px-4 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
