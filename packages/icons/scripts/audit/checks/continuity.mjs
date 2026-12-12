// Continuity (G1 and G2) at every real join. One module, two rules (data.rule):
//   kink       a join meant to be tangent (any join with an arc or curve on one side) that turns 0.3°–25°:
//              error above 2°, warn 0.3–2°. Joins that look like deliberate corners (a junction where other strokes
//              meet the same point, as the book's spine; a mirror-symmetric peak) are reported as warn with
//              data.candidate = true so the owner can record them as exceptions. Line–line joins are corners and
//              belong to angles.mjs; the artificial joins of normalised circles and rects are skipped.
//   curvature  G2: two tangent arcs of nearly equal radius (ratio 1.0–1.25, same sense) read as a bump; a cubic whose
//              curvature changes sign (an inflection; an S with handles on opposite sides of the chord is info) or
//              has more than one interior curvature extremum (a wobble); curve–curve tangent joins with a curvature
//              ratio over 3 (info).
import { finding, nodes, round } from "../core.mjs";
import { DEG, dist, fmt, pt, subpathsOf, synthetic, turnBetween, arcCommand } from "./_geom.mjs";

const KINK_MIN = 0.3, KINK_ERR = 2, KINK_MAX = 25, TANGENT = 0.3;
const MASKS = ["fill", "gap", "halo", "inset"];   // filled-only bodies and masks: their outline sits under strokes or cuts
// Corners the skill names as deliberate (SKILL.md, 2026-10-07: "the book's spine or a shield's top"). Candidates only.
const DOCUMENTED = [
  { test: (icon, p) => /^shield/.test(icon.name) && p[1] < 2.5, why: "the skill names the shield's top a deliberate corner" },
  { test: (icon, p) => /^book/.test(icon.name) && Math.abs(p[0] - 8) < 0.01, why: "the skill names the book's spine a deliberate corner" },
];

const decimalsAt = (el, p) => Math.max(0, ...el.numbers.filter(n => n.point === p && n.kind === "end").map(n => n.decimals));
const radiusDecimals = (el, seg) => Math.max(0, ...el.numbers.filter(n => n.point === seg.p1 && n.kind === "radius").map(n => n.decimals));
/** How far a join can turn from rounding alone, given the decimals written: end points move ±½·10^−d (a tangent
 *  direction moves about 2√2·tol / size), and a near-semicircle's ends swing fast with a rounded radius. */
export function precisionTurn(el, a, b, p) {
  if (el.tag !== "path") return 0.02;
  const dp = decimalsAt(el, p), tolP = dp >= 2 ? 0.5 * 10 ** -dp : 0;   // 0–1 decimals: a chosen value, not a rounded one
  let t = 0;
  for (const s of [a, b]) {
    const size = s.type === "A" ? s.r ?? Math.min(s.rx, s.ry) : s.type === "L" ? s.length : Math.max(1e-3, Math.min(dist(s.p0, s.c1), dist(s.c2 ?? s.c1, s.p1)));
    if (!(size > 0)) continue;
    t = Math.max(t, Math.atan(2 * Math.SQRT2 * tolP / size) * DEG);
    const dr = s.type === "A" ? radiusDecimals(el, s) : 0;
    if (s.type === "A" && s.circular && !s.scaled && dr >= 2) {
      const c = dist(s.p0, s.p1), tolR = 0.5 * 10 ** -dr, half = r => Math.asin(Math.min(1, c / (2 * r))) * DEG;
      t = Math.max(t, Math.abs(half(Math.max(c / 2, s.r - tolR)) - half(s.r + tolR)));
    }
  }
  return t + 0.05;
}

