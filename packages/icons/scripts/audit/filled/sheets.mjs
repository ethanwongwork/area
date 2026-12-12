// Contact sheets of the BUILT outline and filled SVGs, drawn with raster.mjs (4× supersampled, box-filtered) and
// written with a small PNG writer (as strip.mjs, which is left untouched). Labels use a 5 × 7 bitmap font.
//   classSheet(entries)   entries: [{ name, o16, f16, o24, f24 }] → PNG: outline + filled at 16 and 32 per icon
//   flaggedSheet(entries) entries: [{ name, o16, f16, o24, f24, marks: [{ point, label }] }] → 16 / 32 / 48, marks ringed
import { deflateSync } from "node:zlib";
import { renderSvg } from "./raster.mjs";

const CRC = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
const crc32 = buf => { let c = -1; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
export function png(w, h, rgb) {
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let j = 0; j < h; j++) { raw[j * (w * 3 + 1)] = 0; rgb.copy(raw, j * (w * 3 + 1) + 1, j * w * 3, (j + 1) * w * 3); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

// 5 × 7 font: each glyph is 7 rows of 5 bits (MSB left).
const FONT = {
  a: [0, 0, 14, 1, 15, 17, 15], b: [16, 16, 30, 17, 17, 17, 30], c: [0, 0, 14, 16, 16, 17, 14], d: [1, 1, 15, 17, 17, 17, 15], e: [0, 0, 14, 17, 31, 16, 14],
  f: [6, 9, 8, 28, 8, 8, 8], g: [0, 15, 17, 17, 15, 1, 14], h: [16, 16, 22, 25, 17, 17, 17], i: [4, 0, 12, 4, 4, 4, 14], j: [2, 0, 6, 2, 2, 18, 12],
  k: [16, 16, 18, 20, 24, 20, 18], l: [12, 4, 4, 4, 4, 4, 14], m: [0, 0, 26, 21, 21, 17, 17], n: [0, 0, 22, 25, 17, 17, 17], o: [0, 0, 14, 17, 17, 17, 14],
  p: [0, 0, 30, 17, 30, 16, 16], q: [0, 0, 13, 19, 15, 1, 1], r: [0, 0, 22, 25, 16, 16, 16], s: [0, 0, 14, 16, 14, 1, 30], t: [8, 8, 28, 8, 8, 9, 6],
  u: [0, 0, 17, 17, 17, 19, 13], v: [0, 0, 17, 17, 17, 10, 4], w: [0, 0, 17, 17, 21, 21, 10], x: [0, 0, 17, 10, 4, 10, 17], y: [0, 0, 17, 17, 15, 1, 14],
  z: [0, 0, 31, 2, 4, 8, 31], 0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12], "-": [0, 0, 0, 31, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12], ":": [0, 12, 12, 0, 12, 12, 0], "/": [0, 1, 2, 4, 8, 16, 0],
  "+": [0, 4, 4, 31, 4, 4, 0], "(": [2, 4, 8, 8, 8, 4, 2], ")": [8, 4, 2, 2, 2, 4, 8], ",": [0, 0, 0, 0, 12, 4, 8], "#": [10, 10, 31, 10, 31, 10, 10], " ": [0, 0, 0, 0, 0, 0, 0],
};
export function canvas(W, H, ground = [244, 244, 242]) {
  const img = Buffer.alloc(W * H * 3); for (let m = 0; m < W * H; m++) img.set(ground, m * 3);
  const put = (x, y, rgb, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; for (let k = 0; k < 3; k++) img[o + k] = Math.round(img[o + k] * (1 - a) + rgb[k] * a); };
  const text = (x, y, s, rgb = [90, 90, 90]) => { let cx = x; for (const ch of String(s).toLowerCase()) { const g = FONT[ch] ?? FONT[" "]; for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r] >> (4 - c) & 1) put(cx + c, y + r, rgb); cx += 6; } return cx; };
  return { W, H, img, put, text, png: (zoom = 1) => {
    if (zoom <= 1) return png(W, H, img);
    const Z = Math.round(zoom), zi = Buffer.alloc(W * Z * H * Z * 3);
    for (let y = 0; y < H * Z; y++) for (let x = 0; x < W * Z; x++) img.copy(zi, (y * W * Z + x) * 3, (((y / Z) | 0) * W + ((x / Z) | 0)) * 3, (((y / Z) | 0) * W + ((x / Z) | 0)) * 3 + 3);
    return png(W * Z, H * Z, zi);
  } };
}
/** Coverage of a built SVG at `size` px: the 16 file at 16, the 24 master scaled above (dist has 12, 16, 20, 24). */
export function coverage(text, size, ss = 4) {
  const r = renderSvg(text, { scale: size / 16 * ss }), out = new Float32Array(size * size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { let s = 0; for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) s += r.data[(j * ss + b) * r.w + i * ss + a]; out[j * size + i] = s / (ss * ss); }
  return out;
}
const INK = [27, 27, 27], RED = [229, 72, 77];
function draw(cv, cov, size, x0, y0) { for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (cov[j * size + i] > 0) cv.put(x0 + i, y0 + j, INK, Math.min(1, cov[j * size + i])); }
const fileAt = (e, size, filled) => size <= 16 ? (filled ? e.f16 : e.o16) : (filled ? e.f24 : e.o24);

