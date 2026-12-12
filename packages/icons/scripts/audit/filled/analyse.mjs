// The filled-variant audit: measures every icon's BUILT filled SVG (dist/svg/16/<name>-filled.svg) against its
// built outline and its source roles, classifies its treatment, and returns findings in the audit's format
// (check "filled", rule in data.rule). Rasters: raster.mjs at 16 samples per unit; morphology: morph.mjs.
//
//   analyse({ dist, sources, only }) → { icons: [record], findings, taxonomy }
//
// Rules (per icon): silhouette, lost-detail, buried-detail, sliver and hairline-space (rule 5: no ink under 0.9 L, no
// white under 0.8 L), island, knockout-width (rule 3), knockout-end, closed-gap, counter, missed-fill, negative, and the
// constructions of filled3/RULES.md: flat (rule 1: one nonzero path, no mask, clip path, stroke or id), slash-body (rule
// 6: the body keeps 80% of its ink and both its pieces). mark-gap and slash-tip (rounds 2–3's bites and square trims)
// are retired (filled4, 2026-12-02: HEAD's filled drawings are the baseline). Set rules: family, part-treatment, modifier, slash (the gap is L ± 0.05 L),
// dot-ladder, balance, weight-ratio, centroid-shift.
// The solid layer (the body before its cuts) is drawn from the source's solid roles (solidsSvg), since a built filled
// file is one path.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { convexHull, outlineDistance, finding, hullArea, ICONS_ROOT, inkBox, inkCentroid, loadIcons, median, mad, modifiedZ, normaliseD, round, sample } from "../core.mjs";
import { marks, dots as srcDots } from "../checks/_parts-lib.mjs";
import { fillCoverage, parseSvg, renderSvg } from "./raster.mjs";
import { binary, components, count, dilate, edt, edtInside, not, and, or, open, close, silhouette } from "./morph.mjs";

export const S = 16;                 // samples per unit
export const W = 16 * S;
const HW = 1.125 / 2;                // half the line at 16
const CHECK = "filled";
const f3 = v => round(v, 3);
const at = (arr, p) => { const i = Math.floor(p[0] * S), j = Math.floor(p[1] * S); return i < 0 || j < 0 || i >= W || j >= W ? 0 : arr[j * W + i]; };
const pxPt = q => [((q % W) + 0.5) / S, (Math.floor(q / W) + 0.5) / S];
const boxUnits = b => b.map((v, k) => f3(k < 2 ? v / S : (v + 1) / S));

export const DEFAULT_DIST = join(ICONS_ROOT, "dist/svg");
const EXCEPTIONS = join(ICONS_ROOT, "scripts/audit/filled/exceptions.json");

// ---------------------------------------------------------------- per-icon measurement
function polylinesOf(el) { try { return sample(el, 0.05); } catch { return []; } }
function runs(flags, pts) {   // contiguous true runs along a polyline: [{ from, to, length, mid }]
  const out = []; let start = -1;
  for (let k = 0; k <= flags.length; k++) {
    if (k < flags.length && flags[k]) { if (start < 0) start = k; continue; }
    if (start >= 0) { let L = 0; for (let m = start + 1; m < k; m++) L += Math.hypot(pts[m][0] - pts[m - 1][0], pts[m][1] - pts[m - 1][1]); out.push({ from: start, to: k - 1, length: L, mid: pts[(start + k - 1) >> 1] }); start = -1; }
  }
  return out;
}

// The body before its cuts, from the source: every solid role filled (closed) with its stroke at the line, as
// generate.mjs paints it.
const closeD = d => (d.match(/M[^M]*/g) ?? []).map(sub => /[Zz]\s*$/.test(sub.trim()) ? sub.trim() : sub.trim() + "Z").join("");
const LINE = 'style="stroke-width:1.125" stroke-linecap="round" stroke-linejoin="round"';
const svgOf = parts => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none">${parts.join("")}</svg>`;
const shapeOf = (e, paint) => e.tag === "path" ? `<path d="${paint.close ? closeD(e.d ?? e.attrs.d) : e.d ?? e.attrs.d}"${paint.attrs}/>`
  : e.tag === "circle" ? `<circle cx="${e.attrs.cx}" cy="${e.attrs.cy}" r="${e.attrs.r}"${paint.attrs}/>`
  : e.tag === "rect" ? `<rect x="${e.attrs.x}" y="${e.attrs.y}" width="${e.attrs.width}" height="${e.attrs.height}" rx="${e.attrs.rx ?? 0}"${paint.attrs}/>` : "";
export function solidsSvg(icon) {
  return svgOf(icon.elements.filter(e => e.solid).map(e => shapeOf(e, { close: true, attrs: ` fill="currentColor"${e.attrs["fill-rule"] ? ` fill-rule="${e.attrs["fill-rule"]}"` : ""}${e.paint === "fill" ? "" : ` stroke="currentColor" ${LINE}`}` })));
}
// A corner mark's own ink (filled3/RULES.md rule 4): its lines at the line, a closed mark filled (a lens stays a ring),
// its solids filled with their stroke, its dots.
const isLensEl = (e, members) => (e.tag === "circle" || /^M[^A-Z]*(A[^A-Z]*){2}Z$/.test((e.d ?? "").replace(/\s+/g, " ").trim()))
  && members.some(o => o !== e && o.tag === "path" && !o.role && /^M\s*[\d.-]+\s+[\d.-]+\s*L\s*[\d.-]+\s+[\d.-]+$/.test((o.d ?? "").trim()));
const closedEl = e => e.tag !== "path" || (e.d ?? "").match(/M[^M]*/g).every(sub => /[Zz]\s*$/.test(sub.trim()));
export function markGroups(icon, kinds = false) {
  const groups = new Map();
  for (const e of icon.elements) if (e.attrs?.["data-bite"] !== undefined) (groups.get(e.attrs["data-bite"]) ?? groups.set(e.attrs["data-bite"], []).get(e.attrs["data-bite"])).push(e);
  return [...groups.entries()].map(([key, members]) => {
    const svg = svgOf(members.filter(e => !e.role || e.solid || e.role === "stroke").map(e => {   // a filled-only redraw is the mark's ink
      const fillIt = e.solid || (e.paint !== "fill" && closedEl(e) && !isLensEl(e, members)) || e.paint === "fill";
      return shapeOf(e, { close: e.solid, attrs: `${fillIt ? ' fill="currentColor"' : ""}${e.paint === "fill" ? "" : ` stroke="currentColor" ${LINE}`}` });
    }));
    // a bay's centre: its ink's box, or a single closed mark's own centre (filled-geometry.mjs)
    return kinds ? { svg, bay: key === "bay", closed: members.every(e => e.solid || e.role || (e.paint !== "fill" && closedEl(e))) } : svg;
  });
}
// The source's negative parts (knockouts, insets, cuts, gaps, holes) at the line, without the shared slash gap: white the
// drawing puts in the body on purpose.
export function negativesSvg(icon) {
  return svgOf(icon.elements.filter(e => ["knockout", "inset", "cut", "gap", "hole"].includes(e.role) && !SLASH_GAPS.includes(normaliseD(e.d ?? ""))).map(e =>
    shapeOf(e, { attrs: e.paint === "fill" || e.role === "hole" ? ' fill="currentColor"' : ` stroke="currentColor" ${LINE}` })));
}
export function measure(icon, oText, fText) {
  const oR = renderSvg(oText, { scale: S }), fR = renderSvg(fText, { scale: S });
  const O = binary(oR.data), F = binary(fR.data), Sd = binary(renderSvg(solidsSvg(icon), { scale: S }).data);
  const lineGlyph = icon.lineGlyph;
  const m = { name: icon.name, lineGlyph, oR, fR, O, F, Sd };
  m.areaO = oR.data.reduce((a, b) => a + b, 0) / S / S;
  m.areaF = fR.data.reduce((a, b) => a + b, 0) / S / S;
  m.ratio = m.areaF / m.areaO;
  m.boxO = inkBox(oR); m.boxF = inkBox(fR);
  m.cO = inkCentroid(oR); m.cF = inkCentroid(fR);
  m.hullF = hullArea(convexHull(fR)); m.hullO = hullArea(convexHull(oR));
  m.density = m.areaF / m.hullF;
  m.distInkF = edt(F, W, W); m.distBgF = edtInside(F, W, W);
  m.distSd = edt(Sd, W, W); m.distSdBg = edtInside(Sd, W, W);
  const silO = silhouette(O, W, W), silF = silhouette(F, W, W);
  m.silO = silO; m.silF = silF;
  m.solidArea = count(Sd) / S / S; m.silOArea = count(silO.sil) / S / S;
  m.solidFrac = m.silOArea ? m.solidArea / m.silOArea : 0;
  m.maxHole = Math.max(0, ...silO.holes.map(h => h.n / S / S));
  m.dil2 = count(dilate(F, W, W, 2 * S)) / S / S;
  m.flat = flatness(fText);
  m.marks = icon.lineGlyph ? [] : markRasters(icon);
  m.markKinds = icon.lineGlyph ? [] : markGroups(icon, true).map(({ bay, closed }) => ({ bay, closed }));
  m.negatives = icon.lineGlyph ? null : binary(renderSvg(negativesSvg(icon), { scale: S }).data);
  // where cuts part the body (cuts and gaps, the slash's gap, corner marks): rule 5's scraps are what these leave
  m.cutLike = icon.lineGlyph ? null : binary(renderSvg(svgOf(icon.elements.filter(e => ["cut", "gap"].includes(e.role) && e.paint !== "fill" || isSlashLine(e))
    .map(e => shapeOf(e, { attrs: ` stroke="currentColor" ${LINE}` }))), { scale: S }).data);
  if (m.cutLike) for (const M of m.marks) m.cutLike = or(m.cutLike, M);
  return m;
}
// Rule 1: a built filled file is one path with nonzero fill; no mask, clip path, stroke, transform, id or group.
export function flatness(fText) {
  const svg = parseSvg(fText), out = [];
  const all = []; const walk = n => { for (const c of n.children) { all.push(c); walk(c); } }; walk(svg);
  if (all.length !== 1 || all[0].tag !== "path") out.push(`${all.length} elements (${[...new Set(all.map(n => n.tag))].join(", ")}), not one path`);
  for (const n of [svg, ...all]) {
    for (const k of ["mask", "clip-path", "transform", "id", "style"]) if (n.attrs[k] !== undefined && !(n === svg && k === "style")) out.push(`${n.tag} has ${k}`);
    if ((n.attrs.stroke ?? "none") !== "none") out.push(`${n.tag} is stroked`);
    if (n.attrs["fill-rule"] === "evenodd") out.push(`${n.tag} fills even-odd`);
  }
  return out;
}

