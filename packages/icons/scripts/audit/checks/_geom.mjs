// Shared helpers for the construction checks (continuity, curves, radii, angles). The leading "_" keeps the
// runner from loading this file as a check.
import { nodes, gridOf } from "../core.mjs";
import { classify as classifyNumber } from "./numbers.mjs";

export const DEG = 180 / Math.PI;
export const fmt = (v, p = 3) => String(+(+v).toFixed(p));
export const pt = p => `${fmt(p[0])},${fmt(p[1])}`;
export const synthetic = s => s.cmd === "circle" || s.cmd === "rect";
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const R2 = Math.SQRT1_2;

/** Drawn with a stroke (outline or filled-only 'stroke' piece). */
export const stroked = el => el.paint === "stroke" || el.paint === "both";

/** Every (element, subpath) worth checking. Filled-only elements are kept (they draw the filled variant) but
 *  an element whose d repeats an earlier element's d is skipped (shield-off draws one outline as line + fill). */
export function* subpathsOf(icon, { filledOnly = true } = {}) {
  const seen = new Set();
  for (const el of icon.elements) {
    if (el.paint === "none") continue;
    if (!filledOnly && el.filledOnly) continue;
    const key = el.tag === "path" ? el.d : `${el.tag}:${JSON.stringify(el.attrs)}`;
    if (el.tag === "path" && seen.has(key)) continue;
    seen.add(key);
    for (let si = 0; si < el.subpaths.length; si++) yield { el, sp: el.subpaths[si], si };
  }
}

/** Neighbour segments of segment i in a subpath (wrapping for closed subpaths), skipping zero-length ones. */
export function neighbours(sp, i) {
  const segs = sp.segments, n = segs.length, live = k => segs[k].length > 1e-9;
  let prev = null, next = null;
  for (let c = 1; c < n; c++) { let k = i - c; if (k < 0) { if (!sp.closed) break; k += n; } if (live(k)) { prev = segs[k]; break; } }
  for (let c = 1; c < n; c++) { let k = i + c; if (k >= n) { if (!sp.closed) break; k -= n; } if (live(k)) { next = segs[k]; break; } }
  return [prev, next];
}

export const turnBetween = (a, b) => { const x = a[0] * b[1] - a[1] * b[0], d = a[0] * b[0] + a[1] * b[1]; return Math.atan2(x, d) * DEG; };

/** Direction of a straight segment in degrees, folded to [0, 180). */
export const lineAngle = s => { let a = Math.atan2(s.p1[1] - s.p0[1], s.p1[0] - s.p0[0]) * DEG; a = ((a % 180) + 180) % 180; return a > 180 - 1e-9 ? 0 : a; };
export const axisAligned = (s, tol = 1e-6) => { const a = lineAngle(s); return a < tol || Math.abs(a - 90) < tol || a > 180 - tol; };

/** SVG arc command that replaces a segment from p0 to p1 with radius r turning `delta` degrees (signed, + clockwise). */
export const arcCommand = (r, delta, p1) => `A${fmt(r, 4)} ${fmt(r, 4)} 0 ${Math.abs(delta) > 180 ? 1 : 0} ${delta > 0 ? 1 : 0} ${fmt(p1[0])} ${fmt(p1[1])}`;

/** Least-squares circle through points: Kåsa algebraic fit refined by Gauss–Newton on the geometric error.
 *  Returns { centre, r, maxErr (units), rel (maxErr / r), rms }. */
