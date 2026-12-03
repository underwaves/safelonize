import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ShopStatusBadge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { RibbonHeader } from '../components/decor/RibbonHeader';
import { CmsDecorSticker, DessertSticker } from '../components/decor/CuteStickers';
import { TosSectionView } from '../features/tos/TosSectionView';
import { PriceCalculator } from '../features/pricing/PriceCalculator';
import { useShopData } from '../lib/useShopData';
import { getQueueStage } from '../lib/queueStatus';
import { usePageMeta } from '../lib/usePageMeta';
import { SAMPLE_ART_1, SAMPLE_ART_2 } from '../lib/mockData';

export const HomePage: React.FC = () => {
  const { settings, queues, gallery, rates } = useShopData();
  const shouldReduceMotion = useReducedMotion();

  usePageMeta(
    'safelonize ♡ Chibi Commission & Creative Services',
    'safelonize รับวาดรูปจิบิสไตล์น่ารักพาสเทล SCALE 01 / SCALE 02 ออกแบบฟอร์ม และตกแต่งแอคเคาท์ พร้อมเช็คเรทราคา สถานะคิว และข้อตกลง ToS'
  );

  const activeQueuesCount = queues.filter(
    (q) => !q.isHidden && getQueueStage(q) !== 'DONE'
  ).length;
  const previewArtworks = gallery.slice(0, 3);
  const scale01Rate = rates.find((r) => r.scaleCode === 'SCALE_01');
  const scale02Rate = rates.find((r) => r.scaleCode === 'SCALE_02');

  return (
    <div className="overflow-hidden">
      {/* ============================================================ */}
      {/* HERO SECTION */}
      {/* ============================================================ */}
      <section className="relative pt-6 pb-12 md:pt-14 md:pb-20 px-3 sm:px-6 max-w-5xl mx-auto text-center">
        <div className="mb-3 inline-block relative">
          <motion.div
            animate={shouldReduceMotion ? undefined : { y: [0, -6, 0], rotate: [-1.5, 1.5, -1.5] }}
            transition={
              shouldReduceMotion ? undefined : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <CmsDecorSticker size="lg" imageUrl={settings.avatarUrl} alt="safelonize mascot avatar" />
          </motion.div>
        </div>

        <div className="flex items-center justify-center gap-2 mb-3 flex-wrap">
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/95 border border-pastel-pink-200 rounded-full shadow-2xs text-xs font-cute font-bold text-pastel-text-main">
            <span aria-hidden="true">🌸</span>
            <span>{settings.ownerNickname || 'เซฟ (Safe)'}</span>
          </span>

          <Link to="/queue" title="คลิกเพื่อดูสถานะคิวงาน">
            <ShopStatusBadge status={settings.status} size="sm" compactOnMobile={false} />
          </Link>
        </div>

        <motion.h1
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="font-cute text-3xl sm:text-5xl md:text-6xl font-extrabold text-pastel-text-main tracking-tight leading-tight flex items-center justify-center gap-2"
        >
          <span>safelonize</span>
          <span className="text-pastel-pink-600 font-normal animate-pulse" aria-hidden="true">♡</span>
        </motion.h1>

        <div className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 bg-pastel-pink-100/90 border border-pastel-pink-200/90 rounded-full shadow-2xs">
          <span className="text-xs md:text-sm font-cute font-bold text-pastel-pink-700">
            ✨ Chibi Commission &amp; Creative Services ✨
          </span>
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mt-5 relative max-w-xl mx-auto"
        >
          <div className="bg-white/90 backdrop-blur-xs p-4 sm:p-5 rounded-3xl border-2 border-pastel-pink-200/90 shadow-sm text-xs sm:text-sm font-body text-pastel-text-main leading-relaxed text-center relative">
            <div
              aria-hidden="true"
              className="absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-24 bg-pastel-pink-200/90 border-y border-dashed border-pastel-pink-300 shadow-2xs -rotate-1 select-none pointer-events-none rounded-xs"
            />
            <DessertSticker
              name="mascot-strawberry"
              size="md"
              rotate={6}
              float
              floatDuration={4.6}
              interactive
              eager
              className="absolute -bottom-6 -right-2 sm:-right-7 z-10"
            />
            <p className="pt-1">{settings.bio}</p>
          </div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="mt-6 grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2.5 sm:gap-3.5 max-w-lg sm:max-w-none mx-auto"
        >
          <Link to="/gallery" className="w-full sm:w-auto">
            <Button variant="pink-accent" size="md" icon={<span>🎨</span>} className="w-full text-xs sm:text-sm">
              ชมผลงาน
            </Button>
          </Link>

          <Link to="/rates" className="w-full sm:w-auto">
            <Button variant="yellow" size="md" icon={<span>🏷️</span>} className="w-full text-xs sm:text-sm">
              เช็คเรทราคา
            </Button>
          </Link>

          <Link to="/queue" className="w-full sm:w-auto">
            <Button variant="blue" size="md" icon={<span>⏳</span>} className="w-full text-xs sm:text-sm">
              สถานะคิว ({activeQueuesCount})
            </Button>
          </Link>

          <a href="#tos-section" className="w-full sm:w-auto">
            <Button variant="pink" size="md" icon={<span>📜</span>} className="w-full text-xs sm:text-sm">
              ข้อตกลง ToS
            </Button>
          </a>
        </motion.div>

        <div className="mt-6 flex flex-wrap justify-center items-center gap-2 text-xs font-cute text-pastel-text-main">
          <span className="px-3 py-1 bg-white/90 rounded-full border border-pastel-pink-200 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm hover:border-pastel-pink-300 transition-all duration-200 select-none">
            🌸 จิบิ SCALE 01 (ตัวหด)
          </span>
          <span className="px-3 py-1 bg-white/90 rounded-full border border-pastel-blue-200 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm hover:border-pastel-blue-300 transition-all duration-200 select-none">
            🎨 จิบิ SCALE 02 (ตัวใหญ่)
          </span>
          <span className="px-3 py-1 bg-white/90 rounded-full border border-pastel-yellow-200 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm hover:border-pastel-yellow-300 transition-all duration-200 select-none">
            ⚡ Rush Order (Scale 01)
          </span>
          <span className="px-3 py-1 bg-white/90 rounded-full border border-pastel-lavender-200 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm hover:border-pastel-lavender-300 transition-all duration-200 select-none">
            💖 แก้งานได้จนพอใจในบรีฟ
          </span>
        </div>
      </section>

      {/* ============================================================ */}
      {/* WORKS PREVIEW */}
      {/* ============================================================ */}
      <section className="py-12 bg-pastel-pink-50/50 border-t-2 border-pastel-pink-200/60 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-cute font-bold px-3 py-0.5 rounded-full bg-pastel-pink-200 text-pastel-text-main">
                ARTWORKS PREVIEW
              </span>
              <h2 className="font-heading font-extrabold text-2xl md:text-3xl text-pastel-text-main mt-1">
                ตัวอย่างผลงานล่าสุด 🎨
              </h2>
              <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-0.5 leading-relaxed">
                คลิกเพื่อชมผลงานขนาดเต็ม หรือเข้าชมแกลเลอรีทั้งหมด
              </p>
            </div>

            <Link to="/gallery">
              <Button variant="pink-accent" size="md" icon={<span>🖼️</span>}>
                ดูแกลเลอรีทั้งหมด ({gallery.length} ชิ้น)
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {previewArtworks.map((art) => (
              <Link to="/gallery" key={art.id} className="block group">
                <Card
                  interactive={true}
                  className="border-2 border-pastel-pink-200 p-4 h-full flex flex-col justify-between overflow-hidden"
                >
                  <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white mb-3 border border-pastel-pink-100 shadow-inner-soft flex items-center justify-center">
                    <img
                      src={art.imageUrl}
                      alt={art.title}
                      width={400}
                      height={400}
                      loading="lazy"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-xs font-cute font-bold bg-white/95 text-pastel-text-main shadow-xs border border-pastel-pink-200">
                      {art.categoryLabel}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-heading font-bold text-base text-pastel-text-main group-hover:text-pastel-pink-600 transition-colors truncate">
                      {art.title}
                    </h3>
                    <p className="font-body text-xs text-pastel-text-muted mt-0.5 line-clamp-1">
                      {art.description}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* STYLES & SCALES COMPARISON */}
      {/* ============================================================ */}
      <section className="py-12 bg-white/60 border-y-2 border-pastel-pink-200/60 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <RibbonHeader
            title="สไตล์งานหลัก / CHIBI SCALES"
            subtitle="เลือกสเกลงานที่ตรงกับความชอบและการใช้งานของคุณได้เลยค่ะ"
            badge="OUR STYLES"
            variant="scallop-badge"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mt-8">
            {/* Scale 01 Card */}
            <Card
              showWashi={true}
              washiColor="pink"
              cornerSticker="heart"
              className="border-2 border-pastel-pink-300 flex flex-col justify-between"
            >
              <DessertSticker
                name="cream-puff"
                size="sm"
                rotate={-10}
                interactive
                speech="จิบิตัวหดน่ารักปุ๊กปิ๊ก ♡"
                className="absolute -top-5 -left-2 sm:-left-4 z-10"
              />
              <div>
                <div className="flex items-center justify-between mb-3 gap-2">
                  <span className="text-xs font-cute font-bold px-3 py-0.5 rounded-full bg-pastel-pink-200 text-pastel-text-main border border-pastel-pink-300">
                    SCALE 01
                  </span>
                  <span className="text-xs font-cute font-bold text-pastel-pink-700 bg-pastel-pink-100 px-2.5 py-0.5 rounded-full border border-pastel-pink-200">
                    ⚡ รับงานเร่ง 1–2 วัน
                  </span>
                </div>

                <h3 className="font-heading font-extrabold text-2xl text-pastel-text-main">
                  จิบิตัวหด (Super Deformed Chibi)
                </h3>
                <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-2 leading-relaxed">
                  สัดส่วนตัวป้อม สั้น กะทัดรัด เน้นความกลมมน น่ารักนุบนิบ ลดทอนรายละเอียดให้ดูนุ่มฟู เหมาะสำหรับทำสติกเกอร์ไลน์ ไอคอนโปรไฟล์ หรือของสะสมน่ารักๆ ค่ะ
                </p>

                <div className="my-5 p-5 bg-gradient-to-tr from-pastel-pink-100 via-white to-pastel-cream-100 rounded-2xl border-2 border-dashed border-pastel-pink-300 flex flex-col items-center justify-center text-center group">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-3 border-white shadow-fluffy ring-4 ring-pastel-pink-200/80 mb-3 bg-white transition-transform group-hover:scale-105 duration-300">
                    <img
                      src={settings.scale01ImageUrl || SAMPLE_ART_1}
                      alt="สัดส่วนจิบิตัวหด SCALE 01"
                      width={112}
                      height={112}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = SAMPLE_ART_1;
                      }}
                    />
                  </div>
                  <span className="text-xs font-cute font-bold text-pastel-text-main">
                    สัดส่วนจิบิตัวหด SCALE 01
                  </span>
                  <span className="text-xs font-body text-pastel-text-muted mt-0.5">
                    {scale01Rate?.turnaroundTime || 'ระยะเวลาปกติไม่เกิน 1 สัปดาห์หลังถึงคิว'}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-pastel-pink-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-cute text-pastel-text-muted block">ราคาเริ่มต้น</span>
                  <span className="font-heading font-extrabold text-xl text-pastel-pink-600">
                    {(scale01Rate?.personalPrice ?? 250).toLocaleString()} ฿
                  </span>
                </div>
                <Link to="/rates">
                  <Button variant="pink" size="sm">
                    ดูเรทราคา SCALE 01
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Scale 02 Card */}
            <Card
              showWashi={true}
              washiColor="blue"
              cornerSticker="star"
              className="border-2 border-pastel-blue-300 flex flex-col justify-between"
            >
              <DessertSticker
                name="shortcake-slice"
                size="sm"
                rotate={8}
                interactive
                speech="เก็บดีเทลชุดจัดเต็ม ✨"
                className="absolute -top-5 -left-2 sm:-left-4 z-10"
              />
              <div>
                <div className="flex items-center justify-between mb-3 gap-2">
                  <span className="text-xs font-cute font-bold px-3 py-0.5 rounded-full bg-pastel-blue-200 text-pastel-text-main border border-pastel-blue-300">
                    SCALE 02
                  </span>
                  <span className="text-xs font-cute font-bold text-pastel-text-main bg-pastel-blue-100 px-2.5 py-0.5 rounded-full border border-pastel-blue-200">
                    ⏳ ไม่รับงานเร่ง
                  </span>
                </div>

                <h3 className="font-heading font-extrabold text-2xl text-pastel-text-main">
                  จิบิตัวใหญ่ขึ้น (Detailed Chibi)
                </h3>
                <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-2 leading-relaxed">
                  สัดส่วนตัวยาวขึ้น เห็นช่วงแขนขาและท่าทางชัดเจน สามารถเก็บรายละเอียดเสื้อผ้า เครื่องประดับ ลวดลายผ้า และพร็อพประกอบได้เยอะและละเอียดมากขึ้น
                </p>

                <div className="my-5 p-5 bg-gradient-to-tr from-pastel-blue-100 via-white to-pastel-lavender-100 rounded-2xl border-2 border-dashed border-pastel-blue-300 flex flex-col items-center justify-center text-center group">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-3 border-white shadow-fluffy-blue ring-4 ring-pastel-blue-200/80 mb-3 bg-white transition-transform group-hover:scale-105 duration-300">
                    <img
                      src={settings.scale02ImageUrl || SAMPLE_ART_2}
                      alt="สัดส่วนจิบิตัวยาว SCALE 02"
                      width={112}
                      height={112}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = SAMPLE_ART_2;
                      }}
                    />
                  </div>
                  <span className="text-xs font-cute font-bold text-pastel-text-main">
                    สัดส่วนจิบิตัวยาว SCALE 02
                  </span>
                  <span className="text-xs font-body text-pastel-text-muted mt-0.5">
                    {scale02Rate?.turnaroundTime || 'ระยะเวลาตามคิวและเวลาว่าง ทักถามความคืบหน้าได้เสมอ'}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-pastel-blue-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-cute text-pastel-text-muted block">ราคาเริ่มต้น</span>
                  <span className="font-heading font-extrabold text-xl text-pastel-blue-600">
                    {(scale02Rate?.personalPrice ?? 400).toLocaleString()} ฿
                  </span>
                </div>
                <Link to="/rates">
                  <Button variant="blue" size="sm">
                    ดูเรทราคา SCALE 02
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* INTERACTIVE PRICE CALCULATOR EMBEDDED ON HOME */}
      {/* ============================================================ */}
      <section className="py-12 md:py-16 px-4 sm:px-6 max-w-5xl mx-auto">
        <PriceCalculator />
      </section>

      {/* ============================================================ */}
      {/* MANDATORY FULL TERMS OF SERVICE (ToS) SECTION */}
      {/* ============================================================ */}
      <TosSectionView />
    </div>
  );
};
