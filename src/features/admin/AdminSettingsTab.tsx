import React, { useId, useState } from 'react';
import { Button } from '../../components/common/Button';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { ImageUploader } from '../../components/common/ImageUploader';
import { useToast } from '../../components/common/useToast';
import { useShopData } from '../../lib/useShopData';
import type { ShopSettings } from '../../lib/types';
import { fetchYouTubeTitle, normalizeYouTubeInput, parseYouTubeUrl } from '../../lib/youtube';

export const AdminSettingsTab: React.FC = () => {
  const { settings, updateSettings, resetAllDefaults } = useShopData();
  const { showToast } = useToast();

  const shopNameId = useId();
  const ownerId = useId();
  const fbId = useId();
  const igId = useId();
  const phoneId = useId();
  const noticeId = useId();
  const bioId = useId();
  const bgmUrlId = useId();
  const bgmTitleId = useId();

  const [formSettings, setFormSettings] = useState<ShopSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingBgmTitle, setIsFetchingBgmTitle] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const parsedBgm = parseYouTubeUrl(formSettings.bgmYoutubeUrl || '');

  const handleFetchBgmTitle = async () => {
    if (!parsedBgm.watchUrl) {
      showToast('กรุณาวางลิงก์ YouTube ที่ถูกต้องก่อนนะคะ', 'error');
      return;
    }
    setIsFetchingBgmTitle(true);
    try {
      const title = await fetchYouTubeTitle(parsedBgm.watchUrl);
      if (title) {
        setFormSettings((prev) => ({ ...prev, bgmTitle: title.slice(0, 140) }));
        showToast('ดึงชื่อเพลงจาก YouTube เรียบร้อยค่ะ ♡', 'heart');
      } else {
        showToast('ไม่สามารถดึงชื่อเพลงอัตโนมัติได้ สามารถพิมพ์ชื่อเพลงเองได้เลยค่ะ', 'info');
      }
    } finally {
      setIsFetchingBgmTitle(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawBgm = (formSettings.bgmYoutubeUrl || '').trim();
    const normalizedBgm = rawBgm ? normalizeYouTubeInput(rawBgm) : '';
    if (normalizedBgm && !parseYouTubeUrl(normalizedBgm).isValid) {
      showToast('ลิงก์เพลง YouTube ไม่ถูกต้องค่ะ (รองรับ youtube.com, youtu.be, music, shorts)', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await updateSettings({
        ...formSettings,
        bgmYoutubeUrl: normalizedBgm,
        bgmTitle: (formSettings.bgmTitle || '').trim(),
      });
      showToast('บันทึกการตั้งค่าร้านเรียบร้อยแล้วค่ะ ♡', 'heart');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกการตั้งค่าได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmReset = async () => {
    setIsResetting(true);
    try {
      await resetAllDefaults();
      showToast('รีเซ็ตข้อมูลเป็นค่าเริ่มต้นเรียบร้อยแล้วค่ะ', 'info');
      setShowResetModal(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถรีเซ็ตข้อมูลได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <>
      <form
        onSubmit={handleSave}
        className="bg-white/95 rounded-3xl border-2 border-pastel-pink-200 p-6 md:p-8 shadow-sm space-y-6"
      >
        <div>
          <h2 className="font-heading font-extrabold text-xl text-pastel-text-main">
            การตั้งค่าข้อมูลร้านและรูปโปรไฟล์
          </h2>
          <p className="text-xs font-body text-pastel-text-muted mt-1">
            เปลี่ยนแปลงรูปโปรไฟล์หน้าหลัก คำแนะนำตัว ข้อความแจ้งเตือน และช่องทางติดต่อ
          </p>
        </div>

        {/* Shop Avatar */}
        <div className="p-4 bg-pastel-pink-50/60 rounded-2xl border border-pastel-pink-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-cute font-bold text-sm text-pastel-text-main">
              รูปโปรไฟล์ร้าน / โลโก้มาสคอต
            </span>
            <button
              type="button"
              onClick={() =>
                setFormSettings((prev) => ({ ...prev, avatarUrl: '/decor/avatar.svg' }))
              }
              className="min-h-[36px] text-xs font-cute font-bold text-pastel-pink-700 bg-white border border-pastel-pink-300 px-3 py-0.5 rounded-full hover:bg-pastel-pink-100"
            >
              รีเซ็ตเป็นมาสคอตเริ่มต้น
            </button>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-fluffy ring-2 ring-pastel-pink-200 bg-white shrink-0">
              <img
                src={formSettings.avatarUrl || '/decor/avatar.svg'}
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
                value={formSettings.avatarUrl || ''}
                onChange={(url) => setFormSettings((prev) => ({ ...prev, avatarUrl: url }))}
                label="รูปโปรไฟล์ร้าน"
                maxWidth={512}
                maxDataUrlLength={450_000}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor={shopNameId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
              ชื่อร้าน (Shop Name)
            </label>
            <input
              id={shopNameId}
              type="text"
              maxLength={80}
              value={formSettings.shopName}
              onChange={(e) =>
                setFormSettings((prev) => ({ ...prev, shopName: e.target.value }))
              }
              className="w-full min-h-[42px] px-4 py-2 text-xs font-body bg-pastel-pink-50/40 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>

          <div>
            <label htmlFor={ownerId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
              ชื่อผู้ดูแลร้าน / นิกเนม
            </label>
            <input
              id={ownerId}
              type="text"
              maxLength={80}
              value={formSettings.ownerNickname}
              onChange={(e) =>
                setFormSettings((prev) => ({ ...prev, ownerNickname: e.target.value }))
              }
              className="w-full min-h-[42px] px-4 py-2 text-xs font-body bg-pastel-pink-50/40 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>

          <div>
            <label htmlFor={fbId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
              Facebook Link
            </label>
            <input
              id={fbId}
              type="url"
              maxLength={300}
              value={formSettings.contactFacebook}
              onChange={(e) =>
                setFormSettings((prev) => ({ ...prev, contactFacebook: e.target.value }))
              }
              className="w-full min-h-[42px] px-4 py-2 text-xs font-body bg-pastel-pink-50/40 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>

          <div>
            <label htmlFor={igId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
              Instagram Link
            </label>
            <input
              id={igId}
              type="url"
              maxLength={300}
              value={formSettings.contactInstagram}
              onChange={(e) =>
                setFormSettings((prev) => ({ ...prev, contactInstagram: e.target.value }))
              }
              className="w-full min-h-[42px] px-4 py-2 text-xs font-body bg-pastel-pink-50/40 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>

          <div>
            <label htmlFor={phoneId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
              Line / หมายเลขโทรศัพท์
            </label>
            <input
              id={phoneId}
              type="text"
              maxLength={40}
              value={formSettings.phone}
              onChange={(e) =>
                setFormSettings((prev) => ({
                  ...prev,
                  phone: e.target.value,
                  contactLine: e.target.value,
                }))
              }
              className="w-full min-h-[42px] px-4 py-2 text-xs font-body bg-pastel-pink-50/40 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>

          <div>
            <label htmlFor={noticeId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
              ข้อความแจ้งเตือนเด่นชัด (Notice Text)
            </label>
            <input
              id={noticeId}
              type="text"
              maxLength={400}
              value={formSettings.noticeText}
              onChange={(e) =>
                setFormSettings((prev) => ({ ...prev, noticeText: e.target.value }))
              }
              className="w-full min-h-[42px] px-4 py-2 text-xs font-body bg-pastel-pink-50/40 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor={bioId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
              คำแนะนำตัวและร้าน (Bio)
            </label>
            <textarea
              id={bioId}
              rows={3}
              maxLength={1200}
              value={formSettings.bio}
              onChange={(e) => setFormSettings((prev) => ({ ...prev, bio: e.target.value }))}
              className="w-full px-4 py-2 text-xs font-body bg-pastel-pink-50/40 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>
        </div>

        {/* Storefront Background Music (YouTube) */}
        <div className="p-4 bg-pastel-cream-100/70 rounded-2xl border border-pastel-pink-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-cute font-bold text-sm text-pastel-text-main">
                🎵 เพลงประกอบหน้าร้าน (YouTube BGM)
              </span>
              <p className="text-[11px] font-body text-pastel-text-muted">
                เชื่อมกับลิงก์ YouTube ได้ทันที (ลูกค้ากดเปิดฟังจากปุ่มมุมซ้ายล่างได้ทุกหน้าค่ะ)
              </p>
            </div>
            {(formSettings.bgmYoutubeUrl || formSettings.bgmTitle) && (
              <button
                type="button"
                onClick={() =>
                  setFormSettings((prev) => ({ ...prev, bgmYoutubeUrl: '', bgmTitle: '' }))
                }
                className="min-h-[34px] text-xs font-cute font-bold text-rose-700 bg-white border border-pastel-pink-300 px-3 py-0.5 rounded-full hover:bg-rose-50"
              >
                ล้างเพลง
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor={bgmUrlId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
                ลิงก์ YouTube (watch / youtu.be / shorts / music)
              </label>
              <input
                id={bgmUrlId}
                type="text"
                maxLength={500}
                value={formSettings.bgmYoutubeUrl || ''}
                onChange={(e) =>
                  setFormSettings((prev) => ({ ...prev, bgmYoutubeUrl: e.target.value }))
                }
                placeholder="https://youtu.be/... หรือ https://www.youtube.com/watch?v=..."
                className="w-full min-h-[42px] px-4 py-2 text-xs font-body bg-white rounded-xl border border-pastel-pink-300 text-pastel-text-main"
              />
            </div>

            <div>
              <label htmlFor={bgmTitleId} className="block text-xs font-cute font-bold text-pastel-text-main mb-1">
                ชื่อเพลงที่แสดงบนเครื่องเล่น (ไม่บังคับ)
              </label>
              <div className="flex gap-2">
                <input
                  id={bgmTitleId}
                  type="text"
                  maxLength={140}
                  value={formSettings.bgmTitle || ''}
                  onChange={(e) =>
                    setFormSettings((prev) => ({ ...prev, bgmTitle: e.target.value }))
                  }
                  placeholder="เช่น Strawberry Lofi Beats ♡"
                  className="flex-1 min-w-0 min-h-[42px] px-4 py-2 text-xs font-body bg-white rounded-xl border border-pastel-pink-300 text-pastel-text-main"
                />
                <button
                  type="button"
                  disabled={!parsedBgm.isValid || isFetchingBgmTitle}
                  onClick={handleFetchBgmTitle}
                  className="min-h-[42px] px-3 rounded-xl bg-pastel-pink-100 hover:bg-pastel-pink-200 disabled:opacity-50 border border-pastel-pink-300 text-xs font-cute font-bold text-pastel-text-main whitespace-nowrap shrink-0"
                >
                  {isFetchingBgmTitle ? 'กำลังดึง...' : 'ดึงชื่อเพลง'}
                </button>
              </div>
            </div>
          </div>

          {formSettings.bgmYoutubeUrl?.trim() && (
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-pastel-pink-200">
              {parsedBgm.isValid ? (
                <>
                  {parsedBgm.thumbnailUrl && (
                    <img
                      src={parsedBgm.thumbnailUrl}
                      alt="ตัวอย่างปกเพลง YouTube"
                      className="w-16 h-10 rounded-lg object-cover border border-pastel-pink-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-cute font-bold text-emerald-700">
                      ✅ ลิงก์ YouTube พร้อมใช้งานแล้วค่ะ
                    </p>
                    <p className="font-body text-[11px] text-pastel-text-muted truncate">
                      {parsedBgm.videoId ? `Video ID: ${parsedBgm.videoId}` : ''}
                      {parsedBgm.playlistId ? ` Playlist: ${parsedBgm.playlistId}` : ''}
                    </p>
                  </div>
                </>
              ) : (
                <p className="font-cute font-bold text-xs text-rose-700">
                  ⚠️ รูปแบบลิงก์ยังไม่ถูกต้อง กรุณาวางลิงก์จาก YouTube เช่น https://youtu.be/...
                </p>
              )}
            </div>
          )}
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-pastel-pink-100">
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="min-h-[40px] px-3 text-xs font-cute font-bold text-rose-700 hover:bg-rose-50 rounded-xl"
          >
            🔄 รีเซ็ตข้อมูลเป็นค่าเริ่มต้น (Reset Defaults)
          </button>

          <Button type="submit" variant="pink-accent" size="md" isLoading={isSaving} icon={<span>💾</span>}>
            บันทึกการตั้งค่า
          </Button>
        </div>
      </form>

      <ConfirmModal
        isOpen={showResetModal}
        title="ยืนยันการรีเซ็ตข้อมูลทั้งหมด"
        message="ต้องการรีเซ็ตข้อมูลร้านค้า ผลงาน คิว เรทราคา รีวิว และ ToS กลับเป็นค่าเริ่มต้นทั้งหมดใช่ไหมคะ?"
        confirmLabel="รีเซ็ตทั้งหมด"
        isDanger={true}
        isLoading={isResetting}
        onConfirm={handleConfirmReset}
        onCancel={() => {
          if (!isResetting) setShowResetModal(false);
        }}
      />
    </>
  );
};
