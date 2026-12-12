// Exact rasteriser for the BUILT icon SVGs (packages/icons/dist/svg/<size>/<name>[-filled].svg), as a browser paints
// them: the file's own masks (luminance, painted in order: white rect, black cuts, white restores), clip paths,
// transforms (matrix, rotate, translate, scale), group opacity (the cut switches at their fallbacks), presentation
// attributes inherited from the root or a group, fill rules, stroke widths from style or attribute, butt and round
// caps, round and miter joins (miter limit 4), dot radii from style="r:…". Coverage per pixel is 0..1 from signed
// distance (clamp(½ + distance × scale), as core.mjs), composited source-over as the browser does (two edges that
// meet give 1 − (1 − a)(1 − b), not max). Geometry comes from core.mjs's path model (Segment.pointAt), flattened
// to chords ≤ 0.05 (sagitta under 0.001 on a ⌀1.5 dot).
//
//   renderSvg(text, { scale = 16 }) → { w, h, scale, units, data, layers: { solid, mask, plain } }
//     data   the painted ink (what the file shows)
//     solid  the masked group's content before its mask (the solids), or, with no mask, every painted element
//            that fills and strokes (a solid keeps its stroke) or fills and is not a dot
//     mask   the mask's luminance (1 = kept), 1 where there is no mask
//     plain  everything painted outside a masked group
import { elementModel } from "../core.mjs";

