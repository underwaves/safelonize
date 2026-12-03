import React from 'react';
import { RibbonHeader } from '../components/decor/RibbonHeader';
import { ServicesList } from '../features/services/ServicesList';
import { CopyableBriefBox } from '../features/tos/CopyableBriefBox';
import { usePageMeta } from '../lib/usePageMeta';

export const ServicesPage: React.FC = () => {
  usePageMeta(
    'หมวดบริการ — safelonize',
    'บริการรับวาดรูปจิบิ SCALE 01 และ SCALE 02 ออกแบบฟอร์ม และตกแต่งแอคเคาท์สไตล์พาสเทล'
  );

  return (
    <div className="py-10 md:py-16 max-w-6xl mx-auto px-4 sm:px-6">
      <RibbonHeader
        title="หมวดบริการ / OUR SERVICES"
        subtitle="รับวาดรูปจิบิ SCALE 01 / 02, ออกแบบฟอร์มกราฟิก และตกแต่งโปรไฟล์โซเชียลมีเดียสไตล์พาสเทลน่ารัก"
        badge="SERVICES"
        variant="cloud-tag"
        sticker="cream-puff"
      />

      <ServicesList />

      <div className="mt-16 max-w-4xl mx-auto">
        <CopyableBriefBox />
      </div>
    </div>
  );
};
