// size.apparent: how large an icon reads, within its optical class.
// Two estimates (research C.1):
//   S_hull = √(convex hull area of the ink)            the lint's --audit measure; fooled by thin hulls (a minus)
//   S_perc = √(area of the ink dilated by 2 units)     the squint silhouette: every stroke grown by 2, holes and
//                                                       concavities under 4 wide filled, so a line glyph's size is
//                                                       its extent with a halo, not its sliver of hull
// Choice, from the set (summarize prints it): over the approved large classes (n ≥ 20, pointed left out: triangles
// read small by nature) the spread of class medians ÷ the within-class SD is a near tie (2026-11-26: √hull 1.39,
// dilated-by-2 1.42, gyration 1.45, dilated-by-1 1.49), so agreement alone cannot separate them. S_perc (dilated by
// 2) is used because it ties on agreement and, unlike √hull, does not collapse for thin shapes (a 12.6-long minus has
// √hull 3.9 against a class median 11; S_perc 8.8 against 13.8). √hull is kept as the second opinion: a warn needs both.
//   warn  |z(S_perc)| > 3.5 and S_hull agrees (same sign, |z| > 2.5)
//   info  either alone beyond 3.5
// Set level: class medians against each other, circle : square (ink width and hull area) and pointed : square.
import { finding, median } from "../core.mjs";
import { measureSet, groups, robust, pct, r2 } from "./_optical.mjs";

export const MEASURES = {
  hull: m => Math.sqrt(m.hullArea),
  dil1: m => Math.sqrt(m.dil1),
  dil2: m => Math.sqrt(m.dil2),
  gyration: m => 2 * m.gyration,
};
const PICK = "dil2";
// MAD floor: 2% of the class median, so |z| 3.5 is never under about 10% (the research's 7–8% S tolerance, C.1):
// a class drawn to one size (rings at r 6) would otherwise flag every small difference.
const FLOOR = 0.02;
const floorZ = (st, x, floor) => st.mad >= floor ? st.z(x) : 0.6745 * (x - st.med) / floor;

/** For each measure: spread of class medians over the large classes ÷ the median within-class robust SD. */
export function compareMeasures(ms) {
  const big = [...groups(ms)].filter(([k, l]) => l.length >= 20 && !k.endsWith("/pointed"));
  return Object.entries(MEASURES).map(([name, f]) => {
    const stats = big.map(([k, l]) => ({ k, ...robust(l.map(f)) }));
    const meds = stats.map(s => s.med), sd = median(stats.map(s => 1.4826 * s.mad).filter(x => x > 0));
    return { name, between: Math.max(...meds) - Math.min(...meds), within: sd, ratio: (Math.max(...meds) - Math.min(...meds)) / sd, medians: Object.fromEntries(stats.map(s => [s.k, r2(s.med)])) };
  });
}

