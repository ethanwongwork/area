# Table spec

**Captures:** `docs/research/captures/table/`
**Peers:** Menu, Nav, Tree view and Select (row plates), Card and Panel (container edge),
Checkbox (row selection), Badge and Skeleton (cell content), Separator (dividers)

## Owner decisions

- Before 2026-09-24 (moved from [prior decisions](PRIOR_DECISIONS.md)): Table retains three
  cell inset sizes (row spacing, not table width or text size). The gallery separates
  selection, sorting, compact rows, stripes and optional columnDividers; its tiles are 2×2.
  Stripes use bg-well (#f9f9f9 / #161616 at Layers 0). Headers align vertically to
  the middle. Sorting and selection are composed with native headers, buttons and Checkbox
  in the live gallery, rather than a data-grid API.
  Reference: [Carbon Table](https://carbondesignsystem.com/components/data-table/usage/).
- 2026-09-26: Neutral by default, accent by override ([design system](../DESIGN_SYSTEM.md#colour)).
  Selected rows use the neutral selection fill.
- 2026-09-26: Decide every open item with the most calculated option consistent with the
  system ([second pass](../research/cohesion-audit.md#second-pass-notion-figma-and-the-open-decisions)).
  For Table: row and column rules use the new `border-divider` role; selection paints from
  `data-selected` (item 14), so a plain table no longer needs `aria-selected`.

## Job and boundaries

Table presents rows of structured data in a native `table` inside a scrolling wrapper. It
styles cells, headers, dividers, stripes and row plates, and since 2026-11-07 (components audit V3) it keeps a sticky
header and first column, sortable headings (`TableHeaderCell` `sort` / `onSortChange`; the rows are sorted by the
caller), folding row groups with a count and a total (`TableGroup`) and skeleton rows while loading (`loading`).
Selection stays a composition of native elements and Checkbox; there is no data-grid API, keyboard grid, row editing,
bulk-actions bar or virtualisation (the DataGrid candidate in docs/COMPONENTS.md; Notion's table view is such a grid:
resizable, draggable columns and editable cells).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| size | sm 4 on the UI line; md (default) and lg on the prose line, their block inset the frame's less the half-leading (md 9, lg 13 at type 13 / 32) | Owner (three cell insets); balanced, 2026-10-31 | Untitled header 44 / 36, rows 72 / 56; Notion rows 36 |
| interactive | off, on | Hover plate only when a row is clickable | Untitled row hover; Notion reveals row controls instead |
| layout | auto (default), fixed | fixed: the first column is the label column (27%), so the tables of one feed start their values on one line; the other columns size to their content | Primer's props table (Name 27%); Cursor's dashboard settings (values on one line per group); owner pick, 2026-10-31 |
| striped | off, on | Long, wide rows | Owner |
| column-dividers | off, on | Dense comparisons | Owner; Notion draws hairlines between every cell |
| composition | selection, empty | Owner (composed, not an API) | Untitled checkbox column; Notion's hover checkbox |
| sticky-header | off, on | The header stays while long tables scroll (V3) | ChatGPT `TableStickyHeader`, Claude `--cds-sticky-header-top` |
| sticky-first-column | off, on | The naming column stays while wide tables scroll (V3) | Claude `--cds-sticky-column-bg`, `--cds-sticky-edge-*` |
| heading `sort` | ascending, descending, none | A sortable column (V3; was a composed Button) | Primer `Table.SortHeader` (ASC, DESC, NONE) |
| `TableGroup` | expanded, collapsed; `count`, `summary` | Rows under a heading that folds them, with a count or total (V3) | Notion's grouped table (OKR), Primer's row groups |
| `loading` | `loadingRows` (3), `delay` | Skeleton rows in place of the bodies (V3; was composed with `aria-busy`) | Primer `Table.Skeleton` (`rows` 10) |

Gallery groups (`apps/docs/scripts/build.mjs:772-783`): Default; Content (selection,
sorting, interactive rows); Sizes (sm, lg); Layout (striped, column dividers); States
(empty, loading).

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| notion | target product | Table view: header row, one header cell, a body row at rest and hovered | app.notion.com returns table view, 2026-09-26 (second pass) | evidence only | `table/notion--header-row--rest--light`, `table/notion--header-cell--rest--light`, `table/notion--body-row--{rest,hover}--light` |
| uui | design system (source) | Table | [reference](../research/untitled-ui-reference.md), `table.tsx:55-277` @ `4702dc0` | MIT | — |
| carbon | design system (guidance) | Data table usage | Owner reference (above) | — | — |
| area | this system | 10 gallery tiles after the second pass | localhost gallery | — | `table/area--*` (10) |

Figma and ChatGPT have no data table; searched Figma's file browser (a card grid, `card/figma--file-card`)
and the second-pass captures. Their row plates are taken from sidebar, menu and icon-button
hovers (5% black, BASELINE). Light theme only. Notion's cell hairlines show as 0.56px gaps
between cell boxes; their colour is not in the capture.

## Anatomy

```
notion  div rows, full-bleed (no container edge or radius); tabular-nums on the whole view
  header  36 tall, no fill; cell padding 0/8; 16px property glyph, 6 gap, 14/16.8 400 rgb(125, 122, 117)
  body    36.55 (36 + hairline); cell padding 7.5/8, 14/21 400 rgb(44, 44, 43)
  hover   no row plate; a row checkbox fades to 0.7 and each cell shows a white "open" chip
area  div.area-table-wrapper  1px border-divider, radius 12, bg-surface, overflow-x auto
  table.area-table  border-collapse, 14/20
    th   padding 8/12 (16 at the frame, md and lg), bg-well (a well ground: its buttons step from it), fg-muted, 400, nowrap, middle
    td   padding 8/12 (16 at the frame, md and lg), top-aligned, 1px border-divider below (none on the last row)
    .area-table--fixed  first column 27% (the label column)
    .area-table__cell--numeric  end-aligned, tabular figures
    .area-table__cell--fit      shrink-to-fit control column
```

Inset: cell = `--_cell-inset` (4 / 8 / 12) block, `--_cell-side` 12 inline between columns (compact 8, a literal since the
`gutter-*` tokens were removed 2026-10-02), and `--_cell-edge` = side + 4 at the frame for md and lg (sm keeps the side
inset); the wrapper border is outside the table, so the first column's text sits 1 + 16 = 17 from the wrapper edge (sm 13).
Row height md = 8 + 20 + 8 + 1 divider = 37 (Notion 36 + hairline = 36.55).

## Measurements

`node scripts/capture-compare.mjs --slots shell table/notion--{header-row,header-cell,body-row}--rest--light.json table/notion--body-row--hover--light.json table/area--default--rest--light.json` (trimmed):

| slot · property | notion · header-row | notion · header-cell | notion · body-row | notion · body-row · hover | area · default |
|---|---|---|---|---|---|
| **shell** size | 1151.98 × 36 | 124.01 × 23.99 | 1151.98 × 36.55 | 1151.98 × 36.55 | 578 × 112.08 |
| **shell** border | 0 | 0 | 0 | 0 | 1 solid rgb(243, 243, 243) (at capture; now `border-divider` #e2) |
| **shell** radius | 0px | 0px | 0px | 0px | 12px |
| **shell** gap | — | 6px / 6px | — | — | — |
| **shell** font | 16px/24px (cells 14/21) | 14px/16.8px 400 | 16px/24px (cells 14/21) | same | 16px/24px (table 14/20) |
| **shell** color | rgb(125, 122, 117) | rgb(125, 122, 117) | rgb(44, 44, 43) | rgb(44, 44, 43) | — |
| **shell** background | — | — | — | — (no plate) | rgb(255, 255, 255) |

Area cells (node trees): md header 36.5, body rows 37.04, padding 8 12 (`area--default`); sm
rows 29 (`area--compact`); lg rows 45.04 (`area--size-lg`); header fill rgb(247, 247, 247), ink
rgb(102, 102, 102); even stripes rgb(250, 250, 250) (`area--striped`). No tile shows a
selected or hovered row.

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| wrapper | 1px **`border-divider`** #e2e2e2 at `stroke-width`, so the frame keeps its edge under the Elevated preset (where `border-width` is 0); the block corner, `radius-container` (16 at the default and Compact), no shadow (`table.css`) | Peer Card edge (third pass); Untitled radius 12 | Was `border-decorative` #f3, lighter than the row rules inside it. Untitled adds `shadow-xs`; Notion is full-bleed. The frame stays darker than Card's #ee edge because it has no shadow to carry it (audit S7b) |
| text | `ui-size` (13 at type 13); line: sm the UI line (18), md and lg the prose line (`text-base-prose-leading`, 20) since 2026-10-31 | Untitled body 14/20; Notion cells 14 | Follows the density axis |
| cell inset | block: sm 4; md the edge less the prose line's half-leading (9 at type 13 / 32, so the text is 14 from the rules, as from the frame); lg 4 more. 12 inline between columns, 16 at the frame (md, lg; sm 12), less the density step |  Owner (three insets); Primer props 16 at the frame, 12 between columns (2026-10-31) | Notion 7.5 / 8; Untitled 24 sides; the frame step is Primer's and Cursor's settings (14 side, rules 12 in) |
| label column (`layout="fixed"`) | first column 27%, wraps; outranks a fit cell | Primer props: Name 198 of 728 (27%), Default 15%, Description 58% | Only the first column is fixed; the rest size to content, as the app's API tab needs (Prop, Type, Default, Description) |
| header | `bg-well` #f9f9f9 / #161616 at Layers 0 (the recessed tone from Layers 50 in light), `fg-muted`, 400, middle | Untitled neutral-50 header, neutral-500 ink; owner (middle); Notion muted 400 ink | Notion has no header fill; kept (third pass) |
| body alignment | top (first line) | Inset contract (first-line alignment) | — |
| divider | 1px **`border-divider`** #e2e2e2 / #333333 below each row but the last, at `stroke-width` like the frame (since the 2026-10-12 consistency pass) | Second pass divider role; Untitled 1px neutral-200 | Was `border-decorative` |
| hover (interactive) | `bg-component-hover` #f3f3f3 / #333333 on the cells | Row-plate rule; Untitled row hover | Notion paints no plate; kept (third pass): shared row plates |
| selected (`data-selected`) | `bg-component-active` #eeeeee / #3f3f3f, kept under the pointer | Selection one step above hover | Untitled uses neutral-50 for both |
| stripes | `bg-well` #f9f9f9 / #161616 on even rows | Owner | Selection wins over a stripe (same specificity, later rule, `navigation.css:211, 213`) |
| numeric | end-aligned, `tabular-nums` | Earlier Area value | Notion sets tabular figures on the whole view |

Settled in the third pass, all kept: Notion's is a database grid; Area's Table is a data
table with shared row plates ([cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open)).
1. Frame. Notion's table has no container edge, radius or header fill; the header is told
   apart by its muted ink alone (`notion--header-row--rest`). Area keeps the bordered,
   rounded wrapper with a `bg-well` header, as Untitled does.
2. Inline cell inset. Notion pads cells 8 inline (`notion--body-row--rest` node 9); Area
   keeps 12 (compact 8).
3. Hover. Notion's hovered row gains no fill; it reveals a row checkbox (opacity 0 → 0.7)
   and per-cell "open" chips (`notion--body-row--hover` nodes 4, 11). Area's opt-in
   `interactive` rows keep the shared hover plate.

- Sticky stacking is named on the root: the first column `--_layer-column` 2, `--_layer-header` 3, `--_layer-corner` 4; a row's own controls are 1, so they pass under all three (C5C-04).

## States

| State | Slot · property changes | Evidence |
|---|---|---|
| rest | no fill | `area--default`; `notion--body-row--rest` |
| hover (`--interactive`, unselected rows) | cells `bg-component-hover`; transition on the cells | `navigation.css:175-184`; not captured |
| selected (`tr[data-selected]`, or `aria-selected` in a grid) | row `bg-component-active`; no hover over it. In a table that holds a checkbox, a link, a button or a focusable row, the hover plate while focus is outside it (V15) | `navigation.css:213`; not captured selected |
| focus-visible | on the composed controls (Checkbox, Button) only | — |
| loading (`loading`) | `aria-busy` on the table; the bodies replaced by `loadingRows` rows of Skeleton text lines, one per header column (a `colSpan` counts), the first a name's width (96), the others a value's (48), end-aligned in a numeric column; Skeleton's `delay` | `area--loading`; V3 |
| collapsed (`TableGroup`) | `data-collapsed` on the group's tbody; only its heading row shows | V3 |

## Behavior and accessibility

A native `table`; React forwards props and the ref to the `table` and always wraps it in
`.area-table-wrapper` (`primitives.tsx:699-720`). Headers use `scope="col"`; `scope="row"` names a row and paints as its cells do in every state; a `TableHeaderCell` with `sort` holds a
ghost sm Button (`.area-table__sort`, named by the heading) and sets `aria-sort` only while its column is sorted (APG
sortable table); a click asks for ascending, then descending (`onSortChange(next, event)`), and the new order is said through the shared
announcer, politely ("Name, sorted ascending"), since the button's name does not change; the header Button overhangs the cell's block
padding so the row keeps its text height and the label sits on the column's text edge
(`navigation.css:197-200`, audit F-24). A clickable row holds one `TableLink`
(`.area-table__link`), stretched over the row as CardLink covers a card, so the `interactive`
hover plate keeps its promise; other controls in the row sit above it, and the row draws the
link's focus ring (`navigation.css:186-193`, audit F-23 A, owner 2026-09-30). `wrapperProps` go to
the scrolling wrapper, which becomes a focusable region named after the table only while it
overflows (`primitives.tsx:1025-1060`). The selection tile marks rows with
`data-selected` (a paint hook) and the row Checkbox carries the accessible state; `aria-selected`
still paints for grid and treegrid rows. Notion's cells are `role=button` inside a custom grid.

## Peers and consistency

| Peer | Shared role | Peer value | Table | Match / reason |
|---|---|---|---|---|
| Menu, Nav, Tree view, Select | hover / selected plates | `bg-component-hover` / `-active` | same | match |
| Panel | container edge, radius | 1px `border-decorative`; `radius-container` 12 | `border-divider`, 12, no shadow | edge differs: Panel's lift carries its seam; a table has none |
| Card | container edge | 1px neutral 100 #ee with a halo (`--area-shadow-card`) | `border-divider` #e2, no shadow | differs by design (audit S7b): Card's halo carries its lighter edge; a table has none |
| Separator, Menu, Nav | rule | 1px `border-divider` | same | match |
| Menu, Nav | row height at md | 32 | 37 | a data row carries 8px block insets and a divider, not a control height (Notion 36) |

## Visual pass

2026-09-28 (batch 16, Claude in Chrome): Notion's table view ("returns", read-only): rows 36.6,
0.56px rules at 7% warm (row and column), header 14/21 muted with no fill, cells without
padding of their own. Area's md row is 37 (36 + the rule) with 12 inline insets, a framed wrapper, a
`bg-well` header and horizontal rules only: the three differences settled in the third pass
(frame, inset, hover) stand. Selected row under the pointer: the hover rule excludes selected
rows (`.area-table--interactive tbody tr:not([data-selected], [aria-selected="true"]):hover`),
so the #ee selection plate stays; checked in the gallery's selection tile by rule and computed
paint, not with a real pointer (the preview pane was hidden). Unverified: dark theme.

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md`. Verified by computed transitions on `/table.html`.

| Interaction | Before | After |
|---|---|---|
| Row hover (cells) | 100 both ways | instant in, fast ease-out out |
| Row selected plate | snapped both ways | instant in, fast out |
| Row link focus ring | outline, instant | unchanged |

## Verification

Compared the four Notion table captures with 10 Area captures (`table/area--*`, re-taken
after the second pass) and Untitled UI source values. Build and test results are in
[the audit](../research/cohesion-audit.md#verification). Hover and selection paints were
read from the CSS; no Area capture shows them.

## Interaction polish, 2026-10-16

Interactive rows press at `bg-component-pressed`, one step past selected (Notion presses at 10%, ChatGPT 12%; it shared selected's fill, 1.5% below hover). See [interaction polish](../research/interaction-polish-2026-10-16.md).

## Feedback log

- 2026-09-26 · cohesion audit → hover `bg-hover` → `bg-component-hover`; selection
  `bg-component-hover` → `-active` → 8 Area captures, ChatGPT hover captures (BASELINE).
- 2026-09-26 · found while writing this spec → the hover transition sat on `tr` while the
  plate paints `td` → transition on the cells → `navigation.css:169-171`.
- 2026-09-26 · second pass (Notion, Figma; owner: decide all open items) → dividers
  `border-divider`; selection from `data-selected`; lg and interactive tiles added; open
  questions on the frame, inline inset and hover → `notion--header-row`,
  `notion--header-cell`, `notion--body-row` (rest, hover).
- 2026-09-27 · third pass → open questions settled, values kept (frame, 12px cells, hover
  plate) → [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open).
- 2026-09-27 · third pass, follow-up → wrapper edge `border-decorative` → `border-divider`, like Card: a table's frame is never lighter than its own row rules → [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open).
- 2026-09-27 · owner: "the large table stroke is way thicker" → the large and interactive gallery tiles wrapped a Table in a second `area-table-wrapper`, drawing the edge twice; the demos now render Table alone (component unchanged) → Pass review in the gallery.
- 2026-09-30 · audit S7b (owner picked C) → no change; the frame keeps `border-divider` #e2 with no shadow, where Card keeps #ee carried by its halo → navigation.css:126.
- 2026-09-30 · audit S10, S11b (owner) → the frame's border uses `stroke-width`, so it keeps its edge under the Elevated preset (`navigation.css:127`); no focus change, since rows are not focusable yet (family call F-23 open).
- 2026-09-30 · audit S17 (API vocabulary, slice 2, H-13) → manifest default `size: "md"` added (manifest.ts:600); the md modifier equals the base rule, no visual change.
- 2026-10-01 · audit F-23 (owner pick A) → `TableLink`: one stretched link makes a row clickable, with the row's focus ring; `wrapperProps` for the scrolling wrapper → primitives.tsx:1025-1035, navigation.css:186-193.
- 2026-10-01 · audit F-24 → a sort Button in a header cell overhangs the cell's block padding, keeping the row at its text height with the label on the column's text edge → navigation.css:197-200.
- 2026-10-01 · compact pass round 6 → cell padding above and below steps down at compact (sm 4 → 2, md 8 → 6, lg 12 → 8); the side padding already followed `gutter-md` (12 → 8). docs/research/compact-pass-2026-10-01.md.
- 2026-10-03 · radius audit D1 (owner) → the container role is 12 at compact too (was 8; Figma 13, Cursor 12-14), so this family's surface is 12 at both densities; rows concentric with a floating surface follow (compact 24 rows r8). `docs/research/radius-audit-2026-10-03.md`.
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → row hover and selection land at once and fade out on fast.
- 2026-10-12 · owner adopted the product UI rules (docs/PRODUCT_UI.md, rule 3: rest → hover → press → selected, each a step firmer) → a held row of an interactive table (not selected) takes `bg-component-active`, landing at once; replaces the hover-plate-only press → `navigation.css`; desktop gallery.
- 2026-10-12 · owner: icons and type sit on the surface, no containers (Cursor's icon gallery) → `flush` (no frame, edge, corner or header ground; the cell side inset hangs outside the content edge) and `baseline` (cells align on their first baseline) booleans → navigation.css, manifest.ts, `Table` props; desktop gallery Typography and Icons lists.
- 2026-10-12 · owner: flush tables' "divider lines going almost all the way across … should align with the content" → flush no longer hangs the cell inset into the margin: the outer cells drop their side inset, so text and rules share the content edges; a hover, pressed or selected row reaches that inset past each edge as a shadow of its fill → navigation.css.
- 2026-10-22 · owner: "make sure the gaps vertically are correct and consistent" (the desktop Canvas feed: sections ending in a flush table sat 5–11 lower than those ending in a card) → a flush table meets what is above and below with its ink. Not interactive: the first row drops the cell inset above it and the last row the inset below, and their text is trimmed to cap and baseline (a cell holding Code, Badge or Kbd keeps its line box). Interactive: cells keep their inset for the row plates and the table hangs it into the margin above and below (negative block margin), as the plates already hang past each side. Trimmed text reaches past the table by its ascenders and descenders, so a scroller that clips needs room round it (the desktop app's `.studio-table-scroll`: 8 inside, given back outside) → navigation.css.
- 2026-10-22 · owner: "i want to use this table" (the gallery's default tile) → the desktop app's tables (Theme, Setup, Typography, Components, Color, Icons, Brand, the Documentation and Spec tabs, the Inspector's facts) drop `flush` for the default framed Table; `flush` stays a variant. The app's `.studio-table-scroll` room is removed (a framed table does not reach past its box).
- 2026-10-12 · consistency pass (owner: "a consistency and cohesion pass on all the components ... stroke values and how they are used") → row rules and column dividers are at `stroke-width`, as the frame (were `border-width`, so under Elevated a framed table lost its rows) (navigation.css). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · type size and density split (owner) → cell insets follow the spacing step (`ui-dense`, 8 → 18 at the side); the frame's corner is capped at 1.5 × the side inset (compact at type 12–13, radius 12+: 18 over 8 → 12) (`navigation.css`). `docs/research/ui-size-scale-2026-10-12.md`.
- 2026-10-15 · PRODUCT_UI.md open gap ("Table props for its fit and numeric cells"), owner: "merge it, then continue working" → `TableCell` and `TableHeaderCell` (`scope="col"` by default) take `numeric` and `fit`, writing the existing `area-table__cell--numeric` / `--fit` modifiers; nothing renders differently. The app (Facts, the Stage's anatomy, Components' list, the Icons list) and the Table demos use them instead of the class names.
- 2026-10-31 · owner picks on the feed rhythm review ("build my picks"; question: "how does this impact denser tables that are in the inspector panel") → the first and last cells sit 4 further from the frame than columns sit apart (md, lg; sm unchanged, so dense tables keep one inset), and `layout="fixed"` gives the first column a 27% label column; rows unchanged → navigation.css, manifest.ts, primitives.tsx, gallery tile "Layout / fixed", family-tabs.tsx. docs/research/feed-rhythm-2026-10-31.

## Feed rhythm, 2026-10-31

Research and picks: `docs/research/feed-rhythm-2026-10-31/` and the review page (collection `verdicts`). Measured: Cursor's
settings (bundle CSS: rows 12 / 14, 13/18, 42 tall, rules inset 12), Primer's props table (live: 8 block, 16 at the frame,
12 between columns, rows 43.66, columns 27 / 15 / 58%), Claude's settings rows and transcript (bundle). Area's API tab had
label columns of 84, 200 and 145 on one page and rows of 33.

| Pick | Owner | Built |
|---|---|---|
| Row spacing (block inset +4) | Keep (a) | Nothing: rows stay 33 at type 13 |
| Outer cells +4 at the frame | Yes | `--_cell-edge` on the first and last cells, md and lg; sm keeps one inset for dense tables in panels and chat replies (the Inspector chat's markdown tables are `size="sm"`) |
| One label column per feed | Yes (b) | `layout: auto \| fixed`; the app's Documentation, API and Spec tables use fixed (Best practices' mark column stays auto) |
| Header ground | Keep | Nothing |

## Review note, 2026-10-22 (round 69)

- **What changed:** Selection now defaults to the accent, so this family's checked, on, selected, current and filled
  parts are the accent blue instead of near-black (#282828). Nothing else changed. A theme set to Selection Neutral
  looks exactly as before; the "Selection / neutral" tile shows it.
- **Why:** your pick of option B: one setting colours everything selected, so a selected card's edge and the mark
  inside it always match (docs/research/selection-colour-2026-10-22). With an accent chosen, most of the system was
  blue already; buttons follow Action, which stays neutral.

## Review note, 2026-10-31 (balanced insets, prose line)

- **What changed:** md and lg cells set their text on the prose line (13/20 at type 13) and take a block inset worked out
  from the frame's: the edge inset less the line's half-leading (`--_cell-inset`, read at the cell with `1cap`). Text now
  sits 14 from the rules on the ink, the same as from the frame's side; one-line rows are 39 at type 13 / 32 (were 33),
  35 at Compact, 47 at Comfortable; a wrapped description runs on 20px lines (was 18). sm is unchanged (UI line, 3 / 10).
- **Why:** the owner: "why do the tables have so much more horizontal spacing inset added than vertical top and bottom
  spacing?" (7 above and below against 14 at the frame, about 11 on the ink); and pick q-table-lines (Button's Props ran 8
  lines on the 13/18 UI line; Primer's prop table runs 1.67, Notion's 1.43). Cursor's settings rows 42, Primer's 44.
- Evidence: `docs/research/type-pass-2026-10-31/README.md`. Back to review.

## Review note, 2026-10-31 (public hooks)

- **What changed:** two public hooks, as Asset card's: `--area-table-corner` (the wrapper's corner) and
  `--area-table-edge` (the first and last cells' side inset, md and lg; sm keeps one inset). Both fall back to the
  values above. The desktop app's feed sets them to its one frame inset and corner (16 / 16 at type 13 / 32), on its own
  tables only; with the balanced block inset that makes its rows 43.
- **Why:** the owner asked for one consistent, spacious feed (`docs/research/feed-system-2026-10-31`); tables were the
  one frame at 14 / 14 among 16s. Listed in `OVERRIDABLE` (rederive.ts).

## Review note, 2026-11-01 (one family of frames)

- **What changed:** a third public hook, `--area-table-fill` (the wrapper's fill; `bg-surface` by default). The desktop
  app's feed sets it to its tiles' fill and puts its tables under the cards' Stroke 2 scope (`FEED_TABLE`), so a feed table
  is the same frame as a card: one fill, one edge (6% against the cards' 5%), the 16 corner and inset. Row rules stay
  lighter than the frame (3.75%). Listed in `OVERRIDABLE`.
- **Why:** the owner asked that "all containers feel consistent, and part of the same family"; Labs › Feed showed the
  tables as the page's white inside a darker edge beside light grey cards.
- 2026-11-01 · owner ("Yes, fix fills", colour system study, docs/research/color-system-2026-11-01): The header painted `bg-subtle` and striped rows `bg-stripe` (1.03:1), which equals the page at Layer contrast 0 (the default), so it vanished in both modes → `bg-well`, the recessed tone never closer to the page than the page's control fill (#f9f9f9 / #161616 at Layers 0, unchanged from Layers 50 in light). The header is declared a `well` ground (layers.css), so a sort button's hover steps from it; it was exempt as "header text only".

## Review note, 2026-11-01 (header fill)

- **What changed:** a fourth public hook, `--area-table-head-fill` (the header row's fill; `bg-subtle` by default, `bg-well` since main's colour fills),
  listed in `OVERRIDABLE`. The desktop app's feed tables set their rows to the page's white and the header to the control
  grey in light, and the rows to the tile grey under the page's near-black header in dark, so the header is always a step
  under the rows.
- **Why:** the owner: "i would prefer if the top part of the table was gray and the cells were white. or that the top
  part was always darker than the cells below". At Layers 0 the subtle ground is white, so the feed's header was white
  over tile-grey rows: lighter than its cells.

- 2026-11-02 · owner: "the token badges look off" → Code that starts a cell has no start margin (its side margin is
  for running text), so the chip starts on the cell's edge under the column heading; it sat 2 in.

### 2026-11-07 · Selected row in the manifest (components audit O7)

- **What changed:** `selected` is listed as the manifest's state: `aria-selected="true"` (or `data-selected`) on a body row takes the selected fill, as the stylesheet already painted.
- **Why:** navigation.css:416-425 painted it; manifest.ts:949-959 listed no state. From the components audit's internal peer comparison (`docs/research/components-audit-2026-11-07/internal.md`); the owner took every recommendation ("Take all recs", 2026-11-07).
- **Verdict:** awaiting the owner.

### 2026-11-07 · Selection when the table isn't focused (components audit V15)

- **What changed:** in a table that takes focus (`:has()` an input, button, link or `[tabindex]` in its body), a
  selected row takes the hover plate (and the flush table's overhang with it) while focus is outside the table. A table
  with nothing to focus can never be the active list, so its selection keeps the firm plate: quieting it would leave it
  quiet for good. The Selection tile (row checkboxes) rests on the quieter plate until a checkbox has focus.
- **Why:** docs/research/components-audit-2026-11-07/cursor.md, "Inactive selection" (the editor's lists paint `listActiveSelectionBackground` only while
  focused, `listInactiveSelectionBackground` otherwise). One rule for every list with its own focus, so the list you
  are in reads as the active one. The owner took every recommendation ("Take all recs", 2026-11-07).
- **Decision:** the quieter plate is the hover plate, not a new token. A role declared on `:root` that reads
  `bg-component-active` would resolve there and keep the page's fill on every raised and recessed ground (a menu, a
  panel, a sidebar); the hover plate is already the step below selected on every ground, its words' contrast is
  asserted, and Hover fill floors at 25, so it is never invisible (CONTRAST.md, "The quieter selected plate has a
  floor"). At Selected fill 0 the two are one plate and nothing changes.
- **Verdict:** awaiting the owner.

## Sticky, sortable, grouped (components audit V3, 2026-11-07)

Evidence: `docs/research/components-audit-2026-11-07/chat-apps.md` (Table: sticky header and first column, edge shadows; seams driven by the scroll),
`docs/research/components-audit-2026-11-07/notion.md` (grouped table: toggle 24, name 14/500, aggregate muted; aggregation footer), `docs/research/components-audit-2026-11-07/primer.md`
(DataTable: `Table.SortHeader` and `aria-sort`, row groups, `Table.Skeleton` `rows` 10).

| Part | Area value | Basis | Reason when it differs |
|---|---|---|---|
| Sticky header | `position: sticky; inset-block-start: 0; z-index: 2` on the header cells; their ground is the header fill; the row rule drawn as an inset shadow (`border-block-end-color: transparent`) | ChatGPT `._TableStickyHeader ._TableHeaderCell{position:sticky;top:0;z-index:10;background:var(--color-surface)}` | Collapsed borders don't travel with a sticky cell in every engine, so the cell draws its own rule. It sticks inside the wrapper, the table's own scroller (it already scrolls sideways): the caller gives the wrapper a height (`wrapperProps`). A header that sticks to the page would need the wrapper to stop clipping sideways, which a wide table needs |
| Sticky first column | `position: sticky; inset-inline-start: 0`; body cells take the table's fill (`--area-table-fill`, else `bg-surface`) with the row's own paint laid over it (`--_row-paint`: stripe, selection, the quieter selection, hover, press); the corner cell above both | Claude `--cds-sticky-column-bg` | — |
| Column seam | a `stroke-width` rule in `edge-dividers` at the column's end, its opacity scroll-linked (`animation-timeline: scroll(nearest inline)`, range 0 to 2px), so it shows only while columns are scrolled under it; always shown where scroll timelines are missing | ChatGPT `._TableScroller{animation-range:min(2px,50%) …}`; Claude `--cds-sticky-edge-active` | A rule, not ChatGPT's edge shadow: Area's frames carry no shadow (S7b) |
| Sort heading | the existing F-24 header Button (ghost, sm, overhanging the cell's block padding), `align` end on a numeric column; the arrow glyph at `icon-xs` (12; 16 at type 16), after the words, or before them on a numeric column (D-44), up (ascending) or down (descending); the words in the heading's own weight and ink (400, muted; D-21); unsorted, the arrow holds its box at opacity 0 and shows under the pointer or focus | Primer SortHeader (arrow at rest only on the sorted column) | — |
| Row group heading | a `tbody` whose first row is a `th scope="rowgroup"` spanning the columns on the header's ground; a toggle button (control-sm, plate reaching 4 past the text edge, chevron 16 muted, name in the strong weight) with the count after the name, muted; the summary at the row's end, muted, tabular figures | Notion OKR: toggle 24, name 14/500, aggregate 14/500 `#a19e99` | The heading row takes the header's ground so a group reads as a section; Notion's rows have no ground. Only the heading row: Notion's per-column aggregation footer ("COUNT 2") is not built (no use yet) |
| Skeleton rows | `loadingRows` (3) rows, Skeleton text lines 96 / 48 wide, `pointer-events: none`, `aria-hidden` | Primer `Table.Skeleton` `rows` 10; the gallery's former loading tile | 3: a table in a feed or panel; set `loadingRows` for a page |

Not built (DataGrid candidate): row selection with a bulk-actions bar, pagination slot, editing, column resizing. The
header that sticks to the page (outside the wrapper) is not built; see the sticky header row above. Not measured in
Area: values are the peers' and the tokens', verified in a static harness (Chromium) by computed style, not in the app.

- **What changed:** booleans `stickyHeader` and `stickyFirstColumn`; `TableHeaderCell` `sort` / `onSortChange`;
  `TableGroup` (`heading`, `count`, `summary`, `colSpan`, `expanded` / `defaultExpanded` / `onExpandedChange`);
  `TableSkeleton` and Table `loading` / `loadingRows` / `delay`. Manifest: the two booleans, the `collapsed` state and
  the parts `sort`, `group`, `group-heading`, `group-row`, `group-toggle`, `group-chevron`, `group-name`, `group-count`,
  `group-summary`, `skeleton`, `skeleton-line`. Tiles: Sorting (now the API), Row groups, Sticky header, Sticky first
  column, Loading (now `loading`).
- **Why:** the components audit's V3; the owner took every recommendation ("Take all recs", 2026-11-07).
- **Verdict:** awaiting the owner.
- 2026-11-07 · components audit V3 → sticky header and first column, sortable headings, row groups, skeleton rows →
  navigation.css, manifest.ts, primitives.tsx, gallery tiles, Documentation entry, table.test.mjs.
- 2026-11-11 · system evaluation A2.2 · the frame takes the block corner, radius-container, as Description list framed, Queue, Plan and Edit summary: 14 → 16 at the default, 12 → 16 Compact. It was capped at 1.5 × the cells' side inset (owner 2026-10-12); the container's own cap at 1.5 × the surface inset stands for it. table.css; cohesion.test.mjs.

## Review note, 2026-11-11 (type rules, plan A9)

- **What changed:** every cell takes tabular figures, not only `--numeric` ones (plan A9.8), and a group heading is 500 with or without its toggle (plan A9.4). The heading's ink stays default for now; the rule (muted) waits for the ink pass.
- **Why:** the system evaluation's type rules (docs/research/system-evaluation-2026-11-11, section 5, A9), owner-approved
  2026-11-11; the rules are in DESIGN_SYSTEM.md ("Ink and weight", "Size and shape", "Text pairs") and the type skill.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** A group heading is muted (plan A9.4, finding T3).
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## Shared parts (plan B2), 2026-11-13

- **Selection column (B2.5, VC11).** A label-less Checkbox is its box; its 24 target is the control's out-of-flow hit area, so a selectable table's rows keep the 39 rhythm (they were 44, the header 43.5).

### 2026-11-13 · Frame recipe (system plan, Phase 2, B1.1)

- The corner reads the frame recipe's block corner (`surface.css`), `radius-container`: no visual change.

## Density (plan B8.2), 2026-11-14

Space between pieces reads a density role (DESIGN_SYSTEM.md, Size and shape; `density.test.mjs`). Values at type 13
Compact / Default / Comfortable; each is whole at type 12 to 16 and every density, and the default is unchanged unless said.

- The caption pads by `gap-row` (8 / 12 / 16; 12 at the default). Its start (12) is 2 short of the first column's text at
  md (14): left for the owner, since aligning it moves the caption at the default. The group toggle's end side is
  `ui-stack` (4 / 6 / 8).

### 2026-11-14 · One field shell (system plan, Phase 2, B3)

- A selectable row (holding a selection Checkbox) is a ladder height with the rule inside it: sm `control-sm`, md `control-lg`, lg `control-xl` (md 34 / 38 / 42 at type 13 Compact / Default / Comfortable; it was the text row, 35 / 39 / 47). Plain rows unchanged.
- Why: docs/research/system-evaluation-2026-11-11 (B3.1, B3.2, B3.3, B2.2 in fields; README §5); the owner took every recommendation on 2026-11-11 and the 24 targets on 2026-11-13. B3.2: field text stays on Button's inset (Keep 10, the pick), so nothing moved.
- Verdict: awaiting the owner.

### 2026-11-14 · Shared parts, leftovers (system plan, Phase 2, wave 3)

- The caption's text starts on the first column's text, the frame recipe's inset `--_cell-edge` (14 at md, 10 at sm, 0 flush; it was the row gap, 12, so 2 short at md and 2 past at sm), a row's gap above the grid as before.
- Why: docs/research/system-evaluation-2026-11-11 (plan B6.1, B6.5, B8.2, B2.2; README §5, phase2/leftovers.md); the owner took every recommendation on 2026-11-11. Fix the rule, not the instance.
- Verdict: awaiting the owner.

## Selection paint (plan B7.13), 2026-11-14

- A selected row is a selection scope (selection.css): ghost actions in its cells read the row ink at full strength.

## State paint (plan B7.2, B7.11), 2026-11-14

- A selected row presses (cells, flush overhang, sticky column); the unfocused quiet plate stands aside while held (`:not(:active)`). The unsorted sort mark hides only inside `@media (hover: hover)`.

## System status step C, 2026-11-18 (shared sources)

Bare z-index 2 and 3 became named local layers. Nothing moved.

## Motion pass, 2026-12-09

- A group's toggle gives under a pointer press as a small Button does; its chevron, name and count keep their size (`give.css`; docs/MOTION.md, "Feedback"). Rows stay still, as every list's rows.

## Interaction pass, 2026-12-15

- Audit Q17 (docs/research/quality-2026-12-11/interaction.md): a sort change is announced. After `onSortChange`, the
  sort button says its heading and the new order through the shared announcer (`announce`, polite): "Name, sorted
  ascending". `aria-sort` is unchanged. No change at rest.
- Held by `tests/behaviour/suites/table.test.mjs` (new): Tab order through the sort buttons, Enter and Space, `aria-sort`
  on the sorted column alone, the rows' order and what is said.

### 2026-12-22 · A row's press shows under a mouse (SF-22)

- System review, decision D-13: a mouse press is always a hover too. The row's hover rule outranked its press. The press now wins, and pressing a control inside the row presses that control alone.

### 2026-12-22 · Words sit on their icon's centre (SF-17)

- System review: words beside an icon, a mark or a Button took an untrimmed line, so they sat 0.26 to 0.62 high of it. They take the line slot (`inset.css`, "One centring model"); heights are unchanged. Measured by `scripts/rendered/rules/cap-centring.mjs`.

### 2026-12-22 · A row's controls share its line (SF-19)

- A Button in a cell overhangs the cell's padding, its label on the words' baseline; an icon-only one, a Progress and a lone Checkbox centre on the first line. Measured at type 13 md: the Button's label baseline 23.0 against the words' 23.5 (it was 26.6), Checkbox, icon Button and Progress on 19 to 19.5 (17, 22 and 12 before). A selectable row with an action is 38 (it was 44), a plain one 39 (45).

### 2026-12-22 · Forced colours, one pass (SF-24)

- What stands on the system selection is HighlightText; colour that is the content keeps its paint with a CanvasText edge; a frame or line drawn as a fill comes back at one width; disabled is GrayText at full strength; invalid is a dashed CanvasText edge. The rules: docs/CONTRAST.md, "State and forced colors".

### 2026-12-22 · Text that cannot fit (SF-26)

- Text is cut or wrapped, never spilled: docs/DESIGN_SYSTEM.md, "Text that cannot fit".

### 2026-12-23 · A stop only while it scrolls (SF-49)

- The scroller is a Tab stop only while it has something to scroll (`useScrollStop`, scroll-stop.ts), and a named one is a region: Scroll area by `viewportProps`, Code block by its title, Table by its name or its caption. A focused region that stops scrolling keeps focus until it leaves. The chart's hidden table is no scroller, so it adds no unseen stop.

### 2026-12-23 · Words and numbers in the reader's language (SF-51)

- Additive `labels.sorted` on TableHeaderCell words what a sort says.

### 2026-12-23 · Every control on its row's line (review of Phase 2, PR-03, PR-06)

- Every control a cell holds (Button, Button group, Split button, Input, Number field, Input group, Select, Custom select, Combobox, Date picker, Checkbox, Radio, Switch) stands its words on the baseline of the row's words and never makes the row taller. SF-19 did it for Buttons only: a labelled Checkbox was 2.6 off, a Select or an Input 3.6. Now all are within 0.5, at the four type and density pairs the suite runs (`tests/behaviour/suites/table-lines.test.mjs`).
- A control led by a glyph, an icon-only one and a lone box centre the glyph or box on the words' capitals (0.61 low before).
- A large control overhangs the cell's padding and comes close to the row's rules; use small or medium in a row.

### 2026-12-23 · The sort arrow leads a number column, and marks share the line (system review, D-44, D-21, DA-17, DA-18, DA-24)

- Owner: the arrow goes before the label in a number column, "the arrow looks slightly too large". It was the 16 glyph, 11.1 by 13.1 of ink beside a 9.2 capital at type 13; at `icon-xs`, the glyph's own 12 cut, it is 7.9 by 9.9. The words end on the figures' edge (they ended 20 before it), the unsorted arrow keeps its box, and the header row keeps its height at types 12 to 16 and all three sizes.
- A sortable heading's words take the heading's 400 and muted ink (were 500 in the quiet ink), beside a plain heading.
- A mark in a cell (Badge, Tag, Count, Kbd, Citation) overhangs the line as a control does: a large Badge set its words 2 low at type 13 and 3 low at 16, and grew its row by 2 to 4. An extra small Avatar, a small one outside the small table, and a Spinner centre on the line (3.6 and 1.2 low); a bare Switch centres on the capitals (0.4 to 1 high) and no longer grows its row. A Meter's value stands on the row's line.
- `scope="row"` on a `TableHeaderCell` names its row and looks like the cell it stands in.
- Held by `packages/react/tests/table.test.mjs` and `tests/behaviour/suites/data-display.test.mjs`.

### 2026-12-23 · A row's heading is a cell in every rule (review of Phase 3, R3-01, R3-02)

- In a flush table a `scope="row"` cell left the hover, selected and pressed plate without its start overhang: those rules, and the fade, named `td` only. They name both now.
- The last row of a group that isn't the table's last has its rule under the heading too; it stopped after the first column, since the rule that drops a last row's line named the heading and the one that puts it back did not.
- The same for a last row with a Checkbox (its foot), `baseline`, and a Button, field, Progress or Meter in the heading. A heading is in `:where()`, so no rule for a cell gained weight.
- Held by `tests/behaviour/suites/data-display.test.mjs`: the same rows with a plain first cell and with a heading compute alike.

### 2026-12-27 · What sticks stays on top; a flush table scrolls (system review, C5C-04, 05, 05b, 05c, 06b, 29)

- A control in a linked row sat at the sticky column's level and was drawn over its names. The three sticky levels are one higher.
- Shift+Tab left the focused control under the header (32) or the column (80). The wrapper's `scroll-padding` is the measured header and column, so a control that takes focus stops clear of both.
- A flush table wider than its container ran out of it (519 in 268) and ignored the sticky options. Its wrapper scrolls, padded by the plate's overhang and pulled out by the same, so nothing at rest moved.
- The plate's overhang was a cell's shadow, which a table with collapsed borders never paints: the text touched its plate's edge. The row's end cells draw it now. The test read the computed shadow, so it passed; it reads pixels now.
- In forced colors a selected row's heading and its sticky cell take Highlight as the other cells do (it was white on pale grey).
- A fixed table's first column keeps its 27%: a word with no break wraps (414 before, 98.8 after, in 366).
- Held by `tests/behaviour/suites/data-cards.test.mjs` and `data-display.test.mjs`.
- A flush table in a page's own scroller with no padding no longer scrolls it by the overhang (10). Measured to fit (`data-fits` on the wrapper, set by Table), the wrapper is no scroller and the overhang is a shadow, which is paint; while it scrolls, its box ends where the content does. With a sticky option it stays a scroller and keeps its room, so such a scroller still needs the overhang as padding.
- The room for what sticks follows a header or a first cell drawn in the place of others (it kept the one before: 0 for a column of 189).

### 2026-12-28 · Code keeps the row's height (P3-16)

- A code chip's line, in its smaller mono type, stood off the row's and made it 1 taller at types 14 and 15 (44 beside 43 at md). Its own line no longer counts towards the cell's, and its plate is still as tall as the cell's line. Rows are equal at every size, type and density; plates are where they were, but for the row's 1.
- The owner took the recommendation on 2026-12-28. Held by the behaviour `surfaces-rows` suite.

### 2026-12-28 · A flush table with a sticky part needs 10 of room

- Documentation only. Rows' plates reach 10 past a flush table's text. With `stickyHeader` or `stickyFirstColumn` the wrapper is a scroller and that reach is part of its box, so a page's own scroller around it needs 10 of padding at its sides, or it scrolls sideways by the reach. No size or part was added.

### 2026-12-30 · A cut name read in full (T-11)

- A row group's name cut by the row shows its whole text in the browser's tooltip under the pointer, only while it is cut and never over a `title` the page gave (`cutTitle`). Keyboard users do not get it. Behaviour suite `cut-title`.
