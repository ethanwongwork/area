# Icon audit

A mathematical audit of `packages/icons/sources`: one parsed model, one runner, checks as small modules.
Plain Node ESM, no dependencies, no browser. Research behind it: `docs/research/icon-audit-2026-11-26/`
(`inventory.md` for the source format, `research.md` C–D for the maths and the proposed checks).

```sh
npm run icons:audit                                  # every check over every source icon
node packages/icons/scripts/audit/audit.mjs --only add,folder-add --checks numbers,radii/ladder --per-icon
#   --only a,b       icons to report on (set checks still measure all 726: medians, classes, families and set-level
#                    findings never come from the subset; set-level findings are left out)
#                    --checks id,id   checks by id, or one rule as id/rule
#   --include aliases,explore,cuts,status     --out dir        (default docs/research/icon-audit-2026-11-26/out)
#   --json           also print findings.json to stdout      --per-icon  write per-icon/<name>.md
node packages/icons/scripts/audit/audit.mjs --diff main  # findings fixed / new / unchanged against a git ref
#   runs the current checks on the ref's sources (git archive into a temp dir) and on the working tree; matches by
#   icon + check/rule + position to 0.01; error and warn only unless --diff-info; writes nothing (--json: diff.json)
node packages/icons/scripts/audit/worklist.mjs        # out/findings.json → out/worklist.json + worklist.md
node --test packages/icons/tests/audit-*.test.mjs     # the audit's tests
```

The audit as a standing process (what each check measures, the tiers, the commands in order, how to read a finding,
when to add an exception, the known limits and the owner decisions pending): `docs/research/icon-audit-2026-11-26/PROCESS.md`.

`runner.mjs` holds the runner as functions (`loadChecks`, `runAudit`, `loadExceptions`, `markDuplicates`,
`matchFindings`, `ruleKey`); `audit.mjs` is its CLI.

**Sub-rules.** A module emits one check id and puts the rule in `data.rule`. The runner reads `check/rule` as the
key: the Counts table lists each rule under its check, `--checks radii` and `--checks radii/ladder` both work, and
exceptions.json takes `"radii/ladder": { icon: reason }` or plain `"radii"`.

