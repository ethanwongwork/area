// Constructions the audit recognises by geometry, shared by numbers, radii and angles. The leading "_" keeps the
// runner from loading this file as a check.
//
//   CLEAR, EDGE              the documented clearances: centre-line to centre-line, and to an ink edge
//   distTo(p, seg)           exact distance from a point to a segment's centre-line (lines, arcs; curves refined)
//   segmentsOf(icon)         every live segment with its element and subpath
//   scaledCopy(icon, el, si, icons)
//                            the subpath is a uniformly scaled copy (factor ≠ 1) of a subpath in another icon of the
//                            set: { icon, factor } or null (owner-preferences 2026-10-06: "a smaller copy of an icon inside
//                            another is that icon's drawing scaled"; geometry.mjs transform)
//   centreSwing(arc)         how far the solved centre moves when an end moves by the written rounding
//   symmetricSubpath(sp)     n (5–8) when the subpath's nodes are invariant under a 360/n° turn about their centroid
import { snap, solveArc } from "../core.mjs";


// construction-system.md, Shared parts: the overlap cut leaves 2.25 between centre-lines; SKILL.md geometry toolkit:
// cut "2.25 by default (use 2.3 when a result lands at 1.12)"; the filled slash gap and the tight arrow-to-frame gap are
// 2.5; the standard gap 3. EDGE: half the line (an ink edge, 0.5625) and the gap plus half a line (a solid's edge to a
// centre-line cut one gap from it, 1.125 + 0.5625).
export const CLEAR = [2.25, 2.3, 2.5, 3];
export const EDGE = [0.5625, 1.6875];
export const on = (v, step, tol) => Math.abs(v - snap(v, step)) <= tol;
export const gridded = (p, tol = 1e-6, step = 0.0625) => p.every(v => on(v, step, tol));
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const live = s => s && s.length > 1e-9;

/** Distance from p to a segment's centre-line: { d, q } (q the nearest point). Lines and circular arcs exact; curves and
 *  elliptic arcs sampled at 0.02 and refined by ternary search. */
export function distTo(p, s) {
  if (s.type === "L") {
    const dx = s.p1[0] - s.p0[0], dy = s.p1[1] - s.p0[1], L2 = dx * dx + dy * dy;
    let u = L2 > 0 ? ((p[0] - s.p0[0]) * dx + (p[1] - s.p0[1]) * dy) / L2 : 0; u = Math.max(0, Math.min(1, u));
    const q = [s.p0[0] + u * dx, s.p0[1] + u * dy]; return { d: d2(p, q), q, t: u };
  }
  if (s.type === "A" && s.circular) {
    const a = Math.atan2(p[1] - s.centre[1], p[0] - s.centre[0]) * 180 / Math.PI;
    let t = (((a - s.startAngle) % 360) + 360) % 360; if (s.delta < 0) t = (360 - t) % 360;
    if (t <= Math.abs(s.delta) + 1e-9) {
      const q = [s.centre[0] + s.rx * Math.cos(a * Math.PI / 180), s.centre[1] + s.rx * Math.sin(a * Math.PI / 180)];
      return { d: Math.abs(d2(p, s.centre) - s.rx), q, t: t / Math.abs(s.delta) };
    }
    const e0 = d2(p, s.p0), e1 = d2(p, s.p1);
    return e0 < e1 ? { d: e0, q: s.p0, t: 0 } : { d: e1, q: s.p1, t: 1 };
  }
  const n = Math.max(8, Math.ceil(s.length / 0.02));
  let bi = 0, bd = Infinity;
  for (let k = 0; k <= n; k++) { const d = d2(p, s.pointAt(k / n)); if (d < bd) { bd = d; bi = k; } }
  let lo = Math.max(0, (bi - 1) / n), hi = Math.min(1, (bi + 1) / n);
  for (let it = 0; it < 60; it++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (d2(p, s.pointAt(m1)) < d2(p, s.pointAt(m2))) hi = m2; else lo = m1; }
  const t = (lo + hi) / 2, q = s.pointAt(t); return { d: d2(p, q), q, t };
}

