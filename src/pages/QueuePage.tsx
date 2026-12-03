import React from 'react';
import { RibbonHeader } from '../components/decor/RibbonHeader';
import { QueueList } from '../features/queue/QueueList';
import { CopyableBriefBox } from '../features/tos/CopyableBriefBox';
import { usePageMeta } from '../lib/usePageMeta';

export const QueuePage: React.FC = () => {
  usePageMeta(
    'สถานะคิวงาน — safelonize',
    'ตรวจสอบสถานะเปิดรับคิวและติดตามความคืบหน้างานวาดคอมมิชชันของร้าน safelonize'
  );

  return (
    <div className="py-10 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
      <div>
        <RibbonHeader
          title="สถานะคิวงาน / QUEUE STATUS"
          subtitle="ตรวจสอบสถานะการเปิดรับ จำนวนคิวปัจจุบัน และขั้นตอนความคืบหน้าของงานวาดคุณได้ที่นี่ค่ะ"
          badge="LIVE QUEUE"
          variant="scallop-badge"
          sticker="parfait-cup"
        />

        <QueueList />
      </div>

      <div className="max-w-4xl mx-auto">
        <CopyableBriefBox />
      </div>
    </div>
  );
};
