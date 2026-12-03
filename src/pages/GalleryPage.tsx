import React, { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { RibbonHeader } from '../components/decor/RibbonHeader';
import { Card } from '../components/common/Card';
import { Modal } from '../components/common/Modal';
import { useShopData } from '../lib/useShopData';
import { usePageMeta } from '../lib/usePageMeta';
import type { GalleryItem } from '../lib/types';

export const GalleryPage: React.FC = () => {
  const { gallery } = useShopData();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedArtwork, setSelectedArtwork] = useState<GalleryItem | null>(null);
  const modalTitleId = useId();
  const modalDescId = useId();

  usePageMeta(
    'ผลงาน (Gallery) — safelonize',
    'คลังผลงานคอมมิชชันจิบิ SCALE 01, SCALE 02, ออกแบบฟอร์ม และตกแต่งแอคเคาท์โดยคุณเซฟ safelonize'
  );

  const categories = [
    { key: 'ALL', label: 'ทั้งหมด (All)', icon: '✨' },
    { key: 'SCALE_01', label: 'SCALE 01 — จิบิตัวหด', icon: '🌸' },
    { key: 'SCALE_02', label: 'SCALE 02 — จิบิตัวใหญ่', icon: '🧚‍♀️' },
    { key: 'FORM', label: 'ออกแบบฟอร์ม (Form)', icon: '📋' },
    { key: 'ACCOUNT', label: 'แต่งแอคเคาท์ (Account)', icon: '🎀' },
  ];

  const filteredGallery = gallery.filter(
    (item) => selectedCategory === 'ALL' || item.category === selectedCategory
  );

  return (
    <div className="py-10 md:py-16 max-w-6xl mx-auto px-4 sm:px-6">
      <RibbonHeader
        title="คลังผลงาน / ARTWORK GALLERY"
        subtitle="รวบรวมผลงานคอมมิชชันจิบิ ออกแบบฟอร์ม และแต่งแอคเคาท์สุดน่ารักของคุณเซฟ (คลิกที่ภาพเพื่อขยายชมรายละเอียดได้นะคะ ♡)"
        badge="PORTFOLIO"
        variant="pink-ribbon"
        sticker="strawberry-cake"
      />

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat.key}
            type="button"
            aria-pressed={selectedCategory === cat.key}
            onClick={() => setSelectedCategory(cat.key)}
            className={`min-h-[42px] px-4 py-2 rounded-full text-xs md:text-sm font-cute font-bold transition-all flex items-center gap-1.5 ${
              selectedCategory === cat.key
                ? 'bg-pastel-pink-600 text-white shadow-fluffy scale-105'
                : 'bg-white text-pastel-text-main border border-pastel-pink-200 hover:bg-pastel-pink-50'
            }`}
          >
            <span aria-hidden="true">{cat.icon}</span>
            <span>{cat.label}</span>
            <span className="text-xs opacity-85">
              (
              {cat.key === 'ALL'
                ? gallery.length
                : gallery.filter((g) => g.category === cat.key).length}
              )
            </span>
          </button>
        ))}
      </div>

      {/* Empty State */}
      {filteredGallery.length === 0 ? (
        <div className="text-center py-20 bg-white/80 rounded-4xl border-2 border-dashed border-pastel-pink-200">
          <span className="text-4xl block mb-2" aria-hidden="true">🎨</span>
          <h3 className="font-heading font-bold text-lg text-pastel-text-main">
            ยังไม่มีผลงานในหมวดหมู่นี้ค่ะ
          </h3>
          <p className="font-body text-xs text-pastel-text-muted mt-1">
            ลองเลือกดูหมวดอื่น หรือสามารถเพิ่มผลงานใหม่ได้จากระบบหลังบ้านนะคะ
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredGallery.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
            >
              <button
                type="button"
                onClick={() => setSelectedArtwork(item)}
                aria-label={`ดูรายละเอียดผลงาน ${item.title}`}
                className="w-full text-left block group"
              >
                <Card
                  showWashi={true}
                  washiColor={
                    item.category === 'SCALE_01'
                      ? 'pink'
                      : item.category === 'SCALE_02'
                      ? 'blue'
                      : 'yellow'
                  }
                  cornerSticker={item.featured ? 'heart' : 'none'}
                  className="border-2 border-pastel-pink-200 hover:border-pastel-pink-400 p-4 md:p-5 flex flex-col justify-between h-full transition-all"
                >
                  <div>
                    <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-pastel-pink-50 border border-pastel-pink-100 mb-4 shadow-inner-soft">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        width={400}
                        height={400}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />

                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-xs font-cute font-bold bg-white/95 text-pastel-text-main shadow-xs border border-pastel-pink-200">
                        {item.categoryLabel}
                      </span>

                      <span
                        aria-hidden="true"
                        className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full text-xs font-cute font-bold bg-white/95 text-pastel-pink-600 shadow-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        🔍 ดูเต็มจอ
                      </span>
                    </div>

                    <h3 className="font-heading font-extrabold text-lg text-pastel-text-main group-hover:text-pastel-pink-600 transition-colors">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="font-body text-xs text-pastel-text-muted mt-1 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-pastel-pink-100 flex flex-wrap gap-1.5 items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {item.tags.slice(0, 3).map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-xs font-cute px-2 py-0.5 bg-pastel-pink-50 text-pastel-text-muted rounded-md border border-pastel-pink-100"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-cute text-pastel-text-muted">
                      {item.createdAt}
                    </span>
                  </div>
                </Card>
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Lightbox Modal for Enlarged Artwork Inspection */}
      <Modal
        isOpen={Boolean(selectedArtwork)}
        onClose={() => setSelectedArtwork(null)}
        titleId={modalTitleId}
        descriptionId={selectedArtwork?.description ? modalDescId : undefined}
        maxWidthClass="max-w-3xl"
        panelClassName="bg-white rounded-4xl border-4 border-pastel-pink-300 shadow-2xl overflow-hidden p-0"
        closeLabel="ปิดหน้าต่างดูภาพผลงาน"
      >
        {selectedArtwork && (
          <div className="flex flex-col md:flex-row">
            <div className="w-full md:w-3/5 bg-pastel-pink-50/60 flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-pastel-pink-200 max-h-[70vh]">
              <img
                src={selectedArtwork.imageUrl}
                alt={selectedArtwork.title}
                className="max-w-full max-h-[60vh] object-contain rounded-2xl shadow-sm"
              />
            </div>

            <div className="w-full md:w-2/5 p-6 md:p-8 flex flex-col justify-between bg-white">
              <div>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-cute font-bold bg-pastel-pink-100 text-pastel-pink-700 border border-pastel-pink-200 mb-3">
                  {selectedArtwork.categoryLabel}
                </span>

                <h3
                  id={modalTitleId}
                  className="font-heading font-extrabold text-xl md:text-2xl text-pastel-text-main"
                >
                  {selectedArtwork.title}
                </h3>

                {selectedArtwork.description && (
                  <p
                    id={modalDescId}
                    className="font-body text-xs md:text-sm text-pastel-text-muted mt-3 leading-relaxed"
                  >
                    {selectedArtwork.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5 mt-5">
                  {selectedArtwork.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs font-cute px-2.5 py-1 bg-pastel-cream-100 text-pastel-text-main rounded-full border border-pastel-pink-200"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-pastel-pink-100 text-xs font-body text-pastel-text-muted space-y-2">
                <div className="flex justify-between">
                  <span>วันที่เผยแพร่:</span>
                  <span className="font-cute font-bold text-pastel-text-main">
                    {selectedArtwork.createdAt}
                  </span>
                </div>
                <div className="bg-pastel-yellow-100 p-2.5 rounded-xl border border-pastel-yellow-300 text-xs text-amber-900 leading-relaxed">
                  ♡ สนใจสั่งงานสไตล์นี้ สามารถดูเรทราคาหรือส่งบรีฟผ่านปุ่มติดต่อเราได้เลยค่า
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