**Twins.** A finding repeated on a twin element (below) at the same point with the same value is one fault: the most
severe copy is kept and the others get `duplicateOf` (index into `findings`), counted only under *twins*, left out of
the ranking, the worklist and `--diff`. 2026-11-26: 10 duplicates in the set (4 warn, shield-off's radius near misses);
no check double-counts noticeably.

**Worklist** (`worklist.mjs`): every error and warn by tier (1 mechanical: the drawing moves ≤ ~0.05; 2 construction;
3 optical; the rule → tier map is `tierOf` there), per icon with its fix strings, family, unit, keyline and batch
status; near-miss numbers an arc or curve meets are `needs-solve`. Units (a name-prefix family as
families.consistency builds it, or one deviant part cluster from parts.identity) are never split; units with tier 2 or
3 work are partitioned into `--groups` (4) groups of similar workload, a fault repeated across a unit's copies counted
once. Also lists candidate exceptions and info-only rules.

Output: `findings.json` (every finding, per-check counts and timing), `summary.md` (counts per check × severity,
the worst 25 icons by weighted findings — error 5, warn 1, info 0 — and each check's top offenders plus its own
`summarize` text). Timing per check goes to stderr. The full set runs in well under a second today.

## The model (`core.mjs`)

`loadIcons({ only?, include? })` returns an array of icons; the array also carries `.aliases` (`[{ name, of }]`,
always recorded) and `.skipped`. What is skipped unless `include` names it:

| include | Recognised by | kind |
|---|---|---|
| `aliases` | root `data-alias-of` (the body equals its base's) | `source` |
| `explore` | files in `sources/explore/` | `explore` |
| `cuts` | files in `sources/12/` and `sources/10/` (viewBox 12 or 10; `icon.grid`) | `cut12`, `cut10` |
| `status` | files in `sources/status/` | `status` |

Derived icons (`data-rotations`) are not expanded; `icon.rotations` lists them as `[{ name, op }]`.

**Icon:** `{ name, file, kind, attrs (every root attribute), grid, keyline, angles ('lattice' | 'free' | 'radial'),
aliasOf, rotations, flags ({ dot, gap, acute, counter, off, floor, source } when set), status, batch, batchTitle
(batches.json), lineGlyph (no solid/fill role), unsupported (tags the model ignores), elements }`.

**Element:** `{ index, tag ('path' | 'circle' | 'rect'), paint ('stroke' | 'fill' | 'both'), role (data-filled or
null), filledOnly (role gap | fill | stroke | halo | inset: not drawn in the outline), inOutline, solid (role solid |
fill), dot (unstroked circle), part, shift ([dx, dy]), halo (data-halo), endsKeep, clip, fillRule, strokeWidth, attrs,
d, numbers, subpaths, bbox, parseError, twinOf, twinDistance, nearTwinOf, nearTwinDistance }`. **Twins**
(`markTwins`, run by `iconModel`): `twinOf` is the index of the first earlier element with the same outline (the same d
after `normaliseD`, or centre-lines within 0.01 by sampled Hausdorff distance, any start point or direction), whatever
its paint or role: a line copy and a fill copy, a mask over a stroke. `nearTwinOf` is an earlier element 0.01–0.1 off
(a copy that misses; the `twins` check warns). `role` values are the source's own (`solid line knockout fill hole gap cut stroke halo
inset`); null means drawn as is in both variants.

**Numbers:** every numeric literal as written: `{ text, value, decimals, kind, cmd, axis, subpath, segment, point,
attr? }`. kind: `end` (an on-path point; rect x/y), `control` (Bézier handle), `radius` (arc rx/ry, circle r, rect
rx/ry), `rotation`, `flag`, `centre` (circle cx/cy), `size` (rect width/height). `segment` is the index of the
segment the command made (null for M); `point` is that number's absolute point, shared by its x and y records.

**Subpath:** `{ closed, start, end, segments }`. **Segment** (class `Segment`, plain fields + methods):
`{ type: 'L' | 'A' | 'C' | 'Q', cmd, p0, p1 }`; `cmd` is the letter as written (H, V and Z make `L`; S makes `C`;
T makes `Q`; `circle` / `rect` for normalised shapes). Curves add `c1` (and `c2` for C), `reflected` for S/T.
Arcs carry the solved geometry (SVG 1.1 F.6.5 with the F.6.6 radius scale-up): `centre, rx, ry, r (null when
elliptic), rWritten, rxWritten, ryWritten, scaled (written radius too small for the chord: λ > 1, true even for rounding-level λ), scaleUp (√λ − 1, the
relative growth; use it to tell a rounded semicircle from a real under-radius), lambda, rotation,
largeArc, sweep, circular, startAngle, endAngle, delta` (degrees, signed; positive is clockwise on screen, y down).
A zero-radius or same-endpoint `A` is kept as an `L` with `degenerate`. At rounding-level growth (scaleUp < 1e-3)
`r` is the written radius (2, not 2.0001); `rx`/`ry` stay the solved values the geometry uses. Numbers after a `Z`
are an SVG error: parsing stops there and `parseError` says so (renderers draw up to it). Methods: `pointAt(t)`, `tangentAt(t)`
(unit; falls back past coincident handles), `curvatureAt(t)` (signed, + clockwise on screen), `derivAt`,
`deriv2At`, `length`, `sample(step)`, `bbox()` (exact). A circle is 4 quarter arcs from its rightmost point,
clockwise; a rect is its edges clockwise from the top-left, with 4 corner arcs when rx > 0 (zero-length edges
dropped). `tag` still says what was written.

**Joins:** `nodes(subpath)` → `[{ point, in, out, turn, angle, interior, from, to, closing, kinds ('L-A'…),
mismatch, curvatureIn, curvatureOut, via }]`: turn is the signed angle from the incoming to the outgoing tangent
(0 smooth), interior = 180 − |turn| (the lint's joinAngle). Zero-length segments are skipped and listed in `via`.

**Sampling:** `sample(subpath, step = 0.05)` → `[[x, y]…]`; `sample(element)` → one polyline per subpath. Every
segment, straights included, about every `step`; `step` 0 keeps a straight's two ends only.

**Raster:** `rasterize(icon, { scale = 8, stroke = 1.25, variant = 'outline' | 'filled' })` →
`{ w, h, scale, units, data: Float32Array }`, coverage 0..1 per pixel, pixel (i, j) centred at ((i + ½)/scale,
(j + ½)/scale). Coverage = clamp(½ + signed edge distance × scale): distance to the flattened centre-lines
(chords ≤ 0.05) for strokes (round caps and joins fall out), scanline nonzero/evenodd insides for fills, exact
discs for dots; union is max. `filled` approximates `generate.mjs` filledBody (see the function's comment for
what it leaves out). Helpers: `inkBox(r)` (sub-pixel edges), `inkCentroid(r)`, `inkArea(r)` (units²),
`convexHull(r)` (sub-pixel edge points: a partial pixel's centre moved (c − ½)/scale out along the coverage gradient;
within 0.05% of a ring's or a square's exact hull; `{ method: 'corners' }` is the pixel-span corners hull of opticalAudit,
about perimeter × 0.64/scale large, kept for comparison) + `hullArea(hull)`, `hullOf(points)`, `blur(r, σ in units)`.
Validated against `generate.mjs --report` ink boxes (all 726 non-alias sources, stroke 1.125, scale 8): max
disagreement 0.016 (asterisk's diagonal caps), median 0.005 (the report's own rounding).

**Stats:** `median`, `mad` (unscaled), `modifiedZ(x, med, mad)` = 0.6745 (x − med)/MAD (±∞ when MAD = 0 and x ≠
med), `histogram(values, { bin, min, max })`, `cluster1d(values, eps)`. Also `gridOf(v)` (finest of 1/2…1/16),
`snap`, `signedAngle`, `solveArc`, `parsePath`, `elementModel`, `iconModel`, constants `WEIGHT` (1.125),
`SOURCE_STROKE`, `KEYLINES`.

## A check module

`checks/<id>.mjs` (a leading `_` disables it; `_example.mjs` is the template) default-exports:

```js
export default {
  id: "numbers", title: "Coordinate ladder", scope: "icon", // or "set"
  describe: "One paragraph for summary.md.",
  run(icon, ctx) { return [finding({...})]; },   // set scope: run(icons, ctx)
  summarize(findings, ctx) { return "markdown"; }, // optional
};
```

`run` may return one finding, an array, nothing, or a promise. `ctx = { icons, byName, exceptions: { raw,
get(check, icon) }, raster(icon, opts) }`; `raster` caches per icon × scale × stroke × variant.

## Findings

`finding({ icon, check, severity: 'error' | 'warn' | 'info', message, value, expected, where: { element, subpath,
segment, point }, fix?, data? })`. Indices are 0-based; `point` is `[x, y]`. Every check starts at warn or info;
error is for a rule the owner has made a gate.

## Exceptions

`exceptions.json`: `{ "<check-id>" | "<check-id>/<rule>": { "<icon or pattern>": "reason" | { reason, values?, at? } } }`
(a rule key excepts that rule only); keys starting with `$` are comments. An icon key may be a pattern (`"shield*"`,
`"file-*"`; `"*"` is every icon). An object entry narrows the exception to findings whose value is one of `values` or
whose point is within 0.01 of one of `at`, so a family-wide entry (the fold's 2.4 in every page icon) never hides another
finding of that rule. A matching error or warn becomes info with `exception: reason` and `originalSeverity`, counted under
*excepted* and left out of the ranking. Every reason cites the doc line that records the decision; a proposal without
one goes to PROCESS.md's pending list instead.

## Checks

- `numbers` (coordinate ladder): every written number on the 1/2, 1/4, 1/8 or 1/16 grid, or solved by a construction
  (`_construct.mjs` and numbers.mjs's header list them: tangent points and tangent-set radii, 15° ends and rays about a
  gridded centre with r or r² on the grid, ellipse points, two independent loci meeting (grid, lattice, gridded circle,
  another stroke's centre-line or its extension, a documented clearance 2.25 / 2.3 / 2.5 / 3 or 0.5625 / 1.6875 to an
  ink edge), √2, chord and root radii, clearance arcs, scaled family parts, rotated frames and n-fold copies in free and
  radial icons, filled-only run-outs and hidden mask vertices), on a gridded circle at a free angle, freeform (Bézier), a
  near miss (within 0.03 of the 1/8 grid, no construction, and a snap that keeps every smooth join smooth: warn) or
  unclassified. A 1-decimal value is picked and tested exactly; 2+ decimals are allowed their rounding. Solved values
  near the grid are listed in the icon's info finding so no fix snaps them.
- `twins`: an element repeating another's outline 0.01–0.1 off it (warn: a copy that misses); exact twins, one info per
  icon.

## Filled variants (opt-in)

`checks/filled.mjs` (id `filled`, rules in `data.rule`) measures the **built** filled SVGs, so it needs
`npm run build -w @area/icons` first and is left out of the default run (`optIn: true`; `runner.loadChecks` skips opt-in
checks unless `--checks` names them):

```sh
npm run build -w @area/icons                         # ~2 min 45 s: dist/svg/{12,16,20,24}
npm run icons:audit -- --checks filled               # findings only (~30 s); --checks filled/sliver for one rule
FILLED_DIST=/path/to/svg npm run icons:audit -- --checks filled   # a snapshot of dist/svg instead
node packages/icons/scripts/audit/filled/run.mjs [--dist dir] [--sources dir] [--no-sheets]
#   → docs/research/icon-audit-2026-11-26/filled/: REPORT.md, worklist.json (4 groups, families whole),
#     data/ (measures, findings, set summaries), sheets/ (one per treatment class, flagged icons at 16/32/48)
node packages/icons/scripts/audit/filled/validate-edge.mjs <private-profile-dir> a,b,c [--dist dir]   # raster vs Edge
node --test packages/icons/tests/audit-filled.test.mjs
```

Preview a filled variant from the current sources, with no build and nothing written to dist or the generated files
(it lints just those icons, a few seconds):

```sh
node packages/icons/scripts/filled-preview.mjs out.png cart-add,clock-alert [--size 16|24] [--px 160]
node packages/icons/scripts/filled-preview.mjs out.svg cart-add            # the outline and the flat filled path, as SVG
```

`filled/raster.mjs` paints a built SVG exactly (masks, clip paths, transforms, butt/round caps, miter/round joins,
style widths and dot radii; validated against headless Edge to ≤ 0.0023 mean per-pixel difference). `filled/morph.mjs`
is the morphology (exact EDT, opening, closing, components, holes). `filled/analyse.mjs` holds the rules and the
treatment classifier (line, slashed, front-halo, subject-in-frame, body+parts, body+layers, body+knockout, solid). The
rules of `docs/research/icon-audit-2026-11-26/filled3/RULES.md` are enforced mechanically: `flat` (rule 1, an error: one
nonzero path, no mask, clip path, stroke, transform or id), `mark-gap` (rules 2 and 4: the white between a corner mark and
the body is L ± 0.05 L along the facing edge, its edge closed with one 1.5 L radius, never a hull's wedge), `knockout-width` (rule 3: a knockout's median width
is one line), `sliver` and `hairline-space` (rule 5: no ink under 0.9 L, no white under 0.8 L, past a rounded corner),
`master-islands` (rule 5 over all nine masters a filled component carries: a fleck of white or speck of ink under
0.3 L² that some masters have and others do not), `slash` (the slash gap is L ± 0.05 L) and `slash-body` (rule 6: the body keeps 80% of its ink and the piece beyond the
gap). The body before its cuts (the solid layer) is drawn from the source's solid roles, since a filled file is one path;
`filled/exceptions.json` its recorded exceptions (each cites a doc line); `filled/sheets.mjs` the PNG sheets.
Core `rasterize(…, { variant: 'filled' })` stays the quick approximation; use these for anything about the filled output.