// The corner marks' ink (rule 4) and the drawing's own negatives, at the audit's raster, for the mark and slash rules.
function markRasters(icon) {
  return markGroups(icon).map(svg => binary(renderSvg(svg, { scale: S }).data));
}
// A bay (rule 4, data-bite="bay"): one circle round the mark, centred on its ink's box (a single closed mark: its
// centroid), radius its farthest ink + L. Measured on the edge the bay leaves in the body: how far that edge lies from
// the circle (median), and the gap from the mark's nearest ink to it.
function bayGap(m, M, closed) {
  const L = 2 * HW, ink = [];
  for (let q = 0; q < W * W; q++) if (M[q]) ink.push([(q % W + 0.5) / S, (Math.floor(q / W) + 0.5) / S]);
  if (!ink.length) return null;
  const xs = ink.map(p => p[0]), ys = ink.map(p => p[1]);
  let c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  if (closed && components(M, W, W, 8).comps.length === 1) c = [xs.reduce((a, b) => a + b, 0) / xs.length, ys.reduce((a, b) => a + b, 0) / ys.length];
  const R = Math.max(...ink.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))) + 0.5 / S + L;
  const dM = edt(M, W, W), neg = m.negatives ? dilate(m.negatives, W, W, 0.1 * S) : new Uint8Array(W * W), devs = [], gaps = [];
  for (let j = 1; j < W - 1; j++) for (let i = 1; i < W - 1; i++) {
    const q = j * W + i;
    if (m.F[q] || !m.Sd[q] || neg[q] || dM[q] > 2 * L * S) continue;
    for (const o of [1, -1, W, -W]) {
      const p = q + o; if (!m.F[p] || dM[p] < HW * S) continue;
      const a = pxPt(q), b = pxPt(p), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dev = Math.abs(Math.hypot(mid[0] - c[0], mid[1] - c[1]) - R);
      devs.push(dev); if (dev < 0.12) gaps.push((dM[q] + dM[p]) / 2 / S); break;
    }
  }
  if (devs.length < 8) return null;
  devs.sort((a, b) => a - b); gaps.sort((a, b) => a - b);
  return { bay: true, c: c.map(f3), R: f3(R), n: devs.length, devMedian: devs[devs.length >> 1], onCircle: devs.filter(d => d < 0.12).length / devs.length, gapMin: gaps.length ? gaps[Math.floor(gaps.length * 0.05)] : null };
}
// The gap between a corner mark (its ink M) and the body, measured on the white the cut leaves inside the body: each
// white pixel inside the solid that touches body ink (not the mark, not the drawing's own negatives) and lies within two
// lines of the mark; its gap is the distance to the mark, read halfway to the ink (sub-pixel). Returns the 5th
// percentile, the median, the share farther than 1.3 lines, and where the narrowest is.
function markGap(m, M) {
  const dM = edt(M, W, W), neg = m.negatives ? dilate(m.negatives, W, W, 0.1 * S) : new Uint8Array(W * W);
  let at0 = null, best = Infinity;
  const gapsOf = (F, track) => {
    const gs = [];
    for (let j = 1; j < W - 1; j++) for (let i = 1; i < W - 1; i++) {
      const q = j * W + i;
      if (F[q] || !m.Sd[q] || neg[q] || dM[q] > 4 * HW * S) continue;
      for (const o of [1, -1, W, -W]) {
        const p = q + o;
        if (!F[p] || dM[p] < HW * S) continue;   // body ink, not the mark's own
        const g = ((dM[q] + dM[p]) / 2) / S;
        gs.push(g); if (track && g < best) { best = g; at0 = pxPt(q).map(f3); }
        break;
      }
    }
    return gs.sort((a, b) => a - b);
  };
  const gs = gapsOf(m.F, true);
  if (gs.length < 8) return null;
  // excess: body cut away beyond what rules 4 and 5 take (a hull's wedge, an extra cut). Rule 4's cut is the mark grown
  // by a line, closed with a 1.5 L disc (one radius on its edge); rule 5 then takes what is left thinner than 0.9 L, crumbs
  // and tongues under 3 L².
  const L = 2 * HW, cut = close(dilate(M, W, W, L * S), W, W, 1.5 * L * S);
  const keep = new Uint8Array(W * W); for (let q = 0; q < W * W; q++) keep[q] = m.Sd[q] && !cut[q] && !neg[q] ? 1 : 0;
  const kept = open(keep, W, W, 0.45 * L * S), near = dilate(cut, W, W, 0.6 * L * S);
  const allowed = new Uint8Array(W * W);
  for (let q = 0; q < W * W; q++) if (keep[q] && !kept[q]) allowed[q] = 1;
  const kc = components(kept, W, W, 8);
  const crumb = new Set(kc.comps.filter(c => c.n / S / S < 3 * L * L).map(c => c.id));   // filled-geometry.mjs's crumbs (under 3 L² beside a mark)
  const touching = new Set(); for (let q = 0; q < W * W; q++) if (crumb.has(kc.labels[q]) && near[q]) touching.add(kc.labels[q]);
  for (let q = 0; q < W * W; q++) if (touching.has(kc.labels[q])) allowed[q] = 1;   // a crumb beside the cut goes whole
  // and a tongue (rule 2): fill narrower than 2 L against the silhouette beside the cut, under 3 L², goes whole
  const rim = dilate(not(m.Sd), W, W, 0.3 * S), tg = new Uint8Array(W * W), wideK = open(keep, W, W, L * S);
  for (let q = 0; q < W * W; q++) tg[q] = keep[q] && !wideK[q] ? 1 : 0;
  const tc = components(tg, W, W, 8), tongue = new Set();
  for (const c of tc.comps) if (c.n / S / S < 3 * L * L) tongue.add(c.id);
  const touch = new Set(); for (let q = 0; q < W * W; q++) if (tongue.has(tc.labels[q]) && rim[q]) touch.add(tc.labels[q]);
  const nearT = new Set(); for (let q = 0; q < W * W; q++) if (touch.has(tc.labels[q]) && near[q]) nearT.add(tc.labels[q]);
  for (let q = 0; q < W * W; q++) if (nearT.has(tc.labels[q])) allowed[q] = 1;
  const slack = dilate(or(cut, allowed), W, W, 0.12 * S);
  // the gaps the rule itself gives (its 1.5 L fillets open a little past a line at concave turns), for the median check
  const model = new Uint8Array(W * W); for (let q = 0; q < W * W; q++) model[q] = (m.F[q] && !m.Sd[q]) || (m.Sd[q] && !cut[q] && !allowed[q]) || (m.F[q] && dM[q] < HW * S) ? 1 : 0;
  const gm = gapsOf(model, false), medianModel = gm.length ? gm[gm.length >> 1] : 2 * HW;
  let excess = 0, ex = 0, ey = 0;
  for (let q = 0; q < W * W; q++) if (!m.F[q] && m.Sd[q] && !neg[q] && !slack[q] && dM[q] < 2.5 * L * S) { excess++; ex += q % W; ey += Math.floor(q / W); }
  const excessAt = excess ? [(ex / excess + 0.5) / S, (ey / excess + 0.5) / S].map(f3) : null;
  return { n: gs.length, p05: gs[Math.floor(gs.length * 0.05)], median: gs[gs.length >> 1], medianModel, p90: gs[Math.floor(gs.length * 0.9)], wide: gs.filter(g => g > 1.3 * 2 * HW).length / gs.length, excess: excess / S / S, excessAt, at: at0 };
}
const NEG_ROLES = ["knockout", "inset", "cut", "gap"];
export function iconFindings(icon, m) {
  const out = [], push = (rule, severity, message, extra = {}) => out.push(finding({ icon: icon.name, check: CHECK, severity, message, ...extra, data: { rule, ...(extra.data ?? {}) } }));
  const { O, F, Sd } = m;

  // silhouette: filled ink outside the outline's convex hull grown by 0.25 (an overlap cut, a container opened round
  // a mark or a concave body filled whole stay inside it); the ink box against the outline's (an inset mark moves by design)
  const hull = convexHull(m.oR);
  const grown = dilate(binary(fillCoverage([{ pts: hull, closed: true }], W, W, S)), W, W, 0.25 * S);
  const leak = and(F, not(grown)), leakN = count(leak);
  if (leakN / S / S >= 0.15) {
    const c = components(leak, W, W, 8).comps.sort((a, b) => b.n - a.n)[0];
    push("silhouette", "warn", `filled ink leaves the outline's silhouette (grown 0.25) by ${f3(leakN / S / S)} u² near ${pxPt(Math.round(c.sy / c.n) * W + Math.round(c.sx / c.n)).map(f3)}`,
      { value: f3(leakN / S / S), expected: 0, where: { point: pxPt(Math.round(c.sy / c.n) * W + Math.round(c.sx / c.n)).map(f3) }, fix: "Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line)." });
  }
  if (m.boxO && m.boxF) {
    const d = m.boxF.map((v, k) => v - m.boxO[k]), worst = d.reduce((a, v, k) => Math.abs(v) > Math.abs(a[0]) ? [v, k] : a, [0, 0]);
    if (Math.abs(worst[0]) > 0.5 && !icon.elements.some(e => e.role === "inset")) push("silhouette", "warn", `filled ink box ${["left", "top", "right", "bottom"][worst[1]]} edge moves ${f3(worst[0])} from the outline's`, { value: m.boxF.map(f3), expected: m.boxO.map(f3), fix: "The filled variant must keep the outline's outer shape: draw the missing part (a part that became negative space or was dropped) or clip the part that grew." });
  }

  // per element: lost and buried details, knockout widths and ends
  const widths = [];
  const markNear = m.marks?.length ? dilate(m.marks.reduce((a, b) => or(a, b)), W, W, (3 * HW + 0.3) * S) : null, inBite = p => !!markNear && !!at(markNear, p);
  const slashPolys = icon.elements.filter(isSlashLine).flatMap(polylinesOf);
  const negPolys = icon.elements.flatMap((e, ei) => NEG_ROLES.includes(e.role) && e.paint !== "fill" ? polylinesOf(e).map((pl, si) => ({ ei, si, pl })) : []);
  icon.elements.forEach((el, ei) => {
    const polys = polylinesOf(el);
    const plain = !el.role && el.inOutline && el.paint !== "fill";
    const neg = NEG_ROLES.includes(el.role) && el.paint !== "fill";
    if (!plain && !neg) return;
    polys.forEach((pts, si) => {
      if (pts.length < 2) return;
      if (plain && !lineGlyphIcon(icon)) {
        // a line drawn over the fill with ink on both sides more than its own half-width: invisible
        const buried = pts.map(p => at(m.distBgF, p) / S > HW + 0.35 && at(m.distSdBg, p) / S > HW + 0.35);
        for (const r of runs(buried, pts)) if (r.length >= 0.75) push("buried-detail", "warn",
          `element ${ei} (${el.tag}, unmarked) runs ${f3(r.length)} inside the solid as ink: the detail disappears in the filled variant`,
          { value: f3(r.length), where: { element: ei, subpath: si, point: r.mid.map(f3) }, fix: `Give element ${ei} data-filled="knockout" (a mark inside the body) or "cut" (a layer line edge to edge), or data-filled="line" with a gap, so it reads as negative space over the solid.` });
      }
      if (neg) {
        // a knockout whose centre-line runs outside the solid: that stretch cuts nothing and is drawn nowhere
        if (el.role === "knockout" || el.role === "inset") {
          const lost = pts.map(p => !at(F, p) && at(m.distSd, p) / S > 0.6 && at(m.distInkF, p) / S > 0.6);
          for (const r of runs(lost, pts)) if (r.length >= 0.5) push("lost-detail", "warn",
            `element ${ei} (${el.role}) runs ${f3(r.length)} outside the solid: that part of the mark is drawn nowhere in the filled variant`,
            { value: f3(r.length), where: { element: ei, subpath: si, point: r.mid.map(f3) }, fix: `Split element ${ei}: keep the part over the body as the knockout and add the part beyond as data-filled="stroke" ink (cut flush with data-clip or a butt end), or make the mark an inset wholly on the body (construction-system: overlapping elements).` });
        }
        // channel width along the centre-line where the whole channel lies inside the solid
        const L = pts.length, ws = [], wp = [];
        for (let k = 0; k < L; k++) {
          const p = pts[k];
          const fromEnd = Math.min(...[0, L - 1].map(e => Math.hypot(p[0] - pts[e][0], p[1] - pts[e][1])));
          if (!el.subpaths[si]?.closed && fromEnd < 0.8) continue;
          if (at(m.distSdBg, p) / S < HW + 0.45) continue;
          if (slashPolys.some(pl => pl.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < HW + 0.7))) continue;   // the slash is drawn over its own gap
          if (inBite(p)) continue;   // a layer line runs on under a corner mark's bite, where the mark is drawn
          if (negPolys.some(n => (n.ei !== ei || n.si !== si) && n.pl.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.4))) continue;   // another cut crosses here: wider by design
          wp.push(p);
          if (at(F, p)) { ws.push(0); continue; }
          ws.push(2 * at(m.distInkF, p) / S);
        }
        if (ws.length >= 6) {
          const sorted = [...ws].sort((a, b) => a - b), med = sorted[sorted.length >> 1], lo = sorted[Math.floor(sorted.length * 0.1)];
          widths.push({ ei, si, role: el.role, median: med, p10: lo, n: ws.length });
          // rule 3: a knockout is one line wide (median within a tenth of a line, the raster's step allowed)
          if (lo >= 0.6 && ["knockout", "inset"].includes(el.role) && Math.abs(med - 2 * HW) > 0.12) push("knockout-width", "warn", `element ${ei} (${el.role}) is ${f3(med)} wide (median) inside the solid; a knockout is one line (${2 * HW})`,
            { value: f3(med), expected: 2 * HW, where: { element: ei, subpath: si }, fix: "A knockout is its centre-line at the line weight with round ends (rule 3): check nothing else cuts beside it." });
          if (lo < 0.6) {
            const P = wp[ws.indexOf(sorted[0])];
            push("knockout-width", "warn", `element ${ei} (${el.role}) is pinched to ${f3(lo)} (10th percentile; median ${f3(med)}) inside the solid: ink inside the channel near ${P.map(f3)} (an island of fill where cuts meet, or a line drawn over it)`,
              { value: f3(lo), expected: 1.125, where: { element: ei, subpath: si, point: P.map(f3) }, fix: `Where cuts meet, end them on each other's centre-lines (or extend one through the junction) so no fill is left between them; where an unmarked line crosses element ${ei}, mark that line data-filled="line" (outline only).` });
          }
        }
        // ends: a knockout end near the edge that stops short (a bridge of fill) or exits round
        if (el.role === "knockout" && !el.subpaths[si]?.closed) for (const [E, Q] of [[pts[0], pts[Math.min(3, L - 1)]], [pts[L - 1], pts[Math.max(0, L - 4)]]]) {
          const dE = at(m.distSdBg, E) / S;
          if (!at(Sd, E) || dE > 1.7) continue;
          let tx = E[0] - Q[0], ty = E[1] - Q[1]; const tl = Math.hypot(tx, ty); if (!tl) continue; tx /= tl; ty /= tl;
          let s = HW * 0.6, phase = "channel", bridge = 0, bridgeStart = null;
          for (; s <= 3; s += 1 / (2 * S)) {
            const P = [E[0] + tx * s, E[1] + ty * s], ink = at(F, P), inSolid = at(Sd, P);
            if (phase === "channel") { if (ink) { phase = "bridge"; bridgeStart = s; } else if (!inSolid) { phase = "exit"; break; } }
            else if (phase === "bridge") { if (!ink) { bridge = s - bridgeStart; phase = inSolid ? "inner" : "edge"; break; } }
          }
          if (phase === "edge" && bridge > 0 && bridge < 0.9) push("knockout-end", "warn",
            `element ${ei} (knockout) stops ${f3(bridge)} short of the solid's edge at ${E.map(f3)}: a sliver of fill between its round cap and the silhouette`,
            { value: f3(bridge), expected: "0 (run out) or ≥ 1.125", where: { element: ei, subpath: si, point: E.map(f3) }, fix: `Move element ${ei}'s end onto the solid's centre-line (within 0.15) so generate.mjs runs it out square, or pull it back so at least one line (1.125) of fill stays.` });
          if (phase === "exit") {
            // squareness at the exit: the negative opening across the edge against the channel's own width
            const n = [-ty, tx]; let sEdge = 0;
            for (let u = 0; u <= 3; u += 1 / (2 * S)) if (!at(Sd, [E[0] + tx * u, E[1] + ty * u])) { sEdge = u; break; }
            const C = [E[0] + tx * (sEdge - 0.12), E[1] + ty * (sEdge - 0.12)];
            let wNeg = 0; for (const sgn of [1, -1]) for (let u = 0; u < 1.5; u += 1 / (2 * S)) { const P = [C[0] + n[0] * u * sgn, C[1] + n[1] * u * sgn]; if (at(F, P) || !at(Sd, P)) { wNeg += u; break; } }
            if (wNeg > 0 && wNeg < 0.8) push("knockout-end", "warn",
              `element ${ei} (knockout) leaves the solid at ${E.map(f3)} with a ${f3(wNeg)} opening (a rounded notch, not a square run-out)`,
              { value: f3(wNeg), expected: 1.125, where: { element: ei, subpath: si, point: E.map(f3) }, fix: `Put element ${ei}'s end on the solid's centre-line (within 0.15) so the generator adds the square 1px run-out, or keep the end inside with ≥ 1.125 of fill.` });
          }
        }
      }
    });
  });
  m.widths = widths;
  { const seen = new Set(); for (let k = out.length - 1; k >= 0; k--) { const key = out[k].data.rule + out[k].message; if (seen.has(key)) out.splice(k, 1); else seen.add(key); } }

  // slivers and hairlines (rule 5): ink thinner than 0.9 L (opening by 0.45 L), space thinner than 0.8 L (closing by
  // 0.4 L), not already in the outline; a piece counts when it is more than a rounded corner (0.15 u², 0.9 long)
  const thin = (B, r) => { const o = open(B, W, W, r * S); return and(B, not(o)); };
  const RI = 0.45 * 2 * HW, RW = 0.4 * 2 * HW;
  const thinInk = thin(F, RI), thinInkO = dilate(thin(O, RI), W, W, 0.3 * S);
  // a sliver only between knockouts (an arrowhead's inner angle, a ?'s hook) is the knockout drawing's own: info
  const nearCut = m.cutLike ? dilate(m.cutLike, W, W, 1.5 * 2 * HW * S) : null;
  const sl = components(and(thinInk, not(thinInkO)), W, W, 8);
  for (const c of sl.comps) {
    const area = c.n / S / S, ext = Math.max(c.box[2] - c.box[0], c.box[3] - c.box[1]) / S;
    let byCut = !nearCut; if (nearCut) for (let j = c.box[1]; j <= c.box[3] && !byCut; j++) for (let i = c.box[0]; i <= c.box[2]; i++) { const q = j * W + i; if (sl.labels[q] === c.id && nearCut[q]) { byCut = true; break; } }
    if (area >= 0.15 && ext >= 0.9) push("sliver", byCut ? "warn" : "info", `fill thinner than 0.9 L (${f3(area)} u², ${f3(ext)} long) at ${[(c.sx / c.n + 0.5) / S, (c.sy / c.n + 0.5) / S].map(f3)}${byCut ? "" : " between knockouts (the knockout drawing's own angle)"}`,
      { value: f3(area), where: { point: [(c.sx / c.n + 0.5) / S, (c.sy / c.n + 0.5) / S].map(f3) }, fix: "Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant." });
  }
  const space = not(F), spaceO = dilate(thin(not(O), RW), W, W, 0.3 * S);
  const thinSpace = and(and(thin(space, RW), not(spaceO)), m.silF.sil.map((v, q) => v || m.distInkF[q] < 0.6 * S ? 1 : 0));
  for (const c of components(thinSpace, W, W, 8).comps) {
    const edge = Math.ceil(RW * S) + 2;   // space against the canvas edge is not a hairline (the edge bounds it, not ink)
    if (c.box[0] <= edge || c.box[1] <= edge || c.box[2] >= W - 1 - edge || c.box[3] >= W - 1 - edge) continue;
    const area = c.n / S / S, ext = Math.max(c.box[2] - c.box[0], c.box[3] - c.box[1]) / S;
    if (area >= 0.15 && ext >= 0.9) push("hairline-space", "warn", `space thinner than 0.8 L (${f3(area)} u², ${f3(ext)} long) at ${[(c.sx / c.n + 0.5) / S, (c.sy / c.n + 0.5) / S].map(f3)}`,
      { value: f3(area), where: { point: [(c.sx / c.n + 0.5) / S, (c.sy / c.n + 0.5) / S].map(f3) }, fix: "Rule 5: no white narrower than 0.8 L except a designed gap or knockout (one line): draw it to the other part's centre-line so the space closes, or open it to one line." });
  }
  // islands: a speck of fill (under 1 u²) whose whole edge is cut space inside the solid, left where cuts meet
  // (4-connected at 75% coverage: a speck joined to a face by a hair of antialiasing still reads as a speck)
  if (!lineGlyphIcon(icon)) { const F75 = binary(m.fR.data, 0.75), fc = components(F75, W, W, 4); for (const c of fc.comps) {
    const area = c.n / S / S; if (area >= 1 || area < 0.01) continue;
    let edge = 0, cut = 0;
    for (let j = c.box[1]; j <= c.box[3]; j++) for (let i = c.box[0]; i <= c.box[2]; i++) {
      if (fc.labels[j * W + i] !== c.id) continue;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= W || b >= W) { edge++; continue; } const q = b * W + a; if (!F75[q]) { edge++; if (Sd[q]) cut++; } }
    }
    if (!edge || cut / edge < 0.8) continue;
    const P = [(c.sx / c.n + 0.5) / S, (c.sy / c.n + 0.5) / S];
    push("island", "warn", `an island of fill (${f3(area)} u²) cut off at ${P.map(f3)}`, { value: f3(area), where: { point: P.map(f3) },
      fix: "Cuts or gaps meet here and leave a speck of the solid: end them on each other's centre-lines, give the gap's join a round or square corner that covers the junction, or run one cut through it, so the meeting is clean space." });
  } }
  // closed gaps: outline parts that are separate but touch in the filled variant (not one inside the other)
  {
    const oc = components(O, W, W, 8), fc = components(F, W, W, 8);
    const big = oc.comps.filter(c => c.n / S / S >= 0.15);
    const byF = new Map();
    for (const c of big) {
      const tally = new Map(); let inF = 0;
      for (let q = 0; q < W * W; q++) if (oc.labels[q] === c.id && F[q]) { inF++; tally.set(fc.labels[q], (tally.get(fc.labels[q]) ?? 0) + 1); }
      if (inF < c.n * 0.3) continue;
      const [fid] = [...tally].sort((a, b) => b[1] - a[1])[0];
      (byF.get(fid) ?? byF.set(fid, []).get(fid)).push(c);
    }
    for (const [fid, list] of byF) {
      if (list.length < 2) continue;
      // nested parts: a part inside another's silhouette, or inside the solid, joins it by design
      const silOf = c => { const b = new Uint8Array(W * W); for (let q = 0; q < W * W; q++) b[q] = oc.labels[q] === c.id ? 1 : 0; return dilate(silhouette(b, W, W).sil, W, W, 0.3 * S); };
      const sils = list.map(silOf);
      const free = list.filter((c, k) => {
        let inOther = 0, inSolid = 0;
        for (let q = 0; q < W * W; q++) if (oc.labels[q] === c.id) { if (sils.some((s, j) => j !== k && s[q])) inOther++; if (m.distSd[q] / S < 0.3) inSolid++; }
        return inOther < c.n * 0.8 && inSolid < c.n * 0.8;
      });
      if (free.length < 2 && !(lineGlyphIcon(icon) && list.length >= 2)) continue;
      const parts = (free.length >= 2 ? free : list).slice(0, 3);
      // where: the filled ink close to both parts
      const dA = edt(parts[0] && oc.labels.map(l => l === parts[0].id ? 1 : 0), W, W), dB = edt(oc.labels.map(l => l === parts[1].id ? 1 : 0), W, W);
      let best = null; for (let q = 0; q < W * W; q++) if (F[q] && fc.labels[q] === fid) { const s = Math.max(dA[q], dB[q]); if (!best || s < best.s) best = { s, q }; }
      const gapO = (() => { let g = Infinity; for (let q = 0; q < W * W; q++) if (oc.labels[q] === parts[1].id) g = Math.min(g, dA[q]); return g / S; })();
      push("closed-gap", "warn", `outline parts at ${parts.map(c => [(c.sx / c.n + 0.5) / S, (c.sy / c.n + 0.5) / S].map(f3).join(",")).join(" and ")} (${f3(gapO)} apart in the outline) touch in the filled variant near ${best ? pxPt(best.q).map(f3) : "?"}`,
        { value: f3(gapO), where: { point: best ? pxPt(best.q).map(f3) : null }, fix: "A heavier line or a solid closes the outline's gap: keep the part beside the body a line at the icon weight (no fill), add a data-filled gap/halo where it meets the body, or retract the free end (data-ends unset)." });
    }
  }

  // counters: outline holes that are not filled on purpose but close in the filled variant
  for (const h of m.silO.holes) {
    const area = h.n / S / S; if (area < 0.25) continue;
    let inSd = 0, neg = 0; const hb = new Uint8Array(W * W);
    for (let q = 0; q < W * W; q++) if (m.silO.labels[q] === h.id) { if (Sd[q]) inSd++; if (!F[q]) { neg++; hb[q] = 1; } }
    if (inSd >= h.n * 0.5) continue;
    const dIn = edtInside(hb, W, W); let wmax = 0; for (let q = 0; q < W * W; q++) if (hb[q] && dIn[q] > wmax) wmax = dIn[q];
    const ratio = neg / h.n, wFilled = 2 * wmax / S;
    if (ratio < 0.45 || (wFilled < 0.75 && area >= 0.6)) push("counter", "warn", `a counter of ${f3(area)} u² at ${[(h.sx / h.n + 0.5) / S, (h.sy / h.n + 0.5) / S].map(f3)} keeps ${Math.round(ratio * 100)}% of its space in the filled variant (widest ${f3(wFilled)})`,
      { value: f3(ratio), expected: "≥ 0.45 and ≥ 0.75 wide", where: { point: [(h.sx / h.n + 0.5) / S, (h.sy / h.n + 0.5) / S].map(f3) }, fix: "The heavier filled line closes this counter: fill it on purpose (make the enclosing shape data-filled=\"solid\" and knock its content out) or open it so 1px survives the 1.5 line." });
  }

  // ---- the constructions of filled3/RULES.md (2026-11-30) ----
  // flat (rule 1): one path, nonzero, nothing else
  if (m.flat?.length) push("flat", "error", `the built filled file is not one closed path: ${m.flat.join("; ")}`,
    { value: m.flat, fix: "generate.mjs writes the filled variant through filled-geometry.mjs as one nonzero path; rebuild (npm run build -w @area/icons)." });
  if (!lineGlyphIcon(icon) && isOff(icon)) {
    const g = icon.elements.find(e => (e.role === "gap" || e.role === "cut") && SLASH_GAPS.includes(normaliseD(e.d ?? "")));
    const sign = g ? ([0, 2].includes(SLASH_GAPS.indexOf(normaliseD(g.d))) ? 1 : -1) : 1;
    // slash-body (rule 6): the body keeps at least 80% of its ink, and the piece beyond the gap stays
    const neg = m.negatives ? dilate(m.negatives, W, W, 0.15 * S) : new Uint8Array(W * W);
    let body = 0, lost = 0, beyond = 0, beyondKept = 0;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i; if (!Sd[q] || neg[q]) continue;
      const s = sign * (((i + 0.5) / S) - ((j + 0.5) / S)) / Math.SQRT2;
      body++; if (!F[q] && s > -HW) lost++;
      if (s > 3 * HW) { beyond++; if (F[q]) beyondKept++; }
    }
    if (body) {
      const kept = 1 - lost / body, piece = beyond ? beyondKept / beyond : 1;
      m.slashBody = { kept: f3(kept), beyond: f3(beyond / S / S), piece: f3(piece) };
      if (kept < 0.8) push("slash-body", "warn", `the slash's gap leaves the body ${Math.round(kept * 100)}% of its ink (rule 6: at least 80%)`, { value: f3(kept), expected: 0.8, fix: "Redraw the filled body so the slash's one gap takes less of it (rule 6)." });
      if (beyond / S / S >= 0.8 && piece < 0.6) push("slash-body", "warn", `the piece of the body beyond the slash's gap keeps ${Math.round(piece * 100)}% of its ink (${f3(beyond / S / S)} u²): it nearly vanishes`,
        { value: f3(piece), expected: "≥ 0.6", fix: "Both pieces of the body stay (rule 6): redraw the part beyond the gap for the filled variant." });
    }
  }

  // missed fill: a line glyph with a large empty enclosed body
  if (lineGlyphIcon(icon)) {
    const big = m.silO.holes.map(h => ({ h, area: h.n / S / S })).sort((a, b) => b.area - a.area)[0];
    if (big && big.area >= 12) push("missed-fill", "info", `line glyph with an enclosed body of ${f3(big.area)} u² (${Math.round(big.area / m.silOArea * 100)}% of its silhouette) left open in the filled variant`,
      { value: f3(big.area), data: { share: f3(big.area / m.silOArea) }, fix: "If the enclosed shape is the object (a body, a container), mark it data-filled=\"solid\" and knock its marks out; a ring or frame whose content is a line drawing stays a line glyph (construction-system: Where negative space goes)." });
  }

  // negative: more of the solid knocked out than kept (measured inside the solid layer, so a frame kept as lines
  // round a small filled subject is not a negative)
  if (!lineGlyphIcon(icon) && m.solidArea > 4) {
    let kept = 0; for (let q = 0; q < W * W; q++) if (Sd[q] && F[q]) kept++;
    const frac = 1 - kept / S / S / m.solidArea;
    m.whiteFrac = frac;
    if (frac > 0.45) push("negative", "warn", `${Math.round(frac * 100)}% of the solid is cut away: the filled variant reads as a negative`,
      { value: f3(frac), expected: "≤ 0.45", fix: "Fill the body only and keep its secondary parts as lines (owner-preferences: filled means more ink where the identity is); fewer or narrower cut-outs." });
  }
  return out;
}
const lineGlyphIcon = icon => icon.lineGlyph;

