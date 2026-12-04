export type FiveMPedVariant = "male" | "female";

export type FiveMAttachSlotId =
  | "shoulder_right"
  | "shoulder_left"
  | "head"
  | "face"
  | "neck"
  | "chest"
  | "back"
  | "right_hand"
  | "left_hand"
  | "waist"
  | "body_orbit"
  | "ground_side";

export type ProceduralMotionType = "wing_flap" | "halo_spin" | "orbit_spin";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface FiveMAttachPreset {
  id: FiveMAttachSlotId;
  labelTh: string;
  labelEn: string;
  shortTh: string;
  shortEn: string;
  boneName: string;
  boneId: number;
  /** Target visual bounding-box max dimension in meters (1.0 = 1m in GTA V / FiveM) */
  defaultTargetSize: number;
  /** Anchor position calibrated to real `public/models/fivem-ped.glb` (1.82m MP Male, feet y = 0, facing +Z) */
  maleAnchor: Vec3;
  /** Anchor position calibrated to Female scaled FiveM ped (1.73m MP Female, feet y = 0, facing +Z) */
  femaleAnchor: Vec3;
  /** Default euler rotation in degrees [x, y, z] */
  defaultRotationDeg: Vec3;
  /** Vertical alignment of model relative to anchor: 'bottom' sits on top, 'center' centers on anchor */
  alignY: "bottom" | "center";
  /** Camera focus offset [x, y, z] relative to anchor when clicking "Focus Slot" */
  focusCameraOffset: Vec3;
}

export interface ProductPedPlacement {
  slotId: FiveMAttachSlotId;
  locked: boolean;
  targetSizeMeters?: number;
  extraOffset?: Vec3;
  initialCamera: "full_body" | "focus" | "back_3q";
  proceduralMotion?: ProceduralMotionType;
}

