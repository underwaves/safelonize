import React, { useId, useState } from 'react';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../components/common/useToast';
import { useShopData } from '../../lib/useShopData';

interface SubmitReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubmitReviewModal: React.FC<SubmitReviewModalProps> = ({ isOpen, onClose }) => {
  const { submitPublicReview } = useShopData();
  const { showToast } = useToast();

  const titleId = useId();
  const nameInputId = useId();
  const serviceSelectId = useId();
  const commentTextareaId = useId();

  const [clientName, setClientName] = useState('');
  const [serviceType, setServiceType] = useState('SCALE 01 (จิบิตัวหด)');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMsg(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedComment = comment.trim();
    if (!trimmedComment) {
      setErrorMsg('กรุณากรอกข้อความรีวิวก่อนส่งนะคะ');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await submitPublicReview({
        clientName: clientName.trim() || 'คุณลูกค้าผู้ใจดี',
        serviceType,
        rating,
        comment: trimmedComment,
      });

      showToast('ส่งรีวิวเรียบร้อยแล้ว! ขอบคุณมากๆ ค่ะ (รอคุณเซฟตรวจสอบและอนุมัติแสดงผลนะคะ ♡)', 'heart');
      setClientName('');
      setComment('');
      setRating(5);
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'ไม่สามารถส่งรีวิวได้ในขณะนี้ กรุณาลองใหม่อีกครั้งค่ะ';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      titleId={titleId}
      maxWidthClass="max-w-lg"
      closeLabel="ปิดหน้าต่างเขียนรีวิว"
    >
      <div className="text-center mb-6 pr-8">
        <span className="text-4xl block mb-2" aria-hidden="true">💌</span>
        <h3 id={titleId} className="font-heading font-extrabold text-2xl text-pastel-text-main">
          ส่งรีวิวให้ safelonize ♡
        </h3>
        <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-1 leading-relaxed">
          ความเห็นของคุณลูกค้ามีค่าสำหรับคุณเซฟมากๆ เลยนะคะ (รีวิวจะแสดงหลังคุณเซฟอนุมัติค่ะ)
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-cute font-bold"
        >
          ⚠️ {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label
            htmlFor={nameInputId}
            className="block text-xs font-cute font-bold text-pastel-text-main mb-1"
          >
            ชื่อเล่น / นามแฝง (Client Name)
          </label>
          <input
            id={nameInputId}
            type="text"
            maxLength={60}
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="เช่น น้องมายด์, คุณ K (ไม่ระบุจะแสดงเป็น คุณลูกค้าผู้ใจดี)"
            className="w-full px-4 py-2.5 rounded-2xl bg-pastel-pink-50/50 border border-pastel-pink-300 text-sm font-body text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
          />
        </div>

        {/* Service */}
        <div>
          <label
            htmlFor={serviceSelectId}
            className="block text-xs font-cute font-bold text-pastel-text-main mb-1"
          >
            หมวดหมู่บริการที่จ้าง
          </label>
          <select
            id={serviceSelectId}
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-pastel-pink-50/50 border border-pastel-pink-300 text-sm font-body text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
          >
            <option value="SCALE 01 (จิบิตัวหด)">SCALE 01 — จิบิตัวหด</option>
            <option value="SCALE 02 (จิบิตัวใหญ่ขึ้น)">SCALE 02 — จิบิตัวใหญ่ขึ้น</option>
            <option value="ออกแบบฟอร์ม (Form Design)">ออกแบบฟอร์ม (Form Design)</option>
            <option value="แต่งแอคเคาท์ (Account Decoration)">แต่งแอคเคาท์ (Account Decoration)</option>
            <option value="อื่นๆ">อื่นๆ</option>
          </select>
        </div>

        {/* Rating Stars */}
        <fieldset>
          <legend className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
            ความพึงพอใจ (คะแนน 1–5 ดาว)
          </legend>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`ให้คะแนน ${star} จาก 5`}
                aria-pressed={star === rating}
                onClick={() => setRating(star)}
                className={`min-w-[44px] min-h-[44px] rounded-xl text-2xl transition-all flex items-center justify-center border ${
                  star <= rating
                    ? 'bg-pastel-yellow-100 border-pastel-yellow-300 text-amber-600'
                    : 'bg-white border-pastel-pink-200 text-gray-400'
                }`}
              >
                ★
              </button>
            ))}
            <span className="text-xs font-cute text-pastel-text-main font-bold ml-1">
              ({rating} ดาว)
            </span>
          </div>
        </fieldset>

        {/* Comment */}
        <div>
          <label
            htmlFor={commentTextareaId}
            className="block text-xs font-cute font-bold text-pastel-text-main mb-1"
          >
            ข้อความรีวิว <span className="text-pastel-pink-600">*</span>
          </label>
          <textarea
            id={commentTextareaId}
            required
            rows={4}
            maxLength={1000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="เล่าความประทับใจเกี่ยวกับลายเส้น ความน่ารัก การบริการ หรือความไวได้เลยค่า ♡"
            className="w-full px-4 py-3 rounded-2xl bg-pastel-pink-50/50 border border-pastel-pink-300 text-sm font-body text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600 leading-relaxed"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="md" onClick={handleClose} disabled={isSubmitting}>
            ยกเลิก
          </Button>
          <Button type="submit" variant="pink-accent" size="md" isLoading={isSubmitting}>
            ส่งรีวิวเลย ♡
          </Button>
        </div>
      </form>
    </Modal>
  );
};
