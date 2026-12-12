// Is every segment intentional (segments): tiny pieces, arcs the renderer rescales, elliptic arcs, arc flags.
// Rules (data.rule):
//   tiny         a line shorter than 0.5 (0.05–0.5; shorter is points' near-duplicate) or an arc sweeping 1–10°
//                (under 1° is arc-flags'), or a curve under 0.5, classed:
//                  fillet-stub (info)  tangent (< 1°) to both neighbours: a short straight between fillets or a
//                                      shallow fillet
//                  cut-end (info)      the first or last piece of an open subpath, tangent to its neighbour: a
//                                      straight run-out (cuts must end straight)
//                  rect-edge (info)    a <rect>'s straight between corner arcs
//                  part-piece (info)   a piece of a data-part (the fold's sliding pieces)
//                  filled-only (info)  a piece of a filled-only boundary (role fill, gap…), not stroked in the outline
//                  run-in (info)       an axis flat on the quarter grid between a 90° corner and a tangent arc: it widens
//                                      a round (file-pdf's D keeps its counter over the 1.5 floor)
//                  unexplained (warn)  anything else: a short piece between corners, a hook at an end
//   arc-scaled   an A whose written radius is under half its chord (SVG scales it up, F.6.6): error when the
//                growth (scaleUp) is over 0.2%, info at rounding level (a semicircle written at 3 decimals)
//   elliptic     an A with rx ≠ ry: info; warn when |rx − ry| < 0.1 (probably meant circular)
//   arc-flags    warn: a near-semicircle (λ > 0.94) whose other large-arc choice (the arc on the same side with the
//                mirrored centre) is tangent to its neighbours where the written one kinks, or is centred on the
//                1/16 grid where the written one is not; warn: an arc under 1°; info: a closed run of one circle's arcs that could be <circle>;
//                info: semicircles in the set's minority style (one 180° A vs two quarter arcs)
import { finding, round } from "../core.mjs";
import { arcDeviation, arcFrom, sameCircle, elLabel, fmt, live, neighbours, pt, ruleTable, synthetic, table, turnBetween } from "./_points-lib.mjs";

const ID = "segments";
const SMOOTH = 1;   // degrees: a join this close to tangent is smooth for classifying tiny pieces

const axisLine = s => Math.abs(s.p0[0] - s.p1[0]) < 1e-9 || Math.abs(s.p0[1] - s.p1[1]) < 1e-9;
const onQuarter = v => Math.abs(v * 4 - Math.round(v * 4)) < 1e-6;

