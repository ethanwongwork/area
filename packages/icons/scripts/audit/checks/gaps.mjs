// gaps.scale: the set-level view of the ink gaps between separate strokes (construction-system "Negative space").
// Gap = min distance between centre-lines − half the line of each side (1.125 at 16; a filled shape counts from its
// edge; a ⌀1.125 detail dot is measured from its ⌀1.5 placement, as the lint does). Pairs closer than 0.1 are joined
// and skipped; only gaps under 4 are recorded (wider is open space). Pairs are distinct elements and the subpaths of
// one path (the lint does not measure the latter; they are marked). Between distinct elements the gap is the minimum
// over all their subpaths, and a pair that touches anywhere is joined, as the lint measures it; elements sharing a
// data-part are one shape. Pairs with the shared
// off slash are left out (it lies on top with no gap).
// Scale (owner 2026-11-01; the 0.875–1.125 detail step is retired): floor 1.125 = the line (except the ⌀1.5 dot under
// an i, ! or ? stem, 0.94); tight 1.125–1.75; standard 1.75–2; open ≥ 2.5; 2–2.5 is a near miss.
//   warn  under the floor, or in the 2–2.5 near miss, between distinct elements in an icon with no flag that
//         tolerates it (the lint should have failed it: a measurement disagreement worth a look)
//   info  the same when a root flag tolerates it (data-gap, data-floor) or between subpaths of one path
// The filled variant is not compared: the core's filled raster leaves out free-end retraction, cut extension and
// knockout run-outs (core.mjs rasterize), and filled gaps depend on exactly those, so a comparison would guess.
import { finding, cluster1d, histogram, sample } from "../core.mjs";

import { W16, r2 } from "./_optical.mjs";

const FLOOR = W16, TOL = 0.01, MAX = 4, JOIN = 0.1;
export const step = g => g < FLOOR - TOL ? "under" : g < 1.75 - TOL ? "tight" : g <= 2 + TOL ? "standard" : g < 2.5 - TOL ? "near-miss" : "open";

function units(icon) {
  const out = [];
  for (const el of icon.elements) {
    if (!el.inOutline || el.paint === "none") continue;
    const stroked = el.paint === "stroke" || el.paint === "both", filled = el.paint === "fill" || el.paint === "both";
    let half = stroked ? W16 / 2 : 0;
    if (el.dot && Math.abs(Number(el.attrs.r) - 0.5625) < 1e-6) half = 0.75 - 0.5625;   // detail dot: its ⌀1.5 placement
    el.subpaths.forEach((sp, s) => {
      const pts = sample(sp, 0.1); if (sp.closed || el.tag !== "path") pts.push(pts[0]);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const chunks = [];
      for (let k = 0; k + 1 < pts.length; k += 16) { const c = pts.slice(k, k + 17); chunks.push({ pts: c, box: [Math.min(...c.map(p => p[0])), Math.min(...c.map(p => p[1])), Math.max(...c.map(p => p[0])), Math.max(...c.map(p => p[1]))] }); }
      out.push({ el: el.part ? `part ${el.part}` : el.index, part: !!el.part, s, half, slash: /^M2 2L14 14$/.test((el.d ?? "").trim()), filled, dot: el.dot ? Number(el.attrs.r) : null, pts, chunks, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
    });
  }
  return out;
}
function segDist(px, py, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
  let t = L2 ? ((px - a[0]) * dx + (py - a[1]) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
}
const boxDist = (x, y, b) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3]));
function inside(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
/** Min centre-line distance between two units, with the closest point on a. */
function dist(a, b) {
  let best = Infinity, at = null;
  for (const [x, y] of a.pts) {
    if (boxDist(x, y, b.box) >= best) continue;
    if (b.filled && inside(b.pts, x, y)) return { d: -1, at: [x, y] };
    for (const c of b.chunks) {
      if (boxDist(x, y, c.box) >= best) continue;
      for (let k = 0; k + 1 < c.pts.length; k++) { const d = segDist(x, y, c.pts[k], c.pts[k + 1]); if (d < best) { best = d; at = [x, y]; } }
    }
  }
  return { d: best, at };
}
/** Every gap under 4 in one icon's outline: [{ a, b, gap, at, sameElement }]. */
export function gapsOf(icon) {
  const us = units(icon), out = [], touching = [];
  for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
    const a = us[i], b = us[j];
    if (a.part && a.el === b.el) continue;   // the pieces of one data-part (a page fold) are one shape, as the lint has it
    const reach = MAX + a.half + b.half;
    if (a.box[0] - reach > b.box[2] || b.box[0] - reach > a.box[2] || a.box[1] - reach > b.box[3] || b.box[1] - reach > a.box[3]) continue;
    let r = dist(a, b); if (r.d >= 0 && a.filled) { const r2_ = dist(b, a); if (r2_.d < r.d) r = r2_; }
    const gap = r.d < 0 ? -1 : r.d - a.half - b.half;
    if (gap < JOIN) { if (a.el !== b.el) touching.push([a.el, b.el]); continue; }
    if (gap >= MAX) continue;
    out.push({ a: [a.el, a.s], b: [b.el, b.s], gap, at: r.at, sameElement: a.el === b.el, dot: a.dot ?? b.dot, slash: a.slash || b.slash });
  }
  // Distinct elements: the gap is the minimum over all their subpaths (as the lint measures it); a pair that touches
  // anywhere is joined. Subpaths of one path stay pair by pair.
  const joined = new Set(touching.map(([x, y]) => `${x}|${y}`)), best = new Map();
  for (const g of out) {
    if (g.sameElement) continue;
    const k = `${g.a[0]}|${g.b[0]}`;
    if (joined.has(k)) continue;
    if (!best.has(k) || g.gap < best.get(k).gap) best.set(k, g);
  }
  return [...out.filter(g => g.sameElement), ...best.values()];
}

