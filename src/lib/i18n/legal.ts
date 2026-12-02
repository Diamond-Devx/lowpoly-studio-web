import type { Locale } from "@/lib/i18n/translations";

export interface LegalContent {
  controls: {
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    printTitle: string;
    foundPrefix: string;
    foundSuffix: string;
    notFoundPrefix: string;
  };
  backToHome: string;
  officialStoreTag: string;
  headerBadge: string;
  headerTitlePrefix: string;
  headerTitleAccent: string;
  headerSubtitle: string;
  highlights: {
    title: string;
    description: string;
  }[];
  sidebar: {
    tocTitle: string;
    rulesHeading: string;
    links: { id: string; label: string; emphasis?: "normal" | "strong" | "danger" }[];
    contactAdmin: string;
  };
  introTitle: string;
  introBody: string;
  rules: {
    r1: {
      number: string;
      title: string;
      subtitle: string;
      body: string;
    };
    r2: {
      number: string;
      title: string;
      subtitle: string;
      body: string;
    };
    r3: {
      number: string;
      title: string;
      subtitle: string;
      items: string[];
    };
    r4: {
      number: string;
      title: string;
      subtitle: string;
      lead: string;
      items: string[];
    };
    r5: {
      number: string;
      title: string;
      subtitle: string;
      lines: string[];
      discordCta: string;
    };
  };
  thankYou: string;
  copyright: string;
}

const thLegal: LegalContent = {
  controls: {
    searchPlaceholder: "ค้นหากฎการใช้งาน...",
    searchAria: "ค้นหาในกฎการใช้งาน",
    clearSearchAria: "ล้างคำค้นหา",
    printTitle: "พิมพ์ / บันทึกเป็น PDF",
    foundPrefix: "พบ",
    foundSuffix: "หัวข้อที่ตรงกับ",
    notFoundPrefix: "ไม่พบหัวข้อที่ตรงกับ",
  },
  backToHome: "กลับสู่หน้าแรก",
  officialStoreTag: "FiveM Fashion Assets · Official Store",
  headerBadge: "LOWPOLY STUDIO · TERMS OF USE",
  headerTitlePrefix: "กฎการใช้งาน",
  headerTitleAccent: "สินค้า",
  headerSubtitle: "กรุณาอ่านให้ครบก่อนติดตั้ง",
  highlights: [
    {
      title: "ลิขสิทธิ์ (Ownership)",
      description: 'ผู้ซื้อได้รับ "สิทธิ์การใช้งาน" เท่านั้น ไม่ใช่ความเป็นเจ้าของไฟล์',
    },
    {
      title: "ขอบเขตการใช้งาน (Licence)",
      description: "ใช้ได้เฉพาะในเซิร์ฟเวอร์ของผู้ซื้อเท่านั้น",
    },
    {
      title: "บทลงโทษ (Penalty X10)",
      description: "ปรับ 10 เท่า (X10) ของราคาสินค้า ยกเลิกซัพพอร์ตถาวร และงดจำหน่ายในอนาคต",
    },
    {
      title: "การซัพพอร์ต (Support)",
      description: "ร้านซัพพอร์ตเฉพาะผู้ซื้อที่ซื้อกับ Lowpoly Studio โดยตรงเท่านั้น",
    },
  ],
  sidebar: {
    tocTitle: "สารบัญกฎการใช้งาน",
    rulesHeading: "กฎการใช้งานสินค้า (5 ข้อ)",
    links: [
      { id: "r-1", label: "[1] ลิขสิทธิ์ / Ownership", emphasis: "strong" },
      { id: "r-2", label: "[2] ขอบเขตการใช้งาน / Licence" },
      { id: "r-3", label: "[3] สิ่งที่ห้ามทำ / Not Allowed", emphasis: "danger" },
      { id: "r-4", label: "[4] บทลงโทษ / Penalty (X10)", emphasis: "danger" },
      { id: "r-5", label: "[5] การซัพพอร์ต / Support", emphasis: "strong" },
    ],
    contactAdmin: "ติดต่อผ่าน Discord",
  },
  introTitle: "กรุณาอ่านให้ครบก่อนติดตั้ง",
  introBody: "การซื้อ ดาวน์โหลด หรือติดตั้งสินค้านี้ ถือว่าคุณยอมรับกฎทั้งหมดด้านล่าง",
  rules: {
    r1: {
      number: "1",
      title: "ลิขสิทธิ์",
      subtitle: "OWNERSHIP",
      body: 'สินค้า โมเดล texture animation และไฟล์ทั้งหมดในแพ็กนี้ เป็นลิขสิทธิ์ของ Lowpoly Studio ผู้ซื้อได้รับ "สิทธิ์การใช้งาน" เท่านั้น ไม่ใช่ความเป็นเจ้าของไฟล์',
    },
    r2: {
      number: "2",
      title: "ขอบเขตการใช้งาน",
      subtitle: "LICENCE",
      body: "ใช้ได้เฉพาะในเซิร์ฟเวอร์ของผู้ซื้อเท่านั้น",
    },
    r3: {
      number: "3",
      title: "สิ่งที่ห้ามทำ",
      subtitle: "NOT ALLOWED",
      items: [
        "ห้ามแจกฟรี",
        "ห้ามนำไปขายต่อ หรือรวมขายในแพ็กอื่น",
        "ห้ามแชร์ไฟล์ให้บุคคลหรือเซิร์ฟเวอร์อื่น",
        "ห้ามอัปโหลดไปเว็บไซต์ กลุ่ม หรือ Discord อื่น",
        "ห้ามดัดแปลง เปลี่ยนชื่อ หรือเปลี่ยนสี แล้วอ้างว่าเป็นผลงานของตัวเอง",
      ],
    },
    r4: {
      number: "4",
      title: "บทลงโทษ",
      subtitle: "PENALTY",
      lead: "หากพบการแจก การขายต่อ หรือไฟล์หลุด (รวมถึงกรณีที่ไฟล์หลุดออกจากเซิร์ฟเวอร์ที่ซื้อไป ไม่ว่าจะโดยผู้ซื้อหรือทีมงานของเซิร์ฟเวอร์นั้น)",
      items: [
        "ปรับ 10 เท่า (X10) ของราคาสินค้า",
        "ยกเลิกการซัพพอร์ตจากร้านทั้งหมดทันที และถาวร",
        "งดจำหน่ายสินค้าทุกชิ้นในอนาคตให้ผู้ซื้อและเซิร์ฟเวอร์นั้น",
      ],
    },
    r5: {
      number: "5",
      title: "การซัพพอร์ต",
      subtitle: "SUPPORT",
      lines: [
        "ร้านซัพพอร์ตเฉพาะผู้ซื้อที่ซื้อกับ Lowpoly Studio โดยตรง",
        "ไฟล์ที่ได้มาจากการแจก ขายต่อ หรือไฟล์หลุด จะไม่ได้รับการซัพพอร์ตใด ๆ",
      ],
      discordCta: "ติดต่อซัพพอร์ตทาง Discord",
    },
  },
  thankYou: "ขอบคุณที่สนับสนุนผลงานของ Lowpoly Studio",
  copyright: "© Lowpoly Studio. All rights reserved.",
};

const enLegal: LegalContent = {
  controls: {
    searchPlaceholder: "Search terms of use...",
    searchAria: "Search terms of use",
    clearSearchAria: "Clear search",
    printTitle: "Print / Save as PDF",
    foundPrefix: "Found",
    foundSuffix: "section(s) matching",
    notFoundPrefix: "No sections found matching",
  },
  backToHome: "Back to Home",
  officialStoreTag: "FiveM Fashion Assets · Official Store",
  headerBadge: "LOWPOLY STUDIO · TERMS OF USE",
  headerTitlePrefix: "Terms of",
  headerTitleAccent: "Use",
  headerSubtitle: "Please read before installing",
  highlights: [
    {
      title: "Ownership",
      description: "All files are the property of Lowpoly Studio. You receive a licence to USE them, not ownership.",
    },
    {
      title: "Licence Scope",
      description: "For use on the buyer's own server only.",
    },
    {
      title: "Penalty (X10)",
      description: "10x product price fine, permanent end of store support, and no future sales.",
    },
    {
      title: "Direct Support",
      description: "Support is given only to buyers who purchased directly from Lowpoly Studio.",
    },
  ],
  sidebar: {
    tocTitle: "Quick Contents",
    rulesHeading: "Terms of Use (5 Rules)",
    links: [
      { id: "r-1", label: "[1] Ownership", emphasis: "strong" },
      { id: "r-2", label: "[2] Licence" },
      { id: "r-3", label: "[3] Not Allowed", emphasis: "danger" },
      { id: "r-4", label: "[4] Penalty (X10)", emphasis: "danger" },
      { id: "r-5", label: "[5] Support", emphasis: "strong" },
    ],
    contactAdmin: "Contact via Discord",
  },
  introTitle: "Please read before installing",
  introBody:
    "By purchasing, downloading or installing this product, you agree to all of the rules below.",
  rules: {
    r1: {
      number: "1",
      title: "Ownership",
      subtitle: "ลิขสิทธิ์",
      body: "All models, textures, animations and files in this pack are the property of Lowpoly Studio. You receive a licence to USE them, not ownership.",
    },
    r2: {
      number: "2",
      title: "Licence",
      subtitle: "ขอบเขตการใช้งาน",
      body: "For use on the buyer's own server only.",
    },
    r3: {
      number: "3",
      title: "Not Allowed",
      subtitle: "สิ่งที่ห้ามทำ",
      items: [
        "No free distribution.",
        "No reselling, and no bundling into other packs.",
        "No sharing files with other people or servers.",
        "No uploading to other websites, groups or Discord servers.",
        "No editing, renaming or recolouring to claim the work as your own.",
      ],
    },
    r4: {
      number: "4",
      title: "Penalty",
      subtitle: "บทลงโทษ",
      lead: "If the product is found shared, resold or leaked (including leaks from the buying server, whether by the buyer or that server's staff):",
      items: [
        "A fine of 10x (X10) the product price.",
        "All support from the store ends immediately and permanently.",
        "No future sales to that buyer or server.",
      ],
    },
    r5: {
      number: "5",
      title: "Support",
      subtitle: "การซัพพอร์ต",
      lines: [
        "Support is given only to buyers who purchased directly from Lowpoly Studio.",
        "Files obtained from shares, resellers or leaks receive no support at all.",
      ],
      discordCta: "Contact Support on Discord",
    },
  },
  thankYou: "Thank you for supporting Lowpoly Studio.",
  copyright: "© Lowpoly Studio. All rights reserved.",
};

