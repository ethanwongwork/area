# Tree view spec

**Captures:** `docs/research/captures/tree-view/`
**Peers:** Nav (navigation rows, Complete), Menu (row hover), Checkbox (filter mode),
Breadcrumb (shared chevron glyph)

## Owner decisions

- Before 2026-09-24 (moved from [prior decisions](PRIOR_DECISIONS.md)): TreeView follows
  Primer's hierarchy guidance and keyboard model: one row in the Tab order; Up/Down,
  Left/Right, Home/End and typeahead; controlled or initial expansion and selection. The
  gallery shows a file tree and a checkbox filter tree; checkbox mode is an Area addition.
  Counts are visible and announced. Nodes use a flat DOM with level, position and set-size
  metadata; deeper screen-reader testing is due before acceptance.
- 2026-09-25: Tree view is the next component after Breadcrumb was approved.
- 2026-09-25 (pass 3): chevron, icon and label evenly spaced so rows share columns (6px
  gaps, 22px indent); the current-row edge marker is not needed and is removed.
- 2026-09-26: accepted. Owner: "consider every component that you have built to be approved. if i havent given any feedback to change anything consider them approved."

## Job and boundaries

Tree view shows and navigates a hierarchy (files, pages, filters). Nav is a flat or
two-level site navigation; Menu holds commands.

## Variants

Variant pass 2026-09-25: every row is one variant per gallery tile, in the docs examples and
in the manifest where the manifest can express it.

| Axis | Value | Justification | Gallery tile / docs example |
|---|---|---|---|
| selection mode | navigation (default) | Activates one row; Notion sidebar, file trees | Project files |
| selection mode | checkbox | Toggles many rows; filter trees (Area addition, prior decision) | Checkbox filters |
| composition | icon | Type glyph per row | Project files; Filled folders (filled glyphs in one hue) |
| composition | no icon | Filters and outlines; the checkbox takes the icon column | Checkbox filters |
| composition | trailing text | Status letters, counts | Project files (A, M); Checkbox filters (counts) |
| composition | actions | Row controls at the end (Figma layers: lock, visibility) | Layers with row controls |
| composition | field | A field in the label's place while a row is renamed in place (Figma layers: double-click a name) | The app's layer tree |
| state | expanded / collapsed | Branches | Project files / Collapsed |
| state | selected, current | `aria-selected`, `aria-current` (fill and main ink); in navigation mode a selected row steps back to the hover plate while focus is outside the tree, the current row never (V15) | Project files |
| state | checked | `aria-checked` in checkbox mode | Checkbox filters |
| state | disabled | Skipped by arrows and typeahead; the whole row dims to 50%, icon and chevron included, as Nav, Menu and Tabs (audit D-5) | Disabled row |
| state | hover, focus-visible, action pinned | Runtime; `data-pinned` on a control | Layers with row controls |
| behavior | sticky branches (`stickyBranches`) | The open branches holding the rows scrolled past stay pinned at the top of the scroll, one row a level; a click scrolls back to one. VS Code's and Cursor's sticky scroll; the desktop app's Sidebar lists four levels deep (owner pick r4-path, 2026-11-01) | Behavior / sticky branches |

Manifest: `selectionMode` and the elements `chevron`, `check`, `icon`, `label`, `trailing`,
`actions`. Row states live on `treeitem` descendants, which the manifest's block-scoped
state check cannot express; they are documented here and on the docs page.

Not built: partial (indeterminate) parent checks in checkbox mode, multi-select in
navigation mode, drag to reorder, inline rename, a label tone (Figma's purple component
names), dimmed hidden layers. Each needs an owner request.

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| notion | target product | Sidebar page tree row (top level, collapsed) | app.notion.com sidebar, logged in (Edge), 2026-09-25 | evidence only | `notion--sidebar-row--rest--light` |
| area | this system | Three gallery tiles before and after | localhost gallery | — | `before/area--*` (3), `area--*` (3) |

Not captured: Notion's indent per level and hover fill (nothing in the sidebar was
expanded, and expanding would change a stored sidebar state; hover did not register in the
background browser window). Figma's layers panel needs the editor, which did not respond in
the background window. ChatGPT has no tree.

## Anatomy

