// Area icon audit: the core model every check builds on. Plain Node ESM, no dependencies.
// README.md in this folder documents the model, the check contract and the finding format.
//
//   loadIcons({ only, include })   icon models from packages/icons/sources
//   parsePath(d)                    subpaths of solved segments (+ numbers as written)
//   nodes(subpath)                  joins with tangents and turn angles
//   sample(elementOrSubpath, step)  polylines
//   rasterize(icon, opts)           analytic coverage raster; inkBox, inkCentroid, inkArea, convexHull, hullArea, blur
//   median, mad, modifiedZ, histogram, cluster1d
//   finding({...})                  the one finding shape
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ICONS_ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const SOURCES = join(ICONS_ROOT, "sources");
export const REPO = join(ICONS_ROOT, "../..");
export const WEIGHT = 1.125;          // --area-weight-icon: keylines and gaps are judged at this weight
export const SOURCE_STROKE = 1.25;    // sources are authored at this stroke-width
export const KEYLINES = { square: [13, 13], circle: [14, 14], horizontal: [14, 11], vertical: [11, 14] };
export const SOLID_ROLES = ["solid", "fill"];
export const FILLED_ONLY_ROLES = ["gap", "fill", "stroke", "halo", "inset"];
const EPS = 1e-9;
const DEG = 180 / Math.PI;

// ---------------------------------------------------------------- vectors
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = v => Math.hypot(v[0], v[1]);
const unit = v => { const l = len(v); return l < 1e-12 ? [0, 0] : [v[0] / l, v[1] / l]; };
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
/** Signed angle from vector a to vector b in degrees, (−180, 180]. Positive = clockwise on screen (y down). */
export const signedAngle = (a, b) => Math.atan2(cross(a, b), dot(a, b)) * DEG;

// ---------------------------------------------------------------- segments
// One class for every segment type so checks can call the same methods. Fields are plain data
// (JSON-serialisable); methods live on the prototype.
// type: 'L' | 'A' | 'C' | 'Q'. cmd: the command letter as written (M never makes a segment; H, V, Z make 'L';
// S makes 'C'; T makes 'Q'; synthetic segments from circle/rect carry cmd 'circle' / 'rect').
export class Segment {
  constructor(fields) { Object.assign(this, fields); }
  /** Point at t ∈ [0, 1]. */
  pointAt(t) {
    const { p0, p1 } = this;
    if (this.type === "L") return [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
    if (this.type === "C") {
      const [a, b, c, d] = [p0, this.c1, this.c2, p1], u = 1 - t;
      return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
    }
    if (this.type === "Q") { const u = 1 - t, c = this.c1; return [0, 1].map(k => u * u * p0[k] + 2 * u * t * c[k] + t * t * p1[k]); }
    // A: parametric ellipse (rx, ry after scale-up, rotation phi)
    const th = this._th1 + this._dth * t, { rx, ry } = this, cp = Math.cos(this._phi), sp = Math.sin(this._phi);
    const ex = rx * Math.cos(th), ey = ry * Math.sin(th);
    return [this.centre[0] + ex * cp - ey * sp, this.centre[1] + ex * sp + ey * cp];
  }
  /** First derivative d/dt at t. */
  derivAt(t) {
    const { p0, p1 } = this;
    if (this.type === "L") return sub(p1, p0);
    if (this.type === "C") {
      const [a, b, c, d] = [p0, this.c1, this.c2, p1], u = 1 - t;
      return [0, 1].map(k => 3 * u * u * (b[k] - a[k]) + 6 * u * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k]));
    }
    if (this.type === "Q") { const c = this.c1; return [0, 1].map(k => 2 * (1 - t) * (c[k] - p0[k]) + 2 * t * (p1[k] - c[k])); }
    const th = this._th1 + this._dth * t, { rx, ry } = this, cp = Math.cos(this._phi), sp = Math.sin(this._phi);
    const ex = -rx * Math.sin(th) * this._dth, ey = ry * Math.cos(th) * this._dth;
    return [ex * cp - ey * sp, ex * sp + ey * cp];
  }
  /** Second derivative d²/dt² at t. */
  deriv2At(t) {
    const { p0, p1 } = this;
    if (this.type === "L") return [0, 0];
    if (this.type === "C") {
      const [a, b, c, d] = [p0, this.c1, this.c2, p1], u = 1 - t;
      return [0, 1].map(k => 6 * u * (c[k] - 2 * b[k] + a[k]) + 6 * t * (d[k] - 2 * c[k] + b[k]));
    }
    if (this.type === "Q") { const c = this.c1; return [0, 1].map(k => 2 * (p1[k] - 2 * c[k] + p0[k])); }
    const th = this._th1 + this._dth * t, { rx, ry } = this, cp = Math.cos(this._phi), sp = Math.sin(this._phi), w2 = this._dth * this._dth;
    const ex = -rx * Math.cos(th) * w2, ey = -ry * Math.sin(th) * w2;
    return [ex * cp - ey * sp, ex * sp + ey * cp];
  }
  /** Unit tangent at t (direction of travel). Falls back past coincident control points. [0,0] for a zero-length segment. */
  tangentAt(t) {
    let d = this.derivAt(t);
    if (len(d) > 1e-9) return unit(d);
    if (this.type === "C") {   // coincident handle: the next distinct control point gives the direction
      const pts = t < 0.5 ? [this.p0, this.c1, this.c2, this.p1] : [this.p1, this.c2, this.c1, this.p0];
      for (let k = 1; k < 4; k++) if (len(sub(pts[k], pts[0])) > 1e-9) return unit(t < 0.5 ? sub(pts[k], pts[0]) : sub(pts[0], pts[k]));
    }
    if (this.type === "Q") { const v = t < 0.5 ? sub(this.c1, this.p0) : sub(this.p1, this.c1); if (len(v) > 1e-9) return unit(v); return unit(sub(this.p1, this.p0)); }
    return unit(sub(this.p1, this.p0));
  }
  /** Signed curvature at t (1/units). Positive turns clockwise on screen (y down). Line 0, circular arc ±1/r. */
  curvatureAt(t) {
    if (this.type === "L") return 0;
    const d = this.derivAt(t), d2 = this.deriv2At(t), l = len(d);
    if (l < 1e-9) return 0;
    return cross(d, d2) / (l * l * l);
  }
  /** Arc length (exact for lines and circular arcs; 8 × 5-point Gauss–Legendre otherwise). */
  get length() {
    if (this._len !== undefined) return this._len;
    let L;
    if (this.type === "L") L = len(sub(this.p1, this.p0));
    else if (this.type === "A" && Math.abs(this.rx - this.ry) < EPS) L = this.rx * Math.abs(this._dth);
    else {
      const X = [-0.9061798459, -0.5384693101, 0, 0.5384693101, 0.9061798459], W = [0.2369268851, 0.4786286705, 0.5688888889, 0.4786286705, 0.2369268851];
      L = 0; const n = 8;
      for (let k = 0; k < n; k++) for (let j = 0; j < 5; j++) L += W[j] / 2 / n * len(this.derivAt((k + (X[j] + 1) / 2) / n));
    }
    Object.defineProperty(this, "_len", { value: L, enumerable: false, writable: true });
    return L;
  }
  /** Points along the segment about every `step` units, ends included. */
  sample(step = 0.05) {
    if (this.type === "L") return [this.p0, this.p1];
    const n = Math.max(2, Math.ceil(this.length / step));
    return Array.from({ length: n + 1 }, (_, k) => this.pointAt(k / n));
  }
  /** Exact centre-line bounding box [x0, y0, x1, y1]. */
  bbox() {
    const ts = [0, 1];
    if (this.type === "C") {   // roots of the derivative's quadratic, per axis
      for (const k of [0, 1]) {
        const a = -this.p0[k] + 3 * this.c1[k] - 3 * this.c2[k] + this.p1[k], b = 2 * (this.p0[k] - 2 * this.c1[k] + this.c2[k]), c = this.c1[k] - this.p0[k];
        if (Math.abs(a) < 1e-12) { if (Math.abs(b) > 1e-12) ts.push(-c / b); }
        else { const disc = b * b - 4 * a * c; if (disc >= 0) { const s = Math.sqrt(disc); ts.push((-b + s) / (2 * a), (-b - s) / (2 * a)); } }
      }
    } else if (this.type === "Q") {
      for (const k of [0, 1]) { const den = this.p0[k] - 2 * this.c1[k] + this.p1[k]; if (Math.abs(den) > 1e-12) ts.push((this.p0[k] - this.c1[k]) / den); }
    } else if (this.type === "A") {
      // extremes of the rotated ellipse: x' = 0 at tan θ = −ry sinφ / (rx cosφ); y' = 0 at tan θ = ry cosφ / (rx sinφ)
      const cp = Math.cos(this._phi), sp = Math.sin(this._phi);
      for (const base of [Math.atan2(-this.ry * sp, this.rx * cp), Math.atan2(this.ry * cp, this.rx * sp)])
        for (let m = -4; m <= 4; m++) { const t = (base + m * Math.PI - this._th1) / this._dth; if (t > 0 && t < 1) ts.push(t); }
    }
    const pts = ts.filter(t => t >= 0 && t <= 1).map(t => this.pointAt(t));
    return [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
  }
}

