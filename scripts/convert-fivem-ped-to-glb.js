/**
 * Converts authentic GTA V / FiveM CodeWalker `.ydd.xml` ped parts
 * (head_000_r, uppr_015_r, lowr_014_r, feet_005_r) into a single
 * web-optimized glTF 2.0 binary (`public/models/fivem-ped.glb`),
 * and prints exact GTA V bone anchor coordinates in glTF Y-up space.
 */
const fs = require("fs");
const path = require("path");

const PED_DIR = path.join(__dirname, "..", "raw-models", "fivem-ped", "# FiveM - Ped");
const OUTPUT_GLB = path.join(__dirname, "..", "public", "models", "fivem-ped.glb");

const FIELD_COUNTS = {
  Position: 3,
  BlendWeights: 4,
  BlendIndices: 4,
  Normal: 3,
  Colour0: 4,
  Colour1: 4,
  TexCoord0: 2,
  TexCoord1: 2,
  TexCoord2: 2,
  TexCoord3: 2,
  Tangent: 4,
};

const PARTS = [
  {
    file: "head_000_r.ydd.xml",
    name: "FiveM_Head",
    materialIndex: 0, // Skin/Head
  },
  {
    file: "uppr_015_r.ydd.xml",
    name: "FiveM_UpperBody",
    materialIndex: 0, // Skin/Upper (uppr_015_r is GTA V freemode bare torso+arms)
  },
  {
    file: "lowr_014_r.ydd.xml",
    name: "FiveM_LowerBody",
    materialIndex: 1, // Shorts/Legs
  },
  {
    file: "feet_005_r.ydd.xml",
    name: "FiveM_Feet",
    materialIndex: 2, // Feet/Shoes
  },
];

