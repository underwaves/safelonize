import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ToastContext, type ToastType } from './toastContextDef';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'heart') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col gap-2 pointer-events-none max-w-sm"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const isError = toast.type === 'error';
            return (
              <motion.div
                key={toast.id}
                role={isError ? 'alert' : 'status'}
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 backdrop-blur-md rounded-2xl border-2 shadow-fluffy font-cute font-bold text-sm ${
                  isError
                    ? 'bg-rose-50/95 border-rose-400 text-rose-900'
                    : 'bg-white/95 border-pastel-pink-300 text-pastel-text-main'
                }`}
              >
                <span className="text-lg shrink-0" aria-hidden="true">
                  {toast.type === 'error'
                    ? '⚠️'
                    : toast.type === 'heart'
                    ? '💖'
                    : toast.type === 'success'
                    ? '✨'
                    : '🌸'}
                </span>
                <span>{toast.message}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
