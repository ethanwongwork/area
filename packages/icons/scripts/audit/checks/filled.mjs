// The filled-variant audit (filled/analyse.mjs) as an audit check. It reads the BUILT SVGs (dist/svg/16), so it is
// opt-in: `npm run icons:audit -- --checks filled` (or --checks filled/<rule>) after `npm run build -w @area/icons`.
// FILLED_DIST=<dir> reads another build (a snapshot of dist/svg). Rules: filled/analyse.mjs's header; the report and
// sheets: filled/run.mjs.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { finding } from "../core.mjs";
import { analyse, DEFAULT_DIST } from "../filled/analyse.mjs";

export default {
  id: "filled", title: "Filled variants (built SVGs)", scope: "set", optIn: true,
  describe: "Measures each built filled SVG against its built outline and source roles: silhouette, lost and buried details, slivers and hairlines, knockout widths and ends, closed gaps, counters, negatives; family, modifier, part and slash consistency; weight and balance within its treatment class. Needs a build; not in the default run.",
  run(icons) {
    const dist = process.env.FILLED_DIST ?? DEFAULT_DIST;
    if (!existsSync(join(dist, "16"))) return [finding({ icon: null, check: "filled", severity: "warn", message: `no built SVGs in ${dist}: run npm run build -w @area/icons first`, data: { rule: "build" } })];
    return analyse({ dist, icons: icons.filter(i => i.kind === "source"), log: s => console.error(s) }).findings;
  },
  summarize(findings) {
    const by = {}; for (const f of findings) by[f.data?.rule] = (by[f.data?.rule] ?? 0) + 1;
    return `Rules: ${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(", ")}. Report, sheets and worklist: \`node packages/icons/scripts/audit/filled/run.mjs\` → docs/research/icon-audit-2026-11-26/filled/.`;
  },
};
