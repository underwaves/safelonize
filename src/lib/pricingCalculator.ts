import type { ExtraCharMode, PriceCalculationParams, PriceCalculationResult, RateItem } from './types';

// Sample base rates (เจ้าของสามารถแก้ไขได้ในภายหลัง)
export const SAMPLE_BASE_RATES: Record<string, number> = {
  SCALE_01: 250, // จิบิตัวหด (Sample)
  SCALE_02: 400, // จิบิตัวใหญ่ขึ้น (Sample)
  FORM: 180,     // ออกแบบฟอร์ม (Sample)
  ACCOUNT: 220,  // แต่งแอคเคาท์ (Sample)
};

export const BACKGROUND_RATES: Record<string, Record<string, number>> = {
  SCALE_01: {
    none: 0,
    simple: 50,
    detailed: 120,
  },
  SCALE_02: {
    none: 0,
    simple: 80,
    detailed: 180,
  },
  FORM: {
    none: 0,
    simple: 30,
    detailed: 60,
  },
  ACCOUNT: {
    none: 0,
    simple: 40,
    detailed: 80,
  },
};

export const BG_OPTION_KEYS: readonly PriceCalculationParams['backgroundType'][] = [
  'none',
  'simple',
  'detailed',
];

export interface ExtraCharConfig {
  mode: ExtraCharMode;
  fixedPrice?: number;
}

export function getDefaultExtraCharMode(scaleCode: RateItem['scaleCode']): ExtraCharMode {
  return scaleCode === 'SCALE_01' ? 'FULL_100' : 'PERCENT_80';
}

export function resolveRateExtraCharConfig(
  rate: Pick<RateItem, 'scaleCode' | 'extraCharMode' | 'extraCharFixedPrice'>
): ExtraCharConfig {
  return {
    mode: rate.extraCharMode ?? getDefaultExtraCharMode(rate.scaleCode),
    fixedPrice: rate.extraCharFixedPrice,
  };
}

export function buildCustomRateMaps(rates: RateItem[]): {
  baseRates: Record<string, number>;
  bgRates: Record<string, Record<string, number>>;
  bgLabels: Record<string, Record<string, string>>;
  extraCharConfigs: Record<string, ExtraCharConfig>;
} {
  const baseRates: Record<string, number> = {};
  const bgRates: Record<string, Record<string, number>> = {};
  const bgLabels: Record<string, Record<string, string>> = {};
  const extraCharConfigs: Record<string, ExtraCharConfig> = {};

  rates.forEach((rate) => {
    baseRates[rate.scaleCode] = rate.personalPrice;
    extraCharConfigs[rate.scaleCode] = resolveRateExtraCharConfig(rate);

    const scalePrices: Record<string, number> = {};
    const scaleNames: Record<string, string> = {};

    (rate.bgOptions || []).slice(0, BG_OPTION_KEYS.length).forEach((opt, idx) => {
      const key = BG_OPTION_KEYS[idx];
      scalePrices[key] = opt.price;
      if (opt.name?.trim()) {
        scaleNames[key] = opt.name.trim();
      }
    });

    bgRates[rate.scaleCode] = scalePrices;
    bgLabels[rate.scaleCode] = scaleNames;
  });

  return { baseRates, bgRates, bgLabels, extraCharConfigs };
}

export function computeExtraCharactersCost(
  baseRate: number,
  characterCount: number,
  config: ExtraCharConfig = { mode: 'PERCENT_80' }
): { charMultiplierCost: number; description: string } {
  const validCharCount = Math.max(1, characterCount || 1);
  const additionalChars = validCharCount - 1;
  if (additionalChars <= 0) {
    return { charMultiplierCost: 0, description: '' };
  }

  switch (config.mode) {
    case 'FULL_100':
      return {
        charMultiplierCost: additionalChars * baseRate,
        description: `+${baseRate.toLocaleString()} บาท/ตัว (รวม ×${validCharCount})`,
      };
    case 'DOUBLE_EACH': {
      const totalCharsCost = baseRate * Math.pow(2, additionalChars);
      return {
        charMultiplierCost: totalCharsCost - baseRate,
        description: `คูณ 2 ทบทุกตัวที่เพิ่ม (${validCharCount} ตัว)`,
      };
    }
    case 'CUSTOM_FIXED': {
      const perExtra = Math.max(0, Math.round(config.fixedPrice ?? baseRate));
      return {
        charMultiplierCost: additionalChars * perExtra,
        description: `+${perExtra.toLocaleString()} บาท/ตัว`,
      };
    }
    case 'PERCENT_80':
    default: {
      const additionalCharRate = Math.round(baseRate * 0.8);
      return {
        charMultiplierCost: additionalChars * additionalCharRate,
        description: `+${additionalCharRate.toLocaleString()} บาท/ตัว`,
      };
    }
  }
}

/**
 * Calculates estimated commission price based on user selections
 * Strict rules:
 * - Commercial Use = Base x 2
 * - Rush order is ONLY applicable to SCALE_01 (จิบิตัวหด)
 * - Extra characters follow per-scale ExtraCharConfig (defaults to 80% when unspecified)
 */
