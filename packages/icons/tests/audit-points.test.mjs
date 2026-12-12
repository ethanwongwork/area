// The "is every point intentional" checks (scripts/audit/checks/points, segments, syntax) on synthetic sources.
// Standalone: needs no build.
import test from "node:test";
import assert from "node:assert/strict";
import { iconModel } from "../scripts/audit/core.mjs";
import points, { nodeCount } from "../scripts/audit/checks/points.mjs";
import segments from "../scripts/audit/checks/segments.mjs";
import syntax from "../scripts/audit/checks/syntax.mjs";

const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"';
const svg = (body, root = "") => `<svg data-set="area-pilot" data-keyline="square"${root} width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n${body}\n</svg>\n`;
const path = (d, extra = "") => `<path${extra} d="${d}" ${STROKE}/>`;
function icon(name, body, root) { const text = svg(body, root); const i = iconModel(name, `/mem/${name}.svg`, text); i.text = text; return i; }
const run = (check, icons) => [check.run(icons, {})].flat().filter(Boolean);
const rule = (fs, r, kind) => fs.filter(f => f.data?.rule === r && (kind === undefined || f.data.kind === kind || f.data.class === kind));
const plain = icon("plain", path("M2.5 8H13.5"));   // a clean neighbour for set statistics

test("points redundant-node: collinear lines and one circle's split arc are errors; corners and semicircles are not", () => {
  const fs = run(points, [plain,
    icon("collinear", path("M2 8H6H13")),
    icon("arcs", path("M2 8A6 6 0 0 1 8 2A6 6 0 0 1 12.243 3.757")),   // 90° + 45° of one circle
    icon("semi", path("M2 8A6 6 0 0 1 8 2A6 6 0 0 1 14 8")),           // split semicircle: arc-flags' business
    icon("corner", path("M2 2H8V8")),
    icon("closing", path("M8 2H14V14H2V2Z")),                           // starts mid-edge: warn
  ]);
  const red = rule(fs, "redundant-node");
  assert.deepEqual(red.filter(f => f.severity === "error").map(f => f.icon).sort(), ["arcs", "collinear"]);
  assert.ok(red.find(f => f.icon === "collinear").fix.includes("delete node 1"));
  assert.equal(red.find(f => f.icon === "closing").severity, "warn");
  assert.ok(!red.some(f => f.icon === "semi" || f.icon === "corner"));
});

test("points redundant-node: a node where another stroke's end lands is a warn, not an error", () => {
  const fs = rule(run(points, [plain, icon("t", path("M2 8H8H14") + path("M8 8V13"))]), "redundant-node");
  assert.equal(fs.length, 1); assert.equal(fs[0].severity, "warn"); assert.ok(fs[0].data.anchor);
});

test("points near-duplicate: zero-length and near-zero segments, missed joins; a lone dot stroke is info", () => {
  const fs = run(points, [plain,
    icon("zero", path("M2 2H8L8 2V8")),
    icon("nearzero", path("M2 2H8L8.03 2V8")),
    icon("miss", path("M2 8H8") + path("M8.02 8V13")),
    icon("exact", path("M2 8H8") + path("M8 8V13")),
    icon("rounding", path("M2 8H8") + path("M8.0005 8V13")),
    icon("dot", path("M8 8L8 8")),
  ]);
  const nd = rule(fs, "near-duplicate");
  assert.equal(nd.find(f => f.icon === "zero").data.kind, "zero-length");
  assert.equal(nd.find(f => f.icon === "nearzero").data.kind, "near-zero");
  const miss = nd.find(f => f.icon === "miss"); assert.equal(miss.severity, "error"); assert.equal(miss.value, 0.02);
  assert.ok(!nd.some(f => f.icon === "exact" || f.icon === "rounding"));
  assert.equal(nd.find(f => f.icon === "dot").severity, "info");
});

test("points near-end: a short stop off the grid warns; an end kept on the grid beside an off-grid meeting is info", () => {
  const fs = rule(run(points, [plain,
    icon("short", path("M2 8H14") + path("M8 8.2V13")),                                       // stops 0.2 below the bar
    icon("snapped", `<circle cx="11" cy="11" r="2" ${STROKE}/>` + path("M12.5 12.5L14 14")),  // search's handle: 0.121 off the ring
    icon("touch", path("M2 8H14") + path("M8 8V13")),
  ]), "near-end");
  assert.ok(!fs.some(f => f.icon === "touch"));
  const short = fs.find(f => f.icon === "short"); assert.equal(short.severity, "warn"); assert.equal(short.data.how, "stops short of"); assert.equal(short.value, 0.2);
  const snapped = fs.find(f => f.icon === "snapped"); assert.equal(snapped.severity, "info"); assert.ok(snapped.data.explained);
});

test("points near-end: an end that overshoots a bar is reported as running past", () => {
  const fs = rule(run(points, [plain, icon("over", path("M2 8H14") + path("M8 7.85V13"))]), "near-end");
  assert.equal(fs.length, 1); assert.equal(fs[0].data.how, "runs past"); assert.equal(fs[0].severity, "warn");
});

