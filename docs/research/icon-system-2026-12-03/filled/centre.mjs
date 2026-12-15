// Marks cut out of a filled body: how evenly each sits in its body. For every white hole wholly inside the ink of a filled
// 16 drawing, the least ink between the hole and the outside on each side (left, right, top, bottom), in drawing units.
// Lists holes whose opposite sides differ by more than --tol (default 1). Reads packages/icons/dist/svg/16.
//   node centre.mjs [--tol 1] [--only a,b]
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { coverage } from "../../../../packages/icons/scripts/audit/filled/sheets.mjs";
const HERE = new URL(".", import.meta.url).pathname, DIST = join(HERE, "../../../../packages/icons/dist/svg/16");
const arg = k => (i => i >= 0 ? process.argv[i + 1] : null)(process.argv.indexOf(k));
const tol = Number(arg("--tol") ?? 1), only = arg("--only")?.split(","), S = 128, U = S / 16;
const names = readdirSync(DIST).filter(f => f.endsWith("-filled.svg")).map(f => f.replace("-filled.svg", "")).filter(n => !only || only.includes(n)).sort();
for (const name of names) {
  const cov = coverage(readFileSync(join(DIST, name + "-filled.svg"), "utf8"), S, 2), ink = new Uint8Array(S * S), lab = new Int32Array(S * S);
  for (let i = 0; i < S * S; i++) ink[i] = cov[i] > 0.5 ? 1 : 0;
  const flood = (seed, id) => { const st = [seed]; let n = 0; const b = [S, S, -1, -1]; lab[seed] = id; while (st.length) { const p = st.pop(), x = p % S, y = (p - x) / S; n++; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= S || Y >= S) continue; const q = Y * S + X; if (!ink[q] && !lab[q]) { lab[q] = id; st.push(q); } } } return { n, b }; };
  for (let i = 0; i < S; i++) for (const p of [i, (S - 1) * S + i, i * S, i * S + S - 1]) if (!ink[p] && !lab[p]) flood(p, 1);
  let id = 1; const holes = [];
  for (let p = 0; p < S * S; p++) if (!ink[p] && !lab[p]) holes.push({ id: ++id, ...flood(p, id) });
  // marks close together (a stem and its dot, a plus's parts) are read as one mark: group holes within 2 units
  const groups = []; for (const h of holes) { const g = groups.find(g => g.some(o => o.b[0] - h.b[2] < 2 * U && h.b[0] - o.b[2] < 2 * U && o.b[1] - h.b[3] < 2 * U && h.b[1] - o.b[3] < 2 * U)); g ? g.push(h) : groups.push([h]); }
  for (const g of groups) {
    const ids = new Set(g.map(h => h.id)), b = [Math.min(...g.map(h => h.b[0])), Math.min(...g.map(h => h.b[1])), Math.max(...g.map(h => h.b[2])), Math.max(...g.map(h => h.b[3]))];
    const run = (x, y, dx, dy) => { let k = 0; x += dx; y += dy; while (x >= 0 && y >= 0 && x < S && y < S && ink[y * S + x]) { k++; x += dx; y += dy; } return x < 0 || y < 0 || x >= S || y >= S || lab[y * S + x] === 1 ? k : Infinity; };
    const side = (dx, dy) => { let m = Infinity; for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) if (ids.has(lab[y * S + x]) && !ids.has(lab[(y + dy) * S + x + dx] ?? 0)) m = Math.min(m, run(x, y, dx, dy)); return m / U; };
    const [l, r, t, bt] = [side(-1, 0), side(1, 0), side(0, -1), side(0, 1)];
    const f = v => Number.isFinite(v) ? v.toFixed(2) : "-";
    const dh = Number.isFinite(l) && Number.isFinite(r) ? Math.abs(l - r) : 0, dv = Number.isFinite(t) && Number.isFinite(bt) ? Math.abs(t - bt) : 0;
    if (Math.max(dh, dv) > tol) console.log(`${name.padEnd(26)} box ${(b[0] / U).toFixed(1)},${(b[1] / U).toFixed(1)} ${((b[2] - b[0] + 1) / U).toFixed(1)}x${((b[3] - b[1] + 1) / U).toFixed(1)}  left ${f(l)} right ${f(r)}  top ${f(t)} bottom ${f(bt)}`);
  }
}
