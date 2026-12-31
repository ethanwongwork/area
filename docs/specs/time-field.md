# Time field spec

**Captures:** `docs/research/captures/time-field/`
**Research:** [design-system sources](../research/compass-components-2026-10-13/time-field.md) (pinned commits, cited lines)
**Peers:** Input (the shell, sizes, focus), Date picker and Date range picker (dates; a later DateField shares the
segments), Number field (stepping a number), Menu (the list of times), Calendar

## Owner decisions

- 2026-10-13: the Compass review → the backlog's "TimeField" under "Date and time" ("Keep segmented date editing
  distinct from a text field with a mask"), with Password field, OTP field, Progress circle and Stepper.

## Job and boundaries

A time field takes a time of day: a reminder, a meeting start, a scheduled run. Hour, minute, optional second and
AM/PM are each typed or stepped on their own; with `step`, a list of times at that interval can be picked from instead.
Not a duration (minutes and hours of length), not a date (Date picker), not a time zone picker, not a wheel (Compass's
mobile picker; no desktop system draws one).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| hourCycle | the locale's (default), 12, 24 | React Aria and Fluent read `Intl` hourCycle; MUI the adapter; Mantine and Ant a prop | — |
| granularity | minute (default), second | React Aria, MUI X, Mantine, Ant `showSecond` | — |
| step | none (default), minutes between listed times | ChatGPT's task schedule (15); Fluent `increment` 30; Ant `minuteStep`; MUI `timeSteps` | ChatGPT |
| icon | none (default), the clock, any | React Aria starter, Mantine `leftSection` | — |
| variant | outline (default), soft | Input's | — |
| size | sm, md (default), lg | Input's tiers; Spectrum 2 S 24 / M 32 / L 40 | — |
| state | empty, partly filled, filled, invalid, disabled, read-only | all | — |

Excluded: scrolling hour / minute columns (Ant, MUI desktop, Mantine; ChatGPT uses one list), a wheel (Compass, iOS),
a native `<input type="time">` (its look and 12/24 belong to the browser; no full system ships it).

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| chatgpt | target product | Scheduled › New task › Time: a read-only combobox "9:00 AM PT" with a 20 chevron; a listbox of 96 times 15 minutes apart, the chosen one checked, opened centred on it | chatgpt.com/scheduled, 2026-10-13, opened and closed without saving | evidence only | `chatgpt--schedule-time-{trigger--rest,list--open,option--rest,option--selected}` |
| react-aria | design system (source) | TimeField segments: spinbutton roles, keys, placeholders, hourCycle, labelling | `packages/react-aria/src/datepicker/useDateSegment.ts`, `react-stately/src/datepicker/useTimeFieldState.ts` at `9b7a06e` | Apache-2.0 | — |
| spectrum-2 | design system (source) | TimeField: field 24 / 32 / 40; focused segment blue-800 / white, 2 radius, 2 padding | `@react-spectrum/s2/src/TimeField.tsx` at `9b7a06e` | Apache-2.0 | — |
| mui-x, mantine, ant, fluent, carbon | design systems (source) | sections, step props, column and list popovers, row sizes | pinned in the research file | MIT / Apache-2.0 | — |
| area | this system | Every gallery tile at 1:1, light and dark | the app, headless Edge | — | `area--*` (26) |

Notion's date picker has "Include time" (a typed "9:00 AM" field), but turning it on edits a page's date, so it was not
opened. Figma has no time field.

## Anatomy

```
chatgpt  div[data-slot=popover-anchor] (109 × 40 row cell): input[role=combobox][readonly] 14/20 · button[tabindex=-1] 20 chevron
         popover 160 wide, radius 16, padding 10, 0.5px ring + 8/16 shadow: listbox (max-h 288) of 96 buttons[role=option]
         option 140 × 30, padding 5 8, radius 12, 14/20, tabular numerals; selected: black 5% plate + a 16 check at the end
area     div.area-input.area-time-field[role=group]      Input's shell; hugs its segments
           span.area-input__icon                          the clock (optional)
           span.area-time-field__segments                 tabular numerals
             span.area-time-field__part > span.area-time-field__segment[role=spinbutton]  hour
             span.area-time-field__part > span.area-time-field__literal ":" + segment     minute (second)
             span.area-time-field__part > literal " " + span.area-time-field__segment.area-time-field__period  AM/PM
           span.area-input__action > button.area-input__action-button.area-time-field__trigger   with `step`
             Menu.area-time-field__list > MenuItem[role=menuitemradio] …
```

## Measurements

ChatGPT's list (`node scripts/capture-compare.mjs docs/research/captures/time-field/chatgpt--*.json`, trimmed):

