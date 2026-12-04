# Changelog

## [v1.1.3] - 2026-12-04
### Added
- **ล็อกตำแหน่งติดตัวละคร FiveM อัตโนมัติ & รองรับอนิเมชัน 3D**:
  - ล็อกตำแหน่งกระดูกตามไฟล์จริงโดยอัตโนมัติ: `Angel Wings` ล็อกแผ่นหลัง (`SKEL_Spine3 · Bone 24818`) พร้อมเปิดมุมกล้องด้านหลัง 3/4, `Holy Aura` ล็อกศีรษะ (`SKEL_Head · Bone 31086`), และ `Xmas Aura` / `Zodiac Aura` ล็อกรอบตัวละคร (`SKEL_ROOT · Bone 0`)
  - รองรับการเล่นอนิเมชัน glTF จริงจาก Blender (`THREE.AnimationMixer` และ `<model-viewer autoplay>`) พร้อมอนิเมชันพรีวิวอัตโนมัติ (กระพือปีก, หมุนวงแหวน, หมุนออร่ารอบตัว) และปุ่มเล่น/หยุดชั่วคราว
- **เชื่อมต่อช่อง YouTube ทางการ (`@lowpolystudio_fivem`) & วิดีโอพรีวิวรายสินค้า**:
  - เพิ่มลิงก์ช่อง YouTube ใน Footer, Community Banner และหน้าตั้งค่าแอดมิน (`/admin/settings`)
  - ผนวกคลิปตัวอย่างจริงจากช่อง YouTube เฉพาะสินค้าและคอลเลกชันที่ชื่อตรงกัน พร้อมอัปเดต Security Header CSP (`frame-src`) รองรับ `youtube-nocookie.com`
- **หน้ารายละเอียดคอลเลกชัน (`/collections/[slug]`)**:
  - กดเข้าไปดูรายละเอียดชุดเต็ม, สลับดูคลิป YouTube ของชุดนั้นได้ทันที และคลิกเข้าดูสินค้ารายตัว (`/products/[slug]`) ได้ครบทุกชิ้น แม้สินค้ารายชิ้นจะตั้งซ่อนไว้จากหน้าหลักเพื่อความสะอาดตา
- **ระบบแชทลูกค้าหน้าเว็บ (เวอร์ชันทดลอง — Beta)**:
  - เพิ่มปุ่มแชทลอยมุมขวาล่าง (`LiveChatWidget`) สำหรับลูกค้าสอบถามผ่านหน้าเว็บได้ทันที (`/api/chat`)
  - เพิ่มกล่องข้อความตอบกลับลูกค้าฝั่งหลังบ้าน (`/admin/chat` และ `/api/admin/chat`) ที่ล็อกสิทธิ์เฉพาะผู้ดูแลระบบ
- **รองรับภาษาครบ 3 ภาษา (`TH` / `ENG` / `RU`)**:
  - อัปเดตคำแปลภาษาอังกฤษ (`ENG`) และรัสเซีย (`RU`) ครบทุกฟีเจอร์ใหม่ (Collection, Aura, YouTube, FiveM Ped Locked Slot, Live Chat และคำอธิบายสินค้า/คอลเลกชันทั้ง 4 ชุด)

### Changed
- **ยุบรวมหน้าคอลเลกชันเข้ากับหน้าสินค้าทั้งหมด (`/products`) แบบการ์ดใหญ่ 2 คอลัมน์**:
  - รวมเมนูคอลเลกชันเข้าหน้า `สินค้าทั้งหมด` (`/collections` Redirect ไป `/products` อัตโนมัติ) พร้อมปรับการ์ดเป็นแบบใหญ่ Widescreen 16:9 อ่านง่าย
  - ปรับแท็บหมวดหมู่เป็นแบบ Dynamic ดึงตรงจากฐานข้อมูล (`ทั้งหมด`, `Fashion`, `Aura`) ที่แอดมินสามารถเพิ่ม/แก้ไข/เรียงลำดับได้ทันทีจาก `/admin/categories`
- **หน้ารายละเอียดสินค้ารายตัว (`/products/[slug]`)**:
  - นำรูปรวม (`G01`) ออกจากหน้ารายตัว (เหลือเฉพาะรูปเดี่ยว `01`) เนื่องจากแสดงรูปรวมที่หน้าคอลเลกชันแล้ว
  - ครบทั้ง 37 สินค้าจาก 4 คอลเลกชัน (รวม 12 ราศี Zodiac Aura) มีครบทั้ง **โมเดล 3D**, **เทียบตัวละคร FiveM**, **วิดีโอ YouTube** และ **รูปเดี่ยว (01)**
- ปรับหน้าร้านค้าหลักทั้งหมดเป็น Real-Time Dynamic SSR (`force-dynamic` + `no-store`) เพื่อให้อัปเดตบน Cloudflare Workers ทันทีหลังบันทึกจากหลังบ้าน

