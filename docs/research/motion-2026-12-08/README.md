# Motion pass and the element page's tabs (2026-12-08)

Owner: "were you able to implement the motion interaction from bencho.dev? do all the components ... have the proper
and consistent motion patterns ... for each component and each variant, think about what information ... should be
included below the full screen design part ... the layers tab should show the current component variant in the
context of other variants, or related components."

## References, measured

Read 2026-12-08 in the built-in browser from each site's stylesheets and registry source (not `area-capture.js`
captures: re-capture before a value enters a spec).

| | bencho.dev | affectui.com | reactbits.dev |
|---|---|---|---|
| Main curve | `(.22,1,.36,1)` | `(.22,1,.36,1)` | `(.23,1,.32,1)` |
| Press | 0.985 link, 0.97 / 0.96 buttons, 0.94 chips | 0.97 button, 0.94 icon button, 0.9 checkbox box | 0.99 pager, 0.98 button, 0.94 copy |
| Hover | icon plate scales 0.86 to 1 in 260 ms with a 1.12 overshoot, glyph 1.04 | colours 140 ms | colours 200 ms, sidebar row moves 2 px |
| Sliding indicator | none | 200 ms, label colour 90 ms | 240 ms |
| Switch | knob 320 ms | knob 260 ms | not measured |
| Popover | 160 to 180 ms from 0.94 to 0.96 and 4 px | 220 ms from 0.96 and 4 px | 200 ms from 0.96 to 0.98 |
| Dialog | not measured | 240 in, 150 out | not measured |
| Entrance | 16 px rise, 700 ms, 70 ms stagger capped at 9 | 30 to 60 ms stagger | 10 px rise, 280 ms |
| Open a block | card to stage morph, 380 ms | none | none |
| Component page | stage, side controls, Code as Install / Usage / Code / How it works | when to use and not, install, usage, examples, props, keyboard, accessibility, motion, related | preview with customize controls, props, code, related |

## What Area already had from bencho (2026-10-24, docs/research/isolated-view-2026-10-24)

The Subtle easing (bencho's curve), the Feedback setting (hover and press arrival near 90 ms, the give by size), one
sliding plate in Segmented and one bar in Tabs, the card to stage morph (morph.ts). Not taken, by recorded decision: the
icon plate's scale-in and glyph scale, overshoot curves, the staggered rise (each was to be a setting, not a default).

## Audit of the 129 component stylesheets

- Every transition and animation reads the motion tokens (already tested). No `transition: all`, no literal curve.
- **Found 1.** Thirty hand-written colour transitions across 24 stylesheets left on `fast` (140 ms at the default), twice
  Button's leave: plan A5.5 moved the shared `--area-transition` to `quick` and missed them. Fixed; tested.
- **Found 2.** Small plate buttons a family draws itself did not give under a press, though they look like a small
  Button: Badge's, Tag's and Chip's remove, Attachment's remove, Input's action, the Command palette's back. Fixed in
  `give.css`; tested in the stylesheet and with a real pointer (`tests/behaviour`, Tag's remove).
- Left as they are, by rule: list rows and picker cells (instant), menu triggers, Number field's steps.
- **The plates with words (owner: "Yes, add them", 2026-12-09).** Pagination's pages and Board's Add new held a bare
  text node, so a give would have scaled the words; they now hold a label element (`__label`, `__add-label`). Citation's
  pill and the table's group toggle already held elements, and a Stepper step's plate is its `::before`, so those three
  needed rules only. Pages, the pill and the toggle take the small give, the step a Button's, Add new the wide amount (it
  fills its column). The current page and a footnote citation stay still. Tested in the stylesheet, in the markup, and
  with a real pointer (Pagination). The number's and the words' places were measured unchanged.

## The element page's tabs (apps/desktop/src/library/element-facts.tsx)

Layers, Docs, Variants, History, Info, Code (the owner's mock). The variant on the stage stays while the tabs change.

| Tab | Holds | From |
|---|---|---|
| Layers | the shown variant among its group's siblings; related components (documented alternatives, then folder neighbours) | the catalog, the Documentation entry |
| Docs | purpose, job, import, status; use something else; do and don't; anatomy; states; keyboard; ARIA; **Motion**; files | manifest, spec, Documentation entry, the stylesheet |
| Variants | every variant by group, then Alternates | the catalog, the store |
| History | versions | the store |
| Info | what the stage shows (variant, classes, box); props; variant classes; state attributes; private properties; tokens read; measurements, type and state tokens | the live stage, `virtual:api-rows`, the manifest, the stylesheet, specs-measure |
| Code | the shown variant's code; React source, stylesheet, manifest entry, every demo | demo snippets, component sources |

Motion is read off the family's stylesheet: where, what moves, the clock (with its length at the stage's Speed) and the
curve. Other kinds of element keep their earlier Docs (files), Info and Code.

Not built: a token's resolved value beside its name in "Tokens read"; a table of contents inside a long tab; install
and usage sections as separate folds.
