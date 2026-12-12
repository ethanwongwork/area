// Shared geometry for the "same shapes everywhere" checks (parts.*, symmetry.mirror, spacing.parallel,
// families.consistency). The leading underscore keeps the runner from loading it as a check.
//
//   strokes(icon)            outline subpaths that are drawn as strokes: [{ el, ei, sp, si, segs }]
//   signature(sp)            translation-, rotation-, mirror- and direction-normalised subpath signature
//   marks(icon)              detected plus, ×, check, chevron, arrowhead, L corner marks with their geometry
//   rings(icon), dots(icon)  stroked full circles (circle elements and closed all-arc subpaths), solid dots
//   analyse(icons)           the set-wide catalogue, memoised per icon array
import { nodes, round, median, sample } from "../core.mjs";

const DEG = 180 / Math.PI;
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const len = v => Math.hypot(v[0], v[1]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const unit = v => { const l = len(v); return l < 1e-12 ? [0, 0] : [v[0] / l, v[1] / l]; };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
export const angleBetween = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * DEG;
export const fmt = (v, p = 3) => String(round(v, p));
export const pt = p => `${fmt(p[0])},${fmt(p[1])}`;
const LIVE = 1e-6;

/** Outline subpaths drawn as strokes (filled-only roles and unstroked fills left out). */
export function strokes(icon) {
  const out = [];
  icon.elements.forEach((el, ei) => {
    if (!el.inOutline || !(el.paint === "stroke" || el.paint === "both")) return;
    el.subpaths.forEach((sp, si) => out.push({ el, ei, sp, si, segs: sp.segments.filter(s => s.length > LIVE) }));
  });
  return out;
}

/** Every live straight segment of the outline strokes. */
export function lines(icon) {
  const out = [];
  for (const s of strokes(icon)) s.segs.forEach((seg, k) => {
    if (seg.type !== "L") return;
    const d = sub(seg.p1, seg.p0), L = len(d);
    out.push({ ...s, seg, k, p0: seg.p0, p1: seg.p1, L, dir: unit(d), single: s.segs.length === 1 && !s.sp.closed });
  });
  return out;
}

// ---------------------------------------------------------------- signatures
const qTurn = t => Math.round(t / 5) * 5;           // turns to 5°: near-miss angles stay in one topology
const tokens = (segs, closed) => {
  const ns = nodes({ segments: segs, closed, start: segs[0]?.p0 });
  const turns = ns.map(n => n.turn);
  const toks = segs.map(s => ({ type: s.type, delta: s.type === "A" ? qTurn(s.delta) : 0, dims: s.type === "A" ? [s.r ?? (s.rx + s.ry) / 2, s.length] : s.type === "L" ? [s.length] : [s.length, dist(s.p0, s.p1)] }));
  return { toks, turns };
};
const encode = (toks, turns, closed) => toks.map((t, i) => `${t.type}${t.type === "A" ? t.delta : ""}${i < toks.length - 1 || closed ? "|" + qTurn(turns[i] ?? 0) : ""}`).join(" ");

/** Signature of a subpath: { key (topology), dims (aligned to the canonical orientation), n }.
 *  Translation invariant (lengths and turns only), rotation invariant, mirror and direction normalised. */
export function signature(segs, closed) {
  if (!segs.length) return null;
  const { toks, turns } = tokens(segs, closed);
  const variants = [];
  const n = toks.length;
  const mk = (tk, tr) => ({ key: (closed ? "c:" : "o:") + encode(tk, tr, closed), dims: tk.flatMap(t => t.dims) });
  const forms = [];
  // forward / mirrored
  forms.push([toks, turns]);
  forms.push([toks.map(t => ({ ...t, delta: -t.delta })), turns.map(x => -x)]);
  // reversed: order reversed, turns negated and shifted (turn i sits between seg i and i+1)
  const rt = toks.slice().reverse().map(t => ({ ...t, delta: -t.delta }));
  const rturns = closed ? [...turns.slice(0, n - 1).reverse().map(x => -x), -turns[n - 1]] : turns.slice().reverse().map(x => -x);
  forms.push([rt, rturns]);
  forms.push([rt.map(t => ({ ...t, delta: -t.delta })), rturns.map(x => -x)]);
  for (const [tk, tr] of forms) {
    if (!closed) { variants.push(mk(tk, tr)); continue; }
    // closed: every cyclic start (turn i follows seg i; the closing turn follows the last segment)
    for (let s = 0; s < n; s++) variants.push(mk([...tk.slice(s), ...tk.slice(0, s)], [...tr.slice(s), ...tr.slice(0, s)]));
  }
  variants.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  const key = variants[0].key, alts = variants.filter(v => v.key === key).map(v => v.dims);
  // a canonical dims order independent of the drawing's direction: the lexicographically smallest numerically
  alts.sort((a, b) => { for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 1e-6) return a[i] - b[i]; return 0; });
  return { key, dims: alts[0], alts, n };
}
/** The smallest compareDims over a member's equivalent orientations. */
export function compareSig(member, step) {
  let best = null;
  for (const alt of member.alts ?? [member.dims]) { const c = compareDims(alt, step.dims); if (!best || c.d < best.d) best = { ...c, dims: alt }; }
  return best;
}

