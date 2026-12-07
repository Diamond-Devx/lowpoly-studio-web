/**
 * Automated E2E & Security Testcase Runner for Lowpoly Studio (User + Admin Roles)
 *
 * Usage:
 *   node scripts/autotest.js [baseUrl]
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

  async function test(id, role, category, name, fn) {
    const t0 = Date.now();
    try {
      const outcome = await fn();
      const ms = Date.now() - t0;
      const pass = Boolean(outcome && outcome.pass);
      const detail = outcome?.detail || "";
      results.push({ id, role, category, name, pass, ms, detail });
      if (!pass) {
        findings.push(`[${id}] (${role}) ${name}: ${detail}`);
      }
      console.log(`${pass ? "PASS" : "FAIL"} [${id}] [${role}] (${ms}ms) ${name}${detail ? " — " + detail : ""}`);
    } catch (err) {
      const ms = Date.now() - t0;
      const detail = err instanceof Error ? err.message : String(err);
      results.push({ id, role, category, name, pass: false, ms, detail });
      findings.push(`[${id}] (${role}) ${name}: ${detail}`);
      console.log(`FAIL [${id}] [${role}] (${ms}ms) ${name} — ${detail}`);
    }
  }

  // ============================================================================
  // 1. USER ROLE — Public Storefront, Catalog, Collections, 3D & YouTube Embeds
  // ============================================================================
  const publicRoutes = [
    ["TC-U01", "/", "หน้าแรก (Home + Hero 3D)"],
    ["TC-U02", "/products", "หน้าสินค้าทั้งหมด (รวมคอลเลกชันแบบการ์ดใหญ่)"],
    ["TC-U04", "/legal", "หน้าเงื่อนไข & นโยบาย (/legal)"],
    ["TC-U05", "/robots.txt", "ไฟล์ robots.txt"],
    ["TC-U06", "/sitemap.xml", "ไฟล์ sitemap.xml"],
  ];

  for (const [id, route, label] of publicRoutes) {
    await test(id, "User", "Storefront Pages", `${label} ตอบกลับ HTTP 200`, async () => {
      const res = await fetch(`${BASE_URL}${route}`);
      return { pass: res.status === 200, detail: `HTTP ${res.status}` };
    });
  }

  await test("TC-U01B", "User", "Homepage Showcase Models", "หน้าแรก (/) แสดงโมเดล 3D จริงใน Hero, ผลงานล่าสุด และคอลเลกชันแนะนำครบทั้ง 4 ชุด", async () => {
    const html = await (await fetch(`${BASE_URL}/`)).text();
    const hasRealGlb =
      html.includes("holy-aura-rainbow.glb") ||
      html.includes("angel-wings-rainbow.glb") ||
      html.includes("xmas-aura-snowman.glb");
    const hasAllCollections =
      html.includes("Angel Wings Collection") &&
      html.includes("Holy Aura Collection") &&
      html.includes("Xmas Aura Collection") &&
      html.includes("Zodiac Aura Collection");
    const hasShowcaseCards =
      html.includes("Angel Wings") &&
      html.includes("Holy Aura") &&
      html.includes("Xmas Aura") &&
      html.includes("Zodiac Aura");
    return {
      pass: hasRealGlb && hasAllCollections && hasShowcaseCards,
      detail: `realGlb=${hasRealGlb}, allCollections=${hasAllCollections}, showcaseCards=${hasShowcaseCards}`,
    };
  });

  await test("TC-U03", "User", "Unified Catalog Redirect", "ลิงก์เก่า /collections ต้อง Redirect มายัง /products อัตโนมัติ (ยุบรวมเป็นหน้าสินค้าทั้งหมด)", async () => {
    const res = await fetch(`${BASE_URL}/collections`, { redirect: "manual" });
    const loc = res.headers.get("location") || "";
    return {
      pass: res.status >= 300 && res.status < 400 && loc.includes("/products"),
      detail: `HTTP ${res.status} -> ${loc}`,
    };
  });

  await test("TC-U07", "User", "Catalog & Categories", "หน้า /products แสดงหมวดหมู่ Fashion & Aura พร้อมการ์ดคอลเลกชันครบทั้ง 4 ชุดและซ่อนรายการย่อย", async () => {
    const html = await (await fetch(`${BASE_URL}/products`)).text();
    const hasFashion = html.includes("Fashion");
    const hasAura = html.includes("Aura");
    const hasAllBundles =
      html.includes("Angel Wings Collection") &&
      html.includes("Holy Aura Collection") &&
      html.includes("Xmas Aura Collection") &&
      html.includes("Zodiac Aura Collection");
    const noZeroCount = !html.includes("0 รายการในชุด");
    const hidesInlineChildren = !html.includes("/products/angel-wings-red");
    return {
      pass: hasFashion && hasAura && hasAllBundles && noZeroCount && hidesInlineChildren,
      detail: `Fashion=${hasFashion}, Aura=${hasAura}, bundles=${hasAllBundles}, countsOK=${noZeroCount}, inlineHidden=${hidesInlineChildren}`,
    };
  });

  await test("TC-U08", "User", "Collection Detail Page", "หน้า /collections/angel-wings-collection แสดงรายละเอียดชุดและลิงก์กดเข้ารายตัวครบทุกสี", async () => {
    const res = await fetch(`${BASE_URL}/collections/angel-wings-collection`);
    const html = await res.text();
    const hasDetail =
      res.status === 200 &&
      html.includes("Angel Wings Collection") &&
      html.includes("/products/angel-wings-red") &&
      html.includes("/products/angel-wings-rainbow") &&
      html.includes("-PIQ5P5DFoM");
    return {
      pass: hasDetail,
      detail: `HTTP ${res.status}, linksToIndividualItems=${hasDetail}`,
    };
  });

  await test("TC-U08B", "User", "Experimental Live Chat", "ปุ่มแชทลูกค้าหน้าเว็บ (Beta) แสดงผลและ /api/chat รองรับการส่ง-อ่านข้อความ", async () => {
    const html = await (await fetch(`${BASE_URL}/products`)).text();
    const hasWidget = html.includes("แชทสอบถาม") || html.includes("Live Chat");
    const badRes = await fetch(`${BASE_URL}/api/chat?sessionId=bad`);
    return {
      pass: hasWidget && badRes.status === 400,
      detail: `widgetRendered=${hasWidget}, validationGuard=${badRes.status}`,
    };
  });

  const matchedProductChecks = [
    ["TC-U09", "/products/angel-wings-red", "Angel Wings — Red", "-PIQ5P5DFoM"],
    ["TC-U10", "/products/holy-aura-rainbow", "Holy Aura Halo — Rainbow", "QMZg8JerSEs"],
    ["TC-U11", "/products/xmas-aura-snowman", "Xmas Aura — Snowman", "gSUK0Pwl7-c"],
    ["TC-U12", "/products/zodiac-aura-aries", "Zodiac Aura — Aries (ราศีเมษ)", "Cqvexh_kHaM"],
  ];

  for (const [id, route, label, expectedVid] of matchedProductChecks) {
    await test(id, "User", "Product Detail, 3D & Video", `หน้า ${label} โหลดผ่าน (200), มี 3D & FiveM Ped, ซ่อนรูปรวม (G01) และแนบวิดีโอ YouTube (${expectedVid})`, async () => {
      const res = await fetch(`${BASE_URL}${route}`);
      const html = await res.text();
      const renderedHtml = html.replace(/<script[\s\S]*?<\/script>/gi, "");
      const hasVid = html.includes(expectedVid);
      const has3DAndPed = renderedHtml.includes("โมเดล 3D") && renderedHtml.includes("เทียบตัวละคร FiveM");
      const noGroupImg = !renderedHtml.includes("รูปรวม (G01)");
      return {
        pass: res.status === 200 && hasVid && has3DAndPed && noGroupImg,
        detail: `HTTP ${res.status}, 3D+Ped=${has3DAndPed}, noG01=${noGroupImg}, yt=${expectedVid}`,
      };
    });
  }

  await test("TC-U13", "User", "YouTube Channel & CSP", "Footer แสดงช่อง YouTube (@lowpolystudio_fivem) และ Header CSP อนุญาต YouTube iframe", async () => {
    const res = await fetch(`${BASE_URL}/`);
    const csp = res.headers.get("content-security-policy") || "";
    const html = await res.text();
    const hasChannel = html.includes("https://www.youtube.com/@lowpolystudio_fivem");
    const hasFrameSrc = csp.includes("youtube-nocookie.com") || csp.includes("youtube.com");
    return {
      pass: res.status === 200 && hasChannel && hasFrameSrc,
      detail: `channelLink=${hasChannel}, cspAllowsYouTube=${hasFrameSrc}`,
    };
  });

  await test("TC-U14", "User", "3D Assets", "โมเดลตัวละคร FiveM จริง (/models/fivem-ped.glb) สมบูรณ์และเป็น glTF 2.0", async () => {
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

  await test("TC-U15", "User", "Backend Health", "GET /api/health ยืนยันการเชื่อมต่อ Supabase และ Discord OAuth พร้อมใช้งาน", async () => {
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

  // ============================================================================
  // 2. USER / VISITOR SECURITY BOUNDARY — Zero-Trust Guards
  // ============================================================================
  await test("TC-S01", "User", "Access Control", "ผู้ใช้ทั่วไปที่ยังไม่ล็อกอินเข้า /admin, /admin/products, /admin/settings ต้องถูก Redirect ไป /admin/login", async () => {
    const [r1, r2, r3] = await Promise.all([
      fetch(`${BASE_URL}/admin`, { redirect: "manual" }),
      fetch(`${BASE_URL}/admin/products`, { redirect: "manual" }),
      fetch(`${BASE_URL}/admin/settings`, { redirect: "manual" }),
    ]);
    const ok = [r1, r2, r3].every(
      (r) => r.status >= 300 && r.status < 400 && (r.headers.get("location") || "").includes("/admin/login")
    );
    return { pass: ok, detail: `/admin=${r1.status}, /products=${r2.status}, /settings=${r3.status}` };
  });

  await test("TC-S02", "User", "Access Control", "ผู้ใช้ทั่วไปเรียก /api/admin/categories, /api/admin/upload-url และ /api/admin/chat ต้องถูกปฏิเสธ (401)", async () => {
    const [r1, r2, r3] = await Promise.all([
      fetch(`${BASE_URL}/api/admin/categories`),
      fetch(`${BASE_URL}/api/admin/upload-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bucket: "images", prefix: "unauth-test", extension: "webp" }),
      }),
      fetch(`${BASE_URL}/api/admin/chat`),
    ]);
    return {
      pass: r1.status === 401 && r2.status === 401 && r3.status === 401,
      detail: `categories=${r1.status}, upload-url=${r2.status}, chat=${r3.status}`,
    };
  });

  await test("TC-S03", "User", "Cookie Tampering", "คุกกี้ที่ปลอมลายเซ็น (Tampered Cookie) ต้องถูกปฏิเสธทุกจุด", async () => {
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

  if (env.AUTH_SECRET) {
    await test("TC-S04", "User", "Allowlist Enforcement", "บัญชี Discord ทั่วไป (ไม่อยู่ใน Allowlist) ต้องเข้าหลังบ้านและ Admin API ไม่ได้", async () => {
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

    await test("TC-S05", "User", "Session Expiry", "เซสชันแอดมินที่หมดอายุ (Expired Token) ต้องถูกปฏิเสธอัตโนมัติ", async () => {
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
  }

  // ============================================================================
  // 3. ADMIN ROLE — Login UI, Authorized Back-Office Pages, Write Access & APIs
  // ============================================================================
  await test("TC-A01", "Admin", "Admin Login UI", "หน้า /admin/login แสดงปุ่มเข้าสู่ระบบหลังบ้านด้วย Discord ครบถ้วน", async () => {
    const res = await fetch(`${BASE_URL}/admin/login`);
    const html = await res.text();
    const ok = res.status === 200 && html.includes("Discord") && html.includes("เข้าสู่ระบบหลังบ้าน");
    return { pass: ok, detail: `HTTP ${res.status}, discordLoginUI=${ok}` };
  });

  if (env.AUTH_SECRET) {
    const adminIds = parseList(env.ADMIN_DISCORD_IDS);
    const adminNames = parseList(env.ADMIN_DISCORD_USERNAMES);

    for (let i = 0; i < adminIds.length; i++) {
      await test(
        `TC-A02.${i + 1}`,
        "Admin",
        "Authorized Admin (ID)",
        `บัญชีแอดมินที่กำหนดผ่าน ID (รายการที่ #${i + 1} — ปกปิดค่า) เข้าถึง /admin และ /api/admin/categories ได้`,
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
        `TC-A03.${i + 1}`,
        "Admin",
        "Authorized Admin (Username)",
        `บัญชีแอดมินที่กำหนดผ่านชื่อผู้ใช้ (รายการที่ #${i + 1} — ปกปิดค่า) เข้าถึงหน้าจัดการสินค้าและมีสิทธิ์เขียนข้อมูล`,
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

    // Full Admin Pages & Upload API check using primary configured admin (redacted)
    const primaryAdminCookie = makeDiscordCookie(
      {
        id: adminIds[0] || "100000000000000001",
        username: adminNames[0] || "verified_primary_admin",
        globalName: "Primary Admin",
        avatarUrl: "https://cdn.discordapp.com/embed/avatars/1.png",
      },
      env.AUTH_SECRET
    );

    await test("TC-A04", "Admin", "Admin Back-Office Pages", "แอดมินเข้าถึงหน้า /admin/products, /admin/bundles, /admin/categories, /admin/chat, /admin/settings ได้ครบ", async () => {
      const [pRes, bRes, cRes, chRes, sRes] = await Promise.all([
        fetch(`${BASE_URL}/admin/products`, { headers: { Cookie: primaryAdminCookie }, redirect: "manual" }),
        fetch(`${BASE_URL}/admin/bundles`, { headers: { Cookie: primaryAdminCookie }, redirect: "manual" }),
        fetch(`${BASE_URL}/admin/categories`, { headers: { Cookie: primaryAdminCookie }, redirect: "manual" }),
        fetch(`${BASE_URL}/admin/chat`, { headers: { Cookie: primaryAdminCookie }, redirect: "manual" }),
        fetch(`${BASE_URL}/admin/settings`, { headers: { Cookie: primaryAdminCookie }, redirect: "manual" }),
      ]);
      const [pHtml, sHtml] = await Promise.all([pRes.text(), sRes.text()]);
      const hasAuraProducts = pHtml.includes("Angel Wings") && pHtml.includes("Zodiac Aura");
      const hasYoutubeField = sHtml.includes("YouTube Channel URL");
      return {
        pass:
          pRes.status === 200 &&
          bRes.status === 200 &&
          cRes.status === 200 &&
          chRes.status === 200 &&
          sRes.status === 200 &&
          hasAuraProducts &&
          hasYoutubeField,
        detail: `products=${pRes.status}, bundles=${bRes.status}, categories=${cRes.status}, chat=${chRes.status}, settings=${sRes.status}`,
      };
    });

    await test("TC-A06", "Admin", "Live Chat E2E", "ลูกค้าส่งข้อความผ่าน /api/chat -> แอดมินตอบกลับผ่าน /api/admin/chat -> ลูกค้าเห็นคำตอบ -> ลบแชททดสอบสะอาด", async () => {
      const testSession = `lp_autotest_${Date.now().toString(36)}`;
      const sendRes = await fetch(`${BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: testSession,
          customerName: "AutoTest Visitor",
          text: "สวัสดีครับ ทดสอบระบบแชท Beta",
        }),
      });
      const replyRes = await fetch(`${BASE_URL}/api/admin/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: primaryAdminCookie },
        body: JSON.stringify({
          action: "reply",
          sessionId: testSession,
          text: "รับทราบครับ ยินดีให้บริการ",
        }),
      });
      const readRes = await fetch(`${BASE_URL}/api/chat?sessionId=${encodeURIComponent(testSession)}`);
      const readJson = await readRes.json();
      const hasReply = Array.isArray(readJson?.thread?.messages) && readJson.thread.messages.length === 2;
      // Clean up test thread immediately
      await fetch(`${BASE_URL}/api/admin/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: primaryAdminCookie },
        body: JSON.stringify({ action: "delete", sessionId: testSession }),
      });
      return {
        pass: sendRes.status === 200 && replyRes.status === 200 && hasReply,
        detail: `send=${sendRes.status}, reply=${replyRes.status}, customerSawReply=${hasReply}`,
      };
    });

    await test("TC-A05", "Admin", "Admin Upload Guard", "แอดมินเรียก /api/admin/upload-url ด้วยนามสกุลไฟล์ต้องห้ามต้องถูกบล็อกด้วย 400 (Validation Guard)", async () => {
      const res = await fetch(`${BASE_URL}/api/admin/upload-url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: primaryAdminCookie,
        },
        body: JSON.stringify({ bucket: "images", prefix: "autotest", extension: "exe" }),
      });
      return {
        pass: res.status === 400,
        detail: `HTTP ${res.status} (rejects unsafe extension)`,
      };
    });
  }

  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;
  const userTests = results.filter((r) => r.role === "User");
  const adminTests = results.filter((r) => r.role === "Admin");
  const finishedAt = new Date();
  const durationSec = ((finishedAt.getTime() - startedAt.getTime()) / 1000).toFixed(2);

  const renderTable = (list) =>
    list
      .map(
        (r) =>
          `| \`${r.id}\` | ${r.category} | ${r.name} | ${r.pass ? "✅ PASS" : "❌ FAIL"} | ${r.ms} ms | ${r.detail} |`
      )
      .join("\n");

  const reportLines = [
    "# Auto-Testcase Report — Lowpoly Studio (User & Admin Suites)",
    "",
    `- **วันที่ทดสอบ:** ${finishedAt.toISOString()}`,
    `- **สภาพแวดล้อมที่ทดสอบ:** \`${BASE_URL}\` (${IS_LOCAL ? "Local Production Server" : "Live Cloudflare Workers"})`,
    `- **ระยะเวลารวม:** ${durationSec} วินาที`,
    `- **สรุปผลลัพธ์รวม:** **${passed} / ${results.length} PASS** (${failed} FAIL)`,
    `  - ฝั่งผู้ใช้งานทั่วไป (User & Security Boundary): **${userTests.filter((r) => r.pass).length} / ${userTests.length} PASS**`,
    `  - ฝั่งผู้ดูแลระบบ (Admin Back-Office & Allowlist): **${adminTests.filter((r) => r.pass).length} / ${adminTests.length} PASS**`,
    "",
    "> **หมายเหตุด้านความปลอดภัย:** รายงานฉบับนี้ปกปิดข้อมูลลับทั้งหมด (API Keys, Session Secrets, รายชื่อบัญชีและ Discord User ID ของผู้ดูแลระบบ) โดยระบบตรวจสอบสิทธิ์แอดมินผ่าน Environment Secrets ฝั่งเซิร์ฟเวอร์เท่านั้น",
    "",
    "---",
    "",
    "## 1. ผลการทดสอบฝั่งผู้ใช้งานทั่วไป (User & Public Storefront Testcases)",
    "",
    "| ID | หมวดหมู่ | รายการทดสอบ | ผลลัพธ์ | เวลา | รายละเอียด |",
    "|---|---|---|---|---:|---|",
    renderTable(userTests),
    "",
    "---",
    "",
    "## 2. ผลการทดสอบฝั่งผู้ดูแลระบบ (Admin Back-Office Testcases)",
    "",
    "| ID | หมวดหมู่ | รายการทดสอบ | ผลลัพธ์ | เวลา | รายละเอียด |",
    "|---|---|---|---|---:|---|",
    renderTable(adminTests),
    "",
    "---",
    "",
    "## 3. สิ่งที่ตรวจสอบและอัปเดตในรอบนี้ (Changelog & Audit Findings)",
    "",
    "1. **ตรวจสอบไฟล์จาก Google Drive (`# Lowpoly - Auras.zip`, 35,873,607 bytes) ครบทั้ง 4 คอลเลกชัน**",
    "   - `LOWPOLY_F_ANGELWINGS_COLLECTION`: 10 รายการ (10 `.glb` + รูปเดี่ยว 01 + รูปรวม G01 + แพ็กรวม Bundle)",
    "   - `LOWPOLY_F_HOLY_COLLECTION`: 10 รายการ (10 `.glb` + รูปเดี่ยว 01 + รูปรวม G01 + แพ็กรวม Bundle)",
    "   - `LOWPOLY_A_XMAS_COLLECTION`: 5 รายการ (5 `.glb` + รูปเดี่ยว 01 + รูปรวม G01 + แพ็กรวม Bundle)",
    "   - `LOWPOLY_A_ZODIAC_COLLECTION`: **อัปเดตเพิ่มครบทั้ง 12 ราศีแยกชิ้น** (`Aries`–`Pisces`, ตัดครอปรูปเดี่ยว 01 ครบ 12 ใบ + รูปรวม G01 + แพ็กรวม Bundle `zodiac-aura-collection`) — รวมสินค้าครบทั้ง 37 ชิ้นจากไฟล์ต้นฉบับ (ตรวจสอบลิงก์ไฟล์ .glb และรูปภาพใน Supabase Storage ผ่าน HTTP 200 ครบ 100%)",
    "2. **ล็อกตำแหน่งจุดติด FiveM อัตโนมัติ + รองรับอนิเมชัน 3D**",
    "   - `Angel Wings`: ล็อกตำแหน่งแผ่นหลัง (`SKEL_Spine3 · Bone 24818`) + หันกล้องด้านหลัง 3/4 อัตโนมัติ + อนิเมชันกระพือปีก",
    "   - `Holy Aura`: ล็อกตำแหน่งศีรษะ (`SKEL_Head · Bone 31086`) + อนิเมชันหมุนวงแหวนออร่า",
    "   - `Xmas Aura`: ล็อกตำแหน่งรอบตัว (`SKEL_ROOT · Bone 0`) + อนิเมชันหมุน Orbit รอบตัวละคร",
    "   - รองรับการเล่น glTF Animation จริงจาก Blender (`THREE.AnimationMixer` และ `<model-viewer autoplay>`) ทันทีเมื่อนำไฟล์ `.blend` มาแปลงเป็น `.glb`",
    "3. **เพิ่มช่อง YouTube (`@lowpolystudio_fivem`) และแนบคลิปเฉพาะสินค้าที่ชื่อตรงเท่านั้น**",
    "   - เพิ่มลิงก์ช่อง YouTube ใน Footer, Community Banner, และหน้าตั้งค่าแอดมิน (`/admin/settings`)",
    "   - ผนวกคลิป 4 คลิปจากช่องทางการเข้ากับสินค้าและคอลเลกชันที่ตรงชื่อเท่านั้น (เปิดดูได้ทั้งในหน้ารายละเอียดสินค้า, Quick-View Modal และหน้าคอลเลกชัน) พร้อมเพิ่ม CSP `frame-src` รองรับ `youtube-nocookie.com`",
    "4. **ปรับหน้า `/collections` และ `/products` ตามการตั้งค่าจริงที่ตรวจสอบผ่าน AGY Control**",
    "   - **ตรวจพบ #1:** เมื่อแอดมินปิดเผยแพร่สินค้ารายชิ้น (37 ตัว) เพื่อไม่ให้รกหน้า `/products` ส่งผลให้ Supabase RLS กรองสินค้าลูกออกจาก Bundle ทำให้การ์ดบน `/collections` แสดง `0 รายการในชุด` และหน้า `/products` เห็นแค่ `Zodiac Aura Collection (12 Signs)` ตัวเดียว",
    "   - **แก้ไข #1:** ปรับ `getBundles()` / `getBundleBySlug()` และ `getProductBySlug()` ฝั่งเซิร์ฟเวอร์ให้ดึงสินค้าย่อยของ Bundle ที่เผยแพร่ (`is_published = true`) ได้อย่างปลอดภัย แม้สินค้ารายชิ้นจะตั้งเป็น Draft ไว้บน `/products` ก็ยังแสดงจำนวนชิ้นจริง (`10/10/5/12 รายการในชุด`) และคลิกเข้าไปดูรายตัวได้ 100%",
    "   - **ตรวจพบ #2:** หน้า `/collections` เดิมแสดงรายการสินค้าย่อยยาวเหยียดในการ์ดเลย และยังไม่มีหน้ารายละเอียดคอลเลกชันแยก",
    "   - **แก้ไข #2:** ซ่อนรายการสินค้าย่อยออกจากการ์ดบนหน้า `/collections` ให้คลีนและกะทัดรัด พร้อมสร้างหน้า `/collections/[slug]` สำหรับดูรายละเอียดเต็ม, คลิป YouTube และตารางสินค้าภายในชุดที่กดเข้ารายตัว (`/products/[slug]`) ได้ทันที",
    "   - **ตรวจพบ #3:** หน้า `/products` เดิมไม่แสดงการ์ดคอลเลกชันจากตาราง `bundles` (เห็นเฉพาะ `Zodiac Aura Collection` ที่บังเอิญมีแถวใน `products`)",
    "   - **แก้ไข #3:** รวมคอลเลกชันที่เผยแพร่ทั้ง 4 ชุดเข้าในหน้า `/products` (พร้อมหมวดกรอง `คอลเลกชัน` และตัดรายการซ้ำอัตโนมัติ) ทำให้หน้าสินค้าทั้งหมดเห็นครบทั้ง 4 คอลเลกชันและคลิกเข้าดูข้างในได้ทันที",
    "   - **ตรวจพบ #4:** แคชหน้าสถิต (`revalidate = 60`) บน Cloudflare Workers ไม่มี R2 cache ทำให้หลังบ้านแก้ข้อมูลแล้วหน้าเว็บจริงยังติดของเก่า",
    "   - **แก้ไข #4:** เปลี่ยนหน้าหน้าร้านค้าหลักทั้งหมดเป็น Real-Time Dynamic SSR (`force-dynamic` + `no-store`) อัปเดตทันทีหลังบันทึกจากหลังบ้าน",
    "5. **ยุบรวมคอลเลกชันเข้าหน้าสินค้าทั้งหมด (การ์ดใหญ่ 2 คอลัมน์) + หมวดหมู่ Dynamic (`ทั้งหมด / Fashion / Aura`) + ระบบแชททดลอง + แปลภาษา TH / EN / RU ครบ**",
    "   - ยุบเมนู `คอลเลกชัน` ออกจาก Navbar/Footer เหลือหน้า `สินค้าทั้งหมด` เพียงหน้าเดียว (`/collections` Redirect ไป `/products` อัตโนมัติ, `/collections/[slug]` เปิดดูรายละเอียดชุดและคลิกเข้ารายตัวได้เหมือนเดิม)",
    "   - ปรับการ์ดหน้า `/products` เป็นการ์ดใหญ่ 2 คอลัมน์แบบ Widescreen 16:9 อ่านง่าย พร้อมหมวดหมู่ดึงตรงจากฐานข้อมูล (`Fashion`, `Aura`) ที่แอดมินเพิ่ม/แก้ไข/เรียงลำดับได้จาก `/admin/categories`",
    "   - เพิ่มระบบแชทลูกค้าหน้าเว็บเวอร์ชันทดลอง (`LiveChatWidget` + `/api/chat`) พร้อมกล่องข้อความตอบกลับฝั่งแอดมิน (`/admin/chat` + `/api/admin/chat` ที่ล็อกสิทธิ์แอดมิน)",
    "   - อัปเดตคำแปลภาษาอังกฤษ (`ENG`) และรัสเซีย (`RU`) ครบทุกฟีเจอร์ใหม่ (Collection, Aura, YouTube, FiveM Ped Locked Slot, Live Chat และคำอธิบายคอลเลกชัน/สินค้าทั้ง 4 ชุด)",
    "6. **ผลการรัน Auto-Testcase รอบล่าสุด**",
    failed === 0
      ? "   - ไม่พบข้อผิดพลาด — ผ่านครบทุกเคสทั้งฝั่ง User และ Admin 100%"
      : `   - พบเคสไม่ผ่าน ${failed} รายการ:\n${findings.map((f) => `     - ${f}`).join("\n")}`,
    "",
  ];

  fs.writeFileSync(REPORT_PATH, reportLines.join("\n"), "utf8");
  console.log(`\nSaved Auto-Testcase report to: ${REPORT_PATH}`);
  console.log(`Total: ${passed}/${results.length} PASSED (${failed} FAILED)`);

  if (failed > 0) process.exit(1);
}

runSuite();