// ---------------------------------------------------------------- classification
export const CLASSES = {
  line: "Line glyph: every stroke at 1.5, dots grown (no solid)",
  slashed: "Slashed: a solid body parted from the shared slash (fill + slash gap)",
  "front-halo": "Front part parted by a halo (data-halo solid or halo line) from the solid behind",
  "subject-in-frame": "Frame or container kept as lines, a small subject or accessory filled (solid under 40% of the silhouette)",
  "body+parts": "Solid body with secondary parts kept as lines (handles, tabs, pegs, stems, lids)",
  "body+layers": "Solid body with layer cuts or gaps (faces of equal standing, a part in front)",
  "body+knockout": "Solid body with marks knocked out (knockout, hole, inset)",
  solid: "Solid body, nothing cut and no lines beside it",
};
export function classify(icon, m) {
  const roles = new Set(icon.elements.map(e => e.role).filter(Boolean));
  // a line beside the solid: an unmarked stroke with at least 1 unit of its centre-line more than 0.3 outside the solid
  const plainOutside = icon.elements.some(el => !el.role && el.inOutline && el.paint !== "fill" && polylinesOf(el).reduce((a, pts) => a + pts.filter(p => at(m.distSd, p) / S > 0.3).length, 0) * 0.05 >= 1);
  const halo = roles.has("halo") || icon.elements.some(e => e.halo && e.solid);
  const slash = isOff(icon);
  const openSolid = icon.elements.some(e => e.solid && e.subpaths.some(sp => !sp.closed && sp.segments.length > 1));
  const features = [...roles].sort();
  if (plainOutside) features.push("lines-beside");
  if (openSolid) features.push("open-solid");
  if (icon.elements.some(e => e.role === "stroke")) features.push("split-ink");
  let cls;
  if (icon.lineGlyph) cls = "line";
  else if (slash) cls = "slashed";
  else if (halo) cls = "front-halo";
  else if (m.solidFrac < 0.4 && plainOutside) cls = "subject-in-frame";
  else if (plainOutside) cls = "body+parts";
  else if (roles.has("cut") || roles.has("gap")) cls = "body+layers";
  else if (roles.has("knockout") || roles.has("hole") || roles.has("inset")) cls = "body+knockout";
  else cls = "solid";
  return { cls, features };
}
const isSlashLine = el => el.paint === "stroke" && !el.role && el.subpaths.length === 1 && el.subpaths[0].segments.length === 1 && el.subpaths[0].segments[0].type === "L"
  && (() => { const s = el.subpaths[0].segments[0], dx = s.p1[0] - s.p0[0], dy = s.p1[1] - s.p0[1]; return Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.01 && Math.abs(dx) >= 8; })();
