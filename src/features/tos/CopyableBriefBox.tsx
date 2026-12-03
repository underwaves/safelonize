import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { DessertSticker } from '../../components/decor/CuteStickers';
import { useToast } from '../../components/common/useToast';
import { BRIEF_TEMPLATE_TEXT } from '../../lib/mockData';

export const CopyableBriefBox: React.FC = () => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(BRIEF_TEMPLATE_TEXT);
      setCopied(true);
      showToast('คัดลอกแบบฟอร์มบรีฟแล้วค่า! นำไปวางในแชตเพื่อสั่งงานได้เลย ♡', 'heart');

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReducedMotion) {
        try {
          confetti({
            particleCount: 36,
            spread: 60,
            origin: { y: 0.8 },
            disableForReducedMotion: true,
            colors: ['#FF8FB8', '#FFD6E5', '#CDE8FF', '#FFF1B8', '#E6D9FF'],
          });
        } catch {
          // Ignore confetti failure in headless/unsupported browsers
        }
      }

      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('ไม่สามารถคัดลอกข้อความได้ กรุณาคัดลอกจากกล่องด้านล่างค่ะ', 'error');
    }
  };

  return (
    <Card
      showWashi={true}
      washiColor="yellow"
      cornerSticker="star"
      className="border-2 border-pastel-yellow-300 bg-gradient-to-br from-white via-pastel-cream-50 to-pastel-yellow-50/40"
    >
      <DessertSticker
        name="cream-burger"
        size="md"
        rotate={-10}
        float
        floatDuration={5}
        interactive
        speech="กดคัดลอกแล้วส่งแชตได้เลย!"
        className="absolute -top-6 -left-2 sm:-left-5 z-10"
      />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-pastel-yellow-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-pastel-yellow-200 text-amber-900 rounded-full text-xs font-cute font-bold mb-1">
            <span aria-hidden="true">📋</span> HOW TO BRIEF / แบบฟอร์มบรีฟงาน
          </div>
          <h3 className="font-heading font-bold text-xl text-pastel-text-main">
            กล่องแม่แบบบรีฟ (กดคัดลอกไปวางในแชตได้เลย)
          </h3>
          <p className="font-body text-xs text-pastel-text-muted mt-0.5">
            คัดลอกข้อความด้านล่างแล้วกรอกรายละเอียดส่งทาง Facebook หรือ Line ได้เลยค่า ♡
          </p>
        </div>

        <Button
          variant={copied ? 'yellow' : 'pink'}
          size="md"
          onClick={handleCopy}
          icon={<span>{copied ? '✅' : '📋'}</span>}
        >
          {copied ? 'คัดลอกเรียบร้อยแล้ว!' : 'กดคัดลอกแบบฟอร์ม'}
        </Button>
      </div>

      <div className="mt-4 relative">
        <pre className="font-body text-xs md:text-sm text-pastel-text-main bg-white/95 p-4 md:p-5 rounded-2xl border border-dashed border-pastel-yellow-300 overflow-x-auto whitespace-pre-wrap leading-relaxed shadow-inner-soft select-all">
          {BRIEF_TEMPLATE_TEXT}
        </pre>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-body text-pastel-text-muted">
        <span className="flex items-center gap-1">
          <span aria-hidden="true">💡</span> ทริค: แนบภาพอ้างอิงให้ชัดเจน ช่วยให้งานเสร็จตรงใจและไวยิ่งขึ้นนะคะ
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[40px] px-2 text-pastel-pink-600 font-cute font-bold hover:underline"
        >
          คัดลอกอีกครั้ง ✂️
        </button>
      </div>
    </Card>
  );
};
