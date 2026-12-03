import React, { useEffect, useRef, useState } from 'react';
import {
  getQueueStageMeta,
  QUEUE_STAGE_OPTIONS,
  type QueueStage,
} from '../../lib/queueStatus';

interface QueueStageSelectButtonProps {
  stage: QueueStage;
  onSelect: (nextStage: QueueStage) => void | Promise<void>;
  ariaLabel?: string;
  menuAlign?: 'left-mobile-right-desktop' | 'left';
  fullWidth?: boolean;
}

export const QueueStageSelectButton: React.FC<QueueStageSelectButtonProps> = ({
  stage,
  onSelect,
  ariaLabel = 'เลือกสถานะคิว',
  menuAlign = 'left-mobile-right-desktop',
  fullWidth = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const currentMeta = getQueueStageMeta(stage);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const alignClass =
    menuAlign === 'left' ? 'left-0' : 'left-0 md:left-auto md:right-0';

  return (
    <div ref={containerRef} className={`relative ${fullWidth ? 'w-full' : 'inline-block'}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`${
          fullWidth ? 'w-full justify-between' : ''
        } min-h-[38px] px-3 py-1 text-xs font-cute font-bold rounded-lg border inline-flex items-center gap-1.5 transition-all cursor-pointer ${currentMeta.badgeClass}`}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${currentMeta.dotClass}`}
            aria-hidden="true"
          />
          <span aria-hidden="true">{currentMeta.emoji}</span>
          <span>{currentMeta.label}</span>
        </span>
        <span className="text-[10px] opacity-80 ml-0.5" aria-hidden="true">
          {isOpen ? '▴' : '▾'}
        </span>
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label={ariaLabel}
          className={`absolute ${alignClass} mt-1.5 w-48 rounded-2xl bg-white border-2 border-pastel-pink-200 shadow-xl p-1.5 z-30 space-y-1`}
        >
          {QUEUE_STAGE_OPTIONS.map((option) => {
            const isSelected = option.stage === stage;
            return (
              <button
                key={option.stage}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setIsOpen(false);
                  void onSelect(option.stage);
                }}
                className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-cute font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${option.badgeClass} ${
                  isSelected
                    ? 'ring-2 ring-pastel-pink-500 ring-offset-1'
                    : 'opacity-90 hover:opacity-100'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${option.dotClass}`}
                    aria-hidden="true"
                  />
                  <span aria-hidden="true">{option.emoji}</span>
                  <span>{option.label}</span>
                </span>
                {isSelected && <span aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
