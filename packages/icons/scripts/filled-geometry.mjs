// The filled variant as closed geometry: every role of the source (generate.mjs's header lists them) becomes stroke
// expansion and boolean operations in Skia's PathOps (pathkit-wasm), and the result is ONE path with nonzero fill: no
// mask, no clip path, no stroke, no ids.
//
//   filledPath(icon, { w, weight }) → { d, area }
//
// w is the line in drawing units at the rendered size (the size curve's line: 1.125 at 16, 0.9 at 24), weight the line
// at 16 (data-shift moves a line by weight − w). The derivation is HEAD's (commit 8d1149ef) mask, step for step
// (filled4/SUMMARY.md, 2026-12-02: HEAD's filled drawings are the baseline):
//   - a line glyph (no solid) is every stroke at 1.3333 w (free ends retracted, boldD), dots grown by 0.1875;
//   - else the solids (each painted as the mask's group painted it: its fill, and its stroke at w on its own d) are cut,
//     in the mask's order, by: the halos round a front (3 w round a stroked edge, 2 w on an unstroked one) and the halo
//     lines (3 w); the fronts restored; then every knockout and inset (w, round), hole and unstroked gap (filled), cut
//     and stroked gap (w, butt, miter; a cut extended through the silhouette, the shared slash gap one line beside the
//     slash) and the knockouts' run-outs (w, butt). Unmarked strokes and dots, and the filled-only `stroke` ink (clipped
//     by data-clip), are drawn over the cut solids as they are.
// One addition (2026-12-05, docs/research/icon-system-2026-12-03/filled/README.md): an unstroked gap with data-bay also
// cuts the unmarked lines written before it, so a corner badge sits in one round room cut from body and frame alike.
// Nothing else: rounds 2–3's corner-mark bites (data-bite), finishing passes, tongues, specks and square trims are gone.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

import { setFlagsFromString } from "node:v8";

const require = createRequire(import.meta.url);
// Node 26 can deadlock in process.exit() (NodePlatform::Shutdown joining a worker thread, sampled 2026-12-01 on a
// stalled `generate.mjs --only folder-lock --model-json` and a craft worker's 21-hour stall) while V8 still has the
// wasm module's background tier-up compile on a worker thread. PathKit is compiled once, eagerly, with no tier-up,
// so no background wasm job is left when a script exits.
setFlagsFromString("--no-wasm-tier-up");
setFlagsFromString("--no-wasm-dynamic-tiering");
const PK = await require("pathkit-wasm/bin/pathkit.js")({ wasmBinary: readFileSync(require.resolve("pathkit-wasm/bin/pathkit.wasm")) });
const { UNION, DIFFERENCE, INTERSECT } = PK.PathOp;
const ROUND = { cap: PK.StrokeCap.ROUND, join: PK.StrokeJoin.ROUND };
const BUTT = { cap: PK.StrokeCap.BUTT, join: PK.StrokeJoin.MITER };   // SVG's butt cap, miter join (limit 4)

// Skia's stroker approximates offset curves within a fixed device tolerance, so the geometry is built K times larger and
// scaled back when written (at K = 64 an offset arc deviates under 0.001 from its circle).
let K = 64;
// PathOps can return a wrong result without failing, at one scale and not another (dna's three strokes at line 0.9: their
// union at K = 64 drops a third of the ink; at 60, 63 or 100 it is right). Every drawing is derived at two scales and
// kept when both agree; otherwise more scales are tried and the area two of them agree on wins (filledPath).
const SCALES = [64, 60, 63, 100, 61];
export const SOLID_ROLES = ["solid", "fill"];
const SLASH_GAP = "M0.909 -0.682L16.909 15.318", SLASH_GAP_BELOW = "M-0.682 0.909L15.318 16.909";
const BOLD_RATIO = 1.3333;            // generate.mjs FILLED_WEIGHT_RATIO as the components wrote it (toFixed(4))
const BOLD_DOT = (4 / 3 - 1) / 2;     // a dot grows by (BOLD − WEIGHT) / 2 in units of WEIGHT (HEAD's boldDot: + 0.1875 at 1.125)
const BAY_ROUND = 0.45, BAY_ZONE = 1.5, BAY_ISLAND = 1.5;   // a bay's corners: opened by 0.45 w within 1.5 of the bay (solidInk)
const DOT_MAX = 1.25;                 // a dot of r ≤ 1.25 follows the size curve with the line

