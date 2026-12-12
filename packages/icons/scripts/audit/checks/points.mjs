// Is every point intentional (points): nodes that could go, joins that miss, ends that stop short, node counts.
// Rules (data.rule):
//   redundant-node   error  a node between two collinear lines (turn < 0.5°, node within 0.01 of the outer chord) or
//                           between two arcs of one circle in one direction that one arc could draw (not a split
//                           semicircle, not a full turn: see segments' arc-flags). warn for a near-straight bend
//                           (turn < 0.5° but the node 0.01 or more off the chord). The closing node of a closed
//                           subpath is reported as a start placed mid-edge. Joins inside <circle>/<rect> are skipped.
//   degenerate-curve warn   a C/Q whose handles lie on the chord (within 0.01): a line drawn as a curve
//   near-duplicate   error  a zero-length or < 0.05 segment inside a longer subpath (a lone zero-length stroke is a
//                           round dot: info), and two nodes of different subpaths/elements (or non-consecutive in
//                           one) 0.002–0.05 apart: a join that misses. Below 0.002 is the written precision.
//   near-end         warn   an open end of a stroked outline subpath 0.002–0.3 from another stroked subpath's
//                           centre-line (or end): a T or corner that stops short or runs past. 0.3 is the reach the
//                           filled variant's free-end retraction uses (generate.mjs retractFreeEnds).
//   count            info   on-path node count per icon (outline elements; a circle counts 2, a rect its edges and
//                           corners); modified z of log(count) within the keyline class, z > 3.5 flagged "complex".
import { finding, gridOf, median, mad, modifiedZ, round } from "../core.mjs";
import { dist, elLabel, sameCircle, fmt, live, nearestOnSegment, nodePoints, pt, ruleTable, synthetic, table, turnBetween } from "./_points-lib.mjs";

const ID = "points";
const PREC = 0.002, NEAR = 0.05, REACH = 0.3;

// Another subpath whose open end lands on this point (a T or a corner meeting here): the node marks a junction.
// Shared mid-path nodes do not count: a filled-only twin repeats the outline's nodes, split arcs and all.
function anchorAt(icon, el, p) {
  for (const o of icon.elements)
    for (const n of nodePoints(o)) if (n.end && dist(n.point, p) <= PREC) return o === el ? `its own subpath ${n.subpath}` : elLabel(o);
  return null;
}

