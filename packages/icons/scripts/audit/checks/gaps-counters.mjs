// gaps.counters: enclosed counters (background pockets not reaching the border) of the outline at 1.125, from the
// raster (scale 8, ink = coverage ≥ 0.5): area and inscribed width (2 × the largest distance to ink). The lint
// already gates the floor (1.5); this is the balance view (construction-system "Balance": one large counter and
// one tiny one read unbalanced even when both pass; research C.10).
//   warn  smallest ÷ largest counter area < 0.1 and the smallest under the 1.5 floor (a pinched pocket beside a big
//         one), no data-counter flag. Tight satellite pockets (1.5–1.75: a clapper cup, a clip, a fold) are allowed
//         by construction-system and stay info.
//   info  ratio < 0.15 with the smallest under 2.5 wide; counters under 0.75 wide are left out of the ratio; a counter under the 1.5 floor (data-counter tolerates it,
//         or the lint's own measure differs)
// The filled variant is not compared (the core's filled raster is approximate; see gaps.scale).
import { finding, histogram } from "../core.mjs";
import { measureSet, components, r2, pct } from "./_optical.mjs";

const MIN_AREA = 0.1;

/** Counters of one measured icon: [{ area, width, at }] sorted by area, largest first. */
export function countersOf(m) {
  const { raster: r, mask, dist2 } = m, bg = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) bg[i] = mask[i] ? 0 : 1;
  const out = [];
  for (const c of components(bg, r.w, r.h, false).list) {
    if (c.border) continue;
    // Area = Σ (1 − coverage) over the pocket and the ink pixels bordering it: Area's ink edges fall mid-pixel at
    // scale 8 (x.0625), so counting whole pixels under the 0.5 threshold would lose half a pixel all round.
    const seen = new Set(c.pixels); let free = 0;
    for (const p of c.pixels) {
      free += 1 - r.data[p];
      const i = p % r.w;
      for (const q of [p - 1, p + 1, p - r.w, p + r.w]) if (!seen.has(q) && q >= 0 && q < r.data.length && (Math.abs((q % r.w) - i) <= 1)) { seen.add(q); free += 1 - r.data[q]; }
    }
    const area = free / (r.scale * r.scale); if (area < MIN_AREA) continue;
    let best = 0, bi = c.pixels[0]; for (const p of c.pixels) if (dist2[p] > best) { best = dist2[p]; bi = p; }
    out.push({ area, width: (2 * Math.sqrt(best) + 1) / r.scale   /* the edge pixel (coverage ≥ 0.5) holds the edge at its centre; + 1 px for the discrete maximum, as the lint's 2 × widest + √2 / raster */, at: [((bi % r.w) + 0.5) / r.scale, (Math.floor(bi / r.w) + 0.5) / r.scale] });
  }
  return out.sort((a, b) => b.area - a.area);
}

let last = null;
export default {
  id: "gaps.counters",
  title: "Counter balance",
  scope: "set",
  describe: "Enclosed counters of the outline at 1.125 (raster, scale 8): area and inscribed width. Warn when the smallest counter is under a tenth of the largest and under the 1.5 floor (a pinched pocket beside a big one); info under 0.15 and 2.5 wide (tight satellite pockets are allowed), and counters under the 1.5 floor. The filled variant is not compared (approximate filled raster).",
  run(icons, ctx) {
    const ms = measureSet(icons, ctx), out = [], rows = [];
    for (const m of ms.values()) {
      const icon = ctx.byName.get(m.name), cs = countersOf(m);
      rows.push({ name: m.name, cs });
      for (const c of cs) if (c.width < 1.5 - 0.05) out.push(finding({
        icon, check: "gaps.counters", severity: "info",
        message: `counter ${r2(c.width)} wide (${r2(c.area)} u²) at ${c.at.map(v => r2(v, 1)).join(",")}: under the 1.5 floor${icon.flags.counter ? ` (tolerated by data-counter="${icon.flags.counter}")` : " (the lint's measure may differ)"}`,
        value: r2(c.width, 3), expected: "≥ 1.5", where: { point: c.at.map(v => r2(v, 2)) }, fix: "grow the pocket to 1.5–1.75 or close it (merge it into the stroke)",
      }));
      const real = cs.filter(c => c.width >= 0.75);   // slivers (an off slash's wedges) are the floor's business, not balance
      if (real.length < 2) continue;
      const big = real[0], small = real.at(-1), ratio = small.area / big.area;
      if (ratio < 0.15 && small.width < 2.5) out.push(finding({
        icon, check: "gaps.counters", severity: ratio < 0.1 && small.width < 1.5 && !icon.flags.counter ? "warn" : "info",
        message: `unbalanced counters: smallest ${r2(small.area)} u² (${r2(small.width)} wide, at ${small.at.map(v => r2(v, 1)).join(",")}) is ${Math.round(ratio * 100)}% of the largest ${r2(big.area)} u²; ${cs.length} counters`,
        value: r2(ratio, 3), expected: "≥ 0.15", where: { point: small.at.map(v => r2(v, 2)) },
        fix: `grow the small pocket toward ${r2(Math.max(1.75, small.width + 0.5))} wide, or merge it into the large one (remove the line between them)`,
        data: { counters: cs.map(c => ({ area: r2(c.area), width: r2(c.width) })) },
      }));
    }
    last = rows;
    return out;
  },
  summarize() {
    if (!last) return "";
    const withC = last.filter(r => r.cs.length), ws = withC.flatMap(r => r.cs.map(c => c.width)), multi = last.filter(r => r.cs.length >= 2);
    const ratios = multi.map(r => r.cs.at(-1).area / r.cs[0].area);
    const T = [`**Counters:** ${ws.length} in ${withC.length} icons (${multi.length} with two or more). Width p10 ${r2(pct(ws, 0.1))}, median ${r2(pct(ws, 0.5))}, p90 ${r2(pct(ws, 0.9))}. Smallest ÷ largest area (icons with ≥ 2): median ${r2(pct(ratios, 0.5))}, p10 ${r2(pct(ratios, 0.1))}.`, "", "| inscribed width | counters |", "|---|---|"];
    for (const h of histogram(ws, { bin: 0.25, min: 1, max: 8 })) if (h.count) T.push(`| ${r2(h.lo)}–${r2(h.hi)} | ${h.count} |`);
    return T.join("\n");
  },
};