/** SVG 1.1 F.6.5 endpoint → centre conversion, with F.6.6 radius correction.
 *  Returns the solved fields of an 'A' segment (or null when the spec says to draw a line or nothing). */
export function solveArc(p0, rxW, ryW, rotDeg, largeArc, sweep, p1) {
  const phi = (rotDeg % 360) * Math.PI / 180, cp = Math.cos(phi), sp = Math.sin(phi);
  if (Math.abs(p0[0] - p1[0]) < EPS && Math.abs(p0[1] - p1[1]) < EPS) return { degenerate: "same-endpoints" };   // F.6.2: omitted
  let rx = Math.abs(rxW), ry = Math.abs(ryW);
  if (rx < EPS || ry < EPS) return { degenerate: "zero-radius" };                                                // F.6.2: a line
  const dx = (p0[0] - p1[0]) / 2, dy = (p0[1] - p1[1]) / 2;
  const x1p = cp * dx + sp * dy, y1p = -sp * dx + cp * dy;                                                       // F.6.5.1
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);                                              // F.6.6.2
  const scaled = lambda > 1 + 1e-12;
  if (lambda > 1) { const s = Math.sqrt(lambda); rx *= s; ry *= s; }                                             // F.6.6.3
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coef = (largeArc === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));                                // F.6.5.2
  const cxp = coef * rx * y1p / ry, cyp = -coef * ry * x1p / rx;
  const cx = cp * cxp - sp * cyp + (p0[0] + p1[0]) / 2, cy = sp * cxp + cp * cyp + (p0[1] + p1[1]) / 2;           // F.6.5.3
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const th1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);                                                     // F.6.5.5
  let dth = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);                       // F.6.5.6
  if (!sweep && dth > 0) dth -= 2 * Math.PI; else if (sweep && dth < 0) dth += 2 * Math.PI;
  const circular = Math.abs(rx - ry) < 1e-9, scaleUp = Math.sqrt(Math.max(1, lambda)) - 1;
  // r is the radius the drawing means: at rounding-level growth (a semicircle written to 3 decimals) the written one,
  // so ladder and radius checks read 2, not 2.0001; rx/ry stay the solved values the geometry is drawn from.
  const r = circular ? (scaleUp < 1e-3 ? Math.abs(rxW) : rx) : null;
  return {
    centre: [cx, cy], rx, ry, r, rWritten: circular ? Math.abs(rxW) : null, rxWritten: rxW, ryWritten: ryW,
    rotation: rotDeg, scaled, lambda, scaleUp, largeArc, sweep, circular,
    startAngle: th1 * DEG, endAngle: (th1 + dth) * DEG, delta: dth * DEG,
    _th1: th1, _dth: dth, _phi: phi,
  };
}
const hidden = (obj, keys) => { for (const k of keys) Object.defineProperty(obj, k, { value: obj[k], enumerable: false, writable: true }); return obj; };
const arcSegment = (p0, p1, solved, extra) => hidden(new Segment({ type: "A", p0, p1, ...solved, ...extra }), ["_th1", "_dth", "_phi"]);

// ---------------------------------------------------------------- path parsing
const NUM = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;
const decimalsOf = text => { const m = text.replace(/^[+-]/, "").match(/\.(\d*)/); return m ? m[1].length : 0; };
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** Parse a path's d into { subpaths, numbers }. Absolute and relative commands are both read.
 *  numbers: every numeric literal as written ({ text, value, decimals, kind, cmd, axis, subpath, segment, point }).
 *  kind: 'end' (an on-path point coordinate), 'control', 'radius', 'rotation', 'flag'. */
