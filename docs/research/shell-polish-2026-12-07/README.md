# Shell polish and speed, 2026-12-07

The owner's request: the app should look like two mocks (a Home gallery and an item's full view, both a 1920 × 1080
design exported at 2000 × 1125), feel fast, and carry less. This records what was measured, what changed and what is
still different. Mock lengths below are the mock's pixels divided by 1.0417; the single cards (300 × 300 at 2×) were
halved.

## Why the app was slow

Area derives every colour in CSS, so a token's value on `<html>` is the whole formula behind it, substituted in full.

| Measure (before) | Value |
|---|---|
| Text of the root's custom properties | 4.7 MB (`--area-fg-subtle` alone 62 KB) |
| One restyle of a ghost Button / a Badge / a Nav row | 1.8 ms / 2.1 ms / 0.2 ms |
| Pointer onto a card to paint | 200–580 ms |
| Click to paint | 1–1.6 s |
| References page | 36,920 elements, the window held for seconds |

A component that derives its own paints from those tokens parsed and computed the formulas again on every restyle.

**Fix: frozen tokens** (`apps/desktop/src/token-freeze.ts`). Once `<html>` carries the app's look, each long token that
computes to a colour is evaluated in light and dark and written back as `light-dark(a, b)` in an unlayered sheet. 569
tokens, 4.3 MB to 55 KB, about 270 ms once per look (kept per setting combination). After: Button 49 µs, Badge 54 µs,
Nav row 18 µs per restyle; hovers 16–64 ms. It steps aside under forced colours. Scopes that re-declare tokens (a
specimen, a card's tone) still derive theirs. **This belongs in `@area/tokens` as resolved output**; it is in the app
first because that is where it was measured.

Other causes fixed: the dev server stopped on every stylesheet change when a font package was not installed
(`scripts/renderer.mjs` now leaves the font out and says so); References drew its own page and now opens the Library's
folder of the owner's boards, the same gallery as Home.

After, measured in the app: opening an item, no task over 50 ms; Home, none; a board of 160 pictures, one of 80 ms.

## The mocks against the app

| Part | Mock | App before | App now |
|---|---|---|---|
| Sidebar / Inspector width | 300 / 300 | 288 / 296 | 300 / 300 |
| Tab bar (every region's header) | 44 | 40 | 44 (`--area-region-room`, a public room on the region bar) |
| Title row, seam to first card | 56 | 36 + 12 | 56 |
| Page title | 18 medium, 20 from the Canvas edge | 13 medium | 18 medium (`title-sm`), 20 in |
| Page margin / card gap | 16 / 16 | 12 / 12 | 16 / 16 |
| Columns at 1920 | 4 | 5 | 4 |
| Card | 16 corner, 1 edge, 8 in, 20 head, 8 gap, room 8 corner | the same | unchanged (cap height 9 = 13 text, as built) |
| Home's cards | square | a wide cover for folders | square |
| Item stage | grey, edge to edge from the tab seam, 620 of 1036 | a title row, then a well with its own toolbar row | edge to edge, 3 : 2 over the panel |
| Item toolbar | over the stage: name, kind, status; a dropdown, zoom, full view, dark, copy, more | back, segmented, width, − % +, theme, full view, link | as the mock |
| Panel under the stage | white, always open, 44 tab row with a seam, plate tabs | a drawer, closed by default | as the mock |
| Window controls | centred in the 44 bar | for a 40 bar | moved 2 down |

## Still different, and why

- **Nav plate.** The mock's row plate is 24 tall on a 32 pitch and #f8f8f8; Area's Nav row is 30 on a 31 pitch with the
  system's selected fill, which is darker. The pitch reads the same; the plate is taller and stronger. Matching it is a
  Nav change (a shorter plate inside the row) and a lighter selected fill in the app's system, each reaching every
  screen, so they are proposed, not made.
- **Panel tabs.** The mock names Layers, Docs, Variants, History, Info, Code. Built: Variants, Alternates, Versions,
  Docs, Info, Code. There is no layer data for an element yet, so no Layers tab; "Versions" keeps the word the owner
  chose on 2026-10-31 over History.
- **Inspector tabs.** The mock's item view adds Info beside Agent, Design, Code. The Inspector shows Agent, Design and
  Files there; Info is the panel's tab.
- **Card controls.** The mock's cards carry a labelled dropdown on a light plate; the feed's cards carry Copy and More.
- **Canvas controls.** The mock shows a sort icon and one dropdown; the app keeps its view menu and Add.
- **Tab chip.** The mock's chip is 28 tall; Area's small control is 26, now 9 from the bar's top and foot.

## Motion

The reference site's values were read from its stylesheets: hover fills near 7% of the ink over 150–160 ms, a press that
gives to 0.94 in 120 ms, reveals on `cubic-bezier(0.22, 1, 0.36, 1)` over 200 ms, selection plates that settle with a
slight overshoot. Area's motion tokens already sit there (hover in 91 ms, leave 70 ms, press give 0.97, the same
ease-out, lists instant), so no token changed. What made states feel late was the restyle cost above, not the clocks.

## Left to do

- Move the freeze into `@area/tokens` (resolved colours per setting combination) and freeze the long non-colour tokens
  (materials, shadows: about 218 KB left).
- Cards and specimens that open a scope still pay the formulas inside it.
- The app bundle is 17 MB; Home's old gallery (`pages/home-gallery.tsx`), the old References page (`pages/imagery.tsx`)
  and the Library's sample folders are no longer reachable from the nav and can go once the owner confirms.
- Hover and press were measured by restyle cost and long tasks, not watched frame by frame.

## Second pass, same day (owner's notes on the first)

- **Bars back to 40.** At 44 a small control sat 9 from the top and 7 from the sides; at 40 it is 7 all round, in every
  header, the stage's toolbar and the panel's tab row. Panels 280 by default, down to 200 (Sidebar) and 240 (Inspector).
- **Rows.** Sidebar plates 24 tall, the places 8 apart (32 pitch), the tree's rows touching (24 pitch), no counts in the
  tree. Plates #f8f8f8 under the pointer and #f3f3f3 current; dark uses 6% and 10% of the ink (picks).
- **Tabs.** The current tab is the page's fill with a hairline: new public paint on Nav (`--area-nav-current-fill`,
  `--area-nav-current-edge`) and Tabs' plate (`--area-tabs-plate-fill`, `--area-tabs-plate-edge`), set by the app.
