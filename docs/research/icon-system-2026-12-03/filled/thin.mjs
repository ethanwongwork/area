// Thin parts in the filled drawings (2026-12-12, ROLLOUT 62): ink narrower than MIN across, white gaps narrower than
// MIN between ink, and loose pieces smaller than ISLAND square units. Reads the built 16 px filled SVGs and measures on
// a 16× raster (no path library: the drawing is flattened and scan-filled here).
// Not counted: a notch, the pointed inside of two strokes that meet (an arrowhead, the top of an A, a flame's valley):
// a thin gap under NOTCH square units that opens to space on one side only. A loose piece counts under ISLAND, the
// area of the smallest thing a line can draw (a round dot one line across is 0.89).
//   node docs/research/icon-system-2026-12-03/filled/thin.mjs [names,comma,separated] [--json file]
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const DIST = process.env.THIN_DIR ?? new URL("../../../../packages/icons/dist/svg/16/", import.meta.url).pathname;
const MIN = Number(process.env.THIN_MIN ?? 0.4), ISLAND = 0.85, NOTCH = 0.65, FLAG = Number(process.env.THIN_AREA ?? 0.12), S = 16, N = 16 * S;
const args = process.argv.slice(2), ji = args.indexOf("--json"), only = args[0] && !args[0].startsWith("--") ? args[0].split(",") : null;
function flatten(d) {
  const tk = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g); let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = "", px = 0, py = 0; const subs = []; let cur = null;
  const num = () => Number(tk[i++]), to = (X, Y) => { cur.push([X, Y]); x = X; y = Y; };
  const curve = (f, n = 12) => { for (let k = 1; k <= n; k++) { const p = f(k / n); cur.push(p); } };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++]; const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "M") { x = ox + num(); y = oy + num(); sx = x; sy = y; cur = [[x, y]]; subs.push(cur); cmd = rel ? "l" : "L"; }
    else if (C === "L") to(ox + num(), oy + num()); else if (C === "H") to(ox + num(), y); else if (C === "V") to(x, oy + num());
    else if (C === "Z") { x = sx; y = sy; }
    else if (C === "C" || C === "S") { let x1, y1; if (C === "C") { x1 = ox + num(); y1 = oy + num(); } else { x1 = 2 * x - px; y1 = 2 * y - py; } const x2 = ox + num(), y2 = oy + num(), X = ox + num(), Y = oy + num(), x0 = x, y0 = y;
      curve(t => { const u = 1 - t; return [u*u*u*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*X, u*u*u*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*Y]; }); x = X; y = Y; px = x2; py = y2; continue; }
    else if (C === "Q" || C === "T") { let x1, y1; if (C === "Q") { x1 = ox + num(); y1 = oy + num(); } else { x1 = 2 * x - px; y1 = 2 * y - py; } const X = ox + num(), Y = oy + num(), x0 = x, y0 = y;
      curve(t => { const u = 1 - t; return [u*u*x0 + 2*u*t*x1 + t*t*X, u*u*y0 + 2*u*t*y1 + t*t*Y]; }); x = X; y = Y; px = x1; py = y1; continue; }
    else if (C === "A") { let rx = Math.abs(num()), ry = Math.abs(num()); const phi = num() * Math.PI / 180, fa = num(), fs = num(), X = ox + num(), Y = oy + num(), x0 = x, y0 = y;
      if (rx && ry && (x0 !== X || y0 !== Y)) { const c = Math.cos(phi), s = Math.sin(phi), dx = (x0 - X) / 2, dy = (y0 - Y) / 2, x1 = c * dx + s * dy, y1 = -s * dx + c * dy;
        const l = x1 * x1 / rx / rx + y1 * y1 / ry / ry; if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
        const q = Math.sqrt(Math.max(0, (rx*rx*ry*ry - rx*rx*y1*y1 - ry*ry*x1*x1) / (rx*rx*y1*y1 + ry*ry*x1*x1))) * (fa === fs ? -1 : 1), cx1 = q * rx * y1 / ry, cy1 = -q * ry * x1 / rx;
        const cx = c * cx1 - s * cy1 + (x0 + X) / 2, cy = s * cx1 + c * cy1 + (y0 + Y) / 2, a0 = Math.atan2((y1 - cy1) / ry, (x1 - cx1) / rx); let da = Math.atan2((-y1 - cy1) / ry, (-x1 - cx1) / rx) - a0;
        if (fs && da < 0) da += 2 * Math.PI; if (!fs && da > 0) da -= 2 * Math.PI;
        curve(t => { const a = a0 + da * t; return [cx + rx * Math.cos(a) * c - ry * Math.sin(a) * s, cy + rx * Math.cos(a) * s + ry * Math.sin(a) * c]; }, 24); }
      x = X; y = Y; }
    px = x; py = y;
  }
  return subs;
}
function raster(d) { const m = new Uint8Array(N * N), subs = flatten(d);
  for (let r = 0; r < N; r++) { const yy = (r + 0.5) / S, xs = [];
    for (const p of subs) for (let k = 0; k < p.length; k++) { const [x1, y1] = p[k], [x2, y2] = p[(k + 1) % p.length]; if ((y1 <= yy) !== (y2 <= yy)) xs.push([x1 + (yy - y1) / (y2 - y1) * (x2 - x1), y2 > y1 ? 1 : -1]); }
    xs.sort((a, b) => a[0] - b[0]); let w = 0;
    for (let k = 0; k < xs.length - 1; k++) { w += xs[k][1]; if (w !== 0) for (let c = Math.max(0, Math.ceil(xs[k][0] * S - 0.5)); c < Math.min(N, xs[k + 1][0] * S - 0.5); c++) m[r * N + c] = 1; } }
  return m; }
