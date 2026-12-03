import React from 'react';
import { RibbonHeader } from '../components/decor/RibbonHeader';
import { ReviewGrid } from '../features/reviews/ReviewGrid';
import { usePageMeta } from '../lib/usePageMeta';

export const ReviewsPage: React.FC = () => {
  usePageMeta(
    'รีวิวจากลูกค้า — safelonize',
    'อ่านรีวิวความประทับใจจากลูกค้าและร่วมส่งรีวิวให้ร้านคอมมิชชัน safelonize'
  );

  return (
    <div className="py-10 md:py-16 max-w-6xl mx-auto px-4 sm:px-6">
      <RibbonHeader
        title="รีวิวจากลูกค้า / CLIENT REVIEWS"
        subtitle="เสียงตอบรับและความประทับใจจากคุณลูกค้าที่น่ารักทุกคน ขอบคุณที่สนับสนุน safelonize เสมอมานะคะ ♡"
        badge="REVIEWS & FEEDBACK"
        variant="pink-ribbon"
        sticker="mascot-strawberry"
      />

      <ReviewGrid />
    </div>
  );
};
