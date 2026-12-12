// Shared helpers for the points, segments and syntax checks ("is every point intentional").
// Not a check: the leading underscore keeps the runner from loading it.
import { readFileSync } from "node:fs";
import { Segment, signedAngle, solveArc } from "../core.mjs";

export const fmt = v => String(+(+v).toFixed(3));
export const pt = p => `(${fmt(p[0])},${fmt(p[1])})`;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const elLabel = el => `element ${el.index} (${el.tag}${el.role ? ` ${el.role}` : ""})`;
/** True for segments made by normalising a <circle> or <rect> (their joins are artificial). */
export const synthetic = s => s.cmd === "circle" || s.cmd === "rect";
export const live = s => s && s.length > 1e-9;

/** Two circular arcs on one circle, judged at the written precision: equal radii, and each arc's ends on the
 *  other's circle (a short arc's solved centre moves a lot for a rounding-level change of its ends). */
export function sameCircle(a, b, tol = 0.002) {
  if (a.type !== "A" || b.type !== "A" || !a.circular || !b.circular || Math.abs(a.r - b.r) > tol) return false;
  if (Math.hypot(a.centre[0] - b.centre[0], a.centre[1] - b.centre[1]) > 0.05) return false;   // a lens: ends on both circles
  const on = (p, s) => Math.abs(Math.hypot(p[0] - s.centre[0], p[1] - s.centre[1]) - s.r) <= tol;
  return on(a.p0, b) && on(a.p1, b) && on(b.p0, a) && on(b.p1, a);
}

/** Turn in degrees from segment a's end tangent to b's start tangent (signed, + clockwise on screen). */
export const turnBetween = (a, b) => signedAngle(a.tangentAt(1), b.tangentAt(0));

/** Neighbours of segment k in a subpath: [prev, next] (wrapping on a closed subpath; null at an open end).
 *  Zero-length segments are skipped. Returns { prev, next, prevIndex, nextIndex }. */
export function neighbours(sp, k) {
  const segs = sp.segments, n = segs.length;
  let prev = null, next = null, prevIndex = null, nextIndex = null;
  for (let s = 1; s < n; s++) {
    let j = k - s; if (j < 0) { if (!sp.closed) break; j += n; }
    if (j === k) break;
    if (live(segs[j])) { prev = segs[j]; prevIndex = j; break; }
  }
  for (let s = 1; s < n; s++) {
    let j = k + s; if (j >= n) { if (!sp.closed) break; j -= n; }
    if (j === k) break;
    if (live(segs[j])) { next = segs[j]; nextIndex = j; break; }
  }
  return { prev, next, prevIndex, nextIndex };
}

/** Distance from point p to a segment's centre-line, with the nearest point. Lines exact; others sampled. */
export function nearestOnSegment(p, s, step = 0.01) {
  const pts = s.type === "L" ? [s.p0, s.p1] : s.sample(step);
  let best = Infinity, q = null;
  for (let k = 0; k + 1 < pts.length; k++) {
    const [a, b] = [pts[k], pts[k + 1]], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    let u = L2 > 0 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2 : 0; u = Math.max(0, Math.min(1, u));
    const c = [a[0] + u * dx, a[1] + u * dy], d = dist(p, c);
    if (d < best) { best = d; q = c; }
  }
  return { d: best, q };
}

/** A solved arc Segment from written parameters (for trying other flags or radii). */
export function arcFrom(p0, rx, ry, rot, large, sweep, p1) {
  const s = solveArc(p0, rx, ry, rot, large, sweep, p1);
  if (s.degenerate) return null;
  return new Segment({ type: "A", cmd: "A", p0, p1, ...s });
}

/** Max distance between two arcs with the same ends (sampled), for "changes nothing" claims. */
export function arcDeviation(a, b, n = 64) {
  let m = 0;
  for (let k = 0; k <= n; k++) { const p = a.pointAt(k / n); m = Math.max(m, nearestOnSegment(p, b, 0.005).d); }
  return m;
}