function redundant(icon, el, out) {
  el.subpaths.forEach((sp, si) => {
    const segs = sp.segments, n = segs.length;
    const pairs = [];
    for (let k = 0; k + 1 < n; k++) pairs.push([k, k + 1, false]);
    if (sp.closed && n > 2) pairs.push([n - 1, 0, true]);
    for (const [ia, ib, closing] of pairs) {
      const a = segs[ia], b = segs[ib];
      if (!live(a) || !live(b) || synthetic(a) || synthetic(b)) continue;
      const node = b.p0, turn = turnBetween(a, b), where = { element: el.index, subpath: si, segment: ib, point: node };
      const anchor = anchorAt(icon, el, node);   // another element meets here: the node marks a junction
      const nodeName = closing ? `the start node of subpath ${si}` : `node ${ib} of subpath ${si}`;
      if (a.type === "L" && b.type === "L" && Math.abs(turn) < 0.5) {
        // how far the node sits off the chord that would replace both lines
        const dx = b.p1[0] - a.p0[0], dy = b.p1[1] - a.p0[1], L = Math.hypot(dx, dy);
        const off = L > 1e-9 ? Math.abs((node[0] - a.p0[0]) * dy - (node[1] - a.p0[1]) * dx) / L : 0;
        const exact = off < 0.01;
        out.push(finding({
          icon, check: ID, severity: exact && !closing && !anchor ? "error" : "warn",
          message: exact
            ? `${elLabel(el)}: ${nodeName} ${pt(node)} sits on a straight run (turn ${fmt(turn)}°)${closing ? ": the subpath starts mid-edge" : ""}${anchor ? `; ${anchor} meets it here` : ""}`
            : `${elLabel(el)}: ${nodeName} ${pt(node)} bends a straight run by ${fmt(turn)}° (${fmt(off)} off the chord)`,
          value: round(turn, 3), expected: 0, where,
          fix: closing
            ? `start subpath ${si} at ${pt(a.p0)} (the previous corner) so ${pt(node)} is not needed, or at the next corner ${pt(b.p1)}`
            : exact ? `delete node ${ib} of subpath ${si} ${pt(node)}: one line ${pt(a.p0)}→${pt(b.p1)}` : `straighten: move ${pt(node)} onto the line ${pt(a.p0)}→${pt(b.p1)} and delete it, or make the bend a deliberate corner`,
          data: { rule: "redundant-node", kind: "collinear", turn: round(turn, 4), offChord: round(off, 4), closing, anchor },
        }));
      }
      if (sameCircle(a, b) && Math.sign(a.delta) === Math.sign(b.delta)) {
        const sum = Math.abs(a.delta + b.delta);
        if (Math.abs(sum - 180) < 0.5 || sum > 359.5) continue;   // a split semicircle or a whole turn: arc-flags
        out.push(finding({
          icon, check: ID, severity: closing || anchor ? "warn" : "error",
          message: `${elLabel(el)}: ${nodeName} ${pt(node)} splits one arc (r ${fmt(a.r)} about ${pt(a.centre)}, ${fmt(Math.abs(a.delta))}° + ${fmt(Math.abs(b.delta))}°)${anchor ? `; ${anchor} meets it here` : ""}`,
          value: round(sum, 3), where,
          fix: closing
            ? `start subpath ${si} at ${pt(a.p0)} and draw ${pt(a.p0)}→${pt(b.p1)} as one arc`
            : `delete node ${ib} of subpath ${si} ${pt(node)}: one arc A${fmt(a.r)} ${fmt(a.r)} 0 ${sum > 180 ? 1 : 0} ${a.delta > 0 ? 1 : 0} ${fmt(b.p1[0])} ${fmt(b.p1[1])}`,
          data: { rule: "redundant-node", kind: "same-circle", sweep: round(sum, 3), closing, anchor },
        }));
      }
    }
    // a curve whose handles lie on its chord
    segs.forEach((s, k) => {
      if ((s.type !== "C" && s.type !== "Q") || !live(s)) return;
      const ctrl = s.type === "C" ? [s.c1, s.c2] : [s.c1];
      const { d: d1 } = nearestOnSegment(ctrl[0], { type: "L", p0: s.p0, p1: s.p1 });
      const d2 = ctrl[1] ? nearestOnSegment(ctrl[1], { type: "L", p0: s.p0, p1: s.p1 }).d : 0;
      if (Math.max(d1, d2) < 0.01)
        out.push(finding({ icon, check: ID, severity: "warn", message: `${elLabel(el)}: segment ${k} of subpath ${si} is a ${s.cmd} whose handles lie on its chord: a straight line`,
          where: { element: el.index, subpath: si, segment: k, point: s.p0 }, fix: `write segment ${k} as L${fmt(s.p1[0])} ${fmt(s.p1[1])}`, data: { rule: "degenerate-curve" } }));
    });
  });
}

const onCentreLine = (p, el) => el.subpaths.some(sp => sp.segments.some(s => live(s) && nearestOnSegment(p, s, 0.002).d <= PREC));

