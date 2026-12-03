import React, { useId, useState } from 'react';
import { Button } from '../../components/common/Button';
import { ImageUploader } from '../../components/common/ImageUploader';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../components/common/useToast';
import type { GalleryItem } from '../../lib/types';

const CATEGORY_LABELS: Record<GalleryItem['category'], string> = {
  SCALE_01: 'SCALE 01 — จิบิตัวหด',
  SCALE_02: 'SCALE 02 — จิบิตัวใหญ่ขึ้น',
  FORM: 'ออกแบบฟอร์ม (Form Design)',
  ACCOUNT: 'แต่งแอคเคาท์ (Account Decoration)',
  OTHER: 'ผลงานอื่นๆ',
};

interface ArtworkModalProps {
  isOpen: boolean;
  mode: 'add' | 'edit';
  initialItem?: GalleryItem | null;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    category: GalleryItem['category'];
    categoryLabel: string;
    imageUrl: string;
    description: string;
    tags: string[];
    featured: boolean;
  }) => Promise<void>;
}

export const ArtworkModal: React.FC<ArtworkModalProps> = ({
  isOpen,
  mode,
  initialItem,
  onClose,
  onSubmit,
}) => {
  const { showToast } = useToast();
  const titleId = useId();
  const nameInputId = useId();
  const catSelectId = useId();
  const catLabelInputId = useId();
  const tagsInputId = useId();
  const descInputId = useId();
  const featuredId = useId();

  const initialCategory = initialItem?.category ?? 'SCALE_01';
  const [title, setTitle] = useState(initialItem?.title ?? '');
  const [category, setCategory] = useState<GalleryItem['category']>(initialCategory);
  const [categoryLabel, setCategoryLabel] = useState(
    initialItem?.categoryLabel ?? CATEGORY_LABELS[initialCategory]
  );
  const [imageUrl, setImageUrl] = useState(initialItem?.imageUrl ?? '');
  const [description, setDescription] = useState(initialItem?.description ?? '');
  const [tagsText, setTagsText] = useState(initialItem?.tags.join(', ') ?? '');
  const [featured, setFeatured] = useState(initialItem?.featured ?? false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      showToast('กรุณากรอกชื่อผลงานค่ะ', 'error');
      return;
    }
    if (!imageUrl.trim()) {
      showToast('กรุณาอัปโหลดรูปภาพหรือใส่ลิงก์ URL ก่อนนะคะ', 'error');
      return;
    }

    const cleanCategoryLabel = categoryLabel.trim() || CATEGORY_LABELS[category];
    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    setIsSaving(true);
    try {
      await onSubmit({
        title: cleanTitle,
        category,
        categoryLabel: cleanCategoryLabel,
        imageUrl: imageUrl.trim(),
        description: description.trim(),
        tags: parsedTags.length > 0 ? parsedTags : [cleanCategoryLabel],
        featured,
      });
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกผลงานได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSaving) onClose();
      }}
      titleId={titleId}
      maxWidthClass="max-w-lg"
      panelClassName="bg-white rounded-3xl border-2 border-pastel-pink-300 p-6 shadow-fluffy max-h-[90vh] overflow-y-auto"
      closeLabel="ปิดหน้าต่างจัดการผลงาน"
    >
      <h3
        id={titleId}
        className="font-heading font-extrabold text-xl text-pastel-text-main mb-4 text-center pr-8"
      >
        {mode === 'add' ? 'อัปโหลดภาพผลงานใหม่ 🎨' : 'แก้ไขข้อมูลผลงาน ✏️'}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label
            htmlFor={nameInputId}
            className="block font-cute font-bold text-pastel-text-main mb-1"
          >
            ชื่อภาพ / ชื่องาน <span className="text-pastel-pink-600">*</span>
          </label>
          <input
            id={nameInputId}
            type="text"
            required
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="เช่น น้องแมวสตรอว์เบอร์รี Chibi"
            className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={catSelectId}
              className="block font-cute font-bold text-pastel-text-main mb-1"
            >
              หมวดหมู่ผลงาน
            </label>
            <select
              id={catSelectId}
              value={category}
              onChange={(e) => {
                const nextCategory = e.target.value as GalleryItem['category'];
                setCategory(nextCategory);
                if (
                  !categoryLabel.trim() ||
                  Object.values(CATEGORY_LABELS).includes(categoryLabel.trim())
                ) {
                  setCategoryLabel(CATEGORY_LABELS[nextCategory]);
                }
              }}
              className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
            >
              <option value="SCALE_01">SCALE 01 — จิบิตัวหด</option>
              <option value="SCALE_02">SCALE 02 — จิบิตัวใหญ่ขึ้น</option>
              <option value="FORM">ออกแบบฟอร์ม (Form Design)</option>
              <option value="ACCOUNT">แต่งแอคเคาท์ (Account Decoration)</option>
              <option value="OTHER">ผลงานอื่นๆ</option>
            </select>
          </div>

          <div>
            <label
              htmlFor={catLabelInputId}
              className="block font-cute font-bold text-pastel-text-main mb-1"
            >
              ป้ายชื่อหมวดหมู่สเกล
            </label>
            <input
              id={catLabelInputId}
              type="text"
              maxLength={120}
              value={categoryLabel}
              onChange={(e) => setCategoryLabel(e.target.value)}
              placeholder="เช่น SCALE 01 — จิบิตัวหด"
              className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
            />
          </div>
        </div>

        <ImageUploader value={imageUrl} onChange={setImageUrl} label="รูปภาพผลงาน *" />

        <div>
          <label
            htmlFor={tagsInputId}
            className="block font-cute font-bold text-pastel-text-main mb-1"
          >
            แท็ก (คั่นด้วยเครื่องหมายจุลภาค ,)
          </label>
          <input
            id={tagsInputId}
            type="text"
            maxLength={240}
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="เช่น SCALE 01, จิบิตัวหด, โทนชมพู"
            className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
          />
        </div>

        <div>
          <label
            htmlFor={descInputId}
            className="block font-cute font-bold text-pastel-text-main mb-1"
          >
            ข้อความใต้หมวดหมู่สเกล / คำอธิบายภาพ (ไม่บังคับ)
          </label>
          <textarea
            id={descInputId}
            rows={2}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="เช่น ผลงานคอมมิชชันสไตล์จิบิพาสเทล... (เว้นว่างได้หากไม่แสดง)"
            className="w-full px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            id={featuredId}
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="w-4 h-4 rounded accent-pastel-pink-600"
          />
          <label htmlFor={featuredId} className="font-cute font-bold text-pastel-text-main cursor-pointer">
            ติดดาวเป็นผลงานแนะนำ (Featured 💖)
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSaving}>
            ยกเลิก
          </Button>
          <Button type="submit" variant="pink-accent" size="sm" isLoading={isSaving}>
            {mode === 'add' ? 'เพิ่มลงแกลเลอรี ♡' : 'บันทึกการแก้ไข ♡'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
