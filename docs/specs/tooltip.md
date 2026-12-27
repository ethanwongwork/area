# Tooltip spec

**Captures:** `docs/research/captures/tooltip/`
**Peers:** Kbd (shortcut inside), Popover (interactive overlay), Button (trigger), Toast
(inverse vs surface annotation)

## Owner decisions

- Before 2026-09-24 (moved from [prior decisions](PRIOR_DECISIONS.md)): Tooltip omits its
  indicator by default; `arrow` opts into an 8px diamond with a 2px radius on only its
  exposed tip. The gallery shows default, indicator, shortcut and side compositions
  separately. Tooltip is a non-focusable hover/focus description; rich interactive
  content belongs in Popover.
- 2026-09-25: Tooltip is the next component after Badge group was approved.
- 2026-09-25: rounder tooltips, like ChatGPT's. Adopted the recommendation: a pill at every
  radius preset (as Badge), capped at half a single line's height.
- 2026-09-25: "ChatGPT isn't fully round; I like more padding on the text sides." Measured
  live: ChatGPT is a pill by geometry (16px radius on 30px, `corner-shape: superellipse(1)`,
  which is the standard round corner); its calmer look comes from 12px text sides. Text
  sides moved to 12px.
- 2026-09-25: "slightly less than a pill; not pill, not too sharp; choose the value." 10px
  (`radius-control-lg`), following the radius preset again.
- 2026-09-25: 12px text sides are too much; 10px.

## Job and boundaries

Tooltip names or briefly describes a control on hover or focus, optionally with its
keyboard shortcut. It holds no interactive content (Popover does) and no status (Toast).

The Area component is the visual surface (`role="tooltip"`, sides, arrow). With a `trigger`
it shows on hover after 300ms (`delay`) and at once on keyboard focus, hides on Escape, press,
blur or pointer leave (after `closeDelay`, default 0), stays while hovered, and anchors and flips (2026-09-27; see
[overlay behavior](overlay.md)).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| side | top, right, bottom, left | Placement around the trigger | All three products place tooltips by available space |
| arrow | off (default), on | Owner: opt-in | Figma draws an arrow; ChatGPT and Notion do not |
| composition | label + shortcut | Name a command and its key | ChatGPT (inline chip), Notion (second line) |

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| chatgpt | target product | Sidebar toggle (label + shortcut chip); top-right icon (label only) | chatgpt.com home, logged in (Edge), 2026-09-25 | evidence only | `chatgpt--shortcut--rest--light`, `chatgpt--plain--rest--light` |
| notion | target product | Inbox button (label with the shortcut on a second line) | app.notion.com sidebar, logged in (Edge), 2026-09-25 | evidence only | `notion--shortcut-stacked--rest--light` |
| figma | target product | Notifications bell | figma.com/files, logged in (Edge), 2026-09-25 | evidence only | computed-style readout only (see below) |
| area | this system | The six gallery tiles, before and after this pass | localhost gallery | — | `before/area--*` (6), `area--*` (6) |

**Figma** showed its tooltip once; the computed styles were read then (223 × 24, padding
4/8, radius 5, 11px/16px weight 450, letter-spacing 0.055px, fill rgb(30, 30, 30), ink
white, shadow beginning `rgba(0,0,0,.15) 0 0 .5px 0, rgba(0,0,0,.13) 0 5px 12px`, an up
arrow). It did not reappear on re-hover or on other controls in the background browser
window, so no capture file was saved. Design-system references were not needed: the three
products cover every property in this pass.

## Anatomy

```
chatgpt   div[role=tooltip] 1px border (white 5%), padding 5/12, radius 16, fill rgb(13)
  row     flex, gap 8
    text  14/18 600, letter-spacing −0.15px
    kbd   18px chip, radius 8, fill white 25%, 6px sides, −7px end margin (sits 6px from the edge)
notion    div, padding 5/8, radius 6, fill rgb(44, 44, 43), inset 1px white-5% ring
  text    12/16.8 400 ink rgb(240, 239, 237)
  kbd     second line, ink rgb(173, 169, 163)
figma     div, padding 4/8, radius 5, fill rgb(30), 11/16 450, arrow
area      div.area-tooltip, padding 4/10 (4 at a trailing Kbd), radius 10, fill bg-inverse, 14/20 400
  kbd     .area-kbd on-emphasis, 20px, radius = tooltip radius − 4
```