function tiny(icon, el, sp, si, s, k, out) {
  const isArc = s.type === "A", sweep = isArc ? Math.abs(s.delta) : null;
  if (isArc ? !(sweep >= 1 && sweep < 10 && s.length < 1) : !(s.length >= 0.05 && s.length < 0.5)) return;   // a flat arc of a big circle is not tiny
  if (s.cmd === "circle") return;
  const { prev, next } = neighbours(sp, k);
  const tIn = prev ? Math.abs(turnBetween(prev, s)) : null, tOut = next ? Math.abs(turnBetween(s, next)) : null;
  let cls, why;
  if (s.cmd === "rect") { cls = "rect-edge"; why = "a <rect>'s straight between its corner arcs"; }
  else if (el.part) { cls = "part-piece"; why = `a piece of data-part="${el.part}" (its pieces slide apart by data-shift)`; }
  else if (el.filledOnly) { cls = "filled-only"; why = `a ${el.role} boundary piece, drawn only in the filled variant where its corners sit inside the body`; }
  else if (prev && next && tIn < SMOOTH && tOut < SMOOTH) { cls = "fillet-stub"; why = isArc ? "a shallow fillet, tangent both sides" : "a straight between two tangent curves"; }
  else if ((!prev || !next) && (prev || next) && (tIn ?? tOut) < SMOOTH) { cls = "cut-end"; why = `a short ${isArc ? "arc" : "straight"} at an open end, tangent to its neighbour`; }
  else if (!prev && !next) { cls = "unexplained"; why = "the whole subpath is this short piece"; }
  else if (!isArc && axisLine(s) && onQuarter(s.length) && prev && next && ((tIn < SMOOTH && next.type === "L" && Math.abs(tOut - 90) < 1 && prev.type === "A") || (tOut < SMOOTH && prev.type === "L" && Math.abs(tIn - 90) < 1 && next.type === "A"))) {
    cls = "run-in"; why = "an axis flat on the quarter grid between a square corner and a tangent round: it widens the round (a D's bowl held open for its counter, construction-system Counters ≥ 1.5)";
  }
  else { cls = "unexplained"; why = `turns ${tIn === null ? "–" : fmt(tIn)}° in and ${tOut === null ? "–" : fmt(tOut)}° out`; }
  const size = isArc ? `${fmt(sweep)}° arc (r ${fmt(s.r ?? s.rx)})` : `${fmt(s.length)} ${s.type === "L" ? "line" : s.cmd}`;
  out.push(finding({
    icon, check: ID, severity: cls === "unexplained" ? "warn" : "info",
    message: `${elLabel(el)}: segment ${k} of subpath ${si} is a ${size} ${pt(s.p0)}→${pt(s.p1)}: ${cls} (${why})`,
    value: round(isArc ? sweep : s.length, 4), where: { element: el.index, subpath: si, segment: k, point: s.p0 },
    fix: cls === "unexplained"
      ? (prev && next ? `remove the piece: meet ${pt(s.p0)} and ${pt(s.p1)} at one corner, or make it a fillet tangent to both neighbours` : `drop the end piece or lengthen it so the end reads`)
      : "none needed if deliberate",
    data: { rule: "tiny", class: cls, turnIn: tIn === null ? null : round(tIn, 3), turnOut: tOut === null ? null : round(tOut, 3) },
  }));
}

function scaled(icon, el, sp, si, s, k, out) {
  if (s.type !== "A" || synthetic(s) || !s.scaled) return;
  const half = Math.hypot(s.p1[0] - s.p0[0], s.p1[1] - s.p0[1]) / 2;
  const big = s.scaleUp > 0.002;
  // Verify a written fix: the radius rounded up to 3 decimals, with the written flags, against what renders now.
  const up = Math.ceil(s.rx * 1000 - 1e-6) / 1000, upY = s.circular ? up : Math.ceil(s.ry * 1000 - 1e-6) / 1000;
  const alt = arcFrom(s.p0, up, upY, s.rotation, s.largeArc, s.sweep, s.p1), dev = alt ? arcDeviation(alt, s) : Infinity;
  const fix = dev < 0.005
    ? `r ${fmt(s.rxWritten)} → ${fmt(up)} (checked: the drawing moves ${fmt(dev)} at most)`
    : `the arc renders as r ${fmt(s.rx)} (${fmt(Math.abs(s.delta))}°); writing r ${fmt(up)} would move it ${fmt(dev)}: ${big ? "move the ends so the chord fits the intended radius, or write the radius that renders and recheck the joins" : "leave it (a semicircle at rounding level renders as intended)"}`;
  out.push(finding({
    icon, check: ID, severity: big ? "error" : "info",
    message: `${elLabel(el)}: segment ${k} of subpath ${si}, A r ${fmt(s.rxWritten)} over a chord of ${fmt(2 * half)}: SVG scales it to ${fmt(s.rx)} (+${fmt(100 * s.scaleUp)}%)`,
    value: round(s.rxWritten, 4), expected: round(s.rx, 4), where: { element: el.index, subpath: si, segment: k, point: s.p0 },
    fix, data: { rule: "arc-scaled", scaleUp: round(s.scaleUp, 6), solved: round(s.rx, 5), sweep: round(s.delta, 3) },
  }));
}

function elliptic(icon, el, sp, si, s, k, out) {
  if (s.type !== "A" || synthetic(s) || s.circular) return;
  const diff = Math.abs(s.rxWritten - s.ryWritten), close = diff < 0.1;
  out.push(finding({
    icon, check: ID, severity: close ? "warn" : "info",
    message: `${elLabel(el)}: segment ${k} of subpath ${si} is elliptic, rx ${fmt(s.rxWritten)} ry ${fmt(s.ryWritten)} rotated ${fmt(s.rotation)}°${close ? ": nearly circular" : ""}`,
    value: [s.rxWritten, s.ryWritten], where: { element: el.index, subpath: si, segment: k, point: s.p0 },
    fix: close ? `write one radius (rx = ry); check the joins stay tangent` : "none needed if the ellipse is the drawing",
    data: { rule: "elliptic", diff: round(diff, 4) },
  }));
}

