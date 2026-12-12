// Curves: is every Bézier constructed? For each C/Q segment (data.rule):
//   arc-fit     a least-squares circle (Kåsa, refined by Gauss–Newton) through 64 samples. Max radial error under 1.5%
//               of r, a sweep of 30°–180° and curvature that varies by ×1.25 or less: the curve IS an arc (calibrated on
//               the set: under 30° a circle fits any gentle bend, and the sparkles' quadratics and the mountain's flanks
//               fit 1.5% of r while their curvature varies ×2–×10, so they are drawn curves, not arcs) and should be written as A (warn), with the
//               fitted centre, r, the error and the replacement command (a ladder radius when one fits within 3% and
//               keeps the joins tangent, else the fitted radius).
//   symmetry    a curve whose end tangents are mirror images about the chord's bisector should have equal handles
//               (|h0 − h1| / max > 2%: info).
//   kappa       a symmetric curve of 60–120° sweep that is not an arc: handle / r against (4/3)·tan(sweep/4) (0.5523 at
//               90°): more than 5% off means a flat or bulging circle (info, with the handle length that makes it one).
//   extremum    the curve's horizontal or vertical extreme lies inside it (not at a node) by 0.05 or more: info
//               (type practice; icon fillets and diagonals legitimately have none).
//   axis-handle at a smooth join, an end handle within 0.3°–8° of horizontal or vertical: almost axis-aligned, so the
//               node is almost an extreme (info, with the aligned handle). Corners and free ends are skipped.
import { finding, round, snap } from "../core.mjs";
import { DEG, arcCommand, dist, fitCircle, fmt, neighbours, pt, subpathsOf, sweepOf, turnBetween, DOC_LADDER } from "./_geom.mjs";

export const ARC_REL = 0.015, MIN_SWEEP = 30, MAX_KVAR = 1.25;   // a kappa cubic's curvature varies ×1.01; a parabola's ×2   // under 30° a circle fits any gentle bend: not evidence of an arc
const LADDER = [...new Set([...DOC_LADDER.map(l => l.r), 0.25, 0.75, 1.25, 1.75, 2.25, 3.5, 4, 4.5, 5, 5.5])].sort((a, b) => a - b);

/** Arc fit of one curve segment: { centre, r, rel, maxErr, sweep, isArc }. */
export function arcFit(seg, n = 64) {
  const pts = Array.from({ length: n + 1 }, (_, k) => seg.pointAt(k / n));
  const fit = fitCircle(pts), sweep = sweepOf(seg);
  const ks = Array.from({ length: n + 1 }, (_, k) => Math.abs(seg.curvatureAt(k / n))), kvar = Math.max(...ks) / Math.max(1e-9, Math.min(...ks));
  return { ...fit, sweep, kvar, isArc: !fit.straight && fit.rel < ARC_REL && Math.abs(sweep) <= 180 + 1e-6 && Math.abs(sweep) >= MIN_SWEEP && kvar <= MAX_KVAR };
}

// The end tangents of a circular arc with radius r from p0 to p1 turning `delta` (sign) — for the join test.
function arcTangents(p0, p1, r, delta) {
  const c = dist(p0, p1) / 2; if (r < c) r = c;
  const half = Math.asin(Math.min(1, c / r)), ch = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), s = Math.sign(delta);
  // the tangent at p0 leaves the chord by `half` toward the outside of the bend
  const a0 = ch - s * half, a1 = ch + s * half;
  return [[Math.cos(a0), Math.sin(a0)], [Math.cos(a1), Math.sin(a1)]];
}

function replacement(sp, i, seg, fit) {
  const [prev, next] = neighbours(sp, i);
  const breaks = r => {
    const [t0, t1] = arcTangents(seg.p0, seg.p1, r, fit.sweep);
    const now0 = prev ? Math.abs(turnBetween(prev.tangentAt(1), seg.tangentAt(0))) : null, now1 = next ? Math.abs(turnBetween(seg.tangentAt(1), next.tangentAt(0))) : null;
    const a0 = prev ? Math.abs(turnBetween(prev.tangentAt(1), t0)) : null, a1 = next ? Math.abs(turnBetween(t1, next.tangentAt(0))) : null;
    return Math.max(a0 !== null && now0 < 0.3 ? a0 : 0, a1 !== null && now1 < 0.3 ? a1 : 0);
  };
  const near = LADDER.filter(L => Math.abs(L - fit.r) / fit.r < 0.03 && L >= dist(seg.p0, seg.p1) / 2 - 1e-9).sort((a, b) => Math.abs(a - fit.r) - Math.abs(b - fit.r))[0];
  if (near !== undefined && breaks(near) < 0.3) return { r: near, ladder: true, cmd: arcCommand(near, fit.sweep, seg.p1), kinkAfter: round(breaks(near), 2) };
  const r = Math.max(fit.r, dist(seg.p0, seg.p1) / 2);
  return { r, ladder: false, cmd: arcCommand(r, fit.sweep, seg.p1), kinkAfter: round(breaks(r), 2), nearLadder: near ?? null, nearLadderKink: near !== undefined ? round(breaks(near), 2) : null };
}