| slot · property | chatgpt list | chatgpt option | chatgpt option · selected |
|---|---|---|---|
| size | 160 × 308 | 140 × 30 | 140 × 30 |
| padding | 10 | 5 8 | 5 8 |
| radius | 16 | 12 | 12 |
| type | — | 14/20 400, tabular | 14/20 400 |
| background | #fff, 0.5px ring, 0 8 16 −4 shadow | none | black 5% |
| check | — | — | 16 at the end, 8 in |

Area md (captures): field 88 × 32 at "9:30 AM", segments 20 tall, 2 padding either side; sm 28, lg 40.

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| shell, sizes, variants, focus, invalid, disabled | Input's; the field hugs its segments | peer Input; Spectrum 2 24 / 32 / 40 | — |
| entry | segments, each `role=spinbutton` with now / min / max / text, named Hour, Minute, Second, AM/PM | React Aria, Spectrum 2, MUI X, Mantine | ChatGPT has no typed entry; a list alone can't hold 9:07 |
| keys | Up / Down ±1 and wrap; Page Up / Down 2 hours or 15 minutes; Home / End; digits auto-advance once no digit could follow; Backspace clears, then moves back; Left / Right between segments; A / P for the period | React Aria and MUI agree | Mantine clamps instead of wrapping; not adopted |
| empty | "––" for numbers, the real "AM" for the period, in the placeholder ink | React Aria | — |
| focused segment | Editable text's editing surface (`selection-surface`) with the field's own ink, 2 corner (`radius-min`), 2 sides hanging over its neighbours (negative 2 margins; the separators drawn above), so the time spaces as text and the digits start at Input's inset (9 / 11 / 15) | Owner (round 24); peer Editable text; Spectrum 2's 2 / 2 geometry | Spectrum 2, Mantine and Untitled UI fill it with the accent and white; the owner found that block foreign to a field's text |
| hour cycle | the locale's by default | React Aria, Fluent | — |
| value | "HH:MM" or "HH:MM:SS", 24-hour, null while a segment is empty; a hidden input submits it under `name` | Date picker's "YYYY-MM-DD" | — |
| list | with `step`: a trailing chevron (InputAction's box, out of the Tab order) or Alt+Down on a segment opens a Menu of times `step` apart as check rows; the chosen time is focused and centred | ChatGPT (15 minutes, check, opened centred); Fluent 30; peer Combobox (chevron `tabindex=-1`, Alt+Down) | ChatGPT's 30 rows at radius 12 in a radius 16 surface are its own menu style; Area uses Menu's rows |
| list format | "9:00 AM" (12-hour) or "09:00" | ChatGPT | — |
| list height | 12 rows before it scrolls | Fluent ("12 items") | ChatGPT shows about 10 in 288 |

## States

| State | Slot · property changes | Evidence |
|---|---|---|
| a segment focused | `selection-surface` behind it, the field's ink; Input's focus edge on the shell | owner, round 24; Editable text |
| empty segment | "––" in the placeholder ink | React Aria |
| invalid | Input's invalid edge; `aria-invalid` on the segments | peer Input |
| success / warning | Input's success and warning edges on the shell, from `validationStatus` or a Field's status (2026-11-07) | peer Input |
| disabled | segments out of the Tab order, disabled ink, no list; the manifest's `disabled` state, `data-disabled` on the field | React Aria |
| read-only | segments focusable, not editable; no list; the manifest's `read-only` state, `data-read-only` on the field | React Aria |
| list open | Menu; the chosen row checked | ChatGPT |

**State hooks (manifest).** Besides `disabled` and `read-only`, `invalid` is Input's on the same element (`aria-invalid`) and `open` its list's, a Menu (`:popover-open`), both declared with `statesFrom`.

## Behavior and accessibility

- The field is a `group` named by `aria-label` or a Field label; with `aria-labelledby`, each segment reads
  "<label> Hour" (React Aria does this because VoiceOver on iOS doesn't announce groups). Each segment is its own Tab
  stop, as in React Aria.
- A Field's `aria-invalid` and validation status paint it.
- A value the page holds wins: a whole time it does not take gives way to its own. A part being typed stays empty until it is whole. The form gets the value, never the parts.
- Not verified: typing on touch keyboards (segments are not contenteditable, so a phone keyboard won't open; React Aria
  switches segments to `textbox` with contenteditable on iOS), right-to-left order, screen-reader announcements.

## Visual pass

In the app at 1× and 2×, light and dark, Default and Compact. Typed with real keys: "9", "45", "P" → 9:45 PM, focus
moving on by itself; Up, Up, Page Down on the minute → 32; Backspace clears the hour; "12" fills it and moves on. The
list opens with 9:00 AM focused and checked; Down then Enter picks 9:15. Changed during the pass: the hour no longer
reserves two digits, which pushed "9" away from its colon; the list now centres under the canvas's CSS zoom.

## Review note, 2026-10-13 (round 26)

- **What changed:** the time sits closer to the field's edges and reads as ordinary text ("9:30 AM", not "9 : 30
  AM"). The highlight on the part you are typing into now hangs over its neighbours instead of pushing them apart.
- **Why:** you said the side margins looked slightly too large; the digits were 2px deeper than an Input's text at
  each end. They now start exactly where an Input's text starts, at every size.

## Open questions


1. Segments aren't typeable on a phone keyboard yet. Recommendation: fine for the desktop app; add React Aria's
   contenteditable mode when Area ships to touch.
2. A DateField (the same segments for dates) would share this code. Recommendation: extract the segment engine when
   DateField is built.

## Feedback log

- 2026-10-13 · owner, review round 24 (needs changes): "can you make the editing state be more custom to the component,
  for the highlighted text, should it just be black?" → the focused segment takes `selection-surface` (Editable text's
  editing surface) with the field's ink, not the Selection plate with inverse ink → time-field.css. Own pass for
  consistency: the chevron leaves the Tab order and Alt+Down opens the list, as Combobox's → TimeField.tsx. Headless
  Edge: light and dark shots of the focused segment; Alt+Down focuses the checked 9:00 AM.
- 2026-10-13 · owner, review round 25 (rethink): "margins on the horizontal sides seem slightly too large?" → measured in
  headless Edge: the digits started 13 / 13 from the edges at md (Input's text 11), the segments' 2px padding added to
  Input's inset, and 4 around the colon → each segment's plate hangs 2 over its neighbours (`margin-inline: -2`), the
  separators drawn above; digits now at 9 / 11 / 15 at sm / md / lg, both ends, as Input; md "9:30 AM" 88 → 76 wide →
  time-field.css.
- 2026-10-13 · owner, review round 26 (rethink): "is it better to have the 9 : 30 or 9:30?" → answered with the
  evidence, no change yet: ChatGPT's time list ("9:00 AM"), the native time input, macOS and MUI X set the colon tight;
  Spectrum 2 and React Aria pad each segment 2, which reads as a slight space; Area's own list rows in this field read
  "9:00 AM". Recommendation: keep "9:30" so the typed time and its list rows match.
- 2026-10-13 · owner, in chat: "okay agree" → "9:30" kept; approved → Complete.
- 2026-11-11 · system evaluation F5 · the manifest declares `invalid` (Input's) and `open` (its Menu's) with `statesFrom`; no paint changed.
- 2026-11-14 · plan B7.8, B7.10 → disabled and read-only are the field shell's disabled and read-only recipe (input.css): this family's own copies are removed. Read-only now rests one fill step deeper than editable (outline on the soft fill, soft on its hover step). Its manifest takes disabled and read-only from Input. Why: docs/research/system-evaluation-2026-11-11 (README §5, phase2/disabled.md); the owner took every recommendation on 2026-11-11.

## Review note, 2026-10-22 (round 69)

- **What changed:** Selection now defaults to the accent, so this family's checked, on, selected, current and filled
  parts are the accent blue instead of near-black (#282828). Nothing else changed. A theme set to Selection Neutral
  looks exactly as before; the "Selection / neutral" tile shows it.
- **Why:** your pick of option B: one setting colours everything selected, so a selected card's edge and the mark
  inside it always match (docs/research/selection-colour-2026-10-22). With an accent chosen, most of the system was
  blue already; buttons follow Action, which stays neutral.

### 2026-11-07 · Success and warning; the list's open state; the event (components audit O1, O3)

- **What changed:** `validationStatus` and a Field's status paint the shell as Input's; `open` / `defaultOpen` / `onOpenChange` control the list of times; `onValueChange(value, event)` passes the key or click.
- **Why:** Time field mapped a Field's `error` and dropped success and warning (TimeField.tsx:82); its list had no open-state API, while every overlay has the trio (Governance § 4). From the components audit's internal peer comparison (`docs/research/components-audit-2026-11-07/internal.md`); the owner took every recommendation ("Take all recs", 2026-11-07).
- **Verdict:** awaiting the owner.

- 2026-11-11 · System evaluation F5: the manifest lists the `disabled` and `read-only` states the field already paints (`data-disabled`, `data-read-only`); invalid stays Input's paint on the same element. No visual change.

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** A focused segment draws the inset ring over its editing surface (A6.2, S12; it had no ring).
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

### 2026-11-14 · One field shell (system plan, Phase 2, B3)

- Segments and separators are line slots on the centring model (they sat 0.62 high at type 13); the editing plate keeps its line height.
- Why: docs/research/system-evaluation-2026-11-11 (B3.1, B3.2, B3.3, B2.2 in fields; README §5); the owner took every recommendation on 2026-11-11 and the 24 targets on 2026-11-13. B3.2: field text stays on Button's inset (Keep 10, the pick), so nothing moved.
- Verdict: awaiting the owner.

## Interaction pass, 2026-12-15

From the interaction audit of 2026-12-11 (`docs/research/quality-2026-12-11/interaction.md`).

- **C3.** `required` is a hidden required value: a submit without a whole time is stopped, the first segment takes
  focus, the field is `aria-invalid` until a time is whole, and each segment carries `aria-required`. A form Reset puts
  back `defaultValue` and clears an edit in progress.
- Tests: `interaction-pass.test.mjs`; behaviour `forms`.

### 2026-12-22 · The end action keeps an even inset (SF-20, D-26)

- A nested action or stepper no longer clears the field's round corner, which it does not touch: 4 from the top and 4 from the side at every radius (it was 5 to 12 from the side at larger corners and pills).

### 2026-12-22 · One ring (SF-65)

- The field's ring shows while its text control holds focus. An action, a stepper or a remove inside it shows its own ring and the field none.

### 2026-12-22 · Soft hover strengthens (SF-38, D-10)

- A soft field's edge steps to the outline field's hover edge under the pointer; it stepped to that field's rest edge, which is fainter than the soft one, so it faded.

### 2026-12-22 · Right to left (SF-25)

- Numbers, codes and keys keep their order in every direction; a mark centred by a physical translate is placed physically; a submenu stays on its row. One rule each: docs/DESIGN_SYSTEM.md, "Right to left"; measured with Hebrew text in `tests/behaviour/suites/environments.test.mjs`.

### 2026-12-22 · One ring, the segment's own dropped (SF-65)

- The segment is the field's text control, so the field shows the one ring and the segment its editing surface; both drew one since the review of 2026-11-11.

### 2026-12-23 · One form value and one reset (SF-45)

- What the form gets is `FormValue` and a reset is `useFormReset` (form-value.tsx), the only hidden input and the only reset listener in the package: a disabled control submits nothing, `form` reaches the value and the reset both, and a prevented reset changes nothing.

### 2026-12-23 · Takes form (SF-45)

- `form` names a form elsewhere on the page, as a native control's does.

### 2026-12-23 · One language (SF-50)

- With no `locale`, dates are written in the browser's language in Calendar as in the pickers and Time field (`useLocale`, dates.ts; Calendar was en-US); a server writes en-US and the browser's follows, so markup agrees. `firstDayOfWeek` stays Sunday in every language, and the prop says so.

### 2026-12-23 · Words and numbers in the reader's language (SF-51)

- AM, PM and the list's times are the locale's own (Intl), and the letter that tells its two words apart sets the period beside A and P. Additive `labels` name the segments and an empty one.

### 2026-12-23 · The locale's order, and its own width (fields/F-19, F-20, F-23)

- On a 12-hour clock AM / PM stands where the locale writes it: first in Korean, Chinese and Japanese ("오전 9:30"), with the locale's own space or none. The arrows, typing and the order of the Tab stops follow. A submit without a whole time still focuses the hour.
- In a Field the shell keeps its segments' width (70 at the defaults for "9:30 AM"); it stretched to the column.
- Until a segment is filled the colons take the placeholder ink; they were the darkest mark in an empty field.

### 2026-12-23 · A segment owns the field's height (S4-10)

- A segment's target is 24 tall. Its width stays its words': segments stand side by side in one field, which is the exception written in docs/DESIGN_SYSTEM.md, "Targets".

### 2026-12-27 · `onOpenChange` passes its event (K-10, D-52)

- `onOpenChange(open, event)` passes the browser's `toggle` event, for a press, a key and a press elsewhere alike. Held by the behaviour `open-change` suite.

### 2026-12-27 · The list's button (C5A-28)

- Its tooltip shows its name and no longer describes it with the same words. Menu's `tooltip` does so wherever it equals the trigger's `aria-label`.

### 2026-12-30 · A refused time is not submitted (C7C-02)

- A time the page refuses is no longer shown, submitted or built on (09:30 refused went to 10:30, then 11:30). An emptied part still waits to be typed, whether the page took the `null` or not; meanwhile the form gets the page's value.
- The value is held with `useControllableValue`, the parts with `useValueView`. Held by the behaviour suite `own-value`.

### 2026-12-30 · A form reset returns to the latest default (C7C-11; owner took the recommendation)

- A reset put back the `defaultValue` the control mounted with. It puts back the one the page passes now, as the browser's own fields do, so a form that saves and passes the saved values as defaults resets to them. A held value still wins, and a canceled reset leaves it. Held by the behaviour `later-default` and `react18-later-default` suites.
