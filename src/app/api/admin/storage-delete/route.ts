import { NextRequest, NextResponse } from "next/server";
import { requireWritableAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ALLOWED_BUCKETS = new Set(["models", "images"]);

export async function POST(request: NextRequest) {
  try {
    const { supabase } = await requireWritableAdmin();
    const body = (await request.json()) as { bucket?: string; path?: string };
    const bucket = body.bucket?.trim() || "";
    const path = body.path?.trim() || "";

    if (!ALLOWED_BUCKETS.has(bucket) || !path || path.includes("..")) {
      return NextResponse.json({ error: "Invalid storage target" }, { status: 400 });
    }

    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete storage object" }, { status: 500 });
  }
}
