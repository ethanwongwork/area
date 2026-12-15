# Icon audit summary

2026-12-15T16:49:19.966Z · 951 icons (12 aliases recorded, 12 skipped) · 23 checks · 25.6 s

Weights for ranking: error 5, warn 1, info 0; findings under an exception (exceptions.json) count as info and are listed as excepted. A finding repeated on a twin element (a line copy and a fill copy of one outline, core markTwins) is counted once; the copies are under *twins*.

## Counts

Sub-rules (`check/rule`, from data.rule) are listed under their check; `--checks` and exceptions.json take either form.

| Check | Title | error | warn | info | excepted | twins | time |
|---|---|---|---|---|---|---|---|
| angles | Angles: the lattice, near misses, acute corners | 0 | 0 | 94 | 0 | 0 | 0.04 s |
| &nbsp;&nbsp;angles/acute | | 0 | 0 | 47 | 0 | 0 | |
| &nbsp;&nbsp;angles/lattice | | 0 | 0 | 6 | 0 | 0 | |
| &nbsp;&nbsp;angles/near-axis | | 0 | 0 | 13 | 0 | 0 | |
| &nbsp;&nbsp;angles/near-common | | 0 | 0 | 28 | 0 | 0 | |
| centre.optical | Optical centre | 0 | 15 | 304 | 8 | 0 | 1.65 s |
| continuity | Continuity: kinks (G1) and curvature (G2) | 6 | 23 | 149 | 4 | 0 | 0.04 s |
| &nbsp;&nbsp;continuity/curvature | | 0 | 8 | 62 | 0 | 0 | |
| &nbsp;&nbsp;continuity/kink | | 6 | 15 | 87 | 4 | 0 | |
| curves | Curves: arcs written as Béziers, handle discipline | 0 | 2 | 98 | 0 | 0 | 0.03 s |
| &nbsp;&nbsp;curves/arc-fit | | 0 | 2 | 0 | 0 | 0 | |
| &nbsp;&nbsp;curves/axis-handle | | 0 | 0 | 64 | 0 | 0 | |
| &nbsp;&nbsp;curves/extremum | | 0 | 0 | 22 | 0 | 0 | |
| &nbsp;&nbsp;curves/kappa | | 0 | 0 | 10 | 0 | 0 | |
| &nbsp;&nbsp;curves/symmetry | | 0 | 0 | 2 | 0 | 0 | |
| density.ink | Grey value and dark clots | 0 | 0 | 24 | 3 | 0 | 0.88 s |
| families.consistency | Family consistency | 0 | 10 | 3 | 3 | 0 | 10.60 s |
| gaps.counters | Counter balance | 0 | 13 | 159 | 2 | 0 | 0.48 s |
| gaps.scale | Gap scale across the set | 0 | 60 | 113 | 0 | 0 | 0.20 s |
| junctions.darkness | Junction darkness | 0 | 6 | 90 | 9 | 0 | 0.46 s |
| numbers | Coordinate ladder | 0 | 73 | 1130 | 179 | 0 | 0.50 s |
| parts.arrowheads | Arrowheads: one head system | 0 | 4 | 43 | 0 | 0 | 0.01 s |
| parts.dots-rings | Dots and rings by role | 0 | 41 | 64 | 0 | 1 | 0.01 s |
| parts.identity | Part identity by geometry | 0 | 17 | 22 | 2 | 0 | 0.03 s |
| pixels.crisp | 1× crispness (information) | 0 | 0 | 13 | 0 | 0 | 0.17 s |
| points | Points: redundant nodes, missed joins, near ends, node count | 1 | 122 | 124 | 0 | 0 | 0.65 s |
| &nbsp;&nbsp;points/degenerate-curve | | 0 | 118 | 0 | 0 | 0 | |
| &nbsp;&nbsp;points/near-duplicate | | 1 | 0 | 4 | 0 | 0 | |
| &nbsp;&nbsp;points/near-end | | 0 | 4 | 120 | 0 | 0 | |
| radii | Radii: ladder, concentric nests, cusps, containers | 0 | 194 | 891 | 0 | 0 | 0.07 s |
| &nbsp;&nbsp;radii/concentric | | 0 | 1 | 91 | 0 | 0 | |
| &nbsp;&nbsp;radii/container | | 0 | 183 | 20 | 0 | 0 | |
| &nbsp;&nbsp;radii/cusp | | 0 | 10 | 757 | 0 | 0 | |
| &nbsp;&nbsp;radii/ladder | | 0 | 0 | 23 | 0 | 0 | |
| segments | Segments: tiny pieces, rescaled and elliptic arcs, arc flags | 2 | 11 | 456 | 0 | 18 | 0.39 s |
| &nbsp;&nbsp;segments/arc-flags | | 0 | 6 | 63 | 0 | 8 | |
| &nbsp;&nbsp;segments/arc-scaled | | 2 | 0 | 58 | 0 | 2 | |
| &nbsp;&nbsp;segments/elliptic | | 0 | 0 | 52 | 0 | 4 | |
| &nbsp;&nbsp;segments/tiny | | 0 | 5 | 283 | 0 | 4 | |
| size.apparent | Apparent size by optical class | 0 | 5 | 35 | 13 | 0 | 0.00 s |
| size.box | Ink box against the keyline, by optical class | 0 | 16 | 168 | 14 | 0 | 0.00 s |
| spacing.parallel | Parallel rhythm and centred marks | 0 | 1 | 0 | 0 | 0 | 0.01 s |
| symmetry.mirror | Mirror and rotational symmetry | 0 | 1 | 1 | 1 | 0 | 8.30 s |
| syntax | Syntax: attributes, number formatting, commands, closure, winding | 0 | 0 | 362 | 0 | 0 | 0.20 s |
| &nbsp;&nbsp;syntax/closure | | 0 | 0 | 36 | 0 | 0 | |
| &nbsp;&nbsp;syntax/commands | | 0 | 0 | 238 | 0 | 0 | |
| &nbsp;&nbsp;syntax/element-attrs | | 0 | 0 | 50 | 0 | 0 | |
| &nbsp;&nbsp;syntax/numbers | | 0 | 0 | 15 | 0 | 0 | |
| &nbsp;&nbsp;syntax/root-attrs | | 0 | 0 | 23 | 0 | 0 | |
| twins | Twins: repeated outlines that miss | 0 | 0 | 70 | 0 | 0 | 0.00 s |
| &nbsp;&nbsp;twins/twin | | 0 | 0 | 70 | 0 | 0 | |

## Worst 25 icons

| Icon | Score | error | warn | Checks |
|---|---|---|---|---|
| person-running | 125 | 1 | 120 | centre.optical, curves/arc-fit, points/degenerate-curve, points/near-duplicate |
| turtle | 22 | 4 | 2 | centre.optical, continuity/kink, gaps.counters |
| aperture | 12 | 0 | 12 | numbers |
| dog | 11 | 1 | 6 | continuity/kink, continuity/curvature, numbers, radii/concentric |
| quote | 10 | 1 | 5 | continuity/kink, segments/arc-flags |
| hand | 9 | 1 | 4 | radii/cusp, segments/arc-scaled |
| hand-wave | 9 | 1 | 4 | radii/cusp, segments/arc-scaled |
| atom | 8 | 0 | 8 | continuity/kink, segments/arc-flags |
| apple | 6 | 0 | 6 | continuity/curvature, numbers |
| cake | 6 | 0 | 6 | parts.dots-rings |
| file-font | 6 | 0 | 6 | gaps.scale, numbers, radii/cusp |
| globe-clock | 6 | 0 | 6 | numbers, segments/tiny |
| box-model | 5 | 0 | 5 | points/near-end, radii/container |
| file-question | 5 | 0 | 5 | continuity/curvature, families.consistency, parts.dots-rings |
| gamepad | 5 | 0 | 5 | numbers, parts.identity |
| lighthouse | 5 | 0 | 5 | numbers, size.box |
| server-settings | 5 | 0 | 5 | gaps.scale, numbers |
| square-help | 5 | 0 | 5 | continuity/kink, continuity/curvature, parts.dots-rings, radii/container |
| attach | 4 | 0 | 4 | continuity/kink, numbers |
| brain | 4 | 0 | 4 | numbers |
| call-end | 4 | 0 | 4 | numbers |
| file-json | 4 | 0 | 4 | segments/tiny |
| globe | 4 | 0 | 4 | numbers |
| person-standing | 4 | 0 | 4 | centre.optical, numbers, size.apparent |
| shield-question | 4 | 0 | 4 | continuity/curvature, gaps.scale, parts.dots-rings |

