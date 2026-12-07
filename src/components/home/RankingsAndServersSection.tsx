"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Trophy,
  Crown,
  Server,
  User,
  ShieldCheck,
  ExternalLink,
  ArrowRight,
  Pencil,
  Sparkles,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { LeaderboardEntry, TrustedServerItem } from "@/types/product";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface RankingsAndServersSectionProps {
  leaderboard: LeaderboardEntry[];
  trustedServers: TrustedServerItem[];
  /** When true (on Home page), shows a compact preview with a "ดูจัดอันดับทั้งหมด" link */
  compact?: boolean;
}

const RANK_STYLES = [
  {
    ring: "border-amber-400/60 bg-gradient-to-b from-amber-500/15 via-surface/85 to-surface/90 shadow-[0_0_30px_rgba(251,191,36,0.18)]",
    badge: "bg-amber-400 text-slate-950",
    rankLabel: "#1",
    iconColor: "text-amber-400",
  },
  {
    ring: "border-slate-300/45 bg-gradient-to-b from-slate-300/10 via-surface/85 to-surface/90",
    badge: "bg-slate-300 text-slate-950",
    rankLabel: "#2",
    iconColor: "text-slate-300",
  },
  {
    ring: "border-orange-400/45 bg-gradient-to-b from-orange-500/10 via-surface/85 to-surface/90",
    badge: "bg-orange-400 text-slate-950",
    rankLabel: "#3",
    iconColor: "text-orange-400",
  },
];

