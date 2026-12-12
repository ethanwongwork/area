// Angles: every straight segment's direction, and every straight-to-straight corner. Set scope (the histogram of the
// free icons' angles sets the "common angles"); every finding names its icon. Rules (data.rule):
//   lattice    an icon on the default lattice (no data-angles) with a segment off 0/45/90/135 by more than 0.01°: error
//              (the lint fails these; the audit confirms zero). Filled-only masks (fills, gaps, insets, which the lint does
//              not hold to the lattice) are listed as info.
//   near-axis  in a `free` or `radial` icon, a segment 0.2°–3° off 0, 45, 90 or 135 (and at least 0.5 long): almost
//              axis-aligned or almost a lattice diagonal, a slanted line that should be straight (warn). Radial icons'
//              spokes are free by declaration, so they are info.
//   near-common in a free or radial icon, a segment 0.2°–1° off one of the set's other common angles (clusters of the free
//              icons' angles carrying ≥ 8 segments in ≥ 3 icons, e.g. 30/60, the 1:2 slope's 26.57/63.43): info.
//   acute      every straight-to-straight join's interior angle: under 45° is what the lint fails (unless data-acute);
//              45°–60° is the band where the docs (fail under 60°) and the lint (45°) disagree: listed as info so the
//              owner can settle it.
import { finding, nodes, round, cluster1d, histogram } from "../core.mjs";
import { fmt, lineAngle, neighbours, pt, subpathsOf, synthetic, turnBetween } from "./_geom.mjs";
import { symmetricSubpath } from "./_construct.mjs";

/** Why a near-axis slant is meant, or null: an n-fold star's or polygon's own edge (the pentagram's 44.27°), a taper (a
 *  near-vertical or near-horizontal edge whose mirror across the drawing's axis is drawn too: handshake's cuffs), or a
 *  common tangent of two arcs (its angle is solved by the arcs: infinity's crossing). */
function meant(icon, el, si, i, s, a) {
  const sp = el.subpaths[si];
  const collinear = (t, u) => Math.abs((u.p0[0] - t.p0[0]) * (t.p1[1] - t.p0[1]) - (u.p0[1] - t.p0[1]) * (t.p1[0] - t.p0[0])) / t.length < 0.01 && Math.abs((u.p1[0] - t.p0[0]) * (t.p1[1] - t.p0[1]) - (u.p1[1] - t.p0[1]) * (t.p1[0] - t.p0[0])) / t.length < 0.01;
  for (const o of icon.elements) for (const osp of o.subpaths) {
    const n = symmetricSubpath(osp, 0.01);
    if (n && (osp === sp || osp.segments.some(u => u.type === "L" && collinear(u, s)))) return `the edge of a ${n}-fold symmetric shape (its own angle)`;
  }
  const off = Math.min(Math.abs(a - 90), a, 180 - a);
  if (off <= 3) {
    const vertical = Math.abs(a - 90) < 45;
    const mirror = p => vertical ? [16 - p[0], p[1]] : [p[0], 16 - p[1]];
    const m0 = mirror(s.p0), m1 = mirror(s.p1), near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
    for (const o of icon.elements) for (const osp of o.subpaths) for (const u of osp.segments)
      if (u !== s && u.type === "L" && ((near(u.p0, m0) && near(u.p1, m1)) || (near(u.p0, m1) && near(u.p1, m0)))) return "a taper: its mirror across the drawing's axis is drawn too";
  }
  const [prev, next] = neighbours(sp, i);
  if (prev?.type === "A" && next?.type === "A" && Math.abs(turnBetween(prev.tangentAt(1), s.tangentAt(0))) < 0.2 && Math.abs(turnBetween(s.tangentAt(1), next.tangentAt(0))) < 0.2) return "a common tangent of two arcs: the arcs set its angle";
  return null;
}

const AXES = [0, 45, 90, 135, 180];
const offAxis = a => Math.min(...AXES.map(x => Math.abs(a - x)));
const nearestAxis = a => AXES.reduce((b, x) => Math.abs(a - x) < Math.abs(a - b) ? x : b, 0) % 180;

