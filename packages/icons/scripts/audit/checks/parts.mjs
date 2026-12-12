// parts.identity: recurring parts are identical wherever they recur (construction-system.md, Shared parts; owner
// note: a note on one icon applies to every icon sharing the shape). Parts are found by geometry, not names:
//   - auto: every stroked subpath of two or more segments that fits a 10 × 10 box gets a signature (segment types,
//     lengths, arc radii and sweeps, turns to 5°; translation, rotation, mirror and direction normalised). A
//     signature shared by ≥ 4 icons is a part. Sizes used by ≥ 3 icons are its steps; any other size within
//     0.02–0.6 of a step (and ≤ 15% of its largest dimension) is a near miss (warn). A uniform scale ≥ 10% from 1
//     is a deliberate scaled copy (info, with the factor); a part with three or more scale factors warns once.
//   - marks: + × ✓ and chevrons against their documented ladders (marks rule) plus data steps (warn off-ladder).
//   - the off slash: any long falling diagonal that is not exactly M2 2L14 14 (warn).
//   - magnifier: ring + radial 45° handle, clustered by ring radius, gap and handle length (warn near misses).
import { finding, round } from "../core.mjs";
import { analyse, describe, MARK_LADDER, STEP_ICONS } from "./_parts-catalogue.mjs";
import { fmt, pt } from "./_parts-lib.mjs";

const ID = "parts.identity";
const diffText = (a, b) => a.map((v, i) => Math.abs(v - b[i]) > 0.005 ? `${fmt(v)}→${fmt(b[i])}` : null).filter(Boolean).join(", ");