function duplicates(icon, out) {
  // inside a subpath: zero-length and near-zero segments
  for (const el of icon.elements) el.subpaths.forEach((sp, si) => {
    const lone = sp.segments.every(s => s.length < NEAR);
    sp.segments.forEach((s, k) => {
      if (synthetic(s) || s.length >= NEAR) return;
      const zero = s.length < 1e-9;
      if (lone) {
        out.push(finding({ icon, check: ID, severity: "info", message: `${elLabel(el)}: subpath ${si} is ${zero ? "a zero-length stroke" : `a ${fmt(s.length)} stroke`} (a round dot)`,
          where: { element: el.index, subpath: si, segment: k, point: s.p0 }, fix: `if a dot is meant, draw it as <circle> with a dot role radius`, data: { rule: "near-duplicate", kind: "dot-stroke" } }));
        return;
      }
      out.push(finding({
        icon, check: ID, severity: "error",
        message: `${elLabel(el)}: segment ${k} of subpath ${si} (${s.cmd}${s.degenerate ? `, ${s.degenerate}` : ""}) is ${zero ? "zero-length" : `${fmt(s.length)} long`} at ${pt(s.p0)}${zero ? "" : `→${pt(s.p1)}`}`,
        value: round(s.length, 4), where: { element: el.index, subpath: si, segment: k, point: s.p0 },
        fix: zero ? `delete segment ${k} of subpath ${si} (the repeated point ${pt(s.p1)})` : `merge ${pt(s.p0)} and ${pt(s.p1)}: one point, the segment deleted`,
        data: { rule: "near-duplicate", kind: zero ? "zero-length" : "near-zero", cmd: s.cmd },
      }));
    });
  });
  // across subpaths and elements: nodes that nearly meet
  const all = icon.elements.flatMap(el => nodePoints(el).map(n => ({ ...n, el })));
  const seen = new Set();
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j], d = dist(a.point, b.point);
    if (d <= PREC || d >= NEAR) continue;
    const same = a.el === b.el && a.subpath === b.subpath;
    if (same) {   // consecutive nodes are segment ends (handled above); a closed subpath's last node and start likewise
      const sp = a.el.subpaths[a.subpath], n = sp.segments.length;
      if (Math.abs(a.node - b.node) <= 1 || (sp.closed && Math.abs(a.node - b.node) === n - 1)) continue;
    }
    const key = [a.el.index, a.subpath, a.node, b.el.index, b.subpath, b.node].join(":"); if (seen.has(key)) continue; seen.add(key);
    const where = { element: b.el.index, subpath: b.subpath, segment: b.node ? b.node - 1 : null, point: b.point };
    // Explained (info): one point drawn only in the filled variant and the other only in the outline (a fill's chord
    // corner and a line copy's cut end are different constructions that never render together); or one node lies on the
    // other element's centre-line (a line ending on a curve, not at its tangent point: a T, not a missed node).
    const variants = (a.el.filledOnly && b.el.role === "line") || (b.el.filledOnly && a.el.role === "line");
    const onOther = a.el !== b.el && (onCentreLine(a.point, b.el) || onCentreLine(b.point, a.el));
    const why = variants ? "drawn in different variants (filled-only and outline-only): they never meet" : onOther ? "one ends on the other's centre-line (a T onto a curve, not a missed node)" : null;
    out.push(finding({
      icon, check: ID, severity: why ? "info" : "error",
      message: `${elLabel(a.el)} subpath ${a.subpath} node ${a.node} ${pt(a.point)} and ${a.el === b.el ? `subpath ${b.subpath}` : `${elLabel(b.el)} subpath ${b.subpath}`} node ${b.node} ${pt(b.point)} miss by ${fmt(d)}${why ? `: ${why}` : ""}`,
      value: round(d, 4), expected: 0, where,
      fix: why ? "none needed" : `make them one point: move ${pt(b.point)} to ${pt(a.point)} (or both to the construction's point)`,
      data: { rule: "near-duplicate", kind: same ? "self" : a.el === b.el ? "cross-subpath" : "cross-element", other: { element: a.el.index, subpath: a.subpath, node: a.node }, explained: why },
    }));
  }
}

