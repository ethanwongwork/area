// pixels.crisp: 1× crispness of the axis-aligned strokes at 16px (research C.5). Rendered line at 16 = 1.125
// (construction-system "Sizes": 12 → 1.0, 16 → 1.125, 20 → 1.24, 24 → 1.35). K = Σc²/Σc over a 16 × 16 box-filtered
// raster of the icon's horizontal and vertical straight segments (≥ 1 long): 0.90 for a stroke on x.5, 0.56 on a
// whole pixel. Information only: the owner ranks even spacing and optical balance above 1× crispness (2026-10-16).
//   info  "free crispness": a half-unit shift of the whole icon (x, y or both) raises K by more than 15% while the
//         box stays inside the drawing area and no further from 8,8 than it is now (or within 0.25 of it)
// Summary: the distribution of K, and the least crisp icons.
import { finding } from "../core.mjs";
import { measureSet, crispness, pct, r2 } from "./_optical.mjs";

const GAIN = 0.15;
let last = null;
export default {
  id: "pixels.crisp",
  title: "1× crispness (information)",
  scope: "set",
  describe: "Crispness K = Σc²/Σc of the axis-aligned strokes at 16px (line 1.125) on a 1× raster (0.90 on x.5, 0.56 on whole pixels). Information only (balance outranks 1× crispness, owner 2026-10-16): lists icons where a half-unit shift of the whole icon raises K by > 15% without leaving the drawing area or moving the box off centre. Summary: the set's distribution.",
  run(icons, ctx) {
    const ms = measureSet(icons, ctx), out = [], rows = [];
    for (const m of ms.values()) {
      const icon = ctx.byName.get(m.name), now = crispness(icon);
      if (!now) continue;
      rows.push({ name: m.name, K: now.K, ink: now.ink });
      const off = [m.boxCentre[0] - 8, m.boxCentre[1] - 8];
      let best = null;
      for (const dx of [-0.5, 0, 0.5]) for (const dy of [-0.5, 0, 0.5]) {
        if (!dx && !dy) continue;
        const nb = [m.box[0] + dx, m.box[1] + dy, m.box[2] + dx, m.box[3] + dy];
        if (nb[0] < 0.9 || nb[1] < 0.9 || nb[2] > 15.1 || nb[3] > 15.1) continue;
        const no = [off[0] + dx, off[1] + dy];
        if ([0, 1].some(k => Math.abs(no[k]) > Math.max(Math.abs(off[k]), 0.25) + 1e-6)) continue;
        const s = crispness(icon, dx, dy);
        if (s && (!best || s.K > best.K)) best = { dx, dy, K: s.K };
      }
      if (best && best.K > now.K * (1 + GAIN)) out.push(finding({
        icon, check: "pixels.crisp", severity: "info",
        message: `free crispness: shifting the whole icon ${best.dx ? `x ${best.dx > 0 ? "+" : ""}${best.dx}` : ""}${best.dx && best.dy ? ", " : ""}${best.dy ? `y ${best.dy > 0 ? "+" : ""}${best.dy}` : ""} raises 1× K ${r2(now.K)} → ${r2(best.K)} (+${Math.round((best.K / now.K - 1) * 100)}%) and keeps the box ${Math.hypot(off[0] + best.dx, off[1] + best.dy) < Math.hypot(...off) - 1e-6 ? "closer to" : "as close to"} 8,8`,
        value: r2(now.K, 3), expected: r2(best.K, 3), fix: `translate every element by ${best.dx}, ${best.dy} (only if balance and family placement allow it)`,
        data: { dx: best.dx, dy: best.dy, boxOffset: off.map(v => r2(v, 3)) },
      }));
    }
    last = rows;
    return out;
  },
  summarize() {
    if (!last) return "";
    const K = last.map(r => r.K), worst = [...last].filter(r => r.ink >= 8).sort((a, b) => a.K - b.K).slice(0, 15);
    const bins = [[0, 0.6], [0.6, 0.7], [0.7, 0.8], [0.8, 0.85], [0.85, 0.9], [0.9, 1.01]];
    return [`**1× K over axis strokes** (${last.length} icons with axis runs ≥ 1): p10 ${r2(pct(K, 0.1))}, median ${r2(pct(K, 0.5))}, p90 ${r2(pct(K, 0.9))}. Reference: 0.90 all on x.5, 0.56 all on whole pixels.`, "",
      "| K | icons |", "|---|---|", ...bins.map(([a, b]) => `| ${a}–${b > 1 ? 1 : b} | ${K.filter(k => k >= a && k < b).length} |`), "",
      "Least crisp (≥ 8 px of axis ink): " + worst.map(r => `${r.name} ${r2(r.K)}`).join(", ") + "."].join("\n");
  },
};
