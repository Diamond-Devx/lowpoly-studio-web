# Auto-Testcase Report — Lowpoly Studio (User & Admin Suites)

- **วันที่ทดสอบ:** 2026-12-04T12:22:52.421Z
- **สภาพแวดล้อมที่ทดสอบ:** `https://lowpoly-studio.lowpoly-studio.workers.dev` (Live Cloudflare Workers)
- **ระยะเวลารวม:** 7.33 วินาที
- **สรุปผลลัพธ์รวม:** **29 / 29 PASS** (0 FAIL)
  - ฝั่งผู้ใช้งานทั่วไป (User & Security Boundary): **22 / 22 PASS**
  - ฝั่งผู้ดูแลระบบ (Admin Back-Office & Allowlist): **7 / 7 PASS**

> **หมายเหตุด้านความปลอดภัย:** รายงานฉบับนี้ปกปิดข้อมูลลับทั้งหมด (API Keys, Session Secrets, รายชื่อบัญชีและ Discord User ID ของผู้ดูแลระบบ) โดยระบบตรวจสอบสิทธิ์แอดมินผ่าน Environment Secrets ฝั่งเซิร์ฟเวอร์เท่านั้น

---

## 1. ผลการทดสอบฝั่งผู้ใช้งานทั่วไป (User & Public Storefront Testcases)

| ID | หมวดหมู่ | รายการทดสอบ | ผลลัพธ์ | เวลา | รายละเอียด |
|---|---|---|---|---:|---|
| `TC-U01` | Storefront Pages | หน้าแรก (Home + Hero 3D) ตอบกลับ HTTP 200 | ✅ PASS | 1442 ms | HTTP 200 |
| `TC-U02` | Storefront Pages | หน้าสินค้าทั้งหมด (รวมคอลเลกชันแบบการ์ดใหญ่) ตอบกลับ HTTP 200 | ✅ PASS | 296 ms | HTTP 200 |
| `TC-U04` | Storefront Pages | หน้าเงื่อนไข & นโยบาย (/legal) ตอบกลับ HTTP 200 | ✅ PASS | 185 ms | HTTP 200 |
| `TC-U05` | Storefront Pages | ไฟล์ robots.txt ตอบกลับ HTTP 200 | ✅ PASS | 17 ms | HTTP 200 |
| `TC-U06` | Storefront Pages | ไฟล์ sitemap.xml ตอบกลับ HTTP 200 | ✅ PASS | 117 ms | HTTP 200 |
| `TC-U01B` | Homepage Showcase Models | หน้าแรก (/) แสดงโมเดล 3D จริงใน Hero, ผลงานล่าสุด และคอลเลกชันแนะนำครบทั้ง 4 ชุด | ✅ PASS | 196 ms | realGlb=true, allCollections=true, showcaseCards=true |
| `TC-U03` | Unified Catalog Redirect | ลิงก์เก่า /collections ต้อง Redirect มายัง /products อัตโนมัติ (ยุบรวมเป็นหน้าสินค้าทั้งหมด) | ✅ PASS | 99 ms | HTTP 307 -> /products |
| `TC-U07` | Catalog & Categories | หน้า /products แสดงหมวดหมู่ Fashion & Aura พร้อมการ์ดคอลเลกชันครบทั้ง 4 ชุดและซ่อนรายการย่อย | ✅ PASS | 211 ms | Fashion=true, Aura=true, bundles=true, countsOK=true, inlineHidden=true |
| `TC-U08` | Collection Detail Page | หน้า /collections/angel-wings-collection แสดงรายละเอียดชุดและลิงก์กดเข้ารายตัวครบทุกสี | ✅ PASS | 211 ms | HTTP 200, linksToIndividualItems=true |
| `TC-U08B` | Experimental Live Chat | ปุ่มแชทลูกค้าหน้าเว็บ (Beta) แสดงผลและ /api/chat รองรับการส่ง-อ่านข้อความ | ✅ PASS | 162 ms | widgetRendered=true, validationGuard=400 |
| `TC-U09` | Product Detail, 3D & Video | หน้า Angel Wings — Red โหลดผ่าน (200), มี 3D & FiveM Ped, ซ่อนรูปรวม (G01) และแนบวิดีโอ YouTube (-PIQ5P5DFoM) | ✅ PASS | 227 ms | HTTP 200, 3D+Ped=true, noG01=true, yt=-PIQ5P5DFoM |
| `TC-U10` | Product Detail, 3D & Video | หน้า Holy Aura Halo — Rainbow โหลดผ่าน (200), มี 3D & FiveM Ped, ซ่อนรูปรวม (G01) และแนบวิดีโอ YouTube (QMZg8JerSEs) | ✅ PASS | 217 ms | HTTP 200, 3D+Ped=true, noG01=true, yt=QMZg8JerSEs |
| `TC-U11` | Product Detail, 3D & Video | หน้า Xmas Aura — Snowman โหลดผ่าน (200), มี 3D & FiveM Ped, ซ่อนรูปรวม (G01) และแนบวิดีโอ YouTube (gSUK0Pwl7-c) | ✅ PASS | 305 ms | HTTP 200, 3D+Ped=true, noG01=true, yt=gSUK0Pwl7-c |
| `TC-U12` | Product Detail, 3D & Video | หน้า Zodiac Aura — Aries (ราศีเมษ) โหลดผ่าน (200), มี 3D & FiveM Ped, ซ่อนรูปรวม (G01) และแนบวิดีโอ YouTube (Cqvexh_kHaM) | ✅ PASS | 205 ms | HTTP 200, 3D+Ped=true, noG01=true, yt=Cqvexh_kHaM |
| `TC-U13` | YouTube Channel & CSP | Footer แสดงช่อง YouTube (@lowpolystudio_fivem) และ Header CSP อนุญาต YouTube iframe | ✅ PASS | 174 ms | channelLink=true, cspAllowsYouTube=true |
| `TC-U14` | 3D Assets | โมเดลตัวละคร FiveM จริง (/models/fivem-ped.glb) สมบูรณ์และเป็น glTF 2.0 | ✅ PASS | 75 ms | magic=glTF, v2, size=322.5 KB |
| `TC-U15` | Backend Health | GET /api/health ยืนยันการเชื่อมต่อ Supabase และ Discord OAuth พร้อมใช้งาน | ✅ PASS | 64 ms | supabaseConnected=true, discordOAuthConfigured=true |
| `TC-S01` | Access Control | ผู้ใช้ทั่วไปที่ยังไม่ล็อกอินเข้า /admin, /admin/products, /admin/settings ต้องถูก Redirect ไป /admin/login | ✅ PASS | 249 ms | /admin=307, /products=307, /settings=307 |
| `TC-S02` | Access Control | ผู้ใช้ทั่วไปเรียก /api/admin/categories, /api/admin/upload-url และ /api/admin/chat ต้องถูกปฏิเสธ (401) | ✅ PASS | 293 ms | categories=401, upload-url=401, chat=401 |
| `TC-S03` | Cookie Tampering | คุกกี้ที่ปลอมลายเซ็น (Tampered Cookie) ต้องถูกปฏิเสธทุกจุด | ✅ PASS | 225 ms | isAdmin=false, /admin=307, api=401 |
| `TC-S04` | Allowlist Enforcement | บัญชี Discord ทั่วไป (ไม่อยู่ใน Allowlist) ต้องเข้าหลังบ้านและ Admin API ไม่ได้ | ✅ PASS | 23 ms | isAdmin=false, /admin=307, api=401 |
| `TC-S05` | Session Expiry | เซสชันแอดมินที่หมดอายุ (Expired Token) ต้องถูกปฏิเสธอัตโนมัติ | ✅ PASS | 16 ms | /admin=307 |