// Where the end's own direction meets the other subpath (so a join keeps the stroke's angle), or null.
function alongOwnDirection(end, dir, osp) {
  let best = null;
  for (const s of osp.segments) {
    if (!live(s)) continue;
    const pts = s.type === "L" ? [s.p0, s.p1] : s.sample(0.01);
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], e = [b[0] - a[0], b[1] - a[1]], den = dir[0] * e[1] - dir[1] * e[0];
      if (Math.abs(den) < 1e-9) continue;
      const w = [a[0] - end[0], a[1] - end[1]], t = (w[0] * e[1] - w[1] * e[0]) / den, u = (w[0] * dir[1] - w[1] * dir[0]) / den;
      if (u < -1e-9 || u > 1 + 1e-9 || Math.abs(t) > REACH + 0.3) continue;
      if (!best || Math.abs(t) < Math.abs(best.t)) best = { t, q: [end[0] + t * dir[0], end[1] + t * dir[1]] };
    }
  }
  return best;
}
// The sharp corner a fillet rounds: where the straight neighbours of the arc nearest p meet (or null).
function unroundedCorner(osp, p) {
  let best = null;
  osp.segments.forEach((s, k) => {
    if (s.type !== "A" || !live(s)) return;
    const n = osp.segments.length, prev = osp.segments[(k - 1 + n) % n], next = osp.segments[(k + 1) % n];
    if (prev?.type !== "L" || next?.type !== "L") return;
    const d1 = [prev.p1[0] - prev.p0[0], prev.p1[1] - prev.p0[1]], d2 = [next.p1[0] - next.p0[0], next.p1[1] - next.p0[1]], den = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(den) < 1e-9) return;
    const w = [next.p0[0] - prev.p0[0], next.p0[1] - prev.p0[1]], t = (w[0] * d2[1] - w[1] * d2[0]) / den, c = [prev.p0[0] + t * d1[0], prev.p0[1] + t * d1[1]];
    if (!best || dist(c, p) < dist(best, p)) best = c;
  });
  return best;
}

