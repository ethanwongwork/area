# Component inventory against 15 libraries (2026-12-11)

A read-only audit: which components, variants, sizes, states and props general-purpose libraries ship that Area does not.
Nothing was built. Every "missing" was checked by grepping `packages/styles/src/manifest.ts` (151 manifests) and
`packages/react/src/components/*.tsx`.

**Earlier audits this builds on (not repeated here).** [component-gap-audit.md](../component-gap-audit.md) (2026-09-26,
13 catalogues; most of its "missing" rows have since been built, see `docs/COMPONENTS.md` › "Built since");
[system-gaps-2026-11-06](../system-gaps-2026-11-06/README.md) (foundations and process);
[components-audit-2026-11-07](../components-audit-2026-11-07/README.md) (proposals O1–O7, V1–V16, N1–N14, D1–D9, mostly
built 2026-11-08); [system-evaluation-2026-11-11](../system-evaluation-2026-11-11/README.md) (geometry, ink, state; not a
breadth audit). A gap already listed as a candidate in `docs/COMPONENTS.md` › Candidates is marked **(candidate)** and
only re-ranked, not re-proposed.

## Sources

| Code | Library | List fetched from (2026-12-11) |
|---|---|---|
| SH | shadcn/ui | https://ui.shadcn.com/docs/components |
| PR | Primer React | https://primer.style/product/components/ |
| AX | Astryx (Meta) | https://astryx.atmeta.com/components/Badge (sidebar only; the Badge and Button pages render no props to a fetcher) |
| RB | React Bits | https://reactbits.dev/llms.txt (the page https://reactbits.dev/components/staggered-menu has no index or props in fetched text) |
| RX | Radix Primitives | https://github.com/radix-ui/primitives/tree/main/packages/react (the docs site's sidebar does not render to a fetcher) |
| BU | Base UI | https://base-ui.com/llms.txt |
| RA | React Aria Components | https://react-aria.adobe.com/llms.txt |
| AK | Ark UI | https://ark-ui.com/llms.txt |
| MT | Mantine (core, dates, charts, extensions) | https://mantine.dev/llms.txt |
| CB | Carbon | https://carbondesignsystem.com/components/overview/components/ |
| PO | Polaris (web components) | https://shopify.dev/docs/api/app-home/polaris-web-components (polaris-react.shopify.com now redirects to shopify.dev) |
| SP | Spectrum 2 | https://react-spectrum.adobe.com/llms.txt |
| FL | Fluent 2 React | https://fluent2.microsoft.design/components/web/react |
| AD | Ant Design | https://ant.design/llms.txt |
| M3 | Material 3 | https://developer.android.com/design/ui/mobile/guides/components/material-overview (m3.material.io/components renders nothing to a fetcher) and https://material-web.dev/about/intro/ |

API pages read for section 3 are cited inline.

## 1. Coverage matrix

Concepts shipped by at least 3 of the 15 libraries. "Area" names the family (manifest key in `manifest.ts`), "composition
of X", "partial" (with what is missing), or **missing**.

### Actions

| Concept | Libraries | Area |
|---|---|---|
| Button / icon button | all 15 | Button (`button`, `icon-only`) |
| Toggle button | SH RX BU RA SP AX AK MT FL | Button `selected` |
| Button group | SH PR AX SP MT AD M3 | Button group |
| Toggle group | SH RX BU RA SP AX AK | Toggle group |
| Split / menu button | PR (ActionMenu) CB (Menu buttons) FL SP (ActionMenu) AD (Dropdown.Button) | Split button; a menu button is composition of Button `trailingIcon` + Menu `trigger` |
| Segmented control | PR AX MT AD SP AK (Segment Group) M3 | Segmented |
| Toolbar | RX BU RA AX MT FL M3 | Toolbar |
| Action bar (bulk) | PR MT SP | Selection bar |
| Copy button / clipboard | MT AK (Clipboard) CB (Code snippet) | Copy button |
| Floating action button | AD (float-button) M3 (FAB) MT (Affix) | **missing** (see §2) |
| Link | RA PR CB FL MT SP PO AX | Link |