export default {
  id: ID,
  title: "Part identity by geometry",
  scope: "set",
  describe: "Recurring parts found by geometry (subpath signatures normalised for position, turn, mirror and direction, "
    + "clustered when ≥ 4 icons share one), plus the + × ✓ chevron ladders, the off slash and the magnifier. Near misses "
    + "to a part's step (0.02–0.6 and ≤ 15%) warn with the exact difference; uniform scaled copies are info with the factor.",
  run(icons) {
    const { auto, marks: M, slash, magnifier } = analyse(icons);
    const out = [];
    for (const part of auto) {
      for (const dv of part.deviants) for (const r of dv.size.recs) out.push(finding({
        icon: r.icon, check: ID, severity: "warn",
        message: `part "${part.name}" (${part.n} icons): this copy differs by ${fmt(dv.c.d)} (${diffText(dv.c.dims, dv.step.dims)}); the step is ${describe(part.key, dv.step.dims)}, used by ${dv.step.icons.length} icons (${dv.step.icons.slice(0, 4).join(", ")}${dv.step.icons.length > 4 ? "…" : ""})`,
        value: dv.c.dims.map(v => round(v, 3)), expected: dv.step.dims.map(v => round(v, 3)),
        where: { element: r.ei, subpath: r.si, point: r.start },
        fix: `redraw element ${r.ei} subpath ${r.si} as ${dv.step.icons[0]}'s copy (${describe(part.key, dv.step.dims)}), moved, turned or mirrored into place`,
        data: { part: part.key, deviation: round(dv.c.d, 4) },
      }));
      // scaled copies are deliberate (info) unless the part already holds three or more scale factors (warn each)
      const factors = [...new Set(part.scaled.map(s => round(s.factor, 2)))].sort((a, b) => a - b);
      const many = factors.length >= 3;
      for (const sc of part.scaled) for (const r of sc.size.recs) out.push(finding({
        icon: r.icon, check: ID, severity: many ? "warn" : "info",
        message: `part "${part.name}": a ×${fmt(sc.factor, 3)} scaled copy of ${sc.step.icons[0]}'s (${describe(part.key, sc.step.dims)})${many ? `; the part appears at ${factors.length} scale factors (${factors.join(", ")}) besides its ${part.canonical.icons.length} full-size copies` : ""}`,
        value: round(sc.factor, 4), where: { element: r.ei, subpath: r.si, point: r.start }, data: { part: part.key, factor: round(sc.factor, 4), factors },
        fix: many ? `draw it at full size (${part.canonical.icons[0]}'s) or at one shared smaller size; the set should hold few sizes per part` : null,
      }));
    }
    for (const part of M.parts) for (const dv of part.deviants) for (const m of dv.size.members) {
      out.push(finding({
        icon: m.icon, check: ID, severity: part.kind === "chevron" ? "info" : "warn",
        message: `${part.name} is ${fmt(m.size)}, not one of the mark sizes (${part.steps.join(", ")}); nearest ${dv.nearest}`,
        value: round(m.size, 3), expected: dv.nearest, where: m.where,
        fix: `redraw the ${m.kind} at ${dv.nearest} (or the next size down where it does not fit), centred where this one is (${pt(m.centre)})`,
        data: { kind: m.kind },
      }));
    }
    // a check is 1 : 2 (construction-system.md, check: 45° arms in a 1:2 ratio)
    for (const m of M.all.filter(m => m.kind === "check" && Math.abs(m.legs[0] / m.legs[1] - 0.5) > 0.01)) out.push(finding({
      icon: m.icon, check: ID, severity: "warn",
      message: `✓ legs ${fmt(m.legs[0])} / ${fmt(m.legs[1])} are not 1 : 2`, value: m.legs.map(v => round(v, 3)), expected: [m.legs[1] / 2, m.legs[1]],
      where: m.where, fix: `short leg ${fmt(m.legs[1] / 2)} for the ${fmt(m.legs[1])} leg (or the ladder's ${fmt(m.legs[0])} / ${fmt(m.legs[0] * 2)})`,
    }));
    for (const m of M.all.filter(m => m.kind === "chevron" && (Math.abs(m.arms[0] - m.arms[1]) > 0.02 || Math.abs(m.opening - 90) > 0.5) && Math.abs(m.opening - 90) < 15)) out.push(finding({
      icon: m.icon, check: ID, severity: "warn",
      message: `chevron arms ${fmt(m.arms[0])} / ${fmt(m.arms[1])} at ${fmt(m.opening, 1)}°: a chevron is two equal arms at 90°`,
      value: [round(m.arms[0], 3), round(m.arms[1], 3), round(m.opening, 2)], expected: [Math.max(...m.arms), Math.max(...m.arms), 90], where: m.where,
      fix: `make both arms ${fmt(Math.max(m.leg, 0))} legs on the 45° lattice about the apex ${pt(m.apex)}`,
    }));
    for (const d of slash.deviants) out.push(finding({
      icon: d.icon, check: ID, severity: "warn",
      message: `a long falling diagonal ${pt(d.a)} → ${pt(d.b)} (${fmt(d.length, 2)} long) that is not the shared slash`,
      value: [d.a, d.b].map(p => p.map(v => round(v, 3))), expected: [[2, 2], [14, 14]], where: { element: d.ei, subpath: d.si, point: d.a },
      fix: `use the shared slash M2 2L14 14 (or declare data-off="own" if the owner recorded this form)`,
    }));
    const steps = magnifier.sizes.filter(z => z.icons.length >= STEP_ICONS);
    for (const z of magnifier.sizes) {
      if (steps.includes(z)) continue;
      const [r, g, h] = z.k.split("|").map(Number);
      const best = steps.map(st => { const [r2, g2, h2] = st.k.split("|").map(Number); return { st, d: Math.max(Math.abs(r - r2), Math.abs(g - g2), Math.abs(h - h2)), dr: Math.abs(r - r2) }; })
        .filter(b => b.dr < 1e-6 || b.dr / r <= 0.15).sort((a, b) => a.d - b.d)[0];
      if (!best || best.d < 0.02 || best.d > 0.6) continue;
      const [r2, g2, h2] = best.st.k.split("|");
      for (const m of z.members) out.push(finding({
        icon: m.icon, check: ID, severity: "warn",
        message: `magnifier ring r ${fmt(r)}, handle gap ${fmt(g)} and length ${fmt(h)}; ${best.st.icons.length} icons use r ${r2}, gap ${g2}, length ${h2} (${best.st.icons.slice(0, 3).join(", ")})`,
        value: [r, g, h], expected: [r2, g2, h2].map(Number), where: { element: m.ei, subpath: m.si, point: m.centre },
        fix: `copy ${best.st.icons[0]}'s lens and handle`,
      }));
    }
    return out;
  },
  summarize(findings, ctx) {
    const { auto, marks: M, slash, magnifier } = analyse(ctx.icons);
    const rows = [];
    const users = icons => icons.slice(0, 3).join(", ") + (icons.length > 3 ? "…" : "");
    for (const p of auto) rows.push([describe(p.key, p.canonical.dims), users(p.canonical.icons), p.n, p.steps.length, new Set(p.deviants.flatMap(d => d.size.icons)).size, new Set(p.scaled.flatMap(s => s.size.icons)).size]);
    for (const p of M.parts) rows.push([`${p.name}: steps ${p.steps.join(", ")}`, users(p.sizes[0]?.icons ?? []), p.n, p.steps.length, new Set(p.deviants.flatMap(d => d.size.icons)).size, 0]);
    rows.push([`${slash.name}: ${slash.canonical}`, users([...new Set(slash.members.map(m => m.icon))]), new Set(slash.members.map(m => m.icon)).size, 1, new Set(slash.deviants.map(d => d.icon)).size, 0]);
    if (magnifier.sizes[0]) rows.push([`magnifier: ring r, handle gap, handle length ${magnifier.sizes[0].k.replace(/\|/g, ", ")}`, users(magnifier.sizes[0].icons), magnifier.n, magnifier.sizes.filter(z => z.icons.length >= STEP_ICONS).length, new Set(findings.filter(f => f.message.startsWith("magnifier")).map(f => f.icon)).size, 0]);
    rows.sort((a, b) => b[2] - a[2]);
    const md = ["**Parts catalogue** (auto clusters by signature, mark ladders, slash, magnifier). Canonical = the most used size; steps = sizes used by ≥ 3 icons.", "",
      "| Part (canonical geometry) | Canonical users | Icons | Steps | Deviant icons | Scaled-copy icons |", "|---|---|---|---|---|---|"];
    for (const r of rows) md.push(`| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} | ${r[4]} | ${r[5]} |`);
    md.push("", "Mark sizes: " + M.parts.map(p => `${p.name}: ${p.sizes.map(z => `${fmt(z.value)}×${z.icons.length}`).join(" ")}`).join("; ") + ".");
    return md.join("\n");
  },
};
