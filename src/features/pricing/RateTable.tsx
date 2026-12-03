import React from 'react';
import { Card } from '../../components/common/Card';
import { RushBadge } from '../../components/common/Badge';
import { useShopData } from '../../lib/useShopData';

export const RateTable: React.FC = () => {
  const { rates } = useShopData();

  return (
    <div className="space-y-8">
      {/* Sample notice banner (only shown while sample rates flag is active) */}
      {rates.some((r) => r.isSampleOnly) && (
        <div className="bg-pastel-yellow-100/95 border border-pastel-yellow-300 rounded-2xl p-4 text-center max-w-2xl mx-auto shadow-xs">
          <span className="font-cute font-bold text-amber-900 text-xs md:text-sm">
            💡 อัตราราคาด้านล่างเป็นข้อมูลตัวอย่าง (Sample Rates) — เจ้าของร้านสามารถอัปเดตราคาจริงได้ผ่านระบบหลังบ้านค่ะ
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {rates.map((rate) => {
          const isScale01 = rate.scaleCode === 'SCALE_01';
          const washiColor: 'pink' | 'blue' | 'lavender' = isScale01
            ? 'pink'
            : rate.scaleCode === 'SCALE_02'
            ? 'blue'
            : 'lavender';

          return (
            <Card
              key={rate.id}
              showWashi={true}
              washiColor={washiColor}
              cornerSticker={isScale01 ? 'heart' : 'star'}
              className="border-2 border-pastel-pink-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-xs font-cute font-bold px-3 py-0.5 rounded-full bg-pastel-pink-100 text-pastel-pink-700 border border-pastel-pink-200">
                      {rate.scaleTitle}
                    </span>
                    <h3 className="font-heading font-extrabold text-xl md:text-2xl text-pastel-text-main mt-1.5">
                      {rate.name}
                    </h3>
                  </div>
                  {isScale01 && <RushBadge />}
                </div>

                <p className="text-xs md:text-sm font-body text-pastel-text-muted mb-4 leading-relaxed">
                  {rate.characterScaleNote}
                </p>

                {/* Price Display */}
                <div className="grid grid-cols-2 gap-3 p-4 bg-pastel-pink-50/70 rounded-2xl border border-pastel-pink-200/80 mb-5">
                  <div>
                    <span className="text-xs font-cute text-pastel-text-muted block">
                      ใช้งานส่วนตัว (Personal)
                    </span>
                    <div className="font-heading font-extrabold text-2xl text-pastel-text-main mt-0.5">
                      {rate.personalPrice.toLocaleString()} <span className="text-xs font-cute">฿</span>
                    </div>
                  </div>

                  <div className="border-l border-pastel-pink-200 pl-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-cute text-pastel-text-muted">
                        เชิงพาณิชย์ (Commercial)
                      </span>
                      <span className="text-xs bg-pastel-pink-600 text-white font-cute font-bold px-2 py-0.2 rounded-full">
                        ×2
                      </span>
                    </div>
                    <div className="font-heading font-extrabold text-2xl text-pastel-pink-600 mt-0.5">
                      {rate.commercialPrice.toLocaleString()} <span className="text-xs font-cute">฿</span>
                    </div>
                  </div>
                </div>

                {/* Turnaround & Rush Order Notes */}
                <div className="space-y-2 mb-5 text-xs md:text-sm font-body leading-relaxed">
                  <div className="flex items-start gap-2 text-pastel-text-main">
                    <span className="text-pastel-pink-600 font-bold shrink-0">⏳ ระยะเวลา:</span>
                    <span>{rate.turnaroundTime}</span>
                  </div>
                  <div className="flex items-start gap-2 text-pastel-text-main">
                    <span className="text-pastel-pink-600 font-bold shrink-0">⚡ งานเร่ง:</span>
                    <span>{rate.rushNote}</span>
                  </div>
                </div>

                {/* Feature details */}
                <div className="border-t border-pastel-pink-100 pt-4">
                  <h4 className="text-xs font-cute font-bold text-pastel-text-muted mb-2">
                    รายละเอียดเพิ่มเติม:
                  </h4>
                  <ul className="space-y-1.5 text-xs md:text-sm font-body text-pastel-text-main leading-relaxed">
                    {rate.details.map((detail, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-pastel-pink-600 font-bold">•</span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Background Options Mini Table */}
              {rate.bgOptions && rate.bgOptions.length > 0 && (
                <div className="mt-5 pt-3 border-t border-dashed border-pastel-pink-200">
                  <div className="text-xs font-cute text-pastel-text-muted mb-1.5">
                    เรทราคาพื้นหลัง (Background Options):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs font-body">
                    {rate.bgOptions.map((bg, bIdx) => (
                      <div key={bIdx} className="bg-white/90 p-2 rounded-lg border border-pastel-pink-100 text-center">
                        <div className="text-xs text-pastel-text-muted truncate">{bg.name}</div>
                        <div className="font-cute font-bold text-pastel-text-main text-xs mt-0.5">
                          +{bg.price} ฿
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