export function fitCircle(points) {
  const n = points.length;
  let mx = 0, my = 0; for (const [x, y] of points) { mx += x; my += y; } mx /= n; my /= n;
  let Suu = 0, Svv = 0, Suv = 0, Suuu = 0, Svvv = 0, Suvv = 0, Svuu = 0;
  for (const [x, y] of points) { const u = x - mx, v = y - my; Suu += u * u; Svv += v * v; Suv += u * v; Suuu += u * u * u; Svvv += v * v * v; Suvv += u * v * v; Svuu += v * u * u; }
  const det = Suu * Svv - Suv * Suv;
  let cx, cy;
  if (Math.abs(det) < 1e-14) return { centre: null, r: Infinity, maxErr: 0, rel: 0, rms: 0, straight: true };
  const b1 = (Suuu + Suvv) / 2, b2 = (Svvv + Svuu) / 2;
  cx = mx + (b1 * Svv - b2 * Suv) / det; cy = my + (b2 * Suu - b1 * Suv) / det;
  let r = 0; for (const [x, y] of points) r += Math.hypot(x - cx, y - cy); r /= n;
  for (let it = 0; it < 20; it++) {   // Gauss–Newton on f_i = |p_i − c| − r
    let JtJ = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], Jtf = [0, 0, 0];
    for (const [x, y] of points) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1e-12, f = d - r, J = [-dx / d, -dy / d, -1];
      for (let a = 0; a < 3; a++) { Jtf[a] += J[a] * f; for (let b = 0; b < 3; b++) JtJ[a][b] += J[a] * J[b]; }
    }
    const s = solve3(JtJ, Jtf.map(v => -v)); if (!s) break;
    cx += s[0]; cy += s[1]; r += s[2];
    if (Math.hypot(s[0], s[1], s[2]) < 1e-12) break;
  }
  let maxErr = 0, ss = 0; for (const [x, y] of points) { const e = Math.abs(Math.hypot(x - cx, y - cy) - r); if (e > maxErr) maxErr = e; ss += e * e; }
  return { centre: [cx, cy], r, maxErr, rel: maxErr / r, rms: Math.sqrt(ss / n) };
}
function solve3(A, b) {
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < 3; c++) {
    let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-18) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; }
  }
  return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
}

/** Total signed turning of a segment's tangent, degrees (+ clockwise on screen). */
export function sweepOf(seg, n = 64) {
  if (seg.type === "A") return seg.delta;
  if (seg.type === "L") return 0;
  let tot = 0, prev = seg.tangentAt(0);
  for (let k = 1; k <= n; k++) { const t = seg.tangentAt(k / n); tot += turnBetween(prev, t); prev = t; }
  return tot;
}

/** The radius ladder the construction docs state (construction-system.md, owner-preferences.md), by role. */
export const DOC_LADDER = [
  { r: 0.5, role: "soft transition, notch, shoulder (bell base, flash notches, pencil shoulders, fold)" },
  { r: 0.5625, role: "detail dot (⌀1.125)" },
  { r: 0.75, role: "dot with a stem (⌀1.5)" },
  { r: 1, role: "mid frame 5–8, bars 3 tall, small parts; dot ⌀2; acute-corner fillet minimum" },
  { r: 1.5, role: "frame ≥ 9 × 7; fold inner corner; hub / pupil" },
  { r: 2, role: "framed figure head" },
  { r: 2.5, role: "small-cut figure head" },
  { r: 3, role: "standalone figure head" },
  { r: 6, role: "ring at 8,8" },
];

export const writtenDecimals = v => { const m = String(v).match(/\.(\d+)/); return m ? m[1].length : 0; };

/** Classify one radius use of a path arc: { role, solved }. solved: true when the radius is computed (off the 1/16 grid,
 *  3+ decimals) and a construction explains it (tangent to both neighbours, a √2/2 multiple, a chord-solved
 *  semicircle); null when it is computed but nothing explains it (unclassified); false when it was picked (on the
 *  grid or written with 1–2 decimals). */
