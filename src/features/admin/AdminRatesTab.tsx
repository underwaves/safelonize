import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { ImageUploader } from '../../components/common/ImageUploader';
import { useToast } from '../../components/common/useToast';
import { SAMPLE_ART_1, SAMPLE_ART_2 } from '../../lib/mockData';
import {
  computeExtraCharactersCost,
  resolveRateExtraCharConfig,
} from '../../lib/pricingCalculator';
import { useShopData } from '../../lib/useShopData';
import type { ExtraCharMode, RateItem } from '../../lib/types';

const EXTRA_CHAR_MODE_OPTIONS: { value: ExtraCharMode; label: string }[] = [
  { value: 'FULL_100', label: 'คิดเต็มราคาตัวละเท่ากัน (เช่น 2 ตัว = ×2)' },
  { value: 'PERCENT_80', label: 'ตัวที่ 2+ คิด 80% ของราคาฐาน (ลด 20%)' },
  { value: 'DOUBLE_EACH', label: 'คูณ 2 ทบทุกตัวที่เพิ่ม (2 ตัว ×2, 3 ตัว ×4)' },
  { value: 'CUSTOM_FIXED', label: 'กำหนดราคาบวกเพิ่มต่อตัวเอง (+฿/ตัว)' },
];

export const AdminRatesTab: React.FC = () => {
  const { rates, settings, updateRates, updateSettings } = useShopData();
  const { showToast } = useToast();

  const [draftRates, setDraftRates] = useState<RateItem[]>(rates);
  const [detailsDrafts, setDetailsDrafts] = useState<Record<string, string>>({});
  const [scale01Img, setScale01Img] = useState<string>(settings.scale01ImageUrl || SAMPLE_ART_1);
  const [scale02Img, setScale02Img] = useState<string>(settings.scale02ImageUrl || SAMPLE_ART_2);
  const [isSavingRates, setIsSavingRates] = useState(false);
  const [isSavingImages, setIsSavingImages] = useState(false);

  const getDetailsText = (rate: RateItem) => detailsDrafts[rate.id] ?? rate.details.join('\n');

  const updateRateAt = (idx: number, updater: (item: RateItem) => RateItem) => {
    setDraftRates((prev) => prev.map((item, i) => (i === idx ? updater(item) : item)));
  };

  const handleSaveRates = async () => {
    setIsSavingRates(true);
    try {
      const normalizedRates: RateItem[] = draftRates.map((rate) => {
        const rawDetails = (detailsDrafts[rate.id] ?? rate.details.join('\n'))
          .split('\n')
          .map((line) => line.trim().slice(0, 240))
          .filter((line) => line.length > 0)
          .slice(0, 30);

        const cleanBgOptions = (rate.bgOptions || [])
          .slice(0, 20)
          .map((opt) => ({
            name: (opt.name || '').trim().slice(0, 120) || 'ตัวเลือกพื้นหลัง',
            price: Number.isFinite(opt.price) && opt.price >= 0 ? opt.price : 0,
          }));

        const normalizedExtraConfig = resolveRateExtraCharConfig(rate);
        const normalizedFixedPrice =
          normalizedExtraConfig.mode === 'CUSTOM_FIXED'
            ? Math.max(
                0,
                Math.min(
                  1_000_000,
                  Number.isFinite(normalizedExtraConfig.fixedPrice)
                    ? (normalizedExtraConfig.fixedPrice ?? rate.personalPrice)
                    : rate.personalPrice
                )
              )
            : rate.extraCharFixedPrice;

        return {
          ...rate,
          extraCharMode: normalizedExtraConfig.mode,
          extraCharFixedPrice: normalizedFixedPrice,
          characterScaleNote: rate.characterScaleNote.trim().slice(0, 300),
          turnaroundTime: rate.turnaroundTime.trim().slice(0, 200),
          rushNote: rate.rushNote.trim().slice(0, 200),
          details: rawDetails,
          bgOptions: cleanBgOptions,
          isSampleOnly: false,
        };
      });

      await updateRates(normalizedRates);
      setDraftRates(normalizedRates);
      setDetailsDrafts({});
      showToast('บันทึกเรทราคา รายละเอียด และราคาพื้นหลังเรียบร้อยแล้วค่ะ ♡', 'heart');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกเรทราคาได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsSavingRates(false);
    }
  };

  const handleSaveScaleImages = async () => {
    setIsSavingImages(true);
    try {
      await updateSettings({
        ...settings,
        scale01ImageUrl: scale01Img,
        scale02ImageUrl: scale02Img,
      });
      showToast('บันทึกรูปภาพตัวอย่างสเกลงานเรียบร้อยแล้วค่า! 🎨♡', 'heart');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกรูปตัวอย่างสเกลงานได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsSavingImages(false);
    }
  };

  return (
    <div className="bg-white/95 rounded-3xl border-2 border-pastel-pink-200 p-6 md:p-8 shadow-sm space-y-6">
      <div>
        <h2 className="font-heading font-extrabold text-xl text-pastel-text-main">
          แก้ไขเรทราคา รายละเอียด และราคาพื้นหลัง (Rates &amp; Calculator)
        </h2>
        <p className="text-xs font-body text-pastel-text-muted mt-1">
          ปรับปรุงราคาเริ่มต้น, รายละเอียดเพิ่มเติม และเรทราคาพื้นหลังของแต่ละสเกล แล้วกดบันทึก
          ข้อมูลจะอัปเดตทั้งหน้าแรก หน้าบริการ หน้าเรทราคา และ Price Calculator พร้อมกันทันทีค่ะ
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {draftRates.map((rate, rIdx) => {
          const personalId = `rate-personal-${rate.id}`;
          const extraCharModeId = `rate-extrachar-mode-${rate.id}`;
          const extraCharFixedId = `rate-extrachar-fixed-${rate.id}`;
          const scaleNoteId = `rate-scalenote-${rate.id}`;
          const turnaroundId = `rate-turnaround-${rate.id}`;
          const rushNoteId = `rate-rushnote-${rate.id}`;
          const detailsId = `rate-details-${rate.id}`;

          const extraConfig = resolveRateExtraCharConfig(rate);
          const preview2Chars =
            rate.personalPrice +
            computeExtraCharactersCost(rate.personalPrice, 2, extraConfig).charMultiplierCost;
          const preview3Chars =
            rate.personalPrice +
            computeExtraCharactersCost(rate.personalPrice, 3, extraConfig).charMultiplierCost;

          return (
            <div
              key={rate.id}
              className="p-4 md:p-5 bg-pastel-pink-50/50 rounded-2xl border border-pastel-pink-200 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-cute font-bold text-sm text-pastel-text-main">
                  {rate.name}
                </span>
                <span className="text-xs font-cute font-bold text-pastel-pink-700 bg-white px-2.5 py-0.5 rounded-full border border-pastel-pink-200">
                  {rate.scaleTitle}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label
                    htmlFor={personalId}
                    className="font-cute font-bold text-pastel-text-muted block mb-1"
                  >
                    ราคาใช้งานส่วนตัว (฿)
                  </label>
                  <input
                    id={personalId}
                    type="number"
                    min={0}
                    value={rate.personalPrice}
                    onChange={(e) => {
                      const raw = Number(e.target.value);
                      const val = Number.isFinite(raw) && raw >= 0 ? raw : 0;
                      updateRateAt(rIdx, (item) => ({
                        ...item,
                        personalPrice: val,
                        commercialPrice: val * 2,
                      }));
                    }}
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-white rounded-xl border border-pastel-pink-300 font-bold text-pastel-text-main"
                  />
                </div>

                <div>
                  <span className="font-cute font-bold text-pastel-text-muted block mb-1">
                    เชิงพาณิชย์ (×2 อัตโนมัติ)
                  </span>
                  <div className="min-h-[40px] flex items-center px-3 py-1.5 text-xs bg-gray-100 rounded-xl font-bold text-pastel-pink-600 border border-gray-200">
                    {rate.commercialPrice} ฿
                  </div>
                </div>
              </div>

              {/* Extra Character Calculation Config */}
              <div className="p-3 bg-white/90 rounded-xl border border-pastel-pink-200 space-y-2">
                <label
                  htmlFor={extraCharModeId}
                  className="font-cute font-bold text-xs text-pastel-text-main block"
                >
                  👥 วิธีคิดราคาเมื่อเพิ่มตัวละคร (Price Calculator)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    id={extraCharModeId}
                    value={extraConfig.mode}
                    onChange={(e) => {
                      const nextMode = e.target.value as ExtraCharMode;
                      updateRateAt(rIdx, (item) => ({
                        ...item,
                        extraCharMode: nextMode,
                        extraCharFixedPrice:
                          nextMode === 'CUSTOM_FIXED'
                            ? (item.extraCharFixedPrice ?? item.personalPrice)
                            : item.extraCharFixedPrice,
                      }));
                    }}
                    className="flex-1 min-w-0 min-h-[38px] px-2.5 py-1.5 text-xs bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main font-body"
                  >
                    {EXTRA_CHAR_MODE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {extraConfig.mode === 'CUSTOM_FIXED' && (
                    <div className="relative w-full sm:w-28 shrink-0">
                      <input
                        id={extraCharFixedId}
                        type="number"
                        min={0}
                        aria-label={`ราคาเพิ่มต่อตัวสำหรับ ${rate.scaleTitle}`}
                        value={rate.extraCharFixedPrice ?? rate.personalPrice}
                        onChange={(e) => {
                          const raw = Number(e.target.value);
                          const val = Number.isFinite(raw) && raw >= 0 ? raw : 0;
                          updateRateAt(rIdx, (item) => ({
                            ...item,
                            extraCharFixedPrice: val,
                          }));
                        }}
                        className="w-full min-h-[38px] pl-2.5 pr-9 py-1.5 text-xs bg-white rounded-xl border border-pastel-pink-300 font-bold text-pastel-text-main"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-cute text-pastel-text-muted pointer-events-none">
                        ฿/ตัว
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-[11px] font-cute text-pastel-pink-700">
                  ตัวอย่างคำนวณ: 1 ตัว = {rate.personalPrice.toLocaleString()} ฿ • 2 ตัว ={' '}
                  {preview2Chars.toLocaleString()} ฿ • 3 ตัว = {preview3Chars.toLocaleString()} ฿
                </p>
              </div>

              <div>
                <label
                  htmlFor={scaleNoteId}
                  className="font-cute font-bold text-xs text-pastel-text-muted block mb-1"
                >
                  คำอธิบายสั้นใต้ชื่อสเกล
                </label>
                <input
                  id={scaleNoteId}
                  type="text"
                  maxLength={300}
                  value={rate.characterScaleNote}
                  onChange={(e) => {
                    const value = e.target.value;
                    updateRateAt(rIdx, (item) => ({ ...item, characterScaleNote: value }));
                  }}
                  className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-white rounded-xl border border-pastel-pink-300 font-body text-pastel-text-main"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor={turnaroundId}
                    className="font-cute font-bold text-xs text-pastel-text-muted block mb-1"
                  >
                    ระยะเวลาโดยประมาณ
                  </label>
                  <input
                    id={turnaroundId}
                    type="text"
                    maxLength={200}
                    value={rate.turnaroundTime}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateRateAt(rIdx, (item) => ({ ...item, turnaroundTime: value }));
                    }}
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-white rounded-xl border border-pastel-pink-300 font-body text-pastel-text-main"
                  />
                </div>

                <div>
                  <label
                    htmlFor={rushNoteId}
                    className="font-cute font-bold text-xs text-pastel-text-muted block mb-1"
                  >
                    เงื่อนไขงานเร่ง
                  </label>
                  <input
                    id={rushNoteId}
                    type="text"
                    maxLength={200}
                    value={rate.rushNote}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateRateAt(rIdx, (item) => ({ ...item, rushNote: value }));
                    }}
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-white rounded-xl border border-pastel-pink-300 font-body text-pastel-text-main"
                  />
                </div>
              </div>

              {/* Editable details bullet list */}
              <div>
                <label
                  htmlFor={detailsId}
                  className="font-cute font-bold text-xs text-pastel-text-muted block mb-1"
                >
                  รายละเอียดเพิ่มเติม (แยกบรรทัดละ 1 ข้อย่อย)
                </label>
                <textarea
                  id={detailsId}
                  rows={4}
                  value={getDetailsText(rate)}
                  onChange={(e) => {
                    const value = e.target.value;
                    setDetailsDrafts((prev) => ({ ...prev, [rate.id]: value }));
                  }}
                  placeholder={'เช่น\nราคาสำหรับใช้งานส่วนตัว ...\nเพิ่มตัวละคร +... บาท/ตัว'}
                  className="w-full p-2.5 text-xs bg-white rounded-xl border border-pastel-pink-300 font-body text-pastel-text-main leading-relaxed focus:outline-none focus:ring-2 focus:ring-pastel-pink-500"
                />
              </div>

              {/* Editable Background Options */}
              <div className="pt-2 border-t border-pastel-pink-200/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-cute font-bold text-xs text-pastel-text-main">
                    🎨 เรทราคาพื้นหลัง (เชื่อมกับ Price Calculator)
                  </span>
                  {rate.bgOptions.length < 10 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateRateAt(rIdx, (item) => ({
                          ...item,
                          bgOptions: [
                            ...item.bgOptions,
                            { name: 'ตัวเลือกพื้นหลังใหม่', price: 0 },
                          ],
                        }))
                      }
                      className="text-[11px] font-cute font-bold px-2.5 py-1 rounded-full bg-white border border-pastel-pink-300 text-pastel-pink-700 hover:bg-pastel-pink-100"
                    >
                      + เพิ่มตัวเลือก
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  {rate.bgOptions.map((bg, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        maxLength={120}
                        aria-label={`ชื่อตัวเลือกพื้นหลังที่ ${bIdx + 1} ของ ${rate.scaleTitle}`}
                        value={bg.name}
                        onChange={(e) => {
                          const name = e.target.value;
                          updateRateAt(rIdx, (item) => ({
                            ...item,
                            bgOptions: item.bgOptions.map((opt, idx) =>
                              idx === bIdx ? { ...opt, name } : opt
                            ),
                          }));
                        }}
                        placeholder="ชื่อแบบพื้นหลัง"
                        className="flex-1 min-w-0 min-h-[36px] px-2.5 py-1 text-xs bg-white rounded-xl border border-pastel-pink-300 text-pastel-text-main"
                      />
                      <div className="relative w-24 shrink-0">
                        <input
                          type="number"
                          min={0}
                          aria-label={`ราคาเพิ่มของพื้นหลังที่ ${bIdx + 1} ของ ${rate.scaleTitle}`}
                          value={bg.price}
                          onChange={(e) => {
                            const raw = Number(e.target.value);
                            const price = Number.isFinite(raw) && raw >= 0 ? raw : 0;
                            updateRateAt(rIdx, (item) => ({
                              ...item,
                              bgOptions: item.bgOptions.map((opt, idx) =>
                                idx === bIdx ? { ...opt, price } : opt
                              ),
                            }));
                          }}
                          className="w-full min-h-[36px] pl-2.5 pr-6 py-1 text-xs bg-white rounded-xl border border-pastel-pink-300 font-bold text-pastel-text-main"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-cute text-pastel-text-muted pointer-events-none">
                          ฿
                        </span>
                      </div>
                      {rate.bgOptions.length > 1 && (
                        <button
                          type="button"
                          aria-label={`ลบตัวเลือกพื้นหลังที่ ${bIdx + 1}`}
                          onClick={() =>
                            updateRateAt(rIdx, (item) => ({
                              ...item,
                              bgOptions: item.bgOptions.filter((_, idx) => idx !== bIdx),
                            }))
                          }
                          className="min-w-[34px] min-h-[34px] rounded-xl border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 text-xs font-bold shrink-0"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-[11px] font-body text-pastel-text-muted">
                  * 3 ตัวเลือกแรก (ไม่ใส่ / เรียบง่าย / ละเอียด) จะแสดงและคำนวณใน Price Calculator อัตโนมัติค่ะ
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="pink-accent"
          size="md"
          isLoading={isSavingRates}
          onClick={handleSaveRates}
          icon={<span>💾</span>}
        >
          บันทึกเรทราคาทั้งหมด
        </Button>
      </div>

      {/* SECTION: SCALE PREVIEW IMAGES */}
      <div className="pt-6 border-t-2 border-pastel-pink-200/80 space-y-4">
        <div>
          <h3 className="font-heading font-extrabold text-lg text-pastel-text-main flex items-center gap-2">
            <span aria-hidden="true">🖼️</span> ภาพตัวอย่างสเกลงานในหน้าแรก (Chibi Scale Preview Images)
          </h3>
          <p className="text-xs font-body text-pastel-text-muted mt-0.5">
            เปลี่ยนหรืออัปโหลดภาพตัวอย่างของแต่ละสเกล (SCALE 01 และ SCALE 02) ที่แสดงในการ์ดบนหน้าแรกค่ะ
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* SCALE 01 Preview Image */}
          <div className="p-4 bg-pastel-pink-50/60 rounded-3xl border-2 border-dashed border-pastel-pink-300 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-cute font-bold text-sm text-pastel-text-main">
                🌸 ภาพตัวอย่าง SCALE 01 (จิบิตัวหด)
              </span>
              <button
                type="button"
                onClick={() => setScale01Img(SAMPLE_ART_1)}
                className="min-h-[36px] text-xs font-cute font-bold text-pastel-pink-700 bg-white border border-pastel-pink-300 px-3 py-0.5 rounded-full hover:bg-pastel-pink-100"
              >
                รีเซ็ตเป็นรูปเริ่มต้น
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white shadow-fluffy ring-2 ring-pastel-pink-200 bg-white shrink-0">
                <img
                  src={scale01Img}
                  alt="ภาพตัวอย่าง SCALE 01"
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-full flex-1">
                <ImageUploader
                  value={scale01Img}
                  onChange={setScale01Img}
                  label="เลือกรูปตัวอย่าง SCALE 01"
                  hint="อัปโหลดภาพจากเครื่องหรือวางลิงก์รูปภาพค่ะ"
                />
              </div>
            </div>
          </div>

          {/* SCALE 02 Preview Image */}
          <div className="p-4 bg-pastel-blue-50/60 rounded-3xl border-2 border-dashed border-pastel-blue-300 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-cute font-bold text-sm text-pastel-text-main">
                🎨 ภาพตัวอย่าง SCALE 02 (จิบิตัวใหญ่ขึ้น)
              </span>
              <button
                type="button"
                onClick={() => setScale02Img(SAMPLE_ART_2)}
                className="min-h-[36px] text-xs font-cute font-bold text-pastel-blue-600 bg-white border border-pastel-blue-300 px-3 py-0.5 rounded-full hover:bg-pastel-blue-100"
              >
                รีเซ็ตเป็นรูปเริ่มต้น
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white shadow-fluffy-blue ring-2 ring-pastel-blue-200 bg-white shrink-0">
                <img
                  src={scale02Img}
                  alt="ภาพตัวอย่าง SCALE 02"
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-full flex-1">
                <ImageUploader
                  value={scale02Img}
                  onChange={setScale02Img}
                  label="เลือกรูปตัวอย่าง SCALE 02"
                  hint="อัปโหลดภาพจากเครื่องหรือวางลิงก์รูปภาพค่ะ"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="button"
            variant="pink-accent"
            size="md"
            isLoading={isSavingImages}
            onClick={handleSaveScaleImages}
            icon={<span>💾</span>}
          >
            บันทึกรูปภาพตัวอย่างสเกลงาน
          </Button>
        </div>
      </div>
    </div>
  );
};
