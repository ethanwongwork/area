#!/usr/bin/env node
// Contact sheet of icons for the optical audit: each icon at 16 / 24 / 32 / 48 on a neutral ground, the line on the
// size curve (construction-system "Sizes": 1.125 at 16, 1.35 at 24, the 24 drawing scaled whole above), plus a
// blurred row (the squint test: Gaussian σ 1 unit at 32), optionally with an overlay (ink box, ink centroid ×,
// keyline, the 8,8 centre). Self-contained: no browser is needed to write the file.
//
//   node packages/icons/scripts/audit/strip.mjs out.html name,name… [--before <git ref>] [--overlay] [--title "…"]
//   node packages/icons/scripts/audit/strip.mjs out.png  name,name… [--before <git ref>] [--overlay] [--zoom 2]
//
// .html: inline SVGs of the sources (outline variant: filled-only parts left out, as the outline build does).
// .png: drawn with the audit core's rasteriser (4× supersampled, box-filtered), for looking at a sheet without a
// browser; the icon order is printed to stdout. --before reads each source at a git ref (git show ref:path) and
// shows before / after side by side; changed icons are marked (a red bar in the PNG, "changed" in the HTML).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { deflateSync } from "node:zlib";
import { iconModel, inkBox, inkCentroid, rasterize, REPO, SOURCES, KEYLINES, WEIGHT } from "./core.mjs";

export const SIZES = [16, 24, 32, 48];
/** Rendered line in px at a size (construction-system "Sizes"; above 24 the 24 drawing scales whole). */
export const lineAt = size => size <= 24 ? WEIGHT * (size / 16) ** 0.45 : 1.35 * size / 24;
/** The same in 16-unit drawing units. */
export const unitsAt = size => lineAt(size) * 16 / size;

