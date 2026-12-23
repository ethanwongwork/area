// The "same shapes the same everywhere" checks of the icon audit (scripts/audit/checks/parts*.mjs, symmetry.mjs,
// spacing.mjs, families.mjs) on synthetic icons. Standalone: needs no build.
import test from "node:test";
import assert from "node:assert/strict";
import { iconModel, rasterize } from "../scripts/audit/core.mjs";
import { signature, marks, rings } from "../scripts/audit/checks/_parts-lib.mjs";
import parts from "../scripts/audit/checks/parts.mjs";
import arrowheads from "../scripts/audit/checks/parts.arrowheads.mjs";
import dotsRings from "../scripts/audit/checks/parts.dots-rings.mjs";
import symmetry from "../scripts/audit/checks/symmetry.mjs";
import spacing from "../scripts/audit/checks/spacing.mjs";
import families from "../scripts/audit/checks/families.mjs";

const S = 'fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"';
const path = (d, extra = "") => `<path ${extra} d="${d}" ${S}/>`;
const circle = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" ${S}/>`;
const dot = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
const icon = (name, ...body) => iconModel(name, `${name}.svg`, `<svg data-set="area-pilot" data-keyline="square" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">${body.join("")}</svg>`);
const ctxOf = icons => { const cache = new Map(); return { icons, byName: new Map(icons.map(i => [i.name, i])), raster: (i, o = {}) => { const k = `${i.name}|${o.stroke}`; if (!cache.has(k)) cache.set(k, rasterize(i, o)); return cache.get(k); } }; };
const runSet = (check, icons) => check.run(icons, ctxOf(icons));
const runEach = (check, icons) => { const ctx = ctxOf(icons); return icons.flatMap(i => [check.run(i, ctx)].flat().filter(Boolean)); };
const warns = fs => fs.filter(f => f.severity === "warn");

test("signature: translation, quarter turn, mirror and direction give one part", () => {
  const sig = d => { const sp = icon("t", path(d)).elements[0].subpaths[0]; return signature(sp.segments, sp.closed); };
  const a = sig("M2 2H5A1 1 0 0 1 6 3V6");               // L, arc, L
  for (const d of ["M7 9H10A1 1 0 0 1 11 10V13", "M6 6V3A1 1 0 0 0 5 2H2", "M14 2H11A1 1 0 0 0 10 3V6", "M2 2V5A1 1 0 0 0 3 6H6"]) {
    const b = sig(d);
    assert.equal(b.key, a.key, d);
    assert.deepEqual(b.dims.map(v => +v.toFixed(6)), a.dims.map(v => +v.toFixed(6)), d);
  }
  assert.notEqual(sig("M2 2H5A1 1 0 0 1 6 3V7").dims.at(-1), a.dims.at(-1));
});

test("marks: plus, check and an arrowhead by geometry", () => {
  const m = marks(icon("m", path("M8 6V10M6 8H10"), path("M3 8L5 10L9 6"), path("M8 14V2M3 7L8 2L13 7")));
  const plus = m.find(x => x.kind === "plus"), check = m.find(x => x.kind === "check"), head = m.find(x => x.kind === "arrowhead");
  assert.equal(plus.size, 4); assert.deepEqual(plus.centre, [8, 8]);
  assert.deepEqual(check.legs, [2, 4]);
  assert.equal(head.leg, 5); assert.ok(Math.abs(head.opening - 90) < 1e-9); assert.ok(Math.abs(head.skew) < 1e-9); assert.equal(head.curved, false);
});

