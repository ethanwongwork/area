# Interaction and accessibility audit (2026-12-11)

Read-only. Each family's React source in `packages/react/src/components/` (and, where it matters, its CSS in
`packages/styles/src/components/`) was read against the WAI-ARIA Authoring Practices (APG) and against React Aria
Components, Radix Primitives and Base UI. Area's own rules come from `docs/MOTION.md`, `docs/CONTRAST.md` (focus), and the
skills `area-a11y-audit` and `area-interaction-pass`.

**Not repeated.** Findings already in `docs/research/system-evaluation-2026-11-11/interaction.md` (I1–I32, plan C1–C8),
`components-audit-2026-11-07`, `ui-audit-2026-12-05` and `motion-2026-12-08` appear here only when they are **still
open**, marked "(open, plan Cx)". Most of the matrix's "gap" cells are those. New findings are numbered **Q1…**.

**Fixed since 2026-11-11 (checked in source, not counted here):** toasts in the top layer, moved into an open modal and
paused on blur and hidden pages (Toaster.tsx:136-221, C5.1); one modal helper, so focus no longer starts on the close
button, the backdrop guard is shared and scroll lock pads for the scrollbar (modal.ts:20-80, C5.3); the palette's hotkey
listener is stable and ignores repeats (CommandPalette.tsx:181-194); Hover card keeps focus inside the card
(HoverCard.tsx:71-102, C5.5 part); Combobox group ids come from the index (Combobox.tsx:296-301, C2.3); Tag picker's tags
leave the Tab order and are reached with ← (TagPicker.tsx:178-198, C2.3); timing constants live in `timing.ts` (C6);
`composing()` is used in 11 families (C4 part); Confirm dialog ignores a backdrop press (ConfirmDialog.tsx:79, C5.4);
Tree view's rows are memoised (TreeView.tsx:114-124).

**Names that don't exist** in `packages/react/src/components/`: Carousel; a standalone Disclosure (Accordion and Step's
expandable row are the disclosures); a general drag-and-drop module (the only reorder is Property list's; Composer and
File upload take dropped files; Board has none).

**Not verified:** a real touch device, VoiceOver or NVDA output, Windows forced colours, Safari and Firefox. The behaviour
suites run in headless Edge only.

## Suites run

