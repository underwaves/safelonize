import React, { useId, useState } from 'react';
import { Button } from '../../components/common/Button';
import { ImageUploader } from '../../components/common/ImageUploader';
import { useToast } from '../../components/common/useToast';
import { useShopData } from '../../lib/useShopData';
import type { ShopStatus } from '../../lib/types';

const STATUS_OPTIONS: {
  key: ShopStatus;
  title: string;
  desc: string;
  activeClass: string;
}[] = [
  {
    key: 'OPEN',
    title: '🟢 OPEN — เปิดรับคิวปกติ',
    desc: 'ลูกค้าสามารถทักส่งบรีฟและจองคิวได้ทันทีค่ะ',
    activeClass: 'border-emerald-500 bg-emerald-50 shadow-sm',
  },
  {
    key: 'OPEN_BY_QUEUE',
    title: '🟡 OPEN BY QUEUE — รับตามคิว',
    desc: 'เปิดรับไม่เป็นเวลา ทักสอบถามคิวว่างทางแชตได้เสมอค่ะ',
    activeClass: 'border-amber-500 bg-pastel-yellow-100 shadow-sm',
  },
  {
    key: 'CLOSED',
    title: '🔴 CLOSED — ปิดรับชั่วคราว',
    desc: 'พักเคลียร์คิวหรือติดภารกิจ งดรับคิวใหม่ชั่วคราวค่ะ',
    activeClass: 'border-rose-500 bg-rose-50 shadow-sm',
  },
];

export const AdminStatusTab: React.FC = () => {
  const { settings, updateSettings } = useShopData();
  const { showToast } = useToast();

  const announcementId = useId();
  const [status, setStatus] = useState<ShopStatus>(settings.status);
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [avatarUrl, setAvatarUrl] = useState(settings.avatarUrl || '/decor/avatar.svg');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSettings({
        ...settings,
        status,
        announcement,
        avatarUrl,
      });
      showToast('บันทึกสถานะร้านและรูปโปรไฟล์เรียบร้อยแล้วค่ะ ♡', 'heart');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white/95 rounded-3xl border-2 border-pastel-pink-200 p-6 md:p-8 shadow-sm space-y-8"
    >
      {/* Shop Status Selector */}
      <fieldset className="space-y-3">
        <legend className="font-heading font-extrabold text-xl text-pastel-text-main">
          สถานะการเปิดรับงาน (Shop Status)
        </legend>
        <p className="text-xs font-body text-pastel-text-muted">
          เลือกสถานะที่จะแสดงบนแถบเมนูและหน้าแรกของร้านค่ะ
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              aria-pressed={status === opt.key}
              onClick={() => setStatus(opt.key)}
              className={`min-h-[44px] p-4 rounded-2xl border-2 text-left transition-all ${
                status === opt.key
                  ? opt.activeClass
                  : 'border-pastel-pink-200 bg-white hover:bg-pastel-pink-50'
              }`}
            >
              <div className="font-cute font-bold text-sm text-pastel-text-main">{opt.title}</div>
              <p className="text-xs font-body text-pastel-text-muted mt-1">{opt.desc}</p>
            </button>
          ))}
        </div>
      </fieldset>

      {/* Announcement Banner */}
      <div className="space-y-2 pt-4 border-t border-pastel-pink-100">
        <label
          htmlFor={announcementId}
          className="block font-heading font-extrabold text-lg text-pastel-text-main"
        >
          ข้อความประกาศแถบบนสุด (Announcement Banner)
        </label>
        <input
          id={announcementId}
          type="text"
          maxLength={500}
          value={announcement}
          onChange={(e) => setAnnouncement(e.target.value)}
          placeholder="เช่น 🌸 เปิดรับคิวรอบใหม่แล้วค่า..."
          className="w-full min-h-[44px] px-4 py-2.5 text-sm font-body bg-pastel-pink-50/40 rounded-2xl border border-pastel-pink-300 text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
        />
      </div>

      {/* Mascot / Avatar Quick Upload */}
      <div className="space-y-3 pt-4 border-t border-pastel-pink-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading font-extrabold text-lg text-pastel-text-main">
              รูปโปรไฟล์มาสคอตร้าน (Shop Avatar)
            </h3>
            <p className="text-xs font-body text-pastel-text-muted">
              แสดงตรงกลางหน้าแรกและแถบโลโก้บนสุดค่ะ
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAvatarUrl('/decor/avatar.svg')}
            className="min-h-[36px] text-xs font-cute font-bold text-pastel-pink-700 bg-pastel-pink-50 border border-pastel-pink-300 px-3 py-1 rounded-full hover:bg-pastel-pink-100"
          >
            รีเซ็ตเป็นรูปมาสคอตเริ่มต้น
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-fluffy ring-2 ring-pastel-pink-200 bg-pastel-pink-50 shrink-0">
            <img
              src={avatarUrl || '/decor/avatar.svg'}
              alt="ตัวอย่างรูปโปรไฟล์ร้าน"
              width={80}
              height={80}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/decor/avatar.svg';
              }}
            />
          </div>
          <div className="w-full flex-1">
            <ImageUploader
              value={avatarUrl}
              onChange={setAvatarUrl}
              label="อัปโหลดหรือเปลี่ยน URL รูปโปรไฟล์"
              maxWidth={512}
              maxDataUrlLength={450_000}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" variant="pink-accent" size="md" isLoading={isSaving} icon={<span>💾</span>}>
          บันทึกสถานะและประกาศ
        </Button>
      </div>
    </form>
  );
};