function extractTagBlock(xml, tagName) {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`);
  const m = xml.match(re);
  return m ? m[1] : null;
}

function parseHighGeometries(xml, partName) {
  const highBlock = extractTagBlock(xml, "DrawableModelsHigh");
  if (!highBlock) {
    throw new Error(`Missing DrawableModelsHigh in ${partName}`);
  }

  const geometriesBlock = extractTagBlock(highBlock, "Geometries");
  if (!geometriesBlock) {
    throw new Error(`Missing Geometries in ${partName}`);
  }

  // Split each geometry <Item> under <Geometries>
  const geoItems = [];
  const vbRegex =
    /<VertexBuffer>[\s\S]*?<Layout[^>]*>([\s\S]*?)<\/Layout>[\s\S]*?<Data>([\s\S]*?)<\/Data>[\s\S]*?<\/VertexBuffer>[\s\S]*?<IndexBuffer>[\s\S]*?<Data>([\s\S]*?)<\/Data>[\s\S]*?<\/IndexBuffer>/g;

  let match;
  let geoIdx = 0;
  while ((match = vbRegex.exec(geometriesBlock)) !== null) {
    const layoutXml = match[1];
    const vertexDataRaw = match[2];
    const indexDataRaw = match[3];

    // Parse layout fields in order
    const fields = [];
    const fieldRe = /<([A-Za-z0-9_]+)\s*\/>/g;
    let fm;
    let stride = 0;
    let posOffset = -1;
    let normOffset = -1;
    let uvOffset = -1;

    while ((fm = fieldRe.exec(layoutXml)) !== null) {
      const fname = fm[1];
      const count = FIELD_COUNTS[fname];
      if (!count) {
        throw new Error(`Unknown vertex layout field "${fname}" in ${partName}`);
      }
      if (fname === "Position") posOffset = stride;
      if (fname === "Normal") normOffset = stride;
      if (fname === "TexCoord0") uvOffset = stride;
      fields.push({ fname, offset: stride, count });
      stride += count;
    }

    if (posOffset < 0 || normOffset < 0) {
      throw new Error(`Missing Position or Normal in ${partName} geo ${geoIdx}`);
    }

    // Parse vertex lines
    const lines = vertexDataRaw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const positions = new Float32Array(lines.length * 3);
    const normals = new Float32Array(lines.length * 3);
    const uvs = uvOffset >= 0 ? new Float32Array(lines.length * 2) : null;

    for (let i = 0; i < lines.length; i++) {
      const nums = lines[i].split(/\s+/);
      if (nums.length < stride) {
        throw new Error(
          `Vertex ${i} in ${partName} has ${nums.length} numbers, expected >= ${stride}`
        );
      }
      const gx = parseFloat(nums[posOffset]);
      const gy = parseFloat(nums[posOffset + 1]);
      const gz = parseFloat(nums[posOffset + 2]);

      const nx = parseFloat(nums[normOffset]);
      const ny = parseFloat(nums[normOffset + 1]);
      const nz = parseFloat(nums[normOffset + 2]);

      // Convert GTA V Z-up (-Y forward) to glTF Y-up (+Z forward):
      // (x, y, z) -> (x, z, -y) — proper right-handed rotation (det = +1)
      positions[i * 3] = gx;
      positions[i * 3 + 1] = gz;
      positions[i * 3 + 2] = -gy;

      const nLen = Math.hypot(nx, ny, nz) || 1;
      normals[i * 3] = nx / nLen;
      normals[i * 3 + 1] = nz / nLen;
      normals[i * 3 + 2] = -ny / nLen;

      if (uvs) {
        uvs[i * 2] = parseFloat(nums[uvOffset]);
        uvs[i * 2 + 1] = parseFloat(nums[uvOffset + 1]);
      }
    }

    // Parse indices
    const idxTokens = indexDataRaw.trim().split(/\s+/).filter(Boolean);
    const indices = new Uint16Array(idxTokens.length);
    for (let i = 0; i < idxTokens.length; i++) {
      indices[i] = parseInt(idxTokens[i], 10);
    }

    geoItems.push({
      geoIdx,
      vertexCount: lines.length,
      positions,
      normals,
      uvs,
      indices,
    });
    geoIdx++;
  }

  return geoItems;
}

function quatMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}

function rotateVecByQuat(v, q) {
  const [vx, vy, vz] = v;
  const [qx, qy, qz, qw] = q;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx),
  ];
}

function parseSkeletonBones(xml) {
  const bonesBlock = extractTagBlock(xml, "Bones");
  if (!bonesBlock) return [];

  const bones = [];
  const itemRe = /<Item>([\s\S]*?)<\/Item>/g;
  let m;
  while ((m = itemRe.exec(bonesBlock)) !== null) {
    const b = m[1];
    const name = (b.match(/<Name>([^<]+)<\/Name>/) || [])[1] || "";
    const tag = parseInt((b.match(/<Tag value="([^"]+)"/) || [])[1] || "0", 10);
    const index = parseInt((b.match(/<Index value="([^"]+)"/) || [])[1] || "0", 10);
    const parentIndex = parseInt(
      (b.match(/<ParentIndex value="([^"]+)"/) || [])[1] || "-1",
      10
    );
    const tMatch = b.match(/<Translation x="([^"]+)" y="([^"]+)" z="([^"]+)"/);
    const rMatch = b.match(/<Rotation x="([^"]+)" y="([^"]+)" z="([^"]+)" w="([^"]+)"/);

    bones.push({
      name,
      tag,
      index,
      parentIndex,
      t: tMatch ? [parseFloat(tMatch[1]), parseFloat(tMatch[2]), parseFloat(tMatch[3])] : [0, 0, 0],
      r: rMatch
        ? [
            parseFloat(rMatch[1]),
            parseFloat(rMatch[2]),
            parseFloat(rMatch[3]),
            parseFloat(rMatch[4]),
          ]
        : [0, 0, 0, 1],
    });
  }

  // Compute world positions in GTA V space
  const worldPos = new Array(bones.length);
  const worldRot = new Array(bones.length);
  for (let i = 0; i < bones.length; i++) {
    const bone = bones[i];
    if (bone.parentIndex < 0 || !worldPos[bone.parentIndex]) {
      worldPos[i] = bone.t;
      worldRot[i] = bone.r;
    } else {
      const pPos = worldPos[bone.parentIndex];
      const pRot = worldRot[bone.parentIndex];
      const rotated = rotateVecByQuat(bone.t, pRot);
      worldPos[i] = [pPos[0] + rotated[0], pPos[1] + rotated[1], pPos[2] + rotated[2]];
      worldRot[i] = quatMul(pRot, bone.r);
    }
    bone.worldGta = worldPos[i];
  }

  return bones;
}

function pad4(buf) {
  const rem = buf.length % 4;
  if (rem === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(4 - rem)]);
}

function buildGlb() {
  const allMeshes = [];
  let globalMinY = Infinity;
  let globalMaxY = -Infinity;
  let globalMinX = Infinity;
  let globalMaxX = -Infinity;
  let globalMinZ = Infinity;
  let globalMaxZ = -Infinity;
  let headXmlForBones = null;

  for (const part of PARTS) {
    const fullPath = path.join(PED_DIR, part.file);
    const xml = fs.readFileSync(fullPath, "utf8");
    if (part.file === "head_000_r.ydd.xml") headXmlForBones = xml;

    const geos = parseHighGeometries(xml, part.name);
    for (const geo of geos) {
      for (let i = 0; i < geo.vertexCount; i++) {
        const x = geo.positions[i * 3];
        const y = geo.positions[i * 3 + 1];
        const z = geo.positions[i * 3 + 2];
        if (x < globalMinX) globalMinX = x;
        if (x > globalMaxX) globalMaxX = x;
        if (y < globalMinY) globalMinY = y;
        if (y > globalMaxY) globalMaxY = y;
        if (z < globalMinZ) globalMinZ = z;
        if (z > globalMaxZ) globalMaxZ = z;
      }
      allMeshes.push({
        partName: part.name,
        materialIndex: part.materialIndex,
        geo,
      });
    }
  }

  const height = globalMaxY - globalMinY;
  console.log(
    `Raw Ped bounds (glTF Y-up): X=[${globalMinX.toFixed(3)}, ${globalMaxX.toFixed(3)}] Y=[${globalMinY.toFixed(3)}, ${globalMaxY.toFixed(3)}] Z=[${globalMinZ.toFixed(3)}, ${globalMaxZ.toFixed(3)}] Height=${height.toFixed(3)}m`
  );

  // Shift all vertices so feet rest cleanly at Y = 0.000
  const yShift = -globalMinY;
  for (const item of allMeshes) {
    const pos = item.geo.positions;
    for (let i = 0; i < item.geo.vertexCount; i++) {
      pos[i * 3 + 1] += yShift;
    }
  }

  // Print exact real GTA V Bone positions shifted into the same Y-up space!
  if (headXmlForBones) {
    const bones = parseSkeletonBones(headXmlForBones);
    const interestingTags = new Set([
      11816, // SKEL_Pelvis
      24818, // SKEL_Spine3
      39317, // SKEL_Neck_1
      31086, // SKEL_Head
      10706, // SKEL_R_Clavicle
      64729, // SKEL_L_Clavicle
      40269, // SKEL_R_UpperArm
      45509, // SKEL_L_UpperArm
      57005, // SKEL_R_Hand
      18905, // SKEL_L_Hand
    ]);
    console.log("\nReal GTA V Skeleton Bones (glTF Y-up, feet at y=0):");
    for (const b of bones) {
      if (interestingTags.has(b.tag)) {
        const [gx, gy, gz] = b.worldGta;
        const x = gx;
        const y = gz + yShift;
        const z = -gy;
        console.log(
          `  ${b.name.padEnd(18)} (${String(b.tag).padStart(5)}): { x: ${x.toFixed(3)}, y: ${y.toFixed(3)}, z: ${z.toFixed(3)} }`
        );
      }
    }
  }

  // Build glTF 2.0 binary chunks
  const binChunks = [];
  let byteOffset = 0;
  const bufferViews = [];
  const accessors = [];
  const primitives = [];

  let totalVerts = 0;
  let totalTris = 0;

  for (const item of allMeshes) {
    const { positions, normals, uvs, indices, vertexCount } = item.geo;
    totalVerts += vertexCount;
    totalTris += indices.length / 3;

    // Compute min/max for POSITION accessor
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < vertexCount; i++) {
      for (let c = 0; c < 3; c++) {
        const v = positions[i * 3 + c];
        if (v < min[c]) min[c] = v;
        if (v > max[c]) max[c] = v;
      }
    }

    // 1. Positions
    const posBuf = pad4(Buffer.from(positions.buffer, positions.byteOffset, positions.byteLength));
    const posViewIdx = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: positions.byteLength,
      target: 34962,
    });
    const posAccIdx = accessors.length;
    accessors.push({
      bufferView: posViewIdx,
      componentType: 5126,
      count: vertexCount,
      type: "VEC3",
      min,
      max,
    });
    binChunks.push(posBuf);
    byteOffset += posBuf.length;

    // 2. Normals
    const normBuf = pad4(Buffer.from(normals.buffer, normals.byteOffset, normals.byteLength));
    const normViewIdx = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: normals.byteLength,
      target: 34962,
    });
    const normAccIdx = accessors.length;
    accessors.push({
      bufferView: normViewIdx,
      componentType: 5126,
      count: vertexCount,
      type: "VEC3",
    });
    binChunks.push(normBuf);
    byteOffset += normBuf.length;

    const attributes = {
      POSITION: posAccIdx,
      NORMAL: normAccIdx,
    };

    // 3. UVs (optional)
    if (uvs) {
      const uvBuf = pad4(Buffer.from(uvs.buffer, uvs.byteOffset, uvs.byteLength));
      const uvViewIdx = bufferViews.length;
      bufferViews.push({
        buffer: 0,
        byteOffset,
        byteLength: uvs.byteLength,
        target: 34962,
      });
      const uvAccIdx = accessors.length;
      accessors.push({
        bufferView: uvViewIdx,
        componentType: 5126,
        count: vertexCount,
        type: "VEC2",
      });
      binChunks.push(uvBuf);
      byteOffset += uvBuf.length;
      attributes.TEXCOORD_0 = uvAccIdx;
    }

    // 4. Indices
    const idxBuf = pad4(Buffer.from(indices.buffer, indices.byteOffset, indices.byteLength));
    const idxViewIdx = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: indices.byteLength,
      target: 34963,
    });
    const idxAccIdx = accessors.length;
    accessors.push({
      bufferView: idxViewIdx,
      componentType: 5123, // UNSIGNED_SHORT
      count: indices.length,
      type: "SCALAR",
    });
    binChunks.push(idxBuf);
    byteOffset += idxBuf.length;

    primitives.push({
      attributes,
      indices: idxAccIdx,
      material: item.materialIndex,
      mode: 4,
    });
  }

  const binBuffer = Buffer.concat(binChunks);

  // Clean seamless FiveM Studio Ped PBR materials (matches OpenIV/Blender clay preview so all props pop)
  const materials = [
    {
      name: "FiveMPedStudioClay",
      pbrMetallicRoughness: {
        baseColorFactor: [0.76, 0.74, 0.72, 1.0],
        metallicFactor: 0.04,
        roughnessFactor: 0.62,
      },
      doubleSided: false,
    },
    {
      name: "FiveMPedStudioLower",
      pbrMetallicRoughness: {
        baseColorFactor: [0.72, 0.71, 0.70, 1.0],
        metallicFactor: 0.04,
        roughnessFactor: 0.66,
      },
      doubleSided: false,
    },
    {
      name: "FiveMPedStudioFeet",
      pbrMetallicRoughness: {
        baseColorFactor: [0.68, 0.68, 0.69, 1.0],
        metallicFactor: 0.06,
        roughnessFactor: 0.64,
      },
      doubleSided: false,
    },
  ];

  const gltf = {
    asset: {
      version: "2.0",
      generator: "Lowpoly Studio FiveM Ped YDD-to-GLB Converter",
    },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: "mp_m_freemode_01" }],
    materials,
    meshes: [
      {
        name: "FiveMPedMesh",
        primitives,
      },
    ],
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuffer.length }],
  };

  let jsonStr = JSON.stringify(gltf);
  while (jsonStr.length % 4 !== 0) jsonStr += " ";
  const jsonBuffer = Buffer.from(jsonStr, "utf8");

  const totalLength = 12 + 8 + jsonBuffer.length + 8 + binBuffer.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // glTF
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);

  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(jsonBuffer.length, 0);
  jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4); // JSON

  const binChunkHeader = Buffer.alloc(8);
  binChunkHeader.writeUInt32LE(binBuffer.length, 0);
  binChunkHeader.writeUInt32LE(0x004e4942, 4); // BIN\0

  const finalGlb = Buffer.concat([
    header,
    jsonChunkHeader,
    jsonBuffer,
    binChunkHeader,
    binBuffer,
  ]);

  fs.writeFileSync(OUTPUT_GLB, finalGlb);
  console.log(
    `\nSUCCESS! Wrote ${OUTPUT_GLB}\n  Parts: ${allMeshes.length} primitives, ${totalVerts} vertices, ${totalTris} triangles\n  Size: ${(finalGlb.length / 1024).toFixed(1)} KB`
  );
}

buildGlb();
