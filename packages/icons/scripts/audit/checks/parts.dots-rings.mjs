// parts.dots-rings: dot diameters by role and stroked ring radii (construction-system.md, Shared parts: ring r 6 at
// 8,8; dots ⌀2 marks, ⌀1.75 with a stem, ⌀1.5 details; hub r 1.5).
// Corrected 2026-12-22 (review I-11): the rule expected a ⌀1.5 stem dot 2.25 from the stem and a ⌀1.125 detail dot, the
// scale before the outline system. Since then the owner approved ⌀1.75 for the dot of an i, ! or ? (SYSTEM.md section 6,
// ROLLOUT amendment 8), its centre 2.375 from the stem's end, one line of space (amendments 62b and 66), and the
// line-weight dot is retired.
//   rings: stroked full circles and rings cut by an overlap (all-arc subpaths about one centre sweeping ≥ 270°).
//     warn  a radius within 0.02–0.15 of a radius used by ≥ 3 icons but not on it (near miss; 0.15–0.3 info: rings
//           sized to fit a composition, such as blend's pair, sit a quarter step off by design)
//     warn  an r 6 ring whose centre is 0.05–0.5 off 8,8
//     info  radii used by one or two icons (singletons)
//   dots: solid circles.
//     warn  a dot under or over a stem end (i, !, ?) that is not ⌀1.75, or not 2.375 from the stem's end (0.02–0.6 off)
//     info  a ⌀2 mark dot off whole-pixel centres (it fills 2 × 2 pixels at 1× only on whole centres; balance first)
//     info  radii outside the three roles (data-dot="free" records them)
import { finding, round } from "../core.mjs";
import { rings, dots, strokes, marks, groupBy, fmt, pt, dist } from "./_parts-lib.mjs";

const ID = "parts.dots-rings";
const DOT_ROLES = { 1: "⌀2 mark", 0.875: "⌀1.75 stem dot", 0.75: "⌀1.5 detail" };
const STEM_DOT = 0.875, STEM_GAP = 2.375;
const memo = new WeakMap();

function ringsOf(icon) {
  const shafts = shaftKeys(icon);
  return rings(icon).filter(r => r.sweep >= 270 && !shafts.has(`${r.ei}:${r.si}`));
}
function collect(icons) {
  if (memo.has(icons)) return memo.get(icons);
  const R = icons.flatMap(icon => ringsOf(icon).map(r => ({ ...r, icon: icon.name })));
  const D = icons.flatMap(icon => dots(icon).map(d => ({ ...d, icon: icon.name, free: icon.flags.dot === "free" })));
  const ringBy = [...groupBy(R, r => round(r.r, 3))].map(([v, l]) => ({ value: Number(v), members: l, icons: [...new Set(l.map(r => r.icon))] })).sort((a, b) => a.value - b.value);
  const dotBy = [...groupBy(D, d => round(d.r, 4))].map(([v, l]) => ({ value: Number(v), members: l, icons: [...new Set(l.map(d => d.icon))] })).sort((a, b) => a.value - b.value);
  const res = { R, D, ringBy, dotBy, ringSteps: ringBy.filter(z => z.icons.length >= 3).map(z => z.value) };
  memo.set(icons, res);
  return res;
}

/** The stem a dot belongs to (the i, the !, the ?): the one straight outline stroke whose free end sits on the dot's
 *  vertical, 1.5–3.5 away, pointing at it. A dot that several ends point at (a crosshair's centre) has no stem. */
function stemOf(icon, d) {
  const hits = [];
  for (const s of strokes(icon)) {
    if (s.sp.closed || !s.segs.length) continue;
    for (const [seg, at] of [[s.segs[0], 0], [s.segs.at(-1), 1]]) {
      const end = at === 0 ? seg.p0 : seg.p1, t = seg.tangentAt(at), dir = at === 0 ? [-t[0], -t[1]] : t;   // pointing out of the end
      const v = [d.centre[0] - end[0], d.centre[1] - end[1]], L = Math.hypot(...v);
      if (L < 1.5 || L > 3.5) continue;
      if ((v[0] * dir[0] + v[1] * dir[1]) / L < 0.99) continue;
      hits.push({ L, end, ei: s.ei, vertical: Math.abs(v[0]) < 1e-6 });
    }
  }
  return hits.length === 1 && hits[0].vertical ? hits[0] : null;
}
/** Arcs that carry an arrowhead are shafts, not rings. */
function shaftKeys(icon) { return new Set(marks(icon).filter(m => m.kind === "arrowhead").map(m => `${m.shaft.element}:${m.shaft.subpath}`)); }

