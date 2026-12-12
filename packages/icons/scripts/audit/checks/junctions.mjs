// junctions.darkness: how dark each meeting of strokes reads (research C.3, Cursor's "optical breaks").
// The outline at 1.125 blurred with σ = the line (1.125); every local maximum of the blur is a candidate, as a ratio
// to one straight stroke's blurred peak (measured with the same rasteriser: 0.380, analytic erf(0.354) = 0.383).
// Analytic references: straight 1.00, L corner 1.0–1.15, T 1.31, X 1.62, a solid block up to 2.6.
// Arms: runs of ink on a circle of radius 1.5 about the peak (2 = a corner or a bend, 3 = a T or Y, 4 = an X).
//   warn  ratio ≥ 1.8 (darker than any crossing: three or more strokes at one point, or an acute join), off filled marks
//   info  a crossing on the shared off slash (it lies on top with no gap by rule); 1.7 ≤ ratio < 1.8 (crossings and arrowhead tips at the top of their range); peaks on filled marks are left
//         out (a dot is not a junction). The research proposed 1.7; the set's own X crossings reach 1.72 here.
import { finding, histogram } from "../core.mjs";
import { blurred, strokePeak, solidRaster, at, arms, r2, pct } from "./_optical.mjs";

// Calibrated on the set: with this rasteriser real X crossings and arrowhead tips (three strokes at a point) measure
// 1.6–1.72 (4-arm median 1.60), so 1.7 is the X level here, not beyond it; ≥ 1.8 is darker than any X (22 peaks).
const SIGMA = 1.125, WARN = 1.8, INFO = 1.7, LISTED = 1.31;

/** Junction candidates of one icon: [{ x, y, ratio, arms }] for local maxima ≥ 1.31, merged within 1 unit. */
export function junctions(icon, ctx) {
  const b = blurred(icon, ctx, SIGMA), p0 = strokePeak(SIGMA), r = ctx.raster(icon, { scale: 8, stroke: 1.125 });
  const solid = solidRaster(icon), cand = [];
  for (let j = 1; j < b.h - 1; j++) for (let i = 1; i < b.w - 1; i++) {
    const v = b.data[j * b.w + i]; if (v < LISTED * p0) continue;
    let max = true;
    for (let dj = -1; dj <= 1 && max; dj++) for (let di = -1; di <= 1; di++) if ((di || dj) && b.data[(j + dj) * b.w + i + di] > v) { max = false; break; }
    if (max) cand.push({ x: (i + 0.5) / b.scale, y: (j + 0.5) / b.scale, ratio: v / p0 });
  }
  cand.sort((a, c) => c.ratio - a.ratio);
  const kept = [];
  for (const c of cand) if (!kept.some(k => Math.hypot(k.x - c.x, k.y - c.y) < 1)) kept.push(c);
  for (const k of kept) { k.arms = arms(r, k.x, k.y, 1.5); k.solid = !!solid && at(solid, k.x, k.y) > 0.3; }
  return kept;
}

let all = null;
export default {
  id: "junctions.darkness",
  title: "Junction darkness",
  scope: "icon",
  describe: "Peaks of the outline blurred by σ = the line (1.125), as a ratio to one straight stroke (T 1.31, X 1.62 analytically). Warn at ≥ 1.8 (darker than any X crossing in the set: three or more strokes at a point, acute joins) off filled marks, with position and arm count; info at 1.7–1.8. Summary: the set-wide distribution.",
  run(icon, ctx) {
    if (!all || all.ctx !== ctx) all = { ctx, list: [] };
    const js = junctions(icon, ctx), out = [];
    const slash = icon.elements.some(el => el.inOutline && /^M2 2L14 14$/.test((el.d ?? "").trim()));
    for (const j of js) {
      all.list.push({ icon: icon.name, ...j });
      if (j.solid || j.ratio < INFO) continue;
      const kind = j.arms >= 4 ? `${j.arms} arms (a crossing)` : j.arms === 3 ? "3 arms (a T or Y)" : j.arms === 2 ? "2 arms (an acute or tight bend)" : `${j.arms} arms (a clump)`;
      out.push(finding({
        icon, check: "junctions.darkness", severity: j.ratio >= WARN && !(slash && Math.abs(j.x - j.y) < 0.8) ? "warn" : "info",
        message: `dark junction at ${r2(j.x, 1)},${r2(j.y, 1)}: ${r2(j.ratio)}× a straight stroke, ${kind}${slash && Math.abs(j.x - j.y) < 0.8 ? "; on the shared off slash, which lies on top with no gap by rule" : ""}`,
        value: r2(j.ratio, 3), expected: `< ${WARN} (X ≈ 1.6–1.72 here)`, where: { point: [r2(j.x, 2), r2(j.y, 2)] },
        fix: j.arms >= 3 ? "open an optical break: stop one stroke a tight gap short of the others, or move the meeting points apart" : "widen the angle or round the join (a join radius), or part the strokes by a tight gap",
        data: { arms: j.arms },
      }));
    }
    return out;
  },
  summarize() {
    if (!all) return "";
    const L = all.list.filter(j => !j.solid), rs = L.map(j => j.ratio);
    const per = new Map(); for (const j of L) per.set(j.icon, Math.max(per.get(j.icon) ?? 0, j.ratio));
    const worst = [...per].sort((a, b) => b[1] - a[1]).slice(0, 15);
    const out = [`**Junction peaks ≥ ${LISTED}** (off filled marks): ${L.length} in ${per.size} icons; p50 ${r2(pct(rs, 0.5))}, p90 ${r2(pct(rs, 0.9))}, max ${r2(Math.max(...rs))}. Filled-mark peaks left out: ${all.list.length - L.length}.`, "", "| ratio | count |", "|---|---|"];
    for (const h of histogram(rs, { bin: 0.1, min: 1.3, max: Math.max(...rs) })) out.push(`| ${r2(h.lo)}–${r2(h.hi)} | ${h.count} |`);
    out.push("", "By arms: " + [0, 1, 2, 3, 4, 5].map(a => `${a}: ${L.filter(j => j.arms === a).length} (median ${r2(pct(L.filter(j => j.arms === a).map(j => j.ratio), 0.5))})`).join(", ") + ".");
    out.push("", "Darkest icons: " + worst.map(([n, r]) => `${n} ${r2(r)}`).join(", ") + ".");
    return out.join("\n");
  },
};
