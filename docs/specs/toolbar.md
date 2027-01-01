# Toolbar spec

**Captures:** `docs/research/captures/toolbar/` (Area tiles light and dark; Figma toolbelt: `figma--bottom-toolbar`, `figma--tool--rest`, `figma--tool-group--{selected,hover,chevron-hover}`, `figma--mode-switch--{rest,hover}`)
**Peers:** Button (the commands), Button group, Segmented (a mode switch inside a toolbar), Menu (the overflow; floating lift), SplitButton (the same trigger-and-menu model), Separator, Panel (host surface)

## Owner decisions

- 2026-09-27 (second message): "the toolbar segmented control stroke looks wrong, why is the
  stroke so inset? shouldn't that be a segmented control?" → the track group variant is removed;
  one-of-several choices are a Segmented control in the toolbar (its options join the toolbar's
  roving). Figma's tool groups are icon-only ghost SplitButtons (tool + chevron, 1px apart, no
  divider). Separators keep the command height (earlier owner references); Figma's toolbelt
  divider runs the full 48 (`figma--bottom-toolbar`), recorded as the alternative.

- 2026-09-27: "can you use strokes for the selected states? or real segmented controls, the
  drop shadow only visual doesn't really fit in the design system" → a pressed toggle keeps
  Button's selected fill (`bg-component-active`); a track group is painted as Segmented
  (`bg-subtle` groove with a decorative hairline, chosen option `bg-surface` with the
  `edge-selected` stroke and `shadow-1`). The Figma plate shadow is gone.

- Before 2026-09-24 (moved from [prior decisions](PRIOR_DECISIONS.md)):
  [Primer ActionBar CSS](https://github.com/primer/react/blob/main/packages/react/src/ActionBar/ActionBar.module.css):
  command sizing follows the control tier. Area's surface toolbar adds 4px around full-size
  commands; the plain variant adds no surface inset. This does not imply parity with
  Primer's responsive overflow implementation.
- 2026-09-26: **Neutral by default, accent by override** (DESIGN_SYSTEM.md). Toolbar commands
  are neutral ghost Buttons; nothing in Toolbar paints accent.
- 2026-09-26 (second pass): decide every open item with the most calculated option
  consistent with the system. For Toolbar: separators take the new `border-divider` role
  (audit decision 7); command height stays the control tier (decision 18). *Separator paint
  superseded 2026-09-27 (owner): `border-decorative`, the bar's seam role.*
- 2026-09-27: **redesign from Figma's toolbar**, with three reference shots (a text-formatting
  bar with soft font and size fields, pressed B / I / U and an alignment track, light and dark;
  a composer with a formatting row; a round tool tray). Supersedes the third pass's kept
  values: the surface bar takes Figma's 8 inset and floating shadow, a pressed toggle rises as a
  plate, one-of-several toggles sit in a track, and separators span the commands. Every
  component gets an enlarged Pass review; this is the first pass validated in Claude in Chrome.
  *The raised plate and the track were superseded the same day (entries above): pressed
  toggles take Button's selected fill and the track group was removed.*

- 2026-11-07: components audit, "Take all recs": N14 Hover action bar is built as Toolbar's `floating` boolean, not a
  new family (review page St7jcEipvPoa3GvSwnAvBT).

## Job and boundaries

Toolbar groups commands into one tab stop with arrow-key movement, optional groups,
separators and an overflow menu for secondary commands. It does not choose a value
(Segmented) or join edges (Button group). Its overflow is a Menu of MenuItems (audit A-8 / S16,
owner 2026-09-30); this supersedes the earlier "a disclosure of Buttons, not a Menu" decision.

