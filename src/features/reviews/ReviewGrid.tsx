import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useShopData } from '../../lib/useShopData';
import { SubmitReviewModal } from './SubmitReviewModal';

export const ReviewGrid: React.FC = () => {
  const { reviews } = useShopData();
  const [filterRating, setFilterRating] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const visibleReviews = reviews.filter((r) => r.isApproved && r.isVisible);

  const filteredReviews = visibleReviews.filter((r) =>
    filterRating === 0 ? true : r.rating === filterRating
  );

  const avgRating =
    visibleReviews.length > 0
      ? (visibleReviews.reduce((acc, r) => acc + r.rating, 0) / visibleReviews.length).toFixed(1)
      : '5.0';

  return (
    <div className="space-y-8">
      {/* Review Summary Banner */}
      <Card
        showWashi={true}
        washiColor="pink"
        cornerSticker="heart"
        className="border-2 border-pastel-pink-300 bg-gradient-to-r from-white via-pastel-pink-50/60 to-pastel-cream-100"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-pastel-yellow-100 border-2 border-pastel-yellow-300 flex flex-col items-center justify-center shadow-sm">
              <span className="font-heading font-extrabold text-3xl text-amber-900">
                {avgRating}
              </span>
              <span className="text-xs font-cute font-bold text-amber-800">★ เต็ม 5</span>
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-xl md:text-2xl text-pastel-text-main">
                ความประทับใจจากคุณลูกค้า
              </h3>
              <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-0.5 leading-relaxed">
                อ้างอิงจากรีวิวที่ส่งเข้ามาและได้รับการอนุมัติแล้วทั้งหมด{' '}
                <span className="font-bold text-pastel-pink-600">{visibleReviews.length} รีวิว</span>
              </p>
              <div className="flex items-center gap-1 text-amber-600 text-sm mt-1" aria-hidden="true">
                {'★★★★★'}
              </div>
            </div>
          </div>

          <Button
            variant="pink-accent"
            size="md"
            icon={<span>✍️</span>}
            onClick={() => setIsModalOpen(true)}
          >
            เขียนรีวิวให้ safelonize
          </Button>
        </div>
      </Card>

      {/* Rating Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 justify-center">
        <button
          type="button"
          aria-pressed={filterRating === 0}
          onClick={() => setFilterRating(0)}
          className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-cute font-bold transition-all ${
            filterRating === 0
              ? 'bg-pastel-pink-600 text-white shadow-xs'
              : 'bg-white text-pastel-text-main border border-pastel-pink-200 hover:bg-pastel-pink-50'
          }`}
        >
          รีวิวทั้งหมด ({visibleReviews.length})
        </button>
        {[5, 4, 3].map((stars) => (
          <button
            key={stars}
            type="button"
            aria-pressed={filterRating === stars}
            onClick={() => setFilterRating(stars)}
            className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-cute font-bold transition-all ${
              filterRating === stars
                ? 'bg-pastel-yellow-300 text-amber-950 shadow-xs font-extrabold'
                : 'bg-white text-pastel-text-main border border-pastel-pink-200 hover:bg-pastel-yellow-50'
            }`}
          >
            {'★'.repeat(stars)} ({visibleReviews.filter((r) => r.rating === stars).length})
          </button>
        ))}
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReviews.map((review, index) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            className="bg-white/95 backdrop-blur-sm rounded-3xl border-2 border-pastel-pink-200/80 p-6 shadow-fluffy flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pastel-pink-200 to-pastel-lavender-200 flex items-center justify-center font-cute font-bold text-pastel-text-main text-base border-2 border-white shadow-xs">
                    {review.clientName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-sm text-pastel-text-main">
                      {review.clientName}
                    </h4>
                    <span className="text-xs font-cute text-pastel-pink-600 block">
                      {review.serviceType}
                    </span>
                  </div>
                </div>

                <div
                  className="flex text-amber-700 text-xs bg-pastel-yellow-100 px-2.5 py-1 rounded-full border border-pastel-yellow-300 font-bold"
                  aria-label={`คะแนน ${review.rating} จาก 5 ดาว`}
                >
                  {'★'.repeat(review.rating)}
                </div>
              </div>

              <div className="relative bg-pastel-pink-50/40 p-4 rounded-2xl border border-pastel-pink-100 text-xs md:text-sm font-body text-pastel-text-main leading-relaxed">
                <span className="text-pastel-pink-600 font-serif text-lg mr-1" aria-hidden="true">
                  &ldquo;
                </span>
                {review.comment}
                <span className="text-pastel-pink-600 font-serif text-lg ml-1" aria-hidden="true">
                  &rdquo;
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-pastel-pink-100 flex items-center justify-between text-xs font-cute text-pastel-text-muted">
              <span>♡ รีวิวจากผู้ใช้งานจริง</span>
              <span>{review.createdAt}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <SubmitReviewModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};
