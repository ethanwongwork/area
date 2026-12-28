# Count spec

**Captures:** `docs/research/captures/count/`, `docs/research/captures/indicator/notion--board-group-*`
**Peers:** Badge (inline scale 16 / 20, label on a fill), Indicator count (formatting, attached
form), Nav trailing slot, Tabs trailing slot

## Owner decisions

- 2026-09-27: build Count and Banner ("continue with component creation with banner and count").
  The survey's proposal was adopted as written: Count is its own element, not a Badge
  ([survey](../research/split-count-banner-survey.md), section 2).

## Job and boundaries

**The rule (owner, 2026-11-25).** A count of things is plain: the rows in a tree, the items in a section, a tab or a
group, a heading's count. A count that asks for attention keeps its plate (`soft`): unread, new, errors, files waiting.

Count shows how many items the element it sits in holds, beside that element's label: a nav
row, a tab, a filter, a board group heading. It has no meaning alone; a screen reader reads it
as part of its owner's name. It is not a Badge (which labels content and has tone, dot and icon
axes) and not an Indicator (which attaches to a corner and signals new activity, danger by
default).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| variant | plain (default) | Ink only, no sides: a count of things (rows in a tree, items in a section, a tab or a group) | Notion's board group counts (`indicator/notion--board-group-count`, `notion--board-group-tag`); shadcn SidebarMenuBadge; the owner's references, 2026-11-25 (a group heading's count alone at the far end, "Show All (251)") |
| variant | soft | Neutral translucent plate: a count that asks for attention (unread, new, errors) | Primer CounterLabel (`primer--counter-label-secondary`), Untitled tabs, Polaris tabs |
| size | sm 16, md 20 (default) | Badge's sm and md heights | Fluent small 16 / medium 20, Notion 20, shadcn 20, Primer 18 |
| content | overflow (`max+`), zero hidden, screen-reader label | Indicator's formatting; Primer's hidden "(12)" text | Fluent CounterBadge `overflowCount`, Spectrum 99+ |

Excluded: semantic tones (a count quantifies, it doesn't warn; the attached, red form is
Indicator), a solid emphasis (Primer's primary is the only one; no product shows it), state
coupling to the owner (see Decisions).

## Sources

| Id | Type | What | Link / commit / path | Captures |
|---|---|---|---|---|
| notion | target product | Board group counts, tinted and neutral groups | app.notion.com, logged in, 2026-09-25 and 2026-09-28 | `indicator/notion--board-group-count`, `indicator/notion--board-group-tag`; neutral group read live 2026-09-28 (see Measurements) |
| primer | design system, rendered | CounterLabel secondary; UnderlineNav with counters, current and rest | primer.style storybook, 2026-09-28 | `primer--counter-label-secondary`, `primer--underline-nav-counter--{current,rest}` |
| fluent | design system, rendered | CounterBadge small and medium | storybooks.fluentui.dev | `indicator/fluent--counter-{small,medium}` |
| systems | source reading | Primer, Fluent, Carbon, Atlassian, Material, Polaris, Untitled, shadcn, Mantine, Ant, Chakra, Spectrum, Radix | pinned commits in the [survey](../research/split-count-banner-survey.md) | — |
| figma, chatgpt | target products | Searched, none found: Figma file browser (Recents, All teams), ChatGPT home and sidebar | 2026-09-28 | — |

## Anatomy

```
span.area-count   inline-flex, min-width = height (soft), pill, plate (soft), ink, 11/14 tabular
  "12"            the formatted number (max+ above max)
  span.area-count__label   visually hidden words after the number ("unread")
```

Plain (since 2026-11-25): no sides and no minimum width; the box is the digits, as tall as the mark ladder's rung, so
they end on a row's inset and follow a label by the composition's gap alone, one digit or three.

Soft inset: 0 border (the edge is drawn inside) + gutter (h − 6) / 2 + 0: 6 at md 18, 4 at sm 14 (type 13), the
marks' text side shared with Badge (2026-11-07). One character (`data-single`) has no gutter, so one digit is a
circle as a pill (min-width = height). The digits' cap is centred in the plate, `(h − 1cap) / 2` above and below, so a Count and a Badge of one height
share one baseline at every type and density (2026-12-28); the count is a block box trimmed
to cap and baseline (`text-box`), its padding placing them.

## Measurements

**Current (2026-11-13, one mark).** Count is on the one mark recipe (inset.css, "One mark"). Heights are the mark ladder, the small text line plus 0 / 4 / 8: 14 / 18 / 22 at type 12 and 13, 16 / 20 / 24 at 14, 18 / 22 / 26 at 15, 20 / 24 / 28 at 16, the same at Compact, Default and Comfortable (Compact's md was 14 and its lg 18 until 2026-11-13). The text side is (H − 6) / 2 from the outer edge, edge counted once: 4 / 6 / 8 at type 13. The cap is centred in the plate, (H − 1cap) / 2 above and below (2026-12-28; it stood on a whole-pixel baseline). The tables below are the source evidence they were set from. Text text-xs, 400, tabular. Corner: the pill role (Pills flag `count`). A one-character count drops its sides (a circle as a pill). Indicator's count is the same mark on a tone's solid (plan B5.3).

`node scripts/capture-compare.mjs --slots shell` (Area recaptured after the build):

| slot · property | area · default | area · variant-soft | area · size-sm | primer · counter-label-secondary | notion · board-group-count |
|---|---|---|---|---|---|
| **shell** size | 26.41 × 20 | 26.7 × 20 | 22.7 × 16 | 27.51 × 18 | 29.63 × 20 |
| **shell** padding | 0 6 0 6 | 0 6 0 6 | 0 4 0 4 | 2 6 2 6 | 0 6 0 6 |
| **shell** border | 0 | 0 | 0 | 1 solid rgba(255, 255, 255, 0) | 0 |
| **shell** radius | 9999px | 9999px | 9999px | 20px | 4px |
| **shell** font | 12px/16px 400 Geist | 12px/16px 500 Geist | 12px/16px 500 Geist | 12px/12px 600 -apple-system | 14px/16.8px 400 ui-sans-serif |
| **shell** color | rgb(102, 102, 102) | rgb(102, 102, 102) | rgb(102, 102, 102) | rgb(31, 35, 40) | rgb(181, 119, 214) |
| **shell** background | — | rgba(0, 0, 0, 0.06) | rgba(0, 0, 0, 0.06) | rgba(129, 139, 152, 0.12) | — |
| **shell** text cap top / baseline | cap +5.48 · baseline −6 | cap +5.48 · baseline −6 | cap +3.48 · baseline −4 | cap +5.54 · baseline −4 | cap +5.73 · baseline −4.4 |

Notion's neutral group, captured 2026-09-28 (`notion--board-group-count-neutral`,
`notion--board-group-header-neutral`, redacted): 27.2 × 20, padding 0 6, radius 4, 14px/16.8px
400, ink rgb(95, 94, 89), no fill; the count box starts 4 after the 500-weight label, so its
digits sit 10 after the label text. Tinted groups colour the count with the group hue (46 in
purple, 108 in blue); counts are not capped (108 shows in full).

Primer in context: the count sits 8 after the label (UnderlineNav), 18 tall in a 32 tab, and
keeps the same fill and ink on the current tab (`primer--underline-nav-counter--current` vs
`--rest`).

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| height md / sm | 20 / 16 | Notion 20; Fluent 20 / 16; Badge md / sm | Primer 18 sits off Area's inline scale |
| gutter, plain | 0; min-width 0 | Nav's plain trailing count (inset.css, owner 2026-10-01); the owner, 2026-11-25 | Was soft's sides, invisible: in a Tree view row a plain count's digits ended 6 short of a soft one's (268 vs 274 on a 280 row end, type 13 Compact) |
| gutter md / sm (soft) | (h − 6) / 2: 6 / 4 at type 13 (18 / 14); 0 for one character | Badge (one text side for marks on one line, 2026-11-07); GitLab and Fluent 6 on 20; Ant 0 for one character | Was (h − 8) / 2, 5 / 3 at type 13: tighter than any count or badge surveyed (docs/research/count-badge-2026-11-07) |
| min-width (soft) | = height | Fluent, Spectrum, Indicator (circle for one digit) | — |
| radius | full (pill), the Pills list's default again since 2026-11-07 | Badge (one shape for marks on one line); Primer, GitLab, Fluent, Material, Ant, Spectrum, Carbon counts | Off the list 2026-11-01 to 11-07 (owner: "id prefer if counts were not pills"); a count beside a pill status then read as another family |
| text | 12/16 (`control-xs`) | Primer 12, Fluent medium 12, shadcn 12; Badge md | Notion sets its count in its 14px heading text; Area keeps the count a step below the label, as Badge |
| weight | 400, plain and soft (soft was 500 until 2026-11-01) | Owner 2026-11-01: a count's digits at 500 read larger than the regular label beside them; Notion 400 | Primer 600 |
| numerals | tabular | shadcn, Chakra, Indicator | — |
| plain ink | `fg-muted` #636363 | Notion's neutral count rgb(95, 94, 89) (muted heading ink); Nav trailing ink | — |
| soft plate | `light-dark(rgb(0 0 0 / 0.06), rgb(255 255 255 / 0.1))` /* spec */ | Primer 12% of neutral 8 = #f0 on white = 6% black | Translucent so it stays visible on the hover and selected row plates (#f3 / active); dark 10% white, not measured. Not needed for readability: plain `fg-muted` holds its floor on the selected plate (2026-11-25, below) |
| which variant | plain for a count of things; soft for a count that asks for attention | Owner, 2026-11-25 | From 2026-11-01 to 11-25 the app drew every count after a label soft sm ("one count everywhere") |
| soft ink | `fg-muted` | Badge neutral soft (muted metadata) | Primer uses default ink |
| owner state | ink fixed on hover and selection | Nav's rule (`nav.css:207`: trailing annotations stay muted on the current row); Primer keeps paint on the current tab | Polaris and Untitled switch tone on the selected tab; not adopted |
| overflow | `max+`, max 99 | Fluent, Spectrum; shared helper `count-format.ts` with Indicator | — |
| name | number read in the owner's name; `label` adds hidden words | Primer's visually hidden "(12)"; Atlassian: pair with a label | — |

## States

| State | Change | Evidence |
|---|---|---|
| rest | as above | Area captures |
| owner hover / current / selected | none | Nav rule; `primer--underline-nav-counter--current` |
| zero with `showZero={false}` | not rendered | React |

## Behavior and accessibility

A plain inline `span`; the number is text, read as part of the owner's accessible name ("Item
one 12"). `label` renders visually hidden words after the number for context ("3 unread").
Forced colours: the soft plate gains a 1px CanvasText border.

## Peers and consistency

| Peer | Shared role | Peer value | Count | Match |
|---|---|---|---|---|
| Badge md / sm | marks on one line (DESIGN_SYSTEM.md): height, text, shape, text side | mark-label md / sm, control-xs, pill, (h − 6) / 2 | same; 400 | match; Count stays regular on its plate (2026-11-01) |
| Indicator count | formatting | 99+, tabular | same helper, tabular | match |
| Nav trailing | ink on the current row | muted, fixed | muted, fixed | match |
| Badge neutral soft, Chip input | soft plate | `light-dark(rgb(0 0 0 / 0.06), rgb(255 255 255 / 0.1))` (badge.css:17, 58; chip.css:80) | count.css:68 | match (audit S6a) |

## Visual pass

2026-09-28, Claude in Chrome, Notion's "tasks" board beside the gallery's Count tiles (nav and
tabs compositions), both zoomed:

- Plain Count is Notion's count in Area's terms: a muted number with no plate, 20 tall, 6 at the
  sides. Notion sets it at its heading's 14px; Area's 12px sits a step below the 14/20 label, as
  Badge does. **Open for the owner:** 14px (Notion) or 12px (Badge, Primer, shadcn, Fluent).
- Notion tints a group's count with the group colour; Area's `accent` tone covered the one
  coloured case it needed, without per-hue tones. *Superseded 2026-09-29 (owner, D1): accent
  variants were removed from every component; Count is neutral (manifest: `variant` and
  `size` only).*
- Notion shows 108 in full; Area caps at 99+ by default (`max` lifts it), following Fluent,
  Spectrum and Indicator.
- The soft plate reads as Primer's CounterLabel and stays visible beside the selected tab's
  underline.
- Headless Edge at 2× confirmed the same. Dark theme not checked.

## Verification

- 11 Area captures (`area--*`) and two Notion captures compared above; build, manifest parity, token references,
  typecheck and docs build pass.
- Unverified: dark theme, forced colours, screen-reader reading of `label`.

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md`. Research: `docs/research/motion-2026-10-07/crispness-and-current-state.md`.


Count is static (ink fixed with the owner's hover and selection): no motion. Crispness: whole-pixel
height, gutter `(height − 8) / 2` (6 and 4) and tabular digits. A changing number does not animate.
Open question: a number tick (roll or fade) when the count changes? Recommendation: no; Notion,
Linear and GitHub swap the digits in place.

## Feedback log

- 2026-09-27 · owner: build Count → built from the survey's proposal; Nav and Tabs demos now use
  Count instead of a plain Badge.
- 2026-09-28 · owner: approved (batch 4); Count keeps the pill shape.
- 2026-09-30 · audit S6a (owner) → no Count change; Badge neutral soft and Chip input now take Count's soft plate (were `bg-component` #f7) → badge.css:17, 58; chip.css:80.
- 2026-10-01 · compact pass → the gutter is `(height − 8) / 2` (6 at 20, 4 at 16), so compact md (16) is drawn as default sm. VS Code count badges are 19 at 10px. docs/research/compact-pass-2026-10-01.md.
- 2026-10-03 · one corner setting (owner: one radius setting, Sharp and Pill as ends; "every control is a pill") → a pill by default; `pill={false}` (`--rounded`) takes the setting's corner for its height (`count.css`, `Count.tsx`). `docs/research/radius-audit-2026-10-03.md`, "One corner setting".
- 2026-10-04 · pill shapes and list rows (owner) → the pill is the `count` entry of data-area-pills (default on); `pill` three-way (`count.css`). `docs/research/radius-audit-2026-10-03.md`, "Pill shapes and list rows".
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → static, no change.
- 2026-10-12 · owner, 2026-10-12: "go with your recommendations" (consistency pass) → the soft plate reads `bg-mark` (O5: one role for a literal written in several families; same paint). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · type size and density split (owner) → `mark-label-*` follow the small-text line plus the density's room (`emit/base.ts`). `docs/research/ui-size-scale-2026-10-12.md`.
- 2026-11-25 · owner: "counts maybe dont need a badge backplate" → a count of things is plain, attention keeps soft; plain has no sides (review note below).

## Review note, 2026-10-22 (round 69)

- **What changed:** Selection now defaults to the accent, so this family's checked, on, selected, current and filled
  parts are the accent blue instead of near-black (#282828). Nothing else changed. A theme set to Selection Neutral
  looks exactly as before; the "Selection / neutral" tile shows it.
- **Why:** your pick of option B: one setting colours everything selected, so a selected card's edge and the mark
  inside it always match (docs/research/selection-colour-2026-10-22). With an accent chosen, most of the system was
  blue already; buttons follow Action, which stays neutral.

## Review note, 2026-10-23 (press room)

- **What changed:** the muted ink is #646464 at the defaults, was #666666 (2/255 darker).
- **Why:** text is now solved on the deepest ground's selected fill pressed one readable step further, so a press shows
  on a sidebar too (it equalled the selected plate there). THEMING.md, Interaction states; `color/layers.ts` `PRESS_ROOM`.

## Review note, 2026-11-01 (soft at 400; the app's one count)

- **What changed:** `variant="soft"` is weight 400, as plain (it was 500, Badge's "label on a fill"). The desktop app
  draws every count that follows a label as Count soft sm: section titles, card names, the Sidebar's rows (2026-11-01;
  section and card counts were muted text, the Sidebar's plain md).
- **Why:** the owner: "i like the updated counts in badges but the type size seems way larger than the actual text".
  The text was the same size (11 at type 13); at 500 its digits, as tall as capitals, read larger than an 11 regular card
  name beside it. Shown side by side on the Area Feed Kit page (artifact 3VBMTvWZ…, "Count component").

## Review note, 2026-11-07 (marks on one line)

- **What changed:** Count is a pill again by default (back on the Pills list, beside Badge), and its digits sit 4 from
  the edge at sm and 6 at md (were 3 and 5), the side Badge now uses too. A one-digit count drops its sides, so it is a
  circle as tall as the count (`data-single`, set by React). Height, text, weight, plate and ink are unchanged.
- **Why:** the owner, on "Button 44 ✓ Complete": "why are count and badge so stylistically and scale wise different";
  then "maybe they should all be pills then?, also is there too much horizontal padding on the textside?" The height
  and text were already Badge's; the shape, the side and the heading's placement were not. Fourteen design systems
  surveyed give a count and a status on one line one shape and one side, about 0.3 of the height for the side
  (docs/research/count-badge-2026-11-07). Picked on the review page (artifact 2g6mM75s…): pills, (h − 6) / 2,
  weights kept.
- **Follow-up, 2026-11-07 (vertical):** the owner asked "are the text weights in all the badges used correctly? the
  vertical alignment the same/consistent?" Weights follow one rule (plated 500; plain, Count and Tag 400; Kbd 500).
  Count was centred by its line box, exact but fractional, so beside a badge its digits could land a pixel row apart
  (0.45 at type 12, 0.38 at 15, 0.10 at 13). "Yes, fix both": Count takes Badge's whole-pixel baseline; swept at type
  12–16 × density 28 / 32 / 36, every Count matches the Badge of its height to 0.01 (57 pairs). Widths unchanged.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** The Tags stroke group's default is 4 (10%, plan A10.3), was 3 (7.5%).
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## One mark, 2026-11-13

Plan B5.1 (and B5.2, B5.3 where they apply; docs/research/system-evaluation-2026-11-11): the family moved onto the shared mark recipe in inset.css and its own copy of the side, baseline, corner and text was removed. Values above, under Measurements.

## Review note, 2026-11-25 (plain for a count of things)

- **Owner:** "counts maybe dont need a badge backplate. can you update the count component?" (from the Library lab,
  where a folder's count sat on a pill and a section heading's on a circle; the references show a group heading's
  count as a plain muted number at the far end, and "Show All (251)").
- **The rule:** a count of things is plain; a count that asks for attention (unread, new, errors) keeps its plate.
- **What changed:** plain Count drops its sides and minimum width everywhere (`count.css`; Nav had done it for its
  own rows since 2026-10-01, so that rule left `inset.css`). The app's counts of things are plain: section and card
  counts (`tile.tsx` FeedCount, so every Canvas heading), the Sidebar's tree rows (All, groups, Tokens, Imagery),
  a page's layers and a project's versions (`app-nav.tsx`), Design's Changes heading, the badge catalogue's Count row,
  and Tabs' and Count's own nav, tabs, overflow and zero-hidden demos. Soft stays on: the Inspector's Code view
  (files waiting), the examples' Inbox and Problems counts, and the soft, rounded, single-digit and label tiles.
- **Measured (type 13 Compact, Electron capture):** text 11/14 400 tabular, `fg-muted` (oklch 0.502 light, 0.785
  dark) under a 13/400 row label (0.277 / 0.949) and a 16/500 section title. In a Tree view row the digits now end
  at 274 on a 280 row end, the row's inset, for one digit or four (were 270 soft sm, 268 plain md). In a heading the
  digits start 5.9 after the title's last glyph (one space and 2), centred on its cap (count centre 113.67, title
  line centre 113.61). Contrast of plain ink: light rest 5.56, hover 4.99, selected 4.77; dark rest 10.55, hover
  8.36, selected 7.42. Plain is readable on every row state, so no plate is needed for that.
- **Supersedes:** the 2026-11-01 note's "the desktop app draws every count that follows a label as Count soft sm"
  for counts of things. The 2026-11-07 shape decisions (pill, text side, one digit a circle) stand for soft.

## In a selected row, 2026-12-22 (system review, SF-04)

- **What changed:** the muted ink is #636363 at the defaults, was #646464 (1/255 darker), everywhere it is used.
- **Why:** ST-24. A soft Count, a keycap or a soft neutral Badge in a selected row sets muted text on the mark over the
  selected fill (#e0e0e0), and it read 4.48:1; now 4.55. The Layers model solves muted there too (`MARK_ROW_TARGET`).

### 2026-12-22 · On the line's baseline (SF-33)

- In running text the mark sits on the baseline, as Badge and Kbd do; it sat 0.56 off and made its line taller.

### 2026-12-22 · Right to left (SF-25)

- Numbers, codes and keys keep their order in every direction; a mark centred by a physical translate is placed physically; a submenu stays on its row. One rule each: docs/DESIGN_SYSTEM.md, "Right to left"; measured with Hebrew text in `tests/behaviour/suites/environments.test.mjs`.

### 2026-12-23 · Forced colours: the words hide no edge (S4-06)

- The plate a browser puts behind forced text is a line tall and covered a small mark's top and bottom edge. The words name the system colours themselves and have no plate.

### 2026-12-28 · Words centred exactly (P3-19)

- The capitals stand on the plate's centre, `(H − 1cap) / 2` above and below; they stood on a whole-pixel baseline (2026-11-07), up to 0.48 off centre over types 12 to 16 and the three densities, now within 0.02. At type 13: 0.10 off, now 0.02 at most. Heights, sides and the shared baseline of marks of one height are unchanged.
- The owner took the recommendation on 2026-12-28. Held by the behaviour `surfaces-rows` suite and `cap-centring.mjs`.
