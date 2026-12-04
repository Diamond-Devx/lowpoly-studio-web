import { getAllChatThreads } from "@/lib/chat/store";
import { AdminChatManager } from "@/components/admin/AdminChatManager";

export const dynamic = "force-dynamic";

export default async function AdminChatPage() {
  const threads = await getAllChatThreads();
  return <AdminChatManager initialThreads={threads} />;
}
