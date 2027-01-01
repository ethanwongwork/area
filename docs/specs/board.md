# Board spec

**Captures:** `docs/research/captures/board/`
**Peers:** Tag (the column's value and tone), Count (the header's number), Card (a surface; the board card is lighter),
Description list (properties), Button (header and card actions), Avatar (people)

## Owner decisions

- 2026-10-10: "can you keep working, ill bring chrome to the front later" → Board, from the inventory's documents list
  ("DatabaseCard (board card with properties)"), because Notion's board is on screen at rest and captures with Chrome's
  window hidden (menus and hover don't).

## Job and boundaries

A board lays items out in columns by one value (status, owner): each column a header with the group's name in plain
text, a count Badge and buttons at the end, over a tinted list of cards and an optional "Add new" row; a card shows the
item's title, icon and a few properties, and opens the item. Not Table (rows and columns of fields), not Card (a standalone surface with media and actions), not a drag-and-drop
engine (dragging cards between columns is the app's; the board draws the result).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| column `color` | neutral (default), gray, brown, orange, yellow, green, blue, purple, pink, red: each Tag's ink of that colour; the tint, count, add row and the cards' ring follow | owner round 7: "custom colors rather than semantic. the default should just be neutral" | Notion colours each group with its option's colour |
| column title | plain text, the UI type at the strong weight | owner round 7: "doesnt need a badge title" | Notion's "No Status" column |
| column content | count (a soft Badge); header `actions`; an "Add new" row (`onAdd`, `addLabel`) or a custom `footer` | owner round 7 | Notion's count and "+ New page" |
| card content | icon; properties; hover actions | Notion's page icon, property row, edit and more buttons | Notion |

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| notion | target product | A board view: five columns (default, purple, blue, yellow, green), their headers, cards with an icon, a wrapped card | app.notion.com, the owner's "tasks" database, read-only, 2026-10-10 | evidence only | `notion--board-header-{none,tag}`, `notion--board-group`, `notion--board-card-{icon,wrapped}` |
| chatgpt, figma | target products | not found: no board view | — | — | — |

## Anatomy

```
notion  column 276 wide, 12 apart (288 pitch)
          header 276 × 40, the tone's tint, radius 10 10 0 0, 0 8 padding: a button (3 inset) holding the tag (20, 0 6, radius 4,
            14 500, the tone's 14% plate and ink) · the count (20, 0 6, the tone's light ink) — or plain text and a muted count
          body .notion-board-group: the tint, radius 0 0 10 10, 0 8 8; cards 8 apart
            card 260 × 40, white, radius 10, 0 4 12 rgba(25,25,25,.027), 0 1 2 rgba(25,25,25,.02), a 1px ring in the tone at 8%
              a (link) > div 8 10: a 24 icon button (radius 5, an 18 page icon) · the title 15/22.5 500
              actions: absolute top 8 right 8, white plate radius 4 with a lift: edit, more (28 × 24)
        tints: default rgba(66,35,3,.03), purple rgba(98,3,161,.03), blue rgba(0,128,213,.047), yellow rgba(207,175,0,.063),
          green rgba(3,87,31,.035)

area    div.area-board[role=group][aria-label] (flex, 12 gap, scrolls sideways)
          section.area-board-column.--{color} (276, aria-labelledby its title; the colour's ink mixed at Notion's alpha;
                                               corner radius-row + 8 × radius-concentric, 16 at the default)
            div.__header (min 40; padding 18 start (8 + the card's 10), 8 end; 6 gap): span.__title (UI, strong) ·
                         Badge.__count (soft, sm) · div.__actions (at the end, 2 apart)
            ul.__cards (0 8 8, 8 gap) > li.area-board-card (8 10, 4 gap, bg-surface, radius-row (8, 6 compact),
                                                             shadow-edge + shadow-resting + the colour's 8% ring)
              div.__heading (gap-md): span.__icon (one UI line square, icon-md glyph, muted) · a.__title (UI, strong;
                                      its ::after covers the card)
              div.__properties (wrap, 4 gap, muted)
              div.__actions (24 squares = ui-row − 8, centred on the title's first line, as far from the end as from
                             the top; on the card's paint with a 24 fade before them; on hover, focus or an open menu)
            div.__footer (0 8 8) > button.__add (full width, min ui-leading + 16, 8 10, radius-row): span.__add-icon · label
```

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| column | 276 wide, `gap-row` apart (8 / 12 / 16; 12 at the default) | Notion 12 | — |
| tint | the hue's translucent ground, `hue-<hue>-bg-translucent` (components audit D5): half the tone's resting tint over what is behind (`color-mix(<tone>-surface 50%, transparent)`), so Tone tint reaches the column; neutral keeps a 3% wash of the default ink | owner 2026-11-03 (Tag and Board on the tone tokens) | was the tone's ink at 3–6.3% per colour |
| header | the region bar (inset.css, plan B4.1): 38 / 40 / 44 at type 13 Compact / Default / Comfortable (40 measured), the title 18 from the column's edge (on the cards' text), the count 6 after it, actions at the end | Notion; owner round 7 | It was 40 at every density |
| title | plain text, UI type, `weight-strong` | owner round 7 ("just regular text") | was a Tag in the column's tone |
| count | a soft Badge sm; in a colour, that tone's soft Badge: its resting tint under its words (`<tone>-surface`, `fg-<tone>`); neutral: muted, darkened with a light page | owner round 7; 2026-11-03 | was the colour at 12% under the colour's ink |
| add row | "Add new": full width, start-aligned, a card's size (8 10, min 36 at type 14), `radius-row`, the add glyph; neutral: muted, hover `bg-hover-track`, pressed `bg-pressed-track` (plan B7.4); in a colour: the tone's words, hover and pressed the tone's own hover and pressed tints | owner round 7; 2026-10-12; 2026-10-16; 2026-10-18; 2026-11-03 | hover and pressed were the ink at 6% and 12% |
| card | `inset-surface-sm` less 2 by `inset-surface-sm` padding (6 10 / 8 10 / 12 14 at type 13 Compact / Default / Comfortable; 8 10 at the default), `bg-surface`, `radius-row` (8 at the default, 6 compact), `shadow-edge` + `shadow-resting` (Elevation's resting role) and the colour's 1px ring at 8% (Contrast takes it to the card frame, or the colour's ink) | Notion; owner 2026-10-18 (corner) | Notion's corner is 10; Area's row plate is 8 |
| card title | UI type, `weight-strong` | Notion 15/22.5 500 | Area's ramp has no 15 |
| icon | `icon-md` glyph in a square one UI line tall, `fg-muted` | Notion's 18 icon in a 24 button | Area's UI icon in a box one title line tall |
| card link | the title is the link; its ::after covers the card | Notion's whole card is a link | Lets actions be separate controls (no button inside a link) |
| actions | Nav's row actions: 24 squares (`ui-row` − 8) centred on the title's first line, ink-only hover, on the card's paint with a 24 fade, shown on hover, focus or an open menu | Nav (owner rounds 27, 29); ChatGPT's sidebar fade | Was Notion's white plate with a lift and the floating frame until round 30 |
| hover | neutral: the card darkens to `bg-component-hover`; in a colour, the colour at **6%** in the surface; ink fixed | Notion, measured 2026-10-12: the column's tint laid over the column (purple L 0.960, chroma 0.015) | 6% caps every colour at Notion's chroma (Area's Tag inks are more saturated: 8% gave purple 0.020) and puts the gray column on the neutral #f3 |
| corners | column = the frame recipe's around corner, the card corner + 8 × `radius-concentric`, never rounder than `radius-container` (**16** at the default; 20 at Pill, was 22), card and add row `radius-row` (**8**, 6 compact: a row in its column, as a Menu's rows), actions plate `radius-floor` (4) and its buttons the card's corner less their inset, floored | Area's concentric rule (DESIGN_SYSTEM.md "Size and shape") | Notion draws 10 and 10, not concentric |

## States

| State | Change | Evidence |
|---|---|---|
| card hover | neutral: `bg-component-hover`; in a colour: the colour at 6% in the surface; ink fixed; actions show | owner round 8, 2026-10-12 |
| card pressed | neutral: `bg-component-pressed`, the row press; in a colour: 9% (7% in dark); not while its own actions are pressed | interaction polish 2026-10-16 |
| card focus | the focus ring round the card (from the title link's `:focus-visible`); actions show | — |
| card actions | ghost, muted ink, no plate; hover and pressed raise the ink to `fg-default`; stay shown while their menu is open | owner round 30 |
| add hover / pressed | see Decisions › add row; focus ring on the button | interaction polish 2026-10-16 |

Cards and the add row are not selectable.

## Behavior and accessibility

The board is a `group` (`role`, overridable), so the `aria-label` you give it is read. Each column is a `section`
labelled by its title (`aria-labelledby`); the cards are a list (`ul` / `li`). A card's title
is its link and its `::after` covers the card; focus shows Area's ring around the card and reveals the actions, which are
their own buttons. The card's icon and the add row's glyph are `aria-hidden`. The add row is a `button`. Dragging is not
built in.

## Visual pass

Gallery, light: columns tint per tone, cards lift on the tint with the tone's ring; actions appear on focus at the card's top
end; a card with a Tag, a date and David Tee's avatar wraps its properties under the title.

## Verification

- 5 Notion captures (redacted, read-only).
- `npm run build`, `build:docs`, `typecheck`, `board.test.mjs` (2).
- Unverified: Area captures for a comparison table, Notion's hover and drag states (Chrome's window was hidden), dark
  mode (Notion's dark tints not measured), screen readers.

## Open questions

Resolved 2026-10-12 (owner, review round 21: "go with your recs"):

1. Card radius: Area's container corner (12), so cards match Card and Panel; the column is now concentric with it (20).
   — superseded 2026-10-18: cards and the add row take `radius-row` (8), the column 16.
2. Count in the tone's ink: superseded in round 8, when the count became a soft Badge that takes the column's colour.

## Review note, 2026-10-10

- **What changed:** New component. Board is Notion's board view: columns side by side, each headed by a coloured tag and a
  count, with white cards that show a title, an icon and a few properties, and edit buttons on hover.
- **Why:** It was on the Notion list, and the board is something I could measure while Chrome stays in the background.
  The sizes, tints and card shadow are Notion's; the tags, counts and buttons are Area's own.

## Round 8 (2026-10-11): made Area's

Owner, round 7 (rethink), applied:

| Slot · property | Area value | Was | Reason |
|---|---|---|---|
| title | the group's name in plain text, UI type 500, starting on the cards' text (18 from the column's edge) | a Tag in the column's tone | "it doesnt need a badge title at the top, just regular text" |
| header buttons | `actions` at the header's end (the demos: add and more, ghost sm icon Buttons) | Notion shows them on hover | "add buttons to the right side" |
| count | a soft Badge sm; in a coloured column its plate and ink take the colour (12% / the colour's ink) | Count, muted | "make the counter a badge instead" |
| colours | `color`: neutral (default), gray, brown, orange, yellow, green, blue, purple, pink, red, each Tag's ink of that colour | `tone` with semantic names | "focus on the colors as just custom colors rather than semantic. the default should just be neutral" |
| add row | `onAdd` shows "Add new" (`addLabel`): full width, start-aligned, a card's size (8 10 padding, 36 tall, container corner), the add glyph; muted in neutral, the colour's ink with a 6% / 9% hover / pressed plate in a colour (8% / 12% until 2026-10-12) | Notion's "+ New page" button | "the new page button should be add new ... full width but still left aligned, same size as the blocks above it ... colored like the custom color" |

## Review note, 2026-10-11 (round 8)

- **What changed:** The column header is now the column's name in plain text, a count badge and add / more buttons at
  the end. Colours are named colours (gray to red) with neutral as the default, and the count, tint and an "Add new" row
  at the bottom follow the colour. "Add new" is a full-width row the size of a card, its text at the start.
- **Why:** You asked to move it away from Notion's look: no tag as the title, buttons on the right, a badge for the
  count, plain colours instead of status names, and a full-width add row in the column's colour.

## Review note, 2026-10-11 (round 9)

- **What changed:** in a coloured column, hovering a card now tints it with the column's colour instead of grey. It only
  shows on hover, so the page lists the tiles as unchanged: hover a card in the purple, blue or green tile.
- **Why:** you asked for the hover to be coloured too. It uses the same strength as the coloured "Add new" row's hover.

## Review note, 2026-10-12 (consistency pass)

- **What changed:** The edit / more plate that appears on a card has the thin frame every floating surface has. A card in a coloured column hovers lighter (the colour at 6%, was 8%), and the add row with it (6% / 9%). The column's corners are rounder (20, was 12) so they follow the cards' corners evenly, and the edit / more plate's corners are tighter (4, was 6), following the card's.
- **Why:** In dark mode the plate was the card's own colour and its shadow doesn't show on near-black, so it couldn't be seen; Menu, Popover and the other floating surfaces draw this frame for the same reason. Notion's plate has one too. You said the hover looked too dark. Measured on Notion: a hovered card takes its column's own tint, about as light as Area's 8% but far less saturated; at 6% every colour stays within Notion's saturation, and gray lands exactly on the neutral hover. You asked about the corners: the card (12) sat 8 inside a column with the same 12 corner, so the gap widened at each corner; Area's rule makes the outer shape the inner corner plus the gap (12 + 8 = 20), and the plate 8 inside the card the card's corner less 8 (4, as Notion's).

## Review note, 2026-10-16 (round 30)

- **What changed:** a coloured column's count and "Add new" text follow the ground: a touch darker on a gray light
  page, lighter on the lightest dark grounds. The neutral column's count darkens on a gray page too. Defaults
  unchanged.
- **Why:** their plates are translucent over the column tint, so they deepened on a gray page (4.18:1 at 90) and
  lightened at dark 24 + 8 (4.06:1). Look at **Gray page** and **Lightest dark**.

## Review note, 2026-10-17 (round 31)

- **What changed:** a card's edit and more buttons no longer sit on a white box. They appear on the card itself, as a
  sidebar row's buttons do in Nav: 24 square, centred on the title's first line, grey at rest and darker under the
  pointer, with no grey plate. A long title fades out under them.
- **Why:** your note on round 30. The white box read as pasted onto the tinted hovered card, the edit button's hover
  filled half of it, and in dark the box was darker than the hovered card. Nav's rule, which you approved, says a row
  that already shows the pointer doesn't need a second plate; ChatGPT's sidebar fades the title the same way.

## Interaction polish, 2026-10-16

Cards press at `bg-component-active`, or 9% of a coloured column's colour (7% in dark, where 9% left a tinted badge at 4.41:1 at dark 24 + 8) (they pressed with the hover); the card's actions press on their own. The add button presses at 7.5% black in light (its muted label at 4.53:1 on a gray column) and `bg-pressed` in dark, or 12% of the colour (was 9%). Cards and the add button are not selectable. See [interaction polish](../research/interaction-polish-2026-10-16.md).

## Review note, 2026-10-21

- **What changed:** Its resting shadow is one tight layer, `0 1px 2px -1px` at 8% (ChatGPT's sm), instead of a soft two-layer haze at 1.5%.
- **Why:** your picks on the state page (2026-10-21), now the defaults of the new state settings (Inspector: Stroke, Shadow, Fill) (Rest shadow d). Nothing else on it changed.

## Feedback log

- 2026-10-10 · owner: "can you keep working, ill bring chrome to the front later" → Board from Notion's board view; 13
  gallery tiles, in review.
- 2026-10-11 · owner, review round 7 (rethink): "are there any ways you can differentiate it from notion, maybe it doesnt need a badge title at the top, just regular text, also add buttons to the right side, make the counter a badge instead. and just focus on the colors as just custom colors rather than semantic. the default should just be neutral. also the new page button should be add new, and the button should be full width but still left aligned, same size as the blocks above it. also for the custom colored versions the button backplate and/or text should be colored like the custom color" → reworked (see the round-8 review note).
- 2026-10-11 · round 8 → plain title, Badge count, header actions, `color` (custom colours, neutral default), "Add new"
  row (`onAdd`, card-sized, coloured) → Board.tsx, board.css, manifest (`color`), demos, tests.
- 2026-10-11 · owner, review round 8 (needs changes): "hover state of the board cards should be colored too?" → in a coloured column the card's hover is the column's colour mixed into the surface at 8% (the add row's hover strength); neutral columns keep `bg-component-hover`.
- 2026-10-12 · owner, review round 9: approved → Complete in `component-status.mjs`.
- 2026-10-12 · consistency pass (owner: "a consistency and cohesion pass on all the components ... stroke values and how they are used") → the card actions plate draws the floating frame, `border-float` as an inset outline (board.css). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · owner, 2026-10-12: "the hover state here seems too drastic/dark. is the corner radius for this component correct too?" → card hover 6% (was 8%) and add row 6% / 9% (was 8% / 12%), from Notion's hover measured read-only on the owner's "tasks" board (purple, blue and default columns: the hovered card's fill is the column's tint); the column's corner is concentric with its cards (`radius-container` + 8 × `radius-concentric`, 20), the actions plate concentric inside the card (4) with its buttons (board.css). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · owner, review round 21 (components21): approved with the open questions' recommendations ("go with your recs"), no change → Complete in `component-status.mjs`.
- 2026-10-14 · owner: "continue working on the next axis" → Surface is one number, the frame's width: `1` (Default) or `0` (Borderless) (was `outlined` / `borderless`; axes/surface.ts). At 0 the board card, and its floating actions, lists the Surface axis's `shadow-edge` first in its box-shadow, ChatGPT's frameless-menu edge (`0 0 1px` black 62%, and in dark an inset `0 0 1px` white 20%; captured 2026-10-13), so it keeps an edge at Elevation 0 and in dark, where it had none. Owner approved ("go with your recs"), review https://claude.ai/artifact/L4TCF2W5zcjvBK7xZmaDBN (docs/research/surface-2026-10-14.md).
- 2026-10-16 · owner: "go with your recs, fix them in that order" (after the Layers sweep, docs/research/layers-2026-10-16/sweep/README.md) → a coloured column's text (its count and its add row) reads one private `--_ink` that follows the ground: in light it darkens by the vivid inks' page darken (`layer-light-vivid-darken`), in dark it lifts as Tag's labels do (`layer-dark-tint-lift`). Their plates are translucent over the column tint, so they deepened on a gray page (green count 4.18:1 and yellow add row 4.45:1 at light 90) and lightened at dark 24 + 8 (brown 4.06:1). The neutral column's muted count takes the same light darken (4.36:1 at 95 + 0). Defaults unchanged.
- 2026-10-17 · owner, review round 30 ("needs changes": "cardactions"; "cardactions need to be fixed", with a screenshot of the hovered card) → card actions take Nav's row-action rule (nav.css; rounds 27 and 29): nested squares the row less 8 (`ui-row` − 8, 24 at type 14), centred on the title's first line and as far from the end as from the top, ghost with an ink-only hover (muted to default, no plate), on the card's own paint (`--_card-bg`, the hover and the column tint included) with a 24 fade before them, which covers a long title's end as ChatGPT's sidebar does. Was Notion's white plate with the float lift and `border-float` frame, its buttons' hovers filling it; in dark since the Layers the plate was the card's resting tone, darker than the hovered card. Also kept visible while the more menu is open. cohesion.test pins the rule for Nav and Board.
- 2026-10-18 · owner: "the board component radius looks too round compared to the other components" → measured at the default: the column was 20, the roundest surface in the system (Card, Dialog, Composer 16; Panel, Menu, Popover, Code block 12), as its cards took the container's 12 and the column added the 8 between. Cards and the add row now take the row plate's corner (`radius-row`, 8; 6 compact), a row in its column as a Menu's rows in their list, and the column stays concentric at 8 + 8 = 16. The card's tone ring follows Contrast (board.css).

## Review note, 2026-11-03 (tone tokens)

- **What changed:** a coloured column's ink is its tone's words (`fg-<tone>`: orange warning, yellow caution, green success, blue
  info, purple discovery, red danger, plus gray, pink, brown); its ground is half the tone's resting tint; its count is the
  tone's soft Badge and its add row's plates the tone's hover and pressed tints.
- **Why:** owner, "Yes, move them": Tone tint and Tone contrast now reach Board, and a column matches its Tag and Badge.
- **Checks:** layers.test.ts holds every column's words at 4.5:1 on its ground on every light page and dark layer step.

### 2026-11-07 · Every hue's roles (components audit D5)

A column reads the hue role table (`--area-hue-<hue>-<role>`, packages/tokens/src/semantic/hues.ts; DESIGN_SYSTEM.md, "Every hue has the same roles"): `--_color` is `hue-<hue>-text`, the count's tint `hue-<hue>-bg`, and the ground
`hue-<hue>-bg-translucent` (the base rule paints `--_ground`, no longer `color-mix(--_surface-tone 50%, transparent)`).
The values are unchanged. The tints' hover and active steps are the add row's plates (they were dropped here as unread, and the add row drew no
plate in a coloured column until 2026-12-22, SF-16). The card
ring keeps its Cards-stroke formula; at the defaults it equals `hue-<hue>-border-translucent` (the words at 10%).
- 2026-11-11 · system evaluation A8.2 · the add row is a row (`ui-row`: 30 at the default, 28 Compact; was 34 at every density), its text the row's room from the top.

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** The column's add row draws its ring inside, as a row (A6.2).
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

### 2026-11-13 · Frame recipe (system plan, Phase 2, B1.1, B1.2)

- The column's corner is the frame recipe's around corner: unchanged at Corner 10 (16), capped at the container (20
  at Pill, was 22). A card's title is the shared item name (strong; no visual change).

## Density (plan B8.2), 2026-11-14

Space between pieces reads a density role (DESIGN_SYSTEM.md, Size and shape; `density.test.mjs`). Values at type 13
Compact / Default / Comfortable; each is whole at type 12 to 16 and every density, and the default is unchanged unless said.

- Columns `gap-row` apart (8 / 12 / 16). The column's inset, the space between cards and the column's mat are a cluster
  (6 / 8 / 10); a card's and the add row's sides `inset-surface-sm` (8 / 10 / 14), the card's block 2 less (6 / 8 / 12), so
  the column title starts on the cards' text: 14 / 18 / 24. The header's title-to-count gap is `ui-stack` (4 / 6 / 8).
  The header's 40 height is measured, the same at every density. The column's around corner follows its mat (14 at Compact).

## Shared bars and corners (plan B4), 2026-11-14

- B4.1: the column header is the region bar (`--_hb-region`, inset.css): 38 / 40 / 44 at type 13 Compact / Default / Comfortable. It was 40 at every density.

### 2026-11-14 · Shared parts, leftovers (system plan, Phase 2, wave 3)

- Decided, not built: the add row's icon-to-label gap and the card heading's icon gap read `gap-md` (4 / 6 / 8, a density role, so the lint passes them); by the row table they are row icon gaps, `ui-cluster` (6 / 8 / 10), which would move the default 6 → 8. Left for the owner.
- Why: docs/research/system-evaluation-2026-11-11 (plan B6.1, B6.5, B8.2, B2.2; README §5, phase2/leftovers.md); the owner took every recommendation on 2026-11-11. Fix the rule, not the instance.
- Verdict: awaiting the owner.

## Selection paint (plan B7.4), 2026-11-14

- The neutral add row presses at `bg-pressed-track` (was #00000013 in light).

## Motion pass, 2026-12-09

- Add new gives under a pointer press by the wide amount, as a full-width Button, and its words keep their size: they sit in `__add-label` (`give.css`; docs/MOTION.md, "Feedback"). Its place is unchanged.

## Interaction pass, 2026-12-15

- The board's `aria-label` sat on a `div` with no role, so assistive tech dropped it. `Board` now renders
  `role="group"` (a `role` you pass replaces it): a set of columns read together, each column its own named region.
  `region` was not used: a page with several boards would fill the landmarks list. Nothing drawn changes.
- Held by `tests/behaviour/suites/board.test.mjs` ("the board is a group named by its aria-label") and
  `packages/react/tests/board.test.mjs`.

## A neutral card's press, 2026-12-22 (system review, SF-05)

- A neutral card presses at `bg-component-pressed`, as every row does. It pressed at the selected fill, one small step past
  hover (C-09 in `docs/research/system-review-2026-12-22`). Coloured columns are unchanged.

- 2026-12-22 · SF-13 (D-24) → a card has no border, so it draws the resting rim itself (`shadow-resting-rim`) in dark; its
  look there is unchanged.

### 2026-12-22 · Hover is half the track's press (SF-22)

- System review, decision D-13: a mouse press is always a hover too. On a control's own track the hover wash had reached the capped press, so a press showed nothing: hover is now `bg-hover-track`, half of `bg-pressed-track`.

### 2026-12-22 · Words sit on their icon's centre (SF-17)

- System review: words beside an icon, a mark or a Button took an untrimmed line, so they sat 0.26 to 0.62 high of it. They take the line slot (`inset.css`, "One centring model"); heights are unchanged. Measured by `scripts/rendered/rules/cap-centring.mjs`.

### 2026-12-22 · One quiet row action (SF-31)

- The rule moved to `button.css`, shared by the four. Queue's and Edit summary's action now holds the default ink while a menu it opened is open.

### 2026-12-22 · Revealed at once (SF-41, D-58)

- What a hover reveals (actions, a handle, a remove, a chevron, a bar) arrives at once and leaves on a fade; it faded in. One rule for every family: docs/MOTION.md, "Hover-revealed actions".

### 2026-12-22 · Hover-revealed actions on the one corner rule (D-58)

- A row's, a card's or a picture's action reads inset.css, "A corner control": the corner round it less its distance, never under the floor. Nav, Tree view and a Board card keep their values; a Board column's action is 9 (was 8), a prompt suggestion's dismiss and a picture's hover action 4 (were 8).

### 2026-12-22 · Forced colours, one pass (SF-24)

- What stands on the system selection is HighlightText; colour that is the content keeps its paint with a CanvasText edge; a frame or line drawn as a fill comes back at one width; disabled is GrayText at full strength; invalid is a dashed CanvasText edge. The rules: docs/CONTRAST.md, "State and forced colors".

### 2026-12-23 · A list without markers (system review, DA-32, S7)

- A column's cards say `role="list"`. The properties example's Avatar is the extra small one, as tall as the Tag beside it.
- The card's ring was measured again at 1x on four fractional positions, light and dark: one pixel each time, so it stays a shadow.

### 2026-12-27 · The card's ring stays a shadow (S7)

- Sampled at 1x, 1.25x, 1.5x and 2x, Stroke width 0, 1 and 2, light and dark: at every fractional layout position tried (0, 0.25, 0.4, 0.5, 0.75) the shadow ring paints the same device pixels as at a whole one, and at 1.25x and 1.5x the same as an outline does. Under a fractional `translate` it spreads over two pixels, and so do an outline and a border, so no other way of drawing it is sharper.

### 2026-12-27 · Where a card's props go (system review, C5C-23)

- `className` goes to the card; `style`, the ref and every other prop go to its link. The prop comment says so.
