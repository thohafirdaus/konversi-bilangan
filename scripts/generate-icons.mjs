import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(rootDir, 'public');

const BACKGROUND = [3, 105, 161]; // #0369a1
const FOREGROUND = [255, 255, 255];
const PATTERN = [
  [1, 1, 0, 1],
  [1, 0, 1, 1],
  [0, 1, 1, 0],
  [1, 0, 1, 0],
];

const CRC_TABLE = new Uint32Array(256).map((_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

const crc32 = (buffer) => {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const pngChunk = (type, data) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);

  const typeBuffer = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);

  return Buffer.concat([length, typeBuffer, data, crc]);
};

const encodePng = (width, height, rgba) => {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  header[10] = 0;
  header[11] = 0;
  header[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
};

const insideRoundedRect = (x, y, width, height, radius) => {
  if (radius <= 0) return true;
  const clampedX = Math.min(Math.max(x, radius), width - radius);
  const clampedY = Math.min(Math.max(y, radius), height - radius);
  const dx = x - clampedX;
  const dy = y - clampedY;
  return dx * dx + dy * dy <= radius * radius;
};

const renderIcon = (size, { maskable = false } = {}) => {
  const scale = 4;
  const canvasSize = size * scale;
  const canvas = new Uint8ClampedArray(canvasSize * canvasSize * 4);

  const setPixel = (x, y, color, alpha = 255) => {
    const offset = (y * canvasSize + x) * 4;
    canvas[offset] = color[0];
    canvas[offset + 1] = color[1];
    canvas[offset + 2] = color[2];
    canvas[offset + 3] = alpha;
  };

  const cornerRadius = maskable ? 0 : canvasSize * 0.22;

  for (let y = 0; y < canvasSize; y += 1) {
    for (let x = 0; x < canvasSize; x += 1) {
      if (insideRoundedRect(x, y, canvasSize, canvasSize, cornerRadius)) {
        setPixel(x, y, BACKGROUND);
      } else {
        // Warna latar tetap dipakai di area transparan agar hasil downscale tidak gelap.
        setPixel(x, y, BACKGROUND, 0);
      }
    }
  }

  const columns = PATTERN[0].length;
  const rows = PATTERN.length;
  const padding = canvasSize * (maskable ? 0.22 : 0.24);
  const content = canvasSize - padding * 2;
  const gap = content * 0.07;
  const cell = (content - gap * (columns - 1)) / columns;
  const startX = padding;
  const startY = padding;
  const cellRadius = cell * 0.22;

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      if (!PATTERN[row][column]) continue;

      const left = startX + column * (cell + gap);
      const top = startY + row * (cell + gap);

      for (let y = Math.floor(top); y < Math.ceil(top + cell); y += 1) {
        for (let x = Math.floor(left); x < Math.ceil(left + cell); x += 1) {
          if (insideRoundedRect(x - left, y - top, cell, cell, cellRadius)) {
            setPixel(x, y, FOREGROUND);
          }
        }
      }
    }
  }

  // Downscale rata-rata 4x4 untuk tepi yang halus.
  const output = Buffer.alloc(size * size * 4);
  const samples = scale * scale;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let alpha = 0;

      for (let dy = 0; dy < scale; dy += 1) {
        for (let dx = 0; dx < scale; dx += 1) {
          const offset = ((y * scale + dy) * canvasSize + (x * scale + dx)) * 4;
          red += canvas[offset];
          green += canvas[offset + 1];
          blue += canvas[offset + 2];
          alpha += canvas[offset + 3];
        }
      }

      const offset = (y * size + x) * 4;
      output[offset] = Math.round(red / samples);
      output[offset + 1] = Math.round(green / samples);
      output[offset + 2] = Math.round(blue / samples);
      output[offset + 3] = Math.round(alpha / samples);
    }
  }

  return encodePng(size, size, output);
};

mkdirSync(outputDir, { recursive: true });

const icons = [
  { file: 'pwa-192x192.png', size: 192, maskable: false },
  { file: 'pwa-512x512.png', size: 512, maskable: false },
  { file: 'pwa-maskable-512x512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: true },
];

for (const { file, size, maskable } of icons) {
  const png = renderIcon(size, { maskable });
  writeFileSync(path.join(outputDir, file), png);
  console.log(`created public/${file} (${size}x${size}, ${png.length} bytes)`);
}
