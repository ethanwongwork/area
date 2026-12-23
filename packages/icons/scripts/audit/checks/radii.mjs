// Radii: one ladder, concentric nests, no cusps, one radius per container. Set scope (the ladder and the container
// distribution need the whole set); every finding names its icon. Rules (data.rule):
//   ladder      every radius use (path arcs, rect rx, circles) with its role. The de-facto ladder is the values that carry
//               the uses (≥ 20 uses in ≥ 5 icons); the documented ladder is construction-system.md's. A picked radius
//               within 0.06 of a ladder value but not on it is a near miss (warn); a computed radius that a construction
//               explains (tangent fillet, √2/2 multiple, chord-solved semicircle) is not; a radius used once in the whole
//               set is a singleton (info). A computed radius nothing explains stays unclassified (info).
//   concentric  nested corners (two 90° corner arcs facing the same way, sides parallel at offset d): r_in should be
//               r_out − d (warn when off by more than 0.05; info when r_out − d is under the 0.5 floor, so the inner
//               corner cannot follow). Arcs and circles whose centres are 0.02–0.4 apart (meant concentric, are not): warn.
//   cusp        a stroked arc with r under half the source stroke (0.625): the inner edge collapses to a point. Under the
//               documented 0.5 it is warn; 0.5 itself (bell base, flash notches, pencil shoulders) is info. A fillet on a
//               corner of 60° or less under r 0.75 is warn, 0.75–1 info (construction-system.md: acute corners take r 1).
//   container   the frame corners of one container (a rect, or a closed path of axis-aligned sides and 90° fillets) should
//               share one radius (warn); each container's radius against the frame rule (1 where the short side is 3.5 or
//               more, 0.5 under 3.5; warn when it differs and the radius is a corner radius under 2.5); across the set, containers of the
//               same size (w × h to 0.5) that use a minority radius (under 25% of the bucket while one radius holds 50%).
import { finding, round, cluster1d, nodes } from "../core.mjs";
import { DOC_LADDER, DEG, R2, arcRole, axisAligned, dist, fmt, neighbours, pt, radiusUses, stroked, subpathsOf, turnBetween } from "./_geom.mjs";
import { centreSwing, scaledCopy } from "./_construct.mjs";

const NEAR = 0.06, CUSP = 1.25 / 2, FLOOR = 0.5;
const key = r => round(r, 4);

// ---------------------------------------------------------------- ladder
export const family = u => u.role === "dot" ? "dot" : "line";   // filled dots have their own three sizes
export function ladderOf(uses) {
  const by = new Map(), fam = { dot: new Map(), line: new Map() };
  const add = (m, u) => { const k = key(u.r); const e = m.get(k) ?? m.set(k, { r: k, uses: 0, icons: new Set(), roles: {} }).get(k); e.uses++; e.icons.add(u.icon); e.roles[u.role] = (e.roles[u.role] ?? 0) + 1; };
  for (const u of uses) { if (u.r === null) continue; add(by, u); add(fam[family(u)], u); }
  const values = [...by.values()].sort((a, b) => a.r - b.r);
  const pick = m => [...m.values()].filter(v => v.uses >= 20 && v.icons.size >= 5).map(v => v.r);
  const docDots = [0.75, 0.875, 1], docLine = DOC_LADDER.map(l => l.r).filter(r => r !== 0.875);
  const ladders = { dot: [...new Set([...pick(fam.dot), ...docDots])].sort((a, b) => a - b), line: [...new Set([...pick(fam.line), ...docLine])].sort((a, b) => a - b) };
  const defacto = [...new Set([...pick(fam.dot), ...pick(fam.line)])].sort((a, b) => a - b);
  return { values, defacto, ladders, ladder: ladders.line, by, fam };
}

