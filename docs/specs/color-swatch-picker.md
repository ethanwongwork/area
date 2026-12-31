# ColorSwatchPicker spec

**Captures:** `docs/research/captures/color-swatch-picker/`
**Peers:** ColorSwatch (cell content), ColorPicker (saved colours, grid view, thumb ring),
Radio (single choice), AlignmentPicker and Segmented (selection marks), Chip swatch

## Owner decisions

- Before 2026-09-24 (moved from [prior decisions](PRIOR_DECISIONS.md), "Color picker, color
  field and swatches"):
  - [React Aria ColorSwatchPicker](https://react-aria.adobe.com/ColorSwatchPicker):
    labeled radio choices and separate selected/focus states. Area uses compact square
    cells, a legible selection ring and checkerboard transparency. ColorField inherits
    Input's typography and inset instead of introducing an unrelated monospace field.
  - *Color and alignment follow-up, 2026-09-24.* The earlier muted swatches were arbitrary
    demo hex values, not palette tokens. Color examples now use exact family-500 hex values
    from `packages/tokens/src/color/palette.json` (e.g. blue #006DF5, purple #8D4DF3, green
    #01AA4E). Alpha examples deliberately remain translucent. Swatches represent document
    color data and must not change with UI theme. The supplied Figma neutral values are
    retained only in the explicitly labeled split-field reference example. The palette
    source itself is unchanged.
- 2026-09-26 (recorded in [color-picker.md](color-picker.md#owner-decisions)): a grid
  swatch picker like iOS, "very robust in how it shows color selection". This added
  `layout="palette"`.
- Neutral by default, accent by override (2026-09-26): the selection ring is `fg-default`.
  *Since 2026-09-29 (owner, D1) the ring is the Selection role, `fg-selection` (color.css:113),
  accent by theme.*
- 2026-09-26, second pass ("decide all open items"), item 12: the cell is concentric with its
  swatch (swatch radius + inset). The gallery gained a sizes tile.

## Job and boundaries

ColorSwatchPicker chooses one colour from a fixed, labelled set, backed by native radios in a
`radiogroup`. It shows each option with a ColorSwatch and marks the checked one with a ring.
Free editing is ColorField / ColorPicker; display only is ColorSwatch.

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| size | sm (24 cell), md (28, default), lg (32) | Cells on the control tiers | Figma 24px cells |
| layout | grid (default, `columns`), row (wraps), palette (contiguous, fills width) | Palettes; a compact row; the iOS-style grid in ColorPicker | Figma document colours (contiguous grid); iOS grid (owner reference) |

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| figma | target product | Document colours in the colour picker | from the ColorPicker pass | evidence only | `color-picker/figma--swatches--rest--light` |
| react-aria | design system (docs) | ColorSwatchPicker | react-aria.adobe.com (owner decision above) | Apache-2.0 | — |
| area | this system | Gallery tiles, re-taken after the second pass (sizes tile added) | localhost gallery | — | `color-swatch-picker/area--*` |

Figma (`figma--swatches` nodes 9–21): 240-wide panel, 12px sides, 24 × 24 cells with no gap,
16 × 16 chits 4px in, radius 20%, inset 2px black 10% edge. The second pass's 38 Figma
captures add no swatch grid (the inspector colour row has one chit,
`input-group/figma--color-row` node 4). Notion's colour menu was not captured: its 39
captures cover tags and status dots (Badge) but no colour picker; ChatGPT has none.

## Anatomy

```
area   div.area-color-swatch-picker[role=radiogroup]  inline-grid, up to `columns` cells across (auto-fill), gap 4
  cell   label.area-color-swatch-picker__cell  cell square, radius = swatch radius + 4 (concentric); owns hover, ring, focus
    input  input[type=radio]  covers the cell, opacity 0
    swatch span.area-color-swatch  cell − 8, aria-hidden
palette  grid of minmax(0, 1fr) columns, full width, gap 0, radius-control-sm, clip; the swatch ring
         (`token-swatch-ring` at stroke-width) on a layer over the cells, round the whole grid
  cell     square (aspect-ratio 1), radius 0; its swatch fills it, square, no ring of its own
```

Inset: swatch (cell − 8) centred, 4px on every side; the 2px ring leaves 2px between ring
and colour.

## Measurements

From the capture nodes:

| property | area · default (grid, md) | area · row (md) | area · sizes (sm) | area · layout-palette |
|---|---|---|---|---|
| shell | 188 × 60, 6 columns, gap 4 | 156 × 28, inline-flex, gap 4 | 80 × 24, gap 4 | full width, gap 0, radius 6, a 1px rgba(0, 0, 0, 0.1) ring on a layer over the cells |
| cell | 28 × 28, radius 9px | 28 × 28, radius 9px | 24 × 24, radius 8px | square, radius 0 |
| swatch | 20 × 20 at 4, radius 5px | 20 × 20 at 4 | 16 × 16 at 4, radius 4px | fills the cell |
| checked cell | — | node 7: fill rgb(255, 255, 255), `rgb(40, 40, 40) 0 0 0 2px inset` | node 1, same ring | — |

Cells were 7px (md) before the second pass.

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| cell | `control-xs/sm/md` 24 / 28 / 32 (`color.css:30-32`) | Figma 24 cells | md default follows the control tier |
| swatch | cell − 8 (16 / 20 / 24) | Figma 16 chit in 24 | — |
| gap | 4 (grid, row); 0 (palette) | Figma contiguous | The ring needs room between separate cells; palette follows Figma / iOS |
| cell radius | the swatch's even 20% corner + the 4 inset, × `radius-concentric`: 8 / 8 / 8 at the default (`.area-color-swatch-picker__cell`) | Nested-radius rule (DESIGN_SYSTEM "Size and shape"); second pass item 12; radius audit 2026-10-03 (all even) | Was `min(radius-small + 2, cell / 4)`: 6 / 7 / 8, not concentric; then 7.2 / 8 / 8.8 |
| hover | `bg-hover` (translucent) | Audit: translucent hover only on unknown grounds | Swatch cells sit on any surface |
| checked | `bg-surface` fill + 2px inset `fg-selection` ring (the Selection role, accent by theme) | Owner D1 2026-09-29 (was `fg-default`, neutral by default); React Aria legible ring | Figma's selected chit not captured |
| palette · checked | a white outline straddling the cell edge, 1px outside + 1px inside (`0 0 0 1px #fff, inset 0 0 0 1px #fff`), a fixed black 15% line inside it (`inset 0 0 0 2px`), corner `radius-min`, the colour unchanged, raised over its neighbours | Owner rounds 18–20 with the iOS colour grid (ring ≈ 10% of a cell, measured) | Cells touch, so there is no cell plate; the 15% line ignores the theme, as the palette's colours do |
| palette · hover | the same, lighter and inside only: inset 1px white 70% + inset 2px black 15% | Owner round 20 | — |
| disabled | 50% on a disabled cell; a disabled picker dims once as a whole (`aria-disabled`) | Audit "Disabled": controls and pickers dim to 50%; audit F-14 | — |

- The palette's stacking is named: its ring 1, `--_layer-chosen` 2, `--_layer-focus` 3 (DESIGN_SYSTEM.md, "Local stacking"). The hover and chosen rings stay literal white and black 15%: state paint for a palette that does not change with the theme, no role equal.

## States

| State | Slot · property changes | Evidence |
|---|---|---|
| hover | cell `bg-hover`; palette: 1px white 70% + the 15% line inside the swatch | `color.css`, palette hover (round 20) |
| checked | `fg-selection` ring as above; palette: the white outline, raised | `color.css`, `:has(input:checked)` |
| focus-visible | focus ring at the focus offset on the cell (palette: inside by its width, on the swatch, with `focus-gap` of `bg-surface` between it and the colour; a chosen cell keeps its white outer line) | `color.css`, `:has(input:focus-visible)` |
| disabled | cell 50% opacity, not-allowed; a disabled picker dims as a whole (the manifest's `disabled` state, on the root's `aria-disabled`) | `color.css` (audit F-14) |
| forced colours | `Highlight` outline for checked (stroke-width) and focus (focus-width) | `color.css`, `forced-colors` |

## Behavior and accessibility

Native radios named by each option's `label`; the group is named by `aria-label`, else `label`.
Arrow keys move and select, wrapping and skipping disabled options (Up/Down by column in grid and palette, to the
nearest enabled column; Left/Right reversed in RTL); Home/End reach the first and last enabled option
(`ColorSwatchPicker.tsx`, `move`). `name`
and `required` are native. Nothing is preselected: with neither `value` nor `defaultValue`
no colour is chosen, so `required` can fail and "no colour" is representable; a form reset
returns to `defaultValue` or nothing (`ColorSwatchPicker.tsx`, the form `reset` listener). Group `disabled` sets
`aria-disabled`.

## Peers and consistency

| Peer | Shared role | Area value in peer | This component | Match / reason |
|---|---|---|---|---|
| Checkbox, Radio, AlignmentPicker | selection mark | Selection role, the accent by default (neutral before 2026-10-22) | `fg-selection` ring | match |
| Segmented | hover on an unknown ground | `bg-hover` | same | match |
| Controls | disabled | 50% | same | match |
| ColorSwatch in the cell | nested radius | concentric = cell radius − 4 | cell 8, swatch 4 at md | match (was 9 / 5 before the swatch's 20% corner, 7 / 5 before that) |
| ColorPicker | saved colours | contiguous, 24px cells | uses this component | match |
| AlignmentPicker | picker cell ladder | (control + icon) / 2: 22 (min 20) / 24 / 28, bars (`alignment-picker.css:15-17`) | `control-xs/sm/md` 24 / 28 / 32, plate + ring (`color.css:83-85`) | differs by design (audit F-31 A, owner 2026-09-30): two ladders kept |

## Visual pass

2026-10-28 (round 81; desktop app, the Stage at 100%, 2x, light and dark): the palette's ring round the whole grid
didn't show. It was the grid's own outline, and the swatches are positioned, so they painted over it; the white cell
(light) and the black cell (dark) lost their corner and edge against the page. The ring is now a layer over the cells
(`::after`, z 1, an inset box-shadow at stroke-width); the selected cell (z 2) and the focused cell (z 3) stay above it.

2026-09-28, Claude in Chrome (batch 10): Figma's "On this page" swatches (16px chits in 24px cells,
radius 20%, a 2px 10% black inner edge drawn only on light chits such as #FAFAFA and #F5F5F5) beside
the gallery's grid and row at 2x. Area's chits share the shape (Color swatch's 20% corner) and show
their edge mainly on white (neutral 50). No change. Observed: Figma splits translucent chits (opaque
half, checker half). Dark theme not compared.

Earlier note:

The gallery shows ColorSwatchPicker's tiles in named groups; the palette layout and
the sizes each have a tile. Unverified: Figma side by side, dark theme, a selected
Figma chit.

## Verification

Compared the Area captures (`color-swatch-picker/area--*`) with
`color-picker/figma--swatches`. Build and test results are in the
[cohesion audit](../research/cohesion-audit.md#verification).

## Motion and interaction, 2026-10-07

Per `docs/MOTION.md` (hover plate and selected colour: in at once, out on `fast`).

| Interaction | Before | After |
|---|---|---|
| Cell hover plate | instant in and out | in at once, out on `fast` / `ease-out` (`background-color`) |
| Selected ring (2px inset) and surface | instant in and out | in at once; the ring leaving a cell fades on `fast` / `ease-out` (also on arrow keys, one 100ms trail) |
| Palette hover ring (1px white inset) | instant in and out | in at once, out on `fast` (the swatch's `box-shadow`, inherited by its colour layer) |
| Palette selected rings | instant in and out | in at once, out on `fast`; the corner snaps square (radius never animates) |
| Focus ring (outline) | instant | unchanged |
| Disabled opacity | instant | unchanged |

Verified on `color-swatch-picker.html`: a newly checked cell has `transition-duration: 0s` and no
running animation; the cell it left runs `background-color` and `box-shadow` for 100ms. Open
question: on keyboard arrowing, should the leaving ring also be instant (MOTION.md: keyboard-driven
changes instant)? Recommendation: keep the 100ms fade; it is short enough not to lag.

## Review note, 2026-10-12 (swatch ring)

- **What changed:** its swatches take the new translucent outline (from Color swatch); the palette's flush tiles are unchanged.
- **Why:** you asked why the swatch's outline only showed at its corners, then said to apply the fix: the outline is now
  a light translucent line drawn over the colour, so it shows evenly all the way round on every colour.

## Review note, 2026-10-12 (round 20)

- **What changed:** the palette's selected outline is thinner: 2px (1 outside the cell, 1 inside) instead of 3, and the
  hover outline thins to match.
- **Why:** you asked whether the stroke thickness was correct. Measured on your iOS screenshot, the ring is about 10% of
  a cell (3.5px on a 35px cell); Area's cells are about 20px, so 10% is 2px.

## Review note, 2026-10-12 (round 19)

- **What changed:** a selected colour in the palette now has a white outline around it, slightly over its edge with
  lightly rounded corners, as in the iOS colour grid you shared; the colour itself stays as it is. A faint grey line
  inside the white keeps it visible on white and pale colours. Hover is a lighter version of the same outline.
- **Why:** you suggested "just an outline that goes around the swatch", with the iOS grid as the reference.

## Review note, 2026-10-12 (round 18)

- **What changed:** in the palette, a selected colour now gets the same ring as in the swatch rows (a dark ring with a
  white gap inside it), drawn inside its square, and hover shows just the white gap. The raised, rounded cell and its
  grey outer edge are gone.
- **Why:** you said the palette's hover and selected states looked odd and asked how real examples do it. Real grids
  (Apple's, Spectrum, Fluent, TinyMCE) keep the state inside the cell and pair a dark and a light tone so it shows on
  every colour.

## Review note, 2026-10-12 (round 17)

- **What changed:** in the palette layout, the selected cell's outer edge is a solid light grey instead of a see-through
  dark line; nothing else changed.
- **Why:** it is the colour picker thumb's ring, which you said looked odd; both now use the same solid edge.

## Feedback log

- 2026-09-26 · cohesion audit → no change; spec written → `color-swatch-picker/area--*`.
- 2026-09-26 · second pass (Notion, Figma; owner: decide all open items) → cell radius
  concentric with the swatch (8 / 9 / 10); sizes tile added; no new product swatch grid →
  `color-swatch-picker/area--row` (cell 9px), `area--sizes` (cell 8px).
- 2026-09-28 · batch 10 Claude in Chrome side by side (Figma swatch grid) → no change.
- 2026-09-28 · owner: match the pickers to the latest Color swatch → cell corner (hover plate, selected
  ring) concentric with the swatch's 20% corner (`swatch x 0.2 + inset`); was the old `min(radius-small,
  size / 4)` → 4x shots of the grid and Color picker's saved colours.
- 2026-09-30 · audit S17 (API vocabulary, slice 3/4) → no preselection: with neither `value` nor `defaultValue` nothing is chosen (was the first enabled option), so `required` can fail; a form reset returns to `defaultValue` or nothing (ColorSwatchPicker.tsx:40, :49); group `disabled` sets `aria-disabled`. Gallery demos pass `defaultValue` explicitly; no visual change.
- 2026-09-30 · audit F-31 (owner pick A) → no change: swatch cells keep the control ladder 24 / 28 / 32, separate from AlignmentPicker's cells (22 / 24 / 28); recorded under Peers.
- 2026-10-03 · radius audit D6 (owner) → the cell corner is the swatch's whole-pixel corner plus the inset: 20 → 6, 24 → 7, 28 → 8, 32 → 9 (was 6.4, 7.2, 8, 8.8) (`color.css`). `docs/research/radius-audit-2026-10-03.md`.
- 2026-10-03 · roundness → cells are the swatch's shifted corner plus the inset (`color.css`). `docs/research/radius-audit-2026-10-03.md`, "Roundness".
- 2026-10-03 · all even (owner) → cells are the even swatch corner plus 4: 6 / 8 / 8 / 8 (`color.css`).
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → hover plate and selection ring in at once, out on `fast` (`color.css`). See "Motion and interaction, 2026-10-07".
- 2026-10-12 · owner, review round 16: approved.
- 2026-10-12 · reopened with Color picker's round-16 thumb-edge change (the palette's selected cell). Round 17.
- 2026-10-12 · owner, review round 17 (rethink, palette): "looks odd, can you look at other real examples and how they do the hover/selected state" → survey `docs/research/swatch-palette-survey.md`.
- 2026-10-12 · survey back (Fluent 2 and 8, Spectrum 2 and v3, TinyMCE, Closure, Ant, Mantine, CKEditor, Gutenberg from source; iOS estimated) → palette hover `inset 2px surface + 1px swatch ring`; selected `inset 2px fg-selection + 2px surface + 1px swatch ring`; no outer edge, raise or radius. Round 18.
- 2026-10-12 · owner, review round 18 (rethink) with an iOS colour-grid screenshot: "maybe just an outline that goes
  around the swatch" → selected: a 3px white outline straddling the cell edge (1 out, 2 in), radius-min corners, the
  cell raised; a fixed black 15% line inside the white (the palette's colours ignore the theme, so the line does too);
  hover: 2px white 70% inside + the same line. Checked at 3× in light and dark on white, pale, dark and saturated cells.
  Round 19.
- 2026-10-12 · owner, review round 19 (needs changes): "is the stroke thickness correct?" → measured on the owner's iOS
  screenshot (pixel scan): cells 35.1 (12 across 421), ring ≈ 3.5 (10%), ≈ 2.5 outside and 1 inside the cell edge. Area's
  cells ≈ 20.4 (224 / 11) → 2: 1 outside, 1 inside (was 1 + 2); hover 1px white 70% inside; the 15% line moves in to
  match. Round 20.
- 2026-10-12 · owner, review round 20: approved.
- 2026-10-12 · consistency pass (owner: "a consistency and cohesion pass on all the components ... stroke values and how they are used") → the palette's outline is the swatch ring token at `stroke-width` (was a literal 1px and colour) (color.css). (docs/research/consistency-audit-2026-10-12.md)

## Review note, 2026-10-19 (round 56)

- **What changed:** its swatches show the thin translucent ring again (black 10% in light, white 10% in dark), solid colours included.
- **Why:** Color swatch's colour layer had been painting over its ring since a 2026-10-12 merge, so no swatch showed its outline; the fix is in Color swatch (docs/specs/color-swatch.md, round 56), and every family that draws one shows it.

## Review note, 2026-10-22 (round 69)

- **What changed:** Selection now defaults to the accent, so this family's checked, on, selected, current and filled
  parts are the accent blue instead of near-black (#282828). Nothing else changed. A theme set to Selection Neutral
  looks exactly as before; the "Selection / neutral" tile shows it.
- **Why:** your pick of option B: one setting colours everything selected, so a selected card's edge and the mark
  inside it always match (docs/research/selection-colour-2026-10-22). With an accent chosen, most of the system was
  blue already; buttons follow Action, which stays neutral.

## Review note, 2026-10-28 (round 81)

- **What changed:** the palette's thin outline shows again, so its white corner cell (light) and black corner cell
  (dark) keep their edge.
- **Why:** the outline was drawn under the colour cells, so it never showed; it now sits over them, under the selected
  and focused cells.
- **Verdict:** approved by the owner on the round 81 review page, 2026-10-28, with no notes.

- 2026-11-11 · System evaluation F5: the manifest lists the `disabled` state (`stateAttributes: aria-disabled`), so the generated API tab and the parity test read it. No visual change.

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** Cells own the shared hit target, 24, on their 24 pitch at sm Compact (A11.2).
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

## Selection paint (plan B7.6), 2026-11-14

- The chosen cell draws the shared selected edge (`selected-width`, `stroke-selected`, inside, `selected-tint` under it) from selection.css; it was a space-2 ring in `fg-selection` on a surface plate, which the Selected edge setting didn't reach. The palette layout keeps its two-tone ring. Forced colours: a Highlight edge at `selected-width`.

## State paint (plan B7.2, B7.3), 2026-11-14

- Cells press to `bg-pressed`, the chosen cell included.

## System status step C, 2026-11-18 (shared sources)

Bare z-index 2 and 3 became named local layers. Nothing moved.

## Palette focus, 2026-12-22 (system review, SF-03)

- **What changed:** the palette shows where the keyboard is. The ring was on the cell, under the swatch that fills it; it is
  now on the swatch, as its hover and chosen rings are, with the focus gap of surface inside it so it reads on any colour.
  Color picker's grid view follows.
- **Why:** SW-01 in `docs/research/system-review-2026-12-22`. Held by the behaviour `focus` suite, on nine colours from white to black.

### 2026-12-23 · One form value and one reset (SF-45)

- What the form gets is `FormValue` and a reset is `useFormReset` (form-value.tsx), the only hidden input and the only reset listener in the package: a disabled control submits nothing, `form` reaches the value and the reset both, and a prevented reset changes nothing.

### 2026-12-23 · Narrow places, and no seam (PK-15, PK-28)

- `columns` is the most a grid draws; a narrower place gets fewer, and Up and Down read the columns drawn. Six columns ran 36 past a 140 column.
- In a palette each color runs 1 under the cells after it, so a cell of fractional width leaves no hairline. The hovered, chosen and focused cell keeps to its own box.

### 2026-12-27 · Whole height, and forced colors in a palette (C5A-16, C5A-30)

- A palette's height rounds up to a whole pixel (27.5 → 28 in 220); its cells are a share of its width.
- In forced colors the chosen palette cell has a Highlight ring at the selected width, on a Canvas line that parts it from its color; it had a dark line close to its neighbours'. The focused cell's ring is Highlight at the focus width, and a cell both chosen and focused has a second line inside.

### 2026-12-30 · A form reset returns to the latest default (C7C-11; owner took the recommendation)

- An uncontrolled picker already returned to the latest `defaultValue`. A value the page holds was lost: the browser's reset put its radio back to the first render's, under a page that still held another. It stays. Held by the behaviour `later-default` and `react18-later-default` suites.