export function parsePath(d) {
  const toks = [];
  for (let i = 0; i < d.length;) {
    const ch = d[i];
    if (/[\s,]/.test(ch)) { i++; continue; }
    if (/[A-Za-z]/.test(ch)) { toks.push({ cmd: ch }); i++; continue; }
    NUM.lastIndex = i; const m = NUM.exec(d);
    if (!m) throw new Error(`path: cannot read "${d.slice(i, i + 12)}"`);
    toks.push({ text: m[0], value: Number(m[0]) }); i = NUM.lastIndex;
  }
  const subpaths = [], numbers = [];
  let P = [0, 0], start = [0, 0], cmd = null, prevCtrl = null, prevType = null, k = 0, cur = null, error = null;
  const take = () => { const t = toks[k++]; if (!t || t.cmd) throw new Error(`path: missing number after ${cmd}`); return t; };
  const rec = (t, kind, axis, point) => { const n = { text: t.text, value: t.value, decimals: decimalsOf(t.text), kind, cmd, axis, subpath: subpaths.length - 1, segment: cur ? cur.segments.length : null, point }; numbers.push(n); return n; };
  const newSub = p => { cur = { closed: false, segments: [], start: p }; subpaths.push(cur); };
  const push = seg => { cur.segments.push(seg); };
  while (k < toks.length) {
    if (toks[k].cmd) cmd = toks[k++].cmd;
    else if (!cmd) throw new Error("path: number before any command");
    const C = cmd.toUpperCase(), rel = cmd !== C;
    if (C === "Z") {
      if (cur) {
        if (len(sub(P, cur.start)) > 1e-9) push(new Segment({ type: "L", cmd: "Z", p0: P, p1: cur.start }));
        cur.closed = true; P = cur.start;
      }
      prevCtrl = null; prevType = "Z";
      // Z takes no numbers: numbers after it are an error, and renderers draw the path up to it (SVG 1.1 F.2 error
      // handling). Stop there and record it rather than loop or throw.
      if (k < toks.length && !toks[k].cmd) { error = `numbers after ${cmd} ("${toks[k].text}"): the rest of the path is not drawn`; break; }
      continue;
    }
    if (!(C in ARGS)) throw new Error(`path: unsupported command ${cmd}`);
    // A command after Z without M starts a new subpath at the current point (SVG 2 §9.3.3).
    if (C !== "M" && (!cur || prevType === "Z")) newSub(P);
    const o = rel ? P : [0, 0];
    if (C === "M") {
      const tx = take(), ty = take(); const p = [o[0] + tx.value, o[1] + ty.value];
      newSub(p); rec(tx, "end", "x", p); rec(ty, "end", "y", p);
      numbers.at(-1).segment = numbers.at(-2).segment = null;
      P = p; start = p; cmd = rel ? "l" : "L"; prevCtrl = null; prevType = "M";
      continue;
    }
    let seg, ctrl = null;
    if (C === "L" || C === "H" || C === "V") {
      let q;
      if (C === "L") { const tx = take(), ty = take(); q = [o[0] + tx.value, o[1] + ty.value]; rec(tx, "end", "x", q); rec(ty, "end", "y", q); }
      else if (C === "H") { const tx = take(); q = [(rel ? P[0] : 0) + tx.value, P[1]]; rec(tx, "end", "x", q); }
      else { const ty = take(); q = [P[0], (rel ? P[1] : 0) + ty.value]; rec(ty, "end", "y", q); }
      seg = new Segment({ type: "L", cmd: C, p0: P, p1: q });
    } else if (C === "C" || C === "S") {
      let c1;
      const ts = [];
      if (C === "C") { const a = take(), b = take(); c1 = [o[0] + a.value, o[1] + b.value]; ts.push([a, "x", c1], [b, "y", c1]); }
      else c1 = prevCtrl && prevType === "C" ? [2 * P[0] - prevCtrl[0], 2 * P[1] - prevCtrl[1]] : P;
      const a2 = take(), b2 = take(), a3 = take(), b3 = take();
      const c2 = [o[0] + a2.value, o[1] + b2.value], q = [o[0] + a3.value, o[1] + b3.value];
      for (const [t, ax, p] of ts) rec(t, "control", ax, p);
      rec(a2, "control", "x", c2); rec(b2, "control", "y", c2); rec(a3, "end", "x", q); rec(b3, "end", "y", q);
      seg = new Segment({ type: "C", cmd: C, p0: P, c1, c2, p1: q, reflected: C === "S" });
      ctrl = c2;
    } else if (C === "Q" || C === "T") {
      let c1;
      if (C === "Q") { const a = take(), b = take(); c1 = [o[0] + a.value, o[1] + b.value]; rec(a, "control", "x", c1); rec(b, "control", "y", c1); }
      else c1 = prevCtrl && prevType === "Q" ? [2 * P[0] - prevCtrl[0], 2 * P[1] - prevCtrl[1]] : P;
      const a3 = take(), b3 = take(); const q = [o[0] + a3.value, o[1] + b3.value];
      rec(a3, "end", "x", q); rec(b3, "end", "y", q);
      seg = new Segment({ type: "Q", cmd: C, p0: P, c1, p1: q, reflected: C === "T" });
      ctrl = c1;
    } else if (C === "A") {
      const trx = take(), try_ = take(), trot = take(), tl = take(), ts = take(), tx = take(), ty = take();
      const q = [o[0] + tx.value, o[1] + ty.value];
      rec(trx, "radius", "rx", q); rec(try_, "radius", "ry", q); rec(trot, "rotation", null, q); rec(tl, "flag", "large", q); rec(ts, "flag", "sweep", q);
      rec(tx, "end", "x", q); rec(ty, "end", "y", q);
      const s = solveArc(P, trx.value, try_.value, trot.value, tl.value ? 1 : 0, ts.value ? 1 : 0, q);
      seg = s.degenerate
        ? new Segment({ type: "L", cmd: "A", p0: P, p1: q, degenerate: s.degenerate, rxWritten: trx.value, ryWritten: try_.value })
        : arcSegment(P, q, s, { cmd: "A" });
    }
    push(seg); P = seg.p1; prevCtrl = ctrl; prevType = seg.type;
  }
  for (const sp of subpaths) sp.end = sp.segments.length ? sp.segments.at(-1).p1 : sp.start;
  return error ? { subpaths, numbers, error } : { subpaths, numbers };
}