test("parts.identity: a near copy warns with its difference, a half-size copy is info", () => {
  const icons = ["a", "b", "c", "d"].map((n, k) => icon(n, path(`M2 ${2 + k}H5A1 1 0 0 1 6 ${3 + k}V${6 + k}`)));
  icons.push(icon("near", path("M2 2H5.25A1 1 0 0 1 6.25 3V6")));   // first leg 3.25 for 3
  icons.push(icon("half", path("M2 2H3.5A0.5 0.5 0 0 1 4 2.5V4"))); // every length × 0.5
  const fs = runSet(parts, icons);
  const near = fs.find(f => f.icon === "near");
  assert.equal(near?.severity, "warn"); assert.match(near.message, /3\.25→3/);
  const half = fs.find(f => f.icon === "half");
  assert.equal(half?.severity, "info"); assert.match(half.message, /×0\.5/);
  assert.ok(!fs.some(f => ["a", "b", "c", "d"].includes(f.icon) && f.severity === "warn"));
});

test("parts.identity: a + off the mark ladder warns, the off slash must be exact", () => {
  // 2.5 is on the ladder since 2026-11-29 (the small container step: audit-calibration.test.mjs); 2.75 still warns
  const fs = runSet(parts, [icon("p4", path("M8 6V10M6 8H10")), icon("p25", path("M8 6.625V9.375M6.625 8H9.375")), icon("x-off", circle(8, 8, 6), path("M2.25 2.25L14 14"))]);
  assert.ok(warns(fs).some(f => f.icon === "p25" && /2\.75, not one of the mark sizes/.test(f.message)));
  assert.ok(!fs.some(f => f.icon === "p4"));
  assert.ok(warns(fs).some(f => f.icon === "x-off" && /shared slash/.test(f.message)));
});