function ladderFindings(icons, uses) {
  const { ladders, by, fam } = ladderOf(uses), out = [], groups = new Map();
  for (const u of uses) {
    if (u.r === null || u.solved === true) continue;   // elliptic; computed and explained (not a ladder question)
    const ladder = ladders[family(u)], k = key(u.r);
    if (ladder.includes(k)) continue;
    const gk = `${u.icon}|${k}|${family(u)}`;
    (groups.get(gk) ?? groups.set(gk, []).get(gk)).push(u);
  }
  for (const us of groups.values()) {
    const u = us[0], ladder = ladders[family(u)], k = key(u.r), e = fam[family(u)].get(k);
    const L = ladder.filter(v => Math.abs(v - u.r) <= NEAR + 1e-9).sort((a, b) => Math.abs(a - u.r) - Math.abs(b - u.r))[0];
    const n = us.length, here = n > 1 ? ` (${n} uses in this icon)` : "";
    const base = { icon: u.icon, check: "radii", where: u.where };
    if (L !== undefined) {
      const lu = fam[family(u)].get(key(L))?.uses ?? 0;
      const computed = u.solved === null;   // 3+ decimals off the grid: may have been solved for a fit the audit cannot see
      const roles = [...new Set(us.map(x => x.role))].join(", ");
      out.push(finding({ ...base, severity: computed ? "info" : "warn",
        message: `ladder: ${u.kind} radius ${fmt(u.r, 4)} (${roles})${here} is ${fmt(Math.abs(u.r - L), 4)} from the ladder's ${L}: a near miss (${e.uses} use${e.uses > 1 ? "s" : ""} of ${fmt(u.r, 4)} in the set, ${lu} of ${L})${computed ? "; computed (3+ decimals), so it may be solved for a fit: check before snapping" : ""}`,
        value: k, expected: L, fix: `use r ${L}${u.kind === "arc" ? " (re-solve the tangent points with icon-geometry fillet or reradius.py so the shape keeps its ends)" : ""}`,
        data: { rule: "ladder", kind: computed ? "near-miss-computed" : "near-miss", role: roles, count: n, uses: e.uses, ladderUses: lu, elements: [...new Set(us.map(x => x.where.element))] } }));
    } else if (e.uses === n && new Set(us.map(x => x.icon)).size === 1 && e.icons.size === 1 && n === 1) {
      out.push(finding({ ...base, severity: "info",
        message: `ladder: ${u.kind} radius ${fmt(u.r, 4)} (${u.role}) is used once in the whole set${u.solved === null ? ", computed with no construction found" : ""}`,
        value: k, expected: "a ladder value or a solved radius", fix: `use a ladder radius (${ladder.filter(v => v <= 6).join(", ")}) unless the shape needs this one; record why`,
        data: { rule: "ladder", kind: "singleton", role: u.role, unclassified: u.solved === null } }));
    } else if (u.solved === null) {
      out.push(finding({ ...base, severity: "info",
        message: `ladder: computed radius ${fmt(u.r, 4)} (${u.role})${here} with no construction found: unclassified (${e.uses} uses in the set)`,
        value: k, expected: null, fix: "record how it is solved, or snap it to the ladder", data: { rule: "ladder", kind: "unclassified", role: u.role, count: n } }));
    }
  }
  return out;
}

// ---------------------------------------------------------------- concentric
function arcsOf(icon) {
  const out = [];
  for (const { el, sp, si } of subpathsOf(icon)) {
    if (el.dot) continue;   // a dot sits where it is placed, not on a centre
    sp.segments.forEach((s, i) => {
      if (s.type !== "A" || !s.circular) return;
      const [prev, next] = neighbours(sp, i);
      const fillet = prev?.type === "L" && next?.type === "L" && Math.abs(turnBetween(prev.tangentAt(1), s.tangentAt(0))) < 1 && Math.abs(turnBetween(s.tangentAt(1), next.tangentAt(0))) < 1;
      out.push({ s, el, si, i, fillet });
    });
  }
  return out;
}
const norm = a => ((a % 360) + 360) % 360;
const angSet = s => [norm(s.startAngle), norm(s.endAngle)].sort((a, b) => a - b);
const sameCorner = (a, b) => { const x = angSet(a), y = angSet(b); return Math.abs(x[0] - y[0]) < 1 && Math.abs(x[1] - y[1]) < 1; };
const within = (s, ang) => { const a0 = s.startAngle, d = s.delta, t = ((norm(ang - a0) + (d < 0 ? -360 : 0)) / d); return t >= 0 && t <= 1; };
const overlaps = (a, b) => [0, 0.25, 0.5, 0.75, 1].some(t => within(b, a.startAngle + a.delta * t)) || [0, 0.5, 1].some(t => within(a, b.startAngle + b.delta * t));