test("points count: circles count 2, open paths their nodes; an over-built icon is flagged complex", () => {
  assert.equal(nodeCount(icon("c", `<circle cx="8" cy="8" r="6" ${STROKE}/>`)), 2);
  assert.equal(nodeCount(icon("p", path("M2 2H8V8"))), 3);
  const many = "M2 2" + Array.from({ length: 60 }, (_, k) => (k % 2 ? `H${2 + (k % 10)}` : `V${2 + (k % 12)}`)).join("");
  const base = Array.from({ length: 20 }, (_, k) => icon(`b${k}`, path(`M2 ${3 + (k % 3)}H${10 + (k % 4)}V12`)));
  const fs = rule(run(points, [...base, icon("busy", path(many))]), "count");
  assert.deepEqual(fs.map(f => f.icon), ["busy"]);
});

test("segments tiny: fillet stubs and cut ends are info, a short piece between corners warns", () => {
  const fs = rule(run(segments, [
    icon("stub", path("M2 2H6A1 1 0 0 1 7 3V3.3A1 1 0 0 0 8 4.3H12")),   // 0.3 straight between two tangent fillets
    icon("chamfer", path("M2 2H6L6.3 2.3V8")),                               // 0.42 diagonal between two corners
    icon("runout", path("M2 2H6A2 2 0 0 1 8 4V4.3")),                        // 0.3 straight at an open end, tangent
  ]), "tiny");
  assert.equal(fs.find(f => f.icon === "stub").data.class, "fillet-stub");
  assert.equal(fs.find(f => f.icon === "chamfer").data.class, "unexplained");
  assert.equal(fs.find(f => f.icon === "chamfer").severity, "warn");
  assert.equal(fs.find(f => f.icon === "runout").data.class, "cut-end");
});

test("segments arc-scaled: an under-radius arc is an error with the solved radius; a rounded semicircle is info", () => {
  const fs = rule(run(segments, [icon("heart", path("M2 8A2.5 2.5 0 0 1 8 8")), icon("semi", path("M2.343 8A2.828 2.828 0 0 1 8 8"))]), "arc-scaled");
  const h = fs.find(f => f.icon === "heart"); assert.equal(h.severity, "error"); assert.equal(h.expected, 3);
  assert.equal(fs.find(f => f.icon === "semi").severity, "info");
});

test("segments elliptic: listed as info, nearly circular warns", () => {
  const fs = rule(run(segments, [icon("ell", path("M2 8A6 3 0 0 1 14 8")), icon("near", path("M2 8A6 6.05 0 0 1 14 8"))]), "elliptic");
  assert.equal(fs.find(f => f.icon === "ell").severity, "info");
  assert.equal(fs.find(f => f.icon === "near").severity, "warn");
});

test("segments arc-flags: sliver arcs, whole circles as paths, and a near-semicircle with the wrong large-arc flag", () => {
  const fs = rule(run(segments, [
    icon("sliver", path("M2 8H6A10 10 0 0 1 6.1 8.0005")),
    icon("ring", path("M2 8A6 6 0 0 1 14 8A6 6 0 0 1 2 8")),
    // a near-semicircle (r 3.05 on a chord of 6) between lines tangent to the large arc: the written small arc kinks
    icon("flag", path("M5.361 9.967L5 8A3.05 3.05 0 0 1 11 8L10.639 9.967")),
  ]), "arc-flags");
  assert.ok(fs.some(f => f.icon === "sliver" && f.data.kind === "sliver-arc" && f.severity === "warn"));
  assert.ok(fs.some(f => f.icon === "ring" && f.data.kind === "path-circle"));
  const fl = fs.find(f => f.icon === "flag" && f.data.kind === "flag-choice");
  assert.ok(fl, "flag-choice found"); assert.ok(fl.fix.includes("large-arc 0 → 1"));
});

test("syntax: root order and values, number formatting, axis L, closure without Z, nested winding", () => {
  const base = Array.from({ length: 30 }, (_, k) => icon(`b${k}`, path(`M2 ${3 + (k % 3)}H13V12`)));
  const odd = iconModel("odd", "/mem/odd.svg", `<svg data-set="area-pilot" width="16" data-keyline="square" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n${path("M2 2L13 2")}\n</svg>\n`);
  odd.text = `<svg data-set="area-pilot" width="16" data-keyline="square" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n${path("M2 2L13 2")}\n</svg>\n`;
  const fs = run(syntax, [...base, odd,
    icon("nums", path("M2.50 2H13.0V1e1")),
    icon("loop", path("M2 2H13V13L2 2")),
    icon("lineglyph-loop", path("M2 2H13V13H2V2")),
    icon("holes", `<path data-filled="solid" d="M2 2H14V14H2ZM5 5H11V11H5Z" ${STROKE}/>`),
    icon("rel", path("M2 2h11")),
  ]);
  assert.ok(fs.some(f => f.icon === "odd" && f.data.rule === "root-attrs" && f.data.kind === "order"));
  assert.ok(fs.some(f => f.icon === "odd" && f.data.kind === "axis-as-L"));
  const nums = fs.filter(f => f.icon === "nums" && f.data.rule === "numbers").map(f => f.data.kind).sort();
  assert.deepEqual(nums, ["exponent", "trailing-zeros"]);
  assert.ok(fs.some(f => f.icon === "lineglyph-loop" && f.data.kind === "no-z" && f.severity === "warn"));
  assert.ok(fs.some(f => f.icon === "loop" && f.data.kind === "no-z"));
  assert.ok(fs.some(f => f.icon === "holes" && f.data.rule === "winding" && f.severity === "warn"));
  assert.ok(fs.some(f => f.icon === "rel" && f.data.kind === "relative" && f.severity === "warn"));
  assert.ok(!fs.some(f => f.icon.startsWith("b") && f.severity !== "info"));
});
