#!/usr/bin/env node
// Lint the Area icon pilot sources and generate src/pilot-icons.tsx.
//   node packages/icons/scripts/generate.mjs          # lint + generate
//   node packages/icons/scripts/generate.mjs --check  # lint only
//   add --report to list each icon's keyline, ink box and centre
//   --only name,name  lint and report just these icons (and their turns), writing nothing:
//                     the quick loop while drawing; the full run still gates every icon
//   --only names --emit file.tsx  also write just those icons' components to file.tsx (a private
//                     preview for parallel drawing; src/pilot-icons.tsx is untouched)
//   --package   lint, then write only @area/icons' generated sources (packages/icons/src/generated)
//   --filled-json file [--sizes 16,24]  lint, then write each icon's filled path only
//   --model-json file  lint, then write the icons' models for filled-geometry.mjs only (a quick rerun of the derivation)
// Construction rules: docs/specs/icons.md. Sources are stroked centre-line drawings on a
// 16px grid; the generated outline component takes the stroke width as a prop. The filled component is closed geometry
// (filled-geometry.mjs; docs/research/icon-audit-2026-11-26/filled3/RULES.md): one path per master size.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { filledPath } from "./filled-geometry.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), REPO = join(ROOT, "../..");
const SRC = join(ROOT, "sources");
// The archived docs site's copy (Pilot… names), which its pages, the Iconography demo and the package test read.
const OUT = join(REPO, "apps/docs/src/pilot-icons.tsx");
const STATUS_SRC = join(SRC, "status");
const STATUS_OUT = join(REPO, "packages/react/src/components/status-marks.ts");
const GLYPHS_OUT = join(REPO, "packages/react/src/components/glyphs.ts");
const IMAGE_GLYPH_OUT = join(REPO, "packages/react/src/components/glyph-image.ts");
const TONE_GLYPH_OUT = join(REPO, "packages/react/src/components/glyph-tone.ts");
// Pilot icons that components draw themselves, replacing Fluent family by family
// (docs/specs/icons.md, "Components"). A glyph is a whole icon, or one element of one.
const PACKAGE_GLYPHS = { "add": ["add"], "copy": ["copy"], "eyedropper": ["eyedropper"], "arrow-up": ["arrow-up"], "check": ["check"], "chevron-down": ["chevron-down"], "dismiss": ["dismiss"], "grip": ["grip"], "subtract": ["subtract"], "corner": ["corner"], "corners": ["corners"], "padding-side": ["padding-side"], "padding-axis": ["padding-axis"], "sides": ["sides"], "search": ["search"], "stop": ["stop", undefined, "solid"], "more": ["more-horizontal"], "open": ["open"], "upload": ["upload"], "document": ["document"], "image": ["image"], "reset": ["reset"], "info": ["info"], "help": ["help"], "dismiss-circle": ["error", undefined, "knockout"], "error": ["error"], "warning": ["warning"], "octagon-alert": ["octagon-alert"], "sparkle": ["sparkle"], "eye": ["eye"], "eye-off": ["eye-off"], "clock": ["clock"], "return": ["return"], "mic": ["mic"], "waveform": ["waveform"], "play": ["play"], "pause": ["pause"], "volume": ["volume"], "volume-off": ["volume-off"], "captions": ["captions"], "picture-in-picture": ["picture-in-picture"], "maximize": ["maximize"], "minimize": ["minimize"], "fast-forward": ["fast-forward"], "play-filled": ["play", undefined, "solid"], "pause-filled": ["pause", undefined, "solid"], "fast-forward-filled": ["fast-forward", undefined, "solid"], "volume-filled": ["volume", undefined, "body"], "volume-off-filled": ["volume-off", undefined, "body"], "captions-filled": ["captions", undefined, "knockout"], "picture-in-picture-filled": ["picture-in-picture", undefined, "body"], "person": ["person"], "calendar": ["calendar"], "link": ["link"] };
const LIVE = [1.5, 14.5];      // stroke centrelines stay inside this box (ink 0.94–15.06 at 1.125px)
const LIVE_FILL = [1, 15];     // filled shapes (dots) stay inside this box
const WEIGHT = 1.0625;         // --area-weight-icon at 16 and the default type 13 (owner, 2026-12-09: 1.0625 for now; 1.125 at type 14 before, 1.045 at 13)
const LINT_WEIGHT = 1.125;     // keylines and gaps are still judged at the heavier line, so every drawing holds at both
const SOURCE_STROKE = "1.25";  // sources are authored at the heaviest compared weight
// Cursor's optical keylines at 16px, as ink boxes centred on 8,8 (docs/specs/icons.md).
const KEYLINES = { square: [13, 13], circle: [14, 14], horizontal: [14, 11], vertical: [11, 14] };
// Negative space, measured in ink at WEIGHT (docs/specs/icons.md, "Negative space").
// Gaps between separate shapes come from a two-step scale, so every gap is intentional:
// tight (satellites: clapper, i dot, a gear's hub) and standard (parallel strokes, pupils,
// bars), or open (≥ 2.5, no longer read as a gap). Cursor: cuts of 2.5 grid units or less blur.
// tight starts at the stroke weight: an overlap cut (a shape passing behind another) leaves
// a gap equal to the line (owner, round 4); 2.25px between centre-lines at 1.125.
// Detail (owner, 2026-09-28): more detail beats the strict minimum, so a gap may fall to
// 0.875 (2 between centre-lines) where it adds detail, and tight runs straight into
// standard (1.625–1.75 read the same). The overlap cut stays 1.125 everywhere.
// Floor (owner, 2026-11-01): the detail step read as clumped lines at 16 and is retired; no gap is narrower than the
// line. data-floor="kept" records an owner construction that keeps the old detail step until the owner rules on it.
// Outline system of 2026-12-03: one floor, 2.5 between centre-lines (1.375 of ink at the shipped line), and no
// forbidden band above it. "tight" (1.125 to 1.375) is the old floor, still accepted until every family has been
// redrawn; the rollout's census counts what is left under 1.375.
const GAPS = { tight: [1.125, 1.375], standard: [1.375, Infinity] };
const DETAIL_GAP = [0.875, 1.125];
const OPEN = 2.5;
const CLOSE_GAP = 0.875;      // data-gap="close": 2 between centre-lines at 1.125, the one step under tight
const JOIN = 0.1;              // closer than this (centre-lines) counts as a join, not a gap
// Counters use the same scale: a satellite pocket (a clapper cup, a document's fold) may be
// tight; every other enclosed pocket is standard or larger.
// Detail (owner, 2026-09-28): any pocket as wide as the detail gap (0.875) passes, so small rings
// (paw's toes, git's nodes) can stay outlined instead of becoming dots.
const COUNTERS = { tight: [1.375, 1.75], standard: [1.75, Infinity] };   // 1.375: a counter 2.5 across between centre-lines
const DETAIL_COUNTERS = { detail: [0.875, 1.25], small: [1.25, 1.5] };
// Filled variant (docs/specs/icons.md, "Filled"): each shape declares its role. solid fills
// the shape inside its outline edge; knockout cuts the stroke out of the solids at the icon
// weight; hole cuts the shape's interior out. Unmarked shapes are drawn as in the outline.
// An icon with no solid shape (a line glyph) has no filled variant.
// cut: a layer line (fold, flap). Drawn in the outline; in the filled variant it becomes a
//   separation gap at the icon weight with square ends and sharp corners, extended past
//   the silhouette so it runs cleanly through (Fluent's filled layering).
// gap: a separation that exists only in the filled variant (the bell's clapper).
// line: a layer line drawn only in the outline, where a gap takes its place in the filled
//   variant (database's curved band, which a cut can't extend straight out of).
// stroke: a line drawn only in the filled variant, at the filled weight. A slashed line
//   glyph cuts its outline round the slash (line pieces) and its filled lines a little
//   wider (stroke pieces), so both keep their gap beside the slash.
// fill: a solid drawn only in the filled variant. A slashed icon's outline is cut open
//   round the slash (line pieces); its filled variant is the whole shape, parted by gaps.
// inset: a knockout drawn only in the filled variant, round-ended at the line weight. A part
//   that crosses the solid's edge in the outline moves wholly inside it when filled (the
//   cloud arrows, bolt and sync mark; owner 2026-10-08: a negative cutout, not a halo).
// A mark or arrow over a solid (a container's plus, a cloud's arrow) is a knockout too: in the
//   filled variant every detail over a solid is negative space. Where it runs out through the
//   silhouette's edge it leaves a notch; the part beyond the edge is not drawn.
// Line glyphs (no solid shape) fill by weight: every stroke at FILLED_WEIGHT_RATIO.
// A corner mark over a solid's edge (a lens, lock, plus, check, cog) keeps HEAD's treatment (filled4, 2026-12-02): its
//   lines stay ink with a filled-only halo copy, a closed mark is a solid with data-halo, a lens's inside is a gap.
//   data-bite (rounds 2–3's own-shape and bay cuts) is retired.
const RETIRED_BITE = "data-bite is retired: a corner mark takes a halo (a line) or data-halo (a solid), as HEAD's person-search and person-lock (filled4/SUMMARY.md)";
// Every role becomes geometry in filled-geometry.mjs (stroke expansion and boolean operations), written as one path.
const FILLED_ROLES = ["inset", "solid", "knockout", "hole", "cut", "gap", "line", "fill", "stroke", "halo"];
const SOLID_ROLES = ["solid", "fill"];
const FILLED_WEIGHT_RATIO = 4 / 3;
const SIZE_CURVE = 0.45;             // line ∝ size^0.45: Cursor's 1.25px at 16 → 1.5px at 24   // 1.125 → 1.5px, Fluent's filled line weight
// The curve runs to the 24px master; above it the line keeps growing, more slowly than the drawing (owner,
// 2026-10-18: "the icon stroke thickness scaling up looks very thick … go with your rec"), at Fluent's slope between its
// 24 and 48 masters (1.5 → 2.5px: size^0.74; Material's optical size 24 → 48 is size^0.58; Lucide, Tabler, Phosphor
// scale whole, size^1). Was held at 24 and scaled whole (owner, 2026-10-06: large previews thinned the line while the
// gaps grew); at size^0.74 the gaps open far less than the size^0.45 curve did: 48 → 2.25px (whole: 2.7), 96 → 3.75 (5.4).
const SIZE_CURVE_MAX = 24;
const SIZE_CURVE_LARGE = 0.74;
const BOLD = LINT_WEIGHT * FILLED_WEIGHT_RATIO;
const BOLD_GAP_MIN = 0.875;          // detail round (owner, 2026-09-28): the detail step survives the filled line (was 1.0, Cursor's floor)
// The shared slash's filled gap (M0.909 -0.682L16.909 15.318, or the copy below the slash): filled-geometry.mjs draws it
// as the slash shifted one line across it, so it stays flush with the slash at every size.
const RASTER = 8;              // samples per px for the counter check
const onGrid = (v, step) => Math.abs(v / step - Math.round(v / step)) < 1e-6;
const ONLY = (i => i >= 0 ? new Set(process.argv[i + 1].split(",")) : null)(process.argv.indexOf("--only"));
// A near miss names the nearest steps and how far each is, so a fix is a known distance
// (move the shapes, change a radius) rather than trial and error.
const toSteps = (v, steps) => steps.map(([label, lo, hi]) => v < lo ? [label, lo - v, "apart"] : v > hi ? [label, v - hi, "closer"] : null)
  .filter(Boolean).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([label, dv, dir]) => `${r2(dv)} ${dir} for ${label}`).join(", or ");

