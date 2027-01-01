# Design card spec

One design in a container at its true size, placed by its layout's rule, with its name and true size under it. Opened,
the same ground grows to Full view (the app's design viewer). Built 2026-11-06 from the owner's picks on the Design
Containers page (2026-11-05; [research](../research/design-containers-2026-11-05/README.md)).

- Package: `DesignCard`, `placeDesign` (`packages/react/src/components/DesignCard.tsx`), `design-card.css`, manifest
  `designCard`.
- Status: in review (`component-status.mjs`).

## Owner decisions

- 2026-11-05: "i want to focus on the containers, no more 'asset cards' the containers contain designs that are high
  fidelity zoomable vector designs … this container will also be the main viewing method for looking at designs 'full
  view'."
- 2026-11-05, the Design Containers page's five questions. The owner picked the recommendation for every question:
  - Q1 `combine`: one component, the card at rest and Full view when opened.
  - Q2 `margin`: a tenth of the short side, 12 to 48 (framed designs a twentieth, 8 to 48).
  - Q3 `small`: hold 50%, crop on the focus.
  - Q4 `phone`: stand and run off the bottom.
  - Q5 `name`: under the card, 4 below.
- 2026-11-06: "Yes, build it."

## Job and boundaries

Shows one designed thing (a control, a component, a pattern, a type line, a screen, a phone, an icon, a colour) as it
is, in a gallery card that never enlarges it and never shrinks a part past legibility.

- **Useful.** Every design tool's canvas thumbnail does this job: a frame's thumbnail in Figma's file browser, a
  component's card in a design system's gallery. In the app it holds:
  - every specimen on Components;
  - every theme, project and system screen.
- **Unique.** Asset card frames a picture (an image at its own ratio, cropped or contained; a group as a mosaic) with
  the asset filling its frame. Design card lays out live DOM at its true size and places it by a rule per kind of
  design. Its jobs and behaviour differ: it measures, holds and crops, and keeps icons at whole multiples.
- **Composable.** The card's paint is Asset card's outside-caption card (corner, edge, tile tone, lift, selection). The
  caption holds a Badge or a Copy button as the app's cards do.
- **Consistent.** It paints the tile ground, declared in `layers.css`, so the controls inside step their fills from it.
- **Will not:**
  - enlarge a design in a gallery (Full view zooms);
  - frame images or groups (Asset card);
  - choose the gallery's columns (the host's grid).

## Variants

| Axis | Values | Use |
|---|---|---|
| `layout` | `part` (default) | A control, a component, a pattern, a type line. A tenth's margin, at most 100%, held at 50% and cropped below |
| | `screen` | A window. A twentieth's margin, always whole (PRODUCT_UI rule 26.2), in a 16:9 card |
| | `phone` | A phone. Stands from the top margin at 60% of the width and runs off the bottom (owner, 2026-11-04) |
| | `icon` | An icon at whole multiples, 1× to 4×, so its pixels stay whole |
| | `color` | A colour painting the card, with the swatch ring |
| `aspect` | `square` (default), `wide` (16:9) | A screen is wide unless set. Asset card's `wide` is 2:1 and its 16:9 is `screen`; `screen` can't be an aspect here (it is a layout, one class), so the two meet when Asset card retires (system gaps C8, 2026-11-07) |
| `focus` (prop) | `center` (default), `top`, `start`, `whole` | Where a held part is kept when the card crops it; `whole` never holds and crops it: the part shrinks to fit, as a screen does (an element's variants, Library, 2026-11-25) |
| `interactive` | boolean | The card is a control: hover lifts, focus rings, a press drops. A frame steps its edge and a bare card shows a plate instead (States) |
| `bare` | boolean | No container: no edge, fill or lift; the design alone and always whole (a part or a phone placed by the screen rule). A gallery's Plain view (Library, 2026-11-25). A colour keeps its paint |
| `look` | `card` (default), `frame` | A frame: controls along its top, its title (a fact only when needed) in a row of the controls' height along its foot, the design between (2026-12-01; title row 2026-12-04) |
| `ground` | `well` (default), `surface`, `plain` | A frame's paint: a light well (the tile's grey); the raised surface with the faint edge; or nothing, its faint edge shown on hover when interactive (2026-12-04) |
| `caption` | `below` (a card's default, and a frame's with an `overlay`), `inside` (a frame's default otherwise), `stack`, `head` | Where a frame's name sits. `head` (2026-12-05) is the boxed frame's header: the name, the muted fact and the actions (a status Badge) at the start, the controls and the end controls at the end, one 20 row over the room. `stack` (boxed since 2026-12-05) puts the room first, the controls over its top end, and the name, fact and actions each on a line under it (the file explorer's small container) |
| `room` | boolean | A frame's aspect (or `--area-design-card-ratio`) is its room's, between the rows, and the frame hugs the room and its rows: a 1:1, 16:9 or content-shaped picture under the controls (2026-12-04) |

## Anatomy

- root: the ground over the caption, the name's line 8 under the ground (the item name, plan B1.2).
- ground: the container (corner `radius-container`, 16 at the default Corner 10; tile tone, card edge, lift). It clips what runs past it.
- design: the design's box at true size, positioned by a transform.
- caption: the name on the ground's edge, the detail (true size by default, muted, tabular figures), the actions at the end. Where they do not fit, the name is cut first, down to 2em, and then the detail; the actions stay whole.
- header (`caption="head"`): the title (name, detail, actions) and the tools (controls, end controls) in one row over the room.
- title, tools: the header's two ends; in `stack` the tools lie over the room's top end, 4 in.
- room (boxed frames): the design's box inside the mat, its own paint (`--area-design-card-room-paint`) and inner corner: the
  frame's less its edge and mat, 7 (16 − 1 − 8; 12 − 1 − 4 in a stack). The header's tools, set in as far, take 7 too
  (`inset.css`, "A corner control"); a stack's keep a plate's own 6.
- scrim: under the words only where the design runs under them: `fill` with `reveal`, a color, a design cropped by the frame, or, under a revealed overlay, a placed design that reaches its words (`data-under`, set by React).

## Decisions

- **The rule.** `placeDesign(layout, design, room, focus)`:
  - margin = clamp(round4(short side × 0.1), 12, 48) for a part or an icon;
  - clamp(round4(short side × 0.05), 8, 48) for a screen or a phone;
  - 0 for a colour;
  - x and y are rounded to whole pixels;
  - an icon's multiple is the nearest whole one to a quarter of the room, 1× to 4× (2× at 240, 3× at 320, 4× at 480):
    rounded, not floored, since the card's edge takes a pixel or two off the room.
- **Measured, not declared.** The design's box is laid out at `max-content` and read with `offsetWidth` and
  `offsetHeight`, which a transform leaves alone. A ResizeObserver places it again when the card or the design changes.
- **A design with no width of its own** is laid out at Area's field width, `--area-input-inline-size` (16rem). This
  covers a design that stretches, such as a skeleton line. The app's fit.ts used 256 for the same case.
- **Screens** are given their true size (`designWidth` 1920, `designHeight` 1080), so a ScreenFigure draws at 1:1 and
  the card shows it whole.
- **The ceiling is Full view's margin.** 48 is the design viewer's `MARGIN`, so a card at its largest and Full view keep
  the same room.

## States

- selected: the ground's edge in `stroke-selected`, with the Selected stroke width and tint.
- interactive: `:focus-visible` rings the ground. Hover lifts it, or at Hover lift 0 darkens its edge one step; a press
  drops it (not a press on a control inside it).
- interactive frame (well, surface, or a color): hover takes `edge-control-hover`, as the cards do at Hover lift 0; a press takes
  `edge-control-strong` and a plate, `bg-component-pressed`, or `bg-component-hover` in a boxed frame (its fact, `#6d6d6d`,
  is 4.7:1 on it and 4.0:1 on the pressed one). A plain frame keeps its faint hover edge and presses on `bg-hover`.
- interactive and bare: `bg-hover`, then `bg-pressed`, on the ground's shape; with `fill` the edge steps instead, since the
  design covers the ground. A color keeps its paint in every state. The words' ink never changes.

## Behavior and accessibility

- Not a control by default. The host makes it one with `interactive`, a role, a tab stop and `aria-pressed`.
- `designProps.inert` keeps a shown design's controls out of the tab order.

## Sources

- The Design Containers page (artifact E95K8UoMuAYPLDVBNJFMHT) and its research folder: the rules, drawn on the
  illustration skill's real screens, phones and vignettes.
- Asset card's outside caption (`asset-card.md`): corner, edge, caption, states.
- The design viewer (`apps/desktop/src/design-viewer.tsx`): margin 48, zoom, pixel grid.

## Measurements

| Value | Source |
|---|---|
| Corner: the frame recipe's block corner (`radius-container`, `surface.css`): 16 at the default Corner 10 (plan A2.3, owner 2026-11-11: a resting card never out-rounds the floating corner) | The card system (2026-11-01): corner 16 |
| The item name's line 8 under the ground (plan B1.2) | was the card system's 4 between the ground and the caption row (2026-11-01) |
| Name on the ground's edge (plan B1.2) | was 4 in (Asset card, caption outside) |
| Margin 12 to 48 (part), 8 to 48 (framed) | Owner's pick Q2 |
| Hold at 50% | Owner's pick Q3 |
| Phone at 60% of the width | Owner's pick Q4, Illustrations 2026-11-04 |

## Peers and consistency

- Asset card: the same ground and caption paint. A gallery that mixes the two reads as one family.
- File tile, Card.

## Verification

- `packages/react/tests/design-card.test.mjs` covers:
  - the rule for every layout (margins, the cap at 100%, hold and crop, phone, icon multiples);
  - the markup.
- In the app (2026-11-06, light and dark, 1440 wide), all 160 Components cards at Auto are placed:
  - Board's 852-wide default holds 50% and is cropped;
  - Skeleton lays out at 256.
- Screen cards on Systems show the 1920 × 1080 screen whole at 19% in a 12 margin.

## Feedback log

- 2026-11-06: built. Adopted by the app's Tile:
  - every screen tile (Home, Systems, Projects, Themes, History, Publish);
  - Components at Auto in the gallery look.
- 2026-11-06, still on Asset card:
  - Fit, the exact zooms, waterfall and the other card looks;
  - Patterns (long pages at their own width);
  - Illustrations (its own gallery frames);
  - images, collections, colours and type sheets.
- 2026-11-11 · system evaluation A2.3 · the ground takes radius-container: 24 → 16 at the default (the card system's 16). design-card.css; cohesion.test.mjs.

## Review note, 2026-11-11 (type rules, plan A9)

- **What changed:** the name is 500 in the default ink, the one weight for an item's name on a picture card (owner, 2026-11-11, plans B1.2, A9.5); it was 400.
- **Why:** the system evaluation's type rules (docs/research/system-evaluation-2026-11-11, section 5, A9), owner-approved
  2026-11-11; the rules are in DESIGN_SYSTEM.md ("Ink and weight", "Size and shape", "Text pairs") and the type skill.

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** Forced colours: the selected ground keeps a Highlight edge (A6.4, S18).
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

### 2026-11-13 · Frame recipe, item name and kind (system plan, Phase 2, B1.1, B1.2)

- `layout` became `kind` (what the card holds; structure B-S8), `layout` kept as a deprecated alias; the classes are unchanged.
- The ground's corner is the frame recipe's block corner (16 at the default, unchanged).
- The item name: its line 8 under the ground, on the ground's edge (was 4 under the ground's caption row and 4 in).

### 2026-11-14 · Shared parts, leftovers (system plan, Phase 2, wave 3)

- The caption's gap and the name under the picture follow `ui-cluster` (6 / 8 / 10). Values at type 13 Compact / Default / Comfortable; unchanged at the default.
- Why: docs/research/system-evaluation-2026-11-11 (plan B6.1, B6.5, B8.2, B2.2; README §5, phase2/leftovers.md); the owner took every recommendation on 2026-11-11. Fix the rule, not the instance.
- Verdict: awaiting the owner.

## Selection paint (plan B7.6), 2026-11-14

- The selected edge reads the shared recipe (`--_selected-edge`, selection.css); same paint.


### 2026-11-25 · Bare and the ratio hook (Library gallery)