### Fields and choices

| Concept | Libraries | Area |
|---|---|---|
| Text input | all 15 | Input |
| Input group / addons | SH AX MT | Input group |
| Textarea | SH PR AX MT PO SP FL | Textarea |
| Number input | BU RA AK MT CB AD PO SP FL (Spin button) AX | Number field |
| Password | RX (password-toggle-field) AK MT PO | Password field |
| OTP / PIN | SH RX BU AK MT | OTP field |
| Search field | RA SP PO CB FL | Search field |
| Native select | SH MT PO | Select |
| Custom select | SH RX BU RA PR AX AK MT CB AD SP FL M3 | Custom select |
| Combobox / autocomplete | SH BU RA PR AX AK MT AD SP FL | Combobox |
| Multi-select / tags input / token field | PR AX AK MT CB FL RA | Tag picker; Custom select `multiple` |
| Checkbox (+ group) | all 15 | Checkbox, Checkbox group |
| Radio group | all 15 | Radio, Radio group |
| Choice card (selectable card) | AX (Selectable Card) MT (Checkbox.Card) SP (SelectBoxGroup) CB (Tile) | Checkbox / Radio `variant` surface with `layout` tile, preview, media |
| Switch | all 15 | Switch |
| Slider | all but PR PO | Slider |
| Range slider | SP MT AD AK | Slider range |
| Chip (filter / input) | MT PO M3 AD (CheckableTag) | Chip |
| Rating | AK MT FL AD | **missing** (candidate "Rating, drag handle, reorder") |
| Date picker | SH RA SP AK MT CB AD PO AX | Date picker |
| Range date picker | RA SP MT AD | Date range picker |
| Calendar | SH RA SP MT AX AD | Calendar |
| Segmented date field (typed) | RA SP AK (Date Input) AX (Date Input) MT (DateInput) PO (Date field) | **missing** (candidate "Date field, duration input") |
| Date-time picker | MT (DateTimePicker) AX (Date Time Input) AD (DatePicker `showTime`) | **missing**; composition of Date picker + Time field |
| Time field | RA SP MT AD AX | Time field |
| Color picker | RA SP AK MT AD PO | Color picker |
| Color field | RA SP PO MT (ColorInput) | Color field |
| Color swatch / swatch picker | RA SP MT | Color swatch, Color swatch picker |
| Color wheel | RA SP MT | **missing** (Color picker draws an S/V area + hue + alpha) |
| File upload / drop zone | AK MT RA SP PO CB AD AX | File upload |
| Editable text | AK AD | Editable text (below threshold, present) |
| Field (label, help, error) | SH BU AX AK PR RA SP | Field |
| Fieldset / Form | BU AK MT RA SP CB AD | partial: Checkbox and Radio groups render a `fieldset`; no general Fieldset or Form (candidate "Form validation summary") |
| Input mask / formatted entry | MT (MaskInput, PhoneInput) PO (Money, Email, URL fields) | **missing** (candidate "Formatted entry") |

### Navigation and overlays

| Concept | Libraries | Area |
|---|---|---|
| Tabs | all 15 | Tabs |
| Breadcrumb | SH PR AX RA MT CB SP FL AD | Breadcrumb |
| Pagination | SH PR AX AK MT CB AD | Pagination |
| Stepper / steps / wizard | AX AK MT AD CB (Progress indicator) RA (Wizard) | Stepper |
| Side nav / sidebar | SH (Sidebar) PR (NavList) AX SP (SideNav) MT (NavLink) FL (Nav) M3 (navigation drawer) | Nav |
| Navigation menu (flyouts, mega menu) | SH RX BU AK AX (Top Nav Mega Menu) | **missing** |
| Menubar | SH RX BU MT | **missing** (candidate "Menu bar") |
| Mobile nav / bottom navigation bar | AX (Mobile Nav) M3 (navigation bar) MT (Burger) | **missing** |
| Tree view | PR RA SP AK MT AD FL CB AX | Tree view |
| Table of contents / anchor | AK MT AD | Table of contents |
| Menu / dropdown | all 15 | Menu |
| Context menu | SH RX BU AX | Context menu |
| Command palette | SH (Command) AX MT (Spotlight) | Command palette |
| Dialog / modal | all 15 | Dialog |
| Alert / confirm dialog | SH RX BU PR AX AD (Popconfirm) | Confirm dialog |
| Drawer / sheet | SH BU AX AK MT FL AD RA (Sheet) M3 | Drawer (`side` end, start, bottom) |
| Popover | all but CB | Popover |
| Hover card / preview card | SH RX BU AK MT AX RA (PreviewTrigger) | Hover card |
| Tooltip | all 15 | Tooltip |
| Toggletip / contextual help / info | CB SP (ContextualHelp) FL (Info label) AX (Info Tip) | Toggletip |
| Tour / coachmark | AK MT AD | partial: Popover has `step` parts and `current` / `total` (`Popover.tsx`), but no tour sequencer or spotlight |
| Floating panel / window | AK MT | **missing** (below threshold) |

