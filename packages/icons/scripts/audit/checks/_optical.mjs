// Shared measurements for the optical checks (size, centre, density, junctions, gaps, pixels).
// A leading underscore keeps the runner from loading this file as a check.
//
//   measureSet(icons, ctx)  → Map name → measures (cached per icon list), each with .cls (optical class)
//   classify(icon, m)       → { keyline, form, why }
//   groups(measures)        → Map class key → names, small classes folded into their keyline group
//   robust(values)          → { med, mad, z(x) }
//   edt(mask, w, h)         → squared Euclidean distance (pixels²) to the nearest set pixel (Felzenszwalb)
//   downsample(r, f)        → box-filtered raster at scale / f
//   crispness(icon, dx, dy) → 1× K = Σc²/Σc over the axis-aligned strokes at 16px (stroke 1.125)
//
// Everything is measured on the outline at the 16px rendering weight (1.125, construction-system "Sizes"),
// sources at scale 8 (1/8 unit pixels), with the core's analytic rasteriser.
import { convexHull, hullArea, inkArea, inkBox, inkCentroid, median, mad, modifiedZ, rasterize, WEIGHT, KEYLINES } from "../core.mjs";

export const W16 = WEIGHT;   // 16px line (construction-system "Sizes": 12 → 1.0, 16 → 1.125, 20 → 1.24, 24 → 1.35)
export const SCALE = 8;
export const FORMS = ["ring", "closed", "rows", "pointed", "cluster", "line"];
export const MIN_CLASS = 12;   // a class smaller than this is compared with its form across keylines or its keyline group
// Re-stated 2026-11-26 for the sub-pixel hull (core convexHull 'edge'): 0.61 classes exactly the icons 0.62 did on
// the pixel-corner hull.
export const POINTED = 0.61;
export const POOLED = ["pointed", "rows", "ring"];

// ---------------------------------------------------------------- raster utilities
/** Box-filter a raster by an integer factor (scale / f). */
export function downsample(r, f) {
  const w = Math.floor(r.w / f), h = Math.floor(r.h / f), out = new Float32Array(w * h), n = f * f;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let s = 0;
    for (let b = 0; b < f; b++) for (let a = 0; a < f; a++) s += r.data[(j * f + b) * r.w + i * f + a];
    out[j * w + i] = s / n;
  }
  return { ...r, w, h, scale: r.scale / f, data: out };
}
/** Squared Euclidean distance transform: for each pixel, the squared distance (pixels²) to the nearest pixel
 *  where mask is 1 (Felzenszwalb & Huttenlocher 2012, two separable passes). */
