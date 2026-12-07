"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  ChevronDown,
  FileText,
  Building2,
  MessageCircle,
  Disc as DiscordIcon,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Search,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  badge?: string;
}

const FAQ_DATA = {
  th: {
    backHome: "กลับสู่หน้าแรก",
    eyebrow: "FREQUENTLY ASKED QUESTIONS",
    titlePrefix: "คำถามที่",
    titleAccent: "พบบ่อย",
    subtitle:
      "รวมคำตอบเรื่องการสั่งซื้อ การติดตั้งใน FiveM ลิขสิทธิ์การใช้งาน รวมถึงการขอใบเสร็จรับเงินสำหรับบริษัท (ทดลอง)",
    searchPlaceholder: "ค้นหาคำถาม เช่น ใบเสร็จ, ติดตั้ง, FiveM, ลิขสิทธิ์...",
    corporateBadge: "ทดลอง / BETA",
    corporateTitle: "ใบเสร็จรับเงินสำหรับบริษัท (ทดลอง)",
    corporateSubtitle:
      "บริการออกเอกสารใบเสร็จรับเงินและใบเสนอราคาสำหรับนิติบุคคล บริษัท หรือองค์กรที่ต้องการเอกสารประกอบการเบิกจ่าย",
    corporateStepsTitle: "ข้อมูลที่ต้องเตรียมเมื่อขอออกใบเสร็จรับเงินสำหรับบริษัท",
    corporateChecklist: [
      "ชื่อบริษัท / นิติบุคคล หรือชื่อองค์กรที่ต้องการระบุบนเอกสาร",
      "ที่อยู่สำนักงานใหญ่ / สาขา และเลขประจำตัวผู้เสียภาษี (Tax ID)",
      "รายการสินค้า / คอลเลกชัน หรือเลขที่ใบเสนอราคาที่ได้รับจากแอดมิน",
      "อีเมลหรือช่องทาง Discord สำหรับจัดส่งไฟล์เอกสาร PDF",
    ],
    corporateNote:
      "หมายเหตุ: ระบบออกใบเสร็จรับเงินสำหรับบริษัทอยู่ในช่วงทดลอง (BETA) ปัจจุบันดำเนินการตรวจสอบและออกเอกสารผ่านทีมแอดมินโดยตรง สามารถทักแชทหน้าเว็บเพื่อขอใบเสนอราคาและแจ้งรายละเอียดบริษัทได้เลยครับ",
    openChatBtn: "ทักแชทขอใบเสนอราคา / ใบเสร็จ",
    openDiscordBtn: "ติดต่อแอดมินทาง Discord",
    items: [
      {
        id: "faq-corporate-receipt",
        category: "เอกสาร & การชำระเงิน",
        badge: "ทดลอง",
        question: "สามารถออกใบเสร็จรับเงินสำหรับบริษัท (ทดลอง) หรือใบเสนอราคาได้หรือไม่?",
        answer:
          "ได้ครับ! ขณะนี้เราเปิดให้บริการออกใบเสนอราคาผ่านแชทหน้าเว็บและใบเสร็จรับเงินสำหรับบริษัท (ทดลอง) ลูกค้าสามารถแจ้งชื่อบริษัท ที่อยู่ เลขประจำตัวผู้เสียภาษี และรายการสินค้าที่ต้องการผ่านแชทหน้าเว็บหรือ Discord เพื่อให้ทีมงานจัดทำเอกสารให้ได้ครับ",
      },
      {
        id: "faq-how-to-buy",
        category: "การสั่งซื้อ",
        question: "สั่งซื้อสินค้าหรือสอบถามราคาได้ทางไหนบ้าง?",
        answer:
          "ลูกค้าสามารถกดปุ่ม 'แชทสอบถาม' มุมขวาล่างเพื่อพูดคุยและรับใบเสนอราคาพร้อมส่วนลดจากแอดมินได้ทันที หรือกดปุ่ม Discord เพื่อเปิด Ticket สั่งซื้อกับทีมงาน Lowpoly Studio โดยตรงครับ",
      },
      {
        id: "faq-fivem-install",
        category: "การติดตั้ง FiveM",
        question: "โมเดลและไฟล์ที่ได้รับติดตั้งในเซิร์ฟเวอร์ FiveM ยากไหม?",
        answer:
          "ติดตั้งง่ายมากครับ ไฟล์จัดเตรียมแบบ Drag & Drop พร้อมโฟลเดอร์ stream และ fxmanifest.lua เพียงวางลงโฟลเดอร์ resources แล้วใส่ ensure ชื่อรีซอร์ส ใน server.cfg ก็ใช้งานได้ทันที รองรับทั้ง ESX, QBCore และ Standalone",
      },
      {
        id: "faq-fps-polycount",
        category: "ประสิทธิภาพ",
        question: "โมเดลและออร่าจะทำให้ผู้เล่นในเซิร์ฟเวอร์แลคหรือ FPS ตกไหม?",
        answer:
          "ไม่ตกครับ ทุกชิ้นงานของ Lowpoly Studio ออกแบบโดยคุมจำนวน Polycount ให้อยู่ในระดับต่ำและบีบอัด Texture อย่างเหมาะสม เพื่อความลื่นไหลแม้มีผู้เล่นออนไลน์จำนวนมาก",
      },
      {
        id: "faq-license",
        category: "ลิขสิทธิ์",
        question: "ซื้อแล้วสามารถนำไปใช้ได้กี่เซิร์ฟเวอร์ หรือส่งต่อให้เพื่อนได้ไหม?",
        answer:
          "1 การสั่งซื้อได้รับสิทธิ์การใช้งานเฉพาะในเซิร์ฟเวอร์ของผู้ซื้อเท่านั้น ห้ามแจกฟรี ห้ามขายต่อ ห้ามแชร์ให้บุคคลหรือเซิร์ฟเวอร์อื่น หากพบการละเมิดมีบทลงโทษปรับ 10 เท่า (X10) และงดซัพพอร์ตถาวร สามารถอ่านรายละเอียดเต็มได้ที่หน้าเงื่อนไขบริการ",
      },
      {
        id: "faq-topup",
        category: "เอกสาร & การชำระเงิน",
        question: "ระบบเติมเงินอัตโนมัติบนหน้าเว็บใช้งานได้หรือยัง?",
        answer:
          "ขณะนี้เมนู 'เติมเงิน' ยังไม่พร้อมใช้งาน (อยู่ระหว่างการพัฒนา) ลูกค้าสามารถชำระเงินและสั่งซื้อผ่านแอดมินทางแชทหน้าเว็บหรือ Discord ได้ตามปกติครับ",
      },
    ] as FaqItem[],
  },
  en: {
    backHome: "Back to Home",
    eyebrow: "FREQUENTLY ASKED QUESTIONS",
    titlePrefix: "Frequently Asked",
    titleAccent: "Questions",
    subtitle:
      "Answers about ordering, FiveM installation, licensing, and Company Receipts (Experimental).",
    searchPlaceholder: "Search FAQ e.g. receipt, install, FiveM, license...",
    corporateBadge: "EXPERIMENTAL / BETA",
    corporateTitle: "Company / Corporate Receipt (Experimental)",
    corporateSubtitle:
      "Request formal quotations and receipts for companies, studios, or organizations requiring accounting documents.",
    corporateStepsTitle: "Details needed when requesting a Corporate Receipt",
    corporateChecklist: [
      "Company / legal entity name to display on the receipt",
      "Registered office address and Tax ID",
      "List of products / collections or quotation number from our team",
      "Email or Discord contact for PDF document delivery",
    ],
    corporateNote:
      "Note: Corporate Receipt issuance is currently in Experimental (BETA) mode and processed manually by our admin team. Start a Live Chat or contact us on Discord to request a quotation & receipt.",
    openChatBtn: "Open Live Chat for Quote / Receipt",
    openDiscordBtn: "Contact Admin on Discord",
    items: [
      {
        id: "faq-corporate-receipt",
        category: "Billing & Documents",
        badge: "BETA",
        question: "Can I request a Company Receipt (Experimental) or formal quotation?",
        answer:
          "Yes! We now support on-site chat quotations and Corporate Receipts (Experimental). Please provide your company name, address, Tax ID, and desired items via Live Chat or Discord so our team can prepare your document.",
      },
      {
        id: "faq-how-to-buy",
        category: "Ordering",
        question: "How do I purchase products or request pricing?",
        answer:
          "Click the Live Chat button at the bottom-right to request an itemized quotation with discounts directly from our team, or join our official Discord server to open an order ticket.",
      },
      {
        id: "faq-fivem-install",
        category: "FiveM Setup",
        question: "Are the FiveM assets easy to install?",
        answer:
          "Yes — every pack is delivered Drag & Drop ready with a clean stream folder and fxmanifest.lua. Drop it into resources, add ensure <resource> to server.cfg, and restart. Compatible with ESX, QBCore, and Standalone.",
      },
      {
        id: "faq-fps-polycount",
        category: "Performance",
        question: "Will these 3D models or auras cause FPS drops?",
        answer:
          "No. Lowpoly Studio models are carefully optimized with low polycounts and properly sized textures to maintain smooth FPS on high-population FiveM servers.",
      },
      {
        id: "faq-license",
        category: "Licensing",
        question: "Can I share or resell purchased assets?",
        answer:
          "No. Purchases grant a usage license strictly for the buyer's own server. Sharing, reselling, or leaking incurs a 10x penalty and permanent loss of support. See our Terms of Service page for details.",
      },
    ] as FaqItem[],
  },
  ru: {
    backHome: "На главную",
    eyebrow: "ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ",
    titlePrefix: "Частые",
    titleAccent: "вопросы",
    subtitle:
      "Ответы о покупке, установке в FiveM, лицензии и корпоративных квитанциях (Тест).",
    searchPlaceholder: "Поиск по вопросам...",
    corporateBadge: "ТЕСТ / BETA",
    corporateTitle: "Квитанция для компаний (Тестовый режим)",
    corporateSubtitle:
      "Оформление коммерческих предложений и квитанций для компаний и организаций.",
    corporateStepsTitle: "Что нужно указать для оформления документа",
    corporateChecklist: [
      "Название компании / юридического лица",
      "Юридический адрес и ИНН / Tax ID",
      "Список товаров или номер коммерческого предложения",
      "Email или Discord для отправки PDF-документа",
    ],
    corporateNote:
      "Примечание: функция квитанций для компаний работает в тестовом режиме (BETA) и оформляется вручную через администратора.",
    openChatBtn: "Написать в чат для расчёта",
    openDiscordBtn: "Связаться в Discord",
    items: [
      {
        id: "faq-corporate-receipt",
        category: "Документы и оплата",
        badge: "BETA",
        question: "Можно ли получить квитанцию для компании (Тест) и расчёт стоимости?",
        answer:
          "Да! Напишите в онлайн-чат на сайте или в Discord, указав реквизиты компании и список товаров — администратор подготовит коммерческое предложение и документ.",
      },
      {
        id: "faq-how-to-buy",
        category: "Покупка",
        question: "Как оформить заказ или уточнить цену?",
        answer:
          "Нажмите кнопку чата в правом нижнем углу, чтобы получить коммерческое предложение со скидкой, или откройте тикет на нашем Discord-сервере.",
      },
      {
        id: "faq-fivem-install",
        category: "Установка FiveM",
        question: "Сложно ли установить модели на сервер FiveM?",
        answer:
          "Установка простая: перенесите папку ресурса в resources и добавьте ensure в server.cfg. Поддерживаются ESX, QBCore и Standalone.",
      },
      {
        id: "faq-license",
        category: "Лицензия",
        question: "Можно ли передавать файлы другим серверам?",
        answer:
          "Нет. Лицензия действует только для собственного сервера покупателя. Подробнее на странице Условий использования.",
      },
    ] as FaqItem[],
  },
};

