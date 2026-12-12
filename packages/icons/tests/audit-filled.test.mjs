// Tests for the filled-variant audit (scripts/audit/filled): the exact raster of built SVGs, the morphology, the
// per-icon rules on synthetic icons (source + built pair), the set rules through analyse() on a temp dist, the
// classifier, and the opt-in registration.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { iconModel } from "../scripts/audit/core.mjs";
import { renderSvg } from "../scripts/audit/filled/raster.mjs";
import { edt, open, components, silhouette, binary, count } from "../scripts/audit/filled/morph.mjs";
import { measure, iconFindings, classify, analyse, flatness } from "../scripts/audit/filled/analyse.mjs";
import { filledPath } from "../scripts/filled-geometry.mjs";
import { loadChecks } from "../scripts/audit/runner.mjs";

const SW = 'stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"';
const src = (body, attrs = 'data-keyline="square"') => `<svg data-set="area-pilot" ${attrs} width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n${body}\n</svg>`;
const built = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none">${body}</svg>`;
const ST = (w = 1.125, cap = "round", join = "round") => `style="stroke-width:${w}" stroke-linecap="${cap}" stroke-linejoin="${join}"`;
const area = r => r.data.reduce((a, b) => a + b, 0) / r.scale / r.scale;
const masked = (id, cuts, solids) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16"><rect width="16" height="16" fill="white"></rect>${cuts}</mask><g mask="url(#${id})">${solids}</g>`;
const rules = fs => fs.filter(f => f.severity !== "info").map(f => f.data.rule);
// A built filled file as the generator writes it: one path from filled-geometry.mjs, given a model of the source
// (elements with tag, attrs, stroked, filled role).
const el = (tag, attrs, filled, extra = {}) => ({ tag, attrs: { fill: "none", ...attrs }, stroked: true, filled, ...extra });
const flat = (name, elements) => built(`<path d="${filledPath({ name, elements }, { w: 1.125 }).d}" fill="currentColor"></path>`);

// ---------------------------------------------------------------- raster
test("raster: a filled rect, a round-capped line, a butt line and a miter L are exact", () => {
  assert.ok(Math.abs(area(renderSvg(built(`<rect x="3" y="4" width="8" height="5" fill="currentColor"></rect>`))) - 40) < 0.01);
  const w = 1.125, L = 8;
  const round = area(renderSvg(built(`<path d="M4 8H12" fill="none" stroke="currentColor" ${ST(w)}></path>`)));
  assert.ok(Math.abs(round - (L * w + Math.PI * (w / 2) ** 2)) < 0.02, `round ${round}`);
  const butt = area(renderSvg(built(`<path d="M4 8H12" fill="none" stroke="currentColor" ${ST(w, "butt", "miter")}></path>`)));
  assert.ok(Math.abs(butt - L * w) < 0.02, `butt ${butt}`);
  // a right-angled polyline with a miter join: (a + b) × w exactly
  const ell = area(renderSvg(built(`<path d="M3 12H9V4" fill="none" stroke="currentColor" ${ST(1, "butt", "miter")}></path>`)));
  assert.ok(Math.abs(ell - 14) < 0.03, `miter L ${ell}`);
});
test("raster: a mask knocks a plus out of a disc (add-circle) to the analytic area", () => {
  const f = built(masked("m", `<path d="M8 5V11M5 8H11" fill="none" stroke="black" ${ST()}></path>`, `<circle cx="8" cy="8" r="6" fill="currentColor" stroke="currentColor" ${ST()}></circle>`));
  const r = renderSvg(f), disc = Math.PI * 6.5625 ** 2, bar = 6 * 1.125 + Math.PI * 0.5625 ** 2, plus = 2 * bar - 1.125 ** 2;
  assert.ok(Math.abs(area(r) - (disc - plus)) < 0.03, `${area(r)} vs ${disc - plus}`);
  assert.ok(Math.abs(r.layers.solid.reduce((a, b) => a + b, 0) / 256 - disc) < 0.03, "the solid layer is the disc before its mask");
});
test("raster: transforms, clip paths and style dot radii", () => {
  const t = area(renderSvg(built(`<g transform="rotate(90 8 8)"><rect x="2" y="7" width="12" height="2" fill="currentColor"></rect></g>`)));
  assert.ok(Math.abs(t - 24) < 0.01);
  const c = area(renderSvg(built(`<clipPath id="c"><rect x="0" y="0" width="8" height="16"></rect></clipPath><rect x="4" y="4" width="8" height="8" fill="currentColor" clip-path="url(#c)"></rect>`)));
  assert.ok(Math.abs(c - 32) < 0.01, `clip ${c}`);   // x 4–8 of the 8 × 8 square
  const d = area(renderSvg(built(`<circle cx="8" cy="8" r="0.5" style="r:1px" fill="currentColor"></circle>`)));
  assert.ok(Math.abs(d - Math.PI) < 0.01, `dot ${d}`);
});
test("raster: stroke attributes on the root reach children and mask content; a cut switch's opacity at its fallback", () => {
  const perChild = built(masked("m", `<path d="M8 5V11M5 8H11" fill="none" stroke="black" ${ST()}></path>`, `<circle cx="8" cy="8" r="6" fill="currentColor" stroke="currentColor" ${ST()}></circle>`) + `<path d="M2 14H14" fill="none" stroke="currentColor" ${ST()}></path>`);
  const onRoot = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.125" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`
    + `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16"><rect width="16" height="16" stroke="none" fill="white"/><path d="M8 5V11M5 8H11" stroke="black"/></mask>`
    + `<g mask="url(#m)"><circle cx="8" cy="8" r="6" fill="currentColor"/></g><path d="M2 14H14"/></svg>`;
  const a = renderSvg(perChild).data, b = renderSvg(onRoot).data;
  let max = 0; for (let q = 0; q < a.length; q++) max = Math.max(max, Math.abs(a[q] - b[q]));
  assert.ok(max < 1e-6, `root-attribute file paints as the per-child one (max ${max})`);
  const layer = (o, body) => `<g style="opacity:${o}">${body}</g>`, bar = `<rect x="2" y="7" width="12" height="2" fill="currentColor"></rect>`;
  assert.ok(Math.abs(area(renderSvg(built(layer("calc(1 - var(--_glyph-cut10, 0))", bar) + layer("var(--_glyph-cut10, 0)", `<rect x="7" y="2" width="2" height="12" fill="currentColor"></rect>`)))) - 24) < 0.01, "the 10px layer is hidden without Area's CSS");
});

// ---------------------------------------------------------------- morphology
test("morph: distance transform, opening removes a thin thread, silhouette fills a ring's hole", () => {
  const W = 32, b = new Uint8Array(W * W); b[16 * W + 16] = 1;
  const d = edt(b, W, W); assert.equal(d[16 * W + 20], 4); assert.ok(Math.abs(d[20 * W + 20] - Math.hypot(4, 4)) < 1e-6);
  const t = new Uint8Array(W * W); for (let i = 4; i < 28; i++) { t[10 * W + i] = 1; for (let j = 18; j < 26; j++) t[j * W + i] = 1; }
  const o = open(t, W, W, 2); assert.equal(o[10 * W + 16], 0, "the 1px thread goes"); assert.equal(o[22 * W + 16], 1, "the 8px band stays");
  const ring = new Uint8Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const r = Math.hypot(i - 16, j - 16); if (r > 8 && r < 11) ring[j * W + i] = 1; }
  const s = silhouette(ring, W, W); assert.equal(s.holes.length, 1); assert.equal(s.sil[16 * W + 16], 1);
  assert.equal(components(ring, W, W).comps.length, 1);
});