// circle → 4 quarter arcs from the rightmost point, clockwise on screen (sweep 1); rect → lines + corner arcs,
// clockwise from the top edge's left end. Zero-length straights (rx = half the side) are left out.
function circleSubpath(cx, cy, r) {
  const at = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const segs = [0, 1, 2, 3].map(q => {
    const p0 = at(q * Math.PI / 2), p1 = at((q + 1) * Math.PI / 2);
    return arcSegment(p0, p1, { centre: [cx, cy], rx: r, ry: r, r, rWritten: r, rxWritten: r, ryWritten: r, rotation: 0, scaled: false, lambda: 0.5, scaleUp: 0, largeArc: 0, sweep: 1, circular: true,
      startAngle: q * 90, endAngle: (q + 1) * 90, delta: 90, _th1: q * Math.PI / 2, _dth: Math.PI / 2, _phi: 0 }, { cmd: "circle" });
  });
  return { closed: true, segments: segs, start: segs[0].p0, end: segs[0].p0 };
}
function rectSubpath(x, y, w, h, rxIn, ryIn) {
  // SVG 2 rx/ry auto rules: one given → both; clamp to half the side.
  let rx = rxIn ?? ryIn ?? 0, ry = ryIn ?? rxIn ?? 0;
  rx = Math.min(Math.max(rx, 0), w / 2); ry = Math.min(Math.max(ry, 0), h / 2);
  const segs = [], line = (p0, p1) => { if (len(sub(p1, p0)) > 1e-9) segs.push(new Segment({ type: "L", cmd: "rect", p0, p1 })); };
  const corner = (p0, p1, c, a0) => {
    const circular = Math.abs(rx - ry) < 1e-12;
    segs.push(arcSegment(p0, p1, { centre: c, rx, ry, r: circular ? rx : null, rWritten: circular ? rx : null, rxWritten: rx, ryWritten: ry, rotation: 0, scaled: false, lambda: 0.5, scaleUp: 0, largeArc: 0, sweep: 1, circular,
      startAngle: a0, endAngle: a0 + 90, delta: 90, _th1: a0 / DEG, _dth: Math.PI / 2, _phi: 0 }, { cmd: "rect" }));
  };
  const has = rx > 0 && ry > 0;
  if (!has) {
    line([x, y], [x + w, y]); line([x + w, y], [x + w, y + h]); line([x + w, y + h], [x, y + h]); line([x, y + h], [x, y]);
    return { closed: true, segments: segs, start: [x, y], end: [x, y] };
  }
  line([x + rx, y], [x + w - rx, y]); corner([x + w - rx, y], [x + w, y + ry], [x + w - rx, y + ry], -90);
  line([x + w, y + ry], [x + w, y + h - ry]); corner([x + w, y + h - ry], [x + w - rx, y + h], [x + w - rx, y + h - ry], 0);
  line([x + w - rx, y + h], [x + rx, y + h]); corner([x + rx, y + h], [x, y + h - ry], [x + rx, y + h - ry], 90);
  line([x, y + h - ry], [x, y + ry]); corner([x, y + ry], [x + rx, y], [x + rx, y + ry], 180);
  return { closed: true, segments: segs, start: [x + rx, y], end: [x + rx, y] };
}

// ---------------------------------------------------------------- joins
/** The joins of a subpath: one node per meeting of two consecutive non-degenerate segments (and the closing
 *  join of a closed subpath). turn: signed degrees from incoming to outgoing tangent (0 smooth, ±180 reversal;
 *  positive clockwise on screen). interior: the angle inside the corner, 180 − |turn| (180 = straight, as the
 *  lint's joinAngle). via: indices of zero-length segments skipped between them. */
export function nodes(subpath) {
  const segs = subpath.segments, live = segs.map((s, i) => [s, i]).filter(([s]) => s.length > 1e-9);
  const out = [];
  const pairs = [];
  for (let j = 0; j + 1 < live.length; j++) pairs.push([live[j], live[j + 1], false]);
  if (subpath.closed && live.length > 1) pairs.push([live.at(-1), live[0], true]);
  for (const [[a, ia], [b, ib], closing] of pairs) {
    const tin = a.tangentAt(1), tout = b.tangentAt(0), turn = signedAngle(tin, tout);
    const via = closing ? [...segs.keys()].filter(i => i > ia || i < ib) : [...segs.keys()].filter(i => i > ia && i < ib);
    out.push({
      point: b.p0, in: tin, out: tout, turn, angle: Math.abs(turn), interior: 180 - Math.abs(turn),
      from: ia, to: ib, closing, kinds: `${a.type}-${b.type}`, mismatch: len(sub(a.p1, b.p0)),
      curvatureIn: a.curvatureAt(1), curvatureOut: b.curvatureAt(0), via,
    });
  }
  return out;
}

// ---------------------------------------------------------------- sampling
/** Polyline points. A subpath → one array of [x, y]; an element → one array per subpath. Lines keep their
 *  two ends only when `step` is 0; otherwise every segment is sampled about every `step` units. */
export function sample(target, step = 0.05) {
  const one = sp => {
    const pts = [sp.start];
    for (const s of sp.segments) {
      if (s.type === "L" && step > 0) { const n = Math.max(1, Math.ceil(s.length / step)); for (let k = 1; k <= n; k++) pts.push(s.pointAt(k / n)); }
      else pts.push(...s.sample(step || 0.05).slice(1));
    }
    return pts;
  };
  if (target.segments) return one(target);
  return target.subpaths.map(one);
}

