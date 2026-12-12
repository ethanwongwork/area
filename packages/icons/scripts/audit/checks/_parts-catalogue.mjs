// The parts catalogue: recurring parts found by geometry across the set, memoised per icon array. Used by
// parts.identity (its findings and the catalogue table) and families.consistency (marks and their places).
import { finding, round } from "../core.mjs";
import { strokes, signature, compareSig, marks, rings, dots, groupBy, fmt, pt, dist, sub, len } from "./_parts-lib.mjs";

const memo = new WeakMap();
export const MAX_PART = 10;        // a part fits in a 10 × 10 box (frames and containers are families' business)
export const MIN_ICONS = 4;        // a cluster is reported from this many icons
export const STEP_ICONS = 3;       // a size used by this many icons is a step of the part's ladder
export const NEAR = [0.02, 0.6];   // near but not identical (units, max over the dims)
export const NEAR_REL = 0.15;      // … and at most this share of the part's largest dimension
export const DELIBERATE = 0.1;     // a uniform scale further than this from 1 is a deliberate scaled copy

// Documented mark ladders (construction-system.md, Shared parts → marks; owner 2026-09-26: "every +, −, × and
// arrowhead is one of a few intentional sizes"). Data-driven steps (used by STEP_ICONS icons) are added to these.
export const MARK_LADDER = {
  plus: { doc: [11, 4, 3, 2.5], max: 8, keep: [11], what: "+ (arm length)" },
  x: { doc: [9, 5, 3.5, 3, 2.5], max: 5.5, keep: [9], what: "× (extent)" },
  check: { doc: [7, 4, 3, 2], max: 8, what: "✓ (long leg)" },
  chevron: { doc: [4.5, 2], max: 8, what: "chevron (leg)" },   // no owner ladder for chevrons: reported as info
};

/** "L2.83 ↻90 L2.83": a readable form of a topology key with its dims. */
export function describe(key, dims) {
  const parts = key.slice(2).split(" ");
  let k = 0;
  const out = parts.map(p => {
    const [seg, turn] = p.split("|"), type = seg[0];
    let s;
    if (type === "A") { s = `A r${fmt(dims[k], 2)} ${seg.slice(1)}°`; k += 2; }
    else if (type === "L") { s = `L${fmt(dims[k], 2)}`; k += 1; }
    else { s = `${type}${fmt(dims[k], 2)}`; k += 2; }
    return turn !== undefined && turn !== "0" ? `${s} ∠${turn}` : s;
  });
  return (key.startsWith("c:") ? "closed " : "") + out.join(" ");
}

function bboxOf(segs) {
  const bb = segs.map(g => g.bbox());
  return [Math.min(...bb.map(b => b[0])), Math.min(...bb.map(b => b[1])), Math.max(...bb.map(b => b[2])), Math.max(...bb.map(b => b[3]))];
}

/** Auto-discovered parts: clusters of subpath signatures. Mark subpaths (checks, chevrons, heads) are left to the
 *  mark ladders; pure circles to parts.dots-rings. */
function autoParts(icons) {
  const recs = [];
  for (const icon of icons) {
    const markSubs = new Set(marks(icon).filter(m => m.oneSubpath).map(m => `${m.where.element}:${m.where.subpath}`));
    for (const s of strokes(icon)) {
      if (s.segs.length < 2 || markSubs.has(`${s.ei}:${s.si}`)) continue;
      if (s.segs.length === 2 && s.segs.every(g => g.type === "L") && !s.sp.closed) continue;   // two straights: any L or V (marks own the meaningful ones)
      if (s.segs.every(g => g.type === "A" && g.circular) && s.sp.closed) continue;
      const box = bboxOf(s.segs);
      if (Math.max(box[2] - box[0], box[3] - box[1]) > MAX_PART) continue;
      const sig = signature(s.segs, s.sp.closed);
      recs.push({ icon: icon.name, ei: s.ei, si: s.si, sig, box, start: s.segs[0].p0 });
    }
  }
  const out = [];
  for (const [key, rs] of groupBy(recs, r => r.sig.key)) {
    const iconsIn = new Set(rs.map(r => r.icon));
    if (iconsIn.size < MIN_ICONS) continue;
    const sizes = [...groupBy(rs, r => r.sig.dims.map(v => v.toFixed(2)).join("/"))].map(([k, l]) => ({ k, dims: l[0].sig.dims, recs: l, icons: [...new Set(l.map(r => r.icon))] }))
      .sort((a, b) => b.icons.length - a.icons.length);
    // merge sizes that are equal under another orientation of the member (direction-symmetric parts)
    const steps = sizes.filter(z => z.icons.length >= STEP_ICONS);
    const part = { key, name: describe(key, sizes[0].dims), canonical: sizes[0], steps, sizes, n: iconsIn.size, deviants: [], scaled: [], others: [] };
    for (const z of sizes) {
      if (steps.includes(z)) continue;
      let best = null;
      for (const st of steps) { const c = compareSig(z.recs[0].sig, st); if (!best || c.d < best.c.d) best = { st, c }; }
      if (best && best.c.d <= 0.005 + 1e-9) continue;   // equal under another orientation: same step
      const maxDim = best ? Math.max(...best.st.dims) : 1;
      const isNear = best && best.c.d >= NEAR[0] && best.c.d <= NEAR[1] && best.c.d / maxDim <= NEAR_REL;
      const deliberate = best?.c.scale && Math.abs(best.c.scale - 1) >= DELIBERATE;
      if (isNear && !deliberate) part.deviants.push({ size: z, step: best.st, c: best.c });
      else if (best?.c.scale && Math.abs(best.c.scale - 1) > 0.005) part.scaled.push({ size: z, step: best.st, factor: best.c.scale });
      else part.others.push({ size: z, nearest: best });
    }
    out.push(part);
  }
  return out.sort((a, b) => b.n - a.n);
}