let all = null;
export default {
  id: "gaps.scale",
  title: "Gap scale across the set",
  scope: "icon",
  describe: "Ink gaps between separate strokes (centre-line distance − 1.125, from the outline geometry) against the scale: floor 1.125 (0.94 for the i/!/? dot), tight 1.125–1.75, standard 1.75–2, open ≥ 2.5; 2–2.5 near miss. Warn for an under-floor or near-miss gap the lint has no flag for; info when a root flag tolerates it or between subpaths of one path. Summary: histogram and distinct values. The filled variant is not compared (the core's filled raster is approximate).",
  run(icon, ctx) {
    if (!all || all.ctx !== ctx) all = { ctx, list: [] };
    const gs = gapsOf(icon), out = [];
    const flag = icon.flags.gap ? `data-gap="${icon.flags.gap}"` : icon.flags.floor ? `data-floor="${icon.flags.floor}"` : null;
    for (const g of gs) {
      const st = step(g.gap);
      all.list.push({ icon: icon.name, gap: g.gap, step: st, same: g.sameElement });
      if (st !== "under" && st !== "near-miss") continue;
      if (st === "under" && g.dot && Math.abs(g.gap - 0.94) <= 0.03) continue;   // the i / ! / ? dot (owner 2026-10-03)
      if (g.slash) continue;   // the shared off slash lies on top of the drawing with no gap (construction-system)
      const tolerated = flag || g.sameElement;
      const target = st === "under" ? FLOOR : g.gap < 2.25 ? 2 : 2.5;
      out.push(finding({
        icon, check: "gaps.scale", severity: tolerated ? "info" : "warn",
        message: `${st === "under" ? "gap under the floor" : "near-miss gap (between standard and open)"}: ${r2(g.gap, 3)} between element ${g.a[0]}${g.sameElement ? ` subpaths ${g.a[1]} and ${g.b[1]}` : ` and element ${g.b[0]}`}${flag ? ` (tolerated by ${flag})` : g.sameElement ? " (subpaths of one path: the lint does not measure these)" : ""}`,
        value: r2(g.gap, 3), expected: st === "under" ? "≥ 1.125" : "≤ 2 or ≥ 2.5", where: { element: g.a[0], subpath: g.a[1], point: g.at.map(v => r2(v, 2)) },
        fix: `move the parts ${r2(Math.abs(target - g.gap), 3)} ${target > g.gap ? "apart" : "closer"} to a ${target === FLOOR ? "tight gap (1.125)" : target === 2 ? "standard gap (2)" : "open gap (2.5)"}, or join them`,
        data: { step: st },
      }));
    }
    return out;
  },
  summarize() {
    if (!all) return "";
    const L = all.list.filter(g => !g.same), v = L.map(g => g.gap);
    const counts = {}; for (const g of L) counts[g.step] = (counts[g.step] ?? 0) + 1;
    const cl = cluster1d(v.map(x => Math.round(x * 200) / 200), 0.001);   // distinct values to 0.005 (a chained 0.02 clustering merges the whole tight band)
    const T = [`**Gaps under 4 between distinct elements:** ${L.length} in ${new Set(L.map(g => g.icon)).size} icons; by step: ${Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(", ")}. Subpath gaps inside one path (not linted): ${all.list.length - L.length}.`,
      "", `**Distinct values** (to 0.005): ${cl.length}. Most used:`, "", "| gap | count | icons |", "|---|---|---|"];
    for (const c of [...cl].sort((a, b) => b.count - a.count).slice(0, 16)) T.push(`| ${r2(c.centre, 3)} | ${c.count} | ${new Set(L.filter(g => Math.abs(g.gap - c.centre) <= 0.003).map(g => g.icon)).size} |`);
    const rare = cl.filter(c => c.count <= 2 && c.centre < 2.5);
    T.push("", `Values under 2.5 used by at most two gaps in the whole set: ${rare.length} (${rare.slice(0, 30).map(c => r2(c.centre, 3)).join(", ")}${rare.length > 30 ? ", …" : ""}).`);
    T.push("", "| gap | count |", "|---|---|");
    for (const h of histogram(v, { bin: 0.125, min: 0.875, max: 4 })) if (h.count) T.push(`| ${r2(h.lo, 3)}–${r2(h.hi, 3)} | ${h.count} |`);
    return T.join("\n");
  },
};