`npm run test:behaviour` against the existing `dist` (built 2026-12-09, newer than the last source edit to the scoped
families; no rebuild, the audit writes nothing but this file): 431 tests, 392 pass, 39 fail. All 39 failures are the
`hit` suite's fixture timing out on load ("Timed out waiting for … window.__ready") in the full run; `npm run
test:behaviour -- hit` alone then passed 39/39, so it is a load flake in the full run, not a target defect. Known gaps
still reported as open by the suites: C3 (form reset, required, Toggle group submit), C2.1 (typeahead cycling in Menu and
List box), C1.1 (one highlighted row, Tab parity, submenu brush and diagonal).

## Matrix

Legend: **ok**, **gap** (with the finding), **n/a**. Columns: **Role** roles and names · **Keys** full keyboard map
(arrows, Home/End, typeahead, Escape, Tab, roving vs activedescendant) · **Focus** initial focus, trap, return,
focus-visible only for keys · **Dismiss** outside press, Escape, scroll, nested layering, submenu safe area · **Place**
collision, flip, shift, viewport, scroll containers, anchor gone · **Touch** press vs click, long press, 24/44 targets,
hover-only affordances, pointer cancel · **Lock** scroll lock and inert background · **Dis.** disabled vs aria-disabled
focusability · **Form** form semantics and validation · **Live** live regions · **RTL** key and glyph reversal · **RM**
reduced motion · **Async** loading, empty, virtual lists · **IME** composition safety.

| Family | Role | Keys | Focus | Dismiss | Place | Touch | Lock | Dis. | Form | Live | RTL | RM | Async | IME |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Menu (anchored + hosted) | gap Q7 | gap (open C2.1) | ok | gap (open C1.1) | gap (open C5.2) | ok | n/a | ok (by design) | n/a | ok | ok | ok | ok (loading, empty rows) | n/a |
| Menu sub | ok | ok | ok | gap (open C1.1) | ok | gap Q12 | n/a | ok | n/a | n/a | ok | ok | n/a | n/a |
| Context menu | ok | ok | ok | gap (open C1.1, C5.2) | gap (open C5.2) | gap Q3 | n/a | ok | n/a | n/a | gap Q15 | ok | ok | n/a |
| Custom select | ok | ok | ok | ok | ok | ok | n/a | ok | gap (open C3) | ok | ok | ok | gap Q5, (open I17) | gap Q1 |
| Select (native) | ok | ok | ok | ok | ok | ok | n/a | ok | ok | n/a | ok | n/a | n/a | n/a |
| Combobox | ok | ok | ok | ok | ok | ok | n/a | ok | gap (open C3: no `required`) | ok | ok | ok | gap Q5, Q14 | ok |
| Tag picker | ok | gap Q13 | ok | ok | ok | ok | n/a | ok | gap (open C3) | ok | gap Q13 | ok | gap Q5, Q14 | ok |
| Command palette | ok | ok | ok | ok | n/a | ok | ok | ok | n/a | ok | gap Q11 | ok | gap (open I17) | gap Q2 (Escape) |
| Dialog / Confirm dialog | ok | ok | ok | ok | n/a | ok | ok | n/a | n/a | n/a | ok | ok | n/a | n/a |
| Drawer | ok | ok | ok | ok | n/a | gap Q16 | ok | n/a | n/a | n/a | ok | ok | n/a | n/a |
| Popover | ok | ok | ok | ok | gap (open C5.2: arrow) | ok | n/a | n/a | n/a | n/a | ok | ok | n/a | n/a |
| Tooltip / Toggletip | ok | ok | ok | gap Q10 | gap (open C5.2) | ok | n/a | n/a | n/a | n/a | ok | ok | n/a | n/a |
| Toast / Toaster | ok | gap Q4 | gap Q4 (open C5.5) | gap Q4 | ok | gap Q4 | n/a | n/a | n/a | ok | ok | ok | n/a | n/a |
| Tabs | ok | ok | ok | n/a | n/a | ok | n/a | ok | n/a | n/a | ok | ok | n/a | n/a |
| Segmented | ok | ok | ok | n/a | n/a | ok | n/a | ok | ok (reset), gap (open C3: `required`) | n/a | ok | ok | n/a | n/a |
| Accordion | ok | gap (open C2.2) | ok | n/a | n/a | ok | n/a | ok | n/a | n/a | ok | ok | n/a | n/a |
| Tree view | gap Q6 | gap Q6 | ok | n/a | n/a | ok | n/a | ok | n/a | n/a | ok | ok | gap (open I17: no windowing) | n/a |
| Nav | ok | ok | ok | n/a | n/a | ok | n/a | ok | n/a | n/a | ok | ok | n/a | n/a |
| Table (sort, selection, groups) | ok | n/a (no grid, by spec) | ok | n/a | n/a | ok | n/a | n/a | n/a | gap Q17 | ok | ok | ok (loading, `aria-busy`) | n/a |
| Slider (+ range) | ok | ok | ok | n/a | n/a | ok | n/a | ok | ok; range gap (open C3) | n/a | ok | ok | n/a | n/a |
| Number field | ok | gap Q18 | ok | n/a | n/a | gap (open C4: scrub rebase) | n/a | ok | ok | n/a | ok | n/a | n/a | ok |
| Date picker / Calendar | ok | ok | ok | ok | ok | ok | n/a | ok | gap (open C3: `required`) | ok | ok | ok | n/a | ok |
| OTP field | ok | ok | ok | n/a | n/a | ok | n/a | ok | gap (open C3: reset) | n/a | ok | ok | n/a | gap Q19 |
| Switch | ok | ok | ok | n/a | n/a | ok | n/a | ok | ok | n/a | ok | ok | ok (`aria-busy`) | n/a |
| Checkbox | ok | ok | ok | n/a | n/a | ok | n/a | ok | ok | n/a | ok | ok | n/a | n/a |
| Radio group | gap Q9 | ok | ok | n/a | n/a | ok | n/a | ok | gap (open C3), Q9 | n/a | ok | ok | n/a | n/a |
| Stepper | ok | ok | ok | n/a | n/a | ok | n/a | ok | n/a | n/a | ok | ok | n/a | n/a |
| Pagination | ok | ok | ok | n/a | n/a | ok | n/a | ok | n/a | ok | ok | ok | n/a | n/a |
| Toolbar | ok | gap Q8, (open C2.2) | gap (open C2.2) | n/a | ok (overflow menu) | ok | n/a | ok | n/a | n/a | ok | ok | n/a | n/a |
| Board | ok | gap (open E5/I27) | ok | n/a | n/a | gap (open E5/I27: no drag) | n/a | n/a | n/a | n/a | ok | ok | n/a | n/a |
| Composer | ok | ok | ok | n/a | n/a | ok | n/a | ok | ok | gap Q20 | ok | ok | ok (`busy`, queue) | gap Q2 (Escape) |
| Editable text | ok | ok | ok | n/a | n/a | ok | n/a | ok | n/a | n/a | ok | ok | n/a | gap Q2 (Escape) |
| Scroll area (inside every list) | gap (open C5.5: always a Tab stop) | — | — | — | — | — | — | — | — | — | — | — | — | — |

## Families with no behaviour suite

No fixture in `tests/behaviour/fixtures/` at all: **Accordion, Table, Stepper, Toolbar, Board, Composer, Editable text**.

A fixture, but only for hit targets, forms, state paint or motion, so **no keyboard-map test**: Tabs (focus ring only),
Segmented, Tree view, Nav, Slider and Slider range, Number field, Calendar and Date picker, OTP field, Pagination, Popover,
Tooltip, Toast (hit and wrap; Toaster is in `modal`). Menu, Split button, Context menu, List box, Custom select, Combobox,
Tag picker, Command palette, Dialog, Drawer and Confirm dialog have real keyboard suites (`menu`, `list`, `modal`).

## Findings

### Q1 · Custom select's filter commits mid-composition · medium · Custom select
- **Now.** The filter field's Enter (`filterKeyDown`) runs `choose(active)` and closes with no composition check
  (CustomSelect.tsx:445-456). With a Japanese or Chinese IME, the Enter that confirms a candidate picks the highlighted
  option and closes the list. The trigger's own handler (331-371) is a button and needs none. Combobox, Tag picker and
  Command palette all return on `composing(event)` (Combobox.tsx:210, TagPicker.tsx:203, CommandPalette.tsx:235).
  ColorPicker's hex field has the same gap (ColorPicker.tsx:76).
- **Reference.** React Aria ignores keys while composing in its field hooks; APG combobox expects Enter to accept only
  the listbox value (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).
- **Fix (S).** `if (composing(event)) return;` at the top of `filterKeyDown` and ColorPicker's handler; add both to the
  C4 cohesion check (any `"Enter"` handler on an `input` calls `composing`).
- **Test.** None; the `list` suite drives `compose` only on Combobox and Tag picker. Add Custom select (filterable).

### Q2 · Escape during composition cancels the edit or the query · medium · Editable text, Composer, Command palette, Custom select
- **Now.** Escape handlers have no guard: Editable text cancels the whole rename (EditableText.tsx:87), Composer collapses
  the expanded field (Composer.tsx:188), Command palette clears the query or steps back (CommandPalette.tsx:236),
  Custom select's filter closes (CustomSelect.tsx:455). An IME user's Escape is meant to dismiss the candidate window
  only. Combobox and Tag picker guard every key (Combobox.tsx:210, TagPicker.tsx:203).
- **Reference.** The keydown carries `isComposing` for exactly this (UI Events, https://www.w3.org/TR/uievents/#dom-keyboardevent-iscomposing);
  React Aria's `useComboBox` and text field hooks skip keys while composing.
- **Fix (S).** Same `composing()` early return for Escape; widen the C4 cohesion test from Enter to Enter and Escape.
- **Test.** None.

### Q3 · Context menu can't be opened by touch on iOS; long press is declared but unused · medium · Context menu
- **Now.** The menu opens only from the `contextmenu` event or Shift+F10 / Menu key (ContextMenu.tsx:139-174).
  iOS Safari fires no `contextmenu` on a long press, so on an iPad the menu (and every action only in it) is
  unreachable. `LONG_PRESS = 500` sits in timing.ts:16 with no consumer, nor `SUBMENU` (12) or `DRAG_THRESHOLD` (20).
- **Reference.** Radix Context Menu "triggers with a long press on touch devices"
  (https://www.radix-ui.com/primitives/docs/components/context-menu); React Aria's `useLongPress`
  (https://react-spectrum.adobe.com/react-aria/useLongPress.html) also announces a long-press description to
  screen readers.
- **Fix (M).** A `useLongPress` in overlay.ts on `pointerType === "touch"` (LONG_PRESS, cancel on 10 px move or
  `pointercancel`, suppress the following click and the native callout via `-webkit-touch-callout: none`), opening
  at the touch point; reuse for Board and Tree rows later.
- **Test.** None (the `menu` suite has no touch case). Harness has touch emulation (`hit` uses it).

### Q4 · Toasts: no Escape on a focused toast, no swipe, and focus falls to the page on dismiss · medium · Toast, Toaster
- **Now.** A toast's dismiss button calls `dismiss(id)` (Toast.tsx:45, Toaster.tsx:236); the item is removed after its
  fade (Toaster.tsx:97-106) and, when it was the last one, the region is hidden (151-156). Nothing moves focus, so after
  F8 → dismiss, focus lands on `body`; nothing returns focus to where F8 was pressed (Toaster.tsx:200-208). Escape on a
  focused toast does nothing; there is no swipe on touch. (Focus rescue is plan C5.5, still open: no `useFocusRescue`
  exists; Chip has its own, Chip.tsx:93-103; Tag has none, Tag.tsx:54.)
- **Reference.** Radix Toast: Escape "when focus is on a Toast, closes the toast", swipe to dismiss (`swipeDirection`,
  `swipeThreshold`), F8 to the viewport, pause on hover, focus and window blur
  (https://www.radix-ui.com/primitives/docs/components/toast). Base UI Toast also swipes
  (https://base-ui.com/react/components/toast).
- **Fix (M).** Record the element focused before F8; Escape inside a toast dismisses it; on removal focus the next
  toast, else the recorded element, else nothing (C5.5's rescue, shared with Tag). Swipe in the stack direction with a
  50 px threshold, `touch-action: pan-y`, reduced motion = fade.
- **Test.** Partial: `modal` covers a toast actionable over a dialog; nothing for dismiss focus, Escape or swipe.

### Q5 · Pickers have no loading or async state · medium · Combobox, Tag picker, Custom select
- **Now.** Menu has `loading` / `loadingText` / `aria-busy` (Menu.tsx:47-53, 73-76, 91). Combobox, Tag picker and
  Custom select take only a static `options` array and an `emptyText` (no `loading`, no `aria-busy`; grep finds none in
  Combobox.tsx, TagPicker.tsx, CustomSelect.tsx). A server-backed search ("Find a person") shows "No results" while the
  request is in flight, and announces it (Combobox.tsx:141-145).
- **Reference.** React Aria ComboBox and ListBox support asynchronous loading through ListBox's load-more item
  (https://react-aria.adobe.com/ComboBox, https://react-aria.adobe.com/ListBox); Base UI Combobox documents async
  filtering with a status line (https://base-ui.com/react/components/combobox).
- **Fix (M).** `loading` on the three, reusing Menu's loading row (Spinner after `LOADING.short`), `aria-busy` on the
  listbox, the empty text and its announcement held back while loading, and an optional `onLoadMore` sentinel at the
  list's end.
- **Test.** None.

### Q6 · Tree view: checkbox trees aren't multiselectable and row actions are keyboard-unreachable · medium · Tree view
- **Now.** In `selectionMode="checkbox"` rows carry `aria-checked` (TreeView.tsx:194) but the root is a bare
  `role="tree"` with no `aria-multiselectable` (168). Row `actions` render as buttons inside the `treeitem`
  (209), and the prop's doc asks the consumer to give each `tabIndex={-1}` and "a keyboard equivalent elsewhere"
  (17-19): the component offers no way in, so a layer's lock and visibility toggles are pointer-only by default, and an
  interactive control inside a treeitem is a nested-interactive violation. Space also always activates (151), so a
  typeahead run can't contain a space.
- **Reference.** APG tree view: `aria-multiselectable="true"` on the tree when more than one item can be selected
  (https://www.w3.org/WAI/ARIA/apg/patterns/treeview/). React Aria Tree: `selectionMode="multiple"`, and
  `keyboardNavigationBehavior="tab"` lets Tab enter a row's controls (https://react-aria.adobe.com/Tree).
- **Fix (M).** `aria-multiselectable` in checkbox mode; the component sets row actions to `tabIndex=-1` itself and
  makes → from an expanded or leaf row (← in RTL) step into the row's actions, ← back to the row (the C2.2 rule), or
  React Aria's tab mode as an option; Space inside a typeahead run types.
- **Test.** `state` renders a tree with an action but only checks paint; no keyboard test.

### Q7 · A menu row's shortcut is read as part of its name, and `aria-keyshortcuts` is never set · low · Menu
- **Now.** A string `shortcut` is drawn as raw `<kbd>` elements without `aria-hidden` (Menu.tsx:340-341), so the row's
  name becomes "Save⌘S"; the Kbd component hides its keys (Kbd.tsx:95) but the menu path doesn't use it. The comment at
  335-338 says "the item carries aria-keyshortcuts"; no file but Approval and Search field sets it.
- **Reference.** APG on `aria-keyshortcuts` (https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#ariakeyshortcuts);
  React Aria's menu `Keyboard` slot is exposed as the item's keyboard shortcut, not its label
  (https://react-aria.adobe.com/Menu).
- **Fix (S).** `aria-hidden` on `.area-menu__shortcut`; set `aria-keyshortcuts` from the string (Search field's
  `ariaKeys`, SearchField.tsx:98). Same in Command palette rows (CommandPalette.tsx:259).
- **Test.** None; the `menu` suite reads names, so an assertion on "Save"'s name would hold it.

### Q8 · A text field in a Toolbar loses its caret keys · low · Toolbar
- **Now.** Any `[data-area-toolbar-item]` gets the roving arrows (Toolbar.tsx:38-55), and `ToolbarItem` marks "a
  Button, link, or other focusable control" (95-97). An `Input` or Number field wrapped in it can't move its caret with
  ← / → or Home / End. (Root forwarding and the container as a Tab stop are plan C2.2, still open, 58-75.)
- **Reference.** APG toolbar: a text input in a toolbar keeps ← / → for itself
  (https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/); Radix Toolbar skips roving for inputs
  (https://www.radix-ui.com/primitives/docs/components/toolbar).
- **Fix (S).** In `handleKeyDown`, return when the target is a text-entry element (`input:not([type=button|checkbox|radio])`,
  `textarea`, `[contenteditable]`) unless the caret is at the edge in the key's direction.
- **Test.** None (no Toolbar fixture).

### Q9 · Radio group's error and requirement aren't exposed · low · Radio group
- **Now.** The group is a `fieldset` (role group) carrying `aria-invalid` (Radio.tsx:92-101); `aria-invalid` is not
  supported on role group, so the error state isn't announced on entering the group; only read-only becomes
  `role="radiogroup"` (101). `required` is plan C3 (`NOT_REQUIRED` in forms.test.mjs:28).
- **Reference.** APG radio group uses `role="radiogroup"` (https://www.w3.org/WAI/ARIA/apg/patterns/radio/); React Aria
  RadioGroup puts `aria-invalid` and `aria-required` on the radiogroup (https://react-aria.adobe.com/RadioGroup).
- **Fix (S).** Keep the fieldset, add `role="radiogroup"` always with `aria-invalid` / `aria-required`; native
  `required` on the radios.
- **Test.** `forms` (required gap, C3); none for the invalid state.

### Q10 · Tooltips stay open while their page scrolls under a still pointer · low · Tooltip
- **Now.** An open tooltip closes on pointer moves away, pointer leaving the window, blur and a hidden page
  (Overlays.tsx:251-269); a wheel scroll fires no `pointermove`, so the tooltip follows its trigger (the engine
  re-places on scroll, overlay.ts:244) while the trigger slides away from the pointer. The plan's C5.6 decision ("close
  on any ancestor scroll") was taken for the timing but not for scroll.
- **Reference.** Radix Tooltip and React Aria close on scroll of the trigger's scroll parent
  (https://www.radix-ui.com/primitives/docs/components/tooltip, https://react-aria.adobe.com/Tooltip).
- **Fix (S).** A capture `scroll` listener while open that hides at once unless the keyboard focused the trigger.
- **Test.** None (`motion` covers timing only).

### Q11 · Command palette's step glyphs don't mirror in RTL · low · Command palette
- **Now.** The "has steps" chevron is `chevron-down` rotated 270 (CommandPalette.tsx:258) and Back is `arrow-up`
  rotated 270 (274); `command-palette.css` has no `:dir(rtl)` rule (24 other stylesheets do, e.g. calendar.css:218,
  pagination.css:136). In RTL the more chevron points the wrong way and Back points forward.
- **Reference.** React Aria and Radix mirror directional icons in RTL; APG has no rule (visual).
- **Fix (S).** `.area-command-palette__more:dir(rtl) svg, .area-command-palette__back:dir(rtl) svg { scale: -1 1 }`.
- **Test.** None.

### Q12 · A touch tap on a submenu row toggles nothing visible until released · low · Menu sub
- **Now.** The row opens on `click` or a mouse `pointerenter` (Menu.tsx:221-222); on touch the click opens it with
  `entry.current = true`, focusing the first sub row (198-202). That works, but a tap on another parent row closes it only
  through the focusin rule (204-214), and a second tap on the same row does not close it (`setOpen(true)` only), so
  there's no way to fold a submenu on touch but tapping elsewhere.
- **Reference.** Radix and React Aria toggle a submenu on tap (https://www.radix-ui.com/primitives/docs/components/dropdown-menu,
  https://react-aria.adobe.com/Menu).
- **Fix (S).** `onClick` toggles when the submenu is open and the last pointer was touch. Fold into C1.1's
  `useSubmenuIntent`.
- **Test.** None.

### Q13 · Tag picker's tag keys ignore RTL · low · Tag picker
- **Now.** ← from the field's start goes to the last tag, ← / → move between tags (TagPicker.tsx:189-190, 221-226)
  with no direction check; in RTL the field's start is on the right and the tags read right to left, so the arrows
  run backwards. Tabs, Tree view, Toolbar, Segmented, Calendar and OTP all read `direction`.
- **Reference.** React Aria TagGroup reverses arrows in RTL (https://react-aria.adobe.com/TagGroup).
- **Fix (S).** Swap the keys when `getComputedStyle(field).direction === "rtl"`.
- **Test.** None.

### Q14 · Empty and hint text sit inside the listbox · low · Combobox, Tag picker
- **Now.** Combobox renders its empty row inside `role="listbox"` (Combobox.tsx:293); Tag picker its hint and empty rows
  (TagPicker.tsx:264-265), as `role="presentation"`. A listbox owns only options and groups, so screen readers skip that
  text or report an empty list. Custom select moved its empty words beside the listbox (CustomSelect.tsx:492-493, audit
  B-31); Combobox announces the empty text (141-145) but Tag picker's hint is never said.
- **Reference.** APG listbox: owned elements are options or groups (https://www.w3.org/WAI/ARIA/apg/patterns/listbox/).
- **Fix (S).** Move both outside the listbox as Custom select does; give Tag picker's hint to the input as
  `aria-describedby`.
- **Test.** None.

### Q15 · A pointer-opened context menu opens toward the end in RTL · low · Context menu
- **Now.** Only the keyboard path mirrors (`point.rtl`, ContextMenu.tsx:84-85, 124-125); a right-click passes
  `{ x, y }` without `rtl` (150), so the menu grows rightward from the pointer in a right-to-left page.
- **Reference.** Native RTL context menus and Radix (which positions via the side from `dir`) open toward the start
  (https://www.radix-ui.com/primitives/docs/components/context-menu, `dir` prop).
- **Fix (S).** Set `rtl` from the target's direction on the pointer path too.
- **Test.** None.

### Q16 · Drawer has no swipe to close on touch · low · Drawer
- **Now.** A drawer closes from the close control, Escape or a backdrop press (Drawer.tsx:63-110); no drag handling.
- **Reference.** Base UI Drawer (swipe to dismiss) (https://base-ui.com/react/components/drawer); Vaul-style sheets.
- **Fix (M).** With the shared `useDrag` (C7.1): drag toward the drawer's edge past 1/3 of its size or a fling closes;
  reduced motion closes without following.
- **Test.** None.

### Q17 · A sort change isn't announced · low · Table
- **Now.** The sort button flips `aria-sort` on its `th` (Table.tsx:94-97); nothing says the new order, and the
  focused button's own name doesn't change, so a screen reader user hears nothing after pressing it.
- **Reference.** APG sortable table relies on `aria-sort` (https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/);
  React Aria's table announces the new sort through its live announcer (https://react-aria.adobe.com/Table).
- **Fix (S).** `announce(\`${heading}, sorted ${order}\`)` after `onSortChange` (the shared announcer).
- **Test.** None (no Table fixture). Selection and grid keys are out of scope by the spec's decision
  (docs/specs/table.md:29, DataGrid candidate).

### Q18 · Number field has no PageUp / PageDown · low · Number field
- **Now.** Keys are ↑ / ↓ with Shift×10 and Alt×0.1, Home / End to bounds, Enter, Escape (NumberField.tsx:138-150).
- **Reference.** APG spinbutton: PageUp / PageDown move by a larger step (optional)
  (https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/); React Aria NumberField supports them
  (https://react-aria.adobe.com/NumberField).
- **Fix (S).** PageUp / PageDown = ×10 (as Shift). The scrub's modifier jump (NumberField.tsx:173-177) is plan C4, still
  open.
- **Test.** `forms` and `states` only.

### Q19 · OTP field rewrites its value during composition · low · OTP field
- **Now.** `onChange` cleans and writes the controlled value on every input (OTPField.tsx:61, 105-118), including while an
  IME composes in `characters="alphanumeric"` (e.g. full-width digits from a Japanese keyboard), which can break the
  composition or drop characters.
- **Reference.** React Aria text fields leave the value alone during composition; Base UI's OTP-style inputs gate on
  `compositionend`.
- **Fix (S).** Skip cleaning while `event.nativeEvent.isComposing`; clean on `compositionend`.
- **Test.** None (`forms` types ASCII only).

### Q20 · Dropped and pasted files aren't announced · low · Composer
- **Now.** A drop or a paste hands files to `onFiles` (Composer.tsx:112-130) with no announcement; the drop zone's
  paint is the only feedback.
- **Reference.** React Aria's drop hooks announce "Dropped N items" (https://react-spectrum.adobe.com/react-aria/useDrop.html).
- **Fix (S).** `announce(\`${n} files added\`)`; File upload already uses `useAnnouncement`.
- **Test.** None.

### Still open from earlier audits (one line each, verified in today's source)

| Item | Where now | Suite |
|---|---|---|
| C1.1 submenu intent, one menu engine (I1, I2) | Menu.tsx:203-214 focusin close, 222 pointerenter open; three engines remain (Overlays.tsx:114-204, Menu.tsx:117-143, ContextMenu.tsx:182) | `menu` gaps |
| C2.1 typeahead cycling, Space in a run (I5) | Overlays.tsx:152-158, Menu.tsx:132-138, TreeView.tsx:153-162 | `menu`, `list` gaps |
| C2.2 roving model; Accordion arrows (I13, I31) | Toolbar.tsx:58-75 (root `tabIndex=0`, mutated); Accordion.tsx:79-80 | none |
| C3 required, reset (I6) | CustomSelect.tsx:464 `aria-required` only; NO_RESET / NOT_REQUIRED tables, forms.test.mjs:22-31 | `forms` gaps |
| C4 scrub rebase (I12) | NumberField.tsx:173-177 | none |
| C5.2 arrow at 50%; anchor scrolled away; Context menu placed once (I4, I19) | popover.css:67-70; overlay.ts:220-256 (no anchor-hidden); ContextMenu.tsx:71-95 | none |
| C5.5 focus rescue; Scroll area always a Tab stop (I16, I23) | Toaster.tsx:91-106, Tag.tsx:54; ScrollArea.tsx:136 | none |
| I17 no windowing | no `virtualize` anywhere | none |
| E5 / I27 Board drag and drop | Board.tsx (no pointer or drag handlers) | none |

## Top 15, ranked

1. **C1.1** Submenus close on the diagonal and flash on a brush; two highlighted rows across menu engines (open, M).
2. **C3** `required` doesn't stop empty submits in six pickers; seven families ignore form reset (open, M).
3. **Q3** Context menu unreachable by touch on iOS; `LONG_PRESS` unused (medium, M).
4. **Q1** Custom select's filter picks an option on an IME Enter (medium, S).
5. **Q6** Tree view: checkbox mode not multiselectable; row actions keyboard-unreachable (medium, M).
6. **Q4** Toasts: focus falls to the page on dismiss; no Escape or swipe (medium, M; includes C5.5).
7. **Q2** Escape during composition cancels edits in Editable text, Composer, palette, Custom select (medium, S).
8. **Q5** No loading state on Combobox, Tag picker, Custom select; "No results" announced mid-request (medium, M).
9. **C2.2** Toolbar's container is a Tab stop; Accordion has no header arrows (open, M).
10. **C5.2** Arrows point at the surface's middle; menus stay pinned after their anchor scrolls away (open, M).
11. **Q7** Menu row names include the shortcut glyphs; no `aria-keyshortcuts` (low, S).
12. **C2.1** Typeahead can't cycle a repeated letter or type a space (open, L with the list hook).
13. **Q8** Arrow keys taken from text fields inside a Toolbar (low, S).
14. **Q9** Radio group's invalid state not exposed (fieldset, not radiogroup) (low, S).
15. **Q10** Tooltips stay open while the page scrolls under a still pointer (low, S).

The behaviour harness can hold every S fix above: Q1, Q2 and Q19 with `page.compose`; Q3, Q4 and Q16 with touch
emulation; Q6, Q7, Q8, Q9, Q13 and Q14 by reading the accessibility tree and focus. The seven families with no fixture
(Accordion, Table, Stepper, Toolbar, Board, Composer, Editable text) need one before their keyboard maps can be held.
