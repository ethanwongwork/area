# The icon audit as a process

The audit (`packages/icons/scripts/audit/`) measures every source icon against the construction rules and against the
set. It runs in about 13 seconds over the 726 sources. A warn means "look at this": either the drawing is off, or the
audit cannot see why it is right. This page says what it measures, who fixes what, the commands in order, how to read a
finding, what the tool cannot do, and what waits on the owner.

The maths is in `research.md` (sections C and D); the code contract in the audit folder's `README.md`; the rules in
`.claude/skills/area-icon-construction/` (SKILL.md, `references/construction-system.md`, `references/owner-preferences.md`)
and `docs/specs/icons.md`.

## a. What it measures

Each line: what is measured, the threshold, where the rule comes from. Units are the 16px grid; ink is the outline at
1.125.

| Check | Measure | Warn when | Source |
|---|---|---|---|
| numbers | each written number: the finest grid it lies on, or the construction that solves it | within 0.03 of the 1/8 grid, no construction found, and snapping keeps every smooth join smooth | CS Pixel grid; research C.5 |
| radii/ladder | every radius with its role against the documented and de-facto ladder | a picked radius within 0.06 of a ladder value | CS Shared parts, corner radius; research C.6 |
| radii/concentric | nested corners: r_in = r_out − d; arcs 0.02–0.1 off a shared centre | off by more than 0.05; unless within a near-semicircle's rounding swing | research C.6 |
| radii/cusp | stroked arcs under half the stroke (0.625); fillets on corners of 60° or less | r under 0.5 that is not 0.25 or 0.5 and not a scaled part; acute fillet under 0.75, same exceptions | CS Acute corners |
| radii/container | one radius per frame; the frame rule (1.5 for 9 × 7 or more, 1 for 5–8) | a stroked frame off the rule; not for composite outlines or unstroked solids | CS Shared parts, corner radius |
| angles | segment directions; straight corners | lattice icons off 0/45/90 (error); free icons 0.2–3° off an axis (warn), unless an n-fold star edge, a mirrored taper or a common tangent | CS Lines and angles; research C.10 |
| continuity | G1 kinks at joins with a curve; G2 curvature (bumps, inflections, wobbles) | a 0.3–25° turn; near-equal tangent radii; a cubic with extra curvature extremes | research C.7 |
| curves | Béziers that are circular arcs (fit under 1.5% of r); handle discipline | an arc written as C | research C.8 |
| points | redundant nodes, nodes 0.002–0.05 apart, open ends 0.002–0.3 short of a stroke | error for deletable nodes and missed joins; warn for near ends, unless explained | research C.9 |
| segments | pieces under 0.5, rescaled arcs (λ > 1), elliptic arcs, arc flags | an unexplained short piece; a radius SVG grows more than 0.2% | SVG 1.1 F.6.6; research C.9 |
| twins | elements repeating another's outline | a copy 0.01–0.1 off | research D |
| centre.optical | ink-box centre and ink centroid against 8,8 | box ≥ 0.25 off with the mass the same way | CS Centring; research C.2 |
| size.box, size.apparent | reach against the keyline; S_perc = √(ink dilated by 2) within the optical class | robust z beyond −3.5 (and the hull agrees) | CS Keylines; research C.1, C.11 |
| density.ink | ink ÷ hull and squint peaks within the class | heavier and denser than the class, or a dark clot | research C.3 |
| junctions.darkness | peaks of the outline blurred by σ = the line, ÷ one stroke | ≥ 1.8 (darker than any X crossing) | research C.3 |
| gaps.scale, gaps.counters | ink gaps against the scale (floor 1.125; tight, standard, open); counter area and width | under the floor or between steps; a pocket under a tenth of the largest | CS Negative space |
| parts.* | marks against their ladders; parts identical where they recur; dots and rings by role; one arrowhead system | off the ladder; a copy 0.02–0.6 off its step | CS Shared parts, Arrows |
| families.consistency | members against their base; modifiers' centres; mass among copies | a copy off the base at an even distance; a mass outlier | CS Families |
| symmetry.mirror, spacing.parallel | near-symmetric drawings; axes off 8; pitch in runs | 0.05–0.45 off | research C.10 |
| pixels.crisp, syntax | 1× crispness; how sources are written | information, and the set's own majority | OP Optical audit and 1× |

