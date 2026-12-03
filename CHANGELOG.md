# Changelog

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