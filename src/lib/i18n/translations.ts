import type { PedGender } from "@/types/product";

export type Locale = "th" | "en" | "ru";

export interface LocaleMeta {
  code: Locale;
  shortLabel: string;
  nativeLabel: string;
  englishLabel: string;
  flag: string;
  htmlLang: string;
}

export const LOCALES: LocaleMeta[] = [
  {
    code: "th",
    shortLabel: "TH",
    nativeLabel: "ไทย",
    englishLabel: "Thai",
    flag: "🇹🇭",
    htmlLang: "th",
  },
  {
    code: "en",
    shortLabel: "ENG",
    nativeLabel: "English",
    englishLabel: "English",
    flag: "🇬🇧",
    htmlLang: "en",
  },
  {
    code: "ru",
    shortLabel: "RU",
    nativeLabel: "Русский",
    englishLabel: "Russian",
    flag: "🇷🇺",
    htmlLang: "ru",
  },
];

export const DEFAULT_LOCALE: Locale = "th";

export interface TranslationDictionary {
  language: {
    label: string;
    selectLanguage: string;
  };
  nav: {
    home: string;
    products: string;
    collections: string;
    leaderboard: string;
    faq: string;
    legal: string;
    topup: string;
    topupSoon: string;
    support: string;
    discord: string;
    joinDiscordServer: string;
    loginWithDiscord: string;
    logout: string;
    toggleMenu: string;
    closeNotice: string;
  };
  authErrors: {
    not_configured: string;
    cancelled: string;
    invalid_state: string;
    token_exchange_failed: string;
    user_fetch_failed: string;
    oauth_failed: string;
  };
  hero: {
    highPerformance: string;
    defaultSubtitle: string;
    defaultCtaButton: string;
    defaultDiscordButton: string;
    stats: Record<string, string>;
  };
  latestReleases: {
    eyebrow: string;
    title: string;
    viewAll: string;
  };
  recommended: {
    eyebrow: string;
    title: string;
    subtitle: string;
    genderPrefix: string;
    standaloneBadge: string;
    groupBadge: string;
    featuredPropFallback: string;
    polycount: string;
    polysUnit: string;
    textures: string;
    mapsHdUnit: string;
    startingPrice: string;
    viewDetails: string;
  };
  communityBanner: {
    eyebrow: string;
    title: string;
    description: string;
    feature1: string;
    feature2: string;
    ctaButton: string;
  };
  footer: {
    defaultTagline: string;
    quickLinksTitle: string;
    homeLink: string;
    productsLink: string;
    collectionsLink: string;
    legalLink: string;
    communityTitle: string;
    communityDescription: string;
    joinDiscord: string;
    bottomTagline: string;
  };
  discordModal: {
    closeAria: string;
    badge: string;
    title: string;
    subtitle: string;
    inquiryLabel: string;
    copied: string;
    copyMessage: string;
    copiedBang: string;
    copyLink: string;
    inquirePrice: string;
    inquiryGreeting: string;
    inquiryLinkLabel: string;
    inquiryDiscordLabel: string;
  };
  product: {
    free: string;
    inquirePrice: string;
    buyLabel: string;
    preview3d: string;
    standaloneShort: string;
    groupShort: string;
    standaloneFull: string;
    groupFull: string;
    standaloneTag: string;
    groupTag: string;
    extraImage: string;
    fashionPropFallback: string;
    fiveMProp: string;
    fiveMCloth: string;
    attachProp: string;
    drawableCloth: string;
    gender: Record<PedGender, string>;
    categories: Record<string, string>;
  };
  catalog: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    showingPrefix: string;
    showingOf: string;
    showingUnit: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    genderLabel: string;
    genderAll: string;
    genderMale: string;
    genderFemale: string;
    sortAria: string;
    sortPrefix: string;
    sortNewest: string;
    sortName: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    allCategories: string;
    resetFilters: string;
    emptyTitle: string;
    emptyDescription: string;
    showAllProducts: string;
  };
  quickView: {
    prevProduct: string;
    prevProductTitle: string;
    nextProduct: string;
    nextProductTitle: string;
    keyboardHint: string;
    openFullPage: string;
    closeModal: string;
    model3dTab: string;
    compareFiveMPed: string;
    licenseNote: string;
    category: string;
    pedGender: string;
    polycount: string;
    textures: string;
    optimized: string;
    mapsUnit: string;
    orderDiscord: string;
    linkCopied: string;
    copyLink: string;
    fullDetails: string;
  };
  productDetail: {
    backToCatalog: string;
    zoomImage: string;
    model3d: string;
    compareFiveMPed: string;
    previewImageAria: string;
    imageNumber: string;
    startingLicenseNote: string;
    categoryTypeTitle: string;
    supportPedTitle: string;
    specsTitle: string;
    deliveryTitle: string;
    deliverySubtitle: string;
    lowpolyOptimized: string;
    hdTextures: string;
    hdTextureMapsUnit: string;
    trianglesUnit: string;
    orderDiscord: string;
    linkCopied: string;
    copyPageLink: string;
    detailsHeading: string;
    detailBullet1: string;
    detailBullet2: string;
    detailBullet3: string;
    techSpecsHeading: string;
    specCategory: string;
    specItemType: string;
    specPedGender: string;
    specPolycount: string;
    specTextures: string;
    specFormat: string;
    specFormatValueProp: string;
    specFormatValueCloth: string;
    specFileSize: string;
    specFileSizePreviewSuffix: string;
    specFileSizeFallback: string;
    specCompatibility: string;
    specCompatibilityValue: string;
    specFramework: string;
    specFrameworkValue: string;
    specLicense: string;
    specLicenseValue: string;
    perfHeading: string;
    perfTierUltra: string;
    perfTierHigh: string;
    perfTierDetailed: string;
    perfBudgetPrefix: string;
    perfBudgetSuffix: string;
    perfLodBadge: string;
    perfFpsBadge: string;
    packageHeading: string;
    packageItem1: string;
    packageItem2: string;
    packageItem3Prop: string;
    packageItem3Cloth: string;
    packageItem4: string;
    installEyebrow: string;
    installHeading: string;
    installSubtitle: string;
    installStep1Title: string;
    installStep1Desc: string;
    installStep2Title: string;
    installStep2Desc: string;
    installStep3Title: string;
    installStep3Desc: string;
    installStep4TitleProp: string;
    installStep4DescProp: string;
    installStep4TitleCloth: string;
    installStep4DescCloth: string;
    installConfigLabel: string;
    copySnippet: string;
    snippetCopied: string;
    faqEyebrow: string;
    faqHeading: string;
    faq1Q: string;
    faq1A: string;
    faq2Q: string;
    faq2A: string;
    faq3Q: string;
    faq3A: string;
    faq4Q: string;
    faq4A: string;
    legalNotePrefix: string;
    legalNoteLink: string;
    galleryEyebrow: string;
    galleryHeading: string;
    gallerySubtitle: string;
    imagesUnit: string;
    relatedEyebrow: string;
    relatedHeading: string;
    viewAllArrow: string;
    lightboxAria: string;
    closeLightboxAria: string;
  };
  viewer3d: {
    interactiveBadge: string;
    studioLightingPrefix: string;
    loading: string;
    errorTitle: string;
    errorDescription: string;
    pauseAutoRotate: string;
    enableAutoRotate: string;
    resetView: string;
    exitFullscreen: string;
    enterFullscreen: string;
    angleLabel: string;
    angleFront: string;
    angleSide: string;
    angleBack: string;
    angleTop: string;
    angleCloseup: string;
  };
  collections: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    browseIndividual: string;
    emptyTitle: string;
    emptyDescription: string;
    exploreAllProducts: string;
    itemsInBundle: string;
    savePrefix: string;
    includedProducts: string;
    orderBundleDiscord: string;
    collectionBadge: string;
    collectionPack: string;
    viewInsideItems: string;
    viewDetailsAndItems: string;
    itemsUnitShort: string;
    orderDiscordShort: string;
    backToProducts: string;
    collectionBannerTab: string;
    copyCollectionLink: string;
    itemsInThisCollection: string;
    itemsInThisCollectionDesc: string;
    viewIndividualItem: string;
    emptyItems: string;
    fxPreview: string;
    pedPreview: string;
    particleFx: string;
  };
  youtube: {
    videoTab: string;
    previewHeader: string;
    openOnYoutube: string;
    channelButton: string;
    showcaseEyebrow: string;
    showcaseHeading: string;
    showcaseDesc: string;
    openFullVideo: string;
    clipPrefix: string;
  };
  pedViewer: {
    lockedSlotPrefix: string;
    animationOn: string;
    animationOff: string;
    bakedAnimBadge: string;
    previewAnimBadge: string;
  };
  chat: {
    fabLabel: string;
    betaBadge: string;
    headerTitle: string;
    betaNotice: string;
    nameLabel: string;
    namePlaceholder: string;
    emptyGreeting: string;
    inputPlaceholder: string;
    sendAria: string;
    sending: string;
    adminLabel: string;
    youLabel: string;
    openDiscord: string;
    quick1: string;
    quick2: string;
    quick3: string;
    errorSend: string;
    newReplyTitle: string;
    newReplyQuotation: string;
    clickToOpen: string;
    quotationTitle: string;
    quotationSubtotal: string;
    quotationDiscount: string;
    quotationTotal: string;
    quotationPrint: string;
    quotationOrderDiscord: string;
  };
  comingSoon: {
    defaultEyebrow: string;
    defaultDescription: string;
    defaultBackLabel: string;
    notFoundTitle: string;
    notFoundDescription: string;
  };
  mockProductDescriptions: Record<string, string>;
  mockBundleDescriptions: Record<string, string>;
}