---

## 2. ผลการทดสอบฝั่งผู้ดูแลระบบ (Admin Back-Office Testcases)

| ID | หมวดหมู่ | รายการทดสอบ | ผลลัพธ์ | เวลา | รายละเอียด |
|---|---|---|---|---:|---|
| `TC-A01` | Admin Login UI | หน้า /admin/login แสดงปุ่มเข้าสู่ระบบหลังบ้านด้วย Discord ครบถ้วน | ✅ PASS | 96 ms | HTTP 200, discordLoginUI=true |
| `TC-A02.1` | Authorized Admin (ID) | บัญชีแอดมินที่กำหนดผ่าน ID (รายการที่ #1 — ปกปิดค่า) เข้าถึง /admin และ /api/admin/categories ได้ | ✅ PASS | 236 ms | isAdmin=true, /admin=200, categories=2 |
| `TC-A02.2` | Authorized Admin (ID) | บัญชีแอดมินที่กำหนดผ่าน ID (รายการที่ #2 — ปกปิดค่า) เข้าถึง /admin และ /api/admin/categories ได้ | ✅ PASS | 495 ms | isAdmin=true, /admin=200, categories=2 |
| `TC-A03.1` | Authorized Admin (Username) | บัญชีแอดมินที่กำหนดผ่านชื่อผู้ใช้ (รายการที่ #1 — ปกปิดค่า) เข้าถึงหน้าจัดการสินค้าและมีสิทธิ์เขียนข้อมูล | ✅ PASS | 552 ms | isAdmin=true, /admin=200, /admin/products=200, writeAccess=true |
| `TC-A04` | Admin Back-Office Pages | แอดมินเข้าถึงหน้า /admin/products, /admin/bundles, /admin/categories, /admin/chat, /admin/settings ได้ครบ | ✅ PASS | 442 ms | products=200, bundles=200, categories=200, chat=200, settings=200 |
| `TC-A06` | Live Chat E2E | ลูกค้าส่งข้อความผ่าน /api/chat -> แอดมินตอบกลับผ่าน /api/admin/chat -> ลูกค้าเห็นคำตอบ -> ลบแชททดสอบสะอาด | ✅ PASS | 467 ms | send=200, reply=200, customerSawReply=true |
| `TC-A05` | Admin Upload Guard | แอดมินเรียก /api/admin/upload-url ด้วยนามสกุลไฟล์ต้องห้ามต้องถูกบล็อกด้วย 400 (Validation Guard) | ✅ PASS | 27 ms | HTTP 400 (rejects unsafe extension) |

---

## 3. สิ่งที่ตรวจสอบและอัปเดตในรอบนี้ (Changelog & Audit Findings)

1. **ตรวจสอบไฟล์จาก Google Drive (`# Lowpoly - Auras.zip`, 35,873,607 bytes) ครบทั้ง 4 คอลเลกชัน**
   - `LOWPOLY_F_ANGELWINGS_COLLECTION`: 10 รายการ (10 `.glb` + รูปเดี่ยว 01 + รูปรวม G01 + แพ็กรวม Bundle)
   - `LOWPOLY_F_HOLY_COLLECTION`: 10 รายการ (10 `.glb` + รูปเดี่ยว 01 + รูปรวม G01 + แพ็กรวม Bundle)
   - `LOWPOLY_A_XMAS_COLLECTION`: 5 รายการ (5 `.glb` + รูปเดี่ยว 01 + รูปรวม G01 + แพ็กรวม Bundle)
   - `LOWPOLY_A_ZODIAC_COLLECTION`: **อัปเดตเพิ่มครบทั้ง 12 ราศีแยกชิ้น** (`Aries`–`Pisces`, ตัดครอปรูปเดี่ยว 01 ครบ 12 ใบ + รูปรวม G01 + แพ็กรวม Bundle `zodiac-aura-collection`) — รวมสินค้าครบทั้ง 37 ชิ้นจากไฟล์ต้นฉบับ (ตรวจสอบลิงก์ไฟล์ .glb และรูปภาพใน Supabase Storage ผ่าน HTTP 200 ครบ 100%)
2. **ล็อกตำแหน่งจุดติด FiveM อัตโนมัติ + รองรับอนิเมชัน 3D**
   - `Angel Wings`: ล็อกตำแหน่งแผ่นหลัง (`SKEL_Spine3 · Bone 24818`) + หันกล้องด้านหลัง 3/4 อัตโนมัติ + อนิเมชันกระพือปีก
   - `Holy Aura`: ล็อกตำแหน่งศีรษะ (`SKEL_Head · Bone 31086`) + อนิเมชันหมุนวงแหวนออร่า
   - `Xmas Aura`: ล็อกตำแหน่งรอบตัว (`SKEL_ROOT · Bone 0`) + อนิเมชันหมุน Orbit รอบตัวละคร
   - รองรับการเล่น glTF Animation จริงจาก Blender (`THREE.AnimationMixer` และ `<model-viewer autoplay>`) ทันทีเมื่อนำไฟล์ `.blend` มาแปลงเป็น `.glb`
3. **เพิ่มช่อง YouTube (`@lowpolystudio_fivem`) และแนบคลิปเฉพาะสินค้าที่ชื่อตรงเท่านั้น**
   - เพิ่มลิงก์ช่อง YouTube ใน Footer, Community Banner, และหน้าตั้งค่าแอดมิน (`/admin/settings`)
   - ผนวกคลิป 4 คลิปจากช่องทางการเข้ากับสินค้าและคอลเลกชันที่ตรงชื่อเท่านั้น (เปิดดูได้ทั้งในหน้ารายละเอียดสินค้า, Quick-View Modal และหน้าคอลเลกชัน) พร้อมเพิ่ม CSP `frame-src` รองรับ `youtube-nocookie.com`
4. **ปรับหน้า `/collections` และ `/products` ตามการตั้งค่าจริงที่ตรวจสอบผ่าน AGY Control**
   - **ตรวจพบ #1:** เมื่อแอดมินปิดเผยแพร่สินค้ารายชิ้น (37 ตัว) เพื่อไม่ให้รกหน้า `/products` ส่งผลให้ Supabase RLS กรองสินค้าลูกออกจาก Bundle ทำให้การ์ดบน `/collections` แสดง `0 รายการในชุด` และหน้า `/products` เห็นแค่ `Zodiac Aura Collection (12 Signs)` ตัวเดียว
   - **แก้ไข #1:** ปรับ `getBundles()` / `getBundleBySlug()` และ `getProductBySlug()` ฝั่งเซิร์ฟเวอร์ให้ดึงสินค้าย่อยของ Bundle ที่เผยแพร่ (`is_published = true`) ได้อย่างปลอดภัย แม้สินค้ารายชิ้นจะตั้งเป็น Draft ไว้บน `/products` ก็ยังแสดงจำนวนชิ้นจริง (`10/10/5/12 รายการในชุด`) และคลิกเข้าไปดูรายตัวได้ 100%
   - **ตรวจพบ #2:** หน้า `/collections` เดิมแสดงรายการสินค้าย่อยยาวเหยียดในการ์ดเลย และยังไม่มีหน้ารายละเอียดคอลเลกชันแยก
   - **แก้ไข #2:** ซ่อนรายการสินค้าย่อยออกจากการ์ดบนหน้า `/collections` ให้คลีนและกะทัดรัด พร้อมสร้างหน้า `/collections/[slug]` สำหรับดูรายละเอียดเต็ม, คลิป YouTube และตารางสินค้าภายในชุดที่กดเข้ารายตัว (`/products/[slug]`) ได้ทันที
   - **ตรวจพบ #3:** หน้า `/products` เดิมไม่แสดงการ์ดคอลเลกชันจากตาราง `bundles` (เห็นเฉพาะ `Zodiac Aura Collection` ที่บังเอิญมีแถวใน `products`)
   - **แก้ไข #3:** รวมคอลเลกชันที่เผยแพร่ทั้ง 4 ชุดเข้าในหน้า `/products` (พร้อมหมวดกรอง `คอลเลกชัน` และตัดรายการซ้ำอัตโนมัติ) ทำให้หน้าสินค้าทั้งหมดเห็นครบทั้ง 4 คอลเลกชันและคลิกเข้าดูข้างในได้ทันที
   - **ตรวจพบ #4:** แคชหน้าสถิต (`revalidate = 60`) บน Cloudflare Workers ไม่มี R2 cache ทำให้หลังบ้านแก้ข้อมูลแล้วหน้าเว็บจริงยังติดของเก่า
   - **แก้ไข #4:** เปลี่ยนหน้าหน้าร้านค้าหลักทั้งหมดเป็น Real-Time Dynamic SSR (`force-dynamic` + `no-store`) อัปเดตทันทีหลังบันทึกจากหลังบ้าน
5. **ยุบรวมคอลเลกชันเข้าหน้าสินค้าทั้งหมด (การ์ดใหญ่ 2 คอลัมน์) + หมวดหมู่ Dynamic (`ทั้งหมด / Fashion / Aura`) + ระบบแชททดลอง + แปลภาษา TH / EN / RU ครบ**
   - ยุบเมนู `คอลเลกชัน` ออกจาก Navbar/Footer เหลือหน้า `สินค้าทั้งหมด` เพียงหน้าเดียว (`/collections` Redirect ไป `/products` อัตโนมัติ, `/collections/[slug]` เปิดดูรายละเอียดชุดและคลิกเข้ารายตัวได้เหมือนเดิม)
   - ปรับการ์ดหน้า `/products` เป็นการ์ดใหญ่ 2 คอลัมน์แบบ Widescreen 16:9 อ่านง่าย พร้อมหมวดหมู่ดึงตรงจากฐานข้อมูล (`Fashion`, `Aura`) ที่แอดมินเพิ่ม/แก้ไข/เรียงลำดับได้จาก `/admin/categories`
   - เพิ่มระบบแชทลูกค้าหน้าเว็บเวอร์ชันทดลอง (`LiveChatWidget` + `/api/chat`) พร้อมกล่องข้อความตอบกลับฝั่งแอดมิน (`/admin/chat` + `/api/admin/chat` ที่ล็อกสิทธิ์แอดมิน)
   - อัปเดตคำแปลภาษาอังกฤษ (`ENG`) และรัสเซีย (`RU`) ครบทุกฟีเจอร์ใหม่ (Collection, Aura, YouTube, FiveM Ped Locked Slot, Live Chat และคำอธิบายคอลเลกชัน/สินค้าทั้ง 4 ชุด)
6. **ผลการรัน Auto-Testcase รอบล่าสุด**
   - ไม่พบข้อผิดพลาด — ผ่านครบทุกเคสทั้งฝั่ง User และ Admin 100%