function concentric(icon) {
  const arcs = arcsOf(icon), out = [], seenCircle = new Set();
  const loc = x => ({ element: x.el.index, subpath: x.si, segment: x.i, point: x.s.p1.map(v => round(v)) });
  for (let p = 0; p < arcs.length; p++) for (let q = p + 1; q < arcs.length; q++) {
    const A = arcs[p], B = arcs[q];
    if (A.el === B.el && A.si === B.si) continue;
    const a = A.s, b = B.s;
    const corner = A.fillet && B.fillet && Math.abs(Math.abs(a.delta) - 90) < 2 && Math.abs(Math.abs(b.delta) - 90) < 2 && sameCorner(a, b);
    if (corner) {
      const us = angSet(a).map(t => [Math.cos(t / DEG), Math.sin(t / DEG)]);
      const ds = us.map(u => (a.centre[0] * u[0] + a.centre[1] * u[1] + a.r) - (b.centre[0] * u[0] + b.centre[1] * u[1] + b.r));
      let [O, I, d0, d1] = ds[0] > 0 && ds[1] > 0 ? [A, B, ds[0], ds[1]] : ds[0] < 0 && ds[1] < 0 ? [B, A, -ds[0], -ds[1]] : [null];
      if (!O) continue;
      const d = (d0 + d1) / 2;
      if (Math.abs(d0 - d1) > 0.1 || d < 0.5 || d > 4) continue;
      if (dist(a.centre, b.centre) > Math.SQRT2 * (d + 0.1) + 0.05) continue;
      // the two corners must belong to nested shapes: each arc's neighbours run along the sides
      const ro = O.s.r, ri = I.s.r, ideal = ro - d, e = Math.abs(ri - Math.max(0, ideal));
      if (e <= 0.05) continue;
      const g45 = (d * Math.SQRT2 + (Math.SQRT2 - 1) * (ri - ro)) / d;
      const floor = ideal < FLOOR;
      out.push(finding({ icon, check: "radii", severity: floor ? "info" : "warn",
        message: `concentric: nested corners r ${fmt(ro)} (outer) and r ${fmt(ri)} (inner) at offset ${fmt(d)}: ${floor ? `r_out − d = ${fmt(ideal)} is under the 0.5 floor, so the inner corner cannot follow; the gap at the corner is ×${fmt(g45, 2)} the side gap` : `the inner should be r ${fmt(ideal)} (r_out − d); off by ${fmt(e)}, so the gap at the corner is ×${fmt(g45, 2)} the side gap`}`,
        value: round(ri, 4), expected: round(Math.max(0, ideal), 4), where: loc(I),
        fix: floor ? `none needed unless the corner gap reads uneven; or grow the outer radius to ${fmt(d + FLOOR)} so the inner can be ${FLOOR}` : `set the inner corner to r ${fmt(ideal)} (or the outer to r ${fmt(ri + d)}) so both corners share a centre (outer centre ${pt(O.s.centre)})`,
        data: { rule: "concentric", kind: "nested-corner", outer: { element: O.el.index, r: round(ro, 4), centre: O.s.centre.map(v => round(v)) }, inner: { element: I.el.index, r: round(ri, 4), centre: I.s.centre.map(v => round(v)) }, d: round(d, 4), g45: round(g45, 3), floor } }));
      continue;
    }
    const cd = dist(a.centre, b.centre);
    if (cd <= 0.02 || cd > 0.4 || Math.abs(a.r - b.r) < 0.25 || Math.abs(a.delta) < 30 || Math.abs(b.delta) < 30 || !overlaps(a, b)) continue;
    const pk = [A.el.index, A.si, B.el.index, B.si].join(":");
    if (seenCircle.has(pk)) continue; seenCircle.add(pk);
    const [O, I] = a.r > b.r ? [A, B] : [B, A];
    // a near-semicircle's solved centre swings with its rounded ends (folder-search): within that swing it is precision,
    // not placement
    const swing = Math.max(centreSwing(a), centreSwing(b));
    const precision = cd <= 2 * swing + 0.005;
    const close = cd <= 0.1 && !precision;   // calibrated: 0.03–0.06 offsets are cut arcs that missed their centre; 0.1–0.4 are mostly marks placed on purpose (a smile's mouth, a gear in a cut)
    out.push(finding({ icon, check: "radii", severity: close ? "warn" : "info",
      message: `concentric: ${O.el.tag === "circle" ? "circle" : "arc"} r ${fmt(O.s.r)} at ${pt(O.s.centre)} and ${I.el.tag === "circle" ? "circle" : "arc"} r ${fmt(I.s.r)} at ${pt(I.s.centre)} are ${fmt(cd, 3)} off centre: ${close ? "meant concentric, are not" : precision ? `within the ${fmt(swing, 3)} a near-semicircle's centre moves with its rounded ends (a precision artefact: write 4 decimals or an exact semicircle to tell)` : "possibly meant concentric (or placed on purpose)"}`,
      value: round(cd, 4), expected: 0, where: loc(I),
      fix: `move the ${I.el.tag === "circle" ? "inner circle's centre" : "inner arc's ends"} to share ${pt(O.s.centre)} (or the outer's to ${pt(I.s.centre)})`,
      data: { rule: "concentric", kind: precision ? "precision" : "off-centre", outer: O.el.index, inner: I.el.index, swing: round(swing, 4) } }));
  }
  return out;
}