const attrs = tag => Object.fromEntries([...tag.matchAll(/([A-Za-z-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
const errors = [];
let sink = errors;  // exploration candidates collect their findings instead of failing
const fail = (name, message) => sink.push(`${name}: ${message}`);

// Sample an SVG elliptical arc (endpoint parameterisation, SVG 1.1 appendix F.6.5).
function arcPoints(x1, y1, rx, ry, rotDeg, large, sweep, x2, y2) {
  const phi = rotDeg * Math.PI / 180, cos = Math.cos(phi), sin = Math.sin(phi);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const xp = cos * dx + sin * dy, yp = -sin * dx + cos * dy;
  const lambda = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
  const sign = large === sweep ? -1 : 1;
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
  const coef = sign * Math.sqrt(Math.max(0, num / (rx * rx * yp * yp + ry * ry * xp * xp)));
  const cxp = coef * (rx * yp) / ry, cyp = coef * -(ry * xp) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const angle = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = angle(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
  let dt = angle((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
  const out = [];
  for (let k = 0; k <= 64; k++) {
    const t = t1 + dt * k / 64;
    out.push([cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos]);
  }
  return out;
}

// Absolute M/L/H/V/A/C/Z only. Returns line segments and every point that bounds the shape.
function parsePath(name, d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const segments = [], points = [], samples = [], joins = [], rings = [];
  let ring = [];  // samples per subpath, for inside tests on filled shapes
  const add = (...ps) => { samples.push(...ps); ring.push(...ps); };
  // Straight-to-straight joins (no curve between), for the acute-angle rule.
  let lastSeg = null, firstSeg = null;
  const seg = (x1, y1, x2, y2) => {
    const s = [x1, y1, x2, y2];
    if (Math.hypot(x2 - x1, y2 - y1) < 1e-6) return;
    if (lastSeg) joins.push([lastSeg, s]); else if (!firstSeg) firstSeg = s;
    lastSeg = s;
  };
  const line = (x1, y1, x2, y2) => { const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.05)); for (let k = 0; k <= n; k++) add([x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n]); };
  let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0, lastCtrl = null;
  const cubic = c => {
    lastSeg = null; firstSeg = firstSeg ?? "curve";
    const pts = []; for (let k = 0; k <= 64; k++) { const t = k / 64, u = 1 - t; pts.push([u * u * u * x + 3 * u * u * t * c[0] + 3 * u * t * t * c[2] + t * t * t * c[4], u * u * u * y + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t * c[5]]); }
    add(...pts); points.push(...pts); x = c[4]; y = c[5];
  };
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++];
    if (/[a-z]/.test(cmd) && cmd !== "z") { fail(name, `relative command "${cmd}" is not allowed; author absolute paths`); return { segments, points, samples }; }
    const ctrl = lastCtrl; lastCtrl = null;
    if (cmd === "M") { x = num(); y = num(); sx = x; sy = y; points.push([x, y]); cmd = "L"; lastSeg = null; firstSeg = null; ring = []; rings.push(ring); }
    else if (cmd === "L") { const nx = num(), ny = num(); segments.push([x, y, nx, ny]); seg(x, y, nx, ny); line(x, y, nx, ny); x = nx; y = ny; points.push([x, y]); }
    else if (cmd === "H") { const nx = num(); segments.push([x, y, nx, y]); seg(x, y, nx, y); line(x, y, nx, y); x = nx; points.push([x, y]); }
    else if (cmd === "V") { const ny = num(); segments.push([x, y, x, ny]); seg(x, y, x, ny); line(x, y, x, ny); y = ny; points.push([x, y]); }
    else if (cmd === "C") { const c = [num(), num(), num(), num(), num(), num()]; cubic(c); lastCtrl = [c[2], c[3]]; }
    // S: the first control point mirrors the previous curve's last one (Lucide's paths use it).
    else if (cmd === "S") { const c = [...(ctrl ? [2 * x - ctrl[0], 2 * y - ctrl[1]] : [x, y]), num(), num(), num(), num()]; cubic(c); lastCtrl = [c[2], c[3]]; }
    else if (cmd === "Q") {
      lastSeg = null; firstSeg = firstSeg ?? "curve";
      const c = [num(), num(), num(), num()];
      for (let k = 0; k <= 32; k++) { const t = k / 32, u = 1 - t; add([u * u * x + 2 * u * t * c[0] + t * t * c[2], u * u * y + 2 * u * t * c[1] + t * t * c[3]]); }
      points.push(...samples.slice(-33)); x = c[2]; y = c[3];
    } else if (cmd === "A") {
      lastSeg = null; firstSeg = firstSeg ?? "curve";
      const [rx, ry, rot, large, sweep] = [num(), num(), num(), num(), num()]; const nx = num(), ny = num();
      const arc = arcPoints(x, y, rx, ry, rot, large, sweep, nx, ny);
      points.push(...arc); add(...arc);
      x = nx; y = ny;
    } else if (cmd === "Z" || cmd === "z") {
      segments.push([x, y, sx, sy]); seg(x, y, sx, sy);
      if (lastSeg && Array.isArray(firstSeg)) joins.push([lastSeg, firstSeg]);
      line(x, y, sx, sy); x = sx; y = sy; if (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) i++; }
    else { fail(name, `unsupported command "${cmd}"`); return { segments, points, samples }; }
  }
  return { segments, points, samples, joins, rings };
}
// Even-odd inside test over a filled shape's rings (its subpaths' samples).
const insideRings = (rings, x, y) => {
  let inside = false;
  for (const pts of rings) for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
// How each drawn element puts down ink, for the raster checks: a stroke by distance to its
// centre-line, a dot by radius, a filled path or rect by its inside (bold, stroke-weight).
const inkShapes = elements => elements.map(el => el.stroked ? { pts: el.samples, pad: LINT_WEIGHT / 2 }
  : el.tag === "circle" ? { pts: [[Number(el.attrs.cx), Number(el.attrs.cy)]], pad: Number(el.attrs.r) }
  : { pts: el.samples, pad: 0, rings: el.rings ?? [el.samples] });
const inkDistance = ({ pts, pad, rings }, x, y) => {
  if (rings && insideRings(rings, x, y)) return -1;
  let d = Infinity; for (const [px, py] of pts) { const e = Math.hypot(px - x, py - y) - pad; if (e < d) d = e; }
  return d;
};

// The angle between two joined straight segments, measured inside the corner (180 = straight).
const joinAngle = ([ax1, ay1, ax2, ay2], [bx1, by1, bx2, by2]) => {
  const u = [ax1 - ax2, ay1 - ay2], v = [bx2 - bx1, by2 - by1];
  return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))))) * 180 / Math.PI;
};
const ACUTE = 45;   // (60 before the detail round, owner 2026-09-28) straight joins sharper than this need a fillet (an arc) or a wider angle

// Filled line glyphs draw at BOLD, which grows each round cap by (BOLD − WEIGHT) / 2. Free
// ends (touching nothing else) retract by that amount along their straight end segment, so
// the visible length and every gap stay exactly as in the outline.
const RETRACT = (BOLD - LINT_WEIGHT) / 2;
function retractFreeEnds(d, others) {
  if (/[Zz]/.test(d)) return d;
  return d.match(/M[^M]*/g).map((sub, index, subs) => {
    const near = [...others, ...subs.filter((_, j) => j !== index).flatMap(o => parsePath("retract", o).samples)];
    const free = ([x, y]) => near.every(([ox, oy]) => Math.hypot(ox - x, oy - y) > 0.3);
    const { segments, points } = parsePath("retract", sub);
    const tokens = sub.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g);
    const fmt = v => Number(v.toFixed(3));
    const first = segments[0], [sx, sy] = points[0];
    if (first && first[0] === sx && first[1] === sy && free([sx, sy])) {
      const l = Math.hypot(first[2] - sx, first[3] - sy);
      tokens[1] = fmt(sx + RETRACT * (first[2] - sx) / l); tokens[2] = fmt(sy + RETRACT * (first[3] - sy) / l);
    }
    // An arc end retracts along the arc itself: the new end is the arc sample RETRACT away,
    // which stays on the same circle, so the arc keeps its radius and flags.
    const along = (pts, from) => { let run = 0; for (let k = 1; k < pts.length; k++) { run += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (run >= RETRACT) return pts[k]; } return from; };
    const cmds = tokens.filter(t => /[A-Za-z]/.test(t));
    if (cmds[1] === "A" && !(first && first[0] === sx && first[1] === sy) && free([sx, sy])) {
      const arc = parsePath("retract", sub).samples;
      const [nx, ny] = along(arc, [sx, sy]); tokens[1] = fmt(nx); tokens[2] = fmt(ny);
    }
    const last = segments.at(-1), [ex, ey] = points.at(-1);
    const at = tokens.findLastIndex(t => /[A-Za-z]/.test(t));
    if (tokens[at] === "A" && tokens.length - at === 8 && free([ex, ey])) {
      const arc = parsePath("retract", sub).samples;
      const [nx, ny] = along([...arc].reverse(), [ex, ey]); tokens[at + 6] = fmt(nx); tokens[at + 7] = fmt(ny);
    }
    if (last && last[2] === ex && last[3] === ey && at > 0 && free([ex, ey]) && tokens.length - at <= 3) {
      const l = Math.hypot(ex - last[0], ey - last[1]);
      const nx = fmt(ex - RETRACT * (ex - last[0]) / l), ny = fmt(ey - RETRACT * (ey - last[1]) / l);
      if (tokens[at] === "H") tokens[at + 1] = nx; else if (tokens[at] === "V") tokens[at + 1] = ny; else if (tokens[at] === "L") { tokens[at + 1] = nx; tokens[at + 2] = ny; }
    }
    return tokens.join(" ");
  }).join(" ");
}

// Circle outline samples, for gap measurement.
const ring = (cx, cy, r) => Array.from({ length: 129 }, (_, k) => [cx + r * Math.cos(k * Math.PI / 64), cy + r * Math.sin(k * Math.PI / 64)]);
// Rect outline samples with its corner radius: a square-cornered sample put mic's r 2 capsule
// 0.8px too close to its holder.
const rectSamples = (x, y, w, h, rx = 0) => {
  const r = Math.min(rx, w / 2, h / 2), out = [];
  const edge = (x1, y1, x2, y2) => { for (let k = 0; k <= 40; k++) out.push([x1 + (x2 - x1) * k / 40, y1 + (y2 - y1) * k / 40]); };
  const corner = (cx, cy, a0) => { for (let k = 0; k <= 16; k++) { const a = a0 + Math.PI / 2 * k / 16; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  edge(x + r, y, x + w - r, y); corner(x + w - r, y + r, -Math.PI / 2);
  edge(x + w, y + r, x + w, y + h - r); corner(x + w - r, y + h - r, 0);
  edge(x + w - r, y + h, x + r, y + h); corner(x + r, y + h - r, Math.PI / 2);
  edge(x, y + h - r, x, y + r); corner(x + r, y + r, Math.PI);
  return out;
};
const r2 = v => Math.round(v * 100) / 100;

// Ink membership on a RASTER-per-px grid: strokes by distance to the centre-line samples,
// filled circles by radius. Returns each enclosed counter's widest inscribed disc.
function measureCounters(elements) {
  const n = 16 * RASTER, ink = new Uint8Array(n * n), near = new Float32Array(n * n).fill(Infinity);
  const shapes = inkShapes(elements);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / RASTER, y = (j + 0.5) / RASTER;
    let d = Infinity;
    for (const shape of shapes) { const e = inkDistance(shape, x, y); if (e < d) d = e; if (d < 0) break; }
    near[j * n + i] = d; if (d <= 0) ink[j * n + i] = 1;
  }
  const seen = new Uint8Array(n * n), flood = (start, visit) => {
    const stack = [start]; seen[start] = 1;
    while (stack.length) {
      const k = stack.pop(); visit(k);
      const i = k % n, j = (k - i) / n;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n || b >= n) continue;
        const m = b * n + a; if (!seen[m] && !ink[m]) { seen[m] = 1; stack.push(m); }
      }
    }
  };
  for (let k = 0; k < n; k++) for (const m of [k, (n - 1) * n + k, k * n, k * n + n - 1]) if (!ink[m] && !seen[m]) flood(m, () => {});
  const counters = [];
  // A pocket of a few raster cells cut off diagonally at the point of a sharp wedge (a pen's 60°
  // tip) is a raster artefact of the 4-way flood, not a space anyone sees; it is skipped.
  for (let k = 0; k < n * n; k++) if (!ink[k] && !seen[k]) { let widest = 0, cells = 0; flood(k, m => { widest = Math.max(widest, near[m]); cells++; }); if (cells > 4) counters.push(2 * widest + Math.SQRT2 / RASTER); }  // + grid error
  return counters;
}

// Optical audit (--audit): rasterise the ink and measure what the eye reads as size and
// weight. hull = convex hull of the ink (its √area is the apparent size); coverage = ink
// area; density = coverage / hull (how heavy the icon reads inside its own outline).
function opticalAudit(elements) {
  const n = 16 * RASTER, rows = [];
  const shapes = inkShapes(elements);
  let coverage = 0;
  for (let j = 0; j < n; j++) {
    let lo = -1, hi = -1;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / RASTER, y = (j + 0.5) / RASTER;
      let inside = false;
      for (const shape of shapes) { if (shape.rings ? insideRings(shape.rings, x, y) : shape.pts.some(([px, py]) => Math.hypot(px - x, py - y) <= shape.pad)) { inside = true; break; } }
      if (inside) { coverage++; if (lo < 0) lo = i; hi = i; }
    }
    if (lo >= 0) rows.push([lo / RASTER, j / RASTER], [(hi + 1) / RASTER, j / RASTER], [lo / RASTER, (j + 1) / RASTER], [(hi + 1) / RASTER, (j + 1) / RASTER]);
  }
  const pts = rows.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const h = []; for (const q of list) { while (h.length >= 2 && cross(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } return h; };
  const hull = [...half(pts).slice(0, -1), ...half([...pts].reverse()).slice(0, -1)];
  let area = 0; for (let k = 0; k < hull.length; k++) { const [x1, y1] = hull[k], [x2, y2] = hull[(k + 1) % hull.length]; area += x1 * y2 - x2 * y1; }
  area = Math.abs(area) / 2; coverage /= RASTER * RASTER;
  return { size: Math.sqrt(area), coverage, density: coverage / area };
}