const th: TranslationDictionary = {
  language: {
    label: "ภาษา",
    selectLanguage: "เลือกภาษา",
  },
  nav: {
    home: "หน้าแรก",
    products: "สินค้าทั้งหมด",
    collections: "คอลเลกชัน",
    leaderboard: "จัดอันดับ",
    faq: "คำถามที่พบบ่อย",
    legal: "เงื่อนไขบริการ",
    topup: "เติมเงิน",
    topupSoon: "ยังไม่พร้อมใช้งาน",
    support: "ช่วยเหลือ",
    discord: "Discord",
    joinDiscordServer: "เข้าร่วมเซิร์ฟเวอร์ Discord",
    loginWithDiscord: "เข้าสู่ระบบด้วย Discord",
    logout: "ออกจากระบบ",
    toggleMenu: "เปิด/ปิดเมนู",
    closeNotice: "ปิดการแจ้งเตือน",
  },
  authErrors: {
    not_configured:
      "ยังไม่ได้ตั้งค่า Discord OAuth ในไฟล์ .env.local (DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, AUTH_SECRET)",
    cancelled: "ยกเลิกการเข้าสู่ระบบด้วย Discord แล้ว",
    invalid_state: "เซสชันการเข้าสู่ระบบหมดอายุ กรุณาลองใหม่อีกครั้ง",
    token_exchange_failed:
      "ไม่สามารถยืนยันตัวตนกับ Discord ได้ กรุณาตรวจสอบ Client Secret / Redirect URI",
    user_fetch_failed: "ไม่สามารถดึงข้อมูลบัญชี Discord ได้ กรุณาลองใหม่",
    oauth_failed: "เกิดข้อผิดพลาดระหว่างเชื่อมต่อ Discord กรุณาลองใหม่อีกครั้ง",
  },
  hero: {
    highPerformance: "High Performance",
    defaultSubtitle:
      "ยกระดับเซิร์ฟเวอร์ของคุณด้วย 3D Fashion Props และเครื่องประดับ FiveM คุณภาพสูง สวย คม ชัด ไม่กินสเปก พร้อมให้คุณสัมผัสในรูปแบบ 3D แบบเรียลไทม์",
    defaultCtaButton: "สำรวจสินค้าทั้งหมด",
    defaultDiscordButton: "ติดต่อเราทาง Discord",
    stats: {
      "stat-1": "โมเดล 3D คุณภาพสูง",
      "stat-2": "เซิร์ฟเวอร์ที่ไว้วางใจ",
      "stat-3": "Polycount เฉลี่ยต่ำกว่า",
      "stat-4": "คะแนนความพึงพอใจ",
    },
  },
  latestReleases: {
    eyebrow: "LATEST RELEASES",
    title: "สินค้ามาใหม่ล่าสุด",
    viewAll: "ดูทั้งหมดในคลังสินค้า",
  },
  recommended: {
    eyebrow: "RECOMMENDED FOR FIVEM",
    title: "สินค้าแนะนำประจำเซิร์ฟเวอร์",
    subtitle: "คัดสรรโมเดลที่ได้รับความนิยมสูงสุด ดีเทลสูง คมชัด ลื่นไหล ไม่ดรอป FPS",
    genderPrefix: "เพศ",
    standaloneBadge: "01 · รูปเดี่ยว",
    groupBadge: "G01 · รูปรวม",
    featuredPropFallback: "Models",
    polycount: "Polycount",
    polysUnit: "Polys",
    textures: "Textures",
    mapsHdUnit: "Maps (HD)",
    startingPrice: "ราคาเริ่มต้น",
    viewDetails: "ดูรายละเอียด",
  },
  communityBanner: {
    eyebrow: "OFFICIAL COMMUNITY",
    title: "พร้อมยกระดับเซิร์ฟเวอร์ของคุณหรือยัง?",
    description:
      "ติดต่อสอบถาม สั่งซื้อ หรือร่วมพูดคุยกับเหล่านักพัฒนาและเจ้าของเซิร์ฟเวอร์ FiveM มากมายใน Discord Server ของเรา พร้อมการซัพพอร์ตดูแลอย่างใกล้ชิด",
    feature1: "รับประกันโมเดลคุณภาพ ไม่บั๊ก",
    feature2: "ติดตั้งง่าย พร้อมวิธีลงแบบละเอียด",
    ctaButton: "เข้าร่วม Discord ทันที",
  },
  footer: {
    defaultTagline: "โมเดล 3D คุณภาพสูง ปรับแต่งและทดสอบสำหรับ FiveM โดยเฉพาะ พร้อมใช้งานทันที",
    quickLinksTitle: "เมนูลัด",
    homeLink: "หน้าแรก (Home)",
    productsLink: "รายการสินค้า (Products)",
    collectionsLink: "คอลเลกชัน (Bundles)",
    legalLink: "เงื่อนไข & นโยบายความเป็นส่วนตัว",
    communityTitle: "คอมมูนิตี้",
    communityDescription:
      "สั่งซื้อ ติดต่อสอบถาม แจ้งปัญหา หรือขอดูตัวอย่างโมเดลเพิ่มเติมได้ทางเซิร์ฟเวอร์ Discord ของเรา",
    joinDiscord: "เข้าร่วม Discord Server",
    bottomTagline: "Designed for FiveM • High Performance Props",
  },
  discordModal: {
    closeAria: "ปิดหน้าต่าง",
    badge: "Official Discord",
    title: "เข้าร่วม Discord ของ Lowpoly Studio",
    subtitle:
      "สแกน QR Code ผ่านแอป Discord บนมือถือ หรือกดลิงก์ด้านล่างเพื่อร่วมพูดคุย สั่งซื้อ และสอบถามข้อมูลเพิ่มเติม",
    inquiryLabel: "สินค้าที่ต้องการสอบถาม",
    copied: "คัดลอกแล้ว",
    copyMessage: "คัดลอกข้อความ",
    copiedBang: "คัดลอกแล้ว!",
    copyLink: "คัดลอกลิงก์",
    inquirePrice: "สอบถามราคา",
    inquiryGreeting: "สวัสดีครับ สนใจสินค้า:",
    inquiryLinkLabel: "ลิงก์:",
    inquiryDiscordLabel: "บัญชี Discord:",
  },
  product: {
    free: "ฟรี",
    inquirePrice: "ติดต่อสอบถามราคา",
    buyLabel: "Buy",
    preview3d: "3D Preview",
    standaloneShort: "01 · รูปเดี่ยว",
    groupShort: "G01 · รูปรวม",
    standaloneFull: "01 · รูปเดี่ยว (Stand-alone)",
    groupFull: "G01 · รูปรวม (Overview)",
    standaloneTag: "รูปเดี่ยว (01)",
    groupTag: "รูปรวม (G01)",
    extraImage: "ภาพเพิ่มเติม",
    fashionPropFallback: "Models",
    fiveMProp: "FiveM Prop",
    fiveMCloth: "FiveM Cloth",
    attachProp: "Attach Prop",
    drawableCloth: "Drawable Cloth",
    gender: {
      male: "ชาย (Male)",
      female: "หญิง (Female)",
      both: "ทั้งชาย-หญิง",
    },
    categories: {
      fashion: "Fashion",
      aura: "Aura",
      auras: "Aura",
      models: "Models",
      model: "Models",
      props: "Models",
      prop: "Models",
      "3d-models": "Models",
      necklaces: "Fashion",
      masks: "Fashion",
      glasses: "Fashion",
      hats: "Fashion",
      bags: "Fashion",
      watches: "Fashion",
      clothing: "Fashion",
      clothes: "Fashion",
      accessories: "Fashion",
    },
  },
  catalog: {
    eyebrow: "3D CATALOG SHOWCASE",
    titlePrefix: "คลังสินค้า",
    titleAccent: "3D Props",
    subtitle:
      "คลิกที่สินค้าใดก็ได้เพื่อเปิดหน้าต่างชมโมเดล 3D แบบโต้ตอบทันที หมุนดูรอบทิศทางและสลับดูสินค้าถัดไปได้ต่อเนื่อง",
    showingPrefix: "แสดง",
    showingOf: "จาก",
    showingUnit: "รายการ",
    searchPlaceholder: "ค้นหาชื่อสินค้า, หมวดหมู่, แท็ก หรือคำสำคัญ...",
    searchAria: "ค้นหาสินค้า",
    clearSearchAria: "ล้างคำค้นหา",
    genderLabel: "เพศ:",
    genderAll: "ทั้งหมด",
    genderMale: "ชาย (Male)",
    genderFemale: "หญิง (Female)",
    sortAria: "เรียงลำดับสินค้า",
    sortPrefix: "เรียงตาม:",
    sortNewest: "ใหม่ล่าสุด",
    sortName: "ชื่อ A–Z",
    sortPriceAsc: "ราคาต่ำ → สูง",
    sortPriceDesc: "ราคาสูง → ต่ำ",
    allCategories: "ทั้งหมด",
    resetFilters: "ล้างตัวกรอง",
    emptyTitle: "ไม่พบสินค้าที่ตรงกับตัวกรอง",
    emptyDescription:
      "ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองหมวดหมู่เพื่อดูสินค้าทั้งหมด",
    showAllProducts: "แสดงสินค้าทั้งหมด",
  },
  quickView: {
    prevProduct: "สินค้าก่อนหน้า",
    prevProductTitle: "สินค้าก่อนหน้า (←)",
    nextProduct: "สินค้าถัดไป",
    nextProductTitle: "สินค้าถัดไป (→)",
    keyboardHint: "กดปุ่ม ← / → เพื่อเปลี่ยนสินค้า · Esc เพื่อปิด",
    openFullPage: "เปิดหน้าเต็ม",
    closeModal: "ปิดหน้าต่าง",
    model3dTab: "โมเดล 3D",
    compareFiveMPed: "เทียบตัวละคร FiveM",
    licenseNote: "/ 1 Server License",
    category: "หมวดหมู่",
    pedGender: "เพศตัวละคร",
    polycount: "Polycount",
    textures: "Textures",
    optimized: "Optimized",
    mapsUnit: "Maps",
    orderDiscord: "สอบถาม / สั่งซื้อทาง Discord",
    linkCopied: "คัดลอกลิงก์แล้ว",
    copyLink: "คัดลอกลิงก์",
    fullDetails: "รายละเอียดเต็ม",
  },
  productDetail: {
    backToCatalog: "กลับไปคลังสินค้า",
    zoomImage: "ขยายภาพ",
    model3d: "โมเดล 3D",
    compareFiveMPed: "เทียบตัวละคร FiveM",
    previewImageAria: "ดูภาพตัวอย่างที่",
    imageNumber: "ภาพที่",
    startingLicenseNote: "ราคาเริ่มต้น · 1 License / 1 เซิร์ฟเวอร์",
    categoryTypeTitle: "หมวดหมู่สินค้า",
    supportPedTitle: "รองรับตัวละคร FiveM",
    specsTitle: "สเปกโมเดล & ประสิทธิภาพ",
    deliveryTitle: "การส่งมอบ & การสนับสนุน",
    deliverySubtitle: "ส่งมอบไฟล์พร้อมใช้งานผ่าน Discord · ทีมงานดูแลการติดตั้ง",
    lowpolyOptimized: "Lowpoly Optimized",
    hdTextures: "HD Textures",
    hdTextureMapsUnit: "HD Texture Maps",
    trianglesUnit: "Triangles",
    orderDiscord: "ติดต่อสั่งซื้อ / สอบถามทาง Discord",
    linkCopied: "คัดลอกลิงก์สินค้าเรียบร้อยแล้ว",
    copyPageLink: "คัดลอกลิงก์หน้าสินค้านี้",
    detailsHeading: "รายละเอียดสินค้า",
    detailBullet1:
      "ปรับแต่ง Polycount และ LOD ให้เบา ไม่กินสเปกและไม่ทำ FPS ตกบนเซิร์ฟเวอร์คนเยอะ",
    detailBullet2:
      "รองรับระบบ FiveM Stream (.ydr / .ytd) พร้อมตั้งค่าจุดยึดตัวละครอย่างแม่นยำ",
    detailBullet3:
      "โมเดล 3D ที่แสดงบนหน้าเว็บเป็นไฟล์พรีวิว ส่วนไฟล์ตัวเต็มคุณภาพสูงสุดส่งมอบผ่าน Discord หลังยืนยันคำสั่งซื้อ",
    techSpecsHeading: "ข้อมูลทางเทคนิค",
    specCategory: "หมวดหมู่",
    specItemType: "ประเภทไอเทม",
    specPedGender: "เพศตัวละคร",
    specPolycount: "จำนวน Polygon",
    specTextures: "จำนวน Texture",
    specFormat: "รูปแบบไฟล์ที่ได้รับ",
    specFormatValueProp: "FiveM Stream (.ydr / .ytd) + fxmanifest.lua",
    specFormatValueCloth: "FiveM Drawable (.ydd / .ytd) + fxmanifest.lua",
    specFileSize: "ขนาดไฟล์พรีวิว (GLB)",
    specFileSizePreviewSuffix: "Draco Optimized",
    specFileSizeFallback: "ขนาดไฟล์เบา (< 500 KB)",
    specCompatibility: "ระบบที่รองรับ",
    specCompatibilityValue: "FiveM (All Game Builds · OneSync)",
    specFramework: "Framework ที่รองรับ",
    specFrameworkValue: "ESX / QBCore / Standalone",
    specLicense: "สิทธิ์การใช้งาน",
    specLicenseValue: "1 License / 1 เซิร์ฟเวอร์ (ห้ามแจกจ่ายหรือขายต่อ)",
    perfHeading: "การประเมินประสิทธิภาพ (FiveM Performance)",
    perfTierUltra: "Ultra-Light · เบามาก ไม่กระทบ FPS",
    perfTierHigh: "High Performance · ลื่นไหลพร้อมใช้งาน RP",
    perfTierDetailed: "Detailed HD · คมชัดพร้อมปรับแต่ง LOD",
    perfBudgetPrefix: "ใช้โควต้าโพลีกอนเพียง",
    perfBudgetSuffix: "จากเกณฑ์แนะนำ FiveM (10,000 tris)",
    perfLodBadge: "LOD & Stream Ready",
    perfFpsBadge: "0 FPS Drop Verified",
    packageHeading: "สิ่งที่คุณจะได้รับในแพ็กเกจ",
    packageItem1: "ไฟล์โมเดลตัวเต็มความละเอียดสูงพร้อมสตรีมลงเซิร์ฟเวอร์ FiveM (.ydr / .ytd)",
    packageItem2: "โครงสร้างโฟลเดอร์ Resource พร้อมไฟล์ fxmanifest.lua สามารถลากวางได้ทันที",
    packageItem3Prop: "แนวทางการตั้งค่าพิกัดการยึด (Bone Offset) สำหรับสคริปต์พร็อพ / อีโมต / อินเวนทอรี",
    packageItem3Cloth: "คู่มือจัดเรียง Slot สำหรับรวมเข้ากับ Clothing Pack / EUP ของเซิร์ฟเวอร์",
    packageItem4: "บริการซัพพอร์ตช่วยเหลือการติดตั้งและรับประกันแก้ไขบั๊กผ่าน Discord",
    installEyebrow: "INSTALLATION & USAGE GUIDE",
    installHeading: "ขั้นตอนการติดตั้งและใช้งานใน FiveM",
    installSubtitle: "ออกแบบให้ติดตั้งง่ายภายในไม่กี่นาที รองรับทั้ง ESX, QBCore และ Standalone",
    installStep1Title: "สั่งซื้อและรับแพ็กเกจผ่าน Discord",
    installStep1Desc:
      "กดปุ่มติดต่อสั่งซื้อทาง Discord ด้านบน แจ้งชื่อสินค้าที่ต้องการ และรับไฟล์แพ็กเกจตัวเต็มหลังยืนยันคำสั่งซื้อ",
    installStep2Title: "วางโฟลเดอร์ลงใน resources",
    installStep2Desc:
      "แตกไฟล์ ZIP แล้วนำโฟลเดอร์ resource ของสินค้าไปวางไว้ในโฟลเดอร์ resources/[assets]/ ของเซิร์ฟเวอร์ FiveM",
    installStep3Title: "เพิ่มคำสั่ง ensure ใน server.cfg",
    installStep3Desc:
      "เปิดไฟล์ server.cfg แล้วเพิ่มบรรทัด ensure ด้านล่าง จากนั้นบันทึกไฟล์และรีสตาร์ตเซิร์ฟเวอร์หรือรันคำสั่ง refresh",
    installStep4TitleProp: "ผูกใช้งานกับสคริปต์พร็อพ / อีโมต",
    installStep4DescProp:
      "นำชื่อโมเดลไปใส่ในสคริปต์ที่ใช้งาน (เช่น dpemotes, rpemotes, ox_inventory หรือ esx_addon) พร้อมพิกัด Bone Offset ที่แนบให้",
    installStep4TitleCloth: "ตรวจสอบ Slot และทดสอบในเกม",
    installStep4DescCloth:
      "เปิดเมนูแต่งตัวหรือสคริปต์สกินในเกมเพื่อเลือกไอเทมที่เพิ่มเข้าไป หากติดขัดทีมงานช่วยตรวจสอบให้ผ่าน Discord",
    installConfigLabel: "ตัวอย่างคำสั่งใน server.cfg",
    copySnippet: "คัดลอกคำสั่ง",
    snippetCopied: "คัดลอกแล้ว",
    faqEyebrow: "FAQ & LICENSE",
    faqHeading: "คำถามที่พบบ่อย & เงื่อนไขการใช้งาน",
    faq1Q: "รองรับ Framework ไหนบ้าง?",
    faq1A: "รองรับทุก Framework ของ FiveM ทั้ง ESX, QBCore และ Standalone เพราะเป็นไฟล์สตรีมมาตรฐาน (.ydr / .ytd)",
    faq2Q: "จะได้รับไฟล์ทางช่องทางไหน?",
    faq2A: "ส่งมอบไฟล์ตัวเต็มคุณภาพสูงสุดผ่านห้อง Ticket ในเซิร์ฟเวอร์ Discord ของ Lowpoly Studio หลังยืนยันการสั่งซื้อ",
    faq3Q: "ไฟล์พรีวิว 3D บนเว็บต่างจากไฟล์จริงไหม?",
    faq3A: "โมเดล 3D บนเว็บเป็นไฟล์ .glb ที่บีบอัดเพื่อโหลดเร็ว ส่วนไฟล์จริงที่ส่งมอบจะพร้อมสตรีมใน FiveM ด้วยคุณภาพเท็กซ์เจอร์เต็มรูปแบบ",
    faq4Q: "1 License ใช้ได้กี่เซิร์ฟเวอร์?",
    faq4A: "1 License ใช้งานได้กับ 1 เซิร์ฟเวอร์เท่านั้น ไม่อนุญาตให้นำไปแจกจ่าย ปล่อยหลุด หรือจำหน่ายต่อ",
    legalNotePrefix: "การใช้งานอยู่ภายใต้",
    legalNoteLink: "เงื่อนไขลิขสิทธิ์ & นโยบายของ Lowpoly Studio",
    galleryEyebrow: "GALLERY PREVIEW",
    galleryHeading: "ภาพตัวอย่างหลายมุม & รูปรวม",
    gallerySubtitle: "คลิกที่ภาพเพื่อขยายดูรายละเอียดคมชัด หรือเลือกมุมมอง 3D (ด้านหน้า / ข้าง / หลัง / มุมบน) จากตัวแสดงโมเดลด้านบน",
    imagesUnit: "รูปภาพ",
    relatedEyebrow: "YOU MAY ALSO LIKE",
    relatedHeading: "สินค้าอื่นที่คุณอาจสนใจ",
    viewAllArrow: "ดูทั้งหมด →",
    lightboxAria: "ขยายภาพสินค้า",
    closeLightboxAria: "ปิดภาพขยาย",
  },
  viewer3d: {
    interactiveBadge: "Interactive 3D · ลากเพื่อหมุน / ซูม",
    studioLightingPrefix: "แสงสตูดิโอ",
    loading: "กำลังโหลดโมเดล 3D...",
    errorTitle: "ไม่สามารถโหลดโมเดล 3D ได้",
    errorDescription:
      "เบราว์เซอร์ของคุณอาจไม่รองรับ WebGL หรือไฟล์โมเดลกำลังอัปเดต",
    pauseAutoRotate: "หยุดหมุนอัตโนมัติ",
    enableAutoRotate: "เปิดหมุนอัตโนมัติ",
    resetView: "รีเซ็ตมุมมอง",
    exitFullscreen: "ออกจากเต็มจอ",
    enterFullscreen: "ขยายเต็มจอ",
    angleLabel: "มุมกล้อง:",
    angleFront: "ด้านหน้า",
    angleSide: "ด้านข้าง",
    angleBack: "ด้านหลัง",
    angleTop: "มุมบน 3/4",
    angleCloseup: "ซูมดีเทล",
  },
  collections: {
    eyebrow: "CURATED BUNDLES & PACKS",
    titlePrefix: "คอลเลกชัน",
    titleAccent: "ชุดสุดคุ้ม",
    subtitle:
      "รวมเซตโมเดล 3D Fashion Props ที่เข้าชุดกัน ประหยัดกว่าซื้อแยก พร้อมส่งมอบและดูแลการติดตั้งผ่าน Discord",
    browseIndividual: "ดูสินค้ารายชิ้นทั้งหมด",
    emptyTitle: "ยังไม่มีชุดสินค้าในตอนนี้",
    emptyDescription:
      "ติดตามอัปเดตคอลเลกชันใหม่ๆ ได้ที่เซิร์ฟเวอร์ Discord ของเรา หรือเลือกชมสินค้ารายชิ้นในคลังสินค้า",
    exploreAllProducts: "สำรวจสินค้าทั้งหมด",
    itemsInBundle: "รายการในชุด",
    savePrefix: "ประหยัด",
    includedProducts: "สินค้าภายในชุดนี้",
    orderBundleDiscord: "สั่งซื้อ / สอบถามชุดนี้ทาง Discord",
    collectionBadge: "COLLECTION",
    collectionPack: "COLLECTION PACK",
    viewInsideItems: "ดูสินค้าในชุด",
    viewDetailsAndItems: "ดูรายละเอียดและสินค้าในชุด",
    itemsUnitShort: "ชิ้น",
    orderDiscordShort: "สั่งซื้อทาง Discord",
    backToProducts: "กลับไปหน้าสินค้าทั้งหมด",
    collectionBannerTab: "ภาพรวมคอลเลกชัน",
    copyCollectionLink: "คัดลอกลิงก์ชุดนี้",
    itemsInThisCollection: "สินค้าภายในชุดนี้",
    itemsInThisCollectionDesc:
      "คลิกที่สินค้าแต่ละชิ้นเพื่อเปิดดูรายละเอียด, โมเดล 3D, ตัวอย่างติดตัวละคร FiveM และคลิปพรีวิวแบบรายตัว",
    viewIndividualItem: "ดูรายตัว",
    emptyItems: "ยังไม่มีสินค้ารายชิ้นผูกไว้ในคอลเลกชันนี้",
    fxPreview: "FX Preview",
    pedPreview: "3D & FiveM Ped",
    particleFx: "Particle FX",
  },
  youtube: {
    videoTab: "วิดีโอ YouTube",
    previewHeader: "วิดีโอพรีวิวสินค้าในเกมจริง · YouTube",
    openOnYoutube: "เปิดบน YouTube",
    channelButton: "ช่อง YouTube พรีวิวสินค้า",
    showcaseEyebrow: "OFFICIAL YOUTUBE SHOWCASE",
    showcaseHeading: "วิดีโอพรีวิวสินค้าในเกมจริง (FiveM)",
    showcaseDesc:
      "คลิปตัวอย่างจริงจากช่องทางการ Lowpoly Studio — ดูการเคลื่อนไหวและเอฟเฟกต์แสงออร่าในเกมก่อนตัดสินใจ",
    openFullVideo: "เปิดคลิปเต็ม",
    clipPrefix: "คลิป YouTube",
  },
  pedViewer: {
    lockedSlotPrefix: "ล็อกตำแหน่งตามไฟล์จริง:",
    animationOn: "อนิเมชัน: เล่นอยู่",
    animationOff: "อนิเมชัน: หยุดชั่วคราว",
    bakedAnimBadge: "Blender Animation",
    previewAnimBadge: "Preview Motion",
  },
  chat: {
    fabLabel: "แชทสอบถาม",
    betaBadge: "ทดลอง",
    headerTitle: "แชทคุยกับทีมงาน Lowpoly Studio",
    betaNotice:
      "ระบบแชทหน้าเว็บ (เวอร์ชันทดลอง — Beta) ส่งข้อความสอบถามทีมงานได้ทันที หรือทักด่วนทาง Discord",
    nameLabel: "ชื่อของคุณ (ไม่บังคับ)",
    namePlaceholder: "เช่น Bank / ชื่อเซิร์ฟเวอร์",
    emptyGreeting:
      "สวัสดีครับ! มีคำถามเรื่องโมเดล, ราคาคอลเลกชัน, หรือการติดตั้งใน FiveM พิมพ์ทักมาได้เลยครับ",
    inputPlaceholder: "พิมพ์ข้อความสอบถาม...",
    sendAria: "ส่งข้อความ",
    sending: "กำลังส่ง...",
    adminLabel: "ทีมงาน Lowpoly Studio",
    youLabel: "คุณ",
    openDiscord: "ทักทาง Discord",
    quick1: "สอบถามราคา / สั่งซื้อคอลเลกชัน",
    quick2: "สอบถามวิธีติดตั้งใน FiveM",
    quick3: "สนใจสั่งทำโมเดล Custom",
    errorSend: "ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    newReplyTitle: "แอดมินตอบกลับแล้ว!",
    newReplyQuotation: "ส่งใบเสนอราคาใหม่ให้คุณ",
    clickToOpen: "คลิกเพื่อเปิดแชท",
    quotationTitle: "ใบเสนอราคา (Quotation)",
    quotationSubtotal: "ยอดรวมก่อนลด",
    quotationDiscount: "ส่วนลด",
    quotationTotal: "ยอดสุทธิ",
    quotationPrint: "พิมพ์ / บันทึก PDF",
    quotationOrderDiscord: "สั่งซื้อทาง Discord",
  },
  comingSoon: {
    defaultEyebrow: "COMING SOON",
    defaultDescription: "หน้านี้กำลังอยู่ระหว่างการพัฒนา ติดตามอัปเดตได้ทาง Discord",
    defaultBackLabel: "กลับสู่หน้าแรก",
    notFoundTitle: "ไม่พบหน้าที่คุณต้องการ",
    notFoundDescription:
      "ลิงก์นี้อาจถูกย้ายหรือไม่มีอยู่แล้ว ลองกลับไปที่หน้าแรกหรือดูสินค้าทั้งหมด",
  },
  mockProductDescriptions: {},
  mockBundleDescriptions: {},
};

