// The outline drawing of a source file as plain SVG text (what dist/svg/16 shows), for trial folders the generator cannot read.
//   import { outline } from "./outline.mjs";  outline(sourceText, strokeWidth = 1.125)
//   node outline.mjs check   compares every source's outline with the built dist file (raster, 64 px) and lists differences.
import { readFileSync, readdirSync, existsSync } from "node:fs";
const DROP = new Set((process.env.DROP || "fill,gap,halo,stroke,inset").split(","));
export function outline(src, sw = 1.125) {
  const els = [...src.matchAll(/<(path|circle|rect)\b[^>]*?\/>/g)].map((m) => m[0]).filter((e) => {
    const r = /data-filled="([a-z]+)"/.exec(e); return !(r && DROP.has(r[1]));
  }).map((e) => e.replace(/\sdata-[a-z-]+="[^"]*"/g, "").replace(/stroke-width="[^"]*"/g, "")).map((e) => /fill="currentColor"/.test(e) && !/\sstroke="/.test(e) ? e.replace(/\/>$/, ' stroke="none"/>') : e);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${els.join("")}</svg>`;
}
if (process.argv[2] === "check") {
  const { coverage } = await import("../../../../packages/icons/scripts/audit/filled/sheets.mjs");
  const S = process.env.SRC || new URL("../../../../packages/icons/sources/", import.meta.url).pathname, D = new URL("../../../../packages/icons/dist/svg/16/", import.meta.url).pathname;
  let bad = [];
  for (const f of readdirSync(S).filter((f) => f.endsWith(".svg"))) {
    if (!existsSync(D + f)) continue;
    const a = coverage(outline(readFileSync(S + f, "utf8")), 64), b = coverage(readFileSync(D + f, "utf8"), 64);
    let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(Math.min(1, a[i]) - Math.min(1, b[i]));
    if (d > 6) bad.push([f, Math.round(d)]);
  }
  console.log(bad.length, "differ", bad.sort((x, y) => y[1] - x[1]).slice(0, 40).map((b) => b.join(":")).join(" "));
}