// ---------------------------------------------------------------- paths, freed per icon
let arena = [];
const reg = p => { if (!p) throw new Error("filled-geometry: a path operation failed"); arena.push(p); return p; };
const scaled = p => reg(p.transform(K, 0, 0, 0, K, 0, 0, 0, 1));
const P = d => scaled(PK.FromSVGString(d));
const empty = () => reg(PK.NewPath());
// simplify() returns null when it fails; the path is then used as it is (ops accept overlapping contours).
const simp = p => reg(p.copy().simplify() ?? p.copy());
const cp = p => reg(p.copy());
// PathOps can fail on a degenerate coincidence (two edges on one line); the operands are then simplified and, failing
// that, the second nudged by a hundredth to three tenths of a device unit (1/6400 to 1/200 u), under any visible or
// measured size.
const op = (a, b, kind) => {
  const r = a.copy().op(b, kind); if (r) return reg(r);
  const a2 = simp(a), b2 = simp(b);
  const r2 = a2.copy().op(b2, kind); if (r2) return reg(r2);
  for (const e of [0.01, -0.01, 0.03, 0.1, -0.1, 0.3]) { const r3 = a2.copy().op(reg(b2.copy().transform(1, 0, e, 0, 1, e, 0, 0, 1)), kind); if (r3) return reg(r3); }
  throw new Error("filled-geometry: a path operation failed");
};
const union = list => { const ps = list.filter(Boolean); if (!ps.length) return empty(); let a = ps[0]; for (const b of ps.slice(1)) a = op(a, b, UNION); return a; };
const minus = (a, b) => op(a, b, DIFFERENCE);
const and = (a, b) => op(a, b, INTERSECT);
const isEmpty = p => p.toCmds().length === 0;
// A stroke's outline is filled nonzero (its round joins overlap); PathOps' results are even-odd, so the stroke of one
// would inherit that rule and drop the overlaps.
const stroke = (p, width, style = ROUND) => {
  if (isEmpty(p)) return empty();
  const opts = { width: width * K, miter_limit: 4, ...style };
  // the stroker can fail on a degenerate edge: the path simplified, then nudged (as op's fallback)
  let s = p.copy().stroke(opts);
  for (const e of [0, 0.01, -0.01, 0.1]) { if (s) break; const q = reg(p.copy().simplify() ?? p.copy()); if (e) q.transform(1, 0, e, 0, 1, e, 0, 0, 1); s = q.copy().stroke(opts); }
  if (!s) throw new Error("filled-geometry: a stroke failed");
  reg(s).setFillType(PK.FillType.WINDING);
  // a closed contour narrower than the stroke (a key's hole at a heavy line) is turned inside out by the stroker, which
  // leaves a speck of the inside unpainted: its inside is painted with it (the stroke covers it whole)
  const tiny = contours(p).filter(c => c.cmds.at(-1)[0] === PK.CLOSE_VERB && c.long < Math.SQRT2 * (width + 0.25));   // or all but a speck of it
  return tiny.length ? union([simp(s), ...tiny.map(c => { const q = reg(PK.FromCmds(c.cmds)); q.setFillType(PK.FillType.WINDING); return simp(q); })]) : simp(s);
};
// A fill as SVG paints it: nonzero, or even-odd where the element says so (a B's counters, boolean-exclude's overlap).
const fill = (p, rule = "nonzero") => { const f = reg(p.copy()); f.setFillType(rule === "evenodd" ? PK.FillType.EVENODD : PK.FillType.WINDING); return simp(f); };
const move = (p, dx, dy) => reg(p.copy().transform(1, 0, dx * K, 0, 1, dy * K, 0, 0, 1));
const n = (el, k) => Number(el.attrs[k] ?? 0);
const circleD = (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`;
const rectD = (x, y, w, h, rx) => { const r = Math.min(rx, w / 2, h / 2); return r > 0
  ? `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
  : `M${x} ${y}H${x + w}V${y + h}H${x}Z`; };
// A solid's open subpath closed (Z) for its paint, as generate.mjs's closeSubpaths.
export const closeSubpaths = d => d.match(/M[^M]*/g).map(sub => /[Zz]\s*$/.test(sub.trim()) ? sub.trim() : sub.trim() + "Z").join("");

// ---------------------------------------------------------------- one element's paint
// The geometry an element paints: d (a role's own d, cutD, boldD), a dot's radius on the size curve, data-shift.
function shape(el, ctx, { d, r, shift = false } = {}) {
  let g;
  if (el.tag === "path") g = P(d ?? el.attrs.d);
  else if (el.tag === "circle") g = P(circleD(n(el, "cx"), n(el, "cy"), r ?? n(el, "r")));
  else if (el.tag === "rect") g = P(rectD(n(el, "x"), n(el, "y"), n(el, "width"), n(el, "height"), Number(el.attrs.rx ?? el.attrs.ry ?? 0)));
  else throw new Error(`filled-geometry: <${el.tag}> is not drawn`);
  const s = shift && el.attrs["data-shift"];
  if (s) { const [dx, dy] = s.split(/\s+/).map(Number), k = ctx.weight - ctx.w; g = move(g, dx * k, dy * k); }
  return g;
}
// A dot (unstroked circle, r ≤ 1.25, not data-dot="free") follows the size curve: r × w / 1.125, as sw(weight, size, r / 1.125).
const dotR = (el, ctx, r = n(el, "r")) => !el.stroked && el.tag === "circle" && !el.freeDot && r <= DOT_MAX ? r * ctx.w / ctx.WEIGHT : r;
// paint(el, { fill, width, style, d, r }): the element's fill (fill attribute, inherited none) and its stroke.
function paint(el, ctx, { fill: doFill = (el.attrs.fill ?? "none") !== "none", width = el.stroked ? ctx.w : 0, style = ROUND, d, r } = {}) {
  const g = shape(el, ctx, { d, r: r ?? (el.tag === "circle" ? dotR(el, ctx) : undefined), shift: width > 0 && Math.abs(width - ctx.w) < 1e-9 });
  return union([doFill ? fill(g, el.attrs["fill-rule"]) : null, width > 0 ? stroke(g, width, style) : null]);
}

// ---------------------------------------------------------------- the derivation
function lineGlyphInk(icon, ctx) {
  const parts = [...icon.elements.filter(el => !el.filledOnly && el.filled !== "line"), ...icon.elements.filter(el => el.filled === "stroke")];
  return union(parts.map(el => {
    if (el.stroked) return union([(el.attrs.fill ?? "none") !== "none" ? fill(shape(el, ctx, { d: el.boldD }), el.attrs["fill-rule"]) : null, stroke(shape(el, ctx, { d: el.boldD }), BOLD_RATIO * ctx.w)]);
    if (el.tag === "circle") { const r = n(el, "r") + BOLD_DOT * ctx.WEIGHT; return fill(shape(el, ctx, { r: dotR(el, ctx, r) })); }
    return paint(el, ctx);
  }));
}

