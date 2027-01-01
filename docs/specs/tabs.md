# Tabs spec

**Captures:** `docs/research/captures/tabs/`
**Peers:** Segmented (picks a value; filled), Nav (current marker, horizontal routes), Code
block language tabs, Badge (counts)

## Owner decisions

- Before 2026-09-24 (moved from [prior decisions](PRIOR_DECISIONS.md)): Tabs supports three
  sizes, both orientations and automatic/manual keyboard activation. Its default rounded
  underline spans the selected tab, including an icon or count; track optionally adds a
  divider. Tab gallery tiles show icons, counts and disabled state independently. Vertical
  orientation remains useful for settings views and uses the corresponding vertical
  keyboard navigation. Reference: [WAI-ARIA Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).
- 2026-09-26: Neutral by default, accent by override ([design system](../DESIGN_SYSTEM.md#colour)).
  Tabs already followed it: the indicator is `fg-default`; there is no accent option.
  *Since 2026-09-29 (owner, D1) the indicator is the Selection role, `fg-selection`
  (navigation.css:91-101): `fg-default` by default, the accent when a theme sets selection to
  accent.*
- 2026-09-26: Decide every open item with the most calculated option consistent with the
  system ([second pass](../research/cohesion-audit.md#second-pass-notion-figma-and-the-open-decisions)).
  Unselected options in a set take the muted ink with one weight (Tabs already did); the
  track is a rule, so it uses the new `border-divider` role.

- 2026-10-21 (owner: "maybe the text needs to be strong for selected?"; picked C from a mock of A current, B every label
  500, C selected 500): the selected label is 500 over 400 at rest, each tab's width reserved at 500, a written
  exception to the one-weight rule (DESIGN_SYSTEM.md, "Ink and weight"); the indicator lies on the track.

- 2026-11-06 (owner, review https://claude.ai/artifact/7vSwH9XbPa4ywGjZBCHbcp, `verdicts/pick`: "Plate only, panel plate"):
  Tabs gain `selection="plate"` (the backplate, "Plate, 2026-11-06" below); the underline stays the default. No pill plate
  and no folder tabs (recorded as candidates in COMPONENTS.md). The project's design panel uses `size="sm"
  selection="plate"`.
- 2026-11-06 (owner, after review https://claude.ai/artifact/UXtHV5V6QF3BnKZqKoj5co of four ways to tell open documents
  from views: "i do like the style of A still"): open documents (horizontal Nav) and views (plate Tabs) keep one plate.
  They differ by place and content (documents: the window's header, an icon, a close, 120 to 170 wide; views: short
  labels inside their region). Rule: view tabs stay inside their region and never sit directly under the Canvas header's
  open tabs at the same size; a screen that needs both separates them by a region edge or spacing, not a second style.
  Measured for the record: an IDE's editor tabs are joined cells (header #f3f3f3, current #fcfcfc, 1px dividers at 12%
  ink) and a design tool's file tabs are 38-tall cells (11/500, translucent dividers, current on the page fill); both
  keep plates for panel views.

## Job and boundaries

Tabs switch between views of one page with a transparent tab row and an underline (or a
rail, vertically), or since 2026-11-06 (`selection="plate"`) a soft plate behind the selected
tab. A segmented control picks a value and is filled on a track; Nav moves between pages.
What keeps Tabs and Segmented apart is the job and the track: Segmented's options sit in a
filled trough with a raised, edged plate; plate tabs have no track and a flat plate in the
active fill. A horizontal Nav paints the same plate for routes and open documents (closable
rows); Tabs own the tablist role, panels and arrow keys. The boundary (COMPONENTS.md, Boundaries; plan B8.1): Tabs
switch panels in place; a strip of places (open documents, records) is Nav horizontal, so a document tab's close,
dirty mark and pin go on Nav's items, and Tabs gains only `iconOnly`.

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| size | sm 28, md 32 (default), lg 40 | Owner (three sizes) | Untitled underline tabs 32 / 36; Notion underline tab 28 in a 40 row; Figma 24 |
| orientation | horizontal, vertical | Settings views | Owner; ChatGPT settings uses a vertical list (captured as a nav row) |
| track | off, on | Optional baseline divider | Untitled 1px neutral-200; Notion's Share tabs sit on a hairline (`popover/notion--share-popover--open` node 4) |
| composition | icons, counts | Owner | Untitled; Notion view tabs carry a 20px icon (`notion--view-tab--rest`) |
| state | disabled | Owner | Untitled |
| selection | marker (underline, default), **plate** | Owner 2026-11-06 ("i like the backplate version") | An IDE's bottom panel (Problems / Output / Terminal), a design tool's panel tabs, a notes app's view tabs; Nav's `selection` names the same choice |

Gallery groups (`apps/docs/scripts/build.mjs:784-793`): Default; States (disabled); Layout
(vertical); Sizes (sm, lg); Content (with track, icons, counts).

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| notion | target product | Underline tabs in the Share popover; database view tabs rest and selected | app.notion.com Share popover and tasks board, 2026-09-26 (second pass) | evidence only | `tabs/notion--tabs-underline--rest--light`, `tabs/notion--view-tab--rest--light`, `tabs/notion--view-tab-selected{,2}--rest--light` |
| figma | target product | File-browser tabs rest, hover, selected; editor panel tabs rest, hover | figma.com file browser and editor inspector, 2026-09-26 (second pass) | evidence only | `tabs/figma--tab--{rest,hover}--light`, `tabs/figma--tab-selected--rest--light`, `tabs/figma--panel-tab--{rest,hover}--light` |
| uui | design system (source) | Underline and button tabs | [reference](../research/untitled-ui-reference.md), `tabs.tsx:21-208` @ `4702dc0` | MIT | — |
| area | this system | 8 gallery tiles after the second pass | localhost gallery | — | `tabs/area--*` (8) |
| systems | design systems (source), 2026-10-21 | Underline tabs: weight per state and width reservation, indicator, hover, track, motion | Radix Themes `1faff10` base-tab-list.css:32-52, 109-125; Fluent v9 `335c5de` useTabStyles.styles.ts:108-177, 568-595; Primer `3a71047` UnderlineTabbedInterface.module.css:55-71, 105-113; Material Web `d797a00` primary-navigation-tab.scss:85-99; Carbon `7ccd615` _tabs.scss:495-503, 580-586; React Spectrum `e36b8c2` s2 Tabs.tsx:409-417; shadcn `ba1503c` new-york-v4 tabs.tsx:66-69; Ant `e7bb7c2` tabs/style/index.ts:745-826; Atlassian @atlaskit/tabs 21.3.0 tab.js:52-55 | MIT / Apache-2.0 | — |

ChatGPT's settings navigation was captured as a Nav row (`baseline/chatgpt--settings-nav-current--rest`),
not as tabs. Light theme only. The `figma--tab--hover` capture shows no plate (white); the
panel-tab hover does.

## Anatomy

```
notion   div 281 × 40, padding 0 8 0 12; tablist flex, no gap                (tabs-underline nodes 0-1)
  tab    div[role=tab] 28 tall, padding 0/8, radius 6, 14/16.8 500
         selected rgb(44, 44, 43); rest rgb(161, 158, 153)                    (nodes 3, 5-6)
  line   border-bottom 2px `--c-texPri` (primary ink), the tab's full box    (node 4)
notion view tab  32 tall, padding 6/12, radius 20, 20px icon, 14/16.8 500;
         rest rgb(125, 122, 117); selected rgb(44, 44, 43) on rgba(33, 27, 23, .05)
figma    button 24 tall, padding 0/8, radius 5, 11/16 450; rest 50% black;
         selected 550, 90% black on #f5; a hidden 550 copy reserves the bold width (tab-selected node 1)
area  div.area-tabs (column; row when vertical, gap 16)
  list  div.area-tabs__list[role=tablist] flex, gap 20 (md); with track, a 1px edge-dividers painted at the
        bottom of its content box, under the tabs, so the indicator lies on it
    tab   button.area-tabs__tab[role=tab] 32px, padding 0, gap 6, fg-muted, 14/20 400
      icon  .area-tabs__icon 16px;  label .area-tabs__label (trimmed text; a column holding the text
            and .area-tabs__reserve, an aria-hidden 500 copy at no height that reserves the selected width)
      unseen .area-tabs__unseen 6 dot in accent-indicator after the label (an item's `unseen`, components audit D6)
      ::after indicator 2px, radius-full, full tab width, at the tab's bottom edge
      [data-status] an item's change (`status`): the label in fg-change-<status>, the word read out
  panel div.area-tabs__panel[role=tabpanel] padding-top 16 (6 vertical)
```

Inset: horizontal tabs have no inline padding, so the first label sits on the panel's
content edge (`inset.css:60-65`). Vertical tabs start text at 10 (`navigation.css:84`) with
the rail at 0, 2px wide, inset 4px top and bottom.

## Measurements

`node scripts/capture-compare.mjs --slots shell tabs/notion--tabs-underline--rest--light.json tabs/notion--view-tab{,-selected}--rest--light.json tabs/figma--tab-selected--rest--light.json tabs/figma--panel-tab--{rest,hover}--light.json` (trimmed):

| slot · property | notion · tabs-underline | notion · view-tab | notion · view-tab-selected | figma · tab-selected | figma · panel-tab | figma · panel-tab · hover |
|---|---|---|---|---|---|---|
| **shell** size | 281.4 × 39.99 | 152.73 × 32 | 122.86 × 32 | 103.89 × 24 | 68.75 × 24 | 68.75 × 24 |
| **shell** padding | 0 8 0 12 | 6 12 6 12 | 6 12 6 12 | 0 8 0 8 | 0 8 0 8 | 0 8 0 8 |
| **shell** radius | 0px | 20px | 20px | 5px | 5px | 5px |
| **shell** font | 14px/21px 400 (tabs 500) | 14px/16.8px 500 | 14px/16.8px 500 | 11px/16px 550 | 11px/16px 450 | 11px/16px 450 |
| **shell** color | rgb(44, 44, 43) | rgb(125, 122, 117) | rgb(44, 44, 43) | rgba(0, 0, 0, 0.898) | rgba(0, 0, 0, 0.5) | rgba(0, 0, 0, 0.5) |
| **shell** background | — | — | rgba(33, 27, 23, 0.05) | rgb(245, 245, 245) | rgb(255, 255, 255) | rgb(245, 245, 245) |

Area (node trees): md 32px tall, 20px apart, selected ink rgb(40, 40, 40), rest rgb(102, 102,
102); indicator 2px rgb(40, 40, 40) radius 9999px, full tab width (`area--default`). sm 28px,
16px apart, 12/16 text at capture (`area--size-sm`; now 14/20, `control-sm-text`); lg 40px, 24px apart (`area--size-lg`). Track list 33px
(32 + 1px divider). Disabled tab opacity 0.5 (`area--disabled`).

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| tab · height | 28 / 32 / 40 (`control-sm/md/lg`) | Owner (three sizes); control tier | Notion 28 in a 40 row, Figma 24, Untitled 32 / 36 |
| tab · inline padding | 0, content-aligned | Manifest contract ("labels align with panel content"); `inset.css:65` | Notion pads 8 each side; kept (third pass): padding would carry the underline past the content |
| tab · gap | 16 / 20 / 24 at the default, each N − 4 × `ui-gap-step` (sm 12 / 16 / 20, md 16 / 20 / 24, lg 20 / 24 / 28 at type 13 Compact / Default / Comfortable; lg was 24 at every density until plan B8.2) | not found (searched PRIOR_DECISIONS.md, navigation.css comments); unsourced, kept in the third pass | Notion 16 label to label (8 + 8, no gap); Untitled 12 |
| text | 14/20 at every size (`control-sm/md/lg-text`; sm was 12/16 until small controls moved to 14/20); **400 at rest, 500 selected**, each tab's width reserved at 500 | Owner 2026-10-21 (C); Figma 450 → 550 with a hidden copy; Radix 400 → 500 with a hidden copy; Fluent and Primer 400 → 600, reserved | A written exception to one weight per label (DESIGN_SYSTEM.md): tabs carry no fill, so weight marks the selected view. Notion, Material 3, shadcn and Atlassian keep 500; Spectrum 2 and Ant keep 400 |
| rest / selected ink | `fg-muted` #636363 / `fg-default` #282828 | Second pass: unselected options muted (Figma 50% black, Notion tertiary) | Untitled selected brand-700 |
| indicator | 2px, `radius-full`, `fg-selection` (neutral: `fg-default`), whole tab | Owner (rounded underline spanning icon and count); Notion 2px in primary ink | Untitled 2px square-ended brand-600 |
| hover | pending indicator `border-hover` #b4b4b4 / #585858; ink fixed | Foreground fixed on hover; Figma panel tab keeps 50% ink on hover | Figma paints a #f5 plate; Untitled hovers to the selected paint |
| pressed | indicator `fg-muted`, the chosen tab's too; no plate, the label keeps its ink | Earlier Area value; chosen: owner, 2026-12-23 | — |
| track | 1px **`edge-dividers`** (the Dividers group; its 1px gradient ended on `border-divider` #e2e2e2 / #333333 until 2026-12-22) at `stroke-width`, painted at the bottom of the list's content box; **the indicator lies on it** | Second pass divider role; Radix and Primer inset 1px, Material and Ant under the indicator; owner 2026-10-21 | Was a border under the list, outside the scrolling list's clip, so the indicator stacked above it as a second line |
| focus | 2px `focus-color` ring the tab's full height, standing `--_focus-room` beside the label: (height − leading) / 2, 4 sm, 6 md, 10 lg; radius min(8, 0.4 × height); the bar lies along its bottom edge. Vertical: from a focus gap past the rail to the tab's end, which gains the room. The list pads its start by the ring's reach and takes it back with a negative margin, so the first ring is not clipped; the panel's ring takes the same room round its content | Owner round 75 (2026-10-27): "is the focus state correct it looks kinda funny" | Was Untitled's 2px inset outline, which assumes a padded tab: on Area's unpadded tab it cut the label's first and last letters |
| disabled | 50% | Audit disabled rule; Untitled 50% | — |
| icon, gap | icon tier per size; icon-to-label gap 6 at sm, md and lg (`--_tab-item-gap`, navigation.css:16, :38, :79-81); compact sm 4 | Area icon and gap tiers; peer Button (audit S14) | Was 4 (sm) / 8 (md, lg) |
| vertical | list gap 4, text start 10, rail 2px inset 4, panel top 6 | Owner (vertical orientation) | — |

Settled in the third pass (kept; [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open)):
1. Tab box and spacing. Notion's underline tabs pad each label 8px with no gap, so the
   underline runs 8px past each side of the label and labels sit 16 apart
   (`notion--tabs-underline` nodes 3-6). Owner: the underline spans the selected tab, icon
   and count included, so tabs keep no padding; padding would carry it past the content.
   The 20px gap at md stays, recorded here as unsourced.

## States

| State | Slot · property changes | Evidence |
|---|---|---|
| rest | `fg-muted`, no indicator | `area--default` tabs 2–3; Notion rest rgb(161, 158, 153) |
| hover | indicator `border-hover`; ink fixed | `navigation.css:66-69`; `figma--panel-tab--hover` (ink fixed) |
| pressed | indicator `fg-muted` | `navigation.css:70-73` |
| focus-visible | 2px ring standing the room clear of the label | `navigation.css`, `.area-tabs__tab:focus-visible::before` |
| selected (`data-selected`, `aria-selected`) | `fg-default` at 500, indicator `fg-selection`; the width does not change | `area--default` tab 1; `notion--tabs-underline` node 3; headless Edge 2026-10-21: tab widths 56.89 / 57.69 / 67.14 whichever is selected, label box 2.5 + 27 unchanged |
| disabled | opacity 0.5, `not-allowed`; skipped by arrow keys | `area--disabled` |

**Default classes.** `orientation` `horizontal` and `selection` `marker` are manifest values with their defaults and empty classes (`--horizontal`, `--marker`): the bare block draws them, and React writes the class.

## Behavior and accessibility

`role=tablist` with `aria-orientation`; tabs are buttons with `aria-selected` and
`aria-controls`; panels are `tabpanel`, `aria-labelledby`, `tabIndex=0`. Roving tab stop;
Left/Right (Up/Down vertically), Home and End, reversed in RTL for horizontal lists;
automatic or manual activation (`primitives.tsx:1401-1436`); `onValueChange(value, event)` passes
the click or key event. Notion's tabs are `div[role=tab]`
with `aria-selected` and every tab at `tabindex=0` (`notion--tabs-underline` nodes 3, 6).
Forced colours: tab focus is listed in `forced-colors.css:31`, and the selected indicator paints `Highlight` (`forced-colors.css:88`); not verified in a forced-colours browser.

## Peers and consistency

| Peer | Shared role | Peer value | Tabs | Match / reason |
|---|---|---|---|---|
| Nav marker | current marker | `fg-selection` | `fg-selection` | match (Selection role); Tree view's rail was removed |
| Segmented | option ink, weight | muted / default, 500 on a fill | muted / default, 400, no fill | same ink rule; labels on fills take 500 |
| Code block tabs | hover | plate, ink fixed | indicator, ink fixed | both keep ink fixed |
| Button, Menu, Nav | disabled | 50% | 50% | match |
| Separator | rule | `edge-dividers` 1px | track 1px | match; Menu separators take `border-decorative` (surface.css:1121), a rule inside a floating surface |

## Visual pass

2026-09-28 (batch 21), live in Claude in Chrome on the owner's "returns" database (read only): the
view tabs re-measured as 2026-09-26 (32 tall, corner 20, 6 / 12, 14/16.8 500; selected a 5% warm
wash in default ink, rest muted #7d, 1 apart). Hover, first captured (`notion--view-tab--hover`):
the same 5% wash, the ink stays muted, as Area's foreground-fixed rule. Notion's view tabs are
pills, Area's Segmented shape; Area's Tabs follow Notion's underline tabs (Share popover): in the
gallery 32 tall, 20 apart, 14/20 400, selected #28 over rest #66 with the 2px rounded indicator.
Type size matches (14); weight stays 400 by the type ramp (Notion 500). No change. Unverified:
dark theme.

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md`. Verified on `/tabs.html` by switching `data-selected` and reading
`getAnimations()` (the old tab fades ink and indicator over 100; the new one has none).

| Interaction | Before | After |
|---|---|---|
| Pending indicator on hover | `--area-transition` both ways | instant in, fast ease-out out |
| Pending indicator on press | eased 100 | instant |
| Selection (ink and indicator) | cross-fade 100 both ways | instant on the new tab, fast fade on the old |
| Focus ring | outline, instant | unchanged |

Crispness: the indicator is 2px at the tab's bottom edge, no transform.

Open question (settled 2026-10-26, below): a sliding indicator (one element moving by `translate` and width on `base`
ease-in-out; Figma, Linear and Primer slide, Notion does not).

## Sliding indicator, 2026-10-26

Owner, after the Slider pass: "do the same high level and detailed pass specifically on the interaction and visual
appearance of each component". The selected bar is now one part that slides and resizes to the chosen tab, as
Segmented's plate has since 2026-10-24, instead of the old tab's bar fading out while the new one appeared.

- **How:** `useTabIndicator` (primitives.tsx) measures the selected tab's box in the list's own pixels (whatever scale
  the gallery draws it at, from the list's scrolled origin) and writes `--_ind-x`, `-y`, `-w`, `-h` and
  `data-indicator` on the list; a ResizeObserver re-measures on a label, size or density change. The list's `::after`
  draws the bar (navigation.css): 2 tall at the tab's bottom edge, the tab's width; vertical, 2 wide at the start side,
  4 short of each end, as the per-tab bar. The selected tab's own bar clears; hover and press marks stay per tab.
- **Motion:** `translate`, `inline-size` and `block-size` on `duration-base` with `ease-in-out` (MOTION.md, "Tabs /
  Segmented indicator": something visible moving across the screen). Fluent, Material, Spectrum 2, Ant and Base UI
  slide in 150–300ms; 210 at the default Speed. Speed 0 and reduced motion jump.
- **Fallback:** static markup (SSR, before the first layout) and a tab that is not laid out keep the per-tab bar, so the
  first paint never misses the indicator. Code block's language tabs share the hook.
- **Forced colours:** the list's bar is Highlight; the tab's own stays clear.

## Plate, 2026-11-06

Owner, sharing a screenshot of an IDE's bottom panel: "i also want to explore different tab component visuals, are there
other ones? ... i like the backplate version". Intake: a value on a new Tabs axis, `selection` (rung 5/6), named as Nav's
`selection` (plate | marker), since it is the same choice of how the current item is marked; not a new component (the
job, roles, keyboard and panels are Tabs'), not Segmented (no track, no raised plate, it switches views), not a
horizontal Nav (no tablist, no panels).

**Measured** (read-only, 2026-11-06):

| Source | Height | Corner | Sides | Gap | Text | Rest ink | Selected plate | Hover |
|---|---|---|---|---|---|---|---|---|
| IDE bottom panel (Cursor 3.x `workbench.desktop.main.css` `.composite-bar .monaco-action-bar:not(.vertical) .action-item`, `.action-label`, `.action-item.checked`; theme `cursor-light/dark-color-theme.json`) | 22 (`!important`) | 4 | 4 / 6 padding, margin 2 | 4 (2 + 2) | 12 / 500 every tab | `panelTitle.inactiveForeground` #141414BD (74%); dark #F0F0F0BD | `list.inactiveSelectionBackground` × 90%: #141414 at 8% → ~7%; dark #F0F0F0 at 6.7% → ~6% | ink to full (`list.inactiveSelectionForeground`); no plate |
| Design tool panel tab (`figma--panel-tab--{rest,hover}`, `figma--tab-selected`, 2026-09-26) | 24 | 5 | 8 | — | 11/16 450, selected 550 | 50% black | #f5f5f5 | #f5 plate, ink fixed |
| Notes app view tab (`notion--view-tab*`, 2026-09-26 / 09-28) | 32 | 20 | 12 | 1 | 14/16.8 500 | #7d7a75 | rgba(33, 27, 23, .05) | the same 5% wash, ink fixed |

**Decisions:**

| Slot · property | Area value | Basis |
|---|---|---|
| tab · height | the size tier, 28 / 32 / 40 (unchanged) | Tabs' sizes |
| tab · sides | the shared inset, (height − cap) / 2 (`inset.css`); an icon or trailing count the icon's box | Reproduces the references: 8 at 24 (design tool 8), ~6.7 at 22 (IDE 6), 11 at 32 (notes app 12) |
| tab · corner | `radius-control-sm/md/lg` by tier | A control's corner on the radius axis; IDE 4 at 22 and design tool 5 at 24 are the control proportion; the notes app's pill is Pill corners' job |
| gap | `space-4` at every size | IDE 4; horizontal Nav 4 (peer) |
| rest ink, weight | `fg-muted`, 400; selected `fg-default` 500 with the width reserved | Tabs' family rule (2026-10-21); IDE keeps 500 on every tab |
| selected plate | `bg-component-active` | Horizontal Nav's current plate (peer); the IDE's inactive-selection fill is the same role |
| hover | `bg-component-hover` plate, ink fixed | Foreground fixed on hover (design tool and notes app); horizontal Nav. The IDE inks the label instead |
| pressed | `bg-component-pressed` | Shared state paint (Nav) |
| motion | the plate is the sliding indicator: the list's `::after` takes the selected tab's box and corner, behind the labels (`isolation: isolate`), on `duration-base` `ease-in-out` | Segmented's sliding plate; Tabs' sliding bar |
| focus | a 2px ring on the plate's own edge, inside it; the list needs no start room | Nav rows |
| alignment | the first plate stands on the panel's content edge (its label one inset in) | IDE panel: the plate 4 from the panel's edge |
| vertical | plates fill the list's width on the shared inset; no rail | Nav rows |
| track | unchanged: a divider under the list; plates stand on it | — |
| forced colours | the selected tab Highlight / HighlightText | Nav's current rows |

Gallery: Selection / plate (md) and Selection / plate, sm (a panel's views), under Variants (`specimen-names.mjs`: Tabs'
`selection` is a treatment, not the Selection role). Read in the app's dist build at the defaults (type 13), 2026-11-06:
md 30 tall, 10 each side, corner 8, 4 apart, selected plate oklch(0.962) on the white page, label 13/18 at 500 over 400;
the plate slides on click and arrow keys, the focus ring lies on the plate's edge, hover paints the hover fill in light
and dark. Not verified: forced colours in a browser; the Electron window itself (another session's was open).

Review page of the other treatments (underline, plate on a track, pill plate, Segmented, closable Nav plates, folder
tabs): https://claude.ai/artifact/7vSwH9XbPa4ywGjZBCHbcp, the owner's pick in its `verdicts/pick` document.

## Verification

Compared the Notion and Figma tab captures above with 8 Area captures (`tabs/area--*`,
re-taken after the second pass) and Untitled UI source values. Build and test results are
in [the audit](../research/cohesion-audit.md#verification).

## Interaction polish, 2026-10-16

Tab labels are not selectable. See [interaction polish](../research/interaction-polish-2026-10-16.md).

## Feedback log

- 2026-11-06 · owner: "i also want to explore different tab component visuals, are there other ones? ... i like the
  backplate version" (an IDE's bottom panel) → `selection="plate"` built from the IDE's bundle CSS and theme, the design
  tool and notes app captures, and horizontal Nav's paint (navigation.css, inset.css, forced-colors.css, manifest.ts,
  primitives.tsx, gallery-variants.tsx, specimens.mjs, documentation/navigation.mjs); a review page of the other
  treatments; owner picked plate only, and plate for the design panel. In review.

- 2026-10-21 · owner: "i also want to improve the tab component ui ... maybe the text needs to be strong for selected?"
  → research (Notion, Figma captures; 10 design systems from source, Sources) and a mock of three weights; owner picked
  C → selected 500 over 400 with the width reserved by a hidden copy (`__reserve`, aria-hidden; Code block's language
  tabs too), and the track painted inside the list so the indicator lies on it (navigation.css, primitives.tsx,
  manifest.ts, DESIGN_SYSTEM.md). Open: a sliding indicator (Fluent, Material, Spectrum 2, Ant, Base UI slide 150–300ms).

- 2026-10-26 · owner: the Slider's motion and detail pass on every component → one sliding indicator (`data-indicator`,
  `useTabIndicator`), Code block's language tabs too; the open question of 2026-10-07 and 2026-10-21 settled. Back in review.
- 2026-09-26 · cohesion audit → no change (neutral underline, fixed ink confirmed) → 7 Area captures.
- 2026-09-26 · second pass (Notion, Figma; owner: decide all open items) → track
  `border-decorative` → `border-divider`; lg tile added; open question on tab padding and
  spacing → `notion--tabs-underline`, `notion--view-tab*`, `figma--tab*`, `figma--panel-tab*`.
- 2026-09-27 · third pass → open question settled, values kept: no tab padding, underline
  the tab's own width; the 20px gap recorded as unsourced → [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open).
- 2026-09-30 · audit S14 (owner) → a tab's icon-to-label gap is 6 at sm, md and lg (was 4 / 8 / 8), from the density tokens (`--_tab-item-gap`, navigation.css:16, :79-81; density.ts:80-82). The 16 / 20 / 24 gap between tabs is unchanged.
- 2026-09-30 · audit S17 (API vocabulary, slice 1) → `onValueChange(value, event)` passes the click or key event → `primitives.tsx:1221`.
- 2026-09-30 · audit S17 (API vocabulary, slice 2, H-13) → manifest default `size: "md"` added (manifest.ts:590); the md modifier equals the base rule, no visual change.
- 2026-10-02 · compact pass round 9 → sm tab gap 16 → 12 and the panel's top inset reads `inset-surface-md` (16 / 12) at compact. docs/research/compact-pass-2026-10-01.md (round 9).
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → hover, press and selection land at once and fade out on fast; sliding indicator left as an open question.
- 2026-10-12 · consistency pass (owner: "a consistency and cohesion pass on all the components ... stroke values and how they are used") → the track is at `stroke-width`, a standalone divider (was `border-width`) (navigation.css). (docs/research/consistency-audit-2026-10-12.md)
- 2026-11-11 · system evaluation F5 · horizontal and marker are manifest values with their defaults and empty classes React writes; built stylesheet differs only by the empty rules.

## Review note, 2026-10-21

- **What changed:** the selected tab's label is now medium weight while the others stay regular, and switching tabs
  never shifts the row. With the track on, the underline now sits on the divider instead of above it.
- **Why:** you asked for stronger selected text; Figma and Radix do the same, reserving the bold width. The
  underline stacked above the divider read as two lines.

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

## Review note, 2026-10-26 (interaction pass)

- **What changed:** The selected bar is now one part that slides and resizes to the tab you choose; the focused panel shows a ring around its content.
- **Why:** Segmented's plate already slid, while Tabs faded one bar out and another in; the panel was in the tab order with no ring. You asked for the Slider's motion and detail pass on every component; measured across all 118 families ([the pass](../research/interaction-pass-2026-10-26/README.md)).

## Review note, 2026-10-27 (round 77)

- **What changed:** a focused tab's ring now stands clear of its label on every side (6 at md) instead of being drawn
  inside the tab, where it cut through the first and last letters; the panel's ring stands the same distance from its
  content (it was 2, hugging the text). Code block's language tabs sit 4 further from the filename so their ring clears it.
- **Why:** your note that the focus state looked funny. Untitled's inset ring assumes a tab with side padding; Area's
  tab is its label alone. Tabs and the panel do not move.

### 2026-11-07 · Items keyed by value (components audit O7)

- **What changed:** Each item takes `value`, as Segmented's, Toggle group's and Custom select's items; `id` is the deprecated key, read for one release.
- **Why:** primitives.tsx:1794-1797 keyed tabs by `id` while `value` selected one. From the components audit's internal peer comparison (`docs/research/components-audit-2026-11-07/internal.md`); the owner took every recommendation ("Take all recs", 2026-11-07).
- **Verdict:** awaiting the owner.

### 2026-11-07 · Change words and unseen (components audit D6)

Items take `status`, the shared change words (Governance § 4, "Change words"; `CHANGE_STATUSES`, `CHANGE_MARK` in packages/react/src/components/change-status.ts): the tab carries `data-status` and its label takes `fg-change-<status>` in every state,
selected too (Cursor's document tabs colour the label by its git decoration, cursor.md); the word is read after the
label. `unseen` draws a 6 dot after the label in `accent-indicator` (Tree view's), read as "Unseen", apart from the
status. Tile: Change words and unseen.
- 2026-11-11 · system evaluation A1.1 · the gap between tabs reads whole steps: md 20 (was 18), sm 16 (was 14) at the default; Compact 16 / 12 unchanged.

## Shared parts (plan B2), 2026-11-13

- **Centring (B2.2, VN8).** The label's words are their own part, `.area-tabs__text`, the trimmed cap slot of the one centring model (inset.css), inside the column that stacks the strong-width reserve: a flex column cannot be trimmed, so the label's line box was centred and its cap sat 0.62 high at type 13. The cap now sits on the tab's centre at every type and density. Code block's tabs render the old markup and still sit 0.62 high until Code block takes `__text`.

## Density (plan B8.2), 2026-11-14

- lg's gap follows density as sm and md do: 24 − 4 × `ui-gap-step`, 20 / 24 / 28 at type 13 Compact / Default /
  Comfortable (20 at type 12, 28 / 28 / 32 at 16). A vertical panel's top is `ui-stack` (4 / 6 / 8; was 6). The vertical
  tab's start is the rail plus the glyph edge (`ui-row-inset`, 8 at every density), and the list's room for an
  Indicator's overhang stays 8 at every density (a mark's).
- Boundary written (plan B8.1): Tabs switch panels in place; a strip of places is Nav horizontal (COMPONENTS.md).

## Dividers, 2026-12-22 (system review, SF-10)

- **What changed:** the track is `edge-dividers`; its 1px gradient ran from `edge-dividers` to the firmer `border-divider`, so
  it drew a line between the two. It is a little lighter, most in dark, and it follows Dividers stroke.
- **Why:** C-12 in `docs/research/system-review-2026-12-22`: every rule reads its stroke group.

### 2026-12-22 · A plate Tab's press shows under a mouse (SF-22)

- System review, decision D-13: a mouse press is always a hover too. The plate Tab's hover rule outranked its press; the press is now as heavy and later. The chosen underline Tab still shows no press: treatments are with the owner (D-72).

### 2026-12-23 · The chosen underline Tab presses its bar (D-72)

- **What changed:** pressing the chosen underline Tab steps its bar to `fg-muted`, the ink an unchosen tab's bar presses to. It showed no press. No plate, and the label keeps its ink.
- **Why:** owner's pick, 2026-12-23 ("go with the underline stepping to muted ink"): of three candidates, a plate behind the label did not look right on an underline.

### 2026-12-22 · Forced colours, one pass (SF-24)

- What stands on the system selection is HighlightText; colour that is the content keeps its paint with a CanvasText edge; a frame or line drawn as a fill comes back at one width; disabled is GrayText at full strength; invalid is a dashed CanvasText edge. The rules: docs/CONTRAST.md, "State and forced colors".

### 2026-12-23 · No empty panels (X-05), the last ring whole (R-10), a vertical panel on its tab's line (R-23)

- With no `content` and no children (a panel's or a page's views drawn by the caller) only the strip is drawn, without `aria-controls`: three empty panels kept their 14 under the tabs and sat them 7 above a Panel bar's action.
- The last underlined tab's focus ring has the start side's room at the list's end while it is focused, drawn back by a margin, so nothing moves; `scroll-padding-inline` keeps a scrolled tab's ring in view.
- A vertical panel starts `(tab height - UI line) / 2` down, so its first line is level with the first tab's at every size.
- Gallery: plate at lg and vertical.

### 2026-12-27 · The selected tab in view, manual Tab, long names (C5B-07, C5B-10, C5B-23)

- In a strip that scrolls, the selected tab is brought into view on mount and whenever the value changes; only the strip moves.
- With manual activation the Tab stop follows focus while it is in the list, so Tab goes from the focused tab to the panel.
- Vertical: the list and the panel are two tracks that fit their content and share the room when both cannot; a tab's name then ends in an ellipsis. Held by the behaviour `fit-rows` suite.

### 2026-12-27 · A strip shown later (RV-05)

- A strip mounted in a hidden place stood at its start once shown, its selected tab out of view (C5B-07 brings it there, and a strip that is not displayed cannot scroll). It is brought into view each time it is shown.

### 2026-12-30 · Gallery tiles (fields/F-28, C7A-12)

- Added: vertical at sm and lg.
