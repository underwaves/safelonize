import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { NAV_LINKS } from './navLinks';

/** Floating pill navigation dock centered at the bottom on tablet/desktop viewports. */
export const FloatingBottomNav: React.FC = () => {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="hidden md:flex fixed bottom-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none max-w-[calc(100vw-11.5rem)]">
      <LayoutGroup id="floating-bottom-nav">
        <nav
          aria-label="เมนูหลัก"
          className="pointer-events-auto flex items-center gap-0.5 lg:gap-1 px-2.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border-2 border-b-[4px] border-pastel-pink-300 shadow-fluffy overflow-x-auto"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(link.path);

            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                className="group relative min-h-[40px] inline-flex items-center gap-1 px-2.5 lg:px-3 py-1.5 rounded-full text-xs lg:text-[13px] xl:text-sm font-cute font-bold whitespace-nowrap shrink-0 transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
              >
                {isActive && (
                  <motion.span
                    layoutId="floating-bottom-nav-active"
                    aria-hidden="true"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 450, damping: 30 }
                    }
                    className="absolute inset-0 rounded-full bg-pastel-pink-200 border border-pastel-pink-300 shadow-xs"
                  />
                )}
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-pastel-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`relative z-10 text-xs lg:text-sm transition-transform duration-200 group-hover:scale-125 group-hover:-rotate-6 ${
                    isActive ? 'scale-110' : ''
                  }`}
                >
                  {link.icon}
                </span>
                <span
                  className={`relative z-10 ${
                    isActive ? 'text-pastel-text-main' : 'text-pastel-text-muted group-hover:text-pastel-text-main'
                  }`}
                >
                  {link.name}
                  {link.desktopExtra && (
                    <span className="hidden xl:inline">{link.desktopExtra}</span>
                  )}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </LayoutGroup>
    </div>
  );
};
