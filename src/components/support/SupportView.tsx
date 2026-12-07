"use client";

import Link from "next/link";
import {
  LifeBuoy,
  MessageCircle,
  Disc as DiscordIcon,
  HelpCircle,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Terminal,
  FileText,
  Clock,
} from "lucide-react";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/Button";

export function SupportView() {
  const { openDiscordModal } = useDiscordModal();
  const { locale } = useLanguage();

  const triggerLiveChat = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("lp:open-chat"));
    }
  };

  const copy =
    locale === "en"
      ? {
          backHome: "Back to Home",
          eyebrow: "HELP & SUPPORT CENTER",
          titlePrefix: "Need",
          titleAccent: "Help?",
          subtitle:
            "Get direct technical support for FiveM installation, custom orders, quotations, and corporate receipts.",
          liveChatTitle: "On-Site Live Chat (Beta)",
          liveChatDesc:
            "Chat directly with our admin team, request custom pricing, and receive itemized quotations with discounts right on the site.",
          liveChatBtn: "Open Live Chat",
          discordTitle: "Official Discord Support",
          discordDesc:
            "Open a support ticket on our official Discord server for fast file delivery, installation help, and updates.",
          discordBtn: "Join Discord Server",
          faqTitle: "Frequently Asked Questions",
          faqDesc:
            "Browse answers about ordering, FiveM installation, optimization, and Company Receipts (Experimental).",
          faqBtn: "View FAQ",
          termsTitle: "Terms of Service & Licensing",
          termsDesc:
            "Review license scope, server usage rules, and official support eligibility.",
          termsBtn: "Read Terms",
          quickGuideTitle: "Quick FiveM Resource Checklist",
          steps: [
            "Extract the delivered folder into your server's resources directory.",
            "Add ensure <resource_name> to your server.cfg file.",
            "Restart the server or run refresh && ensure <resource_name> in txAdmin console.",
            "Ensure you purchased directly from Lowpoly Studio for full technical support.",
          ],
          hoursNote: "Support Hours: Daily · Replies via Live Chat & Discord Ticket",
        }
      : locale === "ru"
        ? {
            backHome: "На главную",
            eyebrow: "ЦЕНТР ПОДДЕРЖКИ",
            titlePrefix: "Нужна",
            titleAccent: "помощь?",
            subtitle:
              "Техническая поддержка по установке в FiveM, заказам, коммерческим предложениям и документам.",
            liveChatTitle: "Онлайн-чат на сайте (Бета)",
            liveChatDesc:
              "Напишите администратору напрямую, запросите цену или получите коммерческое предложение со скидкой.",
            liveChatBtn: "Открыть чат",
            discordTitle: "Поддержка в Discord",
            discordDesc:
              "Создайте тикет на официальном Discord-сервере для быстрой доставки файлов и помощи с установкой.",
            discordBtn: "Перейти в Discord",
            faqTitle: "Частые вопросы (FAQ)",
            faqDesc: "Ответы о заказах, установке FiveM, лицензии и документах для компаний.",
            faqBtn: "Открыть FAQ",
            termsTitle: "Условия использования",
            termsDesc: "Правила лицензии, область применения и условия поддержки.",
            termsBtn: "Читать правила",
            quickGuideTitle: "Быстрая проверка установки FiveM",
            steps: [
              "Распакуйте папку с ресурсом в директорию resources вашего сервера.",
              "Добавьте строку ensure <имя_ресурса> в server.cfg.",
              "Перезапустите сервер или выполните refresh и ensure в консоли txAdmin.",
              "Поддержка предоставляется покупателям, купившим напрямую у Lowpoly Studio.",
            ],
            hoursNote: "Поддержка ежедневно через онлайн-чат и Discord",
          }
        : {
            backHome: "กลับสู่หน้าแรก",
            eyebrow: "HELP & SUPPORT CENTER",
            titlePrefix: "ศูนย์",
            titleAccent: "ช่วยเหลือ",
            subtitle:
              "ติดปัญหาการติดตั้งโมเดลใน FiveM ต้องการขอใบเสนอราคา หรือต้องการคำแนะนำจากทีมงาน ติดต่อเราได้ทันที",
            liveChatTitle: "แชทสอบถามหน้าเว็บ (ทดลอง)",
            liveChatDesc:
              "พูดคุยกับแอดมินโดยตรง สอบถามราคาสินค้า ขอใบเสนอราคาพร้อมส่วนลด และแจ้งเตือนทันทีเมื่อแอดมินตอบกลับ",
            liveChatBtn: "เปิดหน้าต่างแชทเลย",
            discordTitle: "ติดต่อทีมงานทาง Discord",
            discordDesc:
              "เปิด Ticket ในเซิร์ฟเวอร์ Discord ทางการ เพื่อรับไฟล์สินค้า แจ้งปัญหาการติดตั้ง หรือสั่งทำโมเดล Custom",
            discordBtn: "เข้าร่วม Discord Server",
            faqTitle: "คำถามที่พบบ่อย & ใบเสร็จบริษัท",
            faqDesc:
              "อ่านวิธีสั่งซื้อ การติดตั้ง FiveM และรายละเอียดการขอใบเสร็จรับเงินสำหรับบริษัท (ทดลอง)",
            faqBtn: "ไปที่หน้าคำถามที่พบบ่อย",
            termsTitle: "เงื่อนไขบริการ & ลิขสิทธิ์",
            termsDesc:
              "ตรวจสอบขอบเขตสิทธิ์การใช้งาน 1 เซิร์ฟเวอร์ ข้อห้าม และสิทธิ์การรับซัพพอร์ตจากร้าน",
            termsBtn: "อ่านเงื่อนไขบริการ",
            quickGuideTitle: "เช็กลิสต์เบื้องต้นก่อนติดตั้งใน FiveM",
            steps: [
              "แตกไฟล์โฟลเดอร์สินค้าที่ได้รับไปวางในโฟลเดอร์ resources ของเซิร์ฟเวอร์",
              "เพิ่มคำสั่ง ensure <ชื่อรีซอร์ส> ลงในไฟล์ server.cfg",
              "รีสตาร์ทเซิร์ฟเวอร์ หรือพิมพ์ refresh และ ensure ในคอนโซล txAdmin",
              "ร้านซัพพอร์ตเฉพาะผู้ซื้อที่สั่งซื้อกับ Lowpoly Studio โดยตรงเท่านั้น",
            ],
            hoursNote: "พร้อมดูแลทุกวันผ่านระบบแชทหน้าเว็บและ Discord Ticket",
          };

  return (
    <div className="relative min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="absolute top-8 left-1/2 -translate-x-1/2 w-[780px] h-[420px] ambient-glow-soft pointer-events-none -z-10" />

      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{copy.backHome}</span>
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs text-text-muted bg-surface-2 px-3 py-1.5 rounded-full border border-border">
          <Clock className="w-3.5 h-3.5 text-accent" />
          <span>{copy.hoursNote}</span>
        </span>
      </div>

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-semibold uppercase tracking-widest mb-4">
          <LifeBuoy className="w-3.5 h-3.5" />
          <span>{copy.eyebrow}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-text tracking-tight">
          {copy.titlePrefix} <span className="text-accent">{copy.titleAccent}</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-text-muted leading-relaxed">{copy.subtitle}</p>
      </div>

      {/* Support Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="glass-card glass-card-hover rounded-card-lg p-6 sm:p-7 border border-accent/35 flex flex-col justify-between gap-5">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-accent/15 border border-accent/35 flex items-center justify-center text-accent mb-4">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-text">{copy.liveChatTitle}</h2>
            <p className="text-sm text-text-muted mt-2 leading-relaxed">{copy.liveChatDesc}</p>
          </div>
          <Button variant="primary" onClick={triggerLiveChat} className="w-full sm:w-auto self-start shadow-glow">
            <MessageCircle className="w-4 h-4" />
            <span>{copy.liveChatBtn}</span>
          </Button>
        </div>

        <div className="glass-card glass-card-hover rounded-card-lg p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/25 flex items-center justify-center text-accent mb-4">
              <DiscordIcon className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-text">{copy.discordTitle}</h2>
            <p className="text-sm text-text-muted mt-2 leading-relaxed">{copy.discordDesc}</p>
          </div>
          <Button variant="secondary" onClick={() => openDiscordModal()} className="w-full sm:w-auto self-start">
            <DiscordIcon className="w-4 h-4 text-accent" />
            <span>{copy.discordBtn}</span>
          </Button>
        </div>

        <div className="glass-card glass-card-hover rounded-card-lg p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-surface-2 border border-border flex items-center justify-center text-accent mb-4">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-text">{copy.faqTitle}</h2>
            <p className="text-sm text-text-muted mt-2 leading-relaxed">{copy.faqDesc}</p>
          </div>
          <Link
            href="/faq"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            <span>{copy.faqBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="glass-card glass-card-hover rounded-card-lg p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-surface-2 border border-border flex items-center justify-center text-accent mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-text">{copy.termsTitle}</h2>
            <p className="text-sm text-text-muted mt-2 leading-relaxed">{copy.termsDesc}</p>
          </div>
          <Link
            href="/legal"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            <span>{copy.termsBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Quick FiveM Install Checklist */}
      <section className="glass-card rounded-card-lg p-6 sm:p-8">
        <h2 className="text-lg sm:text-xl font-extrabold text-text flex items-center gap-2.5 mb-5">
          <Terminal className="w-5 h-5 text-accent" />
          <span>{copy.quickGuideTitle}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {copy.steps.map((step, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-surface-2/70 border border-border flex items-start gap-3"
            >
              <span className="w-7 h-7 rounded-lg bg-accent/15 border border-accent/30 text-accent font-mono text-xs font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">{step}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-accent" />
            <span>ต้องการใบเสร็จรับเงินสำหรับบริษัท (ทดลอง)? ดูขั้นตอนที่หน้าคำถามที่พบบ่อย</span>
          </span>
          <Link href="/faq#corporate-receipt" className="text-accent font-semibold hover:underline">
            ดูรายละเอียดใบเสร็จบริษัท →
          </Link>
        </div>
      </section>
    </div>
  );
}
