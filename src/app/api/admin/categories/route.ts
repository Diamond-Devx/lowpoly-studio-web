import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/server";
import { getAllCategoriesAdmin } from "@/lib/data/products";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const categories = await getAllCategoriesAdmin();
    return NextResponse.json(
      { categories },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