Inset equation: shell padding 4 (block) + cap-trimmed 20px text = 28px; the Kbd is 20px and
centred by construction ((28 − 20) / 2 = 4).

## Measurements

`node scripts/capture-compare.mjs` (Area before, Area after, ChatGPT plain, Notion):

| slot · property | area before | area after | chatgpt plain | notion shortcut-stacked |
|---|---|---|---|---|
| **shell** size | 89.13 × 28 | 89.13 × 28 | 130.02 × 30 | 47.55 × 43.58 |
| **shell** padding | 4 8 4 8 | 4 8 4 8 | 5 12 5 12 | 5 8 5 8 |
| **shell** border | 0 | 0 | 1 solid white 5% | 0 |
| **shell** radius | 8px | 6px (first change; now 14px) | 16px | 6px |
| **shell** font | 14px/20px 400 Geist | 14px/20px 400 Geist | 14px/18px 600 | 12px/16.8px 400 |
| **shell** color | rgb(250, 250, 250) | rgb(250, 250, 250) | rgb(255, 255, 255) | rgb(240, 239, 237) |
| **shell** background | rgb(40, 40, 40) | rgb(40, 40, 40) | rgb(13, 13, 13) | rgb(44, 44, 43) |
| **shell** shadow | rgba(0,0,0,.06) 0 1px 2px −0.5px | rgba(0,0,0,.06) 0 4px 12px −2px | rgba(15,23,42,.2) 0 8px 18px | rgba(0,0,0,.08) 0 4px 12px −2px + inset white 5% ring |

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| shell · height | 28 (single line) | Products 24 (Figma), 27 (Notion), 30 (ChatGPT) | — |
| shell · padding | 4 block; **10 on text sides**; 4 beside a trailing Kbd | Owner (2026-09-25): more than 8, less than ChatGPT's 12 (13 with its border) | Was 8 (Notion, Figma); 12 tried and judged too much. The equal inset beside a Kbd keeps Area's rule |
| shell · radius | **10** (`radius-control-lg` at Standard), capped at half a line | Owner (2026-09-25): "rounder but not quite pill, not too sharp"; value chosen by Claude on request | Between controls (8) and popovers (12), so a tooltip reads as its own floating label; a pill (14) was tried and rejected. The nested Kbd lands on its own 6px. Follows the radius preset (Sharp 0 … Round 12, Rotund 14) |
| text · size | 14/20 | ChatGPT and Figma set tooltips at their body size (14, 11); Area's body is 14 | Notion uses 12 under a 14 body |
| text · weight | 400 | Type ramp (500 is reserved for labels on fills and selected states); Notion 400 | ChatGPT 600, Figma 450 |
| shell · fill / ink | `bg-inverse` rgb(40) / `fg-on-inverse` | Products rgb(13), rgb(44), rgb(30) | Within the range; semantic role kept |
| shell · shadow | **`--area-shadow-tooltip`**, the Elevation axis's tooltip role: `0 0 2` + `0 4 8` at half the Elevation step in % (1.5% key at the default 3), dark doubled; transparent at step 0; in dark a 5% white inset edge beside it (axes/elevation.ts) | Target-product agreement on a small blur, 4–8px down | Was its own 0 4px 12px −2px lift, an exception to the float lift (audit S10), until the Elevation axis (2026-10-14) |
| shell · ring | none | — | ChatGPT and Notion add a 1px white-5% ring so their dark tooltips separate from dark pages. Area's tooltip inverts in dark theme, so the ring has no job |
| kbd · layout | inline, 20px, radius = tooltip shape − 4 = 6 (Kbd's own radius) | ChatGPT inline chip (18px, radius 8); inset rule | Notion stacks the shortcut on a second line |
| max width | 288 | ChatGPT 320, Notion 300 | — |
| arrow | opt-in 8px diamond | Owner; Figma | — |

## States

With a trigger: closed, delayed open (300ms), open, closing. See [overlay behavior](overlay.md).

**State hooks (manifest).** `open` is the native popover's `:popover-open` (`stateAttributes`), the entry in `surface.css`.

## Behavior and accessibility

`role="tooltip"`; the trigger points to it with `aria-describedby`. Not focusable. Forced
colours draw a 1px `CanvasText` edge, since the fill and shadow are dropped (forced-colors.css:72,
audit E-10); RTL follows the logical properties in `surface.css`.
Hover intent is shared with Hover card through `useHoverIntent` (overlay.ts:108-145): a mouse or pen opens after the delay, touch never (a tap activates the trigger); keyboard focus (`:focus-visible`) opens at once; blur closes at once; Escape is one handler in the capture phase on `window` that consumes the event, so the Popover or modal Dialog underneath stays open (audit E-18 A, owner 2026-09-30; Tooltip used to open for the mouse only).
While open, a tooltip also closes on anything that says the pointer or the window has gone (Overlays.tsx, AnchoredTooltip;
2026-10-31): a pointer move anywhere but the trigger and the tooltip (unless the keyboard focused the trigger), the
pointer leaving the window, the window's blur and the page being hidden. The trigger's own pointerleave misses a trigger
that moves or is disabled under a still pointer (a panel toggle, Back after the last step), a pointer that crosses a window
drag region (Electron's headers) and one that leaves the window from the trigger's edge. Focus that only returns with the
window (after ⌘Tab it matches `:focus-visible`) shows nothing, and a trigger whose menu or popover is open
(`aria-expanded="true"`) shows no tooltip over it. A scroll of the document or of any scroller that holds the trigger
closes it at once (a wheel fires no pointer move, so the trigger slid out from under a still pointer), unless the keyboard
focused the trigger; a scroll elsewhere leaves it (2026-12-15).
A tooltip that repeats its trigger's name (`describes={false}`) lets the pointer through (`data-passthrough`,
`pointer-events: none`) and closes as the pointer leaves the trigger, as macOS's, Cursor's and Figma's do; a tooltip that
describes keeps the hoverable bridge (WCAG 1.4.13).

## Peers and consistency

| Peer | Shared role | Peer value | Tooltip | Match |
|---|---|---|---|---|
| Kbd on-emphasis | nested chip | 20px, radius 6 (`radius-control-sm`, kbd.css) | 20px, 4 block inset at a trailing Kbd | inset rule; the keycap keeps its own 6px corner |
| Popover | overlay lift | container radius, `--area-shadow-float` | radius 10, `--area-shadow-tooltip` | a tooltip is smaller; its own Elevation role |

## Visual pass

Pass reviews were removed at the owner's request; the family is inspected in the grouped
gallery. The earlier before/after review compared radius (10px), text sides (10px), wrapped
text and shadow at 1× and 3×. Gallery after: every tile 10px radius on 28px with 10px text
sides; the Kbd 6px on 20px, 4px from the edge; a two-line tooltip 10px on 48px.

2026-09-28 (batch 17), live in Claude in Chrome: ChatGPT's sidebar-toggle tooltip re-measured
matches `chatgpt--shortcut--rest--light` exactly (171.92 × 30, 5/12 padding, corner 16, 14/18 600
on rgb(13), a 1px white-5% ring, 0 8 18 at 20%, inline keycap 18 tall, corner 8, 8 gap), so no
new file was saved. Area keeps its documented differences (28 tall, corner 10, 14/20 400 on
`bg-inverse`, no ring). No change.

## Verification

- ChatGPT 2 and Notion 1 captures; 6 Area captures before and 6 after; checksums verified.
- `build:docs` (docs audit), `typecheck`, `test:badge` (9), `test:contracts` (14),
  `test:preview` (4), `npm test` (tokens and contrast), `git diff --check`: all pass.
- Unverified: Figma capture file, dark theme. Hover/focus behaviour is implemented (2026-09-27, [overlay.md](overlay.md)); its timing has not been owner-reviewed (the batch 17 pass compared static paint).

## Motion and interaction, 2026-10-07

Contract: [MOTION.md](../MOTION.md), "Tooltip". Owner values kept: open delay 300 (`TOOLTIP.delay`, plan C5.6; 500 until 2026-11-11),
skip window 300 (`TOOLTIP_SKIP_DELAY`), `closeDelay` 0, keyboard focus opens at once; all are
inside the contract (500–700, ~300).

| Interaction | Before | After |
|---|---|---|
| open after the delay | `opacity` only, `duration-fast` 100, `ease-out` | `opacity` + `scale` 0.97 from the trigger (overlay.ts origin), `duration-fast`, `ease-out` |
| open inside the skip window | no delay, but the 100 fade | at once, no fade (`data-instant` on the surface, set by `AnchoredTooltip`); Radix and Linear show follow-ons instantly |
| close | 100 fade | at once (`--_overlay-exit: duration-instant`): two neighbours never show together while the pointer crosses a toolbar (Radix Themes leaves at once) |
| keyboard focus | opens at once with the fade | unchanged (fast fade); inside the skip window, at once |
| rest | `scale: 1` | `scale: none` |
| skip window start | any pointer leave started it, even one before the tooltip had shown, so sweeping across a toolbar opened the next tooltip with no delay | only a tooltip that was shown starts it (Overlays.tsx) |

Crispness: the arrow diamond's 50% centre is rounded down to a whole pixel (`round(down, 50%, 1px)`
after a 50% fallback): a 106.77 tooltip's diamond starts at 49, was 49.38.

