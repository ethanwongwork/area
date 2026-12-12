// centre.optical: where an icon's box and mass sit against 8,8 (research C.2; construction-system "Centring").
// Per axis: box offset b = ink-box centre − 8, mass offset g = ink centroid − 8 (outline at 1.125). The centroid of
// a symmetric blur equals the ink centroid, so the blurred centroid is not computed separately; the hull centroid
// (silhouette) is reported beside it.
//   warn  |b| ≥ 0.25 and the centroid is off the same way by ≥ 0.25 too (the whole icon is shifted, nothing
//         optical explains it), unless a reason is recognised (then info):
//           family     the icon shares ≥ 70% of its ink, unshifted, with an icon its name extends or that extends it
//                      (signal-low inside signal, volume-low beside volume): it keeps its family's placement
//           lattice    the box exactly 0.25 off and the mass under 0.5 off (the 0.25 allowance for the diagonal lattice)
//           pixel      |b| = 0.5 and moving it back to centre makes its axis strokes ≥ 15% blurrier at 1× (the
//                      recorded x.5 rule for stacks; balance outranks crispness since 2026-10-16, so still listed)
//   info  the box is centred (|b| < 0.25) but the centroid is > 0.6 off: a candidate for an optical shift
//         (triangles are box-centred by rule and land here by design; badges and asymmetric objects too)
// Set level: the distribution of b and g; a median off 0, or a sign test far from even, is a systematic bias.
import { finding, median } from "../core.mjs";
import { measureSet, crispness, pct, r2 } from "./_optical.mjs";

const SHIFT = 0.25, MASS = 0.6;

function familyOf(m, ms) {
  const out = [];
  const parts = m.name.split("-");
  const cands = new Set();
  for (let k = parts.length - 1; k >= 1; k--) cands.add(parts.slice(0, k).join("-"));
  for (const other of ms.keys()) if (other !== m.name && (other.startsWith(m.name + "-") || cands.has(other))) cands.add(other);
  for (const c of cands) {
    const o = ms.get(c); if (!o) continue;
    let both = 0, a = 0, b = 0;
    for (let i = 0; i < m.mask.length; i++) { a += m.mask[i]; b += o.mask[i]; both += m.mask[i] & o.mask[i]; }
    const share = both / Math.min(a, b);
    if (share >= 0.7) out.push({ name: c, share });
  }
  return out.sort((x, y) => y.share - x.share)[0] ?? null;
}

/** The whole-unit move (each shifted axis) that brings the box centre nearer 8,8, as text, or null when none does. */
function wholeMove(b, axes) {
  const parts = [];
  for (const k of axes) { const m = -Math.round(b[k]); if (m !== 0 && Math.abs(b[k] + m) < Math.abs(b[k]) - 1e-6) parts.push(`${"xy"[k]} ${m > 0 ? "+" : "−"}${Math.abs(m)}`); }
  return parts.length ? parts.join(", ") : null;
}

