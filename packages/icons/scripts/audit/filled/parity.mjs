// Filled parity (filled4, 2026-12-02): a built filled SVG against a reference one (HEAD's mask-built drawing,
// docs/research/icon-audit-2026-11-26/filled4/head/<size>/), on raster.mjs's exact raster at 16 samples per unit.
//
//   compare(text, refText, { scale = 16, t = 0.25 }) → { mad, region, regionAt, inkDiff, ink, refInk }
//     mad      mean absolute coverage difference over the 16 × 16 canvas
//     region   the largest 8-connected region of samples whose coverage differs by more than t, in u²
//     inkDiff  Σ|a − b| / the reference's ink (both in u²): the share of the drawing that changed
import { renderSvg } from "./raster.mjs";
import { components } from "./morph.mjs";

export const PARITY = { mad: 0.004, region: 0.15, tick: 0.005 };

export function compare(text, refText, { scale = 16, t = 0.25 } = {}) {
  const a = renderSvg(text, { scale }), b = renderSvg(refText, { scale });
  const W = a.w, n = a.data.length, diff = new Uint8Array(n);
  let sum = 0, ink = 0, refInk = 0;
  for (let q = 0; q < n; q++) { const d = Math.abs(a.data[q] - b.data[q]); sum += d; ink += a.data[q]; refInk += b.data[q]; if (d > t) diff[q] = 1; }
  const u2 = 1 / scale / scale;
  let region = 0, regionAt = null;
  for (const c of components(diff, W, W, 8).comps) if (c.n * u2 > region) { region = c.n * u2; regionAt = [(c.sx / c.n + 0.5) / scale, (c.sy / c.n + 0.5) / scale].map(v => Math.round(v * 100) / 100); }
  return { mad: sum / n, region, regionAt, inkDiff: refInk ? sum * u2 / (refInk * u2) : 0, ink: ink * u2, refInk: refInk * u2 };
}
export const passes = r => r.mad <= PARITY.mad && r.region <= PARITY.region;
