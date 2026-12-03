import * as THREE from "three";
import type { FiveMPedVariant } from "./attach-presets";

export type FiveMPedStyle = "street" | "hologram";

interface PedMaterialSet {
  skin: THREE.MeshStandardMaterial;
  hair: THREE.MeshStandardMaterial;
  jacket: THREE.MeshStandardMaterial;
  shirt: THREE.MeshStandardMaterial;
  pants: THREE.MeshStandardMaterial;
  shoes: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  belt: THREE.MeshStandardMaterial;
}

function createStreetMaterials(): PedMaterialSet {
  return {
    skin: new THREE.MeshStandardMaterial({
      color: 0xd8b49c,
      roughness: 0.65,
      metalness: 0.04,
    }),
    hair: new THREE.MeshStandardMaterial({
      color: 0x1b202b,
      roughness: 0.85,
      metalness: 0.05,
    }),
    jacket: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.72,
      metalness: 0.12,
    }),
    shirt: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.8,
      metalness: 0.05,
    }),
    pants: new THREE.MeshStandardMaterial({
      color: 0x141b29,
      roughness: 0.82,
      metalness: 0.06,
    }),
    shoes: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.45,
      metalness: 0.1,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: 0x3b9eff,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.4,
    }),
    belt: new THREE.MeshStandardMaterial({
      color: 0x0b0f19,
      roughness: 0.5,
      metalness: 0.35,
    }),
  };
}

function createHologramMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0x3b9eff,
    emissive: 0x1e66d0,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
}

