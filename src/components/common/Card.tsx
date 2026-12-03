import React from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { WashiTape } from '../decor/CuteStickers';

interface CardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  washiColor?: 'pink' | 'blue' | 'yellow' | 'lavender';
  showWashi?: boolean;
  cornerSticker?: 'heart' | 'star' | 'sparkle' | 'none';
  interactive?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  washiColor,
  showWashi = false,
  cornerSticker = 'none',
  interactive = true,
  className = '',
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={
        interactive && !shouldReduceMotion
          ? {
              y: -4,
              rotate: 0.4,
              boxShadow:
                '0 20px 35px -5px rgba(255, 143, 184, 0.32), 0 10px 15px -5px rgba(255, 143, 184, 0.18)',
            }
          : undefined
      }
      transition={{ type: 'spring', stiffness: 350, damping: 22 }}
      className={`relative bg-white/95 backdrop-blur-sm rounded-4xl border-2 border-pastel-pink-200/80 p-6 md:p-8 shadow-fluffy transition-colors ${className}`}
      {...props}
    >
      {showWashi && <WashiTape color={washiColor || 'pink'} />}

      {cornerSticker === 'heart' && (
        <span
          aria-hidden="true"
          className="absolute -top-3 -right-3 text-2xl select-none filter drop-shadow-sm pointer-events-none transform rotate-12"
        >
          💖
        </span>
      )}
      {cornerSticker === 'star' && (
        <span
          aria-hidden="true"
          className="absolute -top-3 -right-3 text-2xl select-none filter drop-shadow-sm pointer-events-none transform -rotate-12"
        >
          ⭐
        </span>
      )}
      {cornerSticker === 'sparkle' && (
        <span
          aria-hidden="true"
          className="absolute -top-3 -right-3 text-xl select-none filter drop-shadow-sm pointer-events-none text-pastel-pink-600"
        >
          ✨
        </span>
      )}

      {children}
    </motion.div>
  );
};
