# Icon audit 2026-11-26: inventory of what exists

Groundwork for a new mathematical audit of Area's icons (construction, point placement, shape consistency,
optical balance). This file records the source format, the set's counts, every existing gate run over the
full set today, what those gates measure and what nothing measures, and some first statistics. Raw outputs
are in `baseline/`. Nothing in `packages/icons/sources` was changed; `npm run icons:pilot` and
`npm run build -w @area/icons` regenerated files with no tracked diff.

Worktree `claude/area-icon-audit-85394f` at `8d1149ef` (main, after PR #246).

## 1. What was read

- Skill: `.claude/skills/area-icon-construction/SKILL.md`, `references/construction-system.md`,
  `references/owner-preferences.md`.
- Lint and build: `packages/icons/scripts/generate.mjs` (1150 lines), `geometry.mjs` (the toolkit),
  `batch.mjs`, `sheet.mjs`, `find.mjs`, `refs.mjs`, `keywords.mjs`, `build-assets.mjs`.
- Tests: `packages/icons/tests/icons.test.mjs` (11 tests).
- Research tools: `docs/research/icon-review/2026-10-07/{geometry-audit,look,edge}.mjs`,
  `2026-10-10/quality/tools/{px,dups}.mjs`, `2026-10-02/slivers.mjs` (and `2026-10-03/slivers-at.mjs`),
  `2026-10-14/tools/{frames,wholepx}.py`, `docs/research/icon-cohesion-2026-10-31/tools/`
  (`compare.py`, `measure.mjs`, `sizes.mjs`, `sizes.py`, `px16.mjs`, `radii.py`, `reradius.py`, `angles.py`, `strip.mjs`).
- Older one-off tools found but not run: `2026-10-02/marks.py`, `2026-10-06/escapes.mjs`, `2026-10-09/clearance.mjs`
  and `2026-10-09/inventory.mjs` read `apps/docs/assets/area-icons-pilot/`, which no longer exists (stale
  paths). `2026-10-06/embedded.mjs` holds a hand-written map of icons inside icons (key in person-key, lock in
  file-lock…), useful as seed data for part identity.

## 2. Source format

**Files.** `packages/icons/sources/*.svg`: 737 drawings. Beside them: `12/` (10 cuts on a 12 grid, stroke 1),
`10/` (8 cuts on a 10 grid), `status/` (7 status marks, every rule but keylines), `explore/` (10 candidates,
all fingerprint, linted soft), `batches.json`, `keywords.json`, `keywords-area.json`, `rtl.json`.
`src/categories.ts` puts every icon in one of 33 categories (the lint fails a missing one).

**Root `<svg>`.** Always `data-set="area-pilot" data-keyline width="16" height="16" viewBox="0 0 16 16" fill="none"
xmlns`. Optional root flags (count of files):

| Attribute | Files | Meaning (rule it relaxes) |
|---|---|---|
| `data-angles` | 213 (`free` 207, `radial` 6) | skips the 0/45/90° rule and the diagonal lattice |
| `data-rotations` | 51 | derived icons: `name:90/180/270`, `flipx`, `flipy`, `transpose` (80 derived names) |
| `data-dot="free"` | 18 | any dot radius; takes dots off the size curve |
| `data-gap` | 17 (`aligned` 7, `slash` 5, `close` 5) | gap-scale exceptions |
| `data-acute="sharp"` | 14 | skips the acute-corner rule |
| `data-alias-of` | 11 | body must equal the base's byte for byte |
| `data-counter="sliver"` | 9 | skips the counter rule |
| `data-off="own"` | 6 | `-off` icon without the shared slash |
| `data-floor="kept"` | 2 | keeps the retired 0.875–1.125 detail gap and small counters |
| `data-source` | 2 | third-party ink credit (globe from Fluent) |

**Elements.** Only `path` (1828), `circle` (381) and `rect` (206); the lint fails `ellipse line polyline polygon g use`.
A stroked element is `stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"
fill="none"`; a solid is `fill="currentColor"` with no stroke. Paths are absolute only: M 2584, L 2207, H 1324,
V 1269, A 2862, Z 541, C 135, Q 101, S 5 (no T, no relative). 1373 paths have one subpath, 455 have 2–12.

**Element attributes.** `data-filled` (1366 elements) sets the filled-variant role:
`solid` 529, `line` 191, `knockout` 185, `fill` 167, `hole` 119, `gap` 87, `cut` 45, `stroke` 20, `halo` 13,
`inset` 10; 1049 elements have none (drawn as is in both). `gap fill stroke halo inset` are filled-only (not drawn
in the outline, skipped by most outline checks). Others: `data-part` 116 (`fold` 108, `hiragana` 6, `bell` 2: several
paths measured as one shape), `data-shift` 83 (a line that moves by dx,dy × (16px weight − rendered weight), the
page fold), `data-halo` 26 (a front solid parted from the back by one weight), `data-ends="keep"` 10 (no free-end
retraction when filled), `data-clip` 1, `fill-rule` 2.

**Filled variant.** Derived in `generate.mjs:filledBody` (l.734): a line glyph (no `solid`/`fill`: 211 sources,
252 built icons) draws every stroke at 4/3 weight with free ends retracted (`retractFreeEnds`, l.211) and dots grown;
an icon with solids (526 sources) fills them, keeps unmarked strokes at the icon weight, and builds an SVG mask from
knockouts, insets, holes, cuts (extended 2px, butt ends, l.410), gaps, halos and the square run-outs of knockouts that
reach a solid's edge (l.433–453). The shared slash's gap is emitted as the slash shifted one weight (l.794).

**Derived icons.** `data-rotations` turns or mirrors one drawing about 8,8 (l.555–570); 90/270 swap horizontal and
vertical keylines. 737 sources + 80 derived = 817 built icons; 726 unique drawings once the 11 aliases are removed.

**Counts.**

| | |
|---|---|
| Sources | 737 (11 aliases) |
| Built icons | 817 (812 approved in the package entry) |
| By keyline (sources) | square 387, circle 153, horizontal 119, vertical 78 |
| By angle system | lattice 524, free 207, radial 6 |
| By fill kind (sources) | with a solid 526, line glyph 211 |
| `-off` icons | 40 |
| Batches | 75 (`batches.json`: `{ id, title, note, icons: { name: status } }`) |
| Status | approved 730, review 5 (file-lock, person-lock, sort-alpha, sort-numeric, bot-agents), revising 0 |
| Not in a batch | padding-axis, subtract (both aliases) |
| Families | not recorded as data. `--parts` infers them from name prefixes (183 member/base pairs); categories (33) group by subject, not construction |
| Explore candidates | 10 (fingerprint group) |
| Cuts | 12px 10, 10px 8 |

## 3. Baseline: every existing gate over the full set

| Check | Command | Result | Raw output |
|---|---|---|---|
| Full lint + generate | `npm run icons:pilot` | **pass**, 817 icons, 7 status marks; 2 min 57 s | `icons-pilot.txt` |
| Lint report | `generate.mjs --check --report` | pass; **37** icons flagged more than 1.5 under their keyline | `generate-check-report.txt` |
| Optical audit | `generate.mjs --check --audit` | median size 11.31, density 0.40; 167 icons more than 8% under the median size, 0 over +15%; 47 over +25% density, 34 under −25% | `generate-check-audit.txt` |
| Parts drift | `generate.mjs --check --parts` | 183 pairs; **37 ⚠** over 20% | `generate-check-parts.txt` |
| Package build | `npm run build -w @area/icons` | pass; 6536 SVGs, 1634 sprite symbols | `icons-build.txt` |
| Package tests | `npm test -w @area/icons` | **11/11 pass** | `icons-test.txt` |
| Geometry audit | `geometry-audit.mjs` (all) | 285 lines: 72 kinks (16 icons), 71 subgaps (14 icons), 142 lattice (58 icons) | `geometry-audit.txt` |
| Doubled strokes | `dups.mjs packages/icons/sources` | 43 pairs in 34 icons | `dups.txt` |
| Slivers at 16 | `slivers.mjs` (copy with a private Edge profile) | 9 hits in 8 icons, all "fill beside a line" | `slivers-16.txt` |
| Slivers at 48 | `SLIVER_SIZE=48` | 26 hits in 15 icons | `slivers-48.txt` |
| 1× frames | `frames.py report` | 372 icons with stroked runs ≥ 2 on whole pixels | `frames.txt` |
| Whole-pixel runs | `wholepx.py 2000` | 309 icons with whole-pixel stroked runs ≥ 3 | `wholepx.txt` |
| Corner radii | `radii.py --list` | 70 lines; see section 5 | `radii.txt` |
| Off-lattice angles | `angles.py` | 568 icons on the axes, 298 with 45°; ~60 other angles | `angles.txt` |
| Optical measures | `measure.mjs area` | 817 icons measured | `measure-area.json` |
| Size curve | `sizes.mjs` + `sizes.py` | 726 icons, **234 flagged** against their class at 16–48 | `sizes-area.json`, `sizes-outliers.txt` |
| 1× pixel scores | `px16.mjs area` | 817 icons scored (clump, grey, ink, dark) | `px16-area.json` |
| Library consensus | `compare.py` | **not run**: needs `lucide.json`, `phosphor.json`, `fluent.json` from `measure.mjs`, which reads `packages/icons/.cache/refs`; that cache is filled by `refs.mjs fetch`, a download from unpkg, not done in this pass | — |
| Statistics | scratch `stats.mjs` | section 5 | `stats.json` |

**Worst offenders per check.**

- *Keyline under-reach (`--report`, 37):* grip 7.88, wifi-low 8.1, signal-low 6.88, chevron-down 3.88, breakpoint 3.88,
  dismiss 3.88, signal-medium 3.88; then a run at 2.88 (arrow-up-right, chevrons-right, corner, divide). Mostly line
  glyphs that are thin by nature; the report does not separate them.
- *Optical size (`--audit`):* smallest minus/subtract −69%, signal-low −61%, wifi-low −61%, line −60%, more-horizontal
  −57%, grip −57%; largest circuit-board +14%, call-off +14%, search-off +13%. Densest minus/subtract +148%, line +131%,
  boolean-exclude +108%, boolean-subtract +62%, contrast +60%, gem +59%, globe-off +57%, globe +51%, pencil +49%,
  attach +49%. Lightest loader −54%, sides −53%, circle-dashed −47%, corners −47%, square-dashed −47%.
- *Parts drift (37 ⚠):* table-of-contents 63%, eye-closed 61%, cloud-sun 57%, mouse-pointer-click 56%, call-end 55%,
  smile-plus 50%, phone-missed 48%, person-chat 47%, book-add 46%, flow-free 46%. Several are prefix collisions rather
  than families (pen-tool from pen, mouse-pointer-click from mouse, flow-free from flow); others are scaled copies
  (cloud-sun's cloud, book-add's book), which a shift-only comparison cannot match.
- *Kinks:* the shield family (shield-off 12, shield-user 8, every shield-* 6): a near-tangent join of 2–25° in the
  shared shield outline; also binoculars 23.3°, clock-alert 22.8°, flask-off 21.8°, broom 14°, book, database-search,
  thumbs-up.
- *Subgaps:* server-cog, person-settings 12 each, file-cog 10, shield-cog, monitor-cog, folder-cog 6 (gear teeth at
  0.37–0.38 between subpaths, mostly filled-only halo/gap paths), brain and brain-off 2.23–2.48 (between standard
  and open).
- *Lattice (free icons):* component 16, rocket 9, eyedropper 6, file-code 5, snowflake, plug-off, octagon,
  octagon-alert 4.
- *Doubled strokes:* eyedropper, book, api 3 pairs each, headset, headphones 2; mostly shared edges of two closed
  shapes (a solid and its line), which the tool's header calls a generator question.
- *Slivers:* at 16 file-cog (552 px²), folder-cog, person-settings, server-cog (the gear-in-front family), brain-off,
  file-zip, folder-zip, unpin; at 48 also circle-dashed, circle-check-dashed, circle-dot-dashed (four islands each),
  globe-off, smile-plus (hairline space), truck, bug-off, call-off, file-clock.
- *1× frames:* circuit-board 47, archive 44, chess-rook 38, laptop 37.8, book 37.5, wallet 36.5, map 36. The owner
  ranked balance over 1× crispness on 2026-10-16, so these are information, not failures.
- *Size curve (`sizes.py`, 234):* line, minus (small, dense, drift +120→+224%), boolean-exclude, signal-low,
  git-commit, wifi-low, boolean-subtract, stroke-weight, piano, contrast (drift +68→+92%), radio-button, star-half.

## 4. Coverage map

Rule lines are `generate.mjs` unless named. Weight 1.125 (l.30); sources 1.25 (l.31).

**Measured today**

| Property | Where | Threshold | Gate? |
|---|---|---|---|
| viewBox 0 0 16 16 | l.327 | exact | fail |
| Element types | l.345 | path, circle, rect only | fail |
| Stroke attributes, fill=none, currentColor | l.358–362 | exact strings | fail |
| Absolute commands M L H V C S Q A Z | l.152, 176 | no relative, no T | fail |
| Axis edges on the 0.5 grid (H/V segments, rect edges, stroked circle extremes) | l.365, 382, 391, 396 | 1e-6 | fail |
| Segment angle | l.378–381 | 0/45/90 ± 0.01°, unless free/radial | fail |
| 45° diagonal lattice | l.385 | x ± y whole, unless free/radial | fail |
| Acute straight joins | l.205, 372–375 | < 45° fails (docs still say 60°) | fail |
| Live area | l.28–29, 398–403 | centre-lines 1.5–14.5, fills 1–15 (bezier/arc samples included) | fail |
| Keyline fit | l.33, 545–549 | ink box ≤ keyline + 0.25 | fail |
| Keyline reach | l.662–669 | long side > 1.5 under | report only |
| Gaps between elements, outline | l.45–49, 503–535 | tight 1.125–1.75, standard 1.75–2, open ≥ 2.5; joins < 0.1 | fail |
| Gaps in the filled variant | l.90, 524 | ≥ 0.875 at 1.5 line, retracted ends | fail |
| Counters (raster, 8/px, widest inscribed disc) | l.54, 265–291, 538–543 | ≥ 1.5 (tight 1.5–1.75) | fail |
| Dot radii | l.478–479 | r 1, 0.75, 0.5625 | fail |
| Shared off slash | l.482 | `M2 2L14 14` present | fail |
| Knockout inside a solid | l.471–472 | any sample within ½ weight | fail |
| Cut-outs need a solid; cut shape | l.455, 410–426 | | fail |
| Alias identity | l.330–336 | byte-identical body | fail |
| Rotation spec | l.568 | 90/180/270/flip/transpose | fail |
| 12 / 10 px cuts | l.585–610 | quarter grid, 0.5–(grid−0.5), stroke 1 | fail |
| Optical size and density | l.296–317, 617–624 | √ hull area, ink/hull, vs median | report only |
| Parts drift vs base | l.630–658 | lost ink > 20% at best shift ≤ 3px | report only |
| Near-tangent kinks | `geometry-audit.mjs:66` | 2–25° at curve joins (header says 0.5) | report |
| Gaps between subpaths of one path | `geometry-audit.mjs:68–73` | gap scale (still allows the retired 0.875 detail step) | report |
| Lattice in free icons | `geometry-audit.mjs:74–79` | x ± y whole | report |
| Doubled strokes | `dups.mjs:30–42` | collinear overlap > 0.3, same arc/circle ± 0.02 | report |
| Hairlines, islands, fill beside a line (raster) | `slivers.mjs:27–46` | erosion r 0.25px at 16 (~0.6 features), islands < 3.5 u² | report |
| 1× crispness of axis runs | `frames.py`, `wholepx.py` | runs ≥ 2 / ≥ 3 on whole pixels | report |
| Corner radius vs frame size | `radii.py` | fillet arcs < 3 between straights, rect rx; size classes ≥ 9×7, ≥ 6×4 | report |
| Off-lattice angles | `angles.py` | segments > 1 unit, rounded to the degree | report |
| Size, mass, density, centroid, holes, solid share, hull shape | `measure.mjs` | raster at 64px | data |
| Same at 16–48 vs keyline×fill class | `sizes.py` | 10–90% band, drift, centroid > 3% | report |
| 1× clump / grey pixels | `px16.mjs` | 2×2 dark blocks, alpha 0.15–0.6 | data |
| Concept consensus vs libraries | `compare.py` | size 7%, density 20%, mass 25% | report (needs refs) |
| Metadata, entries, RTL, keywords, credits, cut rendering | `icons.test.mjs` | | test |

**Not measured anywhere**

| Property | Why it matters | Nearest existing piece |
|---|---|---|
| Repeated-part identity across icons (ring r 6, check 2/4 and 3.5/7, plus 4 and 11, × 3.5/5/9, arrowheads 2/2.5/3/5, slash, fold, ⌀ dots, hub r 1.5, figure head r 2/2.5/3, lock, gear, cloud) | the spec's "same parts identical wherever they recur" is checked only by eye; `--parts` compares a member to its name-prefix base by raster, with shift but no scale | `--parts` mask code; `embedded.mjs` map |
| Arrowhead size, leg angle and symmetry about the arriving stroke | spec rule ("balanced about the stroke") | none |
| Mark sizes and placement inside containers | spec rule (inside, centred, tight gap round) | stale `marks.py` |
| Radius ladder per role (container 1.5 / small 1, glyph curves exempt) as a gate | 113 distinct arc radii, many off-ladder (section 5) | `radii.py` reports; no rule of what is a fillet vs a drawn curve |
| Circle radius ladder | 13 stroked radii in use | none |
| Stroke terminals: free ends vs joins, end direction, end-to-edge distances | caps on the same line, ends short of edges (fold) | `retractFreeEnds` finds free ends (0.3 tolerance) |
| Ink centroid vs box centre in source geometry | centring rule's recorded exceptions | `measure.mjs` cx, cy (raster, no exception list) |
| Ink box size distribution per keyline as a target band | 167 icons > 8% small by hull | `--report` gives the numbers, no band |
| Density distribution per class as a gate | | `--audit`, `sizes.py` report only |
| Coordinate ladder (allowed fractional values) | 6371 of 27038 numbers off the 1/16 grid | none (only axis edges and diagonals are constrained) |
| Numeric precision | up to 5 decimals, mixed 3/4 | none |
| Redundant / collinear nodes | 0 found by the scratch scan | none |
| Zero-length and tiny segments | 3 zero-length (eyedropper, wrench ×2), 131 under 0.5 | lint skips < 1e-6 and < 0.01 silently |
| Near-duplicate points across elements | | none |
| Bezier curves that approximate arcs (arc-fit error) | 53 icons use C/Q/S | none |
| Tangent continuity at every join (line–line included, G1/G2) | | `geometry-audit` only curve joins, 2–25° |
| Mirror symmetry error | symmetric objects (shield, bell, heart, person) | `geometry.mjs:mirror` builds, never checks |
| Parallel stroke spacing (equal gaps within one icon, list lines, rails) | spec "even spacing" | gaps are checked per pair against a band, not for equality |
| Gap distances between subpaths and inside one element | one path's own subpaths are a single shape to the lint | `geometry-audit` subgaps (old scale) |
| Path direction and winding, command consistency (H/V vs L, Z vs explicit close) | | none |
| Attribute order and consistency | | lint checks values, not order |
| Arc flags / large-arc consistency, elliptic arcs (43, atom rotated) | | none |
| Filled-variant geometry as data (mask result) | only raster slivers | `slivers.mjs` |
| Family modifiers (same mark at the same place across a family: -add, -check, -off) | | `--parts` partly |

## 5. First statistics

From `baseline/stats.json` (sources only, filled-only elements included unless noted).

**Coordinates.** 27038 numbers, 2143 distinct values, 836 distinct fractional parts.

| Fraction | Count |
|---|---|
| x.0 | 8854 |
| x.5 | 9976 |
| x.25 / x.75 | 1583 |
| other eighths (x.125…) | 116 |
| sixteenths | 138 |
| anything else | 6371 (24%) |

Most common off-ladder fractions: .2 (197), .6 (114), .4 (108), .5625 (108, the detail dot), .7 (101), .707 (87),
.8 (87), .354 (71), .909 (70), .9 (63), .293 (53), .553 (53), .061 (51). Solved fillets and diagonals give the √2
family (.707, .293, .354, .146, .061); the tenths (.2 .4 .6 .8) are hand-picked values. 413 sources hold at least
one value off the eighth grid; the most: globe-off 113, globe 109, translate 109, discount 100, badge and
badge-check 98, star-off 88, component 72, person-star 68, shield-off 64.

Decimal places: 0 → 8853, 1 → 10700, 2 → 2396, 3 → 4873, 4 → 184, 5 → 32 (max cloud-sync 5.53125).

**Arc radii** (A commands, rx): 113 distinct. 1.5 × 872, 1 × 467, 0.5 × 322, 0.75 × 205, 2 × 127, 6 × 82,
2.5 × 74, 3.5 × 55, 1.2 × 53, 3 × 48, 0.25 × 42, 1.25 × 38, 4.5 × 36, 2.25 × 35, 5.5 × 32, then a long tail
(0.6, 0.7, 0.4, 2.828, 1.75, 1.061, 1.414, …). 43 elliptic arcs (atom 7.176/3 rotated 45° and 135°,
circle-dollar 2/1.5, currency-euro 4.5/5.5, database-search 5.5/2…). `radii.py` by frame size: large frames use
r 1.5 × 482 but also 1 × 182, 0.5 × 119, 0.75 × 72, 1.2 × 53 (badge, discount, thumbs-up), 2 × 22, 0.25 × 15
(star); mid frames r 1 × 141, 1.5 × 56, 0.75 × 40, 0.5 × 36.

**Circle radii.** Stroked: 1.5 × 68, 6 × 38, 2 × 34, 3 × 15, 2.25 × 7, 4.5 × 7, 2.5 × 6, 5 × 4, 1.25 × 4,
3.5 × 2, 4 × 2, 4.25 × 2, 5.5 × 1. Filled: 0.5625 × 104, 1 × 54, 0.75 × 17, 1.5 × 6, 1.25 × 4, 1.7975 × 2,
2 × 2, 2.5 × 1, 3.5 × 1. Rect rx: 1 × 102, 1.5 × 95, 0.5 × 4, 4 × 2, 2, 4.5, 0.25 × 1.

**Curves.** 53 sources use C, Q or S (C 39 icons, Q 17, S 3); 684 use only lines and arcs. They: the bell family
(5), the shield family (10), sparkle and its uses (sparkle, sparkle-off, chat-sparkle, code-sparkle,
corners-sparkle, grid-sparkle, image-sparkle, lightbulb-sparkle, pencil-sparkle, search-sparkle, text-sparkle,
wand), the lightbulbs, globe, globe-off, translate, eye-closed, eye-off, flame, hand, hand-wave, book, coffee, dna,
gift, gift-card, mountain, party-popper, quote, shuffle, signature, help, chat-question, file-question,
heading-2, list-numbered, subscript, superscript.

**Structure.** Elements per icon: 1 × 82, 2 × 228, 3 × 170, 4 × 107, 5 × 63, 6–16 × 87. Zero-length segments:
eyedropper (L at 13.21,2.79), wrench (two). Segments under 0.5: 131 (accessibility's 0.17 steps, call family's
0.286 pieces, call-end's 0.236 and 0.413, calendar-clock's 0.438). Collinear consecutive nodes: none.

**Ink box per keyline** (from `--report`, ink at 1.125; w × h):

| Keyline | n | w median (p10–p90, max) | h median (p10–p90, max) | most common |
|---|---|---|---|---|
| square 13 × 13 | 387 | 12.12 (11.8–13.12, 13.23) | 12.12 (11.17–13.12, 13.21) | w 12.12 × 183, 13.12 × 101 |
| circle 14 | 153 | 13.12 (12.12–13.88, 14.12) | 13.12 (12.45–13.95, 14.12) | 13.12 × 78 |
| horizontal 14 × 11 | 119 | 13.12 (12.88–14.12) | 10.12 (7.12–11.12) | w 13.12 × 72, 14.12 × 24 |
| vertical 11 × 14 | 78 | 10.12 (8.12–11.12) | 13.12 (12.12–14.12) | w 10.12 × 42 |

Square icons split into two populations, 12.12 (the x.5 frame) and 13.12 (whole-pixel frame or reaching the
keyline), about 2 : 1. Centre of the ink box: 465 of 737 exactly on 8,8; the rest mostly 0.25 or 0.5 off (three-line
stacks and list glyphs 0.5 high by the owner's 1× rule). Over 0.25 off: 40 square, 4 circle, 21 horizontal,
5 vertical (`stats.json` → `ink.*.centreOver025`); the extremes are signal-low (−3, 3) and signal-medium (−1.5, 1.5)
by design, volume-low −1.22, wifi-low +2.47, eye-closed and eye-off +1.

## 6. Reusable modules for a new audit tool

- **Parser and sampler, importable:** `packages/icons/scripts/geometry.mjs` exports `parseSegments(d)` (per-command
  line/cubic/arc segments with `at(u)`), `samplePath(d, step)`, `inkGap(d1, d2, weight)` (ink gap and step),
  `gapStep(g)`, `fillet`, `mirror`, `transform`, `cutWhere`, `cutAround`, `cutBehind`, `slashCut`. Its CLI is guarded
  (`process.argv[1] === …`), so import is side-effect free.
- **The lint's own geometry, not importable:** `generate.mjs` runs on import (reads argv, lints, exits). Its pieces are
  self-contained and can be copied or factored out: `arcPoints` (l.105, SVG F.6.5 centre form), `parsePath` (l.129:
  segments, points, samples, straight-straight joins, rings), `insideRings` (l.181), `inkShapes` / `inkDistance`
  (l.191–198, ink membership for strokes, dots, fills), `joinAngle` (l.201), `retractFreeEnds` (l.211, free-end
  detection), `ring` / `rectSamples` (l.248–260), `measureCounters` (l.265, raster flood and inscribed disc),
  `opticalAudit` (l.296, hull, coverage, density), `load` (l.320, the whole element model with roles and flags), the
  pairwise gap loop (l.503–535, inline) and the parts mask (l.636–653, inline).
- **Per-command pieces with dense samples:** `geometry-audit.mjs:pieces` (l.30) and its `arcPoints` (2048 samples),
  the right base for tangent and kink checks.
- **Rasterisers:** in Node, `measureCounters` / `opticalAudit` (point-distance raster at 8 px per unit, slow: each
  `--check` run is 3–4 minutes); in headless Edge via `edge.mjs:edgeShot/edgeDump`, `slivers.mjs` (canvas alpha,
  erode/dilate, components), `measure.mjs` and `sizes.mjs` (alpha metrics at 64px and per size), `px16.mjs` (1×).
- **Python:** `radii.py:corners` (fillet detection between straights), `reradius.py:parse` (shared by `angles.py`),
  `frames.py:parse_d / samples / arc_pts / runs`.

## 7. Notes on running

- `npm ci` finished without errors (warnings about install scripts only).
- `slivers.mjs` starts Edge with no profile flags, so it uses the default profile. It was run from a copy in the
  gitignored `packages/icons/.cache/slivers-safe.mjs` with a private `--user-data-dir` and
  `--disable-features=msImplicitSignin`; adding `--guest` made Edge return an empty DOM, so it was dropped.
- `wholepx.py` needs a count argument (`wholepx.py 2000`); without one it raises IndexError.
- `geometry-audit.mjs` still treats 0.875–1.125 as a valid subpath gap (the detail step retired 2026-11-01), and its
  kink band is 2–25° although its header says 0.5–25°.
- The construction docs say acute joins under 60° fail; the lint's `ACUTE` is 45 (detail round, 2026-09-28).
- `marks.py`, `escapes.mjs`, `clearance.mjs` and `2026-10-09/inventory.mjs` point at the removed
  `apps/docs/assets/area-icons-pilot/` and were not run.
- The four `generate.mjs --check` modes each take 3–4 minutes when run together (the point-distance rasters).
