import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { useToast } from '../../components/common/useToast';
import { useShopData } from '../../lib/useShopData';
import type { ReviewItem } from '../../lib/types';

export const AdminReviewsTab: React.FC = () => {
  const { reviews, updateReviews } = useShopData();
  const { showToast } = useToast();

  const [deletingReview, setDeletingReview] = useState<ReviewItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleToggleApproval = async (id: string, approve: boolean) => {
    const updated = reviews.map((rev) =>
      rev.id === id ? { ...rev, isApproved: approve, isVisible: approve } : rev
    );
    try {
      await updateReviews(updated);
      showToast(approve ? 'อนุมัติรีวิวเรียบร้อยแล้วค่ะ ♡' : 'ซ่อนรีวิวเรียบร้อยแล้วค่ะ', 'info');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถอัปเดตสถานะรีวิวได้ค่ะ';
      showToast(msg, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingReview) return;
    setIsDeleting(true);
    try {
      await updateReviews(reviews.filter((r) => r.id !== deletingReview.id));
      showToast('ลบรีวิวเรียบร้อยแล้วค่ะ', 'info');
      setDeletingReview(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถลบรีวิวได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/95 p-5 rounded-3xl border-2 border-pastel-pink-200 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-xl text-pastel-text-main">
            จัดการและอนุมัติรีวิวจากลูกค้า
          </h2>
          <p className="text-xs font-body text-pastel-text-muted mt-0.5">
            รีวิวที่ส่งเข้ามาใหม่จะต้องได้รับการอนุมัติจากคุณเซฟก่อนจึงจะแสดงบนหน้าเว็บค่ะ
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white/95 rounded-2xl border-2 border-pastel-pink-200 p-4 md:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-cute font-bold text-sm text-pastel-text-main">
                  {rev.clientName}
                </span>
                <span className="text-amber-600 text-xs" aria-label={`คะแนน ${rev.rating} ดาว`}>
                  {'★'.repeat(rev.rating)}
                </span>
                <span className="text-xs font-cute font-bold px-2.5 py-0.5 rounded-full bg-pastel-pink-100 text-pastel-pink-700">
                  {rev.serviceType}
                </span>
                <span
                  className={`text-xs font-cute font-bold px-2.5 py-0.5 rounded-full ${
                    rev.isApproved
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {rev.isApproved ? 'อนุมัติแล้ว' : 'รอการอนุมัติ'}
                </span>
              </div>

              <p className="text-xs md:text-sm font-body text-pastel-text-main italic bg-pastel-pink-50/50 p-2.5 rounded-xl leading-relaxed">
                &ldquo;{rev.comment}&rdquo;
              </p>
              <span className="text-xs font-body text-pastel-text-muted block">
                วันที่: {rev.createdAt}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant={rev.isApproved ? 'outline' : 'pink-accent'}
                size="sm"
                onClick={() => handleToggleApproval(rev.id, !rev.isApproved)}
              >
                {rev.isApproved ? 'ซ่อนรีวิวนี้' : 'อนุมัติให้แสดง'}
              </Button>

              <button
                type="button"
                onClick={() => setDeletingReview(rev)}
                aria-label={`ลบรีวิวของ ${rev.clientName}`}
                className="min-w-[40px] min-h-[40px] p-2 text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg text-xs"
                title="ลบรีวิว"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        isOpen={Boolean(deletingReview)}
        title="ยืนยันการลบรีวิว"
        message={`ต้องการลบรีวิวจาก "${deletingReview?.clientName ?? ''}" ใช่ไหมคะ?`}
        confirmLabel="ลบรีวิว"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setDeletingReview(null);
        }}
      />
    </div>
  );
};
