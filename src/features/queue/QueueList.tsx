import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../components/common/Card';
import { QueueStatusPill, ShopStatusBadge } from '../../components/common/Badge';
import { getQueueDisplayStatus, getQueueStage } from '../../lib/queueStatus';
import { useShopData } from '../../lib/useShopData';

export const QueueList: React.FC = () => {
  const { queues, settings } = useShopData();
  const [filterScale, setFilterScale] = useState<'ALL' | 'SCALE_01' | 'SCALE_02'>('ALL');
  const [showCompleted, setShowCompleted] = useState<boolean>(false);

  const visibleQueues = queues.filter((q) => !q.isHidden);

  const filteredQueues = visibleQueues.filter((q) => {
    const matchesScale = filterScale === 'ALL' || q.scaleType === filterScale;
    const matchesStatus = showCompleted ? true : getQueueStage(q) !== 'DONE';
    return matchesScale && matchesStatus;
  });

  const activeCount = visibleQueues.filter((q) => getQueueStage(q) !== 'DONE').length;

  return (
    <div className="space-y-8">
      {/* Live Status Summary Card */}
      <Card
        showWashi={true}
        washiColor="yellow"
        cornerSticker="sparkle"
        className="border-2 border-pastel-pink-200 text-center bg-gradient-to-br from-white via-pastel-pink-50/40 to-pastel-cream-100"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <span className="text-xs font-cute font-bold text-pastel-pink-600 block mb-1">
              CURRENT STATUS &amp; QUEUES
            </span>
            <h3 className="font-heading font-extrabold text-xl md:text-2xl text-pastel-text-main">
              สถานะการรับงานและจำนวนคิวปัจจุบัน
            </h3>
            <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-0.5 leading-relaxed">
              ขณะนี้มีคิวที่กำลังดำเนินการอยู่{' '}
              <span className="font-bold text-pastel-pink-600">{activeCount} คิว</span> (อัปเดตสดโดยคุณเซฟ)
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-2">
            <ShopStatusBadge status={settings.status} size="lg" />
            <span className="text-xs font-body text-pastel-text-muted">
              *รับตามคิวและเวลาว่าง ทักสอบถามได้ตลอดค่ะ
            </span>
          </div>
        </div>
      </Card>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/80 p-3 rounded-2xl border border-pastel-pink-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={filterScale === 'ALL'}
            onClick={() => setFilterScale('ALL')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-cute font-bold transition-all ${
              filterScale === 'ALL'
                ? 'bg-pastel-pink-600 text-white shadow-xs'
                : 'bg-pastel-pink-50 text-pastel-text-main hover:bg-pastel-pink-100'
            }`}
          >
            ทั้งหมด ({visibleQueues.length})
          </button>
          <button
            type="button"
            aria-pressed={filterScale === 'SCALE_01'}
            onClick={() => setFilterScale('SCALE_01')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-cute font-bold transition-all ${
              filterScale === 'SCALE_01'
                ? 'bg-pastel-pink-600 text-white shadow-xs'
                : 'bg-pastel-pink-50 text-pastel-text-main hover:bg-pastel-pink-100'
            }`}
          >
            SCALE 01 (จิบิตัวหด)
          </button>
          <button
            type="button"
            aria-pressed={filterScale === 'SCALE_02'}
            onClick={() => setFilterScale('SCALE_02')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-cute font-bold transition-all ${
              filterScale === 'SCALE_02'
                ? 'bg-pastel-pink-600 text-white shadow-xs'
                : 'bg-pastel-pink-50 text-pastel-text-main hover:bg-pastel-pink-100'
            }`}
          >
            SCALE 02 (จิบิตัวใหญ่)
          </button>
        </div>

        <label
          htmlFor="queue-show-completed"
          className="inline-flex items-center min-h-[44px] gap-2 text-xs font-cute font-bold text-pastel-text-main cursor-pointer select-none px-2"
        >
          <input
            id="queue-show-completed"
            type="checkbox"
            checked={showCompleted}
            onChange={(e) => setShowCompleted(e.target.checked)}
            className="w-4 h-4 rounded accent-pastel-pink-600"
          />
          <span>แสดงคิวที่เสร็จสิ้นแล้วด้วย</span>
        </label>
      </div>

      {/* Queue Items */}
      {filteredQueues.length === 0 ? (
        <div className="text-center py-16 bg-white/80 rounded-3xl border-2 border-dashed border-pastel-pink-200">
          <span className="text-4xl block mb-2" aria-hidden="true">🌸</span>
          <h4 className="font-heading font-bold text-lg text-pastel-text-main">
            ไม่พบคิวงานในหมวดหมู่นี้ค่ะ
          </h4>
          <p className="font-body text-xs text-pastel-text-muted mt-1">
            ลองติ๊กดูคิวที่เสร็จสิ้นแล้ว หรือทักแชตเข้ามาเปิดคิวแรกได้เลยนะคะ!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQueues.map((q) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/95 backdrop-blur-sm rounded-3xl border-2 border-pastel-pink-200/80 p-5 md:p-6 shadow-fluffy hover:border-pastel-pink-300 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-pastel-pink-100">
                <div className="flex items-start md:items-center gap-3">
                  <div className="px-3 py-1 bg-pastel-pink-100 border border-pastel-pink-300 rounded-xl font-cute font-extrabold text-sm text-pastel-pink-700">
                    {q.queueCode}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-heading font-bold text-base text-pastel-text-main">
                        {q.clientHandle}
                      </span>
                      {q.isRush && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-cute font-bold bg-pastel-pink-600 text-white shadow-2xs">
                          ⚡ งานเร่ง 1–2 วัน
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-xs font-cute font-bold bg-pastel-blue-100 text-pastel-blue-600 border border-pastel-blue-200">
                        {q.scaleType.replace('_', ' ')} ({q.characterCount} ตัว)
                      </span>
                    </div>
                    <p className="font-body text-xs text-pastel-text-muted mt-0.5">
                      {q.serviceName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-start md:justify-end">
                  <QueueStatusPill
                    label={getQueueDisplayStatus(q)}
                    stage={getQueueStage(q)}
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-body text-pastel-text-muted">
                {q.publicNote ? (
                  <span className="flex items-center gap-1 text-pastel-text-main font-medium">
                    <span aria-hidden="true">📝</span> {q.publicNote}
                  </span>
                ) : (
                  <span />
                )}
                <span>อัปเดตล่าสุด: {q.updatedAt}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
