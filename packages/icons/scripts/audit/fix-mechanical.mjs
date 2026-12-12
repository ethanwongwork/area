#!/usr/bin/env node
// Tier 1 of the icon audit: mechanical fixes that leave the drawing where it is (no ink moves more than 0.05).
//
//   node packages/icons/scripts/audit/fix-mechanical.mjs [--only a,b] [--write] [--classes a,b] [--max 0.05] [--json]
//   node packages/icons/scripts/audit/fix-mechanical.mjs --measure [--against HEAD] --only a,b [--json]
//
// Fix mode (dry run unless --write) reads each source, applies the safe classes below, rasterises the icon before
// and after and keeps the change only if the guard holds; it prints one line per icon (what changed, the
// displacement) and writes nothing without --write. Measure mode applies nothing: it compares the working tree with
// a git ref (default HEAD), for checking hand edits with the same guard.
//
// Classes (--classes picks some; default all):
//   zeros      number formatting: trailing zeros and a bare point (12.500 → 12.5, 5.0 → 5, -0 → 0)
//   zero-len   a line segment (L, H, V) or arc that ends where it starts: the command is deleted
//   collinear  an interior node between two straight segments that turn less than 0.05°: the node is deleted
//   arcs       consecutive arcs of one circle (same written radius, centres within 0.005, same sweep): one arc,
//              with the large-arc flag set from the summed sweep (below 359°)
//   start      a closed subpath that starts mid-edge (Z and the first segment on one straight run): it starts at
//              the previous node instead, and a straight segment into that node is left to Z
//   semicircle an arc written within 0.001 of half its chord: over it (a semicircle rounded up, so it bulges and
//              its ends kink) or under it by more than its decimals allow: the radius is written rounded down, at 3
//              decimals or 4 when 3 cannot come within 0.0005, which SVG scales to the exact semicircle (F.6.6).
//
// Not automated, on purpose: snapping near-miss coordinates. A number 0.01 off the 1/8 grid is as often a solved
// value (a cut end at the 2.25 clearance, a tangent point, a rotated copy, the extreme of an arc) as a sloppy one,
// and only the construction says which. Those are edited by hand (or regenerated with scripts/geometry.mjs) and
// checked here with --measure.
//
// The guard: both variants (outline, filled) are rasterised with core.mjs `rasterize` at scale 16 before and after.
// raster = max |Δ coverage| / scale, the largest edge move a coverage change can show (it saturates at 1/16 units);
// centreline = the symmetric Hausdorff distance between each element's sampled centre-line (step 0.01) before and
// after. displacement = the larger; a change over --max (0.05) is not written. The element count must not change.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { iconModel, rasterize, sample, solveArc, loadIcons, REPO, SOURCES } from "./core.mjs";

const SCALE = 16, STEP = 0.01, TURN = 0.05, MERGE_CENTRE = 0.005;

// ---------------------------------------------------------------- path text: commands with their numbers as written
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const NUM = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;

/** d → [{ cmd, n: [text…] }], one entry per command (implicit repeats split out). Absolute commands only. */
export function tokens(d) {
  const out = [];
  let cmd = null;
  for (let i = 0; i < d.length;) {
    const ch = d[i];
    if (/[\s,]/.test(ch)) { i++; continue; }
    if (/[A-Za-z]/.test(ch)) {
      if (ch !== ch.toUpperCase()) throw new Error(`relative command ${ch}`);
      cmd = ch; i++;
      out.push({ cmd, n: [] });
      continue;
    }
    NUM.lastIndex = i; const m = NUM.exec(d);
    if (!m) throw new Error(`cannot read "${d.slice(i, i + 12)}"`);
    let cur = out.at(-1);
    if (!cur || cur.n.length === ARGS[cur.cmd]) { cur = { cmd: cur.cmd === "M" ? "L" : cur.cmd, n: [] }; out.push(cur); }
    cur.n.push(m[0]); i = NUM.lastIndex;
  }
  return out;
}
/** The set's own style: the letter, then its numbers separated by single spaces, no space before a letter. */
export const serialise = cmds => cmds.map(c => c.cmd + c.n.join(" ")).join("");