## Per check

### angles: Angles: the lattice, near misses, acute corners

Every straight segment's direction (folded to 0–180°). Lattice icons: anything off 0/45/90/135 by more than 0.01° is an error (the lint should already fail it). Free and radial icons: segments 0.2°–3° off an axis or the 45° diagonal (length ≥ 0.5) are near misses (warn; info in radial icons), and 0.2°–1° off the free icons' other common angles are info. Straight-to-straight joins with an interior angle of 45°–60° are listed (info) to settle the docs-vs-lint threshold; under 45° without data-acute is warn.

No error or warn findings.

By rule: acute info 47, near-common info 28, lattice info 6, near-axis info 13. Outline segments off the lattice in lattice icons: **0** (the lint keeps this at 0); filled-only mask segments off it: 6.

Free/radial segment angles (length ≥ 0.5, folded 0–180°, 7.5° bins): 0–7.5° 794, 7.5–15° 13, 15–22.5° 18, 22.5–30° 104, 30–37.5° 26, 37.5–45° 21, 45–52.5° 216, 52.5–60° 23, 60–67.5° 69, 67.5–75° 25, 75–82.5° 34, 82.5–90° 8, 90–97.5° 743, 97.5–105° 36, 105–112.5° 32, 112.5–120° 67, 120–127.5° 27, 127.5–135° 19, 135–142.5° 198, 142.5–150° 26, 150–157.5° 100, 157.5–165° 22, 165–172.5° 28, 172.5–180° 9.

Common non-lattice angles (≥ 8 segments in ≥ 3 icons): 15.013° (8), 26.565° (68), 29.996° (34), 60° (12), 63.435° (42), 116.565° (39), 120.001° (18), 143.13° (9), 150.007° (26), 153.435° (69).

Acute straight corners, outline: 45°–60° **26** in 18 icons (bike, bluetooth-connected, bluetooth-off, bluetooth, currency-rupee, file-markdown, file-pen, hand-wave, hand, illustration, markdown, playlist, repeat-once, repository, signature, slice, sort-alpha-descending, sort-alpha); under 45° 4 (4 in data-acute icons): activity, file-csv, file-svg.

### centre.optical: Optical centre

Ink-box centre and ink centroid against 8,8 (outline at 1.125). Warn when the box is ≥ 0.25 off and the mass is off the same way (a shifted icon), unless it keeps a family's placement or a recorded x.5 pixel offset (info); info when the box is centred but the mass is > 0.6 off (optical-shift candidate). Summary: the set's dx, dy distribution and any systematic bias.

Top offenders: agent (1), autocorrect (1), cloud-snow (1), debug-step-over (1), file-user (1), line-style (1), list-checklist (1), medal (1), person-alert (1), person-dismiss (1).

**Offsets from 8,8 across the set** (outline at 1.125):

| Measure | axis | median | mean | p5 | p95 | |off| ≥ 0.25 |
|---|---|---|---|---|---|---|
| box centre | x | 0 | -0.004 | -0.21 | 0.19 | 55 |
| box centre | y | 0 | -0.008 | -0.5 | 0.25 | 125 |
| ink centroid | x | 0 | -0.06 | -0.7 | 0.51 | 270 |
| ink centroid | y | 0 | 0.043 | -0.83 | 1.07 | 435 |
| hull centroid | x | 0 | -0.045 | -0.53 | 0.43 | 230 |
| hull centroid | y | 0 | 0.065 | -0.63 | 0.84 | 395 |

Median ink-centroid y by form (positive = mass below 8):

| Form | n | centroid dx | centroid dy |
|---|---|---|---|
| closed | 427 | 0 | 0 |
| cluster | 176 | 0 | 0 |
| line | 225 | 0 | 0 |
| pointed | 37 | 0 | 0 |
| ring | 59 | 0 | 0 |
| rows | 27 | 0 | -0.495 |

### continuity: Continuity: kinks (G1) and curvature (G2)

kink: every join with an arc or curve on one side should be tangent; a turn of 0.3°–25° is a kink (error above 2°, warn 0.3–2°; junctions and mirror-symmetric peaks, which may be deliberate corners, are warn with data.candidate). curvature: tangent arcs of nearly equal radius (ratio ≤ 1.25) read as a bump (warn); a cubic that inflects (warn, or info when its handles straddle the chord as an intended S) or has more than one interior curvature extreme (warn); curve–curve curvature jumps over ×3 (info). Filled-only elements are checked too (capped at warn); repeated outlines are reported once.

Top offenders: turtle (20), dog (9), quote (8), atom (4), apple (2), attach (2), file-question (2), square-help (2), alarm-off (1), cat (1).

**kink** (108: error 6, warn 15, info 87; 15 icons). By join: A-A 7, L-A 4, A-L 6, L-C 1, C-C 3, Q-Q 64, Q-C 6, C-A 3, A-Q 3, C-Q 3, L-Q 2, Q-L 2, A-C 4. By turn: 0.3–2° 91, 2–5° 10, 5–10° 0, 10–25° 7.

Candidate deliberate corners (8 in 4 icons; record as exceptions or fix): atom, book, broom, quote.

**curvature** (70: error 0, warn 8, info 62). By kind: curve-jump 29, wobble 3, inflection 38.

### curves: Curves: arcs written as Béziers, handle discipline

Every C/Q segment: a least-squares circle fit of 64 samples; under 1.5% radial error with ≤ 180° sweep it is an arc and should be an A with a ladder radius (warn, replacement given). Otherwise handle discipline (info): symmetric end tangents need equal handles (2%); a symmetric 60–120° curve's handles against the circle's (4/3)·tan(θ/4) (5%); horizontal or vertical extremes inside a segment (≥ 0.05); end handles 0.3°–8° off an axis.

Top offenders: motorcycle (1), person-running (1).

By rule: kappa info 10, extremum info 22, arc-fit warn 2, symmetry info 2, axis-handle info 64.

Béziers that are arcs (2 in 2 icons): motorcycle, person-running.

### density.ink: Grey value and dark clots