// ---------------------------------------------------------------- cusp
// Small radii on the ladder's quarter steps (0.25, 0.5) are drawn on purpose (star notches, brace points, finger slots,
// the type family's A apex, bank's eaves); a uniformly scaled copy of another icon's part keeps its source's radii scaled
// (person-star's star ×0.36). Both are listed as info; anything else under the floor warns.
const ONLADDER = [0.25, 0.5];
function cusps(icon, icons) {
  const out = [], seen = new Set();
  for (const { el, sp, si } of subpathsOf(icon)) {
    if (!stroked(el)) continue;
    const scaled = scaledCopy(icon, el, si, icons);
    sp.segments.forEach((s, i) => {
      if (s.type !== "A" || !s.circular) return;
      if (el.tag === "rect" && i !== sp.segments.findIndex(x => x.type === "A")) return;   // one report per rect
      const k = `${round(s.centre[0], 3)},${round(s.centre[1], 3)},${round(s.r, 3)}`; if (seen.has(k)) return; seen.add(k);
      const where = { element: el.index, subpath: si, segment: el.tag === "path" ? i : null, point: s.p1.map(v => round(v)) };
      const ladder = ONLADDER.some(v => Math.abs(s.r - v) < 1e-6);
      const why = Math.abs(s.r - 0.5) < 1e-6 ? "the documented 0.5 corner: soft transitions, notches, shoulders" : ladder ? "r 0.25, on the ladder's quarter step: a drawn point" : scaled ? `a ×${fmt(scaled.factor, 3)} scaled copy of ${scaled.icon}'s part` : null;
      if (s.r < CUSP - 1e-9) {
        out.push(finding({ icon, check: "radii", severity: why ? "info" : "warn",
          message: `cusp: stroked ${el.tag === "path" ? "arc" : el.tag} r ${fmt(s.r, 4)} is under half the stroke (${CUSP}): its inner edge collapses to a point${why ? ` (${why})` : ""}`,
          value: round(s.r, 4), expected: why ? round(s.r, 4) : `≥ ${FLOOR}`, where,
          fix: why ? "none: explained" : `use r ${FLOOR} (the documented smallest corner) or r 0.75${el.tag === "circle" ? "; or draw it as a dot" : ""}`,
          data: { rule: "cusp", kind: "inner-cusp", documented: !!why, scaled: scaled?.icon ?? null } }));
      }
      if (el.tag !== "path") return;
      const [prev, next] = neighbours(sp, i);
      if (!(prev?.type === "L" && next?.type === "L")) return;
      if (Math.abs(turnBetween(prev.tangentAt(1), s.tangentAt(0))) > 1 || Math.abs(turnBetween(s.tangentAt(1), next.tangentAt(0))) > 1) return;
      const corner = 180 - Math.abs(s.delta);   // the angle the two lines would make
      if (corner > 60 + 1e-6 || corner < 5 || s.r >= 1 - 1e-9) return;   // under 5°: a round end between parallels, not a corner
      const sharp = icon.flags.acute === "sharp";
      out.push(finding({ icon, check: "radii", severity: s.r < 0.75 - 1e-9 && !sharp && !why ? "warn" : "info",
        message: `cusp: the fillet on a ${fmt(corner, 1)}° corner is r ${fmt(s.r, 4)}: under the acute-corner minimum (r 1; 0.75 on small points)${sharp ? " (icon is data-acute=\"sharp\")" : why ? ` (${why})` : ""}`,
        value: round(s.r, 4), expected: 1, where,
        fix: `fillet the corner at r 1 (icon-geometry fillet) or open the angle past 60°`,
        data: { rule: "cusp", kind: "acute-fillet", corner: round(corner, 2) } }));
    });
  }
  return out;
}

