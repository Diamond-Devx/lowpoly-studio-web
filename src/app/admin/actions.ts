"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireAdmin, requireWritableAdmin } from "@/lib/supabase/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/discord";
import {
  BundleFormInput,
  CategoryFormInput,
  HomeStatsOnlyInput,
  ProductFormInput,
  PromotionsFormInput,
  RankingsFormInput,
  SiteSettingsFormInput,
  bundleFormSchema,
  categoryFormSchema,
  homeStatsOnlySchema,
  productFormSchema,
  promotionsFormSchema,
  rankingsFormSchema,
  siteSettingsFormSchema,
} from "@/lib/admin/validation";

export interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  data?: T;
}

function getActionErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    if (err.message === "UNAUTHORIZED_ADMIN") {
      return "ไม่มีสิทธิ์เข้าถึง กรุณาเข้าสู่ระบบแอดมินผ่าน Discord ใหม่อีกครั้ง";
    }
    if (err.message === "MISSING_SERVICE_ROLE_KEY") {
      return "ยังไม่ได้ตั้งค่า SUPABASE_SERVICE_ROLE_KEY ในไฟล์ .env.local / Environment ของโฮสต์ (จำเป็นสำหรับบันทึกข้อมูลเมื่อเข้าสู่ระบบผ่าน Discord)";
    }
  }
  return fallback;
}

function revalidatePublicSite(extraPaths: string[] = []) {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/collections");
  revalidatePath("/leaderboard");
  revalidatePath("/faq");
  revalidatePath("/support");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/bundles");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/rankings");
  revalidatePath("/admin/promotions");
  revalidatePath("/admin/chat");
  for (const p of extraPaths) {
    revalidatePath(p);
  }
}

export async function logoutAdminAction(): Promise<ActionResult> {
  try {
    const session = await requireAdmin();
    if (session.authType === "supabase" && session.supabase) {
      await session.supabase.auth.signOut();
    }
    const cookieStore = cookies();
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return { ok: true };
  } catch {
    return { ok: false, message: "ไม่สามารถออกจากระบบได้" };
  }
}

// ============================================================================
// PRODUCTS CRUD
// ============================================================================

