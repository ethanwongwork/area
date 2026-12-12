// Coordinate ladder: every number as written, classed by the grid it lies on or by the construction that
// explains it. Report only (warn = a near miss that should snap; info = everything else).
//
// Classes (one per number; flags and arc rotations are not classed):
//   grid-1/2, grid-1/4, grid-1/8, grid-1/16  the finest grid the written value lies on (integers are grid-1/2)
//   solved-tangent      an end point where an arc meets its neighbour tangentially (a fillet's tangent point), or a
//                       radius whose arc is tangent to a neighbour (the radius is set by the tangency and the ends)
//   solved-arc-angle    an end on a circle about a gridded centre (r or r² on the 1/16 grid, or a √2/2 multiple) at a
//                       multiple of 15°, drawn or not (45° arc ends, 30° spokes, rays, gear teeth, asterisk arms), or a
//                       gridded point turned a multiple of 15° about such a centre (a gear's teeth, a radial copy)
//   solved-ellipse      an end on a drawn ellipse (gridded centre and radii) at a parametric multiple of 15°
//   solved-intersection an end on two constructed loci: its other coordinate on the grid, a 45° lattice line, a line
//                       of nice slope (15° multiples, 1:2, 1:3…) from a gridded point, a gridded circle, another drawn
//                       stroke's centre-line (any circle or line of the icon: circle–circle and line–arc meetings), a
//                       documented clearance from another shape (2.25 / 2.3 / 2.5 / 3 between centre-lines; 0.5625 or
//                       1.6875 to an ink edge), or the same family part's scaled copy
//   solved-sqrt2        a radius that is a 1/4-grid multiple of √2/2 (a diagonal distance)
//   solved-chord        an arc radius set by its chord: a semicircle written as chord/2 (rounded either way) or any arc
//                       SVG scales to its chord
//   solved-root         an arc radius about a gridded centre through a gridded end (r² on the grid: folder-sync 2.3585)
//   solved-clearance    an arc radius that is a documented clearance about another shape's end or centre (a cut round
//                       a mark: the 2.3 cut, the lock's r 1 + 2.3)
//   solved-scaled       a number of a subpath that is a uniformly scaled copy of another icon's gridded part (play's
//                       triangle ×0.769, the drop ×0.3, star ×0.36)
//   solved-rotated      (free and radial icons) an end on the 1/8 grid of a turned frame along one of the icon's slanted
//                       lines, measured from a gridded point of the icon or from three of its points (a leaning book,
//                       a board hinged at 1 : 3, a 45° tool)
//   solved-radial       (free and radial icons) an end of an n-fold symmetric subpath (5–8): a turned copy (gear, star)
//   on-circle           an end on a gridded circle at a free angle (dashes round a ring): one locus only
//   run-out             a filled-only cut or gap's free end beyond the 1.5–14.5 drawing area: its place along the line is free
//   hidden              a vertex of a filled-only mask inside another filled-only stroke's ink (it never shows)
//   freeform            Bézier control points, and end points of Bézier segments not otherwise solved
//   near-miss (warn)    none of the above, within 0.03 of a 1/8-grid value, and snapping it keeps every smooth join smooth
//   unclassified        none of the above, or a near miss whose snap would kink a smooth join; cannot tell solved from
//                       hand-picked
// Tolerances follow the written precision: a value written with d ≥ 2 decimals may be off its exact value by
// 0.5·10^−d (10^−d when a radius is rounded down on purpose so SVG draws the exact semicircle), so geometric tests
// allow that rounding (×√2 for a point, ×4 for a solved centre). A value with 1 decimal is picked and tested exactly.
import { finding, gridOf, snap } from "../core.mjs";
import { CLEAR, EDGE, centreSwing, distTo, gridded, on, scaledCopy, segmentsOf, symmetricSubpath } from "./_construct.mjs";

