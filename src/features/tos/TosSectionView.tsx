import React, { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShopData } from '../../lib/useShopData';
import { RibbonHeader } from '../../components/decor/RibbonHeader';
import { DessertSticker } from '../../components/decor/CuteStickers';
import { CopyableBriefBox } from './CopyableBriefBox';

const TOS_TABS = [
  { key: 'all', label: 'ทั้งหมด (All)' },
  { key: 'general', label: 'ทั่วไป' },
  { key: 'usage', label: 'เชิงพาณิชย์ (×2)' },
  { key: 'period', label: 'ระยะเวลา/งานเร่ง' },
  { key: 'revision', label: 'การแก้ไขงาน' },
  { key: 'dodont', label: "Do & Don't" },
];

export const TosSectionView: React.FC = () => {
  const { tosSections, settings } = useShopData();
  const searchInputId = useId();
  const [activeTabKey, setActiveTabKey] = useState<string>('all');
  const [openAccordionIds, setOpenAccordionIds] = useState<Record<string, boolean>>({
    'tos-1': true,
    'tos-2': true,
    'tos-5': true,
  });
  const [searchQuery, setSearchQuery] = useState('');

  const toggleAccordion = (id: string) => {
    setOpenAccordionIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredSections = tosSections.filter((section) => {
    const matchesTab = activeTabKey === 'all' || section.key === activeTabKey;
    if (!matchesTab) return false;
    if (!searchQuery.trim()) return true;

    const query = searchQuery.toLowerCase();
    const titleMatch =
      section.titleTh.toLowerCase().includes(query) ||
      section.titleEn.toLowerCase().includes(query);
    const itemMatch = section.items.some((item) => item.toLowerCase().includes(query));
    return titleMatch || itemMatch;
  });

  return (
    <section id="tos-section" className="relative py-12 md:py-16 scroll-mt-24">
      <RibbonHeader
        title="TERMS OF SERVICE / ข้อตกลงการจ้างงานวาด"
        subtitle="ขอบคุณที่สนใจและแวะมาอุดหนุนงานของทางเรานะคะ ♡ ก่อนจ้างงาน รบกวนอ่านข้อตกลงด้านล่างสักนิด เพื่อให้เราเข้าใจตรงกันและทำงานร่วมกันได้อย่างราบรื่นค่ะ"
        badge="ต้องอ่านก่อนจ้างงาน"
        variant="pink-ribbon"
      />

      {/* Prominent Mandatory Agreement Banner */}
      <div className="max-w-4xl mx-auto px-4 mb-8">
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden bg-gradient-to-r from-pastel-pink-200 via-pastel-cream-100 to-pastel-pink-200 border-2 border-pastel-pink-400 rounded-3xl p-5 md:p-6 shadow-fluffy text-center"
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
            <DessertSticker name="mascot-strawberry" size="sm" rotate={-6} float floatDuration={4.6} interactive speech="อ่านข้อตกลงให้ครบนะคะ ♡" className="shrink-0" />
            <div className="text-left sm:text-center">
              <h3 className="font-heading font-extrabold text-lg md:text-xl text-pastel-pink-700">
                ⚠️ {settings.noticeText}
              </h3>
              <p className="font-body text-xs md:text-sm text-pastel-text-main mt-0.5 leading-relaxed">
                ก่อนส่งข้อความสั่งงาน โปรดทำความเข้าใจรายละเอียดและแนวงานที่รับ เพื่อประโยชน์สูงสุดของทั้งสองฝ่ายค่ะ
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Filter Tabs & Search */}
      <div className="max-w-4xl mx-auto px-4 mb-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center gap-1.5 w-full sm:w-auto">
            {TOS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={activeTabKey === tab.key}
                onClick={() => setActiveTabKey(tab.key)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-cute font-bold transition-all ${
                  activeTabKey === tab.key
                    ? 'bg-pastel-pink-600 text-white shadow-xs'
                    : 'bg-white text-pastel-text-main hover:bg-pastel-pink-100 border border-pastel-pink-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <label htmlFor={searchInputId} className="sr-only">
              ค้นหาข้อตกลงการจ้างงาน
            </label>
            <input
              id={searchInputId}
              type="search"
              placeholder="ค้นหาข้อตกลง..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[40px] pl-9 pr-3 py-1.5 text-xs font-body bg-white rounded-full border border-pastel-pink-300 focus:outline-none focus:ring-2 focus:ring-pastel-pink-600 text-pastel-text-main shadow-xs"
            />
            <span aria-hidden="true" className="absolute left-3 top-2.5 text-pastel-text-muted text-xs">
              🔍
            </span>
          </div>
        </div>
      </div>

      {/* Accordion List */}
      <div className="max-w-4xl mx-auto px-4 space-y-3.5">
        {filteredSections.map((sec, index) => {
          const isOpen = openAccordionIds[sec.id] ?? false;
          const panelId = `tos-panel-${sec.id}`;

          return (
            <motion.div
              key={sec.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.03 }}
              className="bg-white/95 backdrop-blur-sm rounded-3xl border-2 border-pastel-pink-200/80 shadow-fluffy overflow-hidden transition-colors"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleAccordion(sec.id)}
                className="w-full min-h-[48px] px-5 md:px-6 py-4 flex items-center justify-between text-left hover:bg-pastel-pink-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 rounded-full bg-pastel-pink-100 text-pastel-pink-700 flex items-center justify-center font-cute font-bold text-xs shrink-0 border border-pastel-pink-200"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="font-heading font-bold text-base md:text-lg text-pastel-text-main flex flex-wrap items-center gap-2">
                      <span>{sec.titleTh}</span>
                      {sec.badge && (
                        <span className="text-xs font-cute font-semibold px-2.5 py-0.5 rounded-full bg-pastel-yellow-200 text-amber-900 border border-pastel-yellow-300">
                          {sec.badge}
                        </span>
                      )}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-cute text-pastel-text-muted hidden sm:inline">
                    {isOpen ? 'ย่อ' : 'อ่านเพิ่ม'}
                  </span>
                  <motion.span
                    aria-hidden="true"
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-pastel-pink-600 font-bold text-sm"
                  >
                    ▼
                  </motion.span>
                </div>
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 md:px-7 pb-5 pt-1 border-t border-pastel-pink-100/70 bg-pastel-pink-50/20">
                      <ul className="space-y-2 text-sm font-body text-pastel-text-main leading-relaxed">
                        {sec.items.map((line, lIndex) => {
                          const isSpecialLine =
                            line.startsWith('CAN') ||
                            line.startsWith('RUSH') ||
                            line.startsWith('• SCALE') ||
                            line.includes('ช่องทางชำระเงิน');

                          return (
                            <li
                              key={lIndex}
                              className={`p-2 rounded-xl transition-colors ${
                                isSpecialLine
                                  ? 'bg-pastel-pink-100/60 font-semibold border-l-4 border-pastel-pink-600 pl-3'
                                  : 'hover:bg-white/60'
                              }`}
                            >
                              {line}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-10">
        <CopyableBriefBox />
      </div>
    </section>
  );
};
