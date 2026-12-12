// Clean static markup for the raw SVGs and the sprite (build-assets.mjs; docs/specs/icons.md, "Package"). The React
// components render with a numeric weight; this turns that markup into a plain file other tools can consume, drawing
// exactly the same pixels:
// - inline styles become presentation attributes (stroke-width, r, opacity; px dropped);
// - a layer the 12px slot's cut switch hides (opacity 0 without Area's CSS) is dropped, a shown one unwrapped;
// - every transform (a derived icon's turn, a shifted line's translate) is baked into the geometry;
// - the stroke attributes most shapes share move to the root, so children carry geometry and their exceptions;
// - numbers are rounded to at most 4 decimals (a filled file's one path keeps the generator's shorter data, keepD).
// Only path, circle and rect are drawn (the lint rejects anything else); a transform must be a rigid axis-aligned map.

export const DECIMALS = 4;
export const fmt = v => {
  const r = Math.round(v * 1e4) / 1e4;
  return String(Object.is(r, -0) || r === 0 ? 0 : r);
};
const roundText = s => s.replace(/-?\d*\.\d+(?:e[-+]?\d+)?/gi, m => fmt(Number(m)));

// ---------------------------------------------------------------- XML (React's static markup: no text, no comments)
const attrsOf = s => [...s.matchAll(/([A-Za-z:_-][\w:.-]*)="([^"]*)"/g)].map(m => [m[1], m[2]]);
export function parse(text) {
  const root = { tag: "#root", attrs: new Map(), children: [] }, stack = [root];
  for (const m of text.matchAll(/<(\/?)([A-Za-z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tag, rest, self] = m;
    if (close) { stack.pop(); continue; }
    const node = { tag, attrs: new Map(attrsOf(rest)), children: [] };
    stack.at(-1).children.push(node);
    if (!self) stack.push(node);
  }
  return root.children[0];
}
export const serialise = n => `<${n.tag}${[...n.attrs].map(([k, v]) => ` ${k}="${v}"`).join("")}${n.children.length ? `>${n.children.map(serialise).join("")}</${n.tag}>` : "/>"}`;

// ---------------------------------------------------------------- affine maps [a b c d e f]
const I = [1, 0, 0, 1, 0, 0];
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export function parseTransform(s) {
  let m = I;
  for (const [, fn, args] of (s ?? "").matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const a = args.split(/[\s,]+/).filter(Boolean).map(Number);
    let t;
    if (fn === "matrix") t = a;
    else if (fn === "translate") t = [1, 0, 0, 1, a[0], a[1] ?? 0];
    else if (fn === "scale") t = [a[0], 0, 0, a[1] ?? a[0], 0, 0];
    else if (fn === "rotate") {
      const r = a[0] * Math.PI / 180, c = Math.round(Math.cos(r) * 1e12) / 1e12, sn = Math.round(Math.sin(r) * 1e12) / 1e12, cx = a[1] ?? 0, cy = a[2] ?? 0;
      t = mul(mul([1, 0, 0, 1, cx, cy], [c, sn, -sn, c, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
    } else throw new Error(`svg-clean: transform ${fn}() is not supported`);
    m = mul(m, t);
  }
  return m;
}
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const isIdentity = m => m.every((v, i) => Math.abs(v - I[i]) < 1e-12);
// Rigid (rotation or reflection) and axis-aligned: the only maps the turns and shifts make, so rects stay rects and
// stroke widths and radii are unchanged.
function checkRigid(m) {
  const axis = (Math.abs(m[1]) < 1e-12 && Math.abs(m[2]) < 1e-12) || (Math.abs(m[0]) < 1e-12 && Math.abs(m[3]) < 1e-12);
  if (!axis || Math.abs(Math.abs(m[0] * m[3] - m[1] * m[2]) - 1) > 1e-9) throw new Error(`svg-clean: transform [${m.join(" ")}] is not a rigid axis-aligned map`);
}

// ---------------------------------------------------------------- path data
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
// A circular arc's centre (SVG 1.1 F.6.5, φ = 0), a too-small radius scaled up to reach the end point.
function arcCentre(x1, y1, x2, y2, r, large, sweep) {
  const hx = (x1 - x2) / 2, hy = (y1 - y2) / 2, q = hx * hx + hy * hy;
  if (q === 0) return [x1, y1];
  if (q > r * r) r = Math.sqrt(q);
  const k = (large !== sweep ? 1 : -1) * Math.sqrt(Math.max(0, (r * r - q) / q));
  return [k * hy + (x1 + x2) / 2, -k * hx + (y1 + y2) / 2];
}
// Rounding a radius that is (nearly) half the chord moves a semicircle's centre by √(2rε), far more than ε: the radius
// is rounded down or up, whichever keeps the centre nearer the drawn one.
function arcRadius(from, to, r, large, sweep, p0, p1) {
  const c = arcCentre(...from, ...to, r, large, sweep);
  const options = [Math.floor(r * 1e4 + 1e-6) / 1e4, Math.ceil(r * 1e4 - 1e-6) / 1e4];
  const off = rr => { const cc = arcCentre(...p0, ...p1, rr, large, sweep); return Math.hypot(cc[0] - c[0], cc[1] - c[1]); };
  return off(options[0]) <= off(options[1]) ? options[0] : options[1];
}
/** d under m (identity by default), every number rounded to 4 decimals. Commands become absolute; a quarter turn
 *  swaps H and V. */
export function transformPath(d, m = I) {
  const tokens = [...d.matchAll(/[MLHVCSQTAZmlhvcsqtaz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)].map(t => t[0]);
  const out = [], swap = Math.abs(m[0]) < 1e-12 && Math.abs(m[3]) < 1e-12;
  let i = 0, cmd = null, x = 0, y = 0, sx = 0, sy = 0;
  const T = (px, py) => apply(m, px, py), R = p => p.map(v => Number(fmt(v)));
  const P = (px, py) => T(px, py).map(fmt).join(" ");
  const det = m[0] * m[3] - m[1] * m[2];
  while (i < tokens.length) {
    if (/^[a-z]$/i.test(tokens[i])) cmd = tokens[i++];
    else if (!cmd) throw new Error(`svg-clean: path data starts without a command: ${d}`);
    const C = cmd.toUpperCase(), rel = cmd !== C, n = ARGS[C];
    if (C === "Z") { out.push("Z"); x = sx; y = sy; if (i < tokens.length && !/^[a-z]$/i.test(tokens[i])) throw new Error(`svg-clean: numbers after Z: ${d}`); continue; }
    const a = tokens.slice(i, i + n).map(Number); i += n;
    if (a.length < n || a.some(Number.isNaN)) throw new Error(`svg-clean: bad path data: ${d}`);
    const abs = (k) => rel ? [a[k] + x, a[k + 1] + y] : [a[k], a[k + 1]];
    if (C === "M") { [x, y] = abs(0); sx = x; sy = y; out.push("M" + P(x, y)); cmd = rel ? "l" : "L"; continue; }
    if (C === "L" || C === "T") { [x, y] = abs(0); out.push(C + P(x, y)); continue; }
    if (C === "H" || C === "V") {
      if (C === "H") x = rel ? x + a[0] : a[0]; else y = rel ? y + a[0] : a[0];
      const [tx, ty] = T(x, y);
      out.push((C === "H") !== swap ? "H" + fmt(tx) : "V" + fmt(ty)); continue;
    }
    if (C === "C") { const p1 = abs(0), p2 = abs(2), p = abs(4); out.push("C" + [P(...p1), P(...p2), P(...p)].join(" ")); [x, y] = p; continue; }
    if (C === "S" || C === "Q") { const p1 = abs(0), p = abs(2); out.push(C + [P(...p1), P(...p)].join(" ")); [x, y] = p; continue; }
    if (C === "A") {
      const [rx, ry, phi, large, sweep] = a, p = rel ? [a[5] + x, a[6] + y] : [a[5], a[6]];
      const r = phi * Math.PI / 180, v = [m[0] * Math.cos(r) + m[2] * Math.sin(r), m[1] * Math.cos(r) + m[3] * Math.sin(r)];
      const phi2 = rx === ry ? phi : ((Math.atan2(v[1], v[0]) * 180 / Math.PI) % 360 + 360) % 360;
      const sweep2 = det < 0 ? 1 - sweep : sweep, from = T(x, y), to = T(...p);
      const radius = rx === ry ? fmt(arcRadius(from, to, rx, large, sweep2, R(from), R(to))) : null;
      out.push("A" + [radius ?? fmt(rx), radius ?? fmt(ry), fmt(phi2), large, sweep2, P(...p)].join(" "));
      [x, y] = p; continue;
    }
  }
  return out.join("");
}

// ---------------------------------------------------------------- the pass
const SHAPES = new Set(["path", "circle", "rect"]);
const STROKE_KEYS = ["stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"];
const INITIAL = { stroke: "none", "stroke-width": "1", "stroke-linecap": "butt", "stroke-linejoin": "miter", fill: "black" };
const STYLE_ATTRS = new Set(["stroke-width", "r", "opacity"]);
// The cut switches' custom properties have no value outside Area's CSS: their fallbacks are what a file shows.
const evalOpacity = v => {
  let s = v;
  while (/var\(/.test(s)) s = s.replace(/var\(--[\w-]+(?:,\s*([^()]*))?\)/g, (_, fb) => fb ?? "0");
  const expr = s.replace(/calc\(/g, "(");
  if (!/^[\d\s.+\-*/()]+$/.test(expr)) throw new Error(`svg-clean: opacity ${v} cannot be evaluated`);
  return Function(`return (${expr})`)();
};

function styleToAttrs(n) {
  const style = n.attrs.get("style");
  if (style === undefined) return;
  n.attrs.delete("style");
  for (const decl of style.split(";").map(s => s.trim()).filter(Boolean)) {
    const at = decl.indexOf(":"), k = decl.slice(0, at).trim(), v = decl.slice(at + 1).trim();
    if (!STYLE_ATTRS.has(k)) throw new Error(`svg-clean: style property ${k} has no attribute form (${n.tag})`);
    n.attrs.set(k, k === "opacity" ? v : v.replace(/px$/, ""));
  }
}

// Resolve opacity layers: 0 drops the node, 1 unwraps a group; anything else stays an attribute.
function resolveOpacity(n) {
  const kids = [];
  for (const c of n.children) {
    styleToAttrs(c);
    if (c.attrs.has("opacity")) {
      const o = evalOpacity(c.attrs.get("opacity"));
      if (o <= 0) continue;
      if (o >= 1) c.attrs.delete("opacity"); else c.attrs.set("opacity", fmt(o));
    }
    resolveOpacity(c);
    kids.push(c);
  }
  n.children = kids;
}

function bake(n, m) {
  const own = n.attrs.get("transform");
  n.attrs.delete("transform");
  const mm = own ? mul(m, parseTransform(own)) : m;
  if (!isIdentity(mm)) {
    checkRigid(mm);
    if (own && n.attrs.has("clip-path")) throw new Error("svg-clean: a clip-path on an element with its own transform");
    if (n.tag === "path") { n.attrs.set("d", transformPath(n.attrs.get("d"), mm)); n.baked = true; }
    else if (n.tag === "circle") {
      const [cx, cy] = apply(mm, Number(n.attrs.get("cx") ?? 0), Number(n.attrs.get("cy") ?? 0));
      n.attrs.set("cx", fmt(cx)); n.attrs.set("cy", fmt(cy));
    } else if (n.tag === "rect" || n.tag === "mask") {
      const x = Number(n.attrs.get("x") ?? 0), y = Number(n.attrs.get("y") ?? 0), w = Number(n.attrs.get("width")), h = Number(n.attrs.get("height"));
      const [ax, ay] = apply(mm, x, y), [bx, by] = apply(mm, x + w, y + h);
      const swap = Math.abs(mm[0]) < 1e-12;
      n.attrs.set("x", fmt(Math.min(ax, bx))); n.attrs.set("y", fmt(Math.min(ay, by)));
      n.attrs.set("width", fmt(Math.abs(bx - ax))); n.attrs.set("height", fmt(Math.abs(by - ay)));
      if (swap && n.tag === "rect" && (n.attrs.has("rx") || n.attrs.has("ry"))) {
        const rx = n.attrs.get("rx"), ry = n.attrs.get("ry");
        n.attrs.delete("rx"); n.attrs.delete("ry");
        if (ry !== undefined) n.attrs.set("rx", ry);
        if (rx !== undefined) n.attrs.set("ry", rx);
      }
    } else if (n.tag !== "g" && n.tag !== "svg" && n.tag !== "clipPath" && n.tag !== "symbol") throw new Error(`svg-clean: cannot bake a transform into <${n.tag}>`);
  }
  for (const c of n.children) bake(c, mm);
  // A group left with nothing but its children goes.
  n.children = n.children.flatMap(c => c.tag === "g" && c.attrs.size === 0 ? c.children : [c]);
}

// Effective (inherited) presentation values, then the values most shapes share on the root.
function hoist(root) {
  const shapes = [];
  const walk = (n, inherited) => {
    const eff = { ...inherited };
    for (const k of [...STROKE_KEYS, "fill"]) if (n.attrs.has(k)) eff[k] = n.attrs.get(k);
    if (SHAPES.has(n.tag)) shapes.push({ n, eff });
    for (const c of n.children) walk(c, eff);
  };
  const base = { ...INITIAL, fill: root.attrs.get("fill") ?? "black" };
  for (const c of root.children) walk(c, base);
  const stroked = shapes.filter(s => s.eff.stroke !== "none");
  const mode = (list, k) => {
    const count = new Map();
    for (const s of list) count.set(s.eff[k], (count.get(s.eff[k]) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
  };
  const rootVals = {};
  if (stroked.length) for (const k of STROKE_KEYS) rootVals[k] = mode(stroked, k);
  // Children inherit only from the root once groups carry no presentation attributes.
  const groups = []; const g = n => { for (const c of n.children) { if (!SHAPES.has(c.tag)) groups.push(c); g(c); } }; g(root);
  for (const n of groups) for (const k of [...STROKE_KEYS, "fill"]) if (n.attrs.has(k)) throw new Error(`svg-clean: <${n.tag}> carries ${k}`);
  for (const [k, v] of Object.entries(rootVals)) root.attrs.set(k, v);
  const after = { ...base, ...rootVals };
  for (const { n, eff } of shapes) {
    for (const k of [...STROKE_KEYS, "fill"]) {
      n.attrs.delete(k);
      const irrelevant = k !== "stroke" && k !== "fill" && eff.stroke === "none";
      if (!irrelevant && eff[k] !== after[k]) n.attrs.set(k, eff[k]);
    }
  }
}

function roundAll(n, keepD = false) {
  if (n.tag === "path" && !n.baked && !keepD) n.attrs.set("d", transformPath(n.attrs.get("d")));
  for (const [k, v] of n.attrs) if (k !== "d" && k !== "id" && !k.startsWith("data-") && !k.startsWith("aria-") && k !== "xmlns" && /\.\d/.test(v)) n.attrs.set(k, roundText(v));
  n.children.forEach(c => roundAll(c, keepD));
}

const ROOT_ORDER = ["xmlns", "viewBox", "width", "height", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"];
/** Static markup of one component (numeric weight) → a clean file. id: the file's mask and clip id prefix; keepD: keep a
 *  single path's data as written (the filled files). */
export function cleanSvg(markup, { id, keepD = false } = {}) {
  const root = parse(id ? markup.replace(/area-icon-[A-Za-z0-9]+/g, id) : markup);
  styleToAttrs(root);
  if (root.attrs.has("style")) throw new Error("svg-clean: the root keeps a style");
  resolveOpacity(root);
  // keepD (the filled files): the one closed path's data, which the generator already wrote short (≤ 3 decimals,
  // relative where shorter; filled-geometry.mjs), is kept as written rather than re-spelled absolute.
  if (keepD && (root.children.length !== 1 || root.children[0].tag !== "path" || root.children[0].attrs.has("transform"))) throw new Error("svg-clean: keepD is for a file of one untransformed path");
  bake(root, I);
  hoist(root);
  roundAll(root, keepD);
  root.attrs.delete("focusable");
  const attrs = new Map([["xmlns", "http://www.w3.org/2000/svg"]]);
  for (const k of ROOT_ORDER) if (root.attrs.has(k)) attrs.set(k, root.attrs.get(k));
  for (const [k, v] of root.attrs) if (!attrs.has(k)) attrs.set(k, v);
  root.attrs = attrs;
  return serialise(root);
}