export function FaqView() {
  const { locale } = useLanguage();
  const { openDiscordModal } = useDiscordModal();
  const content = FAQ_DATA[locale];

  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(content.items[0]?.id || null);

  const filteredItems = content.items.filter((item) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const triggerLiveChat = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("lp:open-chat"));
    }
  };

  return (
    <div className="relative min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="absolute top-8 left-1/2 -translate-x-1/2 w-[780px] h-[420px] ambient-glow-soft pointer-events-none -z-10" />

      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{content.backHome}</span>
        </Link>
      </div>

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-semibold uppercase tracking-widest mb-4">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{content.eyebrow}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-text tracking-tight">
          {content.titlePrefix} <span className="text-accent">{content.titleAccent}</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-text-muted leading-relaxed">
          {content.subtitle}
        </p>
      </div>

      {/* Highlighted Section: Corporate Receipt (Experimental / ทดลอง) */}
      <section
        id="corporate-receipt"
        className="mb-10 glass-card rounded-card-lg p-6 sm:p-8 border border-accent/40 bg-gradient-to-br from-accent/10 via-surface/80 to-surface/90 shadow-glow"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-accent/15 border border-accent/35 flex items-center justify-center text-accent shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-extrabold text-text">
                  {content.corporateTitle}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  <span>{content.corporateBadge}</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-text-muted mt-1">{content.corporateSubtitle}</p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-surface-2/75 border border-border mb-4">
          <h3 className="text-xs sm:text-sm font-bold text-text flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-accent" />
            <span>{content.corporateStepsTitle}</span>
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-text-muted">
            {content.corporateChecklist.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-text-muted leading-relaxed mb-5">{content.corporateNote}</p>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md" onClick={triggerLiveChat} className="shadow-glow">
            <MessageCircle className="w-4 h-4" />
            <span>{content.openChatBtn}</span>
          </Button>
          <Button variant="secondary" size="md" onClick={() => openDiscordModal()}>
            <DiscordIcon className="w-4 h-4 text-accent" />
            <span>{content.openDiscordBtn}</span>
          </Button>
        </div>
      </section>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="w-4 h-4 text-text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={content.searchPlaceholder}
          className="w-full h-12 rounded-2xl bg-surface/85 border border-border pl-11 pr-4 text-sm text-text placeholder:text-text-muted/70 focus:outline-none focus:border-accent"
        />
      </div>

      {/* Accordion FAQ List */}
      <div className="flex flex-col gap-3">
        {filteredItems.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className={cn(
                "glass-card rounded-2xl border transition-colors overflow-hidden",
                isOpen ? "border-accent/45" : "border-border"
              )}
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                      {item.category}
                    </span>
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[10px] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-sm sm:text-base font-bold text-text">{item.question}</span>
                </div>
                <ChevronDown
                  className={cn(
                    "w-5 h-5 text-text-muted shrink-0 transition-transform duration-200",
                    isOpen && "rotate-180 text-accent"
                  )}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-sm text-text-muted leading-relaxed border-t border-border/60">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
