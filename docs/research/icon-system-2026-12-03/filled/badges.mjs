// Corner badges in the filled set: for each icon with a halo mark, the mark's box centre, its reach from that centre,
// and the free ends of the other strokes near it (role, point, distance from the centre).
//   node badges.mjs [name…]   (default: every source with a data-filled="halo" element)
import { loadIcons, sample } from "../../../../packages/icons/scripts/audit/core.mjs";
const only = process.argv.slice(2);
const icons = loadIcons({ only: only.length ? only : undefined });
for (const ic of icons) {
  const halo = ic.elements.filter(e => e.role === "halo"); if (!halo.length) continue;
  const pts = halo.flatMap(e => sample(e, 0.05).flat());
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const reach = Math.max(...pts.map(p => Math.hypot(p[0] - cx, p[1] - cy)));
  const ends = [];
  for (const e of ic.elements) {
    if (["halo", "gap", "knockout", "cut", "hole"].includes(e.role) || e.paint !== "stroke" || halo.some(h => h.d === e.d)) continue;
    for (const sp of e.subpaths ?? []) { if (sp.closed) continue; const s = sample(sp, 0.05);
      for (const p of [s[0], s[s.length - 1]]) { const d = Math.hypot(p[0] - cx, p[1] - cy); if (d < 5.3) ends.push(`${e.role ?? "plain"}(${+p[0].toFixed(2)},${+p[1].toFixed(2)}) ${d.toFixed(2)}`); } }
  }
  console.log(ic.name.padEnd(20), `C ${+cx.toFixed(2)},${+cy.toFixed(2)} reach ${reach.toFixed(2)} |`, ends.join("  "));
}
