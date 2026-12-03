import React from 'react';
import { RibbonHeader } from '../components/decor/RibbonHeader';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { useShopData } from '../lib/useShopData';
import { useToast } from '../components/common/useToast';
import { usePageMeta } from '../lib/usePageMeta';

export const ContactPage: React.FC = () => {
  const { settings } = useShopData();
  const { showToast } = useToast();

  usePageMeta(
    'ติดต่อเรา — safelonize',
    'ช่องทางติดต่อสั่งงานคอมมิชชัน Facebook, Instagram, Line และรายละเอียดการชำระเงินของ safelonize'
  );

  const handleCopyPhone = async () => {
    const phone = settings.phone || '0944734445';
    try {
      await navigator.clipboard.writeText(phone);
      showToast('คัดลอกเบอร์โทรศัพท์/Line ID แล้วค่า ♡', 'heart');
    } catch {
      showToast('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกเบอร์ด้วยตนเองค่ะ', 'error');
    }
  };

  return (
    <div className="py-10 md:py-16 max-w-5xl mx-auto px-4 sm:px-6">
      <RibbonHeader
        title="ช่องทางการติดต่อ / CONTACT US"
        subtitle="สามารถทักหลังไมค์มาสอบถามเรทราคา เช็คคิว หรือส่งบรีฟงานได้ตลอดเวลาเลยนะคะ ♡"
        badge="TALK TO SAFE"
        variant="heart-plate"
        sticker="cream-buns"
      />

      {/* Main Notice Box */}
      <div className="mb-10 max-w-3xl mx-auto">
        <div className="relative bg-gradient-to-r from-pastel-pink-100 via-pastel-cream-100 to-pastel-blue-100 p-5 rounded-3xl border-2 border-dashed border-pastel-pink-300 text-center shadow-sm">
          <span className="text-3xl block mb-1" aria-hidden="true">💌</span>
          <h3 className="font-heading font-extrabold text-lg text-pastel-text-main">
            &ldquo;ร้านเปิดรับไม่เป็นเวลา และอาจตอบช้า ทักหลังไมค์ถามได้เสมอค่ะ&rdquo;
          </h3>
          <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-1 max-w-xl mx-auto leading-relaxed">
            เนื่องจากคุณเซฟค่อนข้างยุ่งและมีงานหลายสเกล แต่จะตอบกลับทุกคนแน่นอนค่ะ หากรีบใช้งาน แนะนำให้ระบุว่าเป็นงานเร่ง (Rush Order) ได้นะคะ ♡
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {/* Facebook */}
        <Card
          showWashi={true}
          washiColor="blue"
          cornerSticker="sparkle"
          className="border-2 border-pastel-blue-200 text-center flex flex-col justify-between"
        >
          <div>
            <div className="w-14 h-14 mx-auto rounded-full bg-pastel-blue-100 text-pastel-blue-600 flex items-center justify-center text-2xl mb-3 shadow-xs">
              <span aria-hidden="true">📘</span>
            </div>
            <h4 className="font-heading font-bold text-lg text-pastel-text-main">Facebook</h4>
            <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-1 mb-4 leading-relaxed">
              เพจหลัก safelonize สำหรับทักแชต ส่งบรีฟ และติดตามอัปเดตงาน
            </p>
          </div>
          <a
            href={settings.contactFacebook}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full"
          >
            <Button variant="blue" size="md" className="w-full">
              ส่งข้อความใน Facebook
            </Button>
          </a>
        </Card>

        {/* Instagram */}
        <Card
          showWashi={true}
          washiColor="pink"
          cornerSticker="heart"
          className="border-2 border-pastel-pink-200 text-center flex flex-col justify-between"
        >
          <div>
            <div className="w-14 h-14 mx-auto rounded-full bg-pastel-pink-100 text-pastel-pink-600 flex items-center justify-center text-2xl mb-3 shadow-xs">
              <span aria-hidden="true">📷</span>
            </div>
            <h4 className="font-heading font-bold text-lg text-pastel-text-main">Instagram</h4>
            <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-1 mb-4 leading-relaxed">
              @safelonize ชมผลงานน่ารักๆ ล่าสุด และทัก DM ได้ตลอด
            </p>
          </div>
          <a
            href={settings.contactInstagram}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full"
          >
            <Button variant="pink-accent" size="md" className="w-full">
              เปิด Instagram @safelonize
            </Button>
          </a>
        </Card>

        {/* Line / Phone */}
        <Card
          showWashi={true}
          washiColor="yellow"
          cornerSticker="star"
          className="border-2 border-pastel-yellow-300 text-center flex flex-col justify-between"
        >
          <div>
            <div className="w-14 h-14 mx-auto rounded-full bg-pastel-yellow-100 text-amber-900 flex items-center justify-center text-2xl mb-3 shadow-xs">
              <span aria-hidden="true">💬</span>
            </div>
            <h4 className="font-heading font-bold text-lg text-pastel-text-main">Line / โทรศัพท์</h4>
            <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-1 mb-2 leading-relaxed">
              เพิ่มเพื่อนด้วยหมายเลขโทรศัพท์:
            </p>
            <div className="font-heading font-extrabold text-xl text-amber-900 bg-pastel-yellow-100/90 py-1.5 px-3 rounded-xl border border-pastel-yellow-300 mb-4 inline-block select-all">
              {settings.phone || '0944734445'}
            </div>
          </div>
          <Button variant="yellow" size="md" className="w-full" onClick={handleCopyPhone}>
            คัดลอกเบอร์ติดต่อ
          </Button>
        </Card>
      </div>

      {/* Payment Information Card */}
      <Card
        showWashi={true}
        washiColor="lavender"
        cornerSticker="sparkle"
        className="border-2 border-pastel-lavender-300 max-w-3xl mx-auto bg-gradient-to-br from-white via-pastel-lavender-50/40 to-white"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl" aria-hidden="true">💳</span>
          <div>
            <h4 className="font-heading font-bold text-lg text-pastel-text-main">
              ช่องทางการชำระเงิน (Payment Methods)
            </h4>
            <span className="text-xs font-cute text-pastel-text-muted">
              เลือกมัดจำหรือชำระเต็มจำนวนเพื่อคอนเฟิร์มคิวได้ค่ะ
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-3.5 bg-white rounded-2xl border border-pastel-lavender-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="text-xl" aria-hidden="true">👛</span>
              <div>
                <span className="font-cute font-bold text-sm text-pastel-text-main block">
                  TrueMoney Wallet
                </span>
                <span className="text-xs font-body text-pastel-text-muted">
                  ไม่บวกค่าธรรมเนียมเพิ่มเติม
                </span>
              </div>
            </div>
            <span className="text-xs font-cute font-bold text-emerald-900 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300 shrink-0">
              ไม่มีค่าธรรมเนียม
            </span>
          </div>

          <div className="p-3.5 bg-white rounded-2xl border border-pastel-lavender-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="text-xl" aria-hidden="true">🏦</span>
              <div>
                <span className="font-cute font-bold text-sm text-pastel-text-main block">
                  ธนาคารกรุงไทย
                </span>
                <span className="text-xs font-body text-pastel-text-muted">
                  เลขที่บัญชีจะแจ้งผ่านแชตส่วนตัวเมื่อยืนยันคิว เพื่อความปลอดภัยค่ะ
                </span>
              </div>
            </div>
            <span className="text-xs font-cute font-bold text-pastel-text-main bg-pastel-pink-100 px-2.5 py-1 rounded-full border border-pastel-pink-200 shrink-0">
              แจ้งในแชต
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-pastel-lavender-200 text-xs md:text-sm font-body text-pastel-text-muted leading-relaxed">
          <span className="font-cute font-bold text-pastel-pink-600">♡ โปรดระวังมิจฉาชีพ: </span>
          ทางร้านไม่มีการทักไปขอให้โอนเงินก่อนโดยที่ลูกค้ายังไม่ได้ส่งข้อความสั่งงานเข้ามา และจะแจ้งราคาสุทธิก่อนเริ่มงานเสมอค่ะ
        </div>
      </Card>
    </div>
  );
};
