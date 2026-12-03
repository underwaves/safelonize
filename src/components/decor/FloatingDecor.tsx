import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const FloatingDecor: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Top Left Floating Pastel Cloud & Stars */}
      <motion.div
        animate={shouldReduceMotion ? undefined : { y: [0, -12, 0], x: [0, 6, 0] }}
        transition={
          shouldReduceMotion ? undefined : { duration: 7, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute -top-10 -left-10 w-44 h-44 opacity-60 md:opacity-80"
      >
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
          <ellipse cx="50" cy="55" rx="35" ry="25" fill="#FFEBF2" />
          <ellipse cx="35" cy="50" rx="20" ry="20" fill="#FFD6E5" />
          <ellipse cx="65" cy="50" rx="22" ry="22" fill="#FFEBF2" />
          <circle cx="85" cy="30" r="3" fill="#FFF1B8" />
          <polygon points="25,25 27,20 29,25 34,27 29,29 27,34 25,29 20,27" fill="#FF8FB8" />
        </svg>
      </motion.div>

      {/* Top Right Floating Bow & Heart */}
      <motion.div
        animate={shouldReduceMotion ? undefined : { y: [0, 14, 0], rotate: [-2, 3, -2] }}
        transition={
          shouldReduceMotion ? undefined : { duration: 8, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute top-8 -right-8 w-36 h-36 opacity-50 md:opacity-75"
      >
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <circle cx="50" cy="50" r="32" fill="#E6D9FF" opacity="0.5" />
          <path d="M45 45 C35 30, 20 40, 35 55 L50 70 L65 55 C80 40, 65 30, 55 45 Z" fill="#FFB8D1" />
          <polygon points="68,28 70,24 72,28 76,30 72,32 70,36 68,32 64,30" fill="#FFF1B8" />
        </svg>
      </motion.div>

      {/* Mid Left Sparkles */}
      <motion.div
        animate={shouldReduceMotion ? undefined : { scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={
          shouldReduceMotion ? undefined : { duration: 5, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute top-1/3 left-4 hidden lg:block"
      >
        <div className="text-2xl text-pastel-pink-400 select-none">✧</div>
        <div className="text-xl text-pastel-blue-300 ml-4 select-none">⋆</div>
      </motion.div>

      {/* Mid Right Twinkling Star */}
      <motion.div
        animate={
          shouldReduceMotion ? undefined : { scale: [1, 1.2, 1], rotate: [0, 90, 180, 270, 360] }
        }
        transition={
          shouldReduceMotion ? undefined : { duration: 16, repeat: Infinity, ease: 'linear' }
        }
        className="absolute top-1/2 right-6 hidden lg:block"
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
            fill="#FFF1B8"
            stroke="#FFE480"
            strokeWidth="1"
          />
        </svg>
      </motion.div>

      {/* Bottom Floating Soft Cloud */}
      <motion.div
        animate={shouldReduceMotion ? undefined : { y: [0, -10, 0], x: [0, -8, 0] }}
        transition={
          shouldReduceMotion ? undefined : { duration: 9, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute -bottom-12 right-12 w-48 h-48 opacity-40 md:opacity-60"
      >
        <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <path d="M20,60 Q30,30 50,40 Q65,15 85,35 Q105,25 110,60 Z" fill="#CDE8FF" />
          <circle cx="35" cy="25" r="4" fill="#FFB8D1" />
          <circle cx="95" cy="20" r="3" fill="#FFF1B8" />
        </svg>
      </motion.div>
    </div>
  );
};
