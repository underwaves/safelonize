import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { useToast } from '../../components/common/useToast';
import { useShopData } from '../../lib/useShopData';
import type { TosSection } from '../../lib/types';

export const AdminTosTab: React.FC = () => {
  const { tosSections, updateTosSections } = useShopData();
  const { showToast } = useToast();

  const [draftTos, setDraftTos] = useState<TosSection[]>(tosSections);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateTosSections(draftTos);
      showToast('บันทึกเนื้อหา ToS สำเร็จแล้วค่า ♡', 'heart');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อตกลง ToS ได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white/95 rounded-3xl border-2 border-pastel-pink-200 p-6 md:p-8 shadow-sm space-y-6"
    >
      <div>
        <h2 className="font-heading font-extrabold text-xl text-pastel-text-main">
          แก้ไขข้อความข้อตกลงการจ้าง (Terms of Service)
        </h2>
        <p className="text-xs font-body text-pastel-text-muted mt-1">
          แก้ไขข้อตกลงแต่ละหัวข้อ (แยกแต่ละบรรทัดเป็น 1 ข้อย่อย) แล้วกดบันทึกค่ะ
        </p>
      </div>

      <div className="space-y-4">
        {draftTos.map((sec, sIdx) => {
          const textareaId = `tos-edit-${sec.id}`;
          return (
            <div
              key={sec.id}
              className="p-4 bg-pastel-pink-50/40 rounded-2xl border border-pastel-pink-200 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={textareaId}
                  className="font-cute font-bold text-sm text-pastel-text-main"
                >
                  {sec.titleTh}
                </label>
                <span className="text-xs font-cute text-pastel-text-muted">{sec.titleEn}</span>
              </div>

              <textarea
                id={textareaId}
                rows={4}
                value={sec.items.join('\n')}
                onChange={(e) => {
                  const lines = e.target.value.split('\n');
                  setDraftTos((prev) =>
                    prev.map((item, idx) =>
                      idx === sIdx
                        ? { ...item, items: lines.filter((l) => l.trim().length > 0) }
                        : item
                    )
                  );
                }}
                className="w-full p-3 text-xs md:text-sm font-body bg-white rounded-xl border border-pastel-pink-300 text-pastel-text-main leading-relaxed focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="pink-accent" size="md" isLoading={isSaving} icon={<span>💾</span>}>
          บันทึกข้อตกลง ToS
        </Button>
      </div>
    </form>
  );
};
