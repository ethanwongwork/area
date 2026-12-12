// The icon audit's core (scripts/audit/core.mjs): arc solving, element normalisation, joins, raster, stats.
// Standalone: needs no build.
import test from "node:test";
import assert from "node:assert/strict";
import { cluster1d, elementModel, inkArea, inkBox, loadIcons, mad, median, modifiedZ, nodes, parsePath, rasterize, solveArc } from "../scripts/audit/core.mjs";
import numbers, { classify } from "../scripts/audit/checks/numbers.mjs";

const close = (a, b, eps = 1e-9, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg ?? ""} ${a} ≠ ${b} (±${eps})`);

test("arc solve: endpoint to centre (F.6.5), sweep and large-arc", () => {
  const { subpaths } = parsePath("M2 4A2 2 0 0 1 4 2");
  const a = subpaths[0].segments[0];
  assert.equal(a.type, "A");
  close(a.centre[0], 4); close(a.centre[1], 4); close(a.r, 2);
  close(a.startAngle, 180); close(a.delta, 90); assert.equal(a.scaled, false);
  close(a.length, Math.PI);
  close(a.tangentAt(0)[0], 0); close(a.tangentAt(0)[1], -1);   // leaves (2,4) upward
  close(a.curvatureAt(0.3), 0.5);                              // clockwise on screen: +1/r
  const big = solveArc([2, 4], 2, 2, 0, 1, 1, [4, 2]);         // the large arc of the same circle pair
  close(big.centre[0], 2); close(big.centre[1], 2); close(big.delta, 270);
});

test("arc solve: a written radius under half the chord is scaled up", () => {
  const a = parsePath("M0 0A0.5 0.5 0 0 1 2 0").subpaths[0].segments[0];
  assert.equal(a.scaled, true);
  close(a.rWritten, 0.5); close(a.r, 1); close(a.lambda, 4);
  close(a.centre[0], 1); close(a.centre[1], 0); close(Math.abs(a.delta), 180);
  const p = a.pointAt(0.5); close(p[0], 1, 1e-9); close(Math.abs(p[1]), 1, 1e-9);
});

test("rect with rx: four lines and four corner arcs, closed", () => {
  const el = elementModel(0, "rect", { x: "2", y: "3", width: "12", height: "10", rx: "1.5", stroke: "currentColor", fill: "none", "stroke-width": "1.25" });
  const sp = el.subpaths[0];
  assert.equal(sp.closed, true);
  assert.deepEqual(sp.segments.map(s => s.type).join(""), "LALALALA");
  for (const s of sp.segments.filter(s => s.type === "A")) { close(s.r, 1.5); close(Math.abs(s.delta), 90); }
  assert.deepEqual(el.bbox, [2, 3, 14, 13]);
  close(sp.segments.reduce((s, x) => s + x.length, 0), 2 * 9 + 2 * 7 + 3 * Math.PI, 1e-9);
  for (const n of nodes(sp)) close(n.turn, 0, 1e-9, "tangent corner");
  assert.equal(el.tag, "rect");
});

test("turn angle at a join", () => {
  const sp = parsePath("M2 2H10V10L2 2").subpaths[0];
  const [a, b] = nodes(sp);
  close(a.turn, 90); close(a.interior, 90);   // right, then down: a clockwise quarter turn
  close(b.turn, 135); close(b.interior, 45);
  const closed = nodes(parsePath("M2 2H10V10Z").subpaths[0]);
  assert.equal(closed.length, 3); assert.equal(closed.at(-1).closing, true);
});

test("raster ink box of add at the 1.125 weight", () => {
  const [add] = loadIcons({ only: ["add"] });
  const r = rasterize(add, { stroke: 1.125 });
  const [x0, y0, x1, y1] = inkBox(r);
  for (const [v, e] of [[x0, 2 - 0.5625], [y0, 2 - 0.5625], [x1, 14 + 0.5625], [y1, 14 + 0.5625]]) close(v, e, 0.01);
  // two crossing capsules: 2 × (12 × 1.125 + π 0.5625²) − 1.125² (add runs the 12 keyline since 2026-12-03)
  close(inkArea(r), 2 * (12 * 1.125 + Math.PI * 0.5625 ** 2) - 1.125 ** 2, 0.02);
});

test("stats: median, MAD, modified z, clusters", () => {
  const v = [1, 2, 3, 4, 100];
  assert.equal(median(v), 3); assert.equal(mad(v), 1);
  close(modifiedZ(100, 3, 1), 0.6745 * 97);
  assert.equal(modifiedZ(3, 3, 0), 0); assert.equal(modifiedZ(4, 3, 0), Infinity);
  assert.deepEqual(cluster1d([1, 1.05, 1.5, 1.52, 3], 0.1).map(c => c.count), [2, 2, 1]);
});

test("numbers: grid, tangent point, 45° arc end, near miss", () => {
  const icon = { name: "t", elements: [elementModel(0, "path", { d: "M2 8.586L4.293 6.293A1 1 0 0 1 5.707 6.293L6.1 6.69", stroke: "currentColor", fill: "none" })] };
  const el = icon.elements[0], cls = el.numbers.filter(n => n.kind === "end").map(n => [n.text, classify(icon, el, n)]);
  assert.deepEqual(cls, [["2", "grid-1/2"], ["8.586", "unclassified"], ["4.293", "solved-tangent"], ["6.293", "solved-tangent"], ["5.707", "solved-arc-angle"], ["6.293", "solved-arc-angle"], ["6.1", "near-miss"], ["6.69", "unclassified"]]);
  const fs = numbers.run(icon);
  assert.equal(fs.filter(f => f.severity === "warn").length, 1);
});

// ---------------------------------------------------------------- 2026-11-26 core fixes, one regression test each
import { convexHull, hullArea, iconModel, markTwins, sample } from "../scripts/audit/core.mjs";
import { polyline } from "../scripts/audit/checks/_parts-lib.mjs";
import { loadChecks, loadExceptions, markDuplicates, matchFindings, ruleKey, runAudit } from "../scripts/audit/runner.mjs";
import { finding } from "../scripts/audit/core.mjs";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const svg = body => iconModel("t", "t.svg", `<svg viewBox="0 0 16 16">${body}</svg>`);
const STROKE = 'stroke="currentColor" fill="none" stroke-width="1.25"';

test("a. sample() samples straight segments when step > 0 (it threw before)", () => {
  const sp = parsePath("M0 0L1 0A1 1 0 0 1 2 1").subpaths[0];
  const pts = sample(sp, 0.25);
  assert.deepEqual(pts.slice(0, 5), [[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], [1, 0]]);
  close(pts.at(-1)[0], 2, 1e-12); close(pts.at(-1)[1], 1, 1e-12);
  assert.deepEqual(sample(parsePath("M0 0H3").subpaths[0], 0), [[0, 0], [3, 0]]);   // step 0: line ends only
  assert.deepEqual(polyline(sp, 0.25), pts);                                         // the parts library uses it now
});

test("b. parsePath stops at numbers after Z instead of looping", () => {
  const r = parsePath("M0 0L1 1Z 2 2");
  assert.match(r.error, /numbers after Z/);
  assert.equal(r.subpaths.length, 1); assert.equal(r.subpaths[0].closed, true);
  assert.equal(parsePath("M0 0L1 1Z").error, undefined);
  assert.match(elementModel(0, "path", { d: "M0 0H4Z 1 1", stroke: "currentColor" }).parseError, /numbers after Z/);
});

test("c. convexHull is unbiased: a ring's and a square's hull area within 0.05%; the pixel-corner hull runs large", () => {
  for (const [body, exact] of [[`<circle cx="7.9" cy="8.13" r="5.3" ${STROKE}/>`, Math.PI * (5.3 + 0.5625) ** 2], [`<path d="M2.1 2.1H13.9V13.9H2.1Z" ${STROKE}/>`, 12.925 ** 2 - (4 - Math.PI) * 0.5625 ** 2]]) {
    const r = rasterize(svg(body), { stroke: 1.125 });
    close(hullArea(convexHull(r)) / exact, 1, 5e-4, "edge hull");
    assert.ok(hullArea(convexHull(r, 0.5, { method: "corners" })) / exact > 1.01, "corners hull is biased large");
  }
});

test("d. a rounding-level arc scale-up keeps the written radius", () => {
  const a = parsePath("M0 0A2 2 0 0 1 4.0004 0").subpaths[0].segments[0];
  assert.equal(a.scaled, true); assert.ok(a.scaleUp < 1e-3);
  assert.equal(a.r, 2); assert.equal(a.rWritten, 2); close(a.rx, 2.0002, 1e-9);   // geometry stays solved
  const b = parsePath("M0 0A1.9 1.9 0 0 1 4 0").subpaths[0].segments[0];
  close(b.r, 2, 1e-9);                                                            // a real under-radius is solved
});

test("e. sub-rules: check/rule keys for --checks, counts and exceptions", async () => {
  const fake = { id: "fake", scope: "icon", run: icon => [
    finding({ icon, check: "fake", severity: "warn", message: "a", data: { rule: "ladder" } }),
    finding({ icon, check: "fake", severity: "warn", message: "b", data: { rule: "cusp" } }),
    finding({ icon, check: "fake", severity: "warn", message: "c" })] };
  const icons = [svg(`<path d="M2 2H14" ${STROKE}/>`)];
  const dir = mkdtempSync(join(tmpdir(), "audit-ex-"));
  writeFileSync(join(dir, "ex.json"), JSON.stringify({ "$c": "comment", "fake/ladder": { t: "owner 2026-11-26" } }));
  const ex = loadExceptions(join(dir, "ex.json"));
  const run = await runAudit(icons, { checks: [fake], exceptions: ex, log: null });
  assert.deepEqual(run.findings.map(f => [ruleKey(f), f.severity]), [["fake/ladder", "info"], ["fake/cusp", "warn"], ["fake", "warn"]]);
  assert.equal(run.rules["fake/ladder"].excepted, 1); assert.equal(run.counts.fake.warn, 2);
  writeFileSync(join(dir, "ex2.json"), JSON.stringify({ fake: { t: "whole check" } }));
  const all = await runAudit(icons, { checks: [fake], exceptions: loadExceptions(join(dir, "ex2.json")), log: null });
  assert.equal(all.findings.filter(f => f.exception).length, 3);
  const keepOne = { checks: [fake], keep: f => ruleKey(f) === "fake/cusp" };
  assert.deepEqual((await runAudit(icons, { ...keepOne, log: null })).findings.map(f => f.message), ["b"]);
  const { checks, keep } = await loadChecks(["radii/ladder", "numbers"]);
  assert.deepEqual(checks.map(c => c.id).sort(), ["numbers", "radii"]);
  assert.equal(keep({ check: "radii", data: { rule: "ladder" } }), true);
  assert.equal(keep({ check: "radii", data: { rule: "cusp" } }), false);
  assert.equal(keep({ check: "numbers", data: { kind: "end" } }), true);
  await assert.rejects(loadChecks(["nope/x"]), /no check/);
});

test("f. twins: same d after normalisation or same centre-line; findings on both counted once", () => {
  const icon = svg(`<path d="M2 2H14V14H2Z" ${STROKE}/><path d="M2,2 H14.0 V14 H2 Z" fill="currentColor" data-filled="fill"/>`
    + `<path d="M14 14H2V2H14Z" fill="currentColor" data-filled="fill"/><path d="M2 2H14V14.05H2Z" fill="currentColor" data-filled="gap"/><circle cx="8" cy="8" r="2" ${STROKE}/>`);
  assert.deepEqual(icon.elements.map(e => e.twinOf), [null, 0, 0, null, null]);
  assert.equal(icon.elements[1].twinDistance, 0); assert.ok(icon.elements[2].twinDistance < 0.01);
  assert.equal(icon.elements[3].nearTwinOf, 0); close(icon.elements[3].nearTwinDistance, 0.05, 0.002);
  const f = (el, sev) => finding({ icon, check: "x", severity: sev, message: "m", value: 1, where: { element: el, point: [2, 2] } });
  const all = [f(0, "warn"), f(1, "error"), f(4, "warn")];
  assert.equal(markDuplicates(all, new Map([["t", icon]])), 1);
  assert.equal(all[0].duplicateOf, 1); assert.equal(all[1].duplicateOf, undefined); assert.equal(all[2].duplicateOf, undefined);
  assert.deepEqual(markTwins([]), []);
});

test("--diff matching: by icon, check/rule and position to 0.01", () => {
  const f = (icon, rule, p, m = "") => ({ icon, check: "c", data: { rule }, where: p ? { point: p } : null, message: m });
  const r = matchFindings([f("a", "x", [1, 1]), f("a", "x", [2, 2]), f("b", "y", null)], [f("a", "x", [1.001, 1]), f("a", "x", [3, 3]), f("b", "y", null, "moved")]);
  assert.equal(r.fixed.length, 1); assert.deepEqual(r.fixed[0].where.point, [2, 2]);
  assert.equal(r.added.length, 1); assert.equal(r.same.length, 2);
});