/** Walk the commands: each gets p0 (current point before) and p1 (after), and the subpath start it belongs to. */
function walk(cmds) {
  let P = [0, 0], start = [0, 0];
  return cmds.map(c => {
    const v = c.n.map(Number), p0 = P;
    if (c.cmd === "M") { P = [v[0], v[1]]; start = P; }
    else if (c.cmd === "L" || c.cmd === "T") P = [v[0], v[1]];
    else if (c.cmd === "H") P = [v[0], P[1]];
    else if (c.cmd === "V") P = [P[0], v[0]];
    else if (c.cmd === "C") P = [v[4], v[5]];
    else if (c.cmd === "S" || c.cmd === "Q") P = [v[2], v[3]];
    else if (c.cmd === "A") P = [v[5], v[6]];
    else if (c.cmd === "Z") P = start;
    return { ...c, v, p0, p1: P, start };
  });
}
const straight = c => ["L", "H", "V"].includes(c.cmd);
const same = (a, b, eps = 1e-9) => Math.abs(a[0] - b[0]) < eps && Math.abs(a[1] - b[1]) < eps;
const dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const turnDeg = (a, b, c) => { let t = (dir(b, c) - dir(a, b)) * 180 / Math.PI; while (t > 180) t -= 360; while (t < -180) t += 360; return t; };
const fmt = v => { const s = (Math.round(v * 1000) / 1000).toFixed(3).replace(/\.?0+$/, ""); return s === "-0" ? "0" : s; };
const f4 = v => v.toFixed(4).replace(/\.?0+$/, "");
const arcOf = c => solveArc(c.p0, c.v[0], c.v[1], c.v[2], c.v[3], c.v[4], c.p1);