// ---------------------------------------------------------------- per-icon rules on synthetic pairs
const pair = (name, source, outline, filled) => { const icon = iconModel(name, name + ".svg", source); return { icon, m: measure(icon, outline, filled) }; };
const DISC_SRC = extra => src(`<circle data-filled="solid" cx="8" cy="8" r="6" fill="none" stroke="currentColor" ${SW}/>\n${extra}`);
const DISC_OUT = extra => built(`<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" ${ST()}></circle>${extra}`);

test("a clean disc with a knocked-out plus, built as one path, has no warn and classifies body+knockout", () => {
  const k = `<path data-filled="knockout" d="M8 5V11M5 8H11" fill="none" stroke="currentColor" ${SW}/>`;
  const f = flat("t-add", [el("circle", { cx: "8", cy: "8", r: "6" }, "solid"), el("path", { d: "M8 5V11M5 8H11" }, "knockout")]);
  const { icon, m } = pair("t-add", DISC_SRC(k), DISC_OUT(`<path d="M8 5V11M5 8H11" fill="none" stroke="currentColor" ${ST()}></path>`), f);
  assert.deepEqual(rules(iconFindings(icon, m)), []);
  assert.equal(classify(icon, m).cls, "body+knockout");
  // the same drawing through a mask paints the same, within the raster's antialiasing
  const r1 = renderSvg(f), r2 = renderSvg(built(masked("a", `<path d="M8 5V11M5 8H11" fill="none" stroke="black" ${ST()}></path>`, `<circle cx="8" cy="8" r="6" fill="currentColor" stroke="currentColor" ${ST()}></circle>`)));
  assert.ok(Math.abs(area(r1) - area(r2)) < 0.03, `${area(r1)} vs ${area(r2)}`);
});
test("knockout-end: a knockout stopping 0.3 short of the edge leaves a bridge of fill", () => {
  // the solid's edge is at x = 14.5625; a knockout from 8 to 13.7 ends with its cap at 14.26: 0.3 of fill left
  const d = "M8 8H13.7";
  const { icon, m } = pair("t-end", DISC_SRC(`<path data-filled="knockout" d="${d}" fill="none" stroke="currentColor" ${SW}/>`), DISC_OUT(`<path d="${d}" fill="none" stroke="currentColor" ${ST()}></path>`),
    built(masked("b", `<path d="${d}" fill="none" stroke="black" ${ST()}></path>`, `<circle cx="8" cy="8" r="6" fill="currentColor" stroke="currentColor" ${ST()}></circle>`)));
  assert.ok(rules(iconFindings(icon, m)).includes("knockout-end"));
});
test("buried-detail: an unmarked line inside a solid is invisible in the filled variant", () => {
  const d = "M5 8H11";
  const { icon, m } = pair("t-buried", DISC_SRC(`<path d="${d}" fill="none" stroke="currentColor" ${SW}/>`), DISC_OUT(`<path d="${d}" fill="none" stroke="currentColor" ${ST()}></path>`),
    built(`<circle cx="8" cy="8" r="6" fill="currentColor" stroke="currentColor" ${ST()}></circle><path d="${d}" fill="none" stroke="currentColor" ${ST()}></path>`));
  assert.ok(rules(iconFindings(icon, m)).includes("buried-detail"));
});
test("sliver (rule 5): two gaps 1.45 apart (centre-lines) leave a 0.32 thread of fill; between knockouts it is the drawing's (info)", () => {
  const d = "M5 7.275H11M5 8.725H11";
  const filled = built(masked("c", `<path d="${d}" fill="none" stroke="black" ${ST()}></path>`, `<circle cx="8" cy="8" r="6" fill="currentColor" stroke="currentColor" ${ST()}></circle>`));
  const gaps = pair("t-sliver", DISC_SRC(`<path data-filled="gap" d="${d}" fill="none" stroke="currentColor" ${SW}/>`), DISC_OUT(""), filled);
  assert.ok(rules(iconFindings(gaps.icon, gaps.m)).includes("sliver"));
  const kos = pair("t-sliver-k", DISC_SRC(`<path data-filled="knockout" d="${d}" fill="none" stroke="currentColor" ${SW}/>`), DISC_OUT(`<path d="${d}" fill="none" stroke="currentColor" ${ST()}></path>`), filled);
  const f = iconFindings(kos.icon, kos.m).filter(x => x.data.rule === "sliver");
  assert.ok(f.length > 0 && f.every(x => x.severity === "info"));
});
test("silhouette: a filled solid larger than the outline is flagged", () => {
  const { icon, m } = pair("t-grow", src(`<circle data-filled="solid" cx="8" cy="8" r="5" fill="none" stroke="currentColor" ${SW}/>`), built(`<circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" ${ST()}></circle>`),
    built(`<circle cx="8" cy="8" r="6.5" fill="currentColor" stroke="currentColor" ${ST()}></circle>`));
  assert.ok(rules(iconFindings(icon, m)).includes("silhouette"));
});
test("negative: a solid mostly cut away reads as a negative", () => {
  const d = "M5 4V12M8 3V13M11 4V12M4 6H12M4 10H12";
  const { icon, m } = pair("t-neg", DISC_SRC(`<path data-filled="knockout" d="${d}" fill="none" stroke="currentColor" ${SW}/>`), DISC_OUT(""),
    built(masked("d", `<path d="${d}" fill="none" stroke="black" style="stroke-width:2.6" stroke-linecap="round" stroke-linejoin="round"></path>`, `<circle cx="8" cy="8" r="6" fill="currentColor" stroke="currentColor" ${ST()}></circle>`)));
  assert.ok(rules(iconFindings(icon, m)).includes("negative"));
});
test("island: a Y of butt-ended gaps leaves no speck (cube; Edge paints none: each subpath is stroked alone)", () => {
  const solid = `<rect x="2" y="2" width="12" height="12" rx="1" fill="currentColor" stroke="currentColor" ${ST()}></rect>`;
  const { icon, m } = pair("t-island", src(`<rect data-filled="solid" x="2" y="2" width="12" height="12" rx="1" fill="none" stroke="currentColor" ${SW}/>\n<path data-filled="gap" d="M0 4L8 8L16 4M8 8V16" fill="none" stroke="currentColor" ${SW}/>`),
    built(`<rect x="2" y="2" width="12" height="12" rx="1" fill="none" stroke="currentColor" ${ST()}></rect>`),
    built(masked("e", `<path d="M0 4L8 8L16 4M8 8V16" fill="none" stroke="black" ${ST(1.125, "butt", "miter")}></path>`, solid)));
  assert.ok(!rules(iconFindings(icon, m)).includes("island"));
});
test("island: a ring of gap leaves a speck of fill inside it", () => {
  const solid = `<rect x="2" y="2" width="12" height="12" rx="1" fill="currentColor" stroke="currentColor" ${ST()}></rect>`;
  const ring = "M8 7.1A0.9 0.9 0 1 1 8 8.9A0.9 0.9 0 1 1 8 7.1Z";
  const { icon, m } = pair("t-island2", src(`<rect data-filled="solid" x="2" y="2" width="12" height="12" rx="1" fill="none" stroke="currentColor" ${SW}/>\n<path data-filled="gap" d="${ring}" fill="none" stroke="currentColor" ${SW}/>`),
    built(`<rect x="2" y="2" width="12" height="12" rx="1" fill="none" stroke="currentColor" ${ST()}></rect>`),
    built(masked("e", `<path d="${ring}" fill="none" stroke="black" ${ST(1.125, "butt", "miter")}></path>`, solid)));
  assert.ok(rules(iconFindings(icon, m)).includes("island"));
});
test("classify: a stroke-only icon is a line glyph", () => {
  const { icon, m } = pair("t-line", src(`<path d="M3 8H13" fill="none" stroke="currentColor" ${SW}/>`), built(`<path d="M3 8H13" fill="none" stroke="currentColor" ${ST()}></path>`), built(`<path d="M3 8H13" fill="none" stroke="currentColor" ${ST(1.5)}></path>`));
  assert.equal(classify(icon, m).cls, "line");
});