// Kink at each join of s with its neighbours (degrees), for the written arc or an alternative one.
const kinks = (sp, k, arc) => { const { prev, next } = neighbours(sp, k); const t = []; if (prev) t.push(Math.abs(turnBetween(prev, arc))); if (next) t.push(Math.abs(turnBetween(arc, next))); return t; };

function flags(icon, el, sp, si, s, k, out, styles) {
  if (s.type !== "A" || synthetic(s)) return;
  const sweep = Math.abs(s.delta);
  if (sweep < 1) out.push(finding({ icon, check: ID, severity: "warn", message: `${elLabel(el)}: segment ${k} of subpath ${si} is an arc of ${fmt(sweep)}°`,
    value: round(sweep, 4), where: { element: el.index, subpath: si, segment: k, point: s.p0 }, fix: `write it as L${fmt(s.p1[0])} ${fmt(s.p1[1])} or fold it into its neighbour`, data: { rule: "arc-flags", kind: "sliver-arc" } }));
  if (s.circular && Math.abs(sweep - 180) < 0.5) styles.single.push({ icon: icon.name, el: el.index, si, k });
  // Near-semicircles (λ close to 1: the large and the small arc through the same ends nearly coincide) where the
  // other large-arc choice would be the clear intent: it meets the neighbours tangentially where the written arc
  // kinks, or its centre is on the 1/16 grid where the written one's is not. Elsewhere a flag error is plain to see.
  if (s.lambda < 1 - 1e-6 && s.lambda > 0.94) {
    const alt = arcFrom(s.p0, s.rxWritten, s.ryWritten, s.rotation, 1 - s.largeArc, s.sweep, s.p1);   // same sweep: the same side, the centre mirrored across the chord
    if (alt) {
      const now = kinks(sp, k, s), then = kinks(sp, k, alt), gridded = c => c.every(v => Math.abs(v * 16 - Math.round(v * 16)) < 0.016);
      const smoother = now.length && Math.max(...now) > 2 && Math.max(...now) < 150 && Math.max(...then) < 0.5;   // a cusp (≈180°) is a drawn reversal
      const centred = !now.some(t => t > 0.5) ? false : gridded(alt.centre) && !gridded(s.centre);
      if (smoother || centred)
        out.push(finding({ icon, check: ID, severity: "warn",
          message: `${elLabel(el)}: segment ${k} of subpath ${si} is a ${fmt(sweep)}° ${s.largeArc ? "large" : "small"} arc about ${pt(s.centre)}; the ${s.largeArc ? "small" : "large"} one (${fmt(Math.abs(alt.delta))}° about ${pt(alt.centre)}) ${smoother ? `meets its neighbours tangentially (now ${now.map(fmt).join("° / ")}°)` : "is centred on the grid"}`,
          value: now.map(v => round(v, 3)), where: { element: el.index, subpath: si, segment: k, point: s.p0 },
          fix: `large-arc ${s.largeArc} → ${1 - s.largeArc} (A${fmt(s.rxWritten)} ${fmt(s.ryWritten)} ${fmt(s.rotation)} ${1 - s.largeArc} ${s.sweep}), if that arc is the intent`, data: { rule: "arc-flags", kind: "flag-choice" } }));
    }
  }
}