// ---------------------------------------------------------------- the classes; each returns { cmds, notes[] }
export function fixZeros(cmds) {
  const notes = [];
  const clean = t => { let s = t; if (/\./.test(s) && !/e/i.test(s)) s = s.replace(/0+$/, "").replace(/\.$/, ""); if (/^[+-]?0+$/.test(s)) s = "0"; s = s.replace(/^\+/, ""); return s; };
  const out = cmds.map(c => ({ ...c, n: c.n.map(t => { const s = clean(t); if (s !== t) notes.push(`${t} → ${s}`); return s; }) }));
  return { cmds: out, notes };
}
export function fixZeroLength(cmds) {
  const w = walk(cmds), notes = [], keep = [];
  // a subpath's only segment may be zero-length on purpose: with round caps it draws a dot
  const drawn = i => { let s = i; while (s > 0 && w[s].cmd !== "M") s--; let n = 0; for (let k = s + 1; k < w.length && w[k].cmd !== "M"; k++) if (w[k].cmd !== "Z" && !same(w[k].p0, w[k].p1)) n++; return n; };
  w.forEach((c, i) => {
    if ((straight(c) || c.cmd === "A") && same(c.p0, c.p1) && drawn(i) > 0) { notes.push(`zero-length ${c.cmd} at ${fmt(c.p1[0])},${fmt(c.p1[1])} deleted`); return; }
    keep.push(cmds[i]);
  });
  return { cmds: keep, notes };
}
export function fixCollinear(cmds) {
  const w = walk(cmds), notes = [], drop = new Set();
  for (let i = 0; i + 1 < w.length; i++) {
    const a = w[i], b = w[i + 1];
    if (!straight(a) || !straight(b) || drop.has(i - 1)) continue;
    if (same(a.p0, a.p1) || same(b.p0, b.p1)) continue;
    const t = turnDeg(a.p0, a.p1, b.p1);
    if (Math.abs(t) < TURN) { drop.add(i); notes.push(`collinear node ${fmt(a.p1[0])},${fmt(a.p1[1])} deleted (turn ${t.toFixed(3)}°)`); }
  }
  const out = [];
  cmds.forEach((c, i) => {
    if (drop.has(i)) return;
    if (drop.has(i - 1)) { const b = w[i]; out.push({ cmd: "L", n: [fmt(b.p1[0]), fmt(b.p1[1])].map((s, k) => b.cmd === "L" ? b.n[k] : s) }); return; }
    out.push(c);
  });
  return { cmds: out, notes };
}
export function fixArcs(cmds) {
  let cur = cmds, notes = [], changed = true;
  while (changed) {
    changed = false;
    const w = walk(cur);
    for (let i = 0; i + 1 < w.length; i++) {
      const a = w[i], b = w[i + 1];
      if (a.cmd !== "A" || b.cmd !== "A" || a.n[0] !== a.n[1] || b.n[0] !== b.n[1] || a.v[0] !== b.v[0] || a.v[4] !== b.v[4]) continue;
      const A = arcOf(a), B = arcOf(b);
      if (!A?.centre || !B?.centre) continue;
      if (Math.hypot(A.centre[0] - B.centre[0], A.centre[1] - B.centre[1]) > MERGE_CENTRE) continue;
      const total = Math.abs(A.delta) + Math.abs(B.delta);
      if (total >= 359) continue;
      const merged = { cmd: "A", n: [a.n[0], a.n[1], a.n[2], total > 180 ? "1" : "0", a.n[4], b.n[5], b.n[6]] };
      notes.push(`arcs ${fmt(A.delta)}° + ${fmt(B.delta)}° of one circle (r ${a.n[0]}) merged: node ${fmt(a.p1[0])},${fmt(a.p1[1])} deleted`);
      cur = [...cur.slice(0, i), merged, ...cur.slice(i + 2)];
      changed = true;
      break;
    }
  }
  return { cmds: cur, notes };
}
export function fixStart(cmds) {
  const w = walk(cmds), notes = [];
  // subpaths as [from, to) ranges of command indices
  const starts = w.map((c, i) => c.cmd === "M" ? i : -1).filter(i => i >= 0);
  let out = [...cmds];
  for (const s of [...starts].reverse()) {
    const end = starts.find(t => t > s) ?? w.length;
    const sub = w.slice(s, end);
    if (sub.at(-1)?.cmd !== "Z" || sub.length < 4) continue;
    const first = sub[1], last = sub.at(-2), z = sub.at(-1);   // last: the final drawn segment, into node pn
    const pn = last.p1, p0 = sub[0].p1;
    if (!straight(first) || same(pn, p0)) continue;
    // Z runs pn → p0, the first segment p0 → p1: one straight run?
    if (Math.abs(turnDeg(pn, p0, first.p1)) >= TURN) continue;
    // M pn (as written by the command that reached it), then the first … last segments, without the last when it
    // is straight (Z draws it), then Z. An absolute L, H or V names only its end, so the first segment is unchanged.
    const body = cmds.slice(s + 1, end - 1), keepLast = !straight(last);
    const rebuilt = [{ cmd: "M", n: writtenPoint(last, cmds[end - 2]) }, ...(keepLast ? body : body.slice(0, -1)), { cmd: "Z", n: [] }];
    notes.push(`subpath started mid-edge at ${fmt(p0[0])},${fmt(p0[1])}: starts at ${fmt(pn[0])},${fmt(pn[1])}${keepLast ? "" : ", the last straight segment left to Z"}`);
    out = [...out.slice(0, s), ...rebuilt, ...out.slice(end)];
  }
  return { cmds: out, notes };
}
function writtenPoint(c, raw) {
  if (c.cmd === "H") return [raw.n[0], fmt(c.p1[1])];
  if (c.cmd === "V") return [fmt(c.p1[0]), raw.n[0]];
  return raw.n.slice(-2);
}
export function fixSemicircle(cmds) {
  const w = walk(cmds), notes = [];
  const out = cmds.map((c, i) => {
    const a = w[i];
    if (a.cmd !== "A" || a.n[0] !== a.n[1] || +a.n[2] !== 0) return c;
    const half = Math.hypot(a.p1[0] - a.p0[0], a.p1[1] - a.p0[1]) / 2, r = a.v[0];
    if (Math.abs(r - half) >= 0.001) return c;
    // rounded down at 3 decimals, or at 4 when 3 cannot come within its own rounding (0.0005) of the half chord
    // (1.0607 → 1.06 would read as a near miss of 1; 1.0606 keeps the √2 construction readable)
    const f3 = Math.floor(half * 1000 + 1e-9) / 1000, down = half - f3 <= 0.0005 ? f3 : Math.floor(half * 1e4 + 1e-9) / 1e4;
    if (down === r) return c;
    notes.push(`semicircle r ${a.n[0]} over a ${fmt(2 * half)} chord → ${f4(down)} (SVG scales it to ${half.toFixed(5)})`);
    return { ...c, n: [f4(down), f4(down), ...c.n.slice(2)] };
  });
  return { cmds: out, notes };
}
export const CLASSES = { zeros: fixZeros, "zero-len": fixZeroLength, collinear: fixCollinear, arcs: fixArcs, start: fixStart, semicircle: fixSemicircle };

