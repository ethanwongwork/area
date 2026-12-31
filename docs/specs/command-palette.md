# Command palette spec

**Captures:** `docs/research/captures/command-palette/`
**Peers:** Combobox (the field–list contract), Menu (rows), Dialog (scrim, lift, corner), Kbd

## Owner decisions

- 2026-09-26: "do each of them subsequently" — second in the product-specific inventory.

## Job and boundaries

A search field over a list of actions and places, opened from anywhere with a shortcut:
narrow by typing, move with the arrows, run with Enter. Not Combobox (it picks a value for
a field; a palette runs things and closes), not Menu (no search, opened from a trigger).
Notion's slash menu and ⌘K search, ChatGPT's chat search and Figma's quick actions are all
this shape. Since 2026-11-07 (components audit V4) a result can carry its path and a preview shown beside the results,
the typed text is marked in every result, and a command that asks for more opens a step of its own.

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| presentation | modal (default), inline | Notion's is modal; inline for embedded search and docs | Notion |
| composition | groups, icon, description, shortcut, disabled row | Notion: date groups, page icons, parent after the title | Notion |
| item `path` | a result's place, after its name, muted, shortening first | V4 | Notion's search: the path after an em dash, 12px tertiary |
| item `preview` | the active row's preview in a pane beside the results | V4 | Notion's search: the preview pane, 1006 wide with it on |
| item `items` | a step: the command's own list, with Back | V4 | Cursor's quick input title bar with Back |
| matches | the typed text marked in the strong weight | V4 | Cursor's quick input `list-highlightForeground` |
| footer | key hints (default), custom, none | Notion's footer hint row | Notion |
| state | highlighted, empty | — | Notion |

## Sources

| Id | Type | What | Link | Captures |
|---|---|---|---|---|
| notion | target product (primary) | "Search or ask" palette, opened from the sidebar, nothing typed or opened | app.notion.com, 2026-09-26 | `notion--search-palette--open--light` |
| wai | pattern | combobox with a listbox that is always shown | w3.org/WAI/ARIA/apg/patterns/combobox/ | — |

| chatgpt | target product | "Search chats" palette, ⌘K, nothing typed (titles redacted) | chatgpt.com, 2026-09-28 | `chatgpt--search-palette--open--light` |

ChatGPT's search could not be captured on 2026-09-26 (the tab stopped responding); captured on
2026-09-28 with the window visible.

## Measurements (Notion)

```
dialog     1006 × 700, radius 20, rgba(255,255,255,0.9) + blur(40), shadow 0 24 48 24%,
           0 4 12 14%, 0 0 0 1 ring; 77 from the top of the page
search     row 48 tall; field 24 tall 12 in; text 16/24; icon square before it (text at 50)
filters    row 44, padding 10 12; chips 24 tall, pill, 14px muted
list       600 wide column, padding 0 10; groups padding 4
heading    12/14.4 500 muted, row padding 0 8
row        36 tall, radius 12, padding 4 8; icon 20; text 14/16.8; trailing hint 26 × 14
highlight  5% warm black (rgba 33,27,23 / 0.05)
```

## Decisions