/** A concrete fix that makes the join at node n tangent. */
export function tangentFix(a, b) {
  const tin = a.tangentAt(1), tout = b.tangentAt(0);
  if (b.type === "C" || b.type === "Q") {
    const h = dist(b.c1, b.p0), c = [b.p0[0] + h * tin[0], b.p0[1] + h * tin[1]];
    return `set the ${b.type} segment's first control point to ${pt(c)} (on the incoming tangent, same handle length ${fmt(h)})`;
  }
  if (a.type === "C") {
    const h = dist(a.c2, a.p1), c = [a.p1[0] - h * tout[0], a.p1[1] - h * tout[1]];
    return `set the cubic's second control point to ${pt(c)} (on the outgoing tangent, same handle length ${fmt(h)})`;
  }
  if (a.type === "Q") return `move the quadratic's control point onto the line through ${pt(a.p1)} along ${fmt(tout[0])},${fmt(tout[1])}`;
  const solve = (p, t, q) => {   // circle through p and q tangent to t at p
    const v = [q[0] - p[0], q[1] - p[1]], n = [-t[1], t[0]], vn = v[0] * n[0] + v[1] * n[1];
    return Math.abs(vn) < 1e-9 ? null : (v[0] * v[0] + v[1] * v[1]) / (2 * Math.abs(vn));
  };
  const opts = [];
  const semi = (s, r) => { const h = dist(s.p0, s.p1) / 2; return Math.abs(r - h) / h < 0.005 ? Math.floor(h * 1e4) / 1e4 : null; };
  const write = (s, r, what) => { const h = semi(s, r); return h ? `write ${what} as ${arcCommand(h, s.delta, s.p1)} (a semicircle: a radius just under half the chord, which the renderer scales to the exact semicircle)` : `write ${what} as ${arcCommand(r, s.delta, s.p1)}`; };
  if (b.type === "A") { const r = solve(b.p0, tin, b.p1); if (r) opts.push(`${write(b, r, "the arc")} (radius solved tangent to the incoming ${a.type === "L" ? "line" : "arc"}, ends kept)`); }
  if (a.type === "A") { const r = solve(a.p1, [-tout[0], -tout[1]], a.p0); if (r) opts.push(`${write(a, r, "the incoming arc")} (radius solved tangent to the outgoing ${b.type === "L" ? "line" : "arc"})`); }
  if (!opts.length) return "move the join to the tangent point of the two pieces";
  return opts.join("; or ") + "; or keep the radius and move the tangent point so the arc's centre lies on the normal at the join";
}

const mirrored = (u, v) => {   // v is u's mirror image across a line through the join (axis-aligned or 45°)
  const cands = [[u[0], -u[1]], [-u[0], u[1]], [-u[1], -u[0]], [u[1], u[0]]];
  return cands.some(c => Math.hypot(c[0] - v[0], c[1] - v[1]) < 0.02);
};

function junctionPoints(icon) {   // every node, start and end point of every drawn subpath, with its owner
  const pts = [];
  for (const { el, sp, si } of subpathsOf(icon)) {
    pts.push({ p: sp.start, el: el.index, si }, { p: sp.end, el: el.index, si });
    for (const s of sp.segments) pts.push({ p: s.p1, el: el.index, si });
  }
  return pts;
}

function kinks(icon) {
  const out = [], seen = new Map(), joinsAt = junctionPoints(icon);
  for (const { el, sp, si } of subpathsOf(icon)) {
    for (const n of nodes(sp)) {
      const a = sp.segments[n.from], b = sp.segments[n.to];
      if (synthetic(a) && synthetic(b)) continue;
      if (a.type === "L" && b.type === "L") continue;
      const ang = Math.abs(n.turn);
      if (ang < KINK_MIN || ang > KINK_MAX) continue;
      const key = `${round(n.point[0], 2)},${round(n.point[1], 2)},${round(ang, 1)}`;
      if (seen.has(key)) { seen.get(key).data.elements.push(el.index); continue; }
      const other = joinsAt.filter(j => (j.el !== el.index || j.si !== si) && dist(j.p, n.point) < 0.02);
      const peak = mirrored([-n.in[0], -n.in[1]], n.out);
      const doc = DOCUMENTED.find(d => d.test(icon, n.point));
      const candidate = !!doc || (ang >= 3 && (other.length > 0 || peak));
      const tol = precisionTurn(el, a, b, n.point), rounding = ang <= tol;
      let severity = ang > KINK_ERR ? "error" : "warn";
      if (candidate || rounding) severity = "warn";
      if (el.filledOnly) severity = MASKS.includes(el.role) ? "info" : "warn";
      const why = [doc ? `${doc.why}: candidate exception` : candidate ? (other.length ? `a junction: ${other.length} other stroke end(s) or node(s) meet here, so it may be a deliberate corner (candidate exception)` : "a mirror-symmetric peak, so it may be a deliberate corner (candidate exception)") : null,
        rounding ? `within what the written decimals allow (±${fmt(tol, 2)}°): a precision fault, not a drawing one` : null].filter(Boolean).join("; ") || null;
      const f = finding({
        icon, check: "continuity", severity,
        message: `kink: ${n.kinds} join turns ${fmt(ang, 2)}° at ${pt(n.point)}${why ? ` (${why})` : ""}${el.filledOnly ? ` [filled-only ${el.role}]` : ""}`,
        value: round(ang, 3), expected: 0,
        where: { element: el.index, subpath: si, segment: n.to, point: n.point.map(v => round(v)) },
        fix: rounding ? `write the solved tangent point and radius with more decimals; ${tangentFix(a, b)}` : tangentFix(a, b),
        data: { rule: "kink", kinds: n.kinds, candidate, documented: doc?.why ?? null, rounding, precisionTurn: round(tol, 3), junction: other.length, peak, filledOnly: el.filledOnly, role: el.role, elements: [el.index] },
      });
      seen.set(key, f); out.push(f);
    }
  }
  return out;
}