// ---------------------------------------------------------------- applying to a source file
const ELEMENT = /<(path|circle|rect)\b([^>]*?)\/?>/g;
/** Apply the classes to every path's d (and trailing zeros to circle/rect attributes). Returns { text, notes }. */
export function fixText(text, classes = Object.keys(CLASSES)) {
  const notes = [];
  let index = -1;
  const out = text.replace(ELEMENT, (whole, tag, body) => {
    index++;
    if (tag !== "path") {
      if (!classes.includes("zeros")) return whole;
      return whole.replace(/\b(cx|cy|r|x|y|width|height|rx|ry)="([^"]*)"/g, (m, k, v) => { const { cmds, notes: n } = fixZeros([{ cmd: "M", n: [v] }]); if (n.length) notes.push(`e${index} ${k} ${n[0]}`); return `${k}="${cmds[0].n[0]}"`; });
    }
    return whole.replace(/\sd="([^"]*)"/, (m, d) => {
      let cmds = tokens(d);
      for (const k of classes) { const r = CLASSES[k](cmds); cmds = r.cmds; notes.push(...r.notes.map(s => `e${index} ${k}: ${s}`)); }
      const nd = serialise(cmds);
      return nd === serialise(tokens(d)) && !notes.some(s => s.startsWith(`e${index} `)) ? m : ` d="${nd}"`;
    });
  });
  return { text: out, notes };
}

