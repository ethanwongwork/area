# Icon audit: plan and status

Conductor's plan. One line per task; status is kept current. Worker logs are under `changes/`, `new/`, `filled/`, `eye/`,
`gaps/` and `release/`.

## Done

| Task | Result |
|---|---|
| Research the construction of consistent icon sets | `research.md` |
| Inventory existing checks; baseline | `inventory.md`, `baseline/` |
| Audit tool (core, ~20 checks, worklist, diff, strip) | `packages/icons/scripts/audit/`, `PROCESS.md` |
| Fix round 1 (five workers) + propagation + calibration | 101 icons changed, 20 visibly |
| Mark changed icons In review | done by the conductor in `batches.json` (owner asked, 2026-11-29) |
| The 13 pending decisions, on recommendation | `changes/decisions.json`; 12 visible |
| Filled audit (real built output) and filled fixes | `filled/REPORT.md`, `changes/filled.json`; 55 → 8 warns |
| By-eye review of all 726, outline and filled | `eye/part-1..3/findings.json` (44 findings) |
| Gap research: product items and other libraries | `gaps/BUILD-LIST.md` (194 rows, six batches) |
| Open-source readiness review | `release/READINESS.md` |
| Draw batches A–F; two second passes | 183 new sources; 10 not drawn or removed, with reasons |

| By-eye fixes on existing icons | `changes/eye.json`; 18 changed, 4 candidate-only, 8 unsolved |
| Review page, first publish | https://claude.ai/artifact/64RxnhuMxkoAYG4JmaEK5N (`review/`, verdicts in `verdicts`, picks in `picks`) |
| Register new icons (batches 79–84) | lint, build and both test runs pass |
| Typecheck + release blockers | typecheck 0 errors; tests 115/115 |
| Final gates and the app (2026-11-29) | all gates pass; 70 warns triaged in `changes/final-triage.json` (5 fixed, 35 recorded, 30 listed); older gates and slivers vs baseline below; Icons tab light and dark in `changes/sheets/app-icons-*.png`; review data rebuilt |

## Round 2 (2026-11-30): the owner's review

Read from the page: 219 verdicts (197 approve, 22 revise with notes), picks f1 = "Use gift-A", f2 = "Change it" (no
note). Owner's message: new icons must follow open-source library references, redrawn in Area's style; decisions are
unclear (show the recommendation and why; "keep what was taken" means nothing to a reader); negative space where
elements overlap must be right in outline and filled; filled variants need clean ink with nothing poking out, and may
be redrawn for the fill.

| Task | Owner | Files | Done when | Status |
|---|---|---|---|---|
| R1 Apply the 22 notes, gift-A | opus worker | the 22 sources and their families | lint passes; `changes/round2-notes.json`; before/after sheet | done |
| R2 References for the 182 new icons | opus worker | `new/references/` only | every new icon has its library references and a verdict (follows / diverges / no reference) | done |
| R3 Filled and overlap review, four parts | 4 opus reviewers, read-only | `filled2/part-N/` | every icon looked at, outline and filled; findings.json | done |
| R4 Decisions rewritten in plain words | opus worker | `review/` only | each decision: question, picture, recommendation, why, what each button does | done |
| R5 Fix R3's findings; redraw R2's diverging icons | workers, disjoint files | sources | lint, audit, slivers | done |
| R6 References beside each new icon on the page | R4's worker | `review/` | New view shows the references | done |
| R7 Gates, statuses, republish | worker + conductor | | all gates; approved icons marked Approved | done |

Decisions (conductor): f2 "Change it" has no note and the question was unclear, so nothing changes until the owner
answers the rewritten question. dice, cloud-snow and brightness were approved on the page: the new dot sizes stand.
An icon approved on the page and not touched again is marked Approved in `batches.json` at R7; one touched in round 2
stays In review.