const NEAR = 0.03, R2 = Math.SQRT1_2, DEG = 180 / Math.PI;
const GRID_NAME = { 0.5: "grid-1/2", 0.25: "grid-1/4", 0.125: "grid-1/8", 0.0625: "grid-1/16" };
export const CLASSES = ["grid-1/2", "grid-1/4", "grid-1/8", "grid-1/16", "solved-tangent", "solved-arc-angle", "solved-ellipse", "solved-intersection", "solved-sqrt2", "solved-chord", "solved-root", "solved-clearance", "solved-scaled", "solved-rotated", "solved-radial", "on-circle", "run-out", "hidden", "freeform", "near-miss", "unclassified"];
const SOLVED = new Set(CLASSES.filter(c => c.startsWith("solved-")));
const onStep = (v, step, tol) => Math.abs(v - snap(v, step)) <= tol;
// A value written to 1 decimal is picked (4.6, 2.4, the shield's 0.6): it means what it says, so its geometry is
// tested exactly. 2+ decimals may be computed values whose rounding the tests allow.
const rounding = d => d >= 2 ? 0.5 * 10 ** -d + 1e-9 : 1e-7;
const sqrt2Radius = (r, tol) => { const b = r / R2; return r > 0 && !onStep(r, 0.0625, 1e-9) && onStep(b, 0.25, tol / R2); };
const rootOnGrid = (r, tol) => r > 0 && (onStep(r, 0.0625, tol) || onStep(r * r, 0.0625, 2 * r * tol + 1e-9) || sqrt2Radius(r, tol));
const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const live = s => s && s.length > 1e-9;
// nice directions: multiples of 15°, and the small-integer slopes (1:2, 1:3, 2:3, 1:4, 3:4) in every quadrant
const NICE = (() => { const a = []; for (let k = 0; k < 12; k++) a.push(k * 15); for (const [p, q] of [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]) for (const t of [Math.atan2(p, q), Math.atan2(q, p)]) for (const s of [0, 90]) a.push((t * DEG + s) % 180); return a; })();
const niceDir = (v, tolDeg) => { let a = Math.atan2(v[1], v[0]) * DEG; a = ((a % 180) + 180) % 180; return NICE.some(n => Math.min(Math.abs(a - n), 180 - Math.abs(a - n)) <= tolDeg); };

// The segments meeting at a number's point: [incoming, outgoing] (either may be null).
function around(el, n) {
  const sp = el.subpaths[n.subpath]; if (!sp || n.subpath === null || n.subpath === undefined) return [null, null];
  const segs = sp.segments, closesAtStart = s => s && Math.hypot(s.p1[0] - sp.start[0], s.p1[1] - sp.start[1]) < 1e-9;
  if (n.segment === null) return [sp.closed && closesAtStart(segs.at(-1)) ? segs.at(-1) : null, segs[0] ?? null];
  const inc = segs[n.segment] ?? null;
  const out = segs[n.segment + 1] ?? (sp.closed && n.segment === segs.length - 1 ? segs[0] : null);
  return [inc, out];
}

/** The arc's circle snapped to the grid when it is meant gridded: the centre within 0.03 of the 1/16 grid and both ends
 *  on the snapped circle (a near-semicircle's solved centre swings with its rounded ends, so the ends decide). */
function gridCircle(s) {
  if (s.type !== "A" || !s.circular) return null;
  const c = s.centre.map(v => snap(v, 0.0625));
  if (dd(c, s.centre) > Math.min(0.03, centreSwing(s) + 0.002)) return null;
  const r0 = (dd(c, s.p0) + dd(c, s.p1)) / 2;
  if (Math.abs(dd(c, s.p0) - r0) > 0.0015 || Math.abs(dd(c, s.p1) - r0) > 0.0015 || !rootOnGrid(r0, 0.0015)) return null;
  return { c, r: onStep(r0, 0.0625, 0.0015) ? snap(r0, 0.0625) : r0 };
}

/** Gridded circles of the icon (drawn arcs and circles whose centre is on the 1/16 grid and whose radius, or its square,
 *  is on it), and the candidate centres for undrawn ones (8,8 and every gridded centre). */