function addPart(
  parent: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  pos: [number, number, number],
  rot?: [number, number, number],
  scale?: [number, number, number]
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds a stylized GTA V / FiveM freemode character (`mp_m_freemode_01` ~1.80m or `mp_f_freemode_01` ~1.72m).
 * Feet rest cleanly at y = 0, facing +Z.
 */
export function buildFiveMPed(
  variant: FiveMPedVariant,
  style: FiveMPedStyle = "street"
): THREE.Group {
  const root = new THREE.Group();
  root.name = variant === "male" ? "mp_m_freemode_01" : "mp_f_freemode_01";

  const isFemale = variant === "female";
  const heightScale = isFemale ? 0.955 : 1.0;
  const shoulderHalf = isFemale ? 0.185 : 0.22;
  const hipHalf = isFemale ? 0.105 : 0.105;
  const torsoWidth = isFemale ? 0.27 : 0.34;
  const waistWidth = isFemale ? 0.22 : 0.28;
  const torsoDepth = isFemale ? 0.18 : 0.21;

  const mats = createStreetMaterials();
  const holoMat = style === "hologram" ? createHologramMaterial() : null;
  const m = (mat: THREE.MeshStandardMaterial) => holoMat ?? mat;

  const pedBody = new THREE.Group();
  pedBody.scale.set(1, heightScale, 1);
  root.add(pedBody);

  // --- Sneakers / Feet (y: 0.0 -> 0.09) ---
  for (const side of [-1, 1]) {
    const x = side * hipHalf;
    // Sole
    addPart(
      pedBody,
      new THREE.BoxGeometry(0.105, 0.032, 0.24),
      m(mats.shoes),
      [x, 0.016, 0.045]
    );
    // Shoe upper
    addPart(
      pedBody,
      new THREE.CapsuleGeometry(0.046, 0.11, 6, 12),
      m(mats.jacket),
      [x, 0.056, 0.04],
      [Math.PI / 2, 0, 0]
    );
    // Accent stripe
    addPart(
      pedBody,
      new THREE.BoxGeometry(0.108, 0.012, 0.14),
      m(mats.accent),
      [x, 0.038, 0.035]
    );

    // Lower leg / Calf (y: 0.09 -> 0.50)
    addPart(
      pedBody,
      new THREE.CylinderGeometry(isFemale ? 0.056 : 0.064, 0.047, 0.43, 14),
      m(mats.pants),
      [x, 0.295, 0.0]
    );

    // Knee cap smoothing
    addPart(
      pedBody,
      new THREE.SphereGeometry(isFemale ? 0.057 : 0.064, 12, 10),
      m(mats.pants),
      [x, 0.51, 0.005]
    );

    // Upper leg / Thigh (y: 0.51 -> 0.93)
    addPart(
      pedBody,
      new THREE.CylinderGeometry(
        isFemale ? 0.079 : 0.084,
        isFemale ? 0.058 : 0.065,
        0.43,
        14
      ),
      m(mats.pants),
      [x, 0.725, 0.0]
    );
  }

  // --- Pelvis / Hips & Belt (y: 0.89 -> 1.02) ---
  addPart(
    pedBody,
    new THREE.CapsuleGeometry(torsoDepth * 0.52, hipHalf * 1.45, 8, 16),
    m(mats.pants),
    [0, 0.945, 0],
    [0, 0, Math.PI / 2],
    [1, 1, 1.05]
  );

  // Belt + metallic buckle
  addPart(
    pedBody,
    new THREE.CylinderGeometry(
      waistWidth * 0.54,
      waistWidth * 0.56,
      0.042,
      18
    ),
    m(mats.belt),
    [0, 1.015, 0],
    undefined,
    [1, 1, torsoDepth / waistWidth]
  );
  addPart(
    pedBody,
    new THREE.BoxGeometry(0.055, 0.038, 0.02),
    m(mats.accent),
    [0, 1.015, torsoDepth * 0.52]
  );

  // --- Torso / Streetwear Jacket (y: 1.02 -> 1.47) ---
  addPart(
    pedBody,
    new THREE.CylinderGeometry(
      torsoWidth * 0.53,
      waistWidth * 0.52,
      0.44,
      18
    ),
    m(mats.jacket),
    [0, 1.24, 0],
    undefined,
    [1, 1, torsoDepth / torsoWidth]
  );

  // Inner shirt front panel
  addPart(
    pedBody,
    new THREE.BoxGeometry(torsoWidth * 0.34, 0.4, 0.025),
    m(mats.shirt),
    [0, 1.24, torsoDepth * 0.48]
  );

  // Subtle shoulder cap & collar
  addPart(
    pedBody,
    new THREE.CapsuleGeometry(0.088, torsoWidth * 0.72, 8, 16),
    m(mats.jacket),
    [0, 1.43, 0],
    [0, 0, Math.PI / 2],
    [0.95, 1, 0.95]
  );
  addPart(
    pedBody,
    new THREE.TorusGeometry(0.072, 0.018, 10, 20),
    m(mats.accent),
    [0, 1.465, 0.005],
    [Math.PI / 2 + 0.14, 0, 0]
  );

  // --- Arms & Hands ---
  for (const side of [-1, 1]) {
    const sx = side * (shoulderHalf + 0.02);
    // Shoulder joint
    addPart(
      pedBody,
      new THREE.SphereGeometry(isFemale ? 0.056 : 0.066, 12, 12),
      m(mats.jacket),
      [sx, 1.415, 0]
    );
    // Upper arm (slightly angled outward for natural FiveM idle stance)
    addPart(
      pedBody,
      new THREE.CylinderGeometry(
        isFemale ? 0.047 : 0.056,
        isFemale ? 0.04 : 0.048,
        0.29,
        12
      ),
      m(mats.jacket),
      [sx + side * 0.026, 1.265, 0.005],
      [0.04, 0, side * 0.13]
    );
    // Elbow
    addPart(
      pedBody,
      new THREE.SphereGeometry(isFemale ? 0.04 : 0.047, 10, 10),
      m(mats.jacket),
      [sx + side * 0.048, 1.12, 0.014]
    );
    // Forearm
    addPart(
      pedBody,
      new THREE.CylinderGeometry(
        isFemale ? 0.039 : 0.045,
        isFemale ? 0.031 : 0.035,
        0.24,
        12
      ),
      m(mats.skin),
      [sx + side * 0.058, 1.0, 0.038],
      [-0.14, 0, side * 0.05]
    );
    // Hand
    addPart(
      pedBody,
      new THREE.CapsuleGeometry(isFemale ? 0.026 : 0.031, 0.055, 6, 10),
      m(mats.skin),
      [sx + side * 0.062, 0.875, 0.056],
      [-0.15, 0, 0],
      [0.82, 1, 1.1]
    );
  }

  // --- Neck & Head (y: 1.46 -> 1.80) ---
  addPart(
    pedBody,
    new THREE.CylinderGeometry(0.052, 0.058, 0.11, 14),
    m(mats.skin),
    [0, 1.515, 0.005]
  );

  // Cranium + Jaw
  addPart(
    pedBody,
    new THREE.SphereGeometry(0.104, 20, 16),
    m(mats.skin),
    [0, 1.655, 0.005],
    undefined,
    [0.92, 1.12, 1.0]
  );
  // Subtle nose bridge so front-facing direction is unmistakable
  addPart(
    pedBody,
    new THREE.ConeGeometry(0.015, 0.036, 8),
    m(mats.skin),
    [0, 1.635, 0.11],
    [Math.PI / 2.2, 0, 0]
  );
  // Ears
  for (const side of [-1, 1]) {
    addPart(
      pedBody,
      new THREE.SphereGeometry(0.02, 8, 8),
      m(mats.skin),
      [side * 0.095, 1.645, -0.005],
      undefined,
      [0.45, 1.2, 0.8]
    );
  }
  // Stylized Hair Cap
  addPart(
    pedBody,
    new THREE.SphereGeometry(0.109, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    m(mats.hair),
    [0, 1.665, -0.004],
    [-0.18, 0, 0],
    [0.94, 1.08, 1.02]
  );
  if (isFemale) {
    // Ponytail silhouette for MP Female
    addPart(
      pedBody,
      new THREE.CapsuleGeometry(0.034, 0.16, 6, 10),
      m(mats.hair),
      [0, 1.59, -0.125],
      [0.35, 0, 0]
    );
  }
  // Subtle stylized visor/eyes line so face orientation reads cleanly from any angle
  addPart(
    pedBody,
    new THREE.BoxGeometry(0.115, 0.018, 0.02),
    m(mats.shirt),
    [0, 1.66, 0.095]
  );

  // Optional Hologram wireframe accent shell
  if (style === "hologram") {
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x60b5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const wireClone = pedBody.clone();
    wireClone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).material = wireMat;
        child.castShadow = false;
        child.receiveShadow = false;
      }
    });
    root.add(wireClone);
  }

  return root;
}