export function RankingsAndServersSection({
  leaderboard,
  trustedServers,
  compact = false,
}: RankingsAndServersSectionProps) {
  const { isAdmin } = useAuth();
  const { locale } = useLanguage();

  const sortedLeaderboard = [...leaderboard].sort((a, b) => b.amount - a.amount);
  const displayedLeaderboard = compact ? sortedLeaderboard.slice(0, 6) : sortedLeaderboard;
  const topThree = displayedLeaderboard.slice(0, 3);
  const restLeaderboard = displayedLeaderboard.slice(3);
  const displayedServers = compact ? trustedServers.slice(0, 8) : trustedServers;

  const numLocale = locale === "ru" ? "ru-RU" : locale === "en" ? "en-US" : "th-TH";

  const copy =
    locale === "en"
      ? {
          rankEyebrow: "TOP SUPPORTERS & SERVERS",
          rankTitle: "Top Spenders & FiveM Servers",
          rankSubtitle:
            "Customers and FiveM servers with the highest cumulative support at Lowpoly Studio.",
          viewAllRankings: "View Full Rankings",
          manageAdmin: "Manage Rankings & Servers (Admin)",
          emptyRankTitle: "Rankings will be updated soon",
          emptyRankDesc: "Admins can add top customers and servers with avatars and amounts anytime.",
          serverType: "Server",
          customerType: "Customer",
          totalSupport: "Total Support",
          trustedEyebrow: "TRUSTED BY FIVEM COMMUNITIES",
          trustedTitle: "Servers That Purchase & Trust Us",
          trustedSubtitle:
            "FiveM servers using Lowpoly Studio 3D models, fashion props, and particle auras.",
          emptyServerTitle: "Partner & Client Servers",
          emptyServerDesc: "Admins can add trusted server logos and details from the Admin panel.",
          visitServer: "Visit Server",
        }
      : locale === "ru"
        ? {
            rankEyebrow: "ТОП ПОКУПАТЕЛЕЙ И СЕРВЕРОВ",
            rankTitle: "Лидеры поддержки и серверы FiveM",
            rankSubtitle:
              "Клиенты и серверы FiveM с наибольшей суммой покупок в Lowpoly Studio.",
            viewAllRankings: "Полный рейтинг",
            manageAdmin: "Редактировать рейтинг и серверы (Admin)",
            emptyRankTitle: "Рейтинг скоро обновится",
            emptyRankDesc: "Администратор может добавить клиентов, аватары и суммы в панели управления.",
            serverType: "Сервер",
            customerType: "Клиент",
            totalSupport: "Сумма",
            trustedEyebrow: "НАМ ДОВЕРЯЮТ СЕРВЕРЫ FIVEM",
            trustedTitle: "Серверы, которые покупают у нас",
            trustedSubtitle:
              "Проекты FiveM, использующие 3D-модели, аксессуары и ауры от Lowpoly Studio.",
            emptyServerTitle: "Список серверов-партнёров",
            emptyServerDesc: "Администратор может добавить логотипы и описания серверов в панели.",
            visitServer: "Открыть",
          }
        : {
            rankEyebrow: "TOP SUPPORTERS & FIVEM SERVERS",
            rankTitle: "อันดับลูกค้า & เซิร์ฟเวอร์ที่เติมเยอะที่สุด",
            rankSubtitle:
              "ขอขอบคุณลูกค้าและเซิร์ฟเวอร์ FiveM ที่ให้การสนับสนุนผลงานของ Lowpoly Studio มาอย่างต่อเนื่อง",
            viewAllRankings: "ดูอันดับทั้งหมด",
            manageAdmin: "จัดการอันดับ & รายชื่อเซิร์ฟเวอร์ (Admin)",
            emptyRankTitle: "ยังไม่มีข้อมูลอันดับในขณะนี้",
            emptyRankDesc:
              "แอดมินสามารถเพิ่มรายชื่อลูกค้า/เซิร์ฟเวอร์ อัปโหลดรูป และใส่ยอดเงินได้จากหน้าจัดการหลังบ้าน",
            serverType: "เซิร์ฟเวอร์",
            customerType: "ลูกค้า",
            totalSupport: "ยอดสนับสนุนสะสม",
            trustedEyebrow: "TRUSTED FIVEM SERVERS",
            trustedTitle: "รายชื่อเซิร์ฟเวอร์ที่ซื้อกับเรา & เซิร์ฟเวอร์ที่ไว้วางใจ",
            trustedSubtitle:
              "เซิร์ฟเวอร์ FiveM ที่เลือกใช้โมเดล 3D, แฟชั่น และออร่าลิขสิทธิ์แท้จาก Lowpoly Studio",
            emptyServerTitle: "กำลังอัปเดตรายชื่อเซิร์ฟเวอร์ที่ไว้วางใจ",
            emptyServerDesc:
              "แอดมินสามารถเพิ่มโลโก้ ชื่อเซิร์ฟเวอร์ และลิงก์ของเซิร์ฟเวอร์ที่ซื้อกับเราได้ทันที",
            visitServer: "เข้าสู่เซิร์ฟเวอร์",
          };

  return (
    <div className="flex flex-col">
      {/* Section 1: Top Customers / Top Servers */}
      <section className="py-16 sm:py-20 relative overflow-hidden border-t border-border/60">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[520px] h-[420px] ambient-glow-soft pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <ScrollReveal>
              <div className="inline-flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-widest mb-2">
                <Trophy className="w-3.5 h-3.5" />
                <span>{copy.rankEyebrow}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-text">
                {copy.rankTitle}
              </h2>
              <p className="mt-2 text-sm text-text-muted max-w-2xl leading-relaxed">
                {copy.rankSubtitle}
              </p>
            </ScrollReveal>

            <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
              {isAdmin && (
                <Link
                  href="/admin/rankings"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent/15 hover:bg-accent/25 border border-accent/40 text-accent text-xs font-semibold transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{copy.manageAdmin}</span>
                </Link>
              )}
              {compact && (
                <Link
                  href="/leaderboard"
                  className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-accent font-medium transition-colors group"
                >
                  <span>{copy.viewAllRankings}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
            </div>
          </div>

          {displayedLeaderboard.length === 0 ? (
            <div className="glass-card rounded-card-lg p-10 text-center flex flex-col items-center gap-3 border border-border">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-400/25 flex items-center justify-center text-amber-400">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-text">{copy.emptyRankTitle}</h3>
              <p className="text-xs sm:text-sm text-text-muted max-w-md">{copy.emptyRankDesc}</p>
              {isAdmin && (
                <Link
                  href="/admin/rankings"
                  className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-glow"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>เพิ่มอันดับลูกค้า / เซิร์ฟเวอร์เลย</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Top 3 Podium Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {topThree.map((entry, idx) => {
                  const style = RANK_STYLES[idx] ?? RANK_STYLES[2];
                  return (
                    <ScrollReveal key={entry.id} delay={idx * 0.08}>
                      <div
                        className={cn(
                          "relative rounded-card-lg border p-6 flex flex-col gap-4 h-full transition-transform duration-300 hover:-translate-y-1",
                          style.ring
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-surface-2 border border-border shrink-0 flex items-center justify-center">
                              {entry.avatarUrl ? (
                                <Image
                                  src={entry.avatarUrl}
                                  alt={entry.name}
                                  fill
                                  className="object-cover"
                                  sizes="56px"
                                />
                              ) : entry.type === "server" ? (
                                <Server className="w-6 h-6 text-accent" />
                              ) : (
                                <User className="w-6 h-6 text-accent" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={cn(
                                    "px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider",
                                    style.badge
                                  )}
                                >
                                  {style.rankLabel}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-surface-2 border border-border text-[10px] font-medium text-text-muted">
                                  {entry.type === "server" ? copy.serverType : copy.customerType}
                                </span>
                              </div>
                              <h3 className="text-lg font-extrabold text-text truncate mt-1">
                                {entry.name}
                              </h3>
                            </div>
                          </div>
                          <Crown className={cn("w-6 h-6 shrink-0", style.iconColor)} />
                        </div>

                        {(entry.badge || entry.note) && (
                          <div className="flex flex-col gap-1.5">
                            {entry.badge && (
                              <span className="inline-flex items-center gap-1 self-start px-2.5 py-0.5 rounded-full bg-accent/15 border border-accent/30 text-accent text-[11px] font-semibold">
                                <Sparkles className="w-3 h-3" />
                                <span>{entry.badge}</span>
                              </span>
                            )}
                            {entry.note && (
                              <p className="text-xs text-text-muted leading-relaxed line-clamp-2">
                                {entry.note}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="mt-auto pt-4 border-t border-border/80 flex items-baseline justify-between gap-2">
                          <span className="text-xs text-text-muted">{copy.totalSupport}</span>
                          <span className="text-2xl font-extrabold font-mono text-accent">
                            ฿{entry.amount.toLocaleString(numLocale)}
                          </span>
                        </div>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>

              {/* Rank #4+ List */}
              {restLeaderboard.length > 0 && (
                <div className="glass-card rounded-card-lg divide-y divide-border overflow-hidden">
                  {restLeaderboard.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-surface-2/40 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-surface-2 border border-border flex items-center justify-center font-mono text-xs font-bold text-text-muted shrink-0">
                          #{idx + 4}
                        </span>
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-surface-2 border border-border shrink-0 flex items-center justify-center">
                          {entry.avatarUrl ? (
                            <Image
                              src={entry.avatarUrl}
                              alt={entry.name}
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : entry.type === "server" ? (
                            <Server className="w-4 h-4 text-accent" />
                          ) : (
                            <User className="w-4 h-4 text-accent" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-text truncate">
                              {entry.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-surface-2 border border-border text-[10px] text-text-muted">
                              {entry.type === "server" ? copy.serverType : copy.customerType}
                            </span>
                            {entry.badge && (
                              <span className="px-2 py-0.5 rounded-full bg-accent/15 border border-accent/30 text-[10px] font-semibold text-accent">
                                {entry.badge}
                              </span>
                            )}
                          </div>
                          {entry.note && (
                            <p className="text-xs text-text-muted truncate mt-0.5">{entry.note}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-base sm:text-lg font-extrabold font-mono text-accent shrink-0">
                        ฿{entry.amount.toLocaleString(numLocale)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Trusted FiveM Servers */}
      <section className="py-16 sm:py-20 relative overflow-hidden border-t border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <ScrollReveal>
              <div className="inline-flex items-center gap-2 text-accent text-xs font-semibold uppercase tracking-widest mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{copy.trustedEyebrow}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-text">
                {copy.trustedTitle}
              </h2>
              <p className="mt-2 text-sm text-text-muted max-w-2xl leading-relaxed">
                {copy.trustedSubtitle}
              </p>
            </ScrollReveal>

            {isAdmin && (
              <Link
                href="/admin/rankings"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text hover:text-accent transition-colors self-start md:self-auto"
              >
                <Pencil className="w-3.5 h-3.5 text-accent" />
                <span>เพิ่ม/แก้ไขเซิร์ฟเวอร์</span>
              </Link>
            )}
          </div>

          {displayedServers.length === 0 ? (
            <div className="glass-card rounded-card-lg p-10 text-center flex flex-col items-center gap-3 border border-border">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/25 flex items-center justify-center text-accent">
                <Server className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-text">{copy.emptyServerTitle}</h3>
              <p className="text-xs sm:text-sm text-text-muted max-w-md">{copy.emptyServerDesc}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {displayedServers.map((server, idx) => (
                <ScrollReveal key={server.id} delay={Math.min(idx * 0.05, 0.3)}>
                  <div className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col gap-3.5 h-full">
                    <div className="flex items-center gap-3.5">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-2 border border-border shrink-0 flex items-center justify-center">
                        {server.logoUrl ? (
                          <Image
                            src={server.logoUrl}
                            alt={server.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          <Server className="w-5 h-5 text-accent" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold text-text truncate">
                          {server.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Verified Client</span>
                        </span>
                      </div>
                    </div>

                    {server.description && (
                      <p className="text-xs text-text-muted leading-relaxed line-clamp-2">
                        {server.description}
                      </p>
                    )}

                    <div className="mt-auto pt-3 border-t border-border/70 flex items-center justify-between gap-2 text-xs">
                      {server.totalSpent && server.totalSpent > 0 ? (
                        <span className="font-mono font-bold text-accent">
                          ฿{server.totalSpent.toLocaleString(numLocale)}
                        </span>
                      ) : (
                        <span className="text-[11px] text-text-muted font-mono">FiveM Server</span>
                      )}

                      {server.discordUrl && (
                        <a
                          href={server.discordUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-accent hover:underline font-medium"
                        >
                          <span>{copy.visitServer}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