Round 2 result (2026-11-30): 22 notes applied (31 sources, `changes/round2-notes.json`); references for 182 new icons (147 follow, 18 none, 10 differ, 7 weak; `new/references/`), illustration and skeleton redrawn, 15 library-based candidates for approved icons with a recommendation each (`redraws.json`, conductor set recommend/why); filled review of 889 icons, 99 findings (`filled2/findings-all.json`), fixed by three generator rules (data-bite, square trims, closed open solids; `changes/round2-filled-rules.json`) and 21 single-icon fixes (`changes/round2-filled-icons.json`). Gates: lint 1020, build 8160, tests 118/118, typecheck, audit 0 errors, filled audit 0 errors / 21 warns. Statuses: 111 owner-approved icons marked approved, 40 re-touched ones back to review (redraws 63). Page republished (version 3, 55 decisions); verdicts on the 48 re-changed icons cleared (`previous` keeps the old verdict, notes kept).

Open after round 2: calendar-clock 0.01 hairline, cart-add notch, bug-off step; heavy bites on folder-lock/-user; gift-card ties; file-pdf letter gaps; toolbar needs a new idea; owner questions in round2-filled-icons.json (cloud-rain, globe rim, container tip, handshake, issue/square-dot); copy-hash WARN on gem, piggy-bank, cart-add decisions; spec not updated for the 22 notes.

## Round 3 (2026-11-30): filled rebuilt from rules

Owner, on version 3: the page should be one icon at a time; the filled icons "are not looking good at all, lots of
visual errors, inconsistent negative space cutouts" (cart-add, chat-sparkle, clock-check, database-search, file-user,
flask-off shown). Research how real open-source filled icons are built, then craft the filled set from stated rules.

Conductor's reading: round 2's hull bite (`data-bite`) is the main fault: it chops bodies diagonally and leaves strips.
The slash on a body removes too much. Rules come from the research, checked against the recorded owner preferences.

| Task | Owner | Files | Done when | Status |
|---|---|---|---|---|
| S1 How real filled sets are built, measured | opus worker | `filled3/research/` | measurements, sheets per class | done (full report text was not saved as a file; rules in `filled3/RULES.md`) |
| S2 Inventory of every icon's filled structure | sonnet worker | `filled3/inventory/` | inventory.json, sheets per class | done |
| S3 Review page: one icon at a time | opus worker | `review/` | page tested locally | done, published as version 4 |
| S4 Filled rules for Area | conductor | `filled3/RULES.md` | eleven rules | done |
| S5 Engine: flat single-path output, rule 4 cuts | opus worker | `filled-geometry.mjs`, generate, audit | gates pass | done |
| S6 By-eye craft pass, six groups, all 919 | opus workers | sources (filled roles only) | logs in `filled3/craft/` | done |
| S7 Finish the worst, gates, republish | worker + conductor | `filled3/finish/`, `filled3/final/` | | done |

Conductor decisions, round 3: the hull bite is retired. Rule 4 has two cuts: a simple closed mark (lock, person, clock,
lens, pen) cuts its own shape grown by one line; a line or many-pointed mark (plus, check, x, !, sparkle, star, cog,
sync, bolt) sits in one circular bay (`data-bite="bay"`). Own-shape cuts round a plus or star were tried first and read
wavy. Filled output is one flat path per size (pathkit-wasm, devDependency), so filled icons no longer follow
`--area-weight-icon`: owner to decide. The outline of every icon is byte-identical to before round 3.

Round 3 result (2026-12-01): gates pass (tests 121/121, typecheck, audit 0 errors, filled audit 0 errors). About 60
sources changed by hand. Page version 4; 9 more approvals cleared (`previous` kept). Open: `filled3/final/open.json`;
by the conductor's eye still weak: flask-off (right piece of the flask is a stub), mail-warning/-x (a tip where the flap
meets the bay), sofa (reads as a hat), swatch-book (fan lost), bike (slit), translate (cramped), mic-off/token-off/unpin
(79% of body). Spec row for swatch-book and the 22 round-2 notes not updated.