const SLASH_GAPS = ["M0.909 -0.682L16.909 15.318", "M-0.682 0.909L15.318 16.909", "M15.091 -0.682L-0.909 15.318", "M16.682 0.909L0.682 16.909"].map(normaliseD);
/** A slashed icon: the shared slash (either diagonal, ≥ 8 long) and an "off" name, data-off, or the shared slash gap. */
export const isOff = icon => icon.elements.some(isSlashLine) && (/(^|-)off(-|$)/.test(icon.name) || icon.attrs?.["data-off"] !== undefined || icon.elements.some(e => (e.role === "gap" || e.role === "cut") && SLASH_GAPS.includes(normaliseD(e.d ?? ""))));

// ---------------------------------------------------------------- set rules
function families(icons) {
  const byName = new Map(icons.map(i => [i.name, i])), fam = new Map();
  for (const i of icons) {
    const p = i.name.split("-");
    for (let k = p.length - 1; k >= 1; k--) { const base = p.slice(0, k).join("-"); if (byName.has(base)) { (fam.get(base) ?? fam.set(base, []).get(base)).push(i); i._base = base; break; } }
  }
  return fam;
}
const elKey = el => el.tag === "path" ? "p:" + normaliseD(el.d ?? "") : el.tag + ":" + ["cx", "cy", "r", "x", "y", "width", "height", "rx"].map(k => el.attrs[k] ?? "").join(",");
const suffixOf = (name, base) => name.slice(base.length + 1);