/** Max abs difference between two dims vectors and the uniform scale factor (null when not uniform within 1%). */
export function compareDims(a, b) {
  if (a.length !== b.length) return { d: Infinity, scale: null };
  let d = 0; const ratios = [];
  for (let i = 0; i < a.length; i++) { d = Math.max(d, Math.abs(a[i] - b[i])); if (b[i] > 0.05) ratios.push(a[i] / b[i]); }
  const m = median(ratios), uniform = ratios.length && ratios.every(r => Math.abs(r / m - 1) < 0.01);
  return { d, scale: uniform ? m : null };
}

// ---------------------------------------------------------------- marks
const isAxis = v => Math.abs(v[0]) < 1e-6 || Math.abs(v[1]) < 1e-6;
const isDiag = v => Math.abs(Math.abs(v[0]) - Math.abs(v[1])) < 1e-3;
const near = (a, b, e = 0.05) => dist(a, b) <= e;
/** A head's or chevron's leg as the construction docs count it: the arm's larger axis extent (5 for M3 7 L8 2). */
const legOf = u => Math.max(Math.abs(u[0]), Math.abs(u[1]));
const neg = v => [-v[0], -v[1]];
/** Rays: every live segment end of the outline strokes, pointing away from its point along the segment.
 *  farFree: the segment's other end is a free end of its open subpath (an arm can end there). */
function rays(icon) {
  const out = [];
  for (const s of strokes(icon)) {
    const n = s.segs.length, open = !s.sp.closed;
    s.segs.forEach((seg, k) => {
      out.push({ s, k, seg, P: seg.p0, dir: seg.tangentAt(0), at: 0, farFree: open && k === n - 1 });
      out.push({ s, k, seg, P: seg.p1, dir: neg(seg.tangentAt(1)), at: 1, farFree: open && k === 0 });
    });
  }
  return out;
}
/** The point a shaft ray reaches about `d` along its subpath from the apex. */
function pointBack(ray, d) {
  const segs = ray.s.segs, order = ray.at === 0 ? segs.slice(ray.k) : segs.slice(0, ray.k + 1).reverse();
  let left = d;
  for (const g of order) {
    if (g.length >= left) { const t = left / g.length; return g.pointAt(ray.at === 0 ? t : 1 - t); }
    left -= g.length;
  }
  const g = order.at(-1); return ray.at === 0 ? g.p1 : g.p0;
}
/** Any outline straight passing through P (not at its ends): a chevron whose apex sits on a running line. */
function passesThrough(icon, P, e = 0.06) {
  for (const s of strokes(icon)) for (const seg of s.segs) {
    if (seg.type !== "L") continue;
    const d = sub(seg.p1, seg.p0), L = len(d), u = dot(sub(P, seg.p0), d) / (L * L);
    if (u > 0.02 && u < 0.98 && Math.abs(cross(sub(P, seg.p0), d)) / L <= e) return true;
  }
  return false;
}

/** Detected marks: { kind, size, centre, box, where, ... }. kinds: plus, x (two crossing equal lines), and at a
 *  point where two straight arms with free far ends meet: arrowhead (a third stroke leaves along the bisector),
 *  check (45° arms in about 1:2), chevron (equal arms), corner (equal axis arms), junction (apex on a line). */
