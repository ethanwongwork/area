# Segmented spec

**Captures:** `docs/research/captures/segmented/` (Area tiles, `figma--panel-tabs`, `figma--view-toggle`), `baseline/chatgpt--segmented--*`, `toolbar/figma--bottom-toolbar` (mode switch), `tabs/figma--*` and `tabs/notion--view-tab*` (comparisons)
**Peers:** Tabs (views, underline; same ink pair), Chip (long sets), Button (labels on fills), AlignmentPicker (track with translucent hover), Toolbar / Button group

## Owner decisions

- Before 2026-09-24 (moved from [prior decisions](PRIOR_DECISIONS.md)): Segmented iconOnly
  keeps option labels accessible while using square inner buttons.
- 2026-09-26: **Neutral by default, accent by override** (DESIGN_SYSTEM.md). The selected
  option is a neutral raised surface; Segmented has no accent tone.
- 2026-09-26 (second pass): decide every open item with the most calculated option
  consistent with the system. For Segmented: unselected options take the muted ink, as
  ChatGPT and Figma do, fixed on hover (audit decisions 2 and 16); the dark translucent
  hover is solved against the dark page (decision 1).

## Job and boundaries

Segmented picks one value from a small set laid out in one track and marks it with a raised
fill. Views are Tabs (underline); a set too long for one track is Chip; independent
commands are Toolbar or Button group.

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| size | sm 28, md 32 (default), lg 40; in a Toolbar with no `size`, the toolbar's (`ToolbarSize` context) | Outer height is the control tier (`segmented.css:18-23, 160-162`) | ChatGPT 36; Figma 32 (toolbar mode switch), 24 (view toggle) |
| layout | `fullWidth` | Align with a field's edge on a panel row; equal grid columns, so the control's natural width is its longest option times the count (`segmented.css`, full width) | ChatGPT options share the width equally (112 + 112) |
| composition | text, icon + text, `iconOnly` (each option in a Tooltip, owner 2026-10-12) | Inspector alignment choices | Figma view toggle and toolbar mode switch (icon only) |
| state | selected, disabled option; group `disabled` | — | Gallery `disabled` |

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| chatgpt | target product | Chat / Work control, rest and with the pointer over the unselected option | owner's session, 2026-09-26 | evidence only | `baseline/chatgpt--segmented--{rest,hover}--light` |
| figma | target product (primary for inspector controls) | Icon view toggle (two radios on a track); editor toolbar mode switch (four radios); inspector panel tabs (trackless, two options) | figma.com file browser and editor, light, read-only, 2026-09-26 | evidence only | `figma--view-toggle--rest--light`, `toolbar/figma--bottom-toolbar--rest--light`, `figma--panel-tabs--rest--light`, `tabs/figma--panel-tab--{rest,hover}--light` |
| figma | target product | Paint-type radios: 24px icon cells, 4px apart, no track | earlier ColorPicker pass | evidence only | `color-picker/figma--paint-type-row--rest--light` |
| notion | target product | Database view tabs: pill options, selected by a 5% warm fill, one weight | app.notion.com, owner's workspace (database views), 2026-09-26 | evidence only | `tabs/notion--view-tab--rest--light`, `tabs/notion--view-tab-selected--rest--light` |
| uui | design system | No segmented control; button tabs with a bordered track are nearest | [reference](../research/untitled-ui-reference.md) | MIT | none |
| area | this system | Gallery tiles, re-taken after the second pass | localhost gallery | — | `segmented/area--*` (8) |

Notion has no segmented track in the captured surfaces (page menu, Share popover, board,
table); its view tabs are the nearest set and belong to Tabs.

## Anatomy

```
chatgpt  div grid 224×36, radius 9999
  track  span inset 1px, rgba(13,13,13,.03)
  thumb  span white, 0 1px 6px 5%, 121×37 (overhangs 0.5px)
  option button 112×36, 14/20 500; unselected rgb(93)
figma    fieldset 48×24 (view toggle): track rgb(245), radius 5, no inset
  option span 24×24, radius 5; selected white + inset 1px rgb(230); glyph 12px, unselected 50% black
figma    fieldset 122×32 (toolbar mode): rgb(245), radius 5, 2px padding, 2px gap
  option div 28×28, radius 3; selected white, 0 0 0.5px 30% + 0 1px 3px 15%
area     div.area-segmented[role=radiogroup]  owns: tier height, 2px inset, track fill, 1px inset outline ring, radius
  item   button.area-segmented__item[role=radio]  owns: item height (tier − 4), 1px border, radius, fill, lift
    icon  span 16px square
    label span (area-sr-only when iconOnly)
```

Inset equation: item 28 = 32 − 2 × 2 inset; item padding (28 − 9.94 cap) / 2 − 1 border =
8.03 (`inset.css:43`); label starts 2 + 1 + 8.03 = 11.03 from the track edge (captured
11.02). Track corner `--_track-corner` (the one track recipe, `segmented.css` "One track", shared with soft
Toggle group) = min(the tier's control radius, height × radius factor), 8 at md; per tier 6 sm, 8 md, 10 lg; a pill
(`radius-full`, one value) when `data-area-pills` lists `segmented` (`--area-pill-segmented`). Thumb corner = track
corner − 2 inset, never under `radius-floor` 4: 6 at md (4 sm, 8 lg). Figma's mode
switch is the same construction at radius 5 / 3.

## Measurements

`node scripts/capture-compare.mjs --slots shell` plus item nodes:

| slot · property | area · size-medium | area · icon-only | chatgpt · segmented | figma · view-toggle | figma · toolbar mode switch | figma · panel-tabs |
|---|---|---|---|---|---|---|
| **shell** size | 95.57 × 32 | 92 × 32 | 224 × 36 | 48 × 24 | 122 × 32 | 125.77 × 24 |
| **shell** padding / gap | 2 / 2 | 2 / 2 | 0 / 0 | 0 / 0 | 2 / 2 | 0 / 4 |
| **shell** radius | 10px | 10px | 9999px | 5px (track) | 5px | — (no track) |
| **shell** background | rgb(247, 247, 247) + inset 1px rgb(243, 243, 243) | same | rgba(13, 13, 13, 0.03) | rgb(245, 245, 245) | rgb(245, 245, 245) | — |
| item · size / radius | 44.73 × 28 / 8px | 28 × 28 / 8px | 112 × 36 / pill | 24 × 24 / 5px | 28 × 28 / 3px | 53.02 × 24 / 5px |
| item · font | 14px/20px 500 | — | 14px/20px 500 | — | — | 11px/16px 550 selected, 450 unselected |
| item · selected | white, 1px #e2e2e2, `shadow-1` | same | white thumb, 0 1px 6px 5% | white, inset 1px rgb(230) | white, 0 0 0.5px 30%, 0 1px 3px 15% | rgb(245) fill |
| item · unselected ink | rgb(102, 102, 102) | rgb(102, 102, 102) | rgb(93, 93, 93) | 50% black glyph | not recorded | rgba(0, 0, 0, 0.5) |

`area--size-small` 82.78 × 28 (12/16 500), `area--size-large` 111.57 × 40. Figma's panel tabs
keep a hidden 550 copy of each label (`opacity 0`) so the width does not change on selection.
Area's radii above are from before audit S4 (track 10, item 8 at md); the current values are
track 8, item 6 at md.
In `chatgpt--segmented--hover` the hovered unselected option records no ink of its own and
inherits rgb(13, 13, 13): ChatGPT darkens the label under the pointer. Figma's hovered panel
tab keeps its 50% ink and gains an rgb(245) plate (`tabs/figma--panel-tab--hover`).

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| item · weight | 500 for every option (`segmented.css:80-82, 111-113`) | ChatGPT and Notion view tabs keep one 500 weight; weight policy (labels on fills) | Figma switches 450 → 550 and reserves the bold width; one weight needs no reserve |
| item · unselected ink | **`fg-muted` rgb(102)** (`segmented.css:74-76`) | Target-product agreement: ChatGPT rgb(93), Figma 50% black, Notion view tabs rgb(125, 122, 117) | Was `fg-default` (second pass, decision 2) |
| item · selected ink | `fg-default` rgb(40) (`segmented.css:115`) | Two-ink rule: selected default, unselected muted (DESIGN_SYSTEM.md, Shared state paint) | — |
| item · hover ink | fixed | Area rule: foreground fixed on hover; Figma panel tab keeps its ink | ChatGPT darkens 93 → 13 (decision 16) |
| item · hover fill | `bg-hover-track`, half of `bg-pressed-track` (2026-12-22; was `bg-hover`) | Audit rule: translucent hover on a track | Dark value was 20% white; now 14%, solved against the dark page rung (decision 1) |
| item · pressed fill | `bg-pressed-track` (layers.css): the pressed wash capped where the muted label keeps 4.6:1 on the track; 8.5% black on the page's track and 15.7% white in dark at the defaults | Interaction polish 2026-10-16; plan B7.4 2026-11-14 | 7.5% / 16.5% literals until 2026-11-14 (the Pressed fill, Layers and tint didn't move them) |
| track · height | tier 28 / 32 / 40 | Control tier; decision 18 | ChatGPT 36; Figma 32 / 24 |
| track · inset / gap | 2 / 2, at every density (the track recipe's `--_track-inset`) | Figma toolbar mode switch 2 / 2 | ChatGPT's thumb fills the track; Figma's view toggle has no inset |
| track · radius | per-tier control radius as Button: 6 sm, 8 md, 10 lg (`segmented.css:50`, `:160-162`); a pill when `data-area-pills` lists `segmented` (owner 2026-10-04) | Audit S4 (owner): the track is the control | Was item radius + inset (10 at md). ChatGPT is a pill; Area keeps the pill for Chip by default |
| item · radius | concentric inside the track: track radius − 2 inset, floored at `radius-floor` 4: 4 sm, 6 md, 8 lg (`segmented.css:71`; owner 2026-10-03) | Radius rule; Figma 5 / 3 is concentric too | Was `radius-control` 8 at md |
| track · paint | `bg-component` #f7f7f7 (the control fill, stepping from its ground; was `bg-subtle` until 2026-10-16) and the Buttons stroke group's edge, an inset outline at `border-width` (an edge of a filled shape, DESIGN_SYSTEM.md Strokes; it follows Stroke width, 0 to 2, since plan B8.1, 2026-11-14: it read `stroke-width` and held while soft Toggle group's moved) | ChatGPT 3% ink (about rgb 248); Figma rgb(245); neither rings its track | Was a 1px `border-decorative` ring ("adds definition on white"), the only edge in the Inspector's rows beside soft fields of the same fill and corner (owner 2026-10-27, removed) |
| selected · paint | `light-dark(bg-surface, bg-component-active)` + 1px `edge-selected` (#e2 standard) + `shadow-control` (`segmented.css:111-118`): white in light; in dark a #3f thumb on the #28 groove (measured live) | Figma view toggle: white + 1px rgb(230) ring; ChatGPT and Figma mode switch: white + soft shadow | Area carries both the hairline and a light shadow. In dark the surface rung (#1d) sat below the groove and read sunken, so the thumb takes the active fill (audit S15a) |
| icon → label gap | 6 at sm, md and lg, the density tokens (`segmented.css:36, :64, :160-162`); compact sm 4 | Peer: Button (audit S14) | Was 4 / 8 / 8 |
| icon-only item | square, item height (`segmented.css:30, 144-147`) | Owner (prior decision); Figma square cells (24 and 28) | — |

## States

| State | Slot · property changes | Evidence |
|---|---|---|
| hover (unselected) | `bg-hover-track` plate; ink fixed | not captured for Area; `tabs/figma--panel-tab--hover` |
| pressed (unselected) | `bg-pressed-track` | not captured |
| selected | surface (active fill in dark), edge, `shadow-control`, default ink; weight unchanged | all `area--*` (light); dark measured live 2026-09-30 |
| focus-visible | 2px focus ring, 2px offset (`segmented.css:120-123`); forced colours Highlight | not captured |
| disabled option | `opacity-disabled` (50%) (`segmented.css:125-128`) | `area--disabled` item opacity 0.5, muted ink |

## Behavior and accessibility

`role="radiogroup"` named by `aria-label`; `label` remains a deprecated alias (audit D-18,
A-17; `primitives.tsx:1754-1755, 1807`). Options come from `items` (`options` is a deprecated
alias) and are `button role="radio"` with `aria-checked` and a roving tab stop (`Segmented` in
`primitives.tsx:1774-1852`). Arrow keys (RTL-aware), Home and End move
and select, skipping disabled options. Inside a Toolbar the options leave the Tab order and join
the toolbar's arrows; Space or Enter chooses. `onValueChange(value, event)` reports the click or key
event (`onSelect` is a deprecated alias). `name` / `form` submit the value through a hidden
input; a form reset restores the latest default when uncontrolled. Group `disabled` disables every
option and sets `aria-disabled` on the radiogroup. No `required`: a Segmented always has a value. Icon-only labels stay in `area-sr-only`, and each icon-only option shows its label in an
Area Tooltip below it (`describes={false}`; PRODUCT_UI.md rule 4). Forced
colours paint the selected item Highlight (`forced-colors.css:49-54`). Figma's view toggle
and mode switch are native radios in a `fieldset` with a hidden legend: the same semantics.

## Peers and consistency

| Peer | Shared role | Area value in peer | Segmented | Match / reason |
|---|---|---|---|---|
| Tabs | unselected / selected ink | `fg-muted` / `fg-default` | same | match (second pass) |
| Solid Button | label on a fill | 14/20 500 (soft, outline and ghost 400) | 14/20 500 | match (labels on fills and tracks are 500) |
| AlignmentPicker | hover on its own track | `bg-hover-track` | `bg-hover-track` | match |
| Toolbar | mode switch inside a bar | — | 2 / 2 construction | Figma's toolbar switch matches it |
| Chip | selection | `bg-component-active` + hover edge | raised surface | differ by design (track vs free set) |

## Visual pass

The gallery shows the tiles in named groups: Default, Sizes, Layout (`full-width`,
`icon-only`), Content (`icons`) and States (`disabled`). Beside Figma's view toggle and
toolbar mode switch the construction is the same (flat track, white raised item, square
icon cells); Area's track is rounder and carries a faint ring. Not inspected by this spec's
author: hover in the browser, dark theme (selected #1d1d1d on a #282828 track). Since audit S15a the dark
thumb is #3f on the #28 groove.

2026-09-27 (Claude in Chrome, side by side): ChatGPT's Chat / Work switch and Figma's mode
switch against the gallery's Default tile and the Toolbar's mode and alignment controls. Same
structure in all three (groove, 2px inset, the chosen option raised on the surface, the others
muted). ChatGPT rounds the whole control to a pill; Area follows the control radius. Area's
chosen option keeps a 1px selected edge where Figma relies on shadow alone.

## Verification

Compared `segmented/area--{size-small,size-medium,size-large,icon-only,default,disabled}` with
`baseline/chatgpt--segmented--{rest,hover}`, `figma--view-toggle`, `figma--panel-tabs`,
`tabs/figma--panel-tab--hover`, `tabs/notion--view-tab*` and the mode switch in
`toolbar/figma--bottom-toolbar`. Build and test results are in
[the audit](../research/cohesion-audit.md#verification). Unverified: hover and focus
captures, dark theme.

## Motion and interaction

Contract: [`docs/MOTION.md`](../MOTION.md). Since 2026-10-24 the selected plate slides, and arrivals follow Feedback.

| Interaction | 2026-10-07 | Now |
|---|---|---|
| hover (unselected option) | lands at once (`:hover` 0s), fades out over `fast` ease-out | arrives over `hover-in` (Feedback; ≈91ms at Subtle), fades out over `fast` ease-out |
| press | at once (`:active` 0s) | `hover-in`; no give (a segment is a value, not a button: research, "Never scaled") |
| selection | one plate per option: the chosen one raised at once, the old one fading | **one plate that slides**: once React has measured the chosen option, the track draws the selected paint (surface fill in light, active fill in dark, `edge-selected` edge, `shadow-control`) as `::before` exactly over it (`data-plate`, `--_plate-x`, `--_plate-w`, from the option's box in the track's own pixels) and moves it on `base` with `ease-in-out`, `translate` and `inline-size`; the option paints nothing. Before measuring, and in static markup (figures, SSR), each option paints its own plate as before. The label's colour arrives over `hover-in` |
| focus-visible | outline | unchanged |
| disabled | 50% | unchanged |
| reduced motion | tokens | tokens: the plate jumps |

**Crispness.** The track's 1px edge was an inset `box-shadow` spread, which does not snap to
device pixels under `zoom` or a fractional position; it is now `outline: 1px` with
`outline-offset: -1px` (MOTION.md "Crispness" 3): same place, same colour, still outside layout.
In forced colours the outline is kept (a box-shadow was dropped), so the track gains a
system-colour edge there. Option widths follow their labels and are fractional (44.68 at md);
Chromium snaps each box's edges to device pixels, so the selected plate's border stays sharp, and
no CSS rounding is possible for intrinsic widths.

**Verified** (`/segmented.html`, Chromium, DPR 2): every track computes
`outline: 1px solid rgb(243, 243, 243); outline-offset: -1px; box-shadow: none`; options sit 2px
in; the selected option's `transition-duration` is `0s`, an unselected one keeps the four
`--area-transition` properties at 100ms ease-out. Not verified by eye (background tab).

**Open questions.**
1. **A sliding thumb** (owner's call): one indicator element under the options, moved with
   `translate` and sized with `inline-size` (whole pixels, from the selected option's rounded
   offset and width) over `base` `ease-in-out`, as Figma's and Linear's segmented controls do
   and as MOTION.md's Tabs / Segmented recipe allows. Recommendation: build it, shared with Tabs'
   underbar, in one pass: it is the most visible "polish" gap in this family. It needs a
   measured indicator in React (ResizeObserver) and a no-JS fallback (today's per-option plate).

## Review note, 2026-10-16 (round 30)

- **What changed:** the track takes the control fill, so it always sits a step off whatever it's on. On white it's
  the same #f7f7f7. On a gray page at layer contrast 0 it no longer disappears. In dark it's lighter than the
  near-black it had become, back near the #28 groove you approved.
- **Why:** the Layers sweep. The track was the recessed layer, which equals the page at contrast 0, so the track and
  the white thumb were both the page tone and only a faint ring showed. Look at **Gray page** and **Dark**.

## Interaction polish, 2026-10-16

Unselected items press at `bg-pressed-track`, as firm as the muted label allows on the track at every ground, Layers step and fill (`color/track-press.test.ts`). Labels are not selectable. See [interaction polish](../research/interaction-polish-2026-10-16.md).

## Feedback log

- 2026-10-27 · owner: "why segmented controls have a stroke around the container while inputs and others do not, is that intentional?" → it was Segmented's own ("the ring adds definition on white"), not the panel's; removed: the track is fill only, as every trough, and takes the soft fields' edge under More contrast (segmented.css). Selected plate keeps its edge and shadow. Back in review.
- 2026-09-26 · cohesion audit → one 500 weight for every option (was 400 / 500 selected) →
  `baseline/chatgpt--segmented--rest`; 8 Area captures.
- 2026-09-26 · second pass (Notion, Figma; owner: decide all open items) → unselected ink
  `fg-default` → `fg-muted`, fixed on hover; dark `bg-hover` 20% → 14% white →
  `figma--view-toggle`, `figma--panel-tabs`, `toolbar/figma--bottom-toolbar`,
  `tabs/notion--view-tab*`, `segmented/area--*`.
- 2026-09-27 · owner (Toolbar): "shouldn't that be a segmented control?" → the toolbar's track
  group is gone; Toolbar hosts a real Segmented. Inside a Toolbar its options leave the Tab order
  and join the toolbar's arrows (WAI-ARIA toolbar with a radio group; Space or Enter chooses).
  Side by side in Claude in Chrome with ChatGPT's Chat / Work switch (2px inset, a raised white
  option, muted unselected label: same structure; ChatGPT is a pill with no track hairline) and
  Figma's mode switch (same; Figma draws no stroke on the chosen option, Area keeps its selected
  edge as the owner asked for strokes).
- 2026-09-30 · audit S4 (owner) → the track takes the per-tier control radius (`--_track-radius`, md 8; was item radius + inset, 10) and items sit concentric inside it, track less the 2px inset (md 6; was 8) → `segmented.css:50`, `:66`, `:140-142`.
- 2026-09-30 · audit S14, S15a (owner) → the icon-to-label gap is 6 at sm, md and lg (was 4 / 8 / 8; `segmented.css:36, :142-144`); the selected thumb keeps the white surface in light and takes `bg-component-active` in dark, #3f on the #28 groove (was #1d, below the groove, reading sunken; `segmented.css:94-100`).
- 2026-09-30 · audit S17 (API vocabulary, slice 1) → `onValueChange(value, event)` (click or key event), `onSelect` a deprecated alias; `name` / `form` add a hidden input and form reset (uncontrolled returns to the first value); group `disabled` (every option disabled, `aria-disabled` on the radiogroup); `required` not added, a Segmented always has a value → `primitives.tsx:1411-1428`.
- 2026-10-01 · audit A-7 → in a Toolbar a Segmented with no `size` takes the toolbar's through the `ToolbarSize` context → primitives.tsx:1565, toolbar-context.ts.
- 2026-10-03 · radius audit (owner: "the segmented control even in compact is super sharp") → items are concentric with the track but never sharper than the smallest control: `max(min(radius-control-xs, item × radius-cap), track − inset)` (compact sm items 20 r2 → r4, default sm 24 r4 → r5); the compact sm track 24 r4 → r5 with the curve (`segmented.css:66`, `radius.ts:122`). Evidence: Figma segments r5 on a r5 track and r3 inside r5 at a 2 inset; `docs/research/radius-audit-2026-10-03.md`.
- 2026-10-03 · all even (owner) → items floor at `radius-floor` 4 (was the smallest control's corner, now 6); the sm track at 24 is 6 (was 5) (`segmented.css:66`).
- 2026-10-04 · pill shapes and list rows (owner) → `--area-pill-segmented` makes the track a pill, items concentric (`segmented.css`). `docs/research/radius-audit-2026-10-03.md`, "Pill shapes and list rows".
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → hover and press land at once and fade over `fast`; the chosen option is raised at once while the old one fades; the track edge is an inset outline (was a box-shadow spread, which does not snap); a sliding thumb is an open question (`segmented.css`; "Motion and interaction, 2026-10-07").
- 2026-10-24 · owner: subtle motion as the default (bencho.dev) → the selected plate slides on `base` ease-in-out (`data-plate`; at rest identical to the per-option plate, checked to the pixel in headless Edge); arrivals on Feedback's `hover-in`.
- 2026-10-12 · owner adopted the product UI rules (docs/PRODUCT_UI.md, rule 4: every icon-only control names itself in an Area Tooltip) → an `iconOnly` Segmented wraps each option in a Tooltip (below, `describes={false}`, since the label is already its name) → `primitives.tsx`; the gallery's grid / list switch.
- 2026-10-16 · owner: "go with your recs, fix them in that order" (after the Layers sweep, docs/research/layers-2026-10-16/sweep/README.md) → the track paints `bg-component`, the control fill, which steps from the ground it sits on (layers.css), instead of `bg-subtle`, the recessed layer, which equals the page at layer contrast 0: at 95 + 0 the track and the white thumb were both the page and only the 1.3:1 ring showed (`captures/layers-sweep-2026-10-16/segmented-light-95-0.png`). Light 100 + 4 is the same #f7f7f7; dark is the rest fill (L 0.20 floor, about #2c on a #12 card), back near the #28 groove this spec measured, where Layers had left #0b.
- 2026-10-18 · Elevation and Stroke audit (docs/research/elevation-stroke-2026-10-18, "Audit: Area today") → under a Material a disabled selected item kept the material (the disabled rule in material.css lost on specificity to the plain parts' painter); it now drops the material and keeps its own `shadow-control` lift (`--_m-rest`). Checked in the app, light and dark, Glass and Tactile.
- 2026-10-31 · owner: "fix the open items" (interaction pass; Selected tint read "None / Acc… / Grey" in the Inspector) → `fullWidth` is a grid of equal `minmax(0, 1fr)` columns (was flex items at `flex: 1`). A flex row's natural width is the sum of its labels, so an auto Field that fitted that sum beside its label split it equally and cut the longest; a grid's is the longest label times the count, so the Field puts the control under its label first. Squeezed further, labels still end in an ellipsis. In the Inspector only Selected tint moved under its label (Density, Focus ring and Feedback already were); checked in the app.

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** Items own the shared hit target on their height, 24 (44 under a coarse pointer); their width stays theirs (A11.2).
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

## One track (plan B8.1), 2026-11-14

- **What changed:** Segmented and soft Toggle group draw one track from one recipe (`segmented.css`, "One track": inset,
  corner, edge, Pills flag, the thumb's height, corner and paint). Each family sets only its tier's height and corner.
- **Visible:** the track's edge follows Stroke width (it held at Stroke 0 and 2); at Pills `segmented` the corner is one
  value, `radius-full`. Nothing moves at the defaults. Pressed paint still differs from Toggle group's (`bg-active`):
  state paint, a later wave.
- **Test:** `packages/react/tests/twins.test.mjs`.

### 2026-11-14 · Shared parts, leftovers (system plan, Phase 2, wave 3)

- At a pill the thumb's corner lists the Pills flag, so it is `radius-full` too (it computed 9997px, the track less its inset).
- Why: docs/research/system-evaluation-2026-11-11 (plan B6.1, B6.5, B8.2, B2.2; README §5, phase2/leftovers.md); the owner took every recommendation on 2026-11-11. Fix the rule, not the instance.
- Verdict: awaiting the owner.

## Selection paint (plan B7.4), 2026-11-14

- Unselected press reads `bg-pressed-track` (was 7.5% / 16.5% literals).

- 2026-12-22 · SF-13 (D-24) → the raised thumb reads `shadow-control-framed`: in dark it draws its own edge alone, without
  the shadow's light rim outside it. The rim returns where that edge is missing.

### 2026-12-22 · Hover is half the track's press (SF-22)

- System review, decision D-13: a mouse press is always a hover too. On a control's own track the hover wash had reached the capped press, so a press showed nothing: hover is now `bg-hover-track`, half of `bg-pressed-track`.

### 2026-12-22 · The chosen item presses (SF-22, D-72)

- Owner, decision D-72: press shows on every item, the chosen one too. Segmented's option and Toggle group's soft item press to `bg-component-pressed`, an Alignment picker cell to `bg-pressed-track`, a marker Nav row (Table of contents) to `bg-component-pressed` while held; at rest nothing changes.

### 2026-12-22 · Forced colours, one pass (SF-24)

- What stands on the system selection is HighlightText; colour that is the content keeps its paint with a CanvasText edge; a frame or line drawn as a fill comes back at one width; disabled is GrayText at full strength; invalid is a dashed CanvasText edge. The rules: docs/CONTRAST.md, "State and forced colors".

### 2026-12-22 · Right to left (SF-25)

- Numbers, codes and keys keep their order in every direction; a mark centred by a physical translate is placed physically; a submenu stays on its row. One rule each: docs/DESIGN_SYSTEM.md, "Right to left"; measured with Hebrew text in `tests/behaviour/suites/environments.test.mjs`.

### 2026-12-22 · Text that cannot fit (SF-26)

- Text is cut or wrapped, never spilled: docs/DESIGN_SYSTEM.md, "Text that cannot fit".

### 2026-12-23 · One form value and one reset (SF-45)

- What the form gets is `FormValue` and a reset is `useFormReset` (form-value.tsx), the only hidden input and the only reset listener in the package: a disabled control submits nothing, `form` reaches the value and the reset both, and a prevented reset changes nothing.

### 2026-12-23 · Icon-only at full width (X-03)

- `fullWidth` with `iconOnly`: each option fills its column, as a text option does. It stayed a square in a wider column,
  so most of the track answered nothing and the raised plate sat at one side. Without `fullWidth` it is still a square.
- Held by the behaviour suite `actions`.

### 2026-12-27 · Resets without a name

- An uncontrolled Segmented with no `name` ignored its form's reset. It goes back to its first value, as every other control does. A canceled reset leaves it.

### 2026-12-30 · A form reset returns to the latest default (C7C-11; owner took the recommendation)

- A reset put back the `defaultValue` (or, with none, the first item) the control mounted with. It puts back the one the page passes now, as the browser's own fields do, so a form that saves and passes the saved values as defaults resets to them. A held value still wins, and a canceled reset leaves it. Held by the behaviour `later-default` and `react18-later-default` suites.
