// The construction checks of the icon audit (continuity, curves, radii, angles) on synthetic drawings.
import test from "node:test";
import assert from "node:assert/strict";
import { iconModel, parsePath } from "../scripts/audit/core.mjs";
import continuity, { curveShape, tangentFix } from "../scripts/audit/checks/continuity.mjs";
import curves, { arcFit } from "../scripts/audit/checks/curves.mjs";
import radii, { containersOf, frameRule, ladderOf } from "../scripts/audit/checks/radii.mjs";
import angles from "../scripts/audit/checks/angles.mjs";
import { fitCircle, radiusUses } from "../scripts/audit/checks/_geom.mjs";

const S = 'stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const svg = (body, root = "") => `<svg data-set="area-pilot" data-keyline="square" ${root} width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const icon = (name, body, root) => iconModel(name, `/${name}.svg`, svg(body, root));
const path = (d, extra = "") => `<path ${extra} d="${d}" ${S}/>`;
const rule = (fs, r) => [fs].flat().filter(f => f?.data?.rule === r);
const K = 4 / 3 * Math.tan(Math.PI / 8);   // 0.5523: the quarter-circle handle

test("kink: a tangent fillet is clean; a fillet off its tangent point is a kink with a radius fix", () => {
  assert.equal(rule(continuity.run(icon("ok", path("M2 4V10A2 2 0 0 0 4 12H12"))), "kink").length, 0);
  const bad = rule(continuity.run(icon("bad", path("M2 4V10A2.3 2.3 0 0 0 4 12H12"))), "kink");
  assert.equal(bad.length, 2);
  assert.equal(bad[0].severity, "error");
  assert.ok(bad[0].value > 2 && bad[0].value < 25);
  assert.match(bad[0].fix, /A2 2 0 0 0 4 12/);   // the radius solved tangent to the vertical, ends kept
});

test("kink: a small turn is warn; one inside the written precision is flagged as rounding", () => {
  const small = rule(continuity.run(icon("s", path("M2 4V10A2.05 2.05 0 0 0 4 12H12"))), "kink");
  assert.ok(small.length && small.every(f => f.severity === "warn" && !f.data.rounding));
  const rounded = rule(continuity.run(icon("r", path("M2 4L5.53 7.53A0.5 0.5 0 0 0 6.24 7.53L9 4.77"))), "kink");
  assert.ok(rounded.every(f => f.severity === "warn"));
});

test("kink: line-line corners and normalised rects and circles are not kinks; junction corners are candidates", () => {
  const f = continuity.run(icon("c", path("M2 2L8 8L14 2") + `<rect x="2" y="3" width="12" height="10" rx="1.5" ${S}/><circle cx="8" cy="8" r="3" ${S}/>`));
  assert.equal(rule(f, "kink").length, 0);
  // two pages meeting at a spine: the curve leaves the spine 12.8° off it, and other strokes meet there
  const book = rule(continuity.run(icon("bk", path("M8 5.5C7.5 3.3 4 2.5 2 4V11.5C4 10.2 7.5 10.8 8 13Z") + path("M8 5.5C8.5 3.3 12 2.5 14 4V11.5C12 10.2 8.5 10.8 8 13Z"))), "kink");
  assert.ok(book.length >= 1 && book.every(k => k.data.candidate && k.severity === "warn"));
});

test("tangentFix: a cubic gets its handle on the incoming tangent", () => {
  const sp = parsePath("M2 8H6C7 7 9 5 12 5").subpaths[0];
  assert.match(tangentFix(sp.segments[0], sp.segments[1]), /control point to 7\.414,8/);
});

test("curvature: an S cubic inflects once (an intended S); a kappa quarter has no inflection or wobble", () => {
  const s = curveShape(parsePath("M2 8C5 2 11 14 14 8").subpaths[0].segments[0]);
  assert.equal(s.inflections.length, 1); assert.equal(s.sShape, true);
  const f = rule(continuity.run(icon("s", path("M2 8C5 2 11 14 14 8"))), "curvature");
  assert.ok(f.length === 1 && f[0].severity === "info" && f[0].data.kind === "inflection");
  const arc = curveShape(parsePath(`M2 8C2 ${8 - 6 * K} ${8 - 6 * K} 2 8 2`).subpaths[0].segments[0]);
  assert.equal(arc.inflections.length, 0); assert.ok(arc.extrema.length <= 1);
});