const segCache = new WeakMap();
/** Every live segment of every drawn element: [{ el, si, k, s }]. */
export function segmentsOf(icon) {
  if (segCache.has(icon)) return segCache.get(icon);
  const out = [];
  for (const el of icon.elements) {
    if (el.paint === "none") continue;
    el.subpaths.forEach((sp, si) => sp.segments.forEach((s, k) => { if (live(s)) out.push({ el, si, k, s }); }));
  }
  segCache.set(icon, out);
  return out;
}

// ---------------------------------------------------------------- scaled copies
// A coarse signature: segment types with each arc's turning sense, normalised for start, direction and mirror (the parts
// catalogue's signature quantises turns to 5°, so a scaled copy whose rounded radii move a sweep across a step would
// not match). The scale is the ratio of the nodes' diameters; every sweep and join must agree within 3° and every length
// within 15% (or 0.08) of the scaled one (a copy re-gridded at its size moves its tangent points: star's r 0.75 tips
// ×0.36 are written 0.25).
export function coarse(sp) {
  const segs = sp.segments.filter(live); if (segs.length < 3) return null;
  // only distinctive parts: two or more radii, a curve, or a slanted line (a rounded rect, a ring or a chevron is like
  // every other one at every size, so similarity would explain any radius)
  const radii = new Set(segs.filter(s => s.type === "A").map(s => Math.round((s.r ?? s.rx) * 1000)));
  const slanted = segs.some(s => s.type === "L" && Math.abs(s.p1[0] - s.p0[0]) > 1e-6 && Math.abs(s.p1[1] - s.p0[1]) > 1e-6 && Math.abs(Math.abs(s.p1[0] - s.p0[0]) - Math.abs(s.p1[1] - s.p0[1])) > 1e-3);
  if (!(radii.size >= 2 || segs.some(s => s.type === "C" || s.type === "Q") || slanted)) return null;
  const tok = segs.map(s => ({ t: s.type, sg: s.type === "A" ? Math.sign(s.delta) : 0, len: s.length, delta: s.type === "A" ? s.delta : 0 }));
  const turn = (a, b) => { const x = a.tangentAt(1), y = b.tangentAt(0); return Math.atan2(x[0] * y[1] - x[1] * y[0], x[0] * y[0] + x[1] * y[1]) * 180 / Math.PI; };
  const turns = segs.map((s, i) => i + 1 < segs.length ? turn(s, segs[i + 1]) : sp.closed ? turn(s, segs[0]) : 0);
  const n = tok.length, forms = [];
  const mirror = (tk, tr) => [tk.map(x => ({ ...x, sg: -x.sg, delta: -x.delta })), tr.map(x => -x)];
  const rev = [tok.slice().reverse().map(x => ({ ...x, sg: -x.sg, delta: -x.delta })), sp.closed ? [...turns.slice(0, n - 1).reverse().map(x => -x), -turns[n - 1]] : [...turns.slice(0, n - 1).reverse().map(x => -x), 0]];
  for (const [tk, tr] of [[tok, turns], mirror(tok, turns), rev, mirror(...rev)]) {
    if (!sp.closed) { forms.push([tk, tr]); continue; }
    for (let s = 0; s < n; s++) forms.push([[...tk.slice(s), ...tk.slice(0, s)], [...tr.slice(s), ...tr.slice(0, s)]]);
  }
  const keyOf = tk => (sp.closed ? "c:" : "o:") + tk.map(x => x.t + (x.sg > 0 ? "+" : x.sg < 0 ? "-" : "")).join("");
  const keyed = forms.map(([tk, tr]) => ({ key: keyOf(tk), tk, tr })).sort((x, y) => x.key < y.key ? -1 : x.key > y.key ? 1 : 0);
  const key = keyed[0].key, pts = [sp.start, ...segs.map(s => s.p1)];
  let size = 0; for (const p of pts) for (const q of pts) size = Math.max(size, d2(p, q));   // the nodes' diameter
  return { key, alts: keyed.filter(f => f.key === key), size };
}
export function scaleOf(a, b) {
  const ref = b.alts[0], s = a.size / b.size;
  for (const alt of a.alts) {
    if (alt.tk.every((x, i) => Math.abs(x.len - s * ref.tk[i].len) <= Math.max(0.15 * x.len, 0.08) && Math.abs(x.delta - ref.tk[i].delta) <= 3)
      && alt.tr.every((x, i) => Math.abs(x - ref.tr[i]) <= 3)) return s;
  }
  return null;
}
const index = new WeakMap();
function sigIndex(icons) {
  if (index.has(icons)) return index.get(icons);
  const m = new Map();
  for (const icon of icons) for (const el of icon.elements) el.subpaths.forEach((sp, si) => {
    const sig = coarse(sp); if (!sig) return;
    // the reference must be drawn on the grid: every arc radius on the 1/16 grid (or a √2/2 multiple)
    const radii = sp.segments.filter(s => s.type === "A" && s.circular).map(s => s.rWritten ?? s.r);
    const onGrid = radii.every(r => on(r, 0.0625, 1e-6) || on(r / Math.SQRT1_2, 0.25, 2e-3));
    (m.get(sig.key) ?? m.set(sig.key, []).get(sig.key)).push({ icon: icon.name, el: el.index, si, sig, onGrid });
  });
  index.set(icons, m);
  return m;
}
const scaledMemo = new WeakMap();
/** A uniformly scaled copy (|factor − 1| ≥ 0.02) of a gridded subpath in another icon: { icon, factor } or null. */
export function scaledCopy(icon, el, si, icons) {
  if (!icons) return null;
  const sp = el.subpaths?.[si]; if (!sp) return null;
  let memo = scaledMemo.get(sp); if (memo !== undefined) return memo;
  const sig = coarse(sp); memo = null;
  if (sig && sp.segments.length <= 64) for (const r of sigIndex(icons).get(sig.key) ?? []) {
    if (r.icon === icon.name || !r.onGrid) continue;
    const f = scaleOf(sig, r.sig);
    if (f && Math.abs(f - 1) >= 0.02) { memo = { icon: r.icon, factor: f }; break; }
  }
  scaledMemo.set(sp, memo);
  return memo;
}

