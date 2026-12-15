// Before / after sheet straight from source files: each icon's outline from before/ (the sources as they were on
// 2026-12-03, before the rollout) beside packages/icons/sources, at L px, with a true-size 16 px pair under the name.
//   node pairs.mjs out.png L name,name…   (env COLS, default 8; AFTER=folder to read the "after" from elsewhere)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { canvas, coverage } from "../../../../packages/icons/scripts/audit/filled/sheets.mjs";
import { outline } from "./outline.mjs";
const [out, Ls, list] = process.argv.slice(2); const L = +Ls, names = list.split(",");
const B = new URL("../before/", import.meta.url).pathname, A = process.env.AFTER ? process.env.AFTER.replace(/\/?$/, "/") : new URL("../../../../packages/icons/sources/", import.meta.url).pathname;
const COLS = Math.min(names.length, +(process.env.COLS || 8)), CW = 2 * L + 44, CH = L + 46;
const rows = Math.ceil(names.length / COLS), cv = canvas(COLS * CW + 16, rows * CH + 16, [247, 247, 245]);
const draw = (t, size, x0, y0) => { const cov = coverage(t, size); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (cov[j*size+i] > 0) cv.put(x0+i, y0+j, [20, 20, 20], Math.min(1, cov[j*size+i])); };
names.forEach((n, idx) => {
  const x = 16 + (idx % COLS) * CW, y = 16 + Math.floor(idx / COLS) * CH;
  [B, A].forEach((dir, k) => { const f = dir + n + ".svg"; if (!existsSync(f)) return; const t = outline(readFileSync(f, "utf8")); draw(t, L, x + k * (L + 8), y); draw(t, 16, x + k * 24, y + L + 16); });
  cv.text(x + 52, y + L + 18, n, [120, 120, 120]);
});
writeFileSync(out, cv.png());
