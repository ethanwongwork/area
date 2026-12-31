# Stepper spec

**Captures:** `docs/research/captures/stepper/`
**Research:** [design-system sources](../research/compass-components-2026-10-13/stepper.md) (pinned commits, cited lines)
**Peers:** Timeline (the vertical column, marker and line), Progress (how far, without steps), Tabs (switching views,
not progress), Pagination (Cursor's "1 of 3" pager), Button

## Owner decisions

- 2026-10-13: the Compass review → the backlog's "Stepper" ("Navigation and commands"), with Password field, OTP field,
  Time field and Progress circle.
- 2026-10-21: the Theme setup's steps as "the Sidebar rail": a vertical Stepper of the categories, the open one listing
  its settings ([research](../research/onboarding-setup-2026-10-21.md)) → an open step's content (`children`).

## Job and boundaries

A stepper shows where a person is in a flow of steps (set up a workspace, publish a library, import a file): what is
done, where they are, what is left. Done steps can be revisited. Not Tabs (views, not progress), not a pager ("1 of 3"
with arrows, which is Cursor's "stepper"), not Timeline (events that happened), not a checklist of independent tasks
(GOV.UK's task list; VS Code's walkthrough).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| orientation | horizontal (default), vertical | near-universal (Atlassian horizontal only, GOV.UK vertical only) | — |
| status (per step) | complete, current, pending, error (`upcoming`, `invalid` deprecated aliases) | complete / current / upcoming everywhere; error in Carbon, Ant, MUI | — |
| content | title; optional description; what an open step holds (`children`) | all; MUI optional, Ant description; Base Web ProgressSteps and GOV.UK step-by-step open a step in place | the Theme setup's Sidebar |
| behavior | static; done steps as buttons (`onStepSelect`); every step (`nonLinear`) | WAI, Atlassian, Spectrum, MUI linear; MUI `nonLinear`, Mantine, Ant | — |

Excluded: sizes (none in Carbon, MUI, Atlassian, Untitled UI; Area keeps Timeline's one marker), labels under the
marker (MUI `alternativeLabel`, Mantine `bottom`, Atlassian), dots instead of numbers (Atlassian), loading steps
(Mantine), icons in markers.

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| wai | guidance | `ol`, `aria-current="step"`, hidden "Completed:" text | WAI tutorials, multi-page forms; ARIA 1.2 `aria-current` | W3C | — |
| mui | design system (source) | Stepper, StepIcon 24, StepConnector 1px, `alternativeLabel`, `nonLinear` | `packages/mui-material/src/Step*` at `ade9a69` | MIT | — |
| carbon, mantine, ant, atlassian, untitled, zag/ark, spectrum, gov-uk | design systems (source) | markers 24-42, connectors 1-2px, label gaps 8-12, states and ARIA | pinned in the research file | MIT / Apache-2.0 | — |
| timeline | Area | the vertical geometry: 24 marker (compact 20), 1px line, 4 gaps, 16 between events, first-line alignment | `docs/specs/timeline.md` | — | — |
| area | this system | Every gallery tile at 1:1, light and dark | the app, headless Edge | — | `area--*` (14) |

Target products searched without a step indicator: ChatGPT (settings, GPT builder), Notion (import, settings), Figma
(publish library, file browser). Cursor's "stepper" is a pager (`1 of 3` with arrows) and its walkthrough a checklist.

## Anatomy

```
area  ol.area-stepper.area-stepper--horizontal|vertical[aria-label]       flex; owns marker size, gap, line
        li.area-stepper-step.area-stepper-step--<status>[aria-current=step]  status sets ring, disc, ink; ::after the line
          span.area-stepper-step__body | button.area-stepper-step__button[aria-label?]  marker + text, gap 12; the button's row plate is a ::before 4 outside
            span.area-stepper-step__marker[aria-hidden]   24 circle (compact 20), 1px ring: number, the 12 check, or "!"
            span.area-stepper-step__text                  first line centred on the marker
              span.area-stepper-step__title (+ span.area-sr-only ", completed")
              span.area-stepper-step__description         muted
          div.area-stepper-step__content                  children: under the text, in line with the title, 8 below it
```

## Measurements

From the Area captures (light, Default, round 25): marker 24 with a 1px ring, 12 tabular numerals; title 14/20 400
starting 36 from the marker's start (24 + 12, Timeline's); the line 1px divider, 12 after the title and 12 before the
next marker; vertical: Timeline's column, 16 between steps, the line 4 clear of each marker.

| property | MUI | Mantine md | Ant default / small | Untitled UI | Carbon | Area |
|---|---|---|---|---|---|---|
| marker | 24 | 42 | 32 / 24 | 24 (sm) | 16 icon | 24 (compact 20), Timeline's |
| number | 12 | 14 | 14 / 12 | 14 | — | 12, 400 |
| connector | 1px | 2px | 1px | 2px | 2px | 1px (Area's stroke) |
| label gap | 8 | 12 | 8 | 12 | 8 | 12 (Timeline) |
| current | solid primary | primary ring | solid primary | ring + halo | icon | Selection fill, its ink for the number |
| complete | solid + check | solid + check | ring + check | solid + check | check icon | 1px Selection ring + check |
| upcoming | grey disc | grey ring | grey ring | grey ring | ring icon | 1px `edge-control-hover` ring, muted number |

## Decisions

Rethought in round 25 (owner: "should these be the same as timeline? there seems to be some line overlaps and
inconsistencies with other components"): Stepper is Timeline's geometry with numbered markers, and its markers use the
choice controls' paint.

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| markup | `ol` of `li`, `aria-label` on the list, `aria-current="step"` on the current one, a hidden status word after each title | WAI, Atlassian, Spectrum, GOV.UK | — |
| marker | 24 (compact 20) circle | Timeline's marker; MUI, Untitled UI, Ant small, Chakra xs | Timeline's marks have no plate; a step's number needs a container |
| text gap | `gap-row` (8 / 12 / 16 at type 13 Compact / Default / Comfortable): the title 30 from the column's start at the default (18 marker + 12) | Timeline (owner, round 25) | Round 24 had 8 (MUI, Ant) |
| title | 14/20, 400; default ink for done and current, muted for upcoming | Timeline's 400 | Round 24 had 500 (MUI, Chakra) |
| number | 12, tabular, 400 | MUI 12; Count's tabular numerals | — |
| upcoming | 1px ring in `edge-control-hover`, the muted number | Checkbox and Radio's rest edge (the firmer edge for small marks) | Round 24 used `edge-control`, lighter than any choice control |
| current | the Selection fill, its ink for the number: the one solid mark | Checkbox / Radio checked; Timeline's current event in Selection ink; MUI, Ant fill the current step | Round 24 ringed it (Mantine, Untitled UI) and filled the done steps, so every done step outweighed the current one |
| complete | a 1px Selection ring with the 12 check in Selection ink | MUI, Mantine (a check marks done) | Kept quieter than current |
| invalid | a 1px danger ring, "!" in danger | Carbon, Ant, MUI error | — |
| line | Timeline's: 1px `border-divider`, one paint in every state | peer Timeline (owner, round 25) | Round 24 painted it Selection after done steps (Carbon, Mantine, Ant), a black line no other Area line draws |
| horizontal | steps take their content's width and share what is left; the line runs 12 after the text and stops 12 before the next marker, level with the marker's centre; a step never shrinks below its content, so the line can't run into a title | Timeline's gaps | Round 24 let steps shrink, and the line overlapped titles |
| vertical | Timeline's column: the line through the marker's centre, 4 clear of each marker, two clusters between steps (12 / 16 / 20) | peer Timeline | — |
| open step | `children` sit under the text, in line with the title (marker + 12), 8 below it; vertical: the line runs on beside them, since the step grows; horizontal: a row of its own under the step | Base Web ProgressSteps, GOV.UK step-by-step (intake: a slot, rung 4; a description is muted text and an `ol` holds only steps) | — |
| going back | done steps are buttons; the row plate (hover, pressed) and the focus ring lie 4 outside, behind, taking no room | WAI, Atlassian, Spectrum, MUI linear; PRODUCT_UI rules 2-3 | Round 24's −4 margin made the button narrower than it drew, one cause of the overlap |

## States

| State | Changes | Evidence |
|---|---|---|
| upcoming / current / complete / invalid | as Decisions | as Decisions |
| step button hover / pressed / focus-visible | `bg-component-hover` / `-active` plate 4 outside; the focus ring on it | PRODUCT_UI rules 2-3 |
| a change of status | the marker's fill and ink fade on `quick`, `ease-effects`; the check and the number swap at once | docs/MOTION.md, "State change"; owner, 2026-12-30 |
| disabled step | `opacity-disabled`, not a button | Mantine, MUI |

## Behavior and accessibility

- Status reaches assistive tech as words ("Members, current step"); markers are hidden. `statusLabels` changes the
  words.
- Done steps are real buttons (Enter and Space). The current step isn't one. Taking a step keeps focus on it: its
  button goes, so its body takes focus (`tabindex="-1"` until it loses it), ringed as the button was, and Tab goes on
  from there (2026-12-15).
- A step button whose title is plain text is named by `aria-label`, its title and status word joined by a comma
  ("Item one, completed"), and its description, if any, describes it (`aria-describedby`); a name from content put a
  space before the comma, as the hidden word is an absolute box (2026-12-15). A title that isn't plain text is named by
  its content.
- The current step keeps `aria-current="step"` whatever its status, one in `error` included (2026-10-19).
- An open step's content is ordinary content after the step's body, inside its `li`: its own controls keep their own
  roles and Tab stops (the Theme setup puts a Nav there).
- Not verified: content in a horizontal step beyond one look; very long titles in horizontal steps (they wrap within the step's share), right-to-left.

## Visual pass

In the app at 1× and 2×, light and dark, Default and Compact. Changed during the pass: the current step's ring used a
colour token as a width and drew nothing; it is now two line widths. The done check went from a 16 box to 12 in the 24
disc. Pressing "Details" in the going-back demo makes it current and the later steps upcoming. Round 25: headless Edge
3× shots beside Timeline after the rethink; the going-back demo (four steps in 480) shows every line clear of the
titles.

## Review note, 2026-10-13 (round 25)

- **What changed:** Stepper now uses Timeline's spacing, type and line: text further from the marker, regular weight,
  one grey line that stops short of each marker. Only the current step is a solid circle; done steps are a ring with a
  check. The line no longer runs into titles.
- **Why:** you asked whether it should match Timeline and pointed out the line overlaps; the markers now read like
  Checkbox and Radio.

## Open questions

1. Done steps: a Selection ring with a check (now) or a muted check with no ring, as Timeline's marks stand without a
   plate? Recommendation: the ring, so every step keeps one 24 circle and the line's gaps stay even.

## Interaction polish, 2026-10-16

Step buttons press at `bg-component-pressed`, one step past selected (Notion presses at 10%, ChatGPT 12%; it shared selected's fill, 1.5% below hover). Not selectable. See [interaction polish](../research/interaction-polish-2026-10-16.md).

## Feedback log

- 2026-10-13 · owner, review round 24 (rethink): "should these be the same as timeline? there seems to be some line
  overlaps and inconsistencies with other components" → headless Edge 3× shots against Timeline: the clickable steps'
  −4 margin and shrinking steps put the line through "Members" and against "Details"; text 8 from the marker (Timeline
  12); 500 titles (Timeline 400); a black done line (Timeline's is always the divider); an upcoming ring lighter than
  Checkbox's → Timeline's gap, weight and line; Checkbox's edge; current the Selection fill, done a Selection ring; the
  plate drawn outside the button; steps never shrink below their content → stepper.css, Stepper.tsx (no
  `line-complete`); re-shot at 3×.
- 2026-10-13 · owner, review round 25: approved (no notes). Open question 1 stays on the recommendation (done steps keep
  the ring).
- 2026-10-21 · owner: "maybe a vertical timeline would be better?" → picked the Sidebar rail → `StepperStep` `children`
  (`area-stepper-step__content`), stepper.css, Stepper.tsx, manifest, a gallery tile (Content / an open step), the test.

## Review note, 2026-10-21

- **What changed:** a step can hold content under its title: in the Theme tab's setup, the Sidebar is now a vertical
  Stepper of the seven categories, and the open one lists its settings with their values. Markers, line and paint are as
  you approved them in round 25.
- **Why:** you picked the Sidebar rail. Base Web and GOV.UK open the current step in place the same way, and only a
  vertical stepper nests sub-steps.

## Review note, 2026-10-22 (round 68)

- **What changed:** in the horizontal stepper the line now stops 12 short of the next marker, the same 12 it keeps
  from the text before it (it stopped 4 short, so it nearly touched the next circle). A step's title and description
  are unchanged.
- **Why:** your round 67 note on the horizontal gaps. The line's two ends followed different rules; MUI (8), Chakra
  (12) and Mantine (16) keep the same gap at both ends, and 12 is the step's own marker-to-title gap.
- **Your other questions** (smaller markers, other shapes, standalone, outline or fill) all have a precedent:
  `docs/research/text-gaps-2026-10-22/stepper.md`. In short: a 16 size, a dot or bar indicator, visually hidden
  labels for a standalone row, and a tint style (light fill upcoming and complete, solid when current, Ant's default
  look) are each established. Your round 25 approval kept one size and no dots, so these are proposed, not built:
  pick the ones you want and they go through intake as separate options.

## Review note, 2026-10-22 (round 69)

- **What changed:** Selection now defaults to the accent, so this family's checked, on, selected, current and filled
  parts are the accent blue instead of near-black (#282828). Nothing else changed. A theme set to Selection Neutral
  looks exactly as before; the "Selection / neutral" tile shows it.
- **Why:** your pick of option B: one setting colours everything selected, so a selected card's edge and the mark
  inside it always match (docs/research/selection-colour-2026-10-22). With an accent chosen, most of the system was
  blue already; buttons follow Action, which stays neutral.

## Review note, 2026-10-22 (round 70)

- **What changed:** the markers are soft plates instead of circles: Kbd's keycap, the one that numbers Approval's
  choices, at 20 (16 at Compact) with its 6 corner and no outline, the number at 12 / 500. The fill carries the state
  from light to dark: a step to come is the faint grey mark fill with a muted number, a done step the light Selection
  tint with a check, the current step the solid Selection fill, an invalid step the danger tint with "!". The check is
  the 16 drawing in the 20 plate (its own 12 cut at Compact), so it stands as tall as the digits (ink 8 vs the digit's
  8.6; the 12 check was 5.5). The title now starts 32 from the column (20 + 12, was 36).
- **Why:** your round 68 note: "i dont like the circles ... softer fills, like the 1 2 3 for approval? are those
  using kbd? rounder backplates and not outline ... better sizing of the icons compared to the numbers". Yes, Approval's
  numbers are Kbd keycaps, so the marker now is one too. The light-to-dark fill is your round 67 idea and Ant's default
  steps. The spacing you liked is unchanged. Dots, bars and a small size remain proposals
  (`docs/research/text-gaps-2026-10-22/stepper.md`).

### 2026-11-07 · Shared status words (system gaps C1)

- **What changed:** A step not reached is `pending` (`--pending`) and one with a problem `error` (`--error`); React maps `upcoming` and `invalid` for one release.
- **Why:** one set of status words across Plan, Stepper, Step, Queue, Attachment, File upload, Edit summary and Turn
  notice (GOVERNANCE.md, "Status words"; owner picked Build on the system gaps review, 2026-11-07).
- **Verdict:** awaiting the owner.
- 2026-11-11 · system evaluation A2.2 · the marker takes Kbd's keycap corner on its own height (it read a 24 box's): 6 on the 18 marker at the default (unchanged), 5 on the compact 16 (was 6). stepper.css.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** The connector is the control stroke (`stroke-control`, 3:1), and the default ink after a complete step (plan A10.3, finding VN14); it was the Dividers rule at 7.5%, which vanished in dark.
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## Density (plan B8.2), 2026-11-14

Space between pieces reads a density role (DESIGN_SYSTEM.md, Size and shape; `density.test.mjs`). Values at type 13
Compact / Default / Comfortable; each is whole at type 12 to 16 and every density, and the default is unchanged unless said.

- Text gap `gap-row` (8 / 12 / 16), steps two clusters apart (12 / 16 / 20), an open step's content a cluster under its
  title (6 / 8 / 10). The marker is a mark (18 at type 13 at every density).
- The marker's corner is the mark recipe's chip corner (inset.css, "One mark"; Kbd's keycap), not a copy of Kbd's old
  formula: 6 at Corner 10, square at Corner 0, at most half its height.

## Motion pass, 2026-12-09

- A step's plate, drawn by `::before` behind the marker and the words, gives under a pointer press by a Button's amount; the marker and the words are not in it, so they keep their size (`give.css`; docs/MOTION.md, "Feedback").

## Interaction pass, 2026-12-15

- **Name.** The hidden status word (`.area-sr-only`, absolutely positioned) reads as a block in the browser's name
  computation, so a step button was named "Item one , completed". A plain-text title now names the button by
  `aria-label` (title, comma, status word) and described by its description; the hidden word stays for the step's own text and nothing drawn changes. The
  shared sr-only rule is unchanged: kept in the line (inline-block) Chrome still added the space, and a `font-size: 0`
  word risks being skipped by some screen readers. A title that isn't plain text keeps the name from content.
- **Focus.** Taking a step unmounted its button, so keyboard focus fell to the page. The step's body now takes focus
  (`tabindex="-1"`, removed on blur) when the button that held it goes, with the focus ring the button's plate had
  (`.area-stepper-step__body:focus-visible::before`); a pointer press moves focus there without a ring. The current
  step is still not a button.
- Held by `tests/behaviour/suites/stepper.test.mjs` (the name test was the `stepper-name` gap) and
  `packages/react/tests/stepper.test.mjs`.

### 2026-12-22 · Words sit on their icon's centre (SF-17)

- System review: words beside an icon, a mark or a Button took an untrimmed line, so they sat 0.26 to 0.62 high of it. They take the line slot (`inset.css`, "One centring model"); heights are unchanged. Measured by `scripts/rendered/rules/cap-centring.mjs`.

### 2026-12-22 · Narrow containers (SF-28, D-45)

- Pagination drops its steps' words, then its numbers; a horizontal Stepper stands up; a one-line Breadcrumb shortens its ancestors before its page. docs/DESIGN_SYSTEM.md, "Narrow containers".

### 2026-12-27 · A long word breaks in a vertical step (C5B-10)

- A vertical step's title and description break inside a word wider than the column. Across, a step stays as wide as its longest word.

### 2026-12-30 · A marker fades to its new status (C7B-12; owner took the recommendation)

- The marker's fill and ink changed at once where other colors fade. They fade on `quick` (70 at the default).
- With `onStepSelect` a step taken or left turns from a button to text or back, so its marker is a new element. `data-from` names the status it had for its first paint (`@starting-style`), so it fades too; a browser without `@starting-style` shows the new color at once. It is not a hook: it is gone before the paint ends.
- Held by the behaviour `stepper` suite.
