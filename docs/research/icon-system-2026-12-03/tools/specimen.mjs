// Outline specimen sheet, the layout of a foundry specimen: built 16 files drawn at L px on a plain ground.
//   node specimen.mjs out.png L name,name…   (env COLS, default 10; DIR = another folder of 16-unit SVGs)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { canvas, coverage } from "../../../../packages/icons/scripts/audit/filled/sheets.mjs";
const [out, Ls, list] = process.argv.slice(2); const L = +Ls, names = list.split(",");
const D = process.env.DIR ? process.env.DIR.replace(/\/?$/, "/") : new URL("../../../../packages/icons/dist/svg/16/", import.meta.url).pathname;
const COLS = Math.min(names.length, +(process.env.COLS || 10)), P = Math.round(L * 1.1), CW = L + P, CH = L + P;
const rows = Math.ceil(names.length / COLS), cv = canvas(COLS * CW + P, rows * CH + P, [247, 247, 245]);
names.forEach((n, idx) => {
  const f = D + n + ".svg"; if (!existsSync(f)) return;
  const cov = coverage(readFileSync(f, "utf8"), L), x0 = P + (idx % COLS) * CW, y0 = P + Math.floor(idx / COLS) * CH;
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) if (cov[j*L+i] > 0) cv.put(x0+i, y0+j, [20, 20, 20], Math.min(1, cov[j*L+i]));
});
writeFileSync(out, cv.png());