test("parts.arrowheads: an off-ladder leg, a crooked shaft and two different heads warn", () => {
  const fs = runSet(arrowheads, [
    icon("ok", path("M8 2.5V11M5 8L8 11L11 8")),
    icon("small", path("M8 2.5V11M5.25 8.25L8 11L10.75 8.25")),                     // leg 2.75
    icon("crooked", path("M7.5 2.5L8 11M5 8L8 11L11 8")),                           // shaft 3.4° off the bisector
    icon("pair", path("M8 2.5V11M5 8L8 11L11 8"), path("M2 2H6M4.5 0.5L6 2L4.5 3.5")),
  ]);
  assert.ok(!warns(fs).some(f => f.icon === "ok"));
  assert.ok(warns(fs).some(f => f.icon === "small" && /leg 2\.75/.test(f.message)));
  assert.ok(warns(fs).some(f => f.icon === "crooked" && /off the arms' bisector/.test(f.message)));
  assert.ok(warns(fs).some(f => f.icon === "pair" && /two heads in one icon differ/.test(f.message)));
});

test("parts.dots-rings: a ring a hair off the r 6 step and an r 6 ring off 8,8 warn", () => {
  const fs = runSet(dotsRings, [icon("r1", circle(8, 8, 6)), icon("r2", circle(8, 8, 6)), icon("r3", circle(8, 8, 6)), icon("r4", circle(8, 8, 5.9)), icon("r5", circle(8.25, 8, 6))]);
  assert.ok(warns(fs).some(f => f.icon === "r4" && /off r 6/.test(f.message)));
  assert.ok(warns(fs).some(f => f.icon === "r5" && /off 8,8/.test(f.message)));
  assert.ok(!warns(fs).some(f => ["r1", "r2", "r3"].includes(f.icon)));
  assert.equal(rings(icon("ring", circle(8, 8, 6)))[0].full, true);
});

test("parts.dots-rings: a stem dot that is not ⌀1.75, or not 2.375 from its stem, warns", () => {
  const fs = runSet(dotsRings, [icon("i-ok", path("M8 7V11"), dot(8, 4.625, 0.875)), icon("i-far", path("M8 7V11"), dot(8, 4.5, 0.875)), icon("i-small", path("M8 7V11"), dot(8, 4.625, 0.75))]);
  assert.ok(!warns(fs).some(f => f.icon === "i-ok"));
  assert.ok(warns(fs).some(f => f.icon === "i-far" && /2\.5 from the stem/.test(f.message)));
  assert.ok(warns(fs).some(f => f.icon === "i-small" && /⌀1\.5; a dot with a stem is ⌀1\.75/.test(f.message)));
});

test("symmetry.mirror: near-symmetric and off-axis icons warn; symmetric and asymmetric ones do not", () => {
  const fs = runEach(symmetry, [
    icon("sym", path("M3 3H13V11L8 14L3 11Z")),
    icon("near", path("M3 3H13V11.25L8 14L3 11Z")),        // one corner 0.25 low
    icon("shifted", path("M3.25 3H13.25V11L8.25 14L3.25 11Z")),
    icon("asym", path("M2 3H9V13"), path("M11 2L14 6")),
  ]);
  assert.ok(!warns(fs).some(f => f.icon === "sym"));
  assert.ok(warns(fs).some(f => f.icon === "near" && /near-symmetric about the vertical axis x = 8/.test(f.message)));
  assert.ok(warns(fs).some(f => f.icon === "shifted" && /x = 8\.25, 0\.25 off/.test(f.message)));
  assert.ok(!warns(fs).some(f => f.icon === "asym"));
});

test("symmetry.mirror: radial rays need equal steps", () => {
  const ray = deg => { const a = deg * Math.PI / 180, p = r => [8 + r * Math.cos(a), 8 + r * Math.sin(a)].map(v => v.toFixed(3)).join(" "); return `M${p(4)}L${p(6)}`; };
  const good = icon("rays", path([0, 90, 180, 270].map(ray).join("")));
  const bad = icon("rays-bad", path([0, 92, 180, 270].map(ray).join("")));
  assert.ok(!warns(runEach(symmetry, [good])).some(f => /radial/.test(f.message)));
  assert.ok(warns(runEach(symmetry, [bad])).some(f => /radial rays/.test(f.message)));
});

test("spacing.parallel: an uneven run warns, an even one and a progression do not; a mark off its ring's centre warns", () => {
  const fs = runSet(spacing, [
    icon("even", path("M2 3.5H14M2 6.5H14M2 9.5H14M2 12.5H14")),
    icon("uneven", path("M2 3.5H14M2 6.5H14M2 9.5H14M2 12.75H14")),
    icon("steps", path("M2 2H14M2 4H14M2 7H14M2 11H14")),
    icon("ring-plus", circle(8, 8, 6), path("M8.25 5V11M5.25 8H11.25")),
  ]);
  assert.ok(!warns(fs).some(f => f.icon === "even" || f.icon === "steps"));
  assert.ok(warns(fs).some(f => f.icon === "uneven" && /pitches 3, 3, 3\.25/.test(f.message)));
  assert.ok(warns(fs).some(f => f.icon === "ring-plus" && /off the centre 8,8 of its ring/.test(f.message)));
});

test("families.consistency: a base side moved a hair and a modifier off the family's centre warn", () => {
  const frame = (r = 13.5) => path(`M4 3H12A1.5 1.5 0 0 1 ${r} 4.5V11.5A1.5 1.5 0 0 1 12 13H4A1.5 1.5 0 0 1 2.5 11.5V4.5A1.5 1.5 0 0 1 4 3Z`);
  const fs = runSet(families, [
    icon("box", frame()),
    icon("box-add", frame(), path("M8 6.5V9.5M6.5 8H9.5")),
    icon("box-x", frame(), path("M7 7L9 9M9 7L7 9")),
    icon("box-remove", frame(), path("M6.75 8.25H9.75")),
    icon("box-check", path("M4 3H12A1.5 1.5 0 0 1 13.25 4.5V11.5A1.5 1.5 0 0 1 12 13H4A1.5 1.5 0 0 1 2.5 11.5V4.5A1.5 1.5 0 0 1 4 3Z")),
  ]);
  assert.ok(warns(fs).some(f => f.icon === "box-check" && /off the base's/.test(f.message)), JSON.stringify(warns(fs).map(f => f.message)));
  assert.ok(warns(fs).some(f => f.icon === "box-remove" && /minus sits at 8\.25,8\.25/.test(f.message)));
  assert.ok(!warns(fs).some(f => f.icon === "box-add" || f.icon === "box-x"));
});