Verification: gallery (`/`), two triggered tooltips: a sweep across A (100ms) into B left B
closed after 100ms and opened it after the delay with `opacity/scale: 100` ease-out; at rest
opacity 1, scale none, origin `40px 27.5px`; leaving B and entering A within 300 opened A at
once with `data-instant` and `0s`. Verified on the dev server (background tab, so transitions were read from `getAnimations()` and computed styles, not watched; real-pointer hover could not be driven in a background tab, so hover rules were read from the stylesheet).

Open questions:
- The scale is new. The earlier CSS note said a tooltip "only fades ... growing from its trigger
  reads as a jump" (no owner record); MOTION.md asks for 0.97. At 0.97 a 28px tooltip grows by
  under 1px over 100ms. Recommendation: keep it; revert to fade-only if the owner sees a jump.
- Close is instant rather than a `fast` fade (both are in the contract). Recommendation: instant,
  since a fade out overlaps the neighbour that opens at once.
- `data-instant` is a new runtime hook; it should be declared in `manifest.ts` (tooltip
  `states`); proposed to the lead.

## Feedback log

- 2026-09-25 · owner chose Tooltip after approving Badge group → radius 6, 12px-blur
  shadow → 6 Area captures after.
- 2026-09-25 · owner: "12px is too much" → text sides 10px → 6 captures re-taken.
- 2026-09-25 · owner: "rounder but not quite pill; you choose" → 10px (radius-control-lg), Kbd
  6px, review rows retitled → 6 captures re-taken (10px).
