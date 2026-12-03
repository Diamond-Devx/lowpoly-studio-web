import { NextRequest, NextResponse } from "next/server";
import { requireWritableAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ALLOWED_BUCKETS = new Set(["models", "images"]);

function sanitizeSegment(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "asset"
  );
}

/**
 * Generates a short-lived Supabase Signed Upload URL after verifying
 * Discord Admin Allowlist (or Supabase Admin) session on the server.
 * Allows direct browser -> Supabase Storage uploads up to 50 MB (.glb / .webp)
 * without hitting serverless body limits.
 */
export async function POST(request: NextRequest) {
  try {
    const { supabase } = await requireWritableAdmin();
    const body = (await request.json()) as {
      bucket?: string;
      prefix?: string;
      extension?: string;
    };

    const bucket = body.bucket?.trim() || "";
    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: "Bucket ไม่ถูกต้อง" }, { status: 400 });
    }

    const ext = (body.extension || (bucket === "models" ? "glb" : "webp"))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    if (bucket === "models" && ext !== "glb") {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์ .glb เท่านั้น" },
        { status: 400 }
      );
    }

    if (bucket === "images" && !["webp", "png", "jpg", "jpeg"].includes(ext)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์รูปภาพ WebP / PNG / JPG" },
        { status: 400 }
      );
    }

    const safePrefix = sanitizeSegment(body.prefix || "asset");
    const path = `${safePrefix}-${Date.now()}.${ext}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(path);

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "ไม่สามารถสร้างลิงก์อัปโหลดได้" },
        { status: 500 }
      );
    }

    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path);

    return NextResponse.json({
      path: data.path,
      token: data.token,
      signedUrl: data.signedUrl,
      publicUrl: publicData.publicUrl,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "ไม่มีสิทธิ์ผู้ดูแลระบบ" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "MISSING_SERVICE_ROLE_KEY") {
      return NextResponse.json(
        {
          error:
            "กรุณาตั้งค่า SUPABASE_SERVICE_ROLE_KEY ใน .env.local / Hosting Environment เพื่ออนุญาตให้แอดมิน Discord อัปโหลดไฟล์เข้า Supabase Storage",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการสร้างลิงก์อัปโหลด" },
      { status: 500 }
    );
  }
}
