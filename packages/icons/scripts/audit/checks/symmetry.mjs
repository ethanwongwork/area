// symmetry.mirror: near-symmetric icons are the defects (research.md C.10). For each icon, about the vertical axis and
// the horizontal axis:
//   raster: IoU of the outline ink (weight 1.125, 8 px/unit) with its mirror, about the grid centre 8, the ink box's
//           centre and the best axis in 6.5–9.5 (1/8 steps);
//   nodes:  every on-path point of the outline (segment ends, dot centres) mirrored about that axis, and its distance
//           to the nearest centre-line (so node splits don't count; only geometry does).
// warn when the icon is near-symmetric: IoU ≥ 0.93 about the best axis, at least 60% of its nodes land on the mirrored
//   drawing within 0.02, and some land 0.02–0.5 off it (the worst pairs are listed);
// warn when the icon is symmetric (every node within 0.02, IoU ≥ 0.98) about an axis 0.05–0.45 off 8 that is not the
//   lattice's 0.25 for a pointed shape (centring rule) — reported as info when it is 0.25 and the icon has diagonals.
// Rotational: radial icons (data-angles radial, or ≥ 4 straight rays aimed at one centre) need equal angular steps and
//   equal ray radii: warn on steps 0.2–5° off the pattern, radii 0.02–0.3 off the group's median.
import { finding, round, inkBox, median } from "../core.mjs";
import { strokes, nearestOnPolys, polyline, fmt, pt, sub, len, dist, groupBy } from "./_parts-lib.mjs";

const ID = "symmetry.mirror";
const IOU_NEAR = 0.93, NODE_OK = 0.02, NODE_NEAR = 0.45;   // 0.5 is a deliberate half-pixel move (1× rule), not a slip

function mirrorIoU(r, axis, a) {
  const { w, h, scale, data } = r;
  let mn = 0, mx = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = data[j * w + i];
    // mirrored coordinate of this pixel centre, as a fractional pixel index
    const f = axis === "x" ? (2 * a - (i + 0.5) / scale) * scale - 0.5 : (2 * a - (j + 0.5) / scale) * scale - 0.5;
    const k0 = Math.floor(f), t = f - k0;
    const at = k => { if (k < 0 || k >= (axis === "x" ? w : h)) return 0; return axis === "x" ? data[j * w + k] : data[k * w + i]; };
    const m = at(k0) * (1 - t) + at(k0 + 1) * t;
    mn += Math.min(v, m); mx += Math.max(v, m);
  }
  return mx ? mn / mx : 1;
}

/** Centre-line polylines and nodes of the outline (strokes, outline fills and dots). */
export function geometryOf(icon) {
  const polys = [], nodes = [], circles = [];
  icon.elements.forEach((el, ei) => {
    if (!el.inOutline) return;
    if (el.dot) { const c = [Number(el.attrs.cx), Number(el.attrs.cy)]; circles.push({ c, r: Number(el.attrs.r), dot: true }); nodes.push({ p: c, ei, si: 0, circle: { r: Number(el.attrs.r), dot: true } }); return; }
    el.subpaths.forEach((sp, si) => {
      polys.push(polyline(sp, 0.02));
      const segs = sp.segments.filter(s => s.length > 1e-6);
      if (el.tag === "circle") { const r = Number(el.attrs.r); circles.push({ c: segs[0].centre, r, dot: false }); nodes.push({ p: segs[0].centre, ei, si, circle: { r, dot: false } }); return; }
      if (segs.length) nodes.push({ p: segs[0].p0, ei, si });
      for (const s of segs) nodes.push({ p: s.p1, ei, si });
    });
  });
  return { polys, nodes, circles };
}
const mirror = (p, axis, a) => axis === "x" ? [2 * a - p[0], p[1]] : [p[0], 2 * a - p[1]];

function nodeErrors(geo, axis, a) {
  return geo.nodes.map(n => {
    const m = mirror(n.p, axis, a);
    if (n.circle) {   // a circle's partner is a circle of the same radius and kind: compare centres
      const same = geo.circles.filter(c => c.dot === n.circle.dot && Math.abs(c.r - n.circle.r) < 0.02);
      const best = same.reduce((b, c) => { const d = dist(c.c, m); return !b || d < b.d ? { d, q: c.c } : b; }, null);
      return { ...n, m, e: best ? best.d : Infinity, q: best?.q ?? m };
    }
    const { d, q } = nearestOnPolys(m, geo.polys); return { ...n, m, e: d, q };
  });
}