### Status and feedback

| Concept | Libraries | Area |
|---|---|---|
| Alert / banner / inline message | SH PR AX MT CB PO SP FL AD | Alert (`banner` layout) |
| Toast / snackbar | SH BU RX RA AK MT CB SP FL AD M3 AX | Toast + Toaster |
| Badge / label | SH PR AX MT SP FL AD PO M3 | Badge |
| Count / counter | PR (CounterLabel) AD (Badge `count`) M3 (badge) MT (Indicator) | Count |
| Status dot / status light | AX (Status Dot) SP (StatusLight) AD (Badge `status`) PR (StateLabel) | Indicator, Presence, Badge `dot` |
| Avatar / avatar group | SH RX BU AK PR AX MT SP FL AD PO | Avatar, Avatar group |
| Linear progress | most | Progress |
| Circular progress / ring | AK (Progress - Circular) MT (RingProgress, SemiCircleProgress) SP (ProgressCircle) AD (Progress `type="circle"`) M3 (progress indicators) | **missing** |
| Meter | BU RA SP | Meter |
| Spinner / loader | SH PR AX MT CB PO FL AD | Spinner |
| Skeleton | SH PR AX MT SP FL AD | Skeleton |
| Loading overlay | MT (LoadingOverlay) CB (Loading) AD (Spin wrapping content) | **missing**; composition of Spinner over a Surface |
| Empty state | SH PR (Blankslate) AX MT PO SP (IllustratedMessage) AD | Empty state |
| Kbd | SH PR (KeybindingHint) AX MT | Kbd |
| Relative time | PR AX MT (TimeValue) | Timestamp |

### Content and layout

| Concept | Libraries | Area |
|---|---|---|
| Card | SH PR AX MT CB (Tile) SP FL AD M3 | Card |
| Table / data table | all but RX BU | Table (visual; see §3) |
| Description list / labeled value | AX (Metadata List) SP (LabeledValue) AD (Descriptions) MT (DataList) | Description list |
| List / list item | SH (Item) AX (List, Item) MT FL CB (Contained list) PO M3 | partial: List box (selection), Asset row, Setting row, Inline list; no plain non-selectable row with leading, text, trailing and actions |
| Accordion | SH RX BU AK MT CB SP FL AD AX RA | Accordion |
| Collapsible / disclosure | SH RX BU AK AX RA SP PR (Details) MT | Accordion item used alone |
| Timeline | PR MT AD | Timeline |
| Carousel | SH AX AK MT FL AD M3 RB | partial: Card `carousel` element only (candidate "Content tools", "Shelf") |
| Image | MT AD FL SP PO AX (Thumbnail) | Figure, File image |
| Lightbox / image preview | AX MT AD | **missing** (candidate "Image viewer", audit N9) |
| Chart | SH MT PO (Metrics bar) | Chart |
| Stat / metric card | MT (Stat) AD (Statistic) PO (Metric card) | **missing** (candidate "Stat") |
| Code block | SH AX MT CB | Code block |
| Scroll area | SH RX BU AK MT AX | Scroll area |
| Resizable / splitter | SH AK MT AD AX | Splitter, Panel `resizable` |
| Separator | all but CB | Separator |
| Stack | PR AX MT PO AD (Space, Flex) | Stack |
| Grid | AX MT (Grid, SimpleGrid) PO AD | **missing** (candidate "Grid") |
| App shell / page layout | SH (Sidebar) PR (PageLayout) AX (App Shell) MT (AppShell) CB (UI shell) AD (Layout) PO (Page) | **missing** (candidate "App-shell layout"); Titlebar and Page header exist |
| Page header | PR AX (Layout Header) | Page header |
| Aspect ratio | SH RX AX MT | not needed: Asset card and Design card own their frame ratios |
| Text / Heading / Typography | SH PR AX MT FL PO AD | **missing** (audit N10, still "decide") |
| Truncate / spoiler / show more | PR (Truncate) MT (Spoiler) AD (Typography `ellipsis` expandable) | partial: Badge `truncate` only |
| Visually hidden | RX RA MT AX | `area-sr-only` class (`packages/styles/src/base.css:113`); no component, not needed |
| QR code | AK MT AD | **missing**; not needed (adapter) |
| Marquee | AK MT RB (LogoLoop) | **missing**; optional motion pattern (§4) |

