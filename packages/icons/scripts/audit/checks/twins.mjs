// twins: repeated geometry (core markTwins). An element that repeats another's outline (a line copy and a fill copy,
// a mask over a stroke) should repeat it exactly; one that runs 0.01–0.1 off the other's centre-line is a copy that
// misses (warn: the filled variant draws the two edges apart). Exact twins are info, one per icon, so checks and
// readers know which elements are one shape (the runner counts a finding repeated on twins once).
import { finding, round, TWIN, NEAR_TWIN } from "../core.mjs";

const label = el => `element ${el.index} (${el.tag}${el.role ? ` ${el.role}` : ""})`;

export default {
  id: "twins",
  title: "Twins: repeated outlines that miss",
  scope: "icon",
  describe: `Elements repeating another element's outline (same d, or centre-lines within ${TWIN}) are twins (info, one per icon); a repeat ${TWIN}–${NEAR_TWIN} off is a copy that misses (warn).`,
  run(icon) {
    const out = [], els = icon.elements;
    for (const el of els) if (el.nearTwinOf !== null) {
      const o = els[el.nearTwinOf];
      out.push(finding({ icon, check: "twins", severity: "warn",
        message: `${label(el)} repeats ${label(o)} but runs up to ${round(el.nearTwinDistance, 3)} off it`,
        value: round(el.nearTwinDistance, 4), expected: 0, where: { element: el.index, subpath: 0, segment: null, point: el.subpaths[0]?.start ?? null },
        fix: `copy element ${o.index}'s d exactly into element ${el.index} (or move both to the construction's geometry)`,
        data: { rule: "miss", of: o.index } }));
    }
    const pairs = els.filter(e => e.twinOf !== null);
    if (pairs.length) out.push(finding({ icon, check: "twins", severity: "info",
      message: `twins: ${pairs.map(e => `${label(e)} = ${label(els[e.twinOf])}${e.twinDistance ? ` (±${round(e.twinDistance, 4)})` : ""}`).join("; ")}`,
      value: pairs.length, data: { rule: "twin", pairs: pairs.map(e => [e.index, e.twinOf]) } }));
    return out;
  },
};