// ---------------------------------------------------------------- loading
const attrsOf = tag => Object.fromEntries([...tag.matchAll(/([A-Za-z:_-][\w:.-]*)="([^"]*)"/g)].map(m => [m[1], m[2]]));
let batchIndex = null;
function batches() {
  if (batchIndex) return batchIndex;
  batchIndex = new Map();
  const file = join(SOURCES, "batches.json");
  if (existsSync(file)) for (const b of JSON.parse(readFileSync(file, "utf8")).batches ?? [])
    for (const [name, status] of Object.entries(b.icons ?? {})) batchIndex.set(name, { id: b.id, title: b.title, status });
  return batchIndex;
}

function numberRecord(text, kind, axis, extra = {}) { return { text, value: Number(text), decimals: decimalsOf(text), kind, cmd: null, axis, subpath: 0, segment: null, ...extra }; }

/** One element model from its tag name and attribute string. */
export function elementModel(index, tag, a) {
  const stroked = !!a.stroke && a.stroke !== "none";
  const filled = !!a.fill && a.fill !== "none";
  const role = a["data-filled"] ?? null;
  const filledOnly = FILLED_ONLY_ROLES.includes(role);
  let subpaths, numbers, parseError = null;
  if (tag === "path") ({ subpaths, numbers, error: parseError = null } = parsePath(a.d ?? ""));
  else if (tag === "circle") {
    const [cx, cy, r] = [a.cx, a.cy, a.r].map(Number);
    subpaths = [circleSubpath(cx, cy, r)];
    numbers = [numberRecord(a.cx, "centre", "x"), numberRecord(a.cy, "centre", "y"), numberRecord(a.r, "radius", "r")];
  } else {
    const [x, y, w, h] = [a.x ?? "0", a.y ?? "0", a.width, a.height].map(Number);
    subpaths = [rectSubpath(x, y, w, h, a.rx !== undefined ? Number(a.rx) : undefined, a.ry !== undefined ? Number(a.ry) : undefined)];
    numbers = [["x", "end", "x"], ["y", "end", "y"], ["width", "size", "x"], ["height", "size", "y"], ["rx", "radius", "rx"], ["ry", "radius", "ry"]]
      .filter(([k]) => a[k] !== undefined).map(([k, kind, axis]) => numberRecord(a[k], kind, axis, { attr: k }));
  }
  const boxes = subpaths.flatMap(sp => sp.segments.length ? sp.segments.map(s => s.bbox()) : [[...sp.start, ...sp.start]]);
  const bbox = boxes.length ? [Math.min(...boxes.map(b => b[0])), Math.min(...boxes.map(b => b[1])), Math.max(...boxes.map(b => b[2])), Math.max(...boxes.map(b => b[3]))] : null;
  return {
    index, tag,
    paint: stroked && filled ? "both" : stroked ? "stroke" : filled ? "fill" : "none",
    role, filledOnly, inOutline: !filledOnly,
    solid: SOLID_ROLES.includes(role),
    dot: tag === "circle" && !stroked,
    part: a["data-part"] ?? null,
    shift: a["data-shift"] ? a["data-shift"].trim().split(/\s+/).map(Number) : null,
    halo: a["data-halo"] !== undefined,
    endsKeep: a["data-ends"] === "keep",
    clip: a["data-clip"] ? a["data-clip"].trim().split(/\s+/).map(Number) : null,
    fillRule: a["fill-rule"] ?? "nonzero",
    strokeWidth: stroked ? Number(a["stroke-width"] ?? 1) : 0,
    attrs: a, d: a.d ?? null, numbers, subpaths, bbox, parseError,
    twinOf: null,   // set by iconModel: the index of an earlier element with the same outline (see markTwins)
  };
}

// ---------------------------------------------------------------- repeated geometry
/** A path's d with every number re-serialised and separators normalised (absolute/relative is kept as written). */
export function normaliseD(d) {
  if (!d) return "";
  return d.replace(/[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g, m => ` ${String(Number(m))} `).replace(/[\s,]+/g, " ").replace(/ ?([A-Za-z]) ?/g, "$1").trim();
}
function polysOf(el, step) {
  return el.subpaths.map(sp => {
    const pts = [sp.start];
    for (const s of sp.segments) { const n = Math.max(1, Math.ceil(s.length / step)); for (let k = 1; k <= n; k++) pts.push(s.pointAt(k / n)); }
    return pts;
  });
}
const nearestOnPolys = (P, polys) => {
  let best = Infinity;
  for (const pts of polys) {
    if (pts.length === 1) { best = Math.min(best, Math.hypot(P[0] - pts[0][0], P[1] - pts[0][1])); continue; }
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
      let u = L2 > 0 ? ((P[0] - a[0]) * dx + (P[1] - a[1]) * dy) / L2 : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
      const e = Math.hypot(P[0] - a[0] - u * dx, P[1] - a[1] - u * dy); if (e < best) best = e;
    }
  }
  return best;
};
/** Symmetric Hausdorff distance between two elements' centre-lines (sampled every 0.05; start point and direction
 *  do not matter). Infinity when their boxes differ by more than `limit`. */
export function outlineDistance(a, b, limit = 0.25) {
  if (!a.bbox || !b.bbox || a.bbox.some((v, k) => Math.abs(v - b.bbox[k]) > limit)) return Infinity;
  const pa = polysOf(a, 0.05), pb = polysOf(b, 0.05);
  let d = 0;
  for (const pts of pa) for (const P of pts) { d = Math.max(d, nearestOnPolys(P, pb)); if (d > limit) return d; }
  for (const pts of pb) for (const P of pts) { d = Math.max(d, nearestOnPolys(P, pa)); if (d > limit) return d; }
  return d;
}
export const TWIN = 0.01, NEAR_TWIN = 0.1;
/** Mark repeated geometry on an icon's elements: el.twinOf = the index of the first earlier element with the same
 *  outline (the same d after normaliseD, or centre-lines within TWIN), el.twinDistance = how far apart they are
 *  (0 for an identical d). A line copy and a fill copy, or a mask repeating an outline, are twins whatever their paint
 *  or role. el.nearTwinOf / nearTwinDistance: the closest earlier element within TWIN–NEAR_TWIN, a copy that misses. */
export function markTwins(elements) {
  for (const el of elements) {
    el.twinOf = null; el.twinDistance = null; el.nearTwinOf = null; el.nearTwinDistance = null;
    if (!el.subpaths.some(sp => sp.segments.length)) continue;
    const nd = el.tag === "path" ? normaliseD(el.d) : null;
    let near = null;
    for (const o of elements) {
      if (o.index >= el.index) break;
      if (o.twinOf !== null) continue;   // compare with originals only
      if (nd !== null && o.tag === "path" && normaliseD(o.d) === nd) { el.twinOf = o.index; el.twinDistance = 0; break; }
      const d = outlineDistance(el, o, NEAR_TWIN);
      if (d <= TWIN) { el.twinOf = o.index; el.twinDistance = d; break; }
      if (d <= NEAR_TWIN && (!near || d < near.d)) near = { i: o.index, d };
    }
    if (el.twinOf === null && near) { el.nearTwinOf = near.i; el.nearTwinDistance = near.d; }
  }
  return elements;
}

/** Parse one SVG file's text into an icon model (no batch lookup). */
export function iconModel(name, file, text, kind = "source") {
  const root = attrsOf(text.match(/<svg\b[^>]*>/)[0]);
  const vb = (root.viewBox ?? "0 0 16 16").split(/[\s,]+/).map(Number);
  const elements = [];
  const unsupported = [...text.matchAll(/<(ellipse|line|polyline|polygon|g|use|text|image)\b/g)].map(m => m[1]);
  let i = 0;
  for (const [, tag, body] of text.matchAll(/<(path|circle|rect)\b([^>]*?)\/?>/g)) elements.push(elementModel(i++, tag, attrsOf(body)));
  markTwins(elements);
  const rotations = (root["data-rotations"] ?? "").split(/\s+/).filter(Boolean).map(spec => { const [n, op] = spec.split(":"); return { name: n, op }; });
  return {
    name, file, kind, attrs: root, grid: vb[2],
    keyline: root["data-keyline"] ?? null,
    angles: root["data-angles"] ?? "lattice",
    aliasOf: root["data-alias-of"] ?? null,
    rotations,
    flags: Object.fromEntries(["dot", "gap", "acute", "counter", "off", "floor", "source"].filter(k => root["data-" + k] !== undefined).map(k => [k, root["data-" + k]])),
    status: null, batch: null,
    lineGlyph: !elements.some(e => e.solid),
    unsupported,
    elements,
  };
}

/** Icon models from packages/icons/sources.
 *  only: names to keep. include: any of 'aliases', 'explore', 'cuts' (12/ and 10/), 'status'.
 *  The array carries .aliases ([{ name, of }], always recorded) and .skipped ([{ name, why }]). */
export function loadIcons({ only, include = [], dir = SOURCES } = {}) {
  const keep = only ? new Set(only) : null, inc = new Set(include);
  const out = [], aliases = [], skipped = [];
  const read = (sub, kind) => {
    const d = sub ? join(dir, sub) : dir;
    if (!existsSync(d)) return;
    for (const f of readdirSync(d).filter(f => f.endsWith(".svg")).sort()) {
      const name = f.replace(/\.svg$/, ""), file = join(d, f);
      if (keep && !keep.has(name)) continue;
      const icon = iconModel(name, file, readFileSync(file, "utf8"), kind);
      if (kind === "source" && icon.aliasOf) { aliases.push({ name, of: icon.aliasOf }); if (!inc.has("aliases")) { skipped.push({ name, why: `alias of ${icon.aliasOf}` }); continue; } }
      const b = batches().get(name);
      if (b) { icon.status = b.status; icon.batch = b.id; icon.batchTitle = b.title; }
      out.push(icon);
    }
  };
  read("", "source");
  if (inc.has("explore")) read("explore", "explore");
  if (inc.has("cuts")) { read("12", "cut12"); read("10", "cut10"); }
  if (inc.has("status")) read("status", "status");
  out.aliases = aliases; out.skipped = skipped;
  return out;
}

// ---------------------------------------------------------------- raster
// Coverage from signed distance: c = clamp(0.5 + (edge distance) × scale). Exact area coverage for a straight
// edge through the pixel at any angle within ~1/(scale²); round caps and joins come out of the distance field.
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
function flatten(sp, step) {
  const pts = [sp.start];
  for (const s of sp.segments) {
    if (s.type === "L") { pts.push(s.p1); continue; }
    const n = Math.max(2, Math.ceil(s.length / step));
    for (let k = 1; k <= n; k++) pts.push(s.pointAt(k / n));
  }
  return pts;
}
// Min distance from every pixel centre within `reach` of the polylines, into dist (Float32, ∞ elsewhere).
function distanceField(polys, W, H, scale, reach, dist) {
  for (const pts of polys) {
    if (pts.length < 2) continue;   // a lone moveto draws nothing (a zero-length segment does: a round dot)
    for (let k = 0; k + 1 < pts.length; k++) {
      const [x1, y1] = pts[k], [x2, y2] = pts[k + 1], dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
      const i0 = Math.max(0, Math.floor((Math.min(x1, x2) - reach) * scale)), i1 = Math.min(W - 1, Math.ceil((Math.max(x1, x2) + reach) * scale));
      const j0 = Math.max(0, Math.floor((Math.min(y1, y2) - reach) * scale)), j1 = Math.min(H - 1, Math.ceil((Math.max(y1, y2) + reach) * scale));
      for (let j = j0; j <= j1; j++) {
        const y = (j + 0.5) / scale;
        for (let i = i0; i <= i1; i++) {
          const x = (i + 0.5) / scale;
          let u = L2 > 0 ? ((x - x1) * dx + (y - y1) * dy) / L2 : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x1 - u * dx, ey = y - y1 - u * dy, e = Math.sqrt(ex * ex + ey * ey), m = j * W + i;
          if (e < dist[m]) dist[m] = e;
        }
      }
    }
  }
}
// Inside mask by scanline over the closed polygons (nonzero or evenodd), sampled at pixel centres.
function insideMask(polys, W, H, scale, rule) {
  const inside = new Uint8Array(W * H), edges = [];
  for (const pts of polys) for (let k = 0; k < pts.length; k++) {
    const a = pts[k], b = pts[(k + 1) % pts.length];
    if (a[1] !== b[1]) edges.push(a[1] < b[1] ? [a[0], a[1], b[0], b[1], 1] : [b[0], b[1], a[0], a[1], -1]);
  }
  for (let j = 0; j < H; j++) {
    const y = (j + 0.5) / scale, xs = [];
    for (const [x1, y1, x2, y2, w] of edges) if (y >= y1 && y < y2) xs.push([x1 + (x2 - x1) * (y - y1) / (y2 - y1), w]);
    xs.sort((a, b) => a[0] - b[0]);
    let wind = 0;
    for (let q = 0; q < xs.length; q++) {
      wind += xs[q][1];
      const on = rule === "evenodd" ? (q + 1) % 2 === 1 : wind !== 0;
      if (on && q + 1 < xs.length) {
        const i0 = Math.max(0, Math.ceil(xs[q][0] * scale - 0.5)), i1 = Math.min(W - 1, Math.ceil(xs[q + 1][0] * scale - 0.5) - 1);
        for (let i = i0; i <= i1; i++) inside[j * W + i] = 1;
      }
    }
  }
  return inside;
}
/** Coverage of one element: stroke at `width` (0 = no stroke), fill interior when `fill`. */
function elementCoverage(el, W, H, scale, { width = 0, fill = false, grow = 0 }) {
  const polys = el.subpaths.map(sp => flatten(sp, 0.05));
  const cov = new Float32Array(W * H);
  if (el.dot && fill && !width) {   // an exact disc, grown by `grow`
    const [cx, cy] = [Number(el.attrs.cx), Number(el.attrs.cy)], r = Number(el.attrs.r) + grow;
    const i0 = Math.max(0, Math.floor((cx - r - 1) * scale)), i1 = Math.min(W - 1, Math.ceil((cx + r + 1) * scale));
    const j0 = Math.max(0, Math.floor((cy - r - 1) * scale)), j1 = Math.min(H - 1, Math.ceil((cy + r + 1) * scale));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cov[j * W + i] = clamp01(0.5 + (r - Math.hypot((i + 0.5) / scale - cx, (j + 0.5) / scale - cy)) * scale);
    return cov;
  }
  const hw = width / 2, reach = Math.max(hw, 0) + 1.5 / scale;
  const dist = new Float32Array(W * H).fill(Infinity);
  distanceField(polys, W, H, scale, reach, dist);
  const inside = fill ? insideMask(polys, W, H, scale, el.fillRule) : null;
  for (let m = 0; m < W * H; m++) {
    let c = width ? clamp01(0.5 + (hw - dist[m]) * scale) : 0;
    if (inside) { const f = inside[m] ? clamp01(0.5 + dist[m] * scale) : clamp01(0.5 - dist[m] * scale); if (f > c) c = f; }
    cov[m] = c;
  }
  return cov;
}
const union = (a, b) => { for (let m = 0; m < a.length; m++) if (b[m] > a[m]) a[m] = b[m]; return a; };
const clipTo = (cov, box, W, H, scale) => { if (!box) return cov; const [x0, y0, x1, y1] = box; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) / scale, y = (j + 0.5) / scale; if (x < x0 || x > x1 || y < y0 || y > y1) cov[j * W + i] = 0; } return cov; };

