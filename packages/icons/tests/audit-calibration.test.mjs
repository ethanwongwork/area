// The audit's 2026-11-26 calibration (docs/research/icon-audit-2026-11-26/PROCESS.md): one regression test per class of
// false positive the fix workers logged, and one per real fault that must still warn. Synthetic sources; needs no build.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { iconModel } from "../scripts/audit/core.mjs";
import numbers, { classify } from "../scripts/audit/checks/numbers.mjs";
import radii from "../scripts/audit/checks/radii.mjs";
import angles from "../scripts/audit/checks/angles.mjs";
import centre from "../scripts/audit/checks/centre.mjs";
import points from "../scripts/audit/checks/points.mjs";
import segments from "../scripts/audit/checks/segments.mjs";
import parts from "../scripts/audit/checks/parts.mjs";
import arrowheads from "../scripts/audit/checks/parts.arrowheads.mjs";
import { loadChecks, loadExceptions, runAudit } from "../scripts/audit/runner.mjs";

const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"';
const svg = (body, root = "") => `<svg data-set="area-pilot" data-keyline="square"${root} width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n${body}\n</svg>\n`;
const path = (d, extra = "") => `<path${extra} d="${d}" ${STROKE}/>`;
function icon(name, body, root) { const text = svg(body, root); const i = iconModel(name, `/mem/${name}.svg`, text); i.text = text; return i; }
const f3 = v => String(+v.toFixed(3));
/** The class of every written number equal to `text` in the icon (all elements). */
const classesOf = (ic, text, icons = null) => ic.elements.flatMap(el => el.numbers.filter(n => n.text === text).map(n => classify(ic, el, n, undefined, icons)));
const warns = fs => fs.filter(f => f.severity === "warn" || f.severity === "error");
const runSet = (check, icons) => [check.run(icons, { icons, byName: new Map(icons.map(i => [i.name, i])) })].flat().filter(Boolean);

// ---------------------------------------------------------------- numbers
test("numbers: a ray end at 30° on an undrawn gridded circle is solved (asterisk's arms, file-cog's teeth)", () => {
  const x = f3(8 - 5.5 * Math.cos(Math.PI / 6)), x2 = f3(8 + 5.5 * Math.cos(Math.PI / 6));
  const ic = icon("ray", path(`M${x} 5.25L${x2} 10.75`));
  assert.deepEqual([...new Set(classesOf(ic, x))], ["solved-arc-angle"]);
  assert.equal(warns(numbers.run(ic)).length, 0);
});

test("numbers: a circle–circle intersection is solved; the same point nudged 0.01 is not", () => {
  // the shoulder arc (r 3.5 about 8, 13.5) ends on the bite's circle (r 4.6704 about 12.5, 12.25): person-*'s 8.396, 10.022
  const c1 = [8, 13.5], r1 = 3.5, c2 = [12.5, 12.25], r2 = 4.6704, d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a), u = [(c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d];
  const P = [c1[0] + a * u[0] + h * u[1], c1[1] + a * u[1] - h * u[0]].map(f3);
  const ok = icon("bite", path(`M4.5 13.5A3.5 3.5 0 0 1 ${P[0]} ${P[1]}`) + path(`M${P[0]} ${P[1]}A4.6704 4.6704 0 0 0 8 13.5`, ' data-filled="fill"'));
  assert.equal(classesOf(ok, P[0])[0], "solved-intersection");
  const Q = [f3(+P[0] + 0.012), P[1]];
  const off = icon("bite-off", path(`M4.5 13.5L${Q[0]} ${Q[1]}`) + path(`M${P[0]} ${P[1]}A4.6704 4.6704 0 0 0 8 13.5`, ' data-filled="fill"'));
  assert.notEqual(classesOf(off, Q[0])[0], "solved-intersection");
});

test("numbers: a cut end exactly 2.25 from another shape is solved; 2.4 from it is still a near miss", () => {
  const x = f3(11 - Math.sqrt(2.25 ** 2 - 1.5 ** 2)), y = f3(11 - Math.sqrt(2.4 ** 2 - 1.5 ** 2));
  assert.equal(classesOf(icon("cut", path(`M2 8H${x}`) + path("M11 9.5V13")), x)[0], "solved-intersection");
  const bad = icon("cut-off", path(`M2 8H${y}`) + path("M11 9.5V13"));
  assert.equal(classesOf(bad, y)[0], "near-miss");
  assert.equal(warns(numbers.run(bad)).length, 1);
});