- **Strokes.** One under each region's header, over the profile row, under the list's held head, over the item panel.
- **Inspector open and close.** The Library kept its own open state, which closed on every move and reopened for an
  element with properties, against the app's toggle. The app's toggle is now the only state.
- **Counts.** In the label's own text after the name, and only where there is more than one.
- Not done: specs and docs entries for the new Nav and Tabs hooks; the Sidebar still marks Home current in Home's tab
  while an element is open.

## Third pass (owner's notes, 2026-12-07)

Measured in the app at type 13, 1440 wide, before and after.

| Part | Before | After |
|---|---|---|
| Header bars (Sidebar, Canvas, Inspector, an element's toolbar and tab row) | 40 | 40; every control 26, 7 from the top, the foot and the sides |
| An element's tab row | tabs at the row's top (0 over, 14 under) | centred, 7 and 7 |
| Inspector views and an element's tabs | outlined plate on the page's fill | plain grey plate; the outline is the open tabs' alone |
| Sidebar nav rows | 24 plates, 8 apart (32 pitch) | 30 plates (the system's row), 2 apart (32 pitch) |
| Tree rows | 24, touching | 26 (a small control, so the row's menu button fits), touching |
| First nav row under the header | 3 | 8 |
| Sections in the Sidebar | 8 around each stroke | 8 around each stroke, the profile's too (was 14 under it) |
| Profile row | 24 | 30, as a nav row |

- The Sidebar's row heights and gaps are set through Nav's and Tree view's public hooks (`--area-nav-row`,
  `--area-nav-row-gap`, `--area-tree-view-row`, `--area-tree-view-row-gap`), never the system's row tokens (the token
  guard, `rederive.test.ts`).
- Only the list scrolls: the places and the tab's own rows (Projects) are held. A project's or a system's tab keeps its
  list inside its group, so there the group still scrolls with it.
- The list has no heading or search icon; ⌥⌘F still opens the filter in its place.
- Tree rows end in a menu button, one shared element that opens the row's context menu (no menu per row).
- Nothing sits beside a card's or an element's name; a count, where shown, is the number alone.

Not done: specs and Documentation entries for the new Nav, Tabs and Tree view hooks.

## Fourth pass: tested in the window (2026-12-07)

Driven with `area-interaction-pass`'s `cdp.mjs` (real pointer and keys, 1512 × 884), long tasks and long animation
frames read in the page.

| What | Before | After |
|---|---|---|
| Open a component (Button, Checkbox) | 1.3–2.1 s blocked, 50 ms of it script | 50–150 ms |
| One style pass over a component's page (528 elements, 81 scopes) | 500 ms | not re-measured the same way; see above |
| One specimen card in a style pass | 55–85 ms | read once per kind |
| Open a colour folder, again | not measured before | 54–63 ms |
| Change a property in the Design panel | no long task | no long task |
| Tree keys after clicking a row on Home | focus lost to the Canvas | arrows, Home, End, type-ahead, Enter |
| Design panel at 254 wide | controls 256 wide, cut at the window's edge | fits |
| A flag in the Design panel | 62 tall (label over Off / On) | one row with a switch |

The scope freeze was verified by reading ten paint properties and both pseudo-elements of every Canvas element with it
on and off: 581 and 1,716 elements, light and dark, no difference. Its first version read every scope as it mounted and
made a colour folder take 36 s to open; it now reads only kinds that repeat, after the page is quiet, and keeps them.

Not built, found here: rename, several selected, drag, delete and duplicate in the tree; scrub, token pickers, undo in
the Design panel. The plan is in `.Codex/HANDOFF.md`.
