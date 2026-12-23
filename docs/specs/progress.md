# Progress spec

**Captures:** `docs/research/captures/progress/` (Area, Figma)
**Peers:** Slider (shares the rail), Spinner (unknown duration, small spaces), Skeleton
(content placeholder), Field (label and value above)

## Owner decisions

- 2026-09-26: **Neutral by default, accent by override** (DESIGN_SYSTEM.md, "Color and
  focus"). Progress already followed it: the fill is `neutral-solid`; `tone="accent"` opts in.
  *Superseded 2026-09-29 (owner, D1): the fill is the Selection role (`selection-solid`,
  display.css:261), accent by theme; the `tone` axis was removed.*

No Progress section existed in prior decisions. The second pass (owner: decide every open
item) changed nothing here.
- 2026-10-19 (review page, docs pass): keep `label` (not deprecated): it names what is spoken, as on Spinner (DESIGN_SYSTEM, "Names and collections").

## Job and boundaries

Progress shows how far a task has run (determinate), or that it is running with no known end
(indeterminate). An inline wait inside a control is a Spinner; a placeholder for content is
a Skeleton. Label and value text are composed around it, not part of the component.

## Variants

| Axis | Value | Justification | Where it appears |
|---|---|---|---|
| size | sm 4, md 6 (default), lg 8 | Rail thickness by density of the context | Figma usage bar 4; Untitled one size (8) |
| state | determinate, indeterminate | Omit `value` for indeterminate | not found in Untitled's progress source (reference table) |
| composition | label and value above | Gallery `labeled` | Untitled labels beside or below; Figma's usage bar sits under its text |

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| figma | target product | Plan usage bar in the file browser sidebar | figma.com file browser, logged in, 2026-09-26 | evidence only | `figma--usage-bar--rest--light` |
| uui | design system (source) | Progress indicators | `components/base/progress-indicators/progress-indicators.tsx:47-92` at `4702dc0` ([reference](../research/untitled-ui-reference.md)) | MIT | source reading only |
| area | this system | 7 gallery tiles (re-captured after the second pass) | localhost gallery | — | `area--*` (7) |

Searched without an equivalent: ChatGPT (sidebar, menus, settings card); Notion (page menu,
Share popover, tasks board, returns table view). No indeterminate bar in any product
capture.

## Anatomy

```
figma  div.progressBar 224×4, radius 4, fill #e6e6e6 (rail)
  div.progressPartial 147.84×4 (66%), radius 4, rgb(13, 153, 255)
area   div.area-progress[role=progressbar]  block, full width, block --_progress-size, radius-full,
                                            rail colour, overflow hidden
  bar  div.area-progress__bar  block 100%, full width, translate round((value − 100)%, 1px) from
                                --_progress-value (React writes it), radius inherit, --_progress-fill
```

Both round the bar's end as well as the rail's. Area's rail clips the bar's start; the bar's own pill
draws its end.

## Measurements

Read from the nodes of `area--size-small`, `-medium`, `-large`, `area--accent`,
`area--indeterminate` and `figma--usage-bar`:

| Node · property | Area sm | Area md | Area lg | Figma usage bar |
|---|---|---|---|---|
| rail | 260 × 4 | 260 × 6 | 260 × 8 | 224 × 4 |
| radius | 9999 | 9999 | 9999 | 4 (a pill at 4px) |
| rail colour | `color(srgb 0.865)` ≈ rgb(221) (before audit S5; now `edge-control` #e2) | same | same | rgb(230, 230, 230) |
| fill | rgb(40) at 62% (161.2) | same | same | rgb(13, 153, 255) at 66% |
| accent fill | rgb(92, 93, 254) at 45% (117) | | | — |
| indeterminate | 35% segment (91), `area-progress-indeterminate` | | | — |

## Decisions

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| rail · colour | **`fill-track`** (display.css:311), the Layers ground's faint edge (layers.ts:227); #e2e2e2 when S5 set it; `--_progress-track` overrides | Audit S5 (owner 2026-09-30): one off-track grey with Switch and Slider (slider.css:32, switch.css:27) | Figma #e6 and Untitled #e5. Was `fill-toggle` mixed 20% toward `bg-surface` ≈ #dd, and before that `bg-component-active` #eee |
| rail · thickness | 4 / 6 / 8 at every type and density (progress.css, marked "at every type": a line's thickness) | Figma 4 = sm; Untitled 8 = lg | Default md sits between |
| radius | `radius-full` | Figma and Untitled both round a thin bar to a pill | — |
| fill | `selection-solid` (display.css:306), neutral by default | Owner; emphasis roles (D1) | Figma and Untitled use brand blue: a theme's Selection accent |
| indeterminate | 35% segment travelling −100% → 340% of its width, 1.8s `ease-linear` × `duration-loop` (display.css:342-356); mirrored in RTL (358-361); at loop 0 a full-width still stripe (display.css:343-349) | Distinguishable from a full bar; a stopped 35% segment would read as 35% done (audit E-9) | — |
| label composition | 14/20 row, 8px above the bar (gallery `labeled`) | Untitled 8px below / 12px beside, 14/20 500 | Weight 400 (Area label rule); consumer layout, not the component |

**Settled by audit S5 (owner 2026-09-30):** rail colour. Figma's rail is #e6 (`figma--usage-bar`)
and Untitled's neutral-200 #e5. The third pass kept about #dd; S5 moved the rail to
`edge-control` #e2, the one off-track grey shared with Switch and Slider, within 4 levels of
Figma.

## States

| State | Changes | Evidence |
|---|---|---|
| determinate | the bar's offset (`translate`, rounded to 1px) transitions on `duration-slow` ease-out | `area--default` |
| indeterminate | travelling segment; at Motion 0 or reduced motion (`duration-loop` 0, nearest motion scope) a full still stripe (display.css:342-349, 364-369) | `area--indeterminate` |

No hover, focus or disabled: Progress is not interactive.

## Behavior and accessibility

`role="progressbar"` with `aria-valuemin` 0, `aria-valuemax` (`max`, default 100), `aria-valuenow` (omitted
when indeterminate) and `aria-label`. The `label` prop is written to `aria-label`; an `aria-label` passed
directly wins, since the rest props spread after it (primitives.tsx:468-499). The drawn fill and the announced
value are both clamped to the range (audit E-21). Indeterminate sets `data-indeterminate`.
No forced-colors rule in display.css (unverified).

## Peers and consistency

| Peer | Shared role | Area value in peer | Progress | Match / reason |
|---|---|---|---|---|
| Slider, Switch | rail / off track | `fill-track` | same | match (audit S5) |
| Slider | rail thickness | 4 | sm 4 | match at sm |
| Slider, Switch, Spinner | fill | `selection-solid` | same | match |
| Spinner | track | ink at 25% ≈ #c9 | #e2 | differs (audit E-22 open) |
| Skeleton, Spinner | motion axis | stop under `motion="0"` | same | match (audit) |

## Visual pass

2026-09-28, batch 6, Claude in Chrome: Figma's Starter hub → Usage (Ethan's Team, read-only)
shows an AI-credits meter (`figma--usage-meter-ai-credits`, `figma--usage-meter-card`): 617 ×
10, track #f5, radius 6 (a pill at 10 tall), fill rgb(44, 44, 44). Beside Area's tiles:

| | Figma meter | Figma usage bar (09-27) | Area md / lg |
|---|---|---|---|
| height | 10 | 4 | 6 / 8 (sm 4) |
| shape | pill | 4px top corners | pill |
| track | #f5 | #e6 | #e2 (shared rail; was about #dd) |
| fill | rgb(44, 44, 44), neutral | #0d99ff | `neutral-solid`, about #28 |

The neutral fill and the pill match. Figma's tracks were lighter than Area's shared rail (#f5 and
#e6 against #dd; Untitled #e5). Settled by audit S5: the rail is now `edge-control` #e2, shared
with Slider and Switch.

Earlier note:

The gallery groups the tiles (Default, Tones, Sizes, Content,
States). Beside Figma's usage bar the sm rail has the same thickness and shape; Area's rail
reads one step darker. Not checked on screen: the RTL segment, dark theme.

## Verification

7 Area captures after the second pass and 1 Figma capture read. Build and test results are
in the [cohesion audit](../research/cohesion-audit.md#verification).

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md`. Research: `docs/research/motion-2026-10-07/crispness-and-current-state.md`.


| Interaction | Before | After |
|---|---|---|
| Value change | `inline-size`, `duration-slow`, `ease-out` (a layout property) | `translate` on a full-width bar, `duration-slow`, `--area-ease-out`; offset `round(nearest, (value − 100)%, 1px)`, so the end rests on a whole pixel; `:dir(rtl)` flips the sign |
| Indeterminate loop | translate keyframes, `base × 12` (1.8s), `linear` keyword | same, `--area-ease-linear` |
| Reduced motion | segment slowed to 5.4s | **stops** as a full still stripe, the motion-none rendering (MOTION.md: loops stop; a stopped 35% segment would read as 35% done) |

The fill keeps its look: the track's pill clips the start, the bar's pill draws the end (identical
from 2% up; at 1% the end is a lens instead of a 3px pill). The value moves by transform only once
React writes `--_progress-value` instead of `inline-size` (`primitives.tsx` is shared; the one-line
change is proposed to the lead). Until then the bar rests at `translate: 0` and eases its width as
before, so nothing renders differently. Verified on `/progress.html`: with the bar switched to
`--_progress-value: 62` a `translate` transition ran and the end landed at 174px of a 280px track
(the width-based end was 173.59).

Open question: none. Value easing stays ease-out rather than the easing table's "linear for
progress", which describes the indeterminate loop; a value change is a state change.

## Feedback log

- 2026-09-26 · cohesion audit → rail moved to Slider's (`bg-component-active` #eee →
  ≈ rgb(221)) → all 7 `area--*` captures (background 0.865098).
- 2026-09-26 · cohesion audit → indeterminate stops under the motion axis; the segment
  runs from the inline start in RTL → display.css:262-271.
- 2026-09-26 · second pass (Notion, Figma; owner: decide all open items) → evidence added,
  no change; rail colour lighter in Figma recorded as open → `figma--usage-bar--rest--light`.
- 2026-09-27 · third pass → open question settled, value kept: the rail stays the
  toggle-off fill lightened (≈ #dd) → [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open).
- 2026-09-28 · batch 6 Claude in Chrome (Figma usage meter) → no change; lighter track raised as an open question.
- 2026-09-28 · owner: approved (batch 6).
- 2026-09-30 · audit S5 (owner) → rail fallback `edge-control` #e2 (was ≈ #dd), the one off-track grey of Switch and Slider; the open Figma #e6 against #dd question is settled → display.css:265.
- 2026-09-30 · audit S17 (owner: normalise the API vocabulary) → Progress is named with `aria-label` (`label` deprecated alias). — superseded 2026-10-19: `label` stays, not deprecated; it is spoken content, as Spinner's `label`, and becomes the bar's `aria-label`.
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → value moves by `translate` (rounded) instead of `inline-size` once React writes `--_progress-value`; reduced motion shows the still stripe (was a slowed 5.4s segment); loop easing on the linear token → display.css Progress. See "Motion and interaction, 2026-10-07".
- 2026-10-14 · owner: Motion is one number, default 210 → the indeterminate loop runs a fixed 1.8s (was `base × 12`, which would have become 2.52s); the still stripe at motion 0 is unchanged → display.css Progress. docs/MOTION.md.
- 2026-10-14 · owner: "merge it, then continue working" (the all-axis audit's open item) → the loop stops through the Motion axis's `duration-loop` token (1, or 0 at step 0 and under reduced motion): the indeterminate period is `calc(1.8s * duration-loop)`, its width `100% - 65% × duration-loop` and its stripe gaps the fill mixed by it, so at 0 it is the full still stripe and running it is the solid 35% segment. The nearest motion scope now decides, so a non-zero scope nested in a 0 scope runs it; it was a `[data-area-motion="0"]` descendant rule plus a reduced-motion media rule (cohesion test pins it).

## Review note, 2026-10-22 (round 69)

- **What changed:** Selection now defaults to the accent, so this family's checked, on, selected, current and filled
  parts are the accent blue instead of near-black (#282828). Nothing else changed. A theme set to Selection Neutral
  looks exactly as before; the "Selection / neutral" tile shows it.
- **Why:** your pick of option B: one setting colours everything selected, so a selected card's edge and the mark
  inside it always match (docs/research/selection-colour-2026-10-22). With an accent chosen, most of the system was
  blue already; buttons follow Action, which stays neutral.

## Review note, 2026-11-11 (motion, plan A5)

- **What changed:** the fill's transition is the rounded `translate` alone; its width is no longer transitioned, so neither a value change nor the switch to indeterminate lays the bar out on every frame (A5.7). A translate rather than a scale keeps the pill end round.
- **Why:** the system evaluation's motion items (docs/research/system-evaluation-2026-11-11, section 5, A5), owner-approved
  2026-11-11; the rules are in docs/MOTION.md (Tokens, Roles, Recipes) and kept by cohesion.test.mjs and
  tests/behaviour/suites/motion.test.mjs. The motion tables above are history; these values are current.

## Settings pass, 2026-11-21 (step C: icon weight and size tiers)

From docs/research/system-status-2026-11-18 (section 3, step C1–C2). At the shipped defaults (type 13, density 32) nothing moves: every box, mask and stroke measured the same before and after, and 2x screenshots of every part are pixel-identical in light and dark.

### Sizes

The track's thickness (4 / 6 / 8) holds at every type and density, each line marked "at every type": it is a line, not
a box, as a rule's width holds, and nothing on the control, icon, mark or text ladders is 4 to 8 at the defaults. Plan's
segmented bar reads Progress sm, so it holds too.

- 2026-12-22 · owner, D-69 "Keep the bright solids alone" → a yellow, lime or orange accent fill keeps no darker end on its
  track in light (1.33, 1.17 and 1.61:1 on #e2e2e2). A recorded exception ([Contrast](../CONTRAST.md), "Owner
  exceptions"); SF-66 is not built.

### 2026-12-23 · One ratio, nothing at 0 (SF-52)

- The share drawn comes from `ratioOf` (number-math.ts): held between 0 and 1, and 0 where there is no range, so `max={0}` is an empty bar, not a full one. A bar at 0 draws nothing: its offset rounds away from the full bar.
