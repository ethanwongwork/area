# Context menu spec

**Captures:** `docs/research/captures/context-menu/`
**Peers:** Menu (the surface and rows, unchanged), Popover (top layer)

## Owner decisions

- 2026-09-26: "do each of them subsequently" — third in the product-specific inventory.
- 2026-10-19 (review page, docs pass): `menuLabel` names the menu ("Context menu" by default), per audit D-18's rule that `<part>Label` names a sub-part, as SplitButton's and Toolbar overflow's; `label` is its deprecated alias.

## Job and boundaries

Opens a Menu where you right-click an area (a page in a list, a layer, a canvas object), or
under the focused element from the keyboard. With `itemSelector`, one context menu serves a whole
list: it opens only on a matching row and its rows can depend on that row. Only placement and
opening are new; the menu is Menu. Not a dropdown Menu (opened from a button), not a Popover
(content, not actions).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| trigger | pointer (right-click), keyboard (Shift+F10, Menu key) | WAI; every product | Notion, Figma, ChatGPT |
| rows | Menu's: icon, shortcut, separator, danger, disabled, submenu (`MenuSub`) | menu.md | Notion page menu |
| target | the whole area (default), or one item per row (`itemSelector`; `menu` a function of the item) | Owner, 2026-10-15 (PRODUCT_UI.md gap; approved round 27) | the app's PinMenu; Finder, Notion |

## Sources

| Id | Type | What | Link | Captures |
|---|---|---|---|---|
| notion | target product | Right-click on a sidebar page: page menu, nothing chosen (re-measured live 2026-09-28, unchanged) | app.notion.com, 2026-09-26 | `notion--context-menu--open--light` |

## Measurements (Notion)

- Pointer at (59, 375) → menu corner at (59, 376): 0 across, 1 down (rounding).
- 265 wide; radius 10; white; shadow 0 20 24 5%, 0 5 8 2.7%, 0 0 0 1 ring (the lift Area's
  Menu already uses); rows 28 tall, radius 6, 4 in from the edge.

## Decisions

| Slot · property | Area value | Basis |
|---|---|---|
| name | `menuLabel` names the menu ("Context menu" by default; `label` is a deprecated alias); the menu is a sub-part, as SplitButton's `menuLabel`, so an `aria-label` lands on the area (ContextMenu.tsx:17-20, 142) | Audit D-18 (was `aria-label`, audit S17) |
| open state | `open`, `defaultOpen` and `onOpenChange`, as Menu (2026-11-07). Opened from state it has no pointer to open at, so it opens at the area's start, or its first item, as the keyboard does | Audit S17 |
| position | the menu's top-left at the pointer; flipped across the pointer when it would leave the viewport (8 margin); keyboard: under the focused element, at its start | Notion; WAI |
| surface, rows | Menu, unchanged | menu.md (same Notion lift) |
| layer | native `popover="auto"` (top layer; Escape and click outside close it) | Popover |
| focus | pointer: the menu takes focus, nothing highlighted; keyboard: the first row | WAI menu |
| close | choosing an action or a radio choice (a checkbox row or a `data-keep-open` row such as `MenuSub`'s keeps it open, as the anchored Menu; audit D-11, ContextMenu.tsx:145-149), Escape, Tab, click outside; Escape and a choice return focus to where it was, Tab moves focus on as Menu's does (2026-12-15), a click outside leaves it where the click put it | WAI menu |
| item target | with `itemSelector`, the matching element under the pointer (or the focused one for Shift+F10 and the Menu key) is passed to `menu` and carries `data-context-target` while the menu is open (a hook; nothing painted). Outside an item nothing opens and the browser's own menu shows | Owner, 2026-10-15 |
| disabled | `disabled` lets the browser's menu show | — |
| motion | `duration-fast` ease-out in and out, opacity + scale from 0.97 at the pointer; rows stay mounted through the exit ("Motion and interaction, 2026-10-07") | docs/MOTION.md |

**State hooks (manifest).** `open` is its Menu's (`statesFrom`, `:popover-open`). Its `disabled` prop paints nothing: it only keeps the browser's own menu, so the manifest lists no `disabled` state (the parity test keeps it, with that reason).

## Visual pass

2026-09-28 (batch 18), live in Claude in Chrome: right-click on a Notion sidebar page (then
Escape). The menu matches the 2026-09-27 capture exactly: 265 wide, corner 10, white, lift 0 20 24
at 5% + 0 5 8 at 2.7% + the 7% ring; rows 28 tall, corner 6, 4 from the edge, 1 apart; icon 20 at
8; label 14/16.8 at 36; shortcuts and footer 12 muted; the section label 12/14.4 500. Area's
context menu is Menu (approved batch 2): the same lift and 4 inset, 32 rows with an 8 corner, 16
icons, 14/20 labels, section labels at the rows' size and 500 (Nav's, 2026-10-22), quiet 12px shortcuts (unboxed, string or Kbd alike; audit S12a); the type matches, the rows are one
step larger on Area's scale (Notion's 28 rows belong to the compact density). No change.

