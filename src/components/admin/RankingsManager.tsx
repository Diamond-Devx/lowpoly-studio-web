"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Trophy,
  Server,
  Plus,
  Trash2,
  Save,
  Upload,
  Loader2,
  ExternalLink,
  User,
} from "lucide-react";
import { LeaderboardEntry, TrustedServerItem } from "@/types/product";
import { saveRankingsAction } from "@/app/admin/actions";
import { uploadProcessedImage } from "@/lib/admin/storage";
import { useAdminToast } from "@/components/admin/AdminToast";
import { Button } from "@/components/ui/Button";

interface RankingsManagerProps {
  initialLeaderboard: LeaderboardEntry[];
  initialTrustedServers: TrustedServerItem[];
}

export function RankingsManager({
  initialLeaderboard,
  initialTrustedServers,
}: RankingsManagerProps) {
  const { showToast } = useAdminToast();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(initialLeaderboard);
  const [trustedServers, setTrustedServers] =
    useState<TrustedServerItem[]>(initialTrustedServers);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const addLeaderboardRow = () => {
    setLeaderboard((prev) => [
      ...prev,
      {
        id: `lb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        name: "",
        type: "server",
        avatarUrl: "",
        amount: 0,
        badge: "VIP Supporter",
        note: "",
      },
    ]);
  };

  const updateLeaderboardRow = (id: string, patch: Partial<LeaderboardEntry>) => {
    setLeaderboard((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const removeLeaderboardRow = (id: string) => {
    setLeaderboard((prev) => prev.filter((row) => row.id !== id));
  };

  const addTrustedServer = () => {
    setTrustedServers((prev) => [
      ...prev,
      {
        id: `srv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        name: "",
        logoUrl: "",
        description: "",
        discordUrl: "",
        totalSpent: undefined,
      },
    ]);
  };

  const updateTrustedServer = (id: string, patch: Partial<TrustedServerItem>) => {
    setTrustedServers((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const removeTrustedServer = (id: string) => {
    setTrustedServers((prev) => prev.filter((row) => row.id !== id));
  };

  const handleUploadImage = async (
    file: File,
    uploadId: string,
    prefix: string,
    onUrl: (url: string) => void
  ) => {
    setUploadingKey(uploadId);
    try {
      const res = await uploadProcessedImage(file, {
        prefix: prefix || "avatar",
        suffixTag: "cover",
        burnWatermark: false,
      });
      onUrl(res.publicUrl);
      showToast(`อัปโหลดรูปเรียบร้อย (${res.outputKB} KB)`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "อัปโหลดรูปไม่สำเร็จ", "error");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const cleanedLeaderboard = leaderboard
        .filter((item) => item.name.trim().length > 0)
        .map((item) => ({
          ...item,
          name: item.name.trim(),
          avatarUrl: item.avatarUrl?.trim() || "",
          badge: item.badge?.trim() || "",
          note: item.note?.trim() || "",
          amount: Math.max(0, Number(item.amount) || 0),
        }));

      const cleanedServers = trustedServers
        .filter((item) => item.name.trim().length > 0)
        .map((item) => ({
          ...item,
          name: item.name.trim(),
          logoUrl: item.logoUrl?.trim() || "",
          description: item.description?.trim() || "",
          discordUrl: item.discordUrl?.trim() || "",
          totalSpent:
            item.totalSpent !== undefined && item.totalSpent !== null && !Number.isNaN(Number(item.totalSpent))
              ? Math.max(0, Number(item.totalSpent))
              : undefined,
        }));

      const res = await saveRankingsAction({
        leaderboard: cleanedLeaderboard,
        trustedServers: cleanedServers,
      });

      if (!res.ok) {
        showToast(res.message || "บันทึกข้อมูลไม่สำเร็จ", "error");
        return;
      }

      setLeaderboard([...cleanedLeaderboard].sort((a, b) => b.amount - a.amount));
      setTrustedServers(cleanedServers);
      showToast(res.message || "บันทึกอันดับลูกค้าและรายชื่อเซิร์ฟเวอร์แล้ว");
    });
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
            จัดการอันดับลูกค้า &amp; เซิร์ฟเวอร์ที่ไว้วางใจ
          </h1>
          <p className="text-sm text-text-muted mt-1">
            เพิ่ม/แก้ไขรูปโปรไฟล์ โลโก้ และยอดเงิน เพื่อแสดงด้านล่างของหน้าแรกและหน้า &ldquo;จัดอันดับ&rdquo;
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Link
            href="/leaderboard"
            target="_blank"
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-surface-2 border border-border text-xs font-medium text-text hover:text-accent hover:border-accent/40 transition-colors"
          >
            <span>ดูหน้าจัดอันดับ</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Button type="submit" disabled={isPending}>
            <Save className="w-4 h-4" />
            <span>{isPending ? "กำลังบันทึก..." : "บันทึกทั้งหมด"}</span>
          </Button>
        </div>
      </div>

      {/* Part 1: Top Customers / Top Servers */}
      <section className="glass-card rounded-card-lg p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>อันดับลูกค้า / เซิร์ฟเวอร์ที่เติมเงินเยอะที่สุด ({leaderboard.length})</span>
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              ระบบจะเรียงลำดับจากยอดเงินมากไปน้อยให้อัตโนมัติหลังกดบันทึก
            </p>
          </div>
          <button
            type="button"
            onClick={addLeaderboardRow}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>เพิ่มอันดับลูกค้า / เซิร์ฟเวอร์</span>
          </button>
        </div>

        {leaderboard.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-border text-center text-xs text-text-muted">
            ยังไม่มีรายชื่ออันดับ กด &ldquo;เพิ่มอันดับลูกค้า / เซิร์ฟเวอร์&rdquo; เพื่อเริ่มเพิ่มได้เลย
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {leaderboard.map((entry, idx) => {
              const uploadId = `lb-${entry.id}`;
              return (
                <div
                  key={entry.id}
                  className="p-4 rounded-2xl bg-surface-2/60 border border-border flex flex-col gap-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-400 font-mono">
                      อันดับ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLeaderboardRow(entry.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ลบ</span>
                    </button>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Avatar preview + upload */}
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <div className="relative w-16 h-16 rounded-2xl bg-surface border border-border overflow-hidden flex items-center justify-center">
                        {entry.avatarUrl ? (
                          <Image
                            src={entry.avatarUrl}
                            alt={entry.name || "avatar"}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        ) : entry.type === "server" ? (
                          <Server className="w-6 h-6 text-accent" />
                        ) : (
                          <User className="w-6 h-6 text-accent" />
                        )}
                      </div>
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-[11px] font-semibold cursor-pointer">
                        {uploadingKey === uploadId ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Upload className="w-3 h-3" />
                        )}
                        <span>อัปโหลดรูป</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleUploadImage(f, uploadId, `rank-${idx + 1}`, (url) =>
                                updateLeaderboardRow(entry.id, { avatarUrl: url })
                              );
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>

                    {/* Fields */}
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-text-muted mb-1">
                          ชื่อลูกค้า / ชื่อเซิร์ฟเวอร์ *
                        </label>
                        <input
                          type="text"
                          required
                          value={entry.name}
                          onChange={(e) =>
                            updateLeaderboardRow(entry.id, { name: e.target.value })
                          }
                          placeholder="เช่น Diamond City RP"
                          className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-text-muted mb-1">ประเภท</label>
                        <select
                          value={entry.type}
                          onChange={(e) =>
                            updateLeaderboardRow(entry.id, {
                              type: e.target.value as "server" | "customer",
                            })
                          }
                          className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs text-text focus:outline-none focus:border-accent"
                        >
                          <option value="server" className="bg-surface">เซิร์ฟเวอร์ (Server)</option>
                          <option value="customer" className="bg-surface">ลูกค้า (Customer)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-text-muted mb-1">
                          ยอดเงิน (บาท) *
                        </label>
                        <input
                          type="number"
                          min="0"
                          required
                          value={entry.amount}
                          onChange={(e) =>
                            updateLeaderboardRow(entry.id, { amount: Number(e.target.value) || 0 })
                          }
                          className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-sm font-mono font-bold text-accent focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-text-muted mb-1">
                          ป้ายตำแหน่ง (Badge)
                        </label>
                        <input
                          type="text"
                          value={entry.badge || ""}
                          onChange={(e) =>
                            updateLeaderboardRow(entry.id, { badge: e.target.value })
                          }
                          placeholder="เช่น Top Supporter / VIP"
                          className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-xs text-text focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-text-muted mb-1">
                          URL รูปภาพ (ใส่เองได้)
                        </label>
                        <input
                          type="text"
                          value={entry.avatarUrl || ""}
                          onChange={(e) =>
                            updateLeaderboardRow(entry.id, { avatarUrl: e.target.value })
                          }
                          placeholder="https://... หรือ /images/..."
                          className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-[11px] font-mono text-text focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-text-muted mb-1">
                          หมายเหตุสั้นๆ (ไม่บังคับ)
                        </label>
                        <input
                          type="text"
                          value={entry.note || ""}
                          onChange={(e) =>
                            updateLeaderboardRow(entry.id, { note: e.target.value })
                          }
                          placeholder="เช่น สนับสนุนแพ็กเกจ Fashion & Aura ครบเซต"
                          className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-xs text-text focus:outline-none focus:border-accent"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Part 2: Trusted Servers */}
      <section className="glass-card rounded-card-lg p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text flex items-center gap-2">
              <Server className="w-4 h-4 text-accent" />
              <span>รายชื่อเซิร์ฟเวอร์ที่ซื้อกับเรา / เซิร์ฟเวอร์ที่ไว้วางใจ ({trustedServers.length})</span>
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              แสดงเป็นการ์ดโชว์เซิร์ฟเวอร์พันธมิตรและลูกค้าด้านล่างหน้าแรกและหน้าจัดอันดับ
            </p>
          </div>
          <button
            type="button"
            onClick={addTrustedServer}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>เพิ่มเซิร์ฟเวอร์</span>
          </button>
        </div>

        {trustedServers.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-border text-center text-xs text-text-muted">
            ยังไม่มีรายชื่อเซิร์ฟเวอร์ กด &ldquo;เพิ่มเซิร์ฟเวอร์&rdquo; เพื่อเริ่มเพิ่มได้เลย
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {trustedServers.map((srv, idx) => {
              const uploadId = `srv-${srv.id}`;
              return (
                <div
                  key={srv.id}
                  className="p-4 rounded-2xl bg-surface-2/60 border border-border flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-accent font-mono">
                      เซิร์ฟเวอร์ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeTrustedServer(srv.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ลบ</span>
                    </button>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex flex-col items-center gap-1.5 shrink-0">
                      <div className="relative w-14 h-14 rounded-xl bg-surface border border-border overflow-hidden flex items-center justify-center">
                        {srv.logoUrl ? (
                          <Image
                            src={srv.logoUrl}
                            alt={srv.name || "server"}
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        ) : (
                          <Server className="w-5 h-5 text-accent" />
                        )}
                      </div>
                      <label className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-[10px] font-semibold cursor-pointer">
                        {uploadingKey === uploadId ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Upload className="w-3 h-3" />
                        )}
                        <span>โลโก้</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleUploadImage(f, uploadId, `server-${idx + 1}`, (url) =>
                                updateTrustedServer(srv.id, { logoUrl: url })
                              );
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>

                    <div className="flex-1 flex flex-col gap-2.5 min-w-0">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-text-muted mb-1">
                            ชื่อเซิร์ฟเวอร์ *
                          </label>
                          <input
                            type="text"
                            required
                            value={srv.name}
                            onChange={(e) =>
                              updateTrustedServer(srv.id, { name: e.target.value })
                            }
                            placeholder="เช่น Neon City FiveM"
                            className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-sm text-text focus:outline-none focus:border-accent"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-text-muted mb-1">
                            ยอดซื้อ (บาท, ไม่บังคับ)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={srv.totalSpent ?? ""}
                            onChange={(e) =>
                              updateTrustedServer(srv.id, {
                                totalSpent:
                                  e.target.value.trim() === "" ? undefined : Number(e.target.value),
                              })
                            }
                            placeholder="เว้นว่างถ้าไม่โชว์"
                            className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-text-muted mb-1">คำอธิบายสั้นๆ</label>
                        <input
                          type="text"
                          value={srv.description || ""}
                          onChange={(e) =>
                            updateTrustedServer(srv.id, { description: e.target.value })
                          }
                          placeholder="เช่น Roleplay Server · ใช้แพ็ก Fashion & Aura"
                          className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs text-text focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-text-muted mb-1">
                            URL รูปโลโก้
                          </label>
                          <input
                            type="text"
                            value={srv.logoUrl || ""}
                            onChange={(e) =>
                              updateTrustedServer(srv.id, { logoUrl: e.target.value })
                            }
                            placeholder="https://... หรือ /images/..."
                            className="w-full h-8 rounded-lg bg-surface border border-border px-2.5 text-[11px] font-mono text-text focus:outline-none focus:border-accent"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-text-muted mb-1">
                            ลิงก์ Discord / เว็บ (ไม่บังคับ)
                          </label>
                          <input
                            type="url"
                            value={srv.discordUrl || ""}
                            onChange={(e) =>
                              updateTrustedServer(srv.id, { discordUrl: e.target.value })
                            }
                            placeholder="https://discord.gg/..."
                            className="w-full h-8 rounded-lg bg-surface border border-border px-2.5 text-[11px] font-mono text-text focus:outline-none focus:border-accent"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </form>
  );
}