function circlesOf(icon) {
  const out = [], centres = [[8, 8]];
  for (const el of icon.elements) for (const sp of el.subpaths) for (const s of sp.segments) {
    if (s.type !== "A" || !s.circular) continue;
    const c0 = s.centre.map(v => snap(v, 0.0625));
    if (dd(c0, s.centre) <= 0.004 && !centres.some(o => o[0] === c0[0] && o[1] === c0[1])) centres.push(c0);
    const g = gridCircle(s); if (!g) continue;
    if (!centres.some(o => o[0] === g.c[0] && o[1] === g.c[1])) centres.push(g.c);
    if (!out.some(o => o.c[0] === g.c[0] && o.c[1] === g.c[1] && Math.abs(o.r - g.r) < 1e-9)) out.push(g);
  }
  return { circles: out, centres };
}

/** What the last classify() found (loci names, clearance hits): for tests and --why debugging. */
export const why = { loci: [], hits: [] };

/** The point's construction, or null. tolP: the point's rounding (×√2). */
function classifyPoint(icon, el, n, tolP, info, icons, { skipTangent = false } = {}) {
  const P = n.point, [inc, out] = around(el, n), adjacent = new Set([inc, out].filter(Boolean));
  why.loci = []; why.hits = [];
  // a filled-only cut or gap's free end beyond the drawing area: a run-out, its place along the line is free
  const sp0 = el.subpaths?.[n.subpath];
  if (el.filledOnly && ["gap", "cut"].includes(el.role) && sp0 && !sp0.closed && (n.segment === null || n.segment === sp0.segments.length - 1) && P.some(v => v < 1.5 || v > 14.5)) return "run-out";
  // a vertex of a filled-only mask hidden inside another filled-only stroke's ink
  if (el.filledOnly && el.paint === "fill") for (const { el: o, s } of segmentsOf(icon)) if (o !== el && o.filledOnly && (o.paint === "stroke" || o.paint === "both") && distTo(P, s).d < 0.5625 - 0.01) return "hidden";
  // tangent: an arc on either side and a smooth turn
  if (!skipTangent && live(inc) && live(out) && (inc.type === "A" || out.type === "A")) {
    const a = inc.tangentAt(1), b = out.tangentAt(0);
    const turn = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) * DEG;
    const r = Math.min(...[inc, out].filter(s => s.type === "A").map(s => Math.min(s.rx, s.ry)));
    if (turn <= Math.atan(4 * tolP / r) * DEG + 0.01) return "solved-tangent";
  }
  // on a circle about a candidate centre at a multiple of 15° (drawn or not), or a gridded point turned 15k° about it
  for (const c of info.centres) {
    const v = [P[0] - c[0], P[1] - c[1]], r = Math.hypot(...v);
    if (r < 0.5) continue;
    if (rootOnGrid(r, 2 * tolP)) {
      const ang = Math.atan2(v[1], v[0]), k = Math.round(ang / (Math.PI / 12)) * Math.PI / 12;
      // (axis angles need a gridded r, which leaves P on the grid: a root radius there would explain anything)
      if (Math.abs(Math.sin(2 * k)) > 1e-6 && Math.hypot(c[0] + r * Math.cos(k) - P[0], c[1] + r * Math.sin(k) - P[1]) <= 2 * tolP) return "solved-arc-angle";
    }
    if (icon.angles === "lattice" || !icon.angles) continue;   // radial copies: radial and free icons only (gears, snowflakes)
    for (const m of [2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22]) {   // 30°, 45°, 60° multiples (quarter turns keep the grid)
      const t = -m * Math.PI / 12, q = [c[0] + v[0] * Math.cos(t) - v[1] * Math.sin(t), c[1] + v[0] * Math.sin(t) + v[1] * Math.cos(t)];
      if (gridded(q, 2 * tolP, 0.125) && !gridded(P, 2 * tolP, 0.0625)) return "solved-arc-angle";
    }
  }
  // a rotated construction (free and radial icons): P sits on the 1/8 grid of a turned frame whose axis is one of the
  // icon's own slanted lines, measured from a gridded point of the icon or from three of its points at once
  if (icon.angles === "free" || icon.angles === "radial") {
    const dirs = [], pts = [];
    for (const { s } of segmentsOf(icon)) if (s.type === "L" && s.length > 0.5) { const l = s.length, d = [(s.p1[0] - s.p0[0]) / l, (s.p1[1] - s.p0[1]) / l]; if (Math.abs(d[0]) > 1e-3 && Math.abs(d[1]) > 1e-3 && !dirs.some(o => Math.abs(o[0] * d[1] - o[1] * d[0]) < 1e-4)) dirs.push(d); }
    for (const o of icon.elements) for (const sp of o.subpaths ?? []) { pts.push(sp.start); for (const s of sp.segments) { pts.push(s.p1); if (s.type === "A" && s.circular) pts.push(s.centre); } }
    for (const d of dirs) {
      let n3 = 0;
      for (const O of pts) {
        const v = [P[0] - O[0], P[1] - O[1]], a = v[0] * d[0] + v[1] * d[1], b = -v[0] * d[1] + v[1] * d[0];
        if (Math.hypot(a, b) < 0.3 || !on(a, 0.125, 3 * tolP) || !on(b, 0.125, 3 * tolP)) continue;
        if (gridded(O)) return "solved-rotated";
        if (++n3 >= 3) return "solved-rotated";
      }
    }
  }
  // n-fold symmetric drawings (a gear's teeth, a star): every point is a turned copy of the first tooth or point
  if (sp0 && symmetricSubpath(sp0, 0.003) && icon.angles !== "lattice") return "solved-radial";
  // a drawn ellipse at a parametric multiple of 15°
  for (const { s } of segmentsOf(icon)) {
    if (s.type !== "A" || s.circular || !gridded(s.centre, 4 * tolP) || !on(s.rx, 0.0625, 1e-6) || !on(s.ry, 0.0625, 1e-6)) continue;
    const phi = -(s.rotation ?? 0) / DEG, x = P[0] - s.centre[0], y = P[1] - s.centre[1];
    const u = (x * Math.cos(phi) - y * Math.sin(phi)) / s.rx, w = (x * Math.sin(phi) + y * Math.cos(phi)) / s.ry;
    if (Math.abs(Math.hypot(u, w) - 1) > 4 * tolP / Math.min(s.rx, s.ry)) continue;
    const th = Math.atan2(w, u), k = Math.round(th / (Math.PI / 12)) * Math.PI / 12;
    if (Math.abs(th - k) * Math.max(s.rx, s.ry) <= 3 * tolP) return "solved-ellipse";
  }
  // two loci: independent lines or circles through P (the same line found twice, as the grid, a drawn edge and its own
  // segment, counts once)
  const loci = [];
  const line = (name, v) => { const l = Math.hypot(v[0], v[1]); loci.push({ name, kind: "line", u: [v[0] / l, v[1] / l] }); };
  const circle = (name, c, r) => loci.push({ name, kind: "circle", c, r });
  const other = n.axis === "x" ? P[1] : P[0];
  if (onStep(other, 0.0625, 1e-9)) line("grid", n.axis === "x" ? [1, 0] : [0, 1]);
  if (onStep(P[0] - P[1], 0.25, 2 * tolP)) line("lattice", [1, 1]);
  if (onStep(P[0] + P[1], 0.25, 2 * tolP)) line("lattice", [1, -1]);
  for (const s of adjacent) {
    if (s.type === "L" && live(s)) {
      const far = dd(s.p0, P) < 1e-9 ? s.p1 : s.p0, v = [far[0] - P[0], far[1] - P[1]];
      if (gridded(far) && niceDir(v, Math.atan(2 * tolP / Math.hypot(...v)) * DEG + 0.01)) line("nice line", v);
    }
    const g = gridCircle(s); if (g) circle("gridded arc", g.c, g.r);
  }
  const tolC = 2 * tolP + 2e-4;
  const through = [];   // tangents at P of every stroke passing through it: [{ arc, u }]
  if (live(inc)) through.push({ arc: inc.type === "A" && inc.circular, u: inc.tangentAt(1), s: inc });
  if (live(out)) through.push({ arc: out.type === "A" && out.circular, u: out.tangentAt(0), s: out });
  for (const { el: o, si, s } of segmentsOf(icon)) {
    if (adjacent.has(s) || (n.kind === "centre" && o === el)) continue;
    let { d, t } = distTo(P, s);
    if (s.type === "L" && d > 2 * tolP) {   // a line's extension up to 1 unit past its ends: a collinear continuation
      const v = [s.p1[0] - s.p0[0], s.p1[1] - s.p0[1]], L = Math.hypot(...v), u = ((P[0] - s.p0[0]) * v[0] + (P[1] - s.p0[1]) * v[1]) / (L * L);
      if (u > -1 / L && u < 1 + 1 / L) { const ld = Math.abs((P[0] - s.p0[0]) * v[1] - (P[1] - s.p0[1]) * v[0]) / L; if (ld <= 2 * tolP) d = ld; }
    }
    if (d <= 2 * tolP) {
      if (s.type === "L") line("drawn", [s.p1[0] - s.p0[0], s.p1[1] - s.p0[1]]);
      else if (s.type === "A" && s.circular) circle("drawn", s.centre, s.rx);
      else loci.push({ name: "drawn", kind: "curve", s });
      through.push({ arc: s.type === "A" && s.circular, u: s.tangentAt(Math.max(0, Math.min(1, t ?? 0))), s });
      continue;
    }
    if (o === el && si === n.subpath) continue;   // clearances are measured to other shapes
    const stroked = o.paint === "stroke" || o.paint === "both";
    const hit = (stroked ? CLEAR : []).concat(EDGE).find(c => Math.abs(d - c) <= tolC);
    if (hit !== undefined) { loci.push({ name: "clearance", kind: "offset", key: `${o.index}:${si}:${hit}` }); why.hits.push({ element: o.index, subpath: si, c: hit, d }); }
  }
  const same = (a, b) => a.kind === b.kind && (a.kind === "line" ? Math.abs(a.u[0] * b.u[1] - a.u[1] * b.u[0]) < 2e-3
    : a.kind === "circle" ? dd(a.c, b.c) < 4e-3 && Math.abs(a.r - b.r) < 4e-3 : a.kind === "offset" ? a.key === b.key : a.s === b.s);
  const distinct = loci.filter((l, i) => !loci.slice(0, i).some(m => same(l, m)));
  why.loci = distinct.map(l => l.name);
  // a line leaving a circle tangentially at P (a gap's run-out off a fold's top, a fillet's tangent point on another stroke)
  if (!skipTangent) for (const a of through) if (a.arc) for (const b of through) if (b.s !== a.s && b.s.type === "L" && Math.abs(a.u[0] * b.u[1] - a.u[1] * b.u[0]) < Math.sin((Math.atan(4 * tolP / a.s.rx) * DEG + 0.02) / DEG)) return "solved-tangent";
  if (distinct.length >= 2) return "solved-intersection";
  if (loci.some(l => l.name === "gridded arc") || info.circles.some(({ c, r }) => Math.abs(Math.hypot(P[0] - c[0], P[1] - c[1]) - r) <= 2 * tolP)) return "on-circle";
  if (scaledCopy(icon, el, n.subpath, icons)) return "solved-scaled";
  if ((inc && (inc.type === "C" || inc.type === "Q")) || (out && (out.type === "C" || out.type === "Q"))) return "freeform";
  return null;
}

