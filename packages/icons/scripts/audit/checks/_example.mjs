// A template check (disabled: files starting with "_" are not loaded). Copy to checks/<id>.mjs.
// Contract: default-export { id, title, scope: 'icon' | 'set', describe, run, summarize? }.
//   scope 'icon': run(icon, ctx) is called once per icon; return a finding, an array of findings, or nothing.
//   scope 'set':  run(icons, ctx) is called once with every loaded icon.
//   ctx: { icons, byName, exceptions: { raw, get(check, icon) }, raster(icon, { scale, stroke, variant }) } (rasters cached).
//   summarize(findings, ctx) (optional) returns markdown appended to the check's section of summary.md.
import { finding, inkBox } from "../core.mjs";

export default {
  id: "example-ink-width",
  title: "Example: ink wider than the 16 box",
  scope: "icon",
  describe: "Shows the contract: rasterises the outline at the weight 1.125 and reports ink that leaves 0–16.",
  run(icon, ctx) {
    const box = inkBox(ctx.raster(icon, { stroke: 1.125 }));
    if (!box) return finding({ icon, check: this.id, severity: "error", message: "no ink" });
    if (box[0] < 0.01 || box[2] > icon.grid - 0.01)
      return finding({ icon, check: this.id, severity: "warn", message: `ink reaches the box edge (${box.map(v => v.toFixed(2)).join(", ")})`, value: box, expected: [0, 0, icon.grid, icon.grid] });
  },
};