const DIRS = ["", "status", "explore", "12", "10"];
function sourcePath(name) { for (const d of DIRS) { const f = join(SOURCES, d, name + ".svg"); if (existsSync(f)) return f; } return null; }
function readAt(ref, file) {
  try { return execFileSync("git", ["show", `${ref}:${relative(REPO, file)}`], { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
}
/** [{ name, label, text, model }] for a list of names; with ref, a before entry precedes each after entry. */
export function loadEntries(names, ref = null) {
  const out = [];
  for (const name of names) {
    const file = sourcePath(name) ?? join(SOURCES, name + ".svg");
    const now = existsSync(file) ? readFileSync(file, "utf8") : null;
    const before = ref ? readAt(ref, file) : undefined;
    const changed = ref ? before !== now : false;
    if (ref) out.push({ name, label: `${name} (${ref})`, text: before, changed, side: "before" });
    out.push({ name, label: ref ? `${name} (now)` : name, text: now, changed, side: ref ? "after" : null });
  }
  for (const e of out) e.model = e.text ? iconModel(e.name, sourcePath(e.name) ?? "", e.text) : null;
  return out;
}
function measures(model) {
  const r = rasterize(model, { scale: 8, stroke: WEIGHT });
  return { box: inkBox(r), centroid: inkCentroid(r) };
}

// ---------------------------------------------------------------- HTML
const FILLED_ONLY = /<(path|circle|rect)\b[^>]*data-filled="(gap|fill|stroke|halo|inset)"[^>]*\/>/g;
function svgAt(e, size, { overlay, blurSigma }) {
  const g = e.model.grid ?? 16, sw = (unitsAt(size) * g / 16).toFixed(4);
  const body = e.text.replace(/^[\s\S]*?<svg\b[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(FILLED_ONLY, "").replace(/stroke-width="[\d.]+"/g, `stroke-width="${sw}"`);
  let over = "";
  if (overlay) {
    const { box, centroid } = measures(e.model), [Kw, Kh] = KEYLINES[e.model.keyline ?? "square"] ?? KEYLINES.square, c = g / 2, t = (0.75 * g / size).toFixed(3);
    const kl = e.model.keyline === "circle" ? `<circle cx="${c}" cy="${c}" r="${Kw / 2}" fill="none" stroke="#2a7fff" stroke-width="${t}" stroke-dasharray="${t * 3} ${t * 2}"/>` : `<rect x="${c - Kw / 2}" y="${c - Kh / 2}" width="${Kw}" height="${Kh}" fill="none" stroke="#2a7fff" stroke-width="${t}" stroke-dasharray="${t * 3} ${t * 2}"/>`;
    over = kl + (box ? `<rect x="${box[0]}" y="${box[1]}" width="${box[2] - box[0]}" height="${box[3] - box[1]}" fill="none" stroke="#e5484d" stroke-width="${t}"/>` : "")
      + `<path d="M${c - 0.6} ${c}H${c + 0.6}M${c} ${c - 0.6}V${c + 0.6}" stroke="#2a7fff" stroke-width="${t}"/>`
      + (centroid ? `<path d="M${centroid[0] - 0.6} ${centroid[1] - 0.6}L${centroid[0] + 0.6} ${centroid[1] + 0.6}M${centroid[0] + 0.6} ${centroid[1] - 0.6}L${centroid[0] - 0.6} ${centroid[1] + 0.6}" stroke="#e5484d" stroke-width="${t}"/>` : "");
  }
  const filter = blurSigma ? `<defs><filter id="b${size}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blurSigma}"/></filter></defs>` : "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${g} ${g}" fill="none" xmlns="http://www.w3.org/2000/svg" style="color:#1b1b1b">${filter}<g${blurSigma ? ` filter="url(#b${size})"` : ""}>${body}</g>${over}</svg>`;
}
export function html(entries, { title = "Icon strip", overlay = false } = {}) {
  const head = `<!doctype html><meta charset="utf-8"><title>${title}</title><style>
:root{--ground:#f4f4f2;--ink:#1b1b1b;--muted:#6b6b6b;--mark:#e5484d}
body{margin:16px;font:12px/1.4 system-ui,sans-serif;background:var(--ground);color:var(--ink)}
h1{font-size:14px;margin:0 0 4px}p{margin:0 0 12px;color:var(--muted)}
table{border-collapse:collapse}td{padding:6px 10px;text-align:center;vertical-align:middle}
th{font-weight:500;color:var(--muted);padding:2px 10px;text-align:center;white-space:nowrap;font-size:11px}
td.size{color:var(--muted);text-align:right;font-size:11px}.changed{color:var(--mark)}td svg{display:block;margin:auto}</style>`;
  const cols = entries.map(e => `<th class="${e.changed ? "changed" : ""}">${e.label}${e.changed && e.side === "after" ? " · changed" : ""}</th>`).join("");
  const rows = [...SIZES.map(s => ({ s, label: `${s}px` })), { s: 32, label: "squint", blur: 1 }].map(({ s, label, blur }) =>
    `<tr><td class="size">${label}</td>${entries.map(e => `<td>${e.model ? svgAt(e, s, { overlay: overlay && !blur, blurSigma: blur }) : "—"}</td>`).join("")}</tr>`).join("");
  return `${head}<h1>${title}</h1><p>Line on the size curve (${SIZES.map(s => `${s}: ${lineAt(s).toFixed(2)}px`).join(", ")}); squint row: σ 1 unit at 32.${overlay ? " Overlay: keyline (blue dashed), 8,8 (blue +), ink box (red), ink centroid (red ×)." : ""}</p><table><tr><th></th>${cols}</tr>${rows}</table>\n`;
}

// ---------------------------------------------------------------- PNG
const CRC = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
const crc32 = buf => { let c = -1; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function png(w, h, rgb) {
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let j = 0; j < h; j++) { raw[j * (w * 3 + 1)] = 0; rgb.copy(raw, j * (w * 3 + 1) + 1, j * w * 3, (j + 1) * w * 3); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
function coverageAt(model, size) {
  const g = model.grid ?? 16, ss = 4, r = rasterize(model, { scale: size / g * ss, stroke: unitsAt(size) * g / 16 });
  const out = new Float32Array(size * size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { let s = 0; for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) s += r.data[(j * ss + b) * r.w + i * ss + a]; out[j * size + i] = s / (ss * ss); }
  return out;
}
function gaussPx(cov, n, sigmaPx) {
  const rad = Math.ceil(3 * sigmaPx), k = []; for (let q = -rad; q <= rad; q++) k.push(Math.exp(-q * q / (2 * sigmaPx * sigmaPx)));
  const sum = k.reduce((a, b) => a + b, 0), tmp = new Float32Array(n * n), out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let v = 0; for (let q = -rad; q <= rad; q++) { const a = i + q; if (a >= 0 && a < n) v += cov[j * n + a] * k[q + rad]; } tmp[j * n + i] = v / sum; }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let v = 0; for (let q = -rad; q <= rad; q++) { const b = j + q; if (b >= 0 && b < n) v += tmp[b * n + i] * k[q + rad]; } out[j * n + i] = v / sum; }
  return out;
}
export function pngSheet(entries, { overlay = false, zoom = 1 } = {}) {
  const cell = 64, pad = 8, rows = [...SIZES, "squint"], W = entries.length * cell + pad * 2, H = rows.length * cell + pad * 2 + 6;
  const img = Buffer.alloc(W * H * 3, 0);
  const ground = [244, 244, 242], ink = [27, 27, 27];
  for (let m = 0; m < W * H; m++) img.set(ground, m * 3);
  const put = (x, y, rgb, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; for (let k = 0; k < 3; k++) img[o + k] = Math.round(img[o + k] * (1 - a) + rgb[k] * a); };
  entries.forEach((e, col) => {
    const x0 = pad + col * cell;
    if (e.changed) for (let x = x0 + 4; x < x0 + cell - 4; x++) for (let y = 2; y < 6; y++) put(x, y, [229, 72, 77]);
    if (!e.model) return;
    rows.forEach((s, row) => {
      const size = s === "squint" ? 32 : s, y0 = pad + 6 + row * cell, ox = x0 + (cell - size) / 2 | 0, oy = y0 + (cell - size) / 2 | 0;
      let cov = coverageAt(e.model, size);
      if (s === "squint") cov = gaussPx(cov, size, 1 * size / 16);
      for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) put(ox + i, oy + j, ink, Math.min(1, cov[j * size + i]));
      if (overlay && s === 48) {
        const k = size / 16, { box, centroid } = measures(e.model), [Kw, Kh] = KEYLINES[e.model.keyline ?? "square"] ?? KEYLINES.square;
        const red = [229, 72, 77], blue = [42, 127, 255];
        const hline = (xa, xb, y, c) => { for (let x = Math.round(xa); x <= Math.round(xb); x++) put(x, Math.round(y), c, 0.8); };
        const vline = (x, ya, yb, c) => { for (let y = Math.round(ya); y <= Math.round(yb); y++) put(Math.round(x), y, c, 0.8); };
        if (box) { const [a, b, c2, d] = box.map(v => v * k); hline(ox + a, ox + c2, oy + b, red); hline(ox + a, ox + c2, oy + d, red); vline(ox + a, oy + b, oy + d, red); vline(ox + c2, oy + b, oy + d, red); }
        if (e.model.keyline === "circle") for (let t = 0; t < 360; t += 2) put(Math.round(ox + (8 + 7 * Math.cos(t * Math.PI / 180)) * k), Math.round(oy + (8 + 7 * Math.sin(t * Math.PI / 180)) * k), blue, 0.8);
        else { const a = (8 - Kw / 2) * k, b = (8 - Kh / 2) * k, c2 = (8 + Kw / 2) * k, d = (8 + Kh / 2) * k; for (let x = a; x <= c2; x += 2) { put(Math.round(ox + x), Math.round(oy + b), blue, 0.8); put(Math.round(ox + x), Math.round(oy + d), blue, 0.8); } for (let y = b; y <= d; y += 2) { put(Math.round(ox + a), Math.round(oy + y), blue, 0.8); put(Math.round(ox + c2), Math.round(oy + y), blue, 0.8); } }
        hline(ox + 8 * k - 3, ox + 8 * k + 3, oy + 8 * k, blue); vline(ox + 8 * k, oy + 8 * k - 3, oy + 8 * k + 3, blue);
        if (centroid) for (let q = -3; q <= 3; q++) { put(Math.round(ox + centroid[0] * k + q), Math.round(oy + centroid[1] * k + q), red); put(Math.round(ox + centroid[0] * k + q), Math.round(oy + centroid[1] * k - q), red); }
      }
    });
  });
  if (zoom <= 1) return png(W, H, img);
  const Z = Math.round(zoom), zi = Buffer.alloc(W * Z * H * Z * 3);
  for (let y = 0; y < H * Z; y++) for (let x = 0; x < W * Z; x++) img.copy(zi, (y * W * Z + x) * 3, (((y / Z) | 0) * W + ((x / Z) | 0)) * 3, (((y / Z) | 0) * W + ((x / Z) | 0)) * 3 + 3);
  return png(W * Z, H * Z, zi);
}

// ---------------------------------------------------------------- CLI
if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const pos = args.filter((a, i) => !a.startsWith("--") && !["--before", "--title", "--zoom"].includes(args[i - 1]));
  const [out, list] = pos;
  if (!out || !list) { console.error("usage: strip.mjs out.html|out.png name,name… [--before <git ref>] [--overlay] [--title t] [--zoom n]"); process.exit(2); }
  const entries = loadEntries(list.split(",").map(s => s.trim()).filter(Boolean), opt("--before"));
  for (const e of entries) if (!e.text) console.error(`  ${e.label}: no source`);
  const overlay = args.includes("--overlay");
  if (out.endsWith(".png")) writeFileSync(out, pngSheet(entries, { overlay, zoom: Number(opt("--zoom") ?? 1) }));
  else writeFileSync(out, html(entries, { title: opt("--title") ?? "Icon strip", overlay }));
  console.log(`${out}: ${entries.map(e => e.label + (e.changed && e.side === "after" ? " [changed]" : "")).join(", ")}`);
}