/** A radius number's construction, or null. */
function classifyRadius(icon, el, n, icons, info) {
  const r = Math.abs(n.value), tol = n.decimals >= 2 ? 10 ** -n.decimals + 1e-9 : 1e-7;
  if (sqrt2Radius(r, tol)) return "solved-sqrt2";
  const sp = el.subpaths?.[n.subpath], seg = sp?.segments[n.segment];
  if (!seg || seg.type !== "A") return scaledCopy(icon, el, n.subpath ?? 0, icons) ? "solved-scaled" : null;
  if (seg.scaled) return "solved-chord";
  const chord = dd(seg.p0, seg.p1);
  if (Math.abs(r - chord / 2) <= tol && Math.abs(Math.abs(seg.delta) - 180) < 1) return "solved-chord";
  if (seg.circular && gridded(seg.centre, 0.002) && (gridded(seg.p0, 1e-6) || gridded(seg.p1, 1e-6))) return "solved-root";
  // tangent to a neighbour at one end or both, with an end fixed by the grid or by another construction: the tangency and
  // that end set the radius. A fillet between two lines is tangent at both ends too, but its radius is free (both ends
  // are only tangent points), so it is not solved. A copy of such an arc (the same circle elsewhere) is solved with it.
  for (const { el: oe, si, k, s } of [{ el, si: n.subpath, k: n.segment, s: seg }, ...segmentsOf(icon).filter(x => x.s !== seg && x.s.type === "A" && x.s.circular && seg.circular && dd(x.s.centre, seg.centre) < 2e-3 && Math.abs(x.s.r - seg.r) < 2e-3)])
    if (tangentFixed(icon, oe, si, k, s, tol, info, icons)) return "solved-tangent";
  // a clearance round another shape's end or centre
  if (seg.circular) for (const { el: o, s } of segmentsOf(icon)) {
    if (o === el) continue;
    const anchors = [[s.p0, 0], [s.p1, 0]]; if (s.type === "A" && s.circular) anchors.push([s.centre, s.r]);
    for (const [a, ra] of anchors) if (dd(a, seg.centre) <= 0.005 && CLEAR.concat(EDGE).some(c => Math.abs(seg.r - ra - c) <= 0.002)) return "solved-clearance";
  }
  if (scaledCopy(icon, el, n.subpath, icons)) return "solved-scaled";
  return null;
}