test("numbers: a semicircle radius rounded down to chord/2 is solved (the √2 tolerance bug: pen's r 1.7677)", () => {
  const ic = icon("semi", path("M6 6A1.7677 1.7677 0 0 1 8.5 8.5"));
  assert.ok(classesOf(ic, "1.7677").every(c => c === "solved-chord" || c === "solved-sqrt2"));
  assert.equal(warns(numbers.run(ic)).length, 0);
});

test("numbers: a uniformly scaled copy of another icon's gridded part is solved (play ×0.769, the drop ×0.3)", () => {
  // a part with two radii (a plain rounded rect is like every other one at every size, so it never counts)
  const ref = icon("ref", path("M2 2H10A2 2 0 0 1 12 4V9A1 1 0 0 1 11 10H2Z"));
  const k = 0.76, s = v => f3(v * k + 1);
  const copy = icon("copy", path(`M${s(2)} ${s(2)}H${s(10)}A1.52 1.52 0 0 1 ${s(12)} ${s(4)}V${s(9)}A0.76 0.76 0 0 1 ${s(11)} ${s(10)}H${s(2)}Z`));
  assert.equal(classesOf(copy, "1.52")[0], "near-miss");                    // alone: a near miss of 1.5
  assert.equal(classesOf(copy, "1.52", [ref, copy])[0], "solved-scaled");   // beside its source: a scaled part
});

test("numbers: a radius tangent at a fixed end is solved; a fillet between two lines is not (palette's r 1.021)", () => {
  // hammer's back: tangent to the 45° face at the gridded 10.5, 4.5 and through the gridded 5, 3 (r = 32.5√2 / 14)
  const r = f3(32.5 * Math.SQRT2 / 14);
  const tangent = icon("back", path(`M5 3A${r} ${r} 0 0 0 10.5 4.5L13 2`), ' data-angles="free"');
  const seg = tangent.elements[0].subpaths[0].segments;
  assert.ok(Math.abs(seg[0].tangentAt(1)[0] - seg[1].tangentAt(0)[0]) < 1e-3, "the construction is tangent");
  assert.equal(classesOf(tangent, r)[0], "solved-tangent");
  // the same arc with its far end free (no fixed end beyond the tangent one) keeps a free radius
  const free = icon("free", path(`M5.2 3.1A${r} ${r} 0 0 0 10.5 4.5L13 2`), ' data-angles="free"');
  assert.notEqual(classesOf(free, r)[0], "solved-tangent");
  const fillet = icon("fillet", path("M2 2H6.979A1.021 1.021 0 0 1 8 3.021V8"));
  assert.equal(classesOf(fillet, "1.021")[0], "near-miss");
});

test("numbers: a value written to one decimal is picked: the fold's 2.4 is a near miss, not solved by its rounding", () => {
  const ic = icon("fold", path("M8 2.4V4.6") + path("M5 2H8V5.5A1 1 0 0 0 9 6.5H12.5V12.5"));
  assert.equal(classesOf(ic, "2.4")[0], "near-miss");
});

test("numbers: a 6-fold symmetric gear in a radial icon is solved by its turns", () => {
  const ic = iconModel("gear", "/mem/gear.svg", svg(path("M6.75 4.103L7 2.5L9 2.5L9.25 4.103L10.75 4.969L12.263 4.384L13.263 6.116L12 7.134L12 8.866L13.263 9.884L12.263 11.616L10.75 11.031L9.25 11.897L9 13.5L7 13.5L6.75 11.897L5.25 11.031L3.737 11.616L2.737 9.884L4 8.866L4 7.134L2.737 6.116L3.737 4.384L5.25 4.969Z"), ' data-angles="radial"'));
  assert.equal(warns(numbers.run(ic)).length, 0);
  assert.ok(classesOf(ic, "4.103").every(c => c.startsWith("solved-")));
});

test("numbers: the info finding lists solved values near the grid so no fix snaps them", () => {
  const x = f3(8 - 5.5 * Math.cos(Math.PI / 6));
  const info = numbers.run(icon("ray2", path(`M${x} 5.25L8 8`))).find(f => f.severity === "info");
  assert.match(info.message, /never snap these/);
});

