// Custom minimalist envelope + registered-mail seal icon for fr-preavis-lettre.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (!lenSq) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.044;
  const left = n * 0.20;
  const right = n * 0.80;
  const top = n * 0.27;
  const bottom = n * 0.73;
  const midX = n * 0.50;
  const flapY = n * 0.53;
  const sealX = n * 0.69;
  const sealY = n * 0.65;
  const sealR = n * 0.095;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      const inBox = px >= left && px <= right && py >= top && py <= bottom;
      const borderDist = Math.min(
        Math.abs(px - left),
        Math.abs(px - right),
        Math.abs(py - top),
        Math.abs(py - bottom)
      );
      const onEnvelopeBorder = inBox && borderDist < stroke;
      const onFlap =
        distToSegment(px, py, left + stroke * 0.3, top + stroke * 0.3, midX, flapY) < stroke * 0.85 ||
        distToSegment(px, py, right - stroke * 0.3, top + stroke * 0.3, midX, flapY) < stroke * 0.85;
      const sealDist = Math.hypot(px - sealX, py - sealY);

      let color = 0x2c4257; // Deep French slate blue background
      if (sealDist <= sealR) {
        color = 0xb8503c; // Terracotta LRAR seal dot
      } else if (onEnvelopeBorder || onFlap) {
        color = 0xf5f3ec; // Warm off-white paper line
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