// Interior extrema of a sampled function with a prominence floor.
function extrema(vals, floor) {
  const ext = [];
  for (let k = 1; k + 1 < vals.length; k++) {
    const isMax = vals[k] > vals[k - 1] && vals[k] >= vals[k + 1], isMin = vals[k] < vals[k - 1] && vals[k] <= vals[k + 1];
    if (!isMax && !isMin) continue;
    // prominence: the smaller rise/fall to the nearest opposite turn on either side (or the ends)
    let l = k, r = k;
    while (l > 0 && (isMax ? vals[l - 1] <= vals[l] : vals[l - 1] >= vals[l])) l--;
    while (r + 1 < vals.length && (isMax ? vals[r + 1] <= vals[r] : vals[r + 1] >= vals[r])) r++;
    const prom = Math.min(Math.abs(vals[k] - vals[l]), Math.abs(vals[k] - vals[r]));
    if (prom >= floor) ext.push({ k, prom, type: isMax ? "max" : "min" });
  }
  return ext;
}

export function curveShape(seg, N = 128) {
  const ts = Array.from({ length: N + 1 }, (_, k) => k / N), ks = ts.map(t => seg.curvatureAt(t));
  const mag = Math.max(...ks.map(Math.abs));
  const zero = Math.max(1e-3, 0.02 * mag);
  const inflections = [];
  let last = null;
  for (let k = 0; k <= N; k++) { if (Math.abs(ks[k]) < zero) continue; const s = Math.sign(ks[k]); if (last && s !== last.s && ts[k] > 0.02 && last.t < 0.98) inflections.push(round((last.t + ts[k]) / 2, 3)); last = { s, t: ts[k] }; }
  const inner = extrema(ks, Math.max(0.05 * mag, 0.02)).filter(e => ts[e.k] > 0.03 && ts[e.k] < 0.97);
  const chord = [seg.p1[0] - seg.p0[0], seg.p1[1] - seg.p0[1]], side = q => Math.sign(chord[0] * (q[1] - seg.p0[1]) - chord[1] * (q[0] - seg.p0[0]));
  const sShape = seg.type === "C" && side(seg.c1) * side(seg.c2) < 0;
  return { inflections, extrema: inner.map(e => ({ t: ts[e.k], kappa: round(ks[e.k], 4), type: e.type })), sShape, mag };
}