const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// ---------------------------------------------------------------- XML
const attrsOf = s => Object.fromEntries([...s.matchAll(/([A-Za-z:_-][\w:.-]*)="([^"]*)"/g)].map(m => [m[1], m[2]]));
export function parseSvg(text) {
  const root = { tag: "#root", attrs: {}, children: [] }, stack = [root];
  for (const m of text.matchAll(/<(\/?)([A-Za-z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tag, rest, self] = m;
    if (close) { stack.pop(); continue; }
    const node = { tag, attrs: attrsOf(rest), children: [] };
    stack.at(-1).children.push(node);
    if (!self) stack.push(node);
  }
  return root.children.find(n => n.tag === "svg") ?? root;
}
const styleOf = a => Object.fromEntries((a.style ?? "").split(";").map(s => s.split(":").map(x => x.trim())).filter(p => p[0]));
const num = v => v === undefined ? undefined : parseFloat(v);

// ---------------------------------------------------------------- transforms
const I = [1, 0, 0, 1, 0, 0];
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export function parseTransform(s) {
  let m = I;
  for (const [, fn, args] of (s ?? "").matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const a = args.split(/[\s,]+/).filter(Boolean).map(Number);
    let t = I;
    if (fn === "matrix") t = a;
    else if (fn === "translate") t = [1, 0, 0, 1, a[0], a[1] ?? 0];
    else if (fn === "scale") t = [a[0], 0, 0, a[1] ?? a[0], 0, 0];
    else if (fn === "rotate") {
      const r = a[0] * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), [cx, cy] = [a[1] ?? 0, a[2] ?? 0];
      t = mul(mul([1, 0, 0, 1, cx, cy], [c, sn, -sn, c, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
    }
    m = mul(m, t);
  }
  return m;
}
const apply = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];

// ---------------------------------------------------------------- geometry
/** Element → { polys: [{ pts, closed }] } in user units after the transform. */
export function geometry(node, m = I) {
  const a = { ...node.attrs }, st = styleOf(a);
  if (node.tag === "circle" && st.r) a.r = String(parseFloat(st.r));
  const el = elementModel(0, node.tag, a);
  const polys = [];
  for (const sp of el.subpaths) {
    const pts = [sp.start];
    for (const s of sp.segments) {
      if (s.type === "L") { pts.push(s.p1); continue; }
      // chords ≤ 0.05 by the control polygon (an upper bound on the curve's length; arcs by their own length)
      const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const bound = s.type === "C" ? d(s.p0, s.c1) + d(s.c1, s.c2) + d(s.c2, s.p1) : s.type === "Q" ? d(s.p0, s.c1) + d(s.c1, s.p1) : (typeof s.length === "function" ? s.length() : s.length);
      const n = Math.max(2, Math.ceil(bound / 0.05));
      for (let k = 1; k <= n; k++) pts.push(s.pointAt(k / n));
    }
    polys.push({ pts: pts.map(p => apply(m, p)), closed: sp.closed });
  }
  return polys;
}

// ---------------------------------------------------------------- coverage primitives
function blank(W, H) { return new Float32Array(W * H); }
/** Signed-distance coverage of a stroke along polylines. cap 'round' | 'butt', join 'round' | 'miter'. */
export function strokeCoverage(polys, W, H, scale, width, cap = "round", join = "round") {
  // A butt cap trims only its own subpath: stroke each subpath alone and take the union, as a renderer does (one
  // shared distance field let the vertical's butt end at cube's Y trim the V's corner: a speck Edge does not paint).
  if (cap === "butt" && polys.length > 1) {
    const cov = blank(W, H);
    for (const p of polys) { const c = strokeCoverage([p], W, H, scale, width, cap, join); for (let q = 0; q < W * H; q++) if (c[q] > cov[q]) cov[q] = c[q]; }
    return cov;
  }
  const hw = width / 2, reach = hw + 1.5 / scale, cov = blank(W, H);
  const dist = new Float32Array(W * H).fill(Infinity);
  for (const { pts, closed } of polys) {
    const P = closed && (pts[0][0] !== pts.at(-1)[0] || pts[0][1] !== pts.at(-1)[1]) ? [...pts, pts[0]] : pts;
    if (P.length === 1) P.push(P[0]);
    for (let k = 0; k + 1 < P.length; k++) {
      const [x1, y1] = P[k], [x2, y2] = P[k + 1], dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
      const i0 = Math.max(0, Math.floor((Math.min(x1, x2) - reach) * scale)), i1 = Math.min(W - 1, Math.ceil((Math.max(x1, x2) + reach) * scale));
      const j0 = Math.max(0, Math.floor((Math.min(y1, y2) - reach) * scale)), j1 = Math.min(H - 1, Math.ceil((Math.max(y1, y2) + reach) * scale));
      for (let j = j0; j <= j1; j++) {
        const y = (j + 0.5) / scale;
        for (let i = i0; i <= i1; i++) {
          const x = (i + 0.5) / scale;
          let u = L2 > 0 ? ((x - x1) * dx + (y - y1) * dy) / L2 : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x1 - u * dx, ey = y - y1 - u * dy, e = Math.sqrt(ex * ex + ey * ey), q = j * W + i;
          if (e < dist[q]) dist[q] = e;
        }
      }
    }
  }
  for (let q = 0; q < W * H; q++) cov[q] = dist[q] === Infinity ? 0 : clamp01(0.5 + (hw - dist[q]) * scale);
  // Butt caps: cut the round cap off each open end with the end's half-plane (only within the cap's own disc).
  if (cap === "butt") for (const { pts, closed } of polys) {
    if (closed || pts.length < 2) continue;
    for (const [E, Q] of [[pts[0], pts.find(p => p[0] !== pts[0][0] || p[1] !== pts[0][1])], [pts.at(-1), [...pts].reverse().find(p => p[0] !== pts.at(-1)[0] || p[1] !== pts.at(-1)[1])]]) {
      if (!Q) continue;
      let tx = E[0] - Q[0], ty = E[1] - Q[1]; const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
      const R = hw + 1.5 / scale;
      const i0 = Math.max(0, Math.floor((E[0] - R) * scale)), i1 = Math.min(W - 1, Math.ceil((E[0] + R) * scale));
      const j0 = Math.max(0, Math.floor((E[1] - R) * scale)), j1 = Math.min(H - 1, Math.ceil((E[1] + R) * scale));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5) / scale - E[0], y = (j + 0.5) / scale - E[1];
        if (Math.hypot(x, y) > R) continue;
        const beyond = x * tx + y * ty, q = j * W + i;
        const keep = clamp01(0.5 - beyond * scale);
        if (keep < cov[q]) cov[q] = keep;
      }
    }
  }
  // Miter joins: add the corner's wedge (or bevel past the limit) at every turn over 8°.
  if (join === "miter") for (const { pts, closed } of polys) {
    const P = pts.filter((p, k) => k === 0 || p[0] !== pts[k - 1][0] || p[1] !== pts[k - 1][1]);
    if (closed && P.length > 2 && P[0][0] === P.at(-1)[0] && P[0][1] === P.at(-1)[1]) P.pop();
    const n = P.length;
    for (let k = 0; k < n; k++) {
      if (!closed && (k === 0 || k === n - 1)) continue;
      const A = P[(k - 1 + n) % n], V = P[k], B = P[(k + 1) % n];
      let d1 = [V[0] - A[0], V[1] - A[1]], d2 = [B[0] - V[0], B[1] - V[1]];
      const l1 = Math.hypot(...d1), l2 = Math.hypot(...d2); if (!l1 || !l2) continue;
      d1 = [d1[0] / l1, d1[1] / l1]; d2 = [d2[0] / l2, d2[1] / l2];
      const crossZ = d1[0] * d2[1] - d1[1] * d2[0], cosT = d1[0] * d2[0] + d1[1] * d2[1];
      const turn = Math.atan2(crossZ, cosT);
      if (Math.abs(turn) < 8 * Math.PI / 180) continue;
      const side = turn > 0 ? -1 : 1;   // outer side: left of travel when turning right (y down)
      const n1 = [-d1[1] * side, d1[0] * side], n2 = [-d2[1] * side, d2[0] * side];
      const o1 = [V[0] + n1[0] * hw, V[1] + n1[1] * hw], o2 = [V[0] + n2[0] * hw, V[1] + n2[1] * hw];
      const interior = Math.PI - Math.abs(turn), ratio = 1 / Math.sin(interior / 2);
      let poly = [V, o1, o2];
      if (ratio <= 4) {
        const bis = [n1[0] + n2[0], n1[1] + n2[1]], bl = Math.hypot(...bis), ml = hw / Math.cos(Math.abs(turn) / 2);
        poly = [V, o1, [V[0] + bis[0] / bl * ml, V[1] + bis[1] / bl * ml], o2];
      }
      const pc = fillCoverage([{ pts: poly, closed: true }], W, H, scale, "nonzero");
      for (let q = 0; q < W * H; q++) if (pc[q] > cov[q]) cov[q] = pc[q];
    }
  }
  return cov;
}
/** Signed-distance coverage of a fill (subpaths closed implicitly). */
export function fillCoverage(polys, W, H, scale, rule = "nonzero") {
  const cov = blank(W, H), reach = 1.5 / scale, dist = new Float32Array(W * H).fill(Infinity), edges = [];
  for (const { pts } of polys) {
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k], b = pts[(k + 1) % pts.length];
      if (a[1] !== b[1]) edges.push(a[1] < b[1] ? [a[0], a[1], b[0], b[1], 1] : [b[0], b[1], a[0], a[1], -1]);
      const [x1, y1] = a, [x2, y2] = b, dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
      const i0 = Math.max(0, Math.floor((Math.min(x1, x2) - reach) * scale)), i1 = Math.min(W - 1, Math.ceil((Math.max(x1, x2) + reach) * scale));
      const j0 = Math.max(0, Math.floor((Math.min(y1, y2) - reach) * scale)), j1 = Math.min(H - 1, Math.ceil((Math.max(y1, y2) + reach) * scale));
      for (let j = j0; j <= j1; j++) {
        const y = (j + 0.5) / scale;
        for (let i = i0; i <= i1; i++) {
          const x = (i + 0.5) / scale;
          let u = L2 > 0 ? ((x - x1) * dx + (y - y1) * dy) / L2 : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
          const e = Math.hypot(x - x1 - u * dx, y - y1 - u * dy), q = j * W + i;
          if (e < dist[q]) dist[q] = e;
        }
      }
    }
  }
  const inside = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) {
    const y = (j + 0.5) / scale, xs = [];
    for (const [x1, y1, x2, y2, w] of edges) if (y >= y1 && y < y2) xs.push([x1 + (x2 - x1) * (y - y1) / (y2 - y1), w]);
    xs.sort((a, b) => a[0] - b[0]);
    let wind = 0;
    for (let q = 0; q < xs.length; q++) {
      wind += xs[q][1];
      const on = rule === "evenodd" ? (q + 1) % 2 === 1 : wind !== 0;
      if (on && q + 1 < xs.length) {
        const i0 = Math.max(0, Math.ceil(xs[q][0] * scale - 0.5)), i1 = Math.min(W - 1, Math.ceil(xs[q + 1][0] * scale - 0.5) - 1);
        for (let i = i0; i <= i1; i++) inside[j * W + i] = 1;
      }
    }
  }
  for (let q = 0; q < W * H; q++) {
    const d = dist[q];
    cov[q] = inside[q] ? (d === Infinity ? 1 : clamp01(0.5 + d * scale)) : (d === Infinity ? 0 : clamp01(0.5 - d * scale));
  }
  return cov;
}