// Runs of one circle's arcs: whole circles (could be <circle>) and split semicircles (style census).
function runs(icon, el, sp, si, out, styles) {
  const segs = sp.segments;
  if (segs.length && segs.every(s => s.type === "A" && s.circular && !synthetic(s))) {
    const c = segs[0].centre, r = segs[0].r, same = segs.every(s => sameCircle(s, segs[0]));
    const total = Math.abs(segs.reduce((a, s) => a + s.delta, 0)), back = Math.hypot(sp.end[0] - sp.start[0], sp.end[1] - sp.start[1]) < 1e-6;
    if (same && Math.abs(total - 360) < 0.5 && back)
      out.push(finding({ icon, check: ID, severity: "info", message: `${elLabel(el)}: subpath ${si} is a whole circle drawn as ${segs.length} arcs (r ${fmt(r)} about ${pt(c)})`,
        where: { element: el.index, subpath: si, segment: 0, point: sp.start }, fix: el.subpaths.length === 1 ? `<circle cx="${fmt(c[0])}" cy="${fmt(c[1])}" r="${fmt(r)}"/> with the same attributes` : `a <circle cx="${fmt(c[0])}" cy="${fmt(c[1])}" r="${fmt(r)}"/> of its own`,
        data: { rule: "arc-flags", kind: "path-circle" } }));
  }
  for (let k = 0; k + 1 < segs.length; k++) {
    const a = segs[k], b = segs[k + 1];
    if (a.type !== "A" || b.type !== "A" || !a.circular || !b.circular || synthetic(a)) continue;
    if (!sameCircle(a, b) || Math.sign(a.delta) !== Math.sign(b.delta)) continue;
    if (Math.abs(Math.abs(a.delta + b.delta) - 180) < 0.5) styles.split.push({ icon: icon.name, el: el.index, si, k });
  }
}

export default {
  id: ID,
  title: "Segments: tiny pieces, rescaled and elliptic arcs, arc flags",
  scope: "set",
  describe: "Every segment intentional: lines under 0.5 and arcs under 10° classed as fillet stub, cut end or unexplained; arcs whose written radius SVG must scale up (the heart lesson); elliptic arcs; arc flags that make a kink where the other choice is tangent, sliver arcs, whole circles written as paths, and the set's semicircle style.",
  run(icons) {
    const out = [], styles = { single: [], split: [] };
    for (const icon of icons) for (const el of icon.elements) el.subpaths.forEach((sp, si) => {
      sp.segments.forEach((s, k) => {
        if (!live(s)) return;
        tiny(icon, el, sp, si, s, k, out);
        scaled(icon, el, sp, si, s, k, out);
        elliptic(icon, el, sp, si, s, k, out);
        flags(icon, el, sp, si, s, k, out, styles);
      });
      runs(icon, el, sp, si, out, styles);
    });
    // semicircle style: flag the minority as info
    const major = styles.single.length >= styles.split.length ? "single" : "split";
    const minor = major === "single" ? "split" : "single";
    for (const m of styles[minor]) {
      const icon = icons.find(i => i.name === m.icon);
      out.push(finding({ icon, check: ID, severity: "info",
        message: `element ${m.el} subpath ${m.si}: a semicircle drawn as ${minor === "single" ? "one 180° arc" : "two arcs of one circle"} (the set mostly uses ${major === "single" ? "one 180° arc" : "two quarter arcs"}: ${styles[major].length} vs ${styles[minor].length})`,
        where: { element: m.el, subpath: m.si, segment: m.k, point: null }, fix: minor === "split" ? `merge segments ${m.k} and ${m.k + 1} into one 180° arc` : "split it at its midpoint into two quarter arcs",
        data: { rule: "arc-flags", kind: "semicircle-style" } }));
    }
    this._styles = { single: styles.single.length, split: styles.split.length };
    return out;
  },
  summarize(findings) {
    const lines = [ruleTable(findings)];
    const tinyBy = {}; for (const f of findings) if (f.data?.rule === "tiny") tinyBy[f.data.class] = (tinyBy[f.data.class] ?? 0) + 1;
    lines.push("", `Tiny pieces by class: ${Object.entries(tinyBy).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}.`);
    if (this._styles) lines.push("", `Semicircles: one 180° arc ${this._styles.single}, two arcs of one circle ${this._styles.split}.`);
    const sc = findings.filter(f => f.data?.rule === "arc-scaled" && f.severity === "error");
    if (sc.length) lines.push("", "Arcs SVG enlarges by more than 0.2%:", "", table(["Icon", "written r", "renders as", "growth"], sc.map(f => [f.icon, f.value, f.expected, `${fmt(100 * f.data.scaleUp)}%`])));
    return lines.join("\n");
  },
};