// strict: the full construction system (grid, lattice, keylines unless keylines: false).
function load(dir, { strict, soft = false, keylines = true }) {
const icons = [];
for (const file of readdirSync(dir).filter(f => f.endsWith(".svg")).sort()) {
  const name = file.replace(/\.svg$/, "");
  if (ONLY && !ONLY.has(name)) continue;
  const text = readFileSync(join(dir, file), "utf8");
  const root = attrs(text.match(/<svg[^>]*>/)[0]);
  if (root.viewBox !== "0 0 16 16") fail(name, `viewBox must be "0 0 16 16"`);
  // data-alias-of (owner, 2026-10-02): a second name for another icon's drawing, kept because
  // components or demos use it. The body must stay identical to the base's.
  const aliasOf = root["data-alias-of"];
  if (aliasOf) {
    const body = t => t.replace(/<svg[^>]*>/, "").trim();
    const base = join(dir, aliasOf + ".svg");
    if (!existsSync(base)) fail(name, `data-alias-of names ${aliasOf}, which has no source`);
    else if (body(readFileSync(base, "utf8")) !== body(text)) fail(name, `an alias of ${aliasOf} must keep its drawing exactly`);
  }
  // data-deprecated (owner, 2026-12-23): an icon's earlier name, kept as an alias of its new one from this version until
  // the next major (README, "Versions, deprecation and credits").
  const deprecated = root["data-deprecated"];
  if (deprecated && !aliasOf) fail(name, "data-deprecated is for an earlier name: name its replacement in data-alias-of");
  const radial = ["radial", "free"].includes(root["data-angles"]);  // radial (gear) or free (triangle): angles set by the concept
  const keyline = root["data-keyline"];
  const notes = [];
  if (soft) sink = notes;
  if (strict && keylines && !KEYLINES[keyline]) fail(name, `data-keyline must be one of ${Object.keys(KEYLINES).join(", ")}`);
  const elements = [];
  const ink = [Infinity, Infinity, -Infinity, -Infinity];
  // Only path, circle and rect are measured; anything else would be drawn but never checked.
  for (const [, tag] of text.matchAll(/<(ellipse|line|polyline|polygon|g|use)\b/g)) fail(name, `<${tag}> is not measured by the lint; draw it as a path`);
  for (const [, tag, body] of text.matchAll(/<(path|circle|rect)\b([^>]*)\/>/g)) {
    const a = attrs(body);
    const stroked = a.stroke && a.stroke !== "none";
    if (["gap", "fill", "stroke", "halo", "inset"].includes(a["data-filled"])) {  // filled-only: no outline checks
      if (tag !== "path") fail(name, `a ${a["data-filled"]} is a path`);
      const { stroke, "stroke-width": _w, "stroke-linecap": cap, "stroke-linejoin": _j, "data-filled": filled, "data-clip": clip, ...rest } = a;
      // A fill keeps its samples (for the knockout check); gaps and counters skip filled-only shapes.
      // A gap with stroke="none" and fill="currentColor" is cut out whole (a hub, a hole's visible part).
      if (a["data-bite"] !== undefined || a["data-bite-to"] !== undefined) fail(name, RETIRED_BITE);
      elements.push({ tag, attrs: rest, stroked: stroke !== "none", butt: cap === "butt", clip: clip?.split(/\s+/).map(Number), samples: filled === "fill" ? parsePath(name, a.d).samples : [], rings: filled === "fill" ? parsePath(name, a.d).rings : undefined, filled, filledOnly: true });
      continue;
    }
    if (stroked) {
      if (a.stroke !== "currentColor") fail(name, "strokes use currentColor");
      if (a["stroke-width"] !== SOURCE_STROKE) fail(name, `source stroke-width must be ${SOURCE_STROKE}`);
      if (a["stroke-linecap"] !== "round" || a["stroke-linejoin"] !== "round") fail(name, "caps and joins must be round");
      if (a.fill !== "none") fail(name, "stroked shapes must have fill=none");
    } else if (a.fill !== "currentColor") fail(name, "a shape is either stroked or filled with currentColor");
    let points = [], samples = [], rings;
    // Axis-aligned edges on the 0.5px grid: crisp at 2×, and at 1× when on a pixel centre (x.5).
    const grid = (v, what) => { if (strict && !onGrid(v, 0.5)) fail(name, `${what} ${v} is off the 0.5px grid`); };
    if (tag === "path") {
      const parsed = parsePath(name, a.d);
      points = parsed.points; samples = parsed.samples; rings = parsed.rings;
      // Acute corners pinch the negative space inside them into thin, sharp wedges.
      // data-acute="sharp" (owner-approved, recorded in the spec): the icon's points are
      // meant to be sharp, as a lightning bolt's are; the stroke fills the point solid.
      if (strict && stroked && root["data-acute"] !== "sharp") for (const [p, q] of parsed.joins) {
        const angle = joinAngle(p, q);
        if (angle < ACUTE - 1e-6) fail(name, `corner at ${r2(p[2])},${r2(p[3])} is ${r2(angle)}°; below ${ACUTE}° round it with an arc (r ≥ 1) or open the angle`);
      }
      for (const [x1, y1, x2, y2] of parsed.segments) {
        if (Math.hypot(x2 - x1, y2 - y1) < 0.01) continue;
        if (!radial) {
          const angle = Math.abs(Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI) % 45;
          if (Math.min(angle, 45 - angle) > 0.01) fail(name, `segment ${x1},${y1} → ${x2},${y2} is not at 0°, 45° or 90°`);
        }
        if (x1 === x2) grid(x1, "vertical stroke at x"); else if (y1 === y2) grid(y1, "horizontal stroke at y");
        // 45° lines run through pixel corners or centres (x − y or x + y whole), which is
        // measurably sharper at 1× and 2× than a line crossing pixel edges mid-way.
        else if (strict && !radial && !onGrid((y2 - y1) / (x2 - x1) > 0 ? x1 - y1 : x1 + y1, 1)) fail(name, `diagonal ${x1},${y1} → ${x2},${y2} is off the diagonal pixel lattice (x ${(y2 - y1) / (x2 - x1) > 0 ? "−" : "+"} y must be whole)`);
      }
    } else if (tag === "circle") {
      const [cx, cy, r] = [a.cx, a.cy, a.r].map(Number);
      points = [[cx - r, cy - r], [cx + r, cy + r]];
      samples = ring(cx, cy, r);
      if (stroked) { grid(cx - r, "circle extreme"); grid(cy - r, "circle extreme"); }
    } else {
      const [x, y, w, h] = [a.x, a.y, a.width, a.height].map(Number);
      points = [[x, y], [x + w, y + h]];
      samples = rectSamples(x, y, w, h, Number(a.rx ?? 0)); rings = [samples];
      for (const v of [x, y, x + w, y + h]) grid(v, "rect edge");
    }
    const [lo, hi] = stroked ? LIVE : LIVE_FILL;
    for (const [px, py] of points) {
      if (px < lo - 1e-6 || px > hi + 1e-6 || py < lo - 1e-6 || py > hi + 1e-6) {
        fail(name, `${stroked ? "centreline" : "fill"} at ${r2(px)},${r2(py)} leaves the ${lo}–${hi} drawing area`); break;
      }
    }
    const pad = stroked ? LINT_WEIGHT / 2 : 0;
    for (const [px, py] of points) { ink[0] = Math.min(ink[0], px - pad); ink[1] = Math.min(ink[1], py - pad); ink[2] = Math.max(ink[2], px + pad); ink[3] = Math.max(ink[3], py + pad); }
    const { stroke, "stroke-width": _w, "stroke-linecap": _c, "stroke-linejoin": _j, "data-filled": filled, ...rest } = a;
    if (filled && !FILLED_ROLES.includes(filled)) fail(name, `data-filled must be one of ${FILLED_ROLES.join(", ")}`);
    if (filled === "knockout" && !stroked) fail(name, "a knockout is a stroke cut from the fill; use hole for a filled shape");
    let cutD;
    if (filled === "cut") {
      // Extend both ends 2px along their first and last straight segments so the gap exits
      // the silhouette instead of ending in a rounded notch inside it.
      // Each subpath is its own cut (a book's two bands), so each is extended at both ends.
      const ext = ([x1, y1, x2, y2], [px, py]) => { const l = Math.hypot(x2 - x1, y2 - y1); return [px + (px === x1 && py === y1 ? -1 : 1) * 2 * (x2 - x1) / l, py + (px === x1 && py === y1 ? -1 : 1) * 2 * (y2 - y1) / l].map(v => Number(v.toFixed(3))); };
      const subs = tag === "path" ? a.d.split(/(?=M)/).filter(d => d.trim()) : [];
      const parts = subs.map(d => {
        const parsed = parsePath(name, d);
        const first = parsed.segments[0], last = parsed.segments.at(-1);
        const [sx, sy] = parsed.points[0] ?? [], [ex, ey] = parsed.points.at(-1) ?? [];
        if (!first || first[0] !== sx || first[1] !== sy || last[2] !== ex || last[3] !== ey) return null;
        const [ax, ay] = ext(first, [sx, sy]), [bx, by] = ext(last, [ex, ey]);
        return `M${ax} ${ay}L${d.trim().replace(/^M/, "")}L${bx} ${by}`;
      });
      if (!parts.length || parts.includes(null)) fail(name, "a cut must be a path that starts and ends with straight segments");
      else cutD = parts.join("");
    }
    if (a["data-bite"] !== undefined || a["data-bite-to"] !== undefined) fail(name, RETIRED_BITE);
    elements.push({ tag, attrs: rest, stroked, samples, rings, filled, cutD });
  }
  // A knockout that reaches a solid's edge runs out through it, square, as a cut does: its
  // round cap would leave a rounded notch in the silhouette (owner, 2026-10-02). Free ends
  // inside the solid keep their round caps, matching the outline's line ends.
  const solidSamples = elements.filter(el => SOLID_ROLES.includes(el.filled)).flatMap(el => el.samples ?? []);
  for (const el of elements) {
    if (el.filled !== "knockout" || el.tag !== "path") continue;
    const ends = [];
    for (const sub of el.attrs.d.split(/(?=M)/).filter(s => s.trim())) {
      if (/z/i.test(sub)) continue; // a closed knockout (globe's meridian) has no free end to run out
      // The run-out follows the path's tangent at the end, read from its samples, so an arc or a
      // curve (banknote's corners, umbrella's ribs) runs out square too, not only a straight end
      // (owner, 2026-10-11: curved knockouts kept a rounded end at the silhouette).
      const ring = parsePath(name, sub).rings?.[0] ?? [];
      const start = ring[0], end = ring.at(-1);
      const away = (p, from) => { const q = from.find(s => Math.hypot(s[0] - p[0], s[1] - p[1]) >= 0.05); if (!q) return null;
        const l = Math.hypot(p[0] - q[0], p[1] - q[1]); return [p[0] + (p[0] - q[0]) / l, p[1] + (p[1] - q[1]) / l].map(v => Number(v.toFixed(3))); };
      const onEdge = p => solidSamples.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < 0.15);
      const r = p => p.map(v => Number(v.toFixed(3)));
      // AUDIT_ENDS=1 lists knockout ends 0.15–1.2 from a solid's centre-line (near an edge without running out).
      if (process.env.AUDIT_ENDS) for (const p of [start, end].filter(Boolean)) { const d = Math.min(...solidSamples.map(([x, y]) => Math.hypot(x - p[0], y - p[1]))); if (d >= 0.15 && d < 1.2) console.log(`ENDS ${name} ${r(p).join(",")} ${d.toFixed(2)}`); }
      if (start && onEdge(start)) { const o = away(start, ring); if (o) ends.push(`M${r(start).join(" ")}L${o.join(" ")}`); }
      if (end && onEdge(end)) { const o = away(end, [...ring].reverse()); if (o) ends.push(`M${r(end).join(" ")}L${o.join(" ")}`); }
    }
    if (ends.length) el.exitD = ends.join("");
  }
  if (!elements.length) fail(name, "no shapes found");
  if (elements.some(el => ["knockout", "hole", "cut", "gap"].includes(el.filled)) && !elements.some(el => SOLID_ROLES.includes(el.filled))) fail(name, "cut-outs need at least one solid shape to cut");
  const drawn = elements.filter(el => !el.filledOnly);
  // A knockout only exists inside its solid. It may run out through the silhouette's edge
  // (cloud upload's stem, a container's plus), leaving a notch; one that never enters the
  // solid would vanish from the filled variant entirely.
  const solids = elements.filter(el => SOLID_ROLES.includes(el.filled));
  const insideSolid = ([x, y]) => solids.some(el => {
    if (el.tag === "circle") return Math.hypot(x - Number(el.attrs.cx), y - Number(el.attrs.cy)) <= Number(el.attrs.r) + LINT_WEIGHT / 2 + 0.05;
    if (el.samples.some(([px, py]) => Math.hypot(px - x, py - y) <= LINT_WEIGHT / 2 + 0.05)) return true;
    let inside = false; const pts = el.samples;   // even-odd over the sampled outline
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  });
  if (strict) for (const el of elements.filter(e => e.filled === "knockout"))
    if (!el.samples.some(insideSolid)) fail(name, "a knockout lies outside every solid; it would vanish when filled");
  // Dots come in three sizes (outline system, 2026-12-03; docs/research/icon-system-2026-12-03/SYSTEM.md): ⌀2 for a
  // dot that is the icon or one of its marks, ⌀1.75 for a dot with a stem (the i, the !, the ?), and ⌀1.5 for a
  // detail set inside a shape (keys, windows, eyes). The line-weight dot (⌀1.125, 2026-11-01) is retired.
  // data-dot="free" records an owner-approved exception (quote's marks, rocket's window).
  if (root["data-dot"] === "free") for (const el of elements) if (el.tag === "circle") el.freeDot = true;
  if (strict && root["data-dot"] !== "free") for (const el of elements.filter(e => e.tag === "circle" && !e.stroked))
    if (!["1", "0.875", "0.75"].includes(el.attrs.r)) fail(name, `a dot is r 1 (⌀2, a mark), r 0.875 (⌀1.75, with a stem) or r 0.75 (⌀1.5, a detail), not r ${el.attrs.r}`);
  // Off states share one slash (M2 2L14 14). data-off="own" records an owner-chosen form
  // (eye-off is a closed eye, volume-off a speaker with a ×, as Fluent's mute).
  if (strict && name.endsWith("-off") && root["data-off"] !== "own" && !elements.some(el => /M2 2L14 14\b/.test(el.attrs.d ?? "")))
    fail(name, `an off icon draws the shared slash M2 2L14 14, or declares data-off="own"`);
  const lineGlyphIcon = !elements.some(el => SOLID_ROLES.includes(el.filled));
  // data-ends="keep": a glyph stroke whose proportions matter (a 2's base against its bowl, a Z's bars against its
  // corners, a 1's foot) keeps its free ends when it thickens, as a bolder weight of a typeface does; retracting them
  // shortened the 2's base and offset the Z's bars in the filled variant (owner, 2026-10-11). Gaps are still linted.
  for (const el of drawn) if (el.stroked && el.tag === "path" && lineGlyphIcon) {
    el.boldD = el.attrs["data-ends"] === "keep" ? el.attrs.d : retractFreeEnds(el.attrs.d, drawn.filter(o => o !== el).flatMap(o => o.samples));
    el.boldSamples = parsePath(name, el.boldD).samples;
  }
  // Gaps: separate shapes either join or sit on the gap scale (measured ink to ink).
  const gaps = [];
  const pads = drawn.map(el => el.stroked ? LINT_WEIGHT / 2 : 0);
  // In a filled line glyph every stroke is drawn at BOLD; gaps must survive it. Beside solids,
  // strokes keep the icon weight (Fluent's filled paint bucket, align left, delete).
  const lineGlyph = !elements.some(el => SOLID_ROLES.includes(el.filled));
  const boldPads = drawn.map(el => el.stroked && lineGlyph ? BOLD / 2 : pads[drawn.indexOf(el)]);
  // data-part="name": strokes drawn as separate paths but forming one part (a page fold's L, which
  // moves with the weight, and its fixed diagonal) are measured as one shape.
  const partOf = el => el.attrs?.["data-part"];
  const sampleOf = el => partOf(el) ? drawn.filter(o => partOf(o) === partOf(el)).flatMap(o => o.samples) : el.samples;
  for (let p = 0; p < drawn.length; p++) for (let q = p + 1; q < drawn.length; q++) {
    if (partOf(drawn[p]) && partOf(drawn[p]) === partOf(drawn[q])) continue;
    let d = Infinity;
    for (const [ax, ay] of sampleOf(drawn[p])) for (const [bx, by] of sampleOf(drawn[q])) d = Math.min(d, Math.hypot(ax - bx, ay - by));
    if (d <= JOIN) continue;
    // data-gap="slash" (owner-approved, recorded in the spec): the base icon is drawn whole and the
    // shared slash crosses it flat, so a part beside the slash keeps its base position (keyboard-off's keys).
    if (root["data-gap"] === "slash" && [drawn[p], drawn[q]].some(el => el.attrs?.d === "M2 2L14 14")) continue;
    // A detail dot (⌀1.125, the line's weight) keeps the place a ⌀1.5 dot had: its gaps are measured
    // from that ⌀1.5 placement, so shrinking the dot to the line moved no key, window or eye (owner, 2026-11-01).
    const place = () => 0;  // the ⌀1.125 detail dot is retired (2026-12-03): a detail dot is ⌀1.5 and measured as drawn
    const g = d - pads[p] - pads[q] - place(drawn[p]) - place(drawn[q]);
    if (g <= 0) continue;  // the inks overlap: a join, not a gap
    // Outline-only lines are not drawn in the filled variant, so they have no filled gap.
    const negative = [drawn[p].filled, drawn[q].filled].some(role => ["knockout", "hole", "cut", "line"].includes(role));
    let dBold = Infinity;
    for (const [ax, ay] of drawn[p].boldSamples ?? drawn[p].samples) for (const [bx, by] of drawn[q].boldSamples ?? drawn[q].samples) dBold = Math.min(dBold, Math.hypot(ax - bx, ay - by));
    const gBold = dBold - boldPads[p] - boldPads[q];
    // data-gap="close" (owner-approved, recorded in the spec): one satellite sits a step
    // closer than tight, 2 between centre-lines on the 0.5 grid (battery's terminal).
    const close = root["data-gap"] === "close" && g >= CLOSE_GAP - 1e-6;
    if (!negative && !close && gBold < BOLD_GAP_MIN - 1e-6) fail(name, `shapes ${p + 1} and ${q + 1} close to ${r2(gBold)}px in the filled variant (${BOLD}px line); keep ${BOLD_GAP_MIN}: move them ${r2(BOLD_GAP_MIN - gBold)} apart`);
    // data-gap="aligned" (owner-approved, recorded in the spec): shapes kept on one edge line
    // leave a diagonal gap between standard and open where a rounded corner meets them (qr-code).
    const aligned = root["data-gap"] === "aligned" && g > GAPS.standard[1] && g < OPEN;
    // The ⌀1.5 dot under a !, i or ? stem sits 0.94 below it (owner, 2026-10-03), the one gap under the line; an icon
    // marked data-floor="kept" keeps the retired detail step on an owner construction until the owner rules on it.
    const stemDot = [drawn[p], drawn[q]].some(el => !el.stroked && el.tag === "circle" && ["0.875", "0.75"].includes(el.attrs.r));   // 0.75: stem dots not yet redrawn (rollout round 2)
    const kept = root["data-floor"] === "kept" || stemDot;
    const step = Object.entries(GAPS).find(([, [lo, hi]]) => g >= lo - 1e-3 && g <= hi + 1e-6)?.[0] ?? (g >= OPEN ? "open" : close ? "close" : aligned ? "aligned" : kept && g >= DETAIL_GAP[0] - 1e-6 && g <= DETAIL_GAP[1] + 1e-6 ? "detail" : null);
    gaps.push(`${r2(g)}${step ? " " + step : ""}`);
    if (!step) fail(name, `shapes ${p + 1} and ${q + 1} leave a ${r2(g)}px gap; move them ${toSteps(g, [["tight", ...GAPS.tight], ["standard", ...GAPS.standard], ["open", OPEN, Infinity]])} (or join them)`);
  }
  // Counters: rasterise the ink and flood the outside; every enclosed pocket of negative
  // space must hold at least a tight disc, or it reads as a blot at 16px.
  const counters = measureCounters(drawn);
  // data-counter="sliver" (owner-approved, recorded in the spec): a slashed shape keeps
  // Fluent's fuller form, and the sliver between it and the slash stays (mic-off).
  const counterSteps = root["data-floor"] === "kept" ? { ...DETAIL_COUNTERS, ...COUNTERS } : COUNTERS;
  if (root["data-counter"] !== "sliver") for (const c of counters) if (!Object.values(counterSteps).some(([lo, hi]) => c >= lo - 1e-3 && c <= hi + 1e-6))
    fail(name, `an enclosed counter is ${r2(c)}px across; make it ${toSteps(c, [["tight", ...COUNTERS.tight], ["standard", COUNTERS.standard[0], Infinity]]).replaceAll("apart", "larger").replaceAll("closer", "smaller")} (or remove it)`);
  // Keyline: the ink box at WEIGHT fits the icon's optical shape, centred on 8,8.
  if (strict && keylines && KEYLINES[keyline]) {
    const [kw, kh] = KEYLINES[keyline];
    const w = ink[2] - ink[0], h = ink[3] - ink[1];
    if (w > kw + 0.25 || h > kh + 0.25) fail(name, `ink ${r2(w)}×${r2(h)} exceeds the ${keyline} keyline ${kw}×${kh}`);
  }
  sink = errors;
  icons.push({ name, keyline, elements, ink: ink.map(r2), gaps, counters: counters.map(r2), notes, label: root["data-label"] ?? name, aliasOf, deprecated, source: root["data-source"], group: root["data-group"] ?? "", rotations: root["data-rotations"] ?? "", off: root["data-off"] });
}
return icons;
}
// Directional families are one drawing plus rotations about the centre or mirrors
// (data-rotations="chevron-right:270 align-right:flipx …"). A quarter turn keeps the 0.5px grid and the diagonal lattice,
// so rotated icons inherit every rule; the keyline swaps for 90° and 270°.
const SWAP = { horizontal: "vertical", vertical: "horizontal" };
const icons = load(SRC, { strict: true }).flatMap(icon => [icon, ...icon.rotations.split(/\s+/).filter(Boolean).map(spec => {
  const [name, turn] = spec.split(":");
  // flipx / flipy mirror across the centre (align-right from align-left); a mirror keeps
  // the grid and swaps the two diagonal lattice conditions, so every rule still holds.
  if (turn === "flipx" || turn === "flipy") return { ...icon, name, flip: turn, derivedFrom: icon.name };
  // transpose mirrors across the diagonal (x ↔ y): a horizontal family becomes vertical
  // with the same reading order (align-left → align-top keeps the long bar first).
  if (turn === "transpose") return { ...icon, name, flip: turn, derivedFrom: icon.name, keyline: SWAP[icon.keyline] ?? icon.keyline };
  const rotate = Number(turn);
  if (![90, 180, 270].includes(rotate)) { fail(icon.name, `derivation ${spec} must be 90, 180, 270, flipx, flipy or transpose`); return null; }
  return { ...icon, name, rotate, derivedFrom: icon.name, keyline: rotate === 180 ? icon.keyline : SWAP[icon.keyline] ?? icon.keyline };
}).filter(Boolean)]).sort((a, b) => a.name.localeCompare(b.name));
// A turn of an alias is an alias of the same turn of its base's alias (move-vertical: arrow-up-down, not
// arrow-left-right); with no such turn it is no alias.
for (const icon of icons) if (icon.derivedFrom && icon.aliasOf) icon.aliasOf = icons.find(o => o.derivedFrom === icon.aliasOf && o.rotate === icon.rotate && o.flip === icon.flip)?.name;
// Candidates under review (docs/specs/icons.md): linted with the same rules, findings shown
// on the gallery's exploration sheet instead of failing the build.
const EXPLORE_SRC = join(SRC, "explore");
const explore = existsSync(EXPLORE_SRC) ? load(EXPLORE_SRC, { strict: true, soft: true }) : [];
// Status marks sit inside the Presence ring at 10–20px: every rule but keylines applies.
const statuses = load(STATUS_SRC, { strict: true, keylines: false });
// 12px cuts (docs/specs/icons.md, "12px cuts"): a second drawing on the 12px grid for an icon that components show at
// 12, with its lines on half pixels so they land on whole pixels at 1×. A turn, mirror or alias uses its base's cut,
// turned. Lint: the 12px box, the source line, and stroked coordinates on the quarter-pixel grid inside 0.5–11.5;
// gaps are judged on the cuts sheet (docs/research/icon-review/2026-10-13/cuts12.mjs).
const CUT_LINE = Math.pow(12 / 16, SIZE_CURVE);  // the size curve's line at 12 against 16's (0.8786): 0.99px at 1.125
// 10px cuts (docs/specs/icons.md, "10px cuts", owner 2026-10-17: "go with 10px icons, draw the cuts"): a mark's icon
// slot at Compact (Badge, Tag, Citation: the plate less 4, 10 in a 14 plate). Same construction and lint, on a 10 grid.
const CUT_LINE10 = Math.pow(10 / 16, SIZE_CURVE);  // 0.8094: 0.91px at 1.125
const cutSources = {};
const loadCuts = grid => {
  const out = {}, dir = join(SRC, String(grid));
  if (existsSync(dir)) for (const file of readdirSync(dir).filter(f => f.endsWith(".svg")).sort()) {
    const name = file.replace(/\.svg$/, ""), label = `${grid}/${name}`, text = readFileSync(join(dir, file), "utf8");
    if (ONLY && !ONLY.has(name)) continue;
    if (attrs(text.match(/<svg[^>]*>/)[0]).viewBox !== `0 0 ${grid} ${grid}`) fail(label, `viewBox must be "0 0 ${grid} ${grid}"`);
    const base = icons.find(icon => icon.name === name);
    if (!base || base.derivedFrom || base.aliasOf) fail(label, "a cut is drawn for a base icon; its turns and aliases follow it");
    for (const [, tag] of text.matchAll(/<(ellipse|line|polyline|polygon|g|use)\b/g)) fail(label, `<${tag}>: draw it as a path`);
    const cutSource = attrs(text.match(/<svg[^>]*>/)[0])["data-source"];
    if (cutSource) cutSources[name] = cutSource;
    out[name] = [...text.matchAll(/<(path|circle)\b([^>]*)\/>/g)].map(([, tag, body]) => {
      const { "stroke-width": width, "stroke-linecap": _c, "stroke-linejoin": _j, ...a } = attrs(body);
      const stroked = a.stroke && a.stroke !== "none";
      if (stroked) {
        if (width !== "1") fail(label, "source stroke-width must be 1");
        const values = tag === "path" ? a.d.replace(/A([^A-Za-z]+)/g, (_, arc) => " " + arc.trim().split(/[\s,]+/).filter((_, i) => i % 7 >= 5).join(" ")).match(/-?\d*\.?\d+/g).map(Number)
          : [Number(a.cx) - Number(a.r), Number(a.cx) + Number(a.r), Number(a.cy) - Number(a.r), Number(a.cy) + Number(a.r)];
        for (const v of values) if (!onGrid(v, 0.25) || v < 0.5 || v > grid - 0.5) fail(label, `${v} is off the quarter-pixel grid or outside 0.5–${grid - 0.5}`);
      }
      return { tag, attrs: a, stroked };
    });
  }
  return out;
};
const cuts = loadCuts(12), cuts10 = loadCuts(10);
const cutOf = icon => cuts[icon.name] ?? cuts[icon.derivedFrom] ?? cuts[icon.aliasOf];
const cut10Of = icon => cuts10[icon.name] ?? cuts10[icon.derivedFrom] ?? cuts10[icon.aliasOf];