// What a badge's cut leaves (2026-12-22, review I-04 and I-06; one place for the halo cut and the bay). `body` is the cut
// solids, `lines` the frame lines beside them, `cut` the badge's clear space.
//   - A scrap: a piece of the body the cut leaves on its own, under BAY_ISLAND lines squared once its thin tips are gone,
//     is dropped. It is judged on the body alone: a frame line that touches a scrap used to hide it, and the line's round
//     end then grew a lump (calendar-sync's and calendar-clock's right wall, the arc over folder-person's head).
//   - A corner: ink thinner than 2 × BAY_ROUND lines that touches the cut, or lies whole within BAY_ZONE of it, goes, so the cut's
//     corners end round like a line. A corner goes whole or stays whole. The opening used to be clipped to a zone round the cut, and a corner the
//     zone's edge crossed was left half round with a nick in it (globe-clock's lower band, server-settings' divider).
const HAIR = 0.004;   // the opening's own error along a curve: thinner than this is not a corner
function tidyCut(body, lines, cut, w, WEIGHT) {
  const r = BAY_ROUND * w, zone = union([cut, stroke(cut, 2 * BAY_ZONE)]), zc = contours(zone, 16), touch = union([cut, stroke(cut, 0.05)]);
  const pathOf = c => { const q = c.path; q.setFillType(PK.FillType.WINDING); return simp(q); };
  // PathOps can drop a region without failing (mail-dot's flap at line 0.9): every cut must take exactly the area the piece
  // shares with the ink (a piece may ring a hole). A run that breaks this is thrown out (filledPath tries the next scale).
  const take = (p, piece) => {
    const from = areaOf(p), wants = [areaOf(piece), areaOf(and(p, piece))], got = [];
    // a failed cut is made again with the piece grown by a hair, which moves the edges the two share
    for (const hair of [0, 0.004, 0.01, 0.02]) {
      const q = minus(p, hair ? union([piece, stroke(piece, hair)]) : piece), a = from - areaOf(q);
      if (wants.some(want => Math.abs(want - a) <= 0.05)) return q;
      got.push(a.toFixed(3));
    }
    throw new Error(`filled-geometry: a cut took ${got.join(", ")} u², not ${wants.map(a => a.toFixed(3)).join(" or ")}`);
  };
  const openedBy = (p, R) => { const e = minus(p, stroke(p, 2 * R)); return union([e, stroke(e, 2 * R + 2 * HAIR)]); };
  const tipsOf = p => {
    // a tip is thinner than the opening's disc; a fat one is a failed operation, and the opening is made again a hair off
    const at = R => {
      const tips = contours(minus(p, openedBy(p, R)), 16).filter(c => c.depth === 0).map(pathOf);
      return tips.every(t => isEmpty(minus(t, stroke(t, 2.2 * R)))) ? tips : null;
    };
    const tips = at(r) ?? at(0.98 * r) ?? at(1.02 * r) ?? at(0.95 * r);
    if (!tips) throw new Error("filled-geometry: the opening dropped more than a tip");
    // At a line heavier than the 16px one a whole part can miss the opening by a hair (goal's centre at the heaviest): one
    // that stands alone and is no scrap stays.
    const part = tip => w > WEIGHT && areaOf(tip) >= BAY_ISLAND * w * w && areaOf(openedBy(tip, 0.98 * r)) > 0.6 * areaOf(tip) && isEmpty(and(minus(p, tip), stroke(tip, 0.05)));
    return tips.filter(tip => (!isEmpty(and(touch, tip)) || isEmpty(minus(tip, zone))) && !part(tip));
  };
  const scrapsOf = p => contours(p, 16).filter(c => c.depth === 0 && c.area < BAY_ISLAND * w * w && zc.some(z => inside(z.pts, [c.at[0] * K, c.at[1] * K]))).map(pathOf);
  // The body alone: only its scraps go, each with the tips that hang on it. The other tips wait for the frame lines, since
  // a line may run along one and make it whole (file-alert's page under its fold).
  const tips = tipsOf(body), beside = union(lines);
  for (const scrap of scrapsOf(tips.reduce(take, body))) {
    if (areaOf(and(scrap, beside)) > 0.8 * areaOf(scrap)) continue;   // it lies under a line: the line keeps it
    body = take(body, union([scrap, ...tips.filter(tip => !isEmpty(and(stroke(tip, 0.05), scrap)))]));
  }
  let ink = union([body, ...lines]);
  ink = tipsOf(ink).reduce(take, ink);
  return simp(scrapsOf(ink).reduce(take, ink));
}