// An arc's radius is set by its constraints when they leave no freedom: both ends fixed and one tangency (hammer's back:
// tangent to the face at 10.5, 4.5 and through 5, 3), or one end fixed and both ends tangent (brain's folds, bug's legs).
// A fixed end is on the grid or solved by something other than this tangency; an open end counts as tangent when it
// leaves along an axis or a 45° diagonal (an implicit grid line). A fillet between two lines (both ends only tangent
// points) keeps a free radius: not solved.
function tangentFixed(icon, el, si, k, seg, tol, info, icons) {
  const sp = el.subpaths[si], segs = sp.segments, m = segs.length;
  const prev = segs[k - 1] ?? (sp.closed ? segs[m - 1] : null), next = segs[k + 1] ?? (sp.closed ? segs[0] : null);
  const tan = (a, b) => { const x = a.tangentAt(1), y = b.tangentAt(0); return Math.abs(Math.atan2(x[0] * y[1] - x[1] * y[0], x[0] * y[0] + x[1] * y[1])) * DEG; };
  const other = s => live(s) && !(s.type === "A" && s.circular && seg.circular && dd(s.centre, seg.centre) < 1e-3 && Math.abs(s.r - seg.r) < 1e-3);
  const tTol = Math.atan(4 * tol / Math.max(seg.rx, 0.1)) * DEG + 0.05;
  const axisDir = u => [0, 45, 90, 135].some(a => { const d = ((Math.atan2(u[1], u[0]) * DEG % 180) + 180) % 180; return Math.min(Math.abs(d - a), 180 - Math.abs(d - a)) <= tTol; });
  const t0 = prev ? other(prev) && tan(prev, seg) <= tTol : axisDir(seg.tangentAt(0));
  const t1 = next ? other(next) && tan(seg, next) <= tTol : axisDir(seg.tangentAt(1));
  const tangents = (t0 ? 1 : 0) + (t1 ? 1 : 0);
  if (!tangents) return false;
  const fixed = (q, segment) => {
    if (gridded(q)) return true;
    const dec = 3, tolP = rounding(dec) * Math.SQRT2;
    return [0, 1].every(ax => {
      if (onStep(q[ax], 0.0625, 1e-9)) return true;
      const c = classifyPoint(icon, el, { kind: "end", point: q, axis: ax ? "y" : "x", subpath: si, segment, decimals: dec }, tolP, info, icons, { skipTangent: true });
      return c && c.startsWith("solved-") && c !== "solved-scaled";
    });
  };
  const fixedEnds = (fixed(seg.p0, k === 0 ? null : k - 1) ? 1 : 0) + (fixed(seg.p1, k) ? 1 : 0);
  return (fixedEnds >= 2 && tangents >= 1) || (fixedEnds >= 1 && tangents >= 2);
}