/** n when the subpath's on-path nodes map onto themselves under a 360/n° turn about their centroid (n = 5…8), else 0. */
export function symmetricSubpath(sp, tol = 0.02) {
  const pts = [sp.start, ...sp.segments.map(s => s.p1)].filter((p, i, a) => i === 0 || d2(p, a[i - 1]) > 1e-6);
  if (sp.closed && pts.length > 1 && d2(pts[0], pts.at(-1)) < 1e-6) pts.pop();
  if (pts.length < 5) return 0;
  const c = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  for (const n of [5, 6, 7, 8]) {
    if (pts.length % n) continue;
    const a = 2 * Math.PI / n, ca = Math.cos(a), sa = Math.sin(a);
    if (pts.every(p => { const v = [p[0] - c[0], p[1] - c[1]], q = [c[0] + v[0] * ca - v[1] * sa, c[1] + v[0] * sa + v[1] * ca]; return pts.some(o => d2(o, q) <= tol); })) return n;
  }
  return 0;
}

/** How far the solved centre moves when the end is moved by the written rounding (0.0005): large for a near-semicircle. */
const swingMemo = new WeakMap();
export function centreSwing(s) {
  if (swingMemo.has(s)) return swingMemo.get(s);
  let m = 0;
  if (!Number.isFinite(s.rxWritten) || s.cmd === "circle" || s.cmd === "rect") return 0;
  for (const [dx, dy] of [[5e-4, 0], [-5e-4, 0], [0, 5e-4], [0, -5e-4]]) {
    const a = solveArc(s.p0, s.rxWritten, s.ryWritten, s.rotation ?? 0, s.largeArc, s.sweep, [s.p1[0] + dx, s.p1[1] + dy]);
    if (a.centre) m = Math.max(m, d2(a.centre, s.centre));
  }
  swingMemo.set(s, m);
  return m;
}