function run(icon) {
  const out = [];
  for (const { el, sp, si } of subpathsOf(icon)) {
    sp.segments.forEach((s, i) => {
      if (s.type !== "C" && s.type !== "Q") return;
      const where = { element: el.index, subpath: si, segment: i, point: s.p1.map(v => round(v)) };
      const what = `${s.cmd} ${pt(s.p0)} → ${pt(s.p1)}`;
      const fit = arcFit(s);
      if (fit.isArc) {
        const rep = replacement(sp, i, s, fit);
        out.push(finding({ icon, check: "curves", severity: "warn",
          message: `arc-fit: ${what} is a circular arc (r ${fmt(fit.r)}, centre ${pt(fit.centre)}, max radial error ${fmt(fit.rel * 100, 2)}% of r = ${fmt(fit.maxErr, 4)}, sweep ${fmt(fit.sweep, 1)}°, curvature varies ×${fmt(fit.kvar, 2)}): write it as A`,
          value: { r: round(fit.r), centre: fit.centre.map(v => round(v)), rel: round(fit.rel, 5), sweep: round(fit.sweep, 2) }, expected: `A with a ladder radius`,
          where, fix: `replace the ${s.type === "C" ? "cubic" : "quadratic"} with ${rep.cmd}${rep.ladder ? " (a ladder radius; the joins stay tangent)" : rep.nearLadder ? ` (fitted radius; the ladder's r ${rep.nearLadder} would kink a join by ${rep.nearLadderKink}°, so move the ends to make it fit)` : " (fitted radius: no ladder radius within 3%)"}${rep.kinkAfter >= 0.3 ? `; the joins then turn ${rep.kinkAfter}°, re-solve them` : ""}`,
          data: { rule: "arc-fit", replacement: rep } }));
        return;
      }
      // handle discipline
      const c1 = s.c1, c2 = s.type === "C" ? s.c2 : s.c1;
      const h0 = dist(s.p0, c1), h1 = dist(c2, s.p1), chord = [s.p1[0] - s.p0[0], s.p1[1] - s.p0[1]], L = Math.hypot(...chord);
      const t0 = s.tangentAt(0), t1 = s.tangentAt(1);
      const a0 = turnBetween(chord, t0), a1 = turnBetween(t1, chord);   // equal for a curve symmetric about the bisector
      const symmetric = L > 1e-6 && Math.abs(a0 - a1) < 0.5 && Math.abs(a0) > 1;
      if (s.type === "C" && symmetric) {
        const asym = Math.abs(h0 - h1) / Math.max(h0, h1);
        if (asym > 0.02) out.push(finding({ icon, check: "curves", severity: "info",
          message: `symmetry: ${what} has symmetric end tangents (${fmt(a0, 1)}°) but handles ${fmt(h0)} and ${fmt(h1)} (${fmt(asym * 100, 1)}% apart)`,
          value: round(asym, 4), expected: "≤ 2%", where,
          fix: `make both handles ${fmt((h0 + h1) / 2)} long along their tangents (c1 ${pt([s.p0[0] + t0[0] * (h0 + h1) / 2, s.p0[1] + t0[1] * (h0 + h1) / 2])}, c2 ${pt([s.p1[0] - t1[0] * (h0 + h1) / 2, s.p1[1] - t1[1] * (h0 + h1) / 2])})`,
          data: { rule: "symmetry" } }));
        const sweep = Math.abs(fit.sweep);
        if (sweep >= 60 && sweep <= 120) {
          const r = L / (2 * Math.sin(sweep / 2 / DEG)), want = 4 / 3 * Math.tan(sweep / 4 / DEG) * r, ratio = (h0 + h1) / 2 / want;
          if (Math.abs(ratio - 1) > 0.05) out.push(finding({ icon, check: "curves", severity: "info",
            message: `kappa: ${what} sweeps ${fmt(sweep, 1)}° like an arc of r ${fmt(r)} but its handles are ${fmt(ratio * 100, 1)}% of a circle's (${fmt((h0 + h1) / 2)} vs ${fmt(want)}; κ ${fmt((h0 + h1) / 2 / r, 4)} vs ${fmt(want / r, 4)}): ${ratio > 1 ? "a bulging" : "a flattened"} circle`,
            value: round(ratio, 4), expected: 1, where,
            fix: `if it is meant round, write ${arcCommand(r, fit.sweep, s.p1)}; else keep it and record the shape as drawn`,
            data: { rule: "kappa", r: round(r), want: round(want) } }));
        }
      }
      // missing extremum: interior bbox extreme beyond the end points
      const bb = s.bbox(), ends = [[Math.min(s.p0[0], s.p1[0]), Math.min(s.p0[1], s.p1[1])], [Math.max(s.p0[0], s.p1[0]), Math.max(s.p0[1], s.p1[1])]];
      const over = [ends[0][0] - bb[0], ends[0][1] - bb[1], bb[2] - ends[1][0], bb[3] - ends[1][1]];
      const big = Math.max(...over);
      if (big >= 0.05) {
        const axis = over.indexOf(big) % 2 ? "vertical" : "horizontal";
        out.push(finding({ icon, check: "curves", severity: "info",
          message: `extremum: ${what} reaches its ${axis} extreme ${fmt(big)} beyond its end points, inside the segment`,
          value: round(big, 3), expected: "extremes at nodes", where,
          fix: `split the curve at its ${axis} extreme so the node carries an axis-aligned handle (only if the curve is meant to sit on the grid there)`,
          data: { rule: "extremum", axis } }));
      }
      // almost axis-aligned end handles
      const [prev, next] = neighbours(sp, i);
      const smooth = (a, b) => a && b && Math.abs(turnBetween(a.tangentAt(1), b.tangentAt(0))) < 1;
      for (const [end, t, h, p] of [[0, t0, h0, s.p0], [1, t1, h1, s.p1]]) {
        if (h < 1e-6) continue;
        if (!(end ? smooth(s, next) : smooth(prev, s))) continue;   // a corner (sparkle tips) or a free end is not an extreme
        const ang = Math.atan2(t[1], t[0]) * DEG, off = ((ang % 90) + 90) % 90, d = Math.min(off, 90 - off);
        if (d >= 0.3 && d <= 8) {
          const target = snap(ang, 90) / DEG, ax = [Math.cos(target), Math.sin(target)], c = end ? [p[0] - ax[0] * h, p[1] - ax[1] * h] : [p[0] + ax[0] * h, p[1] + ax[1] * h];
          out.push(finding({ icon, check: "curves", severity: "info",
            message: `axis-handle: ${what}'s ${end ? "end" : "start"} handle is ${fmt(d, 2)}° off ${Math.abs(Math.sin(target)) > 0.5 ? "vertical" : "horizontal"}: almost an extreme at ${pt(p)}`,
            value: round(d, 3), expected: "0 or clearly diagonal", where: { ...where, point: p.map(v => round(v)) },
            fix: `align the handle: control point ${pt(c)} (and the neighbour's tangent with it, so the join stays smooth)`,
            data: { rule: "axis-handle", end } }));
        }
      }
    });
  }
  return out;
}

export default {
  id: "curves",
  title: "Curves: arcs written as Béziers, handle discipline",
  scope: "icon",
  describe: "Every C/Q segment: a least-squares circle fit of 64 samples; under 1.5% radial error with ≤ 180° sweep it is an arc and should be an A with a ladder radius (warn, replacement given). Otherwise handle discipline (info): symmetric end tangents need equal handles (2%); a symmetric 60–120° curve's handles against the circle's (4/3)·tan(θ/4) (5%); horizontal or vertical extremes inside a segment (≥ 0.05); end handles 0.3°–8° off an axis.",
  run,
  summarize(findings) {
    const rules = {}; for (const f of findings) { const k = `${f.data.rule} ${f.severity}`; rules[k] = (rules[k] ?? 0) + 1; }
    const arcs = findings.filter(f => f.data.rule === "arc-fit");
    return [`By rule: ${Object.entries(rules).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}.`, "",
      arcs.length ? `Béziers that are arcs (${arcs.length} in ${new Set(arcs.map(f => f.icon)).size} icons): ${[...new Set(arcs.map(f => f.icon))].join(", ")}.` : "No Bézier is a circular arc within 1.5%."].join("\n");
  },
};