/** Would snapping this end coordinate to `to` kink a join that is smooth now? */
function snapKinks(el, n, to) {
  const [inc, out] = around(el, n);
  if (!live(inc) || !live(out) || inc.type === "A" || out.type === "A") return false;
  const k = n.axis === "x" ? 0 : 1, P = n.point, Q = [...P]; Q[k] = to;
  const from = s => s.type === "L" ? s.p0 : s.type === "C" ? s.c2 : s.c1, toward = s => s.type === "L" ? s.p1 : s.c1;
  const turn = (a, p, b) => { const u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]]; return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) * DEG; };
  const now = turn(from(inc), P, toward(out)), then = turn(from(inc), Q, toward(out));
  return now < 0.5 && then > now + 0.2;
}

export function classify(icon, el, n, info = circlesOf(icon), icons = null) {
  if (n.kind === "flag" || n.kind === "rotation") return null;
  const g = gridOf(n.value);
  if (g) return GRID_NAME[g];
  if (n.kind === "control") return "freeform";
  if (n.kind === "radius") { const c = classifyRadius(icon, el, n, icons, info); if (c) return c; }
  if (n.kind === "centre" && !n.point && el.attrs) n = { ...n, point: [Number(el.attrs.cx), Number(el.attrs.cy)], subpath: null, segment: null };
  if ((n.kind === "end" || n.kind === "centre") && n.point) {
    const sibling = el.numbers.filter(m => (m.kind === "end" || m.kind === "centre") && m.subpath === n.subpath && m.segment === n.segment && m.point === n.point);
    const tolP = rounding(Math.max(...sibling.map(m => m.decimals), n.decimals)) * Math.SQRT2;
    const c = classifyPoint(icon, el, n, tolP, info, icons);
    if (c) return c;
  }
  if (Math.abs(n.value - snap(n.value, 0.125)) <= NEAR + 1e-9) return n.kind === "end" && n.point && snapKinks(el, n, snap(n.value, 0.125)) ? "unclassified" : "near-miss";
  return "unclassified";
}

