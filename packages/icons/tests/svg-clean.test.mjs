// scripts/svg-clean.mjs: the raw SVGs' clean pass draws exactly what the component's markup draws (raster.mjs), with
// the stroke on the root, no inline styles or transforms, and at most 4 decimals.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanSvg, transformPath, parseTransform } from "../scripts/svg-clean.mjs";
import { renderSvg } from "../scripts/audit/filled/raster.mjs";

const svg = (body, size = 16) => `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" aria-hidden="true" focusable="false">${body}</svg>`;
const ST = w => `fill="none" stroke="currentColor" style="stroke-width:${w}" stroke-linecap="round" stroke-linejoin="round"`;
const same = (a, b, scale = 16) => {
  const A = renderSvg(a, { scale }).data, B = renderSvg(b, { scale }).data;
  let max = 0; for (let q = 0; q < A.length; q++) max = Math.max(max, Math.abs(A[q] - B[q]));
  return max;
};

test("shared stroke attributes move to the root; inline styles become attributes; aria-hidden stays, focusable goes", () => {
  const raw = svg(`<path d="M2 8H14" ${ST(1.4999624999999999)}></path><path d="M8 2V14" ${ST(1.4999624999999999)}></path><circle cx="8" cy="8" r="0.75" style="r:0.9px" fill="currentColor"></circle>`);
  const out = cleanSvg(raw);
  assert.equal(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8H14"/><path d="M8 2V14"/><circle cx="8" cy="8" r="0.9" stroke="none" fill="currentColor"/></svg>`);
  assert.ok(same(raw, out) < 1e-3, "same pixels but for the rounded width");
});

test("turns and shifts are baked into the geometry, masks and rects included", () => {
  const raw = svg(`<g transform="rotate(90 8 8)"><mask id="area-icon-r1" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16"><rect width="16" height="16" fill="white"></rect><path d="M-1 -1L17 17" fill="none" stroke="black" style="stroke-width:1.125" transform="translate(0.7955 -0.7955)" stroke-linecap="butt" stroke-linejoin="miter"></path></mask><g mask="url(#area-icon-r1)"><rect x="2" y="4" width="12" height="6" rx="1" ry="2" fill="currentColor"></rect></g><path d="M3 12H9V4A2 2 0 0 1 11 2" ${ST(1.125)}></path></g>`);
  const out = cleanSvg(raw, { id: "area-x-filled-16" });
  assert.doesNotMatch(out, /transform|style=/);
  assert.match(out, /<mask id="area-x-filled-16"/);
  assert.match(out, /mask="url\(#area-x-filled-16\)"/);
  assert.match(out, /<rect x="6" y="2" width="6" height="12" rx="2" ry="1"/, "a quarter turn swaps a rect's sides and radii");
  assert.ok(same(raw, out, 8) < 1e-4, "same pixels");
  for (const t of ["matrix(-1 0 0 1 16 0)", "matrix(1 0 0 -1 0 16)", "matrix(0 1 1 0 0 0)", "rotate(270 8 8)", "rotate(180 8 8)"]) {
    const r = svg(`<g transform="${t}"><path d="M3 12h6v-8a2 2 0 0 1 2 -2" ${ST(1.125)}></path><circle cx="12" cy="5" r="1" fill="currentColor"></circle></g>`);
    assert.ok(same(r, cleanSvg(r), 8) < 1e-4, t);
  }
});

test("a layer hidden by a cut switch's fallback is dropped, a shown one unwrapped", () => {
  const raw = svg(`<g style="opacity:calc(1 - var(--_glyph-cut10, 0))"><path d="M2 8H14" ${ST(1.3)}></path></g><g transform="scale(1.600000)" style="opacity:var(--_glyph-cut10, 0)"><path d="M1 5H9" ${ST(0.9)}></path></g>`, 12);
  assert.equal(cleanSvg(raw), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8H14"/></svg>`);
});

test("numbers round to 4 decimals; a semicircle's radius rounds the way that keeps its centre", () => {
  assert.equal(transformPath("M0.123456 1.000049L2.5 3.33333333"), "M0.1235 1L2.5 3.3333");
  // half the chord (3.5√2 / 2 = 2.474873…): rounding up to 2.4749 would move the centre 0.011 off the chord
  assert.equal(transformPath("M12.25 7.25A2.47487 2.47487 0 0 0 8.75 3.75"), "M12.25 7.25A2.4748 2.4748 0 0 0 8.75 3.75");
  assert.equal(transformPath("M8 2V14H3", parseTransform("rotate(90 8 8)")), "M14 8H2V3");
});

test("a non-rigid transform is refused rather than drawn wrong", () => {
  assert.throws(() => cleanSvg(svg(`<g transform="scale(2)"><path d="M2 8H14" ${ST(1)}></path></g>`)), /rigid/);
});