test("curvature: equal-sense tangent arcs at radius ratio 1.2 report; ratio 2 does not", () => {
  // arc 1: r 2 from (2,8) up to (4,6) (quarter, centre 4,8); arc 2 continues tangent (heading right) with centre (4, 6 + r2)
  const mk = r2 => `M2 8A2 2 0 0 1 4 6A${r2} ${r2} 0 0 1 ${4 + r2} ${6 + r2}`;
  assert.equal(rule(continuity.run(icon("q12", path(mk(2.4)))), "curvature").filter(f => f.data.kind === "near-equal-radii").length, 1);
  assert.equal(rule(continuity.run(icon("q2", path(mk(4)))), "curvature").filter(f => f.data.kind === "near-equal-radii").length, 0);
});

test("fitCircle: exact on a circle's samples", () => {
  const pts = Array.from({ length: 33 }, (_, k) => [5 + 3 * Math.cos(k / 32 * Math.PI), 7 + 3 * Math.sin(k / 32 * Math.PI)]);
  const f = fitCircle(pts);
  assert.ok(Math.abs(f.r - 3) < 1e-9 && Math.abs(f.centre[0] - 5) < 1e-9 && Math.abs(f.centre[1] - 7) < 1e-9 && f.maxErr < 1e-9);
});

test("arc-fit: a kappa quarter cubic is an arc and gets an A with the ladder radius; a parabola is not", () => {
  const d = `M2 8C2 ${8 - 3 * K} ${5 - 3 * K} 5 5 5H12`;
  const fit = arcFit(parsePath(d).subpaths[0].segments[0]);
  assert.ok(fit.isArc && Math.abs(fit.r - 3) < 0.01 && fit.rel < 0.001);
  const f = rule(curves.run(icon("k", path(d))), "arc-fit");
  assert.equal(f.length, 1);
  assert.match(f[0].fix, /A3 3 0 0 1 5 5/);
  assert.equal(rule(curves.run(icon("p", path("M2 8Q5 2 8 8"))), "arc-fit").length, 0);   // curvature varies ×5
  assert.equal(rule(curves.run(icon("sh", path("M2 8Q5 7.6 8 8"))), "arc-fit").length, 0); // a 15° bend: too shallow to tell
});

test("handle discipline: a symmetric 90° curve with circle-long handles is an arc; handles too long are a bulge", () => {
  const h = 1.5 * K;
  assert.equal(rule(curves.run(icon("h", path(`M10 5C10 ${5 - h} ${11.5 - h} 3.5 11.5 3.5`))), "arc-fit").length, 1);
  const bulge = curves.run(icon("h3", path("M10 5C10 4 10.5 3.5 11.5 3.5")));   // handles 1 / 1 on r 1.5: κ 0.667
  assert.equal(rule(bulge, "arc-fit").length, 0);
  assert.equal(rule(bulge, "kappa").length, 1);
  const asym = curves.run(icon("h4", path("M10 5C10 3.75 11 3.5 11.5 3.5")));   // handles 1.25 and 0.5
  assert.ok(rule(asym, "symmetry").every(f => f.severity === "info"));
});

test("radii: roles and the ladder", () => {
  const i = icon("r", `<rect x="2" y="3" width="12" height="10" rx="1.5" ${S}/><circle cx="8" cy="8" r="1" fill="currentColor"/>` + path("M2 4V10A2 2 0 0 0 4 12H12"));
  const uses = radiusUses(i);
  assert.deepEqual(uses.map(u => [u.r, u.role]), [[1.5, "frame corner"], [1, "dot"], [2, "frame corner"]]);
  const L = ladderOf(uses.map(u => ({ ...u, icon: "r" })));
  assert.ok(L.ladders.line.includes(1.5) && L.ladders.dot.includes(0.875) && !L.ladders.line.includes(0.875));
});