// ---------------------------------------------------------------- containers
/** Containers in an icon: [{ el, si, box [x0,y0,x1,y1], w, h, radii (frame corners), kind }]. */
export function containersOf(icon) {
  const out = [];
  for (const { el, sp, si } of subpathsOf(icon, { filledOnly: false })) {
    if (el.tag === "circle") continue;
    if (el.tag === "rect") {
      const arc = sp.segments.find(s => s.type === "A"); if (!arc) continue;
      const [x0, y0, x1, y1] = el.bbox;
      out.push({ el, si, box: el.bbox, w: x1 - x0, h: y1 - y0, radii: [arc.r ?? Math.min(arc.rx, arc.ry)], arcs: sp.segments.filter(s => s.type === "A"), kind: "rect" });
      continue;
    }
    if (!sp.closed || sp.segments.some(s => s.type === "C" || s.type === "Q")) continue;
    const segs = sp.segments.filter(s => s.length > 1e-9);
    if (!segs.every(s => s.type === "L" ? axisAligned(s, 1e-3) : s.type === "A" && s.circular && Math.abs(Math.abs(s.delta) - 90) < 2)) continue;
    const boxes = segs.map(s => s.bbox()), box = [Math.min(...boxes.map(b => b[0])), Math.min(...boxes.map(b => b[1])), Math.max(...boxes.map(b => b[2])), Math.max(...boxes.map(b => b[3]))];
    // one frame turns one way all round; an outline with a reflex corner is several shapes joined (a boolean union,
    // kanban's columns, blocks' L): its corners belong to its parts, not to its bounding box
    const turns = [...nodes(sp).map(n => n.turn), ...segs.filter(g => g.type === "A").map(g => g.delta)].filter(t => Math.abs(t) > 1);
    const composite = turns.some(t => Math.sign(t) !== Math.sign(turns[0]));
    if (composite) { out.push({ el, si, box: null, composite: true }); continue; }
    const corners = [[box[0], box[1], 1, 1], [box[2], box[1], -1, 1], [box[2], box[3], -1, -1], [box[0], box[3], 1, -1]];
    const radii = [], arcs = [];
    for (const [cx, cy, sx, sy] of corners) {
      const a = segs.find(s => s.type === "A" && Math.abs(s.centre[0] - (cx + sx * s.r)) < 0.01 && Math.abs(s.centre[1] - (cy + sy * s.r)) < 0.01);
      if (a) { radii.push(a.r); arcs.push(a); }
    }
    if (radii.length >= 2) out.push({ el, si, box, w: box[2] - box[0], h: box[3] - box[1], radii, arcs, kind: "path" });
  }
  return out;
}
// The frame rule (corrected 2026-12-22, review I-11). It expected 1.5 on a frame 9 × 7 or more and 1 on 5 to 8, the
// 2026-11-01 scale. The outline system of 2026-12-03 (SYSTEM.md section 4 with ROLLOUT amendment 1, approved by the owner
// and applied to every source) retired 1.5: the part's short side picks 1 or 0.5. 175 of the audit's warnings were frames
// that follow it. A box under 5 long is still left to the ladder and the cusp rule.
export const frameRule = (w, h) => { const L = Math.max(w, h), S = Math.min(w, h); return L < 5 - 1e-9 ? null : S >= 3.5 - 1e-9 ? 1 : 0.5; };

