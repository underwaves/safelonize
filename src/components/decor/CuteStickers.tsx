import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { NAV_LINKS } from '../layout/navLinks';

export type DessertStickerName =
  | 'mascot-strawberry'
  | 'strawberry-duo'
  | 'parfait-cup'
  | 'cream-puff'
  | 'shortcake-slice'
  | 'whipped-cherry'
  | 'strawberry-cake'
  | 'cream-buns'
  | 'cream-burger';

const DESSERT_STICKER_PATHS: Record<DessertStickerName, string> = {
  'mascot-strawberry': '/decor/stickers/mascot-strawberry.png',
  'strawberry-duo': '/decor/stickers/strawberry-duo.png',
  'parfait-cup': '/decor/stickers/parfait-cup.png',
  'cream-puff': '/decor/stickers/cream-puff.png',
  'shortcake-slice': '/decor/stickers/shortcake-slice.png',
  'whipped-cherry': '/decor/stickers/whipped-cherry.png',
  'strawberry-cake': '/decor/stickers/strawberry-cake.png',
  'cream-buns': '/decor/stickers/cream-buns.png',
  'cream-burger': '/decor/stickers/cream-burger.png',
};

const DEFAULT_STICKER_SPEECH: Record<DessertStickerName, string> = {
  'mascot-strawberry': 'ยินดีต้อนรับสู่ safelonize ค่า ♡',
  'strawberry-duo': 'สตรอว์เบอร์รีหวานฉ่ำ 🍓',
  'parfait-cup': 'พาร์เฟต์พร้อมเสิร์ฟแล้ว~',
  'cream-puff': 'วิปครีมนุ่มฟูมากๆ เลย!',
  'shortcake-slice': 'ชอร์ตเค้กน่าหม่ำสุดๆ ♡',
  'whipped-cherry': 'หวานละมุนสไตล์พาสเทล ✨',
  'strawberry-cake': 'เค้กพิเศษเพื่อคุณลูกค้าค่า!',
  'cream-buns': 'นุ่มนิ่มปุ๊กปิ๊กที่สุด~',
  'cream-burger': 'เติมความหวานสักคำไหมคะ 🍓',
};

const STICKER_ORDER: DessertStickerName[] = [
  'mascot-strawberry',
  'strawberry-duo',
  'parfait-cup',
  'cream-puff',
  'shortcake-slice',
  'whipped-cherry',
  'strawberry-cake',
  'cream-buns',
  'cream-burger',
];

const POP_PARTICLES = ['♡', '🍓', '✨', '✦'];

const STICKER_SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12 sm:w-14 sm:h-14',
  md: 'w-14 h-14 sm:w-20 sm:h-20',
  lg: 'w-18 h-18 sm:w-24 sm:h-24',
  xl: 'w-24 h-24 sm:w-28 sm:h-28',
};