export function classSheet(entries, { title = "", cols = 6 } = {}) {
  const cw = 140, ch = 50, top = 14, rows = Math.ceil(entries.length / cols);
  const cv = canvas(cols * cw + 8, top + rows * ch + 4);
  cv.text(4, 3, title, [40, 40, 40]);
  entries.forEach((e, k) => {
    const x0 = 4 + (k % cols) * cw, y0 = top + Math.floor(k / cols) * ch;
    cv.text(x0, y0, e.name.slice(0, 22), e.flagged ? RED : [90, 90, 90]);
    const y = y0 + 10;
    draw(cv, coverage(fileAt(e, 16, false), 16), 16, x0, y + 8); draw(cv, coverage(fileAt(e, 16, true), 16), 16, x0 + 20, y + 8);
    draw(cv, coverage(fileAt(e, 32, false), 32), 32, x0 + 44, y); draw(cv, coverage(fileAt(e, 32, true), 32), 32, x0 + 80, y);
  });
  return cv;
}
export function flaggedSheet(entries, { title = "", cols = 4 } = {}) {
  const cw = 240, ch = 78, top = 14, rows = Math.ceil(entries.length / cols);
  const cv = canvas(cols * cw + 8, top + rows * ch + 4);
  cv.text(4, 3, title, [40, 40, 40]);
  entries.forEach((e, k) => {
    const x0 = 4 + (k % cols) * cw, y0 = top + Math.floor(k / cols) * ch;
    cv.text(x0, y0, e.name.slice(0, 38), [40, 40, 40]);
    cv.text(x0, y0 + 9, (e.label ?? "").slice(0, 38), RED);
    const y = y0 + 20;
    let x = x0;
    for (const size of [16, 32, 48]) {
      draw(cv, coverage(fileAt(e, size, false), size), size, x, y + 48 - size); x += size + 4;
      const fx = x; draw(cv, coverage(fileAt(e, size, true), size), size, fx, y + 48 - size);
      if (size === 48) for (const mk of e.marks ?? []) {
        if (!mk.point) continue;
        const cx = fx + mk.point[0] * 3, cy = y + mk.point[1] * 3;
        for (let t = 0; t < 360; t += 6) cv.put(Math.round(cx + 5 * Math.cos(t * Math.PI / 180)), Math.round(cy + 5 * Math.sin(t * Math.PI / 180)), RED, 0.9);
      }
      x += size + 8;
    }
  });
  return cv;
}
