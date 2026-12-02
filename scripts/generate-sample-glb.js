const fs = require('fs');
const path = require('path');

// Generate a valid 3D Octahedron / Diamond prop in GLB (glTF 2.0 binary) format
function createDiamondGLB() {
  // Octahedron vertices: Top vertex, 4 equator vertices, Bottom vertex
  // Top: (0, 0.7, 0)
  // Equator: (0.6, 0, 0), (0, 0, 0.6), (-0.6, 0, 0), (0, 0, -0.6)
  // Bottom: (0, -0.7, 0)
  // We duplicate vertices per face to have flat normals or shared with vertex normals
  
  const vertices = [
    // Top pyramid faces
    // Face 1: Top, Right, Front
    0, 0.7, 0,    0.6, 0.1, 0,    0, 0.1, 0.6,
    // Face 2: Top, Front, Left
    0, 0.7, 0,    0, 0.1, 0.6,    -0.6, 0.1, 0,
    // Face 3: Top, Left, Back
    0, 0.7, 0,    -0.6, 0.1, 0,   0, 0.1, -0.6,
    // Face 4: Top, Back, Right
    0, 0.7, 0,    0, 0.1, -0.6,   0.6, 0.1, 0,
    // Bottom pyramid faces
    // Face 5: Bottom, Front, Right
    0, -0.7, 0,   0, -0.1, 0.6,   0.6, -0.1, 0,
    // Face 6: Bottom, Left, Front
    0, -0.7, 0,   -0.6, -0.1, 0,  0, -0.1, 0.6,
    // Face 7: Bottom, Back, Left
    0, -0.7, 0,   0, -0.1, -0.6,  -0.6, -0.1, 0,
    // Face 8: Bottom, Right, Back
    0, -0.7, 0,   0.6, -0.1, 0,   0, -0.1, -0.6,
  ];

  const vertexCount = vertices.length / 3;
  const positions = new Float32Array(vertices);

  // Calculate normals per triangle
  const normals = new Float32Array(vertices.length);
  for (let i = 0; i < vertexCount; i += 3) {
    const p0 = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
    const p1 = [positions[(i + 1) * 3], positions[(i + 1) * 3 + 1], positions[(i + 1) * 3 + 2]];
    const p2 = [positions[(i + 2) * 3], positions[(i + 2) * 3 + 1], positions[(i + 2) * 3 + 2]];

    const v1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const v2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];

    // Cross product
    const nx = v1[1] * v2[2] - v1[2] * v2[1];
    const ny = v1[2] * v2[0] - v1[0] * v2[2];
    const nz = v1[0] * v2[1] - v1[1] * v2[0];
    const len = Math.hypot(nx, ny, nz) || 1;

    for (let j = 0; j < 3; j++) {
      normals[(i + j) * 3] = nx / len;
      normals[(i + j) * 3 + 1] = ny / len;
      normals[(i + j) * 3 + 2] = nz / len;
    }
  }

  // Indices
  const indices = new Uint16Array(vertexCount);
  for (let i = 0; i < vertexCount; i++) indices[i] = i;

  // Buffer offsets
  const posBytes = Buffer.from(positions.buffer);
  const normBytes = Buffer.from(normals.buffer);
  const idxBytes = Buffer.from(indices.buffer);

  // Align index buffer to 4 bytes
  const idxPaddedLength = Math.ceil(idxBytes.length / 4) * 4;
  const idxPadded = Buffer.alloc(idxPaddedLength);
  idxBytes.copy(idxPadded);

  const binBuffer = Buffer.concat([posBytes, normBytes, idxPadded]);

  let min = [Infinity, Infinity, Infinity];
  let max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    min[0] = Math.min(min[0], positions[i]);
    min[1] = Math.min(min[1], positions[i + 1]);
    min[2] = Math.min(min[2], positions[i + 2]);
    max[0] = Math.max(max[0], positions[i]);
    max[1] = Math.max(max[1], positions[i + 1]);
    max[2] = Math.max(max[2], positions[i + 2]);
  }

  const gltf = {
    asset: { version: "2.0", generator: "Lowpoly Studio GLB Generator" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: "LowpolyProp" }],
    materials: [
      {
        name: "DiamondCyanGlow",
        pbrMetallicRoughness: {
          baseColorFactor: [0.23, 0.62, 1.0, 1.0], // #3b9eff
          metallicFactor: 0.85,
          roughnessFactor: 0.15,
        },
        emissiveFactor: [0.1, 0.25, 0.45],
        doubleSided: true,
      },
    ],
    meshes: [
      {
        primitives: [
          {
            attributes: {
              POSITION: 0,
              NORMAL: 1,
            },
            indices: 2,
            material: 0,
            mode: 4, // TRIANGLES
          },
        ],
      },
    ],
    accessors: [
      {
        bufferView: 0,
        byteOffset: 0,
        componentType: 5126, // FLOAT
        count: vertexCount,
        type: "VEC3",
        max: max,
        min: min,
      },
      {
        bufferView: 1,
        byteOffset: 0,
        componentType: 5126, // FLOAT
        count: vertexCount,
        type: "VEC3",
      },
      {
        bufferView: 2,
        byteOffset: 0,
        componentType: 5123, // UNSIGNED_SHORT
        count: vertexCount,
        type: "SCALAR",
      },
    ],
    bufferViews: [
      {
        buffer: 0,
        byteOffset: 0,
        byteLength: posBytes.length,
        target: 34962, // ARRAY_BUFFER
      },
      {
        buffer: 0,
        byteOffset: posBytes.length,
        byteLength: normBytes.length,
        target: 34962, // ARRAY_BUFFER
      },
      {
        buffer: 0,
        byteOffset: posBytes.length + normBytes.length,
        byteLength: idxBytes.length,
        target: 34963, // ELEMENT_ARRAY_BUFFER
      },
    ],
    buffers: [
      {
        byteLength: binBuffer.length,
      },
    ],
  };

  let jsonStr = JSON.stringify(gltf);
  // Pad JSON string with spaces to align to 4 bytes
  while (jsonStr.length % 4 !== 0) {
    jsonStr += " ";
  }
  const jsonBuffer = Buffer.from(jsonStr, "utf8");

  // Total GLB size
  const totalLength = 12 + 8 + jsonBuffer.length + 8 + binBuffer.length;
  const glbHeader = Buffer.alloc(12);
  glbHeader.writeUInt32LE(0x46546C67, 0); // "glTF"
  glbHeader.writeUInt32LE(2, 4);          // version 2
  glbHeader.writeUInt32LE(totalLength, 8); // total length

  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(jsonBuffer.length, 0);
  jsonChunkHeader.writeUInt32LE(0x4E4F534A, 4); // "JSON"

  const binChunkHeader = Buffer.alloc(8);
  binChunkHeader.writeUInt32LE(binBuffer.length, 0);
  binChunkHeader.writeUInt32LE(0x004E4942, 4); // "BIN\0"

  const finalGLB = Buffer.concat([
    glbHeader,
    jsonChunkHeader,
    jsonBuffer,
    binChunkHeader,
    binBuffer,
  ]);

  const outputPath = path.join(__dirname, '..', 'public', 'models', 'sample-prop.glb');
  fs.writeFileSync(outputPath, finalGLB);
  console.log('Sample GLB generated successfully at public/models/sample-prop.glb, size:', finalGLB.length, 'bytes');
}

createDiamondGLB();