export const DessertSticker: React.FC<{
  name: DessertStickerName;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  rotate?: number;
  float?: boolean;
  floatDuration?: number;
  interactive?: boolean;
  speech?: string;
  bubblePlacement?: 'top' | 'bottom';
  className?: string;
  alt?: string;
  eager?: boolean;
}> = ({
  name,
  size = 'md',
  rotate = 0,
  float = false,
  floatDuration = 4.5,
  interactive = false,
  speech,
  bubblePlacement = 'top',
  className = '',
  alt = '',
  eager = false,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [popId, setPopId] = useState(0);
  const [showBubble, setShowBubble] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handlePoke = (e: React.MouseEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    setPopId((prev) => prev + 1);
    setShowBubble(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setShowBubble(false);
    }, 1800);
  };

  const bubbleText = speech || DEFAULT_STICKER_SPEECH[name];
  const imgElement = (
    <img
      src={DESSERT_STICKER_PATHS[name]}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(200,43,103,0.18)]"
    />
  );

  if (!interactive) {
    return (
      <motion.div
        aria-hidden={!alt ? true : undefined}
        initial={false}
        animate={
          float && !shouldReduceMotion
            ? { y: [0, -5, 0], rotate: [rotate - 2, rotate + 2, rotate - 2] }
            : { rotate }
        }
        transition={
          float && !shouldReduceMotion
            ? { duration: floatDuration, repeat: Infinity, ease: 'easeInOut' }
            : undefined
        }
        className={`inline-flex items-center justify-center select-none pointer-events-none ${STICKER_SIZE_CLASSES[size]} ${className}`}
      >
        {imgElement}
      </motion.div>
    );
  }

  const positionClass = /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative';

  return (
    <div className={`${positionClass} inline-flex items-center justify-center ${className}`}>
      <motion.button
        type="button"
        onClick={handlePoke}
        aria-label={alt || `สติกเกอร์ตกแต่ง ${name}`}
        title="คลิกเล่นได้นะ ♡"
        initial={false}
        animate={
          float && !shouldReduceMotion
            ? { y: [0, -5, 0], rotate: [rotate - 2, rotate + 2, rotate - 2] }
            : { rotate }
        }
        transition={
          float && !shouldReduceMotion
            ? { duration: floatDuration, repeat: Infinity, ease: 'easeInOut' }
            : { type: 'spring', stiffness: 360, damping: 18 }
        }
        whileHover={shouldReduceMotion ? undefined : { scale: 1.15, rotate: rotate + 6 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.88, rotate: rotate - 8 }}
        className={`relative inline-flex items-center justify-center select-none cursor-pointer focus-visible:rounded-full bg-transparent border-0 p-0 ${STICKER_SIZE_CLASSES[size]}`}
      >
        {imgElement}
      </motion.button>

      {/* Click Pop Particles */}
      <AnimatePresence>
        {popId > 0 && !shouldReduceMotion && (
          <div key={popId} aria-hidden="true" className="pointer-events-none absolute inset-0">
            {POP_PARTICLES.map((sym, idx) => {
              const angle = (-65 + idx * 42) * (Math.PI / 180);
              const dist = 28 + (idx % 2) * 10;
              return (
                <motion.span
                  key={idx}
                  initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                  animate={{
                    opacity: 0,
                    scale: 1.15,
                    x: Math.sin(angle) * dist,
                    y: -Math.cos(angle) * dist - 10,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xs sm:text-sm font-bold text-pastel-pink-600 drop-shadow-xs"
                >
                  {sym}
                </motion.span>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Cute Speech Bubble */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            role="status"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.85 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-none absolute ${
              bubblePlacement === 'bottom' ? '-bottom-9' : '-top-9'
            } left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-white/95 border border-pastel-pink-300 shadow-fluffy text-[11px] font-cute font-bold text-pastel-pink-700 z-30`}
          >
            {bubbleText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CORNER_TIPS = [
  'จิ้มเปลี่ยนขนมได้น้า ♡',
  'SCALE 01 งานเร่ง 1–2 วัน ⚡',
  'อ่าน ToS ก่อนส่งบรีฟนะคะ 📜',
  'ทักแชตสอบถามคิวได้ตลอดเลย 🍓',
  'แก้งานได้จนพอใจในบรีฟเลยค่ะ ✨',
];

const getIsMobileViewport = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

export const MascotCornerWidget: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const location = useLocation();
  const [stickerIdx, setStickerIdx] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
  const [showTip, setShowTip] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isMobile, setIsMobile] = useState(getIsMobileViewport);
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const menuOpen = isMobile && openPathname === location.pathname;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const handleViewportChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      if (!e.matches) {
        setOpenPathname(null);
      }
    };
    mq.addEventListener('change', handleViewportChange);
    return () => mq.removeEventListener('change', handleViewportChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenPathname(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  // Never keep mascot dismissed on mobile because it holds the navigation menu
  if (dismissed && !isMobile) return null;

  const cycleSticker = (withTip: boolean) => {
    setStickerIdx((prev) => (prev + 1) % STICKER_ORDER.length);
    setTipIdx((prev) => (prev + 1) % CORNER_TIPS.length);
    if (withTip) {
      setShowTip(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setShowTip(false);
      }, 2400);
    }
  };

  const handleMascotClick = () => {
    if (isMobile) {
      setOpenPathname((prev) => (prev === location.pathname ? null : location.pathname));
      return;
    }
    cycleSticker(true);
  };

  const closeMenu = () => setOpenPathname(null);

  const currentSticker = STICKER_ORDER[stickerIdx];

  return (
    <>
      {isMobile && menuOpen && (
        <button
          type="button"
          onClick={closeMenu}
          aria-label="ปิดเมนูนำทาง"
          className="fixed inset-0 z-30 w-full h-full bg-pastel-text-main/15 backdrop-blur-[1px] border-0 p-0 cursor-pointer md:hidden"
        />
      )}

      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-1.5">
        {/* Mobile Navigation Popover inside รูปสอง */}
        {isMobile && menuOpen && (
          <nav
            id="mobile-mascot-nav"
            aria-label="เมนูนำทางบนมือถือ"
            className="animate-mascot-menu-in origin-bottom-right w-60 max-w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-md border-2 border-pastel-pink-300 rounded-3xl shadow-fluffy p-2.5 mb-1 md:hidden"
          >
            <div className="flex items-center justify-between px-2.5 pt-1 pb-2 mb-1.5 border-b border-pastel-pink-100">
              <span className="text-xs font-cute font-bold text-pastel-text-main">
                🌸 เมนูร้าน safelonize
              </span>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="ปิดเมนู"
                className="min-w-[36px] min-h-[36px] rounded-full bg-pastel-pink-50 hover:bg-pastel-pink-200 text-pastel-text-main text-xs font-bold flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-2xl text-sm font-cute font-bold transition-colors ${
                      isActive
                        ? 'bg-pastel-pink-200 text-pastel-text-main border border-pastel-pink-300 shadow-2xs'
                        : 'text-pastel-text-main hover:bg-pastel-pink-50 border border-transparent'
                    }`
                  }
                >
                  <span aria-hidden="true" className="text-base w-5 text-center">
                    {link.icon}
                  </span>
                  <span>
                    {link.name}
                    {link.desktopExtra || ''}
                  </span>
                </NavLink>
              ))}
            </div>

            <div className="mt-2 pt-2 border-t border-pastel-pink-100">
              <button
                type="button"
                onClick={() => cycleSticker(false)}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-2xl bg-pastel-cream-100 hover:bg-pastel-pink-100 border border-pastel-pink-200 text-xs font-cute font-bold text-pastel-text-main flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span aria-hidden="true">🍓</span>
                <span>เปลี่ยนสติกเกอร์มาสคอต</span>
              </button>
            </div>
          </nav>
        )}

        {/* Desktop Cute Speech Tip */}
        <AnimatePresence>
          {!isMobile && showTip && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.9 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.9 }}
              className="px-3 py-1.5 rounded-2xl rounded-br-sm bg-white/95 border-2 border-pastel-pink-300 shadow-fluffy text-xs font-cute font-bold text-pastel-text-main max-w-[210px] text-right"
            >
              {CORNER_TIPS[tipIdx]}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative group">
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="ซ่อนมาสคอตมุมจอ"
            className="hidden md:flex opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-white border border-pastel-pink-300 text-pastel-text-muted hover:text-pastel-pink-600 text-[11px] font-bold items-center justify-center shadow-xs z-20"
          >
            ×
          </button>

          <motion.button
            type="button"
            onClick={handleMascotClick}
            aria-expanded={isMobile ? menuOpen : undefined}
            aria-controls={isMobile ? 'mobile-mascot-nav' : undefined}
            aria-label={
              isMobile
                ? menuOpen
                  ? 'ปิดเมนูนำทางร้าน safelonize'
                  : 'เปิดเมนูนำทางร้าน safelonize'
                : 'เปลี่ยนสติกเกอร์ขนมหวานประจำมุมจอ'
            }
            title={isMobile ? 'แตะเพื่อเปิดเมนูร้าน ♡' : 'จิ้มเพื่อเปลี่ยนสติกเกอร์ขนมหวาน ♡'}
            animate={shouldReduceMotion || (isMobile && menuOpen) ? undefined : { y: [0, -5, 0] }}
            transition={
              shouldReduceMotion || (isMobile && menuOpen)
                ? undefined
                : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
            }
            whileHover={shouldReduceMotion ? undefined : { scale: 1.12, rotate: -4 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.88, rotate: 6 }}
            className={`relative w-16 h-16 rounded-full bg-white/95 backdrop-blur-sm border-2 shadow-fluffy p-1.5 flex items-center justify-center cursor-pointer transition-colors ${
              isMobile && menuOpen ? 'border-pastel-pink-600 ring-2 ring-pastel-pink-200' : 'border-pastel-pink-200'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={currentSticker}
                src={DESSERT_STICKER_PATHS[currentSticker]}
                alt=""
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65, rotate: -12 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65, rotate: 12 }}
                transition={{ duration: 0.2 }}
                draggable={false}
                className="w-full h-full object-contain drop-shadow-[0_4px_8px_rgba(200,43,103,0.16)]"
              />
            </AnimatePresence>

            {isMobile && (
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-pastel-pink-600 text-white border-2 border-white text-[10px] leading-none font-cute font-bold whitespace-nowrap shadow-xs"
              >
                {menuOpen ? '✕ ปิด' : '☰ เมนู'}
              </span>
            )}
          </motion.button>
        </div>
      </div>
    </>
  );
};

export const WashiTape: React.FC<{
  color?: 'pink' | 'blue' | 'yellow' | 'lavender';
  className?: string;
  rotate?: string;
}> = ({ color = 'pink', className = '', rotate = '-2deg' }) => {
  const bgStyles = {
    pink: 'bg-pastel-pink-300/80 border-pastel-pink-400/40',
    blue: 'bg-pastel-blue-300/80 border-pastel-blue-400/40',
    yellow: 'bg-pastel-yellow-200/85 border-pastel-yellow-300/40',
    lavender: 'bg-pastel-lavender-200/80 border-pastel-lavender-300/40',
  };

  return (
    <div
      aria-hidden="true"
      className={`absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-24 border-y border-dashed ${bgStyles[color]} shadow-washi backdrop-blur-xs select-none pointer-events-none z-10 ${className}`}
      style={{
        transform: `translateX(-50%) rotate(${rotate})`,
        clipPath: 'polygon(3% 0%, 97% 0%, 100% 100%, 0% 100%)',
      }}
    />
  );
};

export const CmsDecorSticker: React.FC<{
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  alt?: string;
  imageUrl?: string;
}> = ({ className = '', size = 'md', alt = 'safelonize mascot avatar', imageUrl }) => {
  const outerSizes = {
    sm: 'w-14 h-14',
    md: 'w-22 h-22',
    lg: 'w-32 h-32 md:w-36 md:h-36',
    xl: 'w-40 h-40 md:w-48 md:h-48',
  };

  const pixelSize = size === 'sm' ? 56 : size === 'md' ? 88 : size === 'lg' ? 144 : 192;
  const src = imageUrl || '/decor/avatar.svg';

  return (
    <div className={`relative inline-block select-none ${className}`}>
      <div
        className={`${outerSizes[size]} p-1.5 bg-gradient-to-tr from-pastel-pink-200 via-white to-pastel-cream-100 rounded-full shadow-fluffy border-4 border-white ring-4 ring-pastel-pink-200/70 transform hover:scale-105 transition-all duration-300 overflow-hidden flex items-center justify-center`}
      >
        <img
          src={src}
          alt={alt}
          width={pixelSize}
          height={pixelSize}
          className="w-full h-full object-cover rounded-full bg-pastel-pink-50"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/decor/avatar.svg';
          }}
        />
      </div>

      <span
        aria-hidden="true"
        className="absolute -bottom-1 -right-1 text-xs bg-pastel-pink-600 text-white font-cute font-bold w-7 h-7 rounded-full shadow-md flex items-center justify-center border-2 border-white animate-bounce-soft"
      >
        ♡
      </span>

      <span
        aria-hidden="true"
        className="absolute -top-1 -left-1 text-sm select-none pointer-events-none drop-shadow-xs"
      >
        ✨
      </span>
    </div>
  );
};

export const StarBadge: React.FC<{ text?: string }> = ({ text = 'CHIBI' }) => {
  return (
    <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-pastel-yellow-200 border border-pastel-yellow-300 rounded-full text-xs font-cute font-bold text-pastel-text-main shadow-sm">
      <span aria-hidden="true" className="text-pastel-pink-600">★</span>
      <span>{text}</span>
    </div>
  );
};