export default {
  id: "numbers",
  title: "Coordinate ladder",
  scope: "icon",
  describe: "Every written number classed as on the 1/2, 1/4, 1/8 or 1/16 grid, solved by construction (tangent point or tangent radius, 15° arc end or ray about a gridded centre, ellipse point, two loci meeting: grid, lattice, gridded circle, another stroke, a documented clearance; √2, chord or root radius, clearance arc, a scaled family part), on a gridded circle at a free angle, freeform (Bézier), a near miss within 0.03 of the 1/8 grid that no construction explains and whose snap keeps every smooth join smooth (warn), or unclassified. One info per icon carries its counts and decimal places.",
  run(icon, ctx) {
    const out = [], classes = Object.fromEntries(CLASSES.map(c => [c, 0])), decimals = {}, unclassified = [], solved = [];
    const info = circlesOf(icon), icons = ctx?.icons ?? null;
    for (const el of icon.elements) for (const n of el.numbers) {
      const c = classify(icon, el, n, info, icons);
      if (!c) continue;
      classes[c]++; decimals[n.decimals] = (decimals[n.decimals] ?? 0) + 1;
      const where = { element: el.index, subpath: n.subpath, segment: n.segment, point: n.point ?? null };
      if (c === "near-miss") {
        const to = snap(n.value, 0.125);
        out.push(finding({ icon, check: "numbers", severity: "warn", message: `${n.kind} ${n.axis ?? ""} ${n.text} is ${Math.abs(n.value - to).toFixed(4)} off the 1/8 grid (${to}) and no construction explains it`, value: n.value, expected: to, where, fix: n.point && (Math.abs(n.point[0] - n.point[1] - snap(n.point[0] - n.point[1], 0.25)) < 1e-6 || Math.abs(n.point[0] + n.point[1] - snap(n.point[0] + n.point[1], 0.25)) < 1e-6) ? `write ${to} and move the other coordinate with it (the point is on a 45° lattice line)` : `write ${to}, or solve it exactly (if it is solved, record the construction: the audit found none)`, data: { text: n.text, kind: n.kind, axis: n.axis, cmd: n.cmd, attr: n.attr ?? null } }));
      } else if (c === "unclassified") unclassified.push({ text: n.text, kind: n.kind, axis: n.axis, element: el.index });
      else if (SOLVED.has(c) && n.decimals >= 2 && Math.abs(n.value - snap(n.value, 0.125)) <= NEAR) solved.push({ text: n.text, class: c, element: el.index });
    }
    const off = CLASSES.filter(c => !c.startsWith("grid")).reduce((s, c) => s + classes[c], 0);
    const total = Object.values(classes).reduce((a, b) => a + b, 0);
    const parts = CLASSES.filter(c => classes[c]).map(c => `${c} ${classes[c]}`).join(", ");
    out.push(finding({ icon, check: "numbers", severity: "info", message: `${total} numbers, ${off} off the 1/16 grid: ${parts}; decimals ${Object.entries(decimals).map(([d, k]) => `${d}:${k}`).join(" ")}${solved.length ? `; solved values near the 1/8 grid (never snap these): ${solved.map(s => `${s.text} (${s.class})`).join(", ")}` : ""}`, value: { classes, decimals }, data: { unclassified, solvedNearGrid: solved } }));
    return out;
  },
  summarize(findings) {
    const tot = Object.fromEntries(CLASSES.map(c => [c, 0])), dec = {}, fracs = new Map();
    for (const f of findings) if (f.severity === "info" && f.value?.classes) {
      for (const c of CLASSES) tot[c] += f.value.classes[c] ?? 0;
      for (const [d, k] of Object.entries(f.value.decimals)) dec[d] = (dec[d] ?? 0) + k;
      for (const u of f.data?.unclassified ?? []) { const fr = u.text.replace(/^-?\d*/, "") || ".0"; fracs.set(fr, (fracs.get(fr) ?? 0) + 1); }
    }
    const all = Object.values(tot).reduce((a, b) => a + b, 0);
    const solved = [...SOLVED].reduce((s, c) => s + tot[c], 0);
    const near = findings.filter(f => f.severity === "warn" || f.originalSeverity === "warn");
    const lines = [`Totals over ${all} classed numbers (flags and arc rotations not classed):`, "", "| Class | Count |", "|---|---|", ...CLASSES.map(c => `| ${c} | ${tot[c]} |`), "",
      `Solved in all: ${solved}. Decimal places: ${Object.entries(dec).map(([d, k]) => `${d} → ${k}`).join(", ")}.`, "",
      `Most common unclassified fractions: ${[...fracs].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([f, k]) => `${f} (${k})`).join(", ")}.`, "",
      `Example near misses: ${near.slice(0, 10).map(f => `${f.icon} ${f.data.text}→${f.expected}`).join(", ")}.`];
    return lines.join("\n");
  },
};