export function setFindings(icons, M) {
  const out = [], push = (icon, rule, severity, message, extra = {}) => out.push(finding({ icon, check: CHECK, severity, message, ...extra, data: { rule, ...(extra.data ?? {}) } }));
  const byName = new Map(icons.map(i => [i.name, i]));
  const fam = families(icons);

  // family: the base's elements keep their filled role in every member; members follow the base's body treatment
  for (const [baseName, members] of fam) {
    const base = byName.get(baseName), bm = M.get(baseName); if (!bm) continue;
    const baseRoles = new Map(base.elements.map(e => [elKey(e), e.role ?? "line-drawn"]));
    const bodyOf = n => (M.get(n)?.lineGlyph ? "line glyph" : "solid body");
    for (const mem of members) {
      const mm = M.get(mem.name); if (!mm) continue;
      if (bodyOf(baseName) === "solid body" && bodyOf(mem.name) === "line glyph" && mm.maxHole >= 4) {   // only a member with a body that could fill
        const peers = members.filter(x => M.get(x.name)), same = peers.filter(x => bodyOf(x.name) === bodyOf(baseName)).length;
        // a warn when the family really follows its base (≥ 2 members and ≥ 60%); else info (a name prefix, not a family)
        push(mem.name, "family", same >= 2 && same / peers.length >= 0.6 ? "warn" : "info", `filled as a ${bodyOf(mem.name)}, but its base ${baseName} is a ${bodyOf(baseName)} (${same} of ${peers.length} ${baseName}-* members follow the base)`,
          { value: bodyOf(mem.name), expected: bodyOf(baseName), data: { base: baseName }, fix: bodyOf(baseName) === "solid body" ? `Copy ${baseName}'s data-filled roles onto the shared elements (the body data-filled="solid", its marks knockouts) so the member fills like its base.` : `Drop the solid role: ${baseName} fills by weight, so its members do too.` });
      }
      const diffs = [];
      if (!isOff(mem) && !mm.lineGlyph && !bm.lineGlyph) mem.elements.forEach((e, ei) => {
        if (!e.inOutline) return;
        const k = elKey(e); if (!baseRoles.has(k)) return;
        const br = baseRoles.get(k), mr = e.role ?? "line-drawn";
        if (br !== mr) diffs.push({ ei, br, mr });
      });
      if (diffs.length) push(mem.name, "family", "warn", `shares ${diffs.length} element(s) with ${baseName} but fills them differently: ${diffs.map(d => `element ${d.ei} ${d.mr} (base: ${d.br})`).join("; ")}`,
        { data: { base: baseName, diffs }, where: { element: diffs[0].ei }, fix: `Give ${diffs.map(d => `element ${d.ei} ${d.br === "line-drawn" ? "no data-filled" : `data-filled="${d.br}"`}`).join(", ")} as in ${baseName}, unless the modifier forces it (record why in the spec).` });
    }
  }

  // modifier: a suffix (add, check, off, search, lock, sync…) treated the same way across families
  const mods = new Map();
  for (const [baseName, members] of fam) {
    const base = byName.get(baseName), keys = new Set(base.elements.map(elKey));
    for (const mem of members) {
      const mm = M.get(mem.name); if (!mm) continue;
      const suffix = suffixOf(mem.name, baseName); if (suffix.includes("-") && !/^(add|check|x|search|lock|sync)$/.test(suffix.split("-").at(-1))) continue;
      if (/^(off|circle|square|filled|open)$/.test(suffix) || isOff(mem)) continue;   // a slash (slash rule) or a container, not a mark
      const key = suffix.split("-").at(-1);
      // a modifier's elements: new to the member, small (≤ 7 across), and not a redraw of a base element
      const extra = mem.elements.map((e, ei) => ({ e, ei })).filter(({ e }) => !keys.has(elKey(e)) && e.bbox && Math.max(e.bbox[2] - e.bbox[0], e.bbox[3] - e.bbox[1]) <= 7
        && !base.elements.some(b => outlineDistance(e, b, 0.05) <= 0.05));
      if (!extra.length) continue;
      // marks only: outline-only lines are not drawn filled, and cuts or gaps are layer lines, not marks
      const drawn = extra.filter(({ e }) => e.inOutline && !e.solid && !["line", "cut", "gap"].includes(e.role));
      if (mm.lineGlyph) continue;   // a line glyph's modifier is a heavier line like the rest
      // a filled-only badge disc with the mark cut out of it (a gap, knockout or hole inside the disc's box)
      const inBox = (a, b) => a.bbox && b.bbox && a.bbox[0] >= b.bbox[0] - 0.01 && a.bbox[1] >= b.bbox[1] - 0.01 && a.bbox[2] <= b.bbox[2] + 0.01 && a.bbox[3] <= b.bbox[3] + 0.01;
      const disc = extra.find(({ e }) => e.solid && !e.inOutline && mem.elements.some(c => ["gap", "knockout", "hole"].includes(c.role) && c !== e && inBox(c, e)));
      if (disc) { (mods.get(key) ?? mods.set(key, []).get(key)).push({ icon: mem.name, base: baseName, sig: "beside: filled disc, mark cut out", over: "beside", el: disc.ei }); continue; }
      if (!drawn.length) continue;
      const f = Math.max(...drawn.map(({ ei }) => mm.elOver[ei]));
      const place = f >= 0.85 ? "inside" : f > 0.15 ? "crossing" : "beside";
      const haloKeys = new Set(mem.elements.filter(e => e.role === "halo").map(elKey)), fronts = mem.elements.some(e => e.halo && e.solid);
      const treat = ({ e }) => ["knockout", "hole", "inset", "cut"].includes(e.role) ? "negative" : haloKeys.has(elKey(e)) || fronts ? "ink + halo" : "ink";
      // beside or crossing the body, a halo only parts the mark where it touches: ink either way
      const sig = `${place}: ${[...new Set(drawn.map(treat).map(t => place !== "inside" && t === "ink + halo" ? "ink" : t))].sort().join(" & ")}`;
      const over = place;
      (mods.get(key) ?? mods.set(key, []).get(key)).push({ icon: mem.name, base: baseName, sig, over, el: drawn[0].ei });
    }
  }
  const modSummary = [];
  for (const [key, list] of mods) {
    if (list.length < 3) continue;
    for (const place of ["inside", "crossing", "beside"]) {
      const L = list.filter(x => x.over === place); if (L.length < 3) continue;
      const tally = new Map(); for (const x of L) tally.set(x.sig, (tally.get(x.sig) ?? 0) + 1);
      const [majSig, majN] = [...tally].sort((a, b) => b[1] - a[1])[0];
      modSummary.push({ modifier: key, placement: place, majority: majSig, n: L.length, tally: Object.fromEntries(tally) });
      if (majN < 3 || majN / L.length < 0.6) continue;
      for (const x of L) if (x.sig !== majSig) push(x.icon, "modifier", "warn", `-${key} mark is "${x.sig}"; ${majN} of ${L.length} -${key} icons ${place} the body are "${majSig}"`,
        { value: x.sig, expected: majSig, where: { element: x.el }, data: { modifier: key }, fix: `Treat the -${key} mark like the majority (${majSig}): ${majSig.includes("negative") ? "data-filled=\"knockout\" on the mark (inset if it must sit wholly on the body)" : majSig.includes("halo") ? "keep the mark ink and add its data-filled=\"halo\" copy so the body is cut back one line round it" : "the mark stays an unmarked line"}.` });
    }
  }

  // slash: the shared slash and its gap
  const slashes = [];
  for (const icon of icons) { const m = M.get(icon.name); if (m?.slashInfo) slashes.push({ icon: icon.name, ...m.slashInfo }); }
  const slashD = (() => { const t = new Map(); for (const x of slashes) t.set(x.d, (t.get(x.d) ?? 0) + 1); return [...t].sort((a, b) => b[1] - a[1])[0]?.[0]; })();
  for (const x of slashes) {
    if (x.d !== slashD) push(x.icon, "slash", "info", `slash drawn as ${x.d}; the shared slash is ${slashD}`, { value: x.d, expected: slashD, where: { element: x.el }, fix: "Use the shared slash (M2 2L14 14) unless the keyline forces another (video-off: record it)." });
    if (x.solid && x.gapKind === "no gap") push(x.icon, "slash", "warn", "slashed solid with no slash gap: the slash merges into the fill", { where: { element: x.el }, fix: "Add the shared slash gap: <path data-filled=\"gap\" d=\"M0.909 -0.682L16.909 15.318\" …/> (or the -below copy where the upper side leaves a strip thinner than a line)." });
    if (x.solid && x.above !== null && Math.abs(x.above - 1.125) > 0.05 * 1.125 + 0.035 && x.gapKind.startsWith("slash gap (above)")) push(x.icon, "slash", "warn", `the slash gap measures ${f3(x.above)} (rule 2: one line, 1.125 ± 0.05 L)`, { value: f3(x.above), expected: 1.125, where: { element: x.el }, fix: "Use the shared slash gap unchanged (generate.mjs SLASH_GAP, shifted one weight) and check no unmarked line is drawn into it." });
    if (x.solid && x.below !== null && x.below > 0 && x.below < 0.6) push(x.icon, "slash", "warn", `a ${f3(x.below)} hairline of space between the slash and the fill on its ungapped side`, { value: f3(x.below), expected: "0 (fill meets the slash) or ≥ 1.125", where: { element: x.el }, fix: "On the slash's lower-left the fill should meet the slash: draw the cut-away part (the fill or knockout that stops short) to the slash's centre-line, or move the detail one line away." });
  }

  // part treatment: the same mark over a solid takes the same treatment everywhere
  const parts = new Map();
  for (const icon of icons) { const m = M.get(icon.name); for (const x of m?.partList ?? []) (parts.get(x.key) ?? parts.set(x.key, []).get(x.key)).push({ icon: icon.name, ...x }); }
  const partSummary = [];
  for (const [key, list] of parts) {
    const tally = new Map(); for (const x of list) tally.set(x.t, (tally.get(x.t) ?? 0) + 1);
    const sorted = [...tally].sort((a, b) => b[1] - a[1]), [maj, majN] = sorted[0];
    partSummary.push({ part: key, n: list.length, tally: Object.fromEntries(tally) });
    if (list.length < 4 || majN / list.length < 0.6) continue;
    for (const x of list) if (x.t !== maj) push(x.icon, "part-treatment", "warn", `${key.split(" ")[0]} ${key.includes("over") ? "over the solid" : "beside the solid"} is ${x.t}; ${majN} of ${list.length} are ${maj}`,
      { value: x.t, expected: maj, where: { element: x.el, point: x.c.map(f3) }, data: { part: key }, fix: maj === "knockout" ? `data-filled="knockout" on element ${x.el}` : maj === "line" || maj === "ink" ? `remove element ${x.el}'s data-filled role so it stays a line beside the body` : `data-filled="${maj}" on element ${x.el}` });
  }

  // dot ladder: dots in the built filled files
  const dotR = new Map();
  for (const icon of icons) { const m = M.get(icon.name); if (!m) continue; for (const r of m.dotRadii ?? []) (dotR.get(r) ?? dotR.set(r, []).get(r)).push(icon.name); }
  const dotLadder = [...dotR].map(([r, names]) => ({ r, n: names.length, icons: names.length <= 6 ? names : undefined })).sort((a, b) => a.r - b.r);
  for (const { r, n, icons: names } of dotLadder) if (n < 3) for (const name of names) push(name, "dot-ladder", "warn", `a filled dot of r ${r} (only ${n} in the set)`, { value: r, expected: dotLadder.filter(d => d.n >= 3).map(d => d.r), fix: "Use a ladder dot (⌀1.5 or ⌀2 by role in the source; the filled build grows a line glyph's dots by 0.1875)." });

  // balance within class; weight ratio; centroid shift
  const byClass = new Map(); for (const [name, m] of M) (byClass.get(m.cls) ?? byClass.set(m.cls, []).get(m.cls)).push(m);
  const balance = [];
  for (const [cls, list] of byClass) {
    if (list.length < 8) continue;
    const stat = f => { const v = list.map(f), md = median(v), md2 = mad(v, md); return { md, mad: md2, z: x => modifiedZ(f(x), md, md2) }; };
    const R = stat(m => m.ratio), D = stat(m => m.density), A = stat(m => Math.sqrt(m.dil2)), C = stat(m => Math.hypot(m.cF[0] - 8, m.cF[1] - 8));
    balance.push({ cls, n: list.length, ratio: f3(R.md), density: f3(D.md), apparent: f3(A.md), centroidOff: f3(C.md) });
    for (const m of list) {
      const zr = R.z(m), zd = D.z(m), za = A.z(m), zc = C.z(m);
      m.z = { ratio: f3(zr), density: f3(zd), apparent: f3(za), centroid: f3(zc) };
      if (zr > 3.5 && zd > 2.5) push(m.name, "balance", "warn", `heavy for its class (${cls}): filled/outline ink ${f3(m.ratio)} (class median ${f3(R.md)}, z ${f3(zr)}), density ${f3(m.density)} (z ${f3(zd)})`, { value: f3(m.ratio), expected: f3(R.md), data: { cls }, fix: "A black blob among lighter neighbours: keep secondary parts as lines (only the body fills) or knock the body's marks out." });
      if (cls === "line" && m.ratio < 1.05) push(m.name, "weight-ratio", m.maxHole >= 4 ? "warn" : "info", `filled is the outline: filled/outline ink ${f3(m.ratio)} (line glyphs gain about ${f3(R.md)})`, { value: f3(m.ratio), expected: f3(R.md), data: { cls }, fix: "Nothing thickens in the filled variant: its strokes are not drawn as strokes (fills, data-ends keep), so give it a filled treatment (a solid with knockouts, or stroked lines that thicken)." });
      if (cls !== "line" && zr < -3.5) push(m.name, "weight-ratio", "warn", `barely heavier than its outline for its class (${cls}): filled/outline ink ${f3(m.ratio)} (class median ${f3(R.md)}, z ${f3(zr)})`, { value: f3(m.ratio), expected: f3(R.md), data: { cls }, fix: "Little of the body fills: fill the mass that names the icon (data-filled=\"solid\" on the body), or the frame's subject." });
      if (za < -3.5 && zd < -2.5) push(m.name, "balance", "info", `filled reads small and light for its class (${cls}): √(dilated area) ${f3(Math.sqrt(m.dil2))} (z ${f3(za)}), density z ${f3(zd)}`, { data: { cls } });
    }
  }
  for (const [, m] of M) m.shift = m.cO && m.cF ? Math.hypot(m.cF[0] - m.cO[0], m.cF[1] - m.cO[1]) : 0;
  for (const [cls, list] of byClass) {
    const v = list.map(m => m.shift), md = median(v), md2 = mad(v, md);
    for (const m of list) {
      const z = modifiedZ(m.shift, md, md2);
      if (m.shift > 0.5 && z > 3.5) push(m.name, "centroid-shift", "info", `filled ink centre moves ${f3(m.shift)} from the outline's (${m.cO.map(f3)} → ${m.cF.map(f3)}); class ${cls} median ${f3(md)}, z ${f3(z)}`, { value: f3(m.shift), expected: `≈ ${f3(md)}`, where: { point: m.cF.map(f3) }, data: { cls }, fix: "The fill lands on one side only: check that the mass that fills is the one that names the icon (a secondary part filled, or the body left as lines), and that the filled icon still sits centred beside its neighbours." });
    }
  }
  return { findings: out, modSummary, partSummary, slashes, dotLadder, balance };
}

