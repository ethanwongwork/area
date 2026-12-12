// parts.arrowheads: one arrowhead system (construction-system.md, Arrows and Shared parts → marks). A head is two
// straight arms with free ends meeting where a third stroke (the shaft, straight or curved) leaves along their
// bisector. Measured: leg (each arm's larger axis extent, as the docs count heads: 5 for M3 7 L8 2), arm length,
// opening angle, symmetry about the arriving stroke (tangent, and chord one arm back on a curve), shaft : leg.
//   warn  leg not on the head ladder (5, 3.5, 3, 2.5, 2 documented + legs used by ≥ 3 icons), unless the head is a
//         turned copy (axis arms whose length / √2 is on the ladder within the lattice's 0.05)
//   warn  opening not 90° (> 0.5° off), arms unequal (> 0.02), straight shaft off the bisector (> 0.5°)
//   warn  two heads in one icon of different arm length (> 0.1 after lattice rounding): the same arrow is one head
//   info  curved shafts' skew (reset's corner head is the recorded model), shaft shorter than 2.5 × leg
import { finding, round, median } from "../core.mjs";
import { marks, fmt, pt, groupBy } from "./_parts-lib.mjs";

const ID = "parts.arrowheads";
const DOC_LEGS = [5, 3.5, 3, 2.5, 2, 1.5];
const memo = new WeakMap();
function heads(icons) {
  if (memo.has(icons)) return memo.get(icons);
  const all = icons.flatMap(icon => marks(icon).filter(m => m.kind === "arrowhead").map(m => ({ ...m, icon: icon.name })));
  const byLeg = [...groupBy(all, h => round(h.leg, 3))].map(([v, l]) => ({ value: Number(v), icons: [...new Set(l.map(h => h.icon))], members: l })).sort((a, b) => b.icons.length - a.icons.length);
  const ladder = [...new Set([...DOC_LEGS, ...byLeg.filter(z => z.icons.length >= 3).map(z => z.value)])].sort((a, b) => b - a);
  const res = { all, byLeg, ladder };
  memo.set(icons, res);
  return res;
}
const nearestOf = (v, ladder) => ladder.reduce((b, s) => b === null || Math.abs(s - v) < Math.abs(b - v) ? s : b, null);