| Slot · property | Area value | Basis | Reason when it differs |
|---|---|---|---|
| width | 600, or `--area-command-palette-inline-size` (plan B6.3) | Notion's list column | Notion's preview pane (406) is left out |
| position | 77 from the top, centred; max 700 tall | Notion | results grow downward from a fixed field |
| surface | Dialog's: border, opaque surface, the Elevation axis's modal role `--area-shadow-modal`, as Dialog, scrim 13% | dialog.md | Notion's translucent blur is not in Area's surfaces |
| corner | the modal corner, `radius-container` (16 at the default), with the rows concentric inside it: the list's padding is the corner less the rows' (8 + 8), never under 4 (popup.css, "Overlay corners"; plan B6.3, 2026-11-14) | One corner per role: a modal beside Dialog's 16; the rows keep a row's corner | It was Menu's 12 with a 4 padding, a list beside the 16 of every other modal (S14, VN22) | Notion 20 with 12 rows in a 10 inset; ChatGPT and Notion draw their palettes larger than their menus (corner 16–20, rows 36–48, audit D-23); Area keeps the list model (12 / 32) |
| search row | the tool bar and its rule (inset.css, plan B4.1): 39 / 47 / 55 at type 13 Compact / Default / Comfortable (it was 48 less 8 a density step, 40 / 44 / 52), 16/24 text; the glyph on the rows' icon column (13 from the edge), the typed text on their text column (41), the rows' icon-to-label gap `--area-ui-cluster` after the glyph (`--_menu-gap`; plan B2.3), rule under it | list pass | Notion puts its field 12 in |
| rows | Menu rows (`ui-row`, 5% wash), icon 16, the cluster gap (`--area-ui-cluster`, 8, Compact 6; labels at 32 / 30; plan B2.3) | menu.md | Notion's 36 rows and 20 icons belong to its larger scale |
| group headings | Menu's label rows: a row tall, the rows' size at 500, muted (Nav's label, 2026-10-22), on the icon column; groups 2 apart like rows | list pass: one list model; Menu labels 12/16 (2026-09-27) | Notion 12/14.4 medium; ChatGPT 14/20 regular |
| description | muted, after the label, trimmed to its cap like the label so the two share a baseline (inset.css) | Notion (a page's parent) | Round 81: centred on its own line box it sat 0.6px above the label's baseline |
| empty state | Menu's empty line (`.area-menu__empty`): a row tall, muted, on the glyph edge (plan B2.6, 2026-11-13) | audit D-24 A (owner 2026-09-30): one empty-state row everywhere | Was a centred 96 block |
| shortcut | Kbd small, quiet, at the end; renders like Menu's string shortcut (UI font 12/16 400, muted, unboxed; kbd.css:89-102) | Kbd; Menu | Was the keyboard face at 500 until audit S12a |
| footer | key hints (↑ ↓ Move, ⏎ Open, Esc Close) as static text: small keycaps one ui-cluster from their words, ↑ and ↓ 2 apart, 16 between hints (compact 12), the keycaps on the rows' icon column, the footer padded by that column (12) all round | Raycast, Linear, VS Code quick open, Spotlight | owner round 68: static, not buttons (they were buttons from 2026-09-28) |

- Notion's 77 from the top is named once, `--_palette-top`, read by the modal's margin and both block caps; 600, 700 and 1006 stay on their lines, each marked fixed at every type (a placement and extents in the window).

## Visual pass

2026-10-28 (round 81; desktop app, the Stage at 100%, 2x, light and dark): a row's description sat 0.6px above the
label's baseline. The label is trimmed to its cap (inset.css) and the description wasn't, so centring the two boxes
parted their baselines. The description joins the text-slot trim; a sweep of every family's tiles for text side by
side in a centred row found one more (Popover's step count), fixed the same way. The empty row's inset (2.4 past the
group labels' column) was checked and kept: it is the text-only row inset (audit D-24), and no row shows beside it.

2026-09-28 (batch 18), live in Claude in Chrome, opened with ⌘K and closed with Escape:

| | Notion (search) | ChatGPT (search chats) | Area |
|---|---|---|---|
| surface | 1006 × 700, corner 20, white 90% + blur 40, 0 24 48 24% lift | 720 × 460, corner 16, white, 1px 10% edge | 600 wide (modal), corner 12, Dialog's surface and lift |
| field | 16/24, 12 in, text at 50 | 16/24, 24 in; a 65-tall header with a rule and a 36 close | 16/24, 48 row, glyph on the icon column, rule under it |
| headings | 12/14.4 500 muted | 14/20 400 muted, 24 in | 12/16 400 muted, 32 rows |
| rows | 36, corner 12, icon 20, 14/16.8 | 48, corner 12, 12 in, icon 20 at 18, 14/20 at 56 | 32, corner 8, 4 in, icon 16, 14/20 |
| highlight | 5% warm black | (none until hovered) | `bg-component-hover` #f3, Menu's row plate (surface.css:1025-1026) |

Notion re-measured the same as 2026-09-27. Type matches both products (16/24 field, 14 rows,
muted headings between Notion's 12 and ChatGPT's 14). Area's rows and corner follow the one list
model (Menu, Combobox, Context menu); both products draw the palette larger than their menus
(corner 16–20, rows 36–48). No change; open for the owner: a palette-specific scale (larger
corner and rows) would part it from the list model.

## Behavior and accessibility

The dialog is a native modal `<dialog>` (focus trapped, inert page); the field is
`role=combobox` with `aria-expanded=true` and `aria-activedescendant` on an always-shown
`role=listbox` of grouped `role=option` rows. Focus stays in the field. ↓/↑ move (wrapping,
skipping disabled rows), Ctrl+Home/End jump, Enter runs the highlighted row and closes
(unless `keepOpen`), Escape clears the query, then leaves a step, then closes, a click on the scrim closes. A row
with `items` opens a step instead of running (its `onSelect` still runs): the field empties, its placeholder becomes
the item's, the trail of steps sits muted before the typed text (`aria-describedby` on the field), Back takes the
search icon's place, and Escape or Backspace in an empty field goes back; the step's name is announced. A closed
palette opens at its first list with an empty search, however it closed; a page that holds `query` decides for itself.
Inline, Escape clears the search, then leaves a step, and with neither it is the page's.
`hotkey="mod+k"` toggles it (⌘ on Apple platforms, Ctrl elsewhere).

**State hooks (manifest).** `open` is the modal dialog's own `[open]` (`stateAttributes: { open: "open" }`): the entry and exit read it (`surface.css`, the dialog and palette rules).

## Verification

- Headless Edge, real keys and pointer (`scratchpad/palette.mjs`): ↓↓ from Roadmap reaches
  Research notes; "s" narrows to four and highlights the first; ↑ wraps past disabled Trash
  to Settings; the modal opens from its button with focus in the field, "copy" leaves Copy
  link; the modal sits 77 from the top, 600 wide, corner 16 (now 12, the list model's row radius + inset; command-palette.css:30), rows 8; Escape clears then
  closes; ⌘K opens with focus in the field; Enter runs and closes.
- React test: roles, grouping, disabled row, spoken shortcut, empty state.
- Unverified: dark theme, screen reader output, IME.

## Open questions

- Filter chips (Notion's "Title only", "Created by") and a preview pane are left for a
  recipe; the palette takes a custom footer but no header slot yet.

## List pass (2026-09-26)

Owner: "are the controls at the bottom of command palette correctly sized or even usable?
make sure the gaps and margins for all of these menus and dropdowns and lists are
intentional and consistent." The footer items were keyboard hints, not controls: nothing in
them was clickable, and they were hidden from assistive tech (the keys are announced by the
field). *Superseded: each hint is now also a quiet button (↑ / ↓ move, Open runs, Close closes;
command-palette.css:125-142; see Decisions, footer).* Measured before: list inset 8 (Menu 4), rows at 9 and icons at 17 (Menu 5 / 13),
search icon 16, footer 13, group labels 24 tall at 12px. After, one list model for Menu,
Combobox, Command palette and Context menu: inset 4, rows 32 two apart, row radius 8,
corner 12, labels as 32 rows on the icon column, icon-to-label 12. Palette columns measured:
search icon 13 = row icon 13 = label 13 = footer 13; typed text 41 = row text 41.

## Working footer (2026-09-27)

Owner: "the controls at the bottom of command palette still don't do anything." The hints
are now pointer buttons for the same actions as their keys (`area-command-palette__hint-button`).
Verified in the gallery with pointerdown + click: ↓ moves Roadmap → Design tokens → Research
notes, ↑ moves back, Close closes the modal, Open runs the highlighted row and closes; focus
stays in the field throughout. Measured: first keycap on the rows' icon column (46 = 46),
"Move" ink to the Open keycap 16. Unverified: hover paint by eye, dark theme.

## Footer inset (2026-09-28)

Owner (screenshot of a hovered ↓ plate): "is this spacing at the bottom correct?" It was not:
the plates sat 8 from the side but 3.5 from the rule and from the bottom edge (a 24 plate in a
32 row). The footer now pads 8 on every side, so a plate sits evenly in the corner and
concentric with it (plate radius 4 + 8 = the palette's 12). Measured after, every gallery
palette: plate 8 below the rule, 8 above the inner bottom edge, 8 from the inner side; footer
41 with the rule.

Owner, same day: "should the move text be further away? or part of the backplate? it looks off
with the text so close to the arrow." The label names both arrows, so it cannot join one plate;
it now sits 6 from the ↓ plate's edge (was 2, so the hover wash met the text). 6 is the
keycap-to-label gap inside the Open plate, taken from the visible plate here.

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md`, "Dialog, command palette, confirm dialog". Verified on
`/command-palette.html` in a background tab.

| Interaction | Before | After |
|---|---|---|
| open | snapped open; no scrim fade (research Part C) | Dialog's: `opacity` + `scale` 0.97→1 about the centre, `duration-moderate` 200 `ease-out`; scrim `opacity` on the same clock; `@starting-style` (verified) |
| close | snapped shut; the surface unmounted at once, so even a fade would have shown an empty dialog | one step faster, `duration-base` 150 `ease-out`, `overlay`/`display` `allow-discrete`; the scrim leaves on 150 too so it is never cut when the dialog leaves the top layer. The surface stays mounted, frozen as it was, until the exit finishes: choosing a result clears the query, and the list no longer refills mid-fade (verified: 3 filtered rows during the exit, unmounted after, 7 rows and an empty field on reopen) |
| interrupted (reopen mid-exit) | — | reverses from where it is; the live surface replaces the frozen one (verified) |
| reduced motion | — | durations are tokens (0); the scale is dropped as well |
| rows | Menu rows, `data-highlighted` | unchanged (Menu's rule, sibling) |
| footer hints | none: static text, nothing transitions | (the hint plates' hover and press were removed in round 70) |

Crispness: resting palette `scale: 1`, top at 77, 600 × 403. Its x was 244.5 in a 1089-wide window:
layout centring (`margin: auto`), which snaps at paint (`docs/MOTION.md`, Crispness 1); no
transform at rest.

Open questions: the scale origin is the centre (Dialog's). A top-anchored palette could grow
from its top edge (Raycast, Linear grow from the centre). Recommendation: keep the centre, one
recipe for every modal.

## Review note, 2026-10-09

- **What changed:** The up and down arrows in the footer now sit centred in their hover plates. Before, each arrow sat 4px from the plate's left edge and 11.5px from its right. Also visible in Kbd's command-palette tile.
- **Why:** You said the arrow buttons' backplate was wrong; the plate was a 24px square with its narrow arrow packed to one side.

## Interaction polish, 2026-10-16

Hint buttons press at `bg-component-pressed`, one step past selected (Notion presses at 10%, ChatGPT 12%; it shared selected's fill, 1.5% below hover) (they pressed with the hover). Not selectable. See [interaction polish](../research/interaction-polish-2026-10-16.md). *Superseded in round 70: the hints are static text with no states.*

## Lines (current, 2026-10-25)

No rule above the footer's key hints. The rule under the search field stays (`border-decorative`): a field over its results, two kinds of thing. This supersedes any older line value below (owner 2026-10-25: "Build everything as proposed on the dividers page, removing the footer line but keeping the line under the Command palette's search" (comparison https://claude.ai/artifact/3Fc3sXEgfKJmHEf2arA9hE; docs/research/dividers-2026-10-25)).

Spacing without the footer rule (2026-10-26): the hints sit 12 under the last row and 12 above the edge (padding-block-start: the column less the list's inset; was 16 and 12).

## Feedback log

- 2026-10-26 · owner: "the spacing/gaps for the components without the divider now look a bit off, can you refine them and make sure the spacing is intentional" → Spacing without the footer rule (2026-10-26): the hints sit 12 under the last row and 12 above the edge (padding-block-start: the column less the list's inset; was 16 and 12). Rule: DESIGN_SYSTEM.md, Lines, "Space replaces the line".

- 2026-10-25 · owner 2026-10-25: "Build everything as proposed on the dividers page, removing the footer line but keeping the line under the Command palette's search" (comparison https://claude.ai/artifact/3Fc3sXEgfKJmHEf2arA9hE; docs/research/dividers-2026-10-25) → No rule above the footer's key hints. The rule under the search field stays (`border-decorative`): a field over its results, two kinds of thing.

- 2026-09-30 · audit S10–S12 (owner) → the lift is the Surface axis role `--area-shadow-float` (command-palette.css:42); rows and the search row take the density token `--area-gap-row` (12, labels at 36; command-palette.css:28, :56); quiet keys render in the UI font 12/16 400, and Escape is written "Esc" (kbd.css:89-102).
- 2026-09-30 · audit D-23 (owner pick A) → kept the list model (12 corner, 32 rows) rather than ChatGPT's and Notion's larger palette (corner 16–20, rows 36–48).
- 2026-10-01 · audit D-24 (owner pick A) → the empty state is the Combobox row: 32 tall, muted, at the text inset (was a centred 96 block); the description stays after the label → command-palette.css:97-105.
- 2026-10-01 · compact pass round 7 → the search row is 48, compact 40. docs/research/compact-pass-2026-10-01.md.
- 2026-10-02 · compact pass round 9 → footer hints 16 → 12 ink to ink; hint key-to-label gap reads `gap-md` (6 / 4). docs/research/compact-pass-2026-10-01.md (round 9).
- 2026-10-02 · compact evidence audit → list rows and groups stack flush at compact (`ui-row-gap` 2 / 0; VS Code quick pick rows abut; R7) docs/research/compact-evidence-2026-10-02/README.md.
- 2026-10-21 · owner: "make sure the gaps between the nav items is consistent ... in compact, that gap shouldnt go away" → `ui-row-gap` is a constant 1px at every type and density (was 2 − 2 × ui-dense: 0 at Compact 12–13, 2 at Default, up to 5 at Comfortable); supersedes the line above. ChatGPT 35 rows and Notion 30 rows, 1 apart (`nav/chatgpt--sidebar-top-group`, `nav/notion--sidebar-private-section`); headless Edge: 1px in Nav and Menu at all 15 type × density combinations.
- 2026-10-03 · radius audit D1 (owner) → the container role is 12 at compact too (was 8; Figma 13, Cursor 12-14), so this family's surface is 12 at both densities; rows concentric with a floating surface follow (compact 24 rows r8). `docs/research/radius-audit-2026-10-03.md`.
- 2026-10-03 · roundness work → rows count the palette's border (12 − 4 − 1 = 7, was 8) and the palette's corner adds it back (12) (`command-palette.css:29-33`). `docs/research/radius-audit-2026-10-03.md`, "Roundness".
- 2026-10-03 · roundness → the palette's corner is the surface corner, capped by its rows plus inset where the rows can't follow (Pill), so it steps by 2 (`command-palette.css`, `--_palette-radius`).
- 2026-10-03 · all even (owner) → rows 12 − 4 = 8 (border left out); the palette corner is the surface corner.
- 2026-10-03 · two roundness step sizes (owner) → palette and rows step by 4 with the surface; the rows' cap reads `radius-shift-surface` (`command-palette.css`). `docs/research/radius-audit-2026-10-03.md`, "Step size for large shapes".
- 2026-10-03 · one corner setting (owner: one radius setting, Sharp and Pill as ends; "every control is a pill") → rows as Menu's, 8 at both densities up to a pill; palette = min(surface, rows + inset) (`command-palette.css`). `docs/research/radius-audit-2026-10-03.md`, "One corner setting".
- 2026-10-04 · pill shapes and list rows (owner) → rows and palette use `radius-list-row` / `radius-list`, as Menu (`command-palette.css`). `docs/research/radius-audit-2026-10-03.md`, "Pill shapes and list rows".
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → Dialog's enter and exit (moderate in, base out, scale 0.97, scrim fade), surface frozen and kept through the exit, hint plates instant on hover and press. command-palette.css, CommandPalette.tsx.
- 2026-10-09 · owner went with Scroll area's recommendation to adopt it in the scrolling families (docs/specs/scroll-area.md, "Adoption") → the scroll container is a Scroll area: Figma's overlay bar instead of the platform's, its inset moved into the scroller so rows keep their place → back in review.
- 2026-10-09 · owner, review round 2 (needs changes): "move arrow buttons backplate is wrong" → open; the arrows sat 4 / 11.5 inside their 24 plates;
  hint buttons now centre their content → command-palette.css.
- 2026-10-14 · owner: "continue working on the next axis" → Surface is one number, the frame's width: `1` (Default) or `0` (Borderless) (was `outlined` / `borderless`; axes/surface.ts). At 0 the palette (the inline one too, which has no lift) lists the Surface axis's `shadow-edge` first in its box-shadow, ChatGPT's frameless-menu edge (`0 0 1px` black 62%, and in dark an inset `0 0 1px` white 20%; captured 2026-10-13), so it keeps an edge at Elevation 0 and in dark, where it had none. Owner approved ("go with your recs"), review https://claude.ai/artifact/L4TCF2W5zcjvBK7xZmaDBN (docs/research/surface-2026-10-14.md).
- 2026-10-18 · Elevation and Stroke audit (docs/research/elevation-stroke-2026-10-18, "Audit: Area today") → under any Material the palette fell back to the float shadow; it now names `--_elevation: var(--area-shadow-modal)` (the inline palette `0 0 0 0 transparent`, no lift) and lists the material's layers first (`--_m-layers`), so a material never changes its lift (command-palette.css). Unchanged with no material. Checked in the app, light and dark.
- 2026-11-11 · system evaluation F5 · the manifest declares `open` on the native `[open]` (`stateAttributes`); no paint changed.

## Review note, 2026-10-22 (round 67)

- **What changed:** stacked rows sit 1px apart (were 2px at the default size, and touching at Compact). Keyboard focus is the brighter indicator blue (#0160d9, was #004cb0), as everywhere since the state settings.
- **Why:** you asked for the gap between nav items to stay the same and not disappear at Compact. ChatGPT's and
  Notion's sidebars put their rows 1px apart, so `ui-row-gap` is now 1px at every type size and density, for every
  family that stacks rows. The focus colour is your pick on the state page (2026-10-21).

## Review note, 2026-10-22 (round 68)

- **What changed:** every key is a keycap: the Search trigger's ⌘K has a proper keycap (padding and corner, a plate of the button's ink) instead of a grey patch clinging to the glyphs, and the rows' shortcuts and the footer's ↑ ↓ ↵ are small keycaps instead of muted text.
- **Why:** your round 67 note, "content modal kbd component looks wrong": the trigger asked for a quiet key, but Button's keycap plate outranked it, so a plate with none of a keycap's padding clung to the glyphs. Then your note that every key should have its backplate: quiet is retired, so all keys share the keycap.

## Review note, 2026-10-22 (round 70)

- **What changed:** the footer's ↑ ↓ Move, ↵ Open and Esc Close are static hints: small keycaps and their words, no
  buttons and no hover plates. The footer keeps its height and its 16 between hints; the keycaps start on the rows'
  icon column.
- **Why:** your round 68 question, "do the move and open kbd shortcuts also need to be buttons?". No: Raycast, Linear,
  VS Code's quick open and Spotlight show them as hints. A pointer already clicks a row to open it and clicks outside
  (or the field's clear) to close, so clickable arrows only duplicated the list; as hints they read as one quiet line
  of help, which is what they are. In 2026-09 you had said the hints "still don't do anything", which made them
  buttons; without a plate or hover they no longer look like controls, so that expectation doesn't arise.

## Review note, 2026-10-26

- **What changed:** No line above the key hints. The line under the search field stays.
- **Why:** you asked for dividers only where they are needed and intended, and for the ones that stay to be very
  light. You approved each one on the dividers comparison page.

## Review note, 2026-10-28 (round 81)

- **What changed:** a row's grey description now sits on the same line as its label; it was a fraction of a pixel
  higher.
- **Why:** the label's box is cut to its capital letters and the description's wasn't, so centring the two set the
  description slightly high. Both are cut the same way now.
- **Verdict:** approved by the owner on the round 81 review page, 2026-10-28, with no notes.

### 2026-11-07 · One announcer (components audit D1)

While the palette shows and the query is not empty, the result count ("3 results", or `emptyText` when it is a string)
is said through `announce` (`announce` / `useAnnouncement` (packages/react/src/components/announce.ts; DESIGN_SYSTEM.md, "Announcements")) instead of a hidden status span. No visible change.

### 2026-11-07 · No size (components audit V1)

- **Decision:** Command palette takes no `size`. Its 600 width is its own measurement (command-palette.css), held so the
  query and the rows don't move between uses; it is a search over a list, not a dialog of content, and has its own modal
  (`__modal`), not Dialog's surface.
- **Why:** docs/research/components-audit-2026-11-07/README.md, V1. The owner took every recommendation ("Take all recs", 2026-11-07).

## Preview, path, matches and steps (components audit V4, 2026-11-07)

Evidence: `docs/research/components-audit-2026-11-07/notion.md` (search: preview pane and toggle, the path after each result, modal 1006 wide, result
36 tall), `docs/research/components-audit-2026-11-07/cursor.md` (quick input: query matches highlighted, a title bar with Back for steps, row actions,
check-all).

| Part | Area value | Basis | Reason when it differs |
|---|---|---|---|
| `path` | after the name (and before `description`), the row's size, `fg-muted`, one line; `flex-shrink` 1000 against the name's 1, so it shortens to an ellipsis first; searched by the default filter | Notion: 12px `#a19e99` after an em dash | The row's size, not 12: it shares the row's baseline and the type count stays down; no dash, the ink separates |
| matches | `highlightMatch(text, query)` wraps each case-insensitive occurrence in `mark.area-menu__match`: the strong weight in the row's own ink, no fill | Cursor `list-highlightForeground` (an ink) | Weight, not colour: it holds on every row plate, in forced colours and beside a muted path. One helper and one part for Command palette, Combobox and Custom select's filter (cohesion test) |
| preview pane | shown while some row has a `preview`; holds the active row's; the palette widens to `min(100vw − 32, 1006)`, the results and the pane 3 : 2 (Notion 600 / 406), a `border-width` rule between them, the pane padded on the rows' column; hidden under 640 wide (a container query on the palette); `role="region"` named "Preview" (`previewLabel`) | Notion: 1006 modal, 600 list | Notion toggles the pane from the search bar; Area shows it whenever previews exist (no toggle; a host can drop the previews) |
| step | `items` on a row; a chevron (Menu's sub chevron) at its end; inside: Back (24 square, its arrow on the icon column, hover plate) in the search icon's place, the trail muted in the field's type, the item's `placeholder`; the footer's Escape hint reads Back | Cursor's quick input title bar | The palette's width follows the step's rows (a step without previews is 600) |

Not built from the evidence: row actions on hover (remove from recent), multi-select with checkboxes, progress under
the field, Notion's footer icon keys (Area keeps keycaps). Verified in a static harness (Chromium): steps, Back,
Backspace and Escape, the preview's container query and the marks; not checked in the app.

- **What changed:** `CommandItem` `path`, `preview`, `items`, `placeholder`; palette `backLabel`, `previewLabel`; the
  shared `highlightMatch` helper (exported) and Menu's `match` part; parts `path`, `more`, `back`, `step`, `body`,
  `preview`. Tiles: Content / path, State / matches, Layout / preview, Behavior / steps.
- **Why:** the components audit's V4; the owner took every recommendation ("Take all recs", 2026-11-07).
- **Verdict:** awaiting the owner.
- 2026-11-07 · components audit V4 → preview pane, path, matches, steps → command-palette.css, surface.css (`__match`),
  manifest.ts, CommandPalette.tsx, highlight.tsx, Combobox.tsx (shares the marks), gallery tiles, Documentation entry,
  command-palette.test.mjs, cohesion.test.mjs.
- 2026-11-11 · system evaluation A2.1 · rows 10 → 8 and the frame 14 → 12 at the default: rows take their height's corner (radius-list-row capped by radius-row). emit/base.ts.
- 2026-11-11 · system evaluation A1.1, A11.1, B2.3 · rows and the search row's icon-to-label gap is `ui-cluster` (8, Compact 6: labels and typed text at 32 / 30 from the list's column); the footer hints are 16 apart (was 14 at the default; Compact 12 unchanged); the empty line's side rounds to a whole pixel (10, was 10.38).

## Review note, 2026-11-11 (type rules, plan A9)

- **What changed:** the footer's key hints move from `text-xs` (11/14) to `text-sm` (12/16) (plan A9.2), and the step beside the search takes the UI line, 13/18; it was the reading size 15/22, which only the search field keeps (plan A9.12).
- **Why:** the system evaluation's type rules (docs/research/system-evaluation-2026-11-11, section 5, A9), owner-approved
  2026-11-11; the rules are in DESIGN_SYSTEM.md ("Ink and weight", "Size and shape", "Text pairs") and the type skill.

## Review note, 2026-11-11 (motion, plan A5)

- **What changed:** the modal takes the anchored clocks, `fast` in and out (140; it was Dialog's 280 / 210), the exit on `ease-exit`; opened by its shortcut it appears at its size and only fades (`data-opened-by`; A5.1, A5.2); its scrim on `fade-fast`; items land and leave at once (A5.3).
- **Why:** the system evaluation's motion items (docs/research/system-evaluation-2026-11-11, section 5, A5), owner-approved
  2026-11-11; the rules are in docs/MOTION.md (Tokens, Roles, Recipes) and kept by cohesion.test.mjs and
  tests/behaviour/suites/motion.test.mjs. The motion tables above are history; these values are current.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** In dark it paints the floating ground (`bg-float`, plan A7.2): a step above the layers under it, #0c0c0c on the near-black page at the defaults (was `bg-surface`, the page's own #020202); light is unchanged. Its dark edge is one line (plan A7.1): the frame takes the dark rim's strength (16% at Shadow 8) and the rim is no longer drawn outside it, where it had made a two-tone 2px edge.
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## Shared parts (plan B2), 2026-11-13

- **Empty line (B2.6, G5).** Menu's empty line, a row tall (it was the md control's height, 26 beside 28 rows at Compact); `__empty` is gone from the manifest.
- **Centring (B2.2, VN8).** The path is a cap slot beside the label (it sat 0.62 high).
- **Row table (B2.1).** Muted row icons; separators on the plates' edges.
- 2026-11-14 · system evaluation B6.1, B6.3, B6.4, B6.6 · the palette is a modal holding a list: its corner is `radius-container` (12 → 16 at the default; 20 at Corner 14 and Pill, 0 at Sharp) and its list pads the corner less the rows' corner (4 → 8 at the default, 5 at Pill, 4 at Sharp), so the search glyph and the rows' icons share a column 16 in (was 12) and the footer's keycaps follow; the frame and shadow stack are the one floating surface's (the modal role); `--area-command-palette-inline-size` replaces the 600; the 1px edge stays outside the padding (B6.4, kept); the preview pane's bar is the thin shared thumb.

## Shared bars and corners (plan B4), 2026-11-14

- B4.1: the search row is the tool bar and its rule (`--_hb-tool`, inset.css): 39 / 47 / 55 at type 13 Compact / Default / Comfortable. It was 48 less 8 a density step (40 / 44 / 52), on no ladder beside Panel's bar.

## System status step C, 2026-11-18 (shared sources)

The three 77s became `--_palette-top`. Nothing moved.

### 2026-11-25 · A closed palette builds nothing

- A closed modal palette no longer builds its rows: its host re-rendered it on every place change and each render made every row (23 ms of a Library card's click, dev build). While it fades out it shows the frozen surface, as before.

## Motion pass, 2026-12-08

- The back button gives under a pointer press as a small Button does (`give.css`; the glyph keeps its size), and its plate leaves on `quick` (docs/MOTION.md, "Hover plate"; docs/research/motion-2026-12-08).

## Interaction pass, 2026-12-15

From the interaction audit of 2026-12-11 (`docs/research/quality-2026-12-11/interaction.md`).

- **Q2.** An Escape that belongs to an input method's composition neither clears the query nor steps back.
- **Q11.** Right to left, the step chevron and Back mirror (`:dir(rtl)`, `scale: -1 1`, as Calendar's).
- Tests: `interaction-pass.test.mjs`; behaviour `pickers`.

### 2026-12-22 · Its exit stays put (M-15)

- Centred in the window with its scrollbar, as Dialog; its height caps read `dvh`.

### 2026-12-23 · One step to the next row (SF-44)

- The next enabled row comes from `stepEnabled` (list-keys.ts), shared by the lists under a field; nothing changes for a reader.

### 2026-12-23 · The footer's hints wrap (F-12)

- Hints that don't fit one line take a second, 4 under the first. At 320 wide and type 16 the last was cut.

### 2026-12-27 · `onOpenChange` passes its event (K-10, D-52)

- `onOpenChange(open, event)` passes the shortcut's key, the press or the dialog's event that did it. Held by the behaviour `open-change` suite.

### 2026-12-27 · Back and Escape, inline width (C5B-21, C5B-27)

- Escape on the Back button left focus on the page, since Back goes with its step; every way back puts focus in the field.
- An inline palette is never wider than its container; it was 600 in a 340 place. Held by the behaviour `fit-rows` suite.

### 2026-12-28 · An empty search each time; Escape inline (C5B-19, C5B-26)

- Closed by the scrim, the hotkey or the page, the palette kept its search and opened on old results; only a chosen row cleared it. Every close clears it and `onQueryChange("")` says so once, also when it began with `defaultQuery`. A page that passes `query` keeps it.
- Inline, Escape did nothing to a search. It clears it, and that Escape goes no further; with an empty search the key is the page's, as before.
- The owner took both recommendations on 2026-12-28. Held by the behaviour `surfaces-rows` suite.

### 2026-12-30 · The Glow edge (C7B-05)

- On Glow the palette and the Drawer take the edge every other overlay has: dark 1.57 → 2.38; in light it is fainter, as the Menu's is there
  (Drawer 1.19 either way, over its shadow; an inline palette, which has no shadow, 1.27 → 1.09). They were missing from the list.
- Later that day light Glow took the edge it has with no material: the palette 1.17 → 1.27 (owner, RV3-01; menu.md).

### 2026-12-30 · A window of an odd width (RV3-03)

- The palette centred on half a pixel in every window of an odd width (x 20.5 at 641 wide, 300.5 at 1201). The room and the
  width at its cap are even now, as Dialog's: 20 and 300; at a 375 window it is 342 wide, not 343. Behaviour suite `modal`.

### 2026-12-30 · A press on the scrim closes one thing (C7B-09; owner took the recommendation)

- With a popup of the page's open in the palette, a press on the scrim closes that alone and the next the palette, as Dialog's and Drawer's (docs/specs/dialog.md).