/** Rasterise an icon analytically. variant 'outline': every element drawn in the outline, as written
 *  (strokes at `stroke`, fills filled). variant 'filled': an approximation of generate.mjs filledBody — line
 *  glyphs at 4/3 stroke with dots grown; icons with solids fill them, subtract knockout/inset/cut/gap (stroke)
 *  and hole/unstroked gap (fill) and halos (3×, an unstroked data-halo front 2×, front restored), then add plain
 *  strokes and filled-only 'stroke' lines (data-clip honoured). Not modelled: free-end retraction, cut
 *  extension, knockout run-outs, butt caps, data-shift, the slash-gap render shift.
 *  Returns { w, h, scale, units, data: Float32Array coverage 0..1 } (row-major, pixel (i, j) centred at ((i+.5)/scale, (j+.5)/scale)). */
export function rasterize(icon, { scale = 8, stroke = SOURCE_STROKE, variant = "outline" } = {}) {
  const units = icon.grid ?? 16, W = Math.round(units * scale), H = W;
  const out = new Float32Array(W * H);
  const draw = (el, opts) => union(out, clipTo(elementCoverage(el, W, H, scale, opts), opts.clip, W, H, scale));
  const asIs = (el, width = stroke, grow = 0) => ({ width: el.paint === "stroke" || el.paint === "both" ? width : 0, fill: el.paint === "fill" || el.paint === "both", grow });
  if (variant === "outline") {
    for (const el of icon.elements) if (el.inOutline) draw(el, asIs(el));
  } else if (variant === "filled") {
    const bold = stroke * 4 / 3;
    if (icon.lineGlyph) {
      for (const el of icon.elements) if ((el.inOutline && el.role !== "line") || el.role === "stroke") draw(el, { ...asIs(el, bold, (bold - stroke) / 2) });
    } else {
      const solid = new Float32Array(W * H), mask = new Float32Array(W * H), restore = new Float32Array(W * H);
      for (const el of icon.elements) if (el.solid) union(solid, elementCoverage(el, W, H, scale, { width: el.paint !== "fill" ? stroke : 0, fill: true }));
      for (const el of icon.elements) {
        if (el.solid && el.halo) {
          union(mask, elementCoverage(el, W, H, scale, { width: el.paint !== "fill" ? 3 * stroke : 2 * stroke }));
          union(restore, elementCoverage(el, W, H, scale, { width: el.paint !== "fill" ? stroke : 0, fill: true }));
        }
        if (el.role === "halo") union(mask, elementCoverage(el, W, H, scale, { width: 3 * stroke }));
      }
      for (let m = 0; m < mask.length; m++) mask[m] *= 1 - restore[m];
      for (const el of icon.elements) {
        if (["knockout", "inset"].includes(el.role)) union(mask, elementCoverage(el, W, H, scale, { width: stroke }));
        else if (el.role === "hole" || (el.role === "gap" && el.paint === "fill")) union(mask, elementCoverage(el, W, H, scale, { fill: true }));
        else if (el.role === "cut" || el.role === "gap") union(mask, elementCoverage(el, W, H, scale, { width: stroke }));
      }
      for (let m = 0; m < out.length; m++) out[m] = solid[m] * (1 - mask[m]);
      for (const el of icon.elements) if (!el.role) draw(el, asIs(el));
      for (const el of icon.elements) if (el.role === "stroke") draw(el, { ...asIs(el), clip: el.clip ? [el.clip[0], el.clip[1], el.clip[2], el.clip[3]] : null });
    }
  } else throw new Error(`rasterize: unknown variant ${variant}`);
  return { w: W, h: H, scale, units, stroke, variant, data: out };
}

