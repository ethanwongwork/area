#!/usr/bin/env node
// Preview filled variants from the CURRENT sources, without building or writing dist or generated files: each icon's
// outline and its filled path (filled-geometry.mjs) side by side.
//   node packages/icons/scripts/filled-preview.mjs <out.png|out.svg> name,name… [--size 16|24] [--px 160]
// --size: the master whose line is drawn (16: 1.125, 24: 0.9 drawing units; also 12 and 20); --px: drawn size per icon.
// A .svg holds each outline and the flat filled path itself (one <path> per icon), for a closer look in any viewer.
// It lints just those icons (generate.mjs --only … --model-json, a few seconds), so a source the lint rejects fails here.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { filledPath } from "./filled-geometry.mjs";
import { canvas, coverage } from "./audit/filled/sheets.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), SRC = join(HERE, "../sources");
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [out, list] = args;
if (!out || !list || !/\.(png|svg)$/.test(out)) { console.error("usage: filled-preview.mjs <out.png|out.svg> name,name… [--size 16|24] [--px 160]"); process.exit(1); }
const size = Number(opt("--size", "16")), px = Number(opt("--px", "160")), names = list.split(",");
const WEIGHT = 1.0625, sf = s => s <= 24 ? Math.pow(s / 16, -0.55) : Math.pow(1.5, -0.55) * Math.pow(s / 24, -0.26), w = WEIGHT * sf(size);

const tmp = mkdtempSync(join(tmpdir(), "area-filled-preview-"));
let models;
try {
  // a turn (arrow-down) is linted with its base (the source whose data-rotations names it)
  const baseOf = n => existsSync(join(SRC, n + ".svg")) ? n
    : readdirSync(SRC).find(f => f.endsWith(".svg") && new RegExp(`data-rotations="[^"]*\\b${n}:`).test(readFileSync(join(SRC, f), "utf8")))?.replace(/\.svg$/, "") ?? n;
  const bases = [...new Set(names.map(baseOf))];
  execFileSync(process.execPath, [join(HERE, "generate.mjs"), "--only", bases.join(","), "--model-json", join(tmp, "m.json")], { stdio: ["ignore", "ignore", "inherit"] });
  models = new Map(JSON.parse(readFileSync(join(tmp, "m.json"), "utf8")).map(m => [m.name, m]));
} finally { rmSync(tmp, { recursive: true, force: true }); }

// The outline as the build draws it: the source without its filled-only parts, the line at this size, turned.
const TURN = { flipx: "matrix(-1 0 0 1 16 0)", flipy: "matrix(1 0 0 -1 0 16)", transpose: "matrix(0 1 1 0 0 0)" };
const outline = m => {
  const text = readFileSync(join(SRC, (m.derivedFrom ?? m.name) + ".svg"), "utf8");
  const body = [...text.matchAll(/<(path|circle|rect)\b[^>]*\/>/g)].map(x => x[0])
    .filter(t => !/data-filled="(gap|fill|stroke|halo|inset)"/.test(t)).map(t => t.replace(/stroke-width="[\d.]+"/, `stroke-width="${w}"`)).join("");
  const turn = m.rotate ? `rotate(${m.rotate} 8 8)` : TURN[m.flip];
  return turn ? `<g transform="${turn}">${body}</g>` : body;
};
const svgOf = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none">${inner}</svg>`;
const rows = names.map(n => {
  const m = models.get(n);
  if (!m) throw new Error(`${n}: no such icon`);
  return { name: n, o: outline(m), f: `<path d="${filledPath(m, { w, weight: WEIGHT, WEIGHT }).d}" fill="currentColor"/>` };
});

if (out.endsWith(".svg")) {
  const W = 2 * px + 40, H = rows.length * (px + 28) + 8;
  const cell = (inner, x, y) => `<svg x="${x}" y="${y}" width="${px}" height="${px}" viewBox="0 0 16 16" fill="none" color="#141414">${inner}</svg>`;
  writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>`
    + rows.map((r, i) => { const y = 8 + i * (px + 28); return `<text x="8" y="${y + 12}" font-family="Helvetica" font-size="12" fill="#c82828">${r.name} (${size})</text>`
      + cell(r.o, 8, y + 18) + cell(r.f, px + 24, y + 18); }).join("") + `</svg>\n`);
} else {
  const CW = 2 * px + 8 + 16 + 16, CH = px + 22, cv = canvas(CW + 10, rows.length * CH + 10, [255, 255, 255]), INK = [20, 20, 20];
  const draw = (cov, s, x0, y0) => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (cov[j * s + i] > 0) cv.put(x0 + i, y0 + j, INK, Math.min(1, cov[j * s + i])); };
  rows.forEach((r, i) => {
    const x = 5, y = 5 + i * CH;
    cv.text(x, y, `${r.name} (${size})`, [200, 40, 40]);
    [r.o, r.f].forEach((inner, k) => {
      const x0 = x + k * (px + 8), y0 = y + 12, t = svgOf(inner);
      for (let q = 0; q <= 16; q++) for (let u = 0; u < px; u++) { const p = Math.round(q * px / 16), c = q % 4 ? [240, 243, 250] : [222, 228, 244]; cv.put(x0 + p, y0 + u, c); cv.put(x0 + u, y0 + p, c); }
      draw(coverage(t, px), px, x0, y0); draw(coverage(t, 16), 16, x + 2 * px + 16, y0 + k * 22);
    });
  });
  writeFileSync(out, cv.png());
}
console.log(`wrote ${out} (${rows.length} icons, line ${w.toFixed(3)} at ${size})`);