## 2. Missing, ranked

Ranked by library count, then by how often a general product needs it.

| # | Gap | What it is | Libraries | Answer | Why |
|---|---|---|---|---|---|
| 1 | **Typed date field** (candidate) | A date typed segment by segment (mm / dd / yyyy) with arrow-key stepping, no calendar required | RA SP AK AX MT PO (6) | New field on Time field's segments; Date picker's trigger can then type | Time field already has the segment engine; every form-heavy product needs keyboard date entry |
| 2 | **Circular progress** | Determinate ring (and gauge) for a task's progress | AK MT SP AD M3 (5) | Variant: Progress `shape: "bar" \| "ring"` | Progress is linear only (`progress` manifest has one `bar` element); Spinner is indeterminate only |
| 3 | **Navigation menu** | A top-level nav whose items open flyout panels of links (mega menu) | SH RX BU AK AX (5) | New component on Menu + Popover | Marketing and docs sites need it; Nav `horizontal` has no flyouts (earlier audit row "Navigation menu (flyouts)", still open) |
| 4 | **Rating** (candidate) | Stars or other marks to pick or show a score, half steps, read-only | AK MT FL AD (4) | New small component on Radio group | Reviews, feedback forms; still missing since the 2026-09-26 audit |
| 5 | **Menubar** (candidate) | An application's File / Edit / View menus in a bar | SH RX BU MT (4) | New component on Menu | Web apps that imitate desktop apps; Menu and Context menu already carry the keyboard parts |
| 6 | **App shell / layout** (candidate) | Window regions with sizes, collapse order, a layered content plate | SH PR AX MT CB AD PO (7) | Layout component on Titlebar, Panel, Surface | Most-shipped missing concept; every product composes one by hand today |
| 7 | **Grid** (candidate) | Columns from a minimum item width, gaps by role | AX MT PO AD (4) | Layout component beside Stack | Card grids are hand-written CSS in each screen |
| 8 | **Text / Heading** (audit N10) | Type styles as components with level, size, ink, truncation | SH PR AX MT FL PO AD (7) | Decide: component, or keep type as tokens and classes | Still the owner's "decide"; many systems ship it, Area keeps type in tokens |
| 9 | **List row (Item)** | A non-selectable row: leading media, title and description, trailing meta and actions | SH AX MT FL CB PO M3 (7) | Composition first (Asset row, Setting row share the anatomy); a component if a third family copies it | Asset row and Setting row each reimplement the row; no plain list row exists |
| 10 | **Stat / metric** (candidate) | A key number with label, delta and trend | MT AD PO (3) | Composition of Card + Chart number + Badge | Dashboards; Chart number exists, the arrangement is not documented |
| 11 | **Lightbox / image viewer** (candidate N9) | An image set full screen with zoom, pan and a strip | AX MT AD (3) | New component sharing Zoom control | Galleries and attachments; Attachment and File image open nothing |
| 12 | **Date-time picker** | Date and time picked together | MT AX AD (3) | Composition of Date picker + Time field | Scheduling; both parts exist |
| 13 | **Tour** | A sequence of anchored steps with Next / Back and a spotlight | AK MT AD (3) | Composition of Popover `step` parts + a small sequencer hook | Popover already draws a step; only the sequencing is missing |
| 14 | **Loading overlay** | A Spinner over a region that blocks it while it reloads | MT CB AD (3) | Composition of Spinner + Surface (scrim) | Documented recipe, not a family |
| 15 | **Truncate / show more** | Clamp text to N lines with a "Show more" toggle and a tooltip on cut text | PR MT AD (3) | Option on a text style or a small component | Ties to audit D8 (tooltips on truncated text, "decide") |
| 16 | **Color wheel** | A hue ring picker | RA SP MT (3) | Not needed: Color picker's area + hue covers the job | Area's picker follows Figma's square, which the owner measured |
| 17 | **Formatted entry** (candidate) | Masks for card, phone, IBAN; money, email, URL fields | MT PO (2–3) | Input option | Already a candidate; Polaris now ships Money, Email and URL fields as separate fields |
| 18 | **Mobile nav / bottom bar** | Bottom tab bar or a burger that opens the nav | AX M3 MT (3) | Not now: Area is desktop-first | Revisit when a phone screen is composed |
| 19 | **Floating action button** | A raised round primary action fixed to a corner | AD M3 (+ MT Affix) | Not needed: Button `pill` + a fixed position | Mobile-pattern; a recipe line is enough |
| 20 | **QR code, Watermark, Signature pad, Image cropper, Angle slider, Cascader, Tree select, Transfer list, Floating window** | — | 2 each, mostly AD MT AK | Not needed now; Cascader, Tree select and Transfer list are already candidates | Below the 3-library line |

