import React from 'react';
import { RibbonHeader } from '../components/decor/RibbonHeader';
import { RateTable } from '../features/pricing/RateTable';
import { PriceCalculator } from '../features/pricing/PriceCalculator';
import { CopyableBriefBox } from '../features/tos/CopyableBriefBox';
import { usePageMeta } from '../lib/usePageMeta';

export const RatesPage: React.FC = () => {
  usePageMeta(
    'เช็คเรทราคา & คำนวณราคา — safelonize',
    'ตารางเรทราคาคอมมิชชัน Personal และ Commercial Use ×2 พร้อมเครื่องมือคำนวณราคาประเมินเบื้องต้น'
  );

  return (
    <div className="py-10 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
      <div>
        <RibbonHeader
          title="เช็คเรทราคา / PRICE RATES"
          subtitle="ตารางเรทราคาทุกบริการ แยกการใช้งานส่วนตัว (Personal) และเชิงพาณิชย์ (Commercial ×2) พร้อมคำนวณราคาประเมินเบื้องต้น"
          badge="PRICING"
          variant="washi-banner"
          sticker="shortcake-slice"
        />

        <RateTable />
      </div>

      <div>
        <PriceCalculator />
      </div>

      <div className="max-w-4xl mx-auto">
        <CopyableBriefBox />
      </div>
    </div>
  );
};