- 2026-09-25 · owner: "ChatGPT isn't fully round; more padding on the text sides" → live
  check (pill, superellipse(1) = round) and text sides 8 → 12px, Kbd side 4px; review row
  "Text sides 8 → 12px"; review rows now wrap instead of clipping → 6 captures re-taken.
- 2026-09-25 · owner: "I don't mind rounder tooltips; ChatGPT's are pretty round" → pill
  capped at half a line (14px), Kbd a pill by the inset rule, wrapped-text review row →
  6 Area captures re-taken (14px).
- 2026-09-25 · owner approved Tooltip with 10px text sides → Complete in `component-status.mjs`.
- 2026-09-27 · third pass → Pass review note replaced: the family is inspected in the grouped
  gallery → [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open).
- 2026-09-30 · audit S10 (owner) → no change; Tooltip keeps its own 0 4px 12px −2px lift as a documented exception to the shared `--area-shadow-float` (surface.css:1225).
- 2026-09-30 · audit S17 (API vocabulary, slice 1) → `closeDelay` added (default 0) beside `delay` (500), Hover card's name → `primitives.tsx:999`.
- 2026-10-01 · audit E-18 (owner pick A) → Tooltip and Hover card share `useHoverIntent`: mouse and pen open after the delay (was mouse only), touch never, `:focus-visible` at once, blur closes at once, one consuming capture-phase Escape → overlay.ts:108-145, Overlays.tsx:214-234.
- 2026-10-02 · compact evidence audit → compact sides 10 → 8 (VS Code 9, Figma 8) and corner 8 → 4, the sm control corner of its 24 box (VS Code 3, Figma 5); default unchanged (R2, R3) docs/research/compact-evidence-2026-10-02/README.md.
- 2026-10-03 · radius audit D3 (owner) → compact takes the large control corner too, 24 → 8 (was the sm corner, 4); default 10 unchanged, so the tooltip is rounder than a control at both densities (`surface.css`, `--_tooltip-radius`). `docs/research/radius-audit-2026-10-03.md`.
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → open fades and grows from 0.97 on `fast`; skip-window follow-ons and the close are instant (`data-instant`); the skip window starts only from a shown tooltip; arrow centre rounded (`surface.css`, `Overlays.tsx`).
- 2026-10-12 · product UI rule 4 (docs/PRODUCT_UI.md) → `describes` prop (default true): false when the tooltip repeats the trigger's accessible name, so it shows without being announced twice → `primitives.tsx` (AnchoredTooltip already had it).
- 2026-10-31 · owner: "the tooltips start to glitch and get stuck" (desktop app headers) → closes on a pointer move off the trigger and tooltip, the pointer leaving the window, window blur and a hidden page; a returning window focus and an expanded trigger show nothing; a name-only tooltip (`describes={false}`) lets the pointer through (`data-passthrough`) so it never covers and catches the next control → Overlays.tsx (AnchoredTooltip), surface.css, tooltip.test.mjs.
- 2026-11-11 · system evaluation F5 · the manifest declares `open` on `:popover-open` (`stateAttributes`); no paint changed.