function containerFindings(icons) {
  const out = [], all = [];
  containersOf.cache = new Map(icons.map(i => [i.name, containersOf(i)]));
  for (const icon of icons) {
    for (const c of containersOf.cache.get(icon.name)) {
      if (c.composite) { out.push(finding({ icon, check: "radii", severity: "info", message: "container: a composite outline (a reflex corner: several shapes joined) is not one frame; its corners follow its parts", where: { element: c.el.index, subpath: c.si, segment: null, point: null }, data: { rule: "container", kind: "composite" } })); continue; }
      const solid = c.el.paint === "fill";   // an unstroked solid: the frame rule is a stroked centre-line radius
      const where = { element: c.el.index, subpath: c.si, segment: null, point: [round(c.box[0]), round(c.box[1])] };
      const size = `${fmt(c.w)} × ${fmt(c.h)}`;
      const set = [...new Set(c.radii.map(key))];
      if (set.length > 1) out.push(finding({ icon, check: "radii", severity: "warn",
        message: `container: the ${size} frame mixes corner radii ${set.join(", ")}`,
        value: set, expected: "one radius", where,
        fix: `use one radius for every frame corner (${frameRule(c.w, c.h) ?? set[0]} by the frame rule), or record the pair as documented`,
        data: { rule: "container", kind: "mixed", radii: set } }));
      const r = Math.max(...c.radii), want = frameRule(c.w, c.h);
      const pill = r >= Math.min(c.w, c.h) / 2 - 1e-6;   // fully round ends: the rule cannot apply
      const shared = c.arcs?.some(a => containersOf.cache.get(icon.name).some(o => o !== c && o.w * o.h > c.w * c.h && o.arcs?.some(b => dist(a.centre, b.centre) < 0.01 && Math.abs(a.r - b.r) < 1e-6)));
      all.push({ icon: icon.name, w: c.w, h: c.h, r: key(r), where, skip: pill || shared || solid });
      if (want !== null && Math.abs(r - want) > 1e-6 && r < 2.5 && set.length === 1 && !pill && !shared)
        out.push(finding({ icon, check: "radii", severity: solid ? "info" : "warn",
          message: `container: the ${size} frame has corner r ${fmt(r)}; the frame rule gives r ${want} (short side ${want === 1 ? "3.5 or more" : "under 3.5"})${solid ? " [an unstroked solid: the rule is for stroked frames' centre-lines]" : ""}`,
          value: key(r), expected: want, where,
          fix: `set the corners to r ${want} (reradius.py keeps the frame's edges), unless the object's roundness is its shape (then record it)`,
          data: { rule: "container", kind: "frame-rule", w: round(c.w, 3), h: round(c.h, 3) } }));
    }
  }
  // across the set: per size bucket
  const buckets = new Map();
  for (const c of all) { const k = `${Math.round(Math.max(c.w, c.h) * 2) / 2}×${Math.round(Math.min(c.w, c.h) * 2) / 2}`; (buckets.get(k) ?? buckets.set(k, []).get(k)).push(c); }
  const table = [];
  for (const [k, cs] of buckets) {
    const counts = {}; for (const c of cs) counts[c.r] = (counts[c.r] ?? 0) + 1;
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    table.push({ size: k, n: cs.length, counts: sorted });
    if (cs.length < 4 || sorted[0][1] / cs.length < 0.5) continue;
    for (const c of cs) if (counts[c.r] / cs.length < 0.25 && !c.skip && c.r < 2.5)
      out.push(finding({ icon: c.icon, check: "radii", severity: "warn",
        message: `container: ${k} frames use r ${sorted[0][0]} (${sorted[0][1]} of ${cs.length}); this one uses r ${c.r} (${counts[c.r]})`,
        value: c.r, expected: Number(sorted[0][0]), where: c.where,
        fix: `use r ${sorted[0][0]} like the other ${k} frames, or record why this object is rounder`,
        data: { rule: "container", kind: "minority", bucket: k } }));
  }
  containerFindings.table = table.sort((a, b) => b.n - a.n);
  return out;
}