if (errors.length) { console.error(errors.map(e => "✗ " + e).join("\n")); process.exit(1); }
console.log(`icon lint ok (${icons.length} icons, ${statuses.length} status marks)`);
if (process.argv.includes("--audit")) {
  const rows = icons.filter(i => !i.derivedFrom).map(icon => ({ icon, ...opticalAudit(icon.elements.filter(el => !el.filledOnly)) }));
  const median = list => { const v = [...list].sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
  const mSize = median(rows.map(r => r.size)), mDensity = median(rows.map(r => r.density));
  console.log(`optical audit — median apparent size ${r2(mSize)}, median density ${r2(mDensity)}`);
  for (const { icon, size, coverage, density } of rows.sort((a, b) => a.size - b.size))
    console.log(`  ${icon.name.padEnd(17)} ${icon.keyline.padEnd(10)} size ${r2(size).toFixed(2).padStart(5)} (${(size / mSize * 100 - 100).toFixed(0).padStart(3)}%)  ink ${r2(coverage).toFixed(1).padStart(5)}  density ${r2(density).toFixed(2)} (${(density / mDensity * 100 - 100).toFixed(0).padStart(3)}%)`);
}
// Parts drift (--parts; owner, 2026-10-02, after Cursor's overview tables): a family member
// (<base>-<modifier>) should keep its base's drawing and change it only by the modifier. Report
// the share of the base's outline ink that the member no longer covers (within 0.3px). A corner
// mark or a slash leaves a small share; a part that moved or was redrawn leaves a large one.
// Report only: aliases, mirrors and turns are skipped; the review sheet is `sheets.mjs parts`.
if (process.argv.includes("--parts")) {
  // A family is an object with a solid (folder, cloud, bell…), not a line glyph sharing a name
  // prefix (text-align, list-bullet). A member may move its base (the one cloud, moved): the best
  // shift within 3px counts.
  const DRIFT = 0.2, TOL = 0.3, K = 4, N = 16 * K;
  const byName = new Map(icons.filter(i => !i.derivedFrom).map(i => [i.name, i]));
  const mask = (shapes, tol) => { const m = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++)
    if (shapes.some(s => inkDistance(s, (i + 0.5) / K, (j + 0.5) / K) <= tol)) m[j * N + i] = 1; return m; };
  const rows = [];
  for (const [name, member] of byName) {
    const base = [...byName.keys()].filter(b => name.startsWith(b + "-")).sort((a, b) => b.length - a.length)[0];
    if (!base || !byName.get(base).elements.some(el => SOLID_ROLES.includes(el.filled)) || member.off === "own") continue;
    const b = mask(inkShapes(byName.get(base).elements.filter(el => !el.filledOnly)), 0);
    const m = mask(inkShapes(member.elements.filter(el => !el.filledOnly)), TOL);
    const total = b.reduce((s, v) => s + v, 0);
    let best = 1, shift = [0, 0];
    for (let dy = -3 * K; dy <= 3 * K; dy++) for (let dx = -3 * K; dx <= 3 * K; dx++) {
      let lost = 0;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (b[j * N + i]) {
        const x = i + dx, y = j + dy; if (x < 0 || y < 0 || x >= N || y >= N || !m[y * N + x]) lost++;
      }
      if (lost / total < best) { best = lost / total; shift = [dx / K, dy / K]; }
    }
    rows.push({ name, base, lost: best, shift });
  }
  rows.sort((a, b) => b.lost - a.lost);
  console.log(`parts drift — share of the base's ink a member no longer covers, at the best shift (⚠ over ${DRIFT * 100}%)`);
  for (const { name, base, lost, shift } of rows) console.log(`  ${lost > DRIFT ? "⚠" : " "} ${name.padEnd(24)} from ${base.padEnd(16)} ${(lost * 100).toFixed(0).padStart(3)}%${shift[0] || shift[1] ? `  moved ${shift[0]}, ${shift[1]}` : ""}`);
}
// A keyline is a size to reach, not only a limit (Streamline, Cursor). The x.5 edge rule
// leaves most icons 0.88 under on their long side; more than UNDER marks an icon that reads
// small beside its neighbours. Line glyphs (chevron, check, more) are thin by nature.
const UNDER = 1.5;
if (process.argv.includes("--report") || ONLY) for (const icon of icons.filter(i => !i.derivedFrom)) {
  const [x0, y0, x1, y1] = icon.ink;
  const [kw, kh] = KEYLINES[icon.keyline] ?? [16, 16], under = r2(Math.max(kw, kh) - Math.max(x1 - x0, y1 - y0));
  console.log(`  ${icon.name.padEnd(17)} ${icon.keyline.padEnd(10)} ink ${r2(x1 - x0)}×${r2(y1 - y0)}  centre ${r2((x0 + x1) / 2)},${r2((y0 + y1) / 2)}` +
    (icon.gaps.length ? `  gaps ${icon.gaps.join(", ")}` : "") + (icon.counters.length ? `  counters ${icon.counters.join(", ")}` : "") +
    (under > UNDER ? `  ⚠ ${under} under its keyline` : ""));
}
const EMIT = (i => i >= 0 ? process.argv[i + 1] : null)(process.argv.indexOf("--emit"));
// --filled-json file [--sizes 16,24]: each icon's filled path at those sizes, for the filled audit's diffs and sheets;
// writes nothing else.
// --model-json file: the icons' models for filled-geometry.mjs (roles, cut and run-out paths, bold paths), for a quick
// rerun of the filled derivation without the lint (docs/research/icon-audit-2026-11-26/filled3/engine/run.mjs).
const MODEL_JSON = (i => i >= 0 ? process.argv[i + 1] : null)(process.argv.indexOf("--model-json"));
if (MODEL_JSON) {
  writeFileSync(MODEL_JSON, JSON.stringify(icons.map(({ name, rotate, flip, derivedFrom, elements }) => ({ name, rotate, flip, derivedFrom,
    elements: elements.map(({ samples, rings, boldSamples, points, ...el }) => el) }))));
  console.log(`wrote ${MODEL_JSON} (${icons.length} icons)`);
  process.exit(0);
}
const FILLED_JSON = (i => i >= 0 ? process.argv[i + 1] : null)(process.argv.indexOf("--filled-json"));
if (FILLED_JSON) {
  const sizes = ((i => i >= 0 ? process.argv[i + 1] : "16")(process.argv.indexOf("--sizes"))).split(",").map(Number);
  const out = {};
  for (const icon of icons) out[icon.name] = Object.fromEntries(sizes.map(s => {
    const w = WEIGHT * Math.pow(Math.min(s, 24) / 16, SIZE_CURVE - 1) * (s > 24 ? Math.pow(s / 24, SIZE_CURVE_LARGE - 1) : 1);
    const done = filledPath(icon, { w, weight: WEIGHT, WEIGHT });
    return [s, { d: done.d }];
  }));
  writeFileSync(FILLED_JSON, JSON.stringify(out));
  console.log(`wrote ${FILLED_JSON} (${icons.length} icons at ${sizes.join(", ")})`);
  process.exit(0);
}
if (process.argv.includes("--check") || (ONLY && !EMIT)) process.exit(0);