## Review note, 2026-11-11 (motion, plan A5)

- **What changed:** a tooltip opened by focus appears at its size and only fades (`data-opened-by`, A5.2); its clocks are unchanged (in `fast`, out at once).
- **Why:** the system evaluation's motion items (docs/research/system-evaluation-2026-11-11, section 5, A5), owner-approved
  2026-11-11; the rules are in docs/MOTION.md (Tokens, Roles, Recipes) and kept by cohesion.test.mjs and
  tests/behaviour/suites/motion.test.mjs. The motion tables above are history; these values are current.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** Dark draws one edge (plan A7.1): its inset line takes the tooltip role's rim strength (5% or more, 8% at Shadow 8) and the role draws no rim outside it.
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## Shared parts (plan B2), 2026-11-13

- **Centring (B2.2, VN8).** React wraps the words in `.area-tooltip__text`, a line slot (inset.css): trimmed and given its line back, `(1lh − 1cap) / 2` each side, so the bubble keeps 26 (type 13) and the cap sits on its centre beside a Kbd; it sat 0.62 high. A framework-free tooltip of words alone is its own text box. The `text-box` that sat on the tooltip itself never applied (a flex container is not trimmed) and is gone.
- 2026-11-14 · system evaluation B6.1 · written as the one exception to the floating shadow stack (popup.css, DESIGN_SYSTEM.md "Overlays"): an inverse annotation on its own role, `shadow-tooltip`, its edge an inset line, no material. No change.

## Interaction pass, 2026-12-15

Quality audit 2026-12-11, Q10: an open tooltip closes when the page or a scroller holding its trigger scrolls under a
still pointer (a capture `scroll` listener while open, AnchoredTooltip; Radix and React Aria close on the trigger's
scroll parent). Keyboard focus on the trigger keeps it open through a scroll, as it does through a pointer move. Held by
`tests/behaviour/suites/overlay.test.mjs`.

### 2026-12-23 · Belongs to its trigger (SF-43)

- The arrow points from the trigger's centre, held clear of the corners, where the surface had to shift at a screen edge; the surface closes once its trigger has left the window or its own scroller. A popover without a body that is taller than its room scrolls whole, its arrow hidden (tests/behaviour, anchor).

### 2026-12-23 · Handlers composed (SF-54)

- Handlers given to the surface run before the family's own, and its `preventDefault` stops the family's; they were dropped where both existed.

### 2026-12-27 · `onOpenChange` passes its event (K-10, D-52)

- `onOpenChange(open, event)` passes the pointer, focus or key event that did it; a tooltip that waits passes the one that started the wait.
- Only changes are told. A blur or a press while it was closed used to say `false`, and on React 19 one opening could be told twice (the pointer, then the popover's own `toggle`). Held by the behaviour `open-change` suite.

### 2026-12-27 · A long word breaks (C5B-12)

- An unbroken name wider than the 288 plate breaks inside it, as Toggletip's; it was painted past the edge.