// ---------------------------------------------------------------- radii
test("radii cusp: r 0.25 and 0.5 are info, r 0.4 warns, a scaled copy's small radii are info", () => {
  const fs = runSet(radii, [icon("q", path("M4 8L7.75 4.25A0.25 0.25 0 0 1 8.25 4.25L12 8")), icon("p", path("M4 8L7.6 4.4A0.4 0.4 0 0 1 8.4 4.4L12 8"))]);
  const cusp = n => fs.filter(f => f.icon === n && f.data.rule === "cusp");
  assert.ok(cusp("q").length && cusp("q").every(f => f.severity === "info"));
  assert.ok(cusp("p").some(f => f.severity === "warn"));
  const big = "M2 8L7.25 2.75A0.75 0.75 0 0 1 8.75 2.75L13.5 7.5A0.5 0.5 0 0 1 13.146 8.354Z";
  const ref = icon("big", path(big));
  const t = (x, y) => `${f3(x * 0.36 + 5)} ${f3(y * 0.36 + 5)}`;
  const small = icon("small", path(`M${t(2, 8)}L${t(7.25, 2.75)}A0.27 0.27 0 0 1 ${t(8.75, 2.75)}L${t(13.5, 7.5)}A0.18 0.18 0 0 1 ${t(13.146, 8.354)}Z`));
  assert.ok(runSet(radii, [ref, small]).filter(f => f.icon === "small" && f.data.rule === "cusp").every(f => f.severity === "info"));
});

test("radii container: a composite outline (boolean union) is not one frame; an exact semicircle is not a ladder near miss", () => {
  const union = icon("union", path("M3.5 2.5L9.5 2.5A1 1 0 0 1 10.5 3.5L10.5 5A0.5 0.5 0 0 0 11 5.5L12.5 5.5A1 1 0 0 1 13.5 6.5L13.5 12.5A1 1 0 0 1 12.5 13.5L6.5 13.5A1 1 0 0 1 5.5 12.5L5.5 11A0.5 0.5 0 0 0 5 10.5L3.5 10.5A1 1 0 0 1 2.5 9.5L2.5 3.5A1 1 0 0 1 3.5 2.5Z", ' data-filled="solid"'));
  const fs = runSet(radii, [union, icon("semi", path("M6 6A1.7677 1.7677 0 0 1 8.5 8.5"))]);
  assert.equal(warns(fs.filter(f => f.data.rule === "container")).length, 0);
  assert.equal(warns(fs.filter(f => f.data.rule === "ladder")).length, 0);
});

// ---------------------------------------------------------------- angles
test("angles near-axis: a 5-fold star's edges and a mirrored taper are info; a lone slanted line warns", () => {
  const star = icon("star", path("M8.673 2.805L10.073 5.642A0.25 0.25 0 0 0 10.261 5.779L13.391 6.233A0.75 0.75 0 0 1 13.807 7.513L11.542 9.721A0.25 0.25 0 0 0 11.47 9.942L12.005 13.06A0.75 0.75 0 0 1 10.916 13.851L8.116 12.378A0.25 0.25 0 0 0 7.884 12.378L5.084 13.851A0.75 0.75 0 0 1 3.995 13.06L4.53 9.942A0.25 0.25 0 0 0 4.458 9.721L2.193 7.513A0.75 0.75 0 0 1 2.609 6.233L5.739 5.779A0.25 0.25 0 0 0 5.927 5.642L7.327 2.805A0.75 0.75 0 0 1 8.673 2.805Z"), ' data-angles="free"');
  const taper = icon("taper", path("M2.375 2L2 10M13.625 2L14 10"), ' data-angles="free"');
  const lone = icon("lone", path("M2.375 2L2 10"), ' data-angles="free"');
  const fs = runSet(angles, [star, taper, lone]).filter(f => f.data.rule === "near-axis");
  assert.ok(fs.filter(f => f.icon === "star").length && fs.filter(f => f.icon === "star").every(f => f.severity === "info"));
  assert.ok(fs.filter(f => f.icon === "taper").every(f => f.severity === "info"));
  assert.equal(fs.filter(f => f.icon === "lone")[0].severity, "warn");
});

// ---------------------------------------------------------------- centre.optical and --only
test("centre.optical: a 0.25 offset gets no quarter move; --only reports what the full set reports and no set-level bias", async () => {
  const low = icon("low", path("M3 3.5H13V13H3Z"));   // box centre 8, 8.25
  const set = [low, ...Array.from({ length: 12 }, (_, k) => icon(`ok${k}`, path(`M3 3H13V13H3Z`)))];
  const { checks } = await loadChecks(["centre.optical"]);
  const full = (await runAudit(set, { checks, log: null })).findings.filter(f => f.icon === "low");
  const only = (await runAudit(set, { checks, log: null, only: ["low"] })).findings;
  assert.deepEqual(only.map(f => f.message), full.map(f => f.message));
  assert.ok(only.every(f => f.icon === "low"));
  for (const f of only) if (f.fix) assert.doesNotMatch(f.fix, /0\.25(?!\s*or)/);
  const lowF = only.find(f => /sits/.test(f.message));
  if (lowF) assert.match(lowF.fix, /no whole-unit move/);
  void centre;
});