/**
 * Builds the glowing circular FiveM studio floor pedestal + 1.80m GTA V height reference ruler.
 */
export function buildStudioPedestalAndRuler(pedHeightMeters: number): THREE.Group {
  const group = new THREE.Group();
  group.name = "fivem-studio-pedestal";

  // Floor shadow catcher & dark disc
  const discGeo = new THREE.CylinderGeometry(0.95, 1.02, 0.03, 48);
  const discMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.65,
    metalness: 0.35,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.position.y = -0.015;
  disc.receiveShadow = true;
  group.add(disc);

  // Outer glowing neon cyan ring
  const ringGeo = new THREE.RingGeometry(0.92, 0.96, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x3b9eff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.003;
  group.add(ring);

  // Subtle floor grid
  const grid = new THREE.GridHelper(2.2, 11, 0x2563eb, 0x1e293b);
  grid.position.y = 0.002;
  const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
  for (const gm of gridMats) {
    gm.transparent = true;
    gm.opacity = 0.35;
  }
  group.add(grid);

  // Vertical GTA V Scale Ruler on right side (x = +0.72)
  const rulerGroup = new THREE.Group();
  rulerGroup.name = "fivem-scale-ruler";
  const poleMat = new THREE.MeshBasicMaterial({
    color: 0x3b9eff,
    transparent: true,
    opacity: 0.45,
  });
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, pedHeightMeters, 8),
    poleMat
  );
  pole.position.set(0.72, pedHeightMeters / 2, -0.08);
  rulerGroup.add(pole);

  // Ticks every 0.30m up to pedHeightMeters
  const tickHeights = [0.3, 0.6, 0.9, 1.2, 1.5, pedHeightMeters];
  for (const h of tickHeights) {
    const isMajor = h === 0.9 || h === pedHeightMeters;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(isMajor ? 0.1 : 0.055, 0.006, 0.006),
      poleMat
    );
    tick.position.set(0.72 - (isMajor ? 0.05 : 0.0275), h, -0.08);
    rulerGroup.add(tick);
  }
  group.add(rulerGroup);

  return group;
}

/**
 * Glowing 3D anchor ring indicating the exact GTA V / FiveM bone attachment point.
 */
export function buildBoneAnchorMarker(): THREE.Group {
  const marker = new THREE.Group();
  marker.name = "fivem-bone-marker";

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 12, 12),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
    })
  );
  marker.add(core);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.032, 0.044, 24),
    new THREE.MeshBasicMaterial({
      color: 0x3b9eff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    })
  );
  ring.rotation.x = Math.PI / 2;
  marker.add(ring);

  return marker;
}