**Hover action bar** (`floating`, components audit N14, 2026-11-07). One to four actions on a row or a block (Open,
Copy, a language), over its top-end corner, shown while the row is hovered or holds focus. Intake: rung 6, a boolean on
Toolbar, not a new family. The job is a toolbar's (a few commands, one Tab stop, arrow keys) placed over its host and
revealed; the notes app's row "Open" bar and code-block bar (notion.md: 24 and 28 high, padding 2, radius 6, the small
floating shadow) and the chat app's message actions (`reveal`, `alwaysVisible`; chat-apps.md "Message") are the two
sources; neither needs anatomy, keyboard or semantics Toolbar lacks. It is not Selection bar (actions on a selection,
present only while something is selected) and not a row's Menu or Context menu (a list of commands from a trigger).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| variant | plain (default), surface | Inside an existing surface, or on its own over the canvas | Owner (prior decision); Figma's bottom toolbar is a surface bar (`figma--bottom-toolbar`); Notion's view toolbar icons sit plain (`button/notion--toolbar-icon`) |
| size | sm, md (default), lg | Control tiers of the commands | Primer (prior decision); gallery `sizes` |
| orientation | horizontal (default), vertical | Side rails | Gallery `vertical` |
| booleans | `fullWidth` | Span a panel row | — |
| booleans | `floating` | The hover action bar: over its parent's top-end corner, shown while the parent is hovered or holds focus | The notes app's row Open bar and code-block bar (notion.md); the chat app's revealed message actions (chat-apps.md) |
| composition | groups, separator, overflow | Gallery `default` | Figma: tool row, divider, mode switch; Primer ActionBar overflow |
| group variant | none (`track` removed 2026-09-27) | One-of-several choices are a Segmented inside the Toolbar | Figma's mode switch (`figma--mode-switch--rest`); owner reference (alignment) |
| state | pressed toggle (`Button selected`) | A toggled command keeps Button's selected fill (owner 2026-09-27; was a raised plate) | Figma's selected mode option; owner references (Bold) |
| content | fields (Select soft) | Font and size pickers in a formatting bar | Owner references; Figma's type fields |

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| figma | target product (primary for canvas tools, BASELINE) | Editor bottom toolbar ("toolbelt"): white bar with a lift, tool row, full-height divider, 4-option mode switch | figma.com editor, light, read-only, 2026-09-26 | evidence only | `figma--bottom-toolbar--rest--light` |
| figma | target product | Toolbelt tools and mode switch, by state: plain tool, tool groups (tool + flyout chevron) selected, hovered and chevron-hovered, mode switch at rest and with an option hovered | figma.com editor (a community-file copy in the owner's Drafts, nothing edited), Claude in Chrome, light, 2026-09-27; script fingerprint 091bb143 | evidence only | `figma--tool--rest--light`, `figma--tool-group--{selected,hover,chevron-hover}--light`, `figma--mode-switch--{rest,hover}--light` |
| owner | reference shots | Formatting toolbar (light and dark), composer formatting row, round tool tray | Pasted by the owner, 2026-09-27 | direction only (screenshots are not measured) | none |
| notion | target product | View-toolbar icon button, 28px, 16px glyph, muted ink | app.notion.com, owner's workspace, 2026-09-26 | evidence only | `button/notion--toolbar-icon--rest--light` |
| notion | target product | Date-filter popover (floating lift geometry) | earlier Calendar pass | evidence only | `calendar/notion--search-date-filter-popover--rest--light` |
| chatgpt | target product | Profile menu surface (lift) | owner's session, 2026-09-26 | evidence only | `baseline/chatgpt--menu--rest--light` |
| primer | design system (source) | ActionBar sizing | link above (prior decision) | MIT | none |
| area | this system | Redesigned gallery tiles, light and dark | localhost gallery, 2026-09-27 | — | `toolbar/area--{default,content-formatting,variant-plain,layout-vertical,sizes,behavior-overflow}--rest--light`, `area--{default,content-formatting}--rest--dark` |

The 2026-09-26 capture recorded the bar, divider and mode switch only; the 2026-09-27 captures
add the tools and their states. Figma's selected tool is its blue accent fill (rgb 13 153 255,
`figma--tool-group--selected`); Area's stays neutral (below). Figma's inspector has no
toolbar; its alignment row is a joined group (`button-group/figma--align-group`). Untitled UI
has no toolbar component ([reference](../research/untitled-ui-reference.md)).

## Anatomy

