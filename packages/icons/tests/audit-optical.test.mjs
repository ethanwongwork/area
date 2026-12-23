// The icon audit's optical checks (scripts/audit/checks/_optical.mjs and the size, centre, density, junction, gap
// and pixel checks) on synthetic shapes with known answers. Standalone: needs no build.
import test from "node:test";
import assert from "node:assert/strict";
import { iconModel, rasterize, inkBox } from "../scripts/audit/core.mjs";
import { measureIcon, edt, crispness, strokePeak, components } from "../scripts/audit/checks/_optical.mjs";
import { junctions } from "../scripts/audit/checks/junctions.mjs";
import { gapsOf, step } from "../scripts/audit/checks/gaps.mjs";
import { countersOf } from "../scripts/audit/checks/gaps-counters.mjs";
import { html, lineAt } from "../scripts/audit/strip.mjs";

const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg ?? ""} ${a} ≠ ${b} (±${eps})`);
const S = 'stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const icon = (name, body, keyline = "square") => iconModel(name, "", `<svg data-keyline="${keyline}" viewBox="0 0 16 16">${body}</svg>`);
const cache = new Map();
const ctx = { raster: (i, o = {}) => { const k = `${i.name}|${o.scale ?? 8}|${o.stroke ?? 1.25}`; if (!cache.has(k)) cache.set(k, rasterize(i, o)); return cache.get(k); } };

test("solid square: hull area, centroid, shape factor, class", () => {
  const m = measureIcon(icon("sq", `<rect x="4" y="4" width="8" height="8" fill="currentColor"/>`), ctx);
  close(m.hullArea, 64, 0.05, "hull"); close(m.area, 64, 0.05, "ink");
  close(m.centroid[0], 8, 1e-3); close(m.centroid[1], 8, 1e-3);
  close(m.shape, 1, 0.01, "hull / box");
  assert.equal(m.cls.form, "closed");
});

test("solid disc: hull ≈ πr², centroid at the centre", () => {
  const m = measureIcon(icon("disc", `<circle cx="8" cy="8" r="5" fill="currentColor"/>`, "circle"), ctx);
  // the core's hull is built from sub-pixel edge points (2026-11-26; the pixel-corner hull ran perimeter / 16 large)
  close(m.hullArea, Math.PI * 25, 0.05, "hull"); close(m.area, Math.PI * 25, 0.05, "ink");
  close(m.centroid[0], 8, 1e-3); close(m.centroid[1], 8, 1e-3);
  close(m.shape, Math.PI / 4, 0.02, "π/4");
});

test("stroked ring is a ring; solid triangle: area ½ base × height, centroid a third up", () => {
  const ring = measureIcon(icon("ring", `<circle cx="8" cy="8" r="6" ${S}/>`, "circle"), ctx);
  assert.equal(ring.cls.form, "ring");
  close(ring.bw, 12 + 1.125, 0.01, "ring ink width");
  const tri = measureIcon(icon("tri", `<path d="M2 13L14 13L8 3Z" fill="currentColor"/>`), ctx);
  close(tri.area, 60, 0.1, "triangle area"); close(tri.hullArea, 60, 0.1, "triangle hull");
  close(tri.centroid[0], 8, 0.01); close(tri.centroid[1], (13 + 13 + 3) / 3, 0.01, "centroid y");
  close(tri.shape, 0.5, 0.01, "triangle hull / box (the ink box reads the sharp tips a little short)");
});

test("an off-centre square: box and centroid both offset", () => {
  const m = measureIcon(icon("off", `<rect x="5" y="4" width="8" height="8" fill="currentColor"/>`), ctx);
  close(m.boxCentre[0] - 8, 1, 0.01); close(m.centroid[0] - 8, 1, 0.01);
});

test("distance transform: exact squared distances", () => {
  const w = 9, h = 9, mask = new Uint8Array(w * h); mask[4 * w + 4] = 1;
  const d = edt(mask, w, h);
  assert.equal(d[4 * w + 4], 0); assert.equal(d[4 * w + 7], 9); assert.equal(d[0], 32);
  assert.equal(components(mask, w, h).list.length, 1);
});

test("1× crispness: a stroke on x.5 ≈ 0.90, on a whole pixel ≈ 0.56", () => {
  // round caps add grey end pixels, so a finite stroke sits a little under the infinite one's 0.90
  close(crispness(icon("h5", `<path d="M2 8.5H14" ${S}/>`)).K, 0.87, 0.03, "x.5");
  close(crispness(icon("h0", `<path d="M2 8H14" ${S}/>`)).K, 0.56, 0.03, "whole");
});

test("junction darkness: straight 1, T ≈ 1.31, X ≈ 1.62", () => {
  close(strokePeak(1.125), 0.383, 0.01, "erf(0.354)");
  assert.equal(junctions(icon("line", `<path d="M2 8.5H14" ${S}/>`), ctx).length, 0);
  const t = junctions(icon("t", `<path d="M2 4.5H14M8 4.5V14" ${S}/>`), ctx);
  close(Math.max(...t.map(j => j.ratio)), 1.36, 0.06, "T (analytic 1.31 for half-planes; the stem's round cap adds a little)"); assert.equal(t[0].arms, 3);
  const x = junctions(icon("x", `<path d="M2 8.5H14M8 2V14" ${S}/>`), ctx);
  close(Math.max(...x.map(j => j.ratio)), 1.62, 0.06, "X"); assert.equal(x[0].arms, 4);
});

test("gaps: two parallel lines 3 apart leave 1.875 (open); joined shapes leave none", () => {
  const g = gapsOf(icon("par", `<path d="M2 5H14" ${S}/><path d="M2 8H14" ${S}/>`));
  assert.equal(g.length, 1); close(g[0].gap, 1.875, 0.005); assert.equal(step(g[0].gap), "open");
  assert.equal(gapsOf(icon("tee", `<path d="M2 5H14" ${S}/><path d="M8 5V14" ${S}/>`)).length, 0);
  assert.equal(step(1.125), "tight"); assert.equal(step(1.375), "open"); assert.equal(step(2.2), "open"); assert.equal(step(0.9), "under");
});

test("counters: a square frame split by a bar holds two counters of known size", () => {
  const m = measureIcon(icon("frame", `<rect x="2.5" y="2.5" width="11" height="11" ${S}/><path d="M2.5 10.5H13.5" ${S}/>`), ctx);
  const cs = countersOf(m);
  assert.equal(cs.length, 2);
  close(cs[0].area, (11 - 1.125) * (8 - 1.125), 0.6, "upper counter");
  close(cs[1].width, 3 - 1.125, 0.15, "lower counter's inscribed width");
});

test("strip: the size curve and a self-contained sheet", () => {
  close(lineAt(16), 1.125, 1e-9); close(lineAt(24), 1.35, 0.01); close(lineAt(48), 2.7, 1e-9);
  const out = html([{ name: "sq", label: "sq", text: `<svg data-keyline="square" viewBox="0 0 16 16"><rect x="4" y="4" width="8" height="8" ${S}/></svg>`, model: icon("sq", `<rect x="4" y="4" width="8" height="8" ${S}/>`) }], { overlay: true });
  assert.match(out, /<svg width="48"/); assert.match(out, /feGaussianBlur/); assert.doesNotMatch(out, /<script/);
  assert.ok(inkBox(rasterize(icon("sq", `<rect x="4" y="4" width="8" height="8" ${S}/>`))));
});
