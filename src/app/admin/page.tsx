import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Box, CheckCircle2, FileEdit, FolderTree, Package, ArrowRight, Plus } from "lucide-react";
import { getAdminSession } from "@/lib/supabase/server";
import { getAllCategoriesAdmin, getAllProductsAdmin } from "@/lib/data/products";
import { getAllBundlesAdmin } from "@/lib/data/bundles";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [products, categories, bundles] = await Promise.all([
    getAllProductsAdmin(),
    getAllCategoriesAdmin(),
    getAllBundlesAdmin(),
  ]);

  const publishedCount = products.filter((p) => p.is_published).length;
  const draftCount = products.length - publishedCount;
  const recentProducts = products.slice(0, 6);

  const statCards = [
    { label: "สินค้าทั้งหมด", value: products.length, icon: Box, href: "/admin/products" },
    { label: "เผยแพร่อยู่", value: publishedCount, icon: CheckCircle2, href: "/admin/products" },
    { label: "แบบร่าง (Draft)", value: draftCount, icon: FileEdit, href: "/admin/products" },
    { label: "คอลเลกชัน (Bundles)", value: bundles.length, icon: Package, href: "/admin/bundles" },
    { label: "หมวดหมู่", value: categories.length, icon: FolderTree, href: "/admin/categories" },
  ];

  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
              Dashboard ภาพรวมร้าน
            </h1>
            <p className="text-sm text-text-muted mt-1">
              จัดการโมเดล 3D, รูปสินค้า (01 / G01), คอลเลกชัน และเนื้อหาหน้าแรกได้ทันทีโดยไม่ต้อง deploy ใหม่
            </p>
          </div>
          <Link
            href="/admin/products?new=1"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-accent hover:bg-accent-hover text-white text-sm font-semibold shadow-glow transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มสินค้าใหม่</span>
          </Link>
        </div>

        {/* Counts Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="glass-card rounded-2xl p-5 hover:border-accent/45 transition-all flex flex-col justify-between gap-4 group"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-text font-mono">{card.value}</div>
                  <div className="text-xs text-text-muted mt-0.5 group-hover:text-accent transition-colors">
                    {card.label}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Recent Products */}
        <div className="glass-card rounded-card-lg p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-text">สินค้าล่าสุด</h2>
              <p className="text-xs text-text-muted">รายการสินค้าที่เพิ่มหรือแก้ไขล่าสุดในฐานข้อมูล</p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
            >
              <span>จัดการทั้งหมด</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-muted">
              ยังไม่มีสินค้าในฐานข้อมูล — กด &quot;เพิ่มสินค้าใหม่&quot; หรือรัน{" "}
              <code className="font-mono text-accent">supabase/seed.sql</code> เพื่อเริ่มได้เลย
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentProducts.map((p) => (
                <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative w-12 h-12 rounded-xl bg-surface-2 border border-border overflow-hidden shrink-0">
                      <Image
                        src={p.thumbnail_url}
                        alt={p.name}
                        fill
                        className="object-contain p-1"
                        sizes="48px"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-text truncate">{p.name}</div>
                      <div className="text-xs text-text-muted flex items-center gap-2">
                        <span>{p.category?.name || "ไม่ระบุหมวดหมู่"}</span>
                        <span>•</span>
                        <span className="font-mono text-accent">{formatPrice(p.price, p.price_mode)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={
                        p.is_published
                          ? "px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium"
                          : "px-2.5 py-1 rounded-full bg-surface-2 border border-border text-text-muted text-[11px] font-medium"
                      }
                    >
                      {p.is_published ? "เผยแพร่" : "ฉบับร่าง"}
                    </span>
                    <Link
                      href={`/admin/products?edit=${p.id}`}
                      className="px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text-muted hover:text-accent transition-colors"
                    >
                      แก้ไข
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