/** Rotate segment s about its midpoint to angle `to` (degrees, folded): the replacement end point keeping p0, and keeping the length. */
function straighten(s, to) {
  const L = s.length, dx = s.p1[0] - s.p0[0], dy = s.p1[1] - s.p0[1];
  // keep the direction's sense: choose to or to + 180 nearer the actual direction
  const actual = Math.atan2(dy, dx) * 180 / Math.PI;
  const cands = [to, to + 180, to - 180].map(t => ({ t, d: Math.abs(((actual - t + 540) % 360) - 180) }));
  const t = cands.sort((a, b) => a.d - b.d)[0].t * Math.PI / 180;
  const axisEnd = [s.p0[0] + L * Math.cos(t), s.p0[1] + L * Math.sin(t)];
  // for an axis, the cleaner fix is to copy one coordinate
  if (to % 90 === 0) return to === 0 ? `make it horizontal: end at ${pt([s.p1[0], s.p0[1]])} (or start at ${pt([s.p0[0], s.p1[1]])})` : `make it vertical: end at ${pt([s.p0[0], s.p1[1]])} (or start at ${pt([s.p1[0], s.p0[1]])})`;
  return `put it on the ${to}° diagonal: end at ${pt(axisEnd)} keeping the start and length (then on the lattice, x ${to === 45 ? "−" : "+"} y whole)`;
}

function straights(icon) {
  const out = [];
  for (const { el, sp, si } of subpathsOf(icon)) sp.segments.forEach((s, i) => { if (s.type === "L" && s.length > 1e-6 && !synthetic(s)) out.push({ el, si, i, s, a: lineAngle(s) }); });
  return out;
}

