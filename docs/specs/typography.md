# Type ramp spec (proposal)

**Owner direction:** lighter weights, with no semibold or heavier titles in UI. Use as few
sizes, weights and foreground colors as possible, and let a single variable carry each
distinction.

## The ramp when this was measured (2026-09-25; today's is in `packages/tokens/src/axes/type-size.ts`)

- Weights: regular 400 and strong 500 (never higher). Strong is used on control labels,
  field labels, nav and tab labels, badges, and every surface title (card, dialog,
  popover, panel, alert, toast).
- Text roles: xs 12/16, sm 14/20, md 16/24, lg 18/26, xl 20/30.
- Title roles: xs 16/22, sm 20/26, md 24/30, lg 32/40, xl 40/48. Display: 56/56, 72/72.
- Control tiers (default): 12/16, 13/18, 14/20, 14/20, 16/24; compact shifts down.
- That makes 11 distinct sizes and two leadings for some sizes (16/22 and 16/24;
  20/26 and 20/30). Titles land on 26 and 30, off the 4px grid.
- Components use: control-md 14/20 (about 30 rules), control-sm 13/18 (about 20),
  control-lg (14), text-base/xs (about 10). Component CSS does not use the title tokens.
- Foreground: `fg-default` and `fg-muted` (46 uses each), `fg-disabled` (14), plus
  tone colors.

## Product census (visible text, weighted by characters, light theme, 2026-09-25)

| Product | Main pairs | Headings | Weights (share of text) | Text colors |
|---|---|---|---|---|
| ChatGPT home | 14/20, 16/24, 16/26 | 24/28 at 400 | 400 97%, 500 2%, 600 1% (logo) | 2 main: `rgb(13,13,13)`, `rgb(143,143,143)` |
| Notion board | 15/22.5, 14/21, 12/16 | page title 32/38.4 at 700 | 500 83%, 400 17%, 700 <1% | 4 warm grays |
| Figma file browser | 11/16, 13/22 | 18/25 at 550 | 550 65%, 450 19%, 400 16% (Inter variable) | 2: 90% and 50% black |
| Cursor docs | 15/21, 15/24.4, 14/20, 12/18 | 33.75/40.5 and 20.6/26.8, both at 400 | 400 92%, 700 8% (inline strong) | 2 plus accent |

Tracking seen: Cursor +0.005em at 15px, +0.05em at 12px (labels), −0.005em at 20.6px and
−0.02em at 33.75px. Figma +0.005em at 11px.

Findings:
- The products the owner prefers (ChatGPT, Cursor) set headings at regular weight and
  build hierarchy from size, tracking and color. Notion's heavy page title is the
  outlier the owner wants to avoid.
- Two text colors carry nearly everything (ChatGPT, Figma, Cursor). A third is for
  disabled or placeholder text only.
- UI line heights sit on a 4px grid for UI text (14/20, 16/24, 12/16); prose adds a
  looser 16/26 (ChatGPT) or 15/24 (Cursor).

## Proposal

**Weights (one variable at a time).**
- 400 for all running text, descriptions, field labels, rows, and titles set larger than
  the body (the title ramp).
- 500 for surface titles set at body size (Popover, Dialog, Toast, Alert, Card, Panel bar
  and headings, Calendar month, Nav group titles), and for labels on solid fills, tracks and
  static marks (solid Button, Segmented, Badge, soft Count, Kbd, Indicator, Avatar initials).
- Nav items, tabs and field labels stay 400. Selection is carried by color and the selected
  fill. Settled by audit S2 (owner, 2026-09-30).

**Sizes and line heights (six UI sizes, one leading each, all on a 4px grid).**

| Role | Size / line height | Tracking | Replaces |
|---|---|---|---|
| caption | 12 / 16 | +0.005em | text-xs, control-xs |
| ui | 14 / 20 | 0 | text-base, control-md/lg |
| body | 16 / 24 | 0 | text-lg, title-xs (16/22) |
| title-sm | 20 / 28 | −0.01em | text-xl (20/30), title-sm (20/26) |
| title-md | 24 / 32 | −0.015em | title-md (24/30) |
| title-lg | 32 / 40 | −0.02em | title-lg |

- Prose gets one looser pairing, 16/26, applied by the long-form container rather than
  by a separate role.
- Compact UI keeps the axis shift for text: caption 11/14 (the compact xs control tier),
  ui 13/18, body 14/20. Titles stay at their default sizes.
- Remove from the UI ramp: 18/26 (text-lg), 40/48 (title-xl), and the separate title and
  text duplicates. Display 56 and 72 stay as a marketing-only group.
- control-sm (13/18 at default) is the one extra size. Either keep it for small controls
  only, or move small controls to 12/16 captions. Recommendation: move them, so default
  UI uses 12, 14 and 16 only.
- 2026-09-26 (owner delegated, Button pass): small controls (28) now use 14/20 at default
  density; 12/16 is the caption role and the xs/compact control tiers. Captions no longer
  borrow the control-sm token. Default UI still uses only 12, 14 and 16.