// HEAD's mask, painted in order over the 16 × 16 canvas: "black" subtracts, "white" restores; the masked group is the
// solids; the lines beside them are drawn over, unmasked.
function solidInk(icon, ctx) {
  const els = icon.elements, w = ctx.w;
  const solids = els.filter(el => SOLID_ROLES.includes(el.filled));
  // a solid as the group painted it: fill="currentColor" (an open subpath fills as if closed) and its stroke at w on its
  // own d (an open subpath keeps its round caps)
  const solidPaint = el => union([fill(shape(el, ctx, { d: el.tag === "path" ? closeSubpaths(el.attrs.d) : undefined, r: el.tag === "circle" ? dotR(el, ctx) : undefined, shift: el.stroked }), el.attrs["fill-rule"]),
    el.stroked ? stroke(shape(el, ctx, { shift: true }), w) : null]);
  const body = union(solids.map(solidPaint));
  const fronts = solids.filter(el => el.attrs["data-halo"] !== undefined);
  const butt = (el, d) => paint(el, ctx, { fill: false, width: w, style: BUTT, d });
  const slashGap = el => { const side = el.attrs.d === SLASH_GAP ? 1 : -1, t = side * w * Math.SQRT1_2; return stroke(move(P("M-1 -1L17 17"), t, -t), w, BUTT); };
  const layerCut = el => [SLASH_GAP, SLASH_GAP_BELOW].includes(el.attrs.d) ? slashGap(el) : butt(el, el.cutD);
  const isBay = el => el.filled === "gap" && !el.stroked && el.attrs["data-bay"] !== undefined;
  const lastBay = Math.max(-1, ...els.map((el, k) => isBay(el) ? k : -1)), afterBay = el => lastBay >= 0 && els.indexOf(el) > lastBay;
  const isCut = el => ["knockout", "inset", "hole", "cut", "gap"].includes(el.filled) && !isBay(el);
  // data-over="k" (an inset): a line that passes over another body. Its cut is the line's own band, kept only where it
  // lies on element k's paint (a solid, to its outer edge), so the white line sits on the outline's ink line and ends
  // where that line leaves the body (atom's orbits, blend's circles; owner, 2026-12-10: "really align the negative
  // space lines with the ink"). data-band="outer": the band is the line's width outside its centre-line (a closed
  // shape), so the piece inside ends on the centre-line and two bodies parted this way never meet at a point.
  const overBand = el => {
    const g = shape(el, ctx), over = els[Number(el.attrs["data-over"])];
    const band = el.attrs["data-band"] === "outer" ? minus(stroke(g, 2 * w), fill(P(el.tag === "path" ? closeSubpaths(el.attrs.d) : circleD(n(el, "cx"), n(el, "cy"), n(el, "r"))))) : stroke(g, w);
    return and(band, solidPaint(over));
  };
  const cutOp = el => ["black", el.attrs["data-over"] !== undefined ? overBand(el) : ["knockout", "inset"].includes(el.filled) ? paint(el, ctx, { fill: false, width: w })
    : el.filled === "hole" || (el.filled === "gap" && !el.stroked) ? paint(el, ctx, { fill: true, width: 0 })
    : layerCut(el)];
  const ops = [
    // a bay first: a front written inside it (a cog's ring, a lock's body) is restored whole below
    ...els.filter(isBay).map(el => ["black", paint(el, ctx, { fill: true, width: 0 })]),
    // a front's halo: 3 w round its stroked edge (2 w on an unstroked one), then the halo lines at 3 w
    ...fronts.map(el => ["black", stroke(shape(el, ctx), el.stroked ? 3 * w : 2 * w)]),
    ...els.filter(el => el.filled === "halo").map(el => ["black", stroke(shape(el, ctx), 3 * w)]),
    // the fronts restored (their own knockouts, below, still cut them)
    ...fronts.map(el => ["white", el.stroked ? solidPaint(el) : paint(el, ctx, { fill: true, width: 0 })]),
    // the cuts written before a bay, then the fronts written after it restored once more (a band's gap does not cross a
    // badge), then the cuts written after it (the badge's own)
    ...els.filter(el => isCut(el) && !afterBay(el)).map(cutOp),
    ...fronts.filter(afterBay).map(el => ["white", el.stroked ? solidPaint(el) : paint(el, ctx, { fill: true, width: 0 })]),
    ...els.filter(el => isCut(el) && afterBay(el)).map(cutOp),
    ...els.filter(el => el.exitD).map(el => ["black", stroke(P(el.exitD), w, BUTT)]),
  ];
  let mk = P("M0 0H16V16H0Z");
  for (const [kind, p] of ops) mk = kind === "black" ? minus(mk, p) : union([mk, p]);
  const bodyInk = ops.length ? and(body, mk) : body;
  // lines beside the body: unmarked strokes and dots, and the filled-only ink (`stroke`, butt or round, data-clip)
  // a bay (an unstroked gap with data-bay: the round room a corner badge sits in) also cuts the unmarked lines written
  // before it in the source; what is written after it (the badge) is drawn over it whole. Where the bay meets the
  // silhouette the ink is opened by BAY_ROUND × w inside the bay's surroundings (the bay grown by BAY_ZONE): a tip thinner
  // than 2 × BAY_ROUND lines is taken back to where it is that thick, and the bay's corners end round like a line.
  const bays = els.filter(isBay);
  const after = el => bays.length && els.indexOf(el) > Math.max(...bays.map(b => els.indexOf(b)));
  const plainEls = els.filter(el => !el.filled);
  const inks = els.filter(el => el.filled === "stroke").map(el => {
    const p = paint(el, ctx, { style: el.butt ? BUTT : ROUND });
    return el.clip ? and(p, P(`M${el.clip[0]} ${el.clip[1]}H${el.clip[2]}V${el.clip[3]}H${el.clip[0]}Z`)) : p;
  });
  if (!bays.length) {
    // a cut that follows a badge (halo lines, a front's halo): where it meets the silhouette or a frame line's end the ink
    // is opened by BAY_ROUND × w within BAY_ZONE of the cut, so a tip thinner than 0.9 lines goes and the cut's corners
    // end round; a piece under BAY_ISLAND lines squared that the cut leaves on its own goes with it. The badge is drawn
    // over, untouched.
    const halos = els.filter(el => el.filled === "halo");
    if (!halos.length && !fronts.length) return union([bodyInk, ...plainEls.map(el => paint(el, ctx)), ...inks]);
    const haloDs = new Set(halos.map(el => el.attrs.d)), firstHalo = Math.min(...[...halos, ...fronts].map(el => els.indexOf(el)));
    const isBadge = el => haloDs.has(el.attrs.d) || els.indexOf(el) > firstHalo || el.attrs["data-halo"] !== undefined;
    const cutInk = union([...fronts.map(el => stroke(shape(el, ctx), el.stroked ? 3 * w : 2 * w)), ...halos.map(el => stroke(shape(el, ctx), 3 * w))]);
    const frontInk = fronts.length ? union(fronts.map(el => el.stroked ? solidPaint(el) : paint(el, ctx, { fill: true, width: 0 }))) : null;
    const base = tidyCut(frontInk ? minus(bodyInk, frontInk) : bodyInk, plainEls.filter(el => !isBadge(el)).map(el => paint(el, ctx)), cutInk, w, ctx.WEIGHT);
    return union([base, frontInk ? and(bodyInk, frontInk) : null, ...plainEls.filter(isBadge).map(el => paint(el, ctx)), ...inks]);
  }
  const bayPaint = bays.map(b => paint(b, ctx, { fill: true, width: 0 }));
  const cutBy = (p, el) => bays.reduce((q, b, k) => els.indexOf(b) > els.indexOf(el) ? minus(q, bayPaint[k]) : q, p);
  const base = tidyCut(bodyInk, plainEls.filter(el => !after(el)).map(el => cutBy(paint(el, ctx), el)), union(bayPaint), w, ctx.WEIGHT);
  return union([base, ...plainEls.filter(after).map(el => paint(el, ctx)), ...inks]);
}
// A simplified path's area (u²): its contours' signed areas summed (holes run the other way round).
// PathOps writes even-odd paths with contours in any direction: a contour's depth (how many others enclose it) says
// whether it bounds ink (even) or a hole (odd).
const areaOf = p => contours(p, 32).reduce((a, c) => a + (c.depth % 2 ? -c.area : c.area), 0);
// Even-odd point in polygon.
const inside = (pts, [x, y]) => { let o = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > y) !== (pts[j][1] > y) && x < (pts[j][0] - pts[i][0]) * (y - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) o = !o; return o; };
// Each contour's depth, from a point just inside one of its edges (contours of a simplified path never cross).
export function depths(polys) {
  return polys.map((pts, k) => {
    if (pts.length < 3) return 0;
    const [a, b] = [pts[0], pts[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return polys.reduce((n, other, j) => n + (j !== k && other.length > 2 && inside(other, m) ? 1 : 0), 0);
  });
}
function contours(p, n = 8) {
  const out = []; let cur = null;
  const flush = () => { if (cur && cur.length > 1) out.push(cur); cur = null; };
  for (const c of p.toCmds()) { if (c[0] === PK.MOVE_VERB) { flush(); cur = [c]; } else if (cur) cur.push(c); }
  flush();
  const list = out.map(cmds => {
    const pts = []; let x = 0, y = 0;
    for (const c of cmds) {
      if (c[0] === PK.MOVE_VERB || c[0] === PK.LINE_VERB) { x = c[1]; y = c[2]; pts.push([x, y]); }
      else if (c[0] === PK.QUAD_VERB || c[0] === PK.CONIC_VERB) {
        const cw = c[0] === PK.CONIC_VERB ? c[5] : 1;
        for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, k = u * u + 2 * u * t * cw + t * t; pts.push([(u * u * x + 2 * u * t * cw * c[1] + t * t * c[3]) / k, (u * u * y + 2 * u * t * cw * c[2] + t * t * c[4]) / k]); }
        x = c[3]; y = c[4];
      }
      else if (c[0] === PK.CUBIC_VERB) { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * u * x + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t * c[5], u * u * u * y + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6]]); } x = c[5]; y = c[6]; }
    }
    let a = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], long = Math.hypot(box[2] - box[0], box[3] - box[1]) / K;
    const at = [(Math.max(...xs) + Math.min(...xs)) / 2 / K, (Math.max(...ys) + Math.min(...ys)) / 2 / K].map(v => Math.round(v * 1000) / 1000);
    return { pts, box, cmds: cmds.at(-1)[0] === PK.CLOSE_VERB ? cmds : [...cmds, [PK.CLOSE_VERB]], signed: a / 2 / K / K, area: Math.abs(a / 2) / K / K, long, at, get path() { return reg(PK.FromCmds(cmds.at(-1)[0] === PK.CLOSE_VERB ? cmds : [...cmds, [PK.CLOSE_VERB]])); } };
  });
  const ds = depths(list.map(c => c.pts));
  list.forEach((c, k) => { c.depth = ds[k]; });
  return list;
}