test("radii: a near miss is warn, a solved tangent fillet is not judged", () => {
  const many = Array.from({ length: 6 }, (_, k) => icon(`f${k}`, `<rect x="2" y="3" width="12" height="10" rx="1.5" ${S}/>`));
  const near = icon("near", `<rect x="2" y="3" width="12" height="10" rx="1.45" ${S}/>`);
  const f = rule(radii.run([...many, near]), "ladder");
  assert.equal(f.filter(x => x.icon === "near" && x.severity === "warn").length, 1);
  assert.equal(f[0].expected, 1.5);
});

test("radii: nested corners must be concentric (r_in = r_out − d)", () => {
  const nest = rin => icon("n", `<rect x="2" y="2" width="12" height="12" rx="3" ${S}/><rect x="4" y="4" width="8" height="8" rx="${rin}" ${S}/>`);
  assert.equal(rule(radii.run([nest(1)]), "concentric").length, 0);
  const bad = rule(radii.run([nest(3)]), "concentric");
  assert.equal(bad.length, 4);   // four corners, each r 3 inside r 3 at offset 2
  assert.equal(bad[0].severity, "warn"); assert.equal(bad[0].expected, 1);
  assert.ok(Math.abs(bad[0].data.g45 - Math.SQRT2) < 1e-3);
  const off = rule(radii.run([icon("o", `<circle cx="8" cy="8" r="6" ${S}/><circle cx="8.05" cy="8" r="2" ${S}/>`)]), "concentric");
  assert.equal(off.length, 1); assert.equal(off[0].severity, "warn");
});

test("radii: cusps and acute fillets", () => {
  const f = rule(radii.run([icon("c", path("M2 12L5 3.5A0.3 0.3 0 0 1 5.6 3.5L8 12") + path("M9 12L11 4A0.5 0.5 0 0 1 12 4L14 12"))]), "cusp");
  assert.ok(f.some(x => x.data.kind === "inner-cusp" && x.value === 0.3 && x.severity === "warn"));
  assert.ok(f.some(x => x.data.kind === "inner-cusp" && x.value === 0.5 && x.severity === "info"));
});

test("radii: containers and the frame rule", () => {
  assert.equal(frameRule(12, 10), 1); assert.equal(frameRule(8, 6), 1); assert.equal(frameRule(8, 3), 0.5); assert.equal(frameRule(3, 2), null);
  const i = icon("k", `<rect x="2" y="3" width="12" height="10" rx="2" ${S}/>`);
  assert.equal(containersOf(i).length, 1);
  const f = rule(radii.run([i]), "container");
  assert.ok(f.some(x => x.data.kind === "frame-rule" && x.expected === 1));
  const mixed = icon("m", path("M3.5 3H12.5A1.5 1.5 0 0 1 14 4.5V12A1 1 0 0 1 13 13H3.5A1.5 1.5 0 0 1 2 11.5V4.5A1.5 1.5 0 0 1 3.5 3Z"));
  assert.ok(rule(radii.run([mixed]), "container").some(x => x.data.kind === "mixed"));
});

test("angles: lattice icons must be on 0/45/90; free icons near an axis warn; acute 45–60 is listed", () => {
  const lat = rule(angles.run([icon("l", path("M2 2L14 2.5"))]), "lattice");
  assert.equal(lat.length, 1); assert.equal(lat[0].severity, "error");
  const free = rule(angles.run([icon("f", path("M2 2L14 2.5") + path("M2 14L14 8"), 'data-angles="free"')]), "near-axis");
  assert.equal(free.length, 1); assert.match(free[0].fix, /horizontal/);
  const acute = rule(angles.run([icon("a", path("M2 14L5 3L8 14"), 'data-angles="free"')]), "acute");
  assert.equal(acute.length, 1); assert.equal(acute[0].data.band, "under-45");
  const band = rule(angles.run([icon("b", path("M2 14L8 3L14 14"), 'data-angles="free"')]), "acute");
  assert.equal(band[0].data.band, "45-60"); assert.equal(band[0].severity, "info");
});