/** Every on-path node of an element: [{ point, subpath, node (0 = start), open end?: 'start'|'end' }]. */
export function nodePoints(el) {
  const out = [];
  el.subpaths.forEach((sp, si) => {
    if (!sp.segments.length) return;
    out.push({ point: sp.start, subpath: si, node: 0, end: sp.closed ? null : "start" });
    sp.segments.forEach((s, k) => {
      const last = k === sp.segments.length - 1;
      if (sp.closed && last && dist(s.p1, sp.start) < 1e-9) return;
      out.push({ point: s.p1, subpath: si, node: k + 1, end: !sp.closed && last ? "end" : null });
    });
  });
  return out;
}

const fileCache = new Map();
/** The source text as written (icon.text when a test supplies one). */
export const sourceText = icon => { if (icon.text) return icon.text; if (!fileCache.has(icon.file)) fileCache.set(icon.file, readFileSync(icon.file, "utf8")); return fileCache.get(icon.file); };

/** Attribute names in written order for the root and each element of a source text. */
export function writtenAttrs(text) {
  const names = tag => [...tag.matchAll(/([A-Za-z:_-][\w:.-]*)="([^"]*)"/g)].map(m => ({ name: m[1], value: m[2] }));
  const root = names(text.match(/<svg\b[^>]*>/)[0]);
  const elements = [...text.matchAll(/<(path|circle|rect)\b([^>]*?)\/?>/g)].map(m => ({ tag: m[1], attrs: names(m[2]) }));
  return { root, elements };
}

const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const NUM = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;
/** Tokens of a d string as written: [{ cmd } | { text, implicit (a repeat with no letter), argIndex, of }],
 *  plus style facts: separators after a letter and between numbers. */
export function tokenize(d) {
  const toks = [], seps = { afterCmd: { none: 0, space: 0 }, between: { space: 0, comma: 0, none: 0 } };
  let cmd = null, argc = 0, i = 0, lastWasNum = false;
  while (i < d.length) {
    const ch = d[i];
    if (/[A-Za-z]/.test(ch)) {
      cmd = ch; argc = 0; toks.push({ cmd: ch, at: i }); i++;
      if (ch.toUpperCase() !== "Z" && i < d.length) seps.afterCmd[/[\s,]/.test(d[i]) ? "space" : "none"]++;
      lastWasNum = false; continue;
    }
    if (/[\s,]/.test(ch)) {
      let j = i, comma = false; while (j < d.length && /[\s,]/.test(d[j])) { if (d[j] === ",") comma = true; j++; }
      if (lastWasNum && j < d.length && !/[A-Za-z]/.test(d[j])) seps.between[comma ? "comma" : "space"]++;
      i = j; lastWasNum = false; continue;
    }
    NUM.lastIndex = i; const m = NUM.exec(d);
    if (!m) { toks.push({ bad: d.slice(i, i + 8), at: i }); break; }
    if (lastWasNum) seps.between.none++;
    const n = ARGS[cmd?.toUpperCase()] ?? 0;
    const implicit = n > 0 && argc >= n;
    toks.push({ text: m[0], at: i, cmd, argIndex: n ? argc % n : 0, implicit: implicit && argc % n === 0 });
    argc++; i = NUM.lastIndex; lastWasNum = true;
  }
  return { toks, seps };
}

/** Signed area of a closed subpath (shoelace on samples). Positive = clockwise on screen (y down). */
export function signedArea(sp) {
  const pts = [sp.start]; for (const s of sp.segments) pts.push(...s.sample(0.05).slice(1));
  let a = 0; for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length]; a += x1 * y2 - x2 * y1; }
  return a / 2;
}
/** Polygon of a subpath's samples. */
export const polygonOf = sp => { const pts = [sp.start]; for (const s of sp.segments) pts.push(...s.sample(0.05).slice(1)); return pts; };
/** Point in polygon (even-odd ray cast). */
export function inside(p, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Markdown table from rows. */
export const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map(r => `| ${r.join(" | ")} |`)].join("\n");
/** Count of findings by data.rule and severity, as a markdown table. */
export function ruleTable(findings) {
  const by = new Map();
  for (const f of findings) { const r = f.data?.rule ?? "?"; const c = by.get(r) ?? { error: 0, warn: 0, info: 0, icons: new Set() }; c[f.severity]++; c.icons.add(f.icon); by.set(r, c); }
  return table(["Rule", "error", "warn", "info", "icons"], [...by].sort().map(([r, c]) => [r, c.error, c.warn, c.info, c.icons.size]));
}