const ruLegal: LegalContent = {
  controls: {
    searchPlaceholder: "Поиск по правилам...",
    searchAria: "Поиск по правилам использования",
    clearSearchAria: "Очистить поиск",
    printTitle: "Печать / Сохранить в PDF",
    foundPrefix: "Найдено",
    foundSuffix: "раздел(ов) по запросу",
    notFoundPrefix: "Ничего не найдено по запросу",
  },
  backToHome: "На главную",
  officialStoreTag: "FiveM Fashion Assets · Official Store",
  headerBadge: "LOWPOLY STUDIO · TERMS OF USE",
  headerTitlePrefix: "Правила",
  headerTitleAccent: "использования",
  headerSubtitle: "Пожалуйста, прочитайте перед установкой",
  highlights: [
    {
      title: "Авторские права",
      description: "Вы получаете только лицензию на использование файлов, а не право собственности.",
    },
    {
      title: "Область лицензии",
      description: "Использование разрешено только на собственном сервере покупателя.",
    },
    {
      title: "Штраф (X10)",
      description: "Штраф в 10-кратном размере цены, постоянное прекращение поддержки и запрет будущих покупок.",
    },
    {
      title: "Поддержка",
      description: "Поддержка предоставляется только покупателям, купившим напрямую у Lowpoly Studio.",
    },
  ],
  sidebar: {
    tocTitle: "Содержание",
    rulesHeading: "Правила использования (5 пунктов)",
    links: [
      { id: "r-1", label: "[1] Авторские права", emphasis: "strong" },
      { id: "r-2", label: "[2] Лицензия" },
      { id: "r-3", label: "[3] Запрещено", emphasis: "danger" },
      { id: "r-4", label: "[4] Наказание (X10)", emphasis: "danger" },
      { id: "r-5", label: "[5] Поддержка", emphasis: "strong" },
    ],
    contactAdmin: "Связаться в Discord",
  },
  introTitle: "Пожалуйста, прочитайте перед установкой",
  introBody:
    "Покупая, скачивая или устанавливая этот товар, вы соглашаетесь со всеми правилами ниже.",
  rules: {
    r1: {
      number: "1",
      title: "Авторские права",
      subtitle: "OWNERSHIP",
      body: "Все модели, текстуры, анимации и файлы в этом наборе являются собственностью Lowpoly Studio. Вы получаете лицензию на их ИСПОЛЬЗОВАНИЕ, но не право собственности.",
    },
    r2: {
      number: "2",
      title: "Лицензия",
      subtitle: "LICENCE",
      body: "Только для использования на собственном сервере покупателя.",
    },
    r3: {
      number: "3",
      title: "Запрещено",
      subtitle: "NOT ALLOWED",
      items: [
        "Запрещена бесплатная раздача.",
        "Запрещена перепродажа и включение в другие паки.",
        "Запрещено передавать файлы другим людям или серверам.",
        "Запрещена загрузка на другие сайты, в группы или Discord-серверы.",
        "Запрещено изменять, переименовывать или перекрашивать файлы и выдавать их за свою работу.",
      ],
    },
    r4: {
      number: "4",
      title: "Наказание",
      subtitle: "PENALTY",
      lead: "Если товар будет обнаружен в раздаче, перепродаже или сливе (включая утечку с сервера покупателя — самим покупателем или персоналом этого сервера):",
      items: [
        "Штраф в размере 10x (X10) от стоимости товара.",
        "Вся поддержка со стороны магазина прекращается немедленно и навсегда.",
        "Запрет на любые будущие продажи этому покупателю и его серверу.",
      ],
    },
    r5: {
      number: "5",
      title: "Поддержка",
      subtitle: "SUPPORT",
      lines: [
        "Поддержка предоставляется только покупателям, которые приобрели товар напрямую у Lowpoly Studio.",
        "Файлы, полученные через раздачи, перекупщиков или сливы, не получают никакой поддержки.",
      ],
      discordCta: "Связаться с поддержкой в Discord",
    },
  },
  thankYou: "Спасибо за поддержку Lowpoly Studio.",
  copyright: "© Lowpoly Studio. All rights reserved.",
};

export const legalTranslations: Record<Locale, LegalContent> = {
  th: thLegal,
  en: enLegal,
  ru: ruLegal,
};