- 2026-09-26 (owner asked, Popover pass 3): Popover's title is strong (500). It is the size
  of the description beneath it, so size cannot carry the title and color alone read flat
  (shadcn 500, Primer 600). Alert, Toast, Card, Panel, Calendar and Nav group titles followed
  in the type pass; audit S2 (2026-09-30) wrote it into the rule.
- 2026-09-26 (owner: "make sure the type for titles, copy, descriptions, labels is
  intentional and consistent"; Dialog pass). Gallery sweep of every title, description,
  label and caption, then one rule per role:

  | Role | Type | Where |
  |---|---|---|
  | Surface title, compact | 14/20 strong, default | Popover, Panel, Alert, Toast |
  | Surface title, standalone | 16/24 strong, default | Card, Dialog |
  | Surface description | 14/20 regular, muted | Popover, Dialog, Card, Alert |
  | Control label | 14/20 regular, default | Field, Switch, Choice, Slider, Menu and Nav items |
  | Control caption (helper under a control) | 12/16 regular, muted | Field, Switch, Choice, CheckboxGroup |
  | Group label (names a list) | 14/20 regular, muted; 12/16 in inspector surfaces | Menu, Nav; Color picker |
  | Section heading (titles controls in a panel) | 12/16 strong, default (inspector pass: every title strong; one ramp step below the panel title, as Figma 11 under 13) | Panel |
  | Fill labels | 14/20 strong | Solid Button, Badge, selected Segmented |

  Title to description: baseline to cap 15 to 15.6 on every surface (Popover 15.1, Card and
  Dialog 15.6). Label to caption: 10.5 (tighter pair). Changes: Dialog title 20/28 regular →
  16/24 strong (ChatGPT 16/24, shadcn 16); Card, Panel, Alert and Toast titles → strong;
  Popover description 14/18 → 14/20 (row gap 5 keeps 15, overriding the prior 14/18
  decision); Color picker heading leading 24 → 16. The title-sm role (20/28) is no longer
  used by a component title.

**Foreground (two levels plus state).**
- `fg-default` for content and titles; `fg-muted` for secondary text and metadata.
- `fg-disabled` only for disabled and placeholder text.
- Tone foregrounds only where meaning requires them.

**Icons against type.** Pair 16px icons with ui (14/20) and body text; see
[icons.md](icons.md) for stroke pairing (1.25px against the 14px/400 stem of 1.2px).

## To verify before adopting

- Render gallery tiles (dialog, card, popover, panel, nav, tabs, fields) at the proposed
  weights and leadings, side by side with current, in light and dark, default and compact.
- Contrast: moving selection cues from weight to color must keep the selected state
  distinct in the increased-contrast mode (CONTRAST.md).
- Owner review; then update `typography.ts` and `density.ts`, and the components that set
  weight on titles and labels.

## Type size (2026-10-12)

- 2026-10-12 · owner: "the 12 to 16 proposal"; type size separate from density → the `type` axis (12–16, default 14) sets every role: UI text at the base, small text base − 2 (floor 10; was a 12 floor, 2026-10-01), reading text and surface titles base + 2 (titles were held at 16, 2026-09-30), small-text tracking (+0.01 / +0.0075 / +0.005 / +0.0025em for 10–13), the icon stroke (1.125 × base / 14). Display steps down a rung below 14. `packages/tokens/src/axes/type-size.ts`; `docs/research/ui-size-scale-2026-10-12.md`.

## Cursor's ramp, Claude's reading step (2026-11-02, current)

Owner: "make sure the type ramp is updated to match what cursor does" (the full ramp, picked over a reading step alone).
Read from Cursor's bundle (`docs/research/type-presentation-2026-11-01`): `--cursor-font-size-xs / sm / base / lg` 11 / 12
/ 13 / 14 on 14 / 16 / 18 / 22 lines; titles 16 (settings and surface titles), 18 (a dialog's message, a reply's h2), 20
(a modal's title), 26 (a document's h1).

| Role | At type 13 | Rule (base B) | Was |
|---|---|---|---|
| `text-xs` | 11 / 14 | B − 2, never under 10 | same |
| `text-sm` | 12 / 16 (prose 18) | B − 1 | new; `text-sm` was the base until 2026-11-02 |
| `text-base` | 13 / 18 (prose 20) | B | `text-sm` |
| `text-lg` | 15 / 22 | B + 2 on the UI ratio's line, running or not (Claude's prose) | `text-md`, 15 / 22 (prose 24); Cursor's 14 / 22 for a day |
| `title-xs` | 16 / 22 | 16 × B / 13 | 15 / 22, the reading size |
| `title-sm` | 18 / 24 | 18 × B / 13 | 19 / 26 |
| `title-md` | 20 / 28 | 20 × B / 13 | 22 / 30 |
| `title-lg` | 26 / 30 | 26 × B / 13: a page's title (Page header `md`, 600) and a figure (400) | 30 / 38 |
| `title-xl` | 32 / 40 | 2.5 × B on the size ramp: 30/38, 32/40, 34/42, 37/46, 40/48 for B 12 to 16; a top-level page's title (Page header `lg`, 600) | new 2026-11-11 |
| `text-xs-code-leading` | 11 / 16 | the small step's line + 2: 10/16, 11/16, 12/18, 13/20, 14/22 for B 12 to 16; density never moves it | new 2026-11-11 (was 17, the fixed 18 less density) |
| `display-sm`, `display-lg` | 52 / 52, 67 / 68 | 56 and 72 × B / 14 | same |