export function edt(mask, w, h) {
  const INF = 1e20, f = new Float64Array(Math.max(w, h)), d = new Float64Array(Math.max(w, h)), v = new Int32Array(Math.max(w, h)), z = new Float64Array(Math.max(w, h) + 1);
  const out = new Float64Array(w * h);
  for (let m = 0; m < w * h; m++) out[m] = mask[m] ? 0 : INF;
  const pass = (n, get, set) => {
    for (let q = 0; q < n; q++) f[q] = get(q);
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      for (;;) { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); if (s <= z[k] && k > 0) k--; else break; }
      if (s <= z[k]) { v[0] = q; z[0] = -INF; z[1] = INF; k = 0; continue; }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + f[p]; }
    for (let q = 0; q < n; q++) set(q, d[q]);
  };
  for (let i = 0; i < w; i++) pass(h, j => out[j * w + i], (j, val) => { out[j * w + i] = val; });
  for (let j = 0; j < h; j++) pass(w, i => out[j * w + i], (i, val) => { out[j * w + i] = val; });
  return out;
}
/** Separable Gaussian blur (sigma in units) that keeps the raster's shape; zero outside. */
export function gauss(r, sigma) {
  const { w, h, scale, data } = r, s = sigma * scale, rad = Math.ceil(3 * s), k = [];
  for (let q = -rad; q <= rad; q++) k.push(Math.exp(-q * q / (2 * s * s)));
  const sum = k.reduce((a, b) => a + b, 0); for (let q = 0; q < k.length; q++) k[q] /= sum;
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = 0; for (let q = -rad; q <= rad; q++) { const a = i + q; if (a >= 0 && a < w) v += data[j * w + a] * k[q + rad]; } tmp[j * w + i] = v; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = 0; for (let q = -rad; q <= rad; q++) { const b = j + q; if (b >= 0 && b < h) v += tmp[b * w + i] * k[q + rad]; } out[j * w + i] = v; }
  return { ...r, data: out };
}
/** Connected components of mask (4-connected), [{ size, pixels (Int32Array of indices), border }]. */
export function components(mask, w, h, conn8 = false) {
  const lab = new Int32Array(w * h).fill(-1), out = [], stack = [];
  for (let m = 0; m < w * h; m++) {
    if (!mask[m] || lab[m] >= 0) continue;
    const id = out.length, px = []; let border = false;
    lab[m] = id; stack.push(m);
    while (stack.length) {
      const p = stack.pop(); px.push(p);
      const i = p % w, j = (p - i) / w;
      if (i === 0 || j === 0 || i === w - 1 || j === h - 1) border = true;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; if (!conn8 && di && dj) continue;
        const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= w || b >= h) continue;
        const q = b * w + a; if (mask[q] && lab[q] < 0) { lab[q] = id; stack.push(q); }
      }
    }
    out.push({ id, size: px.length, pixels: Int32Array.from(px), border });
  }
  return { list: out, labels: lab };
}
export function polygonCentroid(poly) {
  let a = 0, cx = 0, cy = 0;
  for (let k = 0; k < poly.length; k++) { const [x1, y1] = poly[k], [x2, y2] = poly[(k + 1) % poly.length], c = x1 * y2 - x2 * y1; a += c; cx += (x1 + x2) * c; cy += (y1 + y2) * c; }
  return Math.abs(a) < 1e-12 ? null : [cx / (3 * a), cy / (3 * a)];
}

// ---------------------------------------------------------------- statistics
/** Robust location and scale; z(x) is the Iglewicz–Hoaglin modified z (±∞ guarded to a large finite value). */
export function robust(values) {
  const med = median(values), m = mad(values, med);
  const z = x => { const v = modifiedZ(x, med, m); return Number.isFinite(v) ? v : (v > 0 ? 99 : -99); };
  return { med, mad: m, n: values.filter(Number.isFinite).length, z };
}
export const pct = (values, p) => { const v = values.filter(Number.isFinite).sort((a, b) => a - b); if (!v.length) return NaN; const k = (v.length - 1) * p, lo = Math.floor(k), hi = Math.ceil(k); return v[lo] + (v[hi] - v[lo]) * (k - lo); };
export const r2 = (v, p = 2) => Number.isFinite(v) ? +v.toFixed(p) : v;