### Security & Verification
- ตรวจสอบ Zero-Trust Access Control ทุกจุด (`/admin/*`, `/api/admin/categories`, `/api/admin/upload-url`, `/api/admin/chat`) บล็อกผู้ไม่มีสิทธิ์/คุกกี้ปลอม/เซสชันหมดอายุครบ 100%
- ปกปิดข้อมูลลับ คีย์ API และรายชื่อ/ID ผู้ดูแลระบบออกจากซอร์สโค้ดและเอกสารทั้งหมด (เก็บใน Environment Secrets ฝั่งเซิร์ฟเวอร์เท่านั้น)
- รันชุดทดสอบอัตโนมัติฝั่ง User + Admin + Live Chat E2E (`scripts/autotest.js`) บน Cloudflare Workers ผ่าน **28/28 PASS** (บันทึกรายงานใน `AUTOTEST_REPORT.md`)

## [v1.1.2] - 2026-12-04
### Added
- **ระบบเทียบตัวละคร FiveM แบบ 3D (FiveM Character Comparison Viewer)**:
  - นำเข้าโมเดลตัวละคร FiveM ตัวจริง (`public/models/fivem-ped.glb` ขนาด 322 KB, 12,590 triangles) พร้อมคาลิเบรตจุดยึดกระดูก GTA V จริงทั้ง 11 ตำแหน่ง (`SKEL_Head`, `SKEL_Neck_1`, `SKEL_R_Clavicle`, `SKEL_L_Clavicle`, `SKEL_Spine3`, `SKEL_R_Hand`, `SKEL_L_Hand`, `SKEL_Pelvis` และเทียบข้างตัว 1:1)
  - รองรับสลับสัดส่วนชาย/หญิง (`1.82m` / `1.73m`), โหมด Hologram (X-Ray เช็กการจม/ทะลุ), สไลเดอร์ปรับขนาด/ตำแหน่ง/มุมหมุน และคัดลอกโค้ด Lua `AttachEntityToEntity`
  - เชื่อมต่อใช้งานได้จากหน้าแรก (Hero 3D), Quick-View Modal, หน้ารายละเอียดสินค้า และหน้าแก้ไขสินค้าของแอดมิน
- **โหมดแก้ไขสำหรับแอดมิน & ระบบยืนยันตัวตนหลังบ้านผ่าน Discord Allowlist**:
  - รองรับเข้าสู่ระบบหลังบ้าน (`/admin/login`) ผ่าน Discord OAuth พร้อมตรวจสอบสิทธิ์จาก Environment Secrets ฝั่งเซิร์ฟเวอร์ (Edge Middleware + Server Actions + Admin API Routes)
  - เพิ่ม **Storefront Admin Edit Mode** (สวิตช์เปิดโหมดแก้ไขใน Navbar, Floating Admin Dock และปุ่มแก้ไขสินค้า/เพิ่มสินค้า/แก้ไขหน้าแรกจากหน้าเว็บจริง)
  - เพิ่มระบบออก Signed Upload URL ฝั่งเซิร์ฟเวอร์ (`/api/admin/upload-url`, `/api/admin/storage-delete`) สำหรับอัปโหลดไฟล์ `.glb` (สูงสุด 50 MB) และรูปภาพ WebP เข้า Supabase Storage
- เพิ่มชุดทดสอบอัตโนมัติ (`scripts/autotest.js`) และรายงานผลการทดสอบ (`AUTOTEST_REPORT.md`)

## [v1.1.1] - 2026-12-03
### Removed
- นำปุ่มและลิงก์ YouTube ออกจากส่วนท้ายเว็บไซต์ (Footer) เนื่องจากไม่ใช่ช่องทางของร้าน
- นำช่องกรอก YouTube URL ออกจากหน้าจัดการตั้งค่า Admin (`/admin/settings`) รวมถึงลบค่าเริ่มต้นของ YouTube ออกจากไฟล์ตั้งค่า (`site.ts`, `mock.ts`, `site-settings.ts`, `validation.ts`, `seed.sql`)

## [v1.1.0] - 2026-12-02
### Fixed
- แก้ไขระบบค้นหาในหน้า `/products` ไม่ให้ดึงคำจากคำอธิบายสินค้า (Description) มาแสดงเมื่อพิมพ์อักขระสั้นๆ อย่าง `-` หรือ `ก` (Ref: BUG-001)

### Changed
- นำป้ายระบุเพศ (ชาย-หญิง) ออกจากสินค้าประเภท Assets เพื่อให้สอดคล้องกับประเภทสินค้า (Ref: IMP-001)
- เพิ่มข้อมูลเชิงลึกในหน้า "รายละเอียดเต็ม" ให้แตกต่างจากหน้าต่าง Popup อย่างชัดเจน (Ref: IMP-002)

## [v1.0.0] - 2026-12-01
### Added
- เปิดตัวหน้าเว็บ Lowpoly Studio Web Storefront เวอร์ชันแรก
- รองรับระบบเข้าสู่ระบบ/ออกจากระบบผ่าน Discord OAuth
- รองรับหน้าคลังสินค้า (`/products`), คอลเลกชัน (`/collections`), ระบบค้นหา และตัวกรองสินค้า