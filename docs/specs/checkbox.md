# Checkbox spec

**Captures:** `docs/research/captures/checkbox/` (Area, Notion, Figma)
**Peers:** Radio (same glyph ladder and paint), Switch (on/off setting), Chip (selectable
filter), Field and CheckboxGroup (label and validation), Table (row selection)

## Owner decisions

- 2026-10-25: "Build the filled option rows (control first, trailing value, selected fill) into Radio's card and use
  them for Setup's text questions and answers" → `variant="soft"`, `layout="list"`, `meta`.
- 2026-09-26: **Neutral by default, accent by override** (DESIGN_SYSTEM.md, "Color and
  focus"). The checked face is `neutral-solid` with `fg-on-neutral`; `tone="accent"` opts
  into the accent. Recorded with the Alignment picker's decisions ([alignment-picker.md](alignment-picker.md)):
  "Checkbox, Radio and Chip moved the same way (neutral-solid checked face; neutral tonal
  chip selection); all four await owner review." (All four approved since.) *Superseded 2026-09-29 (owner, D1): accent is the Selection emphasis role, set by a theme (`data-area-selection="accent"`); the `tone` axis was removed.*
- 2026-09-26 (second pass, owner: decide every open item): choice glyphs take the control
  hover edge at rest (#d4d4d4), with Notion and Untitled
  ([cohesion audit](../research/cohesion-audit.md#second-pass-notion-figma-and-the-open-decisions)).

## Job and boundaries

Checkbox toggles one independent option, or shows a parent's partial selection. It is not
a setting that applies immediately (Switch), one of an exclusive set (Radio), or a filter
token (Chip). CheckboxGroup owns the legend, group description and group validation.

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| size | md (default), lg (sm removed 2026-09-28) | Label type follows the control tier; lg is the 20px glyph | Untitled sm 16 / md 20; Notion and Figma one size, 16 |
| variant | surface (was `card`, still accepted; the one frame prop, plan B1.1) | A contained option: visual, text, control at the end; the chosen card's edge takes `stroke-selected` at `selected-width` (Selected stroke, 2), drawn inside | Owner references (2026-09-28); shadcn Choice Card (`shadcn--choice-card-radio-*`) |
| layout (card) | row (default), tile, preview, thumbnail, media, media-row | Row: one line; tile: a 20px visual above the label, control in the corner, cards in a grid; preview: the visual centred as the option's picture, the label centred, no box drawn (2026-10-21), not chosen filled one step from its ground as `soft` is (2026-12-30), the picture in an 8px mat with concentric corners (2026-10-26); thumbnail: the picture is the card, the name under it outside, at the start (2026-11-07); media: the picture in the 8px mat, the list row under it; media-row: the picture at the row's start (2026-10-26) | Owner reference 1 (tile grid); references 2, 3 and shadcn (rows); the owner's Appearance picker, Radix CheckboxCards (preview) |
| variant | `soft` (2026-10-25): the card's shape and inset painted as a control fill (`bg-component`) with no edge, the hover fill under the pointer, the chosen one the control fill a step darker (`bg-component-active`) under the card's Selected tint layer; options in a group stretch and sit 4 apart (the selection surface was tried first: a heavy navy band in dark at Accent) | Owner: "build the filled option rows (control first, trailing value, selected fill)"; Notion Calendar's settings options (rows 4 apart, the chosen one darker), a proposal card's options | gallery `soft` |
| layout | `list` (2026-10-25): the control first, then the text, then meta; read with either variant | Notion Calendar (radio first) | gallery `soft` |
| composition | `meta` (2026-10-25): a short value at the option's end, muted and tabular, trimmed to its cap and centred on the label's first line with the control (inset.css) | Notion Calendar ("11:24 AM"), the proposal card's counts | gallery `soft` |
| state | checked, indeterminate, invalid, disabled | Native states plus `aria-invalid` | Untitled: checked, indeterminate, disabled; no invalid |
| composition | caption, leading visual, group (vertical, horizontal; invalid, success) | — | Untitled label + hint; Figma label beside the box; gallery Layout / horizontal group |

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| notion | target product | Table-view checkbox property, empty and checked | app.notion.com, returns table view, logged in, 2026-09-26 | evidence only | `notion--checkbox--rest--light`, `notion--checkbox-checked--rest--light` |
| figma | target product | Inspector checkbox with label, checked | figma.com editor inspector, logged in, 2026-09-26 | evidence only | `figma--checkbox-checked--rest--light` |
| uui | design system (source) | Checkbox | `components/base/checkbox/checkbox.tsx:20-108` at `4702dc0` ([reference](../research/untitled-ui-reference.md)) | MIT | source reading only |
| area | this system | Gallery tiles (being re-captured after the second pass) | localhost gallery | — | `area--*` |

ChatGPT: no checkbox in the captured surfaces (settings use switches). Not captured in any
product: an empty Figma checkbox, hover, focus, and dark themes.

## Anatomy

```
notion  div 16×16, radius 3, 1 device-px edge rgba(27,21,0,.19) (0.56 CSS px at dpr 1.8)
  input  opacity 0, covers the box
  checked: no edge, fill rgb(39,131,222), 14px svg filled check (glyph 9.17 × 9.14), white
figma   div 216×24 grid (16px + 200px columns)
  span 16×16 at y 4: input (opacity 0) + face: 1px rgba(0,0,0,.2), radius 2, fill #f5
    svg 16×16, stroked check (path 6.5 × 6), stroke rgba(0,0,0,.898)
  label  11/16 450, starts at x 16 (no gap or padding in the captured layers)
area   label.area-checkbox  inline-flex, align flex-start, min-block 24, gap --_gap   owns hit area
  control  input.area-checkbox__control  --_size square, 1px edge, radius min(small, size/4) (`shadow-1` at capture; removed since)
    ::after  mask of the check (or dash) drawn 1:1 on the border box (16 / 20 grid), painted --_mark
  visual   span.area-checkbox__visual  optional 16px decorative icon, fg-muted
  label    span.area-choice-label  cap-trimmed title (+ description 12/16 muted)
```

First-line alignment (inset.css:187-195): the label box starts `(size − 1cap) / 2` below the
glyph top, so the cap-height centres on the glyph. Card: 1px border + 12px padding = 13px
from the edge to the glyph (`area--card`).

## Measurements

Read from the nodes (Notion and Figma files above; Area `area--size-*`, `area--selected`,
`area--tone-accent`, `area--invalid*`). Composites on white are arithmetic, not captured.

| Node · property | Area sm / md / lg | Notion | Figma |
|---|---|---|---|
| control box | 16 / 16 / 20 | 16 | 16 |
| radius | 4 / 4 / 5 | 3 | 2 |
| rest edge | 1px #d4d4d4 | 1 device px, 19% warm black (≈ rgb(212, 211, 207)) | 1px 20% black (empty state not captured) |
| rest fill | #fff, `shadow-1` (at capture; now none) | none (row ground) | #f5 |
| checked fill / edge | rgb(40) / rgb(40) | rgb(39, 131, 222) / none | #f5 / 20% black |
| checked mark | rgb(250), 1.75 stroke | white filled check, 9.17 × 9.14 | 90% black stroked check, 6.5 × 6 |
| accent fill / mark | rgb(92, 93, 254) / #fff | — | — |
| invalid edge; checked | rgb(207, 3, 60); fill rgb(232, 9, 69), mark #fff | — | — |
| label type | 12/16 · 14/20 · 14/20, 400 | not in capture | 11/16, 450 |
| row / gap | min 24; gap 4 / 8 / 8 | — | 24; label column at the box edge |

The gaps above predate audit S14: the label gap is now 6 at md and lg.

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| control · size | **16 / 20** md / lg (sm removed 2026-09-28; `choice.css`) | Notion and Figma 16; Untitled sm 16, md 20; audit rule "one glyph ladder" | lg takes Untitled's 20 |
| control · radius | min(`radius-small` 6, size / 4): 4 / 4 / 5 (choice.css:67) | Untitled 4 at 16 | Notion 3 and Figma 2 are squarer; kept (third pass), see below |
| control · rest edge | **`edge-control-hover` #d4d4d4** (choice.css:48) | Notion 19% warm ≈ #d4, Untitled #d4d4d4 (second pass) | Was `edge-control` #e2e2e2, a field's edge, faint on a 16px box |
| control · checked | `selection-solid` (neutral default #282828), mark `fg-on-selection` #fafafa (choice.css:20-22) | Owner 2026-09-26; emphasis roles 2026-09-29 | Notion fills its blue; Figma keeps a light face with a dark check. The accent comes from a theme's Selection role, not a tone |
| mark · geometry | check 1.5 stroke at type 13, following the icon weight ("Icon weight" below), and dash 2px bar at every type, drawn 1:1 on the control's 16 / 20 grid (choice.css, "Sizes"; 2026-10-07) | Figma 1.5px check on a 16 grid (`figma--checkbox-checked`) | Was 1.75 on a 16 viewBox masked at 75% of the padding box (1.15px, off-grid). Notion's filled glyph is 9.17px, Untitled's check 12px |
| control · shadow | none (computed 2026-09-28) | Outline pass: controls at rest carry no shadow; neither product nor Untitled has one | The audit had `shadow-1`; since removed |
| gap | 6 at md and lg, `gap-md` / `gap-lg` (choice.css:9, :404, :410); compact md 6 | Control tier; peer Button (audit S14) | Untitled 8 / 12. Was 8 / 8 until audit S14 |
| hit area | label, min-block 24 (choice.css:74) | WCAG 2.5.8 target; Figma's 24px row | — |
| invalid | edge `fg-danger-vivid`; checked = `danger-solid` fill | Area field validation | No product or Untitled invalid checkbox |
| disabled | 50% on the label (choice.css:37-41) | Audit shared rule; Untitled 50% | — |

**Settled in the third pass (kept):** radius. Notion draws 3 and Figma 2 at 16px, both
squarer than Area's 4 (`notion--checkbox*`, `figma--checkbox-checked`); Untitled draws 4.
Area keeps `radius-small`, shared with every small control ([cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open)).

## States

| State | Slot · property changes | Evidence |
|---|---|---|
| hover, unchecked | edge → `border-hover` #b4b4b4 (choice.css:190-193) | not captured |
| hover, checked | fill → `selection-solid-hover` (neutral #1d1d1d) (choice.css:178-183); mark fixed | not captured |
| focus-visible | 2px `focus-color` outline, 2px offset (choice.css:200-204); a card, surface or soft, draws it instead of the box, a thumbnail on its picture | not captured |
| checked / indeterminate | fill and edge `selection-solid` at once; mark `scale` 0.6 → 1 + `opacity`, `fast` ease-out (Motion, 2026-10-07) | `area--selected`, `area--partial` |
| invalid | edge and label `fg-danger-vivid`; checked becomes one danger fill | `area--invalid`, `area--invalid-selected` |
| read-only | `readOnly` on the Checkbox or its group: the click is cancelled (a native checkbox ignores `readonly`), `aria-readonly` on the box, `data-read-only` on the row; every state keeps its paint, a chosen card its selected edge and tint; no hover, press or give (plan B7.10) | |
| group value | `CheckboxGroup` `value` / `defaultValue` / `onValueChange(string[], event)` and `name`: each Checkbox is read by its `value`; its own `checked` wins; a form reset returns an uncontrolled group to `defaultValue` (2026-11-07) | Radio group, Toggle group |
| disabled | whole label 50% | `area--disabled*` (opacity 0.5) |

## Behavior and accessibility

Native `input type="checkbox"` inside its `label`; `indeterminate` is set on the DOM node
and mirrored as `data-indeterminate` (forms.tsx:126-150). Caption is wired through
`aria-describedby`; `invalid` sets `aria-invalid`. `onCheckedChange(checked, event)` runs
after native `onChange` unless that calls `preventDefault` (forms.tsx:121). CheckboxGroup is a native `fieldset` with
`legend` (forms.tsx:188-203). forced-colors.css:47-63 paints the control Canvas with a
CanvasText edge, checked and indeterminate in Highlight with a HighlightText mark, and an
invalid control with a dashed Mark edge; not verified in a forced-colours browser. The mark transition uses
`duration-fast`, which the motion axis zeroes. Notion and Figma also keep a native input
(opacity 0) over a drawn face.

## Peers and consistency

| Peer | Shared role | Area value in peer | Checkbox | Match / reason |
|---|---|---|---|---|
| Radio | glyph ladder, rest edge | 16 / 16 / 20, #d4d4d4 | same | match (shared choice.css) |
| Radio, Switch, Slider | checked / on paint | `selection-solid` | same | match (Selection role) |
| Switch, Radio, Button | disabled | 50% whole control | same | match (audit rule) |
| Input | rest edge | `edge-control` #e2e2e2 | #d4d4d4 | differs by design: a 16px glyph needs a firmer edge than a 32px field |
| Switch | off fill | `edge-control` #e2e2e2, hover #d4 | edge #d4d4d4 | differs by design (audit S5): the off track is the rail grey, a glyph edge is one rung firmer |
| Slider | thumb edge | `edge-control-hover` #d4 (slider.css:34) | edge #d4d4d4 | match (audit S5) |
| Switch | row type | 14/20 label, 12/16 description | same | match |
| Table | selection column | Checkbox md | — | Table composes this component |
| Card | contained surface | 24 corner, 16 to the text column, `#ee` edge with the card halo (surface.css:33-90) | card variant: the ladder's corner for its one-line height (row, list; ≤ `radius-container`), `radius-container` for tile and preview, 12 to the content, `edge-control` #e2 edge, no shadow (choice.css:99-110) | differs by design (audit C-20 A, owner 2026-09-30): a choice card is a control-tier option in a list or grid, its edge is the field edge that darkens when chosen; Card is a content surface with a lift |

## Visual pass

The gallery shows the tiles in groups (Default, Tones, Sizes,
Content, States, Layout; Layout now includes the horizontal group). Against the products at 16px: Area's edge now reads as firm as
Notion's; its checked face is darker than either product by the owner's neutral rule.
2026-09-28 (batch 14): control and label centre on each other at every size (16 / 16 / 20
control, 14/20 label). Against Notion's and Figma's 16px checkboxes on file. Found: since small
controls moved to 14/20, sm differs from md only by its 4px label gap (was also 12/16 text);
settled 2026-09-28: sm removed. No product checkbox hover could be reached (the owner's board has none).
Unverified: dark theme, hover and focus in a product.

## Verification

Area tiles are being re-captured after the second pass (`area--*`); the rest-edge value
above is from `area--size-medium` (edge rgb(212)). Build and test results are in the
[cohesion audit](../research/cohesion-audit.md#verification).

## Motion and interaction, 2026-10-07

Contract: [`docs/MOTION.md`](../MOTION.md). Checkbox and Radio share `choice.css`.

| Interaction | Before | After |
|---|---|---|
| hover (edge or checked fill) | `--area-transition`: colours over `fast` ease-out, both ways | lands at once (`:hover` 0s under `hover: hover`), fades out over `fast` ease-out |
| press | colours ease over `fast` | at once (`:active` 0s) |
| checking by hand | fill and edge ease over `fast` | at once: a pointer or Space press is `:active`, an arrow key moves a focus-visible radio (`:is(:active, :focus-visible)` 0s); the option given up, or a change from script, fades over `fast` ease-out |
| mark enter / leave | `transform: scale(0 → 1)`, `fast`, `ease-spring` (overshoot) | `scale` 0.6 → 1 + `opacity` 0 → 1, `fast` `ease-out`, both ways (MOTION.md small-mark recipe); rests at `scale: 1` |
| card edge (chosen, hover) | `--area-transition` both ways | same rule as the control: at once on hover, press or keyboard focus, `fast` fade out |
| focus-visible | outline, not transitioned | unchanged: rings never fade |
| disabled | none | none |
| reduced motion | tokens zeroed on `:root` only | tokens zeroed wherever motion is set (`emit/css.ts`); no literal durations or keyframes here |

**Crispness.** The mark used to be a 16-unit drawing masked at 75% of the 14px padding box: a
10.5px mask at a 1.75px offset, so the check's stroke was 1.15px and the indeterminate dash
(1.15px centred on y = 8) fell across two rows at 57% at 1x. The mark now covers the control's
border box (`inset: -1px`) and its mask is drawn 1:1 on that box's pixel grid, one drawing per
size (`--_check` / `--_dash` on `.area-checkbox--md` and `--lg`):

| Mark | md (16) | lg (20) | Basis |
|---|---|---|---|
| check | `M5 8.5 l2 2 4-5`, 1.5 stroke, round caps; geometry centred on (8, 8) | `M6.5 10.5 l2.5 2.5 4.5-6`, 1.5 stroke; centred on (10, 10) | Figma's 16px inspector check: 1.5px stroke, 6.5 × 6 path (`figma--checkbox-checked`); 1.5 is 3 device px at 2x. Was 1.15 at md, 1.48 at lg |
| dash | `M6 8h4`, 2 stroke: rows 7–8 solid, ink 5–11 | `M7 10h6`, 2 stroke: rows 9–10, ink 6–14 | An even bar in an even box centres on whole pixels at 1x and 2x (MOTION.md "Crispness" 5); was ink ≈ 6.7 × 1.15 |

Rasterised in Chromium (OffscreenCanvas, 2026-10-07): the md dash is two fully opaque rows at 1x
and four at 2x with only the round caps antialiased; the check's ink spans columns 4–11 and
rows 5–10, centred on the box.

**Verified** (`/checkbox.html`, Chromium, DPR 2): every mark's `::after` computes `inset: -1px`;
unchecked marks rest at `opacity: 0; scale: 0.6`, checked and indeterminate at `1 / 1`;
transitions read `scale 0.1s, opacity 0.1s cubic-bezier(0.16, 1, 0.3, 1)`; controls are 16 and
20px squares. A programmatic check starts colour transitions at 100ms and the mark's two at
100ms ease-out. Not verified by eye: the background tab does not repaint, so no screenshot of
the new mark was taken, and hover / press timing was read from the rules, not from a pointer.
Control positions on the docs page are fractional (x ≈ .28) from the specimen frame's centring;
Chromium snaps box edges and masks to device pixels, so the marks stay on the grid.

**Open questions.**
1. The dash is 2px where the check is 1.5px: the only crisp, centred bar in a 16 box at 1x is
   even. Recommendation: keep; the alternative is a 1px dash (crisp at 2x only) or a 1.5px dash
   (soft at both).
2. The check reads a little heavier than before (1.15 → 1.5 at md). Recommendation: keep
   Figma's 1.5; if it reads heavy beside 14px labels, 1px is the whole-pixel step down.

## Review note, 2026-10-21

- **What changed:** as Radio: a chosen card's edge is 2px vibrant blue, drawn inside (was 1px, darkened).
- **Why:** your picks on the state page (2026-10-21), now the defaults of the new state settings (Inspector: Stroke, Shadow, Fill).

## Feedback log

- 2026-10-30 · owner: "are these option rows supposed to be pill shaped?" (Stroke groups, Option rows and cards, at corner 12) → no: a row or list `card` or `soft` option is a one-line bar, so its corner is the height ladder's for its one-line height (`--_card-line`: inset and edge twice plus the control's box, since the label is trimmed to its cap), capped at `radius-container`, half the line at Pill: 34 → 10 at corner 10, 12 at 12, 14 at 14, 17 at Pill; 30 (compact) → 8, 10, 12, 15. It took `radius-container` (16 at 10, 20 at 12), a full pill on a 34 row. Tile, preview, media and media-row keep `radius-container` (their pictures' mats are computed from it). DESIGN_SYSTEM.md Radius, "Option rows are bars"; cohesion test.

- 2026-10-26 · owner: "is this selected style correct or should it be a different stroke style?" and "the gaps horizontally between the text and components doesnt look right or balanced" → a chosen soft option draws the card's selected edge and tint (`stroke-selected` at `selected-width`, `selected-tint`) on its rest fill, so soft and card follow the Selected stroke and Selected tint settings as one rule (was one fill step darker, bg-component-active); in a card or soft list row the text follows the control at the row gap (`gap-row`, 12, compact 8; was the label gap, 6), equal to the card's inset before the control.

- 2026-10-25 · owner (Notion Calendar's settings options, a proposal card's options) → soft, list and meta; the
  control keeps its first-line rule (a 2px nudge was tried and removed: it put the control under the trimmed title's
  centre). Setup's welcome choice and its answered questions use them.

- 2026-10-21 · owner, the Theme setup's choices: "i want to separate the choices from the visual ... they should be
  consistent, cohesive, simple visuals that convey the choice well ... research and look into choice card ui, maybe the
  cards can have centered text" and an Appearance picker reference (soft grey cards, a centred window, the label under
  it, the chosen card ringed) → `layout="preview"` (Radix RadioCards, macOS Appearance, Untitled UI's theme cards): the
  card a soft `bg-subtle` ground with no edge at rest, the visual a frame at `--area-choice-ratio` (4 / 3), the label
  centred, the control hidden (the card is the indicator; keyboard and name stay native), the chosen card's selected
  stroke; a group lays previews in equal columns of `--area-choice-min` (104). choice.css, manifest, a gallery tile.

- 2026-09-28 · owner approved batch 14 → Complete.

- 2026-09-28 · owner: "the selected card stroke for radio and checkbox should just be darker not
  thicker than rest" → the chosen card keeps the 1px border and takes the checked colour; the
  1px inset ring that made it 2px is removed (Checkbox and Radio share `choice.css`).

- 2026-09-28 · owner: "look into checkbox card, maybe these layouts are better?" (three
  screenshots: a tile grid with the check in the corner; a plan list and a registration list
  with the control at the top end; chosen cards outlined 2px) → card rebuilt for Checkbox and,
  as the references are radio lists, added to Radio: control moved to the end (DOM order kept),
  12 to the content with the border counted once (shadcn 11), 1px `edge-control` at rest (was
  `border-decorative` #f3; shadcn ≈ #e3), hover `edge-control-hover`, chosen = 2px edge in the
  checked colour (border + 1px inset ring, neutral by default, accent by tone), focus ring on the
  card; `layout="tile"` stacks a 20px visual 16 above the label with the control in the corner
  and lays cards out in a grid (144 minimum columns); rows in a group stretch, 8 apart. Not
  adopted: tinting the label or the fill (foreground stays fixed; two of three references keep
  the fill white). Evidence: `shadcn--choice-card-radio-{0,1}` (ui.shadcn.com Field, Choice Card).

- 2026-09-28 · owner: "do whatever you think would be best, maybe dropping small?" → `size`
  is md (16) and lg (20); sm removed from the manifest, CSS, demos and docs, since with 14/20
  small-control text it differed from md only by a 4px gap. Notion and Figma ship one 16px size.

- 2026-09-26 · neutral-by-default sweep → `tone` axis, neutral checked face, accent
  override → `area--tone-accent`, `area--selected`.
- 2026-09-26 · cohesion audit → one glyph ladder 16 / 16 / 20 (was 16 at every tier) →
  `area--size-large` (20 × 20).
- 2026-09-26 · second pass (Notion, Figma; owner: decide all open items) → rest edge
  `edge-control` #e2e2e2 → `edge-control-hover` #d4d4d4, hover to `border-hover` #b4b4b4;
  radius gap recorded as open → `notion--checkbox--rest--light`,
  `notion--checkbox-checked--rest--light`, `figma--checkbox-checked--rest--light`,
  `area--size-medium`.
- 2026-09-27 · third pass → open question settled, value kept: radius stays `radius-small`;
  Layout / horizontal group tile added → [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open).
- 2026-09-27 · owner flagged the invalid group → a checked option in an invalid group takes the danger fill, as a single invalid Checkbox does (`choice.css`); the group now reads as one error state → headless Chromium.
- 2026-09-30 · audit S5 (owner) → no Checkbox change; the #d4 glyph edge is now shared with the Slider thumb edge, and Switch's off track is #e2 (the peer row said #d4) → choice.css:48, slider.css:34.
- 2026-09-30 · audit S14 (owner) → the label gap is 6 at md and lg (was 8), from the density tokens (choice.css:9, :404, :410; density.ts:81-82); Radio and the choice labels follow.
- 2026-09-30 · audit S17 (API vocabulary, slice 1) → `onCheckedChange(checked, event)` added, as Switch; called after native `onChange` unless it calls `preventDefault` → forms.tsx:121.
- 2026-09-30 · audit C-20 (owner pick A) → the choice card keeps its own geometry (12 corner, 12 inset, #e2 edge), distinct from Card (24 corner, 16 inset, #ee edge + halo); recorded under Peers, no change → choice.css:99-110, surface.css:33-90.
- 2026-10-01 · compact pass round 5 → the 24px activation lane stays at compact (WCAG 2.5.8); type steps to 12/16, the 16px glyph stays. docs/research/compact-pass-2026-10-01.md.
- 2026-10-02 · compact pass round 9 → CheckboxGroup options read `ui-cluster` (8, compact 6) and `ui-stack` (6 / 4) as RadioGroup does; horizontal groups 16 → 12; the choice card inset 12 → 8 and the tile's icon gap 16 → 12 at compact (choice.css). Default unchanged. docs/research/compact-pass-2026-10-01.md (round 9).
- 2026-10-03 · radius audit D1 (owner) → the container role is 12 at compact too (was 8; Figma 13, Cursor 12-14), so this family's surface is 12 at both densities; rows concentric with a floating surface follow (compact 24 rows r8). `docs/research/radius-audit-2026-10-03.md`.
- 2026-10-03 · roundness → the box corner is a quarter of the box plus the roundness shift (16: 2 / 3 / 4 / 5 / 6), never past the small role (`choice.css:61`). `docs/research/radius-audit-2026-10-03.md`, "Roundness".
- 2026-10-03 · all even (owner) → the box corner is a quarter of the box rounded down to 2px: 16 and 20 → 4 (`choice.css:61`).
- 2026-10-03 · one corner setting (owner: one radius setting, Sharp and Pill as ends; "every control is a pill") → the box's own corner, a quarter of it at the default (unchanged), capped at 7/16 of the side so Pill leaves a rounded square (`choice.css`). `docs/research/radius-audit-2026-10-03.md`, "One corner setting".
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → mark redrawn 1:1 on the 16 / 20 grid (check 1.5 stroke, dash 2px on whole rows); tick `scale` 0.6 → 1 + opacity on `fast` ease-out (was scale 0 on the spring); hover, press and keyboard checks land at once and fade out over `fast` (`choice.css`; "Motion and interaction, 2026-10-07").
- 2026-10-12 · owner, 2026-10-12: "go with your recommendations" (consistency pass) → the unchecked hover edge reads `edge-control-strong` (O5: one role for a literal written in several families; same paint). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · owner: type size and density as separate settings; every component sized from the text → the box reads `--area-mark-box`, 4 inside the UI line: 14 at type 12–13, 16 at 14, 18 at 15, 20 at 16 (`choice.css`; was 16 at every size). `docs/research/ui-size-scale-2026-10-12.md`.
- 2026-10-14 · all-axis audit → the box now follows the type size: `.area-checkbox--md` set a fixed 16 and overrode the 2026-10-12 base rule, so it stayed 16 at every type. md reads `--area-mark-box`, lg four larger (20 at type 14, as before); the check and dash drawings are no longer scaled with the box but drawn 1:1 and centred (`--_grid` 16 / 20), whole pixels in every even box → choice.css.
- 2026-10-21 · owner's picks on the state page (https://claude.ai/artifact/3uKMHRhpWnPqNA6pK4WfD9) and "capture some of these options as options for the design system customization … keep my current selections as the default" → as Radio: a chosen card's edge is `selected-width` (2) in the indicator rung, superseding 2026-09-28's "darker, not thicker". choice.css.
- 2026-11-14 · plan B7.10 (S22) → read-only keeps every state's paint: a chosen card keeps its selected edge and tint (was dropped to the rest edge, the 2026-10-26 "plain answers" call, now superseded), the box keeps its checked fill; only hover, press and the give go, and the box hover rules exclude read-only.  Why: docs/research/system-evaluation-2026-11-11 (README §5, phase2/disabled.md); the owner took every recommendation on 2026-11-11.

## Spacing audit (2026-10-17)

Group rhythm: a group's description and validation sit `ui-stack` (6, compact 4) from what's above, Field's label-control-message gap; validation was 12 and the description a fixed 6. Measured in `docs/research/spacing-2026-10-17/` (Before / After: https://claude.ai/artifact/JtDZ9LNfutFyfdkGUvQzL2).

## Review note, 2026-10-22 (round 68)

- **What changed:** a group's description sits 2 under its legend (was 6), exactly as a choice's own description sits under its title, and the options now start 12 below that text (was 6), one step more than the 8 between options (Compact: 8, was 4).
- **Why:** the gap and text pass across every family (your note: one intentional logic for the gaps between labels, titles and their copy). A title and the line under it now join with no gap everywhere, the rule you set on Card (Figma and Notion 11.5). Before, the same pair sat 10.5 to 20 apart depending on the family. DESIGN_SYSTEM.md, "Text pairs". Your follow-up: the description sat closer to the first option (6) than the options sit to each other (8), so the text read as a label for the first option only. Text that introduces a set now stands one step further from it than the items are apart. Radio's group changes the same way.

## Review note, 2026-10-22 (round 69)

- **What changed:** Selection now defaults to the accent, so this family's checked, on, selected, current and filled
  parts are the accent blue instead of near-black (#282828). Nothing else changed. A theme set to Selection Neutral
  looks exactly as before; the "Selection / neutral" tile shows it.
- **Why:** your pick of option B: one setting colours everything selected, so a selected card's edge and the mark
  inside it always match (docs/research/selection-colour-2026-10-22). With an accent chosen, most of the system was
  blue already; buttons follow Action, which stays neutral.

## Review note, 2026-10-25

- **What changed:** Checkbox has filled option rows: `variant="soft"` paints the option as a soft fill with no edge,
  the chosen one filled darker; `layout="list"` puts the control first; `meta` adds a short value at the end ("14
  questions · 3 min"), centred on the label's first line with the control. Soft options in a group sit 4 apart.
- **Why:** you asked for filled option rows like Notion Calendar's settings and the proposal card's choices, for
  Setup's text questions and answers.

## Review note, 2026-10-26

- **What changed:**
  - A chosen soft row draws the selection edge, as the bordered card does, instead of going one shade darker. In list
    rows the text sits 12 after the control, the same as the space before it.
  - Two new layouts for a picture with its row (control, name, meta): `media` puts the picture above the row (tiles
    "Layout / media"), `media-row` puts it at the start of a full-width row (tile "Layout / media row").
  - Preview and media pictures sit in an 8px mat of the card's fill, their corners the card's less the mat (4 at Soft);
    a preview's label now sits at the card's inset under its picture (was 8).
  - In media cards the control, the name and meta share one centre. Any picture ratio works; a photo or video is
    cropped to fill its frame.
- **Why:** you asked whether the selected style should be a stroke, and the gap between the control and the text
  looked unbalanced (12 before the control, 6 after it). For Setup's picture answers you asked for cards consistent
  with the text answers, the picture "directly on the card not cropped in a frame, or if there is a frame the corners
  should be rounded", then for all three inset options (a third, a half, a row) and the text and radio alignment
  fixed. At the old 12 inset a matching corner came to 2px, which read as a crop; run to the card's edge, a white
  picture merged with the white page; the mat avoids both without a line.
- **Round 72 and 73 notes (owner):** equal padding round the illustrations, then smaller with a little padding, then
  no frame, then "the padding/spacing/alignment and scale of the visual doesnt really make alot of sense ... can you
  rethink them?" The rule now has two kinds of picture:
  - A picture with its own ground (Setup's screens, a photo) fills the picture slot, 8px inside the card's edge, its
    corners the card's less the 8. The 8 leaves 6 clear inside the 2px selected stroke, which is drawn inside so a
    chosen card keeps its size (owner, round 73; was 4, which left 2).
  - An illustration with no ground (the gallery's window, a component) has no frame: it sits at the card's own inset
    on its outer sides (12, compact 8), the label or row follows it at that same inset, and its width is what the card
    leaves. Every gap round it is the card's inset; nothing is scaled by eye.
  For now the gallery's picture tiles show an image placeholder (owner: "just use an image placeholder for now to
  better asses the visuals"): Card media's flat fill with an image glyph, two steps from the soft card's fill (neutral
  150 in light, 800 in dark), filling the slot as a photo would. Radio and Checkbox share every rule.

## Review note, 2026-11-06 (balance pass; owner: "Keep it")

- **What changed:** a description joins its label as the next line: the 12/16 line sits 7.7 under the 13/18 label's
  baseline, its own line gap (7.4). It sat 2 below (9.7), 2.3 off its own line. A group's legend and its description
  join the same way.
- **Why:** the owner's balance pass ("no spacing logic between the title and the text … make sure all of this is
  intentional"): a gap near a line's own spacing but not on it reads as no decision. File tile's meta already joined at
  7.7. DESIGN_SYSTEM.md, "Text pairs"; `docs/research/title-balance-2026-11-06`.

### 2026-11-07 · Read-only; Checkbox group's value and name (components audit O2, O5)

- **What changed:** Checkbox and CheckboxGroup take `readOnly`: the click is cancelled, `aria-readonly` on the box, `data-read-only` on the row, Radio group's read-only paint. CheckboxGroup takes `value` / `defaultValue` / `onValueChange(string[], event)` and `name`; each Checkbox is read by its `value`, its own `checked` still wins, and a form reset returns an uncontrolled group to its first values.
- **Why:** A native checkbox ignores `readonly` (forms.tsx:118-139); Radio group had a value model and a name (forms.tsx:249-254, 284-292), Checkbox group neither. From the components audit's internal peer comparison (`docs/research/components-audit-2026-11-07/internal.md`); the owner took every recommendation ("Take all recs", 2026-11-07).
- **Verdict:** awaiting the owner.

## Review note, 2026-11-07 (thumbnail)

Owner, Settings › Appearance's Mode (two references: an Appearance page's interface theme pictures and a Settings
window's Theme cards): "can you also move the text outside the container and left align it?" Built as the `thumbnail`
layout (not a change to `preview`, whose centred name inside a soft card the gallery and Setup still use):

- The picture is the card: its frame takes a preview picture's corner (the surface corner less the 8 mat, 12 at type
  13; the surface corner itself, 20, cut into a small window's corner controls), the card's rest edge and hover edge,
  and when chosen the selected stroke at the Selected stroke width, all drawn inside over the picture (`::after`), so a
  choice never moves it. The frame is a recessed ground (layers.css), as a preview card is.
- The name sits 8 under the picture at the start (the references' 8–10), in the label's own type. No ground, edge or
  tint on the option itself, under the pointer or chosen; the focus ring goes round the picture.
- No control drawn; the native input stays for the keyboard and the accessible name. Groups lay thumbnails out as
  preview cards (`--area-choice-min`, `--area-choice-ratio`).

Framed (owner 2026-11-07, "some margins/padding around it in the card, like a frame"): a drawn picture sits in a 12 mat (the card inset) of the frame's ground, the frame at the container corner, the picture concentric inside it with the options' edge; a photo or video still fills the frame.
- 2026-11-11 · system evaluation A1.1, A11.1 · card and soft options: tile row gap and horizontal options 16 apart (was 14 at the default), the list card's control-to-text gap and the legend's gap `gap-row` 12 (was 10); Compact unchanged; a card's height rounds up to a whole pixel (calc-size), so stacked cards land on the grid (was 48.61).

## Review note, 2026-11-11 (type rules, plan A9)

- **What changed:** an option's description joins its title at the title's size in the muted ink (13/18 at md), and a group's description joins its legend the same way; a group's validation stays `text-sm`, set apart (plan A9.3, owner 2026-11-11). Rows with descriptions grow 2 per line. The label box that holds only a description no longer drops to `text-xs`.
- **Why:** the system evaluation's type rules (docs/research/system-evaluation-2026-11-11, section 5, A9), owner-approved
  2026-11-11; the rules are in DESIGN_SYSTEM.md ("Ink and weight", "Size and shape", "Text pairs") and the type skill.

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** Checked, the box is the ring's own colour at the shipped Selection: its ring stands off by `focus-gap` (A6.1). The control owns the shared hit target (::before, 24 tall, 24 across, 44 across under a coarse pointer, A11.2): at Compact the 14 box sat at the row's top and missed 24 above and to the start.
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

## Shared parts (plan B2), 2026-11-13

- **Label-less (B2.5, VC11).** A Checkbox with no label (`:has(> input:only-child)`) drops its 24 lane: the control's out-of-flow hit area keeps the 24 target, and a row holding it keeps its height.

### 2026-11-13 · One frame prop (system plan, Phase 2, B1.1)

- `variant="card"` became `variant="surface"`, the one frame prop (class `--surface`); `card` stays as a deprecated alias. No visual change.

## Sizes beside Checkbox, Radio and Switch (plan B8.1), 2026-11-14

The three choices share one box ladder (`mark-box`, then 4 and 8 more: 14 / 18 / 22 at type 13), matched by what the
hand marks: a Switch's thumb is a Checkbox's and a Radio's box at the same size name (md 14, lg 18), its track the thumb
plus its 2 inset round it. So Checkbox and Radio offer md and lg, and Switch sm, md and lg: Switch's sm is a 14 track
(a 10 thumb) for a dense row; the choices' sm was removed on 2026-09-28, when it differed from md only by its label gap.
In a dense row, a Checkbox md and a Switch sm stand one height (14). No size is added (COMPONENTS.md, Boundaries).

## Option rows and the frame recipe (plan B1.1 hand-over), 2026-11-14

A `surface` or `soft` option row keeps its own corner, the height ladder's corner on its one-line height capped at the
container (`--_card-corner`, choice.css), not the frame recipe's *card* role (six tenths of the text inset). The owner's
rule (DESIGN_SYSTEM.md, Radius, "Option rows are bars", 2026-10-30): a one-line option is a bar, reaching a pill only at
Pill, as every control of its height; the card role would round a row by its inset instead of its height. Tile, preview
and media options keep the container corner, the recipe's *block* value.

### 2026-11-14 · Shared parts, leftovers (system plan, Phase 2, wave 3)

- A choice's meta stands `gap-row` after its label (8 / 12 / 16); picture-to-name, card grids and surface options are `ui-cluster` apart (6 / 8 / 10). Values at type 13 Compact / Default / Comfortable; unchanged at the default.
- Why: docs/research/system-evaluation-2026-11-11 (plan B6.1, B6.5, B8.2, B2.2; README §5, phase2/leftovers.md); the owner took every recommendation on 2026-11-11. Fix the rule, not the instance.
- Verdict: awaiting the owner.

## State paint (plan B7.2, B7.3), 2026-11-14

- Soft rows press to `bg-component-pressed`, the checked row included.

## Settings pass, 2026-11-21 (step C: icon weight and size tiers)

From docs/research/system-status-2026-11-18 (section 3, step C1–C2). At the shipped defaults (type 13, density 32) nothing moves: every box, mask and stroke measured the same before and after, and 2x screenshots of every part are pixel-identical in light and dark.

### Icon weight

The check is a mask, so its line can't read `--area-weight-icon`: `--_check` (md and lg) is restated under
`@container style(--area-type-base: N)` at types 12, 14, 15 and 16, its 1.5 line times the weight's ratio to type 13's,
as a Glyph drawn at a fixed size (the drawing is 1:1 on its 16 / 20 grid): 1.384 / 1.5 / 1.615 / 1.730 / 1.846 at types
12-16. The dash stays a 2px bar at every type: it is centred on whole pixels, and the ratio (1.85 to 2.46) rounds to 2
at each step (`icon-weight.test.mjs` lists it with that reason). The grids (16 / 20) and Radio's dot (6 / 8) are marked
"at every type": drawn 1:1, so they stay on whole pixels while the box follows the type (14 to 24).

- **Open (owner):** at type 16 the md box is 20 and the check still the 16 drawing; stepping to the 20 drawing there is a
  separate choice.

## Review note, 2026-11-21

- **What changed:** the check's line now follows the type size's icon weight; the dash keeps its crisp 2px bar.
- **Why:** a fixed line read heavier than the icons beside it at type 12 and lighter at type 16.

- 2026-12-22 · SF-67 (D-70) → at Edge contrast 0 the empty control keeps half its edge (#f0f0f0 on white, #171717 in dark);
  it vanished. From the default up nothing changes.

### 2026-12-22 · Rows, names and one line (SF-34, D-30)

- In a vertical group a described option stands `ui-cluster` (8, compact 6) further from the next, so its description reads with its own title. (Replaced 2026-12-23, below.)
- An option with a description is named by its title (and its meta) and described by the description; the description was read twice.
- A one-line option's box and label are centred in its 24 target; they were at its top. A wrapped label starts where it did.

### 2026-12-22 · Whole-pixel heights (SF-36)

- A frame as tall as its content rounds up to a whole pixel, so what follows it stays on the grid. A set height and a stretched row win.

### 2026-12-22 · Forced colours, one pass (SF-24)

- What stands on the system selection is HighlightText; colour that is the content keeps its paint with a CanvasText edge; a frame or line drawn as a fill comes back at one width; disabled is GrayText at full strength; invalid is a dashed CanvasText edge. The rules: docs/CONTRAST.md, "State and forced colors".

### 2026-12-23 · One form value and one reset (SF-45)

- What the form gets is `FormValue` and a reset is `useFormReset` (form-value.tsx), the only hidden input and the only reset listener in the package: a disabled control submits nothing, `form` reaches the value and the reset both, and a prevented reset changes nothing.

### 2026-12-23 · The group's form reaches its inputs (SF-45)

- A group given `form` hands it to its inputs, which a fieldset does not do on its own.

### 2026-12-23 · One lane for every option (review of Phase 2, PR-04)

- Plain, wrapped and described options keep the same lane above the first line and below the last: half of what the box leaves of 24. A one-line option is 24; each further line adds its own height. So options in a group start on one line and stand one gap apart, whatever they say.
- Only a one-line option was centred in its 24 (SF-34), so a plain option began 5 below a described one, and the gaps in a mixed group were 10 and 15.6.
- A Panel row, which centres a checkbox itself, clears both of the label's margins.
- This replaces D-30's extra 8 below a described option and keeps its purpose: the gap to the next title is now wider than that rule made it (32 between baselines at type 13, from 27.6), for every option. Cards are unchanged. Measured by `tests/behaviour/suites/choice-lines.test.mjs`.

### 2026-12-23 · Invalid under the pointer (SW-05)

- An invalid box keeps the error edge on hover and only its fill answers; the edge dropped to a lighter red (1.99:1).

### 2026-12-23 · One equal gap between options (owner, D-30 superseded)

- Owner, 2026-12-23: "keep the equal gap". Options stand one gap apart whether or not they have a description; D-30's extra 8 after a
  described option is not built.

### 2026-12-27 · Long words, a soft thumbnail's answer, and forced colors (C5A-06, C5A-08, C5A-17, C5A-21)

- A title, a description, a group's label and its message break inside a word when they must. In 200 a long word ran 130 past a plain option and up to 212 past a card.
- `soft` with `thumbnail` answers the pointer: its frame takes `edge-control-hover`, as `surface` does, and the card gives by Feedback's wide scale under a press. Its hover edge was its rest edge, so nothing moved.
- `media` and `media-row` with no `meta` have no column for it. Its gap stood between the words and the inset, so the end side was 12 wider than the start.
- In forced colors a chosen `preview` card's edge takes the selected width; it differed from the others by hue alone.
- Needs the owner: an unchosen `surface` preview card has no fill or edge of its own in dark (C5A-05).

### 2026-12-28 · A surface preview card shows in dark (C5A-05; owner took the recommendation)

- An unchosen `surface` card in the `preview` layout takes `bg-component` in dark, as `soft`: 1.000:1 → 1.147:1 against the page. Light is unchanged (`bg-subtle`, 1.071:1).

### 2026-12-28 · No press beyond hover while unchecked: kept (C5A-25, D-72)

- An unchecked Checkbox hovers and then shows no further step while it is held. Kept as is (owner took the recommendation): the mark that follows the press at once is the answer, as D-72 kept checked boxes. A card or row around it still answers the press.

### 2026-12-30 · One ring on a card (C7A-01)

- A `soft` card in `list`, `media` and `media-row` drew its own ring and the box's inside it. Every card, whatever its variant and layout, draws one: on the card, or on a thumbnail's picture. The rule named `surface` only; in forced colors a second rule put the box's ring back on every card. Held by the behaviour suite `choice-cards`.

### 2026-12-30 · A media row's words start at its inset (C7A-02)

- `media-row` kept the grid's 12 gap between the three rows that center its words, so words taller than the picture stood 12 further from the card's edges: with a three-line description in 240, 110 → 86 tall at md and 112 → 88 at lg. A row whose picture is the taller is unchanged (73).

### 2026-12-30 · A chosen soft card in forced colors (C7A-08)

- Its edge is the system highlight, as `surface`: the chosen edge is a shadow, which forced colors drop, so only the box told it apart.

### 2026-12-30 · Gallery tiles (fields/F-28, C7A-12)

- Added: card and soft (list) at lg.

### 2026-12-30 · A preview card that is not chosen steps from its ground (C7A-05; owner took the recommendation)

- An unchosen `surface` card in the `preview` layout is filled as the soft card is, with the control fill of the ground under it, and still has no edge. On the gallery's well it had the well's own gray, 1.00:1.
- On a gray ground: 0.976 → 0.952 in light, 0.20 → 0.24 in dark. On the page it keeps the fill it had (0.976, 0.20). A chosen card is unchanged.
- Held by the behaviour `choice-cards` suite, five grounds, light and dark.

### 2026-12-30 · A form reset returns to the latest default (C7C-11; owner took the recommendation)

- A reset put back the group's `defaultValue` the control mounted with. It puts back the one the page passes now, as the browser's own fields do, so a form that saves and passes the saved values as defaults resets to them. A held value still wins, and a canceled reset leaves it. Held by the behaviour `later-default` and `react18-later-default` suites.
- A value the page holds was lost too: the browser's reset put its own mark back to the first render's, under a page that still held another. It stays.