// Per-icon inputs of the set rules, read from the rasters before they are dropped.
function probes(icon, m) {
  const k4 = S / 4; m.sd4 = new Uint8Array(64 * 64);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { let n = 0; for (let b = 0; b < k4; b++) for (let a = 0; a < k4; a++) n += m.Sd[(j * k4 + b) * W + i * k4 + a]; m.sd4[j * 64 + i] = n * 2 >= k4 * k4 ? 1 : 0; }
  m.elOver = icon.elements.map(e => { if (e.attrs?.["data-bite"] !== undefined) return 0;   // bitten round: beside the body
 const pts = polylinesOf(e).flat(); return pts.length ? pts.filter(p => at(m.distSdBg, p) / S > 0.3).length / pts.length : 0; });
  m.partList = [];
  if (!m.lineGlyph && !isOff(icon)) {
    let mk = []; try { mk = marks(icon); } catch { mk = []; }
    for (const k of mk) {
      if (!["plus", "x", "check", "chevron", "arrowhead"].includes(k.kind)) continue;
      const el = icon.elements[k.el]; if (!el || el.role === "line") continue;   // outline-only: its filled copy is another element
      if (el.attrs?.["data-bite"] !== undefined) continue;   // a corner mark bites the body (generate.mjs): its own treatment
      const over = at(m.distSdBg, k.centre) / S > 0.3 || !!at(m.Sd, k.centre);
      m.partList.push({ key: `${k.kind} ${over ? "over" : "beside"}`, t: el.role ?? (el.inOutline ? "line" : "?"), el: k.el, c: k.centre });
    }
    for (const d of srcDots(icon)) {
      if (icon.elements[d.ei].role === "line") continue;
      const over = at(m.distSdBg, d.centre) / S > 0.3;
      m.partList.push({ key: `dot ⌀${f3(2 * d.r)} ${over ? "over" : "beside"}`, t: icon.elements[d.ei].role ?? "ink", el: d.ei, c: d.centre });
    }
  }
  if (isOff(icon)) {
    const si = icon.elements.findIndex(isSlashLine), sl = icon.elements[si], s = sl.subpaths[0].segments[0];
    const gaps = icon.elements.filter(e => (e.role === "gap" || e.role === "cut") && e.subpaths[0]?.segments.length === 1 && e.subpaths[0].segments[0].type === "L");
    const gk = gaps.map(g => SLASH_GAPS.indexOf(normaliseD(g.d)));
    const gapKind = gk.some(k => k === 0 || k === 2) ? "slash gap (above)" : gk.some(k => k === 1 || k === 3) ? "slash gap (below)" : gaps.length ? "own gap" : "no gap";
    const dir = [(s.p1[0] - s.p0[0]), (s.p1[1] - s.p0[1])], l = Math.hypot(...dir), u = [dir[0] / l, dir[1] / l];
    let n = [u[1], -u[0]];
    const g0 = gaps.find(g => SLASH_GAPS.includes(normaliseD(g.d)));
    if (g0) { const q = g0.subpaths[0].segments[0].p0, side = (q[0] - s.p0[0]) * n[0] + (q[1] - s.p0[1]) * n[1]; if (side < 0) n = [-n[0], -n[1]]; }
    const side = sgn => { const ws = []; for (let t = 0.15; t <= 0.85; t += 0.02) { const P = [s.p0[0] + dir[0] * t, s.p0[1] + dir[1] * t]; let w = null, s0 = null; for (let d = 0; d < 3.5; d += 1 / (2 * S)) { const Q = [P[0] + n[0] * d * sgn, P[1] + n[1] * d * sgn]; const ink = at(m.F, Q); if (s0 === null) { if (!ink) s0 = d; else if (d > HW + 0.3) break; continue; } if (ink) { w = d - s0; break; } if (!at(m.Sd, Q) && at(m.distSd, Q) / S > 0.8) break; } if (w !== null) ws.push(w); } return ws.length >= 3 ? median(ws) : null; };
    m.slashInfo = { d: normaliseD(sl.d), gapKind, above: side(1), below: side(-1), solid: !m.lineGlyph, el: si };
  }
}