// ---------------------------------------------------------------- writing
const TURNS = { flipx: [-1, 0, 16, 0, 1, 0], flipy: [1, 0, 0, 0, -1, 16], transpose: [0, 1, 0, 1, 0, 0] };
function turnOf(icon) {
  if (icon.rotate) { const r = icon.rotate * Math.PI / 180, c = Math.round(Math.cos(r)), s = Math.round(Math.sin(r)); return [c, -s, 8 - 8 * c + 8 * s, s, c, 8 - 8 * s - 8 * c]; }
  return TURNS[icon.flip] ?? null;
}
const f3 = v => { const r = Math.round(v * 1000) / 1000; return Object.is(r, -0) ? 0 : r; };
const num = v => { const s = String(f3(v)); return s.replace(/^(-?)0\./, "$1."); };
// Shortest SVG path data: per command absolute or relative, whichever is shorter; numbers at ≤ 3 decimals; offset arcs
// written back as arcs (an isosceles quad or conic is a circular arc's chord pair), consecutive arcs on one circle and
// collinear lines merged.
export function toD(path) {
  const S = 1 / K, segs = []; let start = null, x = 0, y = 0;
  for (const c of path.toCmds()) {
    const v = c[0];
    if (v === PK.MOVE_VERB) { x = c[1] * S; y = c[2] * S; start = [x, y]; segs.push({ t: "M", p: [x, y] }); }
    else if (v === PK.LINE_VERB) { const p = [c[1] * S, c[2] * S]; segs.push({ t: "L", p0: [x, y], p }); [x, y] = p; }
    else if (v === PK.QUAD_VERB || v === PK.CONIC_VERB) {
      const p0 = [x, y], q = [c[1] * S, c[2] * S], p = [c[3] * S, c[4] * S], cw = v === PK.CONIC_VERB ? c[5] : null;
      segs.push(arcOf(p0, q, p, cw) ?? (cw === null ? { t: "Q", p0, q, p } : cubicOfConic(p0, q, p, cw))); [x, y] = p;
    } else if (v === PK.CUBIC_VERB) { const p = [c[5] * S, c[6] * S]; segs.push({ t: "C", p0: [x, y], c1: [c[1] * S, c[2] * S], c2: [c[3] * S, c[4] * S], p }); [x, y] = p; }
    else if (v === PK.CLOSE_VERB) { segs.push({ t: "Z" }); if (start) [x, y] = start; }
  }
  const merged = merge(nonzero(segs)), d = write(merged);
  // the written d must be the segments it was written from: the same area within what 3-decimal rounding moves (an
  // edge moved by up to two thousandths: a long arc's centre shifts with its rounded ends), which a wrong arc flag or a
  // reversed contour would break
  const [want, edge] = segsArea(merged), got = areaOf(scaled(PK.FromSVGString(d)));
  if (Math.abs(want - got) > 0.002 + 0.002 * edge) throw new Error(`filled-geometry: the written path's area is ${got.toFixed(4)}, its segments' ${want.toFixed(4)}`);
  return d;
}
// The area of written segments (arcs exact, by angle), for toD's check.
function segsArea(segs) {
  let tot = 0, edge = 0, pts = [];
  const flush = () => { for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { tot += (pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1]) / 2; edge += Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); } pts = []; };
  for (const s of segs) {
    if (s.t === "M") { flush(); pts.push(s.p); continue; }
    if (s.t === "Z") continue;
    const N = s.t === "A" ? Math.max(8, Math.ceil(s.turn / 0.01)) : 32;   // a long arc needs many chords
    for (let i = 1; i <= N; i++) {
      const t = i / N, u = 1 - t;
      if (s.t === "L") { if (i === N) pts.push(s.p); }
      else if (s.t === "Q") pts.push([u * u * s.p0[0] + 2 * u * t * s.q[0] + t * t * s.p[0], u * u * s.p0[1] + 2 * u * t * s.q[1] + t * t * s.p[1]]);
      else if (s.t === "C") pts.push([u * u * u * s.p0[0] + 3 * u * u * t * s.c1[0] + 3 * u * t * t * s.c2[0] + t * t * t * s.p[0], u * u * u * s.p0[1] + 3 * u * u * t * s.c1[1] + 3 * u * t * t * s.c2[1] + t * t * t * s.p[1]]);
      else if (s.t === "A") { const a0 = Math.atan2(s.p0[1] - s.c[1], s.p0[0] - s.c[0]), a = a0 + (s.sweep ? 1 : -1) * s.turn * t; pts.push(i === N ? s.p : [s.c[0] + s.r * Math.cos(a), s.c[1] + s.r * Math.sin(a)]); }
    }
  }
  flush();
  return [Math.abs(tot), edge];
}
// PathOps' contours run either way (its paths are even-odd); for a nonzero file every contour that bounds ink runs one
// way and every hole the other, by depth.
function nonzero(segs) {
  const groups = []; let cur = null;
  for (const s of segs) { if (s.t === "M") { cur = { m: s, segs: [], z: false }; groups.push(cur); } else if (s.t === "Z") cur.z = true; else cur.segs.push(s); }
  const sample = s => s.t === "L" ? [s.p] : s.t === "A" ? Array.from({ length: 8 }, (_, i) => { if (i === 7) return s.p; const a = Math.atan2(s.p0[1] - s.c[1], s.p0[0] - s.c[0]) + (s.sweep ? 1 : -1) * s.turn * (i + 1) / 8; return [s.c[0] + s.r * Math.cos(a), s.c[1] + s.r * Math.sin(a)]; })
    : Array.from({ length: 8 }, (_, i) => { const t = (i + 1) / 8, u = 1 - t; return s.t === "Q" ? [u * u * s.p0[0] + 2 * u * t * s.q[0] + t * t * s.p[0], u * u * s.p0[1] + 2 * u * t * s.q[1] + t * t * s.p[1]]
      : [u * u * u * s.p0[0] + 3 * u * u * t * s.c1[0] + 3 * u * t * t * s.c2[0] + t * t * t * s.p[0], u * u * u * s.p0[1] + 3 * u * u * t * s.c1[1] + 3 * u * t * t * s.c2[1] + t * t * t * s.p[1]]; });
  const polys = groups.map(g => [g.m.p, ...g.segs.flatMap(sample)]);
  const ds = depths(polys);
  const out = [];
  groups.forEach((g, k) => {
    const pts = polys[k]; let a = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    let list = g.segs, m = g.m;
    if ((a > 0) !== (ds[k] % 2 === 0)) {   // ink runs clockwise on screen (positive here), holes the other way
      list = [...g.segs].reverse().map(s => s.t === "L" ? { t: "L", p0: s.p, p: s.p0 } : s.t === "Q" ? { t: "Q", p0: s.p, q: s.q, p: s.p0 }
        : s.t === "C" ? { t: "C", p0: s.p, c1: s.c2, c2: s.c1, p: s.p0 } : { ...s, p0: s.p, p: s.p0, sweep: 1 - s.sweep });
      m = { t: "M", p: list.length ? list[0].p0 : g.m.p };
      // a contour that does not end where it starts closes with a line (Z): reversed, that line comes first
      const end = g.segs.at(-1)?.p ?? g.m.p;
      if (Math.hypot(end[0] - g.m.p[0], end[1] - g.m.p[1]) > 1e-9) { m = { t: "M", p: g.m.p }; list = [{ t: "L", p0: g.m.p, p: end }, ...list]; }
    }
    out.push(m, ...list, ...(g.z ? [{ t: "Z" }] : []));
  });
  return out;
}
// A quad or conic whose control legs are equal is a circular arc (a conic exactly; an offset quad from the stroker,
// whose endpoints and tangents lie on the offset circle, to its tolerance): centre, radius and sweep.
function arcOf(p0, q, p, cw) {
  const a = Math.hypot(q[0] - p0[0], q[1] - p0[1]), b = Math.hypot(p[0] - q[0], p[1] - q[1]);
  if (a < 1e-6 || b < 1e-6 || Math.abs(a - b) > 1e-3 * Math.max(a, b) + 1e-5) return null;
  const u = [(q[0] - p0[0]) / a, (q[1] - p0[1]) / a], v = [(p[0] - q[0]) / b, (p[1] - q[1]) / b];
  const cross = u[0] * v[1] - u[1] * v[0], dot = u[0] * v[0] + u[1] * v[1], turn = Math.atan2(cross, dot);   // the arc's sweep
  if (Math.abs(turn) < 1e-4) return { t: "L", p0, p };   // a straight quad
  if (cw !== null && Math.abs(Math.cos(Math.abs(turn) / 2) - cw) > 1e-3) return null;   // an elliptical conic
  // the radius from the chord and the turn (the endpoints and tangents are on the circle; a stroker's control point
  // sits a little inside the tangents' meeting point)
  const r = Math.hypot(p[0] - p0[0], p[1] - p0[1]) / 2 / Math.sin(Math.abs(turn) / 2), nrm = cross > 0 ? [-u[1], u[0]] : [u[1], -u[0]];
  const c = [p0[0] + nrm[0] * r, p0[1] + nrm[1] * r];
  // a quad is an offset arc only when it is the stroker's short chord of a circle (≤ 50°, its middle within 0.4% of
  // the radius); an authored quad with equal legs (a sparkle's point) keeps its own curve
  if (cw === null) { const m = [(p0[0] + 2 * q[0] + p[0]) / 4, (p0[1] + 2 * q[1] + p[1]) / 4]; if (Math.abs(turn) > 0.88 || Math.abs(Math.hypot(m[0] - c[0], m[1] - c[1]) - r) > 0.004 * r + 1e-4) return null; }
  return { t: "A", p0, p, r, sweep: cross > 0 ? 1 : 0, turn: Math.abs(turn), c };
}
// An elliptical conic (an ellipse's arc offset by nothing) as a cubic: controls at 4w / 3(1 + w) of each leg.
function cubicOfConic(p0, q, p, w) {
  const k = 4 * w / (3 * (1 + w));
  return { t: "C", p0, c1: [p0[0] + k * (q[0] - p0[0]), p0[1] + k * (q[1] - p0[1])], c2: [p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])], p };
}
function merge(segs) {
  const out = [];
  for (const s of segs) {
    const prev = out.at(-1);
    if ((s.t === "L" || s.t === "A") && Math.hypot(s.p[0] - s.p0[0], s.p[1] - s.p0[1]) < 5e-4) continue;   // a point
    if (s.t === "L" && prev?.t === "L") {
      const d1 = [prev.p[0] - prev.p0[0], prev.p[1] - prev.p0[1]], d2 = [s.p[0] - s.p0[0], s.p[1] - s.p0[1]];
      const l1 = Math.hypot(...d1), l2 = Math.hypot(...d2);
      if (Math.abs(d1[0] * d2[1] - d1[1] * d2[0]) / (l1 * l2) < 1e-4 && d1[0] * d2[0] + d1[1] * d2[1] > 0) { prev.p = s.p; continue; }
    }
    if (s.t === "A" && prev?.t === "A" && prev.sweep === s.sweep && Math.abs(prev.r - s.r) < 2e-3 && Math.hypot(prev.c[0] - s.c[0], prev.c[1] - s.c[1]) < 2e-3 && prev.turn + s.turn < 2.4) {   // ≤ 135°: a longer arc's centre swings with its 3-decimal ends
      prev.p = s.p; prev.turn += s.turn; prev.r = (prev.r + s.r) / 2; continue;
    }
    out.push({ ...s });
  }
  return out;
}
// A circular arc's centre (SVG 1.1 F.6.5, φ = 0); a too-small radius is scaled up to reach the end point.
function arcCentre([x1, y1], [x2, y2], r, large, sweep) {
  const hx = (x1 - x2) / 2, hy = (y1 - y2) / 2, q = hx * hx + hy * hy;
  if (q === 0) return [x1, y1];
  if (q > r * r) r = Math.sqrt(q);
  const k = (large !== sweep ? 1 : -1) * Math.sqrt(Math.max(0, (r * r - q) / q));
  return [k * hy + (x1 + x2) / 2, -k * hx + (y1 + y2) / 2];
}
function write(segs) {
  let d = "", x = 0, y = 0, sx = 0, sy = 0, last = "", prev = "";
  // a separator only where the next number would run into the last: not before "-", nor before "." after a decimal
  const sep = (a, b) => !a || b.startsWith("-") || (b.startsWith(".") && a.includes(".")) ? "" : " ";
  const text = (cmd, vals) => { let s = cmd === last ? "" : cmd, p = cmd === last ? prev : ""; for (const v of vals) { s += (p ? sep(p, v) : "") + v; p = v; } return s; };
  const emit = (abs, rel) => {
    const av = abs[1].map(num), rv = rel[1].map(num);
    const a = text(abs[0], av), r = text(rel[0], rv), useRel = r.length < a.length;
    d += useRel ? r : a; last = useRel ? rel[0] : abs[0]; prev = (useRel ? rv : av).at(-1);
  };
  for (const s of segs) {
    if (s.t === "M") { const p = s.p.map(f3); emit(["M", p], ["m", [p[0] - x, p[1] - y]]); [x, y] = p; [sx, sy] = p; last = ""; continue; }
    if (s.t === "Z") { d += "Z"; last = ""; prev = ""; [x, y] = [sx, sy]; continue; }
    const p = s.p.map(f3), rel = q => [f3(q[0] - x), f3(q[1] - y)];
    if (s.t === "L") {
      if (p[0] === x && p[1] === y) continue;
      if (p[1] === y) emit(["H", [p[0]]], ["h", [p[0] - x]]);
      else if (p[0] === x) emit(["V", [p[1]]], ["v", [p[1] - y]]);
      else emit(["L", p], ["l", rel(p)]);
    } else if (s.t === "A") {
      // Rounding a radius that is (nearly) half the chord moves a semicircle's centre by √(2rε), far more than ε: the
      // radius is rounded down or up, whichever keeps the centre nearer the true one (svg-clean.mjs's arcRadius).
      const large = s.turn > Math.PI ? 1 : 0;
      const r = [Math.floor(s.r * 1000 + 1e-6) / 1000, Math.ceil(s.r * 1000 - 1e-6) / 1000]
        .map(rr => [rr, arcCentre([x, y], p, rr, large, s.sweep)]).sort((a, b) => Math.hypot(a[1][0] - s.c[0], a[1][1] - s.c[1]) - Math.hypot(b[1][0] - s.c[0], b[1][1] - s.c[1]))[0][0];
      emit(["A", [r, r, 0, large, s.sweep, ...p]], ["a", [r, r, 0, large, s.sweep, ...rel(p)]]);
    } else if (s.t === "Q") emit(["Q", [...s.q.map(f3), ...p]], ["q", [...rel(s.q), ...rel(p)]]);
    else if (s.t === "C") emit(["C", [...s.c1.map(f3), ...s.c2.map(f3), ...p]], ["c", [...rel(s.c1), ...rel(s.c2), ...rel(p)]]);
    [x, y] = p;
  }
  return d;
}