```
figma      div.toolbelt 512 × 48, radius 13, white, three-layer shadow (below)
  row      div, padding 8, gap 8 between tool groups
    group  div (display: contents): tool button 32 × 32 (padding 4, radius 5, 24px icon)
           + flyout chevron 16 × 32 (radius 5), 1 apart; each hovers on its own (#f5)
  divider  div 1 × 48, rgb(230), full height
  mode     fieldset 122 × 32 at 8px, #f5, radius 5, 2px padding and gap; options 28 × 28,
           radius 3; hover #e6; the chosen option is a separate white plate with a shadow
area       div.area-toolbar[role=toolbar]  owns: tier, inset (0 plain / 8 surface), radius, fill, shadow, 8 gap
  group    div.area-toolbar__group[role=group]  gap 8
    item   .area-button (ghost)  height/icon/text/radius from --_toolbar-*; pressed: Button's selected fill
    field  .area-select (soft)  as wide as its options
  sep      span.area-toolbar__separator  1px × command height, border-decorative
  overflow Menu (ToolbarOverflow)
    trigger .area-button (ghost, icon only)  Area `more` glyph (filled dots); a roving item
    menu    div.area-menu[popover=auto][role=menu]  MenuItem children; Menu's surface
```

Inset equation, surface: outer 48 = 32 command + 2 × 8 inset (Figma 48 = 32 + 2 × 8); radius
= min(8 + 8, 48 × 0.4) = 16, concentric (Figma 13 = 5 + 8). (The removed track group was
32 = 28 option + 2 × 2, option radius 8 − 2 = 6; Figma 5 − 2 = 3.)

## Measurements

`node scripts/capture-compare.mjs --slots shell,selected,mode,divider toolbar/area--default--rest--{light,dark}.json toolbar/figma--bottom-toolbar--rest--light.json toolbar/figma--mode-switch--rest--light.json` (trimmed), plus the Figma tool captures:

| slot · property | area · default · light | area · default · dark | figma · toolbelt | figma · mode switch |
|---|---|---|---|---|
| **shell** size | 387 × 48 | 387 × 48 | 512 × 48 | 138 × 48 (incl. 8 inset) |
| **shell** padding / gap | 8 / 8 | 8 / 8 | row 8 / 8 | 8 |
| **shell** radius | 16px | 16px | 13px | — |
| **shell** background | rgb(255, 255, 255) | rgb(29, 29, 29) | rgb(255, 255, 255) | — |
| **shell** shadow | 0 0 0.5px 18%, 0 3px 8px 10%, 0 1px 3px 10% (ring transparent) | same, plus 1px inset rgb(40) ring | 0 0 0.5px 18%, 0 3px 8px 10%, 0 1px 3px 10% | — |
| **item** size / radius | 32 × 32 / 8 | 32 × 32 / 8 | 32 × 32 / 5 (padding 4, 24px icon) | options 28 × 28 / 3 |
| **item** hover | rgb(243) (`bg-component-hover`) | rgb(51) | rgb(245) (`figma--tool-group--hover`) | rgb(230) on the track |
| **selected** | rgb(255) + 0 0 0.5px 30%, 0 1px 3px 15% | rgb(63) + same shadow | tool: rgb(13, 153, 255) fill | rgb(255) + 0 0 0.5px 30%, 0 1px 3px 15% |
| **divider** | 1 × 32, rgb(226) | 1 × 32, rgb(51) | 1 × 48, rgb(230) | — |
| **track** size / padding / gap / fill | 122 × 32 / 2 / 2 / rgb(245) | same / rgb(40) | — | 122 × 32 / 2 / 2 / rgb(245) |