// ---------------------------------------------------------------- every master
/** Rule 5 across the masters a filled component carries (one per line width, generate.mjs MASTER_W): a fleck of white
 *  (an enclosed hole) or an island of ink under 0.3 L² that some masters have and others do not is a scrap a cut left,
 *  not a drawn part (a drawn dot or hole is in every master). ds: the masters' path data; ws: their lines.
 *  Returns [{ kind, at, area, masters }] for each such spot. */
export function masterIslands(ds, ws) {
  const spots = ds.map((d, k) => {
    const r = renderSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="${d}" fill="currentColor"/></svg>`, { scale: S });
    const F = binary(r.data), out = [], lim = 0.3 * ws[k] * ws[k];
    // every island and hole (to match a drawn one at any size), the small ones flagged
    for (const c of components(F, W, W, 8).comps) if (c.n / S / S >= 0.016) out.push({ kind: "ink", at: [(c.sx / c.n + 0.5) / S, (c.sy / c.n + 0.5) / S], area: c.n / S / S, small: c.n / S / S < lim });
    for (const h of silhouette(F, W, W).holes) if (h.n / S / S >= 0.016) out.push({ kind: "white", at: [(h.sx / h.n + 0.5) / S, (h.sy / h.n + 0.5) / S], area: h.n / S / S, small: h.n / S / S < lim });
    return out;
  });
  const res = [];
  spots.forEach((list, k) => { for (const sp of list.filter(x => x.small)) {
    // the same spot: the same kind, within 0.6, and of a like size (a ring's centre is not a speck in its hole)
    const inMasters = spots.map(l => l.some(o => o.kind === sp.kind && Math.hypot(o.at[0] - sp.at[0], o.at[1] - sp.at[1]) < 0.6 && o.area < 4 * sp.area + 0.05 && sp.area < 4 * o.area + 0.05));
    if (inMasters.every(Boolean)) continue;
    if (res.some(o => o.kind === sp.kind && Math.hypot(o.at[0] - sp.at[0], o.at[1] - sp.at[1]) < 0.6)) continue;
    res.push({ kind: sp.kind, at: sp.at.map(f3), area: f3(sp.area), masters: inMasters.flatMap((b, i) => b ? [ws[i]] : []) });
  } });
  return res;
}

// ---------------------------------------------------------------- run
/** The size-curve dots in a built filled file (at 16, where a dot's r is its drawn r): unstroked circles of r ≤ 1.25
 *  (the generator's dot rule) in an icon whose dots are not data-dot="free". The stroke is inherited, since the files
 *  carry the shared stroke on the root. */
export function dotRadii(icon, filled) {
  if (icon.attrs?.["data-dot"] === "free") return [];
  const out = [];
  const walk = (n, stroke) => {
    if (n.tag === "clipPath") return;
    const s = n.attrs.stroke ?? stroke;
    if (n.tag === "circle" && s === "none" && Number(n.attrs.r) <= 1.25) out.push(f3(Number(n.attrs.r)));
    for (const c of n.children) walk(c, s);
  };
  walk(parseSvg(filled), "none");
  return out;
}
export function loadBuilt(dist, name, size = 16) {
  const o = join(dist, String(size), name + ".svg"), f = join(dist, String(size), name + "-filled.svg");
  return existsSync(o) && existsSync(f) ? { o: readFileSync(o, "utf8"), f: readFileSync(f, "utf8") } : null;
}
export function analyse({ dist = DEFAULT_DIST, sources, icons: given, only = null, log = () => {} } = {}) {
  const icons = given ?? loadIcons(sources ? { dir: sources } : {});
  const M = new Map(), findings = [], missing = [];
  const t0 = performance.now();
  for (const icon of icons) {
    if (icon.kind !== "source") continue;
    const b = loadBuilt(dist, icon.name);
    if (!b) { missing.push(icon.name); continue; }
    const m = measure(icon, b.o, b.f);
    m.dotRadii = dotRadii(icon, b.f);
    const { cls, features } = classify(icon, m);
    m.cls = cls; m.features = features;
    const fs = only && !only.includes(icon.name) ? [] : iconFindings(icon, m);
    findings.push(...fs);
    probes(icon, m);
    m.sheetData = null;
    for (const k of ["oR", "fR", "O", "F", "Sd", "distInkF", "distBgF", "distSd", "distSdBg", "silO", "silF", "marks", "markKinds", "negatives", "cutLike"]) delete m[k];
    M.set(icon.name, m);
  }
  log(`  measured ${M.size} icons in ${((performance.now() - t0) / 1000).toFixed(1)} s${missing.length ? `; ${missing.length} without a built file` : ""}`);
  // master-islands (rule 5 over every master a filled component carries, not only the four raw SVG sizes): the masters
  // are read from the generated component (src/generated/icons/<name>.tsx, `const D = [...]`), their lines from runtime.ts
  const GEN = join(ICONS_ROOT, "src/generated"), t1 = performance.now();
  if (existsSync(join(GEN, "runtime.ts"))) {
    const ws = JSON.parse(readFileSync(join(GEN, "runtime.ts"), "utf8").match(/export const FILLED_W = (\[[^\]]*\])/)?.[1] ?? "[]");
    for (const icon of icons) {
      if (icon.kind !== "source" || (only && !only.includes(icon.name))) continue;
      const f = join(GEN, "icons", icon.name + ".tsx"); if (!existsSync(f) || !ws.length) continue;
      const ds = JSON.parse(readFileSync(f, "utf8").match(/const D = (\[.*\]);/)?.[1] ?? "[]"); if (ds.length !== ws.length) continue;
      for (const sp of masterIslands(ds, ws)) findings.push(finding({ icon: icon.name, check: CHECK, severity: "warn",
        message: `a ${sp.kind === "white" ? "fleck of white" : "speck of ink"} (${sp.area} u²) at ${sp.at} in the masters at lines ${sp.masters.join(", ")} and not the others`,
        value: sp.area, where: { point: sp.at }, data: { rule: "master-islands", masters: sp.masters },
        fix: "Rule 5: a scrap a cut leaves in some masters only. filled-geometry.mjs closes flecks on a cut's edge that border the body; one it leaves comes from lines drawn over the body nearly meeting a cut: move the line or the cut in the filled drawing." }));
    }
    log(`  master islands over ${ws.length} masters in ${((performance.now() - t1) / 1000).toFixed(1)} s`);
  }
  const set = setFindings(icons.filter(i => M.has(i.name)), M);
  const keep = only ? set.findings.filter(f => only.includes(f.icon)) : set.findings;
  findings.push(...keep);
  const ex = existsSync(EXCEPTIONS) ? JSON.parse(readFileSync(EXCEPTIONS, "utf8")) : {};
  for (const f of findings) { const reason = ex[f.data.rule]?.[f.icon]; if (reason && f.severity !== "info") { f.originalSeverity = f.severity; f.severity = "info"; f.exception = reason; } }
  for (const name of missing) findings.push(finding({ icon: name, check: CHECK, severity: "info", message: "no built filled SVG (run npm run build -w @area/icons)", data: { rule: "build" } }));
  return { icons: [...M.values()], findings, missing, set };
}