- `bare`: the Library's Plain view shows each design with no frame (owner, 2026-11-25: "offset containers or centered/no containers"). With no frame there is nothing to crop at, so a part or a phone is placed whole by the screen rule.
- `--area-design-card-ratio`: the ground's ratio in place of the aspect's, so the Flow view shows each design at its own shape. Both hooks (and Asset card's corner) are reset on the design box, so a host's hook reaches its own card and never a card drawn inside it.

### 2026-11-25 · The whole focus (Library element page)

- `focus="whole"`: a part is never held at 50% and cropped; it shrinks to fit the card whole, in the part's own tenth margin. The Library's element page shows each variant this way (final pass, 2026-11-25: "a variant must be seen whole"), so a wide part (a toolbar, a filter bar) is never cut sideways to a blank stretch of itself beside its siblings. The gallery's Grid keeps the held-and-cropped rule.

- 2026-12-01: **Frame look and fill** (owner: "a feed of every single component in a frame … a dropdown menu in the top
  left and potentially the right, the name … on the bottom left, and a badge/information/control/button on the bottom
  right … considering updating the design to this for all the design items and just calling them frames"). `look`
  ("card" | "frame"): a frame is a flat well (`bg-well`, marked `data-area-ground="well"` so its controls step from it),
  no edge and no lift, its corner the one drawn round controls at the mat (`--_fr-around`). New slots `controls` and
  `controlsEnd` sit along its top at the mat; the name (muted) and `actions` sit along its bottom, inside. The design is
  placed between the two rows. New boolean `fill`: the design fills the room between the rows instead of being placed
  (a swatch, a picture, a mark drawn to its room). Used by Labs › Frames and the Library's Show › Frames. No gallery
  demo tile yet; not owner-reviewed.
- 2026-12-01: **Small frame** (`size="sm"`; owner: "the smaller frame … specifically for icons, glyphs, small
  illustrations"): a frame for a mark in a dense grid; the mat a step in (6), the corner a small control's plus the mat, the
  name in the small text style. The Library draws its icons, glyphs and symbols in it under Show › Frames (72, 104 or 136
  wide at Small, Medium and Large), the name inside from Medium up.
- 2026-12-01: **File grid frames** (owner: "frames all in 1:1 … centered like finder, the caption will be outside/below
  left aligned and controls will just be on hover"; "images should be full frame, use the collage and add a subtle dark
  gradient … on hover for the text"; "color should also be full screen"). New variant `caption` ("below" | "inside"; a
  frame's default is inside), new booleans `reveal` (controls and overlay show on hover and focus only, hidden only where
  there is hover) and `scrim` (a half-black fade under the overlay, white words, for media), and a new `overlay` slot (a
  frame's bottom row over the design). A colour in a frame paints the whole frame. The Library's Grid in Frames is all
  square; per-kind controls are in apps/desktop/src/library/gallery.tsx `Framed`.
- 2026-12-03: **Name inside, a faint edge** (owner: "increase the corner radius rounding and add a subtle stroke to each
  frame … shouldnt the text always be inside the frame?"). A frame draws the faint border (`border-faint`) at its edge. The
  Library's frames keep their name and fact inside along the foot: over a picture, a collage or a colour's steps the
  caption spans the foot over a scrim in white; over a colour, in the colour's own ink. A name inside always keeps its
  room under a placed design, even when the controls are revealed on hover. The Library's corners grew to the container
  corner at Small, 1.25× at Medium and 1.5× at Large (16, 20, 24 at the default Corner).
- 2026-12-04: **Containers from the owner's references** (owner: "ive added designs as pngs from figma for all the types
  of containers … use area components and type styles, but style/design them like these references"; 44 PNGs: frames at
  square, 1:1, 16:9 and hug, bordered and plain; the small explorer container; icon tiles 32 to 64; the More dropdown).
  Measured from the 2× PNGs (scratch decoder, no screenshots read by eye): the edge is 1 of `#f0f0f0` on white, the
  controls (`#f6f6f6` soft fill, about 22 tall) sit 8 in from the edge, the picture sits 8 under the controls and 8 over
  the caption, 8 in each side, at the concentric corner; the caption is one text line, the name in the default ink, the
  fact muted 9 after it, a Badge sm at the end, 8 over the bottom edge. Built on Area's values: the mat (`--_fr-mat`, 8),
  `control-sm`, the UI text line, `border-faint`, Badge sm, soft Button. Changes:
  - New variant `ground` (`well` default, `surface`, `plain`); plain draws its faint edge on hover and on keyboard focus
    when interactive (the small container's hover in the references).
  - New boolean `room` and element `room`: the aspect is the room's and the frame hugs it; the rows are in flow (controls,
    room, caption) with the mat round and between them; React places the design in the measured room.
  - New caption value `stack`: name, fact and actions each on a line, the actions a text line tall, 4 under.
  - A frame's name is in the default ink (it was muted), starts at the mat (it started under the first control's label),
    and its caption row is a text line tall (it was `control-sm`).
  - A filled design between visible rows keeps the mat from each row (it ran into them) and takes the concentric corner
    (`--_dc-inner`, the frame's corner less the mat).
  - Controls at the end keep their size; the start's dropdowns give way first.
  - New public hook `--area-design-card-room-paint`: a room painted as a tile under the design (the Library's Explorer
    on Well).
  The Library uses them in Grid (Square frame, 1:1 picture, 16:9 picture), Waterfall (hug), Explorer (the small
  container) and for marks (ground only). Guidelines: docs/research/containers-2026-12-04/README.md. Not owner-reviewed.
- 2026-12-04 (second pass): **The frame as the references measure it** (owner: "make sure the spacing, corner radius,
  card color, etc are all referencing the images. the concentric corner radius should be correct too. make the container
  colors lighter … the title in the bottom left of the frame and that whole row should have some extra horizontal padding
  and a row around it. if metadata is not necessary, dont include it just have the title and use a regular weight").
  Re-measured from the 2× PNGs: the frame's corner 15 to 16 on its outer edge, the small button's corner 8 and its height
  24, the mat 8 from the edge's inside, the picture 8 from the rows with a corner of 7 to 8. Changes:
  - The mat is 8 at every density (`--area-space-8`, spec); it was the frame recipe's, 7 at Compact.
  - The corner is concentric with the frame's own controls: the small control's corner plus the mat, 8 + 8 = 16 (it was
    the medium control's, `--_fr-around`); a filled or roomed picture takes the corner less the mat, 8.
  - The foot is a row of the controls' height (`control-sm`) and its title is inset from the row's ends as a small
    button's label is, (control-sm − 1cap) / 2 rounded, 8 at type 13, so it stands under the first control's label.
  - The title is in the regular weight (`--area-weight-regular`); it was the item name's strong.
  - Well paints the tile's grey (`bg-tile`), a step lighter than `bg-well`. Surface already matched the references
    (white, `#f0f0f0` edge, `#f6f6f6` controls) and stays.
  The Library shows the title alone (a flat colour keeps its value); the status Badge left the foot.
- 2026-12-04 (third pass): **Room size** (owner: "it might be worth it to have the top control row only be available on
  hover and to overlap the content frame … for docs … icons, typography"). New public hook
  `--area-design-card-room-size`: the room's height, set by a host whose frames share one height. A revealed frame with
  a room (controls over it on hover) then takes the controls' row and the mat under it into its room, so it stands as
  tall as its neighbours that keep the row. The Library's overlay frames (a document, a mark, a type sample) use it.
- 2026-12-05: **Boxed frames** (owner's container references, `~/Downloads/containers 3`, "redesign these exactly as they
  appear"). Measured from the 2× PNGs, halved:
  - Big frame 300 × 300: white, a 1 `#f0f0f0` edge, corner 16, mat 8, gap 8. Header 20: name 13 `#000` 4 in, fact 13
    `#6d6d6d`, Badge 14 tall (corner 6, 4 in, 11, `#259b35` on `#b4ffbe`: green-150 for the fill and `fg-success` for the words since 2026-12-23), 4 apart;
    the dropdown 61 × 20 (12 regular, 4 / 2 in, chevron 16), Copy and More 20 × 20 (icon 16, corner 8, `#f8f8f8`, no
    edge), 4 apart. Room from y 37, 282 × 254, corner 8, `#f8f8f8` (`bg-well`, `#f7f7f7`, since 2026-12-23, as the tools' fill).
  - Small frame 120 × 178: corner 12, a 1 edge, mat 4, square room 110 (corner 8); Copy and More over the room's top end, 4
    in, `#e8e8e8` over the room's grey and `#f8f8f8` over a picture or a colour (`--area-design-card-tools-fill`); under
    the room, 8, the name and the fact 12 / 14 each, 4, the status, the caption's 4 and the mat's 4. Text 9 from the edge.
  - Built as `caption="head"` and a boxed `stack`: the frame lays out its own rows in flow (flex column), the room takes
    what is left (`flex: 1`) or its ratio (`room`), and the design is placed inside the room with the room's mat as its
    margin (`placeDesign`'s new `kept`). Nested Button and Badge take the measured sizes from design-card.css (as Alert,
    Card and Panel size their nested Buttons); the Button gained no size.
  - New public hooks: `--area-design-card-tools-fill` (the header's and the stacked tools' fill) and
    `--area-design-card-margin` (a host's own margin round a placed design, in place of the layout's tenth or twentieth:
    the Library sets it on a screen whose frame already keeps a mat, so the screen stands 8 in as the reference's).
  - The references' copy (Title, Metadata, Badge, Button) is Figma's placeholder: the Library shows each element's own
    name, fact and status (In system, success; In progress, info), and a dropdown only where the kind has a choice.


## Rule pass, 2026-12-12

The boxed frames (2026-12-05) failed six system rules; each is fixed with no change at the defaults.

- The reveal's hover half sits under `@media (hover: hover)`; `:focus-within` stays outside it.
- The status badge's corner reads `--area-radius-small` (6 at the default Corner), so it follows the Corner setting.
- The stack's words take `--area-text-xs-leading` (14 at the default type), so they follow the Type setting.
- The header's least room between words and controls is `--area-ui-cluster` (8 at Default, 6 at Compact). The 8
  between the head, the room and the words holds at every density, as the mat does.
- The two literal colours and the 0.8 opacity now state their reasons on their lines.
- 2026-12-18: a Design card held by a ListBox item (`.area-list-box__item`) takes the option's selected edge and focus
  ring, as an Asset grid's item gives them to an Asset card. The app's every tile is now the boxed frame (head), so a
  grid of options (Colors, Typography) holds frames.

### 2026-12-22 · Revealed at once (SF-41, D-58)

- What a hover reveals (actions, a handle, a remove, a chevron, a bar) arrives at once and leaves on a fade; it faded in. One rule for every family: docs/MOTION.md, "Hover-revealed actions".

### 2026-12-23 · Status words at 4.5:1; the tools' own pairs (D-01, CD-25, C-13)

- The green status words read `fg-success` in both themes (owner, D-01). `#259b35` on `green-150` was 2.99:1; the pair is now 4.59:1 in light. The bright plate is unchanged. `tests/behaviour/suites/chat-design.test.mjs` holds 4.5:1 for green and blue.
- The frame's tool plate and ink are the neutral quiet Buttons' only. They were forced on every Button, so a solid one drew a black icon on its dark fill in light and none in dark.
- The room's well is `bg-well` (#f7f7f7); it was the literal #f8f8f8.

### 2026-12-23 · A card inside a card (review of Phase 3, R3-04)

- A variant's rules reach its own parts only. They were descendant rules, so a Design card used as another card's design (the gallery's own tiles) took its host's room, caption, scrim and reveal: a `room` card showed an empty well over its design, and a head or stack card's design went to the room's top start. Each rule now steps from child to child, at the weight it had. A card alone is unchanged. The gallery's "Caption, stack" tile gives its card `room`, the square room under which the frame grows: it had that only from its host's rules, and without it a square frame leaves the room what the words do not take. Test: `chat-design.test.mjs` (the same five cards alone, in a head card and in a stack card).

### 2026-12-23 · The tools own 24 (S4-04)

- The header's and the stacked tools' Buttons are 20 plates 4 apart; each owns a 24 target (`inset.css`), centred on it, so two never overlap. Nothing drawn moves. It stays 24 under touch, since their centres are 24 apart.

### 2026-12-27 · A long detail is cut (CD-26)

- A detail of free text ran past the card: 360 wide in 200, over its neighbour, and it left the name no room. It ends in an ellipsis as the name does. A short detail stays whole beside a long name, as before.

### 2026-12-27 · A press, forced colors, and words over the design (system review, C5C-03, 07, 12, 13, 31)

- A held press painted the same as hover: the hover rule had one class more. They weigh the same now, so a press drops the card; a press on a control inside keeps it raised.
- In forced colors a color keeps its paint, with an edge in CanvasText. It was an empty frame.
- Then open for the owner, answered 2026-12-28 (C5C-12): `overlay` with the default caption draws two lines of words on each other, 25 by 13 to 17. Set `caption="below"` with an `overlay`, as the tile does. A default of `below` was tried and put back the same day: it moved the name from 269 of 300 to 308, and a default look is the owner's to change.
- Then open for the owner, answered 2026-12-28 (C5C-13): `fill` with `scrim` and no `reveal` fades the well under the name, whose white reads 2.05 to 2.68:1 in light. Drawing the scrim only where the design runs under the words was tried and put back the same day: it took away a 45% scrim and the white name.
- A long name gives way before the detail, so a size reads whole (`200 × 640`).
- A `fill` frame with no controls at its head lost its picture; it fills the room.
- Then open for the owner, answered 2026-12-28: whether an interactive frame on a well or a surface, or a bare one, answers hover and press (C5C-19).
- Held by `tests/behaviour/suites/data-cards.test.mjs`.
- A card mounted where it is not displayed read no width, took its design for a fluid one and kept 16rem for it once shown (RV-05). It is measured only where it is displayed.

### 2026-12-28 · The owner's answers (P3-06, P3-22, P3-23, C5C-12, C5C-13, C5C-19)

- The owner took the recommendation on each.
- P3-06: the header's tools are concentric with the frame, corner 7 (was 6).
- P3-22: the room, and a filled design between rows, count the frame's edge: corner 7 (was 8), as Asset card counts it.
- P3-23: the Scrim tile holds its overlay shown. The card still waits for the pointer.
- C5C-12: a frame with an `overlay` puts its name below by default; a `caption` given still wins. The two were drawn on each other, 25 by 13 to 17.
- C5C-13: the scrim is drawn only where the design can run under the words. Over a `fill` that ends above the name, the name is in the text ink.
- C5C-19: an interactive frame, and a bare card, answer hover and press (States, above). They painted the same at rest, hovered and held.
- Held by `tests/behaviour/suites/data-cards.test.mjs`.

### 2026-12-28 · After the review of the owner's answers (RV2-03, RV2-04, RV2-05)

- The overlay's scrim followed `reveal` alone, so a small design in a revealing frame had white words on a darkened empty well, 2.41:1 in light. It is drawn now only where the placed design reaches under the words; elsewhere they are in the text ink.
- In forced colors a frame's and a bare card's hover and press show as a Highlight edge; they looked the same as at rest, and a color frame's edge went to a gray of its own.
- Then open for the owner, answered 2026-12-30 (RV2-03; the entry of that day below): where the scrim is right, over a white design it is still too light for white words, 2.05 to 3.03:1 in light and dark (a phone, a filled picture, a screen). The words need about 54% black behind them for 4.5:1; the scrim ends at 45 to 50% at the foot. A deeper scrim is a new look, so it was not built.

### 2026-12-30 · Forced colors: a chosen card in focus, the card look's hover (C7B-13, C7B-14)

- A chosen card in focus keeps a Highlight edge inside the ring; it looked the same as one that is not chosen.
- The card look answers hover and press with a Highlight edge, as the frame and bare looks do.

### 2026-12-30 · A deeper scrim (RV2-03; owner took the recommendation)

- One scrim for the overlay and for a name inside: from clear to 61% black where the words' row starts, then to 70% at the foot. They ended at 50% and 45%, straight, so white words over a white picture read 1.8 to 2.1:1 and the detail 1.6 to 1.8:1.
- The step is set by the row's padding, not by a share of the height, so the words stand on at least 61% at every type size and density.
- Over white, at types 12 to 16, light and dark: the name 1.82 to 2.03 → 6.19 to 6.39:1, the detail 1.63 to 1.75 → 4.67 to 4.73:1, an overlay's words 2.01 to 2.14 → 6.19 to 6.48:1. The trial's 60% left the detail at 4.48:1 at type 12, Compact, so it starts at 61%.
- The foot of every such picture is darker, a dark one too. The words, their inks and their places are unchanged.
- Held by the behaviour `data-cards` suite, read from the screen at each word's cap.