// ---------------------------------------------------------------- painting
const over = (A, a) => { for (let q = 0; q < A.length; q++) if (a[q]) A[q] = A[q] + a[q] - A[q] * a[q]; return A; };
const PAINTED = new Set(["path", "circle", "rect"]);
/** Paint of one element: [{ cov, color }] for fill then stroke (color 'ink' | 'white' | 'black'). */
function paints(node, m, W, H, scale) {
  const a = node.attrs, st = styleOf(a), polys = geometry(node, m), out = [];
  const colour = v => v === "white" || v === "#fff" || v === "#ffffff" ? "white" : v === "black" || v === "#000" || v === "#000000" ? "black" : "ink";
  const fill = a.fill ?? "black";       // SVG default fill is black (the root's fill="none" is inherited; see render)
  if (fill !== "none") out.push({ cov: fillCoverage(polys, W, H, scale, a["fill-rule"] ?? "nonzero"), color: colour(fill), kind: "fill" });
  const stroke = a.stroke ?? "none";
  if (stroke !== "none") {
    const w = num(st["stroke-width"]) ?? num(a["stroke-width"]) ?? 1;
    // rigid transforms only in these files (rotate, flip, translate): width is unchanged
    out.push({ cov: strokeCoverage(polys, W, H, scale, w, a["stroke-linecap"] ?? "butt", a["stroke-linejoin"] ?? "miter"), color: colour(stroke), kind: "stroke" });
  }
  return out;
}
export function renderSvg(text, { scale = 16 } = {}) {
  const svg = parseSvg(text), vb = (svg.attrs.viewBox ?? "0 0 16 16").split(/[\s,]+/).map(Number), units = vb[2];
  const W = Math.round(units * scale), H = W;
  const defs = new Map();
  const index = n => { if (n.attrs.id) defs.set(n.attrs.id, n); n.children.forEach(index); };
  index(svg);
  const data = blank(W, H), solid = blank(W, H), plain = blank(W, H), maskAll = new Float32Array(W * H).fill(1);
  let masked = false;
  // Presentation attributes inherit from the ancestors (a mask's or clip path's content from the mask's own ancestors,
  // here the root), so a file with its stroke attributes on the root paints as one that repeats them on every child.
  const INHERITED = ["fill", "fill-rule", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"];
  const pick = a => Object.fromEntries(INHERITED.filter(k => a[k] !== undefined).map(k => [k, a[k]]));
  const inherit = (n, parent) => ({ ...n, attrs: { ...pick(parent), ...n.attrs } });
  const rootAttrs = pick(svg.attrs);
  // opacity: a number, or a cut switch's calc() over custom properties, which have their fallbacks in a raw file
  const opacityOf = n => {
    let v = styleOf(n.attrs).opacity ?? n.attrs.opacity;
    if (v === undefined) return 1;
    while (/var\(/.test(v)) v = v.replace(/var\(--[\w-]+(?:,\s*([^()]*))?\)/g, (_, fb) => fb ?? "0");
    return Function(`return (${v.replace(/calc\(/g, "(")})`)();
  };
  const maskLum = (mask, m) => {
    const L = blank(W, H);
    for (const c of mask.children) if (PAINTED.has(c.tag)) for (const p of paints(inherit(c, rootAttrs), mul(m, parseTransform(c.attrs.transform)), W, H, scale)) {
      const v = p.color === "white" ? 1 : p.color === "black" ? 0 : 0;
      for (let q = 0; q < L.length; q++) if (p.cov[q]) L[q] = L[q] * (1 - p.cov[q]) + v * p.cov[q];
    }
    return L;
  };
  const clipCov = (clip, m) => { const C = blank(W, H); for (const c of clip.children) if (PAINTED.has(c.tag)) over(C, fillCoverage(geometry(c, mul(m, parseTransform(c.attrs.transform))), W, H, scale, c.attrs["clip-rule"] ?? "nonzero")); return C; };
  const refOf = v => v?.match(/url\(#([^)]+)\)/)?.[1];
  // Paint a node; returns its coverage. Elements outside a masked group also go to `plain` (and, when they look like a
  // solid, to `solid`); a masked group's content goes to `solid` before its mask.
  const walk = (n, m, parentAttrs, inMask) => {
    if (n.tag === "mask" || n.tag === "clipPath" || n.tag === "defs") return null;
    const mm = mul(m, parseTransform(n.attrs.transform));
    const local = blank(W, H);
    const clipId = refOf(n.attrs["clip-path"]);
    const clip = () => { if (clipId && defs.has(clipId)) { const C = clipCov(defs.get(clipId), mm); for (let q = 0; q < local.length; q++) local[q] *= C[q]; } };
    if (PAINTED.has(n.tag)) {
      const node = inherit(n, parentAttrs);
      for (const p of paints(node, mm, W, H, scale)) if (p.color === "ink") over(local, p.cov);
      clip();
      if (!inMask) {
        over(plain, local);
        const a = node.attrs, isDot = n.tag === "circle" && (a.stroke ?? "none") === "none";
        if ((a.fill ?? "none") !== "none" && ((a.stroke ?? "none") !== "none" || !isDot)) over(solid, local);
      }
      return local;
    }
    if (n.tag !== "g" && n.tag !== "svg") return null;
    const maskId = refOf(n.attrs.mask);
    const o = opacityOf(n);
    if (o <= 0) return null;
    for (const c of n.children) { const sub = walk(c, mm, { ...parentAttrs, ...pick(n.attrs) }, inMask || !!maskId); if (sub) over(local, sub); }
    if (o < 1) for (let q = 0; q < local.length; q++) local[q] *= o;
    if (maskId && defs.has(maskId)) {
      masked = true;
      over(solid, local);
      const L = maskLum(defs.get(maskId), mm);
      for (let q = 0; q < local.length; q++) { maskAll[q] = Math.min(maskAll[q], L[q]); local[q] *= L[q]; }
    }
    clip();
    return local;
  };
  for (const c of svg.children) { const cov = walk(c, I, rootAttrs, false); if (cov) over(data, cov); }
  return { w: W, h: H, scale, units, data, layers: { solid, mask: maskAll, plain }, masked };
}