// ---------------------------------------------------------------- the guard
/** An element's centre-line as polylines (a subpath with no segments is its one point). */
function centreline(el) { return el.subpaths.map(sp => sp.segments.length ? sample(sp, STEP) : [sp.start]); }
function pointSeg(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
/** The largest distance from a sample of A to the polylines of B (point to segment, so sampling adds no error). */
function directed(A, B) {
  const G = 0.25, map = new Map(), cell = (x, y) => `${Math.floor(x / G)},${Math.floor(y / G)}`;
  for (const pl of B) for (let k = 0; k < pl.length; k++) {
    const a = pl[k], b = pl[k + 1] ?? pl[k], key = cell((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    (map.get(key) ?? map.set(key, []).get(key)).push([a, b]);
  }
  let worst = 0;
  for (const pl of A) for (const p of pl) {
    let best = Infinity;
    const cx = Math.floor(p[0] / G), cy = Math.floor(p[1] / G);
    for (let r = 0; r < 64 && best > (r - 1) * G; r++) {
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
        for (const [a, b] of map.get(`${cx + i},${cy + j}`) ?? []) { const d = pointSeg(p, a, b); if (d < best) best = d; }
      }
    }
    if (best > worst) worst = best;
  }
  return worst;
}
/** { raster, centreline, displacement } between two icon models (same element count required). */
export function displacement(before, after) {
  if (before.elements.length !== after.elements.length) return { raster: Infinity, centreline: Infinity, displacement: Infinity, why: "element count changed" };
  let raster = 0;
  for (const variant of ["outline", "filled"]) {
    const a = rasterize(before, { scale: SCALE, variant }), b = rasterize(after, { scale: SCALE, variant });
    for (let k = 0; k < a.data.length; k++) { const d = Math.abs(a.data[k] - b.data[k]); if (d > raster) raster = d; }
  }
  raster /= SCALE;
  let cl = 0;
  before.elements.forEach((e, i) => { const A = centreline(e), B = centreline(after.elements[i]); cl = Math.max(cl, directed(A, B), directed(B, A)); });
  return { raster: round4(raster), centreline: round4(cl), displacement: round4(Math.max(raster, cl)) };
}
const round4 = v => Math.round(v * 1e4) / 1e4;

// ---------------------------------------------------------------- CLI
function sourceFile(name) { return join(SOURCES, name + ".svg"); }
function atRef(ref, file) { return execFileSync("git", ["show", `${ref}:${relative(REPO, file)}`], { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }

async function main() {
  const args = process.argv.slice(2);
  const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const flag = n => args.includes(n);
  if (flag("--help")) { console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 6).join("\n")); return; }
  const max = Number(opt("--max") ?? 0.05);
  const classes = opt("--classes")?.split(",") ?? Object.keys(CLASSES);
  for (const k of classes) if (!CLASSES[k]) throw new Error(`unknown class ${k} (${Object.keys(CLASSES).join(", ")})`);
  const names = opt("--only")?.split(",").filter(Boolean) ?? loadIcons().map(i => i.name);
  const rows = [];
  for (const name of names) {
    const file = sourceFile(name);
    if (!existsSync(file)) { rows.push({ icon: name, status: "missing" }); continue; }
    const now = readFileSync(file, "utf8");
    if (flag("--measure")) {
      const ref = opt("--against") ?? "HEAD";
      let then; try { then = atRef(ref, file); } catch { rows.push({ icon: name, status: "new" }); continue; }
      const d = displacement(iconModel(name, file, then), iconModel(name, file, now));
      rows.push({ icon: name, changed: then !== now, ...d, ok: d.displacement <= max });
      continue;
    }
    const { text, notes } = fixText(now, classes);
    if (text === now) { rows.push({ icon: name, status: "clean" }); continue; }
    const d = displacement(iconModel(name, file, now), iconModel(name, file, text));
    const ok = d.displacement <= max;
    if (ok && flag("--write")) writeFileSync(file, text);
    rows.push({ icon: name, status: ok ? (flag("--write") ? "written" : "would write") : "refused", ...d, changes: notes });
  }
  if (flag("--json")) { console.log(JSON.stringify(rows, null, 1)); return; }
  for (const r of rows) {
    if (r.status === "clean" || r.status === "missing" || r.status === "new") { if (opt("--only")) console.log(`${r.icon.padEnd(22)} ${r.status}`); continue; }
    if (flag("--measure")) { console.log(`${r.icon.padEnd(22)} ${r.changed ? (r.ok ? "ok     " : "TOO FAR") : "same   "} raster ${r.raster} centreline ${r.centreline}`); continue; }
    console.log(`${r.icon.padEnd(22)} ${r.status.padEnd(11)} raster ${r.raster} centreline ${r.centreline}${r.why ? " (" + r.why + ")" : ""}`);
    for (const c of r.changes) console.log(`    ${c}`);
  }
}
if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e.message); process.exit(1); });