export async function saveProductAction(
  rawInput: ProductFormInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await requireWritableAdmin();
    const parsed = productFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลสินค้าไม่ถูกต้อง",
      };
    }

    const input = parsed.data;
    const isEdit = Boolean(input.id);

    const payload = {
      name: input.name,
      slug: input.slug,
      description: input.description,
      category_id: input.category_id || null,
      ped_gender: input.ped_gender,
      item_type: input.item_type,
      polycount: input.polycount ?? null,
      texture_count: input.texture_count ?? null,
      price: input.price ?? null,
      badge: input.badge?.trim() || null,
      model_url: input.model_url?.trim() || null,
      thumbnail_url: input.thumbnail_url,
      group_image_url: input.group_image_url?.trim() || null,
      is_featured: input.is_featured,
      is_published: input.is_published,
    };

    let productId = input.id || "";

    if (isEdit) {
      const { error } = await supabase
        .from("products")
        .update(payload)
        .eq("id", productId);
      if (error) {
        return {
          ok: false,
          message:
            error.code === "23505"
              ? "Slug นี้ถูกใช้งานแล้ว กรุณาเปลี่ยน Slug"
              : error.message,
        };
      }
    } else {
      const { data, error } = await supabase
        .from("products")
        .insert(payload)
        .select("id")
        .single();
      if (error || !data) {
        return {
          ok: false,
          message:
            error?.code === "23505"
              ? "Slug นี้ถูกใช้งานแล้ว กรุณาเปลี่ยน Slug"
              : error?.message || "สร้างสินค้าไม่สำเร็จ",
        };
      }
      productId = data.id;
    }

    // Sync product_images (01 standalone + G01 group + optional gallery)
    await supabase.from("product_images").delete().eq("product_id", productId);

    const normalizedImages = [
      {
        product_id: productId,
        url: input.thumbnail_url,
        kind: "standalone" as const,
        label: "รูปเดี่ยว (01)",
        sort_order: 1,
      },
      ...(input.group_image_url
        ? [
            {
              product_id: productId,
              url: input.group_image_url,
              kind: "group" as const,
              label: "รูปรวม (G01)",
              sort_order: 2,
            },
          ]
        : []),
      ...input.images
        .filter((img) => img.kind === "gallery")
        .map((img, idx) => ({
          product_id: productId,
          url: img.url,
          kind: "gallery" as const,
          label: img.label || `ภาพเพิ่มเติม ${idx + 1}`,
          sort_order: idx + 3,
        })),
    ];

    if (normalizedImages.length > 0) {
      await supabase.from("product_images").insert(normalizedImages);
    }

    // Sync tags
    await supabase.from("product_tags").delete().eq("product_id", productId);
    const uniqueTags = Array.from(
      new Set(input.tags.map((t) => t.trim()).filter(Boolean))
    );
    if (uniqueTags.length > 0) {
      await supabase.from("tags").upsert(
        uniqueTags.map((name) => ({ name })),
        { onConflict: "name" }
      );
      const { data: tagRows } = await supabase
        .from("tags")
        .select("id, name")
        .in("name", uniqueTags);

      if (tagRows && tagRows.length > 0) {
        await supabase.from("product_tags").insert(
          tagRows.map((t) => ({
            product_id: productId,
            tag_id: t.id,
          }))
        );
      }
    }

    // Sync optional YouTube preview link into site_settings["product_videos"]
    if (input.video_url !== undefined) {
      const normalizedVideoUrl = input.video_url?.trim() || "";
      const { data: existingRow } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "product_videos")
        .maybeSingle();

      const nextVideoMap: Record<string, string> =
        existingRow?.value &&
        typeof existingRow.value === "object" &&
        !Array.isArray(existingRow.value)
          ? { ...(existingRow.value as Record<string, string>) }
          : {};

      nextVideoMap[input.slug] = normalizedVideoUrl;

      await supabase.from("site_settings").upsert(
        {
          key: "product_videos",
          value: nextVideoMap,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }

    // Sync price_mode into site_settings["product_price_modes"]
    if (input.price_mode) {
      const { data: existingModesRow } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "product_price_modes")
        .maybeSingle();

      const nextModesMap: Record<string, string> =
        existingModesRow?.value &&
        typeof existingModesRow.value === "object" &&
        !Array.isArray(existingModesRow.value)
          ? { ...(existingModesRow.value as Record<string, string>) }
          : {};

      nextModesMap[input.slug] = input.price_mode;

      await supabase.from("site_settings").upsert(
        {
          key: "product_price_modes",
          value: nextModesMap,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }

    revalidatePublicSite([`/products/${input.slug}`]);
    return {
      ok: true,
      message: isEdit
        ? "อัปเดตสินค้าเรียบร้อยแล้ว"
        : "เพิ่มสินค้าใหม่เรียบร้อยแล้ว",
      data: { id: productId },
    };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "เกิดข้อผิดพลาดในการบันทึกสินค้า"),
    };
  }
}

export async function toggleProductFlagAction(
  productId: string,
  slug: string,
  field: "is_published" | "is_featured",
  value: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const { error } = await supabase
      .from("products")
      .update({ [field]: value })
      .eq("id", productId);

    if (error) return { ok: false, message: error.message };

    revalidatePublicSite([`/products/${slug}`]);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "ไม่มีสิทธิ์เข้าถึงหรือบันทึกไม่สำเร็จ"),
    };
  }
}

export async function deleteProductAction(
  productId: string,
  slug: string
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) return { ok: false, message: error.message };

    revalidatePublicSite([`/products/${slug}`]);
    return { ok: true, message: "ลบสินค้าเรียบร้อยแล้ว" };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "ไม่สามารถลบสินค้าได้"),
    };
  }
}

// ============================================================================
// CATEGORIES CRUD
// ============================================================================

