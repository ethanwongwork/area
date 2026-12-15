// Filled review sheets: for every built icon, the current outline, the committed filled drawing (filled4/head, commit
// 8d1149ef) and the current filled drawing, at 72 px (the 24 master) with a true 16 px beside each filled one.
// A red name = the filled audit warns on it now and did not before (data/diff.json). 40 icons per sheet.
//   node sheets.mjs [--only a,b] [--out dir] [--per 40]   → sheets/sheet-NN.png, sheets/index.json, data/parity.json
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { canvas, coverage } from "../../../../packages/icons/scripts/audit/filled/sheets.mjs";
import { compare } from "../../../../packages/icons/scripts/audit/filled/parity.mjs";
const HERE = new URL(".", import.meta.url).pathname, REPO = join(HERE, "../../../../");
const arg = k => (i => i >= 0 ? process.argv[i + 1] : null)(process.argv.indexOf(k));
const DIST = join(REPO, "packages/icons/dist/svg"), HEAD = join(REPO, "docs/research/icon-audit-2026-11-26/filled4/head"), OUT = arg("--out") ?? join(HERE, "sheets");
const only = arg("--only")?.split(","), PER = Number(arg("--per") ?? 40), COLS = 4, P = 72;
const diff = existsSync(join(HERE, "data/diff.json")) ? JSON.parse(readFileSync(join(HERE, "data/diff.json"), "utf8")) : { new: {} };
const flagged = new Map(); for (const [r, l] of Object.entries(diff.new)) for (const n of l) flagged.set(n, [...(flagged.get(n) ?? []), r]);
const names = readdirSync(join(DIST, "16")).filter(f => f.endsWith("-filled.svg")).map(f => f.replace("-filled.svg", "")).filter(n => !only || only.includes(n)).sort();
mkdirSync(OUT, { recursive: true });
const INK = [27, 27, 27], RED = [229, 72, 77], GREY = [120, 120, 120];
const draw = (cv, cov, size, x0, y0) => { for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (cov[j * size + i] > 0) cv.put(x0 + i, y0 + j, INK, Math.min(1, cov[j * size + i])); };
const read = (dir, s, file) => { const p = join(dir, String(s), file); return existsSync(p) ? readFileSync(p, "utf8") : null; };
const cw = 3 * (P + 22) + 14, ch = P + 26, index = [], parity = {};
for (let k = 0; k < names.length; k += PER) {
  const batch = names.slice(k, k + PER), rows = Math.ceil(batch.length / COLS), cv = canvas(COLS * cw + 16, 22 + rows * ch), no = String(k / PER + 1).padStart(2, "0");
  cv.text(8, 6, `filled review ${no}: outline now / filled at last commit / filled now. red name: new audit warning`, [40, 40, 40]);
  batch.forEach((name, b) => {
    const x0 = 8 + (b % COLS) * cw, y0 = 22 + Math.floor(b / COLS) * ch;
    [[DIST, `${name}.svg`], [HEAD, `${name}-filled.svg`], [DIST, `${name}-filled.svg`]].forEach(([dir, file], c) => {
      const x = x0 + c * (P + 22), t24 = read(dir, 24, file), t16 = read(dir, 16, file);
      if (t24) draw(cv, coverage(t24, P, P / 24 >= 2 ? 2 : 3), P, x, y0 + 12);
      if (t16 && c) draw(cv, coverage(t16, 16), 16, x + P + 2, y0 + 12 + P - 16);
    });
    const a = read(DIST, 16, `${name}-filled.svg`), h = read(HEAD, 16, `${name}-filled.svg`), r = a && h ? compare(a, h) : null;
    parity[name] = r ? { inkDiff: +r.inkDiff.toFixed(4), region: +r.region.toFixed(3), at: r.regionAt, ink: +r.ink.toFixed(2), refInk: +r.refInk.toFixed(2) } : { new: true };
    const f = flagged.get(name);
    cv.text(x0, y0, `${name}${r ? ` ${(r.inkDiff * 100).toFixed(0)}%` : " (new)"}${f ? " " + f.join(",") : ""}`.slice(0, 44), f ? RED : GREY);
    index.push({ name, sheet: `sheet-${no}.png`, flagged: f ?? null, ...parity[name] });
  });
  writeFileSync(join(OUT, `sheet-${no}.png`), cv.png());
}
if (!only) { writeFileSync(join(OUT, "index.json"), JSON.stringify(index, null, 1)); writeFileSync(join(HERE, "data/parity.json"), JSON.stringify(parity, null, 1)); }
console.log(`${Math.ceil(names.length / PER)} sheets, ${names.length} icons`);
