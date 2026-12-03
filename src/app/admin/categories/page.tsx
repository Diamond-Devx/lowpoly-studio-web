import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/server";
import { getAllCategoriesAdmin } from "@/lib/data/products";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const categories = await getAllCategoriesAdmin();
  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <CategoriesManager initialCategories={categories} />
    </AdminShell>
  );
}