export function arcRole(el, sp, i) {
  const seg = sp.segments[i], [prev, next] = neighbours(sp, i);
  const tan = (a, b) => a && b ? Math.abs(turnBetween(a.tangentAt(1), b.tangentAt(0))) : 180;
  const tin = tan(prev, seg), tout = tan(seg, next), d = Math.abs(seg.delta);
  const computed = gridOf(+seg.r.toFixed(6)) === null && writtenDecimals(seg.rWritten ?? seg.r) >= 3;
  const sqrt2 = Math.abs(seg.r * Math.SQRT2 - Math.round(seg.r * Math.SQRT2 * 4) / 4) < 2e-3;
  const L = s => s && s.type === "L";
  const both = tin < 1 && tout < 1;
  const solved = !computed ? false : (both || sqrt2) ? true : null;
  if (seg.scaled && seg.scaleUp > 1e-3) return { role: "semicircle (radius solved by its chord)", solved: true };
  // an exact semicircle written as chord/2 (4 decimals, rounded either way) is solved by its chord, not a ladder near miss
  const wd = writtenDecimals(seg.rWritten ?? seg.r);
  if (computed && Math.abs(Math.abs(seg.delta) - 180) < 1 && Math.abs((seg.rWritten ?? seg.r) - dist(seg.p0, seg.p1) / 2) <= 10 ** -wd + 1e-9) return { role: "semicircle (radius solved by its chord)", solved: true };
  if (sp.segments.every(s => s.type === "A" && s.circular && dist(s.centre, seg.centre) < 1e-3 && Math.abs(s.r - seg.r) < 1e-3) && sp.segments.reduce((t, s) => t + Math.abs(s.delta), 0) > 359)
    return { role: "ring", solved: false };
  if (L(prev) && L(next) && both) {
    if (Math.abs(d - 90) < 2) return { role: axisAligned(prev, 1e-3) && axisAligned(next, 1e-3) ? "frame corner" : "fillet", solved };
    if (Math.abs(d - 180) < 2) return { role: "round end (U, stadium)", solved };
    return { role: "fillet", solved };
  }
  if ((L(prev) && tin < 1) || (L(next) && tout < 1)) return { role: d < 135 ? "fillet (one side)" : "curve", solved };
  if (prev?.type === "A" && next?.type === "A" && (tin > 5 || tout > 5)) return { role: "lobe", solved };
  return { role: "curve", solved };
}

/** Every radius use in an icon: [{ r, role, solved, el, si, seg, kind ('arc' | 'circle' | 'rect'), where }]. A computed
 *  radius that numbers.mjs solves (tangent with a fixed end, root, chord, clearance, a scaled family part) is solved too;
 *  icons: the full set, for scaled copies. */
export function radiusUses(icon, icons = null) {
  const out = [];
  for (const { el, sp, si } of subpathsOf(icon)) {
    if (el.tag === "circle") { out.push({ r: Number(el.attrs.r), role: el.dot ? "dot" : "ring", solved: false, el, si, kind: "circle", where: { element: el.index, subpath: si, segment: null, point: [Number(el.attrs.cx), Number(el.attrs.cy)] } }); continue; }
    if (el.tag === "rect") {
      const arc = sp.segments.find(s => s.type === "A"); if (!arc) continue;
      const [x0, y0, x1, y1] = el.bbox, w = x1 - x0, h = y1 - y0;
      out.push({ r: arc.r ?? arc.rx, role: Math.max(w, h) >= 5 ? "frame corner" : "small-part corner", solved: false, el, si, kind: "rect", where: { element: el.index, subpath: si, segment: null, point: [x0, y0] } });
      continue;
    }
    sp.segments.forEach((s, i) => {
      if (s.type !== "A") return;
      if (!s.circular) { out.push({ r: null, rx: s.rx, ry: s.ry, role: "elliptic", solved: false, el, si, seg: i, kind: "arc", where: { element: el.index, subpath: si, segment: i, point: s.p1 } }); return; }
      let { role, solved } = arcRole(el, sp, i);
      if (solved !== true) {
        const num = el.numbers?.find(n => n.kind === "radius" && n.subpath === si && n.segment === i);
        const c = num ? classifyNumber(icon, el, num, undefined, icons) : null;
        if (c && c.startsWith("solved-")) solved = true;
      }
      const r = s.rWritten !== null && Math.abs(s.r - s.rWritten) < 1e-3 ? s.rWritten : s.r;   // a rounding-level scale-up keeps the written intent
      out.push({ r, role, solved, el, si, seg: i, kind: "arc", arc: s, where: { element: el.index, subpath: si, segment: i, point: s.p1 } });
    });
  }
  return out;
}

export { nodes };
