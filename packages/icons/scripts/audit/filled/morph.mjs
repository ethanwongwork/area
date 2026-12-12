// Binary morphology on rasters: exact Euclidean distance transform (Felzenszwalb & Huttenlocher), erosion,
// dilation, opening and closing by a disc, connected components, hole filling. Distances are in pixels; divide by
// the raster's scale for units.

/** Binary map (Uint8) of coverage ≥ t. */
export const binary = (data, t = 0.5) => { const b = new Uint8Array(data.length); for (let q = 0; q < data.length; q++) b[q] = data[q] >= t ? 1 : 0; return b; };
export const not = b => { const o = new Uint8Array(b.length); for (let q = 0; q < b.length; q++) o[q] = b[q] ? 0 : 1; return o; };
export const and = (a, b) => { const o = new Uint8Array(a.length); for (let q = 0; q < a.length; q++) o[q] = a[q] && b[q] ? 1 : 0; return o; };
export const or = (a, b) => { const o = new Uint8Array(a.length); for (let q = 0; q < a.length; q++) o[q] = a[q] || b[q] ? 1 : 0; return o; };
export const count = b => { let n = 0; for (let q = 0; q < b.length; q++) n += b[q]; return n; };

const INF = 1e20;
function dt1(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
/** Distance (px) from every pixel centre to the nearest pixel that is on (0 on it). Outside the raster counts as off. */
export function edt(on, W, H) {
  const g = new Float64Array(W * H), n = Math.max(W, H), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let q = 0; q < W * H; q++) g[q] = on[q] ? 0 : INF;
  for (let i = 0; i < W; i++) { for (let j = 0; j < H; j++) f[j] = g[j * W + i]; dt1(f, H, d, v, z); for (let j = 0; j < H; j++) g[j * W + i] = d[j]; }
  for (let j = 0; j < H; j++) { for (let i = 0; i < W; i++) f[i] = g[j * W + i]; dt1(f, W, d, v, z); for (let i = 0; i < W; i++) g[j * W + i] = d[i]; }
  const out = new Float32Array(W * H); for (let q = 0; q < W * H; q++) out[q] = Math.sqrt(g[q]); return out;
}
/** Distance to the nearest off pixel, with the raster's outside counted as off. */
export function edtInside(on, W, H) {
  // pad by one pixel of off so the border is background
  const W2 = W + 2, H2 = H + 2, off = new Uint8Array(W2 * H2).fill(1);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) off[(j + 1) * W2 + i + 1] = on[j * W + i] ? 0 : 1;
  const d = edt(off, W2, H2), out = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) out[j * W + i] = d[(j + 1) * W2 + i + 1];
  return out;
}
export const dilate = (b, W, H, r) => { const d = edt(b, W, H), o = new Uint8Array(b.length); for (let q = 0; q < b.length; q++) o[q] = d[q] <= r ? 1 : 0; return o; };
export const erode = (b, W, H, r) => { const d = edtInside(b, W, H), o = new Uint8Array(b.length); for (let q = 0; q < b.length; q++) o[q] = d[q] > r ? 1 : 0; return o; };
export const open = (b, W, H, r) => dilate(erode(b, W, H, r), W, H, r);
export const close = (b, W, H, r) => erode(dilate(b, W, H, r), W, H, r);

/** Connected components of on pixels: { labels (Int32, 0 = none), comps: [{ id, n, box: [i0, j0, i1, j1], sx, sy, border }] }. */
export function components(b, W, H, conn = 8) {
  const labels = new Int32Array(W * H), comps = [], stack = [];
  const nb = conn === 8 ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let s = 0; s < W * H; s++) {
    if (!b[s] || labels[s]) continue;
    const id = comps.length + 1, c = { id, n: 0, box: [W, H, -1, -1], sx: 0, sy: 0, border: false };
    labels[s] = id; stack.push(s);
    while (stack.length) {
      const q = stack.pop(), i = q % W, j = (q / W) | 0;
      c.n++; c.sx += i; c.sy += j;
      if (i < c.box[0]) c.box[0] = i; if (j < c.box[1]) c.box[1] = j; if (i > c.box[2]) c.box[2] = i; if (j > c.box[3]) c.box[3] = j;
      if (i === 0 || j === 0 || i === W - 1 || j === H - 1) c.border = true;
      for (const [di, dj] of nb) { const a = i + di, bb = j + dj; if (a < 0 || bb < 0 || a >= W || bb >= H) continue; const r = bb * W + a; if (b[r] && !labels[r]) { labels[r] = id; stack.push(r); } }
    }
    comps.push(c);
  }
  return { labels, comps };
}
/** The ink with its enclosed background (holes) filled: the silhouette. Also returns the holes' components. */
export function silhouette(b, W, H) {
  const bg = components(not(b), W, H, 4), sil = new Uint8Array(b);
  const holes = bg.comps.filter(c => !c.border);
  const isHole = new Uint8Array(bg.comps.length + 1); for (const h of holes) isHole[h.id] = 1;
  for (let q = 0; q < b.length; q++) if (isHole[bg.labels[q]]) sil[q] = 1;
  return { sil, holes, labels: bg.labels };
}