export function marks(icon) {
  if (icon._marks) return icon._marks;
  const out = [];
  const L = lines(icon);
  // + and ×: two single-segment open subpaths, equal length, perpendicular, crossing at both midpoints
  const singles = L.filter(l => l.single && l.L >= 1);
  for (let i = 0; i < singles.length; i++) for (let j = i + 1; j < singles.length; j++) {
    const a = singles[i], b = singles[j];
    if (Math.abs(dot(a.dir, b.dir)) > 0.01) continue;
    const ma = [(a.p0[0] + a.p1[0]) / 2, (a.p0[1] + a.p1[1]) / 2], mb = [(b.p0[0] + b.p1[0]) / 2, (b.p0[1] + b.p1[1]) / 2];
    if (dist(ma, mb) > 0.6 || Math.abs(a.L - b.L) > 0.6) continue;
    const kind = isAxis(a.dir) ? "plus" : isDiag(a.dir) ? "x" : null;
    if (!kind) continue;
    const xs = [a.p0[0], a.p1[0], b.p0[0], b.p1[0]], ys = [a.p0[1], a.p1[1], b.p0[1], b.p1[1]];
    const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const size = kind === "plus" ? Math.max(a.L, b.L) : Math.max(box[2] - box[0], box[3] - box[1]);
    out.push({ kind, size, sizes: [a.L, b.L], centre: [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], mids: [ma, mb], box, el: a.ei, elements: [a.ei, b.ei],
      where: { element: a.ei, subpath: a.si, segment: 0, point: ma }, role: a.el.role });
  }
  // corners: points where two straight arms with free far ends meet
  const R = rays(icon), groups = [];
  for (const r of R) { const g = groups.find(g => near(g.P, r.P, 0.06)); if (g) g.rays.push(r); else groups.push({ P: r.P, rays: [r] }); }
  for (const g of groups) {
    const arms = g.rays.filter(r => r.seg.type === "L" && r.farFree && r.seg.length >= 0.75 && r.seg.length <= 11);
    let best = null;
    for (let i = 0; i < arms.length; i++) for (let j = i + 1; j < arms.length; j++) {
      const a = arms[i], b = arms[j];
      if (a.s === b.s && a.k === b.k) continue;
      const opening = angleBetween(a.dir, b.dir);
      if (opening < 30 || opening > 150) continue;
      const bis = unit(add(a.dir, b.dir));
      const shafts = Math.abs(opening - 90) <= 15 ? g.rays.filter(r => r !== a && r !== b && !(r.s === a.s && r.k === a.k) && !(r.s === b.s && r.k === b.k) && angleBetween(r.dir, bis) < 30) : [];
      const shaft = shafts.sort((p, q) => angleBetween(p.dir, bis) - angleBetween(q.dir, bis))[0] ?? null;
      const score = (shaft ? 0 : 100) + Math.abs(opening - 90);
      if (!best || score < best.score) best = { a, b, opening, bis, shaft, score };
    }
    if (!best) continue;
    const { a, b, opening, bis, shaft } = best;
    const apex = g.P, A = a.at === 0 ? a.seg.p1 : a.seg.p0, B = b.at === 0 ? b.seg.p1 : b.seg.p0;
    const u1 = sub(A, apex), u2 = sub(B, apex);
    const a1 = len(u1), a2 = len(u2);
    const box = [Math.min(A[0], B[0], apex[0]), Math.min(A[1], B[1], apex[1]), Math.max(A[0], B[0], apex[0]), Math.max(A[1], B[1], apex[1])];
    const base = { arms: [a1, a2], opening, apex, ends: [A, B], box, centre: [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], el: a.s.ei, elements: [...new Set([a.s.ei, b.s.ei])],
      where: { element: a.s.ei, subpath: a.s.si, segment: a.k, point: apex }, role: a.s.el.role, oneSubpath: a.s === b.s };
    if (shaft) {
      const e1 = angleBetween(u1, shaft.dir), e2 = angleBetween(u2, shaft.dir);
      const shaftLen = shaft.s.segs.reduce((t, q) => t + q.length, 0);
      // chord skew: the shaft's point one arm length back from the apex, seen from the apex (what the eye compares on
      // a curved shaft); equal to the tangent skew on a straight shaft
      const back = pointBack(shaft, (a1 + a2) / 2), cdir = unit(sub(back, apex));
      out.push({ ...base, kind: "arrowhead", size: Math.max(legOf(u1), legOf(u2)), leg: (legOf(u1) + legOf(u2)) / 2,
        axisArms: isAxis(u1) && isAxis(u2), diagArms: isDiag(u1) && isDiag(u2),
        skew: e1 - e2, chordSkew: angleBetween(u1, cdir) - angleBetween(u2, cdir), shaftAngle: angleBetween(shaft.dir, bis),
        shaft: { element: shaft.s.ei, subpath: shaft.s.si, type: shaft.seg.type, length: shaftLen }, curved: shaft.seg.type !== "L" });
      continue;
    }
    if (g.rays.length !== 2) continue;                  // more strokes meet here: a joint, not a mark
    if (passesThrough(icon, apex)) { out.push({ ...base, kind: "junction", size: Math.max(a1, a2) }); continue; }
    const axisArms = isAxis(u1) && isAxis(u2), diagArms = isDiag(u1) && isDiag(u2);
    const ratio = Math.min(a1, a2) / Math.max(a1, a2);
    if (Math.abs(opening - 90) < 3 && diagArms && ratio > 0.35 && ratio < 0.65) {
      const dx = [Math.abs(u1[0]), Math.abs(u2[0])].sort((p, q) => p - q);
      out.push({ ...base, kind: "check", size: dx[1], legs: dx, ratio });
    } else if (ratio > 0.85) out.push({ ...base, kind: axisArms ? "corner" : "chevron", size: Math.max(legOf(u1), legOf(u2)), leg: (legOf(u1) + legOf(u2)) / 2 });
  }
  Object.defineProperty(icon, "_marks", { value: out, enumerable: false, writable: true });
  return out;
}