Secondary text set apart takes `text-sm`: the Composer group's note, Empty state `sm`'s description, Field's
description, count and messages, Figure's caption, File upload's hint, Meter's description, Menu's description (the one
dense exception), Timestamp, a slider's ends, the calendar's days and weekdays, a panel's `sm` labels, the palette's key
hints. A line joined to a name takes the name's size, muted (owner, 2026-11-11, plan A9.3): choice, group and Switch
descriptions, Custom select's caption, File tile's and Hover card's meta, Asset row's meta, Section heading's lede (on
the 13/20 prose line). A surface's own body (Card, Dialog and Popover descriptions) stays `text-base`. Marks keep
`text-xs` (Badge, Count, Tag, Kbd, Indicator, Citation, data labels, status letters, small code); no word does. Body
text carries no tracking (the 10–13 hairs, +0.01 to +0.0025em, were dropped 2026-11-11); titles keep theirs.

**Reading step, Claude's (2026-11-02, later the same day).** The owner put Claude Code's chat beside the Feed Kit's Copy
(14/22) and picked "15/22 like Claude". Measured: Claude Code's reply text has a 10.5 cap on a 21 line (15 at Claude's
sans); the Claude app's bundle (`ion-dist.asar`) sets prose `--cds-font-size-prose--sm` 0.9375rem on
`--cds-leading-prose--sm` 1.375rem, 15/22, and claude.ai's response body 16/24. `text-lg` is now B + 2 on the UI ratio's
line (14/20, 15/22, 16/24, 17/26, 18/28 for B 12–16), its prose line the same and its paragraph gap 16 at 13. The
1.5 prose rule stays for `text-sm` and `text-base`.

### 2026-11-11 · A page title and a heading weight (the four product screens)

- **What changed:** two roles, both additive (no component reads them yet, so nothing moved): `title-xl` (32/40 at 13,
  tracking −0.025em), a document's own title, the one word size between `title-lg` (26, used for figures) and display
  (52, specimens); and `--area-weight-heading` (600), for a document's title and headings and a long reply's headings.
- **Why:** the four real products rebuilt from Area at 1440 × 900 read flat: every heading sat at 500 within a few
  sizes of body text, and a document's title had no size between 26 and 52 (docs/research/product-recreations-2026-11-10).
- **Open:** the weight rules disagree with each other and the code (another session's audit, T4), and Message has no
  heading role, so replies' headings are still set by hosts. Interface titles keep 500.

### 2026-11-11 · Type rules (plan A9, docs/research/system-evaluation-2026-11-11)

- **What changed:** page > section > item is 26/600 > 16/500 > 13/500 (Page header `md` `title-lg`, `lg` `title-xl`, both
  at `weight-heading`; Section heading and Empty state `title-xs` at 500); Message's h1–h3 are `title-xs` at 500. Words at
  the mark size moved to `text-sm` or the UI line (A9.2); a joined line takes its name's size (A9.3); one weight table
  (A9.5, item names on picture and file cards 500); a heading over a run of rows is the rows' size at 500, muted (A9.4);
  tabular figures wherever numbers change or align (A9.8); Kbd, code lines and sub-floor text read the type axis (A9.9:
  `text-xs-code-leading`; Tag and Kbd at the mark text at every density); no body tracking and one
  `underline-offset` token (A9.10); figures and chart labels in the UI sans (A9.11); reading size only where prose is
  written (A9.12); a label beside a value muted 400 (A9.13). Button labels keep 500 on every variant (A9.7).
- **Why:** the evaluation's type census (type-ink.md) found 37 styles where about 28 do the work, words at 11, three
  group-label treatments, two weights for item names and page titles no larger than 20/500. The owner approved every
  recommendation on 2026-11-11.
- **Open:** A9.6 (a regular weight of 430–450) is to look at before deciding; no Typography setting holds the regular
  weight yet. Heading inks over runs of rows (Panel, Table group, Link groups, Reference list, TOC) wait for the ink pass.


## Pairing Area Serif with Geist

Area Serif is lighter than Geist at the same weight, so one number does not look like one weight. The stem of "l", per
1000 units of the em:

| Weight | Area Serif | Geist | Difference |
|---|---|---|---|
| 400 | 78 | 84 | −7% |
| 500 | 90 | 106 | −15% |
| 600 | 105 | 128 | −18% |

- **At 400 they pair as they are:** serif reading text beside sans UI text is within 7%.
- **A heading in Area Serif over Geist text** reads a step lighter than the same heading in Geist: 600 in the serif (105)
  is Geist's 500 (106). Judge the level by its stem, not its number, and lean on size to separate it from the text.
- **The weight tokens do not change.** `weight-strong` and `weight-heading` stay 500 and 600 whatever the face; this is a
  note for choosing, not a correction the tokens make.