export default {
  id: "size.apparent",
  title: "Apparent size by optical class",
  scope: "set",
  describe: "Apparent size within the icon's optical class: S_perc = √(ink dilated by 2 units), a silhouette estimate not fooled by thin hulls, chosen on the set (the measure under which the approved large classes agree best), with √hull beside it. Warn when |z(S_perc)| > 3.5 and √hull agrees; info when one alone is beyond 3.5. Summary: class medians, circle : square and pointed : square.",
  run(icons, ctx) {
    const ms = measureSet(icons, ctx), out = [];
    for (const [g, list] of groups(ms)) {
      const sp = robust(list.map(MEASURES[PICK])), sh = robust(list.map(MEASURES.hull));
      for (const m of list) {
        const P = MEASURES[PICK](m), H = MEASURES.hull(m);
        const zp = floorZ(sp, P, FLOOR * sp.med), zh = floorZ(sh, H, FLOOR * sh.med);
        const both = Math.abs(zp) > 3.5 && Math.sign(zh) === Math.sign(zp) && Math.abs(zh) > 2.5;
        if (!both && Math.abs(zp) <= 3.5 && Math.abs(zh) <= 3.5) continue;
        const small = (Math.abs(zp) > 3.5 ? zp : zh) < 0;
        const scale = sh.med / H;   // linear scale about 8,8 that brings √hull to the class median
        out.push(finding({
          icon: m.name, check: "size.apparent", severity: both ? "warn" : "info",
          message: `reads ${small ? "small" : "large"} for ${g}: S_perc ${r2(P)} (median ${r2(sp.med)}, z ${r2(zp, 1)}), √hull ${r2(H)} (median ${r2(sh.med)}, z ${r2(zh, 1)})${both ? "" : `; only ${Math.abs(zp) > 3.5 ? "S_perc" : "√hull"} is beyond 3.5`}`,
          value: { perc: r2(P, 3), hull: r2(H, 3), zPerc: r2(zp), zHull: r2(zh), box: [r2(m.bw), r2(m.bh)] },
          expected: { perc: r2(sp.med, 3), hull: r2(sh.med, 3), class: g },
          fix: small ? `scale ${r2(scale)} about 8,8 (to the class median hull) or grow the body; hull is ${Math.round(m.shape * 100)}% of the ${r2(m.bw)} × ${r2(m.bh)} box` : `scale ${r2(scale)} about 8,8, or thin what fills the silhouette`,
          data: { form: m.cls.form, why: m.cls.why },
        }));
      }
    }
    return out;
  },
  summarize(findings, ctx) {
    const ms = measureSet(ctx.icons, ctx), L = [];
    const cmp = compareMeasures(ms);
    L.push("**Choosing the perceptual size** (large classes, n ≥ 20, pointed left out): spread of class medians ÷ median within-class robust SD (lower = the classes the owner judged one size agree better).", "", "| Measure | between-class spread | within-class SD | ratio |", "|---|---|---|---|");
    for (const c of cmp) L.push(`| ${c.name}${c.name === PICK ? " (used)" : ""} | ${r2(c.between)} | ${r2(c.within)} | ${r2(c.ratio)} |`);
    L.push("", "**Class medians** (outline at 1.125):", "", "| Group | n | S_perc | √hull | hull/box | mass (u²) | p10–p90 S_perc |", "|---|---|---|---|---|---|---|");
    const G = [...groups(ms)].sort();
    for (const [g, list] of G) L.push(`| ${g} | ${list.length} | ${r2(robust(list.map(MEASURES[PICK])).med)} | ${r2(robust(list.map(MEASURES.hull)).med)} | ${r2(robust(list.map(m => m.shape)).med)} | ${r2(robust(list.map(m => m.area)).med, 1)} | ${r2(pct(list.map(MEASURES[PICK]), 0.1))}–${r2(pct(list.map(MEASURES[PICK]), 0.9))} |`);
    // circle : square, from the real set
    const all = [...ms.values()];
    const rings = all.filter(m => m.cls.key === "circle/ring"), frames = all.filter(m => m.cls.key === "square/closed" && m.shape >= 0.9);
    const sqAll = all.filter(m => m.cls.key === "square/closed");
    const ratio = (a, b, f) => r2(median(a.map(f)) / median(b.map(f)), 3);
    L.push("", "**Circle : square** (research found 1.082 width, 0.94 hull area from the primitives):", "",
      `- rings (circle/ring, n ${rings.length}) : rectangular square frames (square/closed with hull ≥ 90% of the box, n ${frames.length}): ink width ${ratio(rings, frames, m => m.bw)}, hull area ${ratio(rings, frames, m => m.hullArea)}, S_perc ${ratio(rings, frames, MEASURES[PICK])}`,
      `- rings : all square/closed (n ${sqAll.length}): ink width ${ratio(rings, sqAll, m => m.bw)}, hull area ${ratio(rings, sqAll, m => m.hullArea)}, S_perc ${ratio(rings, sqAll, MEASURES[PICK])}`,
      `- frame widths: median ${r2(median(frames.map(m => m.bw)))} (12.12 frames ${frames.filter(m => Math.abs(m.bw - 12.125) < 0.05).length}, 13.12 frames ${frames.filter(m => Math.abs(m.bw - 13.125) < 0.05).length}); ring widths median ${r2(median(rings.map(m => m.bw)))}`);
    const pointed = all.filter(m => m.cls.form === "pointed");
    if (pointed.length) L.push(`- pointed (n ${pointed.length}) : square/closed: ink box long side ${ratio(pointed, sqAll, m => Math.max(m.bw, m.bh))}, hull area ${ratio(pointed, sqAll, m => m.hullArea)}, S_perc ${ratio(pointed, sqAll, MEASURES[PICK])} (overshoot: a pointed shape needs a longer box to read as large)`);
    return L.join("\n");
  },
};
