# Area outline system, 2026-12-03

**Status (2026-12-22): in force.** The owner approved it on 2026-12-03, and every source follows it with the 66 amendments in
`ROLLOUT.md`, which win where they differ. Four of them change a number below: r 0.5 is for a short side under 3.5, not 5
(am. 1); the dot of i, ! and ? is 2.375 from its stem (am. 62); a badge has one place in both styles, inside where there is room
(am. 56, replacing section 7's "corner always"); the line ships at 1.0625, and the lint still judges at 1.125 (am. 44). The rules
as they stand are in the `area-icon-construction` skill, `references/construction-system.md`. The rest of this file is the
record as proposed.

The owner asked (2026-12-03) for the
most consistent outline set possible, said the reference set described in "The making of Cursor's icons"
(minoradventures.co, 2026-07-30) looks technical yet natural, cohesive and optically balanced, and is open to less
round corners. Filled icons wait until the outline is settled.

Evidence: `census/census.md` (all 919 Area outlines), `libraries/REPORT.md` (Fluent 16 and 20, Codicons, Hugeicons,
Phosphor, Lucide and the reference set's installed font), `versus/` (358 Area and reference concept pairs; numbers
only, no outlines of the reference are in the repo).

## What the measurements say

All values in 16-grid units. "c-l" is centre-line; "c-c" is centre-line to centre-line.

| | Area today | Reference set | Reference in Area's size (× 0.857) |
|---|---|---|---|
| Stroke | 1.25 authored, 1.125 shipped | 1.25 | 1.07 |
| Square frame (c-l) | 11 | 13 | 11.1 |
| Ring (c-l) | ⌀12 | ⌀14 | 12 |
| Wide frame (c-l) | 12 × 9, 13 × 10 | 14 × 11 | 12 × 9.4 |
| Tall frame (c-l) | 9–10 × 13 | 11 × 14, 10 × 14 | 9.4 × 12 |
| Frame corner (c-l) | 1.5 (80% of frame corners) | 1.0 on wide and tall frames, 1.5 on squares | 0.86, 1.29 |
| Small inner corner | 1.0 | 0.5, 0.25 | 0.43 |
| Smallest gap, most common (c-c) | 2.5 (median); 236 icons under it | 3.0; 91% of icons at 2.5 or more | 2.57 |
| Dots | 1.125 (103), 2 (76), 1.5 (37), 3 | 2.5, 2, 1.75, 1.5, 4 | 2.14, 1.71, 1.5, 1.29, 3.43 |
| Corner plus | 2.5–4, inside the container | 5, on the lower-right corner at 12.5, 12 | 4.3 |
| Straight share of the drawing, per icon | 42% of icons are fully straight-and-fillet | 80% median | |
| Longest side on its keyline | two clusters 1 apart (ink on the keyline, or centre-line on it) | 80% of icons in one 1.1 band | |
| Families identical to their base | about half | (published rule: one drawing per recurring part) | |

The reference fills its 16 box and is set at 14 px; Area leaves a margin and is set at 16 px. On screen the two come out
the same size and weight (Area's frame 12.25 px at line 1.125; the reference's 12.5 px at line 1.09). So Area's size
and line stay. What differs, in the drawing's own proportions, is:

1. **Corners.** Area's frame corner is 12–14% of the frame; the reference's is 7%.
2. **Space.** Area's parts sit closer: ink gap 1.125–1.25 against 1.5 at the same scale.
3. **Dots.** Area's detail dots are the line's weight (1.125); the reference's smallest common dot is 1.4 times its line.
4. **Marks.** Area's + − × ✓ on containers are small and inside; the reference's are one size on one corner.
5. **Construction.** A quarter of Area's drawing length is large arcs taken from other libraries' drawings; the
   reference builds from straight runs and small fillets.
6. **Detail.** Area carries more inner detail in 38 of 273 pairs, the reference in 13.
7. **Sizes and families.** Area's longest side lands on two values a unit apart, and half its family members have
   drifted from their base.

## The system

### 1. Line and grid
- Line 1.125 at 16 (authored 1.25 in the sources, as now). One weight, round caps, round joins. No local thinning.
- Axis-aligned centre-lines on the 0.5 grid; long strokes on x.5 where the shape allows (the 1× rule, unchanged).
- 45° lines on the lattice (x + y or x − y whole).

### 2. Keylines (centre-line)
One value per class. An icon's longest side reaches its keyline exactly unless a recorded reason says otherwise.

| Class | Centre-line box | Use |
|---|---|---|
| Ring | ⌀12 (r 6 at 8, 8) | circles, anything circled |
| Square frame | 11 × 11 (2.5–13.5) | closed rectangular frames: a closed frame carries more mass than a free shape |
| Wide frame | 12 wide (2–14), 9 or 10 high | folder, mail, card, screen, panel |
| Tall frame | 12 high (2–14), 9 or 10 wide | page, phone, clipboard, bookmark |
| Free shape, line glyph | longest side 12 (2–14) | objects, arrows, marks |

Nothing passes 1.5–14.5. Tall things stay tall and wide things wide: never pad an object out to a square.

### 3. Construction
- Draw with straight runs at 0°, 45° and 90°, then round the joins. Other angles only where the object demands one,
  and then from this list: 30°, 60°, and the 1 : 2 slope (26.57°, 63.43°).
- A circular arc that is not a corner fillet is allowed only where the thing is round: a ring, a lens, a head, a
  wheel, a bulb, a bowl, a dome. A curve never stands in for a corner.
- No S-curves and no freehand beziers, except in letters and numerals.
- Closed shapes over open ones. No stroke is opened for style.
- Extend a line as far as its frame allows (text lines, dividers, stems, bars).
- Where a composition could run either way, it rises from lower left to upper right, and the smaller part sits upper
  right. The slash runs the other way (`M2 2L14 14`) and crosses flat.

### 4. Corner radius (centre-line)
Two radii, chosen by the part's size, never by the object.

| Radius | Where |
|---|---|
| 1 | every corner of a frame or part whose short side is 5 or more; every join between two straight runs at 90° or wider in a free shape |
| 0.5 | parts whose short side is under 5 (bars, keys, tabs, handles, small boxes); points sharper than 90° |

Round objects keep their own curve (section 3). Today's 1.5 retires.

### 5. Space
- Two strokes that do not touch are at least **2.5** apart, centre to centre (1.375 of clear space at the shipped
  line). This is the floor for overlap cuts, badges, satellites and neighbours alike.
- Parallel lines and repeated parts prefer **3**.
- An enclosed counter is at least 2.5 across, centre to centre.
- A drawing that cannot keep 2.5 loses a detail before it loses the space. The few that must go to 2.25 are recorded.

### 6. Dots (diameter)

| Size | Role |
|---|---|
| 2 | a dot that is the icon or a mark of it: more, bullets, a centre point, a wheel |
| 1.75 | the dot of i, ! and ? |
| 1.5 | a detail inside a shape: a key, a light, an eye, a crumb |
| 3.5 | the notification badge |

The line-weight dot (1.125) retires: at 16 it reads as a speck beside the line.

### 7. Marks on a container
One size and one place for + − × ✓ on any container (page, folder, calendar, cloud, mail, image, cart).

- + and −: arms 4 long. ×: 3 × 3. ✓: 4.5 × 3 (arms 1.5 and 3 at 45°).
- Place: the lower-right corner, the mark's centre at 12, 12.
- The container's outline stops 2.5 short of the mark's centre-lines, with square, straight stops (no arc round the mark).
- A ring, lens, shield or bubble still holds its mark centred inside.

This replaces the 2026-10-04 "inside the body" placement; it is the largest reversal in the proposal and is shown both
ways on the trial sheet.

### 8. Detail
- An icon shows the fewest parts that name the object. One inner detail group at most (a row of dots, two text lines,
  one divider).
- A detail that cannot keep the space rule is dropped, not shrunk.

### 9. Families
A recurring part is one drawing: folder, page, calendar, cloud, bubble, database, person, lens, clock face, arrowhead,
check, plus. A member is its base moved whole, never redrawn. The census lists the members that have drifted.

## What stays from the current rules
The slash, the rising diagonal, the arrow classes, the type family, the size curve, the 1× pixel rules, and every
owner pick of an object's idea (which drawing a concept uses) unless its construction breaks sections 3 to 6.
