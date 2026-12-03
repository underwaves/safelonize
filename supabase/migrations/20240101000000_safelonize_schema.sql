-- ====================================================================
-- SAFELONIZE DATABASE SCHEMA & RLS POLICIES
-- Chibi Commission & Creative Services
-- ====================================================================

-- 1. SHOP SETTINGS
CREATE TABLE IF NOT EXISTS public.shop_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_name TEXT NOT NULL DEFAULT 'safelonize',
  owner_nickname TEXT DEFAULT 'เซฟ (Safe)',
  bio TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN_BY_QUEUE' CHECK (status IN ('OPEN', 'CLOSED', 'OPEN_BY_QUEUE')),
  announcement TEXT,
  contact_facebook TEXT,
  contact_instagram TEXT,
  contact_line TEXT,
  phone TEXT,
  payment_methods JSONB DEFAULT '["TrueMoney Wallet (ไม่บวกค่าธรรมเนียม)", "ธนาคารกรุงไทย"]'::jsonb,
  notice_text TEXT DEFAULT 'การจ้างงานถือว่าทางนั้นยอมรับข้อตกลง TOS ทั้งหมดแล้ว ♡',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SERVICES
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  scale_name TEXT,
  short_desc TEXT,
  full_desc TEXT,
  starting_price NUMERIC NOT NULL DEFAULT 0,
  is_rush_allowed BOOLEAN DEFAULT FALSE,
  features JSONB DEFAULT '[]'::jsonb,
  active BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. RATES
CREATE TABLE IF NOT EXISTS public.rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  scale_code TEXT NOT NULL,
  scale_title TEXT,
  character_scale_note TEXT,
  personal_price NUMERIC NOT NULL DEFAULT 0,
  commercial_price NUMERIC NOT NULL DEFAULT 0,
  turnaround_time TEXT,
  rush_note TEXT,
  bg_options JSONB DEFAULT '[]'::jsonb,
  details JSONB DEFAULT '[]'::jsonb,
  is_sample_only BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0
);

-- 4. QUEUES
CREATE TABLE IF NOT EXISTS public.queues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_code TEXT NOT NULL,
  client_handle TEXT NOT NULL,
  service_name TEXT NOT NULL,
  scale_type TEXT NOT NULL,
  character_count INT DEFAULT 1,
  current_step TEXT NOT NULL DEFAULT 'WAITING' CHECK (current_step IN ('WAITING', 'SKETCH', 'LINEART', 'COLORING', 'DONE')),
  progress_percent INT DEFAULT 0,
  is_rush BOOLEAN DEFAULT FALSE,
  is_hidden BOOLEAN DEFAULT FALSE,
  public_note TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. REVIEWS
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  service_type TEXT,
  rating INT NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  screenshot_url TEXT,
  is_approved BOOLEAN DEFAULT FALSE,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TERMS OF SERVICE SECTIONS
CREATE TABLE IF NOT EXISTS public.tos_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  title_th TEXT NOT NULL,
  title_en TEXT NOT NULL,
  badge TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INT DEFAULT 0
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.shop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tos_sections ENABLE ROW LEVEL SECURITY;

-- Public can read published data
CREATE POLICY "Public can view shop settings" ON public.shop_settings FOR SELECT USING (true);
CREATE POLICY "Public can view active services" ON public.services FOR SELECT USING (active = true);
CREATE POLICY "Public can view rates" ON public.rates FOR SELECT USING (true);
CREATE POLICY "Public can view non-hidden queues" ON public.queues FOR SELECT USING (is_hidden = false);
CREATE POLICY "Public can view approved reviews" ON public.reviews FOR SELECT USING (is_approved = true AND is_visible = true);
CREATE POLICY "Public can submit reviews" ON public.reviews FOR INSERT WITH CHECK (is_approved = false);
CREATE POLICY "Public can view tos" ON public.tos_sections FOR SELECT USING (true);

-- Authenticated Admin can perform all operations
CREATE POLICY "Admins have full access to settings" ON public.shop_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to services" ON public.services FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to rates" ON public.rates FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to queues" ON public.queues FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to reviews" ON public.reviews FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to tos" ON public.tos_sections FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ====================================================================
-- SEED DATA
-- ====================================================================

INSERT INTO public.shop_settings (
  shop_name, owner_nickname, bio, status, announcement, 
  contact_facebook, contact_instagram, contact_line, phone, 
  notice_text
) VALUES (
  'safelonize',
  'เซฟ (Safe)',
  'เซฟรับวาดรูป ทำฟอร์ม แต่งแอคเคาท์ etc. สไตล์จิบิน่ารักพาสเทล ♡ เปิดรับไม่เป็นเวลา ทักหลังไมค์สอบถามได้เสมอค่ะ (อาจตอบช้าเพราะค่อนข้างยุ่ง แต่ตอบทุกคนแน่นอนค่า)',
  'OPEN_BY_QUEUE',
  '🌸 เปิดรับคิวรอบปัจจุบันแล้วค่า! รับทั้ง SCALE 01 และ SCALE 02 ตรวจสอบเรทราคาและส่งบรีฟได้เลยนะคะ',
  'https://www.facebook.com/share/19wX6Wk2oZ/',
  'https://www.instagram.com/safelonize?vrfl=dGJoOHFncHJ6cnE4',
  '0944734445',
  '0944734445',
  'การจ้างงานถือว่าทางนั้นยอมรับข้อตกลง TOS ทั้งหมดแล้ว ♡'
) ON CONFLICT DO NOTHING;

