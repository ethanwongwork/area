// size.box: the ink box against the keyline, within the icon's optical class.
// reach = max(w / Kw, h / Kh), the share of the keyline the box fills on its fullest axis (construction-system
// "Keylines": a keyline is a size to reach). Compared within the class (keyline × form, _optical.mjs) by modified z,
// with a MAD floor of 1/8 unit so a class drawn to one value (rings at r 6) still has a scale.
//   warn  beyond the documented keyline (+0.25, the lint's gate), or z < −3.5 with the long side > 1 unit short of
//         the keyline and > 0.5 under the class median (under-fill)
//   info  2.5 < |z| ≤ 3.5; under-fill within a unit of the keyline; overfill against the class (a keyline is a size
//         to reach, so a box larger than its class but inside the keyline is never a fault)
import { finding } from "../core.mjs";
import { measureSet, groups, robust, keylineOf, classTable, pct, r2 } from "./_optical.mjs";

const OVER = 0.25;

export default {
  id: "size.box",
  title: "Ink box against the keyline, by optical class",
  scope: "set",
  describe: "Ink box (outline at 1.125) against the declared keyline: the reach max(w/Kw, h/Kh) compared within the icon's optical class (keyline × form: ring, closed, rows, pointed, cluster, line) by modified z. Warn beyond the keyline, or at z < −3.5 when the long side is more than 1 unit short of the keyline and 0.5 under the class; info at 2.5–3.5 and for overfill inside the keyline.",
  run(icons, ctx) {
    const ms = measureSet(icons, ctx), out = [];
    for (const [g, list] of groups(ms)) {
      const reach = m => { const [Kw, Kh] = keylineOf(ctx.byName.get(m.name)); return Math.max(m.bw / Kw, m.bh / Kh); };
      const vals = list.map(reach), st = robust(vals);
      const [Kw0, Kh0] = keylineOf(ctx.byName.get(list[0].name)), floor = 0.125 / Math.max(Kw0, Kh0);
      const z = x => st.mad >= floor ? st.z(x) : 0.6745 * (x - st.med) / floor;
      for (const m of list) {
        const icon = ctx.byName.get(m.name), [Kw, Kh] = keylineOf(icon), R = reach(m), zz = z(R);
        const longK = m.bw / Kw >= m.bh / Kh ? Kw : Kh, long = longK === Kw ? m.bw : m.bh, axis = longK === Kw ? "wide" : "tall";
        const short = longK - long, target = st.med * longK;
        const base = { icon, check: "size.box", value: { w: r2(m.bw, 3), h: r2(m.bh, 3), reach: r2(R, 3), z: r2(zz) }, expected: { keyline: [Kw, Kh], classMedianLong: r2(target), class: g }, data: { form: m.cls.form, why: m.cls.why } };
        if (m.bw > Kw + OVER || m.bh > Kh + OVER) {
          out.push(finding({ ...base, severity: "warn", message: `ink box ${r2(m.bw)} × ${r2(m.bh)} beyond the ${Kw} × ${Kh} keyline (+${OVER} allowed)`, fix: `shrink the long side to ${longK + OVER} or less, or declare the keyline it fits` }));
          continue;
        }
        if (Math.abs(zz) <= 2.5) continue;
        const scale = target / long, under = zz < 0;
        const msg = `ink box ${r2(m.bw)} × ${r2(m.bh)}: ${r2(long)} ${axis} in a ${longK} keyline; class ${g} median ${r2(target)} (z ${r2(zz, 1)})`;
        const fix = under
          ? `scale ${r2(scale)} about 8,8, or extend the ${axis === "wide" ? "width" : "height"} by ${r2(target - long)} (toward ${r2(target)})`
          : `bring the ${axis === "wide" ? "width" : "height"} in by ${r2(long - target)} (scale ${r2(scale)} about 8,8), or check the class`;
        const warn = under && zz < -3.5 && short > 1 && target - long > 0.5;   // reaching the keyline is never a fault
        out.push(finding({ ...base, severity: warn ? "warn" : "info", message: msg + (under && short <= 1 ? ", within a unit of the keyline" : ""), fix }));
      }
    }
    return out;
  },
  summarize(findings, ctx) {
    const ms = measureSet(ctx.icons, ctx), lines = ["**Classes** (outline at 1.125; a class under 12 icons is compared with its keyline group):", "", classTable(ms), "", "**Ink box by class** (w × h median, p10–p90 of the long side):", "", "| Group | n | w | h | long p10–p90 | reach median |", "|---|---|---|---|---|---|"];
    for (const [g, list] of [...groups(ms)].sort()) {
      const longs = list.map(m => Math.max(m.bw, m.bh));
      const reach = list.map(m => { const [Kw, Kh] = keylineOf(ctx.byName.get(m.name)); return Math.max(m.bw / Kw, m.bh / Kh); });
      lines.push(`| ${g} | ${list.length} | ${r2(robust(list.map(m => m.bw)).med)} | ${r2(robust(list.map(m => m.bh)).med)} | ${r2(pct(longs, 0.1))}–${r2(pct(longs, 0.9))} | ${r2(robust(reach).med, 3)} |`);
    }
    return lines.join("\n");
  },
};
