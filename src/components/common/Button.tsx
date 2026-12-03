import React from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';

type ButtonVariant = 'pink' | 'pink-accent' | 'blue' | 'lavender' | 'yellow' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'pink',
  size = 'md',
  children,
  icon,
  iconPosition = 'left',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();
  const isInteractive = !(disabled || isLoading);

  const variantStyles: Record<ButtonVariant, string> = {
    pink: 'bg-pastel-pink-200 hover:bg-pastel-pink-300 text-pastel-text-main border-2 border-b-[4px] active:border-b-2 border-pastel-pink-300 shadow-fluffy hover:shadow-md active:bg-pastel-pink-300',
    'pink-accent':
      'bg-pastel-pink-600 hover:bg-pastel-pink-700 text-white border-2 border-b-[4px] active:border-b-2 border-pastel-pink-700 shadow-fluffy hover:shadow-[0_10px_22px_-6px_rgba(200,43,103,0.45)] active:bg-pastel-pink-700',
    blue: 'bg-pastel-blue-200 hover:bg-pastel-blue-300 text-pastel-text-main border-2 border-b-[4px] active:border-b-2 border-pastel-blue-300 shadow-fluffy-blue hover:shadow-md active:bg-pastel-blue-300',
    lavender:
      'bg-pastel-lavender-200 hover:bg-pastel-lavender-300 text-pastel-text-main border-2 border-b-[4px] active:border-b-2 border-pastel-lavender-300 shadow-fluffy-lavender hover:shadow-md active:bg-pastel-lavender-300',
    yellow:
      'bg-pastel-yellow-200 hover:bg-pastel-yellow-300 text-pastel-text-main border-2 border-b-[4px] active:border-b-2 border-pastel-yellow-300 shadow-washi hover:shadow-md active:bg-pastel-yellow-300',
    outline:
      'bg-white/95 hover:bg-pastel-pink-50 text-pastel-text-main border-2 border-b-[4px] active:border-b-2 border-pastel-pink-300 shadow-sm hover:shadow-fluffy',
    ghost:
      'bg-transparent hover:bg-pastel-pink-100/70 text-pastel-text-main border border-transparent',
  };

  const sizeStyles: Record<ButtonSize, string> = {
    sm: 'min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-cute font-semibold rounded-full gap-1.5',
    md: 'min-h-[44px] px-5 py-2.5 text-sm font-cute font-bold rounded-full gap-2',
    lg: 'min-h-[48px] px-7 py-3 text-base font-cute font-bold rounded-full gap-2.5 shadow-md',
  };

  return (
    <motion.button
      whileHover={
        shouldReduceMotion || !isInteractive
          ? undefined
          : { scale: 1.045, y: -2.5 }
      }
      whileTap={
        shouldReduceMotion || !isInteractive
          ? undefined
          : { scale: 0.96, y: 2 }
      }
      transition={{ type: 'spring', stiffness: 480, damping: 18 }}
      disabled={disabled || isLoading}
      className={`group relative overflow-hidden inline-flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-pastel-pink-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {/* Subtle glossy shimmer sweep on hover */}
      {!shouldReduceMotion && isInteractive && variant !== 'ghost' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent -translate-x-full group-hover:translate-x-[320%] transition-transform duration-700 ease-out"
        />
      )}

      {isLoading ? (
        <span className="relative z-10 flex items-center gap-2">
          <svg
            className="animate-spin h-4 w-4 text-current"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span>กำลังโหลด...</span>
        </span>
      ) : (
        <span
          className={`relative z-10 inline-flex items-center justify-center ${
            size === 'sm' ? 'gap-1.5' : size === 'lg' ? 'gap-2.5' : 'gap-2'
          }`}
        >
          {icon && iconPosition === 'left' && (
            <span
              className="inline-flex shrink-0 transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-12 group-active:rotate-12"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <span>{children}</span>
          {icon && iconPosition === 'right' && (
            <span
              className="inline-flex shrink-0 transition-transform duration-300 group-hover:scale-125 group-hover:rotate-12 group-active:-rotate-12"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
        </span>
      )}
    </motion.button>
  );
};
