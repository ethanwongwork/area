# Toggle group spec

**Captures:** `docs/research/captures/toggle-group/`
**Peers:** Button (the toggle and its selected fill), ButtonGroup (the joined look), Toolbar (its groups, gap and roving focus), Segmented (a choice that always has one answer), Chip (filter toggles)

## Owner decisions

- 2026-10-10: "keep building" after Empty state → Toggle group, the next unbuilt job on the gap audit's next tier (Range
  slider is built as SliderRange; Toggle group is "partial: Segmented is single-choice; ButtonGroup has no group state").
- 2026-10-10: open questions go with the recommendations: accepted on its peers without a product capture; `single`
  keeps `aria-pressed` toggles.

## Job and boundaries

A toggle group keeps the state of a set of toggle buttons: any number pressed (bold, italic, underline; the weekdays a
repeat runs on) or at most one (underline or strikethrough, or neither). It owns the set (`value`, `onValueChange`), one
Tab stop with arrow keys between its toggles, and the group's name. It draws nothing new: its toggles are Buttons, on
Segmented's track (soft), joined as a ButtonGroup (outline) or set apart as a Toolbar group (ghost). Not a Segmented (one answer, always),
not a ChipGroup (filter chips), not a CheckboxGroup (a form list).

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| variant | soft (default) | A filled track with the pressed toggles raised (Segmented's look, any number raised) | Figma's filled controls (mode switch, view toggle); Area Segmented |
| variant | outline | Joined toggles, ButtonGroup's outline | Untitled UI's ButtonGroup is a React Aria toggle group, joined and stroked; shadcn `outline` |
| variant | ghost | Toggles set apart, as in a toolbar | shadcn with `spacing`; Area's Toolbar formatting group (ghost toggles, 8 apart) |
| size | sm, md (default), lg | ButtonGroup's tiers | Untitled sm / md / lg; shadcn sm / default / lg |
| selectionMode | multiple (default), single | Any number, or at most one that can be released | Radix `type`, React Aria `selectionMode` |
| fullWidth | boolean | An inspector column | ButtonGroup's `fullWidth` |
| disabled | boolean | The whole set unavailable | Radix, React Aria |

Excluded: vertical orientation (no reference product draws a vertical toggle set; Toolbar has one when needed), Radix's
`rovingFocus={false}` and `loop={false}` (one behaviour, as Toolbar), a required single choice (that is Segmented).

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| uui | design system (source) | `ButtonGroup` = React Aria `ToggleButtonGroup` (`selectionMode` single by default), joined with `-space-x-px`, selected = hover fill | untitleduico/react@1d410cb, `components/base/button-group/button-group.tsx:13-112` | MIT | source read |
| shadcn | design system (source) | `ToggleGroup` on Radix: `variant` default / outline, `size` sm / default / lg, `spacing` (0 joins), `data-[state=on]:bg-accent` | shadcn-ui/ui@2d3f1cd, `apps/v4/registry/new-york-v4/ui/toggle-group.tsx:20-81`, `toggle.tsx:8-28` | MIT | source read |
| radix, react-aria | behaviour | `type` / `selectionMode` single or multiple, `value` array, roving focus with arrow keys, Home / End | Radix ToggleGroup, React Aria ToggleButtonGroup docs | MIT / Apache-2.0 | — |
| notion | target product | The text-selection formatting bar (bold, italic, underline, strike, code) | not captured: driving the page editor blind (Chrome's window hidden) opened its block menu once; nothing was changed ("Edited 2h ago" unchanged) and the attempt stopped | — | none |
| figma, chatgpt | target products | Figma's text decoration toggles sit inside the editor; ChatGPT has no toggle set | not searched further | — | none |
| area | this system | Every gallery tile at 1:1 | localhost gallery, tile zoom pinned | — | `area--*` (10) |

## Anatomy

```
area  div.area-toggle-group.area-toggle-group--{soft,outline,ghost}.area-toggle-group--{sm,md,lg}[role=group][tabindex]
        (outline also .area-button-group.area-button-group--{outline,--size}: the join and seams; soft is Segmented's track)
        button.area-button.area-button--ghost[aria-pressed][data-area-toggle-item | data-area-toolbar-item] (ToggleGroupItem)
```

The group root is one Tab stop (`tabindex=0`); entering it focuses the toggle used last, else the first pressed one, else
the first, and the root leaves the Tab order while a toggle has focus (Toolbar's pattern). Inside a Toolbar the root is a
plain `role=group` and its toggles are the toolbar's roving items.

## Measurements

Computed in the gallery at the default (type 13), 2026-12-23. The captures of 2026-10-10 predate soft's track and type 13.

| slot · property | default (soft) | outline | ghost | sm (soft) | lg (soft) |
|---|---|---|---|---|---|
| **shell** size | 114 × 30 | 117 × 30 | 144 × 30 | 98 × 26 | 146 × 38 |
| **shell** fill and corner | `bg-component` track, 8 | none | none | track, 8 | track, 10 |
| **shell** inset and gap | 2, 2 | 0, joined on one border | 0, 8 | 2, 2 | 2, 2 |
| **item** size | 26 × 26 | 30 × 30 | 30 × 30 | 22 × 22 | 34 × 34 |
| **item** corner | 6 | 8 on the outside only | 8 | 6 | 8 |
| **pressed** paint | the surface, 1px edge, lift | `bg-component-active`, 1px edge | `bg-component-active` | as soft | as soft |
| **icon** size | 16 | 16 | 16 | 16 | 16 |

The outline group matches ButtonGroup's captures (`button-group/area--variant-outline`, `area--commands`): same height, fill,
seams and corner per tier.

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| soft look | Segmented's track, one recipe (`segmented.css` "One track", plan B8.1): `bg-component`, the Buttons group's edge at `border-width`, 2 inset and gap, the tier's corner on the track (a pill, `radius-full`, at Pills `segmented`), items the track's corner less 2, never under `radius-floor`; hover the `bg-hover` wash; pressed raised (surface, `edge-selected` hairline, `shadow-1`; the active fill in dark); unpressed `fg-muted`, pressed default ink | Figma's filled controls (track #f5, hover #e6, the chosen option a white plate with a shadow); peer Segmented | Was ButtonGroup soft (owner, review round 5): its hover was one rung from rest (247 → 243) and pressed one more (238) |
| outline look | ButtonGroup outline, its edges and corners; hover `bg-component-hover`, pressed `bg-component-active` and body ink | Untitled UI (stroked toggle group); peer ButtonGroup | Untitled's pressed equals its hover; Area keeps them one step apart |
| apart look | ghost toggles 8 apart (`ui-cluster`, 6 compact) | Peer Toolbar group gap | shadcn's spacing is a free number |
| pressed (outline, ghost) | Button's selected fill (`bg-component-active`) and body ink; unpressed the muted ink | Peer Button, Toolbar | Untitled's selected = its hover fill; Area keeps hover and selected one step apart (shared state paint) |
| sizes | ButtonGroup's tiers: 26 / 30 / 38 (28 / 32 / 40 at type 14), icon 16, its text and corners | Peer ButtonGroup | — |
| keyboard | one Tab stop, ← → (↑ ↓) between toggles, Home / End, wraps; Space / Enter presses | Radix, React Aria; peer Toolbar | — |
| single | at most one; pressing the pressed toggle releases it; `aria-pressed` buttons | Radix `type="single"` | Radix gives single items `role=radio`; Area keeps toggle buttons, since a released state is valid (a radio group always has an answer: Segmented) |
| inside a Toolbar | no Tab stop of its own; toggles join the toolbar's roving; size from the Toolbar | Peer Toolbar (Segmented and SplitButton do the same) | — |

## States

| State | Changes | Evidence |
|---|---|---|
| pressed | Button's selected fill and body ink, `aria-pressed="true"` | `area--*`; gallery, real clicks |
| hover / focus | Button's | button spec |
| disabled (group or item) | native `disabled`; a fully disabled group dims once; the group leaves the Tab order | `area--state-disabled` |

**State hooks (manifest).** `disabled` is its Buttons' own (`statesFrom: { disabled: "button" }`): each item takes the group's, and the dimmed group is the `:has()` rule in `toggle-group.css`.

## Behavior and accessibility

`role="group"`, named by the consumer's `aria-label`. Each toggle is a native button with `aria-pressed`; an icon-only
toggle's children are its accessible name (Button's `iconOnly`). Verified in the gallery with real keys: entering lands
on the first pressed toggle; ← → and End move and wrap; Space presses; Tab leaves; Shift+Tab returns to the toggle used
last; two presses in one tick both count. In the Toolbar tile the arrows cross both groups and the single group swaps.

## Peers and consistency

| Peer | Shared role | Area value in peer | This component | Match |
|---|---|---|---|---|
| ButtonGroup | joined set | outline, seams, tiers | the same classes | match (harness side by side, light, dark, compact) |
| Toolbar | spaced toggles, roving | ghost, 8 apart, one Tab stop | the same | match |
| Button | toggle | selected fill, `aria-pressed` | the same | match |
| Segmented | the track | inset, corner, edge and raised option | soft is the same recipe; no moving plate | match; its one-of-many choice is kept separate on purpose |

## Visual pass

Round 6 (after the owner's rethink): harness at 1:1, light, dark, compact; real pointer: soft hover is the 5% ink wash
(about 236 on the 247 track) with the ink fixed at `fg-muted`; a hovered pressed toggle stays white; soft and Segmented
read as one family. Captures in `before/` are round 5.

Round 5:

Harness at 1:1 (server-rendered specimens with `dist/area.css`), light default, dark default and light compact, beside a
ButtonGroup with a selected Button and a Segmented: the soft group and the ButtonGroup are indistinguishable; the
pressed fill reads in both themes against the group fill; ghost toggles in the Toolbar tile sit as its other groups do.
No change was needed. Product side-by-side not done (no product capture).

## Verification

- 10 Area captures (checksums verified). No product captures (see Sources).
- Build (parity, token references), typecheck, React tests (`toggle-group.test.mjs`, 3), `build:docs`; real clicks and
  keys in the built-in browser (above).
- Unverified: a screen reader, touch, RTL arrows (handled in code, not run), product comparison.

## Open questions

Resolved 2026-10-10 (owner: "go with your recommendations"):

1. No target product was measured. Recommendation: accept on the peers (it is Button + ButtonGroup + Toolbar), and
   capture Notion's formatting bar later with the Chrome window in front if you want it compared.
2. `single` uses `aria-pressed` toggles rather than radios. Recommendation: keep it (a released state is allowed).

## Review note, 2026-10-10 (round 5)

- **What changed:** New component. Toggle group keeps a set of toggle buttons, like bold, italic and underline: any
  number pressed, or at most one. It looks like a Button group (joined) or like the toggles in a Toolbar (apart).
- **Why:** It was the next missing piece on the gap list (seven systems ship one). Toolbar demos were keeping this
  state by hand; now the group does it, with one Tab stop and arrow keys.

## Review note, 2026-10-10 (round 6)

- **What changed:** The default (soft) toggle group is now a track like Segmented: a faint outline around it, a darker wash under the pointer, and each pressed toggle raised as a white plate. Before, it was a joined Button group where hover was barely visible and pressed was only one shade darker. Outline and ghost are unchanged.
- **Why:** You asked whether there should be strokes and whether hover was right. Hover was one shade off rest, hard to see and hard to tell from pressed; Figma's filled controls and Area's Segmented hover with a wash and raise the chosen option, with a hairline round the track.

## Review note, 2026-10-16 (round 30)

- **What changed:** the soft group's track takes Segmented's change: the control fill, a step off its ground. White
  is unchanged; at contrast 0 and in dark the track shows again.
- **Why:** the Layers sweep (same cause as Segmented). Look at **Gray page** and **Dark**.

## Feedback log

- 2026-10-10 · owner: "keep building" → Toggle group from Untitled UI, shadcn, Radix and React Aria and Area's Button,
  ButtonGroup and Toolbar; 10 captures, 10 gallery tiles, in review.
- 2026-10-10 · owner: "go with your recommendations" → open questions resolved as recommended; no code change.
- 2026-10-10 · owner, review round 5 (rethink): "should there be strokes around it? are the hover states correct?"
  → soft hover measured at one rung from rest (247 → 243) and pressed one more (238); soft becomes Segmented's track
  (hairline round it, hover wash, pressed raised), outline and ghost unchanged (owner: "go with your recommendations")
  → toggle-group.css, ToggleGroup.tsx (soft no longer carries ButtonGroup's classes); recaptured, round 5 in `before/`.
- 2026-10-10 · owner, review round 6: approved → Complete in `component-status.mjs`.
- 2026-10-16 · owner: "go with your recs, fix them in that order" (after the Layers sweep, docs/research/layers-2026-10-16/sweep/README.md) → the soft track takes Segmented's change: `bg-component` (the control fill, stepping from its ground) instead of `bg-subtle`, which vanished at layer contrast 0. Light defaults unchanged (#f7f7f7).

### 2026-11-07 · The event in onValueChange (components audit O3)

- **What changed:** `onValueChange(values, event)` passes the press.
- **Why:** ToggleGroup.tsx:26. From the components audit's internal peer comparison (`docs/research/components-audit-2026-11-07/internal.md`); the owner took every recommendation ("Take all recs", 2026-11-07).
- **Verdict:** awaiting the owner.
- 2026-11-11 · system evaluation F5 · the manifest declares `disabled` as its Buttons' (`statesFrom`), so the parity check reads it; no paint changed.

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** Soft items own the shared hit target on their height, as Segmented (A11.2).
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

## Review note, 2026-11-11 (motion, plan A5)

- **What changed:** Button's press: the plate gives, the label keeps its size (A5.6).
- **Why:** the system evaluation's motion items (docs/research/system-evaluation-2026-11-11, section 5, A5), owner-approved
  2026-11-11; the rules are in docs/MOTION.md (Tokens, Roles, Recipes) and kept by cohesion.test.mjs and
  tests/behaviour/suites/motion.test.mjs. The motion tables above are history; these values are current.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** An unselected outline or ghost toggle reads the muted ink, as Segmented, soft toggles and Tabs do (plan A3.3, finding VA9); it had kept a ghost Button's quieter ink (0.452 against 0.510).
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## One track (plan B8.1), 2026-11-14

- **What changed:** soft's track is Segmented's recipe, not a copy (`segmented.css`, "One track"): the group sets its
  tier's height and corner, the recipe draws inset, corner, edge and the raised option's paint. The copy in
  `toggle-group.css` is gone.
- **Visible:** `data-area-pills="segmented"` now rounds soft's track too (it had no Pills hook); its edge already read
  `border-width`. The material setting paints the soft track as Segmented's. Nothing moves at the defaults.
- **Not changed:** pressed paint (since plan B7.4, 2026-11-14, both press at `bg-pressed-track`); a soft
  toggle's raised option is a Button, so the material's thumb painter does not reach it yet.

## Selection paint (plan B7.4), 2026-11-14

- A soft option presses at `bg-pressed-track`, Segmented's press (it pressed to the selected wash).

## Interaction pass, 2026-12-15

From the interaction audit of 2026-12-11 (`docs/research/quality-2026-12-11/interaction.md`).

- **C3.** `name` (and `form`) submits each pressed value through a hidden input, as a set of checkboxes; `required` is a
  hidden required value (`form-value.tsx`) that stops a submit with none pressed and focuses the first toggle; a form
  Reset puts back `defaultValue`. Nothing renders for a group without `name` or `required`.
- Tests: `interaction-pass.test.mjs`; behaviour `forms`.

- 2026-12-22 · SF-13 (D-24) → the raised thumb reads `shadow-control-framed`: in dark it draws its own edge alone, without
  the shadow's light rim outside it. The rim returns where that edge is missing.

### 2026-12-22 · Hover is half the track's press (SF-22)

- System review, decision D-13: a mouse press is always a hover too. On a control's own track the hover wash had reached the capped press, so a press showed nothing: hover is now `bg-hover-track`, half of `bg-pressed-track`.

### 2026-12-22 · The chosen item presses (SF-22, D-72)

- Owner, decision D-72: press shows on every item, the chosen one too. Segmented's option and Toggle group's soft item press to `bg-component-pressed`, an Alignment picker cell to `bg-pressed-track`, a marker Nav row (Table of contents) to `bg-component-pressed` while held; at rest nothing changes.

### 2026-12-22 · Text that cannot fit (SF-26)

- Text is cut or wrapped, never spilled: docs/DESIGN_SYSTEM.md, "Text that cannot fit".

### 2026-12-23 · One form value and one reset (SF-45)

- What the form gets is `FormValue` and a reset is `useFormReset` (form-value.tsx), the only hidden input and the only reset listener in the package: a disabled control submits nothing, `form` reaches the value and the reset both, and a prevented reset changes nothing.

### 2026-12-23 · Words that were out of date (A16, SS-15)

- Anatomy, Measurements, sizes and peers describe soft as Segmented's track at 26 / 30 / 38; they still showed a joined
  group at 28 / 32 / 40. No change to the component.
- The Full width tile is wider, so its labels are whole at type 16, Comfortable: the tile's own width had cut them.

### 2026-12-30 · A form reset returns to the latest default (C7C-11; owner took the recommendation)

- A reset put back the `defaultValue` the control mounted with. It puts back the one the page passes now, as the browser's own fields do, so a form that saves and passes the saved values as defaults resets to them. A held value still wins, and a canceled reset leaves it. Held by the behaviour `later-default` and `react18-later-default` suites.