function rotational(icon) {
  const out = [];
  // rays: single straight subpaths whose line runs through a common centre
  const rays = strokes(icon).filter(s => s.segs.length === 1 && s.segs[0].type === "L" && !s.sp.closed && s.segs[0].length >= 0.5);
  const centres = [[8, 8]];
  for (const c of centres) {
    const aimed = rays.map(s => {
      const g = s.segs[0], d = sub(g.p1, g.p0), L = len(d), off = Math.abs((c[0] - g.p0[0]) * d[1] - (c[1] - g.p0[1]) * d[0]) / L;
      const r0 = dist(g.p0, c), r1 = dist(g.p1, c), mid = [(g.p0[0] + g.p1[0]) / 2, (g.p0[1] + g.p1[1]) / 2];
      return { s, off, inner: Math.min(r0, r1), outer: Math.max(r0, r1), angle: (Math.atan2(mid[1] - c[1], mid[0] - c[0]) * 180 / Math.PI + 360) % 360 };
    }).filter(r => r.off < 0.1 && r.inner > 0.5);
    if (aimed.length < 4) continue;
    aimed.sort((a, b) => a.angle - b.angle);
    const steps = aimed.map((r, k) => ((aimed[(k + 1) % aimed.length].angle - r.angle) + 360) % 360 || 360);
    const base = Math.min(...steps.filter(s => s > 1));
    // each step should be a whole multiple of the base step (a loader's missing ray is two steps)
    const unitStep = 360 / Math.round(360 / base);
    for (const [k, st] of steps.entries()) {
      const mult = Math.max(1, Math.round(st / unitStep)), err = st - mult * unitStep;
      if (Math.abs(err) >= 0.2 && Math.abs(err) <= 5) out.push({ kind: "step", ray: aimed[k], next: aimed[(k + 1) % aimed.length], err, unitStep, centre: c });
    }
    for (const prop of ["inner", "outer"]) {
      // ray groups by length class (a sun's long and short rays are two groups)
      for (const grp of groupBy(aimed, r => Math.round((r.outer - r.inner) / 0.35))) {
        const rs = grp[1]; if (rs.length < 3) continue;
        const m = median(rs.map(r => r[prop]));
        for (const r of rs) { const e = r[prop] - m; if (Math.abs(e) >= 0.02 && Math.abs(e) <= 0.3) out.push({ kind: prop, ray: r, err: e, median: m, centre: c }); }
      }
    }
  }
  // closed radial outlines (gear teeth): vertex radii in classes, each class at a periodic angular rhythm
  for (const s of strokes(icon)) {
    if (!s.sp.closed || s.segs.length < 12 || icon.angles !== "radial") continue;
    const verts = s.segs.map(g => g.p0), c = [verts.reduce((t, v) => t + v[0], 0) / verts.length, verts.reduce((t, v) => t + v[1], 0) / verts.length];
    const cls = groupBy(verts.map(v => ({ v, r: dist(v, c), a: (Math.atan2(v[1] - c[1], v[0] - c[0]) * 180 / Math.PI + 360) % 360 })), x => Math.round(x.r / 0.4));
    for (const [, vs] of cls) {
      if (vs.length < 6) continue;
      const m = median(vs.map(x => x.r));
      for (const x of vs) { const e = x.r - m; if (Math.abs(e) >= 0.02 && Math.abs(e) <= 0.3) out.push({ kind: "vertex-radius", v: x.v, err: e, median: m, s, centre: c }); }
      vs.sort((p, q) => p.a - q.a);
      const steps = vs.map((x, k) => ((vs[(k + 1) % vs.length].a - x.a) + 360) % 360);
      const period = steps.length % 2 === 0 && Math.abs(steps[0] - steps[1]) > 0.5 ? 2 : 1;
      for (let k = 0; k < steps.length; k++) {
        const e = steps[k] - steps[(k + period) % steps.length];
        if (Math.abs(e) >= 0.2 && Math.abs(e) <= 5) out.push({ kind: "vertex-step", v: vs[k].v, err: e, s, centre: c, period });
      }
    }
  }
  return out;
}