export async function saveCategoryAction(
  rawInput: CategoryFormInput
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const parsed = categoryFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลหมวดหมู่ไม่ถูกต้อง",
      };
    }
    const input = parsed.data;

    if (input.id) {
      const { error } = await supabase
        .from("categories")
        .update({
          name: input.name,
          slug: input.slug,
          sort_order: input.sort_order,
        })
        .eq("id", input.id);
      if (error)
        return {
          ok: false,
          message: error.code === "23505" ? "Slug ซ้ำ" : error.message,
        };
    } else {
      const { error } = await supabase.from("categories").insert({
        name: input.name,
        slug: input.slug,
        sort_order: input.sort_order,
      });
      if (error)
        return {
          ok: false,
          message: error.code === "23505" ? "Slug ซ้ำ" : error.message,
        };
    }

    revalidatePublicSite();
    return {
      ok: true,
      message: input.id ? "อัปเดตหมวดหมู่แล้ว" : "เพิ่มหมวดหมู่ใหม่แล้ว",
    };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "บันทึกหมวดหมู่ไม่สำเร็จ"),
    };
  }
}

export async function reorderCategoriesAction(
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    for (let i = 0; i < orderedIds.length; i++) {
      await supabase
        .from("categories")
        .update({ sort_order: i + 1 })
        .eq("id", orderedIds[i]);
    }
    revalidatePublicSite();
    return { ok: true, message: "บันทึกลำดับหมวดหมู่แล้ว" };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "เรียงลำดับหมวดหมู่ไม่สำเร็จ"),
    };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidatePublicSite();
    return { ok: true, message: "ลบหมวดหมู่เรียบร้อยแล้ว" };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "ไม่สามารถลบหมวดหมู่ได้"),
    };
  }
}

// ============================================================================
// BUNDLES CRUD
// ============================================================================

export async function saveBundleAction(
  rawInput: BundleFormInput
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const parsed = bundleFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลคอลเลกชันไม่ถูกต้อง",
      };
    }
    const input = parsed.data;
    const payload = {
      name: input.name,
      slug: input.slug,
      description: input.description,
      cover_url: input.cover_url?.trim() || null,
      price: input.price ?? null,
      is_published: input.is_published,
    };

    let bundleId = input.id || "";
    if (bundleId) {
      const { error } = await supabase
        .from("bundles")
        .update(payload)
        .eq("id", bundleId);
      if (error)
        return {
          ok: false,
          message: error.code === "23505" ? "Slug ซ้ำ" : error.message,
        };
    } else {
      const { data, error } = await supabase
        .from("bundles")
        .insert(payload)
        .select("id")
        .single();
      if (error || !data) {
        return {
          ok: false,
          message:
            error?.code === "23505"
              ? "Slug ซ้ำ"
              : error?.message || "สร้างไม่สำเร็จ",
        };
      }
      bundleId = data.id;
    }

    // Sync bundle_items
    await supabase.from("bundle_items").delete().eq("bundle_id", bundleId);
    const uniqueProductIds = Array.from(new Set(input.product_ids));
    if (uniqueProductIds.length > 0) {
      await supabase.from("bundle_items").insert(
        uniqueProductIds.map((pid) => ({
          bundle_id: bundleId,
          product_id: pid,
        }))
      );
    }

    // Sync price_mode into site_settings["bundle_price_modes"]
    if (input.price_mode) {
      const { data: existingModesRow } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "bundle_price_modes")
        .maybeSingle();

      const nextModesMap: Record<string, string> =
        existingModesRow?.value &&
        typeof existingModesRow.value === "object" &&
        !Array.isArray(existingModesRow.value)
          ? { ...(existingModesRow.value as Record<string, string>) }
          : {};

      nextModesMap[input.slug] = input.price_mode;

      await supabase.from("site_settings").upsert(
        {
          key: "bundle_price_modes",
          value: nextModesMap,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }

    revalidatePublicSite([`/collections/${input.slug}`]);
    return {
      ok: true,
      message: input.id ? "อัปเดตคอลเลกชันแล้ว" : "สร้างคอลเลกชันใหม่แล้ว",
    };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "บันทึกคอลเลกชันไม่สำเร็จ"),
    };
  }
}