// ---------------------------------------------------------------- classification
// Keyline (declared) × form (from geometry). Forms, first match wins:
//   ring     a circular centre-line (one centre, radius ≥ 4.5, within 0.75 of the ink box centre) that runs ≥ 270°
//            round and spans ≥ 75% of the ink box (a lens with a handle is off centre, so it is not a ring)
//   closed   a subpath whose centre-line goes ≥ 75% of the way round its own centre and spans ≥ 60% of the ink box
//            both ways (frames, pages, clouds, bells, shields; overlap-cut frames still count)
//   rows     ≥ 3 separate horizontal strokes (each its own subpath) ≥ 3 long on distinct lines carrying ≥ 45% of the
//            centre-line length (lists, text alignment, menus)
//   pointed  convex hull ≤ 61% of the ink box (62% on the old pixel-corner hull, which ran ~1.6% large: the same icons) and ≥ 25% of the line diagonal (triangles, diamonds, chevrons,
//            diagonal objects; a plus has a diamond hull but no diagonal, so it is not pointed)
//   cluster  ≥ 2 separate ink parts, the largest under 60% of the ink (compositions of separate shapes)
//   line     everything else (open line glyphs and open objects)
function centreLines(icon) {
  const out = [];
  for (const el of icon.elements) {
    if (!el.inOutline || el.paint === "none") continue;
    for (const [s, sp] of el.subpaths.entries()) out.push({ el, s, sp });
  }
  return out;
}
function subpathPoints(sp) {
  const pts = [sp.start];
  for (const seg of sp.segments) { const n = seg.type === "L" ? Math.max(1, Math.ceil(seg.length / 0.25)) : Math.max(2, Math.ceil(seg.length / 0.1)); for (let k = 1; k <= n; k++) pts.push(seg.pointAt(k / n)); }
  return pts;
}
export function classify(icon, m) {
  const box = m.box, bw = box[2] - box[0], bh = box[3] - box[1];
  let ring = null, closed = null;
  let total = 0, diag = 0; const rows = [];
  for (const { el, sp } of centreLines(icon)) {
    if (!sp.segments.length) continue;
    const pts = subpathPoints(sp);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const ew = el.paint === "fill" ? 0 : W16, sw = x1 - x0 + ew, sh = y1 - y0 + ew;
    for (const seg of sp.segments) {
      total += seg.length;
      if (seg.type === "L" && Math.abs(seg.p0[1] - seg.p1[1]) < 1e-6 && seg.length >= 3 && sp.segments.length === 1) rows.push({ y: seg.p0[1], len: seg.length });
      if (seg.type === "L" && Math.abs(seg.p0[1] - seg.p1[1]) > 1e-6 && Math.abs(seg.p0[0] - seg.p1[0]) > 1e-6) diag += seg.length;
      else if (seg.type === "C" || seg.type === "Q") diag += seg.length / 2;
    }
    // ring: arcs about one centre
    const arcs = sp.segments.filter(s => s.type === "A" && s.circular && s.r >= 4.5);
    if (arcs.length) {
      const c = arcs[0].centre, same = arcs.filter(a => Math.hypot(a.centre[0] - c[0], a.centre[1] - c[1]) < 0.05 && Math.abs(a.r - arcs[0].r) < 0.05);
      const sweep = same.reduce((s, a) => s + Math.abs(a.delta), 0);
      const span = (2 * arcs[0].r + ew);
      const centred = Math.abs(c[0] - (box[0] + box[2]) / 2) <= 0.75 && Math.abs(c[1] - (box[1] + box[3]) / 2) <= 0.75;
      if (sweep >= 270 && centred && span >= 0.75 * Math.max(bw, bh) && (!ring || arcs[0].r > ring.r)) ring = { r: arcs[0].r, centre: c, sweep };
    }
    // closed: angular coverage about the subpath's own box centre
    if (sw >= 0.6 * bw && sh >= 0.6 * bh) {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rmin = 0.25 * Math.min(x1 - x0, y1 - y0), bins = new Uint8Array(36);
      for (const [x, y] of pts) { if (Math.hypot(x - cx, y - cy) < rmin) continue; bins[Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / (2 * Math.PI)) * 36) % 36] = 1; }
      const cover = bins.reduce((a, b) => a + b, 0) / 36;
      if (cover >= 0.75 && (!closed || sw * sh > closed.area)) closed = { area: sw * sh, cover, element: el.index };
    }
  }
  const lines = new Set(rows.map(r => Math.round(r.y * 2) / 2)), rowLen = rows.reduce((s, r) => s + r.len, 0);
  const keyline = icon.keyline ?? "square";
  if (ring) return { keyline, form: "ring", why: `ring r ${r2(ring.r)} sweeping ${Math.round(ring.sweep)}°` };
  if (closed) return { keyline, form: "closed", why: `closed outline (element ${closed.element}, ${Math.round(closed.cover * 100)}% round)` };
  if (lines.size >= 3 && rowLen >= 0.45 * total) return { keyline, form: "rows", why: `${lines.size} horizontal rows, ${Math.round(rowLen / total * 100)}% of the line` };
  if (m.shape <= POINTED && diag >= 0.25 * total) return { keyline, form: "pointed", why: `hull ${Math.round(m.shape * 100)}% of the ink box, ${Math.round(diag / total * 100)}% of the line diagonal` };
  if (m.parts >= 2 && m.largestPart < 0.6) return { keyline, form: "cluster", why: `${m.parts} parts, largest ${Math.round(m.largestPart * 100)}%` };
  return { keyline, form: "line", why: "open lines" };
}

