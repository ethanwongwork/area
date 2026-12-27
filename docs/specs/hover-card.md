# Hover card spec

**Captures:** timing measured live (below); no capture file (GitHub is a design-system reference, not a target product)
**Peers:** Popover (surface, anchoring, slots), Tooltip (a label, not a preview), Avatar

## Owner decisions

- 2026-09-26: "do each of them subsequently" — fourth in the product-specific inventory
  (Notion's page peek and link previews, ChatGPT's source previews).

## Job and boundaries

A preview of what a link points to (a person, a page, a source) while the pointer rests on
it or keyboard focus reaches it. Supplemental: it repeats what the link leads to and holds
no actions or information found nowhere else. Not Tooltip (a short label for a control), not
Popover (opened by a click, may hold a form).

## Variants

| Axis | Value | Justification |
|---|---|---|
| side | bottom (default), top, left, right | Popover's sides |
| content | person (identity row, description, facts), page (path, title, opening lines, last edit), web link (title, snippet, site) | GitHub, Notion, ChatGPT (see Content) |

## Sources

| Id | Type | What | Link |
|---|---|---|---|
| github | design-system reference (Primer hovercard) | user hovercard on a public commit list, timed in headless Edge with a real pointer: opens ≈ 750 ms after the pointer arrives (includes loading), closes ≈ 115 ms after it leaves; card 360 wide, radius 6, starts 20 before its link, 12 from it | github.com/nodejs/node/commits/main, 2026-09-26 |
| radix | design-system source | HoverCard defaults: openDelay 700, closeDelay 300; no focus trap; touch ignored | radix-ui.com/primitives/docs/components/hover-card |
| area | peer | Popover: 320 wide, 8 from its anchor (4 before audit S16), slots | popover.md |

## Decisions

| Slot · property | Area value | Basis | Reason when it differs |
|---|---|---|---|
| open delay | 700 ms (`delay`; `openDelay` a deprecated alias) | Radix 700; GitHub ≈ 750 | — |
| close delay | 300 ms (`closeDelay`), cancelled while the pointer is on the card | Radix 300 | GitHub's 115 gives too little time to cross onto the card |
| surface, width, offset | Popover: 320, 8 from the link (`offset`, default `POPOVER_OFFSET`) | popover.md; audit S16, E-5 A (owner 2026-09-30) | GitHub 360 and 12 (its caret). Was 4 |
| alignment | the card starts at the link's start (`align`, default start); flips and shifts, via the shared JS engine (`useAnchoredPosition`), which writes `data-side` and `transform-origin` | GitHub starts its card at the link; audit S16 | Popover centres, which pinned edge links' cards to the viewport. The `.area-popover-anchor` wrapper and its CSS anchor rules are gone |
| identity row | avatar, then name (Popover title) over a muted handle, 12 apart | people cards (GitHub, Notion) | — |
| meta | 12/16 muted facts, 12 apart | caption role | — |
| pointer | a mouse or pen opens after the delay; touch never opens (`hover: none` hides it) | Radix; shared `useHoverIntent` (audit E-18 A, owner 2026-09-30) | the link is followed instead on touch |
| keyboard | opens at once on `:focus-visible`; blur closes at once; Escape closes in one capture-phase handler on `window` that consumes the event, so a Popover or Dialog underneath stays open (overlay.ts:108-145) | Tooltip's rule, audit E-18 A (owner 2026-09-30) | Radix waits the delay; Area did too (700ms) until audit E-18 |
| state | `open` / `defaultOpen` (shared `useOpenState`); `onOpenChange` fires only on real changes | audit S17 (API vocabulary, slice 1, 2026-09-30) | — |
| semantics | no role and no `aria-describedby` on the link | Radix: supplemental | a whole card read as a link's description is noise |