export default {
  id: "angles",
  title: "Angles: the lattice, near misses, acute corners",
  scope: "set",
  describe: "Every straight segment's direction (folded to 0–180°). Lattice icons: anything off 0/45/90/135 by more than 0.01° is an error (the lint should already fail it). Free and radial icons: segments 0.2°–3° off an axis or the 45° diagonal (length ≥ 0.5) are near misses (warn; info in radial icons), and 0.2°–1° off the free icons' other common angles are info. Straight-to-straight joins with an interior angle of 45°–60° are listed (info) to settle the docs-vs-lint threshold; under 45° without data-acute is warn.",
  run(icons) {
    const out = [], free = [], rows = new Map(icons.map(i => [i.name, straights(i)]));
    for (const icon of icons) if (icon.angles !== "lattice") for (const r of rows.get(icon.name)) if (r.s.length >= 0.5) free.push({ icon: icon.name, a: r.a });
    // the set's common non-lattice angles
    const offs = free.filter(f => offAxis(f.a) > 3);
    const common = cluster1d(offs.map(f => f.a), 0.05).filter(c => c.count >= 8 && new Set(offs.filter(f => f.a >= c.min - 1e-9 && f.a <= c.max + 1e-9).map(f => f.icon)).size >= 3).map(c => ({ a: round(c.centre, 3), n: c.count }));
    this._common = common; this._free = free; this._acute = [];
    for (const icon of icons) {
      const lattice = icon.angles === "lattice", radial = icon.angles === "radial";
      for (const { el, si, i, s, a } of rows.get(icon.name)) {
        const off = offAxis(a), where = { element: el.index, subpath: si, segment: i, point: s.p1.map(v => round(v)) }, what = `${pt(s.p0)} → ${pt(s.p1)}`;
        if (lattice) {
          if (off > 0.01) out.push(finding({ icon, check: "angles", severity: el.filledOnly ? "info" : "error",
            message: `lattice: segment ${what} runs at ${fmt(a, 3)}°, off the 0/45/90 lattice by ${fmt(off, 3)}° in a lattice icon${el.filledOnly ? ` [filled-only ${el.role}]` : ""}`,
            value: round(a, 4), expected: nearestAxis(a), where, fix: `${straighten(s, nearestAxis(a))}; or declare data-angles="free" if the angle is meant`, data: { rule: "lattice" } }));
          continue;
        }
        if (s.length < 0.5) continue;
        if (off >= 0.2 && off <= 3) {
          const why = meant(icon, el, si, i, s, a);
          out.push(finding({ icon, check: "angles", severity: radial || el.filledOnly || why ? "info" : "warn",
            message: `near-axis: segment ${what} runs at ${fmt(a, 3)}°, ${fmt(off, 2)}° off ${nearestAxis(a)}°: almost ${nearestAxis(a) % 90 ? "a lattice diagonal" : nearestAxis(a) ? "vertical" : "horizontal"}${radial ? " (radial icon)" : ""}${el.filledOnly ? ` [filled-only ${el.role}]` : ""}${why ? `; ${why}` : ""}`,
            value: round(a, 4), expected: nearestAxis(a), where, fix: why ? "none: the angle is meant" : straighten(s, nearestAxis(a)), data: { rule: "near-axis", off: round(off, 3), meant: why } }));
          continue;
        }
        if (off <= 3) continue;
        const c = common.map(c => ({ ...c, d: Math.abs(a - c.a) })).sort((x, y) => x.d - y.d)[0];
        if (c && c.d >= 0.2 && c.d <= 1) out.push(finding({ icon, check: "angles", severity: "info",
          message: `near-common: segment ${what} runs at ${fmt(a, 3)}°, ${fmt(c.d, 2)}° off the set's common ${c.a}° (${c.n} segments)`,
          value: round(a, 4), expected: c.a, where, fix: `rotate it to ${c.a}° (${straighten(s, c.a).replace(/^put it on the .*?: /, "")}) if it is meant to match`, data: { rule: "near-common", common: c.a } }));
      }
      // acute straight-to-straight corners
      for (const { el, sp, si } of subpathsOf(icon)) for (const n of nodes(sp)) {
        const a = sp.segments[n.from], b = sp.segments[n.to];
        if (a.type !== "L" || b.type !== "L" || synthetic(a) || synthetic(b)) continue;
        if (n.interior >= 60 - 1e-9) continue;
        const sharp = icon.flags.acute === "sharp";
        const band = n.interior >= 45 - 1e-9;
        this._acute.push({ icon: icon.name, interior: n.interior, band, sharp, filledOnly: el.filledOnly });
        out.push(finding({ icon, check: "angles", severity: band || sharp || el.filledOnly ? "info" : "warn",
          message: `acute: straight corner of ${fmt(n.interior, 2)}° at ${pt(n.point)}${band ? " (45°–60°: fails the docs' 60° rule, passes the lint's 45°)" : sharp ? " (data-acute=\"sharp\")" : " (under the lint's 45°)"}${el.filledOnly ? ` [filled-only ${el.role}]` : ""}`,
          value: round(n.interior, 3), expected: "≥ 60 (docs) / ≥ 45 (lint)", where: { element: el.index, subpath: si, segment: n.to, point: n.point.map(v => round(v)) },
          fix: band ? "settle the threshold; to pass 60°, open the angle or fillet the corner at r 1 (icon-geometry fillet)" : "open the angle, fillet it at r 1, or record data-acute=\"sharp\"",
          data: { rule: "acute", band: band ? "45-60" : "under-45", sharp } }));
      }
    }
    return out;
  },
  summarize(findings) {
    const rules = {}; for (const f of findings) { const k = `${f.data.rule} ${f.severity}`; rules[k] = (rules[k] ?? 0) + 1; }
    const lat = findings.filter(f => f.data.rule === "lattice" && (f.severity === "error" || f.originalSeverity === "error")).length, latMask = findings.filter(f => f.data.rule === "lattice").length - lat;
    const hist = histogram(this._free.map(f => f.a), { bin: 7.5, min: 0, max: 180 }).filter(b => b.count).map(b => `${fmt(b.lo, 1)}–${fmt(b.hi, 1)}° ${b.count}`).join(", ");
    const band = this._acute.filter(a => a.band && !a.filledOnly), bandIcons = [...new Set(band.map(a => a.icon))];
    const under = this._acute.filter(a => !a.band && !a.filledOnly);
    return [`By rule: ${Object.entries(rules).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}. Outline segments off the lattice in lattice icons: **${lat}** (the lint keeps this at 0); filled-only mask segments off it: ${latMask}.`, "",
      `Free/radial segment angles (length ≥ 0.5, folded 0–180°, 7.5° bins): ${hist}.`, "",
      `Common non-lattice angles (≥ 8 segments in ≥ 3 icons): ${this._common.map(c => `${c.a}° (${c.n})`).join(", ") || "none"}.`, "",
      `Acute straight corners, outline: 45°–60° **${band.length}** in ${bandIcons.length} icons (${bandIcons.join(", ")}); under 45° ${under.length} (${under.filter(a => a.sharp).length} in data-acute icons): ${[...new Set(under.map(a => a.icon))].join(", ")}.`].join("\n");
  },
};