// ---------------------------------------------------------------- check
let lastTable = [], lastLadder = null;
export default {
  id: "radii",
  title: "Radii: ladder, concentric nests, cusps, containers",
  scope: "set",
  describe: "Every radius in the set with its role (frame corner, fillet, round end, lobe, ring, dot, curve, semicircle). ladder: near misses within 0.06 of the ladder (de-facto values with ≥ 20 uses in ≥ 5 icons, plus the documented ones) are warn; singletons and computed-but-unexplained radii are info. concentric: nested corners whose inner radius is not r_out − d, and arcs or circles 0.02–0.4 off a shared centre (warn). cusp: stroked arcs under r 0.625 (warn under 0.5; 0.5 is documented, info) and fillets on corners of 60° or less under r 0.75 (warn) or 1 (info). container: mixed frame-corner radii, the frame rule (1; 0.5 where the short side is under 3.5) and minority radii within a frame size (warn).",
  run(icons) {
    const uses = [];
    for (const icon of icons) for (const u of radiusUses(icon, icons)) uses.push({ ...u, icon: icon.name });
    lastLadder = { ...ladderOf(uses), total: uses.length, roles: uses.reduce((m, u) => (m[u.role] = (m[u.role] ?? 0) + 1, m), {}) };
    const out = [...ladderFindings(icons, uses), ...containerFindings(icons)];
    lastTable = containerFindings.table;
    for (const icon of icons) out.push(...concentric(icon), ...cusps(icon, icons));
    return out;
  },
  summarize(findings) {
    const L = lastLadder; if (!L) return "";
    const doc = new Map(DOC_LADDER.map(l => [l.r, l.role]));
    const top = [...L.values].sort((a, b) => b.uses - a.uses).slice(0, 24);
    const lines = [`${L.total} radius uses, ${L.values.length} distinct values. Roles: ${Object.entries(L.roles).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ")}.`, "",
      "De-facto ladder (≥ 20 uses in ≥ 5 icons) against the documented one:", "", "| r | uses | icons | in docs | main roles |", "|---|---|---|---|---|"];
    for (const r of [...new Set([...L.defacto, ...doc.keys()])].sort((a, b) => a - b)) {
      const e = L.by.get(key(r));
      lines.push(`| ${r} | ${e?.uses ?? 0} | ${e?.icons.size ?? 0} | ${doc.has(r) ? doc.get(r) : "—"} | ${e ? Object.entries(e.roles).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join(", ") : ""} |`);
    }
    lines.push("", `Line ladder in use (arcs, rects, rings): ${L.ladders.line.join(", ")}. Dot ladder: ${L.ladders.dot.join(", ")}.`, "", `Most used: ${top.map(v => `${v.r} × ${v.uses}`).join(", ")}.`);
    const cl = cluster1d(L.values.flatMap(v => Array(v.uses).fill(v.r)).filter(r => r <= 8), 0.02).filter(c => c.max - c.min > 1e-6);
    lines.push("", `Clusters with spread (eps 0.02): ${cl.map(c => `${fmt(c.min, 4)}–${fmt(c.max, 4)} (${c.count})`).join(", ") || "none"}.`);
    const rules = {}; for (const f of findings) { const k = `${f.data.rule}/${f.data.kind} ${f.severity}`; rules[k] = (rules[k] ?? 0) + 1; }
    lines.push("", `Findings by rule: ${Object.entries(rules).map(([k, v]) => `${k} ${v}`).join(", ")}.`, "", "Container corner radius by frame size (long × short, to 0.5; buckets of 4 or more):", "", "| size | n | radii (count) |", "|---|---|---|");
    for (const t of lastTable.filter(t => t.n >= 4)) lines.push(`| ${t.size} | ${t.n} | ${t.counts.map(([r, n]) => `${r} (${n})`).join(", ")} |`);
    return lines.join("\n");
  },
};