## 3. Per-family gaps in the 15 most used families

Each line: what references have, where, and the Area file that lacks it.

### Button (`Button.tsx`, `manifest.ts` `button`)
- **Render as a link.** Mantine Button's `component` prop and shadcn's `buttonVariants` on an `<a>` (https://mantine.dev/core/button/, https://ui.shadcn.com/docs/components/button). Button has no `href` or `as`; a link that looks like a button needs hand-written classes. Answer: a documented `href` path or `asLink`, keeping Button · Link's boundary (action vs place) in the docs.
- **Smaller and larger sizes.** shadcn `xs`, `icon-xs` (same page); Mantine `xs`–`xl` and `compact-*` (same page). Area: `sm` / `md` / `lg`. Answer: none unless a screen needs it (density already scales); note only.
- **Compound button** (title plus a secondary line). Fluent (https://fluent2.microsoft.design/components/web/react/core/button/usage). Answer: composition with Checkbox/Radio `tile` layouts is closer; not needed.
- **Menu button as a named part.** Fluent and Primer ActionMenu (above; https://primer.style/product/components/). Area composes it (Button `trailingIcon` + Menu `trigger`); missing only a documented recipe.
- Already present, not gaps: loading, leading/trailing icon, inactive (disabled-focusable), pill, toggle `selected`.

### Input (`Input.tsx`, `input`)
- **Clear button.** Astryx ships "Input Clear Button" (sidebar, https://astryx.atmeta.com/components/Badge); Mantine Select `clearable` (https://mantine.dev/core/select/); Primer shows it as a `trailingAction` recipe (https://primer.style/product/components/text-input/). Area: only Search field, Date picker and Date range picker clear. Answer: an Input `clearable` option on the existing `action` slot.
- **Character limit and counter.** Primer `characterLimit` (text-input page). Neither `Input.tsx` nor `Textarea.tsx` has `maxLength` handling or a counter. Answer: a Field-level counter part.
- **Textarea autosize.** Mantine Textarea `autosize` (https://mantine.dev/llms.txt lists Textarea; prop on its page). `textarea.css` has resize directions only, no `field-sizing: content`. Answer: a `autosize` boolean.
- Already present: loading with `loaderPosition`, success / warning / invalid, read-only, monospace, leading / trailing visuals.

### Select and Custom select (`Select.tsx`, `CustomSelect.tsx`, `customSelect`)
- **Clearable.** Mantine `clearable`, `allowDeselect` (select page). Custom select has no clear.
- **Async loading and load-more.** Primer SelectPanel `loading` (https://primer.style/product/components/select-panel/); React Aria ListBox async via Select (https://react-aria.adobe.com/Select). Custom select has no `loading` state; Combobox has none either (`Combobox.tsx`).
- **Virtualisation.** Primer SelectPanel `virtualized` for >100 items (select-panel page). Nothing in Area virtualises (no file matches "virtual").
- **Empty / error message variants.** Primer SelectPanel `message` with empty, error, warning (same page). Custom select has `emptyText` only.
- **Max selected.** Mantine Checkbox.Group / Switch.Group `maxSelectedValues` (https://mantine.dev/core/checkbox/, https://mantine.dev/core/switch/). Not in Custom select `multiple`, Tag picker or Checkbox group.
- **Combobox multiple.** React Aria ComboBox `selectionMode="multiple"` (https://react-aria.adobe.com/ComboBox). Area splits this into Tag picker; no gap in job, only in name.
- **Open on focus / manual.** React Aria `menuTrigger` (ComboBox page). Combobox opens on input only.

### Menu (`Menu.tsx`, `menu`)
- **Link items.** Base UI `Menu.LinkItem` (https://base-ui.com/react/components/menu). `Menu.tsx` has no `href`. Answer: `href` on MenuItem rendering `<a role="menuitem">`.
- **Radio groups with a value.** Base UI `Menu.RadioGroup` `value` / `onValueChange` (same page). MenuItem has `radio` and `checked` per row, no group value.
- **Open on hover with delay** for a menu trigger. Base UI `openOnHover`, `delay` (same page). Only submenus open on hover.
- Already present: submenus (`MenuSub`), typeahead, header / footer / loading / empty (audit V5), search.

### Dialog (`Dialog.tsx`, `dialog`)
- **Initial and return focus targets.** Primer `initialFocusRef`, `returnFocusRef` (https://primer.style/product/components/dialog/); Base UI `initialFocus` / `finalFocus` on Popover (https://base-ui.com/react/components/popover). `Dialog.tsx` uses `focusInitial` from `modal.ts` with no prop to choose.
- **Full screen, and responsive position.** Mantine `fullScreen` (https://mantine.dev/core/modal/); Primer `position` per viewport (`narrow` → bottom / fullscreen) (dialog page). Area has `size` sm–xl and `fullHeight`; no fullscreen, no narrow-viewport sheet (ties to audit D2, "decide").
- **Stacked dialogs.** Mantine `Modal.Stack` (modal page). Not handled in `Dialog.tsx`.
- **Close gesture reported.** Primer `onClose(gesture)` (dialog page). Area: `onDismiss` without a reason.

### Tabs (`Tabs.tsx`, `tabs`)
- **Overflow into a menu.** Spectrum 2 collapses tabs into a Picker (https://react-spectrum.adobe.com/Tabs); Fluent puts extra tabs in an overflow menu (https://fluent2.microsoft.design/components/web/react/core/tablist/usage). `tabs.css` scrolls the list (`overflow-x: auto`). Ties to candidate "Document tabs" (V12) only for Nav; Tabs itself has no overflow menu.
- **Icon-only labels.** Spectrum `labelBehavior="hide"` (Tabs page). Already noted in COMPONENTS.md ("Tabs gains only `iconOnly`"), not built.
- **Density.** Spectrum `density` compact / regular (Tabs page). Area answers with the system density setting: not a gap.
- **Links as tabs, panels kept mounted.** Mantine `component="a"`, `keepMounted` (https://mantine.dev/core/tabs/). `Tabs.tsx` has neither; links as tabs are Nav `horizontal` by Area's boundary, so only `keepMounted` is a gap.

### Table (`Table.tsx`, `table`)
- **Row selection with a checkbox column and select-all.** React Aria `selectionMode` (https://react-aria.adobe.com/Table); Ant `rowSelection` (https://ant.design/components/table). Area's manifest has a `selected` state on rows, but `Table.tsx` has no selection API.
- **Column resizing.** React Aria `ResizableTableContainer` (Table page). None in Area.
- **Expandable rows and tree rows.** React Aria `treeColumn`; Ant `expandedRowRender`, tree data (both pages). Area has `TableGroup` (grouped, collapsible) but not per-row expansion.
- **Load more / infinite scroll.** React Aria `TableLoadMoreItem` `onLoadMore` (Table page). Area has `loading` rows only.
- **Virtual scrolling.** Ant `virtual` (table page).
- **Empty state slot.** React Aria `renderEmptyState`; Ant empty (both pages). Not in `Table.tsx`.
- **Summary row, filters, multi-column sort, drag reorder.** Ant `summary`, filters, multiple sorter (table page); React Aria drag and drop (Table page).
- All of these belong to the existing **DataGrid** candidate; the earlier audits did not list them item by item. Row selection, empty state and expandable rows are the cheapest and most needed.

### Badge (`Badge.tsx`, `badge`)
- **Extra sizes.** Spectrum 2 `S`–`XL` (https://react-spectrum.adobe.com/Badge). Area sm / md / lg; not a gap worth an axis.
- **Wrap vs truncate.** Spectrum `overflowMode` (Badge page). Area has `truncate`; equivalent.
- **Ribbon.** Ant `Badge.Ribbon` (https://ant.design/components/badge). Not needed.
- **Offset over an anchor, overflow count.** Ant `offset`, `overflowCount`, `showZero` (badge page). Area covers these with Indicator and Count (`Count.tsx` `max`, `showZero`). No gap.

### Tag (`Tag.tsx`, `tag`)
- **Checkable tag and tag group with a value.** Ant `CheckableTag`, `CheckableTagGroup` (https://ant.design/components/tag). Area answers with Chip `filter` (Boundaries): not a gap.
- **Link tag.** Ant `href` (tag page). Tag has none; Badge has `href`. Small option.
- **Fill styles.** Ant `variant` filled / solid / outlined (tag page). Tag has `color` only. Open with audit V11 ("decide").

### Checkbox and Radio (`Checkbox.tsx`, `Radio.tsx`)
- **Label position start.** Mantine `labelPosition` (https://mantine.dev/core/checkbox/). Switch has `labelPosition`; Checkbox and Radio do not (`checkbox` manifest).
- **Max selected in a group.** Mantine `maxSelectedValues` (same page). Missing on Checkbox group.
- **Custom check icon.** Mantine `icon` (same page). Not needed: Area draws its own marks.
- Already present: indeterminate, card / tile layouts, read-only, validation, sizes.

### Switch (`Switch.tsx`, `switchControl`)
- **Labels or icons in the track or thumb.** Mantine `onLabel` / `offLabel`, `thumbIcon` (https://mantine.dev/core/switch/). `Switch.tsx` has no icon or inner label. Optional; a setting at most.
- **Switch group with a value.** Mantine `Switch.Group` (same page). Area uses Settings group / Checkbox group; not a gap.
- **Error and validation.** Mantine `error` (same page). Switch has no `invalid` state in its manifest (`states` lists checked, disabled, read-only, loading). Small gap, consistent with audit O1's "success and warning on every field".

### Tooltip (`Tooltip.tsx`, `Overlays.tsx`)
- **Follows the pointer.** Mantine `Tooltip.Floating` (https://mantine.dev/core/tooltip/). Not in Area; useful on charts and canvases.
- **Shared delay group.** Mantine `Tooltip.Group` (same page). Area has a global skip delay (`TOOLTIP_SKIP_DELAY`, `Overlays.tsx:29`): covered.
- **Multiline width.** Mantine `multiline` (same page). Area's description tooltip wraps; covered.
- **Cross-axis offset.** React Aria `crossOffset` (https://react-aria.adobe.com/Tooltip). Area has `offset` only; minor.

### Popover (`Popover.tsx`)
- **Modal popover** (scroll lock, focus trap). Base UI `modal` true / `trap-focus` (https://base-ui.com/react/components/popover). Not in `Popover.tsx`.
- **Open on hover.** Base UI `openOnHover` (same page). Area routes that to Hover card: covered by the boundary.
- **Sticky, collision options, detached triggers.** Base UI `sticky`, `collisionAvoidance`, `createHandle()` (same page). Area flips only (`overlay.ts:46`). Detached triggers (one popover, several triggers) are the useful one.
- **Animated content swap between triggers.** Base UI `Popover.Viewport` (same page). Not in Area; ties to motion work.

### Toast (`Toast.tsx`, `Toaster.tsx`)
- **Promise and loading toasts, update by id.** shadcn `toast.promise`, `type: "loading"` (https://ui.shadcn.com/docs/components/toast); Ark `toaster.promise()`, `toast.update` (https://ark-ui.com/docs/components/toast). `ToasterApi` has `show` and `dismiss` only (`Toaster.tsx:21`).
- **Placement and offset.** Ark `placement`, `offsets` (toast page). Toaster has a fixed position.
- **Max visible and queue.** Ark `max` (toast page). Not in Toaster.
- **Swipe to dismiss.** Mentioned by shadcn via Base UI (toast page). Not in Area; matters on touch.
- **Progress / countdown.** Audit V13, still "decide".
- Already present: live region, pause on hover and focus, hotkey, actions, seven tones.

## 4. Motion-forward pieces worth having as optional patterns

From React Bits (https://reactbits.dev/llms.txt) and the motion pieces in Mantine and Ark. Named only; none should be a core
family. Each would sit under Motion settings and stop under reduced motion (`docs/MOTION.md`).

- **Count up / rolling number** (React Bits `CountUp`, `Counter`; Mantine `RollingNumber`, https://mantine.dev/llms.txt): Chart number and Stat values changing.
- **Animated list** (React Bits `AnimatedList`): rows entering a feed or a Queue.
- **Text reveal / shimmer** (React Bits `ShinyText`, `BlurText`, `SplitText`): an agent's "thinking" line; Step already has a 2s shimmer (system gaps README), so this would generalise it.
- **Staggered menu** (React Bits `StaggeredMenu`, page https://reactbits.dev/components/staggered-menu): a mobile nav drawer whose items enter in sequence.
- **Dock** (React Bits `Dock`): magnifying icon bar; only if a launcher screen is composed.
- **Marquee / logo loop** (React Bits `LogoLoop`; Mantine `Marquee`; Ark `Marquee`): landing pages and customer logos.
- **Swipe row / swipe toast** (React Bits Micro `SwipeRow`, `SwipeToast`): pairs with the Toast swipe gap above.
- **Hold-to-confirm button** (React Bits Micro `HoldButton`, `SlideCommit`): a destructive action without a Confirm dialog.
- **Animated tab / segmented indicator** (Mantine `FloatingIndicator`, https://mantine.dev/llms.txt): Area's Tabs marker already moves (`tab-indicator.ts`); Segmented could share it.
- **Spotlight card / border glow** (React Bits `SpotlightCard`, `BorderGlow`): a hover effect for Design card in galleries.
- **Masonry** (React Bits `Masonry`; Ant `masonry`, https://ant.design/llms.txt): References and image boards.
- **Backgrounds** (Aurora, Dot grid, Grid motion, etc.): not for the library; if wanted, a separate illustration or experiments concern.

## Open questions for the owner

1. Text / Heading (N10) and Grid / App shell keep appearing in most libraries; decide whether Area keeps type and layout as tokens and CSS, or ships them.
2. Table's data-grid features: build row selection, empty state and row expansion on Table now, or hold all of it for the DataGrid family?
3. Toast promise / update / placement: extend Toaster, or keep toasts minimal (ties to D7, "keep or discourage toasts").
4. Should Button render links, given the Button · Link boundary?