**Solved numbers.** A number the audit can explain is never a near miss. It knows: tangent points; a radius set by
tangency with an end fixed (both ends fixed and one tangency, or one end fixed and both tangent); ends at 15° steps on a
circle about a gridded centre with r or r² on the grid, drawn or not (rays, spokes, an asterisk's arms, gear teeth);
ellipse points at 15° steps; two independent loci meeting (the other coordinate on the grid, a 45° lattice line, a line of
nice slope from a gridded point, a gridded circle, another stroke's centre-line or its extension, a clearance of 2.25, 2.3,
2.5 or 3 between centre-lines, 0.5625 or 1.6875 to an ink edge); √2, chord and root radii; a cut round another shape's end
or centre; a uniformly scaled copy of another icon's distinctive part; rotated frames and n-fold copies in free and radial
icons; filled-only run-outs past the drawing area; mask vertices hidden in a stroke's ink. A number written to one decimal
is picked, so it is tested exactly. The icon's info finding lists solved values near the grid: never snap those.

## b. Three tiers

`worklist.mjs` puts every error and warn in a tier by its rule (`tierOf`).

1. **Mechanical** (anyone, scripted): the drawing moves 0.05 or less. Redundant nodes, rescaled arcs, number formatting,
   rounding kinks. `fix-mechanical.mjs` does the safe classes with a raster guard.
2. **Construction** (a fix worker with the construction rules): small visible changes. Kinks, curvature, radii, arc fits,
   near-axis angles, parts, symmetry, spacing, families, near-miss numbers.
3. **Optical** (a worker with sheets, then the owner): size, centre, density, junctions, counters. Judged in a strip
   beside neighbours, never from the number alone.

A unit (a name-prefix family, or one part's deviant copies) is never split between workers. A change to a shared part
goes to every member.

## c. Commands in order

```sh
npm run icons:audit                                               # 1. the full audit → out/findings.json, summary.md
node packages/icons/scripts/audit/worklist.mjs                    # 2. worklist.json + worklist.md by tier and group
node packages/icons/scripts/audit/fix-mechanical.mjs              # 3. tier 1 dry run (prints each change and its move)
node packages/icons/scripts/audit/fix-mechanical.mjs --write      #    then write what passed the 0.05 guard
#   4. tiers 2 and 3 by hand or with scripts/geometry.mjs, one unit at a time; after each icon:
node packages/icons/scripts/generate.mjs --only a,b               #    the lint
npm run icons:audit -- --only a,b                                 #    the audit (set checks still measure the whole set)
node packages/icons/scripts/audit/fix-mechanical.mjs --measure --only a,b   # how far the hand edit moved the drawing
node packages/icons/scripts/audit/audit.mjs --diff HEAD           # 5. fixed / new / unchanged against HEAD: no new warn
node packages/icons/scripts/audit/strip.mjs out.png a,b --before HEAD       # 6. before / after sheet at 16–48
npm run icons:pilot                                               # 7. the existing gates: full lint and generate,
node docs/research/icon-review/2026-10-07/geometry-audit.mjs a,b  #    kinks, subpath gaps, free 45° lattice,
node --test packages/icons/tests/*.test.mjs                       #    the tests (audit-* and icons)
```

Each worker logs what it fixed, kept and could not solve in `changes/<group>.json` (`findingsLeft` with why = keep,
exception, owner-decision, could-not-solve or needs-construction). Those logs are how the audit is calibrated.

## d. Reading a finding

A finding names the icon, the rule, the element, subpath and segment, the point, the value against the expected one,
and a fix. Read it in this order.

1. **Is it on the drawing?** Open the source at the element and point. A warn on a twin copy is counted once.
2. **Is it solved?** If the value comes from a construction (a clearance, a tangency, a rotation, a scaled family part),
   it is right. Say which in the log. If the audit should have seen it, that is a calibration item: add a test.
3. **Is it recorded?** Search the spec, construction-system.md and owner-preferences.md for the icon and the rule. If
   a line records the decision, add the exception (below).
4. **Is it a choice?** If a fix needs new design language, or trades one rule against another (the gap floor against a
   mark size), it is the owner's. Add it to the pending list here.
5. **Otherwise fix it.** Fix strings keep the lattice, the 0.5 grid and the stroke's direction; when no such move
   exists, they say so.

**When to add an exception.** Only when a doc line records the decision. Write it in `exceptions.json` under the
check or `check/rule`, with the icon (or a pattern: `"shield*"`, `"file-*"`, `"*"`), and a reason that quotes or names
the line (SKILL.md, CS, OP or spec). Narrow it with `values` or `at` when the exception is one value of a rule that
still applies elsewhere in the icon (the fold's 2.4). No citation, no exception: the item goes to the pending list.

## e. Known limits

- The filled variant is rasterised approximately (core `rasterize` 'filled' follows generate.mjs filledBody but leaves
  out halos and some cuts). Gaps and counters are measured on the outline only.
- Optical checks (size, density, centre, junctions) are statistics within a class. An icon small by role (grip, minus)
  reads small by design; only the doc says so.
- numbers cannot classify a value set by a constraint chain it does not model: a lobe fixed by a 45° step on the lattice
  (gamepad r 2.379), a spacing kept perpendicular between chevrons (layers), notch points of a fill (the mail family,
  image-plus), a cut placed along a tube (telescope). These stay warn until a test or an exception covers them.
- A scaled copy is recognised only for distinctive parts (two radii, a curve or a slanted line). Rounded rects, rings and
  chevrons look alike at every size, so similarity explains nothing for them.
- The rotated-frame test only runs in free and radial icons, and the n-fold test needs a symmetric subpath (5 to 8 fold).
- The 45°–60° straight corners are listed as info (below): the audit does not decide between the docs and the lint.

## f. Owner decisions pending

Taken on the recommended option on 2026-11-29 and recorded as delegated (owner, 2026-09-28: take the recommendation,
record it so the owner can overturn it): `references/owner-preferences.md` ("Audit decisions, 2026-11-29"), the spec's
"Decisions taken on recommendation, 2026-11-29", `changes/decisions.json`, candidates and sheets in `changes/decisions/`.
Icons whose drawing changed visibly go back to review. Nothing is pending from this list.

1. **Dark junctions:** done. Relief in the set's own vocabulary (construction-system, Negative space, Junctions): gift
   and gift-card changed (no third stroke meets the bow's knot: 1.88 → 1.77 / 1.76). Kept and excepted where the crossing
   is the idea: asterisk, regex, snowflake, bluetooth (and its density clot), bluetooth-connected, cube-wireframe,
   translate; and where the owner's pick draws it: gem (gem-A without pavilion facets is on its sheet), clapperboard
   (dropping the first stripe breaks the gap floor). No notches.
2. **The 2.5 mark:** done. 2.5 is the small container step for + and × in construction-system's marks ladder
   (calendar-add, calendar-x, gamepad, document-dismiss); exceptions.json records it. The check's ladder is hard-coded
   (`MARK_LADDER` in `checks/_parts-catalogue.mjs`, the `forced` note in `checks/parts.mjs`): adding 2.5 there is a
   code change left to the audit's owner.
3. **Marks against the gap floor:** done. document-dismiss takes the 2.5 × at the family's 8, 10; markdown and
   table-cells-merge take the 1.5 contained head, now the documented smallest arrowhead (markdown's M narrows to 2;
   merge and split take a 12 × 11 frame). No off-ladder head is left (`DOC_LEGS` in `checks/parts.arrowheads.mjs`
   still omits 1.5: a code change).
4. **Sparkle sizes:** done. Three sizes: ±3, ±2.5 (code-sparkle), ±4 (wand and corners-sparkle, from ±4.5 and ±3.5);
   the parts check now reports two scale factors as info.
5. **call-end's size:** changed. call turned 135° about 8, 8, scaled 0.875, pads on x 6 / 10 with call's r 0.75 / 0.5
   corners: centred on 8, 13.8 wide. It still reads small by hull (the keyline caps an exact turn at 14 wide): excepted.
6. **stamp's centre:** kept, excepted (reads balanced; the base's long edges on x.5).
7. **milestone's centre:** kept, excepted (reads balanced; long edges on the grid, the point on the lattice).
8. **piano's black keys:** kept; r 0.5 for small unstroked solids is the rule (construction-system, corner radius).
9. **translate's loop:** done. Two quarter-ellipse cubics through its top (0.09 at most); the a's arch an exact r 2.8281
   arc (its arc-fit warn gone). Its junction is kept (item 1).
10. **Small by eye:** kept, each seen beside eight neighbours of its class; none clearly reads small for what it is.
    Recorded small by role and excepted: grip-vertical, locate, list-filter, thermometer, arrow-up-right.
11. **Deliberate corners and family cuts:** kept, recorded and excepted: broom's dome-to-skirt corners (Fluent's flare,
    where the band crosses), grid-sparkle's tiles cut 0.5 for the sparkle.
12. **45°–60° straight corners:** done. The rule says what the lint does: under 45° fails; 45–60° only on straight-line
    glyph joins with round joins, listed by the audit (construction-system, Acute corners; SKILL.md's lint row). The
    22 icons (33 corners) are listed in owner-preferences. The lint is unchanged.
13. **Values nobody recorded:** done, each solved and recorded in its spec row: gamepad's lobe r 4.5 − 1.5√2 = 2.3787
    (4 decimals throughout); layers' lowest chevron on the grid (apex 14) and the middle one halfway to the rhombus's
    vertex (11.0482); cube, package, package-check and cube-wireframe's Y on the vertex lines, ending on the r 1 corner
    arcs (2.1578, 5.0789); file-image's mountain ends on the corner arcs ((21 − √17) / 4); telescope's band 7.25 along
    the axis from the eyepiece end (its ends were already that, to 3 decimals). Values the numbers check still cannot
    classify are excepted with `values`: gamepad, telescope, image-plus, mail-check, mail-plus, mail-warning.

The drawers' items: the mail family's and image-plus's notch points are solved (the cut's walls, the bite's r 0.75
fillet, the square end; mail-plus and mail-warning rewritten to 4 decimals, mail-dot's gap end on the grid) and
recorded.

Side effect left open: battery now crosses size.apparent's warn (z −3.6, √hull −2.6; it was info at −3.7 / −2.2) because
table-cells-merge and -split left the horizontal class's statistics. Its drawing is unchanged and no doc line records it
as small, so it is not excepted.

## Calibration record

2026-11-26, after five fix workers worked the first worklist (`changes/*.json`). Their logs named the classes the tool got
wrong; each class now has a regression test in `packages/icons/tests/audit-calibration.test.mjs`.

- numbers: rays and gear teeth on undrawn gridded circles; circle–circle and line–arc meetings; cut ends at the
  documented clearances; ellipse points; scaled family parts; tangent-set radii; rotated frames and n-fold copies; chord
  radii rounded down (the √2 tolerance bug read r 1.7677 as a near miss of 1.75); one-decimal values tested exactly.
- radii: 0.25 / 0.5 cusps and scaled parts are info; exact semicircles are not ladder near misses; composite outlines are
  not one frame; a near-semicircle's centre swing is not an off-centre arc.
- angles: n-fold star edges, mirrored tapers and common tangents are info.
- centre.optical: fixes are whole-unit moves or say none exists. Under `--only`, set checks measure the whole set and
  drop set-level findings (the chat-pen and shield-plus artefacts).
- points: near-duplicates across variants or onto a curve are info; near ends at a fillet's sharp corner, kept from the
  base icon, or blocked by the gap floor are info; fixes keep the stroke's direction.
- segments: a quarter-grid run-in between a corner and a tangent round is info (file-pdf's D).
- parts: 2.5 + and × are info pending the owner; arrowhead fixes name a documented size.
- `--checks continuity,curves` keeps the curvature rule (checked: it did; a test now holds it).
- geometry-audit.mjs: the retired 0.875 gap step is removed (21 more sub-floor subgaps listed); its header says 2–25°.
- exceptions.json: patterns, value scopes, and the cited exceptions (each reason names its doc line).

## g. Rules corrected, 2026-12-22

Three checks still held the scale the outline system of 2026-12-03 replaced, and gave more than half of the set's 472 warnings, nearly all
on drawings that follow the current one (review of 2026-12-22, I-11). Each was corrected to the rule the owner approved, with the
reason beside it in the code; no exception was added and no threshold loosened.

| Check | Expected before | Expects now | Warnings |
|---|---|---|---|
| `radii/container` | r 1.5 on a frame 9 × 7 or more, r 1 on 5 to 8 | r 1; r 0.5 where the short side is under 3.5 (am. 1) | 183 → 20 |
| `parts.dots-rings` | a ⌀1.5 stem dot 2.25 from its stem, ⌀1.125 details | ⌀1.75 at 2.375 (am. 8, 62), ⌀1.5 details | 41 → 10 |
| `gaps.scale` | no gap of 2 to 2.5 | one floor, 1.125, and the lint's aim of 1.375 | 61 → 0 |

The whole set went from 472 to 216. The new rules also name 14 drawings the old ones passed: ten frames with
r 1.5 or 2 (gas-can, gas-pump, layout-sparkle, meeting-display, microwave, midi, propane-tank, refrigerator, video-bar,
washing-machine; microwave's window is r 0.5), one small part with r 1 (dialog), and dots that stand over a line without being an i, ! or ? (cake, clip-content,
midi, mosque). The owner approved those drawings, so a change was the owner's.

**Decided 2026-12-28 (P3-10):** the ten frames and the dialog are redrawn to the rule, with three frames the check cannot see (desk,
projector-screen, rename); the dots are kept and are exceptions (`parts.dots-rings`). Spec, "Frame corners, 2026-12-28". The
set went from 217 warnings to 191. Three are new and are side effects on drawings that did not change, because the redrawn frames moved the
groups they are measured in: clipboard-paste (`parts.identity`), balloon and person-standing (`size.apparent`).