## Verification

- Headless Edge, real right-click and keys (`scratchpad/ctx.mjs`): opens at the pointer
  exactly (93, 492); ↓ reaches Copy link; Escape closes and returns focus to the area;
  Shift+F10 opens under the area (33, 558) with Copy link focused; Enter runs it and closes;
  near the bottom of a 620-tall viewport it flips above the pointer (600 → 449); a click
  elsewhere closes it.
- React test: wrapper without a box, closed named popover menu.
- Unverified: touch long press on a real iOS device (held in the `menu` suite under touch emulation with the
  `contextmenu` event swallowed, 2026-12-15), screen reader output, dark theme.

## Open questions

- Long press to open on touch: built 2026-12-15 (opens on the release; see below). Whether iPadOS's own text selection
  on a long press over text cancels the press (`pointercancel`) is unverified on a device.

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md`, "Context menu": `fast` ease-out in and out, `opacity` + `scale` from
0.97, origin at the pointer. Verified on `/context-menu.html` in a background tab (computed
styles, `getAnimations()`, inline custom properties).

| Interaction | Before | After |
|---|---|---|
| enter | Menu's `duration-base` 150, scaled from the menu's centre | `duration-fast` 100 `ease-out` (`context-menu.css`), `transform-origin` at the pointer: `--_context-origin-x/y`, the pointer's place inside the menu after any flip (verified: `0 0` opening down-right, `224px 0` flipped left, `0 155px` flipped up) |
| exit | 150, and the rows unmounted the moment it closed, so the fade showed an empty box | `duration-fast` 100; the rows stay mounted until the exit's transitions finish (`getAnimations()`), then unmount (verified: 4 rows during the exit, 0 after) |
| keyboard open (Shift+F10, Menu key) | as pointer | same 100 clock; focus is not delayed by the animation |
| rows: hover, press, focus, checked | Menu's (sibling) | unchanged, inherited |

Crispness (research B10): the pointer is rounded to whole pixels before the flip and the flipped
corner is rounded too; the size used for flipping is the layout size (`offsetWidth`), not the
bounding rect, which the 0.97 enter scale shrank by 3%. Under CSS `zoom` (a scaled preview) the
position and origin are divided by the menu's zoom, as `overlay.ts` does. Resting menu: 488, 666,
224 × 155, `scale: 1`. Fractional pointer coordinates could not be produced by synthetic events
(Chrome truncates them), so the rounding is checked by reading the code only.

Open question: none new.

## Review note, 2026-10-15

- **What changed:** one context menu can serve a whole list: it opens only on a row (`itemSelector`), its items can
  depend on which row, and that row is tagged while the menu is open. Nothing looks different yet; marking the
  right-clicked row is the next step.
- **Why:** the app's pin menu had to read the row from the click event itself.
- **Not a new component:** it is an option on Context menu.

## Feedback log

- 2026-09-30 · audit S17 (owner: normalise the API vocabulary) → `aria-label` names the menu (`label` deprecated alias; superseded by audit D-18, recorded 2026-10-19: `menuLabel`); opening stays uncontrolled, a documented exception (its position comes from the pointer or focused element).
- 2026-10-03 · radius audit D1 (owner) → the container role is 12 at compact too (was 8; Figma 13, Cursor 12-14), so this family's surface is 12 at both densities; rows concentric with a floating surface follow (compact 24 rows r8). `docs/research/radius-audit-2026-10-03.md`.
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → fast enter and exit (100) from the pointer: origin written after the flip, coordinates rounded (B10), flip measured on the layout size, rows kept through the exit. context-menu.css, ContextMenu.tsx.
- 2026-10-15 · PRODUCT_UI.md open gap ("A per-item context-menu target: the gallery's PinMenu reads data-key from the event"), owner: "merge it, then continue working" → `itemSelector`: the menu opens only on a matching element inside the area (from the pointer, or the focused element for Shift+F10 and the Menu key), `menu` may be a function of that element, and the element carries `data-context-target` while the menu is open (a hook; nothing is painted). Outside an item nothing opens and the browser's own menu shows. The app's PinMenu uses it (`[data-key]`). Gallery: Behavior / one menu per row.
- 2026-10-16 · owner, review round 27 (components27) → approved (`itemSelector`) → Complete again in `component-status.mjs`.
- 2026-11-11 · system evaluation F5 · the manifest declares `open` as its Menu's (`statesFrom`); `disabled` stays React-only with its reason; no paint changed.
- 2026-11-14 · plan B7.12 → its inactive rows are Menu's (menu.css): words in fg-muted, glyphs at opacity-disabled, the note never stronger than the label. Why: docs/research/system-evaluation-2026-11-11 (README §5, phase2/disabled.md); the owner took every recommendation on 2026-11-11.

## Review note, 2026-10-20

- **What changed:** the demo's right-click area text takes the body size of the canvas (16 at Type 14, was 13); the menu is unchanged.
- **Why:** a section of the screen with its own Type setting (the canvas, a Theme) now starts its text at Area's body size, so text that inherits its size follows that setting; it kept the app's 13 before.

### 2026-11-07 · open and defaultOpen (components audit O3)

- **What changed:** `open` opens or closes it from outside; opened that way it appears at the area's start (with `itemSelector`, under its first item), as the keyboard opens it; `defaultOpen` opens it on mount. A right-click or Shift+F10 still opens it and reports through `onOpenChange`.
- **Why:** ContextMenu.tsx:23 had `onOpenChange` only. The audit's own row said no change (it opens at the pointer); the owner's pick built it, so a host can open the menu from a command. From the components audit's internal peer comparison (`docs/research/components-audit-2026-11-07/internal.md`); the owner took every recommendation ("Take all recs", 2026-11-07).
- **Verdict:** awaiting the owner.
- 2026-11-11 · system evaluation A2.1 · rows in a floating list take their height's corner (radius-list-row capped by radius-row, and radius-step is the real medium control's corner): rows 10 → 8 and the list 14 → 12 at the default Corner 10, the corner of a Nav row and a medium Button of the same 30. emit/base.ts; radius.test.ts.
- 2026-11-11 · system evaluation B2.3 (owner) · Menu's rows: icon-to-label gap `ui-cluster` (8, Compact 6), floor 160.

## Review note, 2026-11-11 (motion, plan A5)

- **What changed:** the menu no longer grows from 0.97 at the pointer: it fades only, on `fade-fast` in and out, the exit on `ease-exit` (A5.1, A5.2: the most frequent open); its rows land and leave at once (A5.3).
- **Why:** the system evaluation's motion items (docs/research/system-evaluation-2026-11-11, section 5, A5), owner-approved
  2026-11-11; the rules are in docs/MOTION.md (Tokens, Roles, Recipes) and kept by cohesion.test.mjs and
  tests/behaviour/suites/motion.test.mjs. The motion tables above are history; these values are current.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** In dark it paints the floating ground (`bg-float`, plan A7.2): a step above the layers under it, #0c0c0c on the near-black page at the defaults (was `bg-surface`, the page's own #020202); light is unchanged. Its dark edge is one line (plan A7.1): the frame takes the dark rim's strength (16% at Shadow 8) and the rim is no longer drawn outside it, where it had made a two-tone 2px edge.
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## Shared parts (plan B2), 2026-11-13

- **Row table (B2.1).** Menu's rows: text-only rows on the glyph edge (8), muted icons, separators on the plates' edges (menu.md).
- 2026-11-14 · system evaluation B6.1, B6.3 · Menu's surface (popup.css): no visible change at the defaults; the corner is the overlay corner equation (Corner 2: 4, was 2).

## Opening on the press, 2026-11-25

Where the browser fires `contextmenu` on the press (macOS), the menu opened with its rounded corner at the pointer, so the
release landed just outside it and the popover's light dismiss closed it before it was seen (found on the Library tree's
rows; reproduced with real pointer events over the DevTools protocol). The menu now waits for that button's release before
it opens; on the release (Windows) or from the keyboard it opens at once, as before.

## Interaction pass, 2026-12-15

Quality audit 2026-12-11 (Q3, Q15, C1.1), held by `tests/behaviour/suites/menu.test.mjs`:
- **Long press (Q3).** iOS fires no `contextmenu`, so `useLongPress` (overlay.ts) opens the menu after a touch held
  `LONG_PRESS` (500 ms) without moving past `LONG_PRESS_SLOP` (10 px), at the press, when the finger lifts (a popover
  shown under the finger would be light-dismissed by its own release, as on macOS's press above). A move, a second
  finger or `pointercancel` (a scroll began) cancels; nothing is prevented on the way, so scrolling and text selection
  stay the browser's; the release's click is swallowed. The area sets `-webkit-touch-callout: none` (inherited) so iOS's
  callout doesn't cover the menu. A native `contextmenu` (Android) cancels the pending press.
- **RTL from the pointer (Q15).** A right-click reads the target's direction too: in right-to-left text the menu's right
  edge sits at the pointer and it grows leftward, flipping to the right when the left lacks room.
- **Tab (C1.1, I2).** Tab closes the menu and lets focus move on, as Menu's and Split button's do (it used to return focus
  to where the menu opened). The pointer moves focus to the row under it (the hosted Menu), so one row reads highlighted.

## Long press after the browser's click, 2026-12-19

- **What failed.** On Linux with Edge 159 the long press opened the menu and the browser closed it at once (CI run
  50589730377: release, open, mousedown, closed). The mouse events a browser makes from a touch (mousedown, mouseup,
  click) arrived after the release's own task there, and that mousedown, just outside a menu opened at the press, was a
  light dismiss. On macOS, and on Edge 158, they arrive before it.
- **Now.** `useLongPress` fires after that click (which it still swallows), or after `LONG_PRESS_CLICK` (100 ms) where
  the browser makes none. Held by the `menu` suite's long-press tests; still unverified on a real iOS device.

### 2026-12-22 · A danger row's icon is red (SF-21, D-09)

- The rule was written and lost to the shared row icon rule's weight; that rule now leaves danger rows out.

### 2026-12-27 · `onOpenChange` passes its event (K-10, D-52)

- `onOpenChange(open, event)` passes the right-click, key or lifted finger that opened it, and the key or press that closed it.
- An area that leaves the page between the press and its release opens nothing and tells nothing.
- The page closing it with `open` tells nothing back, as every overlay; it said `false` when the popover's own `toggle` came before the render. Held by the behaviour `open-change` suite.

### 2026-12-27 · `open` decides

- A controlled menu opens and closes only when `open` changes. A right-click, a long press or Shift+F10 asks through `onOpenChange(true, event)` and the menu opens where it was asked for once `open` is true; it opened whatever the page said. Escape, a chosen row and a press outside ask the same way, and a page that keeps `open` true keeps the menu, with focus in it.
- Disabled while open, it closes and tells `onOpenChange(false)`.

### 2026-12-27 · A long menu scrolls (C5B-01)

- Its rows keep the UI row's height and the menu scrolls at the window less 16; they were squashed to 16 before it did. docs/specs/menu.md.