const en: TranslationDictionary = {
  language: {
    label: "Language",
    selectLanguage: "Select language",
  },
  nav: {
    home: "Home",
    products: "All Products",
    collections: "Collections",
    leaderboard: "Rankings",
    faq: "FAQ",
    legal: "Terms of Service",
    topup: "Top Up",
    topupSoon: "Unavailable",
    support: "Help",
    discord: "Discord",
    joinDiscordServer: "Join Discord Server",
    loginWithDiscord: "Sign in with Discord",
    logout: "Sign out",
    toggleMenu: "Toggle menu",
    closeNotice: "Dismiss notice",
  },
  authErrors: {
    not_configured:
      "Discord OAuth is not configured in .env.local (DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, AUTH_SECRET).",
    cancelled: "Discord sign-in was cancelled.",
    invalid_state: "Your sign-in session has expired. Please try again.",
    token_exchange_failed:
      "Could not verify with Discord. Please check Client Secret / Redirect URI.",
    user_fetch_failed: "Unable to retrieve your Discord profile. Please try again.",
    oauth_failed: "An error occurred while connecting to Discord. Please try again.",
  },
  hero: {
    highPerformance: "High Performance",
    defaultSubtitle:
      "Elevate your server with high-quality FiveM 3D Fashion Props & accessories — crisp details, zero FPS drop, ready to explore in real-time 3D.",
    defaultCtaButton: "Explore All Products",
    defaultDiscordButton: "Contact via Discord",
    stats: {
      "stat-1": "High-Quality 3D Models",
      "stat-2": "Trusted Servers",
      "stat-3": "Average Polycount Under",
      "stat-4": "Satisfaction Rating",
    },
  },
  latestReleases: {
    eyebrow: "LATEST RELEASES",
    title: "Latest Arrivals",
    viewAll: "View all in catalog",
  },
  recommended: {
    eyebrow: "RECOMMENDED FOR FIVEM",
    title: "Recommended For Your Server",
    subtitle:
      "Handpicked best-selling models with crisp detail, smooth optimization, and zero FPS drop.",
    genderPrefix: "Gender",
    standaloneBadge: "01 · Standalone",
    groupBadge: "G01 · Overview",
    featuredPropFallback: "Models",
    polycount: "Polycount",
    polysUnit: "Polys",
    textures: "Textures",
    mapsHdUnit: "Maps (HD)",
    startingPrice: "Starting from",
    viewDetails: "View Details",
  },
  communityBanner: {
    eyebrow: "OFFICIAL COMMUNITY",
    title: "Ready to upgrade your FiveM server?",
    description:
      "Inquire, order, or connect with FiveM developers and server owners in our official Discord server with dedicated setup support.",
    feature1: "Guaranteed clean, bug-free models",
    feature2: "Easy install with step-by-step guide",
    ctaButton: "Join Discord Now",
  },
  footer: {
    defaultTagline:
      "High-quality 3D models optimized and tested specifically for FiveM, ready to deploy immediately.",
    quickLinksTitle: "Quick Links",
    homeLink: "Home",
    productsLink: "All Products",
    collectionsLink: "Collections (Bundles)",
    legalLink: "Terms & Privacy Policy",
    communityTitle: "Community",
    communityDescription:
      "Order assets, ask questions, report issues, or request extra model previews on our official Discord server.",
    joinDiscord: "Join Discord Server",
    bottomTagline: "Designed for FiveM • High Performance Props",
  },
  discordModal: {
    closeAria: "Close dialog",
    badge: "Official Discord",
    title: "Join Lowpoly Studio Discord",
    subtitle:
      "Scan the QR code with the Discord mobile app or click the link below to chat, purchase, and ask questions.",
    inquiryLabel: "Selected Item for Inquiry",
    copied: "Copied",
    copyMessage: "Copy message",
    copiedBang: "Copied!",
    copyLink: "Copy invite link",
    inquirePrice: "Inquire for price",
    inquiryGreeting: "Hello! I'm interested in:",
    inquiryLinkLabel: "Link:",
    inquiryDiscordLabel: "Discord:",
  },
  product: {
    free: "Free",
    inquirePrice: "Contact for Price",
    buyLabel: "Buy",
    preview3d: "3D Preview",
    standaloneShort: "01 · Standalone",
    groupShort: "G01 · Overview",
    standaloneFull: "01 · Standalone",
    groupFull: "G01 · Overview",
    standaloneTag: "Standalone (01)",
    groupTag: "Overview (G01)",
    extraImage: "Extra preview",
    fashionPropFallback: "Models",
    fiveMProp: "FiveM Prop",
    fiveMCloth: "FiveM Cloth",
    attachProp: "Attach Prop",
    drawableCloth: "Drawable Cloth",
    gender: {
      male: "Male",
      female: "Female",
      both: "Unisex (M/F)",
    },
    categories: {
      fashion: "Fashion",
      aura: "Aura",
      auras: "Aura",
      models: "Models",
      model: "Models",
      props: "Models",
      prop: "Models",
      "3d-models": "Models",
      necklaces: "Fashion",
      masks: "Fashion",
      glasses: "Fashion",
      hats: "Fashion",
      bags: "Fashion",
      watches: "Fashion",
      clothing: "Fashion",
      clothes: "Fashion",
      accessories: "Fashion",
    },
  },
  catalog: {
    eyebrow: "3D CATALOG SHOWCASE",
    titlePrefix: "Catalog",
    titleAccent: "3D Props",
    subtitle:
      "Click any product to open an interactive 3D showcase instantly — rotate 360° and seamlessly browse between items.",
    showingPrefix: "Showing",
    showingOf: "of",
    showingUnit: "items",
    searchPlaceholder: "Search product name, category, tags, or keywords...",
    searchAria: "Search products",
    clearSearchAria: "Clear search",
    genderLabel: "Gender:",
    genderAll: "All",
    genderMale: "Male",
    genderFemale: "Female",
    sortAria: "Sort products",
    sortPrefix: "Sort by:",
    sortNewest: "Newest",
    sortName: "Name A–Z",
    sortPriceAsc: "Price: Low → High",
    sortPriceDesc: "Price: High → Low",
    allCategories: "All",
    resetFilters: "Reset filters",
    emptyTitle: "No matching products found",
    emptyDescription:
      "Try adjusting your search query or clearing the category filter to see all items.",
    showAllProducts: "Show all products",
  },
  quickView: {
    prevProduct: "Previous product",
    prevProductTitle: "Previous product (←)",
    nextProduct: "Next product",
    nextProductTitle: "Next product (→)",
    keyboardHint: "Press ← / → to switch items · Esc to close",
    openFullPage: "Full page",
    closeModal: "Close dialog",
    model3dTab: "3D Model",
    compareFiveMPed: "FiveM Ped Compare",
    licenseNote: "/ 1 Server License",
    category: "Category",
    pedGender: "Ped Gender",
    polycount: "Polycount",
    textures: "Textures",
    optimized: "Optimized",
    mapsUnit: "Maps",
    orderDiscord: "Inquire / Order via Discord",
    linkCopied: "Link copied",
    copyLink: "Copy link",
    fullDetails: "Full details",
  },
  productDetail: {
    backToCatalog: "Back to catalog",
    zoomImage: "Zoom image",
    model3d: "3D Model",
    compareFiveMPed: "FiveM Ped Compare",
    previewImageAria: "View preview image",
    imageNumber: "Image",
    startingLicenseNote: "Starting price · 1 License / 1 Server",
    categoryTypeTitle: "Category & Type",
    supportPedTitle: "FiveM Ped Compatibility",
    specsTitle: "Model Specs & Performance",
    deliveryTitle: "Delivery & Support",
    deliverySubtitle: "Ready-to-use files delivered via Discord · Dedicated setup support",
    lowpolyOptimized: "Lowpoly Optimized",
    hdTextures: "HD Textures",
    hdTextureMapsUnit: "HD Texture Maps",
    trianglesUnit: "Triangles",
    orderDiscord: "Order / Inquire via Discord",
    linkCopied: "Product link copied!",
    copyPageLink: "Copy product page link",
    detailsHeading: "Product Details",
    detailBullet1:
      "Optimized polycount and LODs for lightweight performance with zero FPS drops on high-population servers.",
    detailBullet2:
      "Native FiveM Stream (.ydr / .ytd) ready with accurate character bone attachment offsets.",
    detailBullet3:
      "The 3D model shown here is an optimized preview; full high-resolution production files are delivered via Discord upon purchase.",
    techSpecsHeading: "Technical Specifications",
    specCategory: "Category",
    specItemType: "Item Type",
    specPedGender: "Ped Gender",
    specPolycount: "Polycount",
    specTextures: "Textures",
    specFormat: "Delivery Formats",
    specFormatValueProp: "FiveM Stream (.ydr / .ytd) + fxmanifest.lua",
    specFormatValueCloth: "FiveM Drawable (.ydd / .ytd) + fxmanifest.lua",
    specFileSize: "Preview File Size (GLB)",
    specFileSizePreviewSuffix: "Draco Optimized",
    specFileSizeFallback: "Lightweight (< 500 KB)",
    specCompatibility: "Compatibility",
    specCompatibilityValue: "FiveM (All Game Builds · OneSync)",
    specFramework: "Supported Frameworks",
    specFrameworkValue: "ESX / QBCore / Standalone",
    specLicense: "License Scope",
    specLicenseValue: "1 License / 1 Server (No resell or redistribution)",
    perfHeading: "FiveM Performance Assessment",
    perfTierUltra: "Ultra-Light · Zero FPS Impact",
    perfTierHigh: "High Performance · RP Server Ready",
    perfTierDetailed: "Detailed HD · LOD Optimized",
    perfBudgetPrefix: "Uses only",
    perfBudgetSuffix: "of recommended FiveM prop budget (10,000 tris)",
    perfLodBadge: "LOD & Stream Ready",
    perfFpsBadge: "0 FPS Drop Verified",
    packageHeading: "What's Included in the Package",
    packageItem1: "Full high-resolution FiveM stream files (.ydr / .ytd) ready for production servers",
    packageItem2: "Pre-structured resource folder with fxmanifest.lua — drag, drop, and ensure",
    packageItem3Prop: "Recommended bone attachment offset notes for emotes, props, and inventory scripts",
    packageItem3Cloth: "Slot integration guide for adding smoothly into your server clothing pack / EUP",
    packageItem4: "Dedicated setup assistance and bug-fix support via our official Discord",
    installEyebrow: "INSTALLATION & USAGE GUIDE",
    installHeading: "FiveM Installation & Usage Guide",
    installSubtitle: "Ready to deploy in minutes across ESX, QBCore, and Standalone servers",
    installStep1Title: "Order & Receive Package via Discord",
    installStep1Desc:
      "Click the Discord order button above, share the product name, and receive the complete package after confirmation.",
    installStep2Title: "Extract into your resources folder",
    installStep2Desc:
      "Unzip the package and place the resource folder inside your server's resources/[assets]/ directory.",
    installStep3Title: "Add ensure line in server.cfg",
    installStep3Desc:
      "Open server.cfg, append the ensure line below, save, and restart your server or run refresh.",
    installStep4TitleProp: "Configure in your prop / emote script",
    installStep4DescProp:
      "Reference the prop model name in your preferred script (dpemotes, rpemotes, ox_inventory, or ESX) using the provided bone offset.",
    installStep4TitleCloth: "Verify slot & preview in-game",
    installStep4DescCloth:
      "Open your clothing/skin menu in-game to inspect the added item. Need help? Reach out on Discord anytime.",
    installConfigLabel: "Sample server.cfg snippet",
    copySnippet: "Copy snippet",
    snippetCopied: "Copied",
    faqEyebrow: "FAQ & LICENSE",
    faqHeading: "Frequently Asked Questions & License",
    faq1Q: "Which FiveM frameworks are supported?",
    faq1A: "Works with ESX, QBCore, and Standalone servers using standard FiveM streaming (.ydr / .ytd).",
    faq2Q: "How are the files delivered?",
    faq2A: "Full-quality production files are delivered directly via a private ticket in the Lowpoly Studio Discord server.",
    faq3Q: "Is the 3D preview the same as the final file?",
    faq3A: "The web 3D viewer uses a compressed .glb preview for fast loading; purchased files include full FiveM stream assets and HD textures.",
    faq4Q: "How many servers does 1 license cover?",
    faq4A: "Each license covers 1 FiveM server only. Reselling, leaking, or redistributing assets is strictly prohibited.",
    legalNotePrefix: "Usage is subject to the",
    legalNoteLink: "Lowpoly Studio License Terms & Privacy Policy",
    galleryEyebrow: "GALLERY PREVIEW",
    galleryHeading: "Multi-Angle Previews & Renders",
    gallerySubtitle: "Click any render to zoom in, or use the 3D angle presets (Front / Side / Back / Top) in the viewer above.",
    imagesUnit: "images",
    relatedEyebrow: "YOU MAY ALSO LIKE",
    relatedHeading: "Related Products",
    viewAllArrow: "View all →",
    lightboxAria: "Expanded product image",
    closeLightboxAria: "Close zoomed image",
  },
  viewer3d: {
    interactiveBadge: "Interactive 3D · Drag to rotate / zoom",
    studioLightingPrefix: "Studio Lighting",
    loading: "Loading 3D model...",
    errorTitle: "Unable to load 3D model",
    errorDescription:
      "Your browser may not support WebGL or the model file is currently updating.",
    pauseAutoRotate: "Pause auto-rotate",
    enableAutoRotate: "Enable auto-rotate",
    resetView: "Reset camera view",
    exitFullscreen: "Exit fullscreen",
    enterFullscreen: "Fullscreen",
    angleLabel: "Camera:",
    angleFront: "Front",
    angleSide: "Side",
    angleBack: "Back",
    angleTop: "Top 3/4",
    angleCloseup: "Close-up",
  },
  collections: {
    eyebrow: "CURATED BUNDLES & PACKS",
    titlePrefix: "Value",
    titleAccent: "Collections",
    subtitle:
      "Curated matching 3D Fashion Prop packs at bundle savings, complete with Discord delivery and installation support.",
    browseIndividual: "Browse individual items",
    emptyTitle: "No bundles available right now",
    emptyDescription:
      "Follow our Discord server for upcoming bundle releases or browse individual props in our catalog.",
    exploreAllProducts: "Explore All Products",
    itemsInBundle: "items included",
    savePrefix: "Save",
    includedProducts: "Included in this bundle",
    orderBundleDiscord: "Order / Inquire Bundle via Discord",
    collectionBadge: "COLLECTION",
    collectionPack: "COLLECTION PACK",
    viewInsideItems: "View items inside",
    viewDetailsAndItems: "View Details & Included Items",
    itemsUnitShort: "items",
    orderDiscordShort: "Order via Discord",
    backToProducts: "Back to All Products",
    collectionBannerTab: "Collection Overview",
    copyCollectionLink: "Copy Collection Link",
    itemsInThisCollection: "Items in This Collection",
    itemsInThisCollectionDesc:
      "Click any item below to inspect its 3D model, FiveM Ped attachment preview, and official showcase video.",
    viewIndividualItem: "View item",
    emptyItems: "No individual items linked to this collection yet.",
    fxPreview: "FX Preview",
    pedPreview: "3D & FiveM Ped",
    particleFx: "Particle FX",
  },
  youtube: {
    videoTab: "YouTube Video",
    previewHeader: "In-Game Preview Video · YouTube",
    openOnYoutube: "Watch on YouTube",
    channelButton: "YouTube Showcase Channel",
    showcaseEyebrow: "OFFICIAL YOUTUBE SHOWCASE",
    showcaseHeading: "In-Game FiveM Showcase Video",
    showcaseDesc:
      "Official in-game footage from Lowpoly Studio — inspect animations and glowing aura effects before ordering.",
    openFullVideo: "Watch Full Video",
    clipPrefix: "YouTube Clip",
  },
  pedViewer: {
    lockedSlotPrefix: "Locked to actual slot:",
    animationOn: "Animation: Playing",
    animationOff: "Animation: Paused",
    bakedAnimBadge: "Blender Animation",
    previewAnimBadge: "Preview Motion",
  },
  chat: {
    fabLabel: "Live Chat",
    betaBadge: "BETA",
    headerTitle: "Lowpoly Studio Live Chat",
    betaNotice:
      "On-site Live Chat (Experimental Beta) — message our team right here or reach us faster on Discord.",
    nameLabel: "Your name (optional)",
    namePlaceholder: "e.g. Alex / Server Name",
    emptyGreeting:
      "Hello! Ask us anything about 3D models, collection packs, pricing, or FiveM installation.",
    inputPlaceholder: "Type your message...",
    sendAria: "Send message",
    sending: "Sending...",
    adminLabel: "Lowpoly Studio Team",
    youLabel: "You",
    openDiscord: "Open Discord",
    quick1: "Ask about Collection pricing",
    quick2: "Ask about FiveM installation",
    quick3: "Interested in custom 3D models",
    errorSend: "Could not send message. Please try again.",
    newReplyTitle: "New reply from Admin!",
    newReplyQuotation: "Sent you a new quotation",
    clickToOpen: "Click to open chat",
    quotationTitle: "Quotation",
    quotationSubtotal: "Subtotal",
    quotationDiscount: "Discount",
    quotationTotal: "Grand Total",
    quotationPrint: "Print / Save PDF",
    quotationOrderDiscord: "Order via Discord",
  },
  comingSoon: {
    defaultEyebrow: "COMING SOON",
    defaultDescription: "This page is currently under development. Follow updates on our Discord.",
    defaultBackLabel: "Back to Home",
    notFoundTitle: "Page Not Found",
    notFoundDescription:
      "This link may have been moved or no longer exists. Return home or browse our full product catalog.",
  },
  mockProductDescriptions: {
    "voxel-alien-companion":
      "Adorable green Voxel / block-style alien companion prop with twin yellow antennae and floating star & heart effects. Crisp stud details, ideal as a shoulder pet or handheld mascot in FiveM with ultra-lightweight performance.",
    "voxel-duck-companion":
      "Cute Voxel / brick-built duckling prop with crisp block-stud detailing all around. Perfect as a shoulder companion or showcase prop for FiveM servers with super-low polycount.",
    "diamond-ice-cuban-chain":
      "Ultra-HD diamond-encrusted Cuban Chain necklace crafted specifically for FiveM. Lightweight with zero FPS drop, fits both male and female peds with accurate bone rigging and zero clothing clipping.",
    "cyberpunk-tactical-mask":
      "Cyberpunk tactical mask featuring glowing blue Neon LED accents. Custom shader tuned for FiveM night atmospheres — perfect for high-tech gangs or tactical squads.",
    "vintage-luxury-shades":
      "Vintage gold-frame luxury sunglasses with reflective amber lenses. Delivers an unmistakable high-end look for moguls, mafia bosses, and luxury roleplay characters.",
    "streetwear-fitted-cap":
      "Premium streetwear fitted cap with raised 3D Lowpoly embroidery and realistic fabric textures. Compatible with a wide variety of FiveM hairstyles with zero clipping.",
    "tactical-crossbody-chest-bag":
      "Matte-black tactical crossbody chest bag with metallic buckles, adjustable strap, and detailed zippers. Elevates techwear and tactical outfits on any FiveM server.",
    "diamond-bezel-chrono-watch":
      "Automatic chronograph wristwatch ringed with brilliant-cut diamonds and a glossy sapphire crystal dial. Finely modeled down to every strap link for peak FiveM luxury.",
  },
  mockBundleDescriptions: {
    "voxel-companion-pack":
      "Adorable Voxel mascot duo bundle (Alien + Duck) at a special bundle discount. Ready-to-deploy FiveM files with lightweight polycount and zero FPS drop.",
    "luxury-street-pack":
      "Complete street & high-end fashion bundle including the Diamond Cuban Chain, Vintage Shades, Streetwear Cap, and Chrono Watch — best value for new servers.",
    "angel-wings-collection":
      "Complete glowing Angel Wings Fashion pack in all 10 colors (Red, Orange, Yellow, Green, Cyan, Blue, Purple, White, Black Decal, Rainbow). Back-attached for FiveM with ready-to-install stream files.",
    "holy-aura-collection":
      "Complete Animated Holy Aura Halo collection in all 10 radiant colors. Head-mounted with glowing UV animation and ultra-lightweight FiveM optimization.",
    "xmas-aura-collection":
      "Complete Christmas Aura collection featuring all 5 festive designs (Snowman & Snowflake, Candy Cane, Bell, Star, Gift Box) with rotating Orbit light rings and Particle Trail FX.",
    "zodiac-aura-collection":
      "Complete 12 Zodiac Signs glowing particle aura set (Aries – Pisces) for FiveM with Idle + Trail FX, lightweight performance, config.lua, and items.sql included.",
  },
};