// ---------------------------------------------------------------- circles
/** Stroked full circles: circle elements, and closed subpaths made only of circular arcs about one centre. */
export function rings(icon) {
  const out = [];
  for (const s of strokes(icon)) {
    if (!s.segs.length || !s.segs.every(g => g.type === "A" && g.circular)) continue;
    const c = s.segs[0].centre, r = s.segs[0].r;
    if (!s.segs.every(g => dist(g.centre, c) < 0.01 && Math.abs(g.r - r) < 0.01)) continue;
    const sweep = s.segs.reduce((t, g) => t + Math.abs(g.delta), 0);
    out.push({ centre: c, r, sweep, full: sweep > 359, tag: s.el.tag, ei: s.ei, si: s.si, role: s.el.role, where: { element: s.ei, subpath: s.si, segment: 0, point: c } });
  }
  return out;
}
/** Solid dots: unstroked circle elements drawn in the outline. */
export function dots(icon) {
  return icon.elements.map((el, ei) => ({ el, ei })).filter(({ el }) => el.dot && el.inOutline && (el.paint === "fill"))
    .map(({ el, ei }) => ({ centre: [Number(el.attrs.cx), Number(el.attrs.cy)], r: Number(el.attrs.r), ei, role: el.role, where: { element: ei, subpath: 0, segment: null, point: [Number(el.attrs.cx), Number(el.attrs.cy)] } }));
}

/** A subpath as a polyline about every `step` units (core's sample(), which now samples straights too). */
export const polyline = (sp, step = 0.05) => sample(sp, step);
/** Point-to-polyline distance over a set of sampled polylines. */
export function distToPolys(P, polys) { return nearestOnPolys(P, polys).d; }
/** The nearest point on a set of sampled polylines: { d, q }. */
export function nearestOnPolys(P, polys) {
  let best = Infinity, q = null;
  for (const pts of polys) for (let k = 0; k + 1 < pts.length; k++) {
    const a = pts[k], b = pts[k + 1], d = sub(b, a), L2 = dot(d, d);
    let u = L2 > 0 ? dot(sub(P, a), d) / L2 : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
    const x = a[0] + u * d[0], y = a[1] + u * d[1], e = Math.hypot(P[0] - x, P[1] - y);
    if (e < best) { best = e; q = [x, y]; }
  }
  return { d: best, q };
}

/** Group values by a key into a Map of arrays. */
export function groupBy(items, key) { const m = new Map(); for (const it of items) { const k = key(it); (m.get(k) ?? m.set(k, []).get(k)).push(it); } return m; }

/** Ladder of a 1-D value across icons: values used by ≥ minIcons distinct icons (rounded to 0.005), most used first. */
export function ladder(entries, { minIcons = 3, step = 0.005 } = {}) {
  const by = groupBy(entries, e => Math.round(e.value / step) * step);
  return [...by].map(([v, es]) => ({ value: round(v, 4), icons: [...new Set(es.map(e => e.icon))], n: new Set(es.map(e => e.icon)).size, entries: es }))
    .filter(r => r.n >= minIcons).sort((a, b) => b.n - a.n);
}
/** Nearest ladder step to v (by absolute difference). */
export function nearestStep(v, steps) { let best = null; for (const s of steps) { const d = Math.abs(v - s.value); if (!best || d < best.d) best = { step: s, d }; } return best; }