/** Mark ladders: + × ✓ chevron sizes, each member against the documented and data steps. */
function markParts(icons) {
  const all = icons.flatMap(icon => marks(icon).map(m => ({ ...m, icon: icon.name })));
  const out = [];
  for (const [kind, L] of Object.entries(MARK_LADDER)) {
    const ms = all.filter(m => m.kind === kind);
    const by = [...groupBy(ms, m => m.size.toFixed(3))].map(([k, l]) => ({ value: Number(k), members: l, icons: [...new Set(l.map(m => m.icon))] })).sort((a, b) => b.icons.length - a.icons.length);
    const steps = new Set([...L.doc, ...by.filter(z => z.icons.length >= STEP_ICONS).map(z => z.value)].map(v => round(v, 3)));
    const part = { kind, name: L.what, steps: [...steps].sort((a, b) => b - a), sizes: by, n: new Set(ms.map(m => m.icon)).size, deviants: [], ignored: [] };
    for (const z of by) {
      if (steps.has(round(z.value, 3))) continue;
      if (z.value > L.max && !(L.keep ?? []).includes(z.value)) { part.ignored.push(z); continue; }   // a large cross is a drawing, not a mark
      const nearest = [...steps].reduce((b, v) => !b || Math.abs(v - z.value) < Math.abs(b - z.value) ? v : b, null);
      part.deviants.push({ size: z, nearest });
    }
    out.push(part);
  }
  return { parts: out, all };
}

/** The off slash (construction-system.md: one slash for every icon, M2 2L14 14). */
function slashPart(icons) {
  const members = [], deviants = [];
  for (const icon of icons) {
    if (icon.flags.off === "own") continue;
    for (const s of strokes(icon)) {
      if (s.segs.length !== 1 || s.segs[0].type !== "L") continue;
      const g = s.segs[0], a = g.p0[0] < g.p1[0] ? g.p0 : g.p1, b = a === g.p0 ? g.p1 : g.p0, d = sub(b, a);
      if (!(d[0] > 0 && d[1] > 0) || Math.abs(d[0] - d[1]) > 0.75 || g.length < 14) continue;   // a long falling diagonal
      const exact = dist(a, [2, 2]) < 1e-6 && dist(b, [14, 14]) < 1e-6;
      (exact ? members : deviants).push({ icon: icon.name, ei: s.ei, si: s.si, a, b, length: g.length });
    }
  }
  return { name: "off slash", canonical: "M2 2L14 14 (45°, 16.97 long)", members, deviants };
}

/** Magnifier: a stroked ring with a straight handle leaving it radially at 45°. */
function magnifierPart(icons) {
  const found = [];
  for (const icon of icons) {
    const R = rings(icon).filter(r => r.full && r.r >= 2);
    if (!R.length) continue;
    for (const s of strokes(icon)) {
      if (s.segs.length !== 1 || s.segs[0].type !== "L") continue;
      const g = s.segs[0], d = sub(g.p1, g.p0);
      if (Math.abs(Math.abs(d[0]) - Math.abs(d[1])) > 1e-3) continue;
      for (const r of R) {
        const [n, f] = dist(g.p0, r.centre) < dist(g.p1, r.centre) ? [g.p0, g.p1] : [g.p1, g.p0];
        const dn = dist(n, r.centre), u = sub(f, n), radial = sub(n, r.centre);
        if (dn < r.r || dn > r.r + 2.5) continue;
        const cos = (u[0] * radial[0] + u[1] * radial[1]) / (len(u) * len(radial));
        if (cos < 0.999) continue;
        found.push({ icon: icon.name, ei: s.ei, si: s.si, r: r.r, gap: dn - r.r, handle: g.length, centre: r.centre, ringEl: r.ei });
      }
    }
  }
  const by = [...groupBy(found, m => `${fmt(m.r, 3)}|${fmt(m.gap, 3)}|${fmt(m.handle, 3)}`)].map(([k, l]) => ({ k, members: l, icons: [...new Set(l.map(m => m.icon))] })).sort((a, b) => b.icons.length - a.icons.length);
  return { name: "magnifier", sizes: by, n: new Set(found.map(m => m.icon)).size };
}

export function analyse(icons) {
  if (memo.has(icons)) return memo.get(icons);
  const res = { auto: autoParts(icons), marks: markParts(icons), slash: slashPart(icons), magnifier: magnifierPart(icons) };
  memo.set(icons, res);
  return res;
}
export { finding, pt, fmt };