const camel = s => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const STROKE = `style={{ strokeWidth: sw(weight, size) }} strokeLinecap="round" strokeLinejoin="round"`;
// Filled: every line, drawn as ink or as negative space (knockouts, cuts, gaps, halos), follows the
// size curve, so the space in a filled icon is the outline's line at every size (owner, 2026-10-06).
const jsx = (el, paint) => {
  const { "data-shift": shift, "data-part": _part, "data-halo": _halo, "data-ends": _ends, "data-bite": _bite, "data-bite-to": _biteTo, ...attrs } = { ...el.attrs, ...paint?.attrs };
  const props = Object.entries(attrs).map(([k, v]) => `${camel(k)}="${v}"`);
  if (paint?.stroke ?? el.stroked) {
    let style = paint?.strokeStyle ?? STROKE;
    // data-shift="dx dy": the line moves by (dx, dy) × (16px weight − rendered weight), so an edge
    // that must meet another line's inner edge stays on it as the size curve thins the line
    // (a page fold's L against the diagonal: the pocket stays a closed triangle at every size).
    if (shift) { const [dx, dy] = shift.split(/\s+/); style = style.replace(/style=\{\{ strokeWidth: sw\(weight, (size|undefined)\) \}\}/, `{...lineShift(weight, $1, ${dx}, ${dy})}`); }
    props.push(`stroke="${paint?.color ?? "currentColor"}"`, style);
  } else if (el.tag === "circle" && !el.freeDot && Number(attrs.r) <= 1.25) {
    // A dot is a line's partner (⌀1.5 = 1.33× the line, ⌀2 a mark), so its radius follows the size
    // curve with the line; a fixed r read 2.4× the stem at 48px (owner, 2026-10-05: "the ! dot seems
    // too big compared to the stem"). The r attribute stays as the 16px fallback.
    props.push(`style={{ r: sw(weight, size, ${(Number(attrs.r) / WEIGHT).toFixed(4)}) }}`);
  }
  return `<${el.tag} ${props.join(" ")} />`;
};
const component = icon => `Pilot${camel("-" + icon.name)}`;
// A rotated icon wraps its whole drawing (mask included) in one rotation about the centre.
const TRANSFORMS = { flipx: "matrix(-1 0 0 1 16 0)", flipy: "matrix(1 0 0 -1 0 16)", transpose: "matrix(0 1 1 0 0 0)" };
const turn = (icon, lines) => {
  const transform = icon.rotate ? `rotate(${icon.rotate} 8 8)` : TRANSFORMS[icon.flip];
  return transform ? [`<g transform="${transform}">`, ...lines.map(l => "  " + l), `</g>`] : lines;
};
// A 12px cut's element: its line is sw12, the size curve's line at 12 in the cut's own units; dots and Fluent's
// solid ink keep their drawn size.
const jsx12 = el => {
  const props = Object.entries(el.attrs).filter(([k]) => k !== "stroke").map(([k, v]) => `${camel(k)}="${v}"`);
  if (el.stroked) props.push(`stroke="currentColor" style={{ strokeWidth: sw12(weight) }} strokeLinecap="round" strokeLinejoin="round"`);
  return `<${el.tag} ${props.join(" ")} />`;
};
const TRANSFORMS12 = { flipx: "matrix(-1 0 0 1 12 0)", flipy: "matrix(1 0 0 -1 0 12)", transpose: "matrix(0 1 1 0 0 0)" };
// A 10px cut's element and turn: its line is sw10 in its own units, turned about 5, 5.
const jsx10 = el => {
  const props = Object.entries(el.attrs).filter(([k]) => k !== "stroke").map(([k, v]) => `${camel(k)}="${v}"`);
  if (el.stroked) props.push(`stroke="currentColor" style={{ strokeWidth: sw10(weight) }} strokeLinecap="round" strokeLinejoin="round"`);
  return `<${el.tag} ${props.join(" ")} />`;
};
const TRANSFORMS10 = { flipx: "matrix(-1 0 0 1 10 0)", flipy: "matrix(1 0 0 -1 0 10)", transpose: "matrix(0 1 1 0 0 0)" };
const turn10 = (icon, lines) => {
  const transform = icon.rotate ? `rotate(${icon.rotate} 5 5)` : TRANSFORMS10[icon.flip];
  return transform ? [`<g transform="${transform}">`, ...lines.map(l => "  " + l), `</g>`] : lines;
};
const turn12 = (icon, lines) => {
  const transform = icon.rotate ? `rotate(${icon.rotate} 6 6)` : TRANSFORMS12[icon.flip];
  return transform ? [`<g transform="${transform}">`, ...lines.map(l => "  " + l), `</g>`] : lines;
};
const hasFilled = () => true;  // every icon has a filled variant: solids, or a heavier line
// The filled variant is closed geometry (filled3/RULES.md, rule 1): filled-geometry.mjs derives it from the roles and
// writes each master as ONE nonzero path, no mask, clip path, stroke or id. The line inside it (edges, gaps, knockouts)
// is fixed by the geometry, so each icon carries one master per line width (MASTER_W) and draws the one nearest the
// rendered line (filledPaths): with a numeric weight one path; with the token line (the Type size's
// --area-weight-icon) the masters the five type sizes need, each shown by an opacity switch on --area-type-step.
const MASTER_SIZES = [12, 16, 20, 24];
const sizeFactorOf = size => size <= SIZE_CURVE_MAX ? Math.pow(size / 16, SIZE_CURVE - 1) : Math.pow(SIZE_CURVE_MAX / 16, SIZE_CURVE - 1) * Math.pow(size / SIZE_CURVE_MAX, SIZE_CURVE_LARGE - 1);
// The filled masters by line width (drawing units): the four the raw SVGs are (Area's 1.125 line at 12, 16, 20, 24), then
// five more so every line the Stroke weight can take, --area-weight-icon at each Type size (12 → 16: 0.964 → 1.286px)
// times the size curve at 12, 16, 20, 24 or the icon slot, has a master within 3.3% (0.79 and 0.855: 20–24 px at type
// 12–13; 1.055: the slot at types 13 and 15; 1.215: 16 px at type 15 and 12 px at 13; 1.40: 12 px at 15). Measured on
// the raster in tests/icons.test.mjs.
const MASTER_W = [...MASTER_SIZES.map(s => WEIGHT * sizeFactorOf(s)), 0.79, 0.995, 1.15, 1.325, 1.43];   // 2026-12-09, for the 1.0625-at-13 ladder (0.981 → 1.308): every needed line within 2.7% (0.79, 0.855, 1.055, 1.215, 1.40 before)
// --area-weight-icon and the line factors per Type size (packages/tokens/src/axes/type-size.ts; a test checks them)
const TYPE_WEIGHT = [12, 13, 14, 15, 16].map(base => Number((WEIGHT * base / 13).toFixed(4)));
const TYPE_ICON_LINE = [1, 1, 1, 0.8846, 0.8846], TYPE_XS_CUT = [1, 1, 1, 1, 0];
const masterCache = new Map();
const filledMasters = icon => {
  if (!masterCache.has(icon.name)) masterCache.set(icon.name, MASTER_W.map(w => {
    const t = performance.now(), d = filledPath(icon, { w, weight: WEIGHT, WEIGHT }).d;
    // a guard (craft w1 saw a stalled run): an icon's derivation takes milliseconds; one over 20 s names itself
    if (performance.now() - t > 20000) console.error(`generate.mjs: ${icon.name}'s filled path at line ${w} took ${((performance.now() - t) / 1000).toFixed(1)} s`);
    return d;
  }));
  return masterCache.get(icon.name);
};
// The size curve, stroke helpers and mask ids every component shares (pilot-icons.tsx and @area/icons).
const RUNTIME = `/** weight: line in CSS px at 16px (overrides --area-weight-icon, which falls back to ${WEIGHT}px without Area's CSS). size: rendered size in px;
 *  the line then follows the size curve instead of scaling with the drawing. title: the icon's
 *  accessible name, for an icon that means something on its own (an icon beside its own text stays
 *  decorative). mirrored: true flips the drawing, false keeps it; left out, an icon tied to reading
 *  direction mirrors in right-to-left text (rtl.css). docs/specs/icons.md, "Accessible name and right-to-left". */
export type PilotIconProps = Omit<SVGProps<SVGSVGElement>, "stroke"> & { weight?: number; size?: number; title?: string; mirrored?: boolean };
/** Size curve (docs/specs/icons.md, "Sizes"): the line grows with size^${SIZE_CURVE}, Cursor's
 *  16 → 24px step (1.25 → 1.5px), up to the ${SIZE_CURVE_MAX}px master; above it with size^${SIZE_CURVE_LARGE}, Fluent's slope
 *  between its 24 and 48 masters. In drawing units that is a factor of (size / 16)^${(SIZE_CURVE - 1).toFixed(2)} to ${SIZE_CURVE_MAX},
 *  then (${SIZE_CURVE_MAX} / 16)^${(SIZE_CURVE - 1).toFixed(2)} × (size / ${SIZE_CURVE_MAX})^${(SIZE_CURVE_LARGE - 1).toFixed(2)}. */
export const sizeFactor = (size?: number) => !size ? 1 : size <= ${SIZE_CURVE_MAX}
  ? Math.pow(size / 16, ${(SIZE_CURVE - 1).toFixed(2)})
  : Math.pow(${SIZE_CURVE_MAX} / 16, ${(SIZE_CURVE - 1).toFixed(2)}) * Math.pow(size / ${SIZE_CURVE_MAX}, ${(SIZE_CURVE_LARGE - 1).toFixed(2)});
export const sw = (weight: number | undefined, size: number | undefined, ratio = 1) => {
  const k = ratio * sizeFactor(size);
  if (weight !== undefined) return weight * k;
  // The token line at 12 is the xs icon slot's (16px at type 16): the 12px factor applies where the slot is 12.
  if (size === 12) return \`calc(var(--area-weight-icon, ${WEIGHT}px) * \${ratio.toFixed(4)} * (1 + \${(sizeFactor12 - 1).toFixed(4)} * var(--_glyph-cut, var(--area-type-icon-xs-cut, 1))))\`;
  // An icon at its default size fills its component's icon slot: the type axis's --area-type-icon-line puts the line on
  // the size curve where that slot is 20 (types 15 and 16), so a 16px drawing scaled to 20 doesn't scale its line too.
  if (size === undefined) return \`calc(var(--area-weight-icon, ${WEIGHT}px) * \${k === 1 ? "" : k.toFixed(4) + " * "}var(--area-type-icon-line, 1))\`;
  return k === 1 ? "var(--area-weight-icon, ${WEIGHT}px)" : \`calc(var(--area-weight-icon, ${WEIGHT}px) * \${k.toFixed(4)})\`;
};
const sizeFactor12 = sizeFactor(12);
/** A 12px cut's line in its own units (one unit is a pixel at 12): the size curve's line at 12, ${CUT_LINE.toFixed(4)}× the
 *  16px line (docs/specs/icons.md, "12px cuts"). */
export const sw12 = (weight: number | undefined) => weight !== undefined ? weight * ${CUT_LINE.toFixed(4)} : "calc(var(--area-weight-icon, ${WEIGHT}px) * ${CUT_LINE.toFixed(4)})";
/** Which drawing an icon with a 12px cut shows at size 12 (token line): the cut where the xs icon slot is 12, from a
 *  component's --_glyph-cut or the type axis's --area-type-icon-xs-cut; without Area's styles, the cut. */
export const cutOpacity = (cut: boolean) => cut ? "var(--_glyph-cut, var(--area-type-icon-xs-cut, 1))" : "calc(1 - var(--_glyph-cut, var(--area-type-icon-xs-cut, 1)))";
/** A 10px cut's line in its own units (one unit is a pixel at 10): ${CUT_LINE10.toFixed(4)}× the 16px line ("10px cuts"). */
export const sw10 = (weight: number | undefined) => weight !== undefined ? weight * ${CUT_LINE10.toFixed(4)} : "calc(var(--area-weight-icon, ${WEIGHT}px) * ${CUT_LINE10.toFixed(4)})";
/** An icon with a 10px cut, at size 12 (token line): the 10px cut shows where a mark's slot is 10 (a component's
 *  --_glyph-cut10, 1 in Compact's 14px marks); the other drawings give way to it there. */
export const cut10Opacity = (layer: 16 | 12 | 10, has12: boolean) => {
  const c12 = "var(--_glyph-cut, var(--area-type-icon-xs-cut, 1))", c10 = "var(--_glyph-cut10, 0)";
  if (layer === 10) return c10;
  if (layer === 12) return \`calc(\${c12} * (1 - \${c10}))\`;
  return has12 ? \`calc((1 - \${c12}) * (1 - \${c10}))\` : \`calc(1 - \${c10})\`;
};
/** data-shift: a line moved by (dx, dy) × (the 16px weight − the rendered weight). Returns the line's
 *  stroke props: a numeric weight shifts by the SVG transform attribute in user
 *  units, the token weight by a CSS transform computed from the token. */
export const lineShift = (weight: number | undefined, size: number | undefined, dx: number, dy: number) => {
  const w = sw(weight, size), d = 1 - sizeFactor(size);
  if (!d) return { style: { strokeWidth: w } };
  if (weight !== undefined) return { style: { strokeWidth: w }, transform: \`translate(\${(weight * d * dx).toFixed(4)} \${(weight * d * dy).toFixed(4)})\` };
  const t = (k: number) => \`calc(var(--area-weight-icon, ${WEIGHT}px) * \${(d * k).toFixed(4)})\`;
  return { style: { strokeWidth: w, transform: \`translate(\${t(dx)}, \${t(dy)})\` } };
};
/** The filled drawing: one closed path per line width (FILLED_W: Area's line at 12, 16, 20 and 24, then the lines the
 *  Type size's --area-weight-icon reaches), the one nearest the drawn line shown. With a numeric weight the line is
 *  known: one path. With the token line it depends on the type size the scope sets, which a component cannot read
 *  without layout, so every master some type size needs is drawn and each is shown by an opacity switch on
 *  --area-type-step (0–4, from @area/styles; without it, Area's line at the default type). */
export const FILLED_W = ${JSON.stringify(MASTER_W.map(v => Number(v.toFixed(4))))} as const;
const TYPE_WEIGHT = ${JSON.stringify(TYPE_WEIGHT)}, TYPE_ICON_LINE = ${JSON.stringify(TYPE_ICON_LINE)}, TYPE_XS_CUT = ${JSON.stringify(TYPE_XS_CUT)};
const nearestW = (line: number) => { let at = 0; for (let i = 1; i < FILLED_W.length; i++) if (Math.abs(FILLED_W[i]! - line) < Math.abs(FILLED_W[at]! - line)) at = i; return at; };
/** The line a filled icon draws at a type size step with the token weight (as sw() and the slot's --area-type-icon-line). */
export const tokenLine = (step: number, size: number | undefined) => TYPE_WEIGHT[step]! * (size === undefined ? TYPE_ICON_LINE[step]! : size === 12 ? 1 + ${(sizeFactorOf(12) - 1).toFixed(4)} * TYPE_XS_CUT[step]! : sizeFactor(size));
export const filledPaths = (d: readonly string[], weight: number | undefined, size: number | undefined): { d: string; style?: { opacity: string } }[] => {
  if (weight !== undefined) return [{ d: d[nearestW(weight * sizeFactor(size))]! }];
  const steps = new Map<number, number[]>();
  for (let step = 0; step < TYPE_WEIGHT.length; step++) { const at = nearestW(tokenLine(step, size)); steps.set(at, [...(steps.get(at) ?? []), step]); }
  if (steps.size === 1) return [{ d: d[[...steps.keys()][0]!]! }];
  const shown = (step: number) => \`max(0, 1 - max(var(--area-type-step, 2) - \${step}, \${step} - var(--area-type-step, 2)))\`;
  return [...steps].map(([at, list]) => ({ d: d[at]!, style: { opacity: \`calc(\${list.map(shown).join(" + ")})\` } }));
};
const base = { viewBox: "0 0 16 16", width: 16, height: 16, fill: "none" } as const;
/** The root svg's props. Decorative (aria-hidden) unless named by title, aria-label or aria-labelledby,
 *  then role="img" (Fluent's and Octicons' pattern). An icon tied to reading direction (rtl) carries
 *  data-area-rtl="mirror" for rtl.css's :dir(rtl) flip, which needs no context and renders the same on the
 *  server; mirrored flips it inline with the scale property, so a transform of the caller's still applies.
 *  Props passed through come last and win. */
export const root = (size: number | undefined, { title, mirrored, style, ...props }: Omit<PilotIconProps, "weight" | "size">, rtl?: boolean, grid?: 12 | 10) => {
  const named = title !== undefined || props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return {
    ...base, ...(grid ? { viewBox: \`0 0 \${grid} \${grid}\` } : {}), ...(size ? { width: size, height: size } : {}),
    ...(named ? { role: "img", ...(title !== undefined ? { "aria-label": title } : {}) } : { "aria-hidden": true }),
    focusable: props.tabIndex !== undefined && props.tabIndex >= 0,
    ...(rtl && mirrored === undefined ? { "data-area-rtl": "mirror" } : {}),
    ...(mirrored ? { style: { scale: "-1 1", ...style } } : style ? { style } : {}),
    ...props,
  };
};

`;
// Icons tied to reading direction (sources/rtl.json): they mirror in right-to-left text.
const RTL = JSON.parse(readFileSync(join(SRC, "rtl.json"), "utf8")).mirror;
// --only previews a few icons, so the check needs the whole set.
if (!ONLY) for (const name of Object.keys(RTL)) if (!icons.some(icon => icon.name === name)) throw new Error(`rtl.json: ${name} is not an icon`);
// One icon's outline and filled components, named by `name` (Pilot… for the docs, plain for @area/icons).
// An icon with a 12px cut draws it when size is 12; every other size scales the 16px drawing. With the token's line
// (no weight), size 12 is the xs icon slot, 12px below type 16 and 16px at 16, so both drawings are carried and
// cutOpacity shows the cut only where the slot is 12, as Glyph does (docs/specs/icons.md, "12px cuts").
const iconSource = (icon, name = component(icon)) => {
  const c12 = cutOf(icon), c10 = cut10Of(icon), rtl = RTL[icon.name] ? ", true" : "", rtlArg = RTL[icon.name] ? "true" : "undefined";
  const outline = (indent) => turn(icon, icon.elements.filter(el => !el.filledOnly).map(el => jsx(el))).join("\n" + indent);
  const layer12 = (indent) => turn12(icon, c12.map(jsx12)).join("\n" + indent);
  const layer10 = (indent) => turn10(icon, c10.map(jsx10)).join("\n" + indent);
  // An explicit 10 (size 10, or a numeric weight at 10): the 10 cut alone, in its own grid.
  const explicit10 = c10 ? `size === 10 ? (
  <svg {...root(size, props, ${rtlArg}, 10)}>
    ${layer10("    ")}
  </svg>
) : ` : "";
  const explicit12 = c12 ? `size === 12 && weight !== undefined ? (
  <svg {...root(size, props, ${rtlArg}, 12)}>
    ${layer12("    ")}
  </svg>
) : ` : "";
  // The token line at 12 is the xs slot: every drawing the icon has, one shown by the slot's switches.
  const slot = !c12 && !c10 ? "" : c10 ? `size === 12 ? (
  <svg {...root(size, props${rtl})}>
    <g style={{ opacity: cut10Opacity(16, ${Boolean(c12)}) }}>
      ${outline("      ")}
    </g>${c12 ? `
    <g transform="scale(${(16 / 12).toFixed(6)})" style={{ opacity: cut10Opacity(12, true) }}>
      ${layer12("      ")}
    </g>` : ""}
    <g transform="scale(${(16 / 10).toFixed(6)})" style={{ opacity: cut10Opacity(10, ${Boolean(c12)}) }}>
      ${layer10("      ")}
    </g>
  </svg>
) : ` : `size === 12 ? (
  <svg {...root(size, props${rtl})}>
    <g style={{ opacity: cutOpacity(false) }}>
      ${outline("      ")}
    </g>
    <g transform="scale(${(16 / 12).toFixed(6)})" style={{ opacity: cutOpacity(true) }}>
      ${layer12("      ")}
    </g>
  </svg>
) : `;
  // forwardRef, so a ref reaches the svg in React 18.3 as in 19; every drawing branch carries it.
  // Marked pure, so a bundler drops the form (outline or filled) an app does not import; unmarked, one icon carried both.
  return (`export const ${name}Icon = /* @__PURE__ */ forwardRef<SVGSVGElement, PilotIconProps>(function ${name}Icon({ weight, size, ...props }, ref) {
  return ${explicit10}${explicit12}${slot}(
  <svg {...root(size, props${RTL[icon.name] ? ", true" : ""})}>
    ${turn(icon, icon.elements.filter(el => !el.filledOnly).map(el => jsx(el))).join("\n    ")}
  </svg>
);
});` + (hasFilled(icon) ? `

export const ${name}FilledIcon = /* @__PURE__ */ forwardRef<SVGSVGElement, PilotIconProps>(function ${name}FilledIcon({ weight, size, ...props }, ref) {
  const D = ${JSON.stringify(filledMasters(icon))};
  return (
    <svg {...root(size, props${RTL[icon.name] ? ", true" : ""})}>
      {filledPaths(D, weight, size).map((p, i) => <path key={i} d={p.d} fill="currentColor" style={p.style} />)}
    </svg>
  );
});` : "")).replace(/<svg \{\.\.\.root\(([^}]*)\)\}>/g, "<svg {...root($1)} ref={ref}>");
};
const tsx = `/**
 * Area icon pilot, generated from packages/icons/sources by
 * packages/icons/scripts/generate.mjs. Do not edit by hand. Construction: docs/specs/icons.md.
 * Each icon is a stroked 16px drawing. The line weight follows --area-weight-icon (1.0625px at
 * type 13); pass \`weight\` in CSS pixels to override it, as the gallery comparison does.
 * Filled variants are derived from each shape's data-filled role as one closed path (filled-geometry.mjs).
 */
import { forwardRef, type SVGProps } from "react";

${RUNTIME}${icons.map(icon => iconSource(icon)).join("\n\n")}

/** Review batches and owner status, from packages/icons/sources/batches.json. */
export const PILOT_BATCHES = ${JSON.stringify(JSON.parse(readFileSync(join(SRC, "batches.json"), "utf8")).batches.map(({ id, title, icons }) => ({ id, title, icons })))} as const;

export const PILOT_ICONS = [
${icons.map(icon => `  { name: "${icon.name}", keyline: "${icon.keyline}", derivedFrom: ${icon.derivedFrom ? `"${icon.derivedFrom}"` : "undefined"}, Icon: ${component(icon)}Icon, Filled: ${component(icon)}FilledIcon, fill: "${icon.elements.some(el => SOLID_ROLES.includes(el.filled)) ? "solid" : "weight"}" },`).join("\n")}
] as const;
`;
if (EMIT) { writeFileSync(EMIT, tsx); process.exit(0); }

