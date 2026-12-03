import { mockBundles } from "@/data/mock";
import {
  createPublicSupabaseClient,
  createServerSupabaseClient,
  getAdminSession,
} from "@/lib/supabase/server";
import { Bundle, ItemType, PedGender, Product } from "@/types/product";

interface RawBundleItemProduct {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category_id: string | null;
  ped_gender: string;
  item_type: string;
  price: number | null;
  thumbnail_url: string | null;
  group_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
}

interface RawBundleRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  cover_url: string | null;
  price: number | null;
  is_published: boolean;
  created_at: string | null;
  bundle_items?: { products?: RawBundleItemProduct | RawBundleItemProduct[] | null }[] | null;
}

const BUNDLE_SELECT = `
  id, slug, name, description, cover_url, price, is_published, created_at,
  bundle_items (
    products (
      id, slug, name, description, category_id, ped_gender, item_type,
      price, thumbnail_url, group_image_url, is_featured, is_published
    )
  )
`;

function mapBundleRow(row: RawBundleRow): Bundle {
  const products: Product[] = [];
  for (const item of row.bundle_items || []) {
    const rawP = Array.isArray(item.products) ? item.products[0] : item.products;
    if (!rawP) continue;
    products.push({
      id: rawP.id,
      slug: rawP.slug,
      name: rawP.name,
      description: rawP.description || "",
      category_id: rawP.category_id || "",
      ped_gender: (rawP.ped_gender as PedGender) || "both",
      item_type: (rawP.item_type as ItemType) || "prop",
      price: rawP.price !== null && rawP.price !== undefined ? Number(rawP.price) : undefined,
      thumbnail_url: rawP.thumbnail_url || "/images/placeholders/cap.svg",
      group_image_url: rawP.group_image_url || undefined,
      is_featured: Boolean(rawP.is_featured),
      is_published: Boolean(rawP.is_published),
    });
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description || "",
    cover_url: row.cover_url || undefined,
    price: row.price !== null && row.price !== undefined ? Number(row.price) : undefined,
    is_published: Boolean(row.is_published),
    created_at: row.created_at || undefined,
    products,
  };
}

export async function getBundles(): Promise<Bundle[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return mockBundles.filter((b) => b.is_published);
  }

  try {
    const { data, error } = await supabase
      .from("bundles")
      .select(BUNDLE_SELECT)
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error || !data) {
      return mockBundles.filter((b) => b.is_published);
    }

    return (data as unknown as RawBundleRow[]).map(mapBundleRow);
  } catch {
    return mockBundles.filter((b) => b.is_published);
  }
}

export async function getAllBundlesAdmin(): Promise<Bundle[]> {
  const session = await getAdminSession();
  const supabase = session?.supabase ?? createServerSupabaseClient();
  if (!supabase) return mockBundles;

  const { data, error } = await supabase
    .from("bundles")
    .select(BUNDLE_SELECT)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as unknown as RawBundleRow[]).map(mapBundleRow);
}