/** Ink box [x0, y0, x1, y1] in units, edges placed to sub-pixel from the outermost row/column's coverage
 *  (exact for axis-aligned edges). null when empty. */
export function inkBox(r, threshold = 1e-3) {
  const { w, h, scale, data } = r, colMax = new Float32Array(w), rowMax = new Float32Array(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = data[j * w + i]; if (c > colMax[i]) colMax[i] = c; if (c > rowMax[j]) rowMax[j] = c; }
  const first = a => a.findIndex(c => c > threshold), last = a => { for (let k = a.length - 1; k >= 0; k--) if (a[k] > threshold) return k; return -1; };
  const i0 = first(colMax), i1 = last(colMax), j0 = first(rowMax), j1 = last(rowMax);
  if (i0 < 0) return null;
  // A left edge at e gives the outermost column i coverage c = clamp(i + 1 − e·scale), so e = (i + 1 − c) / scale;
  // c = 1 there means e = i / scale (the column before is empty). Right edges mirror it.
  const lo = (k, a) => (k + 1 - a[k]) / scale, hi = (k, a) => (k + a[k]) / scale;
  return [lo(i0, colMax), lo(j0, rowMax), hi(i1, colMax), hi(j1, rowMax)];
}
/** Coverage-weighted centroid [x, y] in units. */
export function inkCentroid(r) {
  const { w, h, scale, data } = r; let s = 0, sx = 0, sy = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = data[j * w + i]; if (c) { s += c; sx += c * (i + 0.5); sy += c * (j + 0.5); } }
  return s ? [sx / s / scale, sy / s / scale] : null;
}
/** Ink area in square units (Σ coverage / scale²). */
export function inkArea(r) { let s = 0; for (const c of r.data) s += c; return s / (r.scale * r.scale); }
/** Convex hull (in units) of the ink.
 *  method 'edge' (default): of sub-pixel edge points. The raster's coverage is ½ + signed distance × scale, so a
 *  partly covered pixel lies (c − ½)/scale inside the edge along the coverage gradient: its edge point is the pixel
 *  centre moved that far outward. A fully covered pixel beside an empty one (an edge exactly on the pixel line) gives
 *  the midpoint of the two centres. The hull of these points is the ink's hull to well under 0.01 (tests: a ring's
 *  hull within 0.2% of π R²), where 'corners' runs about perimeter × 0.64 / scale large.
 *  method 'corners': the corners of every pixel with coverage ≥ threshold, as generate.mjs opticalAudit builds it from
 *  row spans (biased large by the pixel squares; kept to compare with the lint). */