Weight restored (2026-12-02, owner: "Yes, restore it"): icon line weight comes from Type size, not Stroke width
(conductor's earlier wording was wrong). Each filled icon carries nine flat masters; a new token `--area-type-step`
(0-4, Type size axis) picks one by opacity. Module JS 4.2 -> 6.9 MB. Rule-5 thresholds now fixed to the 1.125 line so
every master takes the same leftovers; `master-islands` audit over all masters (bug-off's 0.04 fleck at one master is
open). Tests 123/123. Not checked in the app.

## Round 4 (2026-12-02): back to the committed filled drawings

Owner, on version 4: the filled icons "before were much better"; "a ton of inconsistency and lack of quality control".
Conductor's decision: the last commit's filled treatment is the baseline; round 2-3 cutting rules (bite, bay, closing,
clean-up passes) are withdrawn; `filled3/RULES.md` is superseded. Flat single-path output and the weight masters stay.

- Engine reproduces HEAD's mask drawings as flat paths; parity test: 611 of 611 unchanged icons match HEAD at 16 and 24
  (`filled4/parity.json`, `packages/icons/tests/filled-parity.test.mjs`; deliberate deviations in `deviations.json`).
- Second study: `filled4/research/README.md` (how sets fill, size, draw small people; QC checklist). Not yet built
  into the audit.
- Review of all 919 against the baseline, five groups (`filled4/craft/g*/log.json`): 21 changed.
- Person gap: closer (0.875) breaks the owner's one-line floor; reverted; closer and joined kept as candidates
  (`filled4/person-options.png`). Not on the page yet.
- Gates: tests 122/122, typecheck, audit 0 errors, filled audit 0 errors / 102 warns. Page version 5.
- Open: committed faults nobody fixed (flask-off stub, clock-alert strip, mail-warning tip, cart-add scallops, leaf's
  vein, image-search tooth, globe-clock thin pieces); mark-size ladders (+ 6/4/3/2.5, check, x, !) need outline moves:
  owner; keyboard-off, calendar-off; QC checklist into the audit; skill docs still mention data-bite.

Round 4, fixes to committed faults (owner: "Yes, fix those", 2026-12-02): 16 filled drawings changed
(`filled4/craft/fix/log.json`): flask-off (gap below the slash: the one off icon that way, owner to accept), clock-alert,
mail-warning/-check/-plus/-dot/-x, leaf, image-search, image-plus, globe-clock, banknote, hand, hand-wave, calendar-off,
server-cog. cart-add unchanged; candidates a/b in `filled4/cart-add-options.png` (recommend a). Tests 122/122, audits 0
errors, filled warnings 93. Conductor's eye: clock-alert's square notch and the mail marks' edges are better, not
clean. Fillets are fixed shapes: 0.1-0.15 steps at the 24 master. Generator hangs intermittently after writing.

## In progress (2026-11-29, later)

Final gates, 2026-11-29 (against `baseline/`): geometry-audit 285 → 308 lines (kink 72 → 31, lattice 142 → 161,
subgap 71 → 116, the retired 0.875 step accounts for part); new icons' hits follow their bases (calendar-cog and
database-cog gear subgaps as server-cog, shield-minus/-question apex kinks as shield, file-bot/-css/-font fold lattice,
illustration and image-pen pen lattice, pattern, pencil-circle, pencil-ruler, constraint-scale). dups 42 → 43 (new: book
spine, segmented, shield-user). `--check --audit`: median size 11.31, density 0.40 unchanged; 208 under −8% (167), 0 over
+15%, density 59 over +25% (47), 40 under −25% (34). `--check --parts`: 221 pairs (183), 52 ⚠ (37); 14 new icons ⚠, mostly
name-prefix pairs that are not members (send-backward from send). Slivers on the 318 changed and new icons: 11 at 16, 15
at 48; new: calendar-cog, database-cog (the gear family's, as server-cog), calendar-star, file-bot, mail-off,
person-off, tag-off (fill beside a line), illustration and gradient-radial (islands), globe-clock (hairline at 7, 12.4,
at 48), color-ramp (outline hairline space at 48); calendar-sync's is from its redraw.

| Task | Owner | Done when |
|---|---|---|
| Republish the review page to the same link | conductor | page shows the rebuilt data; verdicts read back |

Decision: an icon approved at HEAD that is in review only because it was redrawn stays in the package's main entry;
only never-approved icons live in `/review`. (Marking 60 redraws `review` dropped 14 that the app imports.)

## Earlier in-progress table (superseded)

| Task | Owner | Files | Done when |
|---|---|---|---|
| By-eye fixes on existing icons (resumed after a rate limit) | worker | existing sources, spec, skill refs, exceptions | lint passes on every edited icon; `changes/eye.json` written |
| Review page and its data | worker | `review/` only | data builds; five views; verdicts stored |

## Next, in order

1. **Register the new icons** (one worker, after the by-eye fixes): `icons:batch` for A–F, categories, keywords and
   alias proposals (`gaps/aliases.json`, `release/keyword-proposals.json`), the two mislabels (bring-to-front,
   send-to-back). Done when `npm run icons:pilot` and `npm run build -w @area/icons` pass.
2. **Release blockers** (one worker, after 1; it changes build output): line-weight fallback in the components, root
   attributes and rounded numbers in raw SVGs, transforms baked, `forwardRef`, unique mask ids, changelog. Done when the
   build, tests and typecheck pass and the built SVG hygiene scan is clean.
3. **Final gates and the app** (one worker): every gate in `PROCESS.md`, slivers on all changed and new icons, the Icons
   tab light and dark, one Electron left running from this worktree.
4. **Publish the review artifact** (conductor), then read verdicts back with ArtifactData.

## Decisions taken by the conductor (owner can overturn)

- Shield top and book spine stay; recorded exceptions. r 0.5 fillets are on the ladder, not cusps.
- The 13 pending items: `changes/decisions.json` and `PROCESS.md` section f.
- Recorded owner picks are never changed; reviewers' doubts about them go on the page as "reopen?" items.
- A weak new icon is removed, not shipped: the product keeps its current icon there.
- `system` stays an alias of shapes; the orbit drawing is a candidate only.
- Build-output changes wait until no worker depends on the current derivation.

## For the owner

- npm scope `@area` is unclaimed; whether the public build ships icons in review; the naming freeze
  (add/plus, remove/minus/x/dismiss, document/file).
- Keep-or-drop questions on new icons and the "reopen?" list: on the review page.

### 2026-12-03: whole-set pass

- Owner picked cart-add option a (one smooth arc). Applied.
- Conductor looked at all 919 icons, outline beside filled, on ten sheets (`filled4/qc/part-00…09.png`) and about 160
  suspects at 128 px (`filled4/qc/z-a…d.png`). Eighteen filled drawings had lumpy or fragmented cuts round a corner
  mark; fixed by workers q1 and q2 (`filled4/craft/q1`, `q2`): mail-check/-plus/-warning/-x, package-check, clock-alert,
  database-add/-check/-x/-warning, image-plus, image-search (one smooth arc, as cart-add); chat-/image-/lightbulb-sparkle
  (one straight-sided cut, one radius; a circle ate about 39% of the body); person-key; brain-off; flask-off (one solid
  flask, slash gap upper right). All in `deviations.json`. Built result: `filled4/qc/after.png`.
- Review page: a "Whole set" view (grid of every icon, outline and filled, sizes 16–48, click to open one).
- Gates: pilot, build, tests 122/122, typecheck, audit 0 errors, filled audit 0 errors.
- Open for the owner: smile-plus's filled plus sits in a disc (no other plus does); database-warning circle or stadium;
  the mark-size ladders; person options; `--area-type-step`; nothing committed; app not checked.