**Server rendering.** The card renders next to its link and holds block content (Popover's
title and description). Inside a `<p>`, an HTML parser closes the paragraph at the card's first
block, so server-rendered HTML no longer matches the React tree and hydration fails (React
#418). Server-rendered pages place a hover card in flow content (a `div`), as the gallery
demos now do (2026-09-27); client-only rendering is unaffected.

**State hooks (manifest).** `open` is its Popover's (`statesFrom`): the card is a Popover, shown on `:popover-open`.

## Content, 2026-10-17

Owner, round 31: "rethink the content/source". The examples held filler ("Description", "Label / Value", "Body text
Title body text"), and the Source tile cited one of Area's own repository files. Each now shows what its reference
product puts in that preview, with real-world text:

| Example | What the card holds | Basis |
|---|---|---|
| Person (a mention in a comment) | avatar, name over handle; one line on what they do; team and local time | GitHub's user hovercard (name, handle, bio, then facts such as location and local time); Notion's people preview |
| Page (an internal page link) | the page's path above its title, its opening lines, who edited it last and when | Notion's page peek (`notion--page-preview--open`: a 12px muted path, the 13/600 title, then the page itself) |
| Web link (an external link in prose) | the page's title, a snippet, the site with a globe | Notion's link preview (`notion--link-preview--open`: title 14/600, a ~150-character description, then the site in 12/500 muted); ChatGPT's source previews |

The Citation family keeps the answer-with-sources case; this tile is a plain link in prose, so the two no longer
repeat each other. Its subject (projectors, a `.example` site) matches Citation's. The component, its slots and its
CSS are unchanged: the path line is the existing meta slot, placed above the title.

## Visual pass

2026-09-28 (batch 17, gallery): the Popover surface (corner 12, 12 inset with the border,
the shared floating lift), opened by hover or focus. Beside Notion's link preview on file
(`notion--link-preview--open`: 280 × 268, corner 10, a 7% warm ring and a two-layer 3% lift):
Area's corner is two larger and its lift is the one used by every floating surface. No change.
2026-09-28, live in Claude in Chrome: Notion's sub-page link preview (`notion--page-preview--open`,
pointer on the link): 260 × 179, corner 10, white, the 7% warm ring, and a lift of 0 20 24 at 5%
plus 0 5 8 at 2.7%, the same two-layer geometry as Area's floating lift (0 20 24 + 0 5 8). Its
text is small: a 12/18 muted path over a 13 semibold title. Area keeps the Popover surface
(corner 12, 12 inset) and its type roles: title 14/20 500 (Notion 14/20 600 in the link preview),
meta 12/16, description 14/20. Notion sets the preview's secondary text at 12 in both previews;
owner decision (2026-09-28, "go with your recommendation"): the description stays 14, one
description size across Popover, Card, Dialog and Hover card.

## Verification

- Headless Edge, real pointer and keys (`scratchpad/hover.mjs`): opens after 751–754 ms;
  4 below the link, 320 wide, starting at the link (x 136); stays open with the pointer on
  it; closes 333 ms after the pointer leaves both; Tab to the link opens it; Escape closes.
- React test: anchor, manual popover, no added semantics.
- Unverified: dark theme, screen readers (by design the card is not announced).

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md` ("Popover, menu, … hover card"). Verified in a background tab of the
built-in browser on `/hover-card.html` (computed transitions, `getAnimations()`, rects after
`finish()`); animations do not tick in a background tab, so nothing was watched in motion.

| Interaction | Before | After |
|---|---|---|
| open | after 700 ms (pointer), at once (keyboard focus); shown in a passive effect *after* the placement engine had measured the hidden card (0 × 0), then re-placed by the ResizeObserver a frame later | same delays; the card is shown in a layout effect *before* placement (Popover's order), so the enter starts at its final place with the origin at the link: verified `showPopover` runs with no inline position, then `left 570 / top 689`, `transform-origin 27px 132px`, flipped to top, 320 × 132 |
| enter | `opacity` + `scale` 0.97→1, `duration-base` `ease-out` (shared rule) | unchanged, inherited from `surface.css` (verified 150) |
| close | 300 ms close delay; exit `duration-base` | 300 ms; exit now `duration-fast` from the shared rule (verified 100: opacity, scale, overlay, display) |
| reduced motion | tokens 0; scale 1 (shared) | unchanged |

Crispness: resting card on whole pixels (570, 689, 320 × 132; `overlay.ts` rounds), `scale: 1`, no
`will-change`. Nothing in `hover-card.css` overrides the shared motion; a comment now says so.

Open questions: a warm-up window as Tooltip's (a second hover card within ~300 ms opens at
once) for lists of mentions. Recommendation: not yet; no reference product does it for cards.

## Review note, 2026-10-17 (round 31)

- **What changed:** the examples' trigger links are Area's Link: the body ink with an underline, instead of the
  browser's blue, and no longer red while pressed.
- **Why:** the hover and pressed sweep found the raw links turning the browser's default red when pressed (4:1 on
  white, 2.97:1 on a gray page). The examples should be built from Area anyway.

## Review note, 2026-10-17 (round 32)

- **What changed:** the examples now show real previews instead of placeholder text: a person card (what they do,
  their team and local time), a page card (where the page lives, its opening lines, its last edit) and a web-link card
  (title, snippet, site). The third tile was a citation of an Area file; it is now a plain web link.
- **Why:** you asked to rethink the content and the source. Each card now holds what GitHub, Notion and ChatGPT show
  in the same preview.

## Feedback log

- 2026-10-01 · audit E-18 (owner pick A) → hover intent shared with Tooltip (`useHoverIntent`): keyboard focus opens at once (was after 700ms), blur closes at once, one consuming capture-phase Escape; mouse and pen open after the delay, touch never → overlay.ts:108-145, HoverCard.tsx:46-74.
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → HoverCard is shown before it is placed (layout effect, Popover's order), so the enter scales from the link at its final place; delays 700 / 300 kept; exit now fast via the shared rule. HoverCard.tsx, hover-card.css comment.
- 2026-10-15 · PRODUCT_UI.md open gap ("Hover card that opens on pointer only, not on every arrow-key focus in a sheet"), owner: "merge it, then continue working" → `openOnFocus` (default `true`, so the E-18 rule stands): off, keyboard focus no longer opens the card and the pointer still does. The app's icon cells turn it off: the List box's arrows sweep 808 icons, each focus opened a card at once, and the Inspector shows the same name and actions for the focused icon. Radix opens on focus after its 700 ms (`@radix-ui/react-hover-card@1.1.14` index.mjs:44-47, 91); Area keeps at once.
- 2026-10-17 · owner: "go with your recs" (after round 30), the hover and pressed sweep → the gallery examples' triggers are `Link` (the body ink, underlined) instead of raw `<a>`, which showed the browser's blue and, while pressed, its red (4:1 on white, 2.97:1 at light 90). The component is unchanged.
- 2026-10-17 · owner, round 31: "rethink the content/source" → the examples' content follows each reference's preview (section Content); the Source tile is a web link (title, snippet, site), not a citation of an Area file. gallery.tsx personCard, GalleryHoverCardPage, GalleryHoverCardSource; specimens.mjs title.
- 2026-11-11 · system evaluation F5 · the manifest declares `open` as its Popover's (`statesFrom`); no paint changed.

## Review note, 2026-10-20

- **What changed:** the trigger sentence and its link take the body size of the canvas (16 at Type 14, was 13); the card itself is unchanged.
- **Why:** a section of the screen with its own Type setting (the canvas, a Theme) now starts its text at Area's body size, so text that inherits its size follows that setting; it kept the app's 13 before.
- 2026-11-11 · system evaluation A1.1 · the identity's and the meta line's gaps read `gap-row`: 12 at the default (was 10), Compact 8 unchanged.

## Review note, 2026-11-11 (type rules, plan A9)

- **What changed:** the meta line takes the card's UI line, 13/18, muted (plan A9.3); it was 12/16.
- **Why:** the system evaluation's type rules (docs/research/system-evaluation-2026-11-11, section 5, A9), owner-approved
  2026-11-11; the rules are in DESIGN_SYSTEM.md ("Ink and weight", "Size and shape", "Text pairs") and the type skill.

## Review note, 2026-11-11 (motion, plan A5)

- **What changed:** the surface enters and leaves on `duration-fast` (140 at Speed 210; it entered on `base`, 210), the enter easing out with the fade on `ease-effects`, the exit accelerating away on `ease-exit` (A5.1); opened from a key it appears at its size and only fades on `fade-fast` (`data-opened-by="keyboard"`, written by overlay.ts; A5.2); the 300 ms close delay is unchanged.
- **Why:** the system evaluation's motion items (docs/research/system-evaluation-2026-11-11, section 5, A5), owner-approved
  2026-11-11; the rules are in docs/MOTION.md (Tokens, Roles, Recipes) and kept by cohesion.test.mjs and
  tests/behaviour/suites/motion.test.mjs. The motion tables above are history; these values are current.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** In dark it paints the floating ground (`bg-float`, plan A7.2): a step above the layers under it, #0c0c0c on the near-black page at the defaults (was `bg-surface`, the page's own #020202); light is unchanged. Its dark edge is one line (plan A7.1): the frame takes the dark rim's strength (16% at Shadow 8) and the rim is no longer drawn outside it, where it had made a two-tone 2px edge.
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.
- 2026-11-14 · system evaluation B6.1, B6.2 · Popover's surface: the one floating frame and stack (popup.css), and the block gap `min(inset-surface-md, 12)`, 12 at every density (14 at the default before).

## Shared bars and corners (plan B4), 2026-11-14

- B4.2: a close in its header is Popover's corner control (7 in, corner 9 at the defaults).

### 2026-12-22 · Words sit on their icon's centre (SF-17)

- System review: words beside an icon, a mark or a Button took an untrimmed line, so they sat 0.26 to 0.62 high of it. They take the line slot (`inset.css`, "One centring model"); heights are unchanged. Measured by `scripts/rendered/rules/cap-centring.mjs`.

### 2026-12-22 · Fits the window (SF-29, D-33)

- A floating surface stays 8 from each side; a popover taller than its room scrolls its body; a titled close keeps 4 from the top edge at large type. docs/DESIGN_SYSTEM.md, "Overlays".

### 2026-12-23 · Closes when its trigger leaves (SF-43)

- The open surface closes once its trigger has scrolled out of the window or its own scroller (`onAnchorLeave`, overlay.ts).

### 2026-12-23 · Handlers composed (SF-54)

- Handlers given to the surface run before the family's own, and its `preventDefault` stops the family's; they were dropped where both existed.

### 2026-12-27 · `onOpenChange` passes its event (K-10, D-52)

- `onOpenChange(open, event)` passes the pointer, focus or key event that did it; a card that waits passes the one that started the wait. Held by the behaviour `open-change` suite.

### 2026-12-27 · Narrow windows (C5B-02)

- Asked for beside its link with no room at either side, it falls below or above it, 8 inside the window. docs/specs/overlay.md.