export function convexHull(r, threshold = 0.5, { method = "edge" } = {}) {
  const { w, h, scale, data } = r, pts = [];
  if (method === "corners") {
    for (let j = 0; j < h; j++) {
      let lo = -1, hi = -1;
      for (let i = 0; i < w; i++) if (data[j * w + i] >= threshold) { if (lo < 0) lo = i; hi = i; }
      if (lo >= 0) pts.push([lo / scale, j / scale], [(hi + 1) / scale, j / scale], [lo / scale, (j + 1) / scale], [(hi + 1) / scale, (j + 1) / scale]);
    }
    return hullOf(pts);
  }
  const c = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : data[j * w + i];
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const v = data[j * w + i], x = (i + 0.5) / scale, y = (j + 0.5) / scale;
      if (v <= 1e-6) continue;
      if (v < 1 - 1e-6) {
        let gx = c(i + 1, j) - c(i - 1, j), gy = c(i, j + 1) - c(i, j - 1);
        const g = Math.hypot(gx, gy);
        if (g < 1e-6) { if (v >= 0.5) pts.push([x, y]); continue; }
        gx /= g; gy /= g;
        const out = (v - 0.5) / scale;   // how far inside the edge the centre lies
        pts.push([x - gx * out, y - gy * out]);
      } else {
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (c(i + di, j + dj) <= 1e-6) pts.push([x + di / (2 * scale), y + dj / (2 * scale)]);
      }
    }
  }
  return hullOf(pts);
}
/** Monotone-chain convex hull of points. */
export function hullOf(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const hh = []; for (const q of list) { while (hh.length >= 2 && x(hh.at(-2), hh.at(-1), q) <= 0) hh.pop(); hh.push(q); } return hh; };
  return [...half(pts).slice(0, -1), ...half([...pts].reverse()).slice(0, -1)];
}
/** Polygon area (absolute, shoelace). */
export function hullArea(hull) { let a = 0; for (let k = 0; k < hull.length; k++) { const [x1, y1] = hull[k], [x2, y2] = hull[(k + 1) % hull.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a) / 2; }
/** Separable Gaussian blur; sigma in units. Returns a new raster of the same shape (edges clamp to zero). */
export function blur(r, sigma) {
  const { w, h, scale, data } = r, s = sigma * scale, rad = Math.ceil(3 * s), k = [];
  for (let q = -rad; q <= rad; q++) k.push(Math.exp(-q * q / (2 * s * s)));
  const sum = k.reduce((a, b) => a + b, 0); for (let q = 0; q < k.length; q++) k[q] /= sum;
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = 0; for (let q = -rad; q <= rad; q++) { const a = i + q; if (a >= 0 && a < w) v += data[j * w + a] * k[q + rad]; } tmp[j * w + i] = v; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = 0; for (let q = -rad; q <= rad; q++) { const b = j + q; if (b >= 0 && b < h) v += tmp[b * w + i] * k[q + rad]; } out[j * w + i] = v; }
  return { ...r, data: out, blurred: sigma };
}

// ---------------------------------------------------------------- stats
export function median(values) {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b), n = v.length;
  if (!n) return NaN; return n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2;
}
/** Median absolute deviation (unscaled). */
export function mad(values, med = median(values)) { return median(values.map(x => Math.abs(x - med))); }
/** Iglewicz–Hoaglin modified z: 0.6745 (x − median) / MAD. MAD 0 → 0 when x = median, ±Infinity otherwise. */
export function modifiedZ(x, med, madValue) {
  if (madValue === 0) return x === med ? 0 : (x > med ? Infinity : -Infinity);
  return 0.6745 * (x - med) / madValue;
}
/** Histogram with fixed-width bins: [{ lo, hi, count }]. bin: width (default: (max − min) / 20). */
export function histogram(values, { bin, min, max } = {}) {
  const v = values.filter(Number.isFinite); if (!v.length) return [];
  const lo = min ?? Math.min(...v), hiV = max ?? Math.max(...v), width = bin ?? ((hiV - lo) / 20 || 1);
  const n = Math.max(1, Math.floor((hiV - lo) / width) + 1), bins = Array.from({ length: n }, (_, k) => ({ lo: lo + k * width, hi: lo + (k + 1) * width, count: 0 }));
  for (const x of v) { if (x < lo || x > hiV) continue; bins[Math.min(n - 1, Math.floor((x - lo) / width + 1e-9))].count++; }
  return bins;
}
/** 1-D clustering: sort, split where consecutive values differ by more than eps.
 *  [{ centre (median), mean, min, max, count, values }] sorted by value. */
export function cluster1d(values, eps) {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b), out = [];
  for (const x of v) { const c = out.at(-1); if (c && x - c.max <= eps) { c.values.push(x); c.max = x; } else out.push({ min: x, max: x, values: [x] }); }
  return out.map(c => ({ centre: median(c.values), mean: c.values.reduce((a, b) => a + b, 0) / c.values.length, min: c.min, max: c.max, count: c.values.length, values: c.values }));
}

// ---------------------------------------------------------------- grids
/** The finest of 1/2, 1/4, 1/8, 1/16 that v lies on (as written: exact binary fractions), or null. */
export function gridOf(v) { for (const step of [0.5, 0.25, 0.125, 0.0625]) if (Math.abs(v / step - Math.round(v / step)) < 1e-9) return step; return null; }
export const snap = (v, step) => Math.round(v / step) * step;

// ---------------------------------------------------------------- findings
const SEVERITIES = ["error", "warn", "info"];
/** The one finding shape. where: { element, subpath, segment, point } (indices 0-based; point [x, y]). */
export function finding({ icon, check, severity = "warn", message, value = null, expected = null, where = null, fix = null, data = null }) {
  if (!SEVERITIES.includes(severity)) throw new Error(`finding: severity must be ${SEVERITIES.join(" | ")}`);
  if (!check || !message) throw new Error("finding: check and message are required");
  const name = typeof icon === "string" ? icon : icon?.name ?? null;
  const f = { icon: name, check, severity, message, value, expected };
  if (where) f.where = { element: where.element ?? null, subpath: where.subpath ?? null, segment: where.segment ?? null, point: where.point ?? null };
  if (fix) f.fix = fix;
  if (data) f.data = data;
  return f;
}
export const round = (v, p = 4) => Number.isFinite(v) ? Math.round(v * 10 ** p) / 10 ** p : v;
