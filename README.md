# safelonize ♡ Chibi Commission & Creative Services

เว็บไซต์หลักของร้านคอมมิชชัน **safelonize** โดยคุณเซฟ (Safe) สำหรับแสดงผลงาน แจ้งเรทราคา ประเมินราคาเบื้องต้น ติดตามคิวงาน อ่านข้อตกลงการจ้างงาน (Terms of Service) และรับรีวิวลูกค้า พร้อมระบบหลังบ้านสำหรับผู้ดูแลร้าน

---

## สถาปัตยกรรมและ Data Path ที่ใช้งานจริง

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion
- **Backend / API / Hosting**: **Cloudflare Workers (`src/worker.ts`) + Cloudflare KV (`SAFELONIZE_KV`) + Workers Static Assets (`dist/`)**
  - `GET /api/data`: ส่งข้อมูลสาธารณะ (กรองเฉพาะรีวิวที่ `isApproved === true && isVisible === true` และตัดคิวที่ `isHidden === true` ออกฝั่ง server)
  - `GET /api/admin/session`, `GET /api/admin/data`, `POST /api/admin/login`, `POST /api/admin/logout`, `POST /api/admin/save`, `POST /api/admin/reset`: ตรวจสอบ session cookie แบบ `HttpOnly` ที่ลงนาม HMAC-SHA256 ฝั่ง server และตรวจสอบสิทธิ์ก่อนอ่านข้อมูลซ่อนหรือแก้ข้อมูลทุกครั้ง
  - `POST /api/reviews/submit`: รับรีวิวจากหน้าเว็บ พร้อม rate limit, ตรวจความถูกต้องและขนาด payload, สร้าง `id` ฝั่ง server และบังคับ `isApproved: false`
- **Client Cache (`src/lib/supabase.ts` -> `dataStore`)**: ใช้ `localStorage` เป็น read-only offline fallback เมื่อเชื่อมต่อเซิร์ฟเวอร์ไม่ได้เท่านั้น (ไม่ได้ใช้เป็นตัวตัดสินสิทธิ์แอดมิน และการบันทึกที่เซิร์ฟเวอร์ล้มเหลวจะแจ้งข้อผิดพลาดโดยตรง)
- **Supabase (`src/lib/supabase.ts`, `supabase/migrations/`)**: ปัจจุบันเป็น schema/client เสริมที่ **ยังไม่ได้ถูกเรียกใช้งานใน data path หลัก** ของแอปพลิเคชัน

> **หมายเหตุภาพตกแต่ง**: ไฟล์ภาพมาสคอตเริ่มต้นอยู่ที่ `/public/decor/avatar.svg` (และภาพ `public/avatar.jpg` สำหรับ Open Graph preview) เจ้าของร้านสามารถอัปโหลดเปลี่ยนรูปโปรไฟล์และตัวอย่างสเกลงานได้จากหน้าหลังบ้าน

---

## การตั้งค่า Secrets บน Cloudflare Workers (จำเป็นสำหรับ Admin)

ระบบหลังบ้านจะ **ไม่อนุญาตให้เข้าสู่ระบบ** หากยังไม่ได้ตั้งค่า Cloudflare Worker Secrets ต่อไปนี้ (ไม่มีรหัสผ่านเริ่มต้นฝังในโค้ด):

1. ตั้งค่า Secret สำหรับลงนาม Session Cookie (สตริงสุ่มยาว >= 32 ตัวอักษร):
   ```bash
   npx wrangler secret put SESSION_SECRET
   ```
2. ตั้งค่ารหัสผ่านผู้ดูแลระบบ (เลือกแบบ Hash แนะนำ หรือ plain secret ผ่าน Secrets Store ของ Cloudflare):
   ```bash
   # แนะนำ: ใช้ PBKDF2-SHA256 hash รูปแบบ pbkdf2_sha256$<iterations>$<base64url_salt>$<base64url_hash>
   npx wrangler secret put ADMIN_PASSWORD_HASH

   # หรือกำหนดผ่าน Worker secret (เปรียบเทียบด้วย SHA-256 constant-time ฝั่ง Worker)
   npx wrangler secret put ADMIN_PASSWORD
   ```
3. สำหรับรันทดสอบกับ Worker บนเครื่อง (`wrangler dev`) สามารถสร้างไฟล์ `.dev.vars` (อยู่ใน `.gitignore` แล้ว) เพื่อกำหนด `SESSION_SECRET` และ `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH` เฉพาะเครื่องของคุณได้

---

## คำสั่งพัฒนาและตรวจสอบ

```bash
# ติดตั้ง dependencies
npm install

# รัน frontend dev server
npm run dev

# รัน Cloudflare Worker + Assets ในเครื่อง (หลัง build)
npm run build
npx wrangler dev

# ตรวจสอบ lint (oxlint)
npm run lint

# ทดสอบ unit/integration ด้วย Vitest
npm test

# สร้างไฟล์ production build
npm run build
```