Hover and pressed values in the Area columns were read from computed styles with the real
pointer in Claude in Chrome (tool hover rgb 243; track option hover `bg-hover`, 5% ink over
rgb 245; the selected tool keeps its plate and shadow under the pointer); those two hover
captures were lost with a frozen tab and are not in the folder. Other tiles:
`area--content-formatting` 477 × 48 (selects 143 and 73 wide), `area--sizes` sm 177 × 44
(radius 14, items 28 / 6, track 80 × 28), `area--variant-plain` 201 × 32 (no inset),
`area--layout-vertical` 48 × 128.

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| command size | Button tier (28 / 32 / 40) | Owner (prior decision, Primer); audit decision 18 | Figma's tools are 32 at its one size |
| command icon → label gap | Button's own, 6 at sm, md and lg; the toolbar no longer sets a child's `--_gap` (toolbar.css:47-55) | Peer: Button (audit S14) | Was the toolbar's gap tier, 4 / 8 / 8 |
| icon | 16 at md (Button's tier) | Button, Menu peers | Figma draws 24px icons in its 32 tools (4 padding); Area keeps the control icon ladder. Open: a canvas "tools" size |
| surface inset | **8** | Figma toolbelt (48 around 32); owner references | Was 4 (third pass) |
| surface radius | concentric: 16 at md | Radius rule, command radius + inset (Figma 13 = 5 + 8) | — |
| surface paint | `bg-surface`; the floating frame (`border-float` at `border-width`, drawn as an inset ring) and the Elevation axis's float role, `--area-shadow-float` (toolbar.css `--_toolbar-shadow`) | Every floating surface | Was Figma's four-layer toolbelt recipe, an exception to the float lift (audit S10), until minimal elevation (2026-10-13) |
| spacing | **8** between commands, groups and separators | Figma tool row 8 and 8 either side of its divider | Was 2 in a group, 4 between groups |
| separator | `border-width` × **command height**, **`border-decorative`** (toolbar.css:69; was `stroke-width` until the 2026-10-12 consistency pass) | Owner references (rule spans the controls); owner 2026-09-27: lighter stroke, the bar's seam role | Figma runs it the full 48. Was `border-divider` |
| hover | `bg-component-hover`, ink fixed | Shared rule; Figma #f5 | #f3 vs #f5: the shared plate wins |
| pressed toggle | **Button's selected fill** `bg-component-active`, kept under the pointer and while pressed (button.css:397-403; toolbar.css:56-62) | Owner 2026-09-27: a shadow-only plate is not a state the system draws anywhere else | Was a raised plate (`bg-surface` + Figma's mode-option shadow). Figma paints a selected *tool* in its blue accent; neutral (owner) |
| one-of-several | a Segmented inside the Toolbar (the `track` group was removed 2026-09-27) | Owner: "shouldn't that be a segmented control?" | Figma's mode switch is the same object |
| fields | Select soft at the tier, as wide as its options | Owner references; Figma's type fields | Select's form default is 16rem |
| overflow | ghost icon-only Button (`more` glyph, `aria-label` from `label`, default "More actions") opening a Menu in a native popover; Menu's surface and lift | Audit A-8 / S16 (owner 2026-09-30); SplitButton's model | Was a `details` disclosure of Buttons with its own surface (`toolbar.css`, removed) |
| floating place | absolutely over the parent's top-end corner, 4 from the top and the end (`space-4`); the parent becomes its containing block (`:where(:not(:root, head, body)):has(> .area-toolbar--floating)`, no specificity, so a host's own position wins; never the page's own `body`, whose place is the window already) | Derived, not measured: the ladder's smallest step (a 40 row holds the 30 bar with 5 to spare) | The notes app's bars sit in the block's corner; their offset wasn't read |
| floating inset | 2 with `surface` (`space-2`): at sm the bar is the small control plus 4, 30 at type 13 | the notes app's bars (pad 2; its row bar 24 high, code-block bar 28) | Area's small control is 26 at type 13, so the bar is 2 over the notes app's code-block bar |
| floating reveal | `opacity` 0 → 1 while the parent is `:hover` or `:focus-within`, or while one of its menus is open; lands at once, leaves on `fade-fast`; pointer events off while hidden; always shown without hover (touch) | Nav, Panel section and Code block `revealActions` (MOTION.md, Hover-revealed actions) | — |
| floating and Code block | Code block keeps its own revealed actions | — | Not a pure swap: its copy is centred on the first line of code (`--_code-copy-top`), sits on the block's ground, concentric with the block's corner, and is several Tab stops; a Toolbar would move it, add a frame and make it one Tab stop |
| overflow placement | horizontal bar: below, end-aligned; vertical: to the right, start-aligned; clears the toolbar box by 4 (shared `clearToolbar`, as SplitButton's tool menus) | Figma's toolbelt: menus 4 from the bar | — |

## States

| State | Slot · property changes | Evidence |
|---|---|---|
| command hover / pressed / disabled | Button's states (neutral ghost: #f3 / #ee / 50%) | [button.md](button.md) |
| command selected (toggle) | Button's selected fill (above), kept under the pointer | `area--default--rest--*`; Chrome computed styles |
| overflow trigger hover or open | ghost Button's states; ink fixed | [button.md](button.md); not captured |
| focus-visible | 2px focus ring on items (Button's), the overflow trigger and the toolbar root (`toolbar.css`) | not captured |
| floating, hidden | `opacity: 0`, no pointer events; still in the tab order (where hover exists) | — |
| floating, shown | the parent hovered or holding focus, or a menu of the bar open | — |
| overflow open | Menu below (horizontal, end-aligned) or to the right (vertical, start-aligned), 4 from the bar | not captured since the change (earlier `area--default` capture shows the disclosure) |

## Behavior and accessibility

`role="toolbar"`, `aria-orientation`; the root is one tab stop that forwards focus to the
last-focused or first enabled item (`Toolbar.tsx:49-65`). Arrow keys (RTL-aware), Home and
End move without activating (`Toolbar.tsx:25-47`). `ToolbarItem` marks focusable children.
Separators have `role="separator"` with the cross orientation. Overflow's trigger is a
roving toolbar item named by `label` ("More actions") that opens a Menu (`aria-haspopup="menu"`,
native `popover="auto"`); Menu's keys, Escape, light dismiss and focus return apply. Children
are MenuItems (breaking: they were Buttons). Figma's mode switch is a
`fieldset` of radios with a visually hidden legend; Area's equivalent is a Segmented placed
inside the Toolbar (the `ToolbarGroup variant="track"` of toggle Buttons was removed 2026-09-27).
Composites take the toolbar's tier: `size` reaches SplitButton, Segmented and Select through the
`ToolbarSize` context (`toolbar-context.ts`) when they set no `size` of their own; direct Buttons
take it through `toolbar.css`. Forced colours paint the separator `ButtonText`
(`forced-colors.css`, with the joined-button dividers).

A `floating` bar is hidden by opacity only, so it stays in the tab order: Tab reaches it, and focus inside it is focus
inside its parent, which shows it. It is one Tab stop like any Toolbar. Give it an `aria-label` naming what it acts on
("Item one actions"). Its actions should also be reachable another way (a menu item, a shortcut): a hover bar is a
shortcut, not the only path.

## Peers and consistency

| Peer | Shared role | Area value in peer | Toolbar | Match / reason |
|---|---|---|---|---|
| Menu, Popover, Select picker, Dialog, Toast, Calendar, ColorPicker, Command palette | floating lift | `--area-shadow-float` over the 1px floating frame (Dialog and Command palette take the modal role) | the overflow is a Menu | match |
| Menu / Popover | floating radius | `radius-container` 12 | 12 | match |
| Panel | docked surface | `shadow-2`, decorative edge | surface toolbar floats on Figma's bar shadow | the bar floats over a canvas; Panel docks |
| Button (neutral ghost) | transparent command hover | `bg-component-hover` | trigger same | match |
| Separator; Panel and Code block rules | divider paint | Separator `border-divider`; Panel and Code block `border-decorative` | `border-decorative` | matches the rules inside containers (owner 2026-09-27); Separator is firmer. Button group's seam is `edge-control` (button-group.css:11), a control seam |
| Segmented | one-of-several choice | Segmented itself, placed in the Toolbar at its tier (`ToolbarSize`) | same component | match (the track group was removed) |
| Button | pressed toggle | `bg-component-active` fill, kept on hover | same | match (owner 2026-09-27; was a raised plate) |

## Visual pass

Validated 2026-09-27 in Claude in Chrome: Area's gallery tab beside Figma's editor, both at
100%, zoomed screenshots of the same regions.

- **Against Figma (light):** bar height, inset, shadow and the concentric corner read as the
  same object; the raised plate and the track are indistinguishable from Figma's mode switch.
  Area's selected tool is a neutral raised plate where Figma's is blue (owner rule). Area's
  glyphs read smaller: Figma's toolbelt draws 24px icons, Area keeps its 16px control icons.
- **Against the owner's references:** the formatting bar (soft font and size fields, pressed
  Bold, alignment track) matches their structure in light and dark; in dark the pressed plate
  is `bg-component-active` (#3f) on the #1d bar, as the dark reference lifts with fill.
- **Defect found and fixed:** in the formatting tile the selects took Select's 16rem default
  and groups shrank below their content, so the alignment track overlapped the style group.
  Selects in a toolbar now hug their options and groups never shrink (`toolbar.css`).
- **Peers:** hover is the shared row plate (#f3), as on Button, Menu and Nav; the raised plate
  is Segmented's selected construction with Figma's stronger shadow. Open: whether Segmented
  adopts the same shadow (it uses `shadow-1`).

2026-09-27 re-check after the Segmented and SplitButton change (Claude in Chrome, Figma toolbelt
beside the gallery's Tools tile): tool and chevron plates, 8 between tools and one divider match;
Area's chosen tool is neutral where Figma's is blue (owner rule); Area's icons are 16 in 32
plates where Figma's are 24; the mode switch reads as the same object, with Area's selected edge.

## Settled questions

The third pass's kept values (4 inset, `shadow-1`, icon-height separator) are superseded by the
owner's redesign (2026-09-27, Owner decisions).

## Verification

Compared the redesigned `toolbar/area--*` tiles (light and dark) with the Figma toolbelt
captures; hover and pressed checked with the real pointer in Claude in Chrome. Build, manifest
parity, token references and the React tests pass. Unverified: Figma's dark theme (switching it
needs the owner), keyboard focus ring in the new track, a screen reader on toggle and track
semantics (toggles are `aria-pressed`; a track is not a radio group).

## Motion and interaction, 2026-10-07

Toolbar owns no motion. Tool hover, press and selection are Button's (instant in, `duration-fast`
`ease-out` out; `button.md`, "Motion and interaction, 2026-10-07"), so choosing a tool fills it at
once and the previous tool's fill fades. Tool chevrons are Split button's (`rotate` over
`duration-fast`, `ease-out`) and, for icon tools, now draw the 12 line (`split-button.md`). The bar's
focus ring is an outline and is instant. The surface bar's halo is a soft `box-shadow` by spec, not
a hairline, so it is not a crispness risk.

Verified on `/toolbar.html` (computed styles): no transition on the bar, every command's height
and y are whole pixels, selected tools report `transition-duration: 0s`, icon tool chevrons are 12
with `data-area-glyph-size="12"`. Some bars are centred at x .5 in the docs specimen; layout snaps
them.

## Feedback log

- 2026-09-26 · cohesion audit → overflow content `shadow-2` → floating lift (0 20px 24px,
  0 5px 8px) → `toolbar/area--default` (open overflow) and the Notion popover capture.
- 2026-09-26 · second pass (Notion, Figma; owner: decide all open items) → separator
  `border-decorative` → `border-divider`; sizes tile added; surface elevation, inset and
  separator length recorded as open → `figma--bottom-toolbar`, `button/notion--toolbar-icon`,
  `area--{default,sizes}`.
- 2026-09-27 · third pass → open questions settled, values kept (4px inset, `shadow-1`,
  icon-height separator) → [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open).
- 2026-09-27 · owner: "look at the figma toolbar, and redesign the toolbar" (three reference
  shots) → 8 inset, Figma's bar shadow, 8 spacing, command-height separators, raised pressed
  plate, `ToolbarGroup variant="track"`, selects hug their options; tiles Tools, Content / text
  formatting, Behavior / overflow → `figma--tool*`, `figma--mode-switch--*`, `area--*` light and
  dark; validated side by side in Claude in Chrome.
- 2026-09-27 · owner: shadow-only selected plate doesn't fit → pressed toggles use Button's
  selected fill; track = Segmented's paint (stroke on the chosen option) → headless Edge
  screenshot of the Tools tile. The Validated entry predates this change.
- 2026-09-27 · owner: segmented stroke, Figma's tool dropdowns, divider lengths → track removed for
  Segmented, split tools as ghost icon SplitButtons, one roving order across them → captures
  `figma--split-tool--*`, `figma--toolbelt-row`; keyboard checked (Move → Move tools → … → Dev
  Mode, Home, End wrap; ArrowDown opens a tool's menu).
- 2026-09-27 · owner: keep the separator's height, lighter stroke → `border-decorative` (was
  `border-divider`), the seam role Panel and Code block rules now use; Sizes split into one tile
  per size.
- 2026-09-30 · audit S10 (owner) → the overflow reads the Surface axis role `--area-shadow-float` (same recipe; `none` under Flat; toolbar.css:76); the surface bar keeps its own four-layer recipe as a documented exception (toolbar.css:33).
- 2026-09-30 · audit S14, S15a (owner) → a command's icon-to-label gap is Button's own 6; the toolbar no longer overrides `--_gap` (toolbar.css:47-55; was 4 / 8 / 8). Segmented's selected thumb takes `bg-component-active` in dark, the same fill as the toolbar's pressed plate (peer row).
- 2026-09-30 · audit A-8 / S16 (owner) → ToolbarOverflow is a ghost icon-only Button (`more` glyph) opening a Menu of MenuItems in a native popover, SplitButton's model; horizontal bars open below end-aligned, vertical to the right start-aligned, 4 clear of the bar (`clearToolbar`). The `details` disclosure, its CSS (overflow, overflow-trigger, overflow-dots, overflow-content) and manifest elements are removed.
- 2026-10-01 · audit A-7 → a Toolbar's `size` reaches SplitButton, Segmented and Select through the `ToolbarSize` context when they have no size of their own → toolbar-context.ts, Toolbar.tsx.
- 2026-10-01 · audit A-9 → forced colours paint the separator `ButtonText` (it is a painted box) → forced-colors.css.
- 2026-10-01 · compact pass round 5 → the surface inset and the group gap read `ui-cluster` (8, compact 6); the concentric corner follows (16, compact 12). Default unchanged. docs/research/compact-pass-2026-10-01.md.
- 2026-10-04 · quality pass after the one corner setting → the surface corner is the commands' corner plus the inset, capped at a pill (16 at the default, compact 12; a pill at Pill); the radius rewrite had capped it at a 48px control's own corner, 12, which broke concentricity (`toolbar.css`). `docs/research/radius-audit-2026-10-03.md`, "Quality pass".
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → no toolbar change; tools take Button's instant-in, fast-out rule and Split button's chevron.
- 2026-10-12 · consistency pass (owner: "a consistency and cohesion pass on all the components ... stroke values and how they are used") → the separator is `border-width`, a seam in the bar like Panel's and Code block's rules (was `stroke-width`) (toolbar.css). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-14 · owner: "continue working on the next axis" → Surface is one number, the frame's width: `1` (Default) or `0` (Borderless) (was `outlined` / `borderless`; axes/surface.ts). At 0 the floating (`surface`) toolbar lists the Surface axis's `shadow-edge` first in its box-shadow, ChatGPT's frameless-menu edge (`0 0 1px` black 62%, and in dark an inset `0 0 1px` white 20%; captured 2026-10-13), so it keeps an edge at Elevation 0 and in dark, where it had none. Owner approved ("go with your recs"), review https://claude.ai/artifact/L4TCF2W5zcjvBK7xZmaDBN (docs/research/surface-2026-10-14.md).
- 2026-11-07 · components audit N14 → `floating`, the hover action bar: over its parent's top-end corner, 4 in; 2 inset
  with `surface`; revealed on hover or focus within as Nav's, Panel's and Code block's revealed actions; tile Variant /
  floating; Code block not swapped (not a pure swap, Decisions). Cohesion test "hover-revealed actions hide by opacity".
  Checked in the built renderer in a browser (`desktop-dist`): hidden at rest, shown on hovering its row and when focus
  enters it by script; the bar 30 high, 5 from the row's outer top and end (4 inside its 1 border).

## Review note, 2026-11-07 (components audit N14)

- **What changed:** Toolbar gains `floating`: a small bar of one to four actions over a row's or a block's top-end
  corner, shown while it is hovered or holds focus. Hidden, Tab still reaches it.
- **Why:** you took the audit's recommendation; it's a toolbar placed over its host, so it is an option, not a new
  family. Code block keeps its own copy, since swapping would move and frame it.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** In dark it paints the floating ground (`bg-float`, plan A7.2): a step above the layers under it, #0c0c0c on the near-black page at the defaults (was `bg-surface`, the page's own #020202); light is unchanged. Its dark edge is one line (plan A7.1): the frame takes the dark rim's strength (16% at Shadow 8) and the rim is no longer drawn outside it, where it had made a two-tone 2px edge. (the floating surface)
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## Corner and the frame recipe (plan B1.1 hand-over), 2026-11-14

Toolbar keeps its own corner, min(commands' corner + inset × concentric, height / 2 + inset): the frame recipe's
*around* role (held + mat × concentric) except for its cap. The around role stops at the container corner (16 at the
default); a toolbar is a bar of controls and becomes a pill when its controls are (Pill: 19 at md), which the container
cap would stop at 16, leaving pill buttons in a rounded bar. At every Corner below Pill the two give the same value.

### 2026-11-14 · Shared parts, leftovers (system plan, Phase 2, wave 3)

- The floating surface takes the one floating stack (popup.css): the same Floating edge drawn inside (`--_float-frame`) before `--_float-shadow`. The same values as before; Elevation, the shadow controls and a material's layers now reach it as they reach every floating surface.
- Why: docs/research/system-evaluation-2026-11-11 (plan B6.1, B6.5, B8.2, B2.2; README §5, phase2/leftovers.md); the owner took every recommendation on 2026-11-11. Fix the rule, not the instance.
- Verdict: awaiting the owner.

## Interaction pass, 2026-12-15

- Audit Q8 (docs/research/quality-2026-12-11/interaction.md): a text field in a Toolbar keeps its caret keys, as the
  WAI-ARIA toolbar and Radix do. Home and End are always the field's; ← / → (↑ / ↓ when vertical) move the caret, and
  move to the next or previous item only when the caret is collapsed at the field's edge in that direction. A selection
  and a field with no readable caret (a number input) keep their arrows. Buttons and links rove as before.
- Held by `tests/behaviour/suites/toolbar.test.mjs` (new): one Tab stop, roving, wrap, Home and End, vertical, RTL, the
  field's caret keys and typing. Root forwarding and the container as a Tab stop (plan C2.2) stay open.

### 2026-12-22 · The UI's text (SF-30)

- The root sets the UI size and line, so bare text in it is 13 / 18 at the default; it was the page's 15 / 22.

### 2026-12-23 · System defaults (SF-54)

- Reads the system's defaults for variant, size and orientation where a use gives none; the use's own prop wins.

### 2026-12-23 · A narrow bar (A19)

- Labels in a bar with no room shorten to an ellipsis, down to a letter. The answer is `ToolbarOverflow`, not a least
  width, which would push commands out of the bar. The documentation says so.

### 2026-12-30 · The surface under a material (C7B-02)

- The surface bar keeps its Floating edge and its lift under every material, and takes the glass over the floating ground as
  every overlay does. It was grouped with chrome, which replaced its shadow and painted the page's fill: edge contrast at the
  top 1.25 → 1.00 in light and 1.57 → 1.00 in dark, now 1.25 and 1.57. With no material nothing moves.

### 2027-01-01 · The floating bar's parent, asked of fewer elements (CI on Linux)

- The rule that makes the parent the bar's containing block leaves out `html`, `head` and `body`. Asked of every element, it
  had a browser work out the root, and every token on it, again for each node added anywhere in the page: a page of
  charts spent 5.7 s on styles, now 0.8 s. A bar in any row or block is placed as before.