// ---------------------------------------------------------------- per-icon measures
/** Every measure the optical checks share, from the outline at 1.125. */
export function measureIcon(icon, ctx) {
  const r = ctx.raster(icon, { scale: SCALE, stroke: W16 });
  const box = inkBox(r);
  if (!box) return null;
  const area = inkArea(r), hull = convexHull(r, 0.5), hullA = hullArea(hull), centroid = inkCentroid(r);
  const bw = box[2] - box[0], bh = box[3] - box[1];
  const boxCentre = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  const hullCentroid = polygonCentroid(hull);
  // radius of gyration about the ink centroid
  let s = 0, s2 = 0;
  for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) { const c = r.data[j * r.w + i]; if (!c) continue; const x = (i + 0.5) / SCALE - centroid[0], y = (j + 0.5) / SCALE - centroid[1]; s += c; s2 += c * (x * x + y * y); }
  const gyration = Math.sqrt(s2 / s);
  // dilated ink (distance ≤ d of a pixel with coverage ≥ 0.5) at scale 8
  const mask = new Uint8Array(r.w * r.h); for (let m = 0; m < mask.length; m++) mask[m] = r.data[m] >= 0.5 ? 1 : 0;
  const dist2 = edt(mask, r.w, r.h);
  const dil = d => { const lim = (d * SCALE) ** 2; let n = 0; for (let m = 0; m < dist2.length; m++) if (dist2[m] <= lim) n++; return n / (SCALE * SCALE); };
  // ink parts (8-connected at coverage ≥ 0.5)
  const parts = components(mask, r.w, r.h, true).list.filter(c => c.size >= 4).sort((a, b) => b.size - a.size);
  const inkPx = parts.reduce((a, c) => a + c.size, 0) || 1;
  const m = {
    name: icon.name, box, bw, bh, area, hull, hullArea: hullA, shape: hullA / (bw * bh), centroid, boxCentre, hullCentroid,
    gyration, dil1: dil(1), dil2: dil(2), parts: parts.length, largestPart: parts.length ? parts[0].size / inkPx : 1,
    mask, dist2, raster: r,
  };
  m.cls = classify(icon, m);
  return m;
}

const cache = new WeakMap();
/** Measures for every icon in the list (cached per list), with class keys assigned. */
export function measureSet(icons, ctx) {
  if (cache.has(icons)) return cache.get(icons);
  const ms = new Map();
  for (const icon of icons) { const m = measureIcon(icon, ctx); if (m) ms.set(icon.name, m); }
  const counts = new Map();
  for (const m of ms.values()) { const k = `${m.cls.keyline}/${m.cls.form}`; counts.set(k, (counts.get(k) ?? 0) + 1); }
  const forms = new Map();
  for (const [k, n] of counts) { const f = k.split("/")[1]; forms.set(f, (forms.get(f) ?? 0) + n); }
  for (const m of ms.values()) {
    const k = `${m.cls.keyline}/${m.cls.form}`;
    // A small class joins its form across keylines when that pool is large enough and the form is one whose
    // measures differ by nature (a chevron among horizontal frames reads small by nature); else its keyline group.
    m.cls.key = k;
    m.cls.group = counts.get(k) >= MIN_CLASS ? k : POOLED.includes(m.cls.form) && forms.get(m.cls.form) >= MIN_CLASS ? `*/${m.cls.form}` : `${m.cls.keyline}/*`;
  }
  ms.classCounts = counts;
  cache.set(icons, ms);
  return ms;
}
/** Map group key → measures. */
export function groups(ms, key = m => m.cls.group) {
  const g = new Map();
  for (const m of ms.values()) { const k = key(m); if (!g.has(k)) g.set(k, []); g.get(k).push(m); }
  return g;
}
export const keylineOf = icon => KEYLINES[icon.keyline ?? "square"] ?? KEYLINES.square;
/** Markdown table of the class sizes. */
export function classTable(ms) {
  const rows = [...ms.classCounts].sort((a, b) => a[0].localeCompare(b[0]));
  const groupOf = new Map([...ms.values()].map(m => [m.cls.key, m.cls.group]));
  return ["| Class (keyline/form) | n | compared within |", "|---|---|---|", ...rows.map(([k, n]) => `| ${k} | ${n} | ${groupOf.get(k)} |`)].join("\n");
}

