#!/usr/bin/env node
// Validates raster.mjs against headless Edge's own painting of the built SVGs (canvas drawImage, alpha channel) at
// scale 16 (256 px for the 16 viewBox). Edge runs with a private profile in the scratch dir and
// --disable-features=msImplicitSignin, and only the process this script starts is stopped. (--guest makes headless Edge write nothing, so it is left out.)
//   node packages/icons/scripts/audit/filled/validate-edge.mjs <profile-dir> name,name… [--size 16] [--dist dir]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { edgeDump } from "../../../../../docs/research/icon-review/2026-10-07/edge.mjs";
import { renderSvg } from "./raster.mjs";
import { ICONS_ROOT } from "../core.mjs";

const [profile, list] = process.argv.slice(2);
const si = process.argv.indexOf("--size"), size = si > 0 ? Number(process.argv[si + 1]) : 16;
const di = process.argv.indexOf("--dist"), DIST = di > 0 ? process.argv[di + 1] : join(ICONS_ROOT, "dist/svg");
const names = list.split(",");
const S = 16, N = 16 * S;
const files = names.flatMap(n => [n, n + "-filled"]).map(n => ({ n, text: readFileSync(join(DIST, `${size}/${n}.svg`), "utf8") }));
mkdirSync(profile, { recursive: true });
const page = join(profile, "validate.html");
writeFileSync(page, `<!doctype html><body><pre id=out>pending</pre><script>
const files = ${JSON.stringify(files)};
(async () => {
  const c = document.createElement("canvas"); c.width = c.height = ${N}; const g = c.getContext("2d"); const res = {};
  for (const f of files) {
    const img = new Image(); await new Promise(r => { img.onload = r; img.onerror = r; img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(f.text); });
    g.clearRect(0, 0, ${N}, ${N}); g.drawImage(img, 0, 0, ${N}, ${N});
    const d = g.getImageData(0, 0, ${N}, ${N}).data; let s = ""; for (let i = 3; i < d.length; i += 4) s += String.fromCharCode(d[i]);
    res[f.n] = btoa(s);
  }
  document.getElementById("out").textContent = "RESULT" + JSON.stringify(res) + "END";
})();
</script>`);
const dom = await edgeDump([`--user-data-dir=${profile}`, "--disable-features=msImplicitSignin", "--no-first-run", "--disable-sync", "--disable-gpu", "--virtual-time-budget=30000"], "file://" + page, 180000);
const m = dom.match(/<pre id="out">RESULT(.*?)END<\/pre>/s);
if (!m) { console.error("no result from Edge", dom.slice(0, 300)); process.exit(1); }
const res = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
const rows = [];
for (const f of files) {
  const bin = Buffer.from(res[f.n], "base64"), mine = renderSvg(f.text, { scale: S }).data;
  let aE = 0, aM = 0, diff = 0, maxd = 0, binDiff = 0;
  for (let q = 0; q < N * N; q++) { const e = bin[q] / 255, v = mine[q]; aE += e; aM += v; const d = Math.abs(e - v); diff += d; if (d > maxd) maxd = d; if ((e >= 0.5) !== (v >= 0.5)) binDiff++; }
  const hot = []; for (let q = 0; q < N * N; q++) { const d = mine[q] - bin[q] / 255; if (Math.abs(d) > 0.2) hot.push([((q % N) + 0.5) / S, (Math.floor(q / N) + 0.5) / S, d]); }
  const where = hot.length ? [Math.min(...hot.map(h => h[0])), Math.min(...hot.map(h => h[1])), Math.max(...hot.map(h => h[0])), Math.max(...hot.map(h => h[1]))].map(v => +v.toFixed(2)) : null;
  if (process.env.HOT) console.error(f.n, JSON.stringify(hot.filter((h, k) => k % 4 === 0).map(h => h.map(v => +v.toFixed(2)))));
  rows.push({ file: f.n, hotPx: hot.length, hotBox: where, hotSign: hot.length ? +(hot.reduce((a, h) => a + Math.sign(h[2]), 0) / hot.length).toFixed(2) : 0, edgeArea: +(aE / S / S).toFixed(4), mineArea: +(aM / S / S).toFixed(4), areaDiff: +((aM - aE) / S / S).toFixed(4), meanAbs: +(diff / N / N).toFixed(5), maxAbs: +maxd.toFixed(3), binaryPx: binDiff });
}
console.log(JSON.stringify(rows, null, 1));
