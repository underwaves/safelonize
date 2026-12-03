import { describe, expect, it } from 'vitest';
import { DESIGN_SYSTEM_CONTRAST_PAIRS, getContrastRatio } from '../lib/contrast';

describe('Design System WCAG AA Contrast Checks', () => {
  it.each(DESIGN_SYSTEM_CONTRAST_PAIRS)(
    '$name ($fg on $bg) meets minimum contrast ratio $minRatio:1',
    ({ fg, bg, minRatio }) => {
      const ratio = getContrastRatio(fg, bg);
      expect(ratio).toBeGreaterThanOrEqual(minRatio);
    }
  );
});
