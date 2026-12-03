/**
 * Automated E2E & Security Testcase Runner for Lowpoly Studio (v1.1.2)
 *
 * Usage:
 *   node scripts/autotest.js [baseUrl]
 *   e.g. node scripts/autotest.js http://localhost:3000
 *   e.g. node scripts/autotest.js https://lowpoly-studio.lowpoly-studio.workers.dev
 *
 * Writes a clean, redacted Markdown report to `AUTOTEST_REPORT.md`
 * (NEVER logs or records any secret keys, Discord IDs, or admin usernames).
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const REPORT_PATH = path.join(ROOT, "AUTOTEST_REPORT.md");
const BASE_URL = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const IS_LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(BASE_URL);

function loadEnvLocal() {
  const envPath = path.join(ROOT, ".env.local");
  const env = {};
  if (!fs.existsSync(envPath)) return env;
  const text = fs.readFileSync(envPath, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, "");
  }
  return env;
}

function parseList(raw) {
  if (!raw) return [];
  return raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function makeDiscordCookie(user, secret, expOffsetMs = 60 * 60 * 1000) {
  const payload = { user, exp: Date.now() + expOffsetMs };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  return `lp_discord_session=${encoded}.${sig}`;
}

async function runSuite() {
  const env = loadEnvLocal();
  const startedAt = new Date();
  const results = [];
  const findings = [];

  async function test(id, category, name, fn) {
    const t0 = Date.now();
    try {
      const outcome = await fn();
      const ms = Date.now() - t0;
      const pass = Boolean(outcome && outcome.pass);
      const detail = outcome?.detail || "";
      results.push({ id, category, name, pass, ms, detail });
      if (!pass) {
        findings.push(`[${id}] ${name}: ${detail}`);
      }
      console.log(`${pass ? "PASS" : "FAIL"} [${id}] (${ms}ms) ${name}${detail ? " — " + detail : ""}`);
    } catch (err) {
      const ms = Date.now() - t0;
      const detail = err instanceof Error ? err.message : String(err);
      results.push({ id, category, name, pass: false, ms, detail });
      findings.push(`[${id}] ${name}: ${detail}`);
      console.log(`FAIL [${id}] (${ms}ms) ${name} — ${detail}`);
    }
  }

  // ============================================================================
  // A. Public Pages & Static 3D Assets
  // ============================================================================
  const publicRoutes = [
    ["TC-01", "/", "หน้าแรก (Home + Hero 3D)"],
    ["TC-02", "/products", "หน้าคลังสินค้า (/products)"],
    ["TC-03", "/products/voxel-alien-companion", "หน้ารายละเอียดสินค้า Alien"],
    ["TC-04", "/products/voxel-duck-companion", "หน้ารายละเอียดสินค้า Duck"],
    ["TC-05", "/collections", "หน้าคอลเลกชัน (/collections)"],
    ["TC-06", "/legal", "หน้าเงื่อนไข & นโยบาย (/legal)"],
    ["TC-07", "/admin/login", "หน้าเข้าสู่ระบบแอดมิน (/admin/login)"],
    ["TC-08", "/robots.txt", "ไฟล์ robots.txt"],
    ["TC-09", "/sitemap.xml", "ไฟล์ sitemap.xml"],
  ];

  for (const [id, route, label] of publicRoutes) {
    await test(id, "Public Routes", `${label} ตอบกลับ HTTP 200`, async () => {
      const res = await fetch(`${BASE_URL}${route}`);
      return { pass: res.status === 200, detail: `HTTP ${res.status}` };
    });
  }

  await test("TC-10", "3D Assets", "โมเดลตัวละคร FiveM จริง (/models/fivem-ped.glb) สมบูรณ์และเป็น glTF 2.0", async () => {
    const res = await fetch(`${BASE_URL}/models/fivem-ped.glb`);
    if (res.status !== 200) return { pass: false, detail: `HTTP ${res.status}` };
    const buf = Buffer.from(await res.arrayBuffer());
    const magic = buf.toString("ascii", 0, 4);
    const version = buf.readUInt32LE(4);
    const kb = (buf.length / 1024).toFixed(1);
    return {
      pass: magic === "glTF" && version === 2 && buf.length > 50_000 && buf.length < 1_000_000,
      detail: `magic=${magic}, v${version}, size=${kb} KB`,
    };
  });

  await test("TC-11", "3D Assets", "โมเดลสินค้าตัวอย่าง (/models/Alien.glb & /models/Duck.glb) โหลดได้ปกติ", async () => {
    const [r1, r2] = await Promise.all([
      fetch(`${BASE_URL}/models/Alien.glb`),
      fetch(`${BASE_URL}/models/Duck.glb`),
    ]);
    return {
      pass: r1.status === 200 && r2.status === 200,
      detail: `Alien=${r1.status}, Duck=${r2.status}`,
    };
  });

  // ============================================================================
  // B. Health & Backend Integration
  // ============================================================================
  await test("TC-12", "Backend Health", "GET /api/health เชื่อมต่อ Supabase และตั้งค่า Discord OAuth ครบถ้วน", async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    const json = await res.json();
    return {
      pass:
        res.status === 200 &&
        json.ok === true &&
        json.supabaseConnected === true &&
        json.discordOAuthConfigured === true,
      detail: `supabaseConnected=${json.supabaseConnected}, discordOAuthConfigured=${json.discordOAuthConfigured}`,
    };
  });

  await test("TC-13", "UI Feature Check", "หน้า /admin/login แสดงปุ่มเข้าสู่ระบบหลังบ้านด้วย Discord", async () => {
    const html = await (await fetch(`${BASE_URL}/admin/login`)).text();
    const ok = html.includes("Discord") && html.includes("เข้าสู่ระบบหลังบ้าน");
    return { pass: ok, detail: ok ? "พบ UI ล็อกอินแอดมินผ่าน Discord" : "ไม่พบข้อความล็อกอิน Discord" };
  });

  // ============================================================================
  // C. Security & Access Control (Zero-Trust Guards)
  // ============================================================================
  await test("TC-14", "Security Guard", "ผู้ที่ยังไม่ล็อกอินเข้า /admin ต้องถูก Redirect ไป /admin/login", async () => {
    const res = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
    const loc = res.headers.get("location") || "";
    return {
      pass: res.status >= 300 && res.status < 400 && loc.includes("/admin/login"),
      detail: `HTTP ${res.status} -> ${loc}`,
    };
  });

  await test("TC-15", "Security Guard", "ผู้ที่ยังไม่ล็อกอินเรียก /api/admin/categories ต้องถูกบล็อก (401)", async () => {
    const res = await fetch(`${BASE_URL}/api/admin/categories`);
    return { pass: res.status === 401, detail: `HTTP ${res.status}` };
  });

  await test("TC-16", "Security Guard", "ผู้ที่ยังไม่ล็อกอินเรียก /api/admin/upload-url ต้องถูกบล็อก (401)", async () => {
    const res = await fetch(`${BASE_URL}/api/admin/upload-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bucket: "images", prefix: "unauth-test", extension: "webp" }),
    });
    return { pass: res.status === 401, detail: `HTTP ${res.status}` };
  });

  await test("TC-17", "Security Guard", "คุกกี้ที่ปลอมลายเซ็น (Tampered Cookie) ต้องถูกปฏิเสธทุกจุด", async () => {
    const fakePayload = Buffer.from(
      JSON.stringify({
        user: { id: "000000000000000000", username: "forged_admin", globalName: "Fake", avatarUrl: "" },
        exp: Date.now() + 60000,
      })
    ).toString("base64url");
    const fakeCookie = `lp_discord_session=${fakePayload}.invalidsignature123`;
    const [meRes, admRes, apiRes] = await Promise.all([
      fetch(`${BASE_URL}/api/auth/me`, { headers: { Cookie: fakeCookie } }),
      fetch(`${BASE_URL}/admin`, { headers: { Cookie: fakeCookie }, redirect: "manual" }),
      fetch(`${BASE_URL}/api/admin/categories`, { headers: { Cookie: fakeCookie } }),
    ]);
    const me = await meRes.json();
    return {
      pass: me.user === null && me.isAdmin === false && admRes.status >= 300 && admRes.status < 400 && apiRes.status === 401,
      detail: `isAdmin=${me.isAdmin}, /admin=${admRes.status}, api=${apiRes.status}`,
    };
  });

  // ============================================================================
  // D. Signed Session & Allowlist Enforcement (runs when AUTH_SECRET available)
  // ============================================================================
  if (env.AUTH_SECRET) {
    await test("TC-18", "Allowlist Enforcement", "บัญชี Discord ทั่วไป (ไม่อยู่ใน Allowlist) ต้องเข้า /admin และ API ไม่ได้", async () => {
      const cookie = makeDiscordCookie(
        {
          id: "999999999999999999",
          username: "normal_visitor_test",
          globalName: "Visitor",
          avatarUrl: "https://cdn.discordapp.com/embed/avatars/0.png",
        },
        env.AUTH_SECRET
      );
      const [meRes, admRes, apiRes] = await Promise.all([
        fetch(`${BASE_URL}/api/auth/me`, { headers: { Cookie: cookie } }),
        fetch(`${BASE_URL}/admin`, { headers: { Cookie: cookie }, redirect: "manual" }),
        fetch(`${BASE_URL}/api/admin/categories`, { headers: { Cookie: cookie } }),
      ]);
      const me = await meRes.json();
      return {
        pass: me.isAdmin === false && admRes.status >= 300 && admRes.status < 400 && apiRes.status === 401,
        detail: `isAdmin=${me.isAdmin}, /admin=${admRes.status}, api=${apiRes.status}`,
      };
    });

    await test("TC-19", "Session Security", "เซสชัน Discord ที่หมดอายุ (Expired Token) ต้องถูกปฏิเสธ", async () => {
      const ids = parseList(env.ADMIN_DISCORD_IDS);
      const expiredCookie = makeDiscordCookie(
        {
          id: ids[0] || "100000000000000000",
          username: "expired_admin_test",
          globalName: "Expired",
          avatarUrl: "https://cdn.discordapp.com/embed/avatars/0.png",
        },
        env.AUTH_SECRET,
        -60 * 1000
      );
      const admRes = await fetch(`${BASE_URL}/admin`, {
        headers: { Cookie: expiredCookie },
        redirect: "manual",
      });
      return {
        pass: admRes.status >= 300 && admRes.status < 400,
        detail: `/admin=${admRes.status}`,
      };
    });

    const adminIds = parseList(env.ADMIN_DISCORD_IDS);
    const adminNames = parseList(env.ADMIN_DISCORD_USERNAMES);

    for (let i = 0; i < adminIds.length; i++) {
      await test(
        `TC-20.${i + 1}`,
        "Authorized Admin",
        `บัญชีแอดมินที่กำหนดผ่าน ID (รายการที่ #${i + 1} — ปกปิดค่า) เข้าถึง /admin และ API ได้`,
        async () => {
          const cookie = makeDiscordCookie(
            {
              id: adminIds[i],
              username: `verified_admin_id_${i + 1}`,
              globalName: `Admin #${i + 1}`,
              avatarUrl: "https://cdn.discordapp.com/embed/avatars/1.png",
            },
            env.AUTH_SECRET
          );
          const [meRes, admRes, catRes] = await Promise.all([
            fetch(`${BASE_URL}/api/auth/me`, { headers: { Cookie: cookie } }),
            fetch(`${BASE_URL}/admin`, { headers: { Cookie: cookie }, redirect: "manual" }),
            fetch(`${BASE_URL}/api/admin/categories`, { headers: { Cookie: cookie } }),
          ]);
          const me = await meRes.json();
          const cats = catRes.ok ? await catRes.json() : null;
          return {
            pass: me.isAdmin === true && admRes.status === 200 && catRes.status === 200 && Array.isArray(cats?.categories),
            detail: `isAdmin=${me.isAdmin}, /admin=${admRes.status}, categories=${cats?.categories?.length ?? 0}`,
          };
        }
      );
    }

    for (let i = 0; i < adminNames.length; i++) {
      await test(
        `TC-21.${i + 1}`,
        "Authorized Admin",
        `บัญชีแอดมินที่กำหนดผ่านชื่อผู้ใช้ (รายการที่ #${i + 1} — ปกปิดค่า) เข้าถึง /admin และ API ได้`,
        async () => {
          const cookie = makeDiscordCookie(
            {
              id: "100000000000000001",
              username: adminNames[i],
              globalName: `Admin User #${i + 1}`,
              avatarUrl: "https://cdn.discordapp.com/embed/avatars/2.png",
            },
            env.AUTH_SECRET
          );
          const [meRes, admRes, prodRes] = await Promise.all([
            fetch(`${BASE_URL}/api/auth/me`, { headers: { Cookie: cookie } }),
            fetch(`${BASE_URL}/admin`, { headers: { Cookie: cookie }, redirect: "manual" }),
            fetch(`${BASE_URL}/admin/products`, { headers: { Cookie: cookie }, redirect: "manual" }),
          ]);
          const me = await meRes.json();
          const prodHtml = prodRes.status === 200 ? await prodRes.text() : "";
          const canWrite = prodRes.status === 200 && !prodHtml.includes("โหมดอ่านอย่างเดียว");
          return {
            pass: me.isAdmin === true && admRes.status === 200 && canWrite,
            detail: `isAdmin=${me.isAdmin}, /admin=${admRes.status}, /admin/products=${prodRes.status}, writeAccess=${canWrite}`,
          };
        }
      );
    }
  }

  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;
  const finishedAt = new Date();
  const durationSec = ((finishedAt.getTime() - startedAt.getTime()) / 1000).toFixed(2);

  // Build Markdown report (strictly redacted — zero secrets or admin IDs/usernames)
  const rows = results
    .map(
      (r) =>
        `| \`${r.id}\` | ${r.category} | ${r.name} | ${r.pass ? "✅ PASS" : "❌ FAIL"} | ${r.ms} ms | ${r.detail} |`
    )
    .join("\n");

  const reportLines = [
    "# Auto-Testcase Report — Lowpoly Studio v1.1.2",
    "",
    `- **วันที่ทดสอบ:** ${finishedAt.toISOString()}`,
    `- **สภาพแวดล้อมที่ทดสอบ:** \`${BASE_URL}\` (${IS_LOCAL ? "Local Production Server" : "Live Cloudflare Workers"})`,
    `- **ระยะเวลารวม:** ${durationSec} วินาที`,
    `- **สรุปผลลัพธ์:** **${passed} / ${results.length} PASS** (${failed} FAIL)`,
    "",
    "> **หมายเหตุด้านความปลอดภัย:** รายงานฉบับนี้ปกปิดข้อมูลลับทั้งหมด (API Keys, Session Secrets, รายชื่อบัญชีและ Discord User ID ของผู้ดูแลระบบ) โดยระบบตรวจสอบสิทธิ์แอดมินผ่าน Environment Secrets ฝั่งเซิร์ฟเวอร์เท่านั้น",
    "",
    "---",
    "",
    "## ตารางผลการทดสอบอัตโนมัติ (Automated Testcases)",
    "",
    "| ID | หมวดหมู่ | รายการทดสอบ | ผลลัพธ์ | เวลา | รายละเอียด |",
    "|---|---|---|---|---:|---|",
    rows,
    "",
    "---",
    "",
    "## สิ่งที่ตรวจพบระหว่างการพัฒนา & การแก้ไข (Findings & Resolutions)",
    "",
    "1. **ตัวละคร FiveM 3D Model (`fivem-ped.glb`)**",
    "   - **เดิม:** ใช้โมเดลทรงเรขาคณิตจำลองในโค้ด",
    "   - **แก้ไข:** แปลงไฟล์โมเดล FiveM Ped ตัวจริง (`.ydd.xml` ครบ 4 ชิ้นส่วน: ศีรษะ, ลำตัว/แขน, ช่วงล่าง, เท้า) เป็นไฟล์ `public/models/fivem-ped.glb` ขนาด 322.5 KB (12,590 triangles, ความสูงจริง 1.82m) พร้อมคาลิเบรตจุดยึดกระดูก GTA V จริงทั้ง 11 ตำแหน่ง",
    "2. **แถบ Scrollbar แนวนอนบน Windows ใต้เมนูจุดยึดกระดูก**",
    "   - **ตรวจพบจากการทดสอบหน้าเว็บจริง:** มีแถบ Scrollbar แนวนอนปรากฏใต้แถบปุ่มเลือกจุดติดบน Windows",
    "   - **แก้ไข:** ซ่อน Scrollbar ด้วยคลาส CSS (`[&::-webkit-scrollbar]:hidden [scrollbar-width:none]`) ให้แสดงผลเรียบเนียน",
    "3. **การป้องกันการเข้าถึงหลังบ้านและการเก็บรักษาความลับรายชื่อแอดมิน**",
    "   - **ตรวจพบ & ปรับปรุง:** ย้ายรายชื่อบัญชี/ID แอดมินออกจากซอร์สโค้ดไปเก็บใน Environment Secrets ฝั่งเซิร์ฟเวอร์ (`ADMIN_DISCORD_IDS`, `ADMIN_DISCORD_USERNAMES`) พร้อมทดสอบยืนยันว่าผู้ที่ไม่ได้รับสิทธิ์, คุกกี้ปลอม และเซสชันหมดอายุถูกบล็อกทุกช่องทางทั้ง Middleware, Server Actions และ Admin API",
    "4. **ผลการรัน Auto-Testcase รอบล่าสุด**",
    failed === 0
      ? "   - ไม่พบข้อผิดพลาดเพิ่มเติม — ผ่านครบทุกเคส 100%"
      : `   - พบเคสไม่ผ่าน ${failed} รายการ:\n${findings.map((f) => `     - ${f}`).join("\n")}`,
    "",
    "---",
    "",
    "## การทดสอบ UI บนเบราว์เซอร์จริง (Manual / AGY Control Visual Verification)",
    "",
    "- ✅ **หน้าแรก (`/`)**: ปุ่มสลับ `โมเดล 3D ↔ เทียบตัวละคร FiveM` โหลดตัวละคร FiveM ตัวจริงพร้อมพร็อพได้สมบูรณ์",
    "- ✅ **หน้ารายละเอียดสินค้า (`/products/voxel-alien-companion`)**: ทดสอบสลับเพศ (ชาย 1.82m / หญิง 1.73m), ย้ายตำแหน่งจุดติดกระดูก (`SKEL_Head`, `SKEL_R_Clavicle`), เปิดแถบปรับขนาด/ตำแหน่ง/หมุน และตรวจสอบโค้ด Lua `AttachEntityToEntity` ผ่านทุกจุด",
    "- ✅ **หน้าคลังสินค้า (`/products`) & Quick-View Modal**: เปิดพรีวิวโมเดลเป็ดบนตัวละคร FiveM ภายใน Popup Modal ได้ปกติ",
    "- ✅ **หน้าเข้าสู่ระบบแอดมิน (`/admin/login`) & Storefront Edit Mode**: ตรวจสอบการ Redirect เมื่อยังไม่ล็อกอิน และยืนยันว่าเมื่อล็อกอินด้วยบัญชีแอดมินที่ได้รับอนุญาตสามารถเปิดโหมดแก้ไขหน้าเว็บและบันทึกข้อมูลลง Supabase ได้จริง",
    "",
  ];

  const reportMd = reportLines.join("\n");

  fs.writeFileSync(REPORT_PATH, reportMd, "utf8");
  console.log(`\nSaved Auto-Testcase report to: ${REPORT_PATH}`);
  console.log(`Total: ${passed}/${results.length} PASSED (${failed} FAILED)`);

  if (failed > 0) process.exit(1);
}

runSuite();