export const FIVEM_ATTACH_PRESETS: FiveMAttachPreset[] = [
  {
    id: "shoulder_right",
    labelTh: "ไหล่ขวา (มาสคอต / สัตว์เลี้ยง)",
    labelEn: "Right Shoulder (Companion)",
    shortTh: "ไหล่ขวา",
    shortEn: "R. Shoulder",
    boneName: "SKEL_R_Clavicle",
    boneId: 10706,
    defaultTargetSize: 0.24,
    maleAnchor: { x: -0.205, y: 1.505, z: -0.03 },
    femaleAnchor: { x: -0.19, y: 1.437, z: -0.028 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "bottom",
    focusCameraOffset: { x: -0.35, y: 0.2, z: 0.85 },
  },
  {
    id: "shoulder_left",
    labelTh: "ไหล่ซ้าย (มาสคอต / สัตว์เลี้ยง)",
    labelEn: "Left Shoulder (Companion)",
    shortTh: "ไหล่ซ้าย",
    shortEn: "L. Shoulder",
    boneName: "SKEL_L_Clavicle",
    boneId: 64729,
    defaultTargetSize: 0.24,
    maleAnchor: { x: 0.205, y: 1.505, z: -0.03 },
    femaleAnchor: { x: 0.19, y: 1.437, z: -0.028 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "bottom",
    focusCameraOffset: { x: 0.35, y: 0.2, z: 0.85 },
  },
  {
    id: "head",
    labelTh: "บนศีรษะ (หมวก / วงแหวนออร่า)",
    labelEn: "Head / Hat / Halo",
    shortTh: "หัว / หมวก",
    shortEn: "Head / Halo",
    boneName: "SKEL_Head",
    boneId: 31086,
    defaultTargetSize: 0.24,
    maleAnchor: { x: 0, y: 1.78, z: -0.005 },
    femaleAnchor: { x: 0, y: 1.7, z: -0.005 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "bottom",
    focusCameraOffset: { x: 0.28, y: 0.22, z: 1.02 },
  },
  {
    id: "face",
    labelTh: "ใบหน้า (แว่นตา / หน้ากาก)",
    labelEn: "Face / Mask / Glasses",
    shortTh: "ใบหน้า",
    shortEn: "Face / Mask",
    boneName: "SKEL_Head",
    boneId: 31086,
    defaultTargetSize: 0.17,
    maleAnchor: { x: 0, y: 1.675, z: 0.11 },
    femaleAnchor: { x: 0, y: 1.6, z: 0.104 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "center",
    focusCameraOffset: { x: 0.18, y: 0.06, z: 0.7 },
  },
  {
    id: "neck",
    labelTh: "ลำคอ (สร้อยคอ / จี้)",
    labelEn: "Neck / Chain",
    shortTh: "คอ / สร้อย",
    shortEn: "Neck / Chain",
    boneName: "SKEL_Neck_1",
    boneId: 39317,
    defaultTargetSize: 0.2,
    maleAnchor: { x: 0, y: 1.485, z: 0.085 },
    femaleAnchor: { x: 0, y: 1.418, z: 0.08 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "center",
    focusCameraOffset: { x: 0.15, y: 0.06, z: 0.78 },
  },
  {
    id: "chest",
    labelTh: "หน้าอก (กระเป๋าคาดอก / เกราะ)",
    labelEn: "Chest / Crossbody Bag",
    shortTh: "หน้าอก",
    shortEn: "Chest",
    boneName: "SKEL_Spine3",
    boneId: 24818,
    defaultTargetSize: 0.28,
    maleAnchor: { x: 0, y: 1.32, z: 0.115 },
    femaleAnchor: { x: 0, y: 1.26, z: 0.11 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "center",
    focusCameraOffset: { x: 0.22, y: 0.08, z: 0.95 },
  },
  {
    id: "back",
    labelTh: "ด้านหลัง (ปีก / กระเป๋าเป้ / อาวุธ)",
    labelEn: "Back / Wings / Backpack",
    shortTh: "ด้านหลัง",
    shortEn: "Back / Wings",
    boneName: "SKEL_Spine3",
    boneId: 24818,
    defaultTargetSize: 0.45,
    maleAnchor: { x: 0, y: 1.32, z: -0.155 },
    femaleAnchor: { x: 0, y: 1.26, z: -0.145 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "center",
    focusCameraOffset: { x: -0.5, y: 0.16, z: -1.75 },
  },
  {
    id: "right_hand",
    labelTh: "มือขวา (ถือพร็อพ / ไอเทม)",
    labelEn: "Right Hand (Held Prop)",
    shortTh: "มือขวา",
    shortEn: "R. Hand",
    boneName: "SKEL_R_Hand",
    boneId: 57005,
    defaultTargetSize: 0.24,
    maleAnchor: { x: -0.5, y: 1.01, z: -0.03 },
    femaleAnchor: { x: -0.465, y: 0.965, z: -0.028 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "center",
    focusCameraOffset: { x: -0.35, y: 0.12, z: 0.85 },
  },
  {
    id: "left_hand",
    labelTh: "ข้อมือซ้าย (นาฬิกา / กำไล)",
    labelEn: "Left Wrist / Hand",
    shortTh: "ข้อมือซ้าย",
    shortEn: "L. Wrist",
    boneName: "SKEL_L_Hand",
    boneId: 18905,
    defaultTargetSize: 0.14,
    maleAnchor: { x: 0.48, y: 1.03, z: -0.038 },
    femaleAnchor: { x: 0.446, y: 0.984, z: -0.036 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "center",
    focusCameraOffset: { x: 0.35, y: 0.1, z: 0.78 },
  },
  {
    id: "waist",
    labelTh: "เอว / สะโพก (เข็มขัด / พวงกุญแจ)",
    labelEn: "Waist / Pelvis",
    shortTh: "เอว",
    shortEn: "Waist",
    boneName: "SKEL_Pelvis",
    boneId: 11816,
    defaultTargetSize: 0.22,
    maleAnchor: { x: -0.18, y: 0.985, z: 0.03 },
    femaleAnchor: { x: -0.167, y: 0.94, z: 0.028 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "center",
    focusCameraOffset: { x: -0.32, y: 0.1, z: 0.9 },
  },
  {
    id: "body_orbit",
    labelTh: "รอบตัวละคร (ออร่า Orbit)",
    labelEn: "Full Body Orbit Aura",
    shortTh: "รอบตัวละคร",
    shortEn: "Body Orbit",
    boneName: "SKEL_ROOT",
    boneId: 0,
    defaultTargetSize: 1.35,
    maleAnchor: { x: 0, y: 0.96, z: 0 },
    femaleAnchor: { x: 0, y: 0.92, z: 0 },
    defaultRotationDeg: { x: 0, y: 0, z: 0 },
    alignY: "center",
    focusCameraOffset: { x: 0.45, y: 0.3, z: 2.35 },
  },
  {
    id: "ground_side",
    labelTh: "วางเทียบข้างตัวละคร (Scale 1:1)",
    labelEn: "Beside Ped (Scale Compare)",
    shortTh: "เทียบข้างตัว",
    shortEn: "Side Scale",
    boneName: "WORLD_GROUND",
    boneId: 0,
    defaultTargetSize: 0.45,
    maleAnchor: { x: -0.74, y: 0.0, z: 0.0 },
    femaleAnchor: { x: -0.7, y: 0.0, z: 0.0 },
    defaultRotationDeg: { x: 0, y: 15, z: 0 },
    alignY: "bottom",
    focusCameraOffset: { x: 0.2, y: 0.9, z: 2.45 },
  },
];

export function getAttachPresetById(id: FiveMAttachSlotId): FiveMAttachPreset {
  return (
    FIVEM_ATTACH_PRESETS.find((preset) => preset.id === id) ?? FIVEM_ATTACH_PRESETS[0]
  );
}

/**
 * Resolves the exact attachment placement, whether the slot is locked to its
 * authentic FiveM bone (e.g. Wings -> Back, Halo -> Head, Orbit Aura -> Body),
 * default scale, initial camera framing, and subtle preview motion.
 */
export function resolveProductPedPlacement(info: {
  name?: string;
  slug?: string;
  tags?: string[];
  categorySlug?: string;
}): ProductPedPlacement {
  const haystack = [
    info.name || "",
    info.slug || "",
    info.categorySlug || "",
    ...(info.tags || []),
  ]
    .join(" ")
    .toLowerCase();

  // 1. Angel Wings / Back Wings -> LOCKED to Back (SKEL_Spine3 · 24818)
  if (/(angel[\s-]?wings|wings|ปีก)/.test(haystack)) {
    return {
      slotId: "back",
      locked: true,
      targetSizeMeters: 1.38,
      extraOffset: { x: 0, y: 0.06, z: -0.1 },
      initialCamera: "back_3q",
      proceduralMotion: "wing_flap",
    };
  }

  // 2. Holy Aura / Halo -> LOCKED to Head (SKEL_Head · 31086)
  if (/(holy[\s-]?aura|halo|วงแหวน)/.test(haystack)) {
    return {
      slotId: "head",
      locked: true,
      targetSizeMeters: 0.56,
      extraOffset: { x: 0, y: 0.05, z: 0 },
      initialCamera: "focus",
      proceduralMotion: "halo_spin",
    };
  }

  // 3. Xmas Aura Orbit & Zodiac Aura -> LOCKED around Full Body (SKEL_ROOT · 0)
  if (/(xmas[\s-]?aura|zodiac[\s-]?aura|zodiac|orbit|ราศี)/.test(haystack)) {
    return {
      slotId: "body_orbit",
      locked: true,
      targetSizeMeters: 1.42,
      extraOffset: { x: 0, y: 0.0, z: 0 },
      initialCamera: "full_body",
      proceduralMotion: "orbit_spin",
    };
  }

  return {
    slotId: inferDefaultAttachPreset(info),
    locked: false,
    initialCamera: "full_body",
  };
}

/**
 * Heuristically picks the most natural FiveM character attachment slot for flexible props.
 */
export function inferDefaultAttachPreset(info: {
  name?: string;
  slug?: string;
  tags?: string[];
  categorySlug?: string;
}): FiveMAttachSlotId {
  const haystack = [
    info.name || "",
    info.slug || "",
    info.categorySlug || "",
    ...(info.tags || []),
  ]
    .join(" ")
    .toLowerCase();

  if (/(hat|cap|helmet|beanie|crown|halo|head|หมวก|หัว)/.test(haystack)) {
    return "head";
  }
  if (/(mask|glasses|shades|visor|goggles|face|หน้ากาก|แว่น)/.test(haystack)) {
    return "face";
  }
  if (/(chain|necklace|pendant|collar|neck|สร้อย)/.test(haystack)) {
    return "neck";
  }
  if (/(watch|bracelet|wrist|chrono|นาฬิกา|ข้อมือ)/.test(haystack)) {
    return "left_hand";
  }
  if (/(chest|crossbody|vest|armor|คาดอก|เกราะ)/.test(haystack)) {
    return "chest";
  }
  if (/(backpack|wings|cape|back|เป้|ปีก|หลัง)/.test(haystack)) {
    return "back";
  }
  if (/(belt|holster|waist|เอว|เข็มขัด)/.test(haystack)) {
    return "waist";
  }
  if (/(bag|กระเป๋า)/.test(haystack)) {
    return "chest";
  }
  if (/(weapon|sword|staff|bat|gun|hand|ถือ)/.test(haystack)) {
    return "right_hand";
  }
  if (/(alien|duck|mascot|companion|pet|plush|shoulder|voxel|ไหล่|มาสคอต)/.test(haystack)) {
    return "shoulder_right";
  }

  return "shoulder_right";
}

export function buildFiveMAttachLuaSnippet(params: {
  modelSlug: string;
  preset: FiveMAttachPreset;
  offsetCm: Vec3;
  rotationYDeg: number;
}): string {
  const propName = `lp_${params.modelSlug.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").toLowerCase() || "prop"}`;
  const ox = (params.offsetCm.x / 100).toFixed(3);
  const oy = (params.offsetCm.y / 100).toFixed(3);
  const oz = (params.offsetCm.z / 100).toFixed(3);
  const ry = (params.preset.defaultRotationDeg.y + params.rotationYDeg).toFixed(1);

  if (params.preset.id === "ground_side") {
    return `-- Preview Scale Reference (${propName})\n-- Place on ground beside ped (1.82m GTA V scale)`;
  }
  if (params.preset.id === "body_orbit") {
    return `-- Full-Body Orbit Attachment (${propName})\nAttachEntityToEntity(propEntity, PlayerPedId(), 0, ${ox}, ${oy}, ${oz}, 0.0, 0.0, ${ry}, true, true, false, true, 1, true)`;
  }

  return `local boneIndex = GetPedBoneIndex(PlayerPedId(), ${params.preset.boneId}) -- ${params.preset.boneName}\nAttachEntityToEntity(propEntity, PlayerPedId(), boneIndex, ${ox}, ${oy}, ${oz}, 0.0, 0.0, ${ry}, true, true, false, true, 1, true)`;
}