function nearEnds(icon, out, byName = new Map()) {
  const strokes = icon.elements.filter(el => el.inOutline && (el.paint === "stroke" || el.paint === "both"));
  for (const el of strokes) el.subpaths.forEach((sp, si) => {
    if (sp.closed || !sp.segments.some(live)) return;
    const first = sp.segments.find(live), last = sp.segments.findLast(live);
    if (dist(sp.start, sp.end) < NEAR) return;   // returns to its start: syntax / near-duplicate
    for (const [end, seg, tangentOut, label] of [[sp.start, first, first.tangentAt(0).map(v => -v), "start"], [sp.end, last, last.tangentAt(1), "end"]]) {
      let best = null;
      for (const other of strokes) other.subpaths.forEach((osp, oi) => {
        if (other === el && oi === si) return;
        for (const s of osp.segments) {
          if (!live(s)) continue;
          const r = nearestOnSegment(end, s);
          if (!best || r.d < best.d) best = { ...r, other, oi };
        }
      });
      if (!best || best.d <= PREC || best.d > REACH) continue;
      const v = [best.q[0] - end[0], best.q[1] - end[1]];
      const ahead = v[0] * tangentOut[0] + v[1] * tangentOut[1];
      const how = ahead > 0.5 * best.d ? "stops short of" : ahead < -0.5 * best.d ? "runs past" : "sits beside";
      // Explained (info): pieces of one data-part (the fold's sliding pieces), a cut (extended past the silhouette
      // when filled), an end beside (not into) a stroke, and an end kept on the 1/4 grid where the exact meeting
      // point is off the 1/16 grid (the grid's price). A short stop is hidden in the other stroke's ink (the cap
      // stays inside it); a run past shows as a bump of that size beyond the other stroke's far edge.
      const onGrid = end.every(c => { const g = gridOf(c); return g !== null && g >= 0.25; });
      const qOff = best.q.some(c => Math.abs(c * 16 - Math.round(c * 16)) > 0.016);
      // the join that keeps the stroke's direction, and what it would do to the gaps round it
      const along = seg.type === "L" ? alongOwnDirection(end, tangentOut, best.other.subpaths[best.oi]) : null;
      const target = along?.q ?? best.q;
      const floorHit = gapFloorHit(icon, el, si, label, target, best.other);
      const corner = unroundedCorner(best.other.subpaths[best.oi], end);
      const base = baseIcon(icon, byName), inherited = base && base.elements.some(o => nodePoints(o).some(n => n.end && dist(n.point, end) <= PREC));
      const why = el.part && el.part === best.other.part ? `pieces of one data-part="${el.part}"`
        : el.role === "cut" || best.other.role === "cut" ? "a cut (extended past the silhouette when filled)"
        : how === "sits beside" ? "beside, not into, the other stroke"
        : corner && dist(corner, end) <= 0.01 ? "it ends on the other shape's sharp corner, before that corner's fillet (the inks overlap fully)"
        : how === "stops short of" && floorHit && best.d < 0.5625 ? `joining would leave ${fmt(floorHit.d)} between centre-lines to ${elLabel(floorHit.el)} (${floorHit.floor === "steps" ? "between the gap scale's steps" : "under the 2.25 floor"}); the cap already sits inside the other stroke's ink`
        : inherited ? `the base icon ${base.name} ends here too (keep the base icon exactly)`
        : how === "stops short of" && onGrid && qOff ? "the end is kept on the grid; the exact meeting point is off it" : null;
      out.push(finding({
        icon, check: ID, severity: why ? "info" : "warn",
        message: `${elLabel(el)} subpath ${si} ${label} ${pt(end)} ${how} ${best.other === el ? `subpath ${best.oi}` : `${elLabel(best.other)} subpath ${best.oi}`} by ${fmt(best.d)}${how === "runs past" ? " (a bump beyond its far edge)" : ""}${why ? `: ${why}` : ""}`,
        value: round(best.d, 4), expected: 0, where: { element: el.index, subpath: si, segment: label === "start" ? 0 : sp.segments.length - 1, point: end },
        fix: seg.type === "L" && !along ? `no join keeps this stroke's direction (its line misses the other stroke within reach): part them by a gap step, or keep it` : `move the ${label} ${pt(end)} to ${pt(target)} on the other stroke's centre-line${along ? ", along the stroke's own direction" : ""} (or part them by a gap step)${floorHit ? `; check the gap: the moved end would be ${fmt(floorHit.d)} from ${elLabel(floorHit.el)}` : ""}`,
        data: { rule: "near-end", how, explained: why, other: { element: best.other.index, subpath: best.oi } },
      }));
    }
  });
}

// A family base: the icon named by dropping the last -suffix (image-off → image).
function baseIcon(icon, byName) { const i = icon.name.lastIndexOf("-"); return i > 0 ? byName.get(icon.name.slice(0, i)) ?? null : null; }
// Moving an end to q: does it come under the gap floor (2.25 between centre-lines) or into a near miss of the scale
// (2.75–2.875, 3.125–3.625 between centre-lines) against a third stroke it was clear of? { el, d, floor } or null.
function gapFloorHit(icon, el, si, label, q, target) {
  const sp = el.subpaths[si], seg = label === "start" ? sp.segments.find(live) : sp.segments.findLast(live);
  const from = label === "start" ? seg.p1 : seg.p0, moved = { type: "L", p0: q, p1: from }, orig = { type: "L", p0: label === "start" ? sp.start : sp.end, p1: from };
  const band = d => d < 2.25 - 0.01 ? "2.25 floor" : (d > 2.75 + 0.01 && d < 2.875 - 0.01) || (d > 3.125 + 0.01 && d < 3.625 - 0.01) ? "steps" : null;
  for (const o of icon.elements) {
    if (o === el || o === target || !o.inOutline || o.paint === "fill") continue;
    let dNew = Infinity, dOld = Infinity;
    for (const osp of o.subpaths) for (const s of osp.segments) {
      if (!live(s)) continue;
      for (const t of [0, 0.25, 0.5, 0.75, 1]) { const p = [moved.p0[0] + (moved.p1[0] - moved.p0[0]) * t, moved.p0[1] + (moved.p1[1] - moved.p0[1]) * t], p2 = [orig.p0[0] + (orig.p1[0] - orig.p0[0]) * t, orig.p0[1] + (orig.p1[1] - orig.p0[1]) * t]; dNew = Math.min(dNew, nearestOnSegment(p, s).d); dOld = Math.min(dOld, nearestOnSegment(p2, s).d); }
    }
    const b = band(dNew);
    if (b && !band(dOld) && dNew < dOld) return { el: o, d: dNew, floor: b };
  }
  return null;
}

