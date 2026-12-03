import { describe, it, expect } from 'vitest';
import { buildCustomRateMaps, calculateCommissionPrice } from '../lib/pricingCalculator';
import { INITIAL_RATES } from '../lib/mockData';

describe('Pricing Calculator (safelonize)', () => {
  it('calculates personal use for 1 character with no background', () => {
    const result = calculateCommissionPrice({
      serviceScale: 'SCALE_01',
      characterCount: 1,
      backgroundType: 'none',
      usageType: 'personal',
      isRush: false,
    });

    expect(result.basePrice).toBe(250);
    expect(result.commercialMultiplier).toBe(1);
    expect(result.rushCost).toBe(0);
    expect(result.totalEstimatedPrice).toBe(250);
  });

  it('multiplies price by 2 for commercial use', () => {
    const result = calculateCommissionPrice({
      serviceScale: 'SCALE_01',
      characterCount: 1,
      backgroundType: 'none',
      usageType: 'commercial',
      isRush: false,
    });

    expect(result.commercialMultiplier).toBe(2);
    expect(result.totalEstimatedPrice).toBe(500); // 250 * 2
  });

  it('adds background cost correctly before commercial multiplier', () => {
    const result = calculateCommissionPrice({
      serviceScale: 'SCALE_01',
      characterCount: 1,
      backgroundType: 'simple', // +50
      usageType: 'commercial', // x2
      isRush: false,
    });

    // (250 + 50) * 2 = 600
    expect(result.backgroundCost).toBe(50);
    expect(result.subtotal).toBe(300);
    expect(result.totalEstimatedPrice).toBe(600);
  });

  it('adds extra character fee for multiple characters', () => {
    const result = calculateCommissionPrice({
      serviceScale: 'SCALE_01',
      characterCount: 2, // 1 char base + 1 extra char (+200)
      backgroundType: 'none',
      usageType: 'personal',
      isRush: false,
    });

    expect(result.characterMultiplierCost).toBe(200); // 80% of 250
    expect(result.totalEstimatedPrice).toBe(450);
  });

  it('allows rush order ONLY on SCALE_01 and charges rush fee', () => {
    const resultScale01 = calculateCommissionPrice({
      serviceScale: 'SCALE_01',
      characterCount: 1,
      backgroundType: 'none',
      usageType: 'personal',
      isRush: true,
    });

    expect(resultScale01.rushAllowed).toBe(true);
    expect(resultScale01.rushCost).toBeGreaterThanOrEqual(20);
    expect(resultScale01.totalEstimatedPrice).toBe(250 + resultScale01.rushCost);

    // SCALE_02 does NOT allow rush orders
    const resultScale02 = calculateCommissionPrice({
      serviceScale: 'SCALE_02',
      characterCount: 1,
      backgroundType: 'none',
      usageType: 'personal',
      isRush: true,
    });

    expect(resultScale02.rushAllowed).toBe(false);
    expect(resultScale02.rushCost).toBe(0);
    expect(resultScale02.totalEstimatedPrice).toBe(400); // strictly base rate with no rush surcharge
  });

  it('uses admin-configured baseRates and bgOptions dynamically', () => {
    const updatedRates = INITIAL_RATES.map((rate) =>
      rate.scaleCode === 'SCALE_01'
        ? {
            ...rate,
            personalPrice: 25,
            commercialPrice: 50,
            bgOptions: [
              { name: 'พื้นขาวใส', price: 0 },
              { name: 'พื้นสีพาสเทล', price: 15 },
              { name: 'พื้นหลังจัดเต็ม', price: 45 },
            ],
          }
        : rate
    );
    const { baseRates, bgRates, bgLabels } = buildCustomRateMaps(updatedRates);

    const result = calculateCommissionPrice(
      {
        serviceScale: 'SCALE_01',
        characterCount: 1,
        backgroundType: 'simple',
        usageType: 'personal',
        isRush: false,
      },
      baseRates,
      bgRates,
      bgLabels
    );

    expect(result.basePrice).toBe(25);
    expect(result.backgroundCost).toBe(15);
    expect(result.totalEstimatedPrice).toBe(40);
    expect(result.breakdown.some((b) => b.label.includes('พื้นสีพาสเทล'))).toBe(true);
  });

  it('supports per-scale configurable extra character rules (FULL_100, DOUBLE_EACH, CUSTOM_FIXED)', () => {
    const ratesWithModes = INITIAL_RATES.map((rate) =>
      rate.scaleCode === 'SCALE_01'
        ? { ...rate, personalPrice: 25, commercialPrice: 50, extraCharMode: undefined }
        : rate.scaleCode === 'SCALE_02'
          ? { ...rate, personalPrice: 99, commercialPrice: 198 }
          : rate
    );
    const { baseRates, bgRates, bgLabels, extraCharConfigs } = buildCustomRateMaps(ratesWithModes);

    // SCALE_01 defaults to FULL_100 (2 chars = 50, 3 chars = 75) while SCALE_02 remains 80%
    const s1Char2 = calculateCommissionPrice(
      {
        serviceScale: 'SCALE_01',
        characterCount: 2,
        backgroundType: 'none',
        usageType: 'personal',
        isRush: false,
      },
      baseRates,
      bgRates,
      bgLabels,
      extraCharConfigs
    );
    expect(s1Char2.totalEstimatedPrice).toBe(50);

    const s2Char2 = calculateCommissionPrice(
      {
        serviceScale: 'SCALE_02',
        characterCount: 2,
        backgroundType: 'none',
        usageType: 'personal',
        isRush: false,
      },
      baseRates,
      bgRates,
      bgLabels,
      extraCharConfigs
    );
    expect(s2Char2.totalEstimatedPrice).toBe(99 + Math.round(99 * 0.8));

    // DOUBLE_EACH (25 -> 50 -> 100) & CUSTOM_FIXED (+30/char)
    const doubleRes = calculateCommissionPrice(
      {
        serviceScale: 'SCALE_01',
        characterCount: 3,
        backgroundType: 'none',
        usageType: 'personal',
        isRush: false,
      },
      baseRates,
      bgRates,
      bgLabels,
      { SCALE_01: { mode: 'DOUBLE_EACH' } }
    );
    expect(doubleRes.totalEstimatedPrice).toBe(100);

    const fixedRes = calculateCommissionPrice(
      {
        serviceScale: 'SCALE_01',
        characterCount: 3,
        backgroundType: 'none',
        usageType: 'personal',
        isRush: false,
      },
      baseRates,
      bgRates,
      bgLabels,
      { SCALE_01: { mode: 'CUSTOM_FIXED', fixedPrice: 30 } }
    );
    expect(fixedRes.totalEstimatedPrice).toBe(85); // 25 + 30*2
  });
});
