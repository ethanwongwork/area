// Corner badges, filled: replace a sign badge's line-following cut (data-filled="halo" copies of its strokes) by one
// round bay: the smallest circle round the badge's ink, grown by one tight gap (1.125), written as an unstroked gap
// with data-bay before the badge so the engine cuts body and frame alike and draws the badge over it.
//   node bays.mjs name…            (prints centre and radius; --dry to leave the files alone)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadIcons, sample, SOURCES } from "../../../../packages/icons/scripts/audit/core.mjs";
const dry = process.argv.includes("--dry"), names = process.argv.slice(2).filter(a => !a.startsWith("--"));
const HALF = 0.5625, GAP = 1.125, r2 = v => +v.toFixed(3);
// smallest enclosing circle of discs [x, y, r] (the ink: a centre-line sample with half a line, a dot with its radius):
// plain descent on the centre, enough for a handful of convex marks
function mec(discs) {
  let cx = discs.reduce((a, d) => a + d[0], 0) / discs.length, cy = discs.reduce((a, d) => a + d[1], 0) / discs.length, step = 1;
  const R = (x, y) => Math.max(...discs.map(d => Math.hypot(d[0] - x, d[1] - y) + d[2]));
  for (let k = 0; k < 4000; k++) { const far = discs.reduce((b, d) => Math.hypot(d[0] - cx, d[1] - cy) + d[2] > Math.hypot(b[0] - cx, b[1] - cy) + b[2] ? d : b);
    const dx = far[0] - cx, dy = far[1] - cy, l = Math.hypot(dx, dy) || 1; cx += dx / l * step * 0.02; cy += dy / l * step * 0.02; step *= 0.998; }
  return [cx, cy, R(cx, cy)];
}
for (const ic of loadIcons({ only: names })) {
  const halo = ic.elements.filter(e => e.role === "halo"); if (!halo.length) { console.log(ic.name, "no halo"); continue; }
  const marks = ic.elements.filter(e => e.role !== "halo" && halo.some(h => h.d === e.d));
  const dots = ic.elements.filter(e => e.tag === "circle" && e.paint === "fill" && e.attrs["data-halo"] !== undefined);
  const discs = [...halo.flatMap(e => sample(e, 0.05).flat().map(p => [p[0], p[1], HALF])), ...dots.map(e => [+e.attrs.cx, +e.attrs.cy, +e.attrs.r])];
  let [cx, cy, r] = mec(discs);
  cx = Math.round(cx * 4) / 4; cy = Math.round(cy * 4) / 4;                       // the centre on the quarter grid
  r = Math.max(...discs.map(d => Math.hypot(d[0] - cx, d[1] - cy) + d[2]));
  const R = Math.ceil((r + GAP) * 20 - 1e-6) / 20;
  console.log(ic.name.padEnd(18), `C ${cx},${cy}  ink r ${r.toFixed(2)}  bay ${R}`);
  if (dry) continue;
  const file = join(SOURCES, ic.name + ".svg"); let text = readFileSync(file, "utf8");
  const bay = `<path data-filled="gap" data-bay="" d="M${r2(cx - R)} ${cy}A${R} ${R} 0 1 0 ${r2(cx + R)} ${cy}A${R} ${R} 0 1 0 ${r2(cx - R)} ${cy}Z" fill="currentColor" stroke="none"/>`;
  const lines = text.split("\n").filter(l => !/data-filled="halo"/.test(l) && !/data-bay/.test(l)).map(l => /<circle[^>]*data-halo=""/.test(l) ? l.replace(/ data-halo=""/, "").replace(/ data-filled="solid"/, "") : l);
  const first = lines.findIndex(l => marks.some(m => l.includes(`d="${m.d}"`)) || dots.some(d => l.includes(`cy="${d.attrs.cy}"`) && l.includes("<circle")));
  if (first < 0) { console.log("  ! mark line not found"); continue; }
  lines.splice(first, 0, bay);
  writeFileSync(file, lines.join("\n"));
}
