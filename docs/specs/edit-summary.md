# Edit summary spec (with Diff)

**Captures:** none yet; evidence from the products' stylesheets in `docs/research/inspector-chat-2026-10-18/`.
**Peers:** Code block (diff marks, card shape), Step, Button (ghost), Table

## Owner decisions

- 2026-11-08 (the chat workflow study, P2, "Take all recs"): changes read in the design's words, a row a change
  (EditSummaryChange: "Save button", Corner 8 → 12), with the files folded under Show code and Keep and Undo on the
  summary. Review page https://claude.ai/artifact/GszAD4HPUQUjJoG9GwR3Km, research
  `docs/research/chat-workflow-2026-11-08/`.
- 2026-10-26 (round 73): the head title stays regular beside the 500-weight Undo all / Keep all ("Keep the chat card
  head titles regular; it's intentional"), as Plan's, Queue's and Code block's heads.
- 2026-10-18: "start Phase 2 … Edit summary and diff".

## Job and boundaries

**Edit summary** is what an agent changed in one turn: a card with a title, the turn's total +N −N, and a row per file with its own counts, each opening to its diff, with Keep and Undo for each file and
for all. The caller words the title with the count ("Edited 2 files", as the Inspector chat passes it); without a
`title` the card reads "Edited files" (`EditSummary.tsx`, the title's fallback). **Diff** draws a unified diff in Code block sm's metrics: line numbers, a + / − marker and a tint on added and deleted lines, and a fold for
the unchanged runs between hunks. Not Code block's `marks` (one-sided, no numbers pairs or folds); not a review tool
(staging, commits, split view are Codex's side panel and out of scope).

## Variants

| Axis | Value | Justification | Where |
|---|---|---|---|
| file status | pending, kept, undone | Keep / Undo per file and all | Cursor review ("Keep All", "Undo All", per-file Keep / Undo); Codex Undo / Review |
| file open | closed, open (diff) | the diff on demand | Cursor `EditToolCallView.js` chevron; Codex "Review" |
| (Diff) line kind | added, deleted, context; fold (`removed`: deprecated alias of deleted, components audit D6) | — | Cursor `DefaultDiff.stylex.js`; Codex TUI diff_render |
| (Diff) comment | off, on (`onComment`); notes under lines (`notes`) | a review: say something about one line | ChatGPT's review: a + on any line; Cursor's review comments |
| row kind | file, design change | a designer judges the change, not the file | 2026-11-08 study: every reference names files with +N −N; Area's Design view already logs component, property, from and to |
| code fold | none, Show code | files under the design rows | 2026-11-08 study (P2) |

API: a file's outcome is `status` (Governance § 4; `state` stays as a deprecated alias for one release, `status` wins).
A file's diff opens uncontrolled (`defaultOpen`) or controlled (`open` / `onOpenChange`), as Step, Plan and Queue do.
Diff is named by `aria-label` ("Changes" when unset); its `label` (read as "Changes to <label>") is a deprecated alias,
and `aria-label` wins.

## Sources

| Id | What | Path |
|---|---|---|
| cursor | edit view, diff, cards | `workbench.desktop.main.js`: `EditToolCallView.js`, `DefaultDiff.stylex.js`, `TranscriptCardRoot/Header/Row/Footer.js` |
| codex | patch summary, diff | TUI `patches` and `diff_render` snapshots; app "Edited N files (+a −b)", Undo / Review |
| claude-code | diff stats | `index.css` diff stats mono .85em, gap 3; changed-file rows gap 6 |

## Anatomy

```
cursor  card: radius 12, 1px stroke-secondary, editor fill; header padding 8 gap 6 (+ divider); rows padding 4/6 radius 6 hover bg-tertiary
        edit: 30 header, filename + +N (git added) −N (git removed); chevron opens an inline diff (radius 6)
        diff: 3px indicator strip, inserted / removed line fills, collapsed regions 12px on bg-tertiary
        (2026-10-26, EditToolCallView minimalContent) the opened diff is a box: margin-top 4, 1px stroke-secondary all
        round, radius-base 6, overflow hidden, bg-editor; line numbers padding 4 / 4, tertiary ink; line content padding
        8; the separator ("N unchanged lines") sans, font-size-sm, text-tertiary, padding 4 / 8, on bg-tertiary
codex   "• Edited 2 files (+6 -1)", per file "└ path (+1 -1)", numbered +/- lines with green / red fills
```

Area:

```
area-edit-summary            card: card edge at stroke-width, container corner, surface fill; text-base throughout
  area-edit-summary__head    flex, wraps, gap 8; a small control plus its inset above and below; title 12 in; a divider:
                             title, counts, Undo all, Keep all (buttons at the end, wrapping under the title when narrow)
  area-edit-summary__files   padding 4; ui-row-gap between rows (Menu's)
    area-edit-summary__file  Menu row (ui-row, row inset, row corner, row plate, gap-row): button (name, counts,
                             chevron) + actions (Undo, Keep) or the settled status ("Kept" / "Undone")
    area-edit-summary__diff  under its row when open, 4 above and below (the list's row gap included)
      area-diff
area-diff                    mono, Code block sm's type; Code block's frame (card edge, code ground), its edges on the text line (12 in), corner nested and floored (4); horizontal scroll, focusable
  area-diff__lines           one grid: old number, new number, marker 8, text; gap 4
  area-diff__line            subgrid row; added / removed tint
  area-diff__fold            "12 unchanged lines", sans (Cursor's), muted on the recessed band, from where the numbers start
  area-diff__comment         with onComment: a + (Glyph add, 12) at the line's start, a square of the line's height over the code ground; hover and focus only
  area-diff__note            with notes: a row under its line, text-base sans on the diff's ground, a rule above and below, 4 by the diff's inline inset; as wide as the diff's view, held at its start
```

## Decisions

| Slot · property | Area value | Basis | Reason |
|---|---|---|---|
| card edge, fill | border-card at stroke-width, no shadow; bg-surface | cursor (one card shape) + Code block | a required frame (round 49) |
| type | text-base across the card; sm buttons | Cursor cards 13 under a 14 reply | round 49: the card mixed four sizes |
| card corner | radius-container | Code block md (peer) | Cursor's 12 is its card radius; Area's card corner role |
| head | min height control-sm + 2 × inset, inset (row − control-sm) / 2, never under 4; title 12 in (list 4 + row inset 8); gap 4, the rows' name-to-counts gap (round 82; was 8); no seam under it (2026-10-25; was `border-decorative` from round 56, Code block's header seam) | Code block's header (stable height with or without actions); Cursor card header 0 12 | rounds 49 and 52 |
| list / row | list padding 4, ui-row-gap between rows; Menu rows: ui-row tall, row inset, the plate concentric with the card (`--_chat-row`, 12 in 16), gap-row (12, compact 8) | Menu (peer: `--_menu-gap`, surface.css); cursor rows radius 6 | round 49; audit 2026-10-19 (was gap 8 at every density) |
| row plate | bg-component-hover on hover / focus, bg-component-pressed while the name is pressed | Menu rows (Shared state paint) | round 51; audit 2026-10-19 (was bg-component-active, the selected fill) |
| row actions | muted ghost buttons, default ink on hover and press, no plate of their own; over the row's end on the row's plate (pointer), in flow on touch | Nav's and Board's row-action rule | round 51 |
| button corners | concentric: head buttons take the card's corner less the border and their inset; row buttons the row's corner less theirs (the same clamped inset, never under 4, that sets their distance from the row's end); own corner under Sharp | owner round 51 | round 52 |
| counts | +N `fg-change-added`, −N `fg-change-deleted` (the success and danger inks), tabular, 4 apart; read "N added", "N deleted" | cursor git added / removed, codex green / red | — |
| diff type | text-xs on 18 (compact 16), mono; insets 8 (compact 6), number start 4, gap 4 | Code block sm (peer) | the Inspector's code well |
| diff frame | border-card, radius-row (concentric with the list: 12 − 4), bg-code | Code block (peer) | round 49 |
| diff tint, marker | `bg-change-added` / `bg-change-deleted` (shared with Code block, plan B7.4); marker 8 wide in fg-success-vivid / fg-danger-vivid, strong | Code block's diff (peer) | one diff paint across Area (cleanup pass 2026-10-19; was Cursor's 3px strip) |
| fold | the diff's size, sans, muted on bg-well; from the number start 4 to the diff's end inset | cursor collapsed regions 12px on bg-tertiary | round 49 |
| kept / undone | counts muted; undone name struck through; the row says "Kept" / "Undone" | cursor Keep / Undo | — |

## States

Row hover / focus: plate; actions show (always on touch). Name pressed: the pressed fill (bg-component-pressed). Open:
chevron turns down (`fast`; closed it points along the reading direction, mirrored in RTL), diff below. Kept / undone: final, the actions leave for "Kept" / "Undone"; counts muted; an undone name is
struck through.

## Behavior and accessibility

The file name is a button (`aria-expanded`) that opens its diff, or plain words when the file has none; Undo and Keep are separate Buttons labelled with the
file ("Undo button.css"); Undo all and Keep all show only when the caller passes their handlers. The card is a
`section` named by its title. The diff is a focusable `figure` named by its `aria-label`, such as "Changes to <file>" (a sideways scroll needs the
keyboard); added and deleted lines carry visually hidden "Added"
/ "Deleted" so the change is not colour alone. Long lines scroll sideways; the card never widens its column.

With `onComment`, each line ends (in the DOM) with a button named by its line ("Comment on line 12", "Comment on deleted
line 12", or the line's words when there are no numbers). The buttons are one Tab stop (the line last focused, the first
until then); Up and Down move along the lines. Pressing one calls `onComment(line, { hunk, line })`; the caller draws
what follows as a `notes` entry under that line.

## Peers and consistency

Code block: same diff paint and code type. Step: an Edit step's summary uses the same counts.

## Visual pass

Seen in the browser preview on 2026-10-19: the Chat view's finished turn at 256 (Testing screen) with Keep, the open diff, and the gallery tiles in light and dark. Fixed then: at the Inspector's width the head cut its title to "Edi…" (it now wraps Undo all and Keep all under the title), the file row kept room for its invisible Undo / Keep (with a pointer they now cover the row's end on hover), the diff drew empty number columns for an agent's edit (a diff without numbers now has none) and spread the number columns over spare width (the text column takes it). The diff tints are Code block's marks: faint in light, strong in dark; left for review.

## Verification

React tests (`packages/react/tests/agent-chat.test.mjs`, 9), the full React suite (495), manifest parity, contracts, app typecheck, playgrounds. In the browser preview (4420), 2026-10-19.

## Feedback log

- 2026-10-25 · owner: "Drop the line on Edit summary, Queue and Plan too, and tighten the bar Plan's spacing as shown"
  (after Code block's header lost its rule; comparison page https://claude.ai/artifact/914gYc7RXYaRuK8mk2erRb) → no
  seam under the head. Measured head middle to first row middle against the row pitch: Plan and Queue 1.1, Edit
  summary 1.2, Cursor's to-do tray 1.0 (its stylesheet: header 28, body padding 8, no border), so no spacing change
  except Plan's open bar (below).

- 2026-10-18 · built for Phase 2 of the Inspector chat.
- 2026-10-19 · browser check: head cut the title at 228 → head wraps; file name cut by hidden actions → actions overlay on hover (pointer), in flow on touch; empty number columns for unnumbered edits → dropped; number columns took spare width → text column is 1fr; frame and divider moved to stroke-width (no shadow under the card: a required line, cohesion test).

- 2026-10-19 · audit: the pressed row takes bg-component-pressed (was the selected fill); rows take Menu's gap-row and
  ui-row-gap; the row buttons' corner uses the clamped inset; the closed chevron mirrors in RTL; `state` → `status`
  and Diff `label` → `aria-label` (deprecated aliases kept); controlled `open` / `onOpenChange` on a file.

- 2026-10-19 · owner, round 49 (rethink): "make sure the text styles and colors, and gaps, padding, margins, overall spacing/layout are cleaned up, intentional, accurate, and consistent" → a cleanup pass: every text style, color, gap and inset traced to a reference value or an Area peer, written below.
- 2026-10-19 · owner, round 50 (rethink): "do another area coherence pass, make sure all interaction states work as well." → round 51 coherence pass (below).
- 2026-10-19 · owner, round 51 (needs changes): "make sure the inset button for undo all and keep all is mathematically correct corner radius" → round 52 (below).

## Review note, 2026-10-19

- **What changed:** new: what an agent changed in a turn, as a card with the turn's +N −N and a row per file that opens to its diff, with Keep and Undo for each and for all; Diff draws the unified diff.
- **Why:** the review step every agent chat has (Cursor's edit cards and review bar, Codex's patch summary); Keep or Undo keeps the person in charge of each change.

## Cleanup pass, 2026-10-19 (owner, round 49)

The agent chat's shared rules (all five families):

| Rule | Value | Basis |
|---|---|---|
| Lines in the transcript | the reply's type (text-lg); 4 between a line's parts | Message; Cursor ToolCallLine gap 4 |
| Cards (Edit summary, Plan) | one size, text-base; sm buttons | Cursor: cards 13 under a 14 reply |
| Card frame | the card edge at stroke-width, container corner, surface fill | Code block |
| Card column | text 12 in: Menu's list padding 4 + the row inset 8 | Menu; Cursor card header 0 12 |
| Card head | one row tall, no rule under it (2026-10-25); a trailing button (row − control) / 2 from the end, never under 4 | Code block's header |
| Card rows | Menu rows: row height, row inset, row corner, row plate (pressed: bg-component-pressed), Menu's row gap `gap-row` (12, compact 8) so a label after the icon slot lands on the list column, and `ui-row-gap` (2, compact 0) between rows | Menu (`--_menu-gap`, surface.css) |
| What a line opens | 4 under the line, on a 1px rail with its content 12 in | Cursor content gap 4; Claude Code's rail at 12 |
| Backplates | one: the row plate under the pointer or focus | Menu |

Changed here: the card's text drops to text-base (it mixed 16 titles, 14 buttons, 13 code and 12 diff); the head is a
row tall with its title 12 in and the buttons 4 from the end (was 6 × 8 padding); file rows are Menu rows (were 2 × 6
with a 2px button inside); the diff sits 4 under its row, as wide as the row plate (was 2 2 6). The Diff takes Code
block sm's metrics and diff paint: a + / − marker in the vivid inks instead of a 3px strip (Cursor's), so Area draws
one diff; its frame is Code block's edge and its corner the row's (concentric with the list: 12 − 4); numbers, marker
and text are one grid, so columns line up on every line; the fold starts where the numbers do.

## Review note, 2026-10-19 (round 50)

- **What changed:** one text size across the card, a head one row tall, files as menu rows, and everything starting on
  one edge 12 in. The diff now looks like Area's code block diff (a + or − beside each changed line, its frame and type)
  instead of a coloured strip.
- **Why:** the card mixed four text sizes and several one-off insets; Area already had a diff in Code block, so this
  one follows it.

## Round 51 coherence pass (2026-10-19)

Interaction states, checked one by one:

| State | Before | Now | Basis |
|---|---|---|---|
| Undo / Keep hover on a hovered row | their plate was the row's grey: no visible hover | muted ghost buttons, default ink on hover and press | Nav's and Board's row-action rule (cohesion test, now covering this) |
| row pressed (name) | no press state | the pressed plate | Menu rows |
| actions' backing | always the hover grey | follows the row's current plate | — |
| chevron | snapped open | turns on `fast` ease-out | MOTION.md |
| diff that scrolls sideways | not reachable by keyboard | a focusable region with the focus ring | WAI: scrollable regions take focus |
| focus on the name | the row's inset ring | unchanged | — |
| touch | actions always shown, in flow | unchanged | — |

## Review note, 2026-10-19 (round 51)

- **What changed:** Undo and Keep on a row now darken their text when you point at them (before, their hover was the
  same grey as the row, so nothing showed); a row darkens while pressed; the chevron turns; a wide diff can be scrolled
  from the keyboard.
- **Why:** you asked for every interaction state to work; these follow how Area's nav rows, board cards and menus
  already behave.

## Round 52 (2026-10-19)

Concentric corners (owner: "make sure the inset button for undo all and keep all is mathematically correct corner
radius"). A button set into a corner takes that corner less its inset: Undo all / Keep all, at the card's top-end,
take the card's corner less the border and their inset (at the default 12 − 1 − 4 = 7; Button's own 6 left a wider
ring at the corner than along the edges); a file row's Undo / Keep take the row's corner less theirs. The inset itself
is what the row leaves around a small control, never under 4. The head is a small control plus that inset above and below, whether or
not its buttons are showing (Code block's header rule), so Keep all does not shift the card; at the gallery's type
that is 36, a little taller than Plan's one-row head. Under the Sharp radius setting (no concentric corners)
buttons keep their own corner.

## Review note, 2026-10-19 (round 52)

- **What changed:** Undo all and Keep all now have corners that follow the card's corner exactly, so the gap around
  them is even; the per-file buttons follow their row's corner the same way.
- **Why:** you asked for mathematically correct corners: a button inset into a corner takes that corner less the inset.

## Review note, 2026-10-19 (round 55, design-system audit)

- **What changed:** File rows sit on Menu's list column (12 at Default, unchanged at Compact) with Menu's 2 between rows; a pressed name takes Menu's pressed fill; the closed chevron mirrors in right-to-left text; the row buttons' corners use the same clamped inset as their padding. A file's `state` is now `status`, it can be controlled (`open` / `onOpenChange`), and Diff takes `aria-label`.
- **Why:** The audit found the rows used 8 instead of Menu's row gap, press used the selected step, and the chevron and corner rules differed from Accordion's and Queue's.

## Review note, 2026-10-19 (round 56)

- **What changed:** The head's seam takes `border-decorative`, Code block's header seam (it was `border-divider`, #e2, darker than the #ee frame).
- **Why:** you asked on Edit summary whether the frame and the divider were meant to differ. They weren't: DESIGN_SYSTEM.md says a rule inside a container is never darker than the container's edge, and seams inside a card take the seam colour. The same seam was fixed wherever it appeared.

## Review note, 2026-10-20 (round 62)

- **What changed:** Its file rows and buttons now take the plate made for its raised card, and the diff inside does the same. In light at the default settings nothing moves (there the raised plate equals the page's);
  in dark and on a grey page its hover, selected and pressed plates are now the same step from this surface as every
  Card's and Menu's (dark: #272727 on #121212, was #212121).
- **Why:** you asked that hover colours come from rules, not one-off fixes. The rule is now written (DESIGN_SYSTEM.md,
  Layers: a component that paints a ground declares it in layers.css) and enforced by a test; this family painted a
  raised ground without declaring it.

## Review note, 2026-10-22 (round 67)

- **What changed:** stacked rows sit 1px apart (were 2px at the default size, and touching at Compact). Keyboard focus is the brighter indicator blue (#0160d9, was #004cb0), as everywhere since the state settings.
- **Why:** you asked for the gap between nav items to stay the same and not disappear at Compact. ChatGPT's and
  Notion's sidebars put their rows 1px apart, so `ui-row-gap` is now 1px at every type size and density, for every
  family that stacks rows. The focus colour is your pick on the state page (2026-10-21).

## Review note, 2026-10-26

- **What changed:**
  - No line under the head (2026-10-25). The first file starts right under the title and counts.
  - A file's diff sits 4 below its row in a bordered box whose edges are on the card's text line, under the title and
    file names (option C, as Cursor's opened edit). It was a bordered box 4 inside the card's edge.
  - Added and removed lines take the diff's own tints, the solid status colours mixed into the ground (a clear pink
    and green in light, about a quarter-strength red and green in dark), not the status surfaces.
  - The folded-lines row keeps the sans, as Cursor's does.
- **Why:** you dropped the line under Code block's header, then asked for Edit summary, Queue and Plan to match. In
  rounds 72 and 73 you found the box's margins tight, asked whether its edges should align to the text, and could not
  tell the red rows from the green. Cursor, read from its app on 2026-10-26, puts the diff in a box on the text
  (margin 4, 1px stroke, radius 6, the editor's ground, sans separator); you picked that over edge to edge (A) and a
  grey box (B). The status surfaces were near white in light and near solid in dark, so the diff has its own tints.

## Review note, 2026-10-26 (interaction pass)

- **What changed:** A file's diff eases open and shut on Accordion's recipe; a closed diff stays in the page, hidden, so the file's name points at it.
- **Why:** It snapped, and while closed the name's aria-controls pointed at nothing. You asked for the Slider's motion and detail pass on every component; measured across all 118 families ([the pass](../research/interaction-pass-2026-10-26/README.md)).

## Review note, 2026-10-28 (round 82)

- **What changed:** the head's counts sit 4 after the title, the gap a file row has between its name and its counts
  (was 8). Undo all and Keep all stay at the end.
- **Why:** side by side, "Title  +3 −1" read looser than "Item one +2 −1" under it; one card, one name-to-counts gap.
- **Verdict:** approved (owner, 2026-10-29, review page round 82); Complete.
- 2026-11-01 · owner ("Yes, fix fills", colour system study, docs/research/color-system-2026-11-01): The fold painted `bg-subtle`, which equals the page at Layer contrast 0 (the default), so it vanished in both modes → `bg-well`, the recessed tone never closer to the page than the page's control fill (#f9f9f9 / #161616 at Layers 0, unchanged from Layers 50 in light).


## 2026-11-02: variant plain

Owner, in the Chat kit (Labs › Chat): "the tracker, do they need containers? the containers look off, and out of place, not
even padding around them, gaps look either too big or too small". Measured in docs/research/chat-kit-2026-11-02: the
references' turn summaries and tool rows carry no box (only an opened output does), and grouped tool rows sit unboxed, and in Area's turn the boxed Edit summary sat 27 (text to text) from the line above against a Step's 13. `variant`
(surface, the default and unset; plain) is Area's name for a frame that can go (Calendar, Description list). Plain drops
the border, fill and corner and the list's 4 padding, and hangs the edit summary one row inset into the margin, so its
words start on the text edge around it and its row plates hang outside it (as Nav's and Message actions' do); its head is
the text's line and its last row's half-leading hangs past its foot, so the words above and below are the turn's gap
away. A plain edit summary is not a raised ground (layers.css). The diff (Edit summary) and nested steps (Plan) keep
their own grounds.

## 2026-11-02: figures at the secondary step, a file's icon and folder

Owner: "the text size of the numbers on the right look way bigger than the left ... can you look into the code changes
design?". Every figure in a tracker (Plan's count and meta, Step's meta, Edit summary's +N −N) is metadata, the ramp's
secondary step (`text-sm`, 12 at type 13) on the row's line: the face's figures are cap height and tabular, so at the
label's 13 they read a size up. A file row takes `icon` (its kind's 16 glyph, muted, before the name) and splits a path:
the file's name first, its folder after it, muted and cut from its start, so the part that differs leads.

## 2026-11-04: read on its glyphs (Q-T2)

Owner, "Apply both" on Kit Type Decisions (artifact KeEDPx5sUTQXE6iKtu6sw1; docs/research/kit-type-2026-11-04). Plain gives back its head's half-leading at its top, and its last row's at its foot while the last file's diff is closed (a diff is a frame). A head that carries Keep / Undo is a control row and still sits a little lower (19.6 under a Step group, measured). Test: `packages/react/tests/type-rhythm.test.mjs`.

## 2026-11-04: margins kept apart

Plain is its own block formatting context (`display: flow-root`, 2026-11-04 kit pass, as Plan's): the file list's negative foot had collapsed into its glyph margin, so the block after it sat 19.4 under the last row against 16. Measured after: 16.

### 2026-11-07 · Change words (components audit D6)

The counts and the Diff speak the shared change words (Governance § 4, "Change words"; `CHANGE_STATUSES`, `CHANGE_MARK` in packages/react/src/components/change-status.ts). `deleted` replaces `removed` on EditSummary and EditSummaryFile (the count) and on
DiffLine `kind`; `removed` stays a deprecated alias for one release. The part is `__deleted` (`__removed` kept beside it
in the stylesheet), the line modifier `--deleted` (`--removed` kept), the hidden words "N deleted" and "Deleted:". The
counts read `fg-change-added` / `fg-change-deleted`, which are the success and danger inks: no visible change.

## Design changes, 2026-11-08 (the chat workflow study, P2)

What changed: a design row, `EditSummaryChange` (`name`, `property`, `from`, `to`, `status`): a Menu row's metrics with
nothing to press, the name in the default ink (up to two thirds of the row) and the property from → to after it, a line's
gap (4) away, muted, cut first. No counts and no actions of its own; the summary's Keep all and Undo all settle it, and a
settled row goes quiet as a file's does (undone: struck). `added` and `deleted` are optional: leave both out for a
summary of design changes. `code` folds the files (EditSummaryFile rows) under a Show code row at the list's foot, a
file row's plate, press and ring, its label muted (hover moves the plate, never the ink), the files' +N −N after it (the counts leave the head)
and the chevron turning on fast; `codeLabel`, `codeOpen` / `defaultCodeOpen` / `onCodeOpenChange` as a file's open.

Why: the chat workflow study measured three references that all report edits as files with +N −N and code to approve;
a designer judges a corner by its value and by looking at it. Area's Design view already logs changes as component,
property, from and to, so the agent's log (electron/agent.cjs `log_changes`) uses the same words.

Not built: the optional before and after picture on a design row (proposed in P2). A code change has no drawn "before"
the chat can show yet; the stage shows the after.

Tile: Design changes (`GalleryEditSummaryDesign`). Checks: styles build parity, `npm run typecheck`, `check:docs`.

## Comments on lines, 2026-11-10 (the Changes view; docs/research/desktop-app-analysis-2026-11-10, T3)

What changed: Diff takes `onComment` and `notes`. With `onComment` each line gets a + button at its start: Glyph `add` at
12 in a square of the line's height (18; compact 16), the hover fill over the code ground so the number under it doesn't
show through, the row's floor corner, shown while its line is hovered or it has focus (a file row's Undo and Keep work
the same way), always on touch, where it sits at the line's end. `notes` are rows under their lines: text-base in the
interface sans on the diff's own ground (`bg-code`, inherited), a hairline (`edge-blocks`) above and below, 4 by the diff's inline inset, as wide as the
diff's view (the Diff is an inline-size container) and sticky at its start. The content is the caller's.

Why: the Changes view lets a person say something about one line and send it back to chat. The references that review
an agent's changes put a + on the line (ChatGPT's review) rather than a separate comment form.

Values: no new literal. The button's size is the diff's line height, its glyph `icon-xs`, its corner `radius-floor`,
its fills `bg-component-hover` and `bg-component-pressed` over `bg-code`; the note uses text-base and space-4. Not
measured from a capture: the references' + was read from their behaviour, not their CSS.

Not built: a side by side layout. It needs about twice the Inspector's width to be read.

Tile: Variant / diff, comment (`GalleryDiffComment`). Checks: `npm run typecheck`, `check:docs`, `check:playgrounds`.

- 2026-11-11 · system evaluation B2.3 · a file row's gap is Menu's, `ui-cluster` (8, Compact 6; was `gap-row`).

## Review note, 2026-11-11 (type rules, plan A9)

- **What changed:** Diff's lines take Code block sm's `text-xs-code-leading` (11/16 at type 13 at every density); they were 17 (plan A9.9).
- **Why:** the system evaluation's type rules (docs/research/system-evaluation-2026-11-11, section 5, A9), owner-approved
  2026-11-11; the rules are in DESIGN_SYSTEM.md ("Ink and weight", "Size and shape", "Text pairs") and the type skill.

### 2026-11-13 · One chat card (system plan, Phase 2, B1.3)

- The frame is the chat card (`surface.css`): its corner (16 at the default, 14 at Compact), rows 4 from the outer edge
  with the edge counted once, so the words and the head's title start 12 in (were 13), a one-row head, a strong title.
- Edit summary's head is one row (30 at the default, was 34); its buttons centre in it.
- Diff's corner takes the frame recipe's nested floor: 8 at the default (was the floor's 4, 16 − 12; VS1, VC19).

## Shared bars and corners (plan B4), 2026-11-14

- B4.2: the head's buttons and a file row's are corner controls: as far from the end as from the top, (row − control) / 2 (the end was floored at 4, which held only while the head was 34), concentric with the card (16 − 3 = 13 at the defaults, was 11) and with the row (8 − 2 = 6, was 4). B4.4: the head is the same row as the collapsible head, 30 at the defaults (34 before wave 1), without a chevron.

## Selection paint (plan B7.4), 2026-11-14

- Diff's changed lines read `bg-change-added` / `bg-change-deleted`, the pair Code block shares (same paint).

## State paint (plan B7.11), 2026-11-14

- File actions and the Diff's comment + hide only inside `@media (hover: hover)`; on touch the + sits at the line's end, shown.

### 2026-12-22 · Words sit on their icon's centre (SF-17)

- System review: words beside an icon, a mark or a Button took an untrimmed line, so they sat 0.26 to 0.62 high of it. They take the line slot (`inset.css`, "One centring model"); heights are unchanged. Measured by `scripts/rendered/rules/cap-centring.mjs`.

### 2026-12-22 · One quiet row action (SF-31)

- The rule moved to `button.css`, shared by the four. Queue's and Edit summary's action now holds the default ink while a menu it opened is open.

### 2026-12-22 · Plain: one inset (SF-37)

- The plain head and rows share the row inset; the head stood 3 inside the rows on both sides.

### 2026-12-22 · Show code eases open (SF-39)

- The files open and close on the shared disclosure recipe (accordion.css); they landed at once.

### 2026-12-22 · Revealed at once (SF-41, D-58)

- What a hover reveals (actions, a handle, a remove, a chevron, a bar) arrives at once and leaves on a fade; it faded in. One rule for every family: docs/MOTION.md, "Hover-revealed actions".

### 2026-12-22 · Row plates concentric with the card (D-58)

- A row's plate takes the card's corner less the 4 it stands in: 12 in the 16 card at the default (it was `radius-row`, 8, so the gap to the card opened in the corner). A row's actions are concentric with that plate, 10 (they were 6).
- Owner, 2026-12-22: "the inset concentric corner radius pairing here for the backplates look wrong, can you make sure that is addressed". One rule: surface.css `--_chat-row` and inset.css, "A corner control".

### 2026-12-22 · Right to left (SF-25)

- Numbers, codes and keys keep their order in every direction; a mark centred by a physical translate is placed physically; a submenu stays on its row. One rule each: docs/DESIGN_SYSTEM.md, "Right to left"; measured with Hebrew text in `tests/behaviour/suites/environments.test.mjs`.

### 2026-12-23 · Focus after a row goes (SF-48)

- A control that takes its own row away hands focus on through `focusAfterRemoval` (focus-after.ts): the next row's same control, else the one before, else what the list belongs to, also when the removal is saved first. Never the page.

### 2026-12-23 · A stop only while it scrolls (SF-49)

- The scroller is a Tab stop only while it has something to scroll (`useScrollStop`, scroll-stop.ts), and a named one is a region: Scroll area by `viewportProps`, Code block by its title, Table by its name or its caption. A focused region that stops scrolling keeps focus until it leaves. The chart's hidden table is no scroller, so it adds no unseen stop.

### 2026-12-23 · The ring whole, and no control that does nothing (CD-2, CD-21)

- The row's focus ring is drawn over the row (`::after`). It was the row's own outline, and the actions' backing covered its end, about a third of it.
- A file without `diff` has nothing to open, so its name is text, not a button. Undo and Keep show only with `onUndo` and `onKeep`. A row with nothing to press takes no hover plate, as a design row takes none.
- When a settled file has no name button, focus goes to its row, which wears the same ring. `onOpenChange` passes the click as a second argument (D-52).

### 2026-12-27 · `onCodeOpenChange` passes its event (K-10)

- `onCodeOpenChange(open, event)`: the second argument is the fold's click. A handler that takes one argument is unchanged.

### 2026-12-30 · A cut name read in full (T-11)

- A file's name or folder cut by the row shows its whole text in the browser's tooltip under the pointer, only while it is cut and never over a `title` the page gave (`cutTitle`). Keyboard users do not get it. Behaviour suite `cut-title`.