// ---------------------------------------------------------------- points and segments
test("points: a fill-only corner beside a line-only cut end is info; an end at a fillet's sharp corner is info", () => {
  const variants = icon("variants", path("M2 2H9.917L9.917 8", ' data-filled="fill"') + path("M2 4H9.893L9.893 8.028", ' data-filled="line"'));
  assert.ok(runSet(points, [variants]).filter(f => f.data.rule === "near-duplicate").every(f => f.severity === "info"));
  // a line continuing a frame's edge to its unrounded corner (rocket's fins)
  const corner = icon("corner", path("M2 2H7.5A0.5 0.5 0 0 1 8 2.5V8") + path("M10 2L8 2"));
  const fs = runSet(points, [corner]).filter(f => f.data.rule === "near-end");
  assert.ok(fs.every(f => f.severity === "info"));
});

test("points near-end: the fix keeps the stroke's direction, and says so when no join along it exists", () => {
  const fs = runSet(points, [icon("t", path("M2 8H14") + path("M8 2L8.1 7.8"))]).filter(f => f.data.rule === "near-end" && f.severity === "warn");
  assert.equal(fs.length, 1);
  assert.match(fs[0].fix, /along the stroke's own direction/);
  const [x, y] = fs[0].fix.match(/to \(([\d.]+),([\d.]+)\)/).slice(1).map(Number);
  assert.ok(Math.abs((x - 8) / (y - 2) - 0.1 / 5.8) < 1e-3);   // on the stroke's own line
});

test("segments tiny: a quarter-grid flat between a corner and a tangent round (file-pdf's D) is a run-in", () => {
  const D = icon("d", path("M5.5 9H5.75A2.5 2.5 0 0 1 5.75 14H5.5Z"));
  const t = runSet(segments, [D]).filter(f => f.data.rule === "tiny");
  assert.ok(t.length && t.every(f => f.severity === "info" && f.data.class === "run-in"));
});

// ---------------------------------------------------------------- parts
test("parts: a 2.5 + is on the mark ladder (2026-11-29), and an arrowhead's fix names a documented size (1.5 included)", () => {
  const cal = icon("calendar-x1", path("M8 9.25V11.75M6.75 10.5H9.25"));
  const others = ["a1", "a2", "a3"].map(n => icon(n, path("M8 6V10M6 8H10")));
  const plus = runSet(parts, [cal, ...others]).filter(f => f.icon === "calendar-x1" && /\+/.test(f.message) && /mark sizes/.test(f.message));
  assert.equal(plus.length, 0);
  const heads = ["h1", "h2", "h3"].map(n => icon(n, path("M8 14V2M6.5 3.5L8 2L9.5 3.5")));   // 1.5 legs in three icons
  const odd = icon("odd", path("M8 14V2M6.8 3.2L8 2L9.2 3.2"));
  const f = runSet(arrowheads, [...heads, odd]).find(f => f.icon === "odd" && /leg/.test(f.message));
  assert.match(f.fix, /with 1\.5 legs/);
  assert.doesNotMatch(f.message, /undocumented/);
});

// ---------------------------------------------------------------- runner
test("runner: --checks continuity,curves keeps the curvature rule; exceptions take patterns and value scopes", async () => {
  const { keep } = await loadChecks(["continuity", "curves"]);
  assert.equal(keep({ check: "continuity", data: { rule: "curvature" } }), true);
  assert.equal(keep({ check: "curves", data: { rule: "arc-fit" } }), true);
  const dir = mkdtempSync(join(tmpdir(), "audit-ex-"));
  writeFileSync(join(dir, "ex.json"), JSON.stringify({ numbers: { "file-*": { reason: "fold", values: [2.4] } }, "radii/cusp": { "shield*": "top" } }));
  const ex = loadExceptions(join(dir, "ex.json"));
  assert.equal(ex.get("numbers", "file-cog", null, { value: 2.4 }), "fold");
  assert.equal(ex.get("numbers", "file-cog", null, { value: 7.3816 }), null);
  assert.equal(ex.get("radii", "shield-x", "cusp"), "top");
  assert.equal(ex.get("radii", "my-shield", "cusp"), null);
});

test("geometry-audit.mjs: the retired 0.875 detail step is gone and the kink band in its header is the code's", () => {
  const src = readFileSync(new URL("../../../docs/research/icon-review/2026-10-07/geometry-audit.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(src.match(/const GAPS = .*/)[0], /0\.875/);
  assert.match(src, /bends by 2–25°/);
  assert.match(src, /b > 2 && b < 25/);
});