const disc = r => { const o = []; for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r) o.push([x, y]); return o; };
const morph = (m, D, want, out = 0) => { const o = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = want; for (const [dx, dy] of D) { const X = x + dx, Y = y + dy, q = X < 0 || Y < 0 || X >= N || Y >= N ? out : m[Y * N + X]; if (q !== want) { v = 1 - want; break; } } o[y * N + x] = v; } return o; };
const erode = (m, D, out = 0) => morph(m, D, 1, out), dilate = (m, D) => morph(m, D, 0, 0);
const comps = m => { const seen = new Uint8Array(N * N), out = []; for (let i = 0; i < N * N; i++) if (m[i] && !seen[i]) { const st = [i], px = []; let n = 0, sx = 0, sy = 0; seen[i] = 1; while (st.length) { const j = st.pop(); n++; px.push(j); sx += j % N; sy += (j / N) | 0; for (const k of [j - 1, j + 1, j - N, j + N]) if (k >= 0 && k < N * N && m[k] && !seen[k] && !((k % N === 0 && j % N === N - 1) || (j % N === 0 && k % N === N - 1))) { seen[k] = 1; st.push(k); } } out.push({ px, area: n / S / S, x: +(sx / n / S).toFixed(1), y: +(sy / n / S).toFixed(1) }); } return out; };
// how many separate stretches of open space a thin gap touches: 1 = a dead end (a notch or a slot), 2 = a channel
const mouths = (q, ink, gap) => { const open = new Uint8Array(N * N); for (const j of q.px) for (const k of [j - 1, j + 1, j - N, j + N]) if (k >= 0 && k < N * N && !ink[k] && !gap[k]) open[k] = 1;
  const grown = dilate(open, disc(2)); return comps(grown).length; };
// Allowed, with the reason: a mark too small to hold the rule keeps its own counter rather than lose its shape.
const ALLOW = {};
const rows = [], D = disc(MIN / 2 * S - 0.5), D1 = disc(MIN / 2 * S + 0.5);
for (const f of readdirSync(DIST).filter(f => f.endsWith("-filled.svg"))) {
  const name = f.replace("-filled.svg", ""); if (only && !only.includes(name)) continue;
  const ink = raster([...readFileSync(DIST + f, "utf8").matchAll(/ d="([^"]*)"/g)].map(m => m[1]).join(""));
  const opened = dilate(erode(ink, D), D1), closed = erode(dilate(ink, D), D1, 1);
  const thinInk = ink.map((v, i) => v && !opened[i] ? 1 : 0), thinGap = ink.map((v, i) => !v && closed[i] ? 1 : 0);
  for (const q of comps(thinInk)) if (q.area >= FLAG) rows.push({ name, kind: "thin ink", ...q });
  for (const q of comps(thinGap)) if (q.area >= FLAG && !(q.area < NOTCH && mouths(q, ink, thinGap) === 1)) rows.push({ name, kind: "thin gap", ...q });
  for (const q of comps(ink)) if (q.area < ISLAND) rows.push({ name, kind: "small piece", ...q });
}
const allowed = rows.filter(r => ALLOW[r.name]); for (const r of allowed) rows.splice(rows.indexOf(r), 1);
for (const r of allowed) console.log(`allowed\t${r.name}\t${r.kind}\t${ALLOW[r.name]}`);
for (const r of rows) delete r.px;
for (const r of rows) console.log([r.name, r.kind, r.area.toFixed(2), r.x, r.y].join("\t"));
console.log(`${rows.length} findings in ${new Set(rows.map(r => r.name)).size} icons (ink and gaps under ${MIN}, pieces under ${ISLAND})`);
if (ji >= 0) writeFileSync(args[ji + 1], JSON.stringify(rows));