Ink ÷ hull and ink ÷ 256 within the optical class (modified z), and the local darkness of the squint (σ 1.25 blur peak and 95th percentile ÷ one straight stroke's peak). Warn: heavier and denser than the class, or a dark clot off any filled mark; info: the lightest icons, clots on filled marks.

No error or warn findings.

**By class** (outline at 1.125; peak and p95 are the σ 1.25 squint ÷ one straight stroke):

| Group | n | grey (ink/256) | ink/hull | squint peak | p95 | grey p10–p90 |
|---|---|---|---|---|---|---|
| */pointed | 8 | 0.113 | 0.398 | 1.42 | 1.34 | 0.064–0.205 |
| */ring | 1 | 0.213 | 0.405 | 1.67 | 1.18 | 0.213–0.213 |
| */rows | 10 | 0.186 | 0.389 | 1.36 | 1.12 | 0.126–0.214 |
| circle/closed | 60 | 0.212 | 0.411 | 1.54 | 1.26 | 0.164–0.261 |
| circle/cluster | 32 | 0.193 | 0.393 | 1.37 | 1.22 | 0.124–0.252 |
| circle/line | 26 | 0.217 | 0.41 | 1.7 | 1.42 | 0.154–0.283 |
| circle/ring | 58 | 0.218 | 0.415 | 1.46 | 1.18 | 0.18–0.309 |
| horizontal/closed | 85 | 0.213 | 0.462 | 1.45 | 1.24 | 0.169–0.276 |
| horizontal/cluster | 23 | 0.157 | 0.444 | 1.39 | 1.25 | 0.085–0.199 |
| horizontal/line | 39 | 0.169 | 0.445 | 1.53 | 1.32 | 0.089–0.24 |
| square/closed | 217 | 0.231 | 0.437 | 1.52 | 1.33 | 0.18–0.274 |
| square/cluster | 112 | 0.19 | 0.383 | 1.38 | 1.19 | 0.141–0.248 |
| square/line | 134 | 0.197 | 0.411 | 1.57 | 1.37 | 0.132–0.25 |
| square/pointed | 29 | 0.127 | 0.416 | 1.56 | 1.38 | 0.096–0.163 |
| square/rows | 17 | 0.156 | 0.337 | 1.15 | 0.98 | 0.126–0.187 |
| vertical/* | 9 | 0.16 | 0.435 | 1.3 | 1.24 | 0.099–0.241 |
| vertical/closed | 65 | 0.224 | 0.475 | 1.54 | 1.34 | 0.163–0.249 |
| vertical/line | 26 | 0.172 | 0.408 | 1.54 | 1.34 | 0.113–0.232 |

### families.consistency: Family consistency

Families by name prefix (base = the prefix's icon, or the member the most others reuse). Members that reuse ≥ 50% of the base are copies; a copy's segment 0.02–0.6 off the base at an even distance warns. + × ✓ − modifiers share one centre within a family, and near-miss centres across the set (≥ 4 icons) warn. Ink mass outliers (robust z > 3.5, ≥ 12%) among a base's copies warn.

Top offenders: clipboard (1), file-alert (1), file-diff (1), file-question (1), grid-add (1), person-add (1), scan-qr (1), scan-text (1), stroke-center (1), stroke-outside (1).

**Families** (copies = members reusing ≥ 50% of the base's length at the best translation)

| Family | Base | Members | Copies | Median reuse | Warnings |
|---|---|---|---|---|---|
| file | file-design (inferred) | 29 | 24 | 73% | 3 |
| square | square-dot (inferred) | 19 | 18 | 100% | 1 |
| person | person | 18 | 12 | 76% | 0 |
| text | text | 16 | 0 | 14% | 0 |
| folder | folder | 14 | 13 | 83% | 0 |
| chat | chat | 13 | 12 | 82% | 0 |
| cloud | cloud | 13 | 10 | 100% | 0 |
| calendar | calendar | 11 | 11 | 100% | 0 |
| git | git-pull-request-draft (inferred) | 10 | 8 | 69% | 0 |
| shield | shield | 10 | 10 | 100% | 0 |
| list | list | 9 | 3 | 19% | 0 |
| stroke | stroke-join-miter (inferred) | 9 | 4 | 38% | 2 |
| arrow | arrow-left-right (inferred) | 8 | 2 | 7% | 0 |
| panel | panel-left-float (inferred) | 7 | 6 | 100% | 0 |
| heading | heading | 6 | 0 | 0% | 0 |
| call | call | 5 | 4 | 100% | 0 |
| image | image | 5 | 5 | 56% | 0 |
| mail | mail | 5 | 4 | 79% | 0 |
| sort | sort | 5 | 4 | 50% | 0 |
| arrow-up | arrow-up | 4 | 1 | 11% | 0 |
| battery | battery | 4 | 4 | 100% | 0 |
| bell | bell | 4 | 4 | 100% | 0 |
| bookmark | bookmark | 4 | 4 | 100% | 0 |
| chart | chart | 4 | 4 | 65% | 0 |
| circle | circle-progress (inferred) | 4 | 1 | 50% | 0 |
| clipboard | clipboard | 4 | 4 | 100% | 1 |
| document | document | 4 | 4 | 85% | 0 |
| location | location | 4 | 3 | 72% | 0 |
| panel-left | panel-left | 4 | 3 | 80% | 0 |
| pencil | pencil | 4 | 1 | 30% | 0 |
| scan | scan | 4 | 4 | 77% | 2 |
| text-align | text-align-bottom (inferred) | 4 | 2 | 42% | 0 |
| boolean | boolean-exclude (inferred) | 3 | 3 | 100% | 0 |
| code | code | 3 | 2 | 100% | 0 |
| currency | currency-pound (inferred) | 3 | 0 | 19% | 0 |
| git-pull | git-pull-request-draft (inferred) | 3 | 3 | 94% | 0 |
| git-pull-request | git-pull-request | 3 | 3 | 74% | 0 |
| grid | grid | 3 | 2 | 54% | 2 |
| layout | layout | 3 | 0 | 30% | 0 |
| search | search | 3 | 3 | 100% | 0 |
| table | table | 3 | 0 | 36% | 0 |
| wifi | wifi | 3 | 2 | 51% | 0 |
| align | align-center (inferred) | 2 | 0 | 25% | 0 |
| bluetooth | bluetooth | 2 | 2 | 87% | 0 |
| book | book | 2 | 0 | 0% | 0 |
| brain | brain | 2 | 2 | 93% | 0 |
| case | case-sensitive (inferred) | 2 | 1 | 44% | 0 |
| chevron | chevron-down (inferred) | 2 | 2 | 58% | 0 |
| chevrons | chevrons-down-up (inferred) | 2 | 0 | 0% | 0 |
| clock | clock | 2 | 2 | 79% | 0 |
| constraint | constraint-left (inferred) | 2 | 2 | 98% | 0 |
| database | database | 2 | 2 | 74% | 0 |
| desktop | desktop | 2 | 2 | 100% | 0 |
| diamond | diamond | 2 | 1 | 50% | 0 |
| filter | filter | 2 | 2 | 86% | 0 |
| globe | globe | 2 | 2 | 79% | 0 |
| hand | hand | 2 | 1 | 50% | 0 |
| lightbulb | lightbulb | 2 | 2 | 86% | 0 |
| line | line | 2 | 0 | 0% | 0 |
| link | link | 2 | 2 | 98% | 0 |
| mouse | mouse | 2 | 0 | 0% | 0 |
| padding | padding | 2 | 2 | 70% | 0 |
| panel-bottom | panel-bottom | 2 | 2 | 100% | 0 |
| pilcrow | pilcrow | 2 | 0 | 7% | 0 |
| plug | plug | 2 | 0 | 0% | 0 |
| send | send | 2 | 0 | 0% | 0 |
| signal | signal | 2 | 1 | 42% | 0 |
| star | star | 2 | 2 | 100% | 0 |
| stroke-cap | stroke-cap-butt (inferred) | 2 | 1 | 56% | 0 |
| stroke-join | stroke-join-miter (inferred) | 2 | 2 | 84% | 0 |
| tag | tag | 2 | 2 | 100% | 0 |
| text-size | text-size | 2 | 2 | 79% | 0 |
| video | video | 2 | 1 | 50% | 0 |
| volume | volume | 2 | 2 | 68% | 0 |
| zoom | zoom-out (inferred) | 2 | 1 | 50% | 0 |

### gaps.counters: Counter balance

Enclosed counters of the outline at 1.125 (raster, scale 8): area and inscribed width. Warn when the smallest counter is under a tenth of the largest and under the 1.5 floor (a pinched pocket beside a big one); info under 0.15 and 2.5 wide (tight satellite pockets are allowed), and counters under the 1.5 floor. The filled variant is not compared (approximate filled raster).

Top offenders: backpack (1), banknote (1), capitol (1), file-slides (1), lightbulb (1), luggage (1), moon-stars (1), shield-lock (1), townhouse (1), trailer (1).

**Counters:** 1419 in 744 icons (415 with two or more). Width p10 1.88, median 2.83, p90 4.88. Smallest ÷ largest area (icons with ≥ 2): median 0.35, p10 0.08.

| inscribed width | counters |
|---|---|
| 1–1.25 | 6 |
| 1.25–1.5 | 48 |
| 1.5–1.75 | 68 |
| 1.75–2 | 345 |
| 2–2.25 | 95 |
| 2.25–2.5 | 63 |
| 2.5–2.75 | 47 |
| 2.75–3 | 175 |
| 3–3.25 | 49 |
| 3.25–3.5 | 87 |
| 3.5–3.75 | 45 |
| 3.75–4 | 90 |
| 4–4.25 | 35 |
| 4.25–4.5 | 45 |
| 4.5–4.75 | 34 |
| 4.75–5 | 52 |
| 5–5.25 | 19 |
| 5.25–5.5 | 21 |
| 5.5–5.75 | 12 |
| 5.75–6 | 19 |
| 6–6.25 | 5 |
| 6.25–6.5 | 5 |
| 6.5–6.75 | 1 |
| 6.75–7 | 18 |
| 7–7.25 | 4 |
| 7.25–7.5 | 4 |
| 7.75–8 | 10 |

### gaps.scale: Gap scale across the set

Ink gaps between separate strokes (centre-line distance − 1.125, from the outline geometry) against the scale: floor 1.125 (0.94 for the i/!/? dot), tight 1.125–1.75, standard 1.75–2, open ≥ 2.5; 2–2.5 near miss. Warn for an under-floor or near-miss gap the lint has no flag for; info when a root flag tolerates it or between subpaths of one path. Summary: histogram and distinct values. The filled variant is not compared (the core's filled raster is approximate).

Top offenders: api (2), calendar-remove (2), desktop-play (2), divide (2), folder-remove (2), git-graph (2), math (2), meh (2), molecule (2), townhouse (2).

**Gaps under 4 between distinct elements:** 1902 in 703 icons; by step: standard 380, tight 1025, near-miss 68, open 367, under 62. Subpath gaps inside one path (not linted): 676.

**Distinct values** (to 0.005): 305. Most used:

| gap | count | icons |
|---|---|---|
| 1.375 | 492 | 329 |
| 1.875 | 230 | 170 |
| 1.44 | 66 | 43 |
| 1.19 | 50 | 17 |
| 2.875 | 39 | 34 |
| 1.94 | 36 | 21 |
| 3.875 | 36 | 32 |
| 0.875 | 31 | 22 |
| 1.5 | 30 | 17 |
| 1.705 | 29 | 21 |
| 1.69 | 27 | 19 |
| 0.94 | 22 | 17 |
| 1.125 | 22 | 17 |
| 2 | 21 | 9 |
| 1.315 | 19 | 12 |
| 2.375 | 17 | 14 |

Values under 2.5 used by at most two gaps in the whole set: 110 (0.895, 0.915, 0.935, 1.09, 1.12, 1.13, 1.135, 1.175, 1.185, 1.195, 1.205, 1.235, 1.24, 1.265, 1.275, 1.285, 1.29, 1.3, 1.33, 1.335, 1.34, 1.345, 1.355, 1.36, 1.38, 1.4, 1.45, 1.46, 1.475, 1.48, …).

| gap | count |
|---|---|
| 0.875–1 | 56 |
| 1–1.125 | 8 |
| 1.125–1.25 | 89 |
| 1.25–1.375 | 113 |
| 1.375–1.5 | 603 |
| 1.5–1.625 | 114 |
| 1.625–1.75 | 105 |
| 1.75–1.875 | 54 |
| 1.875–2 | 306 |
| 2–2.125 | 32 |
| 2.125–2.25 | 17 |
| 2.25–2.375 | 6 |
| 2.375–2.5 | 33 |
| 2.5–2.625 | 23 |
| 2.625–2.75 | 26 |
| 2.75–2.875 | 20 |
| 2.875–3 | 69 |
| 3–3.125 | 32 |
| 3.125–3.25 | 20 |
| 3.25–3.375 | 20 |
| 3.375–3.5 | 25 |
| 3.5–3.625 | 17 |
| 3.625–3.75 | 32 |
| 3.75–3.875 | 20 |
| 3.875–4 | 61 |

### junctions.darkness: Junction darkness

Peaks of the outline blurred by σ = the line (1.125), as a ratio to one straight stroke (T 1.31, X 1.62 analytically). Warn at ≥ 1.8 (darker than any X crossing in the set: three or more strokes at a point, acute joins) off filled marks, with position and arm count; info at 1.7–1.8. Summary: the set-wide distribution.

Top offenders: grass (2), gift (1), gift-card (1), lightbulb-off (1), motorcycle (1).

**Junction peaks ≥ 1.31** (off filled marks): 1830 in 657 icons; p50 1.46, p90 1.67, max 2.07. Filled-mark peaks left out: 59.

| ratio | count |
|---|---|
| 1.3–1.4 | 385 |
| 1.4–1.5 | 731 |
| 1.5–1.6 | 374 |
| 1.6–1.7 | 244 |
| 1.7–1.8 | 71 |
| 1.8–1.9 | 8 |
| 1.9–2 | 8 |
| 2–2.1 | 9 |

By arms: 0: 37 (median 1.46), 1: 13 (median 1.51), 2: 175 (median 1.51), 3: 1061 (median 1.44), 4: 398 (median 1.59), 5: 131 (median 1.51).

Darkest icons: gem 2.07, snowflake 2.05, globe-off 2.05, asterisk 2.05, regex 2.05, cube-wireframe 2.04, bluetooth-connected 2.03, bluetooth 2.03, bluetooth-off 2, gift-card 1.97, translate 1.96, alarm-off 1.95, bug-off 1.94, clapperboard 1.93, flask-off 1.93.

### numbers: Coordinate ladder

Every written number classed as on the 1/2, 1/4, 1/8 or 1/16 grid, solved by construction (tangent point or tangent radius, 15° arc end or ray about a gridded centre, ellipse point, two loci meeting: grid, lattice, gridded circle, another stroke, a documented clearance; √2, chord or root radius, clearance arc, a scaled family part), on a gridded circle at a free angle, freeform (Bézier), a near miss within 0.03 of the 1/8 grid that no construction explains and whose snap keeps every smooth join smooth (warn), or unclassified. One info per icon carries its counts and decimal places.

Top offenders: aperture (12), globe-clock (5), apple (4), brain (4), call-end (4), gamepad (4), globe (4), lighthouse (4), server-settings (4), file-font (3).

Totals over 36682 classed numbers (flags and arc rotations not classed):

| Class | Count |
|---|---|
| grid-1/2 | 26511 |
| grid-1/4 | 1473 |
| grid-1/8 | 209 |
| grid-1/16 | 6 |
| solved-tangent | 4783 |
| solved-arc-angle | 498 |
| solved-ellipse | 10 |
| solved-intersection | 701 |
| solved-sqrt2 | 86 |
| solved-chord | 59 |
| solved-root | 58 |
| solved-clearance | 22 |
| solved-scaled | 7 |
| solved-rotated | 198 |
| solved-radial | 25 |
| on-circle | 287 |
| run-out | 172 |
| hidden | 14 |
| freeform | 1148 |
| near-miss | 252 |
| unclassified | 163 |

Solved in all: 6447. Decimal places: 0 → 14210, 1 → 12720, 2 → 2007, 3 → 7691, 4 → 54.

Most common unclassified fractions: .2 (37), .594 (12), .937 (8), .188 (7), .438 (6), .04 (6), .798 (5), .094 (4), .312 (4), .321 (4), .3 (4), .049 (3), .8 (3), .281 (3), .042 (2).

Example near misses: aperture 7.488→7.5, aperture 13.887→13.875, aperture 2.646→2.625, aperture 4.613→4.625, aperture 2.358→2.375, aperture 3.227→3.25, aperture 8.512→8.5, aperture 2.113→2.125, aperture 13.354→13.375, aperture 11.387→11.375.

### parts.arrowheads: Arrowheads: one head system

Every arrowhead found by geometry (two free arms meeting where a shaft leaves along their bisector): leg on the head ladder, 90° opening, equal arms, balanced about the arriving stroke, one head per icon, shaft ≥ 2.5 × leg.

Top offenders: recycle (2), switch-camera (2).

**Heads** 112 in 84 icons; ladder (legs) 5, 3.5, 3, 2.5, 2, 1.5.

| Leg | Heads | Icons | Arms | Examples |
|---|---|---|---|---|
| 3 | 25 | 23 | diag 4.243, axis 3 | arrow-right-to-line, arrow-up-from-line, call-incoming, call-outgoing, corner-down-right, debug-step-over |
| 2 | 29 | 17 | diag 2.828, axis 2 | archive-restore, auto-fit, calendar-sync, call-forwarded, cloud-sync, density |
| 1.5 | 19 | 17 | diag 2.121 | cloud-download, cloud-upload, composer, file-download, file-export, file-markdown |
| 2.5 | 20 | 15 | diag 3.536 | arrow-left-right, arrow-right-left, arrow-split, arrow-up-circle, flow, repeat-once |
| 3.5 | 14 | 10 | axis 3.5 | arrow-split, arrow-up-right-circle, collapse, escape, expand, move-diagonal |
| 7 | 1 | 1 | axis 7 | arrow-up-right |
| 5 | 1 | 1 | diag 7.071 | arrow-up |
| 2.035 | 2 | 1 | free 2.122, free 2.121 | recycle |
| 1 | 1 | 1 | diag 1.414 | switch-camera |

Openings: 90° × 112. Shaft : leg (straight) median 3.52, min 1.5; 27 under 2.5. Curved shafts: 16.

### parts.dots-rings: Dots and rings by role

Solid dot diameters by role (⌀2 marks, ⌀1.5 stem dots 2.25 from the stem, ⌀1.125 details) and stroked ring radii (full or overlap-cut rings): near misses to a radius used by ≥ 3 icons, the r 6 ring's centre, singletons.

Top offenders: cake (6), clock-alert (2), cloud-alert (2), file-alert (2), file-question (2), help (2), info (2), mosque (2), octagon-alert (2), person-alert (2).

**Rings** (stroked, full or overlap-cut; steps = used by ≥ 3 icons: 1.5, 2, 2.25, 2.5, 3, 4.5, 5, 6)

| r | Rings | Icons | Examples |
|---|---|---|---|
| 1.25 | 4 | 1 | paw |
| 1.5 | 95 | 61 | accessibility, anchor, app-icon, bot, bus, calendar-settings |
| 2 | 51 | 41 | at, award, banknote, bike, calendar-search, certificate |
| 2.25 | 7 | 4 | binoculars, case-lower, case-sensitive, voicemail |
| 2.5 | 12 | 10 | autocorrect, brightness, eyeglasses, incognito, logo, molecule |
| 3 | 24 | 24 | calendar-clock, copyright, file-clock, globe-clock, mask, medal |
| 3.5 | 1 | 1 | motion |
| 4 | 2 | 2 | crystal-ball, watch |
| 4.25 | 2 | 1 | blend |
| 4.5 | 6 | 6 | alarm-off, alarm, award, breakpoint, coins, locate |
| 5 | 7 | 7 | escape, search-alert, search-off, search, webcam, zoom-in |
| 5.5 | 2 | 2 | timer-off, timer |
| 6 | 48 | 48 | add-circle, aperture, arrow-up-circle, arrow-up-right-circle, basketball, blur |

**Dots** (solid circles)

| ⌀ | Role | Dots | Icons | Examples |
|---|---|---|---|---|
| 1.5 | ⌀1.5 stem dot | 126 | 53 | bandage, brightness, building, calculator, calendar, chat-more |
| 1.75 | free | 25 | 20 | cake, chat-alert, chat-question, clock-alert, cloud-alert, discount |
| 2 | ⌀2 mark | 74 | 42 | atom, bezier, bluetooth-connected, brain-circuit, broadcast, card |
| 2.5 | free | 2 | 2 | id-card, rocket |
| 3 | free | 1 | 1 | person-chat |
| 3.5 | free | 5 | 5 | bell-dot, chat-dot, compass-dot, mail-dot, square-badge |
| 3.595 | free | 2 | 1 | quote |
| 4 | free | 2 | 2 | toggle-off, toggle |
| 5 | free | 1 | 1 | record |
| 7 | free | 1 | 1 | radio-button |

### parts.identity: Part identity by geometry

Recurring parts found by geometry (subpath signatures normalised for position, turn, mirror and direction, clustered when ≥ 4 icons share one), plus the + × ✓ chevron ladders, the off slash and the magnifier. Near misses to a part's step (0.02–0.6 and ≤ 15%) warn with the exact difference; uniform scaled copies are info with the factor.

Top offenders: file-search (2), case-upper (1), clip-content (1), diamond-swap (1), file-diff (1), file-lock (1), gamepad (1), gift (1), git-pull-request-create (1), images (1).

**Parts catalogue** (auto clusters by signature, mark ladders, slash, magnifier). Canonical = the most used size; steps = sizes used by ≥ 3 icons.

| Part (canonical geometry) | Canonical users | Icons | Steps | Deviant icons | Scaled-copy icons |
|---|---|---|---|---|---|
| closed A r1 -90° L2 A r1 -90° L2 A r1 -90° L2 A r1 -90° L2 | absolute-position, auto-layout, compare… | 93 | 10 | 2 | 0 |
| L0.9 A r1 -90° L0.9 | document-add, document-check, document-dismiss… | 90 | 7 | 8 | 0 |
| off slash: M2 2L14 14 (45°, 16.97 long) | alarm-off, bell-off, bluetooth-off… | 39 | 1 | 0 | 0 |
| + (arm length): steps 12, 11, 5, 4, 3, 2.5 | book-add, bookmark-add, cart-add… | 38 | 6 | 2 | 0 |
| L2 A r0.5 -90° L2 A r0.5 -90° L2 | backpack, capitol, luggage… | 37 | 2 | 0 | 2 |
| A r1 -45° L4.41 A r1 -45° L0.38 | document-add, document-check, document-dismiss… | 36 | 1 | 0 | 0 |
| chevron (leg): steps 4.5, 4, 3, 2, 1.5 | hug-horizontal, indent, outdent… | 34 | 5 | 7 | 0 |
| ✓ (long leg): steps 7, 4, 3, 2 | auto-layout, badge-check, book-check… | 28 | 4 | 1 | 0 |
| L1 A r2 -180° L1 | bell-add, bell-dot, bell-off… | 24 | 2 | 3 | 2 |
| × (extent): steps 9, 5, 4, 3.5, 3, 2.5 | backspace, calendar-dismiss, document-dismiss… | 22 | 6 | 0 | 0 |
| L1.71 A r1 -45° L4.59 | folder-add, folder-check, folder-code… | 20 | 2 | 0 | 0 |
| magnifier: ring r, handle gap, handle length 2, 0.121, 2.121 | calendar-search, chat-search, database-search… | 17 | 2 | 0 | 0 |
| closed A r1 -90° L3.5 ∠-90 L9 ∠-90 L3.5 A r1 -90° L7 | panel-left-close, panel-left-open, panel-left | 15 | 1 | 1 | 0 |
| A r1 -90° L2 | folder-tree, list-tree | 14 | 0 | 0 | 0 |
| closed Q4.62 ∠-165 Q4.62 ∠-165 Q4.62 ∠-165 Q4.62 ∠-165 | chat-sparkle, grid-sparkle, image-sparkle… | 11 | 1 | 0 | 4 |
| L1.5 ∠-90 L8 ∠-90 L1.5 | align-baseline, remove-formatting, text-color… | 10 | 2 | 0 | 0 |
| closed A r0.5 -45° L1.29 A r0.5 -90° L1.29 A r0.5 -45° L4.95 A r0.5 -90° L1.83 A r0.5 -90° L4.95 | chat-pen, form, image-pen… | 9 | 1 | 0 | 0 |
| closed A r1.5 -90° A r1.5 -90° L1 A r1.5 -90° A r1.5 -90° L1 | binary, percent, sort-numeric-descending… | 6 | 1 | 0 | 0 |
| closed A r1.5 -180° L0.95 A r0.5 -90° L2 A r0.5 -90° L0.95 | file-zip, folder-zip | 6 | 0 | 0 | 0 |
| L6.5 ∠-90 A r3.5 -90° L3 | person-settings, person-star | 6 | 0 | 0 | 0 |
| L2.5 A r1 -90° L6.5 A r1 -90° L6 A r1 -90° L2.65 | context-menu | 5 | 0 | 0 | 0 |
| closed A r2 -180° L2 ∠-90 L4 ∠-90 L2 | pilcrow-left, pilcrow-right | 5 | 0 | 0 | 0 |
| A r3.5 -5° L3 A r3.5 -90° ∠-90 L6.5 | person-add, person-alert, person-check… | 5 | 1 | 0 | 0 |
| closed A r1 -135° L6.17 A r1 -135° L4.36 A r1 -90° L4.36 | caret-down, fast-forward | 4 | 0 | 0 | 0 |
| L7.5 A r0.5 -145° L7.5 | case-sensitive, case-upper, spell-check… | 4 | 1 | 0 | 0 |
| closed A r0.75 -135° L6.71 A r0.75 -135° L6.71 A r0.75 -135° L2.18 A r1 45° L2.18 | mouse-pointer-click, mouse-pointer-hover, square-mouse-pointer | 4 | 1 | 0 | 0 |
| closed A r1 -120° L6.54 A r1 -120° L6.54 A r1 -120° L6.54 | eject, skip-forward | 4 | 0 | 0 | 0 |
| A r1.25 -220° C1.71 | shield-question, square-help | 4 | 0 | 0 | 0 |
| A r1.25 -135° C3.67 ∠90 L2.75 | list-numbered, subscript, superscript | 4 | 1 | 0 | 0 |

Mark sizes: + (arm length): 4×19 3×8 5×4 12×3 2×2 11×1 9×1; × (extent): 3×13 4×5 6×2 2.5×1 9×1; ✓ (long leg): 3×15 2×8 4×5 6×1; chevron (leg): 2×10 1.5×6 4.5×4 4×4 3×3 2.5×2 1×2 0.75×1 7.092×1 5×1.

### pixels.crisp: 1× crispness (information)

Crispness K = Σc²/Σc of the axis-aligned strokes at 16px (line 1.125) on a 1× raster (0.90 on x.5, 0.56 on whole pixels). Information only (balance outranks 1× crispness, owner 2026-10-16): lists icons where a half-unit shift of the whole icon raises K by > 15% without leaving the drawing area or moving the box off centre. Summary: the set's distribution.

No error or warn findings.

**1× K over axis strokes** (818 icons with axis runs ≥ 1): p10 0.55, median 0.78, p90 0.89. Reference: 0.90 all on x.5, 0.56 all on whole pixels.

| K | icons |
|---|---|
| 0–0.6 | 125 |
| 0.6–0.7 | 118 |
| 0.7–0.8 | 191 |
| 0.8–0.85 | 109 |
| 0.85–0.9 | 275 |
| 0.9–1 | 0 |

Least crisp (≥ 8 px of axis ink): percent 0.42, sun 0.42, loader 0.47, motion 0.48, locate 0.48, crosshair 0.49, road 0.5, zoom-fit 0.5, pen-tool 0.5, mic-off 0.51, mic 0.51, octagon 0.51, octagon-alert 0.51, container 0.53, tags 0.53.

### points: Points: redundant nodes, missed joins, near ends, node count

Every point intentional: nodes deletable without changing the drawing (collinear lines, one circle's split arcs), degenerate curves, zero-length and near-zero segments, nodes 0.002–0.05 apart that should be one, open ends 0.002–0.3 from another stroke (a T that stops short or runs past), and node count as a robust outlier per keyline class.

Top offenders: person-running (123), box-model (4).

| Rule | error | warn | info | icons |
|---|---|---|---|---|
| degenerate-curve | 0 | 118 | 0 | 1 |
| near-duplicate | 1 | 0 | 4 | 3 |
| near-end | 0 | 4 | 120 | 72 |

Node count per keyline class (outline elements):

| Keyline | icons | median | p90 | max |
|---|---|---|---|---|
| square | 510 | 15 | 24 | 40 |
| circle | 179 | 11 | 23 | 38 |
| horizontal | 161 | 13 | 20 | 30 |
| vertical | 101 | 14 | 28 | 42 |

Flagged complex (z > 3.5): 0; watch (2.5 < z ≤ 3.5): none.

Most nodes: file-zip 42, chip 40, folder-zip 40, qr-code 40, boolean-exclude 38, discount 38, plane 36, scan-qr 36, selection 36, file-json 36.

### radii: Radii: ladder, concentric nests, cusps, containers

Every radius in the set with its role (frame corner, fillet, round end, lobe, ring, dot, curve, semicircle). ladder: near misses within 0.06 of the ladder (de-facto values with ≥ 20 uses in ≥ 5 icons, plus the documented ones) are warn; singletons and computed-but-unexplained radii are info. concentric: nested corners whose inner radius is not r_out − d, and arcs or circles 0.02–0.4 off a shared centre (warn). cusp: stroked arcs under r 0.625 (warn under 0.5; 0.5 is documented, info) and fillets on corners of 60° or less under r 0.75 (warn) or 1 (info). container: mixed frame-corner radii, the frame rule (1.5 for 9+ × 7+, 1 for 5–8 and bars) and minority radii within a frame size (warn).

Top offenders: hand (4), hand-wave (4), microwave (3), align-center (2), align-left (2), archive (2), backpack (2), dialog (2), dumbbell (2), file-font (2).

4448 radius uses, 89 distinct values. Roles: frame corner 1713, fillet 1040, curve 525, ring 363, fillet (one side) 265, dot 239, round end (U, stadium) 123, small-part corner 57, semicircle (radius solved by its chord) 55, elliptic 52, lobe 16.

De-facto ladder (≥ 20 uses in ≥ 5 icons) against the documented one:

| r | uses | icons | in docs | main roles |
|---|---|---|---|---|
| 0.25 | 30 | 6 | — | fillet 27, curve 2, fillet (one side) 1 |
| 0.5 | 746 | 234 | soft transition, notch, shoulder (bell base, flash notches, pencil shoulders, fold) | fillet 384, frame corner 250, curve 57 |
| 0.5625 | 0 | 0 | detail dot (⌀1.125) |  |
| 0.75 | 225 | 85 | dot with a stem (⌀1.5) | dot 126, fillet 67, ring 12 |
| 0.875 | 27 | 20 | — | dot 25, curve 2 |
| 1 | 2060 | 522 | mid frame 5–8, bars 3 tall, small parts; dot ⌀2; acute-corner fillet minimum | frame corner 1299, fillet 488, fillet (one side) 104 |
| 1.25 | 70 | 30 | — | curve 18, fillet 16, fillet (one side) 14 |
| 1.5 | 251 | 118 | frame ≥ 9 × 7; fold inner corner; hub / pupil | ring 123, frame corner 38, curve 28 |
| 2 | 196 | 102 | framed figure head | ring 76, frame corner 48, curve 25 |
| 2.25 | 23 | 11 | — | curve 10, ring 7, fillet (one side) 3 |
| 2.5 | 107 | 53 | small-cut figure head | curve 54, ring 14, frame corner 11 |
| 3 | 110 | 77 | standalone figure head | curve 41, frame corner 27, ring 26 |
| 3.5 | 84 | 49 | — | fillet (one side) 42, curve 31, fillet 4 |
| 4 | 23 | 20 | — | curve 9, frame corner 9, ring 2 |
| 4.5 | 48 | 34 | — | curve 18, ring 10, round end (U, stadium) 10 |
| 6 | 125 | 73 | ring at 8,8 | curve 62, ring 51, fillet (one side) 4 |

Line ladder in use (arcs, rects, rings): 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.25, 2.5, 3, 3.5, 4, 4.5, 6. Dot ladder: 0.5625, 0.75, 0.875, 1.

Most used: 1 × 2060, 0.5 × 746, 1.5 × 251, 0.75 × 225, 2 × 196, 6 × 125, 3 × 110, 2.5 × 107, 3.5 × 84, 1.25 × 70, 4.5 × 48, 0.25 × 30, 0.875 × 27, 1.75 × 23, 2.25 × 23, 4 × 23, 5 × 18, 6.562 × 17, 2.828 × 14, 1.414 × 11, 5.5 × 11, 0.09 × 10, 4.25 × 10, 2.795 × 8.

Clusters with spread (eps 0.02): 0.156–0.1565 (8), 0.9999–1 (2062), 1.0606–1.07 (6), 1.75–1.7677 (26), 1.7975–1.8 (8), 2.121–2.125 (4), 2.4–2.414 (3), 4.243–4.25 (11), 5.745–5.75 (2), 6–6.0005 (127), 6.25–6.265 (3).

Findings by rule: ladder/singleton info 19, ladder/unclassified info 4, container/frame-rule warn 175, container/composite info 17, container/mixed warn 3, container/frame-rule info 3, container/minority warn 5, concentric/nested-corner info 87, cusp/inner-cusp info 653, cusp/acute-fillet info 104, concentric/off-centre info 4, concentric/off-centre warn 1, cusp/inner-cusp warn 9, cusp/acute-fillet warn 1.

Container corner radius by frame size (long × short, to 0.5; buckets of 4 or more):

| size | n | radii (count) |
|---|---|---|
| 11×11 | 55 | 1 (53), 2 (2) |
| 4×4 | 26 | 1 (26) |
| 12×9 | 26 | 1 (25), 2 (1) |
| 5×3 | 14 | 0.5 (11), 2 (2), 1.5 (1) |
| 8×8 | 14 | 1 (14) |
| 4×3 | 14 | 0.5 (8), 1.5 (6) |
| 12×8 | 11 | 1 (6), 4 (5) |
| 13×9 | 10 | 1 (8), 2 (1), 4.5 (1) |
| 5×5 | 9 | 1 (9) |
| 12×3 | 8 | 1 (4), 0.5 (4) |
| 11×7 | 7 | 1 (6), 2.5 (1) |
| 3×3 | 7 | 0.5 (7) |
| 11×10 | 7 | 1 (7) |
| 12×10 | 7 | 1 (6), 5 (1) |
| 7×3 | 6 | 0.5 (4), 2 (1), 3 (1) |
| 6×3 | 6 | 0.5 (3), 1 (1), 2 (1), 2.5 (1) |
| 11×3 | 5 | 0.5 (5) |
| 11×4 | 5 | 1 (5) |
| 2×2 | 5 | 0.5 (5) |
| 4.5×4.5 | 4 | 1 (4) |
| 4×3.5 | 4 | 1 (4) |
| 5×3.5 | 4 | 1 (4) |
| 9×8 | 4 | 1 (3), 2 (1) |
| 7×4 | 4 | 1 (4) |

### segments: Segments: tiny pieces, rescaled and elliptic arcs, arc flags

Every segment intentional: lines under 0.5 and arcs under 10° classed as fillet stub, cut end or unexplained; arcs whose written radius SVG must scale up (the heart lesson); elliptic arcs; arc flags that make a kink where the other choice is tangent, sliver arcs, whole circles written as paths, and the set's semicircle style.

Top offenders: hand (5), hand-wave (5), atom (4), file-json (4), quote (2), globe-clock (1).

| Rule | error | warn | info | icons |
|---|---|---|---|---|
| arc-flags | 0 | 6 | 63 | 46 |
| arc-scaled | 2 | 0 | 58 | 28 |
| elliptic | 0 | 0 | 52 | 13 |
| tiny | 0 | 5 | 283 | 71 |

Tiny pieces by class: fillet-stub 39, run-in 2, filled-only 152, cut-end 14, part-piece 76, unexplained 5.

Semicircles: one 180° arc 388, two arcs of one circle 0.

Arcs SVG enlarges by more than 0.2%:

| Icon | written r | renders as | growth |
|---|---|---|---|
| hand-wave | 0.156 | 0.1565 | 0.321% |
| hand | 0.156 | 0.1565 | 0.321% |

### size.apparent: Apparent size by optical class

Apparent size within the icon's optical class: S_perc = √(ink dilated by 2 units), a silhouette estimate not fooled by thin hulls, chosen on the set (the measure under which the approved large classes agree best), with √hull beside it. Warn when |z(S_perc)| > 3.5 and √hull agrees; info when one alone is beyond 3.5. Summary: class medians, circle : square and pointed : square.

Top offenders: balloon (1), caret-down (1), easing (1), equal (1), person-standing (1).

**Choosing the perceptual size** (large classes, n ≥ 20, pointed left out): spread of class medians ÷ median within-class robust SD (lower = the classes the owner judged one size agree better).

| Measure | between-class spread | within-class SD | ratio |
|---|---|---|---|
| hull | 1.97 | 0.83 | 2.37 |
| dil1 | 2 | 1.03 | 1.93 |
| dil2 (used) | 1.85 | 0.86 | 2.16 |
| gyration | 1.53 | 0.75 | 2.04 |

**Class medians** (outline at 1.125):

| Group | n | S_perc | √hull | hull/box | mass (u²) | p10–p90 S_perc |
|---|---|---|---|---|---|---|
| */pointed | 8 | 11.47 | 8.87 | 0.54 | 29.1 | 9.72–13.26 |
| */ring | 1 | 14.93 | 11.59 | 0.84 | 54.4 | 14.93–14.93 |
| */rows | 10 | 14.49 | 11.2 | 0.96 | 47.7 | 13.82–14.9 |
| circle/closed | 60 | 14.32 | 11.53 | 0.77 | 54.3 | 13.57–15.06 |
| circle/cluster | 32 | 14.34 | 11.59 | 0.76 | 49.4 | 13.52–15.07 |
| circle/line | 26 | 14.19 | 11.67 | 0.77 | 55.5 | 13.31–15.12 |
| circle/ring | 58 | 14.82 | 11.63 | 0.79 | 55.8 | 14.12–14.91 |
| horizontal/closed | 85 | 14.55 | 11.44 | 0.94 | 54.6 | 13–15.03 |
| horizontal/cluster | 23 | 13.09 | 9.86 | 0.82 | 40.2 | 10.5–13.88 |
| horizontal/line | 39 | 13.65 | 10.76 | 0.85 | 43.4 | 10.67–14.64 |
| square/closed | 217 | 14.94 | 11.83 | 0.89 | 59.2 | 13.64–15.68 |
| square/cluster | 112 | 14.39 | 11.43 | 0.88 | 48.7 | 13.28–15.52 |
| square/line | 134 | 13.97 | 11.08 | 0.8 | 50.5 | 12.28–15.09 |
| square/pointed | 29 | 11.93 | 8.94 | 0.54 | 32.5 | 11–12.88 |
| square/rows | 17 | 14.04 | 10.94 | 0.88 | 39.8 | 13.1–14.67 |
| vertical/* | 9 | 12.52 | 10.27 | 0.88 | 41 | 11.77–14.71 |
| vertical/closed | 65 | 14.51 | 11.09 | 0.93 | 57.3 | 12.91–14.85 |
| vertical/line | 26 | 13.23 | 10.63 | 0.88 | 44.1 | 11.74–14.55 |

**Circle : square** (research found 1.082 width, 0.94 hull area from the primitives):

- rings (circle/ring, n 58) : rectangular square frames (square/closed with hull ≥ 90% of the box, n 104): ink width 1.082, hull area 0.934, S_perc 0.953
- rings : all square/closed (n 217): ink width 1.082, hull area 0.967, S_perc 0.992
- frame widths: median 12.13 (12.12 frames 72, 13.12 frames 20); ring widths median 13.12
- pointed (n 37) : square/closed: ink box long side 1.008, hull area 0.564, S_perc 0.793 (overshoot: a pointed shape needs a longer box to read as large)

### size.box: Ink box against the keyline, by optical class

Ink box (outline at 1.125) against the declared keyline: the reach max(w/Kw, h/Kh) compared within the icon's optical class (keyline × form: ring, closed, rows, pointed, cluster, line) by modified z. Warn beyond the keyline, or at z < −3.5 when the long side is more than 1 unit short of the keyline and 0.5 under the class; info at 2.5–3.5 and for overfill inside the keyline.

Top offenders: asterisk (1), caret-down (1), caret-up-down (1), chevron-down (1), debug-step-over (1), fast-forward (1), heading (1), lighthouse (1), microscope (1), pilcrow (1).

**Classes** (outline at 1.125; a class under 12 icons is compared with its keyline group):

| Class (keyline/form) | n | compared within |
|---|---|---|
| circle/closed | 60 | circle/closed |
| circle/cluster | 32 | circle/cluster |
| circle/line | 26 | circle/line |
| circle/pointed | 3 | */pointed |
| circle/ring | 58 | circle/ring |
| horizontal/closed | 85 | horizontal/closed |
| horizontal/cluster | 23 | horizontal/cluster |
| horizontal/line | 39 | horizontal/line |
| horizontal/pointed | 4 | */pointed |
| horizontal/rows | 10 | */rows |
| square/closed | 217 | square/closed |
| square/cluster | 112 | square/cluster |
| square/line | 134 | square/line |
| square/pointed | 29 | square/pointed |
| square/ring | 1 | */ring |
| square/rows | 17 | square/rows |
| vertical/closed | 65 | vertical/closed |
| vertical/cluster | 9 | vertical/* |
| vertical/line | 26 | vertical/line |
| vertical/pointed | 1 | */pointed |

**Ink box by class** (w × h median, p10–p90 of the long side):

| Group | n | w | h | long p10–p90 | reach median |
|---|---|---|---|---|---|
| */pointed | 8 | 13.12 | 12.12 | 12.22–13.76 | 0.955 |
| */ring | 1 | 12.62 | 12.62 | 12.62–12.62 | 0.971 |
| */rows | 10 | 13.12 | 10.13 | 13.12–13.14 | 0.937 |
| circle/closed | 60 | 13.12 | 13.15 | 13.12–14.12 | 0.954 |
| circle/cluster | 32 | 13.64 | 13.12 | 13.12–14.12 | 0.974 |
| circle/line | 26 | 13.12 | 13.12 | 12.99–13.63 | 0.937 |
| circle/ring | 58 | 13.12 | 13.12 | 13.12–13.12 | 0.937 |
| horizontal/closed | 85 | 13.13 | 10.13 | 13.12–14.13 | 0.938 |
| horizontal/cluster | 23 | 13.12 | 9.12 | 12.04–13.62 | 0.937 |
| horizontal/line | 39 | 13.12 | 10.12 | 13.12–14.12 | 0.938 |
| square/closed | 217 | 12.13 | 12.13 | 12.13–13.13 | 0.955 |
| square/cluster | 112 | 12.13 | 12.13 | 12.12–13.12 | 0.933 |
| square/line | 134 | 12.62 | 12.45 | 12.12–13.13 | 1.009 |
| square/pointed | 29 | 12.37 | 12.12 | 12.12–13.12 | 0.951 |
| square/rows | 17 | 13.06 | 10.12 | 12.12–13.12 | 1.009 |
| vertical/* | 9 | 10.12 | 13.12 | 11.83–13.13 | 0.937 |
| vertical/closed | 65 | 10.13 | 13.13 | 12.81–13.95 | 0.938 |
| vertical/line | 26 | 10.13 | 13.13 | 12.12–13.62 | 0.938 |

### spacing.parallel: Parallel rhythm and centred marks

Equal centre-to-centre pitch in runs of ≥ 3 parallel strokes or bars, and in concentric arcs (unequal by 0.05–0.75 and not a steady progression warns), and in rows of ≥ 3 equal dots; set-wide axis row pitches (a pitch used by ≤ 2 icons, 0.05–0.35 off one used by ≥ 5, warns); a + × ✓ in a ring or below a rect frame's header centred on its free interior (0.05–0.5 off warns).

Top offenders: calendar-check (1).

Runs of ≥ 3 parallel rows: 73 in 67 icons; concentric arc groups: 4.

**Row pitch histogram** (runs of ≥ 3 straight rows):

| Pitch | Icons | Examples |
|---|---|---|
| 3 | 30 | bank, bar-chart, blur, cake, chart-bar-horizontal, chart-gantt |
| 4 | 16 | glyph, indent, list-bullet, list-checklist, list-collapse, list-filter |
| 2.5 | 14 | attach-text, barcode, battery-full, battery-medium, calendar-range, camper |
| 5 | 3 | battery-full, heading-4, paragraph-spacing |
| 2 | 3 | calendar-range, hand-wave, hand |
| 5.5 | 3 | letter-spacing, slot, tram |
| 1.5 | 2 | list-add, list-remove |
| 7.5 | 1 | battery-medium |
| 3.5 | 1 | camper |
| 7 | 1 | glyph |
| 6 | 1 | heading-4 |
| 8.5 | 1 | line-height |
| 4.5 | 1 | stepper |

### symmetry.mirror: Mirror and rotational symmetry

Mirror symmetry about the vertical and horizontal axes (raster IoU at weight 1.125 and node-to-mirrored-drawing distance): near-symmetric icons (IoU ≥ 0.93, ≥ 60% of nodes matched, others 0.02–0.5 off) and symmetric icons on an axis 0.05–0.45 off 8 warn. Radial icons: equal angular steps and ray radii.

Top offenders: book-add (1).

Symmetric (all nodes matched, IoU ≥ 0.98): vertical axis 329, horizontal 193 of 951 icons. Near-symmetric warnings: vertical 1, horizontal 0. Off-centre symmetric: 1. Radial: 0.

### syntax: Syntax: attributes, number formatting, commands, closure, winding

How every source is written, against the set's own majority: root and element attributes (order and values), number formatting, relative and implicit commands, H/V vs L, closure without Z, and fill winding where it changes the fill (an inner subpath that fills instead of cutting a hole).

No error or warn findings.

| Rule | error | warn | info | icons |
|---|---|---|---|---|
| closure | 0 | 0 | 36 | 18 |
| commands | 0 | 0 | 238 | 238 |
| element-attrs | 0 | 0 | 50 | 48 |
| numbers | 0 | 0 | 15 | 15 |
| root-attrs | 0 | 0 | 23 | 22 |

Root attributes (≥ 95% of sources, majority order): `data-set data-keyline width height viewBox fill xmlns`; fixed values: data-set="area-pilot", width="16", height="16", viewBox="0 0 16 16", fill="none", xmlns="http://www.w3.org/2000/svg".

Element attribute order: rect stroked: `x y width height rx fill stroke stroke-width stroke-linecap stroke-linejoin`; path stroked: `d fill stroke stroke-width stroke-linecap stroke-linejoin`; circle stroked: `cx cy r fill stroke stroke-width stroke-linecap stroke-linejoin`; path filled: `d fill stroke`; circle filled: `cx cy r fill`; rect filled: `x y width height rx fill`. Stroke width 1.25.

| Convention | counts | majority |
|---|---|---|
| axis lines | H/V 3512, L 940 | H/V |
| separator after a command letter | none 14190, space 0 | none |
| separator between numbers | space 31252, comma 0, none 0 | space |
| leading zero (|v| < 1) | with 2089, without 0 | with |
| implicit repeated commands | 0 | explicit |
| closed-subpath start | tangent 407, corner 251, kink 3 | corner |
| filled subpath winding | clockwise 1168, anticlockwise 118 | — |

### twins: Twins: repeated outlines that miss

Elements repeating another element's outline (same d, or centre-lines within 0.01) are twins (info, one per icon); a repeat 0.01–0.1 off is a copy that misses (warn).

No error or warn findings.