```
notion   a[treeitem] 30px, radius 6, ink rgb(95, 94, 89)
  row    div, padding 5/8
    slot 22 × 18 (page icon 18–20px; the 12px chevron shares this slot and shows on hover), margin-end 8
    text 14/21 400, starts 38px in
area     div[treeitem] 32px, radius 8, padding-start 8 + depth × 22 (20 at pass 1)
  chevron  16px slot (Area chevron glyph), 20px hover plate, 24px pointer target outside it
  icon     16px, 6px after the chevron slot
  label    6px after the icon; a cut label fades out over its last 24, one that fits never does (2026-12-22, D-47)
  unseen   6 dot in accent-indicator at the row's end, before the status (components audit D6)
  status   git's letter A M D U R, 12 w500 tabular, in fg-change-<status>; the word is read out
  actions  end of row; controls shown on hover, focus and selection
  field    in the label's place while renaming: not faded or cut; an Editable text's side padding sits outside the
           label's line, so the name does not move as editing starts; clicks and keys inside stay inside
  trailing a flex box, so a mark in it (a dot, a badge) sits on the row's centre

Columns (pass 3), from the row edge: 8, 30, 52, 74, … (start 8, step 22). Depth n puts its
chevron on column n, its icon on n + 1 and its label on n + 2.
```

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| row · height, radius | 32, 8 | Peer: Nav (32, 8) | Notion 30, 6. Tree rows stay the same size as Nav rows |
| row · ink at rest | **`fg-default`**, as Nav and every other list; the plate alone marks current or selected (`tree-view.css`) | Audit D-3 A (owner); peer Nav (ChatGPT rgb(13), 2026-09-27) | Notion rgb(95). Was `fg-muted` (pass 1) while Nav moved to default on 2026-09-27 |
| row · ink selected/current | `fg-default` + `bg-component-active` (navigation kind; checkbox kind `bg-component`) (tree-view.css:26-27, 46-47) | Peer Nav current | Was `bg-component-hover` |
| row · start padding | **8** | Nav 8; Notion 8 | Was 4 |
| chevron · slot | **16** (Area chevron glyph), 20px hover plate, 24px target | Area icon slots; Notion's 12px chevron in a 22px slot | Was a 28px box, pushing labels to 56px. Notion shows the chevron only on hover, sharing the icon's slot; Area keeps it visible, since a file or filter tree must show what expands |
| chevron → icon → label | **8 and 8** at the default type 13, 6 and 6 at the app's Compact (row gap `--area-ui-cluster`, label inset 0) | Owner (pass 3): evenly spaced on shared columns; owner 2026-11-11 (plan B2.3): one icon-to-label gap for every row family | Was 4 and 8 (pass 1, Notion's 8 to the label), then a fixed 6 beside the `--area-gap-row` that put Menu, Nav, Command palette and Select labels at 34 (audit S11a) until 2026-11-11. Box gaps are equal; visible ink gaps are about 11 and 9, since the chevron's ink sits about 3px inside its box and the folder's about 2px. Not corrected per glyph (inset rules) |
| indent · per level | **24** at the default, 22 at Compact (slot 16 + the row gap) | Owner (pass 3): a child's chevron under its parent's icon, its icon under the parent's label | Was 20: a child's icon landed at 48 under a parent label at 52 |
| label · text | 14/20 400 | Notion 14/21 400 | — |
| chevron · hover plate | **20** (inset −2), pointer target 24 (`::after`); painted `bg-hover`, so it shows on a hovered or current row (`tree-view.css:73`) | Owner (pass 2); audit S11c | Was 24: its edge met the icon box (0px). Now 2px clear of the icon, 6px from the row edge. The paint was `bg-component-hover`, invisible on a hovered row and a lighter hole on a current one |
| focus-visible | 2px `focus-color` outline, inset (offset −2), as Nav and Tabs, drawn on the plate (`::after`) so it matches the plate, not the row's 1px foot | Audit S11b (owner) | Was a 2px offset. Menu keeps plate-only focus |
| row · gap, reach and plate | The rows stand `ui-row-gap` apart (the list's flex gap, as every row family). Each row's `::before` reaches up over the gap above it, under its parts; its paint clip reaches the gap (`overflow-clip-margin`). The plate is `::after`, the row's own box, filled by `--_tree-plate` (hover, selected, current, pressed) | 2026-11-25 (Library tree): the pointer is always over a row, so the plate never drops between rows; the rows' boxes and pitch are the list's | First a flex gap with the plate on the row's background (the pointer in the gap hovered nothing), then, for a few hours, the 1 held inside each row as a foot with no list gap, which broke the one row table's shared gap |
| row · off screen | `content-visibility: auto`, intrinsic block size the row's height | 2026-11-25 (Library tree, 2,000+ rows): opening a branch restyles only the rows on screen | With every branch open, a toggle had restyled every row (500 ms at 300 rows in the desktop app) |
| row · cursor | Pointer in a navigation tree (a row opens what it names, as a Nav row); the arrow in a checkbox tree | 2026-11-25: Nav's rows and the tree's showed different cursors in one Sidebar | Was the arrow for both kinds |
| current marker | **none** | Owner (pass 3) | Pass 2 made it a 3 × 16 pill. Notion and Figma draw none; fill, main ink and `aria-current` remain |
| actions · slot | end of row, 2px between controls, −4px end margin (a 16px glyph in a 24px sm button lands 8px from the edge, as the row's text) | Owner (pass 2); Figma layers (owner screenshot, not captured) | Hidden until hover, focus-visible or selection; `data-pinned` keeps a state control visible. Ghost Buttons here hover `bg-hover` and press `bg-active` (`tree-view.css:74`; audit S11c) |
| folders (gallery) | Area filled folder, `fg-info` | Owner (pass 2) | Demo content; the component does not colour icons |
| status | `added` A, `modified` M, `deleted` D, `untracked` U, `renamed` R, in `fg-change-<status>` (success, warning, danger, info, info) | Cursor 3.27.22 git decorations (cursor.md; `workbench.glass.main.js`: added #70B489, modified #F1B467, removed #FC6B83, untracked #88C0D0, renamed cyan) | Area has no cyan: untracked and renamed take info, the nearest hue; the letter tells them apart. `removed` is the deprecated spelling of `deleted` |
| unseen | a 6 dot, `accent-indicator`, before the status | Cursor AgentStatusDot (6 in a 14 box; doneUnseen accent) | A state apart from the status: it never recolours the letter |

Measured after pass 1: depth 1 chevron at 8, icon at 28, label at 52; depth 2 chevron at
28, label at 72; resting ink rgb(102), selected rgb(40) on rgb(243). Pass 3 measurements
are under Verification.

## Behavior and accessibility

Unchanged: `role="tree"`/`treeitem`, one tab stop, arrow keys, typeahead, `aria-level`,
`aria-expanded`, `aria-selected` or `aria-checked`. The chevron's 24px pointer target is
its `::after`; the painted plate (`::before`) is 20px. Rows are memoised: a focus move, a selection or a current-page
change re-renders only the rows whose state changed, and the sticky branches measure in a frame with the first row under
the line found by halving (2026-11-25). Keyboard users expand with Left/Right,
which swap in RTL (`TreeView.tsx:93-94`); a collapsed chevron points along the reading
direction (`:dir(rtl)` rotates it 90°). Typeahead shares Menu's one window
(`TYPEAHEAD_RESET`, 1000ms, `Overlays.tsx:30`). Forced colours paint selected and current rows
`Highlight` / `HighlightText` (`forced-colors.css`, audit D-14).
Row `actions` are outside the single Tab stop: the tree sets each control's `tabIndex` to -1 itself, and → from a
leaf or an open branch (← in RTL) steps into them, → / ← move along them, ← from the first or Escape returns to the
row, → past the last goes to an open branch's first child; Enter and Space press the control, never the row
(Interaction pass, 2026-12-15). Screen readers still reach them in browse mode; interactive content inside `treeitem` is outside the APG
pattern and needs screen-reader testing before acceptance.

## Visual pass

Pass review container (`GalleryReviewTreeView`), replaced each pass: pass 3 shows the
pass-2 spacing against the even spacing at 1× and 3×. Pass 2 checked the chevron plate at
3× on screen (2px clear of the folder).

2026-09-27, Claude in Chrome, side by side with Notion's sidebar tree (page rows, hover) beside
the gallery's default tile: same row model (16/20 icons, 8 between icon and label, a neutral
hover plate, actions at the row's end). Notion swaps the page icon for the chevron on hover
and reveals + and ··· there; Area keeps a chevron column visible at rest, as Figma's layers
panel does, so nesting reads without hovering. Area's rows are 32 against Notion's 30.

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md`. Verified in the built-in browser on `/tree-view.html` (computed
transitions, `getAnimations()` on expand and on check, rects).

| Interaction | Before | After |
|---|---|---|
| Row hover plate | snapped both ways | instant in, `--area-transition` out (fast, ease-out) |
| Selected / current plate | snapped | instant in, fast out |
| Chevron turn | `transform: rotate()` with no transition (snapped) | `rotate` on fast ease-out, the one chevron rule |
| Chevron hover plate | snapped | instant in, fast out |
| Row actions reveal | opacity fast both ways | instant in, fast out (as every hover) |
| Checkbox face (checkbox mode) | snapped | instant in, fast out |
| Check mark | mounted and unmounted (no motion) | always rendered; `scale` 0.6 → 1 with `opacity` on fast ease-out, both ways, as Checkbox's mark; rests at scale 1 |
| Focus ring | outline, instant | unchanged |

Crispness: the check was the 16px drawing at 100% of the box's 14px content area (a 14/16 scale,
MOTION.md crispness 4). It now covers the border box at 16 with a −1px margin, as Checkbox's mark:
measured 16 wide at offset 0,0. Reset's `max-inline-size: 100%` is lifted for it.

React: `TreeView.tsx` renders the check glyph on every checkbox row (shown by `aria-checked`), so
it can fade out.

Open questions:
- Children appear and disappear at once on expand and collapse (Figma, Notion and VS Code do the
  same). Recommendation: keep; animating a flat list of rows would need height motion on each row.

## Verification

- 1 Notion capture; 3 Area captures before and 3 after; checksums verified.
- `build:docs` (docs audit), `typecheck`, `test:contracts` (14), `test:badge` (9),
  `test:preview` (4), `npm test` (tokens and contrast): all pass.
- Pass 2: plate measured in the gallery (6–26 from the row edge, icon at 28); 3× hover
  checked on screen. `typecheck`, `build:docs`, `test:contracts` (14), `test:preview` (4),
  React tests (87): all pass.
- Pass 3: columns measured in the gallery for Project files, Checkbox filters and Disabled
  row: every depth-n row has chevron, icon or check, and label at 8 + 22n, 30 + 22n and
  52 + 22n; no `::before` on current rows. (Resting ink rgb(102) above is pass 1; rows rest in
  `fg-default` since audit D-3.) 3× checked on screen. `typecheck`, `build:docs`,
  `test:contracts` (14), `test:preview` (4), React tests (87): all pass.
- Unverified: dark theme, Notion indent and hover, Figma layers geometry (row height, 11px
  type, icon and control sizes: needs a capture in the editor), screen-reader behaviour of
  row actions. Layer-type glyphs (frame, rectangle, component, lock) are stand-ins until
  drawn under the icon construction rules.

## Review note, 2026-10-12 (consistency pass)

- **What changed:** in a checkbox tree, an unchecked box has Checkbox's slightly firmer edge (#d4, was #e2) in light mode; dark mode is unchanged.
- **Why:** the tree's box is drawn to look like Checkbox (the checked box already did); unchecked it still had the lighter field edge.

## Interaction polish, 2026-10-16

Rows press at `bg-component-pressed`, one step past selected (Notion presses at 10%, ChatGPT 12%; it shared selected's fill, 1.5% below hover). Row text is not selectable. The arrow cursor stays (Figma's layers). See [interaction polish](../research/interaction-polish-2026-10-16.md).

## Feedback log

- 2026-09-25 · owner approved Breadcrumb and asked to move on → Tree view first pass:
  secondary ink at rest, 8px start, 16px chevron slot, 20px indent, 8px to the label → 3
  Area captures after.
- 2026-09-25 · owner (screenshots of the pass review and of Figma's layers panel): the
  chevron's hover plate sits too close to the icon; can Tree view serve Figma's layers
  panel; is the current-row bar needed, or can it sit further in, thicker and pill-shaped;
  show folders as filled coloured glyphs; show controls at the row end, not only letters →
  measured the plate: 24px plate ends at x = 61, the icon box starts at 61 (0px clearance).
  Pass 2: plate 20px (2px clearance, pointer target stays 24px); bar 3px pill, 16px tall,
  2px from the row edge; `actions` slot for trailing row controls (shown on row hover,
  focus and selection, or pinned with `data-pinned`); gallery tiles for filled folders and
  a layers panel. Figma's layers panel is not yet captured (see Sources), so the layers
  tile reuses Tree view's own geometry.
- 2026-09-25 · owner: should chevron, icon/checkbox and text be evenly spaced, so icons and
  text align on an inset line? → recommended 6px gaps and a 22px indent (labels stay at 52;
  4px is tighter than Notion's 8, 8px pushes deep levels out). Owner: proceed, remove the
  marker, run a variant pass → pass 3: `--_tree-gap` 6, label inset 0, marker CSS removed;
  Disabled row tile added; docs API lists `currentId` and the node fields; Variants
  section added.
- 2026-09-27 · owner again: "i thought we removed indicators from tree view" → confirmed removed in this pass; the checked filter box paints like Checkbox (neutral solid face), from the cohesion audit.
- 2026-09-27 · batch 2 → Claude in Chrome side by side with Notion's sidebar tree recorded; Validated.
- 2026-09-30 · audit S11 (owner) → rows draw an inset focus ring (offset −2, was +2; `tree-view.css:50`); the chevron plate and ghost row actions hover `bg-hover` (press `bg-active`), so they show on a hovered or current row (`tree-view.css:73-74`); the 6 and 6 grid stays, apart from the 36 label column.
- 2026-10-01 · audit H-17 / S21b → row actions show without hover on touch (`@media (hover: none)`, as Message and Card reveals); pointer hover plates sit under `@media (hover: hover)`; disabled rows dim with `--area-opacity-disabled` (0.5).
- 2026-10-01 · audit D-3 (owner pick A) → rows rest in `fg-default`, as Nav (was `fg-muted`) → tree-view.css.
- 2026-10-01 · audit D-11 → typeahead uses the shared 1000ms window (`TYPEAHEAD_RESET`), as hosted and anchored Menu → TreeView.tsx:115, Overlays.tsx:30.
- 2026-10-01 · audit D-13 → Left / Right swap in RTL; a collapsed chevron points along the reading direction (`:dir(rtl)` rotate 90) → TreeView.tsx:93-94, tree-view.css.
- 2026-10-01 · audit D-14 → forced colours paint selected and current rows `Highlight` / `HighlightText` → forced-colors.css.
- 2026-10-01 · owner: "tree view, i think figma has their button all the way at the end" → the last row action ends as far from the row's end as it sits from the top, `(row − action) / 2`: 2 at default (was 4), flush at compact (was 4), as Nav's row actions and Figma's visibility toggle. Actions are concentric with the row (row radius less that inset). docs/research/compact-pass-2026-10-01.md.
- 2026-10-02 · compact evidence audit → the row glyph edge holds at 8 at compact (was 6; Figma 8, VS Code 9) (R1) docs/research/compact-evidence-2026-10-02/README.md.
- 2026-10-02 · compact evidence audit → rows stack flush at compact (`ui-row-gap` 2 / 0; VS Code tree rows abut; R7) docs/research/compact-evidence-2026-10-02/README.md.
- 2026-10-21 · owner: "make sure the gaps between the nav items is consistent ... in compact, that gap shouldnt go away" → `ui-row-gap` is a constant 1px at every type and density (was 2 − 2 × ui-dense: 0 at Compact 12–13, 2 at Default, up to 5 at Comfortable); supersedes the line above. ChatGPT 35 rows and Notion 30 rows, 1 apart (`nav/chatgpt--sidebar-top-group`, `nav/notion--sidebar-private-section`); headless Edge: 1px in Nav and Menu at all 15 type × density combinations.
- 2026-10-03 · roundness → the check box follows Checkbox: a quarter of the box plus the shift (`tree-view.css`). `docs/research/radius-audit-2026-10-03.md`, "Roundness".
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → row, selection and chevron plates land at once and fade out on fast; chevron turns on fast (was a snapping transform); check mark enters from 0.6 and is drawn 1:1 at 16 (was 14/16).
- 2026-10-12 · owner adopted the product UI rules (docs/PRODUCT_UI.md, rule 3: rest → hover → press → selected, each a step firmer) → a held row (not selected or current) takes `bg-component-active`, landing at once; replaces the hover-plate-only press → `tree-view.css`; desktop gallery.
- 2026-10-12 · consistency pass (owner: "a consistency and cohesion pass on all the components ... stroke values and how they are used") → the check box's resting edge is Checkbox's `edge-control-hover` (audit S5; was `edge-control`) (tree-view.css). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · owner, review round 21 (components21): approved → Complete in `component-status.mjs`.
- 2026-10-22 · motion sweep (owner: "make sure all the motion interaction ... is implemented correctly into all the components"; `docs/research/motion-2026-10-22`) → a row control's hover plate fades out on fast as every Button's: the reveal's opacity-only transition had replaced the control's colour transition, and the reveal now zeroes only its own clock (`--_reveal`) → tree-view.css.

## Review note, 2026-10-22 (round 67)

- **What changed:** rows sit 1px apart (were 2px at the default size). A row's lock and visibility buttons now fade
  their hover plate out like every other button; before, the plate disappeared at once when the pointer moved back
  to the row. Keyboard focus is the brighter indicator blue (#0160d9, was #004cb0).
- **Why:** the 1px gap is your Nav note, applied to every family that stacks rows. The fade came from the motion sweep
  across all 119 families: the row's reveal rule replaced the buttons' own colour transition. The fade only shows
  while moving the pointer, so the Before and After here look the same at rest.

## Review note, 2026-10-22 (round 69)

- **What changed:** Selection now defaults to the accent, so this family's checked, on, selected, current and filled
  parts are the accent blue instead of near-black (#282828). Nothing else changed. A theme set to Selection Neutral
  looks exactly as before; the "Selection / neutral" tile shows it.
- **Why:** your pick of option B: one setting colours everything selected, so a selected card's edge and the mark
  inside it always match (docs/research/selection-colour-2026-10-22). With an accent chosen, most of the system was
  blue already; buttons follow Action, which stays neutral.

## Review note, 2026-10-30 (file-tree density)

- **What changed:** `size="sm"`: rows a small control tall (26 in compact), a 12 chevron (its 12px cut) with 4 after
  it, so a level indents 16 and a child's chevron still sits under its parent's label; text the small control's.
  `guides`: a 1px line in the lightest line (border-decorative) under each open branch, from its chevron's centre,
  reaching through the 1 between rows, shown while the tree is hovered or holds focus (at once; leaves on `fast`).
  `status` on a node: git's letter at the row's end, A added (success ink), M modified (warning), D removed (danger),
  12 w500 tabular, read out as the word. Row paints moved to `background-color` (no visible change). Three tiles: Size /
  sm, Guides, Content / status; the Project files tile's A and M are statuses now. The app's History Inspector lists the
  unpublished changes as a tree: each theme (A new, D gone, M changed) with the settings it changed under it, M, the new
  value at the end.
- **Why:** your pick "A file-tree density for Tree view: Build" on the Inspector panel study
  (docs/research/inspector-panel-2026-10-30; Cursor's Agents tree 24 rows, indent 8 + 8, status 12 tabular; Claude's
  Files tree 24 rows, indent 8 + 10, guides on hover).
- **Not as proposed:** the indent is 16 a level (the chevron slot and its gap, so the columns rule holds), not 10;
  rows are 26 (a small control at the defaults), not 24. Not built, waiting for a use: +N −N counts at the row's end
  (Edit summary's) and compacted single-child folders (a label the caller writes, "src / pages").
- **Verdict:** in review.

## Review note, 2026-10-31 (labels fade)

- **What changed:** a cut label fades out over its last 24 instead of ending in an ellipsis, as a vertical Nav row's
  name now does; the label fills the row up to its trailing part.
- **Why:** the owner's pick p4 on the Claude Code audit (docs/research/claude-code-ui-audit-2026-10-31.md).
- **Verdict:** awaiting the owner.

## Review note, 2026-10-31 (plates in a panel)

- **What changed:** in a Panel's body a Tree view's rows start 6 inside their plates (`--_tree-start` and the end read
  `--_panel-row-pad`), so the plates sit 8 from the panel's edge and the labels keep the panel's column, as Nav's.
- **Why:** owner pick q-plates, with Nav. Back to review.

## Review note, 2026-11-01 (sticky branches)

- **What changed:** `stickyBranches` pins the open branches holding the rows scrolled past at the top of the scroll
  (`.area-tree-view__pinned`, a box that takes no room, at `--area-tree-view-sticky-top`), one row a level at the rows'
  pitch, on `--area-tree-view-pin-fill` (the chrome's fill, else the page's), square, the last closing on a divider. The
  pins are copies for the eye (`aria-hidden`); the rows stay in the tree, and a click on a pin scrolls its row to the pin
  line and focuses it. Which branches pin is measured on scroll (one frame), from the first row under the line.
- **Why:** the owner, on Area's Button tiles four levels down in the desktop app's Sidebar ("what it looks like when ur
  working deep inside a system with lots of component variants"); pick r4-path, sticky parents.
- **Verdict:** awaiting the owner.

### 2026-11-07 · Change words and unseen (components audit D6)

`status` takes the shared change words (Governance § 4, "Change words"; `CHANGE_STATUSES`, `CHANGE_MARK` in packages/react/src/components/change-status.ts): `added`, `modified`, `deleted`, `untracked`, `renamed` (A, M, D, U, R), each in
`fg-change-<status>`; `removed` is a deprecated alias of `deleted` (it renders `data-status="deleted"`, D, "Deleted"; it
read "Removed" before). New `unseen` on a node: a 6 dot in the accent's indicator rung before the status, read as "Unseen".
Tile: Content / Change words and unseen.

### 2026-11-07 · Selection when the tree isn't focused (components audit V15)

- **What changed:** in navigation mode, while focus is outside the tree, a selected row (`aria-selected`) takes the
  hover plate instead of `--_tree-selection`; the current row (`aria-current="page"`) keeps its plate, since it is where
  you are, not a selection. Checkbox trees already select on the rest fill and are unchanged. The desktop app's layer
  and file trees show their selection on the quieter plate while focus is in the Canvas or the Inspector.
- **Why:** docs/research/components-audit-2026-11-07/cursor.md, "Inactive selection" (the editor's lists paint `listActiveSelectionBackground` only while
  focused, `listInactiveSelectionBackground` otherwise). One rule for every list with its own focus, so the list you
  are in reads as the active one. The owner took every recommendation ("Take all recs", 2026-11-07).
- **Decision:** the quieter plate is the hover plate, not a new token. A role declared on `:root` that reads
  `bg-component-active` would resolve there and keep the page's fill on every raised and recessed ground (a menu, a
  panel, a sidebar); the hover plate is already the step below selected on every ground, its words' contrast is
  asserted, and Hover fill floors at 25, so it is never invisible (CONTRAST.md, "The quieter selected plate has a
  floor"). At Selected fill 0 the two are one plate and nothing changes.
- **Verdict:** awaiting the owner.
- 2026-11-11 · system evaluation B2.3 (owner) · chevron, icon and label are `ui-cluster` apart, every row family's icon-to-label gap: 8 at the default (was 6), 6 at the app's Compact (unchanged); a level is 24 / 22.

## Review note, 2026-11-11 (motion, plan A5)

- **What changed:** rows land and leave at once: no transition on a row (A5.3; they faded out over `fast`). The chevron's plate, the check and revealed actions keep theirs.
- **Why:** the system evaluation's motion items (docs/research/system-evaluation-2026-11-11, section 5, A5), owner-approved
  2026-11-11; the rules are in docs/MOTION.md (Tokens, Roles, Recipes) and kept by cohesion.test.mjs and
  tests/behaviour/suites/motion.test.mjs. The motion tables above are history; these values are current.

## Shared parts (plan B2), 2026-11-13

- **Centring (B2.2, VN8).** The label and a text trailing part are cap slots (inset.css): the cap sits on the row's centre (it sat 0.62 high, centred on its line box), as Nav's beside it in a sidebar.
- **Row table (B2.1).** The icon's muted ink is the row table's (inset.css), shared with Menu and Nav, so tree-view.css no longer sets it. Gap and level step unchanged (ui-cluster).

## Selection paint (plan B7.13), 2026-11-14

- A selected or current row is a selection scope (selection.css): its ghost actions read the row ink at full strength.

## State paint (plan B7.2, B7.3, B7.11), 2026-11-14

- Selected and current rows press; the chevron plate presses to `bg-pressed`, pins to `bg-component-pressed`, row actions to `bg-pressed` (was `bg-active`). Row actions and guides hide only inside `@media (hover: hover)`; focus inside the actions shows them.

## Performance and the row's foot, 2026-11-25

The Library's file tree (Labs › Library, `apps/desktop/src/library/sidebar.tsx`) holds all of Area: 2,067 elements in 93
folders and each element's variants. Measured in the desktop app with every Area folder of the first two levels open:
every visible row re-rendered on each focus move and branch toggle, the sticky branches read computed style after each
commit (a forced restyle) and walked every row on each scroll frame, and a toggle restyled every open row. Changes, with
no change to the API: memoised rows with one stable handler object; the scroll found once; measuring in a frame and by
halving; the row's 1px foot held inside the row (plate on `::after`, ring on the plate) so a row can use
`content-visibility: auto` and the pointer never falls between rows; pointer cursor for a navigation tree's rows. Rows look
as before: same pitch, plate, ring and columns (frames in the Library work's scratchpad, light and dark).

## Forced colours and the plate, 2026-11-25

- **What changed:** with the plate on the row's `::after`, a selected or current row in forced colours showed its name in
  HighlightText on the authored grey plate (white on light grey): forced-colors.css paints the row Highlight, and the
  plate sat over it. In forced colours the selected or current row's plate is `Highlight` too. Checked in the Library's
  Sidebar with forced colours emulated. Test: `nav.test.mjs` (the rows' foot test reads tree-view.css).

## The gap restored, 2026-11-25 (final pass)

- What changed: the tree stacks its rows by `gap: var(--area-ui-row-gap)` again (the one row table, `rows.test.mjs`: every
  list's plates stand that gap apart), and the row no longer holds the 1 as a foot. Instead each row's `::before` reaches
  up over the gap above it (`inset-block: -gap 0`, under the row's parts), so the pointer moving down the list is still
  always over a row; the row's paint clip reaches the gap (`overflow-clip-margin`), since `content-visibility: auto`
  clips at the row's edge. The guides' lines are drawn on the same `::before`, across the indent, so they still run
  unbroken. Pinned folders take back their `margin-block-end: -gap`.
- Why: the foot design set the list's gap to 0, which failed the shared row table. Nav's rows close the gap with a foot
  below (nav.css); the tree's `::after` is its plate, so its reach is the `::before`, above.
- Measured in the Library's Sidebar: every row's top and plate unchanged (pitch 31, plate 30 at the app's scale), and a
  half-pixel pointer sweep down ten rows finds no point outside a row.

## Interaction pass, 2026-12-15

- Audit Q6 (docs/research/quality-2026-12-11/interaction.md). A checkbox tree is `aria-multiselectable="true"`; Space
  toggles a row, Shift with ↓ / ↑ moves and toggles the row it lands on, Ctrl or ⌘ with A checks every enabled row,
  open or not (again clears them), as the WAI-ARIA tree view's multi-select keys. A space inside a typeahead run is
  typed, not a check or an activation.
- Row actions are reached by key: the tree takes them out of the Tab order itself and → steps in (above). The
  `actions` prop no longer asks for `tabIndex={-1}`. Hidden actions keep the no-width rule of 2026-12-07, so a key can
  still reach them, and focus inside shows them.
- No change at rest. Held by `tests/behaviour/suites/tree.test.mjs` (new).
- A row with actions is named by its label alone (`aria-labelledby`), no longer "Home Lock Hide"; its trailing
  text, unseen dot and status become its description (`aria-describedby`), so their words are still read. The actions
  keep their own names and are reached by →. A row without actions is named by its content, as before (2026-12-15).

## Row name, 2026-12-15

- The open item of the interaction pass: a row with actions was named by all its content ("Home Lock Hide"). It is
  now named by its label (`aria-labelledby` on the label's id), and described by its trailing text, unseen dot and
  status (`aria-describedby`), so those words are still read, after the name. The actions are unchanged: each keeps
  its own name and → reaches it.
- Rows without actions keep their content as their name, so their markup is unchanged.
- Held by `tests/behaviour/suites/tree.test.mjs` (the computed names in the browser) and `tree-view.test.mjs`.

## Rename in place, 2026-12-15

- What changed: a node takes `field`, drawn in the label's place (`.area-tree-view__label[data-field]`): no fade, no cut,
  and clicks, double-clicks and keys inside it stop at the label, so typing neither opens the row nor moves through the
  tree. `label` stays the row's name for type-ahead. The trailing part is a flex box (a 6 dot in it sat 1 below the row's
  centre on the text's middle line).
- Why: the app's layer tree renames a row where it is (owner, 2026-12-07: the tree "as robust and responsive as" the
  reference's). The tree does not own the field or the rename; the consumer gives an Editable text and takes its value.
- Measured in the app's Sidebar (type 13, row 26): the name's first glyph at x 134 before and while editing; the field
  126 to 258, 26 tall; the changed dot's centre 0 off the row's.

### 2026-12-22 · One ring on a row (SF-65)

- Each row carries `area-tree-view__row`, so a page's focus rule for unclassed elements leaves it alone; the app drew a second ring 2 outside this one.

### 2026-12-22 · Revealed at once (SF-41, D-58)

- What a hover reveals (actions, a handle, a remove, a chevron, a bar) arrives at once and leaves on a fade; it faded in. One rule for every family: docs/MOTION.md, "Hover-revealed actions".

### 2026-12-22 · Hover-revealed actions on the one corner rule (D-58)

- A row's, a card's or a picture's action reads inset.css, "A corner control": the corner round it less its distance, never under the floor. Nav, Tree view and a Board card keep their values; a Board column's action is 9 (was 8), a prompt suggestion's dismiss and a picture's hover action 4 (were 8).

### 2026-12-22 · Forced colours, one pass (SF-24)

- What stands on the system selection is HighlightText; colour that is the content keeps its paint with a CanvasText edge; a frame or line drawn as a fill comes back at one width; disabled is GrayText at full strength; invalid is a dashed CanvasText edge. The rules: docs/CONTRAST.md, "State and forced colors".

### 2026-12-22 · Only a cut name fades (SF-27, D-47)

- The end fade was a standing mask, so a name that fits but ends in its last 24 read as cut. It is driven by the name's own scroll now (inset.css, "A row's cut name fades"). Tree view skips off-screen rows only past 60 rows, so a tree that hugs its names is as wide as the longest.

### 2026-12-23 · One set of list keys (SF-44)

- Typeahead is `useTypeahead` (list-keys.ts), shared by every list and menu: a repeated letter cycles through the rows that start with it, and a longer run stays on a row it already names.

### 2026-12-23 · Checkbox's own box and mark (R-14, D-34); row actions at sm and in a panel

- A checkbox tree drew the icon set's check at the icon weight in the 16 icon slot. It draws Checkbox's box (`mark-box`, 14 at type 13) and mark (`M5 8.5l2 2 4-5` on a fixed 16 grid, 1.5 at type 13, stepping with the icon weight), centred in the same slot, so the columns do not move.
- Row actions read the row's own height: at sm they fill the row (inset 0, the row's corner), where they stood 2 in from the end and 0 from the top; in a panel at md they stand 2 in on every side, where they touched the end.
- Measured in 200 and 240 wide columns at type 12 Compact, 13 and 16 Comfortable: a long name fades, a short one never does.

### 2026-12-27 · Disabled rows and trailing text (C5B-03, C5B-05)

- A press on a disabled row focused it, and Enter then activated it (Space checked it). A disabled row takes no focus and a press on it leaves focus where it was; Left skips a disabled parent; the arrows step from a row's own place in the list.
- The name gives way before the trailing text, which keeps its words up to half the row, then ends in an ellipsis: at 180 wide a "12" had a box of 2.6 and ended 5 past the row. Held by the behaviour `fit-rows` suite.

### 2026-12-30 · A cut name read in full (T-11)

- A row's name cut by the row shows its whole text in the browser's tooltip under the pointer, only while it is cut and never over a `title` the page gave (`cutTitle`). Keyboard users do not get it. Behaviour suite `cut-title`.