export async function deleteBundleAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const { error } = await supabase.from("bundles").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidatePublicSite();
    return { ok: true, message: "ลบคอลเลกชันเรียบร้อยแล้ว" };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "ไม่สามารถลบคอลเลกชันได้"),
    };
  }
}

// ============================================================================
// SITE SETTINGS
// ============================================================================

export async function saveSiteSettingsAction(
  rawInput: SiteSettingsFormInput
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const parsed = siteSettingsFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลตั้งค่าไม่ถูกต้อง",
      };
    }

    const input = parsed.data;
    const now = new Date().toISOString();
    const rows = [
      { key: "hero", value: input.hero, updated_at: now },
      { key: "stats", value: input.stats, updated_at: now },
      { key: "social", value: input.social, updated_at: now },
      { key: "footer", value: input.footer, updated_at: now },
    ];

    const { error } = await supabase
      .from("site_settings")
      .upsert(rows, { onConflict: "key" });
    if (error) return { ok: false, message: error.message };

    revalidatePublicSite();
    return {
      ok: true,
      message: "บันทึกเนื้อหาหน้าแรกเรียบร้อยแล้ว — หน้าเว็บจริงอัปเดตทันที!",
    };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "ไม่สามารถบันทึกการตั้งค่าได้"),
    };
  }
}

export async function saveHomeStatsAction(
  rawInput: HomeStatsOnlyInput
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const parsed = homeStatsOnlySchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลสถิติไม่ถูกต้อง",
      };
    }

    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "stats",
        value: parsed.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    if (error) return { ok: false, message: error.message };

    revalidatePublicSite();
    return {
      ok: true,
      message: "บันทึกสถิติหน้าแรกเรียบร้อยแล้ว",
    };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "ไม่สามารถบันทึกสถิติหน้าแรกได้"),
    };
  }
}

// ============================================================================
// RANKINGS & TRUSTED SERVERS
// ============================================================================

export async function saveRankingsAction(
  rawInput: RankingsFormInput
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const parsed = rankingsFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลอันดับและเซิร์ฟเวอร์ไม่ถูกต้อง",
      };
    }

    const now = new Date().toISOString();
    const sortedLeaderboard = [...parsed.data.leaderboard].sort((a, b) => b.amount - a.amount);
    const rows = [
      { key: "leaderboard", value: sortedLeaderboard, updated_at: now },
      { key: "trusted_servers", value: parsed.data.trustedServers, updated_at: now },
    ];

    const { error } = await supabase
      .from("site_settings")
      .upsert(rows, { onConflict: "key" });
    if (error) return { ok: false, message: error.message };

    revalidatePublicSite();
    return {
      ok: true,
      message: "บันทึกอันดับลูกค้าและรายชื่อเซิร์ฟเวอร์เรียบร้อยแล้ว",
    };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "ไม่สามารถบันทึกข้อมูลอันดับได้"),
    };
  }
}

// ============================================================================
// PROMOTIONS & DISCOUNTS (FOR CHAT QUOTATIONS)
// ============================================================================

export async function savePromotionsAction(
  rawInput: PromotionsFormInput
): Promise<ActionResult> {
  try {
    const { supabase } = await requireWritableAdmin();
    const parsed = promotionsFormSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลโปรโมชั่นไม่ถูกต้อง",
      };
    }

    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "chat_promotions",
        value: parsed.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    if (error) return { ok: false, message: error.message };

    revalidatePublicSite();
    return {
      ok: true,
      message: "บันทึกตัวเลือกส่วนลดและโปรโมชั่นเรียบร้อยแล้ว",
    };
  } catch (err) {
    return {
      ok: false,
      message: getActionErrorMessage(err, "ไม่สามารถบันทึกโปรโมชั่นได้"),
    };
  }
}
