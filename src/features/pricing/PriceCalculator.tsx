import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { DessertSticker } from '../../components/decor/CuteStickers';
import { useToast } from '../../components/common/useToast';
import {
  BG_OPTION_KEYS,
  buildCustomRateMaps,
  calculateCommissionPrice,
  computeExtraCharactersCost,
  getBgLabel,
  getScaleLabel,
} from '../../lib/pricingCalculator';
import type { PriceCalculationParams } from '../../lib/types';
import { useShopData } from '../../lib/useShopData';

const FALLBACK_BACKGROUND_OPTIONS: {
  key: PriceCalculationParams['backgroundType'];
  label: string;
  sub: string;
}[] = [
  { key: 'none', label: 'พื้นขาว / ใส', sub: '+0 ฿' },
  { key: 'simple', label: 'พื้นพาสเทลเรียบ', sub: '+50 ฿' },
  { key: 'detailed', label: 'พื้นหลังละเอียด', sub: '+120 ฿' },
];

export const PriceCalculator: React.FC = () => {
  const { rates } = useShopData();
  const { showToast } = useToast();

  const [serviceScale, setServiceScale] =
    useState<PriceCalculationParams['serviceScale']>('SCALE_01');
  const [characterCount, setCharacterCount] = useState<number>(1);
  const [backgroundType, setBackgroundType] =
    useState<PriceCalculationParams['backgroundType']>('none');
  const [usageType, setUsageType] = useState<PriceCalculationParams['usageType']>('personal');
  const [isRush, setIsRush] = useState<boolean>(false);

  const {
    baseRates: customBaseRates,
    bgRates: customBgRates,
    bgLabels: customBgLabels,
    extraCharConfigs: customExtraCharConfigs,
  } = useMemo(() => buildCustomRateMaps(rates), [rates]);

  const activeBgButtons = useMemo(() => {
    const activeRate = rates.find((r) => r.scaleCode === serviceScale);
    if (!activeRate?.bgOptions || activeRate.bgOptions.length === 0) {
      return FALLBACK_BACKGROUND_OPTIONS;
    }
    return activeRate.bgOptions.slice(0, BG_OPTION_KEYS.length).map((opt, idx) => ({
      key: BG_OPTION_KEYS[idx],
      label: opt.name,
      sub: `+${opt.price.toLocaleString()} ฿`,
    }));
  }, [rates, serviceScale]);

  const effectiveBgType: PriceCalculationParams['backgroundType'] = activeBgButtons.some(
    (b) => b.key === backgroundType
  )
    ? backgroundType
    : activeBgButtons[0]?.key ?? 'none';

  const selectScale = (nextScale: PriceCalculationParams['serviceScale']) => {
    setServiceScale(nextScale);
    if (nextScale !== 'SCALE_01') {
      setIsRush(false);
    }
    const targetRate = rates.find((r) => r.scaleCode === nextScale);
    const maxCount = targetRate?.bgOptions?.length ?? 3;
    if (BG_OPTION_KEYS.indexOf(backgroundType) >= maxCount) {
      setBackgroundType('none');
    }
  };

  const result = useMemo(() => {
    return calculateCommissionPrice(
      {
        serviceScale,
        characterCount,
        backgroundType: effectiveBgType,
        usageType,
        isRush,
      },
      customBaseRates,
      customBgRates,
      customBgLabels,
      customExtraCharConfigs
    );
  }, [
    serviceScale,
    characterCount,
    effectiveBgType,
    usageType,
    isRush,
    customBaseRates,
    customBgRates,
    customBgLabels,
    customExtraCharConfigs,
  ]);

  const activeExtraCharRuleText = useMemo(() => {
    const base = customBaseRates[serviceScale] ?? 250;
    const cfg = customExtraCharConfigs[serviceScale] ?? { mode: 'PERCENT_80' as const };
    const { description } = computeExtraCharactersCost(base, 2, cfg);
    return description;
  }, [customBaseRates, customExtraCharConfigs, serviceScale]);

  const handleCopyEstimate = async () => {
    const activeBgLabel =
      customBgLabels[serviceScale]?.[effectiveBgType] || getBgLabel(effectiveBgType);
    const text = `🌸 สรุปประมาณการราคาคอมมิชชัน safelonize:
- บริการ: ${getScaleLabel(serviceScale)}
- จำนวนตัวละคร: ${characterCount} ตัว
- พื้นหลัง: ${activeBgLabel}
- การใช้งาน: ${usageType === 'commercial' ? 'เชิงพาณิชย์ (Commercial Use ×2)' : 'ส่วนตัว (Personal Use)'}
- งานเร่ง (Rush): ${isRush && serviceScale === 'SCALE_01' ? 'ใช่ (1-2 วัน)' : 'ไม่'}
★ ราคาประเมินรวม: ~${result.totalEstimatedPrice.toLocaleString()} บาท
(เป็นราคาประเมินเบื้องต้น ราคาจริงเจ้าของจะแจ้งก่อนเริ่มงานนะคะ ♡)`;

    try {
      await navigator.clipboard.writeText(text);
      showToast('คัดลอกราคาประเมินแล้ว! นำไปคุยในแชตได้เลยค่ะ ♡', 'heart');
    } catch {
      showToast('ไม่สามารถคัดลอกข้อความอัตโนมัติได้ กรุณาคัดลอกด้วยตนเองค่ะ', 'error');
    }
  };

  return (
    <Card
      showWashi={true}
      washiColor="pink"
      cornerSticker="sparkle"
      className="border-2 border-pastel-pink-300 bg-white/95"
    >
      <DessertSticker
        name="strawberry-cake"
        size="md"
        rotate={-8}
        float
        floatDuration={5.4}
        interactive
        speech="ลองคำนวณราคาได้เลยค่ะ 🧮"
        className="absolute -top-6 -left-2 sm:-left-5 z-10"
      />
      <div className="text-center max-w-lg mx-auto mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-pastel-pink-200 text-pastel-text-main rounded-full text-xs font-cute font-bold mb-2">
          🧮 PRICE ESTIMATOR
        </span>
        <h3 className="font-heading font-extrabold text-2xl md:text-3xl text-pastel-text-main">
          คำนวณราคาประเมินคอมมิชชัน
        </h3>
        <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-1 leading-relaxed">
          ลองเลือกสเกล จำนวนตัวละคร และประเภทการใช้งาน เพื่อดูราคาโดยประมาณได้ทันทีค่ะ
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Service / Scale Selection */}
          <fieldset>
            <legend className="block text-sm font-cute font-bold text-pastel-text-main mb-2">
              1. เลือกประเภทบริการ / สเกลงาน 🎀
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={serviceScale === 'SCALE_01'}
                onClick={() => selectScale('SCALE_01')}
                className={`min-h-[44px] p-3.5 rounded-2xl border-2 text-left transition-all ${
                  serviceScale === 'SCALE_01'
                    ? 'border-pastel-pink-600 bg-pastel-pink-100 shadow-sm'
                    : 'border-pastel-pink-200 bg-white hover:bg-pastel-pink-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-cute font-bold text-sm text-pastel-text-main">SCALE 01</span>
                  <span className="text-xs bg-pastel-pink-300 text-pastel-text-main px-2 py-0.5 rounded-full font-cute font-bold">
                    จิบิตัวหด
                  </span>
                </div>
                <p className="text-xs font-body text-pastel-text-muted mt-1">
                  ตัวป้อมนุบนิบ • รองรับ Rush 1–2 วัน
                </p>
                <div className="mt-2 text-xs font-cute font-bold text-pastel-pink-600">
                  เริ่มต้น {(customBaseRates.SCALE_01 ?? 250).toLocaleString()} ฿
                </div>
              </button>

              <button
                type="button"
                aria-pressed={serviceScale === 'SCALE_02'}
                onClick={() => selectScale('SCALE_02')}
                className={`min-h-[44px] p-3.5 rounded-2xl border-2 text-left transition-all ${
                  serviceScale === 'SCALE_02'
                    ? 'border-pastel-blue-600 bg-pastel-blue-100 shadow-sm'
                    : 'border-pastel-pink-200 bg-white hover:bg-pastel-blue-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-cute font-bold text-sm text-pastel-text-main">SCALE 02</span>
                  <span className="text-xs bg-pastel-blue-200 text-pastel-text-main px-2 py-0.5 rounded-full font-cute font-bold">
                    จิบิตัวใหญ่ขึ้น
                  </span>
                </div>
                <p className="text-xs font-body text-pastel-text-muted mt-1">
                  ตัวยาวขึ้น • ดีเทลจัดเต็ม
                </p>
                <div className="mt-2 text-xs font-cute font-bold text-pastel-blue-600">
                  เริ่มต้น {(customBaseRates.SCALE_02 ?? 400).toLocaleString()} ฿
                </div>
              </button>

              <button
                type="button"
                aria-pressed={serviceScale === 'FORM'}
                onClick={() => selectScale('FORM')}
                className={`min-h-[44px] p-3.5 rounded-2xl border-2 text-left transition-all ${
                  serviceScale === 'FORM'
                    ? 'border-pastel-lavender-600 bg-pastel-lavender-100 shadow-sm'
                    : 'border-pastel-pink-200 bg-white hover:bg-pastel-lavender-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-cute font-bold text-sm text-pastel-text-main">ออกแบบฟอร์ม</span>
                  <span className="text-xs bg-pastel-lavender-200 text-pastel-text-main px-2 py-0.5 rounded-full font-cute font-bold">
                    Form
                  </span>
                </div>
                <p className="text-xs font-body text-pastel-text-muted mt-1">
                  ฟอร์มสั่งซื้อ / Google Forms
                </p>
                <div className="mt-2 text-xs font-cute font-bold text-pastel-lavender-600">
                  เริ่มต้น {(customBaseRates.FORM ?? 180).toLocaleString()} ฿
                </div>
              </button>

              <button
                type="button"
                aria-pressed={serviceScale === 'ACCOUNT'}
                onClick={() => selectScale('ACCOUNT')}
                className={`min-h-[44px] p-3.5 rounded-2xl border-2 text-left transition-all ${
                  serviceScale === 'ACCOUNT'
                    ? 'border-amber-700 bg-pastel-yellow-100 shadow-sm'
                    : 'border-pastel-pink-200 bg-white hover:bg-pastel-yellow-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-cute font-bold text-sm text-pastel-text-main">แต่งแอคเคาท์</span>
                  <span className="text-xs bg-pastel-yellow-200 text-amber-900 px-2 py-0.5 rounded-full font-cute font-bold">
                    Profile
                  </span>
                </div>
                <p className="text-xs font-body text-pastel-text-muted mt-1">
                  Header + Profile + ไฮไลท์
                </p>
                <div className="mt-2 text-xs font-cute font-bold text-amber-900">
                  เริ่มต้น {(customBaseRates.ACCOUNT ?? 220).toLocaleString()} ฿
                </div>
              </button>
            </div>
          </fieldset>

          {/* 2. Character Count */}
          <div>
            <span className="block text-sm font-cute font-bold text-pastel-text-main mb-2">
              2. จำนวนตัวละคร (Character Count) 👥
            </span>
            <div className="flex items-center gap-4 bg-pastel-pink-50/70 p-3 rounded-2xl border border-pastel-pink-200">
              <div className="flex-1">
                <span className="text-xs font-body text-pastel-text-main font-semibold block">
                  {characterCount === 1
                    ? '1 ตัวละคร (ตัวหลัก)'
                    : `${characterCount} ตัวละคร (+${characterCount - 1} ตัวเพิ่ม)`}
                </span>
                {activeExtraCharRuleText && (
                  <span className="text-[11px] font-body text-pastel-text-muted block mt-0.5">
                    เงื่อนไขเพิ่มตัวละคร: {activeExtraCharRuleText}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="ลดจำนวนตัวละคร"
                  disabled={characterCount <= 1}
                  onClick={() => setCharacterCount((c) => Math.max(1, c - 1))}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-pastel-pink-300 text-pastel-text-main font-bold flex items-center justify-center hover:bg-pastel-pink-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  −
                </button>
                <span
                  aria-live="polite"
                  className="w-8 text-center font-cute font-extrabold text-base text-pastel-text-main"
                >
                  {characterCount}
                </span>
                <button
                  type="button"
                  aria-label="เพิ่มจำนวนตัวละคร"
                  disabled={characterCount >= 6}
                  onClick={() => setCharacterCount((c) => Math.min(6, c + 1))}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-pastel-pink-300 text-pastel-text-main font-bold flex items-center justify-center hover:bg-pastel-pink-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* 3. Background Option */}
          <fieldset>
            <legend className="block text-sm font-cute font-bold text-pastel-text-main mb-2">
              3. พื้นหลัง (Background) 🎨
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {activeBgButtons.map((bg) => (
                <button
                  key={bg.key}
                  type="button"
                  aria-pressed={effectiveBgType === bg.key}
                  onClick={() => setBackgroundType(bg.key)}
                  className={`min-h-[44px] p-2.5 rounded-xl border-2 text-center transition-all ${
                    effectiveBgType === bg.key
                      ? 'border-pastel-pink-600 bg-pastel-pink-100 font-bold text-pastel-text-main shadow-xs'
                      : 'border-pastel-pink-200 bg-white hover:bg-pastel-pink-50 text-pastel-text-muted text-xs'
                  }`}
                >
                  <div className="text-xs font-cute break-words">{bg.label}</div>
                  <div className="text-xs text-pastel-pink-600 font-bold mt-0.5">{bg.sub}</div>
                </button>
              ))}
            </div>
          </fieldset>

          {/* 4. Usage Type: Personal vs Commercial */}
          <fieldset>
            <legend className="block text-sm font-cute font-bold text-pastel-text-main mb-2">
              4. สิทธิ์การใช้งาน (Personal vs Commercial) 🏷️
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={usageType === 'personal'}
                onClick={() => setUsageType('personal')}
                className={`min-h-[44px] p-3.5 rounded-2xl border-2 text-left transition-all ${
                  usageType === 'personal'
                    ? 'border-pastel-pink-600 bg-pastel-pink-100 shadow-sm'
                    : 'border-pastel-pink-200 bg-white hover:bg-pastel-pink-50'
                }`}
              >
                <div className="font-cute font-bold text-sm text-pastel-text-main flex items-center justify-between gap-2">
                  <span>Personal Use</span>
                  <span className="text-xs text-pastel-pink-600 font-cute font-bold">ราคาปกติ</span>
                </div>
                <p className="text-xs font-body text-pastel-text-muted mt-1">
                  ใช้ส่วนตัว เช่น โปรไฟล์ วอลเปเปอร์ โพสต์โซเชียล
                </p>
              </button>

              <button
                type="button"
                aria-pressed={usageType === 'commercial'}
                onClick={() => setUsageType('commercial')}
                className={`min-h-[44px] p-3.5 rounded-2xl border-2 text-left transition-all ${
                  usageType === 'commercial'
                    ? 'border-pastel-pink-600 bg-pastel-pink-200 shadow-sm'
                    : 'border-pastel-pink-200 bg-white hover:bg-pastel-pink-50'
                }`}
              >
                <div className="font-cute font-bold text-sm text-pastel-text-main flex items-center justify-between gap-2">
                  <span>Commercial Use</span>
                  <span className="text-xs bg-pastel-pink-600 text-white px-2.5 py-0.5 rounded-full font-cute font-bold">
                    ×2 เท่า
                  </span>
                </div>
                <p className="text-xs font-body text-pastel-text-muted mt-1">
                  ขายสินค้า ประชาสัมพันธ์ ธุรกิจสร้างรายได้
                </p>
              </button>
            </div>
          </fieldset>

          {/* 5. Rush Order Option */}
          <div className="pt-2">
            <div
              className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                serviceScale === 'SCALE_01'
                  ? isRush
                    ? 'border-pastel-pink-600 bg-pastel-pink-100 shadow-sm'
                    : 'border-pastel-pink-200 bg-white'
                  : 'border-dashed border-gray-300 bg-gray-50/80 opacity-75'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">⚡</span>
                <div>
                  <div className="font-cute font-bold text-sm text-pastel-text-main flex flex-wrap items-center gap-2">
                    <label htmlFor="calc-rush-toggle">งานเร่งพิเศษ (Rush Order: 1–2 วัน)</label>
                    {serviceScale !== 'SCALE_01' ? (
                      <span className="text-xs bg-gray-200 text-gray-800 px-2 py-0.5 rounded-full font-cute">
                        เฉพาะ SCALE 01 เท่านั้น
                      </span>
                    ) : (
                      <span className="text-xs bg-pastel-yellow-200 text-amber-900 px-2 py-0.5 rounded-full font-cute font-bold">
                        เริ่มต้น +20 ฿
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-body text-pastel-text-muted mt-0.5">
                    {serviceScale === 'SCALE_01'
                      ? 'ระยะเวลา 1–2 วัน ขึ้นอยู่กับความพร้อมของทางร้าน'
                      : 'สเกล 02 และงานอื่น ๆ ไม่รับงานเร่งตามข้อตกลง ToS ค่ะ'}
                  </p>
                </div>
              </div>

              <label
                htmlFor="calc-rush-toggle"
                className="relative inline-flex items-center min-w-[44px] min-h-[44px] justify-center cursor-pointer shrink-0"
              >
                <input
                  id="calc-rush-toggle"
                  type="checkbox"
                  disabled={serviceScale !== 'SCALE_01'}
                  checked={isRush && serviceScale === 'SCALE_01'}
                  onChange={(e) => setIsRush(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus-visible:ring-3 peer-focus-visible:ring-pastel-pink-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[12px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pastel-pink-600" />
                <span className="sr-only">เลือกงานเร่งพิเศษ</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Calculated Output Card (5 cols) */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className="lg:col-span-5 bg-gradient-to-b from-pastel-pink-50/80 to-pastel-cream-100/90 rounded-3xl p-6 border-2 border-pastel-pink-300 shadow-fluffy sticky top-24"
        >
          <div className="text-center pb-4 border-b border-pastel-pink-200">
            <span className="text-xs font-cute text-pastel-text-muted">
              ราคาประเมินโดยประมาณ (Estimated Price)
            </span>
            <div className="mt-2 flex items-baseline justify-center gap-1.5">
              <span className="text-xs font-cute text-pastel-pink-600 font-bold">~</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={result.totalEstimatedPrice}
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  className="text-4xl md:text-5xl font-heading font-extrabold text-pastel-text-main tracking-tight"
                >
                  {result.totalEstimatedPrice.toLocaleString()}
                </motion.span>
              </AnimatePresence>
              <span className="text-base font-cute font-bold text-pastel-text-main">บาท (THB)</span>
            </div>
          </div>

          <div className="py-4 space-y-2 border-b border-pastel-pink-200 text-xs font-body">
            <span className="font-cute font-bold text-pastel-text-muted text-xs block mb-2">
              แจกแจงรายการ (Breakdown)
            </span>
            {result.breakdown.map((item, idx) => (
              <div key={idx} className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-pastel-text-main">{item.label}</span>
                  {item.description && (
                    <span className="text-xs text-pastel-text-muted block">{item.description}</span>
                  )}
                </div>
                <span className="font-cute font-bold text-pastel-text-main whitespace-nowrap">
                  +{item.amount.toLocaleString()} ฿
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <div className="bg-white/90 p-3 rounded-2xl border border-dashed border-pastel-pink-300 text-xs font-body text-pastel-text-muted leading-relaxed mb-4">
              <span className="font-cute font-bold text-pastel-pink-600">♡ ข้อควรทราบ: </span>
              ราคานี้เป็นการคำนวณเบื้องต้นเท่านั้น ทางร้านจะแจ้งราคาสุทธิที่แน่นอนให้ทราบก่อนเริ่มงานเสมอค่ะ
            </div>

            <Button
              variant="pink-accent"
              size="md"
              className="w-full"
              onClick={handleCopyEstimate}
              icon={<span>✂️</span>}
            >
              คัดลอกราคาประเมินนี้
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
