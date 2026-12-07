import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);

  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePngRgba(width, height, rgbaPixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // Deflate compression
  ihdr[11] = 0; // Adaptive filtering
  ihdr[12] = 0; // Non-interlaced

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // Filter type 0 (None)
    rgbaPixels.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function blendColor(base, over, alpha) {
  const a = clamp01(alpha);
  return [
    base[0] * (1 - a) + over[0] * a,
    base[1] * (1 - a) + over[1] * a,
    base[2] * (1 - a) + over[2] * a,
  ];
}

function sdRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inside = Math.min(Math.max(qx, qy), 0);
  return outside + inside - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp01((pax * bax + pay * bay) / (bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function sdTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const e0x = bx - ax;
  const e0y = by - ay;
  const e1x = cx - bx;
  const e1y = cy - by;
  const e2x = ax - cx;
  const e2y = ay - cy;

  const v0x = px - ax;
  const v0y = py - ay;
  const v1x = px - bx;
  const v1y = py - by;
  const v2x = px - cx;
  const v2y = py - cy;

  const d0 = sdSegment(px, py, ax, ay, bx, by);
  const d1 = sdSegment(px, py, bx, by, cx, cy);
  const d2 = sdSegment(px, py, cx, cy, ax, ay);
  const minDist = Math.min(d0, d1, d2);

  const c0 = e0x * v0y - e0y * v0x;
  const c1 = e1x * v1y - e1y * v1x;
  const c2 = e2x * v2y - e2y * v2x;

  const isInside =
    (c0 >= 0 && c1 >= 0 && c2 >= 0) || (c0 <= 0 && c1 <= 0 && c2 <= 0);
  return isInside ? -minDist : minDist;
}

function sdOpenRingC(px, py, radius, halfThickness, gapHalfAngle) {
  const distFromCenter = Math.hypot(px, py);
  const angle = Math.atan2(py, px); // -PI..PI, 0 is +X (right opening)

  const capAx = Math.cos(gapHalfAngle) * radius;
  const capAy = Math.sin(gapHalfAngle) * radius;
  const capBx = Math.cos(-gapHalfAngle) * radius;
  const capBy = Math.sin(-gapHalfAngle) * radius;

  if (Math.abs(angle) >= gapHalfAngle) {
    return Math.abs(distFromCenter - radius) - halfThickness;
  }

  const distCapA = Math.hypot(px - capAx, py - capAy) - halfThickness;
  const distCapB = Math.hypot(px - capBx, py - capBy) - halfThickness;
  return Math.min(distCapA, distCapB);
}

function sampleIconPixel(u, v, aaWidth) {
  const px = u - 0.5;
  const py = v - 0.5;

  // 1) Obsidian black (#080808) background + subtle #240404 radial crimson glow
  const radialDist = Math.hypot(px, py + 0.02);
  const glowFactor = 1 - smoothstep(0.02, 0.54, radialDist);
  let color = [
    lerp(8, 36, glowFactor),
    lerp(8, 4, glowFactor),
    lerp(8, 4, glowFactor),
  ];

  // 2) Subtle dark crimson cinema frame border
  const frameDist = Math.abs(sdRoundedBox(px, py, 0.425, 0.425, 0.11)) - 0.0045;
  const frameAlpha = 1 - smoothstep(-aaWidth, aaWidth, frameDist);
  if (frameAlpha > 0) {
    color = blendColor(color, [200, 0, 0], frameAlpha * 0.34);
  }

  // 3) Bold Deep Crimson Red (#C80000) open "C" cinema ring
  const ringRadius = 0.275;
  const ringHalfWidth = 0.042;
  const gapAngle = 0.64; // ~36.7 degrees open on right side
  const ringDist = sdOpenRingC(px, py, ringRadius, ringHalfWidth, gapAngle);

  // Soft crimson ambient glow hugging the ring
  const ringBloom = Math.exp(-Math.max(0, ringDist) * 16) * 0.28;
  color = blendColor(color, [200, 0, 0], ringBloom);

  const ringAlpha = 1 - smoothstep(-aaWidth, aaWidth, ringDist);
  if (ringAlpha > 0) {
    // Subtle sculpted crimson gradient (#E01010 top-left -> #C80000 -> #9B0000 bottom-right)
    const gradT = clamp01((px + py + 0.55) / 1.1);
    const ringRgb = [
      lerp(224, 165, gradT),
      lerp(18, 0, gradT),
      lerp(18, 0, gradT),
    ];
    color = blendColor(color, ringRgb, ringAlpha);
  }

  // 4) Central sleek crimson-to-silver Play triangle inside the open "C" ring
  const triDist = sdTriangle(
    px,
    py,
    -0.068,
    -0.128,
    0.158,
    0.0,
    -0.068,
    0.128
  );

  // Subtle shadow behind triangle
  const triShadow = Math.exp(-Math.max(0, triDist) * 26) * 0.22;
  color = blendColor(color, [0, 0, 0], triShadow);

  const triAlpha = 1 - smoothstep(-aaWidth, aaWidth, triDist);
  if (triAlpha > 0) {
    const triT = clamp01((px + 0.068) / 0.226);
    const triRgb = [
      lerp(200, 234, triT),
      lerp(16, 237, triT * triT),
      lerp(20, 242, triT * triT),
    ];
    color = blendColor(color, triRgb, triAlpha);
  }

  return color;
}

function renderIconPng(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const aaWidth = 1.15 / size;
  const subOffsets = [-0.25, 0.25];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;

      for (let sy = 0; sy < 2; sy += 1) {
        for (let sx = 0; sx < 2; sx += 1) {
          const u = (x + 0.5 + subOffsets[sx]) / size;
          const v = (y + 0.5 + subOffsets[sy]) / size;
          const [r, g, b] = sampleIconPixel(u, v, aaWidth);
          rSum += r;
          gSum += g;
          bSum += b;
        }
      }

      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(rSum / 4);
      rgba[idx + 1] = Math.round(gSum / 4);
      rgba[idx + 2] = Math.round(bSum / 4);
      rgba[idx + 3] = 255;
    }
  }

  return encodePngRgba(size, size, rgba);
}

/**
 * Generates real binary PNG files public/icon-192.png and public/icon-512.png
 * using only Node built-in fs, path, and zlib modules.
 */
export function generatePwaIcons(rootDir = process.cwd()) {
  const publicDir = path.resolve(rootDir, 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const targets = [
    { size: 192, file: 'icon-192.png' },
    { size: 512, file: 'icon-512.png' },
  ];

  for (const { size, file } of targets) {
    const outPath = path.join(publicDir, file);
    const pngBuffer = renderIconPng(size);
    fs.writeFileSync(outPath, pngBuffer);
  }
}

// Allow direct CLI invocation: `node scripts/generate-pwa-icons.mjs`
const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  const projectRoot = path.resolve(path.dirname(currentFile), '..');
  generatePwaIcons(projectRoot);
  console.log('Generated public/icon-192.png and public/icon-512.png');
}