// ---------------------------------------------------------------- set rules through analyse()
test("family: a member filled by weight among members that fill like the base is a warn", () => {
  const dir = mkdtempSync(join(tmpdir(), "filled-")), d16 = join(dir, "16"); mkdirSync(d16);
  const box = `<rect x="3" y="3" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" ${ST()}></rect>`;
  const boxSolid = `<rect x="3" y="3" width="10" height="10" rx="1.5" fill="currentColor" stroke="currentColor" ${ST()}></rect>`;
  const srcSolid = src(`<rect data-filled="solid" x="3" y="3" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" ${SW}/>`);
  const srcLine = src(`<rect x="3" y="3" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" ${SW}/>`);
  const icons = [];
  for (const [name, s, f] of [["tbox", srcSolid, boxSolid], ["tbox-a", srcSolid, boxSolid], ["tbox-b", srcSolid, boxSolid], ["tbox-c", srcLine, box.replace("1.125", "1.5")]]) {
    writeFileSync(join(d16, name + ".svg"), built(box)); writeFileSync(join(d16, name + "-filled.svg"), built(f));
    icons.push(iconModel(name, name + ".svg", s));
  }
  try {
    const { findings } = analyse({ dist: dir, icons });
    const fam = findings.filter(f => f.data.rule === "family" && f.severity === "warn");
    assert.deepEqual(fam.map(f => f.icon), ["tbox-c"]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// ---------------------------------------------------------------- registration
test("filled is opt-in: out of the default run, selectable with --checks filled", async () => {
  const all = await loadChecks();
  assert.ok(!all.checks.some(c => c.id === "filled"));
  const one = await loadChecks(["filled"]);
  assert.deepEqual(one.checks.map(c => c.id), ["filled"]);
  const rule = await loadChecks(["filled/sliver"]);
  assert.ok(rule.keep({ check: "filled", data: { rule: "sliver" } }) && !rule.keep({ check: "filled", data: { rule: "family" } }));
});

// ---------------------------------------------------------------- the three filled constructions (round2-filled-rules)
test("flat (rule 1): a file of one nonzero path passes; a mask, a stroke or even-odd fails", () => {
  assert.deepEqual(flatness(built(`<path d="M2 2H14V14H2Z" fill="currentColor"></path>`)), []);
  assert.ok(flatness(built(masked("m", `<path d="M8 5V11" stroke="black"></path>`, `<circle cx="8" cy="8" r="6" fill="currentColor"></circle>`))).length > 0);
  assert.ok(flatness(built(`<path d="M2 2H14" stroke="currentColor"></path>`)).length > 0);
  assert.ok(flatness(built(`<path d="M2 2H14V14H2Z" fill="currentColor" fill-rule="evenodd"></path>`)).length > 0);
});
// ---------------------------------------------------------------- generate.mjs does not hang on a corner mark's filled-only bay
// (craft w1, 2026-11-30: `generate.mjs --only mail-check --model-json` was seen sleeping for minutes; not reproduced —
// 4,048 gap circles round mail-check's check, cx 11.5–12.6, r 3.8–4.7, at four lines, ran in 9 s — so this guards it)
test("generate.mjs lints and derives mail-check's filled variant within a time-out", async () => {
  const { execFileSync } = await import("node:child_process");
  const dir = mkdtempSync(join(tmpdir(), "gen-"));
  try {
    const script = new URL("../scripts/generate.mjs", import.meta.url).pathname;
    execFileSync(process.execPath, [script, "--only", "mail-check", "--filled-json", join(dir, "f.json"), "--sizes", "12,16,20,24"], { timeout: 60000, stdio: "ignore" });
    assert.ok(existsSync(join(dir, "f.json")));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("master-islands (rule 5 over every master): a speck one master has and the others do not is flagged; a drawn hole in all is not", async () => {
  const { masterIslands } = await import("../scripts/audit/filled/analyse.mjs");
  const ring = "M2 8A6 6 0 1 0 14 8A6 6 0 1 0 2 8ZM6 8A2 2 0 1 1 10 8A2 2 0 1 1 6 8Z", speck = "M3.5 3.5h.3v.3h-.3Z";
  assert.deepEqual(masterIslands([ring, ring, ring], [1, 1.1, 1.2]), []);
  const r = masterIslands([ring, ring + speck.replace("M3.5 3.5", "M7.8 7.8"), ring], [1, 1.1, 1.2]);
  assert.equal(r.length, 1); assert.equal(r[0].kind, "ink"); assert.deepEqual(r[0].masters, [1.1]);
});
