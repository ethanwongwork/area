// density.ink: grey value and local darkness within the optical class (research C.3).
//   D = ink / hull (density), G = ink / 256 (grey value of the 16 box), both on the outline at 1.125; modified z of
//   D and of ln G within the class (MAD floor 3% of the median).
//   Local: the ink blurred with σ 1.25 (the squint); its peak and 95th percentile (over pixels with ink nearby),
//   both ÷ the peak of one straight stroke (1.0 = a lone line; research C.3).
//   warn  heavy: z(ln G) > 3.5 and z(D) > 2.5 (more ink and denser than the class)
//   warn  dark clot: z(peak) > 3.5 against the class, the peak not on a filled mark (a dot or solid drawn as such
//         is identity, not a clot: those are info)
//   info  light: z(ln G) < −3.5 (sparse for the class); heavy on one measure only
import { finding } from "../core.mjs";
import { measureSet, groups, robust, blurred, strokePeak, solidRaster, at, pct, r2 } from "./_optical.mjs";

const SIGMA = 1.25, FLOOR = 0.03;
const zf = (st, x) => st.mad >= FLOOR * Math.abs(st.med) ? st.z(x) : 0.6745 * (x - st.med) / (FLOOR * Math.abs(st.med) || 1e-9);

function local(icon, ctx) {
  const b = blurred(icon, ctx, SIGMA), p0 = strokePeak(SIGMA);
  let peak = 0, pi = 0; const vals = [];
  for (let m = 0; m < b.data.length; m++) { const v = b.data[m]; if (v > 0.05) vals.push(v); if (v > peak) { peak = v; pi = m; } }
  const x = (pi % b.w + 0.5) / b.scale, y = (Math.floor(pi / b.w) + 0.5) / b.scale;
  return { peak: peak / p0, p95: pct(vals, 0.95) / p0, at: [x, y] };
}

let last = null;
export default {
  id: "density.ink",
  title: "Grey value and dark clots",
  scope: "set",
  describe: "Ink ÷ hull and ink ÷ 256 within the optical class (modified z), and the local darkness of the squint (σ 1.25 blur peak and 95th percentile ÷ one straight stroke's peak). Warn: heavier and denser than the class, or a dark clot off any filled mark; info: the lightest icons, clots on filled marks.",
  run(icons, ctx) {
    const ms = measureSet(icons, ctx), out = [];
    const L = new Map(); for (const m of ms.values()) L.set(m.name, local(ctx.byName.get(m.name), ctx));
    last = { ms, L };
    for (const [g, list] of groups(ms)) {
      const sD = robust(list.map(m => m.area / m.hullArea)), sG = robust(list.map(m => Math.log(m.area / 256)));
      const sP = robust(list.map(m => L.get(m.name).peak)), s95 = robust(list.map(m => L.get(m.name).p95));
      for (const m of list) {
        const icon = ctx.byName.get(m.name), D = m.area / m.hullArea, G = m.area / 256, lc = L.get(m.name);
        const zD = zf(sD, D), zG = zf(sG, Math.log(G)), zP = zf(sP, lc.peak), z95 = zf(s95, lc.p95);
        const value = { grey: r2(G, 3), density: r2(D, 3), peak: r2(lc.peak), p95: r2(lc.p95), zGrey: r2(zG), zDensity: r2(zD), zPeak: r2(zP) };
        const expected = { grey: r2(Math.exp(sG.med), 3), density: r2(sD.med, 3), peak: r2(sP.med), class: g };
        if (zG > 3.5 || (zD > 3.5 && zG > 2.5)) {
          const heavy = zG > 3.5 && zD > 2.5;
          out.push(finding({ icon, check: "density.ink", severity: heavy ? "warn" : "info",
            message: `heavy for ${g}: grey ${r2(G, 3)} (median ${expected.grey}, z ${r2(zG, 1)}), ink/hull ${r2(D, 3)} (median ${expected.density}, z ${r2(zD, 1)})`,
            value, expected, fix: `remove ${r2((G - Math.exp(sG.med)) * 256, 1)} u² of ink (a part, a solid, or a line), or open the drawing`, data: { form: m.cls.form } }));
        } else if (zG < -3.5) {
          out.push(finding({ icon, check: "density.ink", severity: "info",
            message: `light for ${g}: grey ${r2(G, 3)} (median ${expected.grey}, z ${r2(zG, 1)})`, value, expected,
            fix: "check it in a strip beside its class; a sparse glyph may need its parts larger or a closed shape", data: { form: m.cls.form } }));
        }
        if (zP > 3.5 && lc.peak > 1.2) {
          const solid = solidRaster(icon), onSolid = solid && at(solid, lc.at[0], lc.at[1]) > 0.5;
          out.push(finding({ icon, check: "density.ink", severity: onSolid ? "info" : "warn",
            message: `dark ${onSolid ? "filled mark" : "clot"} at ${lc.at.map(v => r2(v, 1)).join(",")}: squint peak ${r2(lc.peak)}× a lone stroke (class median ${expected.peak}, z ${r2(zP, 1)}); p95 ${r2(lc.p95)} (z ${r2(z95, 1)})`,
            value, expected, where: { point: lc.at.map(v => r2(v, 2)) },
            fix: onSolid ? "a filled mark: keep if it is the icon's identity (a named dot role), else draw it as a line" : "open the junction (an optical break), thin or stop one of the strokes meeting there, or move a part one gap step away",
            data: { form: m.cls.form } }));
        }
      }
    }
    return out;
  },
  summarize() {
    if (!last) return "";
    const { ms, L } = last;
    const T = ["**By class** (outline at 1.125; peak and p95 are the σ 1.25 squint ÷ one straight stroke):", "", "| Group | n | grey (ink/256) | ink/hull | squint peak | p95 | grey p10–p90 |", "|---|---|---|---|---|---|---|"];
    for (const [g, list] of [...groups(ms)].sort()) {
      const G = list.map(m => m.area / 256);
      T.push(`| ${g} | ${list.length} | ${r2(robust(G).med, 3)} | ${r2(robust(list.map(m => m.area / m.hullArea)).med, 3)} | ${r2(robust(list.map(m => L.get(m.name).peak)).med)} | ${r2(robust(list.map(m => L.get(m.name).p95)).med)} | ${r2(pct(G, 0.1), 3)}–${r2(pct(G, 0.9), 3)} |`);
    }
    return T.join("\n");
  },
};