export function nodeCount(icon) {
  let n = 0;
  for (const el of icon.elements) {
    if (!el.inOutline) continue;
    if (el.tag === "circle") { n += 2; continue; }
    for (const sp of el.subpaths) n += sp.segments.filter(live).length + (sp.closed ? 0 : 1);
  }
  return n;
}

export default {
  id: ID,
  title: "Points: redundant nodes, missed joins, near ends, node count",
  scope: "set",
  describe: "Every point intentional: nodes deletable without changing the drawing (collinear lines, one circle's split arcs), degenerate curves, zero-length and near-zero segments, nodes 0.002–0.05 apart that should be one, open ends 0.002–0.3 from another stroke (a T that stops short or runs past), and node count as a robust outlier per keyline class.",
  run(icons) {
    const out = [], byName = new Map(icons.map(i => [i.name, i]));
    for (const icon of icons) {
      for (const el of icon.elements) redundant(icon, el, out);
      duplicates(icon, out);
      nearEnds(icon, out, byName);
    }
    // node count per keyline class
    const groups = new Map();
    for (const icon of icons) { const k = icon.keyline ?? "none"; (groups.get(k) ?? groups.set(k, []).get(k)).push({ icon, n: nodeCount(icon) }); }
    this._counts = [];
    for (const [k, rows] of groups) {
      const logs = rows.map(r => Math.log(r.n)), med = median(logs), m = mad(logs, med);
      for (const r of rows) {
        const z = modifiedZ(Math.log(r.n), med, m);
        this._counts.push({ name: r.icon.name, keyline: k, n: r.n, z });
        if (z > 3.5) out.push(finding({ icon: r.icon, check: ID, severity: "info", message: `${r.n} nodes: complex for the ${k} class (median ${fmt(Math.exp(med))}, z ${fmt(z)})`,
          value: r.n, expected: round(Math.exp(med), 1), fix: "look for parts that could be one path, split arcs or extra nodes; complex by nature is fine", data: { rule: "count", z: round(z, 2), keyline: k } }));
      }
    }
    return out;
  },
  summarize(findings) {
    const lines = [ruleTable(findings)];
    if (this._counts?.length) {
      const byK = new Map(); for (const c of this._counts) (byK.get(c.keyline) ?? byK.set(c.keyline, []).get(c.keyline)).push(c.n);
      lines.push("", "Node count per keyline class (outline elements):", "", table(["Keyline", "icons", "median", "p90", "max"], [...byK].map(([k, v]) => { v.sort((a, b) => a - b); return [k, v.length, median(v), v[Math.floor(v.length * 0.9)], v.at(-1)]; })));
      const watch = this._counts.filter(c => c.z > 2.5).sort((a, b) => b.z - a.z);
      lines.push("", `Flagged complex (z > 3.5): ${this._counts.filter(c => c.z > 3.5).length}; watch (2.5 < z ≤ 3.5): ${watch.filter(c => c.z <= 3.5).map(c => `${c.name} ${c.n} (z ${fmt(c.z)})`).join(", ") || "none"}.`);
      lines.push("", `Most nodes: ${[...this._counts].sort((a, b) => b.n - a.n).slice(0, 10).map(c => `${c.name} ${c.n}`).join(", ")}.`);
    }
    return lines.join("\n");
  },
};