const ru: TranslationDictionary = {
  language: {
    label: "Язык",
    selectLanguage: "Выберите язык",
  },
  nav: {
    home: "Главная",
    products: "Каталог",
    collections: "Наборы",
    leaderboard: "Рейтинг",
    faq: "FAQ",
    legal: "Условия",
    topup: "Пополнение",
    topupSoon: "Скоро",
    support: "Помощь",
    discord: "Discord",
    joinDiscordServer: "Присоединиться к Discord",
    loginWithDiscord: "Войти через Discord",
    logout: "Выйти",
    toggleMenu: "Открыть меню",
    closeNotice: "Закрыть уведомление",
  },
  authErrors: {
    not_configured:
      "Discord OAuth не настроен в .env.local (DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, AUTH_SECRET).",
    cancelled: "Вход через Discord был отменён.",
    invalid_state: "Сессия входа истекла. Пожалуйста, попробуйте снова.",
    token_exchange_failed:
      "Не удалось подтвердить авторизацию Discord. Проверьте Client Secret и Redirect URI.",
    user_fetch_failed: "Не удалось получить профиль Discord. Попробуйте ещё раз.",
    oauth_failed: "Ошибка при подключении к Discord. Пожалуйста, попробуйте снова.",
  },
  hero: {
    highPerformance: "Высокая производительность",
    defaultSubtitle:
      "Выведите ваш сервер на новый уровень с качественными 3D-аксессуарами и пропсами для FiveM — чёткая детализация, стабильный FPS и интерактивный 3D-просмотр в реальном времени.",
    defaultCtaButton: "Смотреть каталог",
    defaultDiscordButton: "Связаться в Discord",
    stats: {
      "stat-1": "Качественных 3D-моделей",
      "stat-2": "Доверяющих серверов",
      "stat-3": "Средний Polycount ниже",
      "stat-4": "Уровень удовлетворённости",
    },
  },
  latestReleases: {
    eyebrow: "НОВЫЕ РЕЛИЗЫ",
    title: "Последние новинки",
    viewAll: "Открыть весь каталог",
  },
  recommended: {
    eyebrow: "РЕКОМЕНДУЕМ ДЛЯ FIVEM",
    title: "Рекомендуемые модели",
    subtitle:
      "Самые популярные модели с высокой детализацией, отличной оптимизацией и без просадок FPS.",
    genderPrefix: "Пол",
    standaloneBadge: "01 · Отдельно",
    groupBadge: "G01 · Обзор",
    featuredPropFallback: "Models",
    polycount: "Полигоны",
    polysUnit: "Polys",
    textures: "Текстуры",
    mapsHdUnit: "Maps (HD)",
    startingPrice: "Цена от",
    viewDetails: "Подробнее",
  },
  communityBanner: {
    eyebrow: "ОФИЦИАЛЬНОЕ СООБЩЕСТВО",
    title: "Готовы прокачать ваш сервер FiveM?",
    description:
      "Оформляйте заказы, задавайте вопросы и общайтесь с разработчиками и владельцами серверов FiveM на нашем официальном Discord-сервере с персональной поддержкой.",
    feature1: "Гарантия качества моделей без багов",
    feature2: "Простая установка с подробной инструкцией",
    ctaButton: "Перейти в Discord",
  },
  footer: {
    defaultTagline:
      "Качественные 3D-модели, оптимизированные и протестированные специально для FiveM — готовы к установке.",
    quickLinksTitle: "Навигация",
    homeLink: "Главная",
    productsLink: "Все товары",
    collectionsLink: "Наборы (Bundles)",
    legalLink: "Условия и политика конфиденциальности",
    communityTitle: "Сообщество",
    communityDescription:
      "Покупка, консультации, поддержка и дополнительные превью моделей доступны на нашем Discord-сервере.",
    joinDiscord: "Перейти на Discord-сервер",
    bottomTagline: "Создано для FiveM • Оптимизированные 3D-пропсы",
  },
  discordModal: {
    closeAria: "Закрыть окно",
    badge: "Официальный Discord",
    title: "Присоединяйтесь к Discord Lowpoly Studio",
    subtitle:
      "Отсканируйте QR-код в мобильном приложении Discord или перейдите по ссылке ниже, чтобы обсудить заказ и задать вопросы.",
    inquiryLabel: "Выбранный товар",
    copied: "Скопировано",
    copyMessage: "Скопировать текст",
    copiedBang: "Скопировано!",
    copyLink: "Скопировать ссылку",
    inquirePrice: "Уточнить цену",
    inquiryGreeting: "Здравствуйте! Интересует товар:",
    inquiryLinkLabel: "Ссылка:",
    inquiryDiscordLabel: "Аккаунт Discord:",
  },
  product: {
    free: "Бесплатно",
    inquirePrice: "Уточняйте цену",
    buyLabel: "Buy",
    preview3d: "3D-превью",
    standaloneShort: "01 · Отдельно",
    groupShort: "G01 · Обзор",
    standaloneFull: "01 · Отдельный вид (Stand-alone)",
    groupFull: "G01 · Общий вид (Overview)",
    standaloneTag: "Отдельно (01)",
    groupTag: "Обзор (G01)",
    extraImage: "Доп. фото",
    fashionPropFallback: "Models",
    fiveMProp: "FiveM Prop",
    fiveMCloth: "FiveM Cloth",
    attachProp: "Attach Prop",
    drawableCloth: "Drawable Cloth",
    gender: {
      male: "Мужской",
      female: "Женский",
      both: "Унисекс (М/Ж)",
    },
    categories: {
      fashion: "Fashion",
      aura: "Aura",
      auras: "Aura",
      models: "Models",
      model: "Models",
      props: "Models",
      prop: "Models",
      "3d-models": "Models",
      necklaces: "Fashion",
      masks: "Fashion",
      glasses: "Fashion",
      hats: "Fashion",
      bags: "Fashion",
      watches: "Fashion",
      clothing: "Fashion",
      clothes: "Fashion",
      accessories: "Fashion",
    },
  },
  catalog: {
    eyebrow: "3D-КАТАЛОГ МОДЕЛЕЙ",
    titlePrefix: "Каталог",
    titleAccent: "3D Props",
    subtitle:
      "Нажмите на любой товар, чтобы открыть интерактивный 3D-просмотр, вращать модель на 360° и переключаться между товарами.",
    showingPrefix: "Показано",
    showingOf: "из",
    showingUnit: "позиций",
    searchPlaceholder: "Поиск по названию, категории, тегам или ключевым словам...",
    searchAria: "Поиск товаров",
    clearSearchAria: "Очистить поиск",
    genderLabel: "Пол:",
    genderAll: "Все",
    genderMale: "Мужской",
    genderFemale: "Женский",
    sortAria: "Сортировка товаров",
    sortPrefix: "Сортировка:",
    sortNewest: "Сначала новые",
    sortName: "По названию A–Z",
    sortPriceAsc: "Цена: по возрастанию",
    sortPriceDesc: "Цена: по убыванию",
    allCategories: "Все",
    resetFilters: "Сбросить фильтры",
    emptyTitle: "Товары по фильтрам не найдены",
    emptyDescription:
      "Попробуйте изменить поисковый запрос или сбросить фильтр категорий.",
    showAllProducts: "Показать все товары",
  },
  quickView: {
    prevProduct: "Предыдущий товар",
    prevProductTitle: "Предыдущий товар (←)",
    nextProduct: "Следующий товар",
    nextProductTitle: "Следующий товар (→)",
    keyboardHint: "Клавиши ← / → для переключения · Esc для закрытия",
    openFullPage: "Полная страница",
    closeModal: "Закрыть окно",
    model3dTab: "3D-модель",
    compareFiveMPed: "Персонаж FiveM",
    licenseNote: "/ 1 лицензия на сервер",
    category: "Категория",
    pedGender: "Пол персонажа",
    polycount: "Полигоны",
    textures: "Текстуры",
    optimized: "Оптимизировано",
    mapsUnit: "Maps",
    orderDiscord: "Заказать / Уточнить в Discord",
    linkCopied: "Ссылка скопирована",
    copyLink: "Копировать ссылку",
    fullDetails: "Подробнее",
  },
  productDetail: {
    backToCatalog: "Назад в каталог",
    zoomImage: "Увеличить",
    model3d: "3D-модель",
    compareFiveMPed: "Персонаж FiveM",
    previewImageAria: "Открыть изображение",
    imageNumber: "Фото",
    startingLicenseNote: "Базовая цена · 1 лицензия / 1 сервер",
    categoryTypeTitle: "Категория и тип",
    supportPedTitle: "Совместимость с персонажами FiveM",
    specsTitle: "Характеристики и производительность",
    deliveryTitle: "Доставка и поддержка",
    deliverySubtitle: "Готовые файлы через Discord · Помощь с установкой",
    lowpolyOptimized: "Оптимизированный Lowpoly",
    hdTextures: "HD-текстуры",
    hdTextureMapsUnit: "HD Texture Maps",
    trianglesUnit: "треуг.",
    orderDiscord: "Заказать / Уточнить в Discord",
    linkCopied: "Ссылка на товар скопирована",
    copyPageLink: "Скопировать ссылку на страницу",
    detailsHeading: "Описание товара",
    detailBullet1:
      "Оптимизированное число полигонов и LOD обеспечивают плавную работу без потери FPS даже при высоком онлайне.",
    detailBullet2:
      "Полная поддержка FiveM Stream (.ydr / .ytd) с точной настройкой точек крепления к персонажу.",
    detailBullet3:
      "На сайте отображается превью-модель; полные файлы максимального качества передаются через Discord после подтверждения заказа.",
    techSpecsHeading: "Технические характеристики",
    specCategory: "Категория",
    specItemType: "Тип предмета",
    specPedGender: "Пол персонажа",
    specPolycount: "Полигоны",
    specTextures: "Текстуры",
    specFormat: "Форматы файлов",
    specFormatValueProp: "FiveM Stream (.ydr / .ytd) + fxmanifest.lua",
    specFormatValueCloth: "FiveM Drawable (.ydd / .ytd) + fxmanifest.lua",
    specFileSize: "Размер превью (GLB)",
    specFileSizePreviewSuffix: "Draco Optimized",
    specFileSizeFallback: "Лёгкий (< 500 КБ)",
    specCompatibility: "Совместимость",
    specCompatibilityValue: "FiveM (все билды · OneSync)",
    specFramework: "Фреймворки",
    specFrameworkValue: "ESX / QBCore / Standalone",
    specLicense: "Лицензия",
    specLicenseValue: "1 лицензия / 1 сервер (без перепродажи)",
    perfHeading: "Оценка производительности (FiveM)",
    perfTierUltra: "Ultra-Light · Нулевая нагрузка на FPS",
    perfTierHigh: "High Performance · Готово для RP-сервера",
    perfTierDetailed: "Detailed HD · Оптимизированные LOD",
    perfBudgetPrefix: "Используется всего",
    perfBudgetSuffix: "от рекомендуемого бюджета FiveM (10 000 tris)",
    perfLodBadge: "LOD & Stream Ready",
    perfFpsBadge: "0 FPS Drop Verified",
    packageHeading: "Что входит в комплект",
    packageItem1: "Полные файлы высокого качества для FiveM Stream (.ydr / .ytd)",
    packageItem2: "Готовая папка ресурса с fxmanifest.lua — просто перетащите на сервер",
    packageItem3Prop: "Рекомендации по координатам крепления (Bone Offset) для эмоций и инвентаря",
    packageItem3Cloth: "Инструкция по добавлению в clothing pack / EUP вашего сервера",
    packageItem4: "Помощь с установкой и гарантия исправления багов через Discord",
    installEyebrow: "ИНСТРУКЦИЯ ПО УСТАНОВКЕ",
    installHeading: "Установка и использование в FiveM",
    installSubtitle: "Установка занимает пару минут на ESX, QBCore и Standalone",
    installStep1Title: "Оформите заказ в Discord",
    installStep1Desc:
      "Нажмите кнопку заказа в Discord, укажите название товара и получите архив с файлами после подтверждения.",
    installStep2Title: "Распакуйте в папку resources",
    installStep2Desc:
      "Разархивируйте пакет и поместите папку ресурса в директорию resources/[assets]/ вашего сервера.",
    installStep3Title: "Добавьте ensure в server.cfg",
    installStep3Desc:
      "Откройте server.cfg, добавьте строку ensure ниже, сохраните файл и перезапустите сервер.",
    installStep4TitleProp: "Подключите в скрипт пропсов / эмоций",
    installStep4DescProp:
      "Укажите имя модели в вашем скрипте (dpemotes, rpemotes, ox_inventory или ESX) с рекомендованными координатами крепления.",
    installStep4TitleCloth: "Проверьте слот в игре",
    installStep4DescCloth:
      "Откройте меню одежды на сервере и проверьте отображение предмета. При вопросах мы поможем в Discord.",
    installConfigLabel: "Пример строки для server.cfg",
    copySnippet: "Скопировать",
    snippetCopied: "Скопировано",
    faqEyebrow: "ВОПРОСЫ И ЛИЦЕНЗИЯ",
    faqHeading: "Частые вопросы и условия лицензии",
    faq1Q: "Какие фреймворки поддерживаются?",
    faq1A: "Совместимо с ESX, QBCore и Standalone благодаря стандартному формату FiveM Stream (.ydr / .ytd).",
    faq2Q: "Как происходит передача файлов?",
    faq2A: "Файлы максимального качества передаются напрямую в приватном тикете на сервере Discord Lowpoly Studio.",
    faq3Q: "Отличается ли 3D-превью от итоговых файлов?",
    faq3A: "На сайте используется облегчённый .glb для быстрой загрузки; после покупки вы получаете полноценные ассеты FiveM.",
    faq4Q: "На сколько серверов действует 1 лицензия?",
    faq4A: "1 лицензия предназначена для 1 сервера. Перепродажа, слив и передача третьим лицам запрещены.",
    legalNotePrefix: "Использование регулируется",
    legalNoteLink: "Условиями лицензии и политикой Lowpoly Studio",
    galleryEyebrow: "ГАЛЕРЕЯ ПРЕВЬЮ",
    galleryHeading: "Ракурсы и изображения товара",
    gallerySubtitle: "Нажмите на изображение для увеличения или переключайте ракурсы 3D-камеры выше.",
    imagesUnit: "изобр.",
    relatedEyebrow: "ВАМ ТАКЖЕ ПОНРАВИТСЯ",
    relatedHeading: "Похожие товары",
    viewAllArrow: "Смотреть все →",
    lightboxAria: "Увеличенное изображение товара",
    closeLightboxAria: "Закрыть просмотр",
  },
  viewer3d: {
    interactiveBadge: "Интерактивное 3D · Вращайте и приближайте",
    studioLightingPrefix: "Студийный свет",
    loading: "Загрузка 3D-модели...",
    errorTitle: "Не удалось загрузить 3D-модель",
    errorDescription:
      "Ваш браузер может не поддерживать WebGL или файл модели сейчас обновляется.",
    pauseAutoRotate: "Остановить автовращение",
    enableAutoRotate: "Включить автовращение",
    resetView: "Сбросить ракурс",
    exitFullscreen: "Выйти из полноэкранного режима",
    enterFullscreen: "На весь экран",
    angleLabel: "Ракурс:",
    angleFront: "Спереди",
    angleSide: "Сбоку",
    angleBack: "Сзади",
    angleTop: "Сверху 3/4",
    angleCloseup: "Крупно",
  },
  collections: {
    eyebrow: "ВЫГОДНЫЕ НАБОРЫ И ПАКИ",
    titlePrefix: "Выгодные",
    titleAccent: "Коллекции",
    subtitle:
      "Готовые тематические наборы 3D-аксессуаров со скидкой по сравнению с покупкой по отдельности, включая доставку и помощь в Discord.",
    browseIndividual: "Смотреть товары по отдельности",
    emptyTitle: "Наборов пока нет",
    emptyDescription:
      "Следите за обновлениями коллекций на нашем Discord-сервере или просмотрите отдельные товары в каталоге.",
    exploreAllProducts: "Перейти в каталог",
    itemsInBundle: "предм. в наборе",
    savePrefix: "Выгода",
    includedProducts: "Входит в набор",
    orderBundleDiscord: "Заказать набор в Discord",
    collectionBadge: "КОЛЛЕКЦИЯ",
    collectionPack: "НАБОР",
    viewInsideItems: "Смотреть состав",
    viewDetailsAndItems: "Подробнее и состав набора",
    itemsUnitShort: "шт.",
    orderDiscordShort: "Заказать в Discord",
    backToProducts: "Назад в каталог",
    collectionBannerTab: "Обзор коллекции",
    copyCollectionLink: "Скопировать ссылку",
    itemsInThisCollection: "Товары в этом наборе",
    itemsInThisCollectionDesc:
      "Нажмите на любой предмет ниже, чтобы открыть 3D-модель, примерку на персонаже FiveM и видео-обзор.",
    viewIndividualItem: "Подробнее",
    emptyItems: "В этом наборе пока нет привязанных предметов.",
    fxPreview: "FX Превью",
    pedPreview: "3D и FiveM Ped",
    particleFx: "Эффект частиц",
  },
  youtube: {
    videoTab: "Видео YouTube",
    previewHeader: "Видео-превью в игре · YouTube",
    openOnYoutube: "Открыть на YouTube",
    channelButton: "YouTube-канал превью",
    showcaseEyebrow: "ОФИЦИАЛЬНОЕ ВИДЕО YOUTUBE",
    showcaseHeading: "Видео-обзор в игре (FiveM)",
    showcaseDesc:
      "Официальное видео из игры от Lowpoly Studio — оцените анимации и эффекты свечения перед заказом.",
    openFullVideo: "Смотреть полностью",
    clipPrefix: "Видео YouTube",
  },
  pedViewer: {
    lockedSlotPrefix: "Закреплено на слоте:",
    animationOn: "Анимация: Вкл",
    animationOff: "Анимация: Пауза",
    bakedAnimBadge: "Анимация Blender",
    previewAnimBadge: "Превью-движение",
  },
  chat: {
    fabLabel: "Чат",
    betaBadge: "БЕТА",
    headerTitle: "Чат с Lowpoly Studio",
    betaNotice:
      "Онлайн-чат на сайте (Бета-тест) — напишите нам прямо здесь или свяжитесь через Discord.",
    nameLabel: "Ваше имя (необязательно)",
    namePlaceholder: "Напр. Алекс / Название сервера",
    emptyGreeting:
      "Здравствуйте! Задайте любой вопрос о 3D-моделях, наборах, ценах или установке в FiveM.",
    inputPlaceholder: "Введите сообщение...",
    sendAria: "Отправить",
    sending: "Отправка...",
    adminLabel: "Команда Lowpoly Studio",
    youLabel: "Вы",
    openDiscord: "Открыть Discord",
    quick1: "Узнать цену коллекции",
    quick2: "Вопрос по установке в FiveM",
    quick3: "Интересует кастомная модель",
    errorSend: "Не удалось отправить сообщение. Попробуйте снова.",
    newReplyTitle: "Администратор ответил!",
    newReplyQuotation: "Отправлено коммерческое предложение",
    clickToOpen: "Нажмите, чтобы открыть чат",
    quotationTitle: "Коммерческое предложение",
    quotationSubtotal: "Подытог",
    quotationDiscount: "Скидка",
    quotationTotal: "Итого",
    quotationPrint: "Печать / PDF",
    quotationOrderDiscord: "Заказать в Discord",
  },
  comingSoon: {
    defaultEyebrow: "СКОРО ОТКРЫТИЕ",
    defaultDescription: "Эта страница находится в разработке. Следите за новостями в Discord.",
    defaultBackLabel: "На главную",
    notFoundTitle: "Страница не найдена",
    notFoundDescription:
      "Возможно, ссылка была перемещена или удалена. Вернитесь на главную или откройте каталог товаров.",
  },
  mockProductDescriptions: {
    "voxel-alien-companion":
      "Милый зелёный пришелец-компаньон в воксельном стиле с жёлтыми антеннами и парящими звёздочками и сердечками. Чёткая детализация блоков, идеален как пет на плечо или маскот для серверов FiveM без нагрузки на FPS.",
    "voxel-duck-companion":
      "Очаровательный утёнок в стиле Voxel / конструктора с аккуратной проработкой деталей. Отлично подходит в качестве питомца на плечо или аксессуара в FiveM с минимальным числом полигонов.",
    "diamond-ice-cuban-chain":
      "Цепь Cuban Chain с бриллиантами в качестве Ultra-HD, созданная специально для FiveM. Лёгкая оптимизация без падения FPS, подходит мужским и женским персонажам с точной привязкой к скелету.",
    "cyberpunk-tactical-mask":
      "Тактическая маска в стиле Cyberpunk со светящейся неоновой синей LED-подсветкой. Настроенные шейдеры идеально смотрятся ночью в FiveM — отличный выбор для банд и спецподразделений.",
    "vintage-luxury-shades":
      "Винтажные солнцезащитные очки с золотой оправой и зеркальными янтарными линзами. Придают персонажу премиальный образ в стиле люкс, мафии и бизнес-элиты.",
    "streetwear-fitted-cap":
      "Премиальная кепка в стиле streetwear с объёмной 3D-вышивкой Lowpoly и реалистичной фактурой ткани. Совместима с большинством причёсок FiveM без просветов и наложений.",
    "tactical-crossbody-chest-bag":
      "Матовая чёрная тактическая нагрудная сумка с металлическими застёжками, регулируемым ремнём и проработанными молниями. Идеально дополняет образы в стиле Techwear.",
    "diamond-bezel-chrono-watch":
      "Механический хронограф с безелем, инкрустированным бриллиантами, и сапфировым стеклом. Высочайшая детализация вплоть до звеньев браслета для статусных персонажей FiveM.",
  },
  mockBundleDescriptions: {
    "voxel-companion-pack":
      "Милый дуэт воксельных маскотов (Alien + Duck) по выгодной цене набора. Готовые файлы для быстрого запуска на сервере FiveM без снижения FPS.",
    "luxury-street-pack":
      "Полный набор уличной и люксовой моды: цепь Diamond Cuban Chain, винтажные очки, кепка Streetwear и часы Chrono — идеальный выбор для нового сервера.",
    "angel-wings-collection":
      "Полная коллекция светящихся крыльев ангела во всех 10 цветах (Red, Orange, Yellow, Green, Cyan, Blue, Purple, White, Black Decal, Rainbow). Крепление на спину для FiveM с готовыми файлами установки.",
    "holy-aura-collection":
      "Полная коллекция анимированных нимбов Holy Aura во всех 10 цветах. Крепление на голову с UV-анимацией свечения и лёгкой оптимизацией для FiveM.",
    "xmas-aura-collection":
      "Новогодняя коллекция аур — все 5 праздничных вариантов (Snowman & Snowflake, Candy Cane, Bell, Star, Gift Box) с вращающимся кольцом Orbit и эффектом частиц Trail FX.",
    "zodiac-aura-collection":
      "Полный набор светящихся аур 12 знаков зодиака (Овен – Рыбы) для FiveM с эффектами Idle + Trail FX, минимальной нагрузкой на FPS, config.lua и items.sql.",
  },
};

export const translations: Record<Locale, TranslationDictionary> = {
  th,
  en,
  ru,
};
