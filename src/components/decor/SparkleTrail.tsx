import React, { useEffect, useRef } from 'react';

const SYMBOLS = ['✦', '✧', '♡', '⋆', '🌸', '🍓'];
const COLORS = ['#FF8FB8', '#A8D4F7', '#CEB8FF', '#FFE480', '#FFB8D1'];
const MAX_SPARKLES = 18;

export const SparkleTrail: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (mediaQuery.matches) {
      return;
    }

    let lastTime = 0;
    let activeCount = 0;

    const spawnSparkle = (x: number, y: number, dx = 0, dy = -18, scaleEnd = 0.5, durationMs = 520) => {
      const container = containerRef.current;
      if (!container) return;

      if (activeCount >= MAX_SPARKLES && container.firstChild) {
        container.removeChild(container.firstChild);
        activeCount -= 1;
      }

      const span = document.createElement('span');
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      const size = Math.floor(Math.random() * 6) + 11;

      span.textContent = symbol;
      span.className = 'absolute select-none pointer-events-none transition-all duration-500 ease-out';
      span.style.left = `${x}px`;
      span.style.top = `${y}px`;
      span.style.color = color;
      span.style.fontSize = `${size}px`;
      span.style.transform = 'translate(-50%, -50%) scale(1)';
      span.style.opacity = '0.9';
      span.style.textShadow = `0 0 6px ${color}`;

      container.appendChild(span);
      activeCount += 1;

      window.requestAnimationFrame(() => {
        span.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${scaleEnd})`;
        span.style.opacity = '0';
      });

      window.setTimeout(() => {
        if (span.parentNode === container) {
          container.removeChild(span);
          activeCount = Math.max(0, activeCount - 1);
        }
      }, durationMs);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isTouch || mediaQuery.matches) return;
      const now = performance.now();
      if (now - lastTime < 75) return;
      lastTime = now;
      spawnSparkle(e.clientX, e.clientY);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (mediaQuery.matches) return;
      const burstCount = 4;
      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.5;
        const dist = 18 + Math.random() * 14;
        spawnSparkle(
          e.clientX,
          e.clientY,
          Math.cos(angle) * dist,
          Math.sin(angle) * dist - 10,
          0.95,
          560
        );
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    />
  );
};