-- Seed TOS Sections (Exact verbatim text)
INSERT INTO public.tos_sections (key, title_th, title_en, badge, items, sort_order) VALUES
(
  'general',
  'GENERAL TERMS — ข้อตกลงทั่วไป',
  'General Terms',
  'สำคัญ',
  '["1. การจ้างงานถือว่าทางนั้นยอมรับข้อตกลง TOS ทั้งหมดแล้ว", "2. ทางเราขอสงวนสิทธิ์ปฏิเสธงานที่เกินขอบเขตความสามารถหรือไม่สะดวกรับค่ะ", "3. การสอบถามราคาและส่งบรีฟเพื่อประเมิน ยังไม่ถือเป็นการยืนยันคิวและไม่มีค่าใช้จ่าย", "4. คิวจะเรียงตามลำดับการโอนเงิน (มัดจำหรือเต็มจำนวน)", "5. หากมีเงื่อนไขนอกเหนือจากนี้ สามารถพูดคุยตกลงกันเป็นกรณีไปได้ค่ะ"]'::jsonb,
  1
),
(
  'usage',
  'PERSONAL & COMMERCIAL USE — การใช้งานส่วนตัวและเชิงพาณิชย์',
  'Personal & Commercial Use',
  'เรท ×2',
  '["1. ราคาปกติเป็นราคาสำหรับใช้งานส่วนตัว (Personal Use)", "2. งานเชิงพาณิชย์คิดราคา ×2 จากราคาปกติ กรุณาแจ้งก่อนเริ่มงาน", "3. ตัวอย่างงานเชิงพาณิชย์: ผลิตสินค้าเพื่อจำหน่าย / ใช้ประกอบธุรกิจหรือบริการที่สร้างรายได้ / ใช้ประชาสัมพันธ์หรือโฆษณา / ใช้ในกิจกรรมที่ก่อให้เกิดผลประโยชน์ทางการค้า", "4. หากไม่แน่ใจว่างานของทางนั้นเข้าข่ายเชิงพาณิชย์หรือไม่ สามารถสอบถามได้เลยค่ะ", "5. หากต้องการเปลี่ยนจาก Personal เป็น Commercial ภายหลัง สามารถติดต่อเพื่อชำระส่วนต่างได้ค่ะ"]'::jsonb,
  2
),
(
  'copyright',
  'COPYRIGHT & IMAGE USAGE — ลิขสิทธิ์และการใช้งาน',
  'Copyright & Usage',
  NULL,
  '["1. ลิขสิทธิ์ผลงานยังคงเป็นของทางผู้วาด ทางนั้นได้รับสิทธิ์ใช้งานตามข้อตกลงเท่านั้น", "2. สามารถนำภาพไปใช้เป็นโปรไฟล์หรือเผยแพร่บนโซเชียลมีเดียส่วนตัวได้ตามปกติ", "3. ห้ามแอบอ้างว่าเป็นผู้วาดหรือเจ้าของผลงาน", "4. ห้ามดัดแปลง วาดทับ หรือนำผลงานไปใช้ในรูปแบบอื่นโดยไม่ได้รับอนุญาต"]'::jsonb,
  3
),
(
  'rights',
  'ARTIST''S RIGHTS — สิทธิ์ของทางผู้วาด',
  'Artist''s Rights',
  NULL,
  '["1. ทางเราขอสงวนสิทธิ์ปฏิเสธบรีฟที่เราคิดว่าอาจจะทำไม่ไหวนะคะ", "2. อาจมีการลดทอนรายละเอียดเสื้อผ้า เครื่องประดับ หรือองค์ประกอบบางส่วนให้เหมาะกับสเกล โดยจะพยายามรักษาเอกลักษณ์ของตัวละครไว้ค่ะ"]'::jsonb,
  4
),
(
  'period',
  'WORKING PERIOD — ระยะเวลาและงานเร่ง',
  'Working Period & Rush Order',
  'เช็คสเกล',
  '["• SCALE 01 — จิบิตัวหด: ปกติไม่เกิน 1 สัปดาห์ต่องานหลังถึงคิว อาจเปลี่ยนแปลงตามจำนวนคิวและธุระส่วนตัวค่ะ", "• SCALE 02 — จิบิตัวใหญ่ขึ้น: ระยะเวลาไม่แน่นอน ขึ้นอยู่กับคิวและเวลาว่าง สามารถทักมาสอบถามความคืบหน้าได้เสมอค่ะ", "• RUSH ORDER: รับพิจารณาเฉพาะ SCALE 01 / ระยะเวลาประมาณ 1–2 วัน / ค่าบริการเริ่มต้น +20 บาท สูงสุดอาจถึง 2–3 เท่าของราคาปกติ / กรุณาแจ้งก่อนเริ่มงาน และขึ้นอยู่กับความพร้อมของทางเราค่ะ"]'::jsonb,
  5
),
(
  'payment',
  'PAYMENT — การชำระเงิน',
  'Payment Options',
  NULL,
  '["1. สามารถเลือกมัดจำหรือชำระเต็มจำนวนได้ ทั้งสองแบบใช้คอนเฟิร์มคิวได้ค่ะ", "2. กรุณาส่งหลักฐานสลิปการโอนเงินทุกครั้ง", "3. ทางเราจะแจ้งราคาสุทธิก่อนเริ่มงาน หากมีค่าใช้จ่ายเพิ่มเติมจะแจ้งให้ทราบก่อนเสมอ", "ช่องทางชำระเงิน: TrueMoney Wallet (ไม่บวกค่าธรรมเนียม) / ธนาคารกรุงไทย (ทางร้านจะแจ้งเลขที่บัญชีผ่านแชตตอนยืนยันคิวเพื่อความปลอดภัย)"]'::jsonb,
  6
),
(
  'revision',
  'REVISION & MODIFICATION — การแก้ไขงาน',
  'Revision & Modification',
  'แก้ได้จนพอใจ',
  '["1. ทางนั้นสามารถแจ้งแก้ไขงานได้จนกว่าจะพอใจโดยไม่จำกัดจำนวนครั้ง ทั้งนี้ การแก้ไขจะต้องอยู่ภายในขอบเขตของบรีฟและคอนเซปต์เดิมที่ตกลงกันไว้ ไม่รวมถึงการเปลี่ยนคอนเซปต์ใหม่ทั้งหมด หรือการปรับเปลี่ยนรายละเอียดหลักของงาน ซึ่งทางเราอาจพิจารณาค่าใช้จ่ายเพิ่มเติมตามความเหมาะสมค่ะ", "2. หากเป็นความผิดพลาดจากทางเรา จะแก้ไขให้ฟรี", "3. หากเป็นการเปลี่ยนรายละเอียดตามความต้องการเพิ่มเติมของทางนั้น อาจมีค่าใช้จ่ายตามความยากง่าย", "4. การเปลี่ยนบรีฟหรือองค์ประกอบหลักหลังเริ่มงาน อาจต้องประเมินราคาและเวลาใหม่ค่ะ"]'::jsonb,
  7
),
(
  'cancellation',
  'CANCELLATION & REFUND — การยกเลิกและคืนเงิน',
  'Cancellation & Refund',
  NULL,
  '["1. หากต้องการยกเลิกงาน สามารถทักมาพูดคุยกับทางเราได้ค่ะ", "2. หากทางเราไม่สามารถทำงานต่อได้ จะขอยกเลิกและคืนเงินเต็มจำนวน", "3. หากทางนั้นต้องการยกเลิกด้วยเหตุผลส่วนตัว จะพิจารณาตามขั้นตอนงานและค่าใช้จ่ายที่เกิดขึ้นแล้ว", "4. หากยังไม่ได้เริ่มงาน สามารถยกเลิกได้โดยไม่มีค่าใช้จ่ายค่ะ"]'::jsonb,
  8
),
(
  'dodont',
  'DO & DON''T — แนวงานที่รับและไม่รับ',
  'Do & Don''t',
  'แนวงาน',
  '["CAN (รับ): Original Character (OC) / Fanart / OC × Canon / HL / BL / GL / ตัวละครจากเกมและอนิเมะ / งานอื่น ๆ สามารถสอบถามได้ค่ะ", "CAN''T (ไม่รับ): หุ่นยนต์ / ตัวละครสูงอายุ / Furry (?) / งานรายละเอียดซับซ้อนเกินขอบเขตของสเกล"]'::jsonb,
  9
),
(
  'how_to_brief',
  'HOW TO BRIEF — วิธีการส่งบรีฟงาน',
  'How to Brief',
  'คัดลอกได้',
  '["- สเกลงานที่ต้องการ : SCALE 01 / SCALE 02", "- จำนวนตัวละคร : ต้องการให้มีตัวละครกี่คน", "- ข้อมูลตัวละคร : คาร์ ลักษณะเด่น ความสัมพันธ์ และรายละเอียดอื่น ๆ", "- Reference : ภาพอ้างอิงตัวละคร ชุด เครื่องประดับ หรือรายละเอียดเฉพาะต่าง ๆ", "- Background : หากต้องการเพิ่มพื้นหลังใน SCALE 01 กรุณาระบุรายละเอียดที่ต้องการ", "- Mood & Tone : โทนสี มู้ดโดยรวมของภาพ เช่น น่ารัก กลางคืน เป็นต้น", "- ประเภทการใช้งาน : Personal Use / Commercial Use", "- ช่องทางรับงาน : Google Drive / Gmail", "อื่น ๆ สามารถแปะได้เช่นกันค่า"]'::jsonb,
  10
)
ON CONFLICT (key) DO NOTHING;