export function calculateCommissionPrice(
  params: PriceCalculationParams,
  customBaseRates: Record<string, number> = SAMPLE_BASE_RATES,
  customBgRates: Record<string, Record<string, number>> = BACKGROUND_RATES,
  customBgLabels?: Record<string, Record<string, string>>,
  customExtraCharConfigs?: Record<string, ExtraCharConfig>
): PriceCalculationResult {
  const { serviceScale, characterCount, backgroundType, usageType, isRush } = params;

  const validCharCount = Math.max(1, characterCount || 1);
  const baseRate = customBaseRates[serviceScale] ?? SAMPLE_BASE_RATES[serviceScale] ?? 250;

  const additionalChars = validCharCount - 1;
  const charConfig = customExtraCharConfigs?.[serviceScale] ?? { mode: 'PERCENT_80' };
  const { charMultiplierCost, description: extraCharDesc } = computeExtraCharactersCost(
    baseRate,
    validCharCount,
    charConfig
  );
  const totalCharactersCost = baseRate + charMultiplierCost;

  // Background cost (prefers admin-configured bgOptions when available)
  const scaleBgRates =
    customBgRates[serviceScale] ?? BACKGROUND_RATES[serviceScale] ?? BACKGROUND_RATES.SCALE_01;
  const bgCost = scaleBgRates[backgroundType] ?? 0;

  // Pre-commercial subtotal
  const preCommercialSubtotal = totalCharactersCost + bgCost;

  // Commercial multiplier: 1x for Personal, 2x for Commercial
  const isCommercial = usageType === 'commercial';
  const commercialMultiplier = isCommercial ? 2 : 1;
  const postCommercialTotal = preCommercialSubtotal * commercialMultiplier;
  const commercialAddedCost = isCommercial ? preCommercialSubtotal : 0;

  // Rush Order Rule:
  // ONLY allowed for SCALE_01.
  // Rush turnaround: 1-2 days, starts +20 baht minimum, typically +50% of the base
  const rushAllowed = serviceScale === 'SCALE_01';
  let rushCost = 0;

  if (isRush && rushAllowed) {
    rushCost = Math.max(20, Math.round(baseRate * 0.5));
    if (isCommercial) {
      rushCost = rushCost * 2;
    }
  }

  const totalEstimatedPrice = postCommercialTotal + rushCost;

  // Build transparent itemized breakdown
  const breakdown: PriceCalculationResult['breakdown'] = [];

  breakdown.push({
    label: `ค่าบริการพื้นฐาน (${getScaleLabel(serviceScale)})`,
    amount: baseRate,
    description: `ตัวละครหลัก 1 ตัว`,
  });

  if (additionalChars > 0) {
    breakdown.push({
      label: `ตัวละครเพิ่มเติม (${additionalChars} ตัว)`,
      amount: charMultiplierCost,
      description: extraCharDesc,
    });
  }

  if (bgCost > 0) {
    const resolvedBgLabel =
      customBgLabels?.[serviceScale]?.[backgroundType] || getBgLabel(backgroundType);
    breakdown.push({
      label: `พื้นหลัง (${resolvedBgLabel})`,
      amount: bgCost,
    });
  }

  if (isCommercial) {
    breakdown.push({
      label: `สิทธิ์การใช้งานเชิงพาณิชย์ (Commercial Use)`,
      amount: commercialAddedCost,
      description: `คิดราคา ×2 จากราคาปกติ`,
    });
  }

  if (isRush && rushAllowed) {
    breakdown.push({
      label: `งานเร่งพิเศษ (Rush Order 1–2 วัน)`,
      amount: rushCost,
      description: `เฉพาะ SCALE 01 (จิบิตัวหด)`,
    });
  }

  return {
    basePrice: baseRate,
    characterMultiplierCost: charMultiplierCost,
    backgroundCost: bgCost,
    subtotal: preCommercialSubtotal,
    commercialMultiplier,
    commercialAddedCost,
    rushCost,
    totalEstimatedPrice,
    rushAllowed,
    isEstimated: true,
    breakdown,
  };
}

export function getScaleLabel(scale: string): string {
  switch (scale) {
    case 'SCALE_01':
      return 'SCALE 01 — จิบิตัวหด';
    case 'SCALE_02':
      return 'SCALE 02 — จิบิตัวใหญ่ขึ้น';
    case 'FORM':
      return 'ออกแบบฟอร์ม';
    case 'ACCOUNT':
      return 'ตกแต่งแอคเคาท์';
    default:
      return scale;
  }
}

export function getBgLabel(bg: string): string {
  switch (bg) {
    case 'simple':
      return 'พื้นหลังเรียบง่าย / ลายพาสเทล';
    case 'detailed':
      return 'พื้นหลังมีองค์ประกอบละเอียด';
    default:
      return 'ไม่รับพื้นหลัง / พื้นขาว-ใส';
  }
}