export default {
  id: ID,
  title: "Mirror and rotational symmetry",
  scope: "icon",
  describe: "Mirror symmetry about the vertical and horizontal axes (raster IoU at weight 1.125 and node-to-mirrored-drawing "
    + "distance): near-symmetric icons (IoU ≥ 0.93, ≥ 60% of nodes matched, others 0.02–0.5 off) and symmetric icons on an "
    + "axis 0.05–0.45 off 8 warn. Radial icons: equal angular steps and ray radii.",
  run(icon, ctx) {
    const out = [];
    const r = ctx.raster(icon, { stroke: 1.125 });
    const box = inkBox(r); if (!box) return out;
    const geo = geometryOf(icon);
    icon._symmetry = {};
    for (const axis of ["x", "y"]) {
      const boxC = axis === "x" ? (box[0] + box[2]) / 2 : (box[1] + box[3]) / 2;
      let best = { a: 8, iou: mirrorIoU(r, axis, 8) };
      for (let a = 6.5; a <= 9.5 + 1e-9; a += 1 / 8) { const iou = mirrorIoU(r, axis, a); if (iou > best.iou + 1e-9) best = { a, iou }; }
      // the node test decides the axis: try the raster's best, the ink box's centre and 8, keep the best-matched
      const cands = [...new Set([best.a, Math.round(boxC * 16) / 16, 8])].map(a => {
        const errs = nodeErrors(geo, axis, a);
        return { a, errs, ok: errs.filter(e => e.e < NODE_OK).length / errs.length, iou: mirrorIoU(r, axis, a) };
      }).sort((p, q) => q.ok - p.ok || q.iou - p.iou);
      const c = cands[0];
      icon._symmetry[axis] = { axis: c.a, iou: round(c.iou, 4), matched: round(c.ok, 3), iou8: round(mirrorIoU(r, axis, 8), 4), near: c.errs.filter(e => e.e >= NODE_OK && e.e <= NODE_NEAR).length, far: c.errs.filter(e => e.e > NODE_NEAR).length };
      // a subpath none of whose nodes meets its mirror is asymmetric on purpose (a play mark, a curved arrow, ragged
      // text lines): its near misses are not slips
      const bySub = groupBy(c.errs, e => `${e.ei}:${e.si}`);
      // (a node on the axis is its own mirror and proves nothing)
      const onAxis = e => Math.abs((axis === "x" ? e.p[0] : e.p[1]) - c.a) < NODE_OK;
      const partial = new Set([...bySub].filter(([, es]) => { const off = es.filter(e => !onAxis(e)); return off.some(e => e.e < NODE_OK) && off.filter(e => e.e >= NODE_OK).length <= off.length / 2; }).map(([k]) => k));
      const near = c.errs.filter(e => e.e >= NODE_OK && e.e <= NODE_NEAR && (partial.has(`${e.ei}:${e.si}`) || e.circle)).sort((p, q) => q.e - p.e);
      const far = c.errs.filter(e => e.e > NODE_NEAR).length;
      const label = axis === "x" ? `the vertical axis x = ${fmt(c.a)}` : `the horizontal axis y = ${fmt(c.a)}`;
      if (c.iou >= IOU_NEAR && c.ok >= 0.6 && near.length && far <= near.length) {
        const worst = near.slice(0, 3).map(e => `${pt(e.p)} (element ${e.ei}) mirrors to ${pt(e.m)}, ${fmt(e.e)} off the drawing`).join("; ");
        out.push(finding({ icon, check: ID, severity: "warn",
          message: `near-symmetric about ${label} (IoU ${fmt(c.iou)}, ${Math.round(c.ok * 100)}% of nodes matched): ${near.length} node(s) 0.02–0.5 off their mirror: ${worst}`,
          value: round(near[0].e, 4), expected: 0, where: { element: near[0].ei, subpath: near[0].si, point: near[0].p },
          fix: `make the halves mirror images about ${axis} = ${fmt(c.a)}: move ${pt(near[0].p)} to ${pt(mirror(near[0].q, axis, c.a))} (the mirror of its partner ${pt(near[0].q)}), or move the partner to ${pt(near[0].m)}`,
          data: { axis, at: c.a, iou: round(c.iou, 4), matched: round(c.ok, 3), worst: near.slice(0, 5).map(e => ({ point: e.p, mirrored: e.m, off: round(e.e, 4), element: e.ei })) } }));
      }
      const off = c.a - 8;
      if (!near.length && !far && c.iou >= 0.98 && Math.abs(off) >= 0.05 && Math.abs(off) <= 0.45) {
        const lattice = Math.abs(Math.abs(off) - 0.25) < 1e-6 && geo.polys.length && icon.elements.some(el => el.subpaths.some(sp => sp.segments.some(s => s.type === "L" && Math.abs(Math.abs(s.p1[0] - s.p0[0]) - Math.abs(s.p1[1] - s.p0[1])) < 1e-6 && s.length > 0.5)));
        out.push(finding({ icon, check: ID, severity: lattice ? "info" : "warn",
          message: `symmetric about ${label}, ${fmt(off)} off the grid centre${lattice ? " (a 0.25 lattice offset for a shape with diagonals: the centring rule allows it)" : ""}`,
          value: round(c.a, 4), expected: 8, where: { element: 0, point: axis === "x" ? [c.a, 8] : [8, c.a] },
          fix: lattice ? null : `move the whole drawing ${fmt(-off)} along ${axis} so its axis is 8 (or ${fmt(off > 0 ? 8.5 : 7.5)} if a long stroke must stay on a half pixel)` }));
      }
    }
    for (const rf of rotational(icon)) {
      if (rf.kind === "step") out.push(finding({ icon, check: ID, severity: "warn",
        message: `radial rays about ${pt(rf.centre)}: the step after the ray at ${fmt(rf.ray.angle, 1)}° is ${fmt(rf.err, 2)}° off the ${fmt(rf.unitStep, 2)}° rhythm`, value: round(rf.err, 3), expected: 0,
        where: { element: rf.ray.s.ei, subpath: rf.ray.s.si, point: rf.ray.s.segs[0].p0 }, fix: `put every ray on a multiple of ${fmt(rf.unitStep, 2)}° about ${pt(rf.centre)}` }));
      else if (rf.kind === "inner" || rf.kind === "outer") out.push(finding({ icon, check: ID, severity: "warn",
        message: `radial ray at ${fmt(rf.ray.angle, 1)}°: its ${rf.kind} end is ${fmt(rf.err)} off the rays' ${fmt(rf.median)} from ${pt(rf.centre)}`, value: round(rf.ray[rf.kind], 4), expected: round(rf.median, 4),
        where: { element: rf.ray.s.ei, subpath: rf.ray.s.si, point: rf.ray.s.segs[0].p0 }, fix: `start and end every ray of this length at the same radii (${rf.kind} ${fmt(rf.median)})` }));
      else out.push(finding({ icon, check: ID, severity: "warn",
        message: rf.kind === "vertex-radius" ? `radial outline vertex ${pt(rf.v)} is ${fmt(rf.err)} off its class radius ${fmt(rf.median)} about ${pt(rf.centre)}` : `radial outline: the angular step after ${pt(rf.v)} differs by ${fmt(rf.err, 2)}° from its repeat (period ${rf.period})`,
        value: round(rf.err, 4), expected: 0, where: { element: rf.s.ei, subpath: rf.s.si, point: rf.v }, fix: `construct the teeth by rotating one tooth about ${pt(rf.centre)}` }));
    }
    return out;
  },
  summarize(findings, ctx) {
    const s = ctx.icons.map(i => i._symmetry).filter(Boolean);
    const sym = a => s.filter(x => x[a].matched === 1 && x[a].iou >= 0.98).length;
    const nearN = a => findings.filter(f => f.data?.axis === a && f.message.startsWith("near")).length;
    return `Symmetric (all nodes matched, IoU ≥ 0.98): vertical axis ${sym("x")}, horizontal ${sym("y")} of ${s.length} icons. Near-symmetric warnings: vertical ${nearN("x")}, horizontal ${nearN("y")}. `
      + `Off-centre symmetric: ${findings.filter(f => f.message.startsWith("symmetric")).length}. Radial: ${findings.filter(f => f.message.startsWith("radial")).length}.`;
  },
};
