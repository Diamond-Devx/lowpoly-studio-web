# Auto-Testcase Report — Lowpoly Studio v1.1.2

- **วันที่ทดสอบ:** 2026-12-03T22:14:06.345Z
- **สภาพแวดล้อมที่ทดสอบ:** `https://lowpoly-studio.lowpoly-studio.workers.dev` (Live Cloudflare Workers)
- **ระยะเวลารวม:** 6.84 วินาที
- **สรุปผลลัพธ์:** **22 / 22 PASS** (0 FAIL)

> **หมายเหตุด้านความปลอดภัย:** รายงานฉบับนี้ปกปิดข้อมูลลับทั้งหมด (API Keys, Session Secrets, รายชื่อบัญชีและ Discord User ID ของผู้ดูแลระบบ) โดยระบบตรวจสอบสิทธิ์แอดมินผ่าน Environment Secrets ฝั่งเซิร์ฟเวอร์เท่านั้น

---

## ตารางผลการทดสอบอัตโนมัติ (Automated Testcases)

| ID | หมวดหมู่ | รายการทดสอบ | ผลลัพธ์ | เวลา | รายละเอียด |
|---|---|---|---|---:|---|
| `TC-01` | Public Routes | หน้าแรก (Home + Hero 3D) ตอบกลับ HTTP 200 | ✅ PASS | 1919 ms | HTTP 200 |
| `TC-02` | Public Routes | หน้าคลังสินค้า (/products) ตอบกลับ HTTP 200 | ✅ PASS | 245 ms | HTTP 200 |
| `TC-03` | Public Routes | หน้ารายละเอียดสินค้า Alien ตอบกลับ HTTP 200 | ✅ PASS | 257 ms | HTTP 200 |
| `TC-04` | Public Routes | หน้ารายละเอียดสินค้า Duck ตอบกลับ HTTP 200 | ✅ PASS | 236 ms | HTTP 200 |
| `TC-05` | Public Routes | หน้าคอลเลกชัน (/collections) ตอบกลับ HTTP 200 | ✅ PASS | 154 ms | HTTP 200 |
| `TC-06` | Public Routes | หน้าเงื่อนไข & นโยบาย (/legal) ตอบกลับ HTTP 200 | ✅ PASS | 128 ms | HTTP 200 |
| `TC-07` | Public Routes | หน้าเข้าสู่ระบบแอดมิน (/admin/login) ตอบกลับ HTTP 200 | ✅ PASS | 177 ms | HTTP 200 |
| `TC-08` | Public Routes | ไฟล์ robots.txt ตอบกลับ HTTP 200 | ✅ PASS | 436 ms | HTTP 200 |
| `TC-09` | Public Routes | ไฟล์ sitemap.xml ตอบกลับ HTTP 200 | ✅ PASS | 134 ms | HTTP 200 |
| `TC-10` | 3D Assets | โมเดลตัวละคร FiveM จริง (/models/fivem-ped.glb) สมบูรณ์และเป็น glTF 2.0 | ✅ PASS | 720 ms | magic=glTF, v2, size=322.5 KB |
| `TC-11` | 3D Assets | โมเดลสินค้าตัวอย่าง (/models/Alien.glb & /models/Duck.glb) โหลดได้ปกติ | ✅ PASS | 229 ms | Alien=200, Duck=200 |
| `TC-12` | Backend Health | GET /api/health เชื่อมต่อ Supabase และตั้งค่า Discord OAuth ครบถ้วน | ✅ PASS | 82 ms | supabaseConnected=true, discordOAuthConfigured=true |
| `TC-13` | UI Feature Check | หน้า /admin/login แสดงปุ่มเข้าสู่ระบบหลังบ้านด้วย Discord | ✅ PASS | 144 ms | พบ UI ล็อกอินแอดมินผ่าน Discord |
| `TC-14` | Security Guard | ผู้ที่ยังไม่ล็อกอินเข้า /admin ต้องถูก Redirect ไป /admin/login | ✅ PASS | 16 ms | HTTP 307 -> /admin/login |
| `TC-15` | Security Guard | ผู้ที่ยังไม่ล็อกอินเรียก /api/admin/categories ต้องถูกบล็อก (401) | ✅ PASS | 20 ms | HTTP 401 |
| `TC-16` | Security Guard | ผู้ที่ยังไม่ล็อกอินเรียก /api/admin/upload-url ต้องถูกบล็อก (401) | ✅ PASS | 45 ms | HTTP 401 |
| `TC-17` | Security Guard | คุกกี้ที่ปลอมลายเซ็น (Tampered Cookie) ต้องถูกปฏิเสธทุกจุด | ✅ PASS | 366 ms | isAdmin=false, /admin=307, api=401 |
| `TC-18` | Allowlist Enforcement | บัญชี Discord ทั่วไป (ไม่อยู่ใน Allowlist) ต้องเข้า /admin และ API ไม่ได้ | ✅ PASS | 341 ms | isAdmin=false, /admin=307, api=401 |
| `TC-19` | Session Security | เซสชัน Discord ที่หมดอายุ (Expired Token) ต้องถูกปฏิเสธ | ✅ PASS | 17 ms | /admin=307 |
| `TC-20.1` | Authorized Admin | บัญชีแอดมินที่กำหนดผ่าน ID (รายการที่ #1 — ปกปิดค่า) เข้าถึง /admin และ API ได้ | ✅ PASS | 408 ms | isAdmin=true, /admin=200, categories=7 |
| `TC-20.2` | Authorized Admin | บัญชีแอดมินที่กำหนดผ่าน ID (รายการที่ #2 — ปกปิดค่า) เข้าถึง /admin และ API ได้ | ✅ PASS | 135 ms | isAdmin=true, /admin=200, categories=7 |
| `TC-21.1` | Authorized Admin | บัญชีแอดมินที่กำหนดผ่านชื่อผู้ใช้ (รายการที่ #1 — ปกปิดค่า) เข้าถึง /admin และ API ได้ | ✅ PASS | 623 ms | isAdmin=true, /admin=200, /admin/products=200, writeAccess=true |

---

## สิ่งที่ตรวจพบระหว่างการพัฒนา & การแก้ไข (Findings & Resolutions)

1. **ตัวละคร FiveM 3D Model (`fivem-ped.glb`)**
   - **เดิม:** ใช้โมเดลทรงเรขาคณิตจำลองในโค้ด
   - **แก้ไข:** แปลงไฟล์โมเดล FiveM Ped ตัวจริง (`.ydd.xml` ครบ 4 ชิ้นส่วน: ศีรษะ, ลำตัว/แขน, ช่วงล่าง, เท้า) เป็นไฟล์ `public/models/fivem-ped.glb` ขนาด 322.5 KB (12,590 triangles, ความสูงจริง 1.82m) พร้อมคาลิเบรตจุดยึดกระดูก GTA V จริงทั้ง 11 ตำแหน่ง
2. **แถบ Scrollbar แนวนอนบน Windows ใต้เมนูจุดยึดกระดูก**
   - **ตรวจพบจากการทดสอบหน้าเว็บจริง:** มีแถบ Scrollbar แนวนอนปรากฏใต้แถบปุ่มเลือกจุดติดบน Windows
   - **แก้ไข:** ซ่อน Scrollbar ด้วยคลาส CSS (`[&::-webkit-scrollbar]:hidden [scrollbar-width:none]`) ให้แสดงผลเรียบเนียน
3. **การป้องกันการเข้าถึงหลังบ้านและการเก็บรักษาความลับรายชื่อแอดมิน**
   - **ตรวจพบ & ปรับปรุง:** ย้ายรายชื่อบัญชี/ID แอดมินออกจากซอร์สโค้ดไปเก็บใน Environment Secrets ฝั่งเซิร์ฟเวอร์ (`ADMIN_DISCORD_IDS`, `ADMIN_DISCORD_USERNAMES`) พร้อมทดสอบยืนยันว่าผู้ที่ไม่ได้รับสิทธิ์, คุกกี้ปลอม และเซสชันหมดอายุถูกบล็อกทุกช่องทางทั้ง Middleware, Server Actions และ Admin API
4. **ผลการรัน Auto-Testcase รอบล่าสุด**
   - ไม่พบข้อผิดพลาดเพิ่มเติม — ผ่านครบทุกเคส 100%

---

## การทดสอบ UI บนเบราว์เซอร์จริง (Manual / AGY Control Visual Verification)

- ✅ **หน้าแรก (`/`)**: ปุ่มสลับ `โมเดล 3D ↔ เทียบตัวละคร FiveM` โหลดตัวละคร FiveM ตัวจริงพร้อมพร็อพได้สมบูรณ์
- ✅ **หน้ารายละเอียดสินค้า (`/products/voxel-alien-companion`)**: ทดสอบสลับเพศ (ชาย 1.82m / หญิง 1.73m), ย้ายตำแหน่งจุดติดกระดูก (`SKEL_Head`, `SKEL_R_Clavicle`), เปิดแถบปรับขนาด/ตำแหน่ง/หมุน และตรวจสอบโค้ด Lua `AttachEntityToEntity` ผ่านทุกจุด
- ✅ **หน้าคลังสินค้า (`/products`) & Quick-View Modal**: เปิดพรีวิวโมเดลเป็ดบนตัวละคร FiveM ภายใน Popup Modal ได้ปกติ
- ✅ **หน้าเข้าสู่ระบบแอดมิน (`/admin/login`) & Storefront Edit Mode**: ตรวจสอบการ Redirect เมื่อยังไม่ล็อกอิน และยืนยันว่าเมื่อล็อกอินด้วยบัญชีแอดมินที่ได้รับอนุญาตสามารถเปิดโหมดแก้ไขหน้าเว็บและบันทึกข้อมูลลง Supabase ได้จริง