// @area/icons (docs/specs/icons.md, "Package"): one module per icon under packages/icons/src/generated, without the
// Pilot prefix, an index of the approved icons and one of those still in review, and the metadata. The output is
// gitignored and rebuilt by the package's build; --package writes only it (after the lint).
const PKG = join(ROOT, "src/generated");
const BATCHES_JSON = JSON.parse(readFileSync(join(SRC, "batches.json"), "utf8")), BATCHES = BATCHES_JSON.batches;
// An approved icon back in review only because it was redrawn (batches.json `redraws`) keeps its place in the main
// entry while the redraw is reviewed; only drawings the owner has never approved are in /review (docs/specs/icons.md).
const REDRAWS = new Set(BATCHES_JSON.redraws ?? []);
const statusIn = Object.fromEntries(BATCHES.flatMap(b => Object.entries(b.icons).map(([name, status]) => [name, { status, batch: b.id }])));
const byName = new Map(icons.map(i => [i.name, i]));
// A turn or mirror follows its base drawing, an alias the icon it copies (batches.json's note).
const reviewOf = icon => statusIn[icon.name] ?? (icon.derivedFrom ? reviewOf(byName.get(icon.derivedFrom)) : icon.aliasOf && byName.has(icon.aliasOf) ? reviewOf(byName.get(icon.aliasOf)) : { status: "review", batch: null });
// Every icon in exactly one category (src/categories.ts), and no category naming something that is not an icon. A deprecated
// name is in none: its record takes its replacement's, and no browser of the set lists it twice.
const placed = [...readFileSync(join(ROOT, "src/categories.ts"), "utf8").matchAll(/\{ slug: "([^"]+)", name: "[^"]+", icons: \[([^\]]*)\]/g)]
  .flatMap(([, slug, list]) => [...list.matchAll(/"([^"]+)"/g)].map(m => [m[1], slug]));
const categoryOf = Object.fromEntries(placed);
{
  const unknown = [...REDRAWS].filter(name => !statusIn[name]);
  if (unknown.length) { console.error(`batches.json redraws names icons with no batch status: ${unknown.join(", ")}.`); process.exit(1); }
}
{
  const names = placed.map(([name]) => name), missing = icons.filter(icon => !(icon.name in categoryOf) && !icon.deprecated).map(icon => icon.name);
  const unknown = names.filter(name => !byName.has(name) || byName.get(name).deprecated), twice = names.filter((name, index) => names.indexOf(name) !== index);
  if (missing.length || unknown.length || twice.length) {
    console.error(`src/categories.ts is out of date.${missing.length ? ` No category: ${missing.join(", ")}.` : ""}${unknown.length ? ` Not icons: ${unknown.join(", ")}.` : ""}${twice.length ? ` Listed twice: ${twice.join(", ")}.` : ""}`);
    process.exit(1);
  }
}
const pkgName = icon => camel("-" + icon.name);
// Third-party ink (data-source="<library> <name> …" on the drawing or its 12px cut): credited in the metadata and in
// THIRD_PARTY_NOTICES.md, which must name the library (docs/specs/icons.md, "Versions, deprecation and credits").
const NOTICES = readFileSync(join(ROOT, "THIRD_PARTY_NOTICES.md"), "utf8");
const sourceOf = icon => {
  const base = icon.derivedFrom ? byName.get(icon.derivedFrom) : icon;
  const specs = [base.source, cutSources[base.name]].filter(Boolean).map(s => s.split(/\s+/));
  if (!specs.length) return {};
  const library = specs[0][0];
  if (specs.some(([l]) => l !== library)) throw new Error(`${icon.name}: one source library per icon`);
  if (!NOTICES.includes(`## ${library}`)) throw new Error(`${icon.name}: THIRD_PARTY_NOTICES.md has no "## ${library}" section`);
  return { source: { library, names: [...new Set(specs.flatMap(([, ...names]) => names))] } };
};
// Search keywords and other libraries' names (scripts/keywords.mjs; docs/specs/icons.md, "Keywords and names").
const KEYWORDS = JSON.parse(readFileSync(join(SRC, "keywords.json"), "utf8")).icons;
const iconMeta = icons.map(icon => {
  const { status, batch } = reviewOf(icon);
  const { keywords = [], names } = KEYWORDS[icon.name] ?? {};
  return { name: icon.name, component: pkgName(icon) + "Icon", filledComponent: pkgName(icon) + "FilledIcon", category: categoryOf[icon.deprecated ? icon.aliasOf : icon.name] ?? null,
    keyline: icon.keyline, fill: icon.elements.some(el => SOLID_ROLES.includes(el.filled)) ? "solid" : "weight", status, batch,
    ...(status !== "approved" && REDRAWS.has(icon.derivedFrom ?? icon.aliasOf ?? icon.name) ? { redrawn: true } : {}),
    ...(icon.derivedFrom ? { derivedFrom: icon.derivedFrom, turn: icon.rotate ? `rotate(${icon.rotate})` : icon.flip } : {}), ...(icon.aliasOf ? { aliasOf: icon.aliasOf } : {}), ...(icon.deprecated ? { deprecated: { by: icon.aliasOf, since: icon.deprecated } } : {}),
    ...(RTL[icon.name] ? { rtl: "mirror" } : {}), ...(cutOf(icon) || cut10Of(icon) ? { cuts: [...(cut10Of(icon) ? [10] : []), ...(cutOf(icon) ? [12] : [])] } : {}), ...sourceOf(icon), keywords, ...(names ? { names } : {}) };
});
const GEN = "/** Generated by packages/icons/scripts/generate.mjs from packages/icons/sources. Do not edit by hand. */\n";
rmSync(PKG, { recursive: true, force: true }); mkdirSync(join(PKG, "icons"), { recursive: true });
writeFileSync(join(PKG, "runtime.ts"), GEN + `import type { SVGProps } from "react";\n\n` + RUNTIME.replaceAll("PilotIconProps", "IconProps"));
for (const icon of icons) {
  const code = iconSource(icon, pkgName(icon)).replaceAll("PilotIconProps", "IconProps");
  // A deprecated name says so on both exports, where an editor shows it.
  const doc = icon.deprecated ? suffix => `/** @deprecated since ${icon.deprecated}: use \`${pkgName({ name: icon.aliasOf })}${suffix}\`. */\n` : icon.label !== icon.name ? suffix => `/** ${icon.label}${suffix === "FilledIcon" ? ", filled" : ""}. */\n` : null;
  const used = ["sw", "sw12", "sw10", "cutOpacity", "cut10Opacity", "lineShift", "filledPaths"].filter(f => new RegExp(`\\b${f}\\(`).test(code));
  writeFileSync(join(PKG, "icons", icon.name + ".tsx"), GEN + `import { forwardRef } from "react";\nimport { root, ${[...used, "type IconProps"].join(", ")} } from "../runtime.ts";\n\n` + (doc ? doc("Icon") + code.replace("\n\nexport const", `\n\n${doc("FilledIcon")}export const`) : code) + "\n");
}
// An entry with no icons (review, once every icon is approved) stays a module: `export {}`.
for (const [file, status] of [["approved.ts", "approved"], ["review.ts", "review"]])
  writeFileSync(join(PKG, file), GEN + (iconMeta.filter(m => (m.status === "approved" || !!m.redrawn) === (status === "approved"))
    .map(m => `export { ${m.component}, ${m.filledComponent} } from "./icons/${m.name}.tsx";`).join("\n") || "export {};") + "\n");
writeFileSync(join(PKG, "meta.ts"), GEN + `import type { IconBatch, IconMeta } from "../meta-types.ts";\n\nexport const icons: readonly IconMeta[] = ${JSON.stringify(iconMeta, null, 1)};\n\n`
  + `export const batches: readonly IconBatch[] = ${JSON.stringify(BATCHES.map(({ id, title }) => ({ id, title })), null, 1)};\n`);
console.log(`wrote packages/icons/src/generated (${icons.length} icons, ${iconMeta.filter(m => m.status === "approved").length} approved, ${iconMeta.filter(m => m.redrawn).length} redrawn in review, main entry ${iconMeta.filter(m => m.status === "approved" || m.redrawn).length})`);
if (process.argv.includes("--package")) process.exit(0);
writeFileSync(OUT, tsx);
console.log(`wrote ${OUT.replace(REPO + "/", "")}`);

// Presence status marks: the inner glyph only. The ring is the Presence shell's CSS border,
// and every stroke uses --area-weight-icon with non-scaling strokes, so all status sizes
// share one line weight.
const marks = Object.fromEntries(statuses.map(icon => [icon.name, icon.elements.map(el => ({ tag: el.tag, ...el.attrs, stroked: el.stroked }))]));
writeFileSync(STATUS_OUT, `/** Area-drawn presence marks, generated from packages/icons/sources/status by
 * packages/icons/scripts/generate.mjs. Do not edit by hand. Construction: docs/specs/icons.md. */
export const statusMarks = ${JSON.stringify(marks, null, 2)} as const;
`);
console.log("wrote packages/react/src/components/status-marks.ts");

// Exploration candidates, grouped for side-by-side review with their measurements.
const EXPLORE_OUT = join(REPO, "apps/docs/src/pilot-explore.tsx");
writeFileSync(EXPLORE_OUT, `/** Area icon candidates under review, generated from packages/icons/sources/explore
 * by packages/icons/scripts/generate.mjs. Do not edit by hand. Each carries its lint measurements. */
import type { ReactElement } from "react";
import { sw, type PilotIconProps } from "./pilot-icons.tsx";

export type ExploreCandidate = {
  group: string; label: string; Icon: (props: PilotIconProps) => ReactElement;
  gaps: readonly string[]; counters: readonly number[]; notes: readonly string[];
};

const base = { viewBox: "0 0 16 16", width: 16, height: 16, fill: "none", "aria-hidden": true, focusable: false } as const;

${explore.map(icon => `const ${component(icon)}Icon = ({ weight, size, ...props }: PilotIconProps) => (
  <svg {...base} {...(size ? { width: size, height: size } : {})} {...props}>
    ${icon.elements.map(el => jsx(el)).join("\n    ")}
  </svg>
);`).join("\n\n")}

export const EXPLORE: readonly ExploreCandidate[] = [
${explore.map(icon => `  { group: ${JSON.stringify(icon.group)}, label: ${JSON.stringify(icon.label)}, Icon: ${component(icon)}Icon, gaps: ${JSON.stringify(icon.gaps)}, counters: ${JSON.stringify(icon.counters)}, notes: ${JSON.stringify(icon.notes.map(n => n.replace(/^[^:]+: /, "")))} },`).join("\n")}
];
`);
console.log(`wrote apps/docs/src/pilot-explore.tsx (${explore.length} candidates)`);

// Component glyphs: stroked centre-lines (a rect becomes its path); components render them with
// Glyph.tsx. A "solid" glyph also fills inside its centre-line, as the filled variant's solid role
// does (the stroke keeps the outline's edge): Composer's Stop. A glyph drawn only in filled
// circles (more's dots) is "fill": no stroke, so its dots keep their drawn radius at every size.
// A "knockout" glyph is a solid with marks cut through it (the filled error ring as dismiss-circle):
// its solid paths fill as "solid" does and glyphKnockouts lists the knockout paths, which Glyph.tsx
// cuts out with a mask so the cut shows the background on any surface.
// A "body" glyph fills only its body (the paths the filled variant marks solid) and keeps its parts as lines: the
// speaker's body, not its waves ("Filled = body only", docs/specs/icons.md).
const rectD = ({ x, y, width, height, rx = 0 }) => {
  const [l, t, w, h, r] = [x, y, width, height, rx].map(Number);
  const [R, B] = [l + w, t + h];
  if (!r) return `M${l} ${t}H${R}V${B}H${l}Z`;
  const a = `A${r} ${r} 0 0 1`;
  return `M${l + r} ${t}H${R - r}${a} ${R} ${t + r}V${B - r}${a} ${R - r} ${B}H${l + r}${a} ${l} ${B - r}V${t + r}${a} ${l + r} ${t}Z`;
};
const circleD = ({ cx, cy, r }) => {
  const [x, y, rr] = [cx, cy, r].map(Number);
  return `M${x - rr} ${y}A${rr} ${rr} 0 1 0 ${x + rr} ${y}A${rr} ${rr} 0 1 0 ${x - rr} ${y}Z`;
};
const glyphPaint = {};
// A line drawing may carry filled dots (the i's dot, the ?'s point): their indexes, painted as fills.
const glyphFills = {};
// A solid glyph's knocked-out marks, by path index (dismiss-circle's ×).
const glyphKnockouts = {};
// A body glyph's filled paths, by path index (the speaker's body).
const glyphBodies = {};
const glyphData = Object.fromEntries(Object.entries(PACKAGE_GLYPHS).map(([glyph, [source, index, paint]]) => {
  const icon = icons.find(i => i.name === source);
  if (!icon) throw new Error(`glyph ${glyph}: no pilot icon ${source}`);
  const elements = (index === undefined ? icon.elements : [icon.elements[index]]).filter(el => !el.filledOnly);
  const dot = el => !el.stroked && el.tag === "circle";
  const dots = elements.every(dot);
  if (!dots && elements.some(el => !dot(el) && (!el.stroked || !["path", "rect", "circle"].includes(el.tag)))) throw new Error(`glyph ${glyph}: only stroked paths, rects and circles, with filled dots, are supported`);
  if (dots) glyphPaint[glyph] = "fill";
  else if (paint === "solid") glyphPaint[glyph] = "solid";
  else if (paint === "body") { glyphPaint[glyph] = "body"; glyphBodies[glyph] = elements.flatMap((el, i) => el.filled === "solid" ? [i] : []); }
  else if (paint === "knockout") { glyphPaint[glyph] = "knockout"; glyphKnockouts[glyph] = elements.flatMap((el, i) => el.filled === "knockout" ? [i] : []); }
  else if (elements.some(dot)) glyphFills[glyph] = elements.flatMap((el, i) => dot(el) ? [i] : []);
  return [glyph, elements.map(el => el.tag === "rect" ? rectD(el.attrs) : el.tag === "circle" ? circleD(el.attrs) : el.attrs.d)];
}));
// The image icon is written to a module of its own (IMAGE_GLYPH_OUT), out of the set every glyph's user carries.
const imageGlyph = glyphData.image, imageGlyphFills = glyphFills.image ?? [];
delete glyphData.image; delete glyphFills.image;
// And the tone icons only Toast draws by default (P3-05), the same way.
const TONE_GLYPHS = ["error", "warning", "octagon-alert", "sparkle"];
const toneGlyphs = Object.fromEntries(TONE_GLYPHS.map(name => [name, { paths: glyphData[name], dots: glyphFills[name] ?? [] }]));
for (const name of TONE_GLYPHS) { delete glyphData[name]; delete glyphFills[name]; }
// 12px cuts of whole-icon line glyphs: Glyph draws them when its size is 12, dots by index as glyphFills.
const glyphCuts12 = {}, glyphCutFills12 = {};
for (const [glyph, [source, index, paint]] of Object.entries(PACKAGE_GLYPHS)) {
  const cut = cuts[source];
  if (!cut || index !== undefined || paint) continue;
  if (cut.some(el => !el.stroked && el.tag !== "circle")) throw new Error(`glyph ${glyph}: a 12px cut glyph is stroked paths and circles, with filled dots`);
  glyphCuts12[glyph] = cut.map(el => el.tag === "circle" ? circleD(el.attrs) : el.attrs.d);
  if (cut.some(el => !el.stroked)) glyphCutFills12[glyph] = cut.flatMap((el, i) => el.stroked ? [] : [i]);
}
// 10px cuts (the marks' Compact slot) the same way.
const glyphCuts10 = {}, glyphCutFills10 = {};
for (const [glyph, [source, index, paint]] of Object.entries(PACKAGE_GLYPHS)) {
  const cut = cuts10[source];
  if (!cut || index !== undefined || paint) continue;
  if (cut.some(el => !el.stroked && el.tag !== "circle")) throw new Error(`glyph ${glyph}: a 10px cut glyph is stroked paths and circles, with filled dots`);
  glyphCuts10[glyph] = cut.map(el => el.tag === "circle" ? circleD(el.attrs) : el.attrs.d);
  if (cut.some(el => !el.stroked)) glyphCutFills10[glyph] = cut.flatMap((el, i) => el.stroked ? [] : [i]);
}
writeFileSync(GLYPHS_OUT, `/** Area-drawn component glyphs, generated from packages/icons/sources by
 * packages/icons/scripts/generate.mjs. Do not edit by hand. Construction: docs/specs/icons.md.
 * Each glyph is a list of stroked centre-line paths on the 16px grid. */
export const glyphs = ${JSON.stringify(glyphData, null, 2)} as const;
export type GlyphName = keyof typeof glyphs;
/** Glyphs that are not line drawings: "solid" also fills inside the centre-line (the filled
 * variant's solid role); "fill" is filled shapes with no stroke (dots); "knockout" is a solid
 * whose glyphKnockouts paths are cut out of it (a mask), not painted. */
export const glyphPaint: Partial<Record<GlyphName, "solid" | "fill" | "knockout" | "body">> = ${JSON.stringify(glyphPaint)};
/** A "body" glyph's filled paths, by path index (the speaker's body; its waves stay lines). */
export const glyphBodies: Partial<Record<GlyphName, readonly number[]>> = ${JSON.stringify(glyphBodies)};
/** Filled dots inside a line drawing, by path index (the i's dot, the ?'s point). */
export const glyphFills: Partial<Record<GlyphName, readonly number[]>> = ${JSON.stringify(glyphFills)};
/** Knocked-out marks in a "knockout" glyph, by path index (dismiss-circle's ×), stroked at the line. */
export const glyphKnockouts: Partial<Record<GlyphName, readonly number[]>> = ${JSON.stringify(glyphKnockouts)};
/** 12px cuts (docs/specs/icons.md, "12px cuts"): the glyph redrawn on the 12px grid, its lines on half pixels so they
 * are crisp at 1×. Glyph draws it when its size is 12; glyphCutFills12 lists its filled dots by path index. */
export const glyphCuts12: Partial<Record<GlyphName, readonly string[]>> = ${JSON.stringify(glyphCuts12, null, 2)};
export const glyphCutFills12: Partial<Record<GlyphName, readonly number[]>> = ${JSON.stringify(glyphCutFills12)};
/** 10px cuts (docs/specs/icons.md, "10px cuts"): the glyph on the 10px grid, for a mark's Compact slot (the plate less
 * 4). Glyph carries it at size 12 and base.css shows it where --_glyph-cut10 is 1. */
export const glyphCuts10: Partial<Record<GlyphName, readonly string[]>> = ${JSON.stringify(glyphCuts10, null, 2)};
export const glyphCutFills10: Partial<Record<GlyphName, readonly number[]>> = ${JSON.stringify(glyphCutFills10)};
`);
console.log("wrote packages/react/src/components/glyphs.ts");
writeFileSync(IMAGE_GLYPH_OUT, `/** The image icon, for a picture that can't load (fallback-image.tsx), generated as glyphs.ts is. Do not edit by hand.
 * A module of its own: every component that draws a glyph carries the whole of glyphs.ts, and two draw this one. */
export const imageGlyph: readonly string[] = ${JSON.stringify(imageGlyph, null, 2)};
/** Its filled dots, by path index. */
export const imageGlyphFills: readonly number[] = ${JSON.stringify(imageGlyphFills)};
`);
console.log("wrote packages/react/src/components/glyph-image.ts");
writeFileSync(TONE_GLYPH_OUT, `/** The tone icons Toast draws that no other component does, generated as glyphs.ts is. Do not edit by hand.
 * A module of its own, as glyph-image.ts: every component that draws a glyph carries the whole of glyphs.ts. \`dots\` are
 * the paths drawn as fills, by index. */
export const toneGlyphs: Record<${TONE_GLYPHS.map(n => JSON.stringify(n)).join(" | ")}, { paths: readonly string[]; dots: readonly number[] }> = ${JSON.stringify(toneGlyphs, null, 2)};
`);
console.log("wrote packages/react/src/components/glyph-tone.ts");