// ---------------------------------------------------------------- 1× crispness
// K = Σc²/Σc on a 16 × 16 box-filtered raster of the icon's axis-aligned straight strokes at 1.125 (research C.5):
// 1 = every ink pixel solid; a 1.125 stroke on x.5 gives 0.90, on a whole pixel 0.56.
function axisIcon(icon, dx = 0, dy = 0) {
  const els = [];
  for (const el of icon.elements) {
    if (!el.inOutline || (el.paint !== "stroke" && el.paint !== "both")) continue;
    const subpaths = [];
    for (const sp of el.subpaths) for (const seg of sp.segments) {
      if (seg.type !== "L" || seg.length < 1) continue;
      const hz = Math.abs(seg.p0[1] - seg.p1[1]) < 1e-6, vt = Math.abs(seg.p0[0] - seg.p1[0]) < 1e-6;
      if (!hz && !vt) continue;
      const p0 = [seg.p0[0] + dx, seg.p0[1] + dy], p1 = [seg.p1[0] + dx, seg.p1[1] + dy];
      subpaths.push({ closed: false, start: p0, end: p1, segments: [{ type: "L", p0, p1, length: seg.length }] });
    }
    if (subpaths.length) els.push({ ...el, subpaths, paint: "stroke", dot: false, inOutline: true });
  }
  return { ...icon, elements: els };
}
export function crispness(icon, dx = 0, dy = 0) {
  const ax = axisIcon(icon, dx, dy);
  if (!ax.elements.length) return null;
  const r = downsample(rasterize(ax, { scale: SCALE, stroke: W16 }), SCALE);
  let s = 0, s2 = 0;
  for (const c of r.data) { s += c; s2 += c * c; }
  return s ? { K: s2 / s, ink: s } : null;
}

// ---------------------------------------------------------------- solids, blur, stroke reference
/** Coverage of the outline's filled elements only (dots, solid marks), at scale 8; null when there are none. */
export function solidRaster(icon) {
  const els = icon.elements.filter(el => el.inOutline && (el.paint === "fill" || el.paint === "both"));
  if (!els.length) return null;
  return rasterize({ ...icon, elements: els }, { scale: SCALE, stroke: W16 });
}
export const at = (r, x, y) => { const i = Math.floor(x * r.scale), j = Math.floor(y * r.scale); return i < 0 || j < 0 || i >= r.w || j >= r.h ? 0 : r.data[j * r.w + i]; };
const blurCache = new Map();
/** The outline at 1.125, box-filtered to scale 4 and blurred by sigma (units); cached per icon list entry. */
export function blurred(icon, ctx, sigma) {
  const key = icon.name + "|" + sigma;
  if (blurCache.has(key)) return blurCache.get(key);
  const b = gauss(downsample(ctx.raster(icon, { scale: SCALE, stroke: W16 }), 2), sigma);
  blurCache.set(key, b);
  return b;
}
const refCache = new Map();
/** Blurred peak of one long straight stroke at 1.125, the junction and clot reference (research C.3: erf(w/(2√2σ))). */
export function strokePeak(sigma) {
  if (refCache.has(sigma)) return refCache.get(sigma);
  const p0 = [2, 8.5], p1 = [14, 8.5];
  const icon = { name: "_ref", grid: 16, elements: [{ inOutline: true, paint: "stroke", dot: false, subpaths: [{ closed: false, start: p0, end: p1, segments: [{ type: "L", p0, p1, length: 12 }] }] }] };
  const b = gauss(downsample(rasterize(icon, { scale: SCALE, stroke: W16 }), 2), sigma);
  let peak = 0; for (const v of b.data) if (v > peak) peak = v;
  refCache.set(sigma, peak);
  return peak;
}
/** Number of stroke arms leaving a point: runs of ink (≥ 0.5) on a circle of radius rad about (x, y). */
export function arms(r, x, y, rad) {
  const n = 96, on = [];
  for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n; on.push(at(r, x + rad * Math.cos(a), y + rad * Math.sin(a)) >= 0.5); }
  if (on.every(Boolean)) return 0;
  let runs = 0; for (let k = 0; k < n; k++) if (on[k] && !on[(k + n - 1) % n]) runs++;
  return runs;
}