// ---------------------------------------------------------------- entry
/** The filled variant of one icon (generate.mjs's model: elements with roles, cutD, exitD, boldD) at line w: one path. */
export function filledPath(icon, { w, weight = 1.125, WEIGHT = 1.125 }) {
  const runs = [];
  let failed = null;
  for (const k of SCALES) {
    try { runs.push(derive(icon, { w, weight, WEIGHT }, k)); } catch (e) { failed = e; continue; }
    const agree = runs.slice(0, -1).find(r => Math.abs(r.area - runs.at(-1).area) <= 0.01 + 0.001 * r.area);
    if (agree) return agree;
  }
  if (failed && runs.length < 2) throw failed;
  throw new Error(`${icon.name} at line ${w}: the derivation disagrees at every scale (${runs.map(r => r.area.toFixed(3)).join(", ")})`);
}
function derive(icon, { w, weight, WEIGHT }, k) {
  arena = []; K = k;
  try {
    const ctx = { w, weight, WEIGHT };
    let ink = icon.elements.some(el => SOLID_ROLES.includes(el.filled)) ? solidInk(icon, ctx) : lineGlyphInk(icon, ctx);
    const t = turnOf(icon);
    if (t) ink = reg(ink.copy().transform(t[0], t[1], t[2] * K, t[3], t[4], t[5] * K, 0, 0, 1));
    ink = simp(ink);
    const d = toD(ink);
    // the area of the written path, read back at the base scale, so every scale is measured the same way
    K = SCALES[0]; const area = areaOf(simp(scaled(PK.FromSVGString(d))));
    return { d, area };
  }
  catch (e) { throw new Error(`${icon.name} at line ${w}: ${e.message}`); }
  finally { for (const p of arena) p.delete(); arena = []; K = SCALES[0]; }
}
export { isEmpty, PK, K };