export default {
  id: ID,
  title: "Dots and rings by role",
  scope: "set",
  describe: "Solid dot diameters by role (⌀2 marks, ⌀1.75 stem dots 2.375 from the stem, ⌀1.5 details) and stroked ring radii "
    + "(full or overlap-cut rings): near misses to a radius used by ≥ 3 icons, the r 6 ring's centre, singletons.",
  run(icons) {
    const { R, D, ringBy, ringSteps } = collect(icons), out = [];
    for (const z of ringBy) {
      if (ringSteps.includes(z.value)) continue;
      const near = ringSteps.reduce((b, v) => b === null || Math.abs(v - z.value) < Math.abs(b - z.value) ? v : b, null);
      const d = near === null ? Infinity : Math.abs(near - z.value);
      const used = ringBy.find(y => y.value === near);
      for (const r of z.members) {
        if (d >= 0.02 && d <= 0.3) out.push(finding({ icon: r.icon, check: ID, severity: d <= 0.15 ? "warn" : "info",
          message: `ring r ${fmt(r.r)} at ${pt(r.centre)} is ${fmt(d)} off r ${near}, used by ${used.icons.length} icons (${used.icons.slice(0, 4).join(", ")})`,
          value: round(r.r, 4), expected: near, where: r.where, fix: `draw the ring at r ${near} about ${pt(r.centre)} (or another step: ${ringSteps.join(", ")})` }));
        else out.push(finding({ icon: r.icon, check: ID, severity: "info", message: `ring r ${fmt(r.r)} is used by ${z.icons.length} icon(s) only (steps ${ringSteps.join(", ")})`, value: round(r.r, 4), where: r.where }));
      }
    }
    for (const r of R.filter(r => Math.abs(r.r - 6) < 1e-6)) {
      const off = dist(r.centre, [8, 8]);
      if (off >= 0.05 && off <= 0.5) out.push(finding({ icon: r.icon, check: ID, severity: "warn",
        message: `the r 6 ring sits at ${pt(r.centre)}, ${fmt(off)} off 8,8`, value: r.centre.map(v => round(v, 3)), expected: [8, 8], where: r.where,
        fix: `centre the ring on 8,8 (move the rest of the drawing with it)` }));
    }
    for (const d of D) {
      const ctxIcon = icons.find(i => i.name === d.icon);
      const stem = stemOf(ctxIcon, d);
      if (stem) {
        if (Math.abs(d.r - STEM_DOT) > 1e-6 && !d.free) out.push(finding({ icon: d.icon, check: ID, severity: "warn",
          message: `a dot at the end of a stem (${pt(stem.end)}) is ⌀${fmt(d.r * 2)}; a dot with a stem is ⌀1.75`, value: d.r * 2, expected: 1.75, where: d.where, fix: `r 0.875 at ${pt(d.centre)}` }));
        const off = Math.abs(stem.L - STEM_GAP);
        if (off >= 0.02 && off <= 0.6) out.push(finding({ icon: d.icon, check: ID, severity: "warn",
          message: `the stem dot sits ${fmt(stem.L)} from the stem's end ${pt(stem.end)} (centre to end); the i, ! and ? put it 2.375 below`, value: round(stem.L, 3), expected: STEM_GAP, where: d.where,
          fix: `move the dot (or the stem's end) so the centre is 2.375 from the end (one line of space)` }));
        continue;
      }
      if (Math.abs(d.r - 1) < 1e-6 && (Math.abs(d.centre[0] - Math.round(d.centre[0])) > 1e-6 || Math.abs(d.centre[1] - Math.round(d.centre[1])) > 1e-6))
        out.push(finding({ icon: d.icon, check: ID, severity: "info", message: `⌀2 mark dot at ${pt(d.centre)}, off whole-pixel centres (fills 2 × 2 at 1× only on whole centres)`, value: d.centre, where: d.where }));
      if (!DOT_ROLES[d.r]) out.push(finding({ icon: d.icon, check: ID, severity: "info", message: `dot ⌀${fmt(d.r * 2)} is outside the three roles${d.free ? " (data-dot=\"free\")" : ""}`, value: d.r * 2, where: d.where }));
    }
    return out;
  },
  summarize(findings, ctx) {
    const { ringBy, dotBy, ringSteps } = collect(ctx.icons);
    const md = [`**Rings** (stroked, full or overlap-cut; steps = used by ≥ 3 icons: ${ringSteps.join(", ")})`, "", "| r | Rings | Icons | Examples |", "|---|---|---|---|"];
    for (const z of ringBy) md.push(`| ${fmt(z.value)} | ${z.members.length} | ${z.icons.length} | ${z.icons.slice(0, 6).join(", ")} |`);
    md.push("", "**Dots** (solid circles)", "", "| ⌀ | Role | Dots | Icons | Examples |", "|---|---|---|---|---|");
    for (const z of dotBy) md.push(`| ${fmt(z.value * 2)} | ${DOT_ROLES[z.value] ?? "free"} | ${z.members.length} | ${z.icons.length} | ${z.icons.slice(0, 6).join(", ")} |`);
    return md.join("\n");
  },
};
