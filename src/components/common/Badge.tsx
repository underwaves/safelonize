import React from 'react';
import { getQueueStageMeta, type QueueStage } from '../../lib/queueStatus';
import type { ShopStatus } from '../../lib/types';

export const ShopStatusBadge: React.FC<{
  status: ShopStatus;
  size?: 'sm' | 'md' | 'lg';
  showPulse?: boolean;
  compactOnMobile?: boolean;
}> = ({ status, size = 'md', showPulse = true, compactOnMobile = true }) => {
  const statusConfig = {
    OPEN: {
      fullText: 'OPEN • เปิดรับคิว',
      shortText: 'เปิดรับคิว',
      bg: 'bg-emerald-100 text-emerald-900 border-emerald-400',
      dot: 'bg-emerald-600',
    },
    OPEN_BY_QUEUE: {
      fullText: 'OPEN BY QUEUE • รับตามคิว',
      shortText: 'รับตามคิว',
      bg: 'bg-pastel-yellow-200 text-amber-900 border-pastel-yellow-300',
      dot: 'bg-amber-600',
    },
    CLOSED: {
      fullText: 'CLOSED • ปิดรับชั่วคราว',
      shortText: 'ปิดรับชั่วคราว',
      bg: 'bg-rose-100 text-rose-900 border-rose-300',
      dot: 'bg-rose-600',
    },
  };

  const current = statusConfig[status] || statusConfig.OPEN_BY_QUEUE;

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1 sm:px-3 sm:py-1 gap-1.5',
    md: 'text-xs sm:text-sm px-3.5 py-1.5 sm:px-4 sm:py-1.5 gap-2',
    lg: 'text-sm sm:text-base px-4 py-2 sm:px-5 sm:py-2 gap-2.5 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center font-cute font-semibold border-2 rounded-full shadow-xs select-none whitespace-nowrap shrink-0 transition-all ${current.bg} ${sizeClasses[size]}`}
    >
      <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" aria-hidden="true">
        {showPulse && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${current.dot}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-full w-full ${current.dot}`} />
      </span>
      {compactOnMobile ? (
        <>
          <span className="hidden sm:inline">{current.fullText}</span>
          <span className="sm:hidden">{current.shortText}</span>
        </>
      ) : (
        <span>{current.fullText}</span>
      )}
    </span>
  );
};

export const QueueStatusPill: React.FC<{
  label: string;
  stage?: QueueStage;
  isDone?: boolean;
}> = ({ label, stage, isDone = false }) => {
  const resolvedStage: QueueStage = stage ?? (isDone ? 'DONE' : 'WAITING');
  const meta = getQueueStageMeta(resolvedStage);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-cute font-bold border shadow-xs ${meta.badgeClass}`}
    >
      <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`} aria-hidden="true" />
      <span aria-hidden="true">{meta.emoji}</span>
      <span>{label}</span>
    </span>
  );
};

export const RushBadge: React.FC = () => {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-cute font-bold bg-pastel-pink-600 text-white shadow-xs">
      <span aria-hidden="true">⚡</span>
      <span>รับงานเร่ง 1–2 วัน</span>
    </span>
  );
};