export default {
  id: ID,
  title: "Arrowheads: one head system",
  scope: "set",
  describe: "Every arrowhead found by geometry (two free arms meeting where a shaft leaves along their bisector): leg on the "
    + "head ladder, 90° opening, equal arms, balanced about the arriving stroke, one head per icon, shaft ≥ 2.5 × leg.",
  run(icons) {
    const { all, ladder } = heads(icons), out = [];
    for (const h of all) {
      const legs = [Math.max(Math.abs(h.ends[0][0] - h.apex[0]), Math.abs(h.ends[0][1] - h.apex[1])), Math.max(Math.abs(h.ends[1][0] - h.apex[0]), Math.abs(h.ends[1][1] - h.apex[1]))];
      const arm = (h.arms[0] + h.arms[1]) / 2, near = nearestOf(h.leg, ladder);
      const turned = h.axisArms ? nearestOf(arm / Math.SQRT2, ladder) : null;
      const desc = `head at ${pt(h.apex)} (arms ${fmt(h.arms[0])} / ${fmt(h.arms[1])}, ${h.axisArms ? "axis" : h.diagArms ? "diagonal" : "free"} arms, leg ${fmt(h.leg)})`;
      if (Math.abs(h.leg - near) > 0.005) {
        if (turned !== null && Math.abs(arm / Math.SQRT2 - turned) <= 0.06) out.push(finding({ icon: h.icon, check: ID, severity: "info",
          message: `${desc} is the ${turned} head turned 45° (arm ${fmt(arm)} for ${fmt(turned * Math.SQRT2)}, lattice-rounded)`, value: round(h.leg, 3), where: h.where }));
        else {
          // the fix names a documented size; a size only the data uses (1.5) is named as such, never offered as the fix
          const doc = nearestOf(h.leg, DOC_LEGS), extra = ladder.filter(v => !DOC_LEGS.includes(v));
          out.push(finding({ icon: h.icon, check: ID, severity: "warn",
            message: `${desc}: leg ${fmt(h.leg)} is not one of the documented head sizes (${DOC_LEGS.join(", ")})${extra.length ? `; also in use, undocumented: ${extra.join(", ")}` : ""}`, value: round(h.leg, 3), expected: doc, where: h.where,
            fix: `redraw the head with ${doc} legs (arms ${fmt(doc * (h.axisArms ? 1 : Math.SQRT2))}) on the 45° lattice about ${pt(h.apex)}; never shrink a head to fit, move or resize the body${Math.abs(near - doc) > 1e-6 ? ` (the nearest size in use is ${near}, which no doc records)` : ""}` }));
        }
      }
      if (Math.abs(h.opening - 90) > 0.5) out.push(finding({ icon: h.icon, check: ID, severity: "warn",
        message: `${desc} opens ${fmt(h.opening, 2)}°, not 90°`, value: round(h.opening, 2), expected: 90, where: h.where, fix: `put both arms on the 45° lattice from ${pt(h.apex)} (90° head)` }));
      if (Math.abs(h.arms[0] - h.arms[1]) > 0.02 || Math.abs(legs[0] - legs[1]) > 0.02) out.push(finding({ icon: h.icon, check: ID, severity: "warn",
        message: `${desc}: unequal arms`, value: h.arms.map(v => round(v, 3)), expected: [Math.max(...h.arms), Math.max(...h.arms)], where: h.where, fix: `make both arms ${fmt(Math.max(...h.arms))} long` }));
      if (!h.curved && Math.abs(h.skew) > 0.5) out.push(finding({ icon: h.icon, check: ID, severity: "warn",
        message: `${desc}: the shaft arrives ${fmt(Math.abs(h.skew) / 2, 2)}° off the arms' bisector, so one barb crowds it`, value: round(h.skew, 2), expected: 0, where: h.where,
        fix: `turn the head so its bisector runs along the shaft` }));
      if (h.curved && !h.axisArms && Math.abs(h.chordSkew) > 5) out.push(finding({ icon: h.icon, check: ID, severity: "warn",
        message: `${desc}: the curved shaft's chord one arm back sits ${fmt(Math.abs(h.chordSkew) / 2, 1)}° off the bisector (tangent ${fmt(Math.abs(h.skew) / 2, 1)}°)`, value: round(h.chordSkew, 2), expected: 0, where: h.where,
        fix: `move the head along the curve until the arc's tangent bisects the barbs, or use reset's corner head` }));
      else if (h.curved && Math.abs(h.skew) > 0.5) out.push(finding({ icon: h.icon, check: ID, severity: "info",
        message: `${desc}: corner head on a curve, tangent ${fmt(h.skew, 1)}° and chord ${fmt(h.chordSkew, 1)}° off balance (reset's recorded model)`, value: round(h.skew, 2), where: h.where }));
      if (!h.curved && h.shaft.length < 2.5 * h.leg) out.push(finding({ icon: h.icon, check: ID, severity: "info",
        message: `${desc}: shaft ${fmt(h.shaft.length, 2)} is ${fmt(h.shaft.length / h.leg, 2)} × the leg (a visible shaft is about 2.5 × its head)`, value: round(h.shaft.length / h.leg, 3), expected: 2.5, where: h.where }));
    }
    // one head per icon: arms equal after lattice rounding (a turned head may be 7 for 7.07)
    for (const [icon, hs] of groupBy(all, h => h.icon)) {
      if (hs.length < 2) continue;
      const arms = hs.map(h => (h.arms[0] + h.arms[1]) / 2), main = median(arms);
      const ref = hs.reduce((b, h) => !b || Math.abs((h.arms[0] + h.arms[1]) / 2 - main) < Math.abs((b.arms[0] + b.arms[1]) / 2 - main) ? h : b, null);
      for (const h of hs) {
        const a = (h.arms[0] + h.arms[1]) / 2, ra = (ref.arms[0] + ref.arms[1]) / 2;
        if (Math.abs(a - ra) <= 0.1) continue;
        out.push(finding({ icon, check: ID, severity: "warn",
          message: `two heads in one icon differ: arms ${fmt(a)} at ${pt(h.apex)} against ${fmt(ra)} at ${pt(ref.apex)}`, value: round(a, 3), expected: round(ra, 3), where: h.where,
          fix: `draw both as ${ref.icon}'s head at ${pt(ref.apex)}: arms ${fmt(ra)} long, turned into place (a turned head rounds its arms to the 45° lattice)` }));
      }
    }
    return out;
  },
  summarize(findings, ctx) {
    const { all, byLeg, ladder } = heads(ctx.icons);
    const lines = [`**Heads** ${all.length} in ${new Set(all.map(h => h.icon)).size} icons; ladder (legs) ${ladder.join(", ")}.`, "", "| Leg | Heads | Icons | Arms | Examples |", "|---|---|---|---|---|"];
    for (const z of byLeg) lines.push(`| ${fmt(z.value)} | ${z.members.length} | ${z.icons.length} | ${[...new Set(z.members.map(h => (h.axisArms ? "axis " : h.diagArms ? "diag " : "free ") + fmt(h.arms[0])))].join(", ")} | ${z.icons.slice(0, 6).join(", ")} |`);
    const openings = groupBy(all, h => fmt(h.opening, 1)), ratios = all.filter(h => !h.curved).map(h => h.shaft.length / h.leg);
    lines.push("", `Openings: ${[...openings].map(([k, v]) => `${k}° × ${v.length}`).join(", ")}. Shaft : leg (straight) median ${fmt(median(ratios), 2)}, min ${fmt(Math.min(...ratios), 2)}; ${ratios.filter(r => r < 2.5).length} under 2.5. Curved shafts: ${all.filter(h => h.curved).length}.`);
    return lines.join("\n");
  },
};