let last = null;
export default {
  id: "centre.optical",
  title: "Optical centre",
  scope: "set",
  describe: "Ink-box centre and ink centroid against 8,8 (outline at 1.125). Warn when the box is ≥ 0.25 off and the mass is off the same way (a shifted icon), unless it keeps a family's placement or a recorded x.5 pixel offset (info); info when the box is centred but the mass is > 0.6 off (optical-shift candidate). Summary: the set's dx, dy distribution and any systematic bias.",
  run(icons, ctx) {
    const ms = measureSet(icons, ctx), out = [], rows = [];
    for (const m of ms.values()) {
      const icon = ctx.byName.get(m.name);
      const b = [m.boxCentre[0] - 8, m.boxCentre[1] - 8], g = [m.centroid[0] - 8, m.centroid[1] - 8], h = m.hullCentroid ? [m.hullCentroid[0] - 8, m.hullCentroid[1] - 8] : null;
      rows.push({ name: m.name, b, g, h, form: m.cls.form });
      const value = { box: b.map(v => r2(v, 3)), centroid: g.map(v => r2(v, 3)), hull: h?.map(v => r2(v, 3)) ?? null };
      const shifted = [0, 1].filter(k => Math.abs(b[k]) >= SHIFT - 1e-6 && Math.sign(g[k]) === Math.sign(b[k]) && Math.abs(g[k]) >= SHIFT);
      // A box exactly 0.25 off with its mass under 0.5 off is the lattice allowance (pointed shapes may sit 0.25 off
      // to stay on the diagonal lattice, construction-system Centring): info, not warn.
      const allowance = shifted.length && shifted.every(k => Math.abs(b[k]) < 0.3 && Math.abs(g[k]) < 0.5);
      if (shifted.length) {
        const ax = shifted.map(k => "xy"[k]).join(", "), dir = shifted.map(k => k ? (b[1] < 0 ? "high" : "low") : (b[0] < 0 ? "left" : "right")).join(" and ");
        const fam = familyOf(m, ms);
        let reason = null;
        if (allowance) reason = "0.25 off with the mass under 0.5: within the lattice allowance";
        else if (fam) reason = `keeps ${fam.name}'s placement (${Math.round(fam.share * 100)}% shared ink)`;
        else if (shifted.every(k => Math.abs(Math.abs(b[k]) - 0.5) < 0.02)) {
          const now = crispness(icon), back = crispness(icon, shifted.includes(0) ? -b[0] : 0, shifted.includes(1) ? -b[1] : 0);
          if (now && back && back.K < now.K / 1.15) reason = `x.5 pixel offset: centring drops 1× crispness ${r2(now.K)} → ${r2(back.K)} (recorded stack rule; balance outranks crispness since 2026-10-16)`;
        }
        const move = wholeMove(b, shifted);
        out.push(finding({
          icon, check: "centre.optical", severity: reason ? "info" : "warn",
          message: `sits ${dir}: box centre off by ${shifted.map(k => r2(b[k])).join(", ")} on ${ax}, mass ${shifted.map(k => r2(g[k])).join(", ")} the same way${reason ? `; ${reason}` : ""}`,
          value, expected: { box: [0, 0] }, where: { point: m.boxCentre.map(v => r2(v, 3)) },
          fix: move ? `move the whole drawing ${move} (whole units keep the 0.5 grid and the diagonal lattice)${reason ? ", or keep it for the reason given" : ""}` : `no whole-unit move brings it nearer 8,8: a 0.25 or 0.5 move takes axis edges off the 0.5 grid or diagonals off the lattice (construction-system Pixel grid; owner 2026-10-14, long strokes on x.5 even 0.5 off centre). Keep it and record why, or redraw so the extent changes by 0.5`,
          data: { form: m.cls.form, reason },
        }));
        continue;
      }
      const centred = Math.abs(b[0]) < SHIFT && Math.abs(b[1]) < SHIFT, off = [0, 1].filter(k => Math.abs(g[k]) > MASS);
      if (centred && off.length) {
        const k = Math.abs(g[0]) >= Math.abs(g[1]) ? 0 : 1;
        out.push(finding({
          icon, check: "centre.optical", severity: "info",
          message: `box centred, mass ${off.map(q => `${r2(g[q])} on ${"xy"[q]}`).join(", ")} (${m.cls.form}): optical-shift candidate`,
          value, expected: { centroid: [0, 0] }, where: { point: m.centroid.map(v => r2(v, 3)) },
          fix: Math.abs(g[k]) >= 1 ? `if it reads off centre, move ${"xy"[k]} by ${g[k] > 0 ? "−" : "+"}1 (whole units keep the grid and lattice), or leave it box-centred` : "leave it box-centred: no whole-unit move helps, and quarter or half moves break the grid or the lattice",
          data: { form: m.cls.form },
        }));
      }
    }
    last = rows;
    // set-level bias
    for (const [k, axis] of [[0, "x"], [1, "y"]]) for (const [key, label] of [["b", "box centre"], ["g", "ink centroid"]]) {
      const v = rows.map(r => r[key][k]), med = median(v), mean = v.reduce((a, c) => a + c, 0) / v.length;
      const pos = v.filter(x => x > 0.05).length, neg = v.filter(x => x < -0.05).length, n = pos + neg;
      const zSign = n ? (pos - neg) / Math.sqrt(n) : 0;
      if (Math.abs(med) >= 0.05 || Math.abs(zSign) >= 3) out.push(finding({
        icon: null, check: "centre.optical", severity: Math.abs(med) >= 0.1 ? "warn" : "info",
        message: `systematic ${label} bias on ${axis}: median ${r2(med, 3)}, mean ${r2(mean, 3)}; ${pos} icons ${axis === "x" ? "right" : "low"} vs ${neg} ${axis === "x" ? "left" : "high"} (sign z ${r2(zSign, 1)})`,
        value: { median: r2(med, 3), mean: r2(mean, 3), pos, neg }, expected: { median: 0 },
        fix: axis === "y" && key === "g" && med > 0 ? "mass sits low across the set: heavy bases are meant to sit high (construction-system Centring); check the low tail" : "check the tail on that side",
      }));
    }
    return out;
  },
  summarize() {
    if (!last) return "";
    const L = ["**Offsets from 8,8 across the set** (outline at 1.125):", "", "| Measure | axis | median | mean | p5 | p95 | |off| ≥ 0.25 |", "|---|---|---|---|---|---|---|"];
    for (const [key, label] of [["b", "box centre"], ["g", "ink centroid"], ["h", "hull centroid"]]) for (const k of [0, 1]) {
      const v = last.map(r => r[key]?.[k]).filter(Number.isFinite);
      L.push(`| ${label} | ${"xy"[k]} | ${r2(median(v), 3)} | ${r2(v.reduce((a, c) => a + c, 0) / v.length, 3)} | ${r2(pct(v, 0.05))} | ${r2(pct(v, 0.95))} | ${v.filter(x => Math.abs(x) >= 0.25 - 1e-6).length} |`);
    }
    L.push("", "Median ink-centroid y by form (positive = mass below 8):", "", "| Form | n | centroid dx | centroid dy |", "|---|---|---|---|");
    for (const f of [...new Set(last.map(r => r.form))].sort()) { const s = last.filter(r => r.form === f); L.push(`| ${f} | ${s.length} | ${r2(median(s.map(r => r.g[0])), 3)} | ${r2(median(s.map(r => r.g[1])), 3)} |`); }
    return L.join("\n");
  },
};