function curvature(icon) {
  const out = [];
  for (const { el, sp, si } of subpathsOf(icon)) {
    for (const n of nodes(sp)) {
      const a = sp.segments[n.from], b = sp.segments[n.to];
      if (synthetic(a) && synthetic(b)) continue;
      if (Math.abs(n.turn) >= TANGENT) continue;
      if (a.type === "A" && b.type === "A" && a.circular && b.circular && Math.sign(a.delta) === Math.sign(b.delta)) {
        const ratio = Math.max(a.r, b.r) / Math.min(a.r, b.r);
        if (ratio > 1 + 1e-6 && ratio <= 1.25 && dist(a.centre, b.centre) > 1e-3)
          out.push(finding({ icon, check: "continuity", severity: "warn",
            message: `curvature: tangent arcs of nearly equal radius r ${fmt(a.r)} → ${fmt(b.r)} (ratio ${fmt(ratio, 3)}) meet at ${pt(n.point)}: reads as a bump`,
            value: round(ratio, 4), expected: "1 (one arc) or ≥ 1.25",
            where: { element: el.index, subpath: si, segment: n.to, point: n.point.map(v => round(v)) },
            fix: `draw the two as one arc (one centre, one radius) or make the step in radius deliberate (ratio ≥ 1.25)`,
            data: { rule: "curvature", kind: "near-equal-radii", r: [round(a.r), round(b.r)] } }));
      } else if ((a.type === "C" || a.type === "Q" || b.type === "C" || b.type === "Q") && a.type !== "L" && b.type !== "L") {
        const ka = Math.abs(n.curvatureIn), kb = Math.abs(n.curvatureOut), lo = Math.min(ka, kb), hi = Math.max(ka, kb);
        if (lo > 1e-6 && hi / lo > 3 && Math.sign(n.curvatureIn) === Math.sign(n.curvatureOut))
          out.push(finding({ icon, check: "continuity", severity: "info",
            message: `curvature: ${n.kinds} tangent join with a curvature jump ×${fmt(hi / lo, 1)} (κ ${fmt(n.curvatureIn)} → ${fmt(n.curvatureOut)}) at ${pt(n.point)}: a flat curve meeting a tight one can read as a dent`,
            value: round(hi / lo, 3), expected: "≤ 3",
            where: { element: el.index, subpath: si, segment: n.to, point: n.point.map(v => round(v)) },
            fix: "lengthen the tighter curve's handle at the join (or shorten the flatter one's) so the curvatures meet within ×3",
            data: { rule: "curvature", kind: "curve-jump" } }));
      }
    }
    sp.segments.forEach((s, i) => {
      if (s.type !== "C") return;
      const sh = curveShape(s);
      const where = { element: el.index, subpath: si, segment: i, point: s.p1.map(v => round(v)) };
      if (sh.inflections.length) out.push(finding({ icon, check: "continuity", severity: sh.sShape ? "info" : "warn",
        message: `curvature: cubic ${pt(s.p0)} → ${pt(s.p1)} changes bend at t ${sh.inflections.join(", ")}${sh.sShape ? " (an S: handles on opposite sides of the chord, probably drawn so)" : " (handles on one side of the chord: an unintended inflection)"}`,
        value: sh.inflections, expected: sh.sShape ? "one inflection, intended" : "none",
        where, fix: sh.sShape ? "none if the S is meant; otherwise split it at the inflection into two curves that each bend one way" : "pull the handles back so the control polygon stays convex (the curve bends one way)",
        data: { rule: "curvature", kind: "inflection", sShape: sh.sShape } }));
      if (sh.extrema.length > sh.inflections.length + 1) out.push(finding({ icon, check: "continuity", severity: "warn",
        message: `curvature: cubic ${pt(s.p0)} → ${pt(s.p1)} has ${sh.extrema.length} interior curvature extremes for ${sh.inflections.length + 1} bend(s) (t ${sh.extrema.map(e => fmt(e.t, 2)).join(", ")}): a wobble`,
        value: sh.extrema.length, expected: `≤ ${sh.inflections.length + 1} (one per bend)`,
        where, fix: "rebalance the handles (similar lengths, along the end tangents) so curvature rises and falls once; or split at the extra extreme",
        data: { rule: "curvature", kind: "wobble", extrema: sh.extrema } }));
    });
  }
  return out;
}

export default {
  id: "continuity",
  title: "Continuity: kinks (G1) and curvature (G2)",
  scope: "icon",
  describe: "kink: every join with an arc or curve on one side should be tangent; a turn of 0.3°–25° is a kink (error above 2°, warn 0.3–2°; junctions and mirror-symmetric peaks, which may be deliberate corners, are warn with data.candidate). curvature: tangent arcs of nearly equal radius (ratio ≤ 1.25) read as a bump (warn); a cubic that inflects (warn, or info when its handles straddle the chord as an intended S) or has more than one interior curvature extreme (warn); curve–curve curvature jumps over ×3 (info). Filled-only elements are checked too (capped at warn); repeated outlines are reported once.",
  run(icon) { return [...kinks(icon), ...curvature(icon)]; },
  summarize(findings) {
    const by = rule => findings.filter(f => f.data?.rule === rule);
    const k = by("kink"), c = by("curvature");
    const sev = fs => ["error", "warn", "info"].map(s => `${s} ${fs.filter(f => f.severity === s).length}`).join(", ");
    const kinds = {}; for (const f of k) kinds[f.data.kinds] = (kinds[f.data.kinds] ?? 0) + 1;
    const cand = k.filter(f => f.data.candidate), icons = [...new Set(cand.map(f => f.icon))];
    const ck = {}; for (const f of c) ck[f.data.kind] = (ck[f.data.kind] ?? 0) + 1;
    const hist = [[0.3, 2], [2, 5], [5, 10], [10, 25]].map(([lo, hi]) => `${lo}–${hi}° ${k.filter(f => f.value >= lo && f.value < hi).length}`).join(", ");
    return [`**kink** (${k.length}: ${sev(k)}; ${new Set(k.map(f => f.icon)).size} icons). By join: ${Object.entries(kinds).map(([a, b]) => `${a} ${b}`).join(", ")}. By turn: ${hist}.`, "",
      `Candidate deliberate corners (${cand.length} in ${icons.length} icons; record as exceptions or fix): ${icons.join(", ") || "none"}.`, "",
      `**curvature** (${c.length}: ${sev(c)}). By kind: ${Object.entries(ck).map(([a, b]) => `${a} ${b}`).join(", ") || "none"}.`].join("\n");
  },
};
