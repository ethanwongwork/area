# System review, 2026-12-22

The single record of the review of Area's foundations, icons, components, states and motion. It is edited in place as
work proceeds: change a finding's Status, a decision's answer or a coverage cell here, not in a new file.

## 1. Status

- **Date:** begun 2026-12-22, closed 2026-12-23, coverage pass 2026-12-27, the owner's answers built and reviewed 2026-12-28,
  the last unchecked cells, the materials and the remainders audited, fixed and reviewed 2026-12-30.
  **Branch:** `claude/area-design-system-refinement-593ea9`, local only: nothing is pushed and no pull request is open. It holds main as
  of `8c76300f`, which includes PR #260 (card containers and badge work).
- **Checks:** all 21 pass at `bfae32a2`, the last commit that changes code (section 2).
- **Everything the owner has answered is built or kept as he said** (section 7). What remains is under "Waiting on the owner" there, or
  listed as left open (section 8). No component was marked complete: that is the owner's to do.
- **Findings of the audit:** 347 of 371 fixed, 12 not a fault or kept on purpose, 12 waiting on the owner. None is open or half done otherwise.
- **Found later:** 219. 188 fixed, 11 not a fault or kept, 2 left open, 18 waiting on the owner.
- **Left open:** RV2-13 (commit history, left alone) and RV2-11 (the rendered baselines on Linux).
- **Statuses corrected 2026-12-30:** 16 older findings were read or measured again (`phase7/remainders.md`). Six are fixed (T-11 now; space/P3-6,
  space/P3-7, PK-21, K-05 and K-14 by earlier commits, and what was listed as left is not a fault), C-17 and R3-17 are not faults, and eight wait
  on the owner (O-04, O-09, O-11, O-12, O-14, SS-13, PR-11, and P3-13's last fills, a question and not a counted finding).
- **Status words:** "fixed" names the commit; "fixed in part" says what is left; "left open" gives the reason. No finding was found
  already fixed before the work, and none is without a status. A status comes from the commit that names the finding or its shared
  fix; where no commit did, the code was read again on 2026-12-23. The fixes were not each measured again at the end: the
  checks in section 2 cover them.

| Phase | Work | Status |
|---|---|---|
| 1 | Audit, no edits | done, 2026-12-22 |
| 2 | Foundations: section 6 | done, then reviewed (PR-01 to PR-18) |
| 3 | Components and icons: section 8 | done, then reviewed (R3-01 to R3-19) |
| 4 | System pass: full checks, screens, settings, built size | done, 2026-12-23 (S4-01 to S4-13) |
| 5 | Coverage pass: open findings closed, unchecked cells audited and fixed | done, then reviewed, 2026-12-27 (C5A, C5B, C5C, RV) |
| 6 | The owner's answers of 2026-12-28 | built, then reviewed, 2026-12-28 (RV2-01 to RV2-16) |
| 7 | The last 101 cells, motion, materials, live overlays, and what remained | done, then reviewed, 2026-12-30 (C7A, C7B, C7C, RV3) |

Evidence is local and untracked, in `.cache/system-review/`: `findings/` (the auditors' full text), `renders/`, `baseline/`,
`decisions/` and `decisions-phase3/` (the owner's two pages), `phase2/` to `phase7/` (reviews, measurements, logs).

## 2. Checks and sizes

Before is clean main on 2026-12-22, before any edit. The middle column is this branch at `140c8a36`, 2026-12-23. Now is the same
branch at `bfae32a2`, 2026-12-30, after the last audits and the fixes of their review: every check on the one commit, one at a time.
Only this record and the handoff changed after it. Node v26, macOS.

| Check | Before | 2026-12-23 | Now | Seconds now |
|---|---|---|---|---|
| Build | pass, 383 s | pass | pass | 284 |
| Desktop build | pass, 2 s | pass | pass | 2 |
| Typecheck | pass, 45 s | pass | pass | 26 |
| Lint | pass, 0 errors, 66 warnings | pass, 0 errors, 0 warnings | pass, 0 errors, 0 warnings | 3 |
| Tests | pass, 43,761 | pass, 44,668 | pass, 44,675 | 265 |
| Contracts | pass, 23 | pass, 23 | pass, 23 | 2 |
| React | pass, 952 | pass, 1,046 | pass, 1,053 | 7 |
| React 18 | pass, 5 and 12 | pass, 5 and 12 | pass, 5 and 12 | 23 |
| Desktop tests | **first run failed: 155 pass, 2 fail, 1 skipped**; rerun passed 163 | pass, 163 | pass, 163 | 21 |
| Behavior | pass, 562, with 4 known gaps open | pass, 882 | pass, 1,225 | 856 |
| Icon tests | pass, 122 | pass, 122 | pass, 122 | 7 |
| Icon lint | pass, 1,064 icons | pass, 1,077 icons (13 old names kept) | pass, 1,077 icons | 233 |
| Output tests | pass, 18 | pass, 19 | pass, 19 | 14 |
| Output fidelity | identical | identical | identical | 5 |
| Consumer project | pass | pass | pass | 7 |
| Playgrounds | 99 tiles match, 0 mismatches | 99 tiles match, 0 mismatches | 99 tiles match, 0 mismatches | under 1 |
| Documentation | 126 of 126 families | 126 of 126 families | 126 of 126 families | under 1 |
| App CSS | 13 known, 0 new | 13 known, 0 new | 13 known, 0 new | under 1 |
| Contrast | 824 pairs, 66 themes, 0 failing | 840 pairs, 66 themes, 0 failing | 840 pairs, 66 themes, 0 failing | 1 |
| Rendered, defaults | pass: 125 families, 1,377 tiles; 13 known, 0 new | pass: 125 families, 1,426 tiles; 22 known, 0 new | pass: 125 families, 1,454 tiles; 0 known, 0 new | 154 |
| Rendered, settings corners | not in the baseline | **7 of 8 pass**, 0 new failures | **8 of 8 pass**, 0 known, 0 new | 1217 |

The lint's 66 warnings were each fixed or given a written reason, and the rule is now an error (`1dd1762b`).

The one failure before: `files.test.ts` and `links.test.ts` raced to download Electron on a fresh checkout. A fresh clone can hit it too.

The settings corner that failed until now (type 16, Comfortable, pill) passes: its one entry was removed (P3-20, `d719d053`). The eight
corners are the defaults and seven sets of extreme settings, 125 families each.

### Built size

Bytes, gzip at level 6. Packages are the sum of their files, each compressed alone.

| Built | Before | Peak | 2026-12-23 | Now | Since 2026-12-23 | Against before |
|---|---|---|---|---|---|---|
| `packages/styles/dist/area.css` | 4,002,058 | 4,247,969 | 3,746,636 | 3,796,134 | +49,498 (+1.3%) | −205,924 (−5.1%) |
| `packages/styles/dist/area.css`, gzip | 583,427 | 608,683 | 577,556 | 591,418 | +13,862 (+2.4%) | +7,991 (+1.4%) |
| `packages/styles/dist/area.min.css` | 3,002,823 | 3,200,338 | 2,715,865 | 2,736,119 | +20,254 (+0.7%) | −266,704 (−8.9%) |
| `packages/styles/dist/area.min.css`, gzip | 302,610 | 311,683 | 279,790 | 282,971 | +3,181 (+1.1%) | −19,639 (−6.5%) |
| `packages/react/dist` | 1,370,073 | – | 1,434,364 | 1,475,414 | +41,050 (+2.9%) | +105,341 (+7.7%) |
| `packages/react/dist`, gzip | 422,300 | – | 439,786 | 455,053 | +15,267 (+3.5%) | +32,753 (+7.8%) |
| `packages/icons/dist` | 14,102,637 | – | 14,263,152 | 14,263,003 | −149 (0.0%) | +160,366 (+1.1%) |
| `packages/icons/dist`, gzip | 5,338,014 | – | 5,198,158 | 5,197,895 | −263 (0.0%) | −140,119 (−2.6%) |
| `packages/tokens/dist` | 9,879,607 | – | 9,353,993 | 9,348,423 | −5,570 (−0.1%) | −531,184 (−5.4%) |
| `packages/tokens/dist`, gzip | 845,562 | – | 785,646 | 783,871 | −1,775 (−0.2%) | −61,691 (−7.3%) |

The coverage pass added 0.6 to 2.4% in the stylesheets and `react`, and the owner's answers 0.05 to 0.7% more (`area.css` +10,484, gzip +3,865;
`area.min.css` +1,376, gzip +430; `react` +6,171, gzip +2,295); tokens and icons shrank a little. Uncompressed, `area.css` is still smaller than before the
review; compressed, it is 1.4% larger. The round of 2026-12-30 added 0.1 to 0.5% (`area.css` +6,061, gzip +1,464; `area.min.css` +2,716, gzip +356;
`react` +4,381, gzip +2,447); tokens and icons did not change. Code block has about 8 bytes left under its 36,000 limit.

Most of the growth to the peak was tokens, and each is written up to three times. Two cuts removed copies that said the
same thing (the OS contrast preference's copy of each derived token, `9a992419`; Dark's copy of the theme block, `5cca9b67`).
Painted results were compared in 16 combinations of contrast, scheme, theme and brand: no difference. The peak was measured for
the two stylesheets only. The lock file lists 475 packages, from 504, and did not change in the coverage pass; the installed tree without development packages is 200 lines, as before.

### Known failures that remain

Each is on a list the checks read. The rendered checks on macOS have none left: the 169 words in marks went with P3-19 (`1e08ef6d`) and
Dialog's dark edge with P3-20 (`d719d053`). The lists for Linux were not measured again (RV2-11).

| Entry | Where | Why it stays |
|---|---|---|
| `ladder-type12-compact` | `packages/tokens/src/sweeps/known-failures.ts` | At type 12, Compact, small equals medium (20 / 24 / 24 / 32 / 40). Older; a decision, not a fault |
| `pill-odd-half` | same file | A height whose half is odd draws 1 px short of a pill (14 on 30). Older |
| `edge-groups/light`, `edge-groups/dark` | same file | Buttons, regions, tracks and media edges sit under 1.2:1. The owner keeps them (D-22) |
| 13 app CSS entries | `check:app-css` | Older; none added |

## 3. Overall state

**Now.** Pressing, focus, forms, right to left, forced colors, narrow widths and the largest type follow one set of rules, and each has a
check. Seven of the eight worst findings are fixed. The eighth, the location data in the public history, is prepared and waits
for the owner to push. The packages have a license, notices, working install steps and a private flag until release. Text contrast
holds everywhere it is tested since 2026-12-28 (P3-11, P3-12); white words on a scrim over a white design do not (RV2-03). What is left is small or a matter of taste.

**At the start.** At rest and at the defaults the system was already cohesive: one control ladder, one field shell, one floating frame
and one shadow ramp, in light and dark. The faults were in what a still picture does not show. Many came from a few shared rules,
so section 6 came before component work. The repository was not ready for strangers: no license outside the icons package, code
marked AGPL, and private data in its public history.

## 4. Top ten problems

As found, with how each ended.

1. A single-value Slider ignored clicks and drags; only its keys worked (M-01). **Fixed.**
2. Closing a nested dialog closed its parent, and Escape "canceled" a confirm that was still running (floating/F-01, floating/F-07). **Fixed.**
3. The repository was not safe to share (O-01, O-05, O-03, O-02, O-07). **License, notices, the AGPL package and the install steps fixed.** The history rewrite and the reference images wait on the owner.
4. Keyboard users lost their place: no ring on a palette color or an Alert's link, an unreachable zoom field, a Color picker that held Escape, an invisible Tab stop per chart (SW-01, ST-01, SW-03, A1, PK-18, DA-04). **Fixed.**
5. Forced colors hid content: selected rows, chart series, color tracks, counts and one-time codes (R-05, SS-02, SS-05, SS-06, ST-04, fields/F-04). **Fixed**, in emulation; not seen on Windows.
6. Forms sent or stored the wrong value: range boxes, rejected files, disabled Time field and Calendar, dates typed in other languages (fields/F-01 to F-03, fields/F-06, PK-4, PK-10). **Fixed.**
7. Text and marks under the contrast floor in light (C-01, C-02, ST-02, ST-03). **Fixed**, except the amber dots, which the owner keeps.
8. Right to left, narrow widths and type 16 broke content (fields/F-09, DA-06, CD-1, floating/F-04, R-07, SS-12). **Fixed**, except a Color field's hex in a narrow panel at type 16 (SS-13).
9. States that did not show or jumped: table rows and toned Board columns, an invalid Checkbox, Accordion, toasts (DA-02, K-01, SW-05, M-02, M-03). **Fixed.**
10. Small misalignments that repeated everywhere: text 0.62 high beside icons, typed values 1 px high, table cells on different centers (T-03, X-01, X-02). **Fixed.**

### Before and after

The ten most visible improvements. Most tiles look nearly the same at rest; much of the gain is in states. Pictures of each pair are
local, in `.cache/system-review/phase4/system-pass/img/improvements/`. They are not in git, because moving images out is an open
question (P3-24).

1. **A pressed table row answers.** Held, it showed only the hover gray (lightness .964 in light). It now steps to the pressed plate (.913).
2. **A link in an Alert shows keyboard focus.** It drew no ring at all; it now draws the system's 2 px ring.
3. **A pressed Split button in dark darkens.** It went to pure white, almost its resting color.
4. **Sorted table headers are quiet.** Regular weight and muted ink, as plain headings (they were 500 and darker). The arrow is 7.9 by 9.9, from 11.1 by 13.1, and a number column's words end on its figures (they ended about 20 before).
5. **A pinned first column keeps names on one line.** The table scrolls instead of wrapping "Item one".
6. **Options with descriptions read as pairs.** The next title is 32 below a description, from 19.6; a title and its description stay 18 apart.
7. **A date field in dark matches the other fields.** Its ground had a lightness of .24, the read-only gray, where other fields have .085.
8. **Tree names are whole in the gallery.** A project tree was drawn 148 wide where its names needed 218. This was the example's layout, not the component.
9. **Input, Select and Custom select hold their words on one line.** At medium the first two sat 1 px higher.
10. **A read-only field to copy from looks read-only.** It has the soft fill (.952 in light) instead of an editable white.

Card examples with media are also laid out at their real width.

## 5. Counts by severity

A merged finding counts once, in the area of its main ID, at the highest severity any auditor gave it. "Source" is the number before merging.
The last five columns say how each finding ended (section 8); together they equal the total. "Not a fault" includes what the owner keeps on purpose; "Owner" waits for an answer.

| Area | P0 | P1 | P2 | P3 | Total | Source | Fixed | In part | Not a fault | Open | Owner |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Color and tokens | 1 | 4 | 9 | 6 | 20 | 21 | 16 | 0 | 3 | 0 | 1 |
| Type | 0 | 2 | 7 | 6 | 15 | 15 | 14 | 0 | 1 | 0 | 0 |
| Space, shape, stroke and depth | 0 | 0 | 7 | 7 | 14 | 16 | 13 | 0 | 1 | 0 | 0 |
| Icons | 0 | 4 | 7 | 3 | 14 | 14 | 14 | 0 | 0 | 0 | 0 |
| Motion and interaction | 1 | 2 | 9 | 5 | 17 | 17 | 17 | 0 | 0 | 0 | 0 |
| Cohesion | 0 | 11 | 3 | 6 | 20 | 24 | 19 | 0 | 1 | 0 | 0 |
| Code and architecture | 0 | 3 | 11 | 3 | 17 | 17 | 15 | 0 | 0 | 0 | 2 |
| Open source | 2 | 8 | 4 | 0 | 14 | 14 | 6 | 0 | 0 | 0 | 8 |
| Actions | 1 | 6 | 11 | 3 | 21 | 21 | 21 | 0 | 0 | 0 | 0 |
| Fields | 0 | 10 | 13 | 6 | 29 | 30 | 28 | 0 | 1 | 0 | 0 |
| Pickers | 0 | 9 | 15 | 5 | 29 | 31 | 29 | 0 | 0 | 0 | 0 |
| Rows | 0 | 9 | 9 | 6 | 24 | 27 | 24 | 0 | 0 | 0 | 0 |
| Floating surfaces | 1 | 6 | 11 | 4 | 22 | 25 | 22 | 0 | 0 | 0 | 0 |
| Status | 1 | 5 | 16 | 5 | 27 | 28 | 26 | 0 | 1 | 0 | 0 |
| Data | 0 | 12 | 14 | 5 | 31 | 36 | 31 | 0 | 0 | 0 | 0 |
| Chat and design cards | 0 | 4 | 14 | 8 | 26 | 30 | 24 | 0 | 2 | 0 | 0 |
| Tile sweep | 1 | 4 | 5 | 1 | 11 | 12 | 10 | 0 | 1 | 0 | 0 |
| Settings sweep | 0 | 7 | 9 | 4 | 20 | 21 | 18 | 0 | 1 | 0 | 1 |
| **Total** | **8** | **106** | **174** | **83** | **371** | **399** | **347** | **0** | **12** | **0** | **12** |

Updated 2026-12-30; a finding fixed in part whose rest waits on the owner counts under "Owner". The count of 2026-12-23 (314 fixed, 18 open) was one off: T-10, fixed with D-18 that day, still counted as open.

Found later, by round:

| Round | P0 | P1 | P2 | P3 | Total | Fixed | In part | Not a fault | Open | Owner |
|---|---|---|---|---|---|---|---|---|---|---|
| Review of Phase 2 | 1 | 3 | 8 | 6 | 18 | 15 | 0 | 2 | 0 | 1 |
| Review of Phase 3 | 0 | 2 | 6 | 11 | 19 | 15 | 0 | 4 | 0 | 0 |
| System pass, Phase 4 | 1 | 3 | 6 | 3 | 13 | 11 | 0 | 0 | 0 | 2 |
| Coverage pass | 0 | 26 | 50 | 24 | 100 | 95 | 0 | 5 | 0 | 0 |
| Review of the coverage pass | 1 | 1 | 3 | 4 | 9 | 9 | 0 | 0 | 0 | 0 |
| Review of the owner's answers | 0 | 3 | 8 | 5 | 16 | 9 | 0 | 0 | 2 | 5 |
| The last unchecked cells (C7A) | 0 | 2 | 10 | 1 | 13 | 11 | 0 | 0 | 0 | 2 |
| Motion, materials, live overlays (C7B) | 1 | 3 | 7 | 3 | 14 | 9 | 0 | 0 | 0 | 5 |
| What remained, own values (C7C) | 0 | 4 | 4 | 5 | 13 | 11 | 0 | 0 | 0 | 2 |
| Review of those three | 0 | 0 | 3 | 1 | 4 | 3 | 0 | 0 | 0 | 1 |
| **Total** | **4** | **47** | **105** | **63** | **219** | **188** | **0** | **11** | **2** | **18** |

Not counted: five known composition gaps and one pass from the four test screens (X-S1 to X-S3, X-S6 to X-S8).

Merged:

- K-09 = C-15
- T-03 = S2, CD-6
- X-10 = space/P3-2
- R-06 = X-13
- R-11 = X-15
- M-05 = X-16
- A5 = X-21
- ST-10 = fields/F-10, DA-29
- I-01 = PK-1
- K-03 = PK-29
- I-02 = R-14, CD-9
- K-02 = R-19
- K-10 = R-20, CD-17
- X-04 = floating/F-02
- M-12 = floating/F-16
- R-17 = floating/F-25
- C-02 = ST-06
- K-01 = DA-01
- X-02 = DA-03, DA-19
- K-06 = DA-13
- C-01 = CD-24
- X-11 = SW-08
- R-05 = SS-01

Closer look, not merged: K-13 and CD-16 both list missing tiles for Asset card and Design card; DA-06 and R-17 share the left-to-right cause; A14 and C-04 share the same lines.

## 6. Shared fixes

In order; SF-65 to SF-69 were added by the sweeps and sit where they belong. "Objective" means fix without asking: broken behavior, accessibility, misalignment, a wrong token, an inconsistency with Area's own rules, or provably dead code. "Needs owner" waits for the decision named. Where an objective fix also changes a look, the decision is named so the owner can see the render. Local findings with no shared fix are in section 8. "Ask?" is what was asked before the work; Status is where each fix ended.

| Fix | What | Resolves | Files | Ask? | Status |
|---|---|---|---|---|---|
| | **P0 first, whatever the phase** | | | | |
| SF-01 | Slider reachable by pointer | M-01, DA-15 | `inset.css:645-656,685`, `slider.css`, `chart.css`, hit and forms suites, `tests/behaviour/hit-probe.mjs:26` | objective | Fixed (`b69a66c3`) |
| SF-02 | Nested dialogs close alone; running confirms hold | floating/F-01, floating/F-07, M-15 | `modal.ts`, `Dialog.tsx`, `Drawer.tsx`, `ConfirmDialog.tsx` | objective | Fixed (`3a49e426`, `bb62da5f`) |
| SF-03 | Three local P0s: Alert link ring, zoom field by keyboard, ring on a palette color | ST-01, A1, SW-01 | `alert.css`, `ZoomControl.tsx`, focus suite, `color-swatch-picker.css` | objective (opening focus: D-41). Three more P0s wait for the owner: C-01 (D-01), O-01 (D-63), O-02 (D-65) | Fixed (`2fdd22e2`) |
| | **Tokens** | | | | |
| SF-04 | Vivid inks solved for gray grounds, with assertions | C-02 (+ST-06), ST-24, C-20, SS-14 | `packages/tokens` ink solve, `contrast/` | objective | Fixed (`51ec3d16`) |
| SF-05 | Soft-mark hover and press from the live wash | C-03, C-07, C-08, C-09 | `emit/base.ts:238,242`, `semantic/hues.ts`, `citation.css`, `input.css`, `badge.css`, `board.css` | objective | Fixed (`6edc35b4`) |
| SF-06 | One `<tone>-solid-pressed` | C-04, A14, K-15 | `emit/base.ts`, `button.css`, `calendar.css` | objective; the dark neutral solid (C-06) needs owner, D-03 | Fixed (`054007da`) |
| SF-07 | Dark opaque rungs from the wash | C-05 | `emit/base.ts` | needs owner, D-02 | Fixed (`7a9a2e96`): the pressed step; dark hover and selected kept (P3-14) |
| SF-08 | Status marks read the mark role | ST-03 | `presence.css`, `indicator.css` | objective (contrast); look changes, D-06 | Not built: the owner keeps the dots (D-06), recorded in `2a84d9be` |
| SF-09 | One on-color plate pair; Kbd deepens on colored solids | C-10, ST-02 | `badge.css`, `chip.css`, `tag.css`, `button.css`, `alert.css`, `kbd.css`, `token.css` | objective (contrast); look changes, D-05 | Fixed (`a5155dbd`, `70f4b634`) |
| SF-10 | Dividers and frames read their stroke group | C-12, space/P3-3 | `asset-card.css`, `chart.css`, `tabs.css`, `token-row.css`, one demo | objective | Fixed (`32d878e3`, `f8d0aa23`) |
| SF-11 | Pending opacity against text contrast | CD-11 | `opacity-pending` | objective | Fixed (`18194299`) |
| SF-12 | Large control gap in Comfortable | S5 | `emit/base.ts:562`, `DESIGN_SYSTEM.md:816` | objective | Fixed (`6604e4db`) |
| SF-13 | One edge in dark for resting and control roles | S3 | `axes/depth.ts` | needs owner, D-24 | Fixed (`bae89f6a`, `70f4b634`) |
| SF-14 | Outline button takes its host's ground | S4 | `button.css:465` | needs owner, D-25 | Fixed (`f977763b`, `95f03486`) |
| SF-66 | Accent fills keep a readable end on their track | SS-11 | fill rules of Progress, Meter, Slider, Switch | needs owner, D-69 | Not built: the owner keeps the bright solids (D-69), recorded in `2a84d9be` |
| SF-67 | A floor for control edges at Edge contrast 0 | SS-16 | `axes/stroke-groups.ts` | needs owner, D-70 | Fixed (`b8d3ba94`) |
| SF-68 | Material bundles join the contrast tests; `aero`'s gloss under text | SS-10 | `axes/material.ts`, `contrast/` | objective | Fixed (`2e26067f`; the eight contrast entries with P3-11, 2026-12-28) |
| SF-15 | Base type: `strong, b`; delete "Geist Fallback" | T-02, T-12 | `base.css`, `fonts.css` | objective; the weight needs owner, D-17 | Fixed (`7adae8d9`) |
| SF-16 | Undefined references fail a check, in the app and in private slots | T-01, K-01 (+DA-01) | `check-token-refs.mjs`, `gallery.css`, `abstract-board.css`, `board.css` | objective | Fixed (`c1c8df77`) |
| | **Shared CSS rules** | | | | |
| SF-17 | Text beside an icon or Button takes the cap trim | T-03 (+S2, CD-6), PK-12 | `inset.css:358-375`, `rules/cap-centring.mjs` | objective | Fixed (`146e4649`, `0fef30a7`) |
| SF-18 | Typed values on the control's center | X-01, PK-13 | `input.css`, `select.css`, `inset.css` | objective; check with Geist loaded | Fixed (`2742eb39`) |
| SF-19 | A table row's controls and marks share one line | X-02 (+DA-03, DA-19) | `table.css`, `choice.css:77` | objective | Fixed (`2d5e5614`, `77b5199c`, `4bbba502`) |
| SF-20 | Nested squares keep an even inset | S1 | `inset.css:32-34` | objective; confirm at pill, D-26 | Fixed (`2742eb39`) |
| SF-21 | Row icon specificity | X-04 (+floating/F-02) | `inset.css:122-123` | objective (written rule); look changes, D-09 | Fixed (`2742eb39`) |
| SF-22 | Press outranks hover, and paints once; one real-press test per family | DA-02, DA-12, DA-16, DA-20, DA-30, R-11 (+X-15), A3, A5 (+X-21), ST-12, CD-18, SW-06, SW-10 | `table.css`, `tabs.css`, `mention.css`, `split-button.css`, `button-group.css`, `alert.css`, `card.css`, `queue.css`, `layers.css:227`, `segmented.css`, `alignment-picker.css` | objective; look changes in A3 and A5, D-13; SW-10's look, D-72 | Fixed (`e6e618ca`, `73aa75a7`) |
| SF-69 | A pressed step on checked boxes | SW-12 | `choice.css` | needs owner, D-72 | Not built: checked boxes stay as they are (D-72) |
| SF-23 | Unavailable means disabled or inactive | A10, A11, fields/F-11, fields/F-12, fields/F-16, SW-09 | `button.css`, `button-group.css`, `input-group.css`, `file-upload.css`, `color-picker.css` | objective; A10 changes a look, D-13 | Fixed (`c98e04dd`) |
| SF-65 | One focus ring per control: seen, not doubled, not cut, readable on a solid fill | SW-02, SW-03, SW-04, SW-07, X-11 (+SW-08), SS-21 | `reset.css:51`, `tree-view.css`, `list-box.css`, `input.css:156`, `input-group.css:44`, `code-block.css:296`, `calendar.css:137` | objective | Fixed (`c98e04dd`, `553f9a4b`, `6c8be3f0`) |
| SF-24 | One forced-colors pass | R-05 (+SS-01), DA-10, DA-11, ST-04, ST-10 (+fields/F-10, DA-29), ST-11, fields/F-04, fields/F-04b, CD-15, CD-29, A21, SS-02, SS-03, SS-04, SS-05, SS-06, SS-07, SS-08, SS-09, SS-18 | `forced-colors.css`, `board.css`, `approval.css`, `meter.css`, `indicator.css`, `otp-field.css`, `choice.css`, `chart.css`, `color-picker.css`, `alignment-picker.css`, `switch.css` | objective; add the families to a forced-colors capture | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SF-25 | Right to left: physical centers and offsets, isolated numbers, codes and keys | A2, CD-1, CD-20, DA-05, DA-06, DA-27, R-17 (+floating/F-25), ST-25, fields/F-09, floating/F-03 | `segmented.css`, `plan.css`, `calendar.css:154`, `chart.css`, `code*.css`, `kbd.css`, `overlay.ts:248` | objective; test with Arabic or Hebrew | Fixed (`977d4882`) |
| SF-26 | Text that cannot fit is cut or wrapped, never spilled | A4, A8, PK-2, PK-14, X-07, ST-14, ST-22, DA-08, DA-21, DA-28, CD-13, R-01, R-09, T-11, fields/F-25, SS-12, SS-13, SS-15 | shared shell and label rule; the named files | objective | Fixed (`3b53bd88`, `31b4bc7f`) |
| SF-27 | The row fade shows only on cut names | R-03, R-04 | `nav.css`, `tree-view.css`, `apps/desktop/src/gallery/fit.ts` | objective; confirm D-47 | Fixed (`3b53bd88`) |
| SF-28 | Narrow containers fall back | R-07, R-08, R-13 | `pagination.css`, `stepper.css`, `breadcrumb.css` | objective, except Breadcrumb: needs owner, D-45 | Fixed (`860b8222`) |
| SF-29 | Floating surfaces fit the window | floating/F-04, floating/F-05, floating/F-06, floating/F-13, floating/F-22 | `overlay.css`, `menu.css`, `popover.css` | objective; a smaller menu width is D-33 | Fixed (`c2504515`) |
| SF-30 | UI text size on Panel, Toolbar, Titlebar | X-06, X-S5 | `panel.css`, `toolbar.css`, `titlebar.css` | objective | Fixed (`380648fa`); Stack sets no type (X-S5, 2026-12-28) |
| SF-31 | Edge ghost and action columns | X-12, R-06 (+X-13), K-05 | `selection-bar.css`, `pagination.css`, `panel.css`, the quiet row action | objective | Fixed (`d8b5fe26`, `12562bc1`, `bf80e5c1`) |
| SF-32 | Popup list base: regular weight, no padding when empty, empty row everywhere, row gap | PK-6, PK-7, PK-16, PK-17, floating/F-15 | `popup.css`, `menu.css`, `CustomSelect.tsx`, `ComposerMenu.tsx` | objective | Fixed (`854482b4`) |
| SF-33 | One mark recipe: baseline | ST-08, SS-17 | `inset.css`, `count.css`, `tag.css` | objective | Fixed (`52c23b2b`, `14069440`, `e94a5709`) |
| SF-34 | Choice rows: gap after a description, title-only name, single-line centering | fields/F-10b, fields/F-21, PK-31 | `choice.css`, `Checkbox.tsx`, `Radio.tsx` | objective for the name; the gap needs owner, D-30 | Fixed (`0fd4acad`, `6b14c156`): one equal gap; the extra 8 was superseded |
| SF-35 | One chat card edge | X-10 (+space/P3-2), SS-19 | `composer.css`, `approval.css` | needs owner, D-27 and D-71 | Fixed (`b1e83392`, `a8902747`, `98cf0e18`): Blocks edge in light, card edge in dark |
| SF-36 | Frame heights round to whole pixels | space/P3-1 | shared frame recipe | objective | Fixed (`4df89969`) |
| SF-37 | Plain variant inset; inherited row gap | CD-8, ST-05 | `plan.css`, `edit-summary.css`, `alert.css`, `inset.css:441` | objective | Fixed (`17164f35`) |
| SF-38 | Soft field hover edge; Slider range on Slider's rail | fields/F-13, fields/F-18 | `input.css`, `slider.css` | needs owner, D-10 and D-29 | Fixed (`5a8c5528`) |
| | **Motion** | | | | |
| SF-39 | Disclosures: Accordion height, Show code, fades on `fade-*` | M-02, M-06, M-07 | `accordion.css` | objective; Description list needs owner, D-59 | Fixed (`6291ec06`) |
| SF-40 | Opacity and visibility read `fade-*`; tests read longhands | M-05 (+X-16), M-08, M-09, M-10, M-11 | `otp-field.css`, `drawer.css`, `scroll-to-latest.css`, `indicator.css`, `video-player.css`, `cohesion.test.mjs` | objective; M-11's length is D-62 | Fixed (`bb62da5f`) |
| SF-41 | One reveal rule for hover-revealed actions | M-04 | 20 rules in 19 families | objective by MOTION.md; confirm D-58 | Fixed (`49b5e2ca`, `57b9ccf5`, `0fbb4b79`) |
| SF-42 | MOTION.md contradictions in one edit | M-13, M-14, M-16 | `docs/MOTION.md`, `accordion.css` | needs owner, D-60 and D-61; M-16 objective | Fixed (`49b5e2ca`) |
| | **React helpers** | | | | |
| SF-43 | Anchored surfaces: arrow position, close when the trigger leaves | floating/F-08, M-12 (+floating/F-16) | `overlay.ts`, `popover.css`, `tooltip.css` | objective | Fixed (`00a90d2c`) |
| SF-44 | One list-key and typeahead helper; first focus on the field | floating/F-09, floating/F-10, floating/F-11, PK-19, K-04 | `Menu.tsx`, `ListBox.tsx`, `Overlays.tsx` | objective | Fixed (`356d67ea`) |
| SF-45 | One hidden form input, one reset, one composition guard | fields/F-06, fields/F-14, PK-10, PK-20, PK-26, K-03 (+PK-29) | `form-value.tsx`, Number field, Time field, Calendar, Color picker, 15 listeners | objective | Fixed (`5b5e8b1e`, `9ee3d858`, `d55dbaf4`, `7295029c`, `e2f91ef1`, `46450c55`, `7f8d87c7`, `655d680e`) |
| SF-46 | Field's bridge everywhere | fields/F-05, fields/F-07 | `field-context`, `SliderRange.tsx`, `FileUpload.tsx` | objective | Fixed (`beb0787d`) |
| SF-47 | Keys are claimed only with a draft | PK-18, fields/F-15 | `ColorPicker.tsx:78`, `ColorField.tsx` | objective | Fixed (`ac9b1a04`) |
| SF-48 | Focus after a row is removed | CD-5, CD-4 | helper from `TagPicker.tsx:202` | objective | Fixed (`1617edaa`) |
| SF-49 | A scroll region is a Tab stop only while it overflows, and is named | DA-04, DA-22, DA-25, R-16b | `Table.tsx`, `Chart.tsx`, `CodeBlock.tsx`, `ScrollArea.tsx` | objective | Fixed (`1617edaa`) |
| SF-50 | Dates: value in the name, one locale, one parser | PK-3, PK-4, PK-5 | `DatePicker.tsx`, `DateRangePicker.tsx`, `Calendar.tsx` | objective | Fixed (`bc3e3d3e`) |
| SF-51 | `labels` for fixed words, locale for numbers | PK-22, DA-26, DA-33, fields/F-20, ST-18 | the named components | objective, additive; the collapse prop name is D-53 | Fixed (`b3691ae1`) |
| SF-52 | One safe ratio helper; nothing drawn at zero | ST-17, CD-7 | `Progress.tsx`, `Meter.tsx`, `Spinner.tsx`, `progress.css` | objective | Fixed (`11f51426`) |
| SF-53 | Per-family variant builders, a size check, pure marks | K-06 (+DA-13), DA-35 | `Card.tsx`, `CodeBlock.tsx`, `Dialog.tsx`, `variants.ts` | objective if kept internal, D-55 | Fixed (`1a4f3131`, `42c556c5`) |
| SF-54 | System defaults read in every family; handlers composed; native props passed | A15, floating/F-17, floating/F-19 | `Chip.tsx`, `Toolbar.tsx`, `SplitButton.tsx`, `Overlays.tsx`, `ConfirmDialog.tsx` | objective | Fixed (`120b4a7d`) |
| | **Icons** | | | | |
| SF-55 | CSS marks tied to `glyphs.ts` by a test | I-01 (+PK-1), I-02 (+R-14, CD-9), I-14, I-05 | `select.css`, `choice.css`, `plan.css`, `tree-view.css`, `NumberField.tsx` | objective for Select's path; one boxed check is D-34, Select's line D-35 | Fixed (`771a3a8d`, `dc8c49d5`, `9bda81a6`, `0112016b`, `569ca899`) |
| SF-56 | Halo leftovers cleaned in one place | I-04, I-06, I-03 | `filled-geometry.mjs`, sources | objective | Fixed (`dff65218`, `435d08c5`) |
| SF-57 | Audit rules and construction reference match the current system | I-11, I-12 | `icons:audit`, `area-icon-construction` | objective | Fixed (`07b99d5c`) |
| | **Code, docs, repository** | | | | |
| SF-58 | Dead code out, linters on | K-07, K-08, K-12, K-17, K-14, A20, CD-23, M-17 | `tsconfig.base.json`, `eslint.config.mjs`, CI, the named files | objective | Fixed in part (`574e35f6`, `122c18d6`, `d97314d6`, `5b3561c1`, `def0c423`, `4228ef0a`, `1dd1762b`, `e409a9d6`). Left: K-12, which changes public data (owner). K-14 was measured on 2026-12-30 |
| SF-59 | Unread public tokens | K-09 (+C-15), C-14 | `packages/tokens` | needs owner, D-57 | Waiting on the owner (D-57: which public tokens go) |
| SF-60 | One name and one signature per job | K-02 (+R-19), K-10 (+R-20, CD-17), K-11, floating/F-23 | `vocabulary.mjs`, React types | needs owner, D-50, D-51, D-52 and D-54 | Fixed (`3996224a`, `b835e5e2`, `97359827`, `fb1ecf30`, `63af3c54`, `29c63155`) |
| SF-61 | Docs and comments match the code | C-16, C-18, C-19, T-15, space/P3-8, K-16, A16, A18, PK-23, R-21, floating/F-20, floating/F-21, floating/F-24, ST-20, ST-21, ST-23, ST-28, DA-31 | the named docs, in place | objective | Fixed (`70c3e752`, `d5e1c49a`, `817de506`, `b2f59e95`, `070ad542`) |
| SF-62 | Gallery tiles: missing, narrow or empty | CD-16, K-13, fields/F-28, PK-24, PK-25, R-22, R-26, A17, DA-14, SS-20 | demos, `canvas.css:282-295`, `scripts/rendered` | objective; removing the ghost Split button tile is D-42 | Fixed (`e3d391b3`, `4781b39c`, `118f6a91`, `070ad542`, `2da90d41`, `d157c889`, `817de506`, `bb793250`) |
| SF-63 | Package readiness that needs no choice | O-06, O-07, O-08, O-10, O-11 | READMEs, manifests, notices | objective; `private: true` until release | Fixed (`9ea58b6a`, `98e6250f`, `eda00b8a`) |
| SF-64 | License, history, credits, images | O-01, O-02, O-03, O-04, O-05, O-09, O-12, O-13, O-14 | repository | needs owner, D-63 to D-67 | Fixed in part (`94936dd0`, `9ea58b6a`, `eda00b8a`, `4838b5f4`). Left: O-01, O-05, O-13, the length of the handoff (O-12), the credits in O-04 and part of O-14 |

Shared causes with no batch above, because each was one change or had its own decision (their status is in section 8): C-06, C-11, T-08, T-10, space/P3-5, PK-21, R-16, R-18, ST-15, ST-19, CD-28.

## 7. Owner decisions

### Owner's answers (2026-12-22)

The owner took the recommendation on every decision except the two below, and added notes. These answers are dated owner decisions.

- **D-06: keep.** Away and the amber dots stay as they are in light. SF-08 is not built; ST-03 is a recorded exception.
- **D-69: keep the bright solids alone.** SF-66 is not built; SS-11 is a recorded exception.
- **D-64: MIT.** Area Serif stays under the OFL.
- **D-67:** the owner asked for a recommendation. Proposed by the conductor, drafted in CONTRIBUTING.md and SECURITY.md, confirmed 2026-12-28 (P3-25): GitHub Issues for bugs and requests; versions 0.x under semver until the owner calls 1.0; outside pull requests not accepted yet, issues welcome; security reports through GitHub's private vulnerability reporting; the npm scope checked and reserved by the owner before any publish.
- **D-72 (as recommended), note:** the pressed plate shown behind an underline Tab does not look right. The pressed state on underline Tabs must be designed and shown again before it is kept.
- **D-44 (as recommended), note:** the sort arrow looks slightly too large. Measure it against Table's other marks.
- **D-48 (as recommended), question:** what differs between Slider sm and md. Answer: only the row, 4 shorter; thumb 16, rail 4 and text are the same (`slider.md:135`).
- **D-58 (as recommended), note:** the revealed actions' backplates do not pair concentrically with their row's corner. Audit every hover-revealed action's plate radius against its host (inner radius = outer radius minus the inset) and fix the rule.

Answers of 2026-12-23, after the build was shown:

- **The 13 icon redraws (I-03 to I-13, SF-56): approved.** They leave review, and the filled set's baseline takes the 12 whose filled drawing changed.
- **D-36, D-37: rename.** The 13 names below, each old name kept as a deprecated alias.
- **D-30: superseded.** Checkbox and Radio groups keep one equal gap between options, described or not; no extra 8 after a described one.
- **D-27: the dark half superseded.** "Restore the stronger dark edge": in dark, Composer and Approval take the card edge again (`composer-edge`); light keeps the Blocks edge.
- **D-53: superseded.** Code block's fold is `open`, `defaultOpen` and `onOpenChange`, not `expanded`.
- **D-72, the note: answered.** "Go with the underline stepping to muted ink": a pressed chosen underline Tab shows it in its underline only, with no plate.
- **D-44, the note: answered.** The sort arrow is drawn at `icon-xs`, before the label in a number column.

### Owner's answers (2026-12-28)

The owner took the recommendation on every question of the second page (P3-01 to P3-26, pictures in
`.cache/system-review/decisions-phase3/`) and of the coverage pass. Where a question had no proposal, the conductor chose and the owner
accepted it with "take the recommendations"; those are marked (conductor).

| Question | Answer | Built |
|---|---|---|
| P3-01 | Two number fields in a panel stack when a value would be cut | `2efbcba1` |
| P3-02 | A number field's unit menu has a corner of 4 | `ca797cb5` |
| P3-03 | A unit closes up to its number everywhere | `193498e0` |
| P3-04 | A Select on its own is as wide as its longest option; in a Field, a Setting row or a Panel row it keeps the row's width | `ded82336`, `7eb38ae7`, `1d62c009` |
| P3-05 | An icon for every toast tone; neutral has nothing to mark | `22c14c25` |
| P3-06 | A design card's top right buttons: corner 7 | `4c07cea8` |
| P3-07 | The close on a suggestion and the button on a picture stay at 4 | kept |
| P3-08 | Labels under answer pictures wrap to two lines | `6655ff4c` |
| P3-09 | A chosen file is the edge alone | `e93ef182` |
| P3-10 | Ten icon frames and the dialog redrawn, the dots kept; three more on the same frame, below | `195cc175`, `ed4e1e4b`, `4c666bdf` |
| P3-11 | Colors darken under white words on the four materials | `f2485083` |
| P3-12 | A gray badge link's words darken while pressed; over a color they keep its ink | `d25c8c87`, `33663c11` |
| P3-13 | Every color darkens when pressed | `ee327d61`, `14fe0d79` |
| P3-14 | Dark hover and selected stay | kept |
| P3-15 | List rows in a small panel at Compact stand 2 in | `f63604ce` |
| P3-16 | Code in a table keeps the row's height | `32596ac8` |
| P3-17 | `overColor` stays | kept |
| P3-18 | A color sample's edge: 20% of the ink, 24% in dark | `0695e464` |
| P3-19 | Words in small marks are centered | `8860740a`, `07fe1318`, `1e08ef6d` |
| P3-20 | The new dark edge check stays | kept; its outlived entry removed, `d719d053` |
| P3-21 | A small card in a card's gray area stays rounder | kept |
| P3-22 | A design card's room: corner 7 | `4c07cea8`, `62e97caa` |
| P3-23 | Two gallery tiles show what they are named for | `273e00c4` |
| P3-24 | Move 96 MB of research pictures and video to a private archive | **approved, held** (below) |
| P3-25 | The repository's support rules as drafted (D-67) | kept |
| P3-26 | The four size choices put off in D-32 stay out | kept |
| C5C-12 | A frame's name goes below it when it has an overlay | `077fe48b` |
| C5C-13 | A scrim only where the picture runs under the words, the text ink elsewhere | `7e838cbd`, `3e791aa9` |
| C5A-05 | An unchosen `surface` preview card has the soft card's fill in dark | `24e31f0a` |
| C5A-11 | An Input group's action is as wide as its words; icon-only stays square (conductor) | `33645ce9` |
| C5A-13 | Input's loading spinner is 16 at every size | `27911c76` |
| C5A-20 | Color field's opacity seam stays the page color (conductor) | kept |
| C5A-25 | An unchecked Checkbox or Radio, and a Link, show no press beyond hover (conductor) | kept |
| C5B-13 | A justified value stands on its term's first line (conductor) | `d82e4b3d` |
| C5B-19 | The Command palette opens with an empty search | `2e453ded` |
| C5B-22 | A Drawer's header takes Dialog's rule once its body scrolls | `7fe68cf8` |
| C5B-26 | Escape in an inline Command palette clears the search (conductor) | `2e453ded` |
| C5B-28 | A non-modal Drawer's trigger closes it (conductor) | `bd82969c` |
| C5B-30 | No smaller compact Pagination; the documentation says the room it needs (conductor) | kept, `e8dfcc1b` |
| C5B-33 | No title part for Titlebar; the documentation says the page cuts a long one (conductor) | kept, `e8dfcc1b` |
| C5C-16 | A donut whose total is 0 draws an empty track | `f7b3c6ca` |
| C5C-19 | An interactive Design card frame, and a bare one, show hover and press | `c2af6380`, `90f99233`, `3e791aa9` |
| C5C-28 | An empty Queue draws nothing; focus goes to the composer's field (conductor) | `f645bacf`, `bcc621a3` |
| RV-08 | Which change callbacks pass their event is a written rule (conductor) | kept, `afaf367d` |
| RV-09 | A small Badge avatar has no letter | `07a5b4c7` |
| PR-17 | Composer and Approval keep half their edge at Edge contrast 0 (conductor) | `ac98fa97` |
| X-S5 | Stack sets no type (conductor) | kept, `afaf367d` |
| A modal the page holds open | It closes, and gives the page back | kept, `afaf367d` |
| A flush Table with a sticky part | The page gives it 10 of padding | kept, `32596ac8` |
| C5C-08, C5C-21 | An Immersive Card's ground with a footer, and its corners, stay as built | kept |

### Waiting on the owner

**New on 2026-12-30.** Each is measured; none is built.

Color and state paint:

- **C7A-05. An unchosen preview card on the gallery's well** has the ground's own fill and no edge: 1.00:1 (0.976 on 0.976 light, 0.2 on 0.2 dark). Recommended: step its fill from the ground, as the soft card does (0.952, 0.24).
- **C7B-03. Quiet text on Glass** over a backdrop that contrasts with the theme reads 2.3 to 4.0:1; body text holds. Recommended: step the quiet inks toward the body ink on Glass, which keeps the transparency.
- **C7B-04. White `overColor` labels** fall to 3.6 to 4.3:1 hovered and 3.2 to 3.9 pressed, from 4.5 to 5.5 at rest. Touches D-69. Recommended: mix the plates from the ink's opposite, as Badge's `overColor` does.
- **C7B-07. Hover on Aero's colored solid Buttons** moves 3 to 6 levels of 255, against 12 to 25 without a material. Recommended: a stronger hover there.
- **RV3-02. A hovered row on dark Glass** is now almost a selected row's plate (1.01:1, was 1.13:1); it shows at the top of a menu since C7B-06 (1.05 to 1.17:1). Recommended: halfway, about #242424: 1.11 over the ground and 1.07 under the selected row.
- **Glow's gradient stroke has never shown:** its layer is clipped under the fill, so only the edge's one color is drawn. Drawing it changes every Glow edge at rest. The one edge every overlay has since C7B-05 is 2.38:1 in dark and 1.09 to 1.19 in light (1.19 to 1.26 with no material); a surface Toolbar keeps its own, 1.57 in dark. Look at the three together.
- **C7C-13. A dark brand color lightens on hover:** 88 of 511 sampled (#1a237e goes to #1e2b79, then #233274). Area's own accents don't. Recommended: step to the first darker rung.
- **P3-13, one rule for what still lightens** (below): nine resting fills move by at most .020 and then every accent darkens; on a trial copy 840 contrast checks pass and 0 of 19,920 settings lighten, from 200. Recommended now, in place of leaving them.

Space and shape:

- **C7A-11. The region bar at type 12, Compact:** small is 39 tall and medium 37. The 7 above and below is his recorded value. Cap small at medium's height there, or keep it? A cap changes that value for one setting.
- **PR-11. A list's corner at Stroke width 2** is 12 around a row of 8 that sits 6 in; concentric to the default's degree would be 13. It goes against plan B6.4 (padding and corner carry no border term). Recommended: keep 12.

Behavior and the public surface:

- **C7B-09. A press on the backdrop** with a popover open in a Dialog or Drawer closes both; Escape closes one at a time. Recommended: such a press closes the popover only.
- **C7B-12. Three parts don't give under a press** (a copyable Token row, a Badge link, Toggletip's button) and Stepper's marker changes color at once; MOTION.md names none. Which is meant?
- **C7C-11. A form reset** returns 16 families to their first default and 9 to the latest; native inputs return to the latest. It shows only when a page changes `defaultValue` after mount. Recommended: write the rule before changing either group.
- **O-11. `chartTicks` is a public export** nothing outside Chart uses. Dropping it removes public API (0.x, private packages). Recommended: drop it. `placeDesign` and `computePosition` are documented and stay.
- **Code block has about 8 bytes left** under its 36,000 limit (it was 27), so the next change to what it shares needs a higher limit or a cut (RV2-06 too).
- **O-09, O-12, O-14:** private reporting is off on GitHub, so `SECURITY.md` points at a button that isn't there; the handoff (4,624 lines) moves with the archive (P3-24); about 240 merged remote branches can go, and the last run on main failed. All three need his word.

**New on 2026-12-28.**

- **P3-24, where the archive lives.** The move of 96 MB of research pictures and video is approved. It needs a place the owner names. Nothing was removed.
- **RV2-03. White words on a scrim over a white design** read 2.05 to 3.03:1, in light and dark: a phone's name (shown at rest), a filled
  picture's, a screen's overlay. The design does run under these words, so C5C-13's rule gives them the scrim; the scrim is too light. It ends
  45 to 50% black at the foot, and 4.5:1 on white needs about 54% behind the words. Recommended: a deeper scrim, which darkens the foot of every
  such picture. Or no scrim and the text ink on a phone.
- **P3-13, what still lightens.** In dark, 25 of 1,080 accent settings (9 distinct fills, at hues 25, 50 to 70 and 225 to 255) lighten on hover: their
  black label is at its floor, so there is no room to darken. Light has none. Recommended: leave them.
- **P3-18, the numbers.** The ring measures 1.48:1 on a near-white sample and 2.05:1 on a near-black one, not the 1.60 and 2.19 the question
  predicted. The strengths are the approved ones. Is that enough?
- **Icons in review.** Fourteen redraws of P3-10. Three were not on the list: `desk`, `projector-screen` and `rename`, which share the frame.
- **`--area-select-inline-size` is no longer set by default** (P3-04). It was 256 and public; a page that read it now gets nothing. It still sets a width by hand.
- **RV2-06. A Select drawn on a server** is as wide as its chosen option until React takes it up, then as its longest (53.5 to 233.8 with a long
  option). Working it out while rendering would pass Code block's size limit (27 bytes left). Accept it, or allow the bytes?
- **SS-13, RV2-08. A Color field's hex** is cut at type 16 in a 240 panel (49 of 61 at density 32, 27 of 61 at 36). Stack it, or hide the opacity there? Both change the field.
- **RV2-16.** Warning and caution toasts share one icon and differ only by two close colors. A second icon?
- **The rendered baselines for Linux (RV2-11)** were not measured again, so the rendered jobs will likely fail on GitHub until they are recorded
  there. They list 128 words in marks that are now centered.

**From before.**

- **S4-09.** In dark, a Calendar or Menu in the gallery is darker (lightness 0.156) than the ground under it (0.20), so height reads backwards. A darker room fixes it and changes every tile in dark. Main does the same.
- **S4-13.** The Nav sidebar tile shows a recessed panel on a room of the same gray in light. Tiles have no ground option; adding one is a new setting for the gallery.
- **Targets under 24.** Three are written as exceptions in `docs/DESIGN_SYSTEM.md`, "Targets", for the owner to confirm: Alignment picker's cells (27 by 16 at the smallest), Property list's handle (11 wide) and the width of a time segment (its words).
- **K-12.** 91 empty style rules. Removing them changes what the public manifest lists.
- **SF-59 (C-14, C-15, D-57).** Tokens nothing reads. They are public, so removing any is a breaking change. The answer was to decide on the alpha ramps first.
- **Icon credits (O-04).** 46 drawings follow another open icon set (MIT) and don't say so in their own data; the notices give the count. The drawing logs that name them were found in another worktree (`area-icon-audit-85394f`, `rollout/r7-*.json`, not in git). Some were redrawn later.
  - Close (24): `apple`, `attach-text`, `auto-fit`, `autocorrect`, `camper`, `cat`, `compare`, `desk`, `dog`, `gas-can`, `grass`, `lighthouse`, `mailbox`, `medal`, `meeting-display`, `molecule`, `mosque`, `noodles`, `person-standing`, `picnic-table`, `propane-tank`, `refrigerator`, `tractor`, `trailer`.
  - In part (21): `capitol`, `gas-pump`, `guest` (now `id-badge`), `layout-sparkle`, `math`, `microwave`, `midi`, `motorcycle`, `panel-left-text`, `patient` (removed since), `person-running`, `projector-screen`, `rabbit`, `rename`, `salad`, `service-bell`, `spatial-audio`, `townhouse`, `turtle`, `video-bar`, `washing-machine`.
  - Part of their shape: `quote`, `call`.
  - The question: add a source to each, or name them in the notices.
- **The APCA formula (O-02).** The AGPL package is out of what ships and is used in tests only. Area's own code still computes the published formula. Whether that is acceptable is a legal question.
- **Private vulnerability reporting.** `SECURITY.md` points to it. Turn it on in the repository's settings on GitHub.
- **The history rewrite (O-01, D-63).** A copy of the history without the photo that holds a location is ready in `.cache/system-review/history-rewrite/`, with steps in `PUSH-STEPS.txt`. It was prepared from main `8c76300f`; if main moves, prepare it again. Only the owner can push it. GitHub's own pull request references keep the photo until GitHub Support removes them. Every commit id changes, those in this record too.

### What came of the first page

- **Built as recommended:** D-01, D-03, D-04, D-05, D-08 to D-13, D-15, D-17, D-21, D-24 to D-26, D-28, D-29, D-33 to D-35, D-38 to D-43, D-45 to D-47, D-49 to D-52, D-54, D-55, D-58 to D-62, D-65, D-68, D-70, D-71. D-52 was finished on 2026-12-27: overlays and pickers pass the event (K-10).
- **Built as the owner answered or later changed:** D-27, D-30, D-36, D-37, D-44, D-53, D-64, D-67, D-72.
- **Kept as it was:** D-06, D-07, D-14, D-19, D-22, D-23, D-31, D-48, D-69.
- **Built in part:** D-02 (the pressed step; the rest was kept, P3-14).
- **D-18 built (2026-12-23):** the reading measure is `66ch` in the app's four prose rules and in `docs/PRODUCT_UI.md`.
- **Asked again, answered 2026-12-28:** D-16 (P3-09), D-20 (P3-19), D-32 (P3-26), D-66 (P3-24, held).
- **Later:** D-56, at the first published version. D-57 and D-63, above.

### The first page: what was asked

The 72 decisions as they were put to the owner, kept as the record of the choice. PR #260 has since merged, so "provisional" there no longer holds. "(Conductor)" marks a recommendation by the conducting session where the auditors gave none or disagreed. The same questions with pictures are on the review page https://claude.ai/artifact/UJcJjKaQUDLGhoT9Ly4Tmz (private to the owner; source in `.cache/system-review/decisions/`, D-01 to D-72). Its `overrides.json` holds the exact CSS each proposal injected and is the Phase 2 source for the proposals; entries marked `trial` need measuring before they are built. Renders are under `.cache/system-review/` and are not in git. A source such as `motion/1` is item 1 of that file's owner list; IDs after the semicolon are findings.


### Color and state paint

- **D-01 · Should Design card's status words and names leave the reference colors?** Options: keep; green words to `fg-success`; also names from #000 to `fg-default`.
  Recommendation: Green to `fg-success` (the contrast floor is not optional); names are your call. Provisional: recheck after PR #260.
  Source: color/D-1, chat-design/OD-1; C-01, C-13, CD-24. Render: `decisions/img/D-01.png`.
- **D-02 · Should dark opaque hover, selected and pressed match the washes?** Options: keep the stronger opaque rungs; match the washes (outline and soft controls get quieter).
  Recommendation: Match, following A4 of 2026-11-11.
  Source: color/D-2; C-05. Render: `decisions/img/D-02.png`.
- **D-03 · Should the dark neutral solid step down on hover and press?** Options: keep (barely visible); step down from #f3, against the "away from the page" rule.
  Recommendation: Step down for this one fill.
  Source: color/D-3; C-06. Render: `decisions/img/D-03.png`.
- **D-04 · Should neutral Tag drop its warm plate?** Options: keep #f0efed (measured, 2026-11-03); `bg-mark`.
  Recommendation: `bg-mark`.
  Source: color/D-4; C-11. Render: `decisions/img/D-04.png`.
- **D-05 · Should a shortcut on a colored solid sit on a deeper plate?** Options: keep the lighter plate (3.72-4.16:1); deepen (5.78-5.92:1).
  Recommendation: Deepen for tones, neutral unchanged.
  Source: status/D-1; ST-02. Render: `decisions/img/D-05.png`.
- **D-06 · Should Away and the amber dots deepen in light?** Options: keep (1.74-2.08:1); the mark role (3.72:1).
  Recommendation: The mark role.
  Source: status/D-2; ST-03. Render: `decisions/img/D-06.png`.
- **D-07 · Is Skeleton too faint at 1.07:1 in light?** Options: keep (plan B7.4); a stronger gray.
  Recommendation: Keep.
  Source: status/D-3. Render: `decisions/img/D-07.png`.
- **D-08 · Should colored Alert and Badge edges follow Edge contrast?** Options: stay fixed and say so; scale with the setting.
  Recommendation: Scale.
  Source: status/D-4; ST-15. Render: `decisions/img/D-08.png`.
- **D-09 · Should danger rows show a red icon, as the written rule says?** Options: leave gray and change the rule; apply it.
  Recommendation: Apply it.
  Source: floating/O-1; X-04, floating/F-02. Render: `decisions/img/D-09.png`.
- **D-10 · Should a soft field's edge strengthen on hover?** Options: keep (it fades); one step above `edge-fields`.
  Recommendation: Yes; 20% ink in the render is a trial value.
  Source: fields/3; fields/F-13. Render: `decisions/img/D-10.png`.
- **D-11 · Should Slider and Switch show an error?** Options: keep silent; an error edge on track and thumb.
  Recommendation: Yes, edge only.
  Source: fields/4; fields/F-17. Render: `decisions/img/D-11.png`.
- **D-12 · Should Tag picker and Date range presets draw a plate on the chosen row?** Options: check alone; plate and check.
  Recommendation: Yes for presets, no for Tag picker.
  Source: pickers/OD-1. Render: `decisions/img/D-12.png`.
- **D-13 · Accept three look changes that fix button states?** Options: soft Split button lighter on hover and press (A3); group press darker (A5); inactive solid label brighter (A10).
  Recommendation: All three.
  Source: actions, section 6; A3, A5, A10. Render: `decisions/img/D-13.png`.
- **D-14 · Re-space the uneven colored ramps?** Options: leave `palette.json` (agreed 2026-11-01); re-space.
  Recommendation: Leave.
  Source: color/D-6. Render: `decisions/img/D-14.png`.
- **D-15 · Raise the ink of Folder's count and File page's type word?** Options: keep 2.52:1 and call it decorative; `fg-muted`.
  Recommendation: Raise, or say in the spec that the count must also be in text. Provisional: recheck after PR #260.
  Source: chat-design/OD-2; CD-28. Render: `decisions/img/D-15.png`.
- **D-16 · Should a selected file tile carry a tint as well as a stroke?** Options: keep (selected and focused look almost the same); add a tint through the system setting.
  Recommendation: Decide after PR #260 (conductor). Provisional: recheck after PR #260.
  Source: chat-design/OD-4. Render: `decisions/img/D-16.png`.
- **D-69 · Should an accent fill in yellow or lime get a readable end on its track?** Options: keep the bright solids alone (1.17-1.34:1 on the track in light); the fill's end or edge takes `stroke-selected`, which clears 3:1.
  Recommendation: The end or edge.
  Source: sweep-settings, SS-11. Render: `renders/sweep-settings/set-accent-yellow-30-light.png`.
- **D-72 · Should chosen items and checked boxes show a press?** Options: add the pressed plate to chosen Segmented options, underline Tabs, marker Nav, Table of contents and Alignment picker, as DESIGN_SYSTEM.md:274,277 asks; also a pressed step on checked Checkbox and Radio; record exceptions instead.
  Recommendation: (Conductor) Add the press to chosen items, as the written rule asks; leave checked boxes as they are.
  Source: sweep-tiles, SW-10, SW-12. Render: `renders/sweep/alignment-picker-light.png`, `renders/sweep/checkbox-light.png`.

### Type

- **D-17 · Which weight for bold inside prose, now 700?** Options: 500, the table's strong; 600.
  Recommendation: 500.
  Source: type, section 5; T-02. Render: `decisions/img/D-17.png`.
- **D-18 · Shorten the reading measure from `80ch`?** Options: keep (about 96 characters); about `66ch`.
  Recommendation: About `66ch`.
  Source: type, section 5; T-10. Render: `decisions/img/D-18.png`.
- **D-19 · Drop `title-md` and the display steps from the shipped tokens?** Options: keep, noted as for products and specimens; drop (breaking).
  Recommendation: Keep.
  Source: type, section 5; T-08. Render: `decisions/img/D-19.png`.
- **D-20 · Mark offset B5.1 (Badge, Tag, Kbd): follow the mark recipe or the 0.1 rule?** Options: keep the whole-pixel baseline and widen the tolerance; redraw.
  Recommendation: space.md: change the tolerance or note, not the drawing; type.md and pickers.md leave it open.
  Source: pickers/OD-3; type, section 5; space/P3-5. Render: `decisions/img/D-20.png`.
- **D-21 · Should sortable headings match plain headings (400, muted)?** Options: keep 500 and darker; match.
  Recommendation: Match; the arrow already marks the column.
  Source: data/2; DA-18. Render: `decisions/img/D-21.png`.

### Space, stroke and depth

- **D-22 · Are the stroke groups under the 1.2 tier final?** Options: keep (buttons, regions, tracks 1.15 / 1.13; media 1.10 / 1.07); strengthen.
  Recommendation: Keep, and record it as the final answer.
  Source: color/D-5. Render: `decisions/img/D-22.png`.
- **D-23 · Should soft Surface stay invisible in dark at Layers 0?** Options: keep (2026-10-29); give it a ground.
  Recommendation: Keep.
  Source: space/O1. Render: `decisions/img/D-23.png`.
- **D-24 · One edge instead of two on dark cards and controls?** Options: keep the rim you asked for on 2026-10-19; one line taking the brighter value.
  Recommendation: One line.
  Source: space/O2; S3. Render: `decisions/img/D-24.png`.
- **D-25 · Should an outline button in dark take its host's ground?** Options: keep the darker fill; match the host.
  Recommendation: Match.
  Source: space/O3; S4. Render: `decisions/img/D-25.png`.
- **D-26 · Move field actions 5 to 8px outward at type 16 pill?** Options: keep; move.
  Recommendation: Move.
  Source: space/O4; S1. Render: `decisions/img/D-26.png`.
- **D-27 · Which edge do Composer and Approval take?** Options: the Cards edge (your 2026-09-30 words; two strengths stay); the Blocks edge its siblings use.
  Recommendation: Blocks.
  Source: cohesion/D1; X-10, space/P3-2. Render: `decisions/img/D-27.png`.
- **D-28 · What corner does a Card inside a Card's well take?** Options: 4 (now, holding a Button with 8); Surface's nested 8.
  Recommendation: Surface's rule, after PR #260. Provisional: recheck after PR #260.
  Source: data/4. Render: `decisions/img/D-28.png`.
- **D-29 · Give Slider range the track edge Slider has?** Options: no edge; `edge-tracks`.
  Recommendation: Yes.
  Source: fields/2; fields/F-18. Render: `decisions/img/D-29.png`.
- **D-30 · Add 8 below each described option?** Options: keep (options run together); add.
  Recommendation: Add.
  Source: fields/1; fields/F-10b. Render: `decisions/img/D-30.png`.
- **D-31 · Should Plan's steps box show in dark?** Options: leave (both #020202); add a ground.
  Recommendation: Leave, unless you miss it.
  Source: chat-design/OD-3. Render: `decisions/img/D-31.png`.
- **D-32 · Take the mocks' directions: density 28, lighter lines, chat text 13, page title 16?** Options: take some or all; leave.
  Recommendation: Decide after the P1 fixes.
  Source: cohesion/D2. Render: `decisions/img/D-32.png`.
- **D-33 · Should menus get a reading width below the window's?** Options: window cap only; a smaller cap (320 in the render is an illustration).
  Recommendation: Window cap now, a measured value before a smaller one.
  Source: floating/O-2; floating/F-04. Render: `decisions/img/D-33.png`.
- **D-70 · Should Edge contrast 0 still leave an edge on empty controls?** Options: keep zero as documented (empty fields and boxes vanish); a floor for the Options and Fields groups; a warning in the setting.
  Recommendation: (Conductor) A floor for Options and Fields: an empty field that cannot be seen is not a look choice.
  Source: sweep-settings, SS-16. Render: `renders/sweep-settings/set-strokes-min-light.png`, `renders/sweep-settings/set-no-edges-no-depth-dark.png`.
- **D-71 · Should Approval's frame follow Stroke width?** Options: follow Card; stay 1px and join DESIGN_SYSTEM's list of fixed frames.
  Recommendation: (Conductor) Follow Card, so the setting reaches every frame.
  Source: sweep-settings, SS-19. Render: no render yet.

### Icons

- **D-34 · Which boxed check do Checkbox, Tree view and Plan share, and at what size?** Options: `check-inset` at the icon weight (icons.md); Checkbox's measured 1.5 mark and its 14 box (rows.md); Plan lighter with the same path (chat-design.md).
  Recommendation: Checkbox's measured mark for all three; Area's check glyph has about 25% less ink at 1× (conductor).
  Source: icons/O-1, rows/D-4; I-02, CD-9, R-14. Render: `decisions/img/D-34.png`.
- **D-35 · Should Select's check and chevron take Glyph's line?** Options: keep 1.125; match Glyph.
  Recommendation: Match, with the path fix.
  Source: pickers/OD-2; I-01, PK-1. Render: `decisions/img/D-35.png`.
- **D-36 · Rename `file-user`, `folder-user`, `shield-user` to `*-person`?** Options: keep; rename with aliases.
  Recommendation: Rename, by amendment 53.
  Source: icons/O-2. Render: `decisions/img/D-36.png`.
- **D-37 · Rename the other icons that break their family's pattern?** Options: `document-add/-check/-remove`, `bar-chart`, `pie-chart`, `monitor-settings/-off`, `phone-missed`, `unpin`, `moon-stars` (draws one star).
  Recommendation: Rename, each with an alias (conductor).
  Source: icons/O-3. Render: `decisions/img/D-37.png`.

### Components: look

- **D-38 · How should a loading Split button look?** Options: action full, menu half faded (now, 2026-11-07); keep the fill and dim only the chevron.
  Recommendation: Dim only the chevron.
  Source: actions/O1. Render: `decisions/img/D-38.png`.
- **D-39 · Should a failed copy show on screen?** Options: announce only; "Copy failed" in the tooltip.
  Recommendation: The tooltip.
  Source: actions/O2. Render: `decisions/img/D-39.png`.
- **D-40 · Take the rounded focus ring on Chip's action?** Options: square; rounded.
  Recommendation: Rounded.
  Source: actions/O3; A9. Render: `decisions/img/D-40.png`.
- **D-41 · Where does focus go when the zoom menu opens?** Options: the current row, with the field reachable; the field.
  Recommendation: The current row.
  Source: actions/O4; A1. Render: `decisions/img/D-41.png`.
- **D-42 · Ghost Split button with text: keep the advice or the tile?** Options: drop the tile; drop the advice.
  Recommendation: Drop the tile.
  Source: actions/O5; A17. Render: `decisions/img/D-42.png`.
- **D-43 · What sits behind the floating copy button?** Options: a plain plate; a short fade.
  Recommendation: The fade.
  Source: data/3; DA-07. Render: `decisions/img/D-43.png`.
- **D-44 · Put the sort arrow before the label in number columns?** Options: keep the box after the label; before.
  Recommendation: Before.
  Source: data/1; DA-17. Render: `decisions/img/D-44.png`.
- **D-45 · Breadcrumb `nowrap`: what gives way first?** Options: the current page (2026-10-30; it can disappear); ancestors, after the page keeps a minimum.
  Recommendation: Ancestors shorten.
  Source: rows/D-1; R-13. Render: `decisions/img/D-45.png`.
- **D-46 · Splitter's target: 4 at rest, or more?** Options: a written exception for resize edges; 8 at rest, as Panel's edge.
  Recommendation: Keep 4 at rest with a wider invisible hit area, written as an exception (conductor).
  Source: rows/D-3. Render: `decisions/img/D-46.png`.
- **D-47 · Fade only names that are cut?** Options: always (now); only cut names, keeping the 2026-10-31 pick.
  Recommendation: Only cut names.
  Source: rows/D-5; R-03. Render: `decisions/img/D-47.png`.
- **D-48 · Should Slider sm differ from md beyond its row?** Options: leave; a smaller thumb and rail.
  Recommendation: Leave.
  Source: fields/5; fields/F-22. Render: `decisions/img/D-48.png`.
- **D-49 · AvatarGroup overflow: cap the number or widen the disc?** Options: cap at "+99" ("+9" at xs); a pill.
  Recommendation: Cap; it keeps the circle.
  Source: status/D-5; ST-07. Render: `decisions/img/D-49.png`.

### Components: API names

- **D-50 · One name for a heading's level?** Options: `headingLevel`; `level`; `titleAs`; others stay as aliases.
  Recommendation: `headingLevel`.
  Source: code, rows/D-2; K-02, R-19. Render: not visual.
- **D-51 · Rename `onColor`, a boolean that reads as a handler?** Options: keep; rename with an alias.
  Recommendation: Rename with an alias (conductor).
  Source: code; K-11. Render: not visual.
- **D-52 · Should every change callback pass the event?** Options: correct GOVERNANCE § 4; add an optional second argument.
  Recommendation: rows.md: add it, not breaking.
  Source: code; K-10, R-20, CD-17. Render: not visual.
- **D-53 · Which names for Code block's controlled collapse?** Options: `expanded`, as Table; `collapsed`.
  Recommendation: `expanded`.
  Source: data/5; DA-26. Render: not visual.
- **D-54 · Rename Composer menu's `emptyLabel` and `onPick`?** Options: keep; `emptyText` and `onSelect`, aliases for one release.
  Recommendation: Rename.
  Source: floating/O-3; floating/F-23. Render: not visual.
- **D-55 · Are the three new variant builders public?** Options: public, as the others; internal.
  Recommendation: Internal (conductor).
  Source: code; K-06. Render: not visual.
- **D-56 · When are the 80 `@deprecated` markers removed?** Options: a date or a version.
  Recommendation: Remove at the first published version (conductor).
  Source: code. Render: not visual.
- **D-57 · Which unread public tokens stop being emitted?** Options: none; alpha ramps first (up to 38 KB gz); `<tone>-border-subtle` too.
  Recommendation: Decide on the alpha ramps first.
  Source: color/D-7, code; K-09, C-15, C-14. Render: not visual.

### Motion

- **D-58 · One clock for actions revealed on hover, now 0, 91 or 140 ms?** Options: instant, as MOTION.md says; 91 everywhere, softer.
  Recommendation: Instant.
  Source: motion/1; M-04. Render: `decisions/img/D-58.png`.
- **D-59 · Should Description list's "Show more" ease?** Options: instant (recorded); the disclosure recipe.
  Recommendation: The recipe.
  Source: motion/2; M-06. Render: `decisions/img/D-59.png`.
- **D-60 · Should a dialog opened from the keyboard only fade?** Options: keep and correct the sentence; Dialog fades, Drawer keeps its slide.
  Recommendation: Dialog fades, Drawer slides.
  Source: motion/3; M-13. Render: `decisions/img/D-60.png`.
- **D-61 · Should keyboard changes on Tabs, Segmented, Checkbox and Switch be instant?** Options: keep and correct MOTION.md; instant.
  Recommendation: Keep.
  Source: motion/4; M-14. Render: `decisions/img/D-61.png`.
- **D-62 · Video controls leave in 280 and enter in 140: keep?** Options: keep as a recorded exception; shorten.
  Recommendation: Keep.
  Source: motion/5; M-11. Render: none; both durations were read from the stylesheet.

### Open source and repository

- **D-63 · What happens to the public history with the GPS photo?** Options: rewrite history (every commit id changes); a fresh public repository from a clean snapshot, this one private; private meanwhile.
  Recommendation: Make the repository private now and publish later from a clean snapshot (conductor).
  Source: oss/1; O-01. Render: not visual.
- **D-64 · Which license?** Options: MIT (icons use it); Apache 2.0 (adds a patent grant); MPL 2.0; none. Area Serif stays under the OFL.
  Recommendation: Your choice; MIT is suggested, as icons already use it (conductor).
  Source: oss/2; O-03. Render: not visual.
- **D-65 · APCA code in the shipped files?** Options: remove from the runtime; take legal advice.
  Recommendation: Remove from the runtime path (conductor).
  Source: oss/3; O-02. Render: not visual.
- **D-66 · Move or delete the reference images, heavy research and handoff history?** Options: keep; move to an archive or private storage; delete.
  Recommendation: Move, leaving each README's conclusions.
  Source: oss/4; O-05, O-12, O-13. Render: not visual.
- **D-67 · Who supports it: issues, versions, contributions, the npm scope, security settings?** Options: your words.
  Recommendation: None; needs your words (conductor).
  Source: oss/5; O-08, O-09. Render: not visual.
- **D-68 · Drop `@fontsource/redaction-50` and settle on one esbuild version?** Options: drop and align; keep.
  Recommendation: Drop the font and align esbuild (conductor).
  Source: code; K-16. Render: not visual.

## 8. Findings

IDs are the auditors'. Two files reused `F-`, so those read `fields/F-..` and `floating/F-..`; space's unnumbered P3 list reads `space/P3-..`; `X-S1` to `X-S8` and `data/note-1` are editor's IDs for findings without one. `SC/` is `packages/styles/src/components/`, `RC/` is `packages/react/src/components/`, `R/` in Pickers is `renders/pickers/`; other render paths are under `.cache/system-review/`. A bare file name is in `SC/` or `RC/`. In Cause, `SF-..` is the shared fix in section 6. Status names the commits on this branch; line numbers are those of the audit and have moved since.

### Color and tokens

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| C-01 | P0 | Design card status words, light; `SC/design-card.css:396` | Green status words fail text contrast | `#259b35` on `green-150` (#b5fac0) is 2.99:1, 4.5 needed; `fg-success` on the same plate 4.59; the blue twin is 4.66 *Editor: color says P0, chat-design P1.* **Verified:** 2.99:1 at 11px on Home (8 badges), Labs › Library (8) and Systems (1). Light only, and only a soft success Badge in a Design card's title or a stack card's caption; the card's own gallery tiles show none | Read `fg-success`, keep the bright plate | local | Fixed (`58fab92f`): D-01 |
| C-02 | P1 | `fg-<tone>-vivid`; `field.css:43,81,85,86`, `choice.css:559,639-642,682-684`, `file-upload.css:80`, `badge.css:179,205,207-212`, `code-block.css:381,386`, `edit-summary.css:247,248` | Vivid tone inks are used as text and fail off white, in light | On #f7 / #f3 / #ee: danger 4.30 / 4.15 / 3.97, success 4.43 / 4.28 / 4.09, others 4.34-4.38 on #f7; warning and brown pass; dark passes (8.0 or more). The suite asserts vivid text only on `bg-code` | Solve the light ink against the grounds text sits on (1-2% black clears #f7, 2-3.6% clears #f3); selected rows read `fg-<tone>`; add `bg-subtle`, `bg-well`, `bg-component-hover` to the assertions | shared → SF-04 | Fixed (`51ec3d16`) |
| C-03 | P1 | `packages/tokens/src/emit/base.ts:238,242`; `semantic/hues.ts:66-67` | The dark soft-mark hover still uses the old, stronger wash | 0.226 is 10% plus the former 14% wash; at today's 8% the formula gives 0.172. Hover jumps ΔE .13, press adds .013. Reaches Badge soft, Chip input, Mention, neutral label hue | Derive hover, pressed and the neutral hue from the live wash; correct the comment | shared → SF-05 | Fixed (`6edc35b4`) |
| C-04 | P1 | `button.css:45,290,314,329,344,359,374,390`; `calendar.css:46` | Solid fills change direction between hover and press | Lightness rest / hover / press: orange .780 / .827 / .744; yellow dark .825 / .844 / .759; lime dark .847 / .861 / .775. Pressed APCA under the repo's 61 target: orange 58.2, yellow 55.5, lime 57.8; 24 of 144 custom pairs under 60 | One derived `<tone>-solid-pressed`, the hover step continued; replace nine literals; state the white-label exception | shared → SF-06 | Fixed (`054007da`) |
| C-05 | P1 | `bg-hover/-active/-pressed` against `bg-component-*`, dark | Dark hover, selected and pressed differ between the two ladders | Hover #161616 / #1f1f1f; selected #242424 / #292929; pressed #2a2a2a / #414141 (gaps .038, .019, .091; light agrees within .009) | Derive the opaque dark rungs from the same wash over their rest fill | shared → SF-07 | Fixed (`7a9a2e96`): the pressed step. Dark hover and selected stay as they are (P3-14, 2026-12-28) |
| C-06 | P2 | Neutral solid, dark | Barely responds to hover and press | #f3 / #fa / #fff: ΔE .021 and .015; visible step is .02 | Step down instead of up | shared | Fixed (`054007da`): D-03 |
| C-07 | P2 | `citation.css:59-60` | Citation's hover is almost invisible in light | Rest #f0f0f0, hover #eeeeee, ΔE about .006 *Conflict: data.md says Citation's hover and press both show.* | `bg-mark-hover` and `bg-mark-pressed`, after C-03 | local → SF-05 | Fixed (`6edc35b4`) |
| C-08 | P2 | `input.css:326`, soft file input | Hover reads the pressed fill; no press rule | Read in source | Rest `bg-hover`, hover `bg-active`, press `bg-pressed` | local → SF-05 | Fixed (`6edc35b4`) |
| C-09 | P2 | `badge.css:232`; `board.css:182` | Two presses skip the pressed role | Badge lays the hover wash over the hover fill; a neutral Board card presses at the selected fill | Use the pressed roles | local → SF-05 | Fixed (`6edc35b4`, `70f4b634`) |
| C-10 | P2 | `badge.css:280,282`, `chip.css:270-273`, `tag.css:126,129`, `button.css:514-515`, `alert.css:219`, `kbd.css:90-120` | The same on-color plates are written out in five components | `currentColor` 12% and 20%; Kbd repeats 14% four times | One shared pair of private variables | shared → SF-09 | Fixed (`a5155dbd`, `70f4b634`): D-05 |
| C-11 | P2 | `hue-neutral-bg` beside `bg-mark` | Two neutral plates with different hues | #f0efed against #f0f0f0: a neutral Tag beside a neutral Badge | `bg-mark` for both | shared | Fixed (`94cf25c0`): D-04 |
| C-12 | P2 | `asset-card.css:579`, `chart.css:72`, `tabs.css:109`, `token-row.css:46` | Two divider grays | `border-divider` 1.30 / 1.64:1; the other 35 uses read `edge-dividers`, 1.21 / 1.18:1 | Move the four to `edge-dividers` unless a spec gives a reason | shared → SF-10 | Fixed (`32d878e3`, `f8d0aa23`): Tabs and Asset card; the Chart baseline and an outline Token row keep `border-divider`, with the reason in their specs |
| C-13 | P2 | `design-card.css:303-307,314`; `apps/desktop/src/styles/library-element.css:88`, `library-gallery.css:162`; `app.css:260-262` | Near-duplicate literals beside roles | #f8f8f8 against `bg-well` #f7f7f7; name #000 against `fg-default` #282828; #6d6d6d against `fg-muted` #646464. Contrast fine (4.87 or more) | `bg-well` for #f8f8f8; the ink is an owner decision | local | Fixed (`58fab92f`) |
| C-14 | P2 | Semantic roles | Roles that paint the same thing at defaults | `edge-selected` = `edge-control`; `fg-placeholder` = `fg-subtle`; `border-faint` = `border-divider`; `<tone>-border-subtle` = `<tone>-surface-active` | Keep the first two (different jobs); the last is also unused | shared → SF-59 | Waiting on the owner (D-57): which public tokens stop being emitted; the answer was to decide on the alpha ramps first, and nothing was removed |
| C-15 | P3 | `area.min.css` | Unused tokens are a tenth of the CSS | Accent ramp 210 KB (30.6 KB gz); alpha ramps 199 KB (38.0 KB gz, overlaps); `<tone>-border-subtle` 32 KB; `fg-*-strong` 14 KB. `axes.css` itself reads 46 accent `-full` steps | See K-09 | with K-09 → SF-59 | Merged into K-09. Waiting on the owner (D-57): which public tokens stop being emitted; the answer was to decide on the alpha ramps first, and nothing was removed |
| C-16 | P3 | `docs/THEMING.md:483` | `bg-overlay` is documented as the dark scrim but is not | The scrim paints 50% black in dark, `bg-overlay` 65%; nothing reads it | Fix the sentence | shared → SF-61 | Fixed (`70c3e752`, `d5e1c49a`, `817de506`, `b2f59e95`, `070ad542`) |
| C-17 | P3 | Violet ramp; `generate.ts` | Violet dips in chroma at 550 | .262 / .219 / .258 across 500-550-600; purple and indigo dip too, from `palette.json` | Smooth violet in code | local | Not a fault: D-14 keeps the ramps, and purple and indigo dip alike. The third number is .201, not .258 |
| C-18 | P3 | `presets.ts` comment | Says cool and warm differ from neutral only in chroma | Lightness differs by up to about .007 | Fix the comment | shared → SF-61 | Fixed (`70c3e752`, `d5e1c49a`, `817de506`, `b2f59e95`, `070ad542`) |
| C-19 | P3 | `DESIGN_SYSTEM.md:167,377`; `PRINCIPLES.md:67,71` | Color rules contradict the code | Selection is neutral since 2026-10-25, not accent; the off-track reads `fill-track`, not `edge-control`; two ink levels against three | Correct the docs | shared → SF-61 | Fixed (`70c3e752`, `d5e1c49a`, `817de506`, `b2f59e95`, `070ad542`) |
| C-20 | P3 | Status marks on row plates, light | Dip under 3:1 | Success, caution, warning 3.00-3.06 on white, 2.70-2.76 hovered, 2.59-2.64 selected; matters only for a dot alone | Use the darker tint marks (550) there | shared → SF-04 | Not a fault: a mark beside a word that says the same; recorded in docs/CONTRAST.md (`2a84d9be`) |
| C-21 | P3 | `link.css:57` | Link's disabled state uses an ink, not opacity | Reads `fg-disabled`; the comment gives the intent | Record the exception in the spec or align it | local | Not a fault: a link is words, so it takes the disabled ink; recorded in its spec (`817de506`) |

### Type

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| T-01 | P1 | `apps/desktop/src/styles/gallery.css:26`, gallery page titles | Titles draw at 400; the rule asks for a medium | Reads `--area-weight-medium`, which no file defines; computed 18 / 26 / 400. The scan found 12 such reads in the app **Verified:** all four gallery pages: Home, References, Systems and Projects | `--area-weight-strong`; run `check-token-refs.mjs` on the app; fix `--area-border-default`, `--area-bg-control`, `--area-radius-sm` and 8 reads in `abstract-board.css` | local → SF-16 | Fixed (`c1c8df77`) |
| T-02 | P1 | No rule in `reset.css`, `base.css` or `message.css` | `<strong>` and `<b>` draw at 700, a weight Area does not have | 700 computed in Message content, in a bare `<p>` and in an Alert | `:where(strong, b)` at `weight-strong` in the base layer | shared → SF-15 | Fixed (`7adae8d9`) |
| T-03 | P2 | Alert, Toast, Breadcrumb, Board, Card list, Description list, Step, Stepper, Plan, Queue, Timeline, Turn notice, Inline list, Table group, Hover card, Message status, Setting row, File upload, Design card detail; every horizontal Inspector Field label | Text beside an icon sits high wherever it is not trimmed | 0.62 at type 13, 0.68 at 16, under 0.3 at 12; trimmed parts are within 0.1. Tried on Breadcrumb: 0.62 to 0.01, height 18 before and after | Add the parts to `inset.css`'s line slots and to `rules/cap-centring.mjs`; the trim does nothing on a flex box, so it goes on an inner text part | shared → SF-17 | Fixed (`146e4649`, `0fef30a7`) |
| T-04 | P2 | Inspector, "Shade" row; `option-marks.css:27` | Label sits far above its row's center | 2.61, every other label 0.61; cause not traced | Likely the swatch in `.studio-row__label` | local | Fixed (`0fef30a7`) |
| T-05 | P2 | `apps/desktop/src/styles/app.css:503`, `.studio-lede` | A component page's description is smaller than its section's | 12 / 16 against 13 / 20; the page also has no `h1` | `text-base` on its prose line | local | Fixed (`ab19c47c`): 13 / 20, and the page has a heading in its outline |
| T-06 | P2 | `apps/desktop/src/styles/doc.css:30` | Document headings are 500 where the weight table says 600 | 26 / 30 and 18 / 24, both 500; the file's comment says "all strong" | `weight-heading` at levels 1 and 2 | local | Fixed (`ea772c7c`) |
| T-07 | P2 | `apps/desktop/src/styles/data.css:17-30` | The kits' data labels are mono; the rule (A9.11) is the sans | Mono 11; `.studio-data__total` mono 18 at 500 | `--area-font-sans`, 400 on the total | local | Fixed (`dec05660`) |
| T-08 | P3 | Type ramp | Unused and close steps | No component reads `title-md` or display; Chart alone reads `title-sm`. At type 12, `title-sm` / `title-md` are 17 / 18 | Owner decision | shared | Not a fault: the owner keeps the steps for products and specimens (D-19) |
| T-09 | P3 | `design.css:314`, `materials.css:30`; also `elements.css` (about 20), `abstract-board.css` (9) and others | Literal type in app CSS | 10 / 14 and 13 / 1.5 are real UI; most others draw pictures | Move the two to the ramp | local | Fixed (`c1c8df77`, `012d1b67`): each size that stays off the ramp says why |
| T-10 | P2 | `.studio-feed__prose`, `.studio-lede`, `doc.css:43` | Feed prose runs about 96 characters a line | 796 wide at 15px; `80ch` holds about 96 because "0" is 0.663em. WCAG 1.4.8 (AAA) asks for 80 | About `66ch` | shared | Fixed: the four app rules and `docs/PRODUCT_UI.md` say `66ch` (D-18) |
| T-11 | P3 | 54 `text-overflow: ellipsis` rules | Cut text has no stated way to be read in full | Only Attachment was found passing a title; two Home buttons are cut with none | One rule in DESIGN_SYSTEM.md, then a helper | shared → SF-26 | Fixed (`3b53bd88`, `6b45b3ed`): a cut name in a row shows itself in full on hover, never over a title the page gave. The rule says it does not reach the keyboard |
| T-12 | P2 | `fonts.css:37-44` | "Geist Fallback" is defined and never used | No stack names it. Stack swapped: height change 0, widest button 4.1px | Delete the face, correct the comment | shared → SF-15 | Fixed (`7adae8d9`) |
| T-13 | P3 | `apps/desktop/src/index.html` | No preload for Geist; the CSP still allows `cdn.jsdelivr.net` | `font-display: swap` is set | Preload; drop the CSP entry | local | Fixed (`c8bd7834`) |
| T-14 | P3 | Area Serif | Lighter than Geist at the same weight | Stem of "l" per 1000: 78 / 84 at 400, 90 / 106 at 500, 105 / 128 at 600 | A pairing note only | local | Fixed (`48603b2c`): in docs/specs/typography.md |
| T-15 | P3 | `PageHeader.tsx:27-29`, `PRINCIPLES.md:151`, `typography.ts:46`, `docs/specs/typography.md` | Stale words about type | md is title-lg and lg title-xl in the CSS; base 14 with six sizes; Geist "from jsDelivr"; an old "Current Area ramp" | Correct them | shared → SF-61 | Fixed (`70c3e752`, `d5e1c49a`, `817de506`, `b2f59e95`, `070ad542`) |

### Space, shape, stroke and depth

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| S1 | P2 | `inset.css:32-34`; Input action, Password, Search, Time field, Combobox, Number field | Field actions sit further from the side than from the top | Top / side: lg 4/5 at defaults; Comfortable lg 4/6; radius 14 lg 4/8; type 16 pill 4/9, 4/10, 4/12 | Leave out `--_corner-clear` on a side that ends in a nested square; keep it for text and bare chevrons | shared → SF-20 | Fixed (`2742eb39`) |
| S2 | P2 | `inset.css:358-375`, `rules/cap-centring.mjs`; Alert, Toast, Queue, Plan, Edit summary, Board, Color picker, Code block, Panel heading, Prompt suggestions, compact Pagination, Video player, Calendar days | One-line heads center the line box, not the capitals | 0.62 high at type 13, 0.26 at 12px, 0.32 at 15px; Edit summary title baseline 74.5 against its buttons' 75.11 | See T-03; add the boxes to the check | with T-03 → SF-17 | Merged into T-03. Fixed (`146e4649`, `0fef30a7`) |
| S3 | P2 | `packages/tokens/src/axes/depth.ts:193`, `tightShadow`; Card, Panel, Surface, Composer, Slider thumb, Badge modern, Segmented, Toggle group | Dark resting and control roles draw two edges | Levels across the left edge at 1x: Card 1, 9, 26, 2; Composer 1, 9, 51, 2; Menu, already fixed, 1, 48, 12 | `FRAMED_RIM` where a frame exists; a Board card has no border and keeps its rim | shared → SF-13 | Fixed (`bae89f6a`, `70f4b634`) |
| S4 | P2 | `button.css:465`; Toast, Alert, Calendar schedule, fields in Dialog, Drawer, Popover | Outline buttons look like holes in dark floating and soft surfaces | Button L 0.085 on Toast 0.156 and Alert 0.20; light matches | Take the ground it sits on; fields may stay recessed | shared → SF-14 | Fixed (`f977763b`, `95f03486`) |
| S5 | P2 | `packages/tokens/src/emit/base.ts:562` | The large control has a smaller gap than the medium in Comfortable | sm / md / lg: 8/8/6 at type 13, 10/10/6 at 16 | `max(6px, calc(6px - 2px * gap-step))` for lg; add Comfortable to `DESIGN_SYSTEM.md:816` | shared → SF-12 | Fixed (`6604e4db`) |
| S6 | P2 | `number-field.css:122-123`, tile `trailing` | The trailing picker has the wrong inner corner | 6 where siblings have 4 (22px, 4 in from an 8 corner) | Use the nested corner | local | Fixed 2026-12-28 (P3-02, `ca797cb5`): 4 |
| S7 | P2 | `board.css`, card `box-shadow` ring | The card's edge blurs on fractional positions | Dark at 1x, top edge 8, 22, 18, 2: one line over two pixels | Draw the ring as an inset outline; check its focus ring | local | Not a fault (`eb3d3830`): at every fractional position tried the ring paints the same pixels as at a whole one; under a fractional `translate` an outline and a border spread the same way |
| S8 | P2 | `selection-bar.css:16,27,66` | Floating Selection bar is uneven around its buttons | 46 tall around 26: 10 above and below, 8 at the side; Toolbar is 42 with 8 all round | Height from its buttons (42); change the spec's minimum | local | Fixed (`ea227323`) |
| space/P3-1 | P3 | Card, inline Dialog, Surface, Popover, choice tiles | Fractional heights | Card 191.86 (28 of 39 instances), Dialog 107.23 (9 of 11), Surface 109.23, Popover 98.23, choice tiles 67.61; `DESIGN_SYSTEM.md:1135` says they round up | Apply the rounding rule in the shared frame recipe | shared → SF-36 | Fixed (`4df89969`) |
| space/P3-2 | P3 | Composer, Approval against Plan, Queue, Edit summary, Code block | Two edge groups in chat | Cards edge L 0.937 against Blocks 12.5%; optional | See X-10 | with X-10 → SF-35 | Merged into X-10. Fixed (`b1e83392`, `a8902747`, `98cf0e18`) |
| space/P3-3 | P3 | `apps/desktop/src/content/demos/scroll-area.tsx:10` | The demo frame is the strongest frame anywhere | `border-subtle`, L 0.858 | Cards edge | local → SF-10 | Fixed (`32d878e3`, `f8d0aa23`) |
| space/P3-4 | P3 | Alignment picker cells | Fractional width | 34.66 (112 / 3) | None proposed | local | Fixed (`421a315c`): 26 / 28 / 26 at 88, whole at every width |
| space/P3-5 | P3 | The 13 known cap failures (B5.1) | Real, and follow the whole-pixel baseline choice of 2026-11-07 | +0.1 at type 13 sm and md, +0.38 at lg, +0.43 at type 12 | Change the tolerance or the note, not the drawing | shared | Fixed 2026-12-28 (P3-19, `8860740a`, `07fe1318`, `1e08ef6d`): centered, within 0.02 |
| space/P3-6 | P3 | Date picker at type 16 | Uneven first inset, not traced | 38 / 40 / 40 to first content at sm / md / lg | Trace first | local | Fixed (`6604e4db`, SF-12), credited 2026-12-30: the large gap was fixed at 6. Now 38 / 40 / 44 |
| space/P3-7 | P3 | Board card actions, Attachment video badge, Alignment cell, at pill | Nested corners use the floor, not concentric | 4 (8), 10 (16), 10 (14) | Use the concentric corner | local | Fixed (`57b9ccf5`, `421a315c`). What was listed as left is not a fault: at pill both sit 4 in with their holder's corner less 4 |
| space/P3-8 | P3 | `DESIGN_SYSTEM.md:643,969-970` | Out of date | Dark cards #121212 and sidebars #0b0b0b (measure #020202); dividers "3, 7.5%" (are 4, 10%) | Correct the doc | shared → SF-61 | Fixed (`70c3e752`, `d5e1c49a`, `817de506`, `b2f59e95`, `070ad542`) |

### Icons

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| I-01 | P1 | `select.css:45,63,70,77,84` | Select's check is an old drawing at a heavier line | `M3 8L6.5 11.5L13.5 4.5` (10.5 wide) against the glyph's `M2 8L6 12L14 4` (12 wide); line 1.125 against 1.0625; the chevron's line is 1.125 too *Conflict: pickers.md gives Glyph's line as 1.045 at type 13; icons.md says 1.045 is an out-of-date comment.* | Generate the data URIs from `glyphs.ts`, or test them against it | shared → SF-55 | Fixed (`771a3a8d`, `dc8c49d5`) |
| I-02 | P1 | `choice.css`; Tree view `check-inset`; Plan done ring | Boxed checks are three drawings | Checkbox `M5 8.5l2 2 4-5`, line 1.5, arm 51°; Tree `M5 8L7 10L11 6`, 1.0625, 45°; Plan `M5.5 8.25l1.75 1.75 3.25-4`, 1.25 *Editor: P1 here, P2 in rows and chat-design. Conflict on which drawing wins.* | One path and one line | shared → SF-55 | Fixed (`0112016b`, `569ca899`): D-34 |
| I-03 | P1 | `file-diff`, `file-audio` | The badge sits in a different place in each style | Plus centered 11, 10 outline and 8, 9.25 filled; note head 4.5, 12 and 7, 11.25 (amendment 56: one placement) | Draw the filled one at the outline's place with the sign's halo | local → SF-56 | Fixed (`dff65218`, `435d08c5`) |
| I-04 | P1 | `folder-user` filled | A scrap of folder sits over the head | The halo pinches the top edge to a thin arc; the outline stops at x 10; `thin.mjs` passes at 0.4 | End the filled body where the outline ends | local → SF-56 | Fixed (`dff65218`, `435d08c5`) |
| I-05 | P2 | `NumberField.tsx:254` | The grip is not an Area icon | `M5 3v10M8 3v10M11 3v10`, no `stroke-width`, draws at 1 | Use an existing glyph (`grip` is the candidate) | local → SF-55 | Fixed (`9bda81a6`) |
| I-06 | P2 | `calendar-sync`, `folder-sync`, `chat-pen`, `database-search` | Halo cuts leave small bumps on filled bodies | By eye only, on `icons/sheets/zoom-c.png` | Clean up once in `filled-geometry.mjs`, review every icon with a halo | shared → SF-56 | Fixed (`dff65218`, `435d08c5`) |
| I-07 | P2 | `monitor-settings` | Stands 0.5 short | Foot at y 13.5; siblings 14 | Foot to 14 | local | Fixed (`dff65218`, `435d08c5`) |
| I-08 | P2 | `equal` | Narrower than `minus` | Bars 11 (2.5-13.5) against 12 (2-14); z -3.8 | 2-14 | local | Fixed (`dff65218`, `435d08c5`) |
| I-09 | P3 | `townhouse` | Windows are tight | Dots of 1.5, 2.5 apart, leave 1.0 | 2.75 or 3 apart | local | Fixed (`dff65218`, `435d08c5`) |
| I-10 | P3 | `package-check` outline | A stub right of its bottom corner | About 0.6 long; amendment 6 drops stubs under 2 | End at the corner | local | Fixed (`dff65218`, `435d08c5`) |
| I-11 | P2 | `icons:audit` | Most audit warnings are from old rules | 472 warnings, 0 errors; about 283 out of date: `radii/container` 183, `parts.dots-rings` 41, `gaps.scale` 59 of 61 | Update the three rules | shared → SF-57 | Fixed (`07b99d5c`) |
| I-12 | P2 | `PRINCIPLES.md:155`, `area-icon-construction` skill, `icon-system-2026-12-03/SYSTEM.md`, `docs/specs/icons.md`, comments | Icon docs describe the previous system | 1.125 against 1.0625; frame corner 1.5; 66 amendments never folded in | Fold amendments 1-66 into the skill's reference, then correct the lines. `LINT_WEIGHT` 1.125 is deliberate | shared → SF-57 | Fixed (`07b99d5c`, `d5f8711c`, `09e74cf2`) |
| I-13 | P3 | bell-add, folder-settings, git-branch-add, image-add, list-remove, server-settings, shield-add, shield-dismiss, tag-add | Only two keywords each | Nine icons | Add the words people search | local | Fixed (`dff65218`, `435d08c5`) |
| I-14 | P2 | `packages/react/tests/icon-weight.test.mjs` | No test ties CSS marks to the icons | It checks only the ratios between type steps, so I-01 passed | Compare path and line with `glyphs.ts` and `--area-weight-icon` | shared → SF-55 | Fixed (`771a3a8d`) |

### Motion and interaction

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| M-01 | P0 | `inset.css:645-656,685`; Slider, horizontal and vertical | Sliders cannot be used with a pointer | The label's `::after` (260 × 30) covers the range input. A click at 75% leaves 40 at 40; ten Sliders on its page did not move; arrow keys work. With `pointer-events: none` injected: 40 to 79 **Verified:** every single-value Slider ignores clicks and drags: 13 app tiles, and every variant and size mounted alone. Slider range works, because its wrapper handles the pointer. Removing the `::after` hit box from the pointer makes the click work. The suites miss it: the forms suite uses keys, and `tests/behaviour/hit-probe.mjs:26` accepts the label as a hit. Touch not tried **Sweep:** 22 enabled single Slider tiles did not move, 4 range tiles did; `z-index: 1` on the track also made each move | Take `.area-slider` out of the shared rule or keep it under the track; make the control 24 (44 coarse); add a click and drag test; make the hit probe require the control | shared → SF-01 | Fixed (`b69a66c3`) |
| M-02 | P1 | `accordion.css:128-157` | Accordion snaps, and closing leaves a gap | Box is 120px on its first open frame; the next item jumps 264 to 384; on close 120px stay for 280 ms | `min-block-size: 0` on the content (measured fixed); add a height sample to the motion suite | local → SF-39 | Fixed (`6291ec06`) |
| M-03 | P1 | `Toaster.tsx` `raise()`; `toast.css:56` | A visible toast replays its entrance when a dialog opens or closes | Opacity 1.00 to 0.00 to 0.95, translate 16px, over 350 ms, both ways **Verified:** modal dialogs only, because the toasts move to another host. Opening one drops a resting toast to opacity 0 and back over about 300 ms; closing does the same. In the app it was seen on closing the command palette | Mark shown items and scope the starting style, or `moveBefore` | local | Fixed (`fe781c70`) |
| M-04 | P2 | 20 rules in Asset card, Attachment, Board, Card, Code block, Design card, Edit summary, Message, Nav, Panel, Prompt suggestions, Property list, Queue, Scroll area, Setting row, Step, Table, Toolbar, Tree view | Actions revealed on hover arrive on three clocks | 0, 91 or 140 ms by family; MOTION.md says instant in | One shared reveal rule: instant in, `fade-fast` out; a cohesion test | shared → SF-41 | Fixed (`49b5e2ca`, `57b9ccf5`, `0fbb4b79`) |
| M-05 | P2 | `otp-field.css:41-43` | OTP field's edge leaves hover at half the speed of every other field | 140 against 70; the cohesion test reads only the shorthand | `quick, quick, fast`; widen the test to longhands | local → SF-40 | Fixed (`bb62da5f`) |
| M-06 | P2 | `edit-summary.css:201`; `description-list.css:179` | Two disclosures snap while their chevron turns | 0 to 40px and 18 to 70px in one frame; chevron 140 ms. The Description list spec (line 157) records instant rows | Add the code body to `accordion.css:173-198`; Description list is an owner decision | shared → SF-39 | Fixed (`6291ec06`) |
| M-07 | P2 | `accordion.css:146,155,176,187` | Disclosure bodies lose their fade under reduced motion | No transition starts; Menu, Dialog and Toast keep 100-160 ms | Opacity and holds read `fade-slow` / `fade-moderate`; widen the test at `cohesion.test.mjs:1104` | shared → SF-39 | Fixed (`6291ec06`) |
| M-08 | P2 | `drawer.css:34-43,117-119` | Drawer under reduced motion: panel pops, closing cuts everything | Scrim 160 ms, panel at full opacity on its first frame, no exit; Dialog fades 160 / 100 | Fade the panel on `fade-*`, hold `display` and `overlay`, delete the block | local → SF-40 | Fixed (`bb62da5f`) |
| M-09 | P2 | `scroll-to-latest.css:25-31` | Uses movement clocks for a fade | Shows on 210, hides on 140; reduced motion: no show, the hide is cut | `fade-base` and `fade-fast`; update spec line 63 | local → SF-40 | Fixed (`bb62da5f`) |
| M-10 | P2 | `indicator.css:86` | Indicator drops its fade under reduced motion | `transition: none`; the tokens would keep 100 ms | Delete the line | local → SF-40 | Fixed (`bb62da5f`) |
| M-11 | P2 | `video-player.css:189,283` | Controls fade out on a movement clock, slower than they enter | 140 in, 280 out; 0 under reduced motion, not 160 | `fade-moderate`; length is an owner decision | local → SF-40 | Fixed (`bb62da5f`): its length stays, by D-62 |
| M-12 | P2 | `overlay.ts:220-280` | A menu stays open after its trigger scrolls out of view | Page scrolled 250: menu open at y −102 (open since C5.2) | Close or hide once the trigger leaves its scroller's visible box | shared → SF-43 | Fixed (`00a90d2c`) |
| M-13 | P3 | Dialog, Drawer | A keyboard-opened dialog or drawer still scales or slides | Scale 210, slide 350; Menu fades only (140). MOTION.md contradicts itself | Owner decision | shared → SF-42 | Fixed (`49b5e2ca`) |
| M-14 | P3 | Tabs, Segmented, Checkbox, Switch | Keyboard changes animate where the token table says instant | 210, 210, 140, 210 ms | Owner decision; correct MOTION.md | shared → SF-42 | Fixed (`49b5e2ca`) |
| M-15 | P3 | `modal.ts` | Closing a modal moves it by the scrollbar's width | A drawer released at 200 draws at 185 with a 15px classic scrollbar | Release the lock when the exit ends | shared → SF-02 | Fixed (`bb62da5f`) |
| M-16 | P3 | MOTION.md, `accordion.css` | Nav groups snap but are not a documented exception | 92 to 30px in one frame, chevron 140 ms | Add Nav groups to the sentence | shared → SF-42 | Fixed (`49b5e2ca`) |
| M-17 | P3 | `timing.ts:27`, `loading-delay.ts` | A loading mark can still flash | `minVisible: 400` has no consumer | Apply it or delete it | local → SF-58 | Fixed (`d97314d6`) |

### Cohesion

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| X-01 | P1 | Input, Search field, Combobox, native Select; also Password and Color field's hex | Typed values sit 1px higher than the button-shaped controls beside them | Ink above / below at md: Button 11 / 10, Input 10 / 11; same at sm and lg **Verified:** only with Geist loaded, at type 13, in all three sizes. In the system font all controls agree, so check the fix with Geist. The proposed fix was not tested | `block-size: 100%` on `.area-input__control`; Select needs its own fix. At type 15 the same line makes Input 1px low | shared → SF-18 | Fixed (`2742eb39`) |
| X-02 | P1 | `table.css` body cells; `.area-checkbox:has(> input:only-child)` | Cells in a table row do not share a center | From the row top: Checkbox 16.5, text about 18.9, Badge 19.5, Tags 18.5, Progress 11.5, icon Button 22.5; an sm action makes the row 45, not 38 | Center one-line controls and marks on the first line; let the Button overhang as the header's does. The trial still leaves a 42 row | shared → SF-19 | Fixed (`2d5e5614`, `77b5199c`, `4bbba502`) |
| X-03 | P1 | `segmented.css:71` | Icon-only Segmented at full width does not fill its columns | Items 26 wide in 66 columns; text items 64 | `inline-size: auto` when both are set | local | Fixed (`be93e147`) |
| X-04 | P1 | `inset.css:122-123` | A danger menu row's icon is gray, not red | Label `oklab(0.521 0.196 0.064)`, icon `oklch(0.502 0 0)`; DESIGN_SYSTEM.md:485 and menu.md:415 ask for red. A Tree view selector raises the rule's specificity **Verified:** see floating/F-02 | Split the selector out or wrap in `:where()`; assert the ink | shared → SF-21 | Fixed (`2742eb39`) |
| X-05 | P1 | `Tabs.tsx:117`; Tabs in a Panel's bar | Tabs sit 7px above the bar's action | Center 16 against 23 in a 46 bar: 26 of tabs and an empty 14 panel | Render no panel when no item has content; drop `aria-controls` | local | Fixed (`25a34437`) |
| X-06 | P1 | Panel, Toolbar, Titlebar, Property list | Bare text in a Panel is 15/22 while everything around it is 13/18 | Eight other containers draw 13/18 | Set `ui-size` / `ui-leading` on the three roots | shared → SF-30 | Fixed (`380648fa`) |
| X-07 | P1 | `.area-combobox` | Combobox does not shrink to its parent | 256 in a 160 parent; five siblings are 160 | `max-inline-size: 100%` | local → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| X-08 | P1 | Slider in a Setting row | Collapses to its thumb | 40.47 wide; the fields beside it 256 | The field width as its floor in that slot | local | Fixed (`ead09373`) |
| X-09 | P1 | `step.css:26-27` | Two Steps in a row overlap in a reply | 13.63 apart on an 18 line: boxes overlap by 4.4 | An outermost Step after another keeps the group's 4 (22 pitch) | local | Fixed (`67de5bc2`) |
| X-10 | P1 | Composer, Approval, Plan, Queue, Edit summary, Code block | Chat cards in one thread have two edge strengths, and the order flips in dark | Composer and Approval 238 / 51; the others 228 / 31; Card 233 / 25 *Editor: cohesion P1, space P3 (optional).* | Owner decision; recommended the Blocks edge | shared → SF-35 | Fixed (`b1e83392`, `a8902747`, `98cf0e18`) |
| X-11 | P1 | Panel sm, first section action | The focus ring is cut | Button top and viewport top both at 64 *Editor: local in cohesion.md; SW-08 found it in three families.* | 2px of room at the viewport's top, or an inside ring | shared → SF-65 | Fixed (`c98e04dd`, `553f9a4b`, `6c8be3f0`) |
| X-12 | P2 | Selection bar close, Pagination Next | Ghost controls at a column's end stop 5px short of it | 5 inside the table's edge; "Edge ghost buttons" says they pull out | Apply the rule to both | shared → SF-31 | Fixed (`d8b5fe26`, `12562bc1`) |
| X-13 | P2 | Panel md, bar, section and row actions | Three columns | Icon centers from the panel's end: bar 24, heading 27, row 21; sm all 21 | See R-06 | with R-06 → SF-31 | Merged into R-06. Fixed (`d8b5fe26`, `12562bc1`) |
| X-14 | P2 | Toast with `tone` only | The tone is invisible without an icon | Text, edge, ground and close identical across five tones | A default icon per tone | local | Fixed 2026-12-28 (P3-05, `22c14c25`): every tone but neutral has its icon |
| X-15 | P2 | `tabs.css:242,247` | An unselected plate Tab shows no pressed fill | 0.964 pressed, same as hover; Button 0.913 | See R-11 | with R-11 → SF-22 | Merged into R-11. Fixed (`e6e618ca`, `73aa75a7`) |
| X-16 | P2 | `otp-field.css:42` | OTP slots fade in 140 ms; every other field 70 | The `input.css` comment says OTP keeps the shared transition | See M-05 | with M-05 → SF-40 | Merged into M-05. Fixed (`bb62da5f`) |
| X-17 | P2 | Composer | No way to fill its column except a CSS property | 480 beside a 736 Queue | Add `fullWidth` | local | Fixed (`67713e05`) |
| X-18 | P3 | List box | No icon slot | An icon child stacks above the words | Add the slot DESIGN_SYSTEM.md lists | local | Fixed (`413f2324`) |
| X-19 | P3 | Asset row in a Panel | Keeps its own 8 inset | Preview at 22, section text at 14 | Hang it as Nav and Tree view do | local | Fixed (`01e98fef`) |
| X-20 | P3 | `popover.css:129` | A Popover's footer pushes its first child to the far start | Cancel and Action separate; Dialog's pair sits together | Scope to `.area-popover__step` | local | Fixed (`8d25cfce`) |
| X-21 | P3 | Outline Button group with a default child | Keeps the solid ring offset (2) and presses to 0.949, not 0.913 | Demos pass `variant="ghost"` | See A5; or set the variant from the group | with A5 → SF-22 | Merged into A5. Fixed (`e6e618ca`, `73aa75a7`) |
| X-22 | P3 | Number field, Color field | Unit spacing differs | "13px" with no gap, "100 %" with one | Pick one | local | Fixed 2026-12-28 (P3-03, `193498e0`): closed up everywhere |
| X-S1 | known gap | Settings and chat screens | Custom flex frame, `100vh`, growing pane: no app shell | Known since 2026-11-10, still true | Candidate | shared | Known gap: a candidate, section 10 |
| X-S2 | known gap | Settings screen | Custom 672 column with page margins: no reading column | Known gap | Candidate | shared | Known gap: a candidate, section 10 |
| X-S3 | known gap | Table screen | Custom page margin on `main` | Known gap | Candidate | shared | Known gap: a candidate, section 10 |
| X-S4 | P3 | Table screen, page-size Select | Custom 72 width: fields default to 256 and have no width prop | New | Decide with X-17 | shared | Fixed 2026-12-28 (P3-04, `7eb38ae7`, `1d62c009`): as wide as its longest option on its own |
| X-S5 | P3 | Table screen, "Rows" | Bare text in a Stack takes the page's size beside controls | 15 beside 13 | Size it on Stack, or leave it to the page | shared → SF-30 | Kept 2026-12-28 (`afaf367d`): Stack sets no type; a rule that did was taken back (`93865175`) |
| X-S6 | known gap | Chat screen | Custom 768 column and 16 padding, twice: no thread part | Known gap, still true | Candidate | shared | Known gap: a candidate, section 10 |
| X-S7 | known gap | Chat screen | Turns 12 apart instead of 16: Stack offers 8, 12 and 24 | Known gap, still true | Candidate | shared | Known gap: a candidate, section 10 |
| X-S8 | pass | Inspector screen | No custom rule needed inside the panels | Checked | None | local | Pass |

### Code and architecture

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| K-01 | P1 | `board.css:137-138` | Toned Board columns have no hover or press plate on their add row | Two slots nothing defines since `b4892c70` (2026-11-08), so the background is transparent; all nine hues, light and dark **Verified:** nine of ten colors paint nothing on hover or press; neutral paints | Read `--area-hue-<hue>-bg-hover` and `-bg-active`; fail any `var(--_x)` with no definition and no fallback | local → SF-16 | Fixed (`c1c8df77`) |
| K-02 | P1 | AccordionItem, Accordion, Calendar, PanelSection, SettingsGroup; CardTitle, LinkGroups, PopoverTitle, SectionHeading; EmptyState, PageHeader, ShortcutList | Three names for a heading's level | `headingLevel`, `level`, `titleAs`; `vocabulary.mjs` has no job for it *Editor: an API name, not visible to an end user; rows says P2.* | `headingLevel`, the others as aliases for one release, a vocabulary entry | shared → SF-60 | Fixed (`f2eeba5b`, `8d25cfce`, `f4b46cf9`, `85236649`, `2a11ac51`, `3996224a`) |
| K-03 | P2 | 15 components' own reset listeners; 43 own-value states; 8 own open states | Form reset and own-value state are written per family | `useFormReset` (`form-value.tsx:11`) serves 8; the toggle body is identical in EditSummary, Plan, Queue, Step | Move the 15 onto `useFormReset`; use `useOpenState`; add `useControllableValue` | shared → SF-45 | Fixed (`5b5e8b1e`, `9ee3d858`, `d55dbaf4`, `7295029c`, `e2f91ef1`, `46450c55`, `7f8d87c7`, `a238c38c`: one hook for a value of one's own or the page's, in eight families) |
| K-04 | P2 | Calendar, DatePicker, DateRangePicker, TimeField, Combobox, CommandPalette, TagPicker, CustomSelect, others | Helpers copied between files | `fromIso` in 3, `toIso` in 2, next-row loop in 3, `NO_ITEMS` in 6, `useIsoLayoutEffect` in 2 | One copy each, internal | shared → SF-44 | Fixed (`356d67ea`, `bc3e3d3e`) |
| K-05 | P2 | Board, Edit summary, Nav, Queue row actions; Custom select and Date picker triggers; size tiers; popup lists | CSS recipes copied between families | 63 identical blocks, 168 instances, about 11.7 KB. Quiet row actions also differ: Nav and Board hold the ink while a menu is open, the other two do not | Quiet row action first, then the field trigger; leave the one-line cut | shared → SF-31 | Fixed (`d8b5fe26`, `bf80e5c1`). The size tiers that repeat only name which shared token a family takes: not a fault |
| K-06 | P2 | `Card.tsx:24`, `CodeBlock.tsx:11`, `Dialog.tsx:14` | Card, Code block and Dialog ship the whole manifest | Card 49,253 B, 47,722 of it `manifest.js`; Separator 1,529 B; 16 of 222 components affected *Editor: code P2, data P1.* | Per-family builders in `variants.ts`; a size check | shared → SF-53 | Fixed (`1a4f3131`) |
| K-07 | P2 | `button.css:97-98`, `choice.css:215,224`, `kbd.css:105`; calendar, chip, code-block, meter, progress, tree-view, alert, badge-group | Dead selectors and slots | Three slots never read; nine hooks nothing sets; `--_overflow-anchor` never set | Delete the safe ones; replace hooks with their fallbacks; check the last in a browser first | local → SF-58 | Fixed (`5b3561c1`, `d97314d6`) |
| K-08 | P2 | react 3, output 1, tokens source 2 and tests 6, desktop 46 | Unused code TypeScript can already report | Also 12 token exports named nowhere else; `passwordFieldVariants` unused but public | Turn both flags on in `tsconfig.base.json`; delete | shared → SF-58 | Fixed (`122c18d6`, `574e35f6`) |
| K-09 | P2 | `tokens.css`, `axes.css` | 1,355 of 2,982 emitted tokens are read by nothing in the repo | Upper bound. 104,951 B of 547,152 and 404,609 B of 1,908,364; axes.css gz 164,367 to 102,782. THEMING.md "Parked tokens" is stale | Owner decision; alpha ramps and `border-subtle` first | shared → SF-59 | Waiting on the owner (D-57): which public tokens stop being emitted; the answer was to decide on the alpha ramps first, and nothing was removed |
| K-10 | P2 | `onValueChange`, `onOpenChange`, `onViewChange`, `onExpandedChange`, `onDismiss` | Callback signatures differ for the same job | Event optional in 10 families, required in the rest; `onOpenChange(open)` in all 26 while GOVERNANCE § 4 asks for the event | Correct the doc or the code | shared → SF-60 | Fixed (`757f2112`, `2eff32c4`, `67de5bc2`, `2a11ac51`, `ddd5b4f2`, `72e70f9b`, `569ca899`, `fb1ecf30`, `63af3c54`, `29c63155`): overlays and pickers pass the event; other change callbacks are RV-08 |
| K-11 | P2 | `onColor` on Button, Badge, Code, Token; `Button.tsx:125` | Props whose names mislead | A boolean that reads as a handler; a Kbd is found by `render.name`, which minifying breaks | Owner decision on the name; a static marker for Kbd | local → SF-60 | Fixed (`b835e5e2`): D-51; `overColor` kept 2026-12-28 (P3-17) |
| K-12 | P2 | asset-card (21), choice (14), card (13), input (12) | Heavy selectors, and 91 empty rules | 181 of 6,079 selectors score 6 or more; empty rules exist for `check-manifest-parity` | Let the manifest mark a value as drawn by the base rule, then delete them | shared → SF-58 | Waiting on the owner (K-12): 91 empty rules; removing them changes the public manifest |
| K-13 | P2 | Asset card `mosaic=collage`; Design card `caption=stack`, `head`; Meter `tone=data`; Editable text `activation=focus`; Textarea `resize=both` | Manifest values with no demo or tile found | Text search; also three specs never name `fullWidth`, and infobox's spec is for a removed family | Confirm each, then add tiles | local → SF-62 | Fixed (`e3d391b3`, `327733f1`, `118f6a91`) |
| K-14 | P3 | `Overlays.tsx:230-235`; seven context values; 11 effects with no dependency list | Work done on import or on every render | Three window listeners at import in a `sideEffects: false` package; no slowdown measured | Attach on first tooltip mount; profile the rest first | shared → SF-58 | Fixed (`def0c423`, `4228ef0a`). The effects with no dependency list were timed on 2026-12-30: 21 µs a List box of 40, 5 µs a Select, none seen elsewhere. Not a fault |
| K-15 | P3 | indicator, timeline, filter-bar, setting-row, color-picker, code-block, splitter, panel, design-card, scroll-area, choice | Literals equal to a token | The 6px dot is written two ways; `#000 10%` repeated in six Button tone rules | Reuse the token | local → SF-06 | Fixed (`054007da`, `9115cb2b`) |
| K-16 | P3 | `apps/desktop/package.json`; `ARCHITECTURE.md:27` | Dependencies and stale docs | `@fontsource/redaction-50` is unused; two esbuild versions (0.28.2, ^0.25.0); "30 axes" where the registry holds 62 | Correct the doc; the rest is an owner decision | shared → SF-61 | Fixed (`1c149094`, `70c3e752`) |
| K-17 | P2 | `eslint.config.mjs`, `.github/workflows/ci.yml` | The hooks linter does not guard anything | 66 warnings (21 in `packages/react/src`); no CI step; the rule is "warn" | Resolve or explain, set to error, add to CI | shared → SF-58 | Fixed (`1dd1762b`) |

### Open source

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| O-01 | P0 | Public git history, one photo | A photo's GPS location is in public history | 933 image blobs parsed; this is the only one with GPS. The current file is stripped; tracked notes already say in public that the location is still in history *Editor: the file, blob and commits are left out here because this record is public once pushed; they are in `findings/oss.md`.* | Owner decision: rewrite history, delete old remote branches, ask GitHub to purge caches; until then treat the place as disclosed | local → SF-64 | Waiting on the owner (the history rewrite): a rewritten history is ready on this Mac; only the owner can push it |
| O-02 | P0 | `packages/tokens/dist/brand.js`, `colours.js`, `cli.js`, from `src/color/contrast.ts:22` | `@area/tokens` ships code marked AGPL 3 and W3-only | Bundles `apca-w3` 0.1.9 and `colorparsley`; `brand.js:5139,5161`. `@area/react` depends on it; the tarball has no notices *Auditor: blocks release.* | Keep the two test-only, or get legal advice | shared → SF-64 | Fixed (`94936dd0`): the package is now for development only; Area's own formula is a question in section 7 |
| O-03 | P1 | Root; tokens, styles, react, output | No license for the repository or four of five packages | Only `packages/icons` has one (MIT) | Owner picks; one LICENSE at the root and in each package | shared → SF-64 | Fixed (`9ea58b6a`): D-64 |
| O-04 | P1 | `packages/icons/README.md`, `THIRD_PARTY_NOTICES.md` | The icon credits claim more originality than the records support | Records show 43 icons redrawn from Fluent's center lines, 24 close, 21 partial; only globe and globe-off carry `data-source`. Geometry was not compared | Rebuild the list, set `data-source`, correct both texts; Fluent is MIT, so a notice is enough | shared → SF-64 | Fixed in part (`9ea58b6a`). Waiting on the owner: 46 names to credit, in section 7; recommended in the notices, with no `source` |
| O-05 | P1 | `docs/research/illustrations-2026-11-04/references/` (7), `video-player-references-2026-10-18/` (16, 5.5 MB), `companion-layer-2026-11-22/library-app-2/`; history only: a portrait and `archive/docs/batches/V01..V03/references/` | Other people's images are committed without a recorded right to redistribute | Third-party artwork and product captures with their video frames | Links and measured values instead; move images to private storage | shared → SF-64 | Waiting on the owner (P3-24): the move to a private archive is approved and held until the owner names where it lives; nothing was removed. The support rules are settled (P3-25) |
| O-06 | P2 | `THIRD_PARTY_NOTICES.md` | Root notices are incomplete | Omits Geist, Area Serif / Libre Baskerville, 11 other font families, Fluent System Icons; two fonts miss their copyright line | Complete them | shared → SF-63 | Fixed (`9ea58b6a`): D-64 |
| O-07 | P1 | `packages/react/README.md`, "Install" | The install instructions fail as written | react and styles packed: `E404 ... @area/tokens`; `npm install @area/icons` is also a 404 | Exact pack and install commands for all three; mark icons unpublished | shared → SF-63 | Fixed (`eda00b8a`) |
| O-08 | P1 | All package manifests | Packages are not ready to publish | 0.0.0, no changelog or repository fields; no `prepack`: `npm pack` on icons succeeded with no `dist`; nothing stops an early publish | Shared metadata, a `prepack` that fails without `dist`, `private: true` until release | shared → SF-63 | Fixed (`98e6250f`) |
| O-09 | P1 | Repository | No contributor or security documents | Community profile 28%: README only | Short versions; the owner turns on the security settings | shared → SF-64 | Fixed in part (`eda00b8a`). Waiting on the owner: private vulnerability reporting is a GitHub switch, and it is off |
| O-10 | P1 | `packages/react/README.md` | A package user has no component documentation | Shows Button and Theme only; links are `../../docs/...`, outside the tarball | Absolute links, a component index, one form and one menu example | shared → SF-63 | Fixed (`eda00b8a`) |
| O-11 | P2 | `packages/react/src/index.ts`; `@area/tokens` exports | Internals sit in the public surface | `computePosition`, `placeDesign`, `chartTicks` and others; `dist/fixture/axes.html` is 2.49 MB of 9.88 MB | Decide what is supported; stop packing the fixture | local → SF-63 | Fixed in part (`98e6250f`). Waiting on the owner: `chartTicks` is a public export; `placeDesign` and `computePosition` are documented API and stay |
| O-12 | P2 | `.Codex/HANDOFF.md`, specs, research scripts | Working notes read as private | 455 KB, 65,514 words; "owner" 3,408 times in specs; eight or more files hold `/Users/<name>/` paths | Keep Current state, archive the rest; fix or drop the broken scripts | shared → SF-64 | Fixed in part (`4838b5f4`): no tracked file holds the user's home folder, from 15. Waiting on the owner: the handoff's length, part of D-66 |
| O-13 | P1 | `docs/research` | The repository is mostly research | 211.0 MB tracked in 8,830 files; `docs` 179.1 MB; see section 13 | Archive separately, keep each README's conclusions | shared → SF-64 | Waiting on the owner (P3-24): the move to a private archive is approved and held until the owner names where it lives; nothing was removed. The support rules are settled (P3-25) |
| O-14 | P2 | CI, branches, README | Public signs of disorder | The last main run failed on one touch test; of five, one passed; 243 remote branches, about 239 merged; README points to 7 of 15 skills | Fix or quarantine the test with a reason, prune, correct the pointer | local → SF-64 | Fixed in part (`eda00b8a`). Waiting on the owner: the merged remote branches, and a run on GitHub |

### Actions

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| A1 | P0 | `ZoomControl.tsx:102-106,115-119` | The typed zoom cannot be reached by keyboard | Eight ArrowUp presses never reach the input; Tab closes the menu. With a pointer the field works **Verified:** also typing "150", Home, End and Tab never reach the field. The app's own Canvas zoom control has no field, so it is not affected | Put the field in the arrow order, focus it when a digit is typed; add a behavior test | local → SF-03 | Fixed (`2fdd22e2`) |
| A2 | P1 | `segmented.css:158` | Segmented in RTL: the raised plate is drawn in the wrong place | Measured from the physical left, anchored with `inset-inline-start: 0`; the chosen option shows no plate | `left: 0`, as Nav and Tabs; an RTL test over all three | local → SF-25 | Fixed (`977d4882`) |
| A3 | P1 | `split-button.css:80-84` | Split button soft: hover and press are painted twice | Light rest / hover / press 247 / 232 / 198, Button soft 247 / 235 / 216; dark 22 / 49 / 94 against 22 / 40 / 58 | Set both washes to `none`; keep the hover edge | local → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| A4 | P1 | `toggle-group.css:20` | Toggle group soft: toggles spill out of the track when narrow | Five labels in 180px; the last sit on bare page | `min-inline-size: 0` on the soft track's buttons | shared → SF-26 | Fixed (`3b53bd88`) |
| A5 | P1 | `button-group.css:46-58` | Button group with default (solid) children: pressing is too weak, and shows nothing on a selected child | Light: solid child presses to 238, ghost child 226; selected 238 and 238; dark 41 and 41. The stand-off ring overlaps the neighbor *Editor: actions P1, cohesion P3.* | `bg-component-pressed` in both rules; the ordinary focus offset | local → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| A6 | P1 | `SplitButton.tsx:143-144` | Split button icon-only: the action can have no accessible name | With `<b>Search</b>` the tree reads `button ""` | Render non-string children in the hidden label, or narrow the type | local | Fixed (`ebfac2ca`) |
| A7 | P1 | `ZoomControl.tsx:112,142` | Zoom control `stepper`: `disabled` disables only the percentage | Buttons report false, true, false; "Zoom in" still changed the zoom to 2 | Pass `disabled`, `inactive` and `loading` to both step buttons | local | Fixed (`0fdf2e02`, `dabca61e`) |
| A8 | P2 | `button.css`, `segmented.css`, `chip.css`, `button-group.css` | Long labels overflow instead of ending in an ellipsis | In 180px eight controls run past the edge; Button's Documentation promises an ellipsis | One shell and label rule: `max-inline-size: 100%`, `min-inline-size: 0` | shared → SF-26 | Fixed (`3b53bd88`) |
| A9 | P2 | `chip.css:274-275` | Chip with an action and a remove: the focus ring is a square box tight on the text | Every other ring follows a rounded shape | The corner token and its own inline padding | local | Fixed (`32bc2d8a`) |
| A10 | P2 | `button.css:246` | Inactive is not the same picture as disabled on a solid neutral Button | Label on fill: disabled 3.02:1, inactive 1.82 (light); 4.68 and 2.20 (dark) | Do not fade the children on neutral solid | local → SF-23 | Fixed (`c98e04dd`) |
| A11 | P2 | `button-group.css` | Seams beside an unavailable button are inconsistent | Two adjacent lines (226, 231): 2px; an inactive group keeps 226, a disabled one fades to 241 | Hide the disabled child's start border; match `[data-inactive]` with `:disabled` | local → SF-23 | Fixed (`c98e04dd`) |
| A12 | P2 | `chip.css:248` | Chip with an action and a remove: parts of the pill do nothing | On 75px the action answers 9-43, the remove 47-72; a click 3px in did nothing | Extend the action's hit area; with A9 | local | Fixed (`32bc2d8a`) |
| A13 | P2 | `split-button.css`, ghost icon-only | Ignores the Pills setting | Keeps 8/8/10 | The pill-aware corner, or state the exemption | local | Fixed (`ebfac2ca`) |
| A14 | P2 | `button.css` | Solid Button's press ignores the Pressed fill setting | Fixed black mixes, 18% and 10%; open in system-status-2026-11-18, still true | With C-04 | shared → SF-06 | Fixed (`054007da`) |
| A15 | P2 | Chip, Toolbar, Split button (`SplitButton.tsx:63`) | Do not read their own system default | The other families in the batch do | The system-defaults hook | shared → SF-54 | Fixed (`120b4a7d`) |
| A16 | P2 | `pages.mjs`; link-groups, button-group, split-button, toggle-group, copy-button specs | Documentation and specs no longer match the code | Button `loading`, Link line, Link groups heading ink, press values, Toggle group sizes (26/30/38), deprecated `CopyStatus` | Edit in place | local → SF-61 | Fixed (`817de506`) |
| A17 | P2 | Split button Documentation, tile `split-button-ghost-text` | Advice and gallery disagree | Docs say not to use ghost with text | Remove one | local → SF-62 | Fixed (`817de506`) |
| A18 | P2 | Zoom control spec and tiles | The stepper and large size are not shown or fully specified | `stepper` has no tile; the spec lists sm and md only | Two tiles, update the spec | local → SF-61 | Fixed (`817de506`) |
| A19 | P3 | Toolbar at 180px | Items shrink to one letter | "O..", "T..." | Document overflow as the answer, or a minimum label width | local | Fixed (`817de506`) |
| A20 | P3 | `button.css`, `split-button.css` | Comments and empty rules | "Eight tones" where the manifest has seven | Fix, delete the empty rules | local → SF-58 | Fixed (`5b3561c1`) |
| A21 | P3 | `forced-colors.css`, Button | Unavailable states are uneven in forced colors | Neutral disabled is dimmed twice; an inactive toned Button looks available. Emulated only | GrayText at full opacity for disabled and inactive | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |

### Fields

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| fields/F-01 | P1 | `SliderRange.tsx:93-99,135-138` | Range number boxes overwrite the other end while you type | 20 to 80, typing "90" in Max gives [9, 9] then [9, 90] | Hold a draft, commit on blur or Enter, clamp the typed end | local | Fixed (`beb0787d`) |
| fields/F-02 | P1 | `SliderRange.tsx:103-110,121` | Slider range reports values its own inputs do not hold | min 5 step 10: reported 30, input 35; 0.30000000000000004; pressing a resting thumb moves 20 to 22; a right-button press moves a handle | Map over the inset travel, snap from `min`, keep the grab offset, primary button only | local | Fixed (`beb0787d`) |
| fields/F-03 | P1 | `FileUpload.tsx:31,54-66,92` | File upload's `name` submits the wrong files | Dropped files: empty entry; a rejected file is still submitted | Write accepted files back with a `DataTransfer`, or clear | local | Fixed (`beb0787d`) |
| fields/F-04 | P1 | `otp-field.css:88`; `forced-colors.css:152-156` | One-time code is unreadable in forced colors | The transparent input text is drawn over the first slot **Sweep:** the raw code overprints the first slot | `forced-color-adjust: none` on the control | local → SF-24 | Fixed (`921f452c`) |
| fields/F-04b | P1 | `forced-colors.css:97-103`; `slider.css:599-621` | Slider range loses its rail and fill in forced colors | Only two loose circles remain **Sweep:** Slider range only; the single Slider's rail and fill are fine | Extend the slider rules to the range's pseudo-elements | shared → SF-24 | Fixed (`921f452c`) |
| fields/F-05 | P1 | `SliderRange.tsx:140` | Slider range has no name, and a Field around it does nothing | `aria-label` lands on a plain `div`; label and description reach no node | `role="group"` and Field's bridge | local → SF-46 | Fixed (`beb0787d`) |
| fields/F-06 | P1 | `TimeField.tsx:326` | A disabled Time field still submits | `t=09:30`; known gap C3 | `disabled` on the hidden input | shared → SF-45 | Fixed (`5b5e8b1e`, `9ee3d858`) |
| fields/F-07 | P1 | `FileUpload.tsx:44` | A Field around File upload does nothing | The button has no description, is not invalid or required; the zone stays neutral | Field's bridge | shared → SF-46 | Fixed (`beb0787d`) |
| fields/F-09 | P1 | `time-field.css`, `otp-field.css`, `number-field.css` | Times and codes are reversed in RTL | "AM 30:9", 3-2-1, "px24" | `direction: ltr` on the content rows, shell mirrored; OTP arrow keys follow | shared → SF-25 | Fixed (`977d4882`) |
| fields/F-10b | P1 | `choice.css:644-656,686-698,753-769` | Options with descriptions run together | Title to its description 18.0, description to the next title 19.6 | 8 below a described option (27.6) | shared → SF-34 | Fixed (`0fd4acad`, `6b14c156`): one equal gap; D-30 was superseded |
| fields/F-08 | P2 | `NumberField.tsx:181-192` | Holding Shift or Alt mid-scrub jumps the number | 105 to 150 on one more pixel; known gap C4 | Restart the origin when the multiplier changes | local | Fixed (`9bda81a6`) |
| fields/F-10 | P2 | `color-swatch.css:75`, Color field | Color swatches go blank in forced colors | The color is the content **Sweep:** also inside List box, Panel, Property list and Custom select | See ST-10 | with ST-10 → SF-24 | Merged into ST-10. Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| fields/F-11 | P2 | `input-group.css:16` | A disabled soft Input group gains the wrong edge | L 0.913 light, 0.321 dark; every other soft field drops it | Read `--_border-disabled` | local → SF-23 | Fixed (`c98e04dd`) |
| fields/F-12 | P2 | Input group | A read-only Input group looks editable | Stays 1.0 where a lone Input goes to 0.976; still answers hover | Include `[data-read-only]` in its `:has()` list | local → SF-23 | Fixed (`c98e04dd`) |
| fields/F-13 | P2 | `input.css:53,101` | The soft field's edge gets fainter on hover | About #dd on #f7 at rest, #e2 on hover; outline fields strengthen (0.913 to 0.870) | One step above `edge-fields`; nine families | shared → SF-38 | Fixed (`5a8c5528`) |
| fields/F-14 | P2 | `NumberField.tsx:268`, `TimeField.tsx:326` | `form` is ignored by Number field and Time field | Input, Color field and OTP submitted; these two did not | Pass `form` to the hidden input | shared → SF-45 | Fixed (`5b5e8b1e`, `9ee3d858`) |
| fields/F-15 | P2 | `ColorField.tsx:74-75` | Color field swallows Enter and Escape | Enter does not submit; Escape arrives prevented with nothing edited | Claim the key only while a draft differs | local → SF-47 | Fixed (`ac9b1a04`) |
| fields/F-16 | P2 | `file-upload.css:46` | Disabled File upload dims twice | Opacity 0.5 and disabled ink (L 0.722) | The field shell's disabled recipe | local → SF-23 | Fixed (`c98e04dd`) |
| fields/F-17 | P2 | Slider, Switch | Show no error | `invalid` is exposed, nothing changes; Checkbox and Radio turn red | Error edge on the track and thumb | local | Fixed (`ead09373`): D-11 |
| fields/F-18 | P2 | `slider.css:140` against `:599-609` | Slider range has no track edge | Slider's rail has 1px at 7.5% ink; the range none, so the setting skips it | The same edge, or Slider's rail | shared → SF-38 | Fixed (`5a8c5528`) |
| fields/F-19 | P2 | `time-field.css:13` | Time field ignores the field width inside a Field | 304 where siblings are 256 | Its content width there | local | Fixed (`420b5aa1`) |
| fields/F-20 | P2 | `TimeField.tsx:89-91,265-268,311` | `locale` does not translate Time field | `ko-KR` still draws "AM" | `Intl` day period and a `labels` prop | local → SF-51 | Fixed (`b3691ae1`) |
| fields/F-21 | P2 | `Checkbox.tsx:101,119-121`, `Radio.tsx:161-169` | A choice's description is read twice | In the name and as the description | `aria-labelledby` the title, as Switch | shared → SF-34 | Fixed (`0fd4acad`) |
| fields/F-24 | P2 | OTP field | A half-typed code passes `required` | 2 of 6 characters submitted | A validity message until complete | local | Fixed (`420b5aa1`) |
| fields/F-22 | P3 | Slider sm, md | Draw the same thumb (16), rail (4) and text | Recorded in `slider.md:135` | Leave | local | Not a fault: the sizes differ by their row only; the owner leaves it (D-48) |
| fields/F-23 | P3 | `time-field.css:27` | In an empty Time field the colon is the darkest mark | Full ink beside placeholder dashes | Placeholder ink | local | Fixed (`420b5aa1`) |
| fields/F-25 | P3 | Number field | A long number is cut against its unit | "123,456,78px" at 144 wide | Fade or keep a gap | local → SF-26 | Fixed (`9bda81a6`) |
| fields/F-26 | P3 | Slider range, OTP, file row, Input group | Overflow in very narrow containers | Range overflows 144 by 44; six slots need 220 | Note the minimums in the specs | local | Fixed (`420b5aa1`, `ead09373`): each has a written minimum width |
| fields/F-27 | P3 | Editable text | Named "undefined: Title" with only `aria-label` | `label` is required in its types | Prefer the native attribute | local | Fixed (`413f2324`) |
| fields/F-28 | P3 | Gallery | Missing tiles | Soft at sm and lg, Slider track and bar sizes, Slider range sizes and disabled, Textarea resize, Field auto and inline, large choice cards, `activation="focus"` | Add them | local → SF-62 | Fixed (`e3d391b3`; Field auto and inline, Textarea resize horizontal and the large choice cards were still missing, added 2026-12-30 in `bb793250`, C7A-12) |

### Pickers

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| PK-1 | P1 | Select, open list, chosen option; `SC/select.css:45,63,70,77,84` | The check is an older, narrower drawing at a heavier line than Combobox, Custom select, Menu and List box. Confirmed in the render. | Path `M3 8L6.5 11.5L13.5 4.5` (10.5 x 7) at 1.125; the icon source is `M2 8L6 12L14 4` (12 x 8), drawn at 1.045 at type 13. `R/select-vs-combobox-check.png` (left Select) | Put the glyph's path in all five masks. The path is a plain defect; the line weight is the open owner note in `docs/specs/select.md` ("Open (owner)"), see pickers/OD-2. Add a test that the mask paths equal `glyphs.ts` | with I-01 → SF-55 | Merged into I-01. Fixed (`771a3a8d`, `dc8c49d5`) |
| PK-2 | P1 | Select, long value; `SC/select.css:33-36, 95-116` | A long option does not end in an ellipsis: the text runs under the chevron to the field's edge. The file's own comment and `select.md` (2026-09-28) promise the ellipsis; it was lost with `appearance: base-select` | 180 wide field, value of 67 characters: `R/select-long-a.png`, `R/fx-rest.png` (Custom select beside it truncates correctly) | Give the base-select its own `<button><selectedcontent>` in React with the ellipsis on it, or at least clip at the content box. Switching to `inline-block` does not fix it (tried) | local → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| PK-3 | P1 | Date picker and Date range picker, `RC/DatePicker.tsx:157`, `RC/DateRangePicker.tsx:141` | With an `aria-label` or a Field label, a screen reader hears only the label: the chosen date is not in the name, value or description | AX tree: button "Start date", value none, description none, visible text "October 4, 2026"; the range is "Trip" with "Oct 4 - 10, 2026". Custom select in the same Field exposes value "Option two"; Model picker puts the value in the name | Name the button by label and value (`aria-labelledby` of the label and the trigger's text), keeping the placeholder when empty; add an AX assertion | shared by both date pickers → SF-50 | Fixed (`bc3e3d3e`) |
| PK-4 | P1 | Date picker, typed date, `RC/DatePicker.tsx:133-141` | Typed text goes to `new Date(text)`, which reads English and US order only. In German, Spanish or Japanese the picker rejects its own text; in British English it silently stores another day | `locale="de"`, open, Enter with nothing changed: field turns invalid (`R/fx-de.png`). `en-GB` with numeric options, typed `4/10/2026`: stores 10 April, shown `10/04/2026`. Typed `5`: stores 1 May 2001 | Treat unchanged text as the current value; parse by the locale's part order from `formatToParts`; reject text without day, month and year | local → SF-50 | Fixed (`bc3e3d3e`) |
| PK-5 | P2 | Date picker, Date range picker, Calendar, `RC/Calendar.tsx:126` | With no `locale`, the field formats in the browser's language and the calendar below it in `en-US` | Code: pickers pass `undefined` to `Intl`, Calendar's default turns it into `en-US`. Not rendered under another browser language | One default for all three. Same pass: `firstDayOfWeek` is Sunday for `de` too (`R/fx-de.png` starts "So"); derive or document it | shared → SF-50 | Fixed (`bc3e3d3e`) |
| PK-6 | P1 | Custom select with no items, `RC/CustomSelect.tsx:527,535` | An empty list opens as a blank sliver. `emptyText` is drawn only in the panel (filter, loading) form | Popup 180 x 10, no text: `R/fx-list-empty-cs.png` | Draw the shared empty row in both forms | local → SF-32 | Fixed (`854482b4`) |
| PK-7 | P1 | Calendar, caption menus, `SC/calendar.css:95` and the options' weight | In the month and year lists every option is 500 and the chosen one is 400, so the chosen month reads as the weakest | Computed: July, August, October, November 500; September 400. `R/open/calendar-caption-menus-{light,dark}-def.png` | Popups must not inherit the trigger's weight: set the regular weight on the shared popup or on Menu's row | shared: any Custom select inside strong text → SF-32 | Fixed (`854482b4`) |
| PK-8 | P1 | Color picker, gamut fields, `SC/color-picker.css:201` | Units have no end inset: "%" touches the next field and the degree sign is cut by the field's edge | "%" ends at 485.19 where the next field starts at 485.19; the degree sign ends at 640.0, the field's own edge. `R/cp-gamut.png` | `padding-inline-end: 0` is for fields without a unit; a field with a unit takes the opacity field's 8 end inset | local | Fixed (`674f2111`) |
| PK-9 | P1 | Custom select, grid of swatches, `SC/custom-select.css:170` | Captions truncate in the shipped example | "Orange" shows "Oran..." at the defaults (43 needed, 42 given). At type 16, Orange, Yellow, Green, Indigo and Purple all truncate. `R/open/custom-select-layout-grid-swatches-light-{def,large}.png` | Make the column minimum follow the type size (in `em` or the type token) instead of a fixed 48 | local; the picture grid's 76 has the same form | Fixed (`413f2324`) |
| PK-10 | P1 | Calendar, `name` with `disabled`, `RC/Calendar.tsx:364-366` | A disabled calendar still submits its value | `FormData` gives `cal=2026-10-04`. Known gap C3 in `tests/behaviour/suites/forms.test.mjs`, still true | Pass `disabled` to the hidden inputs; turn the gap into a test | local → SF-45 | Fixed (`5b5e8b1e`, `9ee3d858`) |
| PK-11 | P2 | Color picker, RGB / HSL / OKLCH channel fields, `SC/color-picker.css:201-213` | Channels are as wide as their digits: numbers touch the divider and the columns move as a value changes | OKLCH fields 22.7 / 23.7 / 31.5 wide, input text ending 0 from the field's end; HSL 29 / 30 / 37 for 0 / 0 / 12. `R/cp-model-oklch.png`, `R/cp-model-hsl.png` | Reserve three digits (as opacity's 3.1ch) where they fit. The zero end inset copies Figma on purpose, so keep it only where width forces it | local | Fixed (`674f2111`) |
| PK-12 | P2 | Combobox, option description, `SC/combobox.css:36` | The description sits about 1 px above its label | Label box is cap-trimmed (568.1, 15.7 tall); description is an untrimmed 18 line at 567. `R/open/combobox-rich-light-def.png` | Give it the same cap trim as the label (Menu's row text) | shared with any second text in a Menu row → SF-17 | Fixed (`146e4649`, `0fef30a7`) |
| PK-13 | P2 | Combobox lg, chevron, `packages/styles/src/inset.css:304-307` | The chevron ends 12 from the edge; Custom select lg ends 11 (sm and md are 8 in all) | Measured 12 and 11 at height 38 | Round the action's free space the same way as `--_chevron-inset`. The specs say 12, written at type 14; correct them to the formula | shared inset rule → SF-18 | Fixed (`2742eb39`) |
| PK-14 | P2 | Combobox, long value at rest | The value is cut mid-letter with no ellipsis; Custom select, Tag and the date fields end in one | `R/fx-rest.png` | `text-overflow: ellipsis` on the unfocused input | shared: Input → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| PK-15 | P2 | Color picker, Grid view; Color swatch picker, palette, `SC/color-swatch-picker.css:74` | A light seam shows above the last row; cells are fractional | Cells alternate 20.72 / 20.73 square (228 / 11). `R/cp-view-grid.png` **Sweep:** in dark the seam is a black hairline | Whole-pixel rows, or let cells overlap by 1 under the next row | local | Fixed (`674f2111`) |
| PK-16 | P2 | Custom select, loading with no items yet, `RC/CustomSelect.tsx:528` | The empty listbox adds 8 of padding under "Loading", so the row sits high | Popup 48 tall: loading section 38, then an empty 8 list. Combobox's is even. `R/open/custom-select-state-loading-light-def.png` | No padding on an empty list | shared: Menu's list → SF-32 | Fixed (`854482b4`) |
| PK-17 | P3 | Date range presets, `SC/date-range-picker.css:17` | Rows touch; list rows elsewhere are 1 apart | Rows at 564 / 594 / 624, 30 tall (gap 0); lists step 31 | `gap: var(--area-ui-row-gap)` | local → SF-32 | Fixed (`854482b4`) |
| PK-18 | P1 | Color picker inside a Popover, `RC/ColorPicker.tsx:78` | Escape in the hex field never closes the popover, even with nothing typed: a keyboard user is held until focus moves | Focus on "Fill hex", two Escapes: popover still open both times | `preventDefault` only when a draft exists | local → SF-47 | Fixed (`ac9b1a04`) |
| PK-19 | P2 | List box typeahead, `RC/ListBox.tsx:205` | Pressing the same letter again does not go to the next option that starts with it. Menu (and so Model picker) has the same gap; Custom select is right | Known gap C2.1 in the list and menu suites, still failing as expected | One shared typeahead helper with Custom select's cycling | shared → SF-44 | Fixed (`356d67ea`) |
| PK-20 | P2 | Color picker, gamut form, `RC/ColorPicker.tsx:443` | Form reset does not restore the first color; the spectrum form does | `page` = 0.96, changed to 0.9598, after reset still 0.9598 | Use the shared `useFormReset` | local → SF-45 | Fixed (`5b5e8b1e`, `9ee3d858`) |
| PK-21 | P2 | Calendar, today ring at Surface 0 / Stroke 0 | Today has no mark at all; unchecked checkboxes in Filter bar's editor vanish the same way | `R/open/date-picker-default-light-noedge.png` (5 October), `R/open/filter-bar-behavior-edit-light-noedge.png` | A state mark should keep a floor when edges are off, or today gets a second cue (weight). `aria-current` is present | shared: state marks drawn by edge tokens | Fixed (`b8d3ba94`). What was listed as left is not a fault: today's ring is still 1 px at Stroke width 0 |
| PK-22 | P2 | Combobox, Tag picker, date pickers, Calendar | Fixed English words with no prop: "Create", "Remove", "added", "Clear", "Date", "Choose a date", "Presets", "Has events". Date pickers also cannot pass Calendar's `labels` | `RC/Combobox.tsx:266`, `RC/DatePicker.tsx:177-191`, `RC/DateRangePicker.tsx:163,182`, `RC/Calendar.tsx:276` | A `labels` prop, as Calendar's; pass it through | shared → SF-51 | Fixed (`b3691ae1`) |
| PK-23 | P3 | Stale notes: `SC/combobox.css:28-30`, `SC/custom-select.css` | Comments say the chosen row shows "the check alone"; plan B7.7 restored plate and check, and the code draws both | Read beside `RC/Combobox.tsx:274` | Correct the comments | local → SF-61 | Fixed (`70c3e752`) |
| PK-24 | P3 | Tiles | Uneven coverage between siblings. Combobox: no medium, success, warning or read-only, and font names where the example vocabulary asks for "Option one". Tag picker: no read-only. Date range: no invalid, soft or sizes. Color swatch picker: no disabled. Select, Custom select and Combobox "Loading" tiles look like a placeholder until opened | `def/*/{light,dark}.png` | Add the missing states; use the placeholder words (`docs/DESIGN_SYSTEM.md`, "Example copy") | shared: a tile checklist per field → SF-62 | Fixed (`e3d391b3`) |
| PK-25 | P3 | Tiles that show nothing: Color picker Preview and Views; "Selection, neutral" on Calendar and Alignment picker | New and original are the same color, so the preview is one plain block; neutral is already the default | `R/cp-preview.png`, `R/dk2.png` | Give the preview a different original; retire or replace the neutral tiles | local → SF-62 | Fixed (`e3d391b3`) |
| PK-26 | P2 | Color picker hex field, `RC/ColorPicker.tsx:77` | Enter that confirms an input-method composition also commits the color (rest of Q1, fixed elsewhere) | Composed `00FF00`, Enter with key code 229: the color became 100% / 100% green mid-composition | The shared `composing(event)` guard | local → SF-45 | Fixed (`5b5e8b1e`, `9ee3d858`) |
| PK-27 | P2 | Color picker, Views switch, type 16 | "Spectrum" truncates | Label needs 74, has 63 (`views`, `view-grid`) | Let the picker's width follow type, or shorten the word | local | Fixed (`674f2111`) |
| PK-28 | P2 | Color swatch picker, grid, `SC/color-swatch-picker.css:7` | A fixed column count overflows a narrow container | In 140 the grid's content is 176 | `repeat(auto-fill, ...)` capped at `columns`, with arrow keys reading the real count | local | Fixed (`674f2111`) |
| PK-29 | P3 | Color swatch picker, Alignment picker, Color picker reset, `RC/ColorSwatchPicker.tsx:69`, `RC/AlignmentPicker.tsx:56`, `RC/ColorPicker.tsx:205` | Three private reset listeners, which ignore a canceled reset, beside the shared hook | Code read | Use `useFormReset` | with K-03 → SF-45 | Merged into K-03. Fixed (`5b5e8b1e`, `9ee3d858`, `d55dbaf4`, `7295029c`, `e2f91ef1`, `46450c55`, `7f8d87c7`) |
| PK-30 | P3 | Model picker, `RC/ModelPicker.tsx` | No `open` / `defaultOpen` / `onOpenChange` and no `disabled` of its own; its siblings have them | Code read against `docs/GOVERNANCE.md` | Add with the next API pass | local | Fixed (`2004f1aa`, `912c8ac2`) |
| PK-31 | P2 | Filter bar editor, stacked checkboxes | The panel looks bottom-heavy | Each label is 24 tall with its 14 box at the top: 12 above the first box, 22 below the last. `R/open/filter-bar-behavior-edit-light-def.png` | Center a single-line choice in its 24 target | shared: Checkbox and Radio (forms batch owns it) → SF-34 | Fixed (`0fd4acad`) |

### Rows

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| R-01 | P1 | Setting row, any row whose label wraps · `packages/styles/src/components/setting-row.css:53` | The heading has a fixed height of one line, so a wrapped label prints over the description or the control. | Heading 18 tall, content 27–28 (type 13); 24 against 48 (type 16). `renders/rows/crops-overflow.png` (first). | `min-block-size` in place of `block-size`; the modified dot stays on the first line. | local → SF-26 | Fixed (`3b53bd88`) |
| R-02 | P1 | Setting row with a Button control · `packages/react/src/components/SettingRow.tsx:78` | The row's `aria-labelledby` replaces the Button's own name, so a button that shows "Action" is announced as the row's label only (WCAG 2.5.3). The prop's doc names Button as a supported control. | Accessibility tree: `button "A longer label…"`; markup `aria-labelledby="area-setting-…-label"` over the text "Action". `scratch-rows/ax.txt`. | For a control named by its content, reference the row's label and the control itself. No gallery tile shows a Button, add one. | local | Fixed (`0306f0a8`, `bae69198`) |
| R-03 | P1 | Nav (vertical), Table of contents, Tree view · `nav.css:362`, `tree-view.css:176` | The end fade is always on, so a name that fits but ends within 24 of its slot still fades and reads as cut. The comment at nav.css:354 says it does not. | Nav "Item one": slot 51.7, text 51.7, faded; Tree "File one": 46.4 and 46.4, faded. Seen in the Nav Disabled and Inactive tiles. `renders/rows/proposal-row-fade.png` (current, proposed ×2). | One shared rule that fades only when the text overflows. A `scroll(self inline)` timeline did this in the test: 24 on the cut name, 0 on the fitting ones. Needs a fallback where scroll timelines are missing. | shared → SF-27 | Fixed (`3b53bd88`) |
| R-04 | P1 | Tree view in any container that sizes to its content; 11 of 11 gallery tiles · `tree-view.css:69` | `content-visibility: auto` leaves off-screen rows out of the width, so the tree comes out narrower than its names. The gallery measures tiles off screen, so names fade to stubs or vanish. | Project files 148 wide, 218 with `content-visibility: visible`; Collapsed 68 and 159 (label 4 of 63). `renders/rows/tree-view-light.png`, `tree-view-dark.png`. | Turn containment off when the tree is short, or while `fit.ts` measures; and give the demos a real width. The windowing gain on long trees must stay. | shared (component and gallery fit) → SF-27 | Fixed (`3b53bd88`) |
| R-05 | P1 | Nav, Tree view, current or selected row in forced colors · `packages/styles/src/forced-colors.css:111-119` | The row opts out of forced colors and takes Highlight, but only its label takes HighlightText. Icon, count, status letter and row action keep theme inks on the Highlight. | Label rgb(255 255 255); icon and count oklch(0.502), status oklab(0.504 …), action oklch(0.277) on rgba(5 0 73 / 0.8). `renders/rows/forced-nav.png`, `forced-tree.png`. The tree row also paints Highlight twice (row and plate), with square corners behind the round plate. | Set `color: HighlightText` on every part of the selected row; paint the tree's plate only. | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| R-06 | P1 | Panel md, section heading actions · `panel.css:252`, `panel.css:398-400` | The heading's action does not take the action column's hang, so it stands inside the row actions under it. The comment at panel.css:257 says they share a column. | Icon to panel edge in the gallery tiles, md: bar 16, heading 21, row 13. sm: 13, 13, 13. `renders/rows/panel-light.png`, `proposal-panel-column.png`. | Give the heading's actions the same `--_action-hang`. The bar's own place is settled (B4.2, 2026-11-14). | local → SF-31 | Fixed (`d8b5fe26`, `12562bc1`) |
| R-07 | P1 | Pagination, pages layout in a narrow place · `pagination.css:45` | The list never wraps or shortens, so Next leaves the container. | 260 container: 125 over (type 13), 204 (type 16), 63 (type 12 Compact). `crops-overflow.png` (second). | Below the room it needs, drop to icon steps, then to the compact layout, with a container query. | local → SF-28 | Fixed (`860b8222`) |
| R-08 | P1 | Stepper, horizontal · `stepper.css` | Four short steps leave a 320 container; titles wrap a word a line and nothing falls back to vertical. | 34 over at type 13, 51 at 16, 87 at 16 Comfortable. `crops-overflow.png` (fourth), `fix-t16w.png`. The spec lists long horizontal titles as not verified. | Fall back to the vertical layout below a minimum step width, or hide the titles of steps that are not current. | local → SF-28 | Fixed (`860b8222`) |
| R-09 | P1 | Nav group heading, long · `nav.css:97`, `nav.css:116` | The heading has a fixed row height but its text wraps, so it runs into the row below. | 34 in 30 (type 13), 55 in 36 (16), 57 in 40 (16 Comfortable). `fix-t16w.png`, `nav-long-label.png`. | One line with the row fade (R-03), or `min-block-size` if it should wrap. Panel's heading wraps and grows: pick one rule for both. | shared with Panel → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| R-10 | P2 | Tabs, marker, last tab focused · `tabs.css` | The ring reaches 8 past the tab, and the scrolling list cuts it when the tabs fill the list. Only the start side has room. Focus also makes a list that fits scroll. | List 134 wide, 142 scroll width while focused. `renders/rows/crops-tabs-end.png`. | The start side's room on the end side too. | local | Fixed (`25a34437`) |
| R-11 | P2 | Tabs, plate, pressed · `tabs.css:242` and `:248` | The hover rule is more specific than the press rule, so a pressed tab never takes its pressed fill. | Forced hover and active: oklch(0.964), the hover fill. Nav, Pagination and Tree press at 0.913. | Match the press rule's specificity to the hover rule's. | local → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| R-12 | P2 | Nav separator in a horizontal nav · `Nav.tsx:232` | A vertical line is exposed as a horizontal separator. | Accessibility tree: `separator orientation=horizontal`. | Set `aria-orientation="vertical"` from the nav's orientation. | local | Fixed (`757f2112`) |
| R-13 | P2 | Breadcrumb `nowrap` with a long ancestor | Ancestors never shrink, so the current page is pushed out completely. | 200 wide, ancestor 208 wide: the current page is not visible. `crops-overflow.png` (third). | See rows/D-1. | local → SF-28 | Fixed (`860b8222`) |
| R-14 | P2 | Tree view, checkbox mode · `tree-view.css`, `.area-tree-view__check` | The tree draws its own check instead of Checkbox's, and the sizes differ. Confirms the other auditor's note. | 16 against 14 at type 13, both densities; equal (20) at type 16. Unchecked fill: none against white. `renders/rows/proposal-tree-check.png`. | Read Checkbox's size, fill and glyph tokens. | with I-02 → SF-55 | Merged into I-02. Fixed (`0112016b`, `569ca899`): D-34 |
| R-15 | P2 | Description list, justified surface, "Show more" | The control starts further in than the terms above it. | Chevron 40 and term 36 (type 13); 44 and 36 (16); equal at Compact. | Start from the surface's own inset. | local | Fixed (`01e98fef`) |
| R-16 | P2 | Panel resize edge · `Panel.tsx:104` | Double-click resets the width but Enter does not, while Splitter does both. The Splitter spec lists the two keyboards as matching. | Panel at 260 (the end): Enter leaves 260. Splitter at 269: Enter gives 120. | Handle Enter as the double-click. | shared | Fixed (`2a11ac51`) |
| R-16b | P2 | Scroll area · `ScrollArea.tsx:136` (open item C5.5, still true) | A viewport with nothing to scroll is still a Tab stop, with no role or name. | "Short": 40 content in 40, reached by Tab. | Be a Tab stop only when it overflows. | shared (every list inside one) → SF-49 | Fixed (`1617edaa`) |
| R-17 | P2 | Token row, Shortcut list, in RTL | Codes and key combinations are reordered. | `#FFFFFF` reads `FFFFFF#`; ⌘K reads K⌘. `renders/rows/fix-rtl.png`. | `direction: ltr` with `unicode-bidi: isolate` on token values and Kbd groups. Belongs to Code and Kbd. | shared → SF-25 | Fixed (`977d4882`) |
| R-18 | P2 | Token row, swatch near the plate's color · `token.css:37` | The swatch's edge is too faint to show it. | Edge 5% of the ink. Tiles neutral/25 and neutral/50 in light and neutral/850 in dark show no swatch. `token-row-light.png`, `token-row-dark.png`. | A slightly stronger inner edge, set with the Color auditor (Code's swatch). | shared | Fixed 2026-12-28 (P3-18, `0695e464`): 20% of the ink, 24% in dark |
| R-19 | P2 | Heading level prop | One idea, four spellings, and one family with none. | `headingLevel` (Accordion, Panel section, Settings group), `level` (Section heading), `titleLevel` (Panel), `titleAs` (Shortcut list, Page header); Reference list fixes level 3 (`ReferenceList.tsx:34`). | One name with aliases. See rows/D-2. | with K-02 → SF-60 | Merged into K-02. Fixed (`f2eeba5b`, `8d25cfce`, `f4b46cf9`, `85236649`, `2a11ac51`, `3996224a`) |
| R-20 | P2 | `onOpenChange` · `Accordion.tsx:29`, `Step.tsx:18`, `Panel.tsx:169`, `Nav.tsx:112` | It passes only `open`; GOVERNANCE section 4 asks for `(open, event)`. Tree view's differing name is a recorded deviation. | Source lines. | Add the event as a second argument (not breaking). | with K-10 → SF-60 | Merged into K-10. Fixed (`757f2112`, `2eff32c4`, `67de5bc2`, `2a11ac51`, `ddd5b4f2`, `72e70f9b`, `569ca899`, `fb1ecf30`, `63af3c54`, `29c63155`) |
| R-21 | P3 | Stale comments | Page header's `size` doc says sm title-xs, md title-sm, lg title-md, but the CSS default is title-lg (`PageHeader.tsx:28`, `page-header.css:18`). Section heading says the lede is 8 under the title (`SectionHeading.tsx:17`); the CSS works out a wider gap. Panel's `bareBar` and `bareFooter` are not marked deprecated. | Source lines. | Correct the comments. | local → SF-61 | Fixed (`70c3e752`) |
| R-22 | P3 | Gallery gaps | No tile for Nav trough, Titlebar sm, Tabs md by name, Tabs plate lg or vertical plate, or Tree checkbox sm. Two Nav tiles are both shown as "Default". Pagination's Medium and Icon steps tiles look the same. | Tile list from the capture. | Add or rename tiles. | local → SF-62 | Fixed (`4781b39c`, `b306bc8c`) |
| R-23 | P3 | Tabs, vertical | The first tab's baseline and the panel's first line do not meet. | 0.6 off at type 13, 1.3 at 16. | Put the panel's first line on the tab's line. | local | Fixed (`25a34437`) |
| R-24 | P3 | Breadcrumb link | The hover plate is wider than the area that takes the click. | Plate 6 past the text each side; a point 4 past misses the link. | Let the target cover the plate. | local | Fixed (`01e98fef`) |
| R-25 | P3 | Accordion, closed items · `Accordion.tsx:90` | A closed item is still listed as a named region. | Closed regions appear in the accessibility tree; the content is `until-found`. | Set the role only while open. | local | Fixed (`2eff32c4`) |
| R-26 | P3 | Separator, inset tile | "Item one" wraps to two lines in its own tile. | `separator-light.png`. | Give the demo a width. | local → SF-62 | Fixed (`4781b39c`) |

### Floating surfaces

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| floating/F-01 | P0 | `Dialog.tsx:149`, `Drawer.tsx:176`; ConfirmDialog and any nested dialog | Closing a nested dialog also closes its parent | Two open, one Escape, 0 open; the inner Cancel does the same; also inside a Drawer. Typed content can be lost **Verified:** all ten cases (inner Dialog and ConfirmDialog, inside a Dialog and a Drawer) end with none open, however the inner one is closed. Mounted alone: no app tile nests dialogs. Dialogs rendered as siblings were not tested | Act only when `event.target === event.currentTarget`, in `modal.ts`; add a nested test. `CommandPalette.tsx:323` has the same shape, not reproduced | shared → SF-02 | Fixed (`3a49e426`, `bb62da5f`) |
| floating/F-02 | P1 | `inset.css:122-123` | A danger row's icon is never red | (0,3,0) beats (0,2,0); same in the app's Menu tile, both themes **Verified:** also in the app tile `menu/icons`; the tile `menu/danger` has no icon and does not show it | See X-04 | with X-04 → SF-21 | Merged into X-04. Fixed (`2742eb39`) |
| floating/F-03 | P1 | `overlay.ts:248` | In RTL a submenu opens off its row | LTR first row 265, RTL 224: 41 too high | Mirror `align` only when the side is top or bottom | shared → SF-25 | Fixed (`977d4882`) |
| floating/F-04 | P1 | `menu.css`, `overlay.css:71` | A long label makes a menu wider than the window | 1278 in a 1200 viewport; the truncation never starts | Cap at the viewport less 8 each side | shared → SF-29 | Fixed (`c2504515`) |
| floating/F-05 | P1 | `overlay.css:71` | A tall popover runs off the screen with no way to scroll | 62 to 1182 in an 800 viewport; OK at 1144-1170 | The menus' height cap; the body scrolls. Hover card shares it | shared → SF-29 | Fixed (`c2504515`) |
| floating/F-06 | P1 | `popover.css:30` | Popover and hover card are cut off at 320 wide | 8 to 328; WCAG 1.4.10's width | Cap at `100vw` less 16 | shared → SF-29 | Fixed (`c2504515`) |
| floating/F-07 | P1 | `ConfirmDialog.tsx:71-79` | Escape cancels a confirm dialog whose action is already running | Log: `cancel`, closed, then closed again when it resolves | Ignore the native cancel while busy; report a close once | local → SF-02 | Fixed (`3a49e426`, `bb62da5f`) |
| floating/F-08 | P1 | `popover.css:67-70`; `tooltip.css:61` | The popover arrow points at nothing near a screen edge | Up to 153 from the trigger's center; C5.2 still open. Tooltip not measured | The position engine writes the anchor's center; clamp clear of the corner | shared → SF-43 | Fixed (`00a90d2c`) |
| floating/F-09 | P2 | `Menu.tsx:141` | ArrowUp on a just-opened context menu lands on the second-to-last row | Focus on Show, not More | `index <= 0` goes to the last row | shared → SF-44 | Fixed (`356d67ea`) |
| floating/F-10 | P2 | `Menu.tsx:150` | Typing two letters skips a match in hosted menus | "sh": context menu Show, anchored menu Share | One typeahead helper | shared → SF-44 | Fixed (`356d67ea`) |
| floating/F-11 | P2 | `Overlays.tsx:92` | A popover with a header close focuses Close, not its field | By pointer and by keyboard; Dialog and Drawer focus the field | `focusInitial` for both; correct the spec | shared → SF-44 | Fixed (`356d67ea`) |
| floating/F-12 | P2 | `command-palette.css:193` | The palette's footer hints are clipped at narrow widths | 320 wide, type 16: 327 in 286 | Wrap, or drop the last hint | local | Fixed (`9f8f5d4d`) |
| floating/F-13 | P2 | `popover.css:92-118`, Dialog, Drawer | At type 16, close buttons crowd the top edge | Top / side: Popover 0 / 4, Dialog and Drawer 2 / 6; at 13, 4 / 7 and 6 / 9 | A floor of 4 on both insets | shared → SF-29 | Fixed (`c2504515`) |
| floating/F-14 | P2 | `toast.css`, `Toaster.tsx` | Many toasts run off the top | 20 in 800: first at -88, no scroll | Scroll the region past the viewport's height | local | Fixed (`fe781c70`) |
| floating/F-15 | P2 | `ComposerMenu.tsx:76-80` | Composer menu rows touch | Gaps 0; Menu's is 1 | The group as a column with `ui-row-gap` | local → SF-32 | Fixed (`854482b4`) |
| floating/F-16 | P2 | `overlay.ts`, `useAnchoredPosition` | An open menu follows its trigger off screen | Scrolled 500: trigger -200, menu -166, still open with focus (I4, I19) | See M-12 | with M-12 → SF-43 | Merged into M-12. Fixed (`00a90d2c`) |
| floating/F-17 | P2 | `ConfirmDialog.tsx:47-49` | ConfirmDialog drops native props | No rest spread; read from source | Pass the rest to Dialog | local → SF-54 | Fixed (`120b4a7d`) |
| floating/F-18 | P2 | `Toggletip.tsx` | A controlled Toggletip shows its note but says collapsed | `aria-expanded="false"` with `open` | Take it from the open state | local | Fixed (`120b4a7d`) |
| floating/F-19 | P2 | `Overlays.tsx` | Some handlers on Tooltip are dropped silently | `onPointerEnter` never fired; Popover and HoverCard same order in source | Compose the handlers | shared → SF-54 | Fixed (`120b4a7d`) |
| floating/F-20 | P2 | `pages.mjs:1530`; confirm-dialog, overlay, tooltip, context-menu specs; `Toggletip.tsx:27` | Docs contradict the build | The scrim does not cancel; the delay is 300, not 500; `open` / `defaultOpen` exist | Edit in place | shared → SF-61 | Fixed (`d5e1c49a`) |
| floating/F-21 | P3 | `Drawer.tsx:23` | Comment says `size` sets the height from the bottom | Bottom sm and md both take their content's height | Correct it | local → SF-61 | Fixed (`d5e1c49a`) |
| floating/F-22 | P3 | `command-palette.css:21,50`, `context-menu.css:20` | `100vh` where Dialog uses `100dvh` | No mobile browser tested | `dvh` everywhere | shared → SF-29 | Fixed (`c2504515`) |
| floating/F-23 | P3 | Composer menu | `emptyLabel` and `onPick` where the shared words are `emptyText` and `onSelect` | GOVERNANCE.md § 4 | Owner decision | local → SF-60 | Fixed (`97359827`) |
| floating/F-24 | P3 | Command palette, Composer menu | Empty words differ | "No results", "No matches" | Choose one in WRITING.md | shared → SF-61 | Fixed (`97359827`) |
| floating/F-25 | P3 | Kbd in a menu, RTL | A shortcut reads "C ⌘" | `Kbd` sets no direction | See R-17 | with R-17 → SF-25 | Merged into R-17. Fixed (`977d4882`) |

### Status

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| ST-01 | P0 | `alert.css:101,131,186`, `reset.css:51` | The link in an Alert shows no focus ring | `outline-style: none` in single-line and multiline; 2px in the banner **Verified:** the app's single-line tile and the single-line and multiline forms mounted alone; the banner keeps its ring. `.area-alert__content` clips, so the ring must sit inside **Sweep:** 0 pixels change, both themes | Move the ring rule to `.area-alert__link a:focus-visible`, inset where the content clips; add to the focus suite | local → SF-03 | Fixed (`2fdd22e2`) |
| ST-02 | P1 | `kbd.css:95-109` | A shortcut inside a colored solid Button is under 4.5:1 | Info 3.79, success 3.77, danger 4.16, discovery 3.72; neutral 9.19 **Sweep:** 3.77, also on blue and green Buttons on Accent | Deepen the plate, as Code: 5.78-5.92 at 12%; keep neutral | shared → SF-09 | Fixed (`a5155dbd`): D-05 |
| ST-03 | P1 | `presence.css:27`, `indicator.css` | Amber status marks are too faint in light | Away 2.08:1, warning dot 2.08, caution dot 1.74; 3:1 needed **Sweep:** Away falls to 1.55 at Page 90 flat; the other presences fall to 2.29-2.36 in dark at Page 24, Layers 100 | Read `fg-<tone>-mark`: 3.72; keep solids for counts | shared → SF-08 | Not a fault: kept by the owner (D-06); a recorded exception |
| ST-04 | P1 | `indicator.css:114` | Notification counts are blank in forced colors | Every pill is an empty box; emulated in Chromium **Sweep:** every count, light and dark | `forced-color-adjust: none` on the count | local → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| ST-05 | P1 | `alert.css:217-220`, `inset.css:441-444` | Actions in a multiline Alert sit twice as far down as in a Toast | 16 against 8; 96 tall, would be 88 | Clear the inherited row gap or the margin | shared → SF-37 | Fixed (`17164f35`) |
| ST-06 | P1 | `badge.css:179,205,207-212` | Colored text in plain and outline Badges fails off white | On #f7 4.30-4.43, #f3 4.15-4.28, #ee 3.97-4.09; dots 2.80-2.86 on #f7 | See C-02 | with C-02 → SF-04 | Merged into C-02. Fixed (`51ec3d16`) |
| ST-07 | P1 | `Avatar.tsx:109` | A large overflow number is cut in AvatarGroup, and reads wrong at xs | 127 more reads "+12" in the 18 disc | Cap through `formatCount`; the full number stays in the name | local | Fixed (`89be8353`) |
| ST-08 | P2 | `count.css:57`, `tag.css:35` | Marks do not share a line in running text | Badge y 0.00, Kbd 0.02, Count and Tag 0.56; the line grows to 18.56 | `baseline` in the one mark recipe | shared → SF-33 | Fixed (`52c23b2b`, `14069440`, `e94a5709`) |
| ST-09 | P2 | `token.css`, `code.css:44` | A code chip with a swatch is taller and pushes lines apart | 21.38 against 17.19 in an 18 line | `min-block-size: 0`, size to the line | local | Fixed (`f5fbfdb8`) |
| ST-10 | P2 | `meter.css:98`, Code swatch, Skeleton; also Color swatch | Color keys and placeholders vanish in forced colors | Legend swatches, code swatch and skeletons draw nothing | `forced-color-adjust: none` and a CanvasText edge; an outline on Skeleton | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| ST-11 | P2 | `badge.css:287`; Kbd sm | Badge edges collide with the text in forced colors | Plain has no padding; at sm the text backing covers the edges | No edge on plain; system colors on sm | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| ST-12 | P2 | `alert.css:249-250` | Pressing the close button of a colored Alert shows nothing | Hover and press both 12%; Tag and Badge go to 20% | 20% for press; update alert.md | local → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| ST-13 | P2 | `turn-notice.css:15,57` | Long turn notices align differently, and an error sits on a half pixel | Stopped: action at y 23; error y 0; text 4.61 against 4.00 | First-line alignment for every status, rule at half a line | local | Fixed (`6ffd355c`) |
| ST-14 | P2 | `empty-state.css` | A long unbroken name overflows an Empty state | In 160 wide it spills on both sides | `overflow-wrap: anywhere` | local → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| ST-15 | P3 | `alert.css:299-307` | Colored Alert edges ignore Edge contrast | Info 1.40 and danger 1.41 at 0, 4 and 8; neutral 1.07 / 1.31 / 1.59 | Scale the tone borders, or say they stay | shared | Fixed (`171897c6`): D-08 |
| ST-16 | P2 | `Presence.tsx`, `outside.busy` | "Busy, out of office" draws a question mark | The same mark as Unknown | The out-of-office arrow in the danger ink | local | Fixed (`89be8353`) |
| ST-17 | P2 | `Progress.tsx:23` | Progress with `max={0}` draws a full bar | 0 / 0 is NaN; Meter and Spinner guard it | One safe ratio helper | shared → SF-52 | Fixed (`11f51426`) |
| ST-18 | P2 | `Timestamp.tsx` | Timestamp words are wrong at the edges | Seven days ago gives today's weekday; future dates too; Today and Yesterday stay English | `days < 7` and `>= 0`; `Intl.RelativeTimeFormat` | local → SF-51 | Fixed (`b3691ae1`) |
| ST-19 | P2 | `Avatar.tsx:91-109`, `BadgeGroup.tsx` | The two groups size their overflow item in different ways | sm avatars get a 30 disc beside 26 | Read the first child's size | shared | Fixed (`89be8353`) |
| ST-20 | P2 | `documentation/status.mjs:122,185,192,230,232` | Documentation contradicts the code | Tag sizes, Alert title ink, Indicator `hidden` | Correct five lines; check sizes against the manifest | local → SF-61 | Fixed (`d5e1c49a`) |
| ST-21 | P2 | alert, badge, count, progress, kbd, empty-state, timestamp, indicator specs | Specs still list old values as current | For example alert.md:80 corner 12 (now 10); indicator.md:219 500 (now 400) | Edit in place; print sizes from the capture | shared → SF-61 | Fixed (`d5e1c49a`) |
| ST-22 | P2 | `badge.css:39,221` | A long Badge leaves its container; a long Tag does not | 439 wide in 120 | `max-inline-size: 100%` by default | shared → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| ST-23 | P2 | `Badge.tsx`, badge.md, `badge.css:283` | Badge comments and spec disagree with its look | Icon ink; plain is 500, the table says 400 | Correct the text | local → SF-61 | Fixed (`d5e1c49a`) |
| ST-24 | P2 | Count soft, Kbd, Badge soft neutral on `bg-component-active` | Quiet gray marks drop just under 4.5:1 on a selected row | 4.48 on #ee; 4.65 on #f3 | Settle with C-02 and C-03 | shared → SF-04 | Fixed (`51ec3d16`) |
| ST-25 | P3 | Count, Indicator, BadgeGroup, AvatarGroup | Plus signs flip in RTL | "99+" shows as "+99" | Isolate the number left to right | shared → SF-25 | Fixed (`977d4882`) |
| ST-26 | P3 | Badge with `avatar`, sm and md | An initial fills its disc | 11px letter in a 10 or 14 disc | Scale the letter, or images only at sm | local | Fixed (`d66bcb29`): 7 / 9.8 / 11 at sm / md / lg; whether sm should have a letter is RV-09 |
| ST-27 | P3 | Meter segments | A shortened legend label has no full text, and shares can mislead | 1 of 1,234,568 shows 0% | A `title`; "<1%" | local | Fixed (`327733f1`) |
| ST-28 | P3 | `Presence.tsx` | Props have no descriptions | `status`, `size`, `outOfOffice` | Add three lines | local → SF-61 | Fixed (`89be8353`) |

### Data

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| DA-01 | P1 | `board.css:137-138`, tile `board/colors` | The add row of a colored column gives no hover or press | Real mouse: nine hues stay transparent. With the fix hover is 1.06-1.15:1 light, 1.41-1.46 dark; words 4.52 or more. `board.md:215` is wrong **Verified:** see K-01 | See K-01; correct the spec line | with K-01 → SF-16 | Merged into K-01. Fixed (`c1c8df77`) |
| DA-02 | P1 | `table.css:116` against `:125` | An interactive row never shows a press under a mouse | Hover and press both .964 light, .24 dark; forced press .913 | Give the press rule the same weight; with DA-20; a real-press test | local → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| DA-03 | P1 | `choice.css:77`, `table.css:175` | Selection checkboxes sit above their row's words | −2.5 at sm, md, lg; −2 at type 12; −1.5 at 16. Tried: +0.5, heights unchanged | A flex box one `--_cell-line` tall; see X-02 | with X-02 → SF-19 | Merged into X-02. Fixed (`2d5e5614`, `77b5199c`, `4bbba502`) |
| DA-04 | P1 | `Chart.tsx:453-454`, `Table.tsx:212-228` | Every chart adds an invisible Tab stop | All six fixture charts: `tabIndex 0`, client width 0 (WCAG 2.4.7) **Sweep:** by real Tab, both themes; 12 chart tiles | A plain `<table>` for the hidden copy, or no region at zero width; a Tab-order test | shared → SF-49 | Fixed (`1617edaa`) |
| DA-05 | P1 | `Chart.tsx`, `chart.css` | Axis labels land on the plot or outside it in RTL | `text-anchor` follows direction; `-500,000` reads `500,000-` | `direction: ltr` on the plot's `svg` (tried) | local → SF-25 | Fixed (`977d4882`) |
| DA-06 | P1 | `code-block.css`, `code.css` | Source text is reordered in RTL | `;const x = 1`, `accent--` | `direction: ltr` and `isolate`, on the whole component | shared → SF-25 | Fixed (`977d4882`) |
| DA-07 | P1 | `code-block.css`, floating actions; tile `code-block/flush` | The copy button sits on top of the code | Action 910-936, first line 708-997 | The block's fill behind the action; edge is an owner decision | local | Fixed (`7fcd2bc4`): D-43 |
| DA-08 | P1 | `.area-code-block__title` | A long filename runs under the language and the copy button | 423 in a 206 box | Truncate in its own box; not trialed successfully | local → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| DA-09 | P1 | `code-block.css` gutter | A wrapped line's number and diff mark float in the middle | 27 down a 54 tall line | `align-items: flex-start` (tried) | local | Fixed (`7fcd2bc4`): D-43 |
| DA-10 | P1 | Ghost Button in a selected Table row | Unreadable in forced colors | `oklch(.277 0 0)` on Highlight; extent not checked | HighlightText inside a selected row, or system button colors | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| DA-11 | P1 | `board.css` | Cards and columns lose every edge in forced colors | No `forced-colors` rule; Card and Surface keep theirs | A system-color border on both | local → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| DA-12 | P1 | `mention.css:51-58`, `Mention.tsx:45` | A disabled mention looks and hovers like a live one | Plate 6% to 10.6%; `disabled` with `href` is ignored | Exclude `:disabled`; disabled ink; say a link cannot be disabled | local → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| DA-13 | P1 | `Card.tsx:24`, `CodeBlock.tsx:11` | Card and Code block ship the whole manifest | Card 49,253 B, 97% manifest; Code block 79,253, 47,799 of it | See K-06 | with K-06 → SF-53 | Merged into K-06. Fixed (`1a4f3131`) |
| DA-14 | P1 | Card tiles; `card.css:122`, `canvas.css:282-295` | Several tiles draw the card far narrower than its demo asks | Asked 300, drawn 127-158; feature 600, drawn 426. Cause likely, not proven | A definite width on the tile's stage | shared → SF-62 | Fixed (`2da90d41`) |
| DA-15 | P1 | `chart.css` legend items | Wrapped legend toggles are too small and too close | 14 tall, 18 apart; WCAG 2.5.8 asks 24 | The hit-target helper and a row gap | local → SF-01 | Fixed (`b69a66c3`) |
| DA-16 | P2 | Mention link or button | Shows no press | Hover and press both 10.6% **Sweep:** neutral soft Badge as a link or button does the same (C-09) | A press step for the soft plate | local → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| DA-17 | P2 | `table.css`, sortable numeric heading | Does not line up with its numbers | 667 against 689: the arrow's box holds 22 | Arrow before the label in end-aligned columns | local | Fixed (`4bbba502`): D-44, D-21 |
| DA-18 | P2 | Table sortable headings | Heavier and darker than plain ones | 500 and .446 against 400 and .502 | Take the heading's weight and ink | local | Fixed (`4bbba502`): D-44, D-21 |
| DA-19 | P2 | `table.css:141`, sm Button in a body cell | Sits 3.5 below the row's text | 73.5 against 77; the row is 44 | The heading's overhang; back to 38. See X-02 | with X-02 → SF-19 | Merged into X-02. Fixed (`2d5e5614`, `77b5199c`, `4bbba502`) |
| DA-20 | P2 | `table.css` | Hovering or pressing a control in a row also reacts as the row | Press half hidden today by DA-02 | Exclude nested controls, as Board | local → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| DA-21 | P2 | Table group heading | A long one neither wraps nor truncates | 535 wide in a 326 table | Wrap or truncate | local → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| DA-22 | P2 | Table wrapper | A scrolling table named by its `<caption>` is an unnamed focus stop | `role="region"`, no name | Name it from the caption's id | local → SF-49 | Fixed (`1617edaa`) |
| DA-23 | P2 | Chart legend | Small faults | A wrapped label is centered; no hover; pressing the last series does nothing, silently | `text-align: start`, a hover, mark it unavailable | local | Fixed (`87ee73da`) |
| DA-24 | P2 | `Chart.tsx:443,449` | Data-table rows have no row headers | The x value is a plain `cell` | `th scope="row"` | local | Fixed (`4bbba502`, `87ee73da`, `4031da6b`, `865abf66`) |
| DA-25 | P2 | `CodeBlock.tsx:248` | The code region is a named element with no role | A Tab stop even when nothing scrolls | `role="region"`, a stop only while it overflows | shared → SF-49 | Fixed (`1617edaa`) |
| DA-26 | P2 | Code block collapse | Gaps in the API | Fixed English; no controlled form; `defaultCollapsed` alone cannot be opened (56 tall, 0 toggles) | Labels, a controlled pair, a guard | local → SF-51 | Fixed (`b3691ae1`, `e3491aad`, `cc4341e2`): D-53 as revised |
| DA-27 | P2 | Mention, Citation | Parts swap sides in RTL | One plate breaks apart; "+2" reads "2+" | `isolate` on the mention and on the count | local → SF-25 | Fixed (`977d4882`) |
| DA-28 | P2 | Figure caption | An unbroken word overflows | 176 past a 168 figure | `overflow-wrap: anywhere` | local → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| DA-29 | P2 | Code swatch | Disappears in forced colors and leaves a gap | `renders/data/fc-code.png` | See ST-10 | with ST-10 → SF-24 | Merged into ST-10. Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| DA-30 | P2 | `card.css:514-517` | Pressing a Button inside a linked card shrinks the whole card | Scale 0.985 | Board's exclusion | local → SF-22 | Fixed (`85236649`) |
| DA-31 | P2 | Timeline, Card, Code block, Chart specs and docs; Table and Board tiles | Records and examples no longer match | Card corners "12, 16, 24" measure 8, 10, 12; Code block size is 11 on 16; Table Loading tile cuts a column | Edit in place, fix the tiles | local → SF-61 | Fixed (`87014064`, `357bd88e`, `070ad542`, `9f2276a6`) |
| DA-32 | P3 | Board cards, CardList, CardCarousel | Lists without markers have no `role="list"` | Known Safari behavior, not tested here | Add it, as Timeline | local | Fixed (`85236649`, `87014064`) |
| DA-33 | P3 | Table, Chart | Hard-coded English and number format | "sorted ascending"; `en-US` default; from source | Labels and the locale | local → SF-51 | Fixed (`b3691ae1`) |
| DA-34 | P3 | Code block linked line numbers | 8 × 18 with no space between | Not Tab stops, by the docs | None proposed | local | Fixed (`86d43403`): 24 across; as tall as its line, a written exception |
| DA-35 | P3 | Timeline, TimelineItem, Surface | No `/* @__PURE__ */` mark | No size effect measured | Add it | local → SF-53 | Fixed (`1a4f3131`) |
| data/note-1 | P3 | Chart, kind number | A long number does not shrink | Coverage table only; no ID in the source file | None proposed | local | Fixed (`e50269d3`): it wraps inside its chart |

### Chat and design cards

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| CD-1 | P1 | `plan.css:121,174` | Plan: every mark is broken in RTL | Tick, cross and pie leave their ring; done looks like pending. `calendar.css:154` has the same pair | Physical `left: 50%` or grid centering (tried); an RTL assertion | local → SF-25 | Fixed (`977d4882`) |
| CD-2 | P1 | `edit-summary.css:117,134-149` | The row's focus ring is cut by its own actions | The plate covers the right third | Ring above the plate, or inset the plate by the focus width | local | Fixed (`ddd5b4f2`) |
| CD-3 | P1 | `attachment.css:14,31` | File and quote cards overflow at type 15 and 16 | Badge bottom against card bottom: -8 at 13, -4 at 14, +2 at 15, +8 at 16 | Height follows type (80 at 16) | local | Fixed (`e12f231d`, `a036ba69`) |
| CD-4 | P1 | `VideoPlayer.tsx:268-272` | Focus is lost on the first play | `activeElement` becomes `body`; the player's keys stop | Move focus to Play / Pause or the player root | local → SF-48 | Fixed (`1617edaa`) |
| CD-24 | P1 | `design-card.css:396` | Green status word fails contrast in light | 2.99:1 at 12px, painted; confirms color | See C-01 | with C-01 | Merged into C-01. Fixed (`58fab92f`): D-01 |
| CD-5 | P2 | Queue, PromptSuggestions, Attachment, EditSummary | Removing a row drops focus to the page | Four controls ended at `body`; TagPicker already moves to the neighbor. Auditor: close to P1 | One helper from TagPicker's rule; Composer supplies Attachment's list | shared → SF-48 | Fixed (`1617edaa`) |
| CD-6 | P2 | Edit summary, Queue, Message | Button words sit 0.6px below the row's words | 1149 / 1149.61; 377 / 377.61; 1064.36 / 1064.97 | See T-03 | with T-03 → SF-17 | Merged into T-03. Fixed (`146e4649`, `0fef30a7`) |
| CD-7 | P2 | `progress.css`, `.area-progress__bar`; Plan segmented | Value 0 draws a sliver | 0.50px at 62.5 wide; 0 at 84.00 | Round away from zero, or hide at 0 | shared → SF-52 | Fixed (`11f51426`) |
| CD-8 | P2 | Plan plain, Edit summary plain | Title and rows are on two columns | 411 against 408; 765 against 768 | One inset for head and rows | shared → SF-37 | Fixed (`17164f35`) |
| CD-9 | P2 | Checkbox (`choice.css:785`), Tree view, Plan (`plan.css:75`) | Three ticks and two boxes | Boxes 14, 16, 12 ring; ticks 6 × 5, 6 × 4, 5 × 4; lines 1.5, 1.0625, 1.25 | See I-02 | with I-02 → SF-55 | Merged into I-02. Fixed (`0112016b`, `569ca899`): D-34 |
| CD-11 | P2 | Queue sending; Message | Text of a sending row is 4.06:1 in light | `opacity-pending` 0.6; dark 6.47 **Sweep:** 3.64 at Page 90 | Raise the light value, or `fg-muted` | shared → SF-11 | Fixed (`18194299`) |
| CD-13 | P2 | Composer `mode` | A long plain Button runs under the send button | At 200 wide; shipped pickers are clean to 240 | Let any Button in the leading group shrink | local → SF-26 | Fixed (`3b53bd88`, `31b4bc7f`) |
| CD-14 | P2 | Message prose | Bare links take the browser's blue | rgb(0,0,238) light, rgb(158,158,255) dark; quotes have no paint | Link's inline paint | local | Fixed (`bd54f872`, `176a31e1`) |
| CD-15 | P2 | `.area-approval__option` | Answers have no edge in forced colors | Bare text beside a bordered Cancel | A `ButtonBorder` edge | local → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| CD-16 | P2 | Prompt suggestions, Plan, Edit summary, Video player, Box model; Design card, Asset card, Folder, File page, File image, File tile | Shipped variants without a tile | GOVERNANCE.md:66,267: one per variant and size | Add tiles | shared → SF-62 | Fixed (`118f6a91`) |
| CD-18 | P2 | `queue.css:61-67` | Retry changes ink on hover | .502 to .277; the 13 other controls keep theirs | Remove the resting override | local → SF-22 | Not a fault: a row action is quiet until the pointer reaches it; written with SF-31 and in Queue's spec |
| CD-20 | P2 | Edit summary | Counts reverse in RTL | "+12 −3" reads "12+ 3−" | Isolate each count | local → SF-25 | Fixed (`977d4882`) |
| CD-21 | P2 | `EditSummary.tsx:69-70,77-81` | Controls that do nothing | A file without `diff` is a button; Undo / Keep show with no handler | Plain text; hide without a handler | local | Fixed (`ddd5b4f2`) |
| CD-22 | P2 | Video player | A failed source gives no message | Error code 4, nothing said or shown | The family's quiet notice, announced | local | Fixed (`e409a9d6`) |
| CD-25 | P2 | `design-card.css:371-384` | A solid Button in `controlsEnd` loses its icon | rgb(0,0,0) on #282828; gone in dark | Override ghost and soft only | local | Fixed (`58fab92f`) |
| CD-30 | P2 | Box model | Values overlap | At type 15 and 16 in 280 wide by 6.5 and 15.9px; at 200 wide from 13 up | Scale bands with type, a minimum width, drop words first | local | Fixed (`fb6aca45`) |
| CD-10 | P3 | Composer footer | A click on the empty footer does not focus the field | `active = body` | Focus the field | local | Fixed (`67713e05`) |
| CD-12 | P3 | Composer disabled | Looks more framed than enabled | L 0.913 against 0.949; set on purpose (`composer.md:61`) | None proposed | local | Not a fault: drawn on purpose (docs/specs/composer.md) |
| CD-17 | P3 | Queue, Prompt suggestions, others | `onDismiss` differs | An id, a suggestion, nothing | See K-10 | with K-10 → SF-60 | Merged into K-10. Fixed (`757f2112`, `2eff32c4`, `67de5bc2`, `2a11ac51`, `ddd5b4f2`, `72e70f9b`, `569ca899`, `fb1ecf30`, `63af3c54`, `29c63155`) |
| CD-19 | P3 | Queue | Every row's button is named "Send now" or "Retry" | Remove already names its row | Add the row's text | local | Fixed (`72e70f9b`) |
| CD-23 | P3 | `VideoPlayer.tsx:197` | Seven dead branches | `const filled = true` | Delete | local → SF-58 | Fixed (`e409a9d6`) |
| CD-26 | P3 | Design card children | Free text under the card does not wrap or cut | Confirm this is supported use | Wrap | local | Fixed (`67be642a`): it ends in an ellipsis inside the card |
| CD-27 | P3 | Asset card | A broken image shows the browser's box | Rendered | A fallback | local | Fixed (`16b55913`, `947e42ec`): the image icon stands in for it |
| CD-28 | P3 | Folder, File page | The count and type word are 2.52:1 in light, 3.78:1 in dark | A recorded choice (`folder.md:57`) | Owner decision | shared | Fixed (`97805cee`): D-15 |
| CD-29 | P3 | Folder | In forced colors its edge is several times thicker than File page's | `renders/chat-design/states/forced-files.png` | One width | local → SF-24 | Fixed (`97805cee`, `921f452c`) |

### Tile sweep

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| SW-01 | P0 | Color swatch picker `layout-palette`, Color picker `view-grid`; `color-swatch-picker.css`, last palette rule | The palette shows no keyboard focus | By Tab and by arrow keys, light and dark: the 2px outline is computed, but 0 pixels change strongly, because the swatch paints over it. `renders/sweep/z-palette-focus.png` | Draw the ring on the swatch, as its hover and selected rings are. Tried: focus ink inside 2px white reads clearly | local → SF-03 | Fixed (`2fdd22e2`) |
| SW-02 | P1 | Tree view, all tiles; Context menu `tree`; Panel `resizable-sidebar`; `reset.css:51`, `tree-view.css:109` | Tree rows draw two focus rings | Rows have no `area-` class, so the reset leaves the default ring on beside the row's own. In a Panel the outer one is cut to a stray line. `renders/sweep/z-tree-ring.png` | Cover tree rows in the reset, or `outline: none` on the row; add Tree view to the reset's test | shared → SF-65 | Fixed (`c98e04dd`, `553f9a4b`, `6c8be3f0`) |
| SW-03 | P1 | List box: default, disabled-option, follows-focus, multiple | Keyboard focus on an option is almost invisible | The chosen option's plate moves from L 0.940 to 0.925 in light, 0.240 to 0.280 in dark, with no outline. Options take real focus; list-box.md:80 asks for an outline. `renders/sweep/z-listbox-video.png` *Conflict: sweep-settings.md counts List box among rows whose focus sign is the hover plate.* | The inset ring the grid layout has | local → SF-65 | Fixed (`c98e04dd`, `553f9a4b`, `6c8be3f0`) |
| SW-04 | P1 | `input-group/action`; `input-group.css:44` | A focused button shows a cropped bar inside a second ring | The button's ring is cut by 2 on three sides; input-group.md:59 asks for one ring. `renders/sweep/z-focus1-light.png` | While a button holds focus, drop the group's ring and draw the button's inside. Tried: moving the button's ring alone is not enough | local → SF-65 | Fixed (`c98e04dd`, `553f9a4b`, `6c8be3f0`) |
| SW-05 | P1 | `checkbox/invalid`, Radio `invalid`; `choice.css:582-585,667,730` | An invalid Checkbox loses its red edge on hover; Radio has no hover change | Edge contrast 4.45 to 1.99:1 in light, 10.14 to 2.87:1 in dark; 3 needed. `renders/sweep/z-clips.png` | Keep the danger edge on hover for both; change only the fill | local | Fixed (`763b257e`) |
| SW-06 | P2 | Segmented options, soft Toggle group, Board's neutral add row; `--area-bg-pressed-track`, `layers.css:227` | Pressing on a track adds almost nothing in light | Hover 5% ink, press black at 5.39%: 232.7 and about 230.9 over the Board ground. Dark is clear. The comment promises 8.5%. `renders/sweep/segmented-light.png` | Solve the pair together: lower the track's hover or relax the cap; correct the comment | shared → SF-22 | Fixed (`e6e618ca`, `73aa75a7`) |
| SW-07 | P2 | Input action, Password field, Combobox, Number field steppers and trailing select, Tag picker remove, Time field list button; `input.css:156` | Two rings when a control inside a field has focus | The field's ring uses `:focus-within`; DESIGN_SYSTEM.md asks for one indicator. `renders/sweep/z-tree-ring.png` | Show the field's ring only while its text control holds focus; with SW-04 | shared → SF-65 | Fixed (`c98e04dd`, `553f9a4b`, `6c8be3f0`) |
| SW-08 | P2 | Panel `collapsible`; Property list `fills`, `single`; Code block `linked`, `code-block.css:296` | Focus rings are cut at the edge of scrolling bodies | Cut 2 at the top on first toggles and actions, 2 at the left on the `fills` drag handle, 4 at the top on the first line number. `renders/sweep/z-clips.png` | See X-11; ring room at the start edges, or rings inside | with X-11 → SF-65 | Merged into X-11. Fixed (`c98e04dd`, `553f9a4b`, `6c8be3f0`) |
| SW-09 | P2 | `color-picker/disabled`; `color-picker.css:242` | A disabled Color picker dims its fields twice | Root at 0.5 and disabled ink (L 0.722) in the fields; the format select keeps normal ink (0.277). `renders/sweep/color-picker-light.png` | Set `--_ink` back to the default in that rule; not tried | local → SF-23 | Fixed (`c98e04dd`) |
| SW-10 | P2 | Chosen Segmented option (`segmented.css:129`), selected underline Tab (`tabs.css:74`), current marker Nav and Table of contents, every Alignment picker cell | Pressing shows nothing | Paint is the same hovered and pressed; DESIGN_SYSTEM.md:274,277 asks for a press. `renders/sweep/alignment-picker-light.png` | Add the pressed plate, or record the exceptions in the specs | shared → SF-22 | Fixed (`e6e618ca`, `73aa75a7`): D-72 |
| SW-11 | P2 | Video player; `video-player.css:167` | The seek bar's focus ring looks like a larger thumb | Ring and thumb are both near-white; the thumb seems to grow from about 14 to 18. `renders/sweep/z-listbox-video.png` | Separate them with a dark gap | local | Fixed (`e409a9d6`) |
| SW-12 | P3 | Checkbox, Radio; also the Checkbox in Panel; `choice.css` | A checked box has no pressed step | Fill 0.257, 0.203 hovered, 0.203 pressed; dark 0.965, 0.986, 0.986. Solid Buttons press further. `renders/sweep/checkbox-light.png` | Optional: the solid fills' pressed step | shared → SF-69 | Not a fault: checked boxes stay as they are (D-72) |

### Settings sweep

| ID | Sev | Where | What is wrong | Evidence | Fix | Cause | Status |
|---|---|---|---|---|---|---|---|
| SS-01 | P1 | File tile (grid, multiple, drop), List box, Filter bar's active chip, the close button of a selected Tab; `forced-colors.css`, about 111-122 | Forced colors: the parts of a selected row keep theme ink on Highlight | File name 1.3:1 light, 1.99 dark; description 1.91 and 1.18; List box's check 1.3 and 1.99; the chip's chevron 1.91 and 1.18. `renders/sweep-settings/forced-focus-selected.png` | See R-05: everything inside takes HighlightText; probably fixes DA-10 too | with R-05 → SF-24 | Merged into R-05. Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-02 | P1 | Nav, List box (list and grid), Tree view, and rows built on them (Stepper, Count, Titlebar) | Forced colors: the focus ring disappears on the selected row | Light 1.30 (Nav), 1.57 (List box), 1.21 (Tree); dark 2.08, 1.45, 1.43; 3 needed. A Tree row's action button is 1.06. `renders/sweep-settings/forced-focus-selected.png` | HighlightText for an inset ring on a selected row | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-03 | P1 | Checkbox and Radio `thumbnail`; `choice.css:384` | Forced colors: a chosen picture card has no selected sign | Every card draws the same 1px CanvasText edge. `renders/sweep-settings/forced-light*.png` | A 2px Highlight edge on the checked card | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-04 | P1 | Invalid Checkbox, light; `forced-colors.css:67-70` | Forced colors: an invalid box loses its edge | `Mark` is yellow on white, 1.07:1. A box in an invalid group shows no sign at all | Keep CanvasText and the dashed border; cover the group | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-05 | P1 | Chart; `chart.css:201` | Forced colors: every series looks the same | All series and legend keys are CanvasText, so a stacked area is one solid shape | Dashes, patterns or direct labels, or `forced-color-adjust: none` on series marks | local → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-06 | P1 | Color picker's area, hue and alpha tracks | Forced colors: the tracks are blank | Gradients are removed; only the thumbs remain. Same cause as ST-10, not in its list | `forced-color-adjust: none` on the tracks | local → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-07 | P1 | Alignment picker; `alignment-picker.css:145` | Forced colors: the unselected dots vanish | Canvas on Canvas, so eight positions cannot be seen | CanvasText dots | local → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-21 | P1 | Calendar, so also Date picker and Date range picker; `calendar.css:137` | With Focus ring on Inset, the ring is invisible on a selected day | A neutral ring inside a neutral fill, 1.00:1 in light and dark; the only one of 505 parts that fails at Inset alone. `renders/sweep-settings/calendar-inset-focus.png` | The fill's own label color for an inset ring on a solid fill | local; or a shared rule for solid fills → SF-65 | Fixed (`c98e04dd`, `553f9a4b`, `6c8be3f0`) |
| SS-08 | P2 | Switch, disabled and on; `switch.css:199-202` | Forced colors: the switch looks empty | A white thumb on a white track; the checked rule outranks the disabled one | GrayText for both | local → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-09 | P2 | Switch, off and hovered | Forced colors: the outline nearly disappears | The hover layer (`track::before`) paints over the 1px edge | No hover layer in forced colors | local → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-10 | P2 | Material `aero`, light; solid Button and everything that holds one; `axes/material.ts` | The gloss runs behind the button's label | Upper half of the label 3.55 to 3.71:1 against 14:1 below the gloss line; 4.5 needed. `jelly` stays above 8:1. `renders/sweep-settings/material-solid-crop.png` | Lower the sheen until its brightest point under text clears 4.5; add bundles to the contrast tests | shared → SF-68 | Fixed (`2e26067f`; the last eight pairs 2026-12-28, P3-11, `f2485083`) |
| SS-11 | P2 | Progress, Meter, Slider bar, Switch; Spinner and Timeline's icon; Selection or Buttons on Accent, light, yellow or lime | Accent fills barely show on their track | Against #e2e2e2: yellow 1.33 at strength 30 and 1.34 at 100, lime 1.17 and 1.18, orange 1.61. At yellow 30, Spinner and Timeline's icon are 1.73 on white. `renders/sweep-settings/set-accent-yellow-30-light.png` | A fill's end or edge takes `stroke-selected`, which clears 3:1 | shared → SF-66 | Not a fault: the owner keeps the bright solids (D-69); a recorded exception |
| SS-12 | P2 | Panel (default, flush, bare bar); `panel.css` | Paired number fields cut their value at type 16 | W 320 and H 240 lose 2.3 and 1.6px at type 16, 16.3 and 15.6 of about 30px at Comfortable: "320" shows as "32". `renders/sweep-settings/trunc-16-comfy.png` | Let the panel's width follow type, or stack the row when the value does not fit | local → SF-26 | Fixed 2026-12-28 (P3-01, `2efbcba1`): the pair stacks when a value would be cut |
| SS-13 | P2 | Panel, Property list; fill rows at type 16, Comfortable, pill | The % unit is cut through | 4.7px in Panel, 6.4 and 8.4 in Property list, measured in the app; the hex value also loses up to 3px. `renders/sweep-settings/trunc-16-comfy.png` | As SS-12 | local → SF-26 | Fixed in part (`3b53bd88`, `9bda81a6`): the % is whole. Waiting on the owner: Color field's hex at type 16 (RV2-08) |
| SS-14 | P2 | Tree view's status letters, light | Under 4.5:1 on deep plates | 4.32 at Page 90; 4.41 there with flat layers; 4.26 at Selected fill 100; 4.02 with every fill at 100 | Solve this ink on the deepest selected plate, as other row inks are | shared → SF-04 | Fixed (`51ec3d16`) |
| SS-15 | P2 | Approval's picture answers; Composer; File tile sm; full-width Toggle group; Tree view, at type 16, Comfortable | Short labels are cut | Up to 21px lost: "Option t..." makes two answers look alike; Composer's permission and effort labels disappear. Some of it is the tile's fixed width. `renders/sweep-settings/trunc-16-comfy.png` | First let Approval's picture labels wrap | local → SF-26 | Fixed (`3b53bd88`, `817de506`, `e5704593`; picture labels 2026-12-28, P3-08, `6655ff4c`) |
| SS-16 | P2 | Unchecked Checkbox and Radio; outline Input, Number field, Select, Textarea, OTP; File page, Folder; `axes/stroke-groups.ts` | Edge contrast 0 removes the edge of empty controls | They vanish on the page; File page and Folder figures drop to 1.07:1. Contrast More restores the control edges. Zero is a documented choice. `renders/sweep-settings/set-strokes-min-light.png` | A floor for the Options and Fields groups, or a warning in the setting | shared → SF-67 | Fixed (`b8d3ba94`): D-70 |
| SS-17 | P3 | Token row's value, Citation's "+2"; type 12, Compact | Text sits 0.55px high | Their main labels are at 0.00 and 0.44 | The shared mark baseline at that line height | local → SF-33 | Fixed (`52c23b2b`, `14069440`, `e94a5709`) |
| SS-18 | P3 | Stepper, Turn notice, Description, Inline and Reference lists, Dialog footer, File upload, pill Citation, Message, Popover's arrow | Forced colors: decorative lines drawn as fills are lost | Text still reads; the arrow keeps a non-system edge | One CanvasText rule for lines drawn as fills | shared → SF-24 | Fixed (`921f452c`, `9498e4f2`, `e6921873`) |
| SS-19 | P3 | Approval's frame | Ignores Stroke width | 1px at 2 and at 0, while Card and Surface follow; not in DESIGN_SYSTEM's list of fixed frames | Follow Card, or add it to the list | local → SF-35 | Fixed (`b1e83392`): D-71 |
| SS-20 | P3 | `check:rendered:corners` | The corners check has gaps | Type 16, Comfortable, pill cannot finish: OTP's alphanumeric tile does not fit at scale 1 (0.977). Seven "new" centering failures at five corners, and most of 25 at type 12 Compact, are the known baseline cause. Dark ground 24 adds two edge failures that look clean (Drawer, floating Titlebar), not traced further | None given; make the tile fit and list the whole subset in the baseline (editor) | local → SF-62 | Fixed (`d157c889`, `775205f3`, `aebd3d01`) |

### Found later

Five independent reviews, the system pass, the coverage pass and the audits of 2026-12-30, each after the work it followed. Same status words.

#### Review of Phase 2

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| PR-01 | P0 | Generated systems import a package they do not have | Fixed (`42c556c5`) |
| PR-02 | P1 | Scroll to latest is see-through in dark | Fixed (`95f03486`) |
| PR-03 | P1 | Only some controls sit on a table row's line | Fixed (`77b5199c`) |
| PR-04 | P1 | Plain and described options start at different heights | Fixed (`6b14c156`, `35d07cb1`) |
| PR-05 | P2 | Composer's dark edge fell from 2.63 to 1.27:1 | Fixed (`a8902747`, `98cf0e18`): the owner restored the stronger edge |
| PR-06 | P2 | Icon-only Buttons and bare Checkboxes sit 0.61 low in a row | Fixed (`77b5199c`) |
| PR-07 | P2 | Warning and caution press in opposite directions | Fixed 2026-12-28 (P3-13): every color darkens |
| PR-08 | P2 | A disabled File upload keeps an enabled edge | Fixed (`c98e04dd`): it now has the disabled fill, `border-faint` and the disabled ink |
| PR-09 | P2 | Eight white labels under 4.5:1 on materials | Fixed 2026-12-28 (P3-11): the fill darkens under the light; 4.62 to 4.74 |
| PR-10 | P2 | A segmented Meter's rest reads as a segment in forced colors | Fixed (`9498e4f2`) |
| PR-11 | P2 | A Menu item's corner is 8 inside 12 at Stroke width 2; a Card footer label is 0.6 off its icon | Fixed in part (`19947258`): the footer label is 0.01 off its icon. Waiting on the owner: the list's corner at Stroke width 2 (section 7) |
| PR-12 | P3 | A large Button reaches a table row's rules | Not a fault: docs/specs/table.md says to use small or medium in a row |
| PR-13 | P3 | A read-only copy field and a disabled Input share a ground | Not a fault: it is the read-only Input's ground; the ink tells them apart |
| PR-14 | P3 | Duplicate form values collide | Fixed (`9ee3d858`) |
| PR-15 | P3 | `useFormReset` subscribes again on each render | Fixed (`655d680e`) |
| PR-16 | P3 | The material test repeats the gradient formula | Fixed (`9103adb1`) |
| PR-17 | P3 | Composer has no border at Edge contrast 0 | Fixed 2026-12-28: half the edge stays at 0 |
| PR-18 | P2 | An editable Date input has the read-only ground | Fixed (`c115c91d`) |

#### Review of Phase 3

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| R3-01 | P1 | A row heading leaves a flush plate without its overhang | Fixed (`865abf66`) |
| R3-02 | P1 | A table group's last rule stops under a row heading | Fixed (`865abf66`) |
| R3-03 | P2 | A Setting row knows only a Button as a control that acts | Fixed (`bae69198`) |
| R3-04 | P2 | A Design card inside another takes the host's room | Fixed (`3ed17a21`, `76a38328`) |
| R3-05 | P2 | The settings sweep cannot pass | Fixed (`14069440`, `e94a5709`, `775205f3`; the readings recorded for P3-19 went with `1e08ef6d`) |
| R3-06 | P2 | The sweep stops at type 16, Comfortable, pill | Fixed (`d157c889`) |
| R3-07 | P2 | The dark edge check was relaxed | Kept 2026-12-28 (P3-20): the new check stays, and the entry it had outlived is gone (`d719d053`) |
| R3-08 | P2 | Four `labels` types cannot be imported | Fixed (`03a43df0`) |
| R3-09 | P3 | An Asset card is rounder than the well it stands in | Kept 2026-12-28 (P3-21) |
| R3-10 | P3 | Design card and Asset card count the edge differently | Fixed 2026-12-28 (P3-22, `4c07cea8`): 7 |
| R3-11 | P3 | The icon spec still lists `check-inset` | Fixed (`56f11d22`) |
| R3-12 | P3 | Code block's docs miss `open` and `labels` | Fixed (`03a43df0`) |
| R3-13 | P3 | Design card's spec gives the old room value | Fixed (`3ed17a21`) |
| R3-14 | P3 | The Nav trough tile cuts its third item | Fixed (`e2a22208`) |
| R3-15 | P3 | Two tiles show their subject only on hover | Fixed 2026-12-28 (P3-23, `273e00c4`): both show it |
| R3-16 | P3 | One table test takes 18 to 27 s under load | Fixed (`865abf66`): split |
| R3-17 | P3 | Three commits have the credit line in their subject | Not a fault to fix here: commit history; a squash at merge removes it |
| R3-18 | P3 | An old link to the removed ghost Split button tile finds nothing | Fixed (`55c3edb8`) |
| R3-19 | P3 | The icon audit reports fewer warnings | Not a fault: two values were corrected to the recorded system |

#### System pass, Phase 4

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| S4-01 | P0 | The path's focus ring is invisible in the app | Fixed (`6c8be3f0`) |
| S4-02 | P1 | A Field label that holds a mark is cut | Fixed (`0fef30a7`) |
| S4-03 | P1 | A Segmented in a Panel heading runs 8 past its column | Fixed (`12562bc1`) |
| S4-04 | P1 | A Design card's tools are 20 by 20 | Fixed (`686acbb8`) |
| S4-05 | P2 | The Inspector's current view is cut at its default width | Fixed (`3cbf41c8`) |
| S4-06 | P2 | Plain Badges gain a broken outline in forced colors | Fixed (`e6921873`) |
| S4-07 | P2 | A stage and the code under it have two edges in dark | Fixed (`3cbf41c8`) |
| S4-08 | P2 | A material's page glow tiles on a short page | Fixed (`e6921873`) |
| S4-09 | P2 | In dark, a floating surface is darker than the gallery ground under it | Waiting on the owner (S4-09): a darker room, or leave |
| S4-10 | P2 | Other parts are under the 24 target | Fixed (`686acbb8`, `140c8a36`): color tracks and time segments; the rest are written exceptions, below |
| S4-11 | P3 | Settings' rows differ from the Sidebar's | Fixed (`3cbf41c8`) |
| S4-12 | P3 | The first row touches the rule over it | Fixed (`3cbf41c8`) |
| S4-13 | P3 | The Nav sidebar tile lost its region tone | Waiting on the owner (S4-13): tiles have no ground option |

#### Coverage pass, 2026-12-27

Three audits of the cells the review had left unchecked, then their fixes. A `b` after a number is a separate finding; C5B-24 and
C5C-06 were never used. The auditors' full text, measurements and pictures are local, in `.cache/system-review/phase5/`.

Actions, fields and pickers:

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| C5A-01 | P1 | Input group: a long value pushes its action out | Fixed (`e5e76868`) |
| C5A-02 | P1 | Field, horizontal and inline: a long label takes the row | Fixed (`860d8be3`) |
| C5A-03 | P1 | Field, auto: a long label spills and the count covers the description | Fixed (`860d8be3`) |
| C5A-04 | P1 | Slider: a long label pushes the track and value out | Fixed (`f395aaf8`) |
| C5A-05 | P1 | Checkbox and Radio: an unchosen `surface` preview card can't be seen in dark (1.00:1) | Fixed 2026-12-28 (`24e31f0a`) |
| C5A-06 | P1 | Checkbox and Radio: a soft thumbnail shows no hover or press | Fixed (`cb5138f1`) |
| C5A-07 | P1 | Model picker: a long name spills | Fixed (`e15cd58b`) |
| C5A-08 | P2 | An unbroken word spills from choice, Field and Link labels | Fixed (`cb5138f1`, `860d8be3`, `8917ff8d`) |
| C5A-09 | P2 | Field around an Input group: the input inside has no name | Fixed (`e5e76868`, `5e3cf559`): documented, each inner field needs its own name |
| C5A-10 | P2 | Input group: a solid action's focus ring reads as a smaller block | Fixed (`e5e76868`) |
| C5A-11 | P2 | Input group: an action with words is cut to "Ap…" | Fixed 2026-12-28 (`33645ce9`): as wide as its words; icon-only stays square |
| C5A-12 | P2 | Split button and Button group: an icon-only part loses its square | Fixed (`917942a4`) |
| C5A-13 | P2 | Input: the loading spinner is 12 / 16 / 24 where other icons are 16 | Fixed 2026-12-28 (`27911c76`): 16 at every size |
| C5A-14 | P2 | Field: the required mark floats beside a two-line label | Fixed (`860d8be3`) |
| C5A-15 | P2 | File upload item: a rule trails the size | Fixed (`d500c759`) |
| C5A-16 | P2 | Switch, Alignment picker, palette and Color picker are not whole pixels tall | Fixed (`b66f84a8`, `1a01d914`, `15e2b3da`) |
| C5A-17 | P2 | Forced colors: a chosen preview card differs by hue alone | Fixed (`cb5138f1`) |
| C5A-18 | P3 | Forced colors: Slider's inside grip has no edge | Fixed (`f395aaf8`) |
| C5A-19 | P2 | Color picker: the value row runs past the panel | Fixed (`1a01d914`) |
| C5A-20 | P2 | Color field: the opacity seam ignores the edge settings | Kept 2026-12-28: the page color |
| C5A-21 | P3 | Radio and Checkbox soft media: the text runs into the inset | Fixed (`cb5138f1`) |
| C5A-22 | P3 | Custom select keeps typed letters after closing; Combobox reports the same choice again | Fixed (`fb4235d6`) |
| C5A-23 | P3 | Box field lg: a number is cut in 200 | Fixed (`5e3cf559`): its least width is documented |
| C5A-24 | P3 | Number field calls back for an unchanged value | Fixed (`6ec2f9bc`, `5e3cf559`) |
| C5A-25 | P3 | An unchecked Checkbox or Radio, and Link, show no press beyond hover | Kept 2026-12-28 (D-72) |
| C5A-26 | P3 | Field: a label with an action stays on one line | Not a fault: a written rule in `field.css`, now in docs/specs/field.md |
| C5A-27 | P3 | Focus after a press outside differs between surfaces | Fixed (`fb4235d6`, `a5772029`) |
| C5A-28 | P3 | Time field: the list button's name is read twice | Fixed (`fb4235d6`) |
| C5A-29 | P2 | Color picker: a press on the area loses focus | Fixed (`1a01d914`) |
| C5A-30 | P2 | Forced colors: the chosen palette color is hard to find | Fixed (`1a01d914`) |

Rows, floating surfaces and status:

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| C5B-01 | P1 | A long Context menu or submenu squashes its rows | Fixed (`4fb41e53`) |
| C5B-02 | P1 | A surface at the side leaves the window when neither side has room | Fixed (`4fb41e53`) |
| C5B-03 | P1 | A disabled Tree view row takes focus and acts | Fixed (`98bfa376`) |
| C5B-04 | P1 | Description list: a long value crushes the term to a letter a line | Fixed (`75063daf`, `0c78e830`) |
| C5B-05 | P1 | Tree view: a long name pushes the trailing text out | Fixed (`98bfa376`) |
| C5B-06 | P1 | Popover with little room loses its body, its footer outside | Fixed (`4fb41e53`) |
| C5B-07 | P1 | Tabs: the selected tab can sit out of view | Fixed (`bca844f3`, `4b1d1426`) |
| C5B-08 | P1 | Pagination links drop focus at the last page | Fixed (`d9490704`) |
| C5B-09 | P2 | A menu row's trailing text runs out of the menu | Fixed (`4fb41e53`) |
| C5B-10 | P2 | A long unbroken word runs out of eight families | Fixed (`4fb41e53`, `bca844f3`, `d0bcf10f`, `cfafa993`, `48ab49b3`) |
| C5B-11 | P2 | Meter: the value covers its label | Fixed (`48ab49b3`) |
| C5B-12 | P2 | Tooltip: a long unbroken name paints past its plate | Fixed (`48ab49b3`) |
| C5B-13 | P2 | Description list: the icon and value sit in the middle of a wrapped term | Fixed (`75063daf`; the value 2026-12-28, `d82e4b3d`): both on the first line |
| C5B-14 | P2 | Description list: a rule under the last row shown | Fixed (`75063daf`) |
| C5B-15 | P2 | Titlebar: bare text beside an end slot starts at the wrong inset | Fixed (`5598b1af`) |
| C5B-16 | P2 | Forced colors: a floating Titlebar has no edge | Fixed (`5598b1af`) |
| C5B-17 | P2 | Badge on a colored ground: the focus ring is 2.31:1 | Fixed (`d0691248`): 6.39:1 |
| C5B-18 | P2 | Step's focus ring crosses its first letter | Fixed (`d0bcf10f`) |
| C5B-19 | P2 | Command palette reopens with the old search | Fixed 2026-12-28 (`2e453ded`) |
| C5B-20 | P2 | Pagination: a modified click also changes this page | Fixed (`d9490704`) |
| C5B-21 | P2 | An inline Command palette ignores its container | Fixed (`f809a7c5`) |
| C5B-21b | P2 | Tab inside a submenu leaves the menus open | Fixed (`4fb41e53`) |
| C5B-22 | P2 | Drawer: no rule under the header when its body scrolls | Fixed 2026-12-28 (`7fe68cf8`) |
| C5B-23 | P2 | Manual Tabs: Tab goes to the selected tab, not the panel | Fixed (`bca844f3`) |
| C5B-25 | P3 | Right opens a submenu past an inactive first row | Fixed (`4fb41e53`) |
| C5B-26 | P3 | Escape in an inline palette does not clear the search; the docs say it does | Fixed 2026-12-28 (`2e453ded`): Escape clears it |
| C5B-27 | P2 | Escape on the palette's Back button drops focus | Fixed (`f809a7c5`) |
| C5B-28 | P2 | A non-modal Drawer's trigger does not say it is open, and asks again | Fixed (`cfafa993`; 2026-12-28, `bd82969c`): it says so, asks once and closes the drawer |
| C5B-29 | P3 | A Popover the page holds open hides on Escape | Fixed (`52c1c485`) |
| C5B-30 | P3 | Compact Pagination has no form for 7-digit counts | Kept 2026-12-28; the room it needs is documented (`e8dfcc1b`) |
| C5B-31 | P3 | A Badge's line on a colored ground stays at 20% under increased contrast | Fixed (`d0691248`): 80% |
| C5B-32 | P3 | Demo copy off the vocabulary | Fixed (`7bb7d4d8`) |
| C5B-33 | P3 | Titlebar: a long title is neither cut nor held | Kept 2026-12-28; the page cuts it, documented (`e8dfcc1b`) |

Data, chat and cards:

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| C5C-01 | P1 | Chart: small values all read 0 | Fixed (`93cb1a74`) |
| C5C-02 | P1 | Chart: labels on the x axis overlap and leave the chart | Fixed (`93cb1a74`, `4b1d1426`) |
| C5C-03 | P1 | Design card: a press never drops it | Fixed (`c4ebedef`) |
| C5C-04 | P1 | Table: a control is drawn over the sticky column | Fixed (`ec7335a6`) |
| C5C-05 | P1 | Table: Shift and Tab leave focus under the sticky parts | Fixed (`ec7335a6`) |
| C5C-05b | P1 | A wide flush Table spills and can't scroll | Fixed (`ec7335a6`, `1267297e`); a sticky one still needs 10 of room, a question in section 7 |
| C5C-05c | P1 | A flush Table's plate overhang is never painted | Fixed (`ec7335a6`, `1267297e`, `a5772029`) |
| C5C-06b | P1 | Forced colors: a selected row's name can't be read in a sticky column | Fixed (`ec7335a6`) |
| C5C-07 | P1 | Forced colors: a color's Design card is an empty frame | Fixed (`c4ebedef`) |
| C5C-07b | P1 | Forced colors: Video player's tracks disappear | Fixed (`269df8d9`) |
| C5C-08 | P1 | Immersive Card: tall text stands on the bare picture (1.42:1) | Fixed (`46e1e469`, `b8830c2b`): 14.74:1; its look with a footer kept 2026-12-28 |
| C5C-09 | P2 | Chart: many bars collapse, then turn backwards | Fixed (`93cb1a74`) |
| C5C-10 | P2 | Donut: the center words cross the ring | Fixed (`93cb1a74`, `4b1d1426`) |
| C5C-11 | P2 | Code block: many languages push Copy out | Fixed (`9a1ffcc6`) |
| C5C-12 | P2 | Design card: overlay words and the name are drawn on each other | Fixed 2026-12-28 (`077fe48b`): the name goes below |
| C5C-13 | P2 | Design card: a white name on a pale ground (2.05:1) | Fixed 2026-12-28 (`7e838cbd`, `3e791aa9`). A scrim that is right but too light is RV2-03 |
| C5C-13b | P2 | Video player: controls overlap when narrow | Fixed (`269df8d9`) |
| C5C-14 | P2 | Horizontal Card: slots straight in it become columns | Fixed (`46e1e469`) |
| C5C-14b | P2 | Video player: the one control fades at `controls="always"` | Fixed (`269df8d9`) |
| C5C-15 | P2 | Card carousel: a Tab stop when nothing scrolls | Fixed (`46e1e469`) |
| C5C-16 | P2 | Chart: with no values it draws empty axes; a donut of 0 has no ring | Fixed (`93cb1a74`; the ring of 0 2026-12-28, `f7b3c6ca`) |
| C5C-17 | P2 | Donut: two rows with one name share a key | Fixed (`93cb1a74`) |
| C5C-18 | P2 | Code block, language tabs: two Tab stops, one unnamed | Fixed (`9a1ffcc6`, `3f74da6f`) |
| C5C-19 | P2 | Design card: some interactive frames answer neither hover nor press | Fixed 2026-12-28 (`c2af6380`, `90f99233`, `3e791aa9`) |
| C5C-19b | P2 | Video player drops the host's handlers | Fixed (`269df8d9`) |
| C5C-20 | P2 | Asset card and Attachment show the browser's broken picture | Fixed (`16b55913`) |
| C5C-21 | P2 | Immersive Card: a hairline of the picture at the corners | Fixed (`46e1e469`); the few corner pixels that differ kept 2026-12-28 |
| C5C-22 | P2 | Shipped values with no gallery tile | Fixed (`55f35dc4`); Message waiting has none on purpose |
| C5C-23 | P3 | Board card: props go to two places, unsaid | Fixed (`8e81c220`) |
| C5C-24 | P3 | Forced colors: Chart's legend names are underlined at rest | Fixed (`93cb1a74`) |
| C5C-25 | P3 | Citation: +1200 has no grouping | Fixed (`8e81c220`) |
| C5C-26 | P3 | Code: a short code breaks after its dashes | Fixed (`9a1ffcc6`) |
| C5C-27 | P2 | Forced colors: the sent Message bubble disappears | Fixed (`ec7335a6`) |
| C5C-28 | P3 | An empty Queue draws "0 queued" | Fixed 2026-12-28 (`f645bacf`, `bcc621a3`): it draws nothing |
| C5C-29 | P3 | Fixed Table: an unbroken word widens the first column | Fixed (`ec7335a6`) |
| C5C-30 | P3 | Donut with the table toggle: legend rows on two alignments | Fixed (`93cb1a74`) |
| C5C-31 | P3 | Design card: a long name cuts the true size | Fixed (`c4ebedef`) |

Also found and fixed on the way: a submenu with its own `id` left its row naming nothing (`4fb41e53`); a filled Design card with no
controls lost its picture (`c4ebedef`); a ghost Custom select threw a field's shadow (`939c3285`); Segmented with no `name` ignored its
form's reset (`46450c55`); a page that refused to open or close a surface saw it change anyway (`52c1c485`).

#### Review of the coverage pass

An independent review of `bd54a77c..7369bcd1`.

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| RV-01 | P0 | A Chart that isn't displayed throws and takes the page down (from `93cb1a74`) | Fixed (`4b1d1426`), held by the `shown` suite (`1b40d2e4`) |
| RV-02 | P1 | Stack reset the text size it stands in (from `a02f08e3`) | Fixed (`93865175`): taken back; X-S5 settled 2026-12-28: Stack sets no type |
| RV-03 | P2 | Design card's default caption and `scrim` changed without the owner's yes | Fixed (`7cf9f70e`, `d916e93e`): put back, then built with the owner's yes (C5C-12, C5C-13) |
| RV-04 | P2 | The picture fallback reached two families of seven | Fixed (`947e42ec`) |
| RV-05 | P2 | No test mounts a part hidden and then shows it | Fixed (`4b1d1426`, `1b40d2e4`) |
| RV-06 | P3 | Half of one assertion could not fail | Fixed (`1b40d2e4`) |
| RV-07 | P3 | Chart's spec gives two label gaps | Fixed (`4b1d1426`): 8 |
| RV-08 | P3 | Other change callbacks pass no event | Fixed 2026-12-28: the rule is in docs/GOVERNANCE.md |
| RV-09 | P3 | A small Badge avatar's letter is 7 px | Fixed 2026-12-28 (`07a5b4c7`): no letter at small |

#### Review of the owner's answers, 2026-12-28

An independent review of `37ab67ab..6003249e`, the 50 commits that built section 7's answers.

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| RV2-01 | P1 | A Select in a Setting row is 53 to 107 wide beside 256 sliders (from P3-04; X-08) | Fixed (`1d62c009`): 256, Custom select too |
| RV2-02 | P1 | A gray `color` Badge link over a color turns near black while pressed, light (from P3-12) | Fixed (`33663c11`): it keeps the ground's ink; the held plate is now 12% of the ink's opposite, so 4.5:1 holds on every ground |
| RV2-03 | P1 | White words on a scrim over a white design read 2.05 to 3.03:1 | Waiting on the owner (section 7): a deeper scrim is a new look |
| RV2-04 | P2 | The overlay's scrim and the caption's follow different conditions | Fixed (`3e791aa9`): only where the placed design reaches under the words |
| RV2-05 | P2 | Forced colors: a Design card frame shows neither hover nor press | Fixed (`3e791aa9`): a Highlight edge. Card itself has no hover there either; not changed |
| RV2-06 | P2 | A server's Select changes width when React takes it up | Waiting on the owner (section 7) |
| RV2-07 | P2 | A Select in a Panel row no longer fills its column | Fixed (`1d62c009`) |
| RV2-08 | P2 | Color field cuts its hex at type 16 in a 240 panel | Waiting on the owner (section 7), with SS-13 |
| RV2-09 | P2 | After the last queued message, focus goes to the composer's Add button | Fixed (`bcc621a3`): to its field |
| RV2-10 | P2 | One settings corner fails on an entry that passes | Fixed (`d719d053`): the entry is gone |
| RV2-11 | P2 | The rendered baselines for Linux are stale | Left open: needs a run on Linux |
| RV2-12 | P3 | The written rule names only orange as still lightening | Fixed (`447f141c`) |
| RV2-13 | P3 | `7eb38ae7` also rewrites part of Code block | Left open: history was left alone; it reads as equivalent |
| RV2-14 | P3 | Three icons beyond the approved eleven | Waiting on the owner (section 7): in review with the rest |
| RV2-15 | P3 | This record is out of date | Fixed: this edit |
| RV2-16 | P3 | Warning and caution toasts share one icon | Waiting on the owner (section 7) |

#### The last unchecked cells, 2026-12-30

The 101 cells section 9 (d) listed, on fixtures and the gallery's tiles.

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| C7A-01 | P1 | A soft option card and the box in it each draw a focus ring | Fixed (`de1014bb`): one, on the card |
| C7A-02 | P2 | A media-row option card leaves dead space round words taller than its picture | Fixed (`302c883a`): 110 → 86 tall at medium |
| C7A-03 | P2 | A Slider with end labels and no value stops 6 short | Fixed (`f2941db8`, `338f3513`): 234 → 240 of 240 |
| C7A-04 | P1 | A range's number fields cut their own numbers (100 at large, 1250 at every size) | Fixed (`742b86b0`): as wide as the longest number |
| C7A-05 | P2 | An unchosen preview card disappears on the gallery's well | Waiting on the owner (section 7) |
| C7A-06 | P2 | Field `auto` centers its label on a tall text box | Fixed (`67e981af`): on the first line; horizontal and inline too |
| C7A-07 | P2 | In a horizontal or inline Field the count drops to its own line | Fixed (`90868008`) |
| C7A-08 | P2 | Forced colors: a chosen soft option card has no chosen edge | Fixed (`3275e7a7`) |
| C7A-09 | P2 | A range's fill has no hover | Fixed (`711f7b37`) |
| C7A-10 | P2 | A Textarea can be dragged to a 20 px sliver | Fixed (`7b28479f`): 80 at the least |
| C7A-11 | P2 | Titlebar and region bar: small is taller than medium at type 12, Compact | Waiting on the owner (section 7) |
| C7A-12 | P3 | Tiles still missing | Fixed (`bb793250`, `94185eaa`): 15 added, F-28's row corrected |
| C7A-13 | P2 | A toast with only a title keeps an empty second line | Fixed (`9111fb45`): 49 → 36 tall |

#### Motion, materials and live overlays, 2026-12-30

Twelve families' motion, seven materials, and 17 overlays opened live at eight settings corners.

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| C7B-01 | P0 | A Button with a fill loses it on Glow when hovered, pressed, loading or inactive (label 1.00 to 1.11:1) | Fixed (`fa70cce3`): 5.75:1 or more hovered; an inactive Button no longer takes a press |
| C7B-02 | P1 | A surface Toolbar loses its edge, lift and fill under any material | Fixed (`3ab3f832`): edge 1.25 light, 1.57 dark |
| C7B-03 | P1 | Quiet text on Glass falls under 4.5:1 over a contrasting backdrop | Waiting on the owner (section 7) |
| C7B-04 | P1 | White `overColor` labels fall under 4.5:1 on hover and press | Waiting on the owner (section 7) |
| C7B-05 | P2 | Glow's edge is missing on Command palette, Drawer, Custom select and Date picker | Fixed (`d3b6afe9`): dark 1.57 to 1.64 → 2.38. Light is fainter: RV3-01 |
| C7B-06 | P2 | A hovered row near the top of a dark Glass menu hardly shows | Fixed (`4bb28593`): 1.05 → 1.17:1. Beside a selected row: RV3-02 |
| C7B-07 | P2 | Hover on Aero's colored solid Buttons is very faint | Waiting on the owner (section 7) |
| C7B-08 | P2 | A bottom Drawer rests on part of a pixel | Fixed (`99f6bab0`): 647.59 → 647 |
| C7B-09 | P2 | One press on the backdrop closes a popover and the Dialog that holds it | Waiting on the owner (section 7) |
| C7B-10 | P2 | C7A-10, found again | Fixed (`7b28479f`) |
| C7B-11 | P3 | Dialog at the narrow cap sits on half a pixel in a window of an odd width | Fixed (`a8d8ae14`): 15.5 → 16 at 375; test in `cc4b457c` |
| C7B-12 | P3 | Three press gives and Stepper's instant color are written nowhere | Waiting on the owner (section 7) |
| C7B-13 | P2 | Forced colors: a focused chosen Design card looks like one not chosen | Fixed (`7adbf822`, `717c52bc`) |
| C7B-14 | P3 | Forced colors: an interactive `card` look has no hover | Fixed (`717c52bc`) |

#### What remained, 2026-12-30

The 16 findings listed as in part, open or in history (statuses corrected above), and every family that keeps its own value, driven as own, held and refused.

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| C7C-01 | P1 | Combobox shows an option the page refused, and tells it again on every blur | Fixed (`752efa6e`) |
| C7C-02 | P1 | Time field submits a time the page refused | Fixed (`0e6f86d8`) |
| C7C-03 | P1 | Color picker keeps a refused color and builds on it | Fixed (`63912351`) |
| C7C-04 | P3 | Date picker's typed text keeps a refused date | Fixed (`955b8792`) |
| C7C-05 | P1 | Escape clears a read-only Combobox | Fixed (`752efa6e`) |
| C7C-06 | P2 | A Slider of its own value switches React modes on every drag | Fixed (`94706c20`) |
| C7C-07 | P2 | Number field's scrub goes on after the field is disabled | Fixed (`96e20427`) |
| C7C-08 | P3 | Number field tells an unchanged value | Fixed (`96e20427`) |
| C7C-09 | P3 | A press on the scrub handle that doesn't move commits | Fixed (`96e20427`) |
| C7C-10 | P2 | A shown password stays readable once the field is disabled | Fixed (`69523a15`) |
| C7C-11 | P3 | A form reset returns to the first default in some families, the latest in others | Waiting on the owner (section 7) |
| C7C-12 | P3 | Two changes reach the page without their event | Fixed (`63912351`, `96e20427`): a scrub put back with Escape is a written exception |
| C7C-13 | P2 | A dark brand color lightens on hover, against P3-13 | Waiting on the owner (section 7) |

#### Review of those three, 2026-12-30

An independent review of `6784ae87..4bb28593`, 33 commits. No check was loosened. Every new suite was run on the build from before the fixes: 71 behavior tests and 5 others fail there. 2,878 gallery tiles were measured before and after with the default settings: 2,854 are identical, and the rest are the named defects or measuring noise. No look had to be put back.

| ID | Sev | What is wrong | Status |
|---|---|---|---|
| RV3-01 | P2 | C7B-05 also makes light Glow's edges fainter (an inline palette 1.27 → 1.09, a select 1.28 → 1.15, a date panel 1.29 → 1.16), and only dark was reported | Fixed (`bfae32a2`): the specs say it. The strength is with the owner |
| RV3-02 | P2 | On dark Glass a hovered row is almost a selected row's plate since C7B-06 (1.13 → 1.01:1) | Waiting on the owner (section 7) |
| RV3-03 | P2 | Command palette sits on half a pixel in every window of an odd width, and Dialog's fix (C7B-11) had no test | Fixed (`cc4b457c`): 20.5 → 20 at 641, 300.5 → 300 at 1201; the `modal` suite holds all three |
| RV3-04 | P3 | One test in `cut-title` passed without the fix | Fixed (`bfae32a2`) |

### Conflicts between auditors

| Topic | One says | Another says |
|---|---|---|
| Citation's states | color C-07: hover ΔE about .006, almost invisible | data: hover and press both show; the tile sweep read hover at L 0.925 and press at 0.913 in light |
| Focus on a List box option | tiles SW-03: almost invisible, P1; the spec asks for an outline | settings: the hover plate is the row's focus sign, passed with menus |
| Glyph's line at type 13 | icons I-01: 1.0625, and 1.045 is out of date | pickers PK-1: 1.045 |
| Which boxed check wins (D-34) | icons O-1: `check-inset` at the icon weight | rows D-4: Tree view takes Checkbox's; chat-design CD-9: Plan may stay lighter. The conductor recommends Checkbox's mark for all three |
| Row height with an sm action | cohesion X-02: 45 | data DA-19: 44 |
| Size of `packages/icons/dist` | baseline: 14,102,637 bytes | code: 48 MB |
| Gzip of `area.css` and `area.min.css` | baseline: 583,427 and 302,610 | code and open source: 569,566 and 291,567 (gzip -9) |
| Severity | C-01 P0, X-10 P1, A5 P1, DA-13 P1, R-06 P1, I-02 P1, K-02 P1, X-11 P1 | CD-24 P1, space/P3-2 P3, X-21 P3, K-06 P2, X-13 P2, CD-9 and R-14 P2, R-19 P2, SW-08 P2 |

Resolved by the independent check (`findings/verify.md`):

- **Slider with a pointer:** M-01 stands for the single Slider. The fields audit's pass came from a suite that drives keys only. Slider range works.
- **Typed values in Input:** X-01 stands with Geist loaded, at type 13. In the system font all controls agree. Why the type and space audits measured 0.1 and 0.02 was not traced.

## 9. Coverage

**All 129 families, every foundation and every icon set were checked.** The tables below are the audit's, built from the auditors'
own notes; "pass" means nothing found by the checks that ran, not proof of absence. Finding IDs in them are as found: section 8
says how each ended, and in (d) the last column, "Now", names what is left. 10 families have something left, all of it with the owner; questions shared by many (C7B-03, C7B-04, C7B-07, C7B-09, C7B-12, C7C-11) are in section 7 only.

What ran on the finished work:

- **Every family on the Components overview:** each tile in light and dark at the defaults and at seven sets of extreme settings; hover, press, focus and forced colors in the behavior suites or the review sweeps.
- **Foundations:** token, contrast and geometry sweeps over 66 themes; motion durations and curves read on the overlays; reduced motion and Motion 0.
- **Icons:** all 1,077 names pass the lint and the drawing tests. The first 13 redraws were approved by the owner; the 14 of 2026-12-28 are in review.
- **Screens:** five whole screens in the app, and 14 settings combinations and six materials on seven sheets.

The gaps, and why they stand:

- `NC` cells in (d) are as the audit left them, 542 in all. The coverage pass of 2026-12-27 checked 441 of them and the pass of 2026-12-30 the other 101, so **0 are left unchecked**.
- The remarks "not checked" in (a), (b), (c) and (e) are apart from those cells. Since then: materials were run (C7B) and stroke width 0 and 2 on lists (PR-11). Still standing: Hairline, Contrast More and UI scale on the geometry, easing's other values live, 20 px icon renders, some drawings in dark, type on the Documentation tab, some code-area rows, and a clean install by someone else.
- `overlay`, `popup`, `preview-frame` and `token` have no page of their own; they were seen inside the families that use them.
- Section 12 lists what no check here can show.

### (a) Tokens and settings

Color:

| Item | Result |
|---|---|
| Ramp: neutral | pass (chroma 0; mid ΔL .036-.055, median .049; ends .009-.015) |
| Ramps: cool, warm | pass, with C-18 (comment only) |
| Ramps: red, orange, yellow, chartreuse, lime, green, mint, teal, cyan, sky, blue, indigo, purple, pink, brown | pass: monotone; uneven steps are a recorded property (color/D-6) |
| Ramp: violet (generated) | finding C-17 |
| Alpha ramps, accent ramp | unused, C-15 |
| Surfaces: page, surface, subtle, well, component, float, tile, code | pass |
| Text inks: default, quiet, muted, subtle, placeholder, disabled | pass (duplicate: C-14) |
| Tone inks `fg-<tone>` | pass (4.5 or more on page, subtle and own tints) |
| Tone inks `fg-<tone>-vivid` | finding C-02 |
| Tone surfaces, borders, solids | surfaces pass; solids C-04 |
| Status marks | pass at rest (3:1 on white); 2.6-2.8 on row plates in light, C-20 |
| Label hues `hue-*` | pass; neutral C-03, C-11 |
| Edges and stroke groups | known decision color/D-5; divider grays C-12 |
| Focus ring | pass (3:1 or more on every asserted ground) |
| Selection, indicator | pass; docs C-19 |
| Data series | pass by the repo's own sweeps; low-contrast fills are documented as needing labels |
| Brand, support tokens | defaults alias correctly; a set brand not checked beyond the repo's tests |
| States: hover, selected, pressed (wash and opaque) | light pass; dark C-05 |
| States: soft mark | C-03 |
| States: solid | C-04, C-06 |
| States: disabled, pending, read-only, hover ink | pass |
| Axes: neutral, accent, strength, solid, status colors, label tint, tone tint, tone contrast, layers, card tone, tint, stroke groups, surface, series, emphasis, fill steps, hover/selected stroke, selected tint, focus ring, material, contrast | checked only through the repo's sweeps, which pass. Not painted one by one: too many combinations for this pass |
| Raw color values, `packages/styles/src` | C-01, C-10, rest justified |
| Raw color values, `apps/desktop/src` | C-13; `abstract-board.css` is artwork, left |
| Raw color values, `packages/react/src` | pass (data values only) |
| Forced colors, wide-gamut output, the running app | not checked here |

Space, shape, stroke and depth (125 families, light, at type and density 12/28, 13/28, 13/32, 13/36, 16/36 and corners 0, 10, 14, pill; dark at the defaults only):

| Item | Result |
|---|---|
| control heights, sides, corners (density, type-size, radius, pills) | pass |
| icon-to-label gap | finding S5 |
| field end insets (inset.css) | finding S1 |
| one-line centering (inset.css) | finding S2 |
| nested corners | pass, except S6 |
| stroke-groups, all 12 at default width | pass, except S3, space/P3-2, space/P3-3 |
| elevation and depth roles, all 8 | pass (one ramp), except S3 |
| layers and floating ground | pass, except S4; owner decision space/O1 |
| material | not checked: off by default, source read only |
| surface / stroke width 0, Hairline, 2 | not checked: no capture taken |
| Contrast More, forced colors | not checked: belongs to the color and accessibility audits |
| ui-scale | not checked: no capture taken |

Motion tokens:

| Token | Result |
|---|---|
| `duration-instant / quick / fast / base / moderate / slow` | pass: 0 / 70 / 140 / 210 / 280 / 350 measured on running transitions |
| `duration-loop` | pass: no loop runs under reduced motion or Motion 0 |
| `fade-fast / base / moderate / slow` | pass as tokens (100 / 160 / 160 / 160 reduced; 0 at Motion 0); families that miss them: M-07 to M-11 |
| `hover-in`, `press-in`, give | pass: 91 ms; labels hold their size (existing suite) |
| `ease-out`, `effects`, `exit`, `in-out`, `drawer` | pass: the curves read off running transitions match MOTION.md |
| `ease-linear` | pass (loops) · `ease-spring` deprecated, unused in components |
| Easing's other values (Standard, Snappy, Gentle, Spring), Speed other than 0 and 210 | not checked live (curve and duration are substituted by token; unit-tested) |

Settings, from the settings sweep (125 families, 1,377 tiles; a static copy of each tile with the built CSS). 173 combinations of paint in light and 173 in dark,
at rest; 37 of geometry, light only; 17 of focus on 505 parts, both themes; 16 of motion. Where fewer values are named than exist, the values between were not run.
The app itself ran at 8 corners in both themes. Forced colors and `prefers-contrast: more` ran at the defaults, both themes.
Not run: `ui-scale`, exact brand colors, material levers one by one, geometry in dark, hover and press across settings, and most pairs of settings.

| Setting | Default | All values | Paint, light and dark | Geometry, light | Focus and motion |
|---|---|---|---|---|---|
| `theme` | light | 3 | light and dark on every run; `system` not run | - | - |
| `neutral` | neutral | 3 | cool, warm | - | - |
| `tint-hue` | auto | 362 | accent, 0, 90, 180, 270 | - | - |
| `tint-hue-dark` | same | 363 | accent, 0, 90, 180, 270 | - | - |
| `tint-light` | auto | 102 | 0, 100 | - | - |
| `tint-dark` | auto | 102 | 0, 100 | - | - |
| `ink-tint` | 50 | 101 | 0, 100 | - | - |
| `accent` | blue | 83 | yellow, lime, red | - | - |
| `accent-strength` | 100 | 8 | 30 | - | - |
| `solid-light` | auto | 15 | 200, 850 | - | - |
| `solid-dark` | auto | 15 | 200, 850 | - | - |
| `label-tint` | 0 | 101 | 100 | - | - |
| `status-colours` | fixed | 2 | match | - | - |
| `tone-contrast` | 4.5 | 6 | 4, 3.5, 3, 2.75, 2.5 | - | - |
| `tone-tint` | 100 | 5 | 0, 50, 130, 160 | - | - |
| `series-lightness` | 350 | 2 | 400 | - | - |
| `action` | neutral | 2 | accent | - | - |
| `selection` | neutral | 2 | accent | - | - |
| `ground-light` | 100 | 11 | 90 | - | - |
| `ground-dark` | 8 | 25 | 0, 24 | - | - |
| `layers-light` | 50 | 101 | 0, 100 | - | - |
| `layers-dark` | 0 | 101 | 100 | - | - |
| `card-tone-light` | auto | 202 | -100, 0, 100 | - | - |
| `card-tone-dark` | auto | 202 | -100, 0, 100 | - | - |
| `type` | 13 | 5 | 12, 14, 15, 16 | 12, 14, 15, 16 | - |
| `regular-weight` | 400 | 8 | 470 | 430, 470 | - |
| `density` | 32 | 3 | 28, 36 | 28, 36 | - |
| `radius` | 10 | 9 | 0, pill | 0, 2, 4, 6, 8, 12, 14, pill | 0, pill |
| `surface` | 1 | 6 | 0, hairline, 0.5, 1.5, 2 | 0, hairline, 0.5, 1.5, 2 | - |
| `shadow-rest` | 0 | 9 | 8 | - | - |
| `elevation` | 8 | 9 | 0 | - | - |
| `stroke` | 4 | 17 | 0, 8 | - | - |
| `shadow-resting` | 3 | 9 | 0, 8 | - | - |
| `shadow-hover` | 3 | 9 | 0, 8 | - | - |
| `shadow-field` | 0 | 9 | 8 | - | - |
| `shadow-size` | 4 | 9 | 0, 8 | - | - |
| `shadow-softness` | 2 | 9 | 0, 8 | - | - |
| `shadow-light` | 0 | 5 | 1, 2, 3, 4 | - | - |
| `shadow-color` | black | 3 | warm, cool | - | - |
| `stroke-cards` | 4 | 17 | 0, 8 | - | - |
| `stroke-blocks` | 5 | 17 | 0, 8 | - | - |
| `stroke-callouts` | 4 | 17 | 0, 8 | - | - |
| `stroke-floating` | 5 | 17 | 0, 8 | - | - |
| `stroke-regions` | 3 | 17 | 0, 8 | - | - |
| `stroke-dividers` | 4 | 17 | 0, 8 | - | - |
| `stroke-fields` | 5 | 17 | 0, 8 | - | - |
| `stroke-buttons` | 3 | 17 | 0, 8 | - | - |
| `stroke-options` | 4 | 17 | 0, 8 | - | - |
| `stroke-tracks` | 3 | 17 | 0, 8 | - | - |
| `stroke-tags` | 4 | 17 | 0, 8 | - | - |
| `stroke-media` | 2 | 17 | 0, 8 | - | - |
| `focus-ring` | hug | 5 | gap, halo, inset, bold | - | gap, halo, inset, bold |
| `stroke-hover` | 2 | 5 | 0, 1, 3, 4 | - | - |
| `selected-stroke` | 2 | 3 | 1, 3 | 3, 1 | 1 |
| `selected-tint` | none | 3 | tint, neutral | - | - |
| `fill-hover` | 50 | 76 | 25, 100 | - | - |
| `fill-selected` | 25 | 101 | 0, 100 | - | - |
| `fill-pressed` | 100 | 76 | 25 | - | - |
| `danger-hover` | tint | 2 | neutral | - | - |
| `motion` | 210 | 11 | 0, 300 | - | motion 210, 0, 30, 90, 150, 300 |
| `easing` | subtle | 5 | standard, snappy, gentle, spring | - | motion standard, snappy, gentle, spring |
| `feedback` | subtle | 3 | off, pronounced | - | motion off, pronounced |
| `contrast` | unset | 9 | 0, 4, 8 | 8 | 8 |
| `pills` | unset | set | none, all | none, all | - |
| `material` | unset | 7 | none, glass, tactile, jelly, soft, aero, glow | - | - |

### (b) Type styles

| Item | Result |
|---|---|
| 11 ramp roles × 15 type/density pairs (`ramp.mjs`) | measured; T-08, else pass |
| Role use in `packages/styles/src` | T-08 |
| Literal sizes, lines, weights, tracking in component CSS (`static.txt`) | pass: 5 lines, each documented or a trick |
| The same in app CSS | T-09 |
| Weights: 400 / 500 / 600 and Regular weight | T-01, T-02, T-06; Regular weight's stops not rendered |
| Type census, 125 families, light (41 styles) | pass, except T-02 (demos do not show it) |
| Census in dark | not run: type is the same CSS in both modes. Seven dark screens saved, Table's inspected |
| Screens: Home, Components, Button, Table, Feed, Chat, Settings, Themes, Typography, Tokens, Colors, Docs, References | T-01, T-04 to T-07 |
| Component Documentation tab | not checked: the auditor's link opened Preview instead |
| Settings link | `#…/settings/typography` and `#…/themes` gave the same census, so the group page itself is not confirmed |
| Icon and text centering: Button, Menu, Input, Tabs, Badge, Tag, Nav, rows, at 12, 13, 16 | T-03; controls pass |
| Icon and text at 14 and 15, and at densities 28 and 36 | not measured |
| Tabular figures (captures and CSS) | pass |
| Line length and wrapping | T-10 |
| Truncation | T-11 (CSS and source read; not every component forced to overflow) |
| Hyphenation | none declared anywhere; no fault seen |
| Font loading and fallback | T-12, T-13 |
| Area Serif: use, metrics, pairing | T-14; pass on x-height |

### (c) Icon families

963 sources (12 aliases) plus 101 turned names: 1,064 names, all seen on contact sheets in both styles.

| Category | Names | Sources | Result |
|---|---|---|---|
| Arrows | 45 | 15 | pass |
| Chevrons | 26 | 9 | pass |
| Undo & transfer | 23 | 19 | pass |
| Marks & symbols | 27 | 27 | finding: I-08 |
| Status & alerts | 24 | 23 | finding: I-13 (keywords) |
| Controls | 42 | 37 | pass |
| View & zoom | 23 | 21 | pass |
| Layout & panels | 46 | 38 | pass |
| Edit & clipboard | 21 | 21 | name only: icons/O-3 |
| Draw & color | 23 | 23 | pass |
| Type | 44 | 44 | pass |
| Lists & paragraphs | 23 | 21 | finding: I-13 (keywords) |
| Design tools | 127 | 102 | pass |
| Shapes | 15 | 14 | pass |
| Files & documents | 45 | 45 | finding: I-03; names icons/O-2, icons/O-3 |
| Folders & storage | 34 | 34 | finding: I-04, I-06, I-13; name icons/O-2 |
| Chat & mail | 36 | 36 | finding: I-06; name icons/O-3 |
| People | 25 | 25 | pass |
| Reactions | 25 | 24 | finding: I-13 (keywords) |
| AI & agents | 14 | 14 | pass |
| Media | 49 | 47 | finding: I-13 (keywords) |
| Devices | 30 | 30 | finding: I-07; name icons/O-3 |
| Keys | 13 | 10 | pass |
| Signal & power | 23 | 23 | pass |
| Code | 35 | 35 | finding: I-13 (keywords) |
| Data & charts | 12 | 12 | name only: icons/O-3 |
| Places & travel | 49 | 49 | finding: I-09 |
| Security | 19 | 19 | finding: I-13; name icons/O-2 |
| Time & calendar | 20 | 20 | finding: I-06 |
| Commerce | 28 | 28 | finding: I-10 |
| Weather & nature | 31 | 31 | name only: icons/O-3 |
| Science | 17 | 17 | pass |
| Objects | 50 | 50 | pass |

Since the audit: 13 icons were redrawn and approved, 13 were renamed with their old names kept, and the drawing rules match the current system. Fourteen more were redrawn on 2026-12-28 (P3-10), in review; the dots of `cake`, `clip-content`, `midi` and `mosque` are kept exceptions.

Not checked in the audit: 20 px renders, the 10 explore and 7 status drawings, dark mode, icons in the running app.

### (d) Component families

One row per stylesheet: 129 families. Each cell merges the auditor's rows for that family's variants and sizes. IDs are findings; `pass` means none; `NC` means not checked; `(NC 4/6)` means 4 of 6 variant and size rows were not checked; `*` means some rows were checked in part (one size, rest state only, source or the gallery only). The auditors marked some families with no states of their own as not checked under States; those count as NC. In Motion, `*` means read in the stylesheet and swept in the app, not driven, and `none` means no motion of its own. `~` means the tile or settings sweep filled at least one cell the auditors left: measured by script on a tile that shows that variant and size, not judged by eye. The auditors swept settings at a few extremes; the later settings sweep is in (a). `SW-` and `SS-` findings sit under States and Settings. Tiles is the number of gallery tiles swept, and the theme in which someone looked at the family's sheet. `slider` includes Slider range, `choice` is Checkbox and Radio, `token` is Code's token form. "Cross-family" lists findings the shared audits made on that family.

| Family | Batch | Anatomy | Completeness | States | Content | Behavior | Settings | API | Examples | Motion | Cross-family | Tiles | Now |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| abbreviation | Status | pass | pass | pass | pass | pass | pass | pass | pass | none | – | 1, not viewed | checked |
| accordion | Rows | pass | pass | pass | pass | R-25 | pass | R-19, R-20 | pass | M-02, M-07 | – | 10, dark | checked |
| alert | Status | ST-05 | pass | ST-12, ST-01 | pass | ST-01 | ST-15 | pass | ST-20, ST-21 | pass* | T-03, S4, S2 | 16, light | checked |
| alignment-picker | Pickers | pass | pass | SW-10 | pass | pass | SS-07* | PK-29 | PK-25 | pass* | space/P3-4, space/P3-7 | 6, light | checked |
| approval | Chat and design cards | pass | pass | CD-15 | pass | pass | SS-15, SS-19 | pass | pass | pass* | X-10, space/P3-2 | 9, not viewed | checked |
| asset-card | Chat and design cards | pass~ | pass | CD-27 | pass | pass | pass | pass | CD-16 | M-04* | C-12, K-12, K-13 | 34, not viewed | checked; owner: K-12 |
| asset-row | Rows | pass | pass | pass~ | pass | pass | pass | pass | pass | none | X-19 | 5, not viewed | checked |
| attachment | Chat and design cards | pass (NC 1/13) | pass (NC 1/13) | pass (NC 1/13) | pass (NC 1/13) | CD-5 (NC 1/13) | CD-3 (NC 1/13) | pass (NC 1/13) | pass (NC 1/13) | M-04* | space/P3-7 | 7, not viewed | checked |
| avatar | Status | pass (NC 1/21) | pass | pass | ST-07 (NC 1/21) | pass | ST-07 (NC 1/21) | ST-19 | ST-21 | none | – | 14, light | checked |
| badge | Status | ST-26 (NC 1/20) | pass | ST-24, ST-06 (NC 1/20) | ST-22 (NC 1/20) | pass | ST-11 (NC 1/20) | ST-23 | ST-21, ST-23 | pass* | C-02, C-09, C-10, S3, space/P3-5 | 85, not viewed | checked |
| badge-group | Status | pass | pass | pass | pass | pass | ST-25 | ST-19 | pass | none | – | 4, not viewed | checked |
| board | Data | pass | pass | DA-11, DA-01, SW-06 | pass | DA-32 | pass~ | pass* | DA-31 | M-04* | K-01, T-03, S7, C-09, space/P3-7, S2 | 13, dark | checked |
| box-field | Fields | pass | pass | pass~ | pass (NC 2/3) | pass* | pass~ | pass | pass | none | – | 10, not viewed | checked |
| box-model | Chat and design cards | pass | pass | pass | CD-30 | pass | CD-30 | pass | CD-16 | none | – | 4, not viewed | checked |
| breadcrumb | Rows | pass | pass | pass | R-13 | R-24 | pass | pass | pass | pass* | T-03 | 3, dark | checked |
| button | Actions | pass* | pass | A10, A21* | A8 | pass* | A14, A21, SS-10 (NC 1/13) | pass | A16 | pass | C-04, C-06, S4, K-11 | 45, light | checked |
| button-group | Actions | pass | pass | A5, A11 | A8 | pass | pass | pass | A16 | none | X-21 | 11, not viewed | checked |
| calendar | Pickers | PK-7 | pass | PK-21 | pass | PK-10 | SS-21* | PK-5, PK-22 | PK-25 | pass* | C-04, S2, S4, CD-1 | 15, dark | checked |
| card | Data | pass (NC 6/12) | pass | DA-30 (NC 6/12)~ | pass (NC 8/12)* | DA-32 (NC 6/12) | pass (NC 6/12)~ | DA-13 | DA-14, DA-31 (NC 6/12) | M-04* | S3, space/P3-1, K-06, K-12 | 26, not viewed | checked; owner: K-12 |
| chart | Data | DA-23 | pass | DA-23 (NC 8/15) | DA-05, DA-23 (NC 10/15)* | DA-04, DA-15, DA-24 (NC 8/15) | SS-05 (NC 8/15)~ | DA-33* | DA-31 | none | C-12 | 16, light | checked |
| chip | Actions | pass* | pass | A9* | A8 | A12, A9* | pass | A15 | pass | pass* | C-10 | 24, not viewed | checked |
| choice | Fields | fields/F-10b (NC 14/36) | pass | SW-05, SW-12 (NC 14/36)~ | fields/F-10b (NC 32/36) | fields/F-21* | SS-03, SS-04, SS-16 (NC 14/36)~ | pass | pass (NC 14/36) | M-14 | C-02, I-02, X-02, space/P3-1, K-07, K-12 | 49 (Checkbox 28, Radio 21), light | checked; owner: K-12, C7A-05 |
| citation | Data | pass | pass | pass | DA-27 | pass | SS-17, SS-18~ | pass* | pass | pass* | C-07 | 9, not viewed | checked |
| code | Data | pass | pass | DA-29 | DA-06 | pass | pass~ | pass* | pass | none | – | 6, not viewed | checked |
| code-block | Data | DA-07, DA-09 | pass | SW-08 (NC 1/4)~ | DA-06, DA-08* | DA-25, DA-34 | pass (NC 1/4)~ | DA-13, DA-26 | DA-07, DA-31 | M-04 | C-02, S2, K-06 | 17, dark | checked |
| color-field | Fields | pass (NC 2/6) | pass | fields/F-11, fields/F-10, fields/F-13 (NC 2/6)~ | pass (NC 4/6) | fields/F-15* | pass (NC 2/6)~ | fields/F-15 | pass | none | X-01 | 9, not viewed | checked; owner: SS-13 |
| color-picker | Pickers | PK-8, PK-11, PK-15 | pass | SW-01, SW-09 | PK-11 | PK-18, PK-20, PK-26 | PK-27, SS-06* | PK-20 | PK-25 | pass* | S2, space/P3-1 | 16, dark | checked |
| color-swatch | Pickers | pass | pass | pass | pass | pass | pass~ | pass | pass | none | – | 5, not viewed | checked |
| color-swatch-picker | Pickers | PK-15 | pass | SW-01 | PK-28 | pass | pass* | PK-29 | PK-24 | pass* | – | 6, dark | checked |
| combobox | Pickers | PK-12, PK-13 | pass | SW-07 | PK-14 | pass | pass* | PK-22 | PK-23, PK-24 | none | X-01, X-07, S1 | 12, light | checked |
| command-palette | Floating surfaces | pass | pass | pass~ | floating/F-12 | pass (NC 1/2) | floating/F-12~ | floating/F-22 | NC | pass* | – | 8, not viewed | checked |
| composer | Chat and design cards | pass | pass* | CD-12 | CD-13 | CD-10 | SS-15 | pass | pass | pass* | S3, X-10, X-17, space/P3-2 | 16, not viewed | checked |
| composer-menu | Floating surfaces | floating/F-15 | pass | pass | pass | NC | pass | floating/F-23 | NC | none | – | 4, not viewed | checked |
| confirm-dialog | Floating surfaces | pass (NC 1/2) | pass | floating/F-07 | pass (NC 1/2) | floating/F-01, floating/F-07 | pass~ | floating/F-17 | floating/F-20 | none | space/P3-1 | 3, not viewed | checked |
| context-menu | Floating surfaces | pass | pass | SW-02 (NC 1/1) | NC | floating/F-09, floating/F-10 | NC | pass | floating/F-20 | pass | – | 4, dark | checked |
| copy-button | Actions | pass | pass | actions/O2 | A8 | pass | pass | pass | A16 | pass | – | 8, not viewed | checked |
| count | Status | ST-08 | pass | ST-24 | ST-25 | pass | SS-02 | pass | ST-21 | none | space/P3-5 | 11, not viewed | checked |
| custom-select | Pickers | PK-16 | pass | pass | PK-6, PK-9 | pass | PK-9* | pass | pass | pass | K-05 | 20, light | checked |
| date-picker | Pickers | pass | pass | pass | pass | PK-3, PK-4, PK-5 | SS-21* | PK-22 | PK-24 | pass | K-05, space/P3-6 | 14, light | checked |
| date-range-picker | Pickers | PK-17 | pass | pickers/OD-1 | pass | PK-3, PK-5 | SS-21* | PK-22 | PK-24 | none | – | 9, not viewed | checked |
| description-list | Rows | R-15 | pass | pass (NC 1/3)~ | pass (NC 1/3) | pass (NC 1/3) | SS-18 (NC 1/3) | pass | pass | M-06 | T-03 | 9, not viewed | checked |
| design-card | Chat and design cards | pass (NC 3/24) | pass | CD-24, CD-25 (NC 3/24) | CD-26 | pass | pass (NC 4/24)~ | pass | CD-16 | M-04* | C-01, C-13, T-03, K-13 | 8, light | checked; owner: RV2-03 |
| dialog | Floating surfaces | pass | pass | pass~ | pass (NC 2/3) | floating/F-01 | floating/F-13, SS-18~ | pass | NC | M-13 | K-06, space/P3-1 | 11, not viewed | checked |
| drawer | Floating surfaces | pass | pass | pass (NC 4/5)~ | pass (NC 3/5) | floating/F-01 (NC 1/5) | floating/F-13 (NC 3/5) | floating/F-21 | NC | M-08, M-15 | space/P3-1 | 8, not viewed | checked |
| edit-summary | Chat and design cards | CD-6, CD-8 | pass | CD-2 | CD-20 | CD-5, CD-21 | pass | CD-21 | CD-16 | M-04, M-06 | C-02, T-03, S2, K-05 | 6, not viewed | checked |
| editable-text | Fields | pass (NC 1/4) | pass | pass | pass | pass (NC 3/4)* | pass (NC 1/4)~ | fields/F-27 | pass | pass* | K-13 | 7, not viewed | checked |
| empty-state | Status | pass | pass | pass | ST-14 | pass | pass | pass | ST-21 | none | – | 6, not viewed | checked |
| field | Fields | pass (NC 2/4) | pass | pass (NC 2/4) | pass (NC 3/4) | fields/F-05, fields/F-07* | pass (NC 2/4)~ | pass | pass | none | C-02, T-03 | 14, not viewed | checked |
| figure | Data | pass | pass | pass | DA-28 | pass | pass~ | pass* | pass | none | – | 3, not viewed | checked |
| file-image | Chat and design cards | pass | pass | pass | pass | pass | pass | pass | CD-16 | none | – | 5, not viewed | checked |
| file-page | Chat and design cards | CD-28 | pass | pass | pass | pass | SS-16 | pass | CD-16 | none | – | 6, not viewed | checked |
| file-tile | Chat and design cards | pass | pass | chat-design/OD-4 | pass | pass | SS-01, SS-15 | pass | CD-16 | none | – | 9, not viewed | checked |
| file-upload | Fields | pass | pass | fields/F-16 | fields/F-26 (NC 2/5) | fields/F-03, fields/F-07 | SS-18~ | fields/F-03, fields/F-07 | fields/F-03 | pass* | C-02, T-03 | 8, not viewed | checked |
| filter-bar | Pickers | PK-31 | pass | pass | pass | pass | SS-01* | pass | pass | none | – | 4, not viewed | checked |
| folder | Chat and design cards | CD-28 | pass | CD-29 | pass | pass | SS-16 | pass | CD-16 | pass* | – | 7, not viewed | checked |
| hatnote | Status | pass | pass | pass | pass | pass | pass | pass | pass | none | – | 1, not viewed | checked |
| hover-card | Floating surfaces | pass | pass | pass | floating/F-06 | pass | pass | floating/F-19 | NC | none | T-03, K-07 | 4, not viewed | checked |
| indicator | Status | pass (NC 1/11) | pass | ST-03* | ST-25 (NC 1/11) | ST-04 | ST-03, ST-04 (NC 1/11) | pass | ST-20 | M-10 | – | 37, not viewed | checked |
| inline-list | Rows | pass | pass | pass~ | pass (NC 1/2) | pass (NC 1/2) | SS-18~ | pass | pass | none | T-03 | 5, not viewed | checked |
| input | Fields | pass (NC 2/6) | pass | fields/F-13, SW-07 (NC 2/6)~ | pass (NC 4/6) | pass* | SS-16 (NC 2/6)~ | pass | pass | pass | C-08, S1, X-01 | 25, not viewed | checked |
| input-group | Fields | pass (NC 2/6) | pass | fields/F-11, fields/F-12, fields/F-13, SW-04 (NC 2/6)~ | fields/F-26 (NC 4/6) | pass* | pass (NC 2/6)~ | fields/F-12 | pass | none | – | 12, dark | checked |
| kbd | Status | pass (NC 2/6) | pass | ST-24, ST-02 | pass | pass | ST-11 | pass | ST-21 | none | C-10, K-07, space/P3-5 | 18, not viewed | checked |
| link | Actions | pass~ | pass | pass~ | pass | pass | pass~ | pass | A16 | pass* | C-21 | 15, not viewed | checked |
| link-groups | Actions | pass~ | pass | pass | pass | pass | pass | pass | A16 | none | – | 2, not viewed | checked |
| list-box | Pickers | pass | pass | SW-03 | pass* | PK-19 | SS-01, SS-02* | pass | pass | none | X-18 | 8, dark | checked |
| mention | Data | pass | pass | DA-12, DA-16 | DA-27 | pass | pass | DA-12 | pass | pass* | – | 13, light | checked |
| menu | Floating surfaces | floating/F-02 | pass | pass~ | floating/F-04 (NC 1/3) | floating/F-16, floating/F-09, floating/F-10, floating/F-03 | floating/F-03~ | pass | NC | M-12 | X-04 | 17, dark | checked; owner: PR-11, RV3-02 |
| message | Chat and design cards | CD-6 | pass* | pass | CD-14 | pass | SS-18 | pass | pass | M-04* | T-02, T-03 | 8, light | checked |
| meter | Status | pass | pass | pass | ST-27 | ST-10 | ST-10, SS-11 | pass | pass | none | K-13 | 10, not viewed | checked |
| model-picker | Pickers | pass | pass | pass | pass | pass | pass* | PK-30 | pass* | none | – | 3, not viewed | checked |
| nav | Rows | pass | R-22 | R-05, SW-10* | R-03, R-09 | R-12 | SS-02 | R-20 | R-22 | M-04, M-16 | K-05 | 18, dark | checked |
| number-field | Fields | pass (NC 2/7) | pass | fields/F-13, SW-07 (NC 2/7)~ | fields/F-09, fields/F-25 (NC 5/7) | fields/F-08, fields/F-14* | SS-16 (NC 2/7)~ | fields/F-14 | pass | pass* | S1, S6, I-05, X-22 | 20, light | checked |
| otp-field | Fields | pass (NC 2/6) | pass | fields/F-13 (NC 2/6)~ | fields/F-04, fields/F-09 (NC 4/6) | fields/F-24* | SS-16, SS-20 (NC 2/6)~ | pass | pass | M-05* | – | 16, dark | checked |
| overlay | Floating surfaces | pass | pass | pass | floating/F-05 | floating/F-03 | floating/F-03 | pass | floating/F-20 | pass | M-12 | not reached | checked |
| page-header | Rows | pass | pass | pass~ | pass (NC 2/3) | pass | pass~ | R-19, R-21 | pass | none | – | 7, not viewed | checked |
| pagination | Rows | pass (NC 1/5) | pass (NC 1/5) | pass (NC 1/5) | R-07 (NC 1/5) | pass (NC 1/5) | pass (NC 1/5) | pass | R-22 | pass* | S2, X-12 | 10, dark | checked |
| panel | Rows | R-06 | pass | SW-02, SW-08 | pass | R-16 | SS-12, SS-13 | R-19, R-20, R-21 | pass | M-04* | S2, S3, X-05, X-06, X-11 | 14, light | checked |
| password-field | Fields | pass (NC 2/6) | pass | fields/F-13, SW-07 (NC 2/6)~ | pass (NC 4/6) | pass* | pass (NC 2/6)~ | pass | pass | none | S1, X-01 | 11, light | checked |
| plan | Chat and design cards | CD-9, CD-7, CD-8 | pass | chat-design/OD-3 | CD-1 | pass | pass | pass | CD-16 | M-07 | I-02, T-03, S2, X-10 | 6, light | checked |
| popover | Floating surfaces | floating/F-08 | pass | pass | floating/F-05, floating/F-06, floating/F-08* | floating/F-11 | floating/F-13, SS-18 (NC 1/3)~ | floating/F-19* | NC | pass | X-20, space/P3-1 | 10, light | checked |
| popup | Floating surfaces | pass | pass | pass | floating/F-05 | pass | pass | pass | pass | none | – | not reached | checked |
| presence | Status | pass | pass | ST-03, ST-16 | pass | pass | ST-03 | ST-28 | ST-21 | none | – | inside Avatar and Indicator | checked |
| preview-frame | Chat and design cards | pass | pass | pass | pass | pass | pass | pass | pass | none | – | not reached | checked |
| progress | Status | pass | pass | pass | pass | pass | SS-11 | ST-17 | ST-21 | pass | – | 7, dark | checked |
| prompt-suggestions | Chat and design cards | pass | pass | pass | pass | CD-5 | pass | CD-17 | CD-16 | M-04* | S2 | 4, not viewed | checked |
| property-list | Rows | pass | pass | SW-08* | pass | pass* | SS-13 | pass | pass | M-04* | X-06 | 3, light | checked; owner: SS-13 |
| queue | Chat and design cards | CD-6 | pass* | CD-11, CD-18 | pass | CD-5, CD-19 | pass | CD-17 | pass | M-04, M-07 | T-03, S2, K-05, X-10 | 4, dark | checked |
| reference-list | Rows | pass | pass | pass | pass | pass | SS-18 | R-19 | pass | none | – | 5, not viewed | checked |
| scroll-area | Rows | pass | pass | pass | pass (NC 1/2) | R-16b | pass~ | pass | pass | M-04* | space/P3-3 | 5, not viewed | checked |
| scroll-to-latest | Chat and design cards | pass | pass | pass | pass | pass | pass | pass | pass | M-09 | – | 1, light | checked |
| search-field | Fields | pass (NC 2/6) | pass | fields/F-13 (NC 2/6)~ | pass (NC 4/6) | pass* | pass (NC 2/6)~ | pass | pass | none | S1, X-01 | 10, not viewed | checked |
| section-heading | Rows | pass | pass | pass~ | pass | pass | pass | R-19, R-21 | pass | none | – | 3, not viewed | checked |
| segmented | Actions | A2 | pass | SW-06, SW-10 | A2, A8 | pass | pass | pass | pass | M-14 | S3, X-03 | 8, light | checked |
| select | Pickers | PK-1 | pass | pass | PK-2 | pass | SS-16* | pass | PK-24 | pass* | I-01, X-01 | 11, light | checked; owner: RV2-06 |
| selection-bar | Rows | pass | pass | pass | pass | pass | pass | pass | pass | none | S8, X-12 | 3, light | checked |
| separator | Rows | pass | pass | pass (NC 1/4)~ | NC | NC | pass (NC 1/4)~ | pass | R-26 (NC 1/4) | none | – | 5, not viewed | checked |
| setting-row | Rows | pass | pass | pass | R-01 | R-02 | R-01 | R-19 | pass | M-04* | T-03, X-08 | 9, dark | checked |
| shortcut-list | Rows | pass | pass | pass~ | R-17 | pass | pass | R-19 | pass | none | – | 5, not viewed | checked |
| skeleton | Status | pass (NC 2/7) | pass | pass (NC 2/7) | pass | pass | ST-10, status/D-3 (NC 2/7) | pass | ST-21 | pass | – | 11, not viewed | checked |
| slider | Fields | fields/F-22, fields/F-18 (NC 4/21)* | pass | fields/F-17, fields/F-04b, fields/F-18 (NC 10/21)~ | fields/F-26 (NC 19/21) | fields/F-01, fields/F-02, fields/F-05 (NC 1/21)* | fields/F-04b, SS-11 (NC 10/21)~ | fields/F-02, fields/F-05 | pass | M-01 | S3, X-08 | 27, light | checked |
| spinner | Status | pass | pass | pass | pass | pass | SS-11 | pass | ST-21 | pass | – | 18, not viewed | checked |
| split-button | Actions | pass | pass | A3, actions/O1 | pass | A6* | A13* | A6, A15 | A16, A17 | pass* | – | 12, light | checked |
| splitter | Rows | pass | pass | pass~ | pass (NC 1/2) | R-16, rows/D-3 (NC 1/2) | pass~ | pass | pass | pass | – | 4, not viewed | checked |
| stack | Rows | pass | pass | pass~ | NC | NC | pass~ | pass | pass | none | – | 13, not viewed | checked |
| step | Rows | pass | pass | pass~ | pass (NC 1/2) | pass (NC 1/2) | pass~ | R-20 | pass | M-07 | T-03, X-09 | 12, not viewed | checked |
| stepper | Rows | pass | pass | pass* | R-08 | pass | R-08, SS-02, SS-18 | pass | pass | pass* | T-03 | 8, dark | checked |
| surface | Data | pass (NC 4/9) | pass | pass | pass (NC 4/9)* | pass | pass (NC 4/9)~* | DA-35* | pass (NC 4/9) | none | S3, space/P3-1 | 10, not viewed | checked |
| switch | Fields | pass (NC 7/13) | pass | fields/F-17 (NC 8/13)~ | pass (NC 12/13) | pass* | SS-08, SS-09, SS-11 (NC 8/13)~ | pass | pass | M-14 | – | 22, light | checked |
| table | Data | DA-03, DA-17, DA-18, DA-19 | pass | DA-02, DA-10, DA-20 (NC 2/7)~* | DA-21 (NC 5/7) | DA-22, DA-04 | DA-03 (NC 2/7)~* | DA-33* | DA-31 | M-04* | T-03, X-02 | 14, dark | checked |
| table-of-contents | Rows | pass | pass | SW-10 | R-03 | pass | pass | pass | pass | none | – | 4, light | checked |
| tabs | Rows | R-23 (NC 1/8) | R-22 (NC 1/8) | R-11, SW-10 (NC 1/8)* | pass (NC 1/8) | R-10 (NC 1/8)* | SS-01 (NC 1/8) | pass | R-22 | M-14 | C-12, X-05, X-15 | 11, dark | checked |
| tag | Status | ST-08 | pass | pass | pass | pass | pass | pass | ST-20 | pass* | C-10, C-11, space/P3-5 | 16, light | checked |
| tag-picker | Pickers | pass | pass | SW-07, pickers/OD-1 | pass | pass | pass* | PK-22 | PK-24 | pass* | – | 12, dark | checked |
| textarea | Fields | pass (NC 3/8) | pass | fields/F-13 (NC 3/8)~ | NC | pass (NC 2/8)* | SS-16 (NC 3/8)~ | pass | pass (NC 2/8) | none | K-13 | 13, dark | checked |
| time-field | Fields | pass (NC 2/6) | pass | fields/F-23, fields/F-13, SW-07 (NC 2/6)~ | fields/F-09, fields/F-19 (NC 4/6) | fields/F-06, fields/F-14* | pass (NC 2/6)~ | fields/F-06, fields/F-14, fields/F-20 | fields/F-20 | none | S1 | 15, dark | checked |
| timeline | Data | pass | pass | pass | pass | pass | SS-11 | DA-35* | DA-31 | none | T-03 | 5, light | checked |
| timestamp | Status | pass | pass | pass | pass | pass | pass | ST-18 | ST-21 | none | – | 1, not viewed | checked |
| titlebar | Rows | pass | pass | pass (NC 1/4)~ | pass (NC 1/4) | pass (NC 1/4) | SS-02 (NC 1/4) | pass | R-22 | none | X-06 | 4, not viewed | checked; owner: C7A-11 |
| toast | Floating surfaces | pass | pass | pass | floating/F-14 (NC 1/3) | pass (NC 1/3) | pass (NC 1/3)~ | pass | NC | M-03 | S2, S4, X-14 | 12, light | checked; owner: RV2-16 |
| toggle-group | Actions | pass | pass | SW-06 | A4 (NC 6/9) | pass | SS-15 | pass | A16 | none | S3 | 10, light | checked |
| toggletip | Floating surfaces | pass | pass | pass~ | NC | pass (NC 1/2) | pass~ | floating/F-18 | floating/F-20 | pass* | – | 6, not viewed | checked |
| token | Status | ST-09 (NC 1/4) | pass | pass (NC 1/4) | pass (NC 1/4) | pass | ST-10 (NC 1/4) | pass | ST-09 | none | – | not reached | checked |
| token-row | Rows | R-18 | pass | pass | R-17 | pass | SS-17 | pass | pass | pass* | C-12 | 6, not viewed | checked |
| toolbar | Actions | pass~ | pass | pass~ | A19 (NC 2/8) | pass (NC 2/8) | pass~ | A15 | pass | M-04* | X-06 | 10, dark | checked |
| tooltip | Floating surfaces | pass | pass | pass | pass (NC 1/2) | pass | pass (NC 1/2) | floating/F-19 | floating/F-20 | none | – | 8, dark | checked |
| tree-view | Rows | R-14 (NC 1/4) | pass (NC 1/4) | R-05, SW-02 (NC 1/4) | R-03, R-04 (NC 1/4) | pass (NC 1/4) | SS-02, SS-14, SS-15 (NC 1/4) | R-20 | R-04, R-22 | M-04* | I-02 | 11, dark | checked |
| turn-notice | Status | ST-13 | pass | pass | ST-13 | pass | SS-18 | pass | pass | none | T-03 | 3, not viewed | checked |
| video-player | Chat and design cards | pass | pass* | SW-11 (NC 3/6) | pass | CD-4, CD-22 | pass (NC 3/6)~ | CD-23 | CD-16 | M-11* | S2 | 6, dark | checked |
| zoom-control | Actions | pass | pass | A7 | A8 | A1, A7 | pass | A7 | A18 | none | – | 5, not viewed | checked |

The source tables hold 5,664 cells. The auditors left 774 not checked; the sweeps filled 232 (Anatomy 12, States 88, Settings 132), so 542 were left not checked by the audit and 272 checked in part. Left then, by column: Anatomy 73 of 708, Completeness 4 of 708, States 92 of 708, Content 179 of 708, Behavior 41 of 708, Settings 103 of 708, API 1 of 708, Examples 49 of 708.

Four of the 129 stylesheet families were not reached by either sweep: `overlay`, `popup`, `preview-frame` and `token`. The sweeps cover the 125 families on the Components overview,
and these have no entry there: Overlay and Popup are shared parts, seen only inside Menu, Dialog and other hosts; Preview frame is deprecated and folded into Asset card; Token is Code's token form.
Two more stylesheets have no entry of their own but were reached: `choice` through Checkbox and Radio, `presence` through Avatar and Indicator. (125 is 129 less these six, plus Checkbox and Radio.)

**The coverage pass (2026-12-27)** checked 441 of the 542, by measurement in a headless browser with its own examples, so 101 were left then:
Anatomy 35 (was 73), Completeness 3 (was 4), States 13 (was 92), Content 18 (was 179), Behavior 11 (was 41), Settings 4 (was 103), API 0 (was 1), Examples 17 (was 49). A cell counts as checked only where an audit's table names that family, variant and column; a few of the 441 were checked in part
(Step's toggle by pointer only; Drawer's settings on one non-modal form). By family:

- `choice`: anatomy 14, examples 14
- `context-menu`: states 1
- `dialog`: content 1
- `drawer`: states 4, content 1
- `editable-text`: anatomy 1, settings 1
- `field`: anatomy 2, states 2
- `inline-list`: behavior 1
- `pagination`: anatomy 1, completeness 1
- `separator`: states 1, content 4, behavior 4, examples 1
- `skeleton`: states 2
- `slider`: anatomy 4, content 8
- `stack`: content 1, behavior 1
- `switch`: anatomy 7
- `tabs`: anatomy 1, completeness 1
- `textarea`: anatomy 3, states 2, content 2, behavior 2, settings 2, examples 2
- `titlebar`: behavior 1
- `toast`: behavior 1, settings 1
- `token`: anatomy 1, states 1
- `toolbar`: content 1, behavior 1
- `tree-view`: anatomy 1, completeness 1

**The pass of 2026-12-30** checked all 101, on fixtures of the built components and the gallery's tiles (`.cache/system-review/phase7/coverage.md` has a row for each): **0 are left**. It found C7A-01 to C7A-13.

The largest groups were large choice cards and the sizes with no tile, whose shape was swept but not signed off as Anatomy, and their gallery examples.

Still open after the audit's sweeps, before the coverage pass; the later work closed some of it:

- Variants or sizes with no tile, most of the open Anatomy, States and Settings cells: soft fields at sm and lg, Slider track and bar at sm and lg, choice cards at lg, card layouts away from md, chart kinds away from md.
- Content, Behavior, Completeness, API and Examples cells: the sweeps did not test these, so they stand as the auditors left them.
- 67 families' tile sheets were rendered but not looked at; 58 were viewed, in one theme each, 30 of them reduced.
- Content behind a trigger (closed menus, dialogs, drawers, popovers) was measured only where a tile shows it open.
- States: Property list's Effects tile in light; hover and press on Chart's hidden table and Slider range; seven controls with no usable click point (`findings/sweep-tiles.md`, section 1).
- Settings: hover and press across settings, geometry in dark, UI scale, exact brand colors. The static copy cannot show faults in what React measures (sliding plates, overflow counts, virtual rows).
- Forced colors: emulated in Chromium at the defaults for all 125 families, never on Windows.
- Touch, a real screen reader, Safari, Firefox and 200% zoom: no family. Window widths other than 1440: not swept.
- Documentation entries were searched for claims, not read line by line.

### (e) Motion, cohesion, code and open source

Motion logic:

| Where | Result |
|---|---|
| overlay.ts placement, origin, `data-opened-by`, scroll follow | pass; anchor gone is M-12 |
| Overlays.tsx tooltip timing · Menu.tsx submenu intent · HoverCard | pass, live |
| Toaster.tsx (FLIP, removal, host move) | M-03; stacking and dismiss pass |
| Drawer.tsx swipe | pass; M-15 |
| Slider.tsx click, drag | logic passes; unreachable by pointer (M-01) |
| Splitter.tsx drag | pass |
| ScrollToLatest.tsx smooth scroll | pass: jumps under reduced motion |
| timing.ts constants | pass, except `LOADING.minVisible` (M-17) |
| CommandPalette, ContextMenu waiting on `animation.finished` before resetting | read only; they reset content after the exit, no input waits on it |
| VideoPlayer idle timer, ScrollArea hide timer, Chip, TagPicker, NumberField repeat | read only |

Cohesion groups (renders under `renders/cohesion/`):

| Group | Families | Result | Render |
|---|---|---|---|
| Buttons and triggers | button, copy-button, split-button, button-group, toggle-group, segmented, chip, model-picker, zoom-control, tabs, pagination, toolbar, choice* | finding: X-03, X-05, X-15 | `sheet-buttons-{light,dark}.png` |
| Fields | input, search-field, number-field, password-field, otp-field, time-field, color-field, select, custom-select, combobox, date-picker, date-range-picker, tag-picker, input-group, box-field, textarea, composer, field, alignment-picker, slider | finding: X-01, X-07, X-08, X-16, X-17 | `sheet-fields-{light,dark}.png`, `probe-light.png` |
| Rows and lists | menu, list-box, nav, tree-view, table, setting-row, asset-row, token-row, property-list, shortcut-list, description-list, prompt-suggestions, accordion, plan, queue, step, edit-summary, file-upload, timeline | finding: X-02, X-04, X-06, X-09, X-13, X-18, X-19 | `sheet-rows-{light,dark}.png` |
| Floating surfaces | menu, context-menu, popover, popup, overlay, tooltip, toggletip, hover-card, dialog, confirm-dialog, drawer, command-palette, toast, composer-menu, calendar, color-picker, selection-bar | finding: X-12, X-14; geometry passes | `live-*-light.png`, `sheet-floating-{light,dark}.png` |
| Status | badge, badge-group, count, tag, presence, spinner, progress, meter, kbd, indicator, token, code, mention, citation, skeleton, alert, turn-notice | finding: X-14 (Toast); marks pass | `sheet-status-{light,dark}.png` |
| Cards and frames | card, surface, design-card, asset-card, file-tile, file-page, file-image, folder, panel, figure, preview-frame, board, approval, attachment, code-block, plus the framed table, plan, queue, edit-summary, description-list, composer | finding: X-10, X-11 | `sheet-cards-{light,dark}.png` |
| Seen only inside the four screens | titlebar, page-header, breadcrumb, filter-bar, message, stack, scroll-area, link, switch, avatar, color-swatch-picker, color-swatch | finding: X-06, X-12; not measured per size | `screen-*-{light,dark}.png` |

Code:

| Area | tokens | styles | react | icons | output | desktop (as consumer) |
|---|---|---|---|---|---|---|
| 1 Dead code | finding K-08, K-09 | finding K-07 | finding K-08 | pass (scripts only; the 1,064 icons are the product) | finding K-08 | finding K-08 (unused locals only; unused exports not checked) |
| 2 Duplicates, literals | not checked (repeated logic) | finding K-04, K-05, K-15 | finding K-03, K-06 | not checked | not checked | not checked |
| 3 Specificity, wrappers | n/a | finding K-05, K-12 | not checked beyond a grep (needless wrappers need the rendered tree) | n/a | n/a | pass: `check-app-css` 13 known, 0 new |
| 4 API | n/a | n/a | finding K-02, K-10, K-11 | not checked | n/a | n/a |
| 5 Agreement | n/a | finding K-07 | finding K-07, K-13 | n/a | n/a | finding K-13 |
| 6 Size and cost | finding K-09 | measured | finding K-06, K-14 | measured | measured | finding K-16 |

Open source:

| # | Item | Result |
|---|---|---|
| 1 | Licenses, notices, fonts, icon provenance | finding: O-02, O-03, O-04, O-05, O-06 |
| 2 | Package metadata, versions, changelog, community files | finding: O-07, O-08, O-09 |
| 3 | Public API and its documentation | finding: O-10, O-11 (export maps read; not every export's docs) |
| 4 | Secrets | pass: pattern scan of the tree and of all history (`git log --all -p -G`) for GitHub, AWS, Google, Slack, OpenAI/Anthropic, Notion, Figma, npm tokens and private keys: none. No `.env`, key or cookie file ever tracked. A pattern scan, not a dedicated scanner |
| 4 | Personal data | finding: O-01, O-12 |
| 4 | Product captures | pass for the 1,794 JSON captures (distinct text, title and label strings reviewed; signed-in product captures are redacted). Finding for images: O-05 |
| 5 | Leanness | finding: O-13, O-14 |
| 6 | Clean-project install | **partly checked.** Four tarballs packed. Following the README literally (react + styles) failed: O-07. Installing all four, the Vite build, typecheck and page sizes: **not checked**; the permission check refused that command and gave no reason, so its parts were not re-run another way |
| - | Images | sampled about 12 by eye, not all 700+ |

## 10. Candidates

Not defects. Not started, except Code block's controlled fold (DA-26, D-53). Each needs intake first and is the owner's call.

- Button: a link form (`href`) (actions/C1). Button group, Toggle group, Segmented: vertical; a count in an option (actions/C2).
- Link: a visited style (actions/C3). Chip: a maximum width (actions/C4).
- Fields: clear on Input; a growing Textarea; typed date field; date and time picker; formatted entry; a form-level error summary; a maximum number of choices; read-only Slider; label at the start for Checkbox and Radio; translated words for Number field and Box field.
- Select and Custom select: a clear button (pickers/C-1); loading more or a virtual list (pickers/C-2). Tag picker: a limit (pickers/C-3).
- Date pickers: segmented typed date, time with date, typed range (pickers/C-4). Filter bar: remove an item (pickers/C-5).
- Color swatch picker: a "none" choice and a visible label (pickers/C-6). List box: `name` and `required` (pickers/C-7).
- Tabs: an overflow menu or edge cue, icon-only, panels kept mounted. Pagination: `disabled`. Tree view: windowing (I17).
- Menu: link items, a radio group value, open on hover. Dialog: initial and return focus, full screen when small, a close reason. Popover: modal, detached triggers. Tooltip: follow the pointer. Toast: update or promise, placement, a maximum shown.
- New families: Menubar, Navigation menu, Tour.
- Meter: a success tone (status/K-1). Progress: a visible label and value (status/K-2). AvatarGroup: a list behind "+N" (status/K-3). Timestamp: a full date on hover (status/K-4).
- Table: a `selected` prop on a row. Chart: a reference line. Code block: a controlled collapse (DA-26). Board: a line of text in an empty column.
- Composer: a queue button while loading, a character limit (chat-design/CA-1). Message: an edit state (chat-design/CA-2). Queue: reorder and edit (chat-design/CA-3). Video player: buffering, replay, speed, captions (chat-design/CA-4).
- Composition parts the test screens lacked: app shell, reading column, thread (X-S1 to X-S3, X-S6, X-S7).

## 11. Already right

Checked; leave alone.

- The neutral ramp, one ladder for light and dark, the near-black dark page, the contrast gate, the focus ring, disabled and pending paint.
- The type ramp at every density, tabular figures, Area Serif's x-height beside Geist.
- One control ladder (26 / 30 / 38 at the defaults), one field shell, one floating frame, one shadow ramp; no doubled borders in light.
- Arrows, chevrons, keylines and the shared icon bases; the 12 and 10 px cuts; every icon has a category and keywords.
- Motion curves and clocks, interruption, popover origins, press-through during exits, drags; no loop under reduced motion.
- Ink stays fixed on hover, apart from Queue's Retry (CD-18).
- Naming of `value`, `open` and their pairs; refs on 217 of 222 components; no `!important` in component CSS.
- Card and Surface match in corner, inset and gap; Badge, Count, Tag and Kbd share 14 / 18 / 22.
- From the sweeps: neutral hover and press plates agree across families (light 0.940 and 0.913, dark 0.240 and 0.374); light and dark behave alike in every state; no ladder runs backwards.
- Across the settings swept: no overlap, no text outside its box and no child past a rounded parent in 37 geometry combinations, light; text contrast held apart from SS-10, SS-14 and the known IDs; rings clear 3:1 apart from SS-21 and rows marked by a plate.
- Reduced motion and Motion 0 show no movement and no loops; Contrast More draws control edges even with strokes at 0; stroke width 2 leaving Table, Code block and Composer at 1px is a written rule.
- Recorded choices that look odd but stand: Alignment picker's darker edge (A10.3), Tag picker without a chevron, soft Surface in dark, Panel's bar position (B4.2).
- `@area/icons` as the model package: license, changelog, metadata. The secret scan of the tree and all history found none.

## 12. Not verified

No check here covers these. Nothing below is known to be broken unless it says so.

- **A real screen reader.** Names and roles were read from the page only.
- **Safari and Firefox.** Everything ran in Chromium.
- **Real Windows forced colors, and Windows or Linux text.** Forced colors were emulated. Geist is installed on this Mac, so font fallbacks were not seen either.
- **Touch hardware**, including dragging a Slider with a finger and swiping a Toast.
- **Native menu shortcuts** (Command and comma): the test tools can't send them.
- **Installing from the README outside this worktree.** The consumer check builds a small project in a temporary folder on this Mac; no one has followed the README from nothing on another machine.
- **GitHub.** The new lint step has not run there, and rendered baselines have not been compared on Linux. Nothing was pushed.
- **Text on gradient or see-through materials**, beyond the white labels in section 2: the check skips image backgrounds. Looked at in pictures only.
- **200% zoom and window widths other than 1440**, across the families.
- **Settings:** geometry in dark, UI scale, exact brand colors, single material levers, and hover and press across settings.
- **Hover and press** compared by eye in Phase 3 on Badge and Table only; other families rest on the behavior suites.
- **Right to left** was tested by measurement; no reader of Arabic or Hebrew has looked at it.
- A Patterns recreation at full size, Toast's motion and the Drawer panel's own slide under reduced motion.
- **Images:** about 12 of 700 or so were opened to look for private content. The secret scan matched patterns.
- **A server-rendering framework:** the consumer check keeps the client directive and does not run one.
- Whether the `@area` npm scope is free.
- **Cost:** no slowdown was measured before or after for K-14.

**Not verified in the coverage pass (2026-12-27).** Each audit's own list is in `.cache/system-review/phase5/`.

- **The Electron app.** None of this round was looked at there: everything ran in a headless browser, on the auditors' examples and the gallery's build.
- **Settings in combination.** Sampled at the defaults and a few extreme sets, not crossed. Hairline and 1.5 strokes, accent and tint, and Layers away from 0 were not tried with the new layouts. States were driven mostly at the defaults.
- **Materials.** Data, chat and card families were measured in all six; fields and actions in glass only, some of it not looked at; rows, floating surfaces and status in none.
- **Motion.** Durations were read; no transition was filmed. Enter, exit and interruption were not judged for 12 families: Pagination, Stepper, Tree view, Panel, Breadcrumb, Token row, Setting row, Scroll area, Alert, Tag, Badge and Toggletip.
- **Touch and screen readers.** Not used.
- **Actions, fields and pickers:** a floating Toolbar; picking, dropping and rejecting files; dragging a Textarea's handle; Button's loading and inactive states; Copy button; Select's and Link's keys; Zoom control's stepper. One result was not settled: a Time field with no value once reopened with focus left on the hour, and three later tries did not repeat it. Open lists were not tried with long content.
- **Rows, floating surfaces and status:** a full-height Dialog; Drawer from the start and the bottom, live submenus, Hover card and the Toaster at the settings extremes; Stack's content; Separator on its own; Reasoning's toggle by key; a vertical Splitter's hover and press in dark, and right to left; Skeleton's delay.
- **Data, chat and cards:** Video player's full screen, picture in picture and captions; the demos' words; browsers without `field-sizing` or `calc-size()`, where some of the new widths and heights fall back.
- A picture given only a `srcSet` has no fallback when it fails (read in `fallback-image.tsx`, not tried).

**Not verified in the round of 2026-12-28.**

- **The Electron app.** Nothing of this round was looked at there.
- **Forced colors for the Design card's hover and press** were measured with the browser's emulation, not on Windows.
- **Screen readers and Linux.** Not used, not run.
- The review compared no rendered tile before and after; it judged unasked changes from the code and its own probes.
- An `overColor` Button's hovered and pressed plates are still a share of its own ink, so its words lose contrast on a ground near 4.6:1. Worked out from `button.css`, not measured: white on a gray at 4.61:1 falls to about 3.7 hovered. It is older than this round.

**Not verified in the round of 2026-12-30.**

- **The Electron app.** Nothing of this round was looked at there either.
- **Touch, screen readers, Linux, Windows and Firefox.** Not used, not run. Safari's engine was tried for one item only, the Textarea's baseline.
- **Real Windows forced colors:** emulated only, and in the light palette only for the option cards.
- **Materials at the settings corners:** run at the default settings only. Single levers and UI scale were not run. Glass was measured over four sample backdrops, not real pages.
- **Overlay placement in light:** run in dark only. A Select's own list was seen in pictures only.
- A browser without `calc-size()`: read from the CSS (the bottom Drawer's height stays automatic, as before), not run.
- Now closed from the lists above: `overColor`'s hovered and pressed labels are measured (C7B-04), the reviewer compared tiles before and after, the 12 families' motion was read, a full-height Dialog and the Textarea's handle were driven, and K-14's cost was timed.

## 13. Repository size

The audit's measurements, then what changed. Moving the research pictures is approved and held (P3-24).

| What | At the audit | Now |
|---|---|---|
| Tracked files | 211.0 MB in 8,830 files | 212.0 MB in 8,910 files |
| `docs` / `apps` / `packages` | 179.1 / 18.4 / 6.7 MB | 179.4 / 18.5 / 7.0 MB |
| Pack size | 150 MB | not measured again |

Main's own work since the audit began (PR #260) is in the second column too.

- Largest in `docs/research` at the audit: icon-review 53.4, astra 48.8, captures 20.4, serif-typeface 15.5 MB.
- **Done:** `tokens` no longer packs its test page (2.49 MB; `98e6250f`).
- **For the owner:** an archive for the pictures; removing about 239 merged remote branches (part of the history rewrite's steps).
- `apps/docs` stays for now: the app still uses its example images and the capture script.
