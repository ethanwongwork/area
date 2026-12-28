# Handoff

## Current state (2026-12-28)
- **System review: done, and the owner's answers are built** on branch `claude/area-design-system-refinement-593ea9` (local; nothing
  pushed, no pull request). It holds main `8c76300f`. The one record is `docs/research/system-review-2026-12-22/README.md`: every
  finding with its status and commit, the owner's answers, the checks and sizes, and what was not verified.
- **This round (`37ab67ab` on):** the owner took the recommendation on P3-01 to P3-26 and the coverage pass's questions; what was to be
  built is built, then an independent review found 16 things (RV2-01 to RV2-16): 9 fixed, 2 left open, 5 with the owner.
- **Changed defaults to know:** a Select on its own is as wide as its longest option (in a Field, a Setting row or a Panel row it keeps
  the row's width) and `--area-select-inline-size` is unset; every color darkens when pressed; toasts show their tone's icon; words in
  small marks are centered.
- **Waiting on the owner** (section 7 there): where the private archive lives (P3-24, approved and held, nothing removed); white words on a
  scrim over a white design (RV2-03); 14 icon redraws in review, three beyond his list; six smaller questions of this round; the older
  list; and the history rewrite, prepared from main `8c76300f`, which changes every commit id, so decide it before or right after this
  branch merges.
- **Before or at the pull request:** the rendered baselines for Linux are stale (`scripts/rendered/platforms/linux/`), so expect those jobs
  to fail until they are recorded from a run there.
- **Checks:** all 21 pass at `447f141c`, the last commit that changes code, the eight settings corners included.
- **Not seen in the Electron app.** Everything was measured in a headless browser. No component was marked complete.

## Current state (2026-12-17)
- **One workstream.** `origin/main` (PR #259) holds every committed branch: no open pull requests, no worktree has
  commits that main lacks. Anything below that says "uncommitted", "not pushed" or "nothing committed" for work dated
  before 2026-12-17 is history, except the two items here.
- **Library tree editing** (rename in place, the row menu, Delete and ⌘D, the changed mark; built 2026-12-15 in the
  `component-polish-feel-7ac52a` worktree and left uncommitted) is now on branch
  `claude/area-project-status-review-dee749`, rebased onto main with main's row naming kept. Build, typecheck, lint,
  `tree-view.test.mjs`, `cohesion.test.mjs` and `check:docs` pass. Not verified: a real pointer double-click, real key
  presses, the field's look in dark. The rename field was seen drawn in a capture.
- **Still outside main:** Area Serif 0.86 in the `visual-experiments-gallery-bf6375` worktree (its session is live;
  nine changed files and `hooks.py`, uncommitted). Untracked and left as they are: the icon sessions' research output
  (`docs/research/icon-system-2026-12-03/rollout/` and others, about 155 MB), `PLAN.md` in the motion worktree, one
  stash from 2026-11 (`area-eval-phase0`), which PR #233 superseded.
- **Main's CI is red** on one behaviour test: "a touch long press opens the context menu" (Q3) opened nothing on the
  runner (2026-12-18 run). Every other job passes.
- **One container, 2026-12-18 (same branch, uncommitted):** `Tile` (src/tile.tsx) is Design card's boxed frame
  everywhere (FrameTile; Asset card tiles removed, only `bare` keeps DesignTile); status is a dot on its plate
  (`StatusBadge dot`); a Library frame has one dropdown. Not moved yet: image grids (References, the kits' Asset
  grids), the icon and glyph sheets, Home's gallery cards, the small 120 file container. A frame's Copy button passed
  by a page is ghost, so it has no plate. Screen tiles (projects, Versions) not seen after the change.
- **Small form and Cards, 2026-12-19 (same branch, uncommitted):** glyph sheets are Design card's plate alone; Icons has a Cards view (the full container); page tiles' Copy is soft; Feed kit images and collections and Elements image cards are GalleryCard. The design panel's reference picker, the Chat kit's question frames and the Inspector preview moved too: no app page draws Asset card now (its own demos aside). Not checked by hand: the picker dialog, full screen on a question frame, the Inspector preview's alpha checker (gone). Priority recorded in BRIEF and AGENTS.
- **Owner's notes on the review, 2026-12-17 (same branch):** System › Illustrations is removed (page, nav row, place,
  the Library's illustration folders); the figure code stays as `apps/desktop/src/library/figures.tsx` because the
  Library's references and shared examples draw their pictures with it. Status badges are one word (Live, WIP, Review;
  `badge-catalogue.tsx`). Colors and Typography use the foundations' square specimen card on the unit grid (a color's
  level under its card, hex as its badge; "On the color" stays an option). One layout switch, Full width or Column, on
  Colors, Typography, the foundations, Tokens, Icons and Labs › Feed (`useFeedLayout`, view-controls.tsx); Labs › Feed's
  Gallery layout is gone. Typecheck, lint, `test:desktop`, `check:docs`, `check:app-css` pass. Not done: Materials and
  theming ("need a lot of work", no specifics yet), Tokens and Icons keep their own tables and glyph sheet, dark not
  looked at for these changes, Labs › Feed takes about a minute to draw in a capture window (cause not found).
- **Status review, 2026-12-17:** every place in the app captured in light and dark, with what needs visual work, at
  the review page (link in the session's report). Seen there: a launch hash for a project or a Library element lands
  on Home's gallery (in a capture; not checked in a normal window).

## Current state (2026-12-15)
- **Document blocks (2026-12-15, branch `claude/design-docs-block-toolkit-c43cad`, uncommitted, not owner-reviewed).**
  A design document is a Markdown file (`<name>.area.md`) with fenced `area:<block>` blocks; nineteen block kinds, all
  compositions of Area components, drawn and edited in Labs › Docs (`#labs/docs`: Document, Blocks, Chat, Source; widths
  768, 456, 268) and drawn in a chat's reply (`chat/markdown.tsx`). Code: `apps/desktop/src/docs/`, `styles/doc.css`,
  `pages/docs-lab.tsx`; sample `content/docs/button-handoff.area.md`. Since 2026-12-16 a project has a Documents page
  (`pages/documents.tsx`, `electron/docs.cjs`): the folder's `*.area.md` files listed, read, edited and saved as they
  change, new ones made in `docs/`. Record, rules and what is not built (the Library, rename and delete, drag, undo):
  `docs/research/doc-blocks-2026-12-15/README.md`.
  Icons the same day: Copy button and Color picker draw Area's `copy`, `check`, `eyedropper` and `add` through `Glyph`
  (they were filled drawings from another set); the line weight texts say 1.0625. Left: Number field's scrub mark, the
  Icon pilot page's comparisons, Checkbox's and Select's CSS marks (not compared with the sources).
  PR #257 (quality round 2) and #258 (icons 0.1.0) are merged; the paragraphs below that say "not pushed" or "nothing
  committed" for them are history.
- **Library quality, round 2 (2026-12-15, branch `claude/quality-open-items-2026-12-15`, committed locally, not pushed).**
  The audit's behaviour and technical items (`docs/research/quality-2026-12-11/`) are built: submenu safe area and one
  highlight, touch context menu, drawer and toast swipe, tooltip on scroll, `required` and form reset in every picker,
  IME guards, `loading` on Combobox / Tag picker / Custom select, Tree view multiselect and keyed row actions, toast
  focus, Table sort announced, Toolbar caret keys, Stepper and Board fixes, the app's own focus ring;
  `useMergedRefs`, Field context (`useFieldControl`), props types for every part, `npm run lint` (hook rules; 66
  exhaustive-deps warnings open; not in CI), `system` theme, `@scope` copies, print layer, compiled `@area/output`,
  package READMEs. Behaviour suites: 562 tests, every family the audit named now has one.
  Checks: all pass except the Link 12px-mark test and `test:consumer` (both red on main, PR #256's), and
  `files.test.ts` until Electron finishes installing in a fresh worktree. Seen in the browser build, light and dark
  (Combobox, Field, Stepper); touch gestures not tried on a device; rendered checks not run (PR #256's).
  Open for the owner: the mock adjustments (`mocks.md`, proposals 1 to 10: they change defaults), the component
  candidates (`inventory.md`), `system` theme in Settings, exhaustive-deps as an error. `PLAN.md` at the root is a
  working file.
- **Icon outline system and filled review (2026-12-03 to 12-05, worktree `area-icon-audit-85394f`, nothing committed).**
  **Second filled pass, 12-05:** the owner rejected the round bay. Signs (+ − × ✓ ! ?) are back inside the filled body in white (22 icons); object badges are cut along their own shape; cogs keep a round cut; person bodies end straight; seven outlines redrawn (chat-question, file-question, heading-5, diamond-swap, balloon, bus, file-export). Amendments 21-28 in `docs/research/icon-system-2026-12-03/ROLLOUT.md`; open picks f2-signs, f2-cog, f2-baseline (f-* are stale). The text below about the bay is history.
  **12-07:** the owner accepted the filled set as the baseline (`filled/baseline/`, protected by `filled-parity.test.mjs`; re-accept with `filled/accept-baseline.mjs --only`). Question mark redrawn on five icons, balloon string one curve, database and mail sign badges inside the body in white (amendments 29-33). Open with the owner: the agent top and bot-agents (candidates in `agent/`, page questions `a-agent`, `a-group`), `f2-signs`, `f2-cog`. Not done: app check light and dark, rulings into SYSTEM.md / skill / spec. Nothing committed.
  **12-07, round 6:** the owner picked the agent hat and the pair (wider hat, clearer sunglasses: drawn into `agent`/`bot-agent`/`bot-agents`); small question marks wider; objects on file icons (pen, note, lock, lens, cog) back at the larger size on the lower left (amendments 34-38). 52 new icons in batches 85-88 from the owner's reference folder and the app's needs (logs `rollout/r6-*.json`, brief `rollout/R6-BRIEF.md`, more candidates in `candidates/CANDIDATES.md`); all marked review. Balance pass changed 4 (image-sparkle, lightbulb-sparkle, person-alert, cloud-alert) and left five family questions in `rollout/r6-balance.json` `unsure`. Baseline re-accepted for the 12 changed filled drawings. Open with the owner (page picks): `r6-star` (which star icon they meant), `r6-corner-star`, `r6-more`, `f2-signs`, `f2-cog`.
  **12-07, round 7:** the owner meant `stairs` (redrawn without its frame), disliked the round-6 agent (now the bot's exact head, old sunglasses, hat; six more ideas on the page as pick `a2-agent`), and asked for the folder icons to match their pictures almost exactly: 43 redrawn from the open set's own geometry plus `autocorrect` and `panel-left-text` (amendments 39-41, brief `rollout/R7-BRIEF.md`, 24 close and 21 partial in `rollout/r7-*.json`). 973 icons.
  **12-09, round 8:** agent keeps the hat; 34 new icons fixed from the owner's faults (filled seams and missing detail, motorcycle, animals, guest); `data-gap="close"` allowed inside a body; line weight is an open owner pick on the page (`w-weight`: 1.125 now, 1.0625 or 1; `w-room`), nothing changed in the package for it. ROLLOUT 42–43.
  **12-09, round 9:** icon line is 1.0625 at type 13 (`--area-weight-icon` = 1.0625 × type / 13; lint still judges at 1.125); measured study in `weight/WEIGHT.md` (text stem 1.09 at 13; heaviness is ink size and density, not the line); eight icons redrawn from the owner's second list; six filled drawings take white gaps (atom, blend, target, award, layers, gem). Not done for the weight: `docs/specs/icons.md`, DESIGN_SYSTEM, the Icons page copy in the app ("1.125 chosen"), an app look. ROLLOUT 44–46.
  **12-09, round 10:** owner kept 1.0625. One agent icon (`agent`, fedora); `bot-agent`, `bot-agents`, `patient` removed; `guest` → `id-badge`; turtle is a tortoise; runner a stick figure; whole-set sweep fixed six defects and left thirteen owner choices (page picks `r10-left`, `r10-final`). 970 sources, 122 icon tests pass. Next, on approval: finish the set and package it as open source (ROLLOUT 47–49). App not opened this session.
  **12-10, round 11:** owner took every leftover; applied (ROLLOUT 50). New filled rule: a line over another body is cut from its own arc (`data-over`, `data-band` in filled-geometry.mjs; atom, blend). Runner is a body contour, tortoise redrawn, 35 names changed to the base icon's word (`rollout/r11-renames.json`), nine 12 px cuts. Open picks on the page: `r11-neg`, `r11-final`. Packaging starts only on `r11-final` = Approve. ROLLOUT 50–53.
  **12-10, round 12:** owner's second list applied (id-badge back to the earlier badge-with-person, tortoise without stripes, runner's neck, layers 1.42, banknote arcs back, flask-off, goal, brain-circuit, file-question, translate 12). Open picks: `r11-neg`, `r12-final` (replaces `r11-final`). ROLLOUT 54.
  **12-11, round 13:** owner's third list applied plus a sweep for the same errors (ten more fixed); open picks `r11-neg`, `r13-final`; seven sweep choices listed on the page. ROLLOUT 55.
  All 919 outline sources are on one construction system (rounds 1 and 2, then the owner's notes of 12-05);
  record and rulings in `docs/research/icon-system-2026-12-03/ROLLOUT.md` (amendments 1 to 21), shared parts in
  `rollout/PARTS.md`. The filled set was reviewed against the last commit (`filled/README.md`): corner sign badges on
  filled bodies now sit in one round bay (`data-bay`, engine support in `packages/icons/scripts/filled-geometry.mjs`),
  25 icons. Review page https://claude.ai/artifact/1ef29BtcgaTQ9yvVxLqCDy (picks in `picks`; open: f-badge, f-sync,
  f-pages, f-baseline). Lint, build and typecheck pass; `filled-parity.test.mjs` fails by design until the owner accepts
  a new baseline. Not done: baseline, rulings folded into SYSTEM.md / the icon skill / `docs/specs/icons.md`,
  `batches.json` statuses, the 12 leftovers in `rollout/r2-sweep-findings.md`, the app opened with the new icons.
- **Icon audit (2026-11-26 to 11-29, worktree `area-icon-audit-85394f`, nothing committed).** Audit tool
  `packages/icons/scripts/audit/` (`npm run icons:audit`), process `docs/research/icon-audit-2026-11-26/PROCESS.md`,
  plan and status `PLAN.md`. 136 existing sources changed (60 approved icons redrawn, back in review via
  `batches.json` `redraws`, still in the main entry) and 182 new icons (batches 79–84, in review); 1020 icons,
  750 approved. All gates pass (pilot, build, 115 tests, typecheck, check:docs). Last audit: 0 errors, 39 outline + 31
  filled warns, each disposed in `changes/final-triage.json` (5 fixed 2026-11-29: database-check/-cog/-warning/-x bite,
  globe-clock island). Review page https://claude.ai/artifact/64RxnhuMxkoAYG4JmaEK5N (verdicts in `verdicts`, picks in
  `picks`), data rebuilt, not republished. Open for the owner: the + mark's place (12,12 vs 11.5 / 12.5), one T part,
  the pen part, moodboard's ink pin, folder-user, PLAN.md "For the owner" (npm scope, shipping review icons, naming).
## Current state (2026-12-11)
- **Library quality audit and technical fixes (worktree motion-component-consistency-890d07, uncommitted).** Record:
  `docs/research/quality-2026-12-11/README.md` (inventory, technical, interaction, the owner's mocks measured).
  - Built (owner: "Technical fixes"): `"use client"` added by the React build by rule (`scripts/client-directives.mjs`);
    the focus reset reaches only Area's elements; Geist ships in the package, no CDN; `area.min.css`; React 18.3 held by
    `npm run test:react18` (`tests/react18`); `LinkProvider` for routers (`link-component.tsx`, 13 families).
  - Open: eight app-only elements now show the browser's focus ring (listed in the stylesheet worker's report: terminal
    output, icon catalog cells, plain links, demo areas); `check:playgrounds` fails on Count's overflow demo (untouched
    files); Design card's six tests; the interaction findings, the inventory candidates and the mock adjustments wait
    for the owner's picks. `PLAN.md` at the root is a working file.

## Earlier state (2026-12-08)
- **Motion pass and the element page's tabs (worktree motion-component-consistency-890d07, uncommitted).** Record:
  `docs/research/motion-2026-12-08/README.md` (bencho, Affect UI and React Bits measured; the audit; the tabs).
  - Hand-written hover plates, underlines and pressed fills leave on `quick` (thirty had stayed on `fast`); the small
    plate buttons a family draws (Badge, Tag, Chip and Attachment remove, Input's action, the palette's back) give as a
    small Button does (`packages/styles/src/give.css`). Both in MOTION.md, cohesion tests and the behaviour motion suite.
  - An element's panel is Layers, Docs, Variants (with Alternates), History, Info, Code
    (`apps/desktop/src/library/element-facts.tsx`); a component's tabs reuse family-tabs.tsx and specs-tab.tsx, and Docs
    has a Motion table read off the stylesheet. The variant on the stage stays while the tabs change.
  - 2026-12-09: the plates with words give too (Pagination's pages and Board's Add new got a label element; Citation,
    the table's group toggle and a Stepper step needed rules only).
  - Open: bencho's icon-plate scale-in, overshoot and staggered rise stay undecided settings; the owner
    has not reviewed the tabs. The React tests still fail Design card's six checks (two in cohesion), as on this branch's base.

## Earlier state (2026-12-07)
- **Shell polish and speed (worktree component-polish-feel-7ac52a).** Record: `docs/research/shell-polish-2026-12-07/README.md`.
  - Speed: `apps/desktop/src/token-freeze.ts` writes the root's long colour tokens back as resolved `light-dark()` colours
    (a Button restyle 1.8 ms → 0.05 ms). It belongs in `@area/tokens`; not moved yet.
  - Home is the Library's feed (Area's folders and the owner's boards, square frames); References opens the Library's
    `references` folder (its old page, `pages/imagery.tsx`, and `pages/home-gallery.tsx` are unreachable, not deleted).
  - Shell from the owner's mocks, then their notes the same day (three passes, measured table in the record): panels
    280, bars 40 with every control 26 and 7 in; Sidebar nav rows 30, 2 apart, tree rows 26 touching, each ending in a
    menu button; only the list scrolls and it has no heading (⌥⌘F filters); 8 around every stroke. Row sizes go through
    Nav's and Tree view's public hooks, the open tabs' outline through Nav's paint hooks (specs not yet updated);
    Inspector views and an element's tabs use the plain grey plate; nothing beside a card's or an element's name.
    The Inspector's open state is the app's alone (library/panel.tsx).
  - An element's page: stage edge to edge with its toolbar over it, a white panel under it, always open (Variants,
    Alternates, Versions, Docs, Info, Code); no Canvas bar.
  - Beside a title: the changed mark only (owner, 2026-12-07; `library/changed-mark.tsx`), a dot while an element
    differs from what is kept, on its page and its card.
  - Fourth pass, tested in the real window over the DevTools protocol (record: the README's "Fourth pass"):
    - Opening an element cost 1.3–2 s of style work (50 ms of script): each specimen card re-derives every colour
      formula, 55–85 ms a card per style pass. `token-freeze.ts` now freezes scopes too: a kind of scope two elements
      share (or one holding a screen) is read once, in a quiet moment, and kept between launches
      (`localStorage.areaFrozenScopes`; `areaFreezeScopes = "0"` turns it off). After: 50–150 ms. Colours compared on
      and off, light and dark, on a component's page and a colour folder: identical.
    - Home, the Library and References are one mounted page (`studio.tsx`): opening a tree row on Home rebuilt the
      Sidebar, so the tree lost focus and its keys. Arrows, Home, End, type-ahead and Enter now work after a click.
    - Design panel: one column that shrinks (controls ran 30 past a 254 panel); flags are one-row switches; the
      change field is the panel's foot on its own fill. Tree: a row's hidden menu button takes no room.

### Plan: what the UI still needs (owner, 2026-12-07: "as robust and responsive as figmas")
Ordered by what the owner will feel first. Each is a task of its own.

**Built 2026-12-15 (branch `claude/layer-tree-editing-2026-12-15`, uncommitted): Layer tree 1, 2, 5 and the changed mark of 6.**
- Rename in place: double-click or F2 on an element's row, or the menu's Rename (Tree view node `field` + Editable text;
  Enter or leaving commits, Escape cancels, an empty name goes back to the catalog's). Enter still opens the row, as
  before. Folders and variant rows have no rename (the store renames elements only).
- Row menu: Open in new tab, Copy link, Rename (F2), Duplicate (⌘D), Move to, Remove (⌫). The word is Remove, as the
  gallery's; the notice has Undo. Remove shows only for an element or a folder the owner made.
- Delete or Backspace removes the focused row with the Undo notice; ⌘D duplicates ("… copy", at the folder's end; the
  original's unsaved changes are not copied). Focus goes to the next row, the copy, or back to the restored row.
- A changed element's row carries the changed mark at its end. In progress on rows is not built.
- Tested in the real window over the DevTools protocol in a throwaway profile (the owner's library was not touched).
  Not verified: a real pointer double-click and real key presses (events were dispatched), the field's look by eye
  (the window was hidden, so no screenshot; geometry was measured), the changed mark in dark.
- PR #257 (open) also edits `TreeView.tsx`; this change touches only the label line and the node's type there.

**Layer tree**
1. Rename in place: double-click, Enter or F2 on a row (the store already keeps `renamed`; EditableText exists). Built 2026-12-15, without Enter.
2. Row menu: add Rename, Duplicate, Delete (with an undo notice) and Copy link beside Open in new tab and Move to.
3. Select several: Shift-click a run, ⌘-click to add (⌘-click opens a new tab today, so that moves to the menu and middle click); then Move and Delete act on all of them.
4. Drag a row to move or reorder, with a line where it will land and folders opening under a held pointer. No drag today.
5. Delete and Backspace remove the row after a confirm-free undo notice; ⌘D duplicates.
6. The changed mark and In progress on the row's end, so the tree says what needs keeping.
7. Tree and Canvas point at each other: hovering a row outlines its card, selecting a card selects its row.
8. Real layers for an element (its parts), with show and hide; today an element's rows are its variants. Needs layer data.
9. A visible way to filter (⌥⌘F is the only way since the heading went) and ⌥-click a chevron to open or close everything under it.
10. Home stays marked current while an element is open in its tab; the row for where you are should be the tree's.

**Design panel**
1. Open on Design when an element opens (it stays on Agent if that was last).
2. Short controls on one row, name left and control right, 28 tall; sections that fold (Layout, Fill, Stroke, Type, Effects) in a fixed order for every kind.
3. Number fields: drag the name to scrub, arrows step, Shift steps by 10, the unit in the field.
4. Colours as a swatch with the token's name; pick a token or a value; a mark on each changed property with its own reset.
5. Undo and redo (⌘Z, ⇧⌘Z) for every change made here; Reset undoes all, as now.
6. The panel's resize works by pointer and by arrow keys (tested); add double-click to go back to 280.

**Speed and polish**
1. Move the freeze into `@area/tokens` as built output (root and each scope kind), so nothing is read at run time. Today the first visit to each kind of page reads in the background, 0.5–1 s a kind, once per build and look.
2. Shadows and other non-colour tokens are still formulas inside a scope.
3. `npm install` in this worktree (367 font files and `zod` missing), then the 17 MB bundle.
4. Main's CI is red from Design card (six checks), the behaviour suite and the rendered checks, before this work.
5. Delete `pages/imagery.tsx` and `pages/home-gallery.tsx` (unreachable); write the specs and Documentation for the Nav, Tabs and Tree view hooks; Tabs keeps an empty panel under an element's tab row.
  - This worktree's node_modules is from October: `geist` was copied in by hand, `zod` is missing (one agent test fails
    on the import). Run `npm install` before trusting the full suite.

## Earlier state (2026-11-29)
- 2026-12-01 (uncommitted, worktree area-serif-c-9ea0ff): Design card gained `look="frame"` (a flat well, `controls` and
  `controlsEnd` along its top, name and actions inside along its bottom) and `fill`. Labs › Frames (`#labs/frames`, every
  family in a frame: variant dropdown, Light/Dark, Copy code / Status / Variant count). Library: Show › Frames; an opened
  element is now a playground well (back, Preview / In context / Code, Full view, Copy link; the bar at its foot) that
  grows from its card, an info card under it (description, properties table), and a change input at the Design panel's
  foot that sends to Chat. Examples (a project beside Area, every kind) and Design card size="sm" (small frames); Show defaults to Frames; List view: plate, Kind, File chip, Variants chips. Localhost now on 4440 (browser only). Views (2026-12-01 reorganised): Grid (square frames, marks in quarter-size small frames named on hover, glyphs by code point), Waterfall (frames at content shape), Explorer (standalone, folders by cover), List; no More button, right-click menu; Show/Corners/Folders settings removed. Earlier: Grid in Frames: every element a square frame, caption below, controls on hover per kind (Framed), colours and pictures full frame, sets as collages with a scrim; folders take a cover (LibraryFolder.cover, square or 16:9) or the folder figure, centred like Finder. Launches start blank (no tabs restored). Old app archived in ~/Desktop/area-archive/app-2026-11-29.
- **Library gallery from the containers page (same worktree, 2026-11-29, uncommitted).** The app now runs as a plain
  localhost (`npm run preview -w @area/desktop -- --no-electron`, launch entry `desktop-browser`, port 4420). The gallery's
  views are Waterfall, Grid, Row, Sheet (a set with no names) and List; the View menu adds Show (In containers /
  Standalone, which replaced Plain), Corners (Rounded / Square) and Folders (Collage / Folder / Stack). Captions are one
  row, a folder's count after its name, More under the frame. Asset card gained `mosaic="collage"` (spec updated, no demo
  tile yet). Not reviewed by the owner; containers page artifact DMvzBCM46WWQHDqFM2DfyP is the reference.
- **The Library, second pass (worktree `area-serif-c-9ea0ff`, branch `claude/area-ide-companion-layer-5d20c3`,
  2026-11-25, uncommitted; the brief itself merged as PR #246).** Labs › Library is a file explorer for all of Area
  (2,067 elements read from the app's sources): Home and Discover above a tree with colored kind icons, a header and a
  tab trough (`selection="trough"` on Nav), a gallery in four views and three sizes, an element page with a live stage,
  In context, Keep and Add to system. Count is plain for a count of things. The record, the decisions, the measured
  performance and what is not done are in `docs/research/companion-layer-2026-11-22/library-plan.md` ("Result").
  Open: clicks still take 80–250 ms to paint because every element inherits about 3,000 custom properties (the token
  follow-up); the owner has not reviewed any of it.
- **System status and plan step A (worktree `variable-serif-typeface-df1f42`, branch
  `claude/design-system-refinement-c3351f`, 2026-11-19, uncommitted).** `docs/research/system-status-2026-11-18/README.md`
  is the evaluation (status, the 62 settings and what fails when they move, components against the settings, what open
  source systems do, work plan A–J, owner decisions). Step A built: cross-setting sweeps in
  `packages/tokens/src/sweeps/` (colour 5,400 combinations, geometry 36,450, a ratchet over `known-failures.ts`: 21
  entries, defects for plan B and owner decisions); `check:rendered` takes `--set`, `--corner`, `--families`, `--fast`,
  unknown settings fail loudly, MAX_BOX follows the page's large control, per-corner baselines in
  `scripts/rendered/known-failures/`, `check:rendered:corners` (eight corners, one at a time, a capture lock); CI gains
  `changes`, `behaviour`, `rendered`, `rendered-corners` and `output` jobs. Not verified: the new CI jobs have never
  run on a runner (baselines were recorded with macOS Edge); corner runs over every family (only the 21-family fast
  subset ran). **Step B built (2026-11-20, PR #244):** tone and hue outlines, light marks,
  dark vivid inks, dark secondary inks and the accent selected plate now hold their floors on every ground
  (`color/layers.ts` HOLD, six `layer-*` helpers); 19 defect entries removed from `known-failures.ts`, four owner
  decisions remain; light tone outlines are slightly darker at defaults; built CSS grew 11% (area.css 3.51 → 3.90 MB),
  worth a shortening pass. CI: first run's browser jobs failed to launch Edge in time and hung; launchers now wait 60 s,
  print Edge's stderr, time out every call, and Linux has its own baselines in `scripts/rendered/platforms/linux/`
  (the rendered jobs fail and upload `proposed-baseline/` until one is read and committed).
  **Step C built (2026-11-21, uncommitted at the time of writing):** drawn icons (Select chevron and check, Checkbox
  check, Plan tick, Spinner) follow the type's icon weight through `@container style(--area-type-base: N)` steps
  (Stroke width is the frame width, not icon weight, so the audit's "ignores Stroke width" was wrong); Spinner, Slider
  thumb and Switch travel scale with type; one figure scale for the five file families, named plot heights, modal
  widths and palette top; a media glass recipe (video-player.css) read by Attachment; `--area-opacity-pending` (the
  one new token); the density waiting list is empty; named local layers for z-index (DESIGN_SYSTEM "Local stacking");
  new ratchet tests icon-weight, size-tiers, literal-paint, z-index, opacity. Nothing moves at the defaults (full
  `check:rendered` unchanged, 429/429 behaviour). Touched families stay In review; their reasons were not rewritten
  in `component-status.mjs`. Owner decisions open: whether file figures, plot heights, modal widths scale with type;
  a `mark-xs` role for Presence sm; Select's chevron weight (1.125 against Glyph's 1.045 at type 13); Switch travel
  proportion; Spinner lg's role. CI second run: behaviour 420/429 on Linux (headless Linux reports no mouse, so
  `@media (hover: hover)` is false: both launchers now pass a mouse via `--blink-settings`; Ctrl+N/P test scoped to
  macOS, the browser keeps those keys elsewhere); rendered captures hang mid-run on Linux only (being hardened).
  Next: plan D (simplify the settings; needs the owner's picks). Phase 3 below merged as PR #235.

## Earlier state (2026-11-15)
- **Project evaluation and Phase 3 start (worktree `area-project-eval-3594b0`, 2026-11-15, uncommitted).** Where it
  stands: origin/main through #234 holds Phases 0–2 of the system evaluation (PR #233) and CI split (#234); no open PRs.
  6 families are owner-Complete, 119 In review with reasons (Phases 1–2 reopened them), 1 intentionally unrefined, 2
  deprecated: the owner's review is the bottleneck, and the Phase 2 review page (owner questions listed in the
  2026-11-14 entry below) is still not built. Baseline on main: build green, behaviour 426/427 (one states sweep timed
  out at 30 s under load, not an assertion). Phase 3 (plan §5 C) built here, owner picks from artifact 44oLG9Tk…
  (`verdicts`, all "take-every-recommendation"): **C6** `timing.ts` (every wait in one module, MOTION.md "Timing",
  cohesion test against literal delays; Custom select's typeahead joins the 1 s window); **C5.6** tooltips open at 300;
  **C5.1** the Toaster region is a manual popover rendered through a portal into a container that moves into the open
  modal (react-dom is now a peer dependency; toasts over a Dialog or Drawer can be pressed), timers pause while the
  window is hidden or unfocused; **C5.3** `modal.ts` (focusInitial: autofocus, body's first control, footer's first
  action, never the close; useBackdropDismiss; lockPageScroll pads the body by the classic bar's width because
  Chromium drops the root's `scrollbar-gutter` while a modal is open; anotherModalOpen), adopted by Dialog, Drawer and
  Command palette (palette: drag-out no longer closes, page locked, hotkey subscribed once, ignores repeats and waits
  for another modal); **C5.4** Confirm dialog ignores backdrop presses (`dismissOnBackdrop`); **C4** `composing.ts`
  in every Enter handler on text entry (palette and Approval newly guarded; cohesion test); **C2.3** palette Ctrl+N/P
  and Ctrl+J/K (the hotkey wins where they meet), Tag picker tags out of the Tab order and reached with ← (Backspace /
  Delete removes, focus to the neighbour; onDismiss), Combobox group ids from the index; **C5.5** (part) Hover card
  stays open when Tab moves into it and Escape returns focus without reopening. Behaviour gaps closed and unmarked:
  C5.1 ×2, C5.3 ×7, C4, C2.1 (Custom select window); new tests for palette Ctrl keys and Tag picker keys. Not done in
  Phase 3: C1.1 menu engine + submenu intent (6 gaps), C1.2, C1.3 (owner: swallow), C2.1 list navigation and
  typeahead cycling (2 gaps), C2.2 roving focus, C3 useFormField, C5.2 arrows, C5.5's toast/chip/tag focus rescue and
  Scroll area Tab stop, tooltip scroll dismissal (C5.6), LOADING.minVisible, C7 performance and delivery, C8.
  Housekeeping found: ~160 worktrees, most stale; `kanji-variable-typeface-8093cf` (101 files) and
  `animated-data-diagram-f5e981` (126) hold uncommitted experiments work; the main checkout has 4 modified experiment
  files and `.git-stray-refs-backup-2026-10-14/`. Nothing deleted.
- **System evaluation, worktree `design-system-audit-6f0eac` (2026-11-11; research and plan only, nothing built, uncommitted).**
  Owner: evaluate "all components as a whole design system" in every detail, research other products deeply, then "come
  up with a plan". Fourteen cited reports in `docs/research/system-evaluation-2026-11-11/` (five source audits, five
  reference studies, four reviews of all 125 families as rendered light and dark, plus the capture method); `README.md`
  there is the evaluation and the plan (145 items A–F in phases 0–5, 451 findings placed, coverage table), `plan.json`
  the same as data, `page.json` its review-page copy with no reference names. Review page
  https://claude.ai/artifact/44oLG9TkPg6TnirwEWouns: 25 owner decisions, 104 fixes (45 quick wins), 16 capabilities;
  picks in `verdicts` (doc id = item id with `.` as `-`; empty at publish). Phase 0 starts by merging
  `electron-app-audit-cleanup-35275b` (heading weight 600, title-xl, light Layer contrast 50, Link as button). The
  rendered capture set lived in the session scratchpad and is gone; `rendered-method.md` says how to remake it (plan item
  F1 brings it into the repo as a check). Not verified: hover, focus and pressed paint; live products beyond six.
  **Phase 0 built (2026-11-11, uncommitted; owner took every recommendation, all 145 picks in the artifact).** F1 rendered check
  (scripts/rendered, `npm run check:rendered`: 125 families light and dark at true scale, 53 known failures, all text
  0.6 px off centre, each tied to B2.2; snapshots for header bars, marks, corners, the dark floating edge), F2 behaviour
  harness (tests/behaviour, `npm run test:behaviour`: 187 tests in headless Edge with real input, 48 gaps marked against
  plan items; it corrected the audit: Combobox required does block, Radio group required never blocks, Time field and
  Calendar submit while disabled), F3.1–F3.3 (tile names, gallery/fit.ts fit and true height, demos; Input group and
  vertical Slider minimums; Panel tiles renamed properties / code-inspector), F4 (REVIEW_REASONS, shown under Status), F5
  (apps/desktop/scripts/api-rows.mjs generates the API tab from the manifest and prop JSDoc; unions typed from the
  manifest; no reference names in prop docs, tested; 41 of 48 React-versus-manifest mismatches closed, 7 left with
  reasons), F6 (stale comments and docs; check:docs asserts counts and writes the Strokes table with `-- --write`), F7
  (a Specs tab measured live per family, src/specs-tab.tsx; token usage and rules in tokens.json;
  docs/CONTRAST_PAIRINGS.md), F8 (packages/styles/scripts/vocabulary.mjs and its lint: 74 deviations each with the plan
  item that migrates it; nothing renamed), F9 (one CSS and one React file per family: 129 and 150 files; exports
  identical; area.css not byte-identical, same rules, two harmless moves; rendered snapshots unchanged). Every check
  passed on the final tree: build, typecheck, tokens, contracts, lint:manifest, React, desktop 108, output, consumer,
  docs, app-css, playgrounds, behaviour, rendered. Electron relaunched from this worktree (the two other sessions'
  windows were quit). Not done: F0 (merge electron-app-audit-cleanup-35275b once committed, then recapture at light
  Layers 50), F3.4 (demo copy and a media set: needs the owner on photos), F10 (later), F7's `area check` / `area mcp`
  reading token usage. Open for the owner: Specs beside Spec as tab names; tokens.json +440 kB in the app bundle; five
  vocabulary questions (heading vs title, expandedIds vs openIds, identifiers as title, Panel bar vs header, cancelled);
  component fixes parked for Phase 4 (Chart last tick, Turn notice width, Design card held fit, Tree view guides, a
  disabled Mention has no look). Phase 1 follows.
  **Main merged in and Phase 1 built (2026-11-11, uncommitted).** origin/main through #222 (the app audit's heading weight,
  title-xl, light Layer contrast 50, Link as button; #220; #221) was brought in under the Phase 0 work with a tagged
  stash (F0 done). The repo sits in an iCloud-synced folder that makes "X 2.ext" copies when many processes write: sweep
  with `git ls-files --others --exclude-standard | grep -E " [0-9]+(\.[a-z.]+)?$"` before building; copies moved to
  the session scratchpad. Phase 1 (plan items A1–A11), six workers, every check green on the final tree (tokens 43,733,
  React 816, desktop 146, behaviour 351, rendered: 48 known cap-centring for B2.2, 1 known dark-edge sample): spacing
  (gap-row on ui-gap-step, gap-section and inset-page tokens, menu rows 8 with labels at 32 / lists from 160, rows on
  the height ladder, whole-pixel insets), corners (radius-step = radius-control-md; Card min(container, 0.6 × inset) =
  10 / 8 / 12; Dialog, Drawer, Design card, Asset card 16; floating lists 12 with rows 8; Table and Plan steps 16; the
  Corner setting now says "10px on a 32px control"; 35 → 32 distinct corners; a radius lint), type (text-xs for marks
  only; joined lines at the name's size, muted; item names 500; Page header md 26/30/600 and lg 32/40/600; tabular
  figures; Tag 11 at every density; text-xs-code-leading; --area-underline-offset; chart ticks sans), ink and dark (dark
  washes 8 / 14%; bg-float lifts dark floating surfaces one step with one edge, asserted by the rendered check; dark
  muted #b9b9b9; fg-subtle, fg-disabled, fg-placeholder derived; card media plate; Alert title in default ink), motion
  (duration-quick, ease-effects, ease-exit; menus 140, dialog 210 / 140, palette 140; list highlight instant;
  data-opened-by="keyboard" from overlay.ts; press on the plate; Speed now means a dialog's open), focus and targets
  (the ring off a solid fill, Contrast More 3px, forced-colours coverage, one shared hit target 24 / 44; focus and
  motion suites in tests/behaviour). About 110 families In review with reasons. Review page (artifact J2qDDqMxy8v2empnncmVNG, picks in `verdicts`):
  docs/research/system-evaluation-2026-11-11/phase1-review/ (ten owner questions, ids q-…). Not done: the third ink is
  not distinct (dark APCA Lc 60 floor binds: owner question q-floor); secondary / tertiary rename; Tabs status mark;
  Number field steppers and Split button trigger under 24; 44 touch targets where neighbours abut; A9.6 regular-weight
  trial needs a new setting; F3.4 demo media; F10. Captures: .cache/rendered/before-phase1 and after-phase1. Next:
  Phase 2 (shared parts), after the owner's picks on the Phase 1 page.
  **Phase 2 built (2026-11-14): all three waves, every check green.** Wave 2: one field shell (input.css; steppers and the
  Split button trigger own 24 with no overlap; selectable Table rows on the height ladder), two header bars and one
  corner-control rule (inset.css; a close beside a title centres on the title's cap with its glyph on the side column,
  the title always on the inset: the one named exception), one floating surface (popup.css: frame, shadow stack, corner
  table in DESIGN_SYSTEM "Overlays"; Alert and Toast actions wrap, text never cut), twins on one track and a density
  ratchet (density.test.mjs). Wave 3: open / pressed / hover-reveal paint (touch always shows revealed parts), selection
  (selection.css, literal fills to roles, state-paint.test.mjs), disabled and read-only one way (read-only = one fill
  step deeper), leftovers (one floating shadow for Toolbar / Selection bar / Titlebar, pills exactly radius-full, density
  ratchet 88 → 10). Cap-centring known failures 48 → 13 (all marks: the whole-pixel baseline rule and the centring rule
  conflict, an owner question). Reports: docs/research/system-evaluation-2026-11-11/phase2/. Owner questions for the
  Phase 2 review page: mark baseline vs centre; pressed floor above hover (1.009:1 when Hover and Pressed fill steps are
  set equal at light Layers 100); thin read-only cue (1.02:1 dark Layers 100); on-toggles now press (reverses audit
  A-13); the footer rule while a body scrolls (reverses dialog.md's exclusion); Board icon gaps 6 → 8 and five other
  fixes that move the default; Badge inverse; a selection-solid-active role. Next: the Phase 2 review page, then Phase 3.
  **Phase 2 wave 1 built (2026-11-14, uncommitted).** The owner took every Phase 1 recommendation (verdicts on artifact
  J2qDDqMxy8v2empnncmVNG; the five questions with no marked recommendation took the first option, which keeps what was
  built, and adds the Regular weight trial). Wave 1, four workers, reports in
  docs/research/system-evaluation-2026-11-11/phase2/ (frame, rows, marks, weight): one frame recipe in surface.css for 19
  families (corner roles block / card / around, inset ladder, nested floor; chat card corner = medium control corner +
  bar inset = 16 at the defaults, so Composer and Approval 19 → 16; Card follows Corner above 10); one row table and one
  text-centring model in inset.css (cap slot, line slot, text box; known cap-centring failures 48 → 34, the rest are
  fields and a few leftovers); one mark recipe in inset.css (14 / 18 / 22 at every density; chips square at Corner 0);
  a Regular weight setting (axes/regular-weight.ts, 400–470 step 10, default 400, Inspector › Size). Every check green
  on the combined tree after two fixes: Switch's own target property renamed --_target so the shared hit-target rule is
  the only --_hit, and a cohesion test's backtracking pattern replaced by a linear walk. Snapshots corners and
  header-bars updated for the intended moves. Wave 2 (field shell B3 with the centring model and the steppers, header
  bars B4, popup surfaces B6, twins and density B8 with the leftovers) and wave 3 (state paint B7) follow, then
  origin/main is merged in (it moved: experiments and typefaces only) and the Phase 2 review page is built. The session
  scratchpad is wiped when the app restarts: the worker brief is rewritten from this entry and AGENTS.md.
- **Area Serif 0.66: vertices one construction (`parts.vertices`: flat outside 0.42 stems, point inside; w's and M's sharp points were 0.65's uncross). Optical fit pass (`tools/fit/fit.py`): 22 letters' sides (`spacing.OPTICAL`), capitals 13 a side looser, kerning rebuilt from measurement (`fit_kerning.json`, 789 values; 0.38's carry-over had left fo 86 tight, Gw 96 loose), MIN_GAP 13. Regenerate the kerning after any bearing change (skill `area-serif-construction`, Fit). Open: figures' fit, spurs' corners (owner's call). Page republished as 0.66.**
- **Area Serif 0.65: one construction per part. `typefaces/area-serif/parts.py` builds the b d p q bowl, every join of a curve to a stem (a point on the stem's edge, neck 32 on branches and 54 on run-ins, one leaving angle), spurs, u from n's arch, a's lower stroke; it runs in `qa.py`. w's crossed peak fixed (`pathlint.crossings` is an ERROR now, `clean.uncross`); eng and mu rebuilt from n and u; stray segments dropped. New skill `area-serif-construction` (part table, thick-to-thin ladder, research). Open: germandbls and the hooked Extended-B letters still on old joins; u's level head serifs (owner's call); capital and figure bowls not in the system; not seen in the app. Page republished as 0.65.**
- **Area Serif 0.64: every thick/thin transition scanned (`tools/joins/swell.py`: 0 bumps); n h m one arch (`balance.same_arches`), stems 78 end to end on b d f h i l q (`even_stems`). Left as the owner's: u's joins, t's top. Page republished as 0.64.**
- **Area Serif 0.63: a is option C (owner's pick, `balance.A_OPTION`), and the arc into its drop is fitted to c's swell (`tools/joins/arc_profile.py`). Page republished as 0.63.**
- **Area Serif 0.62: round ends on y, g's ear and a's drop (`joins.round_ends2`), e's counter corner squared.**
- **Area Serif 0.60 and 0.61: v w x y serif lengths on leaning strokes (`balance.lean_serifs`; closed 0.90, open 0.58 stems), s's lower bowl, a's bowl bottom; the owner's W/X serif picture was the proof tool's grid fitting, proofs now by `tools/joins/plain.py`. Then 0.61: w widened to Georgia Pro's width (`widen_w`). Open: the owner's pick among a's options A B C (`docs/research/serif-typeface-2026-11-10/img/a-options-0.62.png`; build with AREA_A=B or C, `balance.a_option`; the build carries A), g, y's end, s's top arc. Page republished as 0.61.**
- **Area Serif 0.59: e and g lightened (`balance.e_g`; e +12% to +7% ink, g +19% to +15%; audit-0.58.md's last section). Page republished as 0.59.**
- **Area Serif 0.58: e's bar junction and the full audit (same branch).** Owner asked for a deep serif,
  height/width and thick/thin ink audit. Evidence and tables: `docs/research/serif-typeface-2026-11-10/audit-0.58.md`;
  tools `tools/joins/audit_*.py`. Fixes in `typefaces/area-serif/balance.py` (heights, bars, diagonals per stroke, arcs,
  stems, descender feet), `joins.py` (e junction, barbs sized to the stem: 0.54's were sized to the cap height and made
  C and S 10-14% heavy; head serif tips 30) and `clean.THIN_CAP` 0.525 (capital hairlines 51 to 47). QA passes; page
  republished as 0.58. Open: the audit note's "Still off" list (g e a x y v s, Q, I, 7), proposals 2 and 6. Not seen in the app.
- **Area Serif 0.50 to 0.57: flatter head serifs, C's lower end, diagonal joins, C and G toward Georgia Pro (same branch).** Owner took proposal 1: `joins.flatter_flags`, 15 to 8
  degrees on b d h i j k l m n p r about the stem's top corner. Then 0.51: p's and r's head serif at n's height (`level_flags`; r's notch stays).
  Then 0.52: C's lower end is a level cut 30 wide (`C_end`, proposal 3).
  Then 0.53: diagonal joins' open side takes the bracket's shares
  (`steep_diagonals`, 24 joins, handles only; the closed side keeps its fillet). Then 0.54 (owner's pictures over Georgia Pro): C G S
  barbs lower (0.66) and wedge-shaped, G's bar and stem moved (-16, -22) as one piece (`G_lower`), k v w x y inside
  joins one fillet (`even_fillets`). Then 0.55: Georgia Pro's notch and spur on the C G S barbs
  (`barb_spurs`; owner chose it over a thinner tip). Then 0.56: lowercase s too (`s_spurs`). Then 0.57: figures surveyed, only the 7's beak (30) and the 5's round end
  (88) changed (`figure_ends`). Page republished as 0.57. Open: proposals 2, 6; the 5's heel; G's chin (Georgia Pro's runs lower; not taken).
- **Area Serif 0.49: steeper joins (branch `claude/variable-serif-typeface-7a7273`, 0.48's branch merged in).**
  Owner: thins not too thin, curves into serifs and inside counters steeper, C and G tops toward the references, less
  old style. `typefaces/area-serif/joins.py` runs after lightening: bracket handles 0.70 / 0.90 (`clean.BRACKET_SHARES`),
  arm flares 1.5 H stems (E F L T Z) with a small corner where E's and L's lower arm leaves the stem (replaces the owner's
  0.34 L corner; say so if asked), C G S barbs to 0.695 of the cap height and 42 wide, tails and beak ends 30 units.
  Evidence, measurements and six open proposals (head serifs 15 to 8 degrees first): `docs/research/serif-typeface-2026-11-10/evaluation-0.49.md`;
  scans in `tools/joins/`. QA passes; page republished as 0.49. The owner's screenshots never arrived: confirm the joins
  meant. Not looked at in the app.
- **Area Serif 0.48: Vietnamese (same branch).** Hook above, horn, Ơ ơ Ư ư and the 64 missing toned letters
  (`charset.hook_above`, `horns`, `vietnamese`); shaperglot `vi_Latn` passes. Fixed 0.47's accented i's (kept the old
  dotless i's width: `follow_rebuilt`), typed accents vs ready-made (`align_anchors`, 70 anchors), and ą ę į ų Ę ŀ
  rebuilt from Area's letters. QA 21/21, 0 path errors, fontbakery 0 FAIL. Page republished as 0.48. Committed, not pushed.
- **Area Serif 0.47: the full character set (branch `claude/focused-pare-265e4e`, on top of PR #224's 0.46).**
  `typefaces/area-serif/charset.py` runs last in `normalize`: lightens the 163 punctuation, symbol and accent outlines
  lighten had skipped; rebuilds from Area's finished letters ı ȷ, Đ đ Ħ ħ Ŧ ŧ Ł ł Ø ø Þ þ, ſ, æ œ Æ Œ, the f ligatures
  (with carets), superiors, inferiors, ª º (fractions follow); hyphen and dashes at the minus's weight; one tabular
  width for figures (`tnum`/`pnum`) and maths; new arrows, maths, primes, currencies, spaces, dashes and interface
  symbols. 6 9 joins, 8's spine and X fixed in `clean.py`. `check.py` holds `charset.COVERAGE` (21 of 21); QA: 0 path
  errors, fontbakery 0 FAIL / 1 WARN, evaluate jumps 27. Page republished as 0.47 with a Character set section; no
  new owner saves were waiting. Inventory, gap list, measurements and what is not done (Vietnamese, Ŋ ŋ ĸ ß and
  Extended-B / IPA still Libre Baskerville's, oldstyle figures, small caps, c_t s_t s_p; Vietnamese done in 0.48):
  `docs/research/serif-typeface-2026-11-10/charset-0.47.md`. Committed, not pushed.
- **Area Serif, an original variable UI serif (2026-11-10 to 12, branch `claude/variable-serif-typeface-df1f42`).**
  Derived only from Libre Baskerville's points (OFL 1.1: Area Serif must stay OFL and never be named Libre
  Baskerville); Georgia Pro and Serrif are measured, never traced, and renders of them are never committed. Code in
  `typefaces/area-serif` (derive.py → normalize.py → owner_edits.json → build.py; `qa.py` = targets, pathlint, parts
  audit, fontbakery; venv from requirements.txt), research and page tools in `docs/research/serif-typeface-2026-11-10`,
  skill `area-type-design`. The owner reviews and drags points on ONE page, https://claude.ai/artifact/1QUvcPjfjjkxBLVTRcNrVC
  (editor_page.py; bump BUILD and add a tools/changes.json entry every publish; saves in its db collection `edits`,
  pulled with ArtifactData, lower and upper case into separate out_dirs). Built through 0.46, uncommitted (0.46: final pass: r's top one curve and end radius 50, one bracket curve on every head serif (`brackets_one`), redundant points removed (`tidy`), e eye corner; audit numbers in changes.json; 0.45: r's arm and end fitted to Serrif's measured profile (`clean.r_top_measured`, points never read), end 18 units further out; 0.44: r = option C drawn rounder by `clean.r_top_round` (quarter-ellipse arm, circle end radius 52), lighten leaves circle quarters alone; 0.43: 6 9 long strokes and 8 waist lighter (`figure_joins`); r options A-E on img/r-options-0.43.png, built with AREA_R_TOP / AREA_R_REACH / AREA_R_EAR / AREA_R_WIDER / AREA_R_FOOT, build carries A (foot 1.6) until the owner picks; 0.42: figures 1 and 4 stems to H's, 1 upright, 7 diagonal +4; 0.41: r's top from Libre Baskerville and wider, t taller with the owner's 0.40 save folded as `by_position_final`, ink balance: T stem 101 to 86, N M v w y diagonals and S spine down; 0.40: lighter stems 82 to 78, H 90 to 86, by `clean.lighten` on the finished outlines just before spacing (a lighter stem in derive.py breaks position-keyed rules and owner saves; derive still says 82/90); 0.39: round strokes' thick 1.12 to 1.05 stems, capitals 1.13 to 1.07, o contrast 2.00; stems 82 to 78 tried and taken back: the stem is baked into rules as positions (f hook, e bar); 0.38: thins evened downward to 0.52 (owner: thin the thicker parts; o contrast 2.14), s rebalanced, t taller, e toward Georgia Pro, r wider, and `spacing.py`: bearings follow Georgia Pro's fit plus an offset, LB kerning carried over, near-touches opened; 0.37 (superseded): one thin value, arches and open tops raised to the bowls' 0.65, capitals 0.63; 0.36: evenness pass against Georgia Pro in `clean.py`: exact lines, one shoulder on n h m, one thin value for arches and open tops, one bowl tension, upright barb faces; evidence `evaluation-0.36.md`; 0.35: S redrawn from Georgia Pro's measurements, longer cap beaks and barbs, n h m arch, e, the L save as `by_position_end`; 0.34: B's bowls and counters, E and F middle arm, A and e bars toward Georgia Pro; 0.33: Georgia Pro's widths by counter stretch `set_widths`, serifs 0.85 and tip 30,
  one corner-rounding rule `soften_ends`, U's head serifs; the design's rules by part are in
  `.claude/skills/area-type-design/references/area-serif-guidelines.md`; 0.31: the c's end; 0.32: the owner's set-wide evaluation and cleanup,
  `docs/research/serif-typeface-2026-11-10/evaluation-0.32.md`: `harmonize` evens curvature at smooth nodes, figure
  bowl weight bug fixed, e bar 0.55 stems, serifs 0.92 / caps 0.90, one bracket curve, round dots; `evaluate.py` is the
  curve report). Never run `derive.derive()` alone before generating the page: it overwrites the build's UFO with
  un-normalized points; run `build.py` last. Open: the owner's pick among the r iterations G-K on img/r-options-0.45.png (built with AREA_R_BALL / AREA_R_END_REACH / AREA_R_ARM_THICK / AREA_R_LEAVE / AREA_R_NOTCH / AREA_R_K / AREA_R_NECK_BACK / AREA_R_STYLE; the build is still 0.44) and verdict on 0.44 and the guidelines' open list; y and J ends stay
  larger (1.27 stems, owner's edits); kerning, punctuation and the weight axis not started.
- **Four products rebuilt from Area, worktree `electron-app-audit-cleanup-35275b` (2026-11-10, PR).** Owner asked for four
  real products' main windows at real scale as a stress test. Built as Patterns: Chat assistant, Document workspace, Code
  editor, Assistant with a document panel (`content/examples/product-*.tsx`, `styles/product-*.css`, layout CSS only, no
  product names). Findings and the ranked gap list: `docs/research/product-recreations-2026-11-10/README.md` (flat
  hierarchy: weight tops at 500, no size between 26 and 52; no region depth at Layer contrast 0; no reading face; no shell,
  thread or account-row parts; rows stop at 24; no scroll edge). Seen at 100% in a hidden Electron window, light and dark;
  not compared side by side with the products. Then (owner: "Hierarchy and depth", 2026-11-11) two additive type roles,
  `weight-heading` 600 and `title-xl` (32/40 at 13), with their rules in DESIGN_SYSTEM.md; the screens' sidebars on the
  recessed chrome ground and Layer contrast 50 on each screen's root (Area's default stays 0). Token tests 40,131, React
  780, desktop 83 pass. Then (owner: "Yes, 50 in light") light Layer contrast's default is 50 and
  dark stays 0 (`color/layers.ts` DEFAULT_LAYERS_LIGHT / _DARK; THEMING.md); the four screens follow the default. Two contrast
  tests failed on the new darkest light ground (#f1f3f5, Cool's control hover) and were fixed at the source: series marks
  are solved for it (pink and purple step one deeper in light) and the charts' danger red is #ff4849 (was #ff4a4b). Saved
  systems keep their own stored value. Open: 600 for reply headings everywhere, a heading role in Message,
  a chrome prop on Panel, dark region separation on a near-black page.
- **App audit and cleanup, worktree `electron-app-audit-cleanup-35275b` (2026-11-10, PR).** Owner asked for an audit of
  the system, customization, the project flow, Chat and the IA, and for bloat removed. Five read-only audits ran; their
  findings and the open decisions are in the session's report (not yet a review page). Done here, the objective part:
  removed `layer-map.tsx`, `page-colour.ts`, 79 lines of unused app CSS and 14 dead exports; code-block, composer,
  custom-select and meter now show In review (they sat in neither status set); restore of a version or iteration drops
  the logged changes it undid and the editor's stale undo steps; a removed layer or page takes its comments; the stage's
  and the viewer's keys leave a focused control alone (Space, Enter, arrows, Tab on the design panel's tabs and header
  buttons); ⌘K New theme adds the theme first; Recent names Labs › Chat; links leave the app only as http, https or
  mailto; the reference library is read once, not per page; middle dots and "repository" out of the flow, design and
  Chat copy. Checks: typecheck, desktop tests 83 (1 new), app-css, docs, playgrounds; seen in the browser preview light
  and dark; Electron relaunched from this worktree, not driven. Then (owner: "Newest UI onto Area") the flow dock and Play
  bar became Area's Toolbar on its surface (ToolButton shared from design-select), the flow node takes the Selected
  stroke and focus ring settings (still a ring and an outline, so ports and lines hold), and the flow map's type and room
  use the ramps; seen in the preview light and dark. Then (owner: "Yes, add it") Link took a button form,
  `as="button"` (docs/specs/link.md, 2026-11-10; React 780 tests), used by the Components overview's family title and
  Show all, the flow checks and Setup's notes; Link is still marked Complete (owner to say whether it reopens). Not done (need the owner or a visual pass): the flow
  node on Card, the change-log row, the token reference chip and Setup's answer row (not link-shaped); flow links by node id; iterations storing each design once; chats closed
  on reload; Chat's "not connected" state; output paths checked in main; apps/docs and docs/research slimming; labs;
  one theme editor; workspace places in Home's tab.
- **Desktop app: a project's own code, from chat to GitHub (2026-11-10 to 11, PR from branch
  `claude/desktop-app-analysis-0523e3`).** The desktop app analysis's whole build order
  (`docs/research/desktop-app-analysis-2026-11-10/README.md`, "Built", step by step; review page
  https://claude.ai/artifact/KnodsVM8y8WTmkTUWbxz5d): a project folder where Chat works and chats are kept per project;
  Changes (per file Keep or Undo, line comments); Preview with Choose; `preview.screenshot` and Settings › Coding apps;
  `area://` links and Open in editor; tab activity marks, notices and ⌘K commands; the smoothness pass (far sections skip
  layout, regions catch their own failure, panels slide); Versions (Save, Ask for review, Publish via git and `gh`);
  Technical tools, off by default (Files, editor, terminal). Tested with stand-ins (`AREA_AGENT_SDK`, `AREA_GH`): no live
  Claude reply in a project folder and no real GitHub review yet. Open items are in the README's "Not built" lines.
- **Customization study (2026-11-10, merged 2026-11-11; a study, nothing built).** Research, measurements, scripts and
  the proof-of-concept paint: `docs/research/customization-2026-11-10/`. Implementing session: start at its README's
  "For the session that implements this" (the 48 current recommendations, build order, how material must be drawn,
  what is not verified). Review page https://claude.ai/artifact/KYm9eaQ6TaDyKvAA8LpwiL; picks in `verdicts` were empty
  at merge, so confirm the recommendations with the owner first. Headlines: settings offer far finer steps than show (2
  to 5 clear levels on most scales); material becomes five registry levers (Curve, Edge light, Well depth, Glass, Glow)
  with a fixed component by effect table; setup and chat share one `ask_design` question tool.

## Earlier state (2026-11-08)
- **Direct editing, worktree `design-direct-editing-b4f631` (PR, 2026-11-08; main through #216 merged in).** Owner: "fully editable vector
  figma code canvas (everything except an infinite canvas, each design is isolated to its own container only)". Research
  and ranked options: `docs/research/design-editing-2026-11-08/README.md` (three cited reading notes beside it); review page
  https://claude.ai/artifact/Ro31YaD6Uq2STLnWv4DcNv runs the slice live, 9 picks in `verdicts` (ids model, migrate, click,
  shapes, insert, guides, drag, runs, next; empty at publish, recommendation drawn as chosen). Built (the recommendations):
  a layer's own design document (`src/design-doc.ts`: element / component / text / shape nodes, stable `n<id>`s, ops
  patch / insert / remove / move / batch each returning its undo, `toJsx`); migration on the first edit from a hidden clean
  copy of the screen, components kept with their props via React fibers (`design-capture.ts`; analytics read back 775 of
  775 nodes); `design-editor.tsx` (commit, ⌘Z / ⇧⌘Z, legacy overrides replayed); `design-render.tsx` (draws it, Insert's
  list); `design-select.tsx` rewritten as the stage editor (tools V F R O T, Insert ⇧I, drag reorder with a drop line,
  shape move with snapping, 8 handles 16 hit, size pill, words in place, ⌫ ⌘D arrows Enter Tab). `DesignChange` gains
  optional `node`, `op`, `undo` (shape compatible for Chat and Flows' `link`); `Layer.doc`; `logDocChange`,
  `revertChanges`, any-order `undoChange`; iterations coalesce a run of edits (60 s). Code tab writes a design's code.
  Intake: tool bar a composition; handles app-only, "Selection frame" candidate in COMPONENTS.md. Checks: typecheck,
  desktop tests 53 (14 new), build, app-css, docs, playgrounds. Tried in the browser preview (own storage) light and dark;
  not driven in Electron with the owner's projects. Then the selection chrome became the vector tool's blue (`#0d99ff` /
  `#0c8ce9`, white handles; owner: "brighter more vibrant blue"), and the owner took every recommendation ("go with
  recs", 2026-11-08), so the Next pick was built: **layout controls** — Width and Height as Hug / Fill / Fixed with a
  length in the Design view (`sizeStyles`, `sizeOf`), a double-click on a side handle hugs, padding and gap bars on a
  chosen frame snapping to the space ramp (⇧ all, ⌥ opposite), shapes snapping to siblings. Code shows coloured
  (owner: "use colored text for code"): the review page uses CodeBlock + `content/highlight.mjs`, now one tokenizer pass.
  Capture keeps fields' checked/value and drops React's radio names. Checks: typecheck, desktop tests 55, build. The eight
  taken picks are in `verdicts` (version 3 of the page); "next" is open again and recommends the design's layers. Open: file size
  (iterations copy each design), pen and booleans, multi-select, a design's layer tree, Hug / Fill in grids.
- **User flows, worktree `ecstatic-brattain-e4e57b` (PR, 2026-11-08; main through #215 merged in).** Owner: show "longer flows and complete
  user flows with multiple pages"; study and review page https://claude.ai/artifact/L5ZPadtTxkThgz5X1m3ENe
  (`docs/research/user-flows-2026-11-08/`), then "go with your recs, build the flow like these ui examples" (three
  node editors). Built: a page becomes a flow at its first link (`projects.ts` links, branch, state, note; `src/flow.ts`);
  its map on the stage in the examples' node style (`src/flow-map.tsx`, `styles/design.css`): Start, path left to right,
  branches above, states below, link rows with ports and curves, dotted ground, dock with zoom and Play; a step opens
  from its node and Back returns; On click › Goes to in the Design view (logged, undoable, sent to Chat); Play on the
  stage; state switch; notes; flow checks (Inspector and Checks tab). PRODUCT_UI project-pages bullet, Candidates row
  (flow node and connector). Checks: typecheck, app tests 49 (flow.test.ts new), app-css, playgrounds, docs; seen in the
  browser preview light and dark. Not seen in Electron; flow patterns (proposal 8) not built. Restyled twice on the
  owner's notes: now technical node cards (kind, name, mono source, screen 320 × 200, port rows In / outputs) with
  port-to-port dashed lines on lanes, one turn radius, on the 8 grid; ends verified on ports by measurement. A visual pass then fixed the dock (the map pans in its
  own box), the fit (above the dock) and state rows' words.
- **System inventory and structure, worktree `system-inventory-structure-c39f5c` (PR, 2026-11-08; main
  through #214 merged in).** Owner's scope review: "more straightforward editing tools for customizing and updating a design system,
  components" (BRIEF layers 2 and 3); then "build with recs". Research, ranked options, the working copy's shape and
  what's built: `docs/research/system-inventory-2026-11-08/README.md`; review page
  https://claude.ai/artifact/P44jDDPeDvYu8JeB1ixbFY (`verdicts` empty). Built, every recommendation (Q1–Q7):
  `System.library` / `Release.library` (sparse differences from the manifests, per system), `src/library.ts` (rules,
  `resolveFamily` for the generator, three structure pilots), `@area/react` `SystemDefaults` (read by 24 families; own
  prop, then a parent's, then the system's), Components pages hide what is left out (Show › With left out), the List
  view is the inventory table, Design view's In <system> and Structure; Publish lists library rows and pictures the
  changed families (`library-pictures.tsx`); projects keep their version (`projects.ts release`, `followedVersion`:
  Fixes and Adds reach them, Needs work waits) with an Overview notice, Review and Update (`release-notice.tsx`). Field:
  label on a vertical Stack's first line. Checks: typecheck, build, npm test, React 779, desktop tests 48, playgrounds,
  docs, app CSS, contracts; seen in the static build (4410, browser storage; test project and release removed after)
  light and dark. Electron not relaunched (another session's window open; inventory edits there write the owner's system
  files). Each release in the system file also carries `inventory` and `structure` in the generator's shape (#213's
  definition reads them); the generator doesn't apply `structure` (moved defaults) yet. Open: app chrome and example
  screens don't take the library's defaults; Calendar and Split button don't read
  SystemDefaults; Setup questions not built.

- **Chat workflow, worktree `chat-workflow-study-c0f913` (built, committed, pull request opened, 2026-11-08).** Owner took all recs on
  the study (https://claude.ai/artifact/GszAD4HPUQUjJoG9GwR3Km, picks in db `verdicts`; P12 and P14 Not now). Built:
  the engine's own tools `show_options` and `log_changes` (in-process MCP, zod), AskUserQuestion on and answered from a
  question card, pictures sent as pictures, Ask / Suggest / Change (`electron/agent.cjs`); options drawn as named
  pictures that put their settings on the theme with Undo, questions kept as the person's reply, changes in design words
  with Show code, approvals in plain words, work folded to one line (Settings › Chat › Work), More folds, Edit / Restore
  to here / Try again / Try another way, Ask about this, @ menu of design things, + menu, starters, long paste chip,
  Send to chat as one card (`src/chat/`, `design-inspector.tsx`). Components: Edit summary `EditSummaryChange` + `code`
  fold; Composer `expandable` / `expanded`, cap 8 lines. Tests: `tests/agent.test.ts`, `tests/chat-words.test.ts`.
  Since: branch brought up to main (PR #212's change words: `deleted`, Step `complete` / `error`; onExpandedChange
  passes its event), options show one framed picture under 440 wide (side by side from 440), multi-select questions
  (Chosen marks, Continue), past chats kept (last 20) and offered in @. Not done: a live run (no sign-in), saved
  references in @, before/after pictures on design rows; chat turns in Versions dropped (Versions restores page
  snapshots, not the code a chat changed). Multi-select is typechecked, not seen (no recorded run asks one).
- **Output, worktree `system-output-e26092` (pull request, 2026-11-08).** Brief steps 2 and 5: a published system written
  into a project's folder as code it owns, kept current by a three-way merge, with an agent contract. Research and ranked
  decisions: `docs/research/system-output-2026-11-08/` (README, sources); review page
  https://claude.ai/artifact/3ZXFHZRTqEr4xq9S29zsrg (11 decisions, recommendations built, picks in `verdicts`, none yet).
  Built: `packages/output` (`@area/output`, bin `area`: init, build, check, mcp; TypeScript run as is): `.area/system.json`
  from a release, theme CSS = Area's axes sheet pruned to the chosen values and rebound to `:root` (a second theme on
  `[data-area-system-theme]`), component CSS without left-out components and options, React sources with their import
  closure and a pruned manifest (types narrow), icon sprite, DESIGN.md + an AGENTS.md block + components.json, lock +
  `.area/base/` copies + diff3 merge, checks, a read-only 5-tool MCP server (2025-11-25 `initialize` and 2026-07-28
  stateless). App: Versions › a version › Inspector › Code › Write to folder… (`electron/output.cjs`, `src/output.ts`,
  design words). Verified: `npm run test:output` 13 (the proof point: two systems, a library update, edits kept; same
  bytes; merge vs brute-force LCS), `npm run fidelity -w @area/output` (2,808 tokens + 192 painted values identical to
  Area's, light and dark, 4 systems incl. the owner's Area 1.0.1), the written React type-checks alone, MCP over stdio,
  the app's IPC writing Area 1.0.1 to a scratch folder (220 files, then 220 unchanged), the Code section light and dark;
  typecheck, tokens 29,241, desktop 41. Not verified: the native folder picker and the Write dialog by hand (driven over
  IPC only). Open: choosing between two changes in the app, GitHub destination, resolved token values in DESIGN.md,
  `area check` in CI, publishing the package for `npx area`. Inventory shape note for the inventory session in the shared
  notes folder (`system-output-2026-11-08.md`).
- **Worktree `component-design-review-92c949`: title balance + system gaps build (committed with the components audit build; main merged in 2026-11-08).**
  - Title balance (owner "4 is right"): a component's title is its text's size, its copy a step (4) off; an item's
    name joins its line (DESIGN_SYSTEM "Text pairs"; `docs/research/title-balance-2026-11-06`).
  - System gaps (artifact CWcHa47TDvM9tESQufAmD2, picks in `verdicts`; owner picked L1–L3, C1–C9, then "Take all
    recs"). Built: L1 L2 L3 C1 C3 C4 C5 C6 C7 C8 M2 M3 D3 Q4 T4 T5 S1 S3 — table in
    `docs/research/system-gaps-2026-11-06/README.md` ("Built from the picks").
  - Not built yet (picked): C2 one frame recipe for cards (L) then C9 frame prop; D1 fuller usage entries (schema
    slots, overlay states, missing keys) and D2 stage and date per family; Q1 DOM behaviour tests, Q2 screenshot
    baseline, Q3 accessibility runs (`area-a11y-audit` is the manual half). Owner still to decide: C10, M1, V1, V2.
  - Open from the build: Design card `wide` (16:9) vs Asset card `wide` (2:1) waits for Asset card's retirement; the
    Colors settings' `data-area-colours` attributes need a foundation pass with a saved-theme migration.
  - Checks: build, typecheck, npm test 29241, contrast 536/0, React 654, desktop 31, contracts 9, docs 119, playgrounds,
    app-css, diff --check (test:consumer hung in `npm pack` and was stopped, not run). Seen in the desktop build in the browser pane, light and dark (Tag colours, Panel title,
    Dialog). Electron not relaunched: session `design-interface-ui-4d0a03` runs its own window and watcher.
- **Components audit, built (2026-11-08, same worktree; committed, main merged in, pull request opened).** Owner picked O1–O5, then "Take all recs":
  every Build row built (O1–O7, V1–V7, V9, V10, V15, N1–N7, N14, D1, D5, D6), Later rows in COMPONENTS.md Candidates,
  Decide rows (V11, V13, N10, D2, D3, D4, D7–D9) open on artifact St7jcEipvPoa3GvSwnAvBT. Table and departures:
  `docs/research/components-audit-2026-11-07/README.md` ("Built from the picks"). New families In review: Page header,
  Selection bar, Setting row, Filter bar, Mention, Splitter, Chart; 21 Complete families reopened. Owner calls listed in
  the README's departures column (Dialog 384/480, file tile 64×160, Chart line 1.5, Splitter on the app's panel edges,
  "3 selected" in the app's multi-pickers, untracked/renamed share blue).
- **Elsewhere:** `design-interface-ui-4d0a03` is another session's (design viewer and project pages, uncommitted).
  Merged to main since the entries below: kits #203, aligned answers #204, theme experience #205, illustrations #206,
  fidelity #207, Design card #208, Tabs plate #209.
- **Appearance, same worktree (PR #211, 2026-11-07).** Mode's pictures: the app in a 720 × 540 window (sidebar and
  page, `content/examples/workspace-compact.tsx`), words as bars (owner picked "B as bars" from four layouts and three
  drawings), three across, each a new Radio/Checkbox `layout="thumbnail"` (picture is the card, name under it at the
  start; specs' review notes 2026-11-07; gallery tiles "Layout / thumbnail"). Every Settings picture row uses it.
  Then Cursor's Appearance settings that Area's tokens carry: Text size (12–16 over the followed system's Type),
  Reduce motion, Follow your Mac's contrast, Reduce transparency (`appLook` overrides; research note's second pass).
  Checked in the app light and dark; Follow your Mac's contrast is not verified against a Mac set to Increase contrast.
- **Settings, same worktree (PR #211, 2026-11-07).** Owner: "move dark mode to the settings control" and study
  Cursor's, ChatGPT's and Claude's settings for "full fidelity and useability". Research and decisions:
  `docs/research/settings-2026-11-07/README.md` (ChatGPT and Claude measured in Chrome, light only; Cursor from its
  bundle). Built: no mode button in the Canvas header; ⌘, and the gear toggle Settings; search results take the Sidebar
  (grouped by section, ↓ / Enter, the row scrolled to and marked 3 s); Esc clears then closes; new Chat (default model,
  live or recorded, sign-in) and Keyboard sections; Theme's preview has a System / Light / Dark icon switch. Design
  panel: only its tab row peeks; a tab click scrolls it up.
- **Design interface, worktree `design-interface-ui-4d0a03` (PR #211, 2026-11-06).** Owner: a Figma-like design
  interface with the design in the Canvas, "not full height … a small peak section below, the whole middle section is
  scrollable", the bottom a gallery of iterations and layers plus documentation, code and supporting tabs; Sidebar and
  Inspector unchanged. Picks (asked): a plain scroll scrolls the page; one layer at a time on the stage; iterations
  automatic; extra tabs Components & tokens, Specs, Comments, Checks, Research. Built: a project page is a stage
  (design-viewer `scroll: "page"`, Fit in frame ⇧1 / Fill width ⇧2) over `src/design-panel.tsx` (9 tabs);
  `projects.ts` history (recordIteration in studio's updateProject, 100 kept), comments, notes; `src/design-scan.ts`
  reads specs and WCAG checks from the drawn design; screens' sources in `virtual:component-sources` (`screens`).
  PRODUCT_UI's project-pages bullet rewritten; gap: Tabs sticky list. Checks: typecheck, desktop build, app tests 32,
  app-css, docs, playgrounds; seen headless (Edge guest, test project in preview storage) light and dark. Open: the tab
  row scrolls away (gap); iteration cards picture one layer only; no visual review against the owner's references yet.
  Same day, screens artifact (owner: "show it and all the other main screens … real ui, not just screenshots"):
  https://claude.ai/artifact/8gfAnimqxcwskbY5pcZBsd, the production renderer in iframes, each seeded through
  window.name (in-memory storage, sample References, Geist from npm); builder and states are scratchpad-only. Cleanup it
  found: Fill width is edge to edge (no ground, no window); every panel tab opens with its summary row; Research's head
  overlapped its cards; comment field and button one size; Inspector actions one row per thing (Rename layer is new);
  an empty page keeps its Layers list so the Sidebar doesn't narrow. Then: design frame drop shadow removed (rim kept;
  every viewer), panel sides 16 and even; ConfirmDialog description default ink, trimmed to its baseline (spec review
  note open). Then the editing (owner picks: Area-aware, live + saved, log at the Design view's foot, row menus):
  select on the stage, ElementPanel props/words/layout/fill/type/corner as tokens, `DesignChange` log with undo and
  Send to chat (one message); layer/page Rename, Duplicate, Remove in Sidebar row menus. Then Phase 3, the live Chat
  (owner: "Connect the Inspector Chat to a live agent"): `electron/agent.cjs`, the Agent SDK (pinned 0.3.319) in main
  over IPC, one resumed session per chat, asks before every edit and command (Approval from canUseTool), real Keep/Undo
  from before/after file reads, sign-in failures as a plain error notice; the chat is live in Electron, recorded
  elsewhere (docs/research/inspector-chat-2026-10-18, Phase 3). Turn notice: a wrapped error keeps its mark on the first
  line (spec note open). Tests 39 (agent.test.ts, a stand-in SDK). Open: this Mac's Claude Code sign-in had expired
  (`claude auth login` needed), so no live reply with tools has been seen yet.
- **Marks on one line: Count beside Badge, worktree `vigilant-raman-cdac08` (uncommitted, 2026-11-07).** Owner on
  "Button 44 ✓ Complete": the pair looked like two sizes. Same height and text already; drifted were the shape (Count
  off Pills since 2026-11-01), the text side (Count 3, Badge 5) and the heading's placement (status 1.3 low). Review page
  https://claude.ai/artifact/2g6mM75soKAoZSTmL1pG74, survey of 14 systems in `docs/research/count-badge-2026-11-07/`;
  owner: "Yes, build it" (pills both, side (h − 6) / 2 both, weights kept). Built: Count back on the default Pills,
  Badge and Count text side 4 / 6 at type 13, one-character count `data-single` (a circle), `.studio-overview__status`
  placed as `.studio-count`, Badges table count md, DESIGN_SYSTEM.md "Marks on one line" + cohesion test, specs, docs,
  skill. Count reopened (in review). Checks all pass (react 651, npm test, contracts, desktop build, playgrounds,
  app-css, docs). Follow-up ("Yes, fix both", 2026-11-07): Count and Tag take Badge's whole-pixel cap centre (Count a
  trimmed block box; Tag drops the optical lift, Citation keeps it), so marks of one height and text share a pixel row
  at type 12–16 × density 28–36; second cohesion test. Open, not built: Area's sm marks (14 at type 13) are shorter
  than any status mark surveyed.

## Earlier state (2026-11-06)
- **Title balance, worktree `component-design-review-92c949` (uncommitted, 2026-11-06; owner: "Keep it", then "4 is right").** Owner, on the app's confirm:
  "no spacing logic between the title and the text … the type style size contrast … is large. make sure all of this is
  intentional." Cause: the 2026-11-02 ramp moved `title-xs` 15 → 16, so Dialog/Card/Drawer titles sat 1.23× their 13
  text, joined 10.0 beside the text's 8.8 (in between). Rule now (DESIGN_SYSTEM "Text pairs"): a component's title is
  its text's size (13/18 500), its copy a step (4) off (12.8; second look, owner: joined "still doesnt look right");
  an item's name joins its line; a heading (Empty state md, Section heading) title-xs, a step off; never between. Built: Dialog, Confirm dialog, Drawer, Card titles 13/18 (close centring reads the title's line);
  Empty state md gap 4; Checkbox/Radio/legend/Switch descriptions and File upload meta joined (were 2 off); feed's Card
  hook removed. Sweep, captures, research: `docs/research/title-balance-2026-11-06`. Review artifact Mth8bhGouVQJTfxmvxawQg
  (Q1 Panel md bar title 15/22, Q2 Card list 7 apart, Q3 none). Checks: build, typecheck, react 649, contracts, docs,
  app-css, playgrounds, npm test. Seen in the browser build light and dark (headless captures); Electron not relaunched
  (session `design-interface-ui-4d0a03` runs its own).
- **System gaps review (2026-11-07, same worktree, research only).** Four sweeps (components, foundations and process, ten design systems, the installed apps' bundles): `docs/research/system-gaps-2026-11-06/README.md`. Review artifact CWcHa47TDvM9tESQufAmD2, 39 proposals (L, C, M, D, Q, T, S, V) with picks in its `verdicts` collection; nothing built from it yet. Stale docs fixed on the way (family count 119, interaction skill places, `ease-in`, Step shimmer, joined-title remnants).
- **Design card, worktree `design-container-display-0918d8` (uncommitted, 2026-11-06).** Owner: "no more 'asset
  cards'" — containers hold live designs and open into Full view. Design Containers artifact E95K8UoMuAYPLDVBNJFMHT
  (`docs/research/design-containers-2026-11-05/`): the owner picked every recommendation (one component; margin a tenth,
  12–48, framed a twentieth; parts hold 50% and crop on focus; phones stand at 60%; name and true size below). Built
  `DesignCard` + `placeDesign` (`packages/react`, `design-card.css`, manifest `designCard`, spec
  `docs/specs/design-card.md`, docs entry, 8 tiles, in review). The app's Tile uses it for every screen tile and for
  Components at Auto in the gallery look; Fit, exact zooms, waterfall, other looks, Patterns, Illustrations, images,
  collections, colours and type sheets are still Asset cards. Checks: build, typecheck, react 649 + design-card,
  cohesion, npm test, contracts, docs, playgrounds, app-css. Electron not relaunched: session
  `design-interface-ui-4d0a03` runs its own (it edits `design-viewer.tsx` and `project.tsx`, uncommitted).
- **Fidelity: viewer zoom, sharp cards, Floating 8, worktree `figma-vector-fidelity-zoom-d94ad5` (PR, 2026-11-05).** Owner:
  Figma's vector fidelity and zoom for UI examples. Design viewer (`design-viewer.tsx`): pinch zooms about the pointer,
  keys about the centre, every design to 3200% (icons 6400%), pixel grid from 800%, centred on whole pixels. ScreenFigure
  places screens on whole device pixels (`setup-screen.tsx`); a hero crop on whole-design cards was built and dropped
  for PRODUCT_UI rule 26 (owner: "Follow the rule"). Elevation default 3 → 8 (owner: "go with your recs"; measured in
  `docs/research/shadow-depth-2026-11-04.md`), Resting stays 3. The owner's Area system: working theme set to 8 (owner
  yes), releases 1.0 and 1.0.1 still 3, so app chrome draws 3 until they publish. Open: a side-by-side with the owner's
  Figma frame (needs the frame); dark shadows read only as the rim.
- **Illustrations, worktree `abstract-ui-illustrations-7d873a` (merged via its PR, 2026-11-04).** Owner: the abstract UI
  library again, under the system's "Illustrations", one cohesive high-fidelity style after cosmetic line art. Built:
  the Line drawing in the area-illustration engine (`engine/line.js` + `.af-line` in abstract.css: one ink
  `--area-fg-muted`, 1px lines, no fills or shadows, words as rules, headings outlined, pictures crossed, control-sized
  strong fills a 14% tone); `stage.js` now an ES module too; Illustrations page (`src/pages/illustrations.tsx`,
  `#system/<system>/illustrations/<section>`, Foundations after Icons): Sheets (8 line-ups with numbered names and
  measured dimension lines), Screens 14, Phones 6, Vignettes 16, Components 119 by kind; Drawing menu keeps Bars, Shapes,
  Real. Research and open items (exploded views, accent, paper): `docs/research/illustrations-2026-11-04/README.md`.
  Round 2: Line became 8 axes (`data-af-*`) and 16 Styles to compare. Round 3 (owner: "rely on real ui, but scaled
  down to fit ... plain neutral backgrounds ... presented just like first image"): Real UI is the page default; screens,
  phones, vignettes and components sit in 9:10 gallery cards on the card grid, on a neutral figure ground
  (`--af-stage-ground`, read by abstract.css's stage and component plate), one shared 1.1× scale (at a 290 card).
  Overlays drawn open (`SHOW` `open`, `.af-open`; context menu at the pointer); word runs in `span.tx-run`.
  Checks: desktop build, typecheck, app-css, docs, playgrounds, places tests.
- **Aligned answers, branch `claude/approval-aligned-answers` (uncommitted, 2026-11-04 late).** Owner, shown the aligned
  mock: "build the aligned version … fill and stroke … alignment, padding, margins, inset corner pairings". Approval: plates
  in a soft field's paint on the question's text edge (mat 12), corners card 22 / plate 10 / number square 4 / Skip 6,
  rows 34; Kbd numbers again (DESIGN_SYSTEM: a keycap in a plate takes its corner less its inset); the question unit's
  corner `calc(radius-row + 12)` (22) for frame and question; Several at once on the same mat. Measured in the app light
  and dark (spec history). Checks: react 642, desktop 31, contracts 14, docs, playgrounds, app-css, manifest, typecheck.
  Another session (worktree abstract-ui-illustrations-7d873a) runs its own dev Electron; its start closed this one's.
- **Theme experience, fidelity pass and UI at 1:1, worktree `theme-experience-questions-2fa84f` (uncommitted, on main
  a79e2122).** Theme Setup Flow artifact VsXoduNGgEVNRzSHLQsMJ8 (Setup's 41 questions in order, Chat at 268/456/768 or a
  dedicated Feed of visual answer cards; `docs/research/theme-experience-2026-11-04/`). Fidelity Pass artifact
  ML6aoMQzMFev48hnz8CxUv (`docs/research/fidelity-2026-11-04/`): Chrome snaps box edges, so fractional sizes and text
  centring are not why Area reads less finished than Figma examples; faint default shadows (menu 248 vs a kit's 235)
  and UI shown at 0.2 of its size are. Built (owner: "Show UI at 1:1"): PRODUCT_UI rule 26; `QuestionFrame` opens at 100%
  on its `focus` (Room the list, Accent the Save button, Several at once the form); whole-design questions stay fitted;
  Setup's stage and the screen tiles unchanged (one-to-one.md says why). The flow was then redrawn on the kits' own
  composition (qk-unit, the kit bar, the app's look on the root) and rebuilt on main a79e2122 (#204's aligned answers):
  flow v6, Feed Kit v45, Chat Kit v16 (captured from file://, the avatar inlined). Checks: typecheck, playgrounds, docs, diff --check; seen in Electron light and dark. Open: the owner's Figma
  frame for a direct comparison; deeper default shadows (a foundation change, the owner's call).
- **Feed and Chat kit refinement, worktree `feed-chat-kits-refinement-a31e9c` (uncommitted, 2026-11-04).** Owner: refine type,
  spacing, balance, corners, fill, stroke, rhythm in both kits. Measured (census, glyph rhythm probe, a corner/fill/edge
  census, light and dark, Panel/Split/Column, a 400 feed). Fixed: plain Plan and Edit summary `display: flow-root` (their
  glyph margin had collapsed into the list's negative foot: 20.4 / 19.4 → 16); the feed's prose trims only its block's
  edges (paragraphs 27 on the glyphs, as a reply's; were 16); a reply's heading rule scoped to the reply's own children
  (a chart card's h3 title drew at 16 in a chat); a reply's design cards never keep empty tracks (`--_most`, canvas.css);
  the activity log's cards take the kit's 16 corner (were 20); question cards take the cards' stroke in the feed as in a
  chat; a three-across picture question keeps three to 440 (beside a frame it stood 673 tall by a 393 frame). Docs:
  PRODUCT_UI kit rules, plan/edit-summary specs, area-type-usage mistakes. Checks: react 641, desktop 31, cohesion +
  type-rhythm, docs, playgrounds, app-css, typecheck. Open proposals: an Approval in a chat at 22 (the composer's) beside
  16 frames; Plan's pending ring at ~1.1:1 under the chat's card stroke; a fixed-layout table at 268 splits code tokens.
  Feed Kit / Chat Kit artifacts not republished. Then (owner: "should there be a close button on the chat answers? …
  more padding around the answer part … so that the backplates align with the text?"): × only on a run of questions
  (`headActions`, question-kit.tsx); asked: plates on the title's edge (mat 12, plates 10, card 22 concentric, the unit's
  frame 22 too) vs today's hanging plates (mat 6, card 16). Then (owner: "the answer backplates and the skip button
  and number backplate look off … can the answers just be plain text … not all answers need a frame … recommended
  answers?"; "Yes, build it"; "id prefer the simple abstract, premade ui as answers"): Approval answers are plain rows
  (plate on hover/focus/chosen, hanging 6 out, concentric 10 in 16), numbers plain digits (not Kbd; Esc stays a keycap),
  Skip ghost; kit: words are lists, Where it's used has no frame, Recommended a muted word (`noted`), pictured answers
  are `MiniPicture` (choice-visuals.tsx: workspace / dashboard / settings / phone on a 272 × 192 artboard scaled by a
  viewBox; corners = the tiny window per radius). `FIGURES` stays false (frames real). Spec, Documentation entry,
  PRODUCT_UI, visual-questions README updated; agent-chat test updated. Checks: react 641, desktop 31, docs,
  playgrounds, app-css, typecheck.
  Then ("relaunch the chat and feed kits, evaluate and research any gaps, fix any inconsistencies, see what needs to be
  updated in area design system"; the theme-as-one-chat request was interrupted, not started): report and open
  decisions in `docs/research/kit-gaps-2026-11-04/README.md`. Chat kit gained Empty chat, Streaming, Response with
  sources (also in the feed), Versions, Failed turn, a Composer note. Fixed in components: Message's list rules leaked
  into a Reference list (now `:not([class*="area-"])`, DESIGN_SYSTEM "a host's text rules leave components alone",
  cohesion test), the streaming cursor sat on its own line, Approval's plate corner = card − mat (`--_approval-plate`).
  DESIGN_SYSTEM also: a list's ordinal is not a keycap. Checks: react 642, desktop 31, docs, playgrounds, app-css,
  typecheck, manifest. Feed Kit v42 and Chat Kit v13 republished.

## Earlier state (2026-11-03)
- **Visual questions, worktree `visual-feedback-ui-templates-cf32c1` (uncommitted, 2026-11-03).** Owner: a new UI type for
  feed and chat, a frame (Asset card) over answers in any form (list, grid, pictures, bar, chips, any control), templates
  for asking design questions and feedback visually. Research and rules in `docs/research/visual-questions-2026-11-03/`
  (variable → answer kind table, choice research, open Q1 pins on the frame, Q2 four-up, Q3 beside rule). Built:
  Approval `layout="grid"` (at most `--area-approval-columns`, 2 words / 4 pictures; cells 120 / 96; grid arrows) and
  `items[].visual` (recessed frame, cards' edge; declared a recessed ground in layers.css); spec, docs entry, two gallery
  tiles, tests. `src/question-kit.tsx`: `QuestionFrame` (Before, Light/Dark, Zoom, Full screen; opens zoomed on a part),
  `VisualQuestion` (stacked, beside from 880), 12 templates (8 setting questions run as `QuestionRun`, 4 feedback);
  Labs › Feed § Visual question beside / Setting / Feedback questions; Labs › Chat § Visual questions / Feedback
  questions. Checks: react 638, contracts, typecheck, docs, app-css, playgrounds, desktop. Approval stays In review.
  2026-11-04 (owner: top sections, variations side by side, detail pass, then a type and rhythm pass on both kits):
  both kits open on Visual questions (12) + beside / run; unit: one corner (Approval `--area-approval-corner`), one text
  column (13), one foot, system shapes. Type and rhythm: census + bundle research in `docs/research/kit-type-2026-11-04/`;
  rules per kit in PRODUCT_UI.md "Type and rhythm in the kits"; fixed: activity day label regular, feed list trimmed.
  Open for the owner there: Q-T1 data card titles at the section's 16, Q-T2 untrimmed first lines in components, Q-T3
  collection cards' floating images. Checks: react 638, contracts, docs, app-css, playgrounds, desktop 31, typecheck.
  Then (owner: "the badge doesnt look balanced"; "the asset card ... title and controls below and outside"; Q artifact;
  kits in the artifacts; a type skill): Default is a same-size muted note; the frame is the feed's card (GALLERY_LOOK,
  caption outside); a pictured answer is a tile (`area-approval__tile`, picture beside its button: nested buttons broke
  the static artifact); question columns answer to the question's own container (rows of 3+ one a row under 560, words
  under 400, pictures 2 under 600). Feed Kit (3VBMTvWZ…, v36: Width Least 424 / Typical 904 / Most 1440) and Chat Kit
  (85QkQbtL…, v7) republished with the questions on top; builds skip `[data-zoomed]` frames. Decision page Kit Type
  Decisions KeEDPx5sUTQXE6iKtu6sw1 (Q-T3 withdrawn). New skill `area-type-usage` (AGENTS.md table).
  Then "Apply both": Q-T1 Card title hooks (`--area-card-title-size/-leading/-tracking`), the feed's `.studio-frame`
  at 13/18 500; Q-T2 read on the glyphs: Message's reply text-box trims, Step (outermost), Timeline, plain Plan and Edit
  summary, Turn notice, Timestamp give back `(1cap - 1lh) / 2`; every text-first section 15.7–16 under its title.
  Test `packages/react/tests/type-rhythm.test.mjs`; specs, DESIGN_SYSTEM, PRODUCT_UI, skill updated; all three
  artifacts republished. Left: Composer (opens on a control, 21) and Edit summary with Keep / Undo (19.6) keep boxes.
  Round 3: the question's frame is Asset card overlay (name and controls inside on plates, on hover; screens now take
  the plates; basic overlay pads its top); bars / swatches / chips share the answer rows' plate edge (5 / 5, 30 tall);
  Answer Treatments artifact B9tSn3TNB6AVNvQ718Azjm (treatments.mjs: quiet, filled, outlined, card, raised × card,
  page, well). Owner picked "Filled, in a card": Approval's answers (and its field row, pictured tiles) are filled
  plates on bg-component, 4 apart, no hairlines, for every Approval (permission prompts too); spec, docs entry updated;
  all three artifacts republished. Then: answers take a soft field's paint term for term (fill input-bg-soft, edge
  input-edge-soft inside); Skip an outline button 2 in all round (concentric 8 in a 10 row); new template Exact values
  (soft NumberFields with icons, a soft Select, outline toggles, 30 tall, 10 corners, 4 apart, as the answers).
  Then: Approval mat 6 + row inset 6 (words and keys on 12, 10 answers concentric in 16; Cursor's tray), key → words 8,
  `variant="plain"` (gallery tile) for "Several at once" (`SetQuestion`, Cursor IDE style: one card, numbered questions).
- **Chat kit, branch `claude/feed-kits-area-chat-2a1286` (committed b9cef461, PR to main, 2026-11-03).** Owner: start a chat kit beside the
  feed kit; do chats follow different rules; research ChatGPT, Claude Code, Cursor. Research in
  `docs/research/chat-kit-2026-11-02/` (live.md: ChatGPT and Claude measured in the owner's Chrome; claude-desktop.md and
  cursor.md from the app bundles). Answer: same components, different composition; type and spacing never change with
  width, the column, gutters, bubble, overflow and cards-across do. Built: Labs › Chat (`#labs/chat`,
  `pages/chat-lab.tsx`, Width Panel 268 / Split 456 / Column 768; new blocks in `chat-kit.tsx`), Message bubble
  `max(70%, min(100% - 48, 456px))`, narrow Composer pickers cut their words, Step group `meta`, bar-list names ≤ 30%.
  Open for the owner: README proposals W1–W5. Checks: typecheck, desktop 31, react 64, docs, app-css, playgrounds.
  Then a layout pass (owner: "why are all the composers and other designs in a container?"): the kit's panel frames
  removed (a chat is bare at its width); a chat's root takes the cards' stroke and `--_frame-inset` 12, so every frame
  in a reply draws one edge and holds its words 12–13 in; Card's size classes now honour `--area-card-inset` / `-gap`
  (the feed's stat cards, charts and meters go 18 → 16 in, as specified); time joins its message 8; activity comment
  on the surface at 13; color steps fill a reply. Artifact Chat Kit https://claude.ai/artifact/85QkQbtLFrFDhtMSMXVHg5
  (build.mjs in the research folder).
  Round 3: the composer's + opens a Menu (modes in tone inks, then files, model, connectors); new pill shape `composer`
  (on by default: the composer's buttons and pickers are pills); Plan and Edit summary `variant="plain"` (unboxed, on the
  text edge, not a raised ground), used for the kit's trackers 16 apart; activity log (`src/activity-kit.tsx`) in both
  kits. Checks: tokens 29,174, react 637, desktop 31, docs, app-css, playgrounds, typecheck.
  Round 4 (2026-11-03): tracker figures at text-sm; Edit summary file `icon` + folder after the name; Avatar `xs` (line
  height) for the activity log, names at weight 500; one real dark-mode scenario as the kit's copy (no product names);
  multi-question card from docs/research/chat-kit-2026-11-02/questions.md. Artifact republished.
  Round 5 (2026-11-03): live gaps closed (+ menu notes on one line; Step verb muted, detail full ink; question card 22
  keys, Dividers lines, Skip in the free row, close in the head); Timeline drops its "·" (time at the line's end, 12; new
  `time` part, `sep` gone); activity log: group-label dates, tables for changes, bare toned 16 marks with EVENTS meanings
  and an Event marks key in both kits.
- **Gold yellow + Tone contrast, worktree `notion-ui-yellow-style-d8e00b` (uncommitted).** Owner wanted Notion's banner
  gold (measured live: #cb9434 on #f9f3dc, 2.41:1) and a setting that trades accessibility for vibrancy in banners and badges.
  Built: yellow `HUE_DRIFT` (curves.ts, +8° light end, −10° from 600); tone inks solved between steps (scale.ts `solveInk`);
  axis `tone-contrast` 4.5 (default) … 2.5 (axes/tone-floor.ts) for danger/warning/caution/success/info/discovery/pink/brown
  `fg-*`, accent and neutral never move, raised Contrast returns 4.5; floor darken `layer-light-floor-darken`; gate
  `contrast/tone-floor.test.ts`; Inspector bar under Emphasis; docs THEMING/CONTRAST/DESIGN_SYSTEM. All checks pass. Review
  artifact Jtcd5D8eEN1tG8z4v66tdR. Round 3 (owner: "go with your recs, then work on the tints"): light soft tints = neutral
  fill lightness in the family's light-end hue at `LIGHT_TONAL_CHROMA` 0.025/0.035/0.045, lightness giving way where sRGB
  can't hold it (red/blue/purple/pink ~0.95, as Notion's banner grounds); brown ×0.44 (`VIVID_PEAK_CHROMA`); dark tints take
  the same hue rule. Evidence docs/research/tone-tints-2026-11-02/ (Notion light+dark read without switching theme;
  ChatGPT Apps SDK). Round 4 ("Yes, build it"): axis `tone-tint` 0/50/100/130/160 (axes/tone-tint.ts, `toneDerived` picks
  surfaces by tint and inks by tint × floor; strength mixed once after the pick), lazy `tint`/`inkAt` on TonalChoice; dark
  tints keep the fill's lightness (chroma gives way), light keeps chroma (lightness gives way). Gate covers every tint ×
  floor. tokens.css 400 KB (346 before both settings). Round 5 (2026-11-03, "Yes, move them"): Tag = its tone's soft Badge
  (`<tone>-surface`, `fg-<tone>`), Board column = half the tone's tint, count = tone Badge, add row = tone hover/pressed tints;
  layers.test.ts guards Board's words light and dark. No product names in copy (owner). Open: commit + PR. Electron not relaunched: another session owned 4400.
- **Data views exploration, branch `claude/table-data-viz-templates-3538ee` (committed, PR to main, 2026-11-02).** Owner asked to
  align Table and design simple modular data-vis templates (Cursor, GitHub, Notion; light colours, detailed labels). Research
  only, nothing in packages or the app changed: `docs/research/data-views-2026-11-01/` (README with Cursor's chat-chart values
  read from its app bundle, `github-primer.md`, `products.md`, `review.html`). Review artifact U8HnLTmy61KManYurax1yH: ten live
  modules + the aligned Table, picks in `verdicts` (marks, grid, ends, header, summary, cells, first, m1–m10). Series colours =
  Meter's validated eight. Round 2: flat marks, tinted text, frame White/Tile. Round 3 (owner's 11 editorial refs): one
  system — seven type styles on Area's ramp (words Geist, numbers Geist Mono), rhythm 2/4/8/16/32, rows 24/32/40, module =
  header strip 40 / body 16 / footer 32, ruled Sheet layout. Round 4: the page links Area's compiled CSS (published beside it, not committed) and real component markup (Segmented,
  Button, Badge, ToggleGroup, Radio, Input, Table, Meter, Tooltip); no coloured text but Badge; full-strength series marks;
  1px rules, 2 gaps, 2 corners; container-query boards and per-plot redraws. Round 5: Area Cards with no
  dividers; bars = Slider bar-inside anatomy (trough, pastel fill, white grip), hatch for projected, guide pills, tick ruler;
  Table header finding: bg-subtle = page at Layers 0, propose bg-component. Round 6: grip only on a live
  Slider (data bars end in a 1px edge), plain guide labels, projected = lighter tint (hatch optional), one 1px stroke spec. Round 7: no edges on fills;
  key matches mark (parts of a whole full colour, measures pastel); plots fill cards; 9 dev-tool modules (technical-patterns.md).
  Round 8: shape audit (row marks 24, strips/keys 8, corner 4/2, gap 2, value-end rounding) and one bright palette (300–400 steps).
  Round 9: basic accessible palette (blue/teal/purple/red/indigo 500, 400 dark), no text on solid fills, one column grid.
  Round 10: vibrant palette at each hue's peak-chroma ladder step (400/500, same both themes), heat ramp = Area blue ladder steps.
  Round 11: soft Cursor-like data colours (C 0.06–0.09; slate, mist, lavender first), white backgrounds kept.
  Round 12: luminous pastels from OpenAI's colours (sky, coral, periwinkle, lime…), heat sky→periwinkle. Colour system
  audit merged as PR #195. Round 13 (2026-11-02, branch synced to main f9a6f8d4): the page reads Area's series tokens
  (light -fill, dark mark), heat on series 1's ramp (five labelled steps), status on Area's success/warning/danger,
  Table header choice dropped (main's bg-well). Round 14: chart status set (green #5dce8e, yellow #ffcd53, red #ff4a4b;
  Area's success roles unchanged), stepped heat keys spanning their plots, measured card audit (audit.js) at four widths.
  Round 15: brighter page series with indigo (blue, pink, yellow-green, indigo, orange, mint, purple, peach; not in
  Area's tokens, which would need per-series lightness), stat tiles as 30-day columns like Requests per day.
  Round 16 (owner: "Yes, build it"): BUILT into tokens, uncommitted: color/series.ts per-series lightness + cap (blue,
  pink, yellow-green, indigo, orange, mint, purple, peach), Series lightness = blue's L 66–78 default 70 (restoreCanvas
  migrates old values −9), -fill same both modes, new -area, --area-data-success/-warning/-danger; gate + docs updated;
  all checks pass (series-plan.md › Built). The page reads the tokens again.
  Round 19: series folded into the palette (new families chartreuse/mint/sky/violet via generate.ts DATA_HUES; each
  series a family step; Series lightness Light 350 / Deep 400); Badge icons take the words' ink (dot keeps the mark,
  modern unchanged); page corners ≤ a quarter side. Main's tile rewrite (#197) took over the colour cards' clipping fix.
  Picks so far: first=foundation, m8=build.
- **Feed Kit updates, branch `claude/area-feed-kit-updates-86990a` (uncommitted, 2026-11-02).** Reading text is Claude's
  15/22 (owner picked "15/22 like Claude" beside Claude Code's chat; `text-lg` = base + 2 on the UI ratio's line, its prose
  line the same; type-size.ts, its test, DESIGN_SYSTEM, typography spec). Every status is `StatusBadge` (tile.tsx `STATUS`:
  done check circle success, in review `CircleProgressIcon` caution, draft ring caution, not started ring neutral; md in a
  card's name row, sm in tables and facts) on projects, Components, Icons, family tabs and Settings. Glyph sheets are cards:
  each glyph an Asset card (basic, square, `CARD_SCOPE`), 8 apart, columns filling the Canvas (Icons, a face's Glyphs, Labs ›
  Feed's new Icon gallery and Type glyph gallery; `CharacterCell` shared). Labs › Feed: Well colour card, Series section,
  chart on `--area-series-1`. Later the same day: every status its own tone and circle mark (8 states, tile.tsx `STATUS`:
  progress info, review discovery, changes warning, blocked danger, archived); `src/badge-catalogue.tsx` lists every badge
  plain and plated with what it labels (Labs › Feed's badge tables); colour cards one card (name at the head, values two lines
  under, hugging, ≥144 on the glyph galleries' 8 gap; steps unlabelled hex + OKLCH, RGB in the Inspector) on Colors and the
  kit; Series as those cards; type tester bars are the Inspector's `BarRow` (now exported, fractional steps); glyph galleries
  one 64 card in the kit (`GlyphSheet cell`); Asset card outside + screen keeps its asset 16:9 (window whole). Then: badges
  on plates everywhere, the Sidebar a status's bare mark; shortest words ("Draft", "3 changes", "Live"); icons only on
  statuses; one meaning per colour, gold dropped (draft and needs-you orange); Asset card's headless top inset no longer hits
  outside cards (colour grids 8 both ways); `ScaleRow` (Colors' Size: Rows, kit "Colour scales, compact"); merged main's
  palette fold (#198): Series cards show their palette step, the Colors Inspector names each family's and step's series.
  Later: data views in the kit (`src/data-views.tsx`: heat matrix, calendar, tracker, ring, dot grid, the owner's Build
  picks m6–m11, on series tokens); chat in the kit (`src/chat-kit.tsx`: conversation, a response on the whole ramp,
  trackers); kit ledes removed; SectionHeading title now title-xs 16/22 (every page); colour cards square ≥112 with hex /
  L / C / H lines; `ScaleRow` one unlabelled row; type samples "The five boxing wizards jumped quickly." + abstract prose
  (`TYPE_PARAGRAPH`, card `TYPE_EXCERPT`). Then (v32–v34): Series section and compact scale rows removed; "color" in UI
  copy; chat lists on the text edge, composer mode tag dropped; all 21 data views (heat on Area's blue ladder; Meter
  `tone="data"` = series 1); Empty state type and action gaps; tracker pass from the apps' bundles (Step verb fg-quiet,
  default when open, icon 6; Turn notice stopped/compacted a divider line, icon only on error); then the owner's review:
  every tracker at text-base, one size (Step, Turn notice, Approval; Plan's text-lg trial reverted; DESIGN_SYSTEM type
  ramp rule + cohesion test), Approval padded 4 so every card's words sit on the 12 column, Plan's steps box takes its
  item's end padding (16 / 16 / 16 at Flat), kit Plan without its icon or hand count, kit turn gap 12; Select's field ring
  on `:focus-visible` (a pointer choice left it on); type tester without dividers (groups two Toolbar gaps apart), its
  scroller keeps ring room. Feed Kit v35. Open: card selection vs the owner's black selected chip.
- **System pages on the feed's kit, branch `claude/system-visuals-consistency-c69dff` (committed e93b4664 and merged with main, 2026-11-02; not pushed).** Owner:
  bring the rest of the system's categories up to the cleaned-up cards, "a big, expansive library of cohesive containers".
  Surveyed every System page in light: Themes, Tokens, Colors, Typography, Icons, Components, Patterns and Versions already
  use the kit. Spacing, Shape, Elevation and Motion drew bare rows and boxes with their own type. Now `ScaleTable`
  (pages/foundation.tsx) puts ramps in the framed feed Table, with the drawing in the last column (space ramp, gaps,
  durations). `SpecimenCard` is the square card on the unit grid, its value as the badge (control heights, corners,
  strokes, shadows, easing curves drawn as `EasingCurve`). Motion's Play moved to the Canvas bar, and every foundation
  section has its count. Labs › Feed gained Scale table, Specimen cards, Type cards and Glyph sheet. Typography's
  TYPE_LOOK is GALLERY_LOOK. PRODUCT_UI has a new rule, "Every page draws from one kit". Checks: typecheck, desktop
  build, app-css, playgrounds, docs, test:desktop 30. Looked at in the browser preview (4425), light and dark; Electron
  launched from this worktree (another session's window from worktree-cleanup-status-badges left open). Open: shadows
  barely read in dark (the system's own shadow values); `.claude/launch.json` has a local 4425 entry (don't commit).
  Then the owner asked for one sample feed of everything: Labs › Feed now holds every content type, grouped Text, Type,
  Colour, Foundations, Icons, Components, Designs, Images, Data, Code and settings, Activity. New blocks: page lede, list,
  type ramp, colour scale (real ColorCard), Stage, props table, stat cards, chart (Analytics' drawing) and Meters in
  `FEED_FRAME`. The Feed Kit artifact (3VBMTvWZ…, version 9) is that page captured from the app with its real CSS
  (`docs/research/feed-kit-2026-11-01/`, capture + build scripts). Two mismatches it showed, fixed on the owner's yes:
  every data mark (Analytics' chart and legend, Scale table bars, easing curves, crossing dots) now draws in Meter's and
  Progress's fill, the Selection role, not the accent; the Stage takes the plain tile's fill (bg-stripe) and edge at
  the stroke width. Artifact republished (version 10).
  Then the owner's next round: colour cards' copy in the feed's type (level 13/18 sans as every card name, values xs sans
  tabular) and their view no longer clips (OKLCH's O lost its foot); feed tables' header a step under the rows (Table hook
  `--area-table-head-fill`, white rows under grey in light); one quiet card hover (CARD_SCOPE Hover lift 0 + Hover edge 1,
  plain tiles one step); type ramp and Type styles framed as ruled rows after Google Fonts and the foundries
  (`docs/research/type-presentation-2026-11-01/`; Pangram and Fontshare unreachable). Typeface cards keep "Aa" (owner's
  pick); the research's name-in-its-face card is the open question.
  Then: type lists are the regular framed Table (`TypeTable`, src/type-kit.tsx: Typography's role page, a typeface's
  ramp, Labs › Feed); `TypeTesters` (display line apart from a heavy and a regular paragraph, each card's controls one header row, inline Sliders as Pangram's), `TypefaceCard` (type alone in the 16:9 card; name and up to two badges: Variable/Static, Licensed/Not installed; Typography's role cards keep a one-line header). Tester header is Area's Toolbar (Select group, ToolbarSeparator before each Slider). TypeTable has a column per metric. Code/Token chip edge now border-subtle #e8e8e8 (token-edge). Value tables use Table fit/numeric/baseline; Code starting a cell has no start margin; scale bars and motion tracks centre on the text line. Section heading lede joins its title at 11 (prose line); FeedCount centres on the cap. Type ramp is Cursor's (2026-11-02, owner picked the full ramp): text-xs 11/14, NEW text-sm 12/16 (secondary: descriptions, meta, help, ledes, timestamps in ~15 families), text-base 13/18 (renamed from text-sm), text-lg 14/22 (renamed from text-md, was 15/22), titles 16/18/20/26; tokens renamed in live code/docs/skills only (research captures keep old names). Feed frames are Area Card via new public hooks (--area-card-corner/-inset/-gap/-fill/-edge); stat cards use CardDescription/CardValue. Every Tile is Area's Asset card (PlainTile and its CSS removed; tests/tile.test.ts guards it); colours paint the frame, label inside or below (Colors › Label). Stage and typeface code blocks take FEED_CODE. Still app-made in the feed: the Analytics chart drawing, GlyphSheet. Plain status badge (PR #194) is on main, not this branch: merge main after committing. Plain tiles now take CARD_SCOPE and the Asset card's edge-cards / bg-tile, so design, reference, colour and type cards are one frame in light and dark; colour cards use the galleries' gap; card text 16 in. Sample copy: pangrams with punctuation (Quick zephyrs blow, vexing daft Jim!; Sphinx of black quartz). `.studio-sections` is now one minmax(0, 1fr) column (a long one-line sample widened
  the feed). The kit artifact wires the tester's controls in a script and embeds the faces it names.
- **One Sidebar frame in every tab, branch `claude/beautiful-goldberg-36a1e2` (merged to main, 2026-11-02).** Owner: "every
  page seems to create a new distinct nav". Research (Claude 4.4212 and Cursor 3.27 bundles), review page
  K5TADzUii6U6kY6kpiCx5i and four rounds in `docs/research/consistent-nav-2026-11-01/`. As built: Home, References,
  Projects and Systems held at the top (the current tab's marked), a rule, then the tab's context in one scroll, a
  section's list after it with its filter held (`AppNav`); new places `#projects` and `#systems` (`pages/workspace-lists.tsx`).
  Nav: nested runs step one icon column (children on the parent's name); `NavGroup` can fold (`open`, `onOpenChange`,
  `actions`; the app no longer uses it). Round 4 picks (deep inside, review page `verdicts` r4-*): Tree view
  `stickyBranches`, Nav `picture` and `NavGroup sticky`, the pinned name / list head / branches stack, sections fold on a
  section change, pages and explorations capped at 5, the chosen row revealed, repeats numbered, tiles named in words
  (`specimenWords`); later the same day the list's filter became a search icon on the list's head (⌥⌘F) and the
  layers' pictures became kind icons (Nav `picture` stays for photographs); on 11-02 both Sidebar rules (under the places,
  over a section's list) run the panel's full width, the scroll running edge to edge with its content inset back. The Sidebar widens to at least 288 (type 13) while it holds a list (`LIST_FLOOR`); Panel eases a
  width the app sets. PRODUCT_UI's nav section rewritten. The status
  badges session's Explorations marks (`StatusBadge iconOnly`) and main's `SystemIcon` are carried onto `AppNav`.
- **Next session (owner, 2026-11-01): the status badges and their icons, then tables and data visualisation.** Project
  status is a first pass (tile.tsx `STATUS`: published = tag + success, draft = dashed circle + caution); the owner wants
  to work on badges + icons as a set, and on tables / data vis in the feed. Explorers: Card Explorer KCvLgSPg…, Feed Kit
  3VBMTvWZ…. The owner's Area system has 5 unpublished changes (Count off the pill list among them).
- **Colour system study, branch `claude/color-system-study-a95d3f` (uncommitted, 2026-11-01).** Audit of the
  ladder, Layers roles and contrast, plus research (Radix, Tailwind v4, Material HCT, Carbon, Leonardo, Primer, Apple,
  Linear, OKHSL, P3, data palettes) in `docs/research/color-system-2026-11-01/` (README, sources.md, measurement scripts).
  Findings: every chromatic rung rides the sRGB edge (share ≈ 1); OpenAI's luminous colours (owner's pick over Cursor's,
  2026-11-01) are that edge at L 0.79, chroma ≤ 0.13, which most hues have no rung for; at Layers 0 `bg-subtle` (Table header and 9 other fills) equals the
  page. Seven ranked proposals. Proposal 1 built (owner: "Yes, fix fills"): a `bg-well` ground in color/layers.ts (#f9f9f9 / #161616 at
  Layers 0) paints Table's header and stripes, Box model, image wells, Attachment, diff fold, inline code and Token; soft
  Surface, preview choice cards and Plan steps stay recessed (owner 2026-10-29 keep Flat flat, confirmed 2026-11-01).
  Checks all pass (tokens 29,110, contrast report, cohesion, family tests, typecheck, docs); seen in Electron light/dark. Review page https://claude.ai/artifact/XNh7uSYHV7YmCqoATNM7s9
  (db `verdicts`: p1–p7, p0, tuning). Owner picks 2026-11-01: Build p2, p4, p5, p6, p7; Agree p0, p3 — all built
  2026-11-01: color/place.ts (colourAt), color/series.ts + axes/series.ts (Series lightness 66–80, default 79;
  --area-series-<n>, -fill, -ink, -ramp-1…7; P3 under @media color-gamut), contrast/series.test.ts, Meter's stacked parts on
  the series. Checks: tokens 29,295, react 634, desktop 30, docs, contrast report, typecheck, build. No Chart family or
  heat cells yet (data-views session builds on the tokens); Foundations › Colors ends with a Series section.
- **Status badges, branch `claude/worktree-cleanup-status-badges-a187b0` (PR to main, 2026-11-01).** Badge `variant="plain"`
  (no plate; mark at 3:1, words at 4.5: light = brightest palette step / vivid ink, dark = vivid / text ink); every variant's
  marks held to its own plate (soft and color one step deeper for the tint); cap and marks centred in the plate (the optical
  lift dropped for Badge only, 0.9 high before); icon gap 2. Project status: published = check circle, draft = empty ring
  (`EllipseIcon`); a project's Explorations rows end on the mark alone. Asset card `badge` slot: a plain badge on a raised
  plate at the frame's top start (Asset card back In review). Live sheet with Area's CSS: https://claude.ai/artifact/R5WRGDZRsypsQiawvYgtnq
  (`verdicts/badge-look`). Open: a `fg-<tone>-mark` token at 3:1 (the light marks are palette steps in badge.css);
  main's new `CircleProgressIcon` (batch 77) could draw In progress / In review marks when projects get those states; tables and data vis next. Nav consistency runs in its own session (one-consistent-app-nav).
- **Icon cohesion pass, branch `claude/icon-cohesion-11900d` (PR to main, 2026-11-01).** Owner: the set didn't look
  cohesive. Measured against six libraries (`docs/research/icon-cohesion-2026-10-31/`, tools for strips, boards, radii,
  angles, 1x and every-size measures); rules adopted in the icon skill ("Cohesion"). Applied over rounds 1–7: gap floor one
  line (tight 1.125) and counters 1.5, enforced by the lint (~190 redraws); corners less round (r 1.5 frames ≥ 9 × 7, r 1
  smaller); held constructions simplified; globe stroked; 8 role bots removed. New: `SystemIcon` (System tab, Home's feed,
  the area-app example), `BookmarksIcon`, batch 77 (13 concepts read from Cursor's and the Claude app's icon sets:
  search/lightbulb-sparkle, circle-progress, arrow-split (RTL mirror), panel-left/right-float, background-blur,
  absolute-position, motion, ghost, signpost, dna, orbit, sunrise), batch 78 (`BotAgentsIcon`; file-lock and person-lock
  share folder-lock's 5 × 3 lock; the sort family shares one arrow). Agent is now bot with sunglasses (owner pick A).
  817 icons. In review: batch 78 and the four icons it touched. Review page
  https://claude.ai/artifact/KTwGjUgbj5uJZ5yPvFazqh (db `verdicts`), Icon Boards https://claude.ai/artifact/4debUbHgJLDBGmzXcUde6Q.
- **Feed content and galleries, branch `claude/feed-content-gallery-layouts-5ead71` (uncommitted, 2026-11-01).** First
  ported the IA playground's steps 2–3 + q6, left uncommitted in `ia-design-playground-review-3e30b0` (design viewer,
  morph, derived Properties; resolved against #186–#191: References naming, glyph sheet, FEED_TABLE). Then the owner's
  feed pass: Labs › Feed (`#labs/feed`, ⌘K "Feed"; `src/pages/feed-lab.tsx`) shows every feed element in labelled
  sections in three layouts (Canvas, Gallery with the frame inset as margin, Column at 768). One family of frames: tables
  and code blocks take the tile fill and the cards' Stroke 2 (new hooks `--area-table-fill`, `--area-code-block-inset /
  -corner / -fill`), Settings rows the plain tile's fill and edge. Asset card: `aspect="screen"` (16:9), `fit` (natural,
  cover, contain), `mosaic="strip"` (owner's "Group container" designs), frame corner floored at radius-small, hook
  `--area-asset-card-inset`. Galleries: Grid (Are.na footprint, default),
  Waterfall, Fixed ratio (+ Ratio menu) in References; collections are strips at 16:9 (References, Home); every card's
  name 11/14 in one header row (text on the 16 edge, controls and badges as far from the end as from the top; Code
  block's header follows with its inset hook), its picture 15 under the cap, 16 in, corner 8; counts are Count soft sm,
  weight 400 (soft was 500), not pills by default (pills.ts; the owner's Area system still lists `count` in its pills,
  removed from their working copy on their yes, unpublished with 4 earlier changes); one card in three shapes (square
  components, 4:3 default, 16:9 cover; Tile `shape`, Asset card landscape 4:3, values as badges, screens cover from the
  top-left; collections square 2 × 2 in References, scrolling strips on Home); then the explorer's pick (artifact
  KCvLgSPg…): Asset card `caption="outside"`, every card 8 in, 16 corners, names 4 below at 13, 16 gaps, square or
  16:9 only, no edge on images; project status badges colour-coded (published: check circle, success; draft: empty ring,
  caution); Feed Kit 3VBMTvWZ…; a
  project's Pages are one 16:9 picture each; Home's column 768. Painted plain tiles' names take their ink. Docs:
  PRODUCT_UI (four new rules), specs asset-card / table / code-block, compose skill content.md. Checks: typecheck, tokens
  27,922, React 631, desktop 30, contracts, docs, app-css, playgrounds. Looked at in Electron, light and dark. References
  takes the Gallery layout (owner's yes; margin set on the whole Canvas, path aligned). Open: a project's page cards
  unverified with a real project (owner has none).
- **Region balance across densities, branch `claude/spacing-layout-balance-17deb8` (uncommitted, 2026-10-31).** Owner asked
  whether the Sidebar, Canvas and Inspector need spacing / optical-balance updates against Claude Code and Cursor, and for it
  to be documented in the density themes. Finding: at the app's type 13 / 32 the regions match the references; but Panel's md
  inset (14) and the Canvas feed (16 / 8 / 12 / 40) held still while density grew the rows. Now Panel md is `max(14,
  inset-surface-md)` (14, 18 at Comfortable; Titlebar's title start and the app's `--_studio-inset` the same) and the feed
  steps (Compact 16 / 8 / 10 / 32, Comfortable 20 / 12 / 16 / 48). Type 13 / 32 is pixel-identical, light and dark (capture
  mode). Docs: THEMING.md "What density does to a screen", spacing.md rule 6, PRODUCT_UI, Panel spec, research
  `docs/research/region-balance-2026-10-31/` (Claude and Cursor bundle values, before-after.png). Open for the owner:
  q-line (Inspector's first heading 5 under the shared line) and q-plates (row plates 6 vs the references' 8). Checks: all
  React, desktop, token, app-css, playgrounds, docs, typecheck. The IA playground steps 2–3 are uncommitted in
  `ia-design-playground-review-3e30b0` (another session's).
- **One feed system, same branch (uncommitted, 2026-10-31).** Owner: margins 32, simplify the feed. Built
  (`docs/research/feed-system-2026-10-31/`): margin 24/32/40, cards 8/12/16, one frame inset 12/16/20 (`--_frame-inset`:
  tiles, Stage, Asset and colour cards, Settings' rows' sides, feed tables), heading 12/16/20, sections 40/48/56, by
  `ui-level`; Table gained public hooks `--area-table-corner` / `--area-table-edge` (OVERRIDABLE), set only on feed tables
  (`FEED_TABLE`); Patterns and a project's pages on the card grid. Every card's name now top-left (owner,
  "top-left everywhere"). Open: Asset card's resting shadow vs plain tiles, colour sheet's 4 gap (earlier owner picks).
- **Owner's four picks + spacing feedback, same branch (uncommitted, 2026-10-31).** q-line (Inspector's first heading on
  the shared line, `InspectorView` + `data-lead`), q-plates (panel lists hang by `--_panel-row-pad` 6: plates 8 in, text
  14; inset.css reads it), q-table-lines + balanced table insets (md/lg cells 13/20, block = frame inset − half-leading,
  rows 39), q-cards (Home's ways as Settings rows). Feedback: the divider over a section's list has 8 / 8 air; feed text
  (titles, ledes, tabs, Show all, path, Settings titles) 4 in from frames (`--_text-inset`). Table, Nav, Tree view in
  review (Nav and Tree view were missing from REVIEW_COMPONENTS; Meter still is, its note says in review). All checks green.
- **Type pass, same branch (uncommitted, 2026-10-31).** `docs/research/type-pass-2026-10-31/` (census scripts, every role
  and pair measured). The chrome is on the ramp (13/18, 11/14, 15/22, 19/26; 400 / 500); joined pairs 8–10.3. Fixed:
  in-section empty states → Empty state `sm` (Home's three, a project's three); the Props table's single names inline
  (rows 36.4 → 33). Open: q-cards (Home's New system card titles 15 over a 13 section), q-table-lines (wrapped table
  cells on 13/18). Electron runs from this worktree with `--dev` (reloads on build).
- **PR #177 restored, same branch (uncommitted, 2026-10-31).** Its merge was dropped from main's history by #178's merge 21 s
  later. Reapplied (`feedScale`, `InheritedScaleContext`; `docs/research/desktop-perf-2026-10-29/`, new section "Restored
  onto main"): Canvas type scopes Components 238 → 0, Colors 48 → 0; scrolling Colors 2.6× faster; page opens within noise
  (lazy tiles took most of that). Pixel-identical in capture mode. Open: scrolling the Components overview costs about 1 s
  a screen with or without it (likely `gallery/fit.ts` restyling the Canvas per tile).
- **Claude Code shell audit, branch `claude/code-ui-design-audit-f1c645` (2026-10-31).** Owner liked Claude Code's new
  sectioned UI; measured from its bundle (`docs/research/claude-code-ui-audit-2026-10-31.md`; picks on artifact
  F8nRcyToXTGCa3XMU22Cs8 `verdicts`). Built the yes picks: the Inspector's Theme groups fold with "Default" / "N changed"
  summaries (p2); Stroke width › Hairline, one device pixel via `--area-device-pixel` (p3; 1x unverified on a real 1x
  screen); vertical Nav and Tree view names fade over 24 instead of an ellipsis (p4; Nav and Tree view back to review);
  Settings › Appearance › Panels, Sectioned or Floating (p5; `--area-edge-regions` now OVERRIDABLE). p1 (icon view
  buttons) no; p6 (segmented Meter) already existed. Checks: build, typecheck, npm test, contrast, React, desktop, docs,
  app-css, playgrounds; looked at in Electron light and dark.
- **Typeface library in Typography, branch `claude/open-source-web-fonts-5529c2` (in a PR, 2026-10-31).** Research and
  the owner's picks: `docs/research/typefaces-2026-10-31/` (specimen artifact 42NXMyi3…, `verdicts`). Typography's Sidebar
  lists 107 faces (Text, Display, Code, Licensed) above the roles; a face opens at `…/typography/face/<id>/<tab>` with
  Specimen, Glyphs, About (tables) and Code. Icons and Glyphs share `src/glyph-sheet.tsx`. Facts: `node
  apps/desktop/scripts/typefaces.mjs` (run after changing the catalogue or a font package); installed licensed faces via
  `area:fonts-installed` (facts only, never files). Checks: typecheck, desktop 28, docs, app-css; checked live in Electron
  (Söhne trial glyphs, hover card, Inspector, arrows, Satoshi not installed) and in captures, light and dark. Next: the
  font-switching settings and the approved ramp changes (emphasis 600, Geist 1.9.0 italic, display-xs, step-down, Title
  weight).
- **Interaction pass, branch `claude/electron-ui-interaction-pass-11beed` (merged PR #186, 2026-10-31).** Owner: "fix the
  responsiveness ... content in the middle screen to scale up and down", tooltips "glitch and get stuck", breadcrumb
  horizontal spacing, a full UI and interaction pass documented as skills. Done: the feed fills the Canvas (no 1236
  measure) and Auto scales specimens with their card (fit.ts AUTO_VIEW, 0.7 at 277, up to 1:1); the Canvas bar's start
  gives way, then its groups wrap at the end (never under the Inspector; tested at 960); screen tiles are 16:9 and filled
  (`Tile stage="screen"`: Home, Themes, History, a project, Publish); inert tiles open on double-click (Home's system did
  nothing); Tooltip closes on pointer moves off it, window leave, blur and hidden page, ignores a returning window focus
  and an expanded trigger, and a name-only tooltip lets the pointer through (Overlays.tsx, surface.css, tooltip spec,
  tooltip.test.mjs +3); the path starts on the feed's 16, its plate no longer clipped, 4 from the Overview button's;
  Inspiration's trail and viewer buttons use the same Breadcrumb and ChromeButtons; Search listed Components, Patterns and
  History twice. New skill `area-interaction-pass` (patterns + scripts/cdp.mjs to drive Electron). PRODUCT_UI.md updated.
  Checks: typecheck, all React suites, app-css, docs, playgrounds, desktop. Second round (owner: window "doesnt open to the
  full width"; the open items): the window opens on the display's work area, then where it was left (main.cjs `window.json`;
  PRODUCT_UI.md "The window"); a full-width Segmented is equal grid columns (Selected tint read "Acc…"; segmented spec,
  segmented-tabs test); a real app switch (osascript activate) closes a focused tooltip and the return doesn't reopen it
  (skill updated). A changed Inspector row's Reset moved from after its name to before its control, which narrows
  (owner: "displace part of the input or slider"; nine names clipped; `WithReset`, option-marks.css, row-reset test). Colors / Typography /
  Icons / Patterns / History bars have no path while Components shows "Components › Overview" at its root (recommend a
  one-step path naming the section everywhere). Real pointer moves need Accessibility permission (drag strip unverified).
- **Option rows are bars, branch `claude/electron-ui-settings-refine-175e56` (uncommitted, 2026-10-30).** Owner: "are these
  option rows supposed to be pill shaped?" No: a row or list Radio / Checkbox `card` or `soft` option took
  `radius-container` (16 / 20), a pill on a 34 row. Now the ladder's corner for its one-line height (`--_card-line`: inset
  and edge twice plus the control box), ≤ surface, half the line at Pill; tile / preview / media keep the surface corner
  (choice.css; DESIGN_SYSTEM.md Radius "Option rows are bars"; specs; cohesion test). Radio and Checkbox back In review.
  Settings audited against #182: every registry setting reaches Appearance and Theme (no gaps). Checks: React 623,
  contracts, desktop 28, docs, app-css, playgrounds, typecheck; Electron captures light and dark; relaunched from here.
- **Theme Playground, Reset, one value width, same branch (uncommitted, 2026-10-30).** A system's Themes opens on a
  Playground view (Canvas header: Playground / Themes, 1× / 2×): the Inspector row last pressed or focused (`data-setting`
  on every RowField) names the setting, the Canvas shows the components it changes in bento tiles as the component review
  page draws them (src/setting-preview.tsx `TILES`, every SETTING_GROUPS setting mapped; states painted via abstract.tsx
  `SettingSubject`). Every row has a Reset to Area's default while changed (inspector-rows.tsx `Reset`, `resetOf`; Material
  rows to the bundle), after the name in Settings and in Field's labelAction in the Inspector. Bar value fields are all 5ch
  (`FIELD_CH`). A preview panel in Settings was built then taken out (owner: "too overcomplicated for the settings"); Settings
  keeps its screen preview. PRODUCT_UI.md rule 22. Not yet: a test that TILES covers new settings.
- **Real UI only; the Workspace showcase, same branch (uncommitted, 2026-10-30).** `ScreenFigure` draws real components and
  text whatever fidelity is asked (`FIGURES = false` in setup-screen.tsx; Setup's Wireframe switch hidden while off).
  The Workspace gained a warning Alert (in place of the heading that repeated the breadcrumb; `text` region), a Progress in
  the Progress card, ⌘K on Search, a framed baseline Table for Recent issues (`list`), Notifications option rows, and a
  `toast` hold; `SHOWCASE` (menu + toast) on theme, system, project and Publish cards and the Playground, which opens on
  the whole screen and puts a touched setting's tiles above it. Choice cards: Workspace for whole-screen settings, the real
  component otherwise (`ChoicePreview`; glyphs kept as `ChoiceFigure`). PRODUCT_UI.md rule 23. Open: at type 16 +
  Comfortable the fixed 1024×640 window clips its bottom; Foundations still draws abstract.tsx.
- **Generic 1920 × 1080 Workspace; flat system nav; nav lag, same branch (uncommitted, 2026-10-30).** Owner: Northwind
  "looks fake", too big; "make it a 1920x 1080 screen and scale it down", "dont name it anything". New
  `content/examples/workspace.tsx` (sidebar with nav, teams, recents, plan card; greeting, composer, quick-action cards,
  callout, tasks table, recent files; details panel with fields, chips, switches, option rows, slider; menu and toast when
  held), every Setup region kept; SCREEN 1920 × 1080, frames 16:9 with a rim. Owner: "foundations is not very well
  organized, the nav is laggy and the actual nav items are too hidden" → a system's nav is Themes, Colors, Typography,
  Icons, Components, Patterns, History (`SYSTEM_SECTIONS`); Foundations and its group pages retired (old links open
  Themes, a setting link its Playground); a page's list sits under the nav (`PageList`; Takeover gone). Lag measured in
  Electron, click to paint: Colors 2.5 s → 0.15 s, Patterns 2.5 s → 0.33 s (`WhenVisible`), Themes 0.51 → 0.33 s;
  Components still ~0.5 s (its 118-row tree). AGENTS.md and PRODUCT_UI.md updated.
- **Workspace refined, same branch (uncommitted, 2026-10-31).** Owner: spacing, type, rhythm, menu alignment, composer at the
  bottom middle, no name in the greeting, a fuller right panel. Now three regions each with its own 40 header (sidebar and
  details are docked Panels with window bars and their seams; the main header matches); main column 720, 40 under the
  header, sections 32 apart, headings 12 over their blocks; composer docked 16 above the foot on the column (Composer's
  width hook); More last in the header, its menu 4 under it with ends aligned; toast 12 above the composer; greeting
  "Good afternoon". Details panel 360: Properties (label and control rows), Labels, Subtasks, Tools (full-width switch
  rows), Notifications, Activity, one rule apart, Save changes pinned in the footer. Measured at 1:1 with
  area-ui-review's layout-audit in Electron (Patterns › Workspace renders it live). Open: Priority truncates to "Med…"
  at type 16; the audit's remaining leads are inside components (table cells, badges).
  Then (2026-10-31, owner's review): greeting title to line 12 baseline-to-cap (was 8; the joined range's top for a title
  twice Section heading's size); composer actions at its own action size (control md), so Add, Attach, the text and Send
  share one centre (measured 1146 each; small buttons sat 2 low); the toast left SHOWCASE (the menu shows the floating
  layer; a hold still shows it); Tasks' view tabs moved under its title (on one line no alignment matched their text's
  baseline: −2.6 to +4.5 measured).
  Then (2026-10-31, owner: "style the right panel to be more like the area inspector theme panel, with more sliders, more
  inputs, no checkboxes"; "is that really the best place to put a banner?"; "instead of the free plan thing ... add an upsell
  card popover"): Details is now the Inspector's rows: Properties, Progress (bars with value fields, the Inspector's
  `studio-bar`; Estimate a NumberField in h), Appearance (ColorField, Opacity bar, Cover Segmented), Labels, Notifications
  (Segmented, Select, switch rows), Sharing; no checkboxes, radios or description list. Fits the panel exactly at the
  defaults (content 986 of 986); scrolls at type 16 Comfortable, where Priority's "Medium" still truncates. The column's
  info Alert is gone; the sidebar's Free plan card became an upsell Popover (media of tool tiles, title, close,
  description, Upgrade) above the person.
  Then (2026-10-31, owner): the popover is a feature announcement (Automations, New badge, a real Weekly summary card in
  the media, Try it), composed as Area's image popover (gallery.tsx GalleryPopoverImage): header first, close at the
  corner (7 from top and end, icon on the 12 inset), description joined to the title (0 between lines; was 14 as a
  separate block). Real screens (ScreenFigure fidelity real) keep the theme's stroke widths and scale them (setup-screen.tsx
  `TRUE_STROKES`); the figure engine's 1px-at-any-zoom hold had drawn the Playground's 0.45 screen with 2.2px edges.
  Then (2026-10-31, owner): the info banner is back, first in the column above the greeting (Connect, dismiss). Themes
  opens on a Screen view (src/screen-viewer.tsx, a trial for viewing a project's screens): the Workspace alone on a grey
  ground, fitted, zoomed by stepper, menu or pinch, scrolled past the view with its centre kept; the header holds Screen
  / Close-up (the Playground tiles) / Themes, then mode (Light, Dark, Both), ground (Grey, White, Black, Checkerboard) and
  zoom (menu: held states, window frame). Choices kept per person (view: options).
  Then (2026-10-31, owner, Claude's browser pane; "still too tall"): the Canvas's second row (`--_studio-bar`, app.css)
  is control-sm + 10 (36 at type 13; was 47), sides 7, no clear rule; Sidebar first row follows (centre 58). Inspector's
  first heading stays at 63 (Panel's body inset; no public hook), the one line that no longer meets. Themes' header:
  View, mode and ground as ghost menus at the start (view-controls.tsx ViewLead; ViewFilter now takes option icons and
  `align`), zoom or New theme at the end.
- **Card rebuilt, resting shadow, stroke groups review, settings icons, branch `claude/theme-appearance-stroke-work-766611`
  (uncommitted, 2026-10-30).** Card: one space on the card for every slot (sm 16, md 20, lg 24; compact 4 less), media
  steps out to its inset, one section gap (12 / 16 / 20), CardContent optional (no padding), vertical cards a flex column
  with the footer at the bottom, CardFooter `spread`, Template / task and / prompt; Card back In review; spec Feedback
  log and Review note; cohesion test. Resting shadow `0 0.5px 1.5px -0.5px` at 4% (was 8%). Settings nav: gear, contrast,
  palette; person icon head r 3 (icons.md). Stroke review page https://claude.ai/artifact/EMR6Enr65EhJVq17SZonSx (db
  `verdicts`): the owner's picks are in (Defined: cards 4, blocks 5, callouts 4, floating 5, regions 3, dividers 3,
  fields 5, buttons 3, options 4, tracks 3, tags 3, media 2; build the 12 groups, Edge contrast as master, one amount for
  light and dark, one width). **Stroke groups built** (README "Built"): twelve axes `stroke-<group>` (axes/stroke-groups.ts),
  derived `edge-<group>` (translucent text colour × amount × Edge contrast, Contrast to 3:1), every member re-pointed
  (DESIGN_SYSTEM.md "Strokes" table), Inspector and Settings rows, Foundations pictures, Testing › Stroke groups, cohesion
  test. Open: families not reopened one by one; dark shadow rims still draw beside the Floating and Cards edges. Checks: build, React 620, tokens 27,922,
  typecheck, check:docs, playgrounds, app-css, test:desktop 28; Electron relaunched from this worktree.
- **Prose lines and text flow, branch `claude/app-status-ui-flow-add234` (uncommitted).** From a vertical rhythm audit
  against Cursor 3.27 and Claude 3.6556 (https://claude.ai/artifact/Ai15EUzS46xKra4ZqjzMsj; evidence and derivations in
  `docs/research/vertical-rhythm-2026-10-30/`). Type axis: `text-sm|md-prose-leading` (1.5 × size on the 2px ramp: 13/20,
  15/24) and `text-sm|md-prose-gap` (12 / 16 / 20). Message: 15/24 at type 13 (was 15/22), blocks the prose gap apart, a
  heading the gap + 8 above and 8 below, a list 8 under its lead-in; back In review. The app's chat: new exchange 24,
  message → reply 12. Rules in DESIGN_SYSTEM.md (Prose lines, Text that flows) and area-ui-compose spacing.md; cohesion
  test. Checks: tokens, React 613, desktop 25, typecheck, docs, app-css, playgrounds, contracts; measured in the app, light
  and dark. Also this session, artifacts only (no app change): status labels with progress marks and a three-header
  (Cursor) shell, https://claude.ai/artifact/13nEjv8rCm2eHZyYDnHXoM. Open for the owner: the three-header shell in the
  app; Nav and Custom select are reopened but in no status list (show Unrefined); saved duplicate tabs from before #179
  aren't merged on restore; PRODUCT_UI.md line 108 and AGENTS.md (app takes the Inspector's settings) are stale.
- **Clearer Page and Accent, "color", Theme preview, 2026-10-30 (uncommitted).** Page color leads the Page section
  (Inspector and Settings): Adjust (Lightness, Temperature, Tint) or Exact (`PageRows` in inspector-rows.tsx; picking
  Exact starts from the page now, `pageColour`); Page and Accent hints rewritten to say what they paint. Visible copy
  says "color" (198 strings, TypeScript-parsed so code names stay; PRODUCT_UI rule 21). Settings › Theme has a sticky
  live preview (`ThemePreview`, ScreenFigure with the open theme's scope, screen remembered), stacked under 960.
  Open: the app says "grey", not "gray".
  The preview's default screen is the Area app itself (`content/examples/area-app.tsx`, SCREENS `area`, also offered in
  Setup's screen list).
- **Even header insets, 2026-10-30 (uncommitted).** Each header's end controls sit as far from the side as from the top
  (7 at every scale on the window bars): Panel's controls-only bar applies `--_bar-start` / `--_bar-end` itself (inset.css
  had put 19 back at the Inspector's end), a window bar's even room no longer subtracts a rule, Titlebar starts tabs (a
  Nav, or a strip holding one) at the even inset (was 14). Lights spacer 72 keeps the Sidebar toggle at 83. Cohesion test
  added; panel.md and app-shell.md logged; Panel and Titlebar stay In review.
- **Versions named like models, no middle dots, 2026-10-30 (uncommitted).** `versionName` (`src/systems.ts`) says a
  version as "Area 1.0" everywhere (pickers, History, publish dialogs, project facts, Explorations nav); no "v". Middle
  dots gone from the app's copy (commas, › for paths, a space before a unit); PRODUCT_UI.md rules 19 and 20. Publish's
  Kind is Radio `soft` `list` with the version as meta; Page colour and the exact accent rows use `RowField`, so they
  are Settings rows in Settings › Theme. Component demos' example copy (Asset row "SVG · 24 × 24") left as is.
- **Settings: Appearance and Theme apart, built 2026-10-30 (uncommitted, this branch).** From the owner's preview pick
  (https://claude.ai/artifact/Hrzat6VNUQ2C9sHcLZ6ZBp, control-at-the-end rows). `src/pages/settings.tsx`: General,
  Appearance (Mode cards; Drawn in A system / Its own look; own look shows every setting + Material), Theme (open system:
  System, Theme, Live badge or N unpublished changes + Publish via `PublishDialog`, now exported; every setting incl.
  exact colours; a project's tab offers only Open). Mode, Density and Corner are Radio `soft` `preview` cards with
  `ChoicePreview` in each choice's scope (`settings.css`: wide rows, `unsafe center` scope, System's split). Electron
  captures take `--run='<js>'` (main.cjs) to open Settings. Checked in the browser preview and Electron, light and dark.
- **Three-panel shell, Settings and the app following its system, built 2026-10-30 (uncommitted, this branch).** No
  Titlebar: the Sidebar's Panel bar (macOS lights' room, toggle at 83, search icon, back / forward), the Canvas's plain
  Titlebar (tabs, Inspiration, light / dark; takes a hidden panel's toggle), the Inspector's bar (views, toggle); a drag strip
  under them (`.studio-drag`). Profile + Settings (⌘,, app menu Settings…) at the Sidebar's foot; Settings
  (`src/pages/settings.tsx`) opens over the tab in Cursor's layout: General (name), Appearance (Mode System / Light / Dark;
  Follow a system, System, Theme, Open; the app's own type, density, corner, accent, buttons, selection). The app is drawn
  in `chrome` (`src/app-look.ts`: the followed system's theme as published, else own settings; saved `appLook`), which
  `<html>`, appScale, panel widths, the specimen scope and tiles' cardRestored now read; Appearance maps every Theme
  setting and Material (the Inspector's rows in a Settings frame, `RowFrame`; exact colours left to the system's Theme
  view); headers 40 (Panel `windowBar`, Titlebar `size="sm"`, both In review); takeover filters span the row plates; PRODUCT_UI.md rules 12 and 18
  rewritten, AGENTS.md Start updated, tests/app-look.test.ts. On the owner's machine Area's Default is 13/32 with corner 12
  (was 10 at the defaults). Also built: Badge's icon gap floor 4 (In review). Artifact prototype:
  https://claude.ai/artifact/13nEjv8rCm2eHZyYDnHXoM (status badges, kinds of thing; tabs no status; Sidebar icon badges).
- **Inspector panel research, 2026-10-30, branch `claude/inspector-panel-design-aa85f9` (uncommitted, research only).**
  The owner asked for a flexible Inspector with tight, consistent spacing, after Cursor's and Claude Code's panels, file
  trees and code containers. In `docs/research/inspector-panel-2026-10-30/`: README (Area measured, findings, six
  proposals), `cursor.md` and `claude-code.md` (values read from each installed bundle, cited). Key finding: values
  start at 95, 104, 116 or 123 depending on the view, because Facts Tables fit their own term column. Review page with
  mockups and picks: https://claude.ai/artifact/WmGzS6vuoRKesKcRuhp6hj (`verdicts`: p1–p6 build/later/no + note, q1–q3
  choice + note). Owner's picks (2026-10-30): build p1, p2, p3, p5, p6; no to p4 (stacked panes); q1 packed, q2 keep
  13/500, q3 flat. **p1 built (uncommitted):** Panel publishes `--_panel-label`; Field `auto` and Description list
  columns in a Panel read it (values at 116 in the app's 272 Inspector, 103 in a 240 Panel), facts rows 26 packed,
  tabular; the app's `Facts` is a Description list with prose as a `note`; tile Composition / in panel; Panel back in
  review; cohesion test. Checks: styles build, cohesion + family tests, typecheck, check:docs, check:playgrounds,
  check:app-css, test:desktop; browser preview light and dark. Electron not relaunched (another session's was open).
  **p2 built (uncommitted):** Code block `variant` outline/soft, `prompt`, `revealActions`, `collapsedLines`, and an end
  fade on every sideways-scrolling block (scroll-driven); four tiles; the app's CodeWell is soft, headerless, copy on
  hover, 5-line excerpt past 8; Copy code / Copy import and Typography's Copy CSS buttons removed; class names plain
  mono (`.studio-mono`); the library's Code view splits Install (`$`) and Import. Code block back in review. Corner kept
  concentric (11.5), not the page's 8. Checks: React suite 614/614, cohesion, typecheck, docs, playgrounds, app-css,
  test:desktop; headless captures light and dark.
  **p3 built (uncommitted):** PanelSection `count` (muted tabular beside the heading, its space drawn by
  `.area-panel__count::before` because the heading row is flex) and `revealActions` (on section hover or focus; a
  pressed action or open menu stays). App: Tile/Family Open and Pin reveal, a long Code sample's heading says "N
  lines", Snapshots counts. Count beside the title per rule 9, not at the row's end as mocked; group labels not built
  (no use yet; ask the owner). Panel tiles Content / count, Behavior / reveal actions. Checks as for p2, React 615/615.
  **p5 built (uncommitted):** Meter `segments` (≤8 `{label,value}`, a ninth throws; 0 parts keep their slot, not
  drawn or listed), 2px surface gaps, `max` shows the rest; legend rows 26 (swatch 10 in 12, label default, value and
  share muted tabular, 5ch share); root `role="group"` (meter children are presentational). Colours: palette steps
  snapped to the dataviz reference order, validated light (on white) and dark (on black) with its script. History's
  Inspector: "Unpublished N" meter by Theme heading (Page…Shadow, Other). Tiles Content / segments, segments with a
  limit; Meter in review. Checks: React 616, npm test 27,921, docs, playgrounds, app-css, test:desktop.
  **p6 built (uncommitted):** Tree view `size="sm"` (rows control-sm, 12 chevron, gap 4, indent 16 so columns hold),
  `guides` (1px border-decorative under open branches, on hover or focus), node `status` (A/M/D in success, warning,
  danger ink, read as the word); row paints now background-color. History's Inspector lists unpublished changes as a
  sm tree with guides (theme A/D/M, its settings M with the new value). Tiles Size / sm, Guides, Content / status;
  Project files tile uses status. Not built (no use): +N −N, compact folders, group labels (p3). All six picks done
  except p4 (owner: no). Tree view, Panel, Description list, Code block, Meter in review. Checks: React 617, docs,
  playgrounds, app-css, test:desktop, typecheck; headless captures light and dark. Nothing committed; Electron not
  relaunched (another session's window was open).
- **Projects and publishing, the IA of 2026-10-29, branch `claude/ia-brainstorm-47487c` (uncommitted).** From the IA
  brainstorm (write-up revision 3, https://claude.ai/artifact/TRWJYDWrxVaxCTvtJNxwD5) and the owner's tab rule ("tabs can
  be libraries or projects … the tab itself … will always just be the project itself"). Tabs hold one project, system,
  Inspiration or lab and never change what they hold; the Sidebar is the tab's own tree (workspace in Home's tab, a
  system's sections + History, a project's Overview / Pages and layers / Explorations / Versions). Systems are edited in
  place and published (`releases`; Live / Working + Publish with before and after, changed values, Fixes / Adds / Needs
  work, note; History with Restore). Projects in `Projects/<id>/project.json` use a system as published; explorations
  publish themes into it. The Library page is Inspiration (`#library` redirects). Docs: app-structure README section
  "Projects and publishing", PRODUCT_UI.md places, AGENTS.md Start. Checks: typecheck, test:desktop (25, new
  tests/projects.test.ts), app build, playgrounds, app-css; driven in the browser preview light and dark (create project,
  add screen and image layers, exploration, publish to Area, in-place edit, Live, Publish, History). Not built: products,
  approval, the conflict view, Start a project from a system, Explore. Checked in the browser preview, light and dark; in Electron only Home captured. Merged as PR #179 (fe1f5634) 2026-10-30.
- **App structure Phase 2, Home and several systems, branch `claude/serene-maxwell-905675`, PR #174 (started from the
  Phase 1 session).** Home (`#home`, `src/pages/home.tsx`: Systems, Projects later, New system from the Area Starter /
  Describe it (Setup chat) / Import stub, Boards, Recent) in a fixed first Home tab (Nav's new icon-only item, Figma's file
  browser tab; ⌘⇧H; ⌘1 = first tab after Home; the last tab closes to Home; + still opens search). Systems on disk
  (`src/systems.ts`, `~/Library/Application Support/Area/Systems/<id>/system.json`, electron/main.cjs; Trash on delete;
  Area can't be deleted); `useStudio()`'s canvas / material / colours / brand (the exact accent) are the open system's
  chosen theme; the old localStorage settings migrated once into Area's Default (done on the owner's machine 2026-10-29).
  Themes: several per system (Use, New theme). Specimen hash links no longer navigate (an example's `#home`, a demo's
  `#library`). Nav back in review (icon-only item). **Renamed Brand → System the same day** (owner: "i dont like the term
  brand"): `#system/…` with `#brand/…` links, saved tabs and Recent redirected; the `Brands` folder moves to `Systems` once.
  Updated IA + wireframes (System Overview page, project Theme view picks a system: both to confirm):
  https://claude.ai/artifact/Py4TnuPQvUckDVKQG3MsRf. Decisions for the owner: the plan's Phase 2 "As built". Checks:
  typecheck, test:desktop, React, app-css, playgrounds, docs, contracts; Electron light and dark. The component polish
  session's old worktree kept relaunching a pre-Phase 1 Electron; closed and messaged 2026-10-29.
- **PR #176 (2026-10-29/30): rounds 81–89, dark soft tones and the Composer expansion, with main merged.** CI fixes it
  carries, which also make main's CI green again (red since #173): the docs' pilot icons regenerated for #175's
  `--area-type-icon-line` (icon tests), and the exhaustive layers model test given 60s like its sibling (it timed out
  on the CI runner). Every family it touched is Complete; Plan, Description list, Approval and Composer menu stay In
  review for main's chat set review. The visual pass has covered the whole Sidebar; nothing is open from it. Merged 2026-10-30 (d499ea85); Breadcrumb's
  `nowrap` approved the same day, so Breadcrumb is Complete.
- **Visual pass round 81, branch `claude/component-interaction-visual-polish-e45c8f` (2026-10-28, committed in ce9c60a1, merged with main 2026-10-29; owner: continue
  from Code, same before/after format):** Code to Context menu on the Stage at 2x, light and dark, plus a baseline sweep of
  every family's 1,190 tiles. Changes: Color swatch picker's palette ring is an `::after` layer over the cells (the grid's
  outline was painted under them); Composer's input drops its start padding after a leading action (text 7 after the +,
  was 15); Command palette's description and Popover's step count join inset.css's text-slot trim (0.6px baseline
  split), rule in DESIGN_SYSTEM.md Optical insets, cohesion test; Code's `treatments` tile titled Subtle. All five
  approved by the owner 2026-10-28 (review page https://claude.ai/artifact/WjbJNkrmcKwxMGuJiXzx5b, `verdicts`, no
  notes); the four families are Complete again. The owner said yes to the dark soft tones question (dark soft surfaces
  at lightness 0.30–0.38 read near solid): built, see the next bullet. Visual pass resumes at Copy button.
- **Visual pass round 82 (2026-10-28, committed in ce9c60a1, merged with main 2026-10-29):** Copy button, Count, Custom select, Date picker, Date range
  picker, Description list, Drawer, Edit summary and Editable text on the Stage at 2x, light and dark, plus the geometry
  audit (only sr-only text and Edit summary's by-design hover overlay). Changes: Description list's columns rows align
  by first baseline, the term's text a new `__label` part (a person value left the term 4 above the name); Edit
  summary's head counts 4 after the title (was 8, the rows' gap is 4); Date range picker's ghost tile sm (demo only,
  invisible at rest). Both approved 2026-10-29 (review page https://claude.ai/artifact/9GfrAq1fjTw2YDJ3xGfRNW), Complete.
- **Visual pass round 83 (2026-10-29, committed in ce9c60a1, merged with main 2026-10-29):** Empty state, Field, Figure, File image, File page, File tile, File
  upload, Folder, Hatnote and Hover card (opened by hover) on the Stage at 2x, light and dark, plus the geometry audit
  (only sr-only text and File page's 30 glyph, by spec). Changes: a File tile outside a grid is at most one column wide
  (figure + 48), so a long name wraps to two lines; an invalid File upload zone's hint takes `field-error-color`. Both
  approved 2026-10-29 (review page https://claude.ai/artifact/8bnAvWgmS4iJ9NMqPDFTXw), Complete.
- **Visual pass round 84 (2026-10-29, no changes):** Indicator, Inline list, Input group, Link, Link groups, List box,
  Message, Meter and Model picker on the Stage at 2x, light and dark, the geometry audit (sr-only text only) and hover
  on List box, Input group's action, Model picker and Link. Nothing to fix; no review page. Icon pilot (docs-only, no
  tiles), Input, Kbd and Menu were skipped as visited or not a Stage family. 
- **Visual pass round 85 (2026-10-29, committed in ce9c60a1, merged with main 2026-10-29):** Nav, Number field, OTP field, Pagination, Panel, Password field,
  Plan, Preview frame, Progress and Prompt suggestions (Popover and Radio visited), Stage at 2x light and dark, geometry
  audit (sr-only text, Prompt suggestions' by-design dismiss over its row). Changes: Prompt suggestions read the
  composer's inset, action and gap (the prompt was 8 right of the placeholder since round 81's Composer change); Plan's
  cancelled cross outranks the shared tick rule (a cancelled item drew the done tick). Two cohesion tests. Plan and
  Prompt suggestions in review.
- **Visual pass rounds 86–89 (2026-10-29, committed in ce9c60a1, merged with main 2026-10-29; the end of the Sidebar):** Property list to Zoom control, 38
  families (Radio, Tabs, Slider visited), Stage at 2x light and dark plus the geometry audit (sr-only text and Step's
  intended long-value ellipsis only). Changes: a Spinner in a Badge's slot takes the slot's size and ink (display.css,
  as Button's); Video player's time keeps the space before the slash (a flex item dropped it); demos: Search field's
  results are Nav rows, Scroll to latest has five turns so its button shows, Spinner's empty tile pairs its text.
  Search field, Scroll to latest, Spinner and Video player in review. Left as is, for the owner: a soft Surface well is
  invisible at Layers 0 (Flat), so the in-card and in-panel tiles' rows look inset under nothing; an input's text sits up
  to a device pixel off the text beside it when the field lands on a fractional pixel (Chromium snaps form controls).
  One review page covers rounds 85–89: https://claude.ai/artifact/MwygstHkZPu7FGEsnt9KTj (`verdicts`; ids per family, q-soft-well the question; "Approve every fix" skips q-). The Sidebar pass is complete after it. Verdicts 2026-10-29: Plan, Prompt suggestions, Search field, Scroll
  to latest and Spinner approved (Complete); Surface keeps Flat flat (no change); Video player asked "pill shaped or
  just rounded corners?" — its bar's groups now take `radius-control-md` plus the Pills setting (in review).
- **Composer expansion (2026-10-29, committed in ce9c60a1, merged with main 2026-10-29; owner asked with Cursor, Claude app and Codex screenshots):**
  `header` and `footer` slots (a group root, `area-composer-group`, only when used), `onFiles` (drop and paste, File
  upload's drop paint), parts `ComposerMic` (dictation toggle), `ComposerAttach` (file picker), `ComposerNote`; Model
  picker `efforts` (the effort muted after the name, an Effort group); Prompt suggestions `shortcut` (a Kbd); glyphs `mic`
  and `waveform` added to the component set (generate.mjs). Evidence from the installed bundles:
  docs/research/composer-expansion-2026-10-29/ (README intake, evidence.md). Review 1: Model picker, Prompt suggestions,
  Video player approved (Complete); Composer changes ("i prefer cursors but … rounded not pill/circular, but pretty
  round"; combine parts; the Codex tray "doesnt go with area"): the shell's corner is now the surface corner + one ladder
  step (20; was the send's corner + inset, 15/16), actions and context Attachments concentric (shell − inset), Approval
  matches (cohesion test); the `tray` slot removed; a combined composition replaces Codex's. Round 2 approved
  2026-10-29 (https://claude.ai/artifact/CFjuxCzL9Pvph3nP1qBdUM). Then, on "are they slightly too round?", the corner
  became Card's, term for term (18 in the app, actions 11; was 20 / 13); owner chose it in chat and approved it
  on round 3 of the same page; Composer and Approval Complete. Until the 2026-10-29 merge this worktree predated app
  structure Phase 1, so its window showed the old UI (PR #174's session asked for none); the merge brings Phase 1 (PR
  #173), so a window from here shows the new structure.
- **Dark soft tones, built (2026-10-28, committed in ce9c60a1, merged with main 2026-10-29; owner picked A, every family approved):** in dark a tone's soft
  surfaces are the neutral control fill of the same state in the tone's hue at chroma 0.05 / 0.06 / 0.07
  (`DARK_TONAL_CHROMA` in `color/curves.ts`, derived in `scale.ts` `chooseTonalPair` as `TonalChoice.paint`). Inks,
  the focus ring and light are unchanged. Rule in DESIGN_SYSTEM.md Colour; notes and checks in
  `docs/research/dark-soft-tones-2026-10-28/README.md`; review notes in the seven specs (Alert, Badge, Button, Chip,
  Code block, Confirm dialog, Box model). Review page https://claude.ai/artifact/ASWB3h6XR8xR9752gr6fbs.
- **Icon review against Cursor (2026-10-29, branch `claude/icon-visual-design-review-4f986c`, uncommitted).** Review page
  https://claude.ai/artifact/35czAepgpMBmeDCbMh5vU2 (picks in db `verdicts`). Applied: expand / collapse (+ maximize /
  minimize) drawing B, plane redrawn top-down (`docs/research/icon-review/2026-10-29/plane.py`), Reference list's `return`
  12px cut, review tools repointed to `packages/icons`; P1: the 20 icon slot from type 15 with a default-size icon's
  line on the size curve (type axis `type-icon-line`, 1.33px at 15, 1.42 at 16; types 12–14 unchanged). Nothing open.
  Spec: icons.md "Review against Cursor, 2026-10-29" and "The 20 slot's line".
- **App structure Phase 1, the new navigation, branch `claude/phase-1-new-navigation-1c3738`, PR #173 (owner
  2026-10-28: "Phase 1 of the new navigation should start in a fresh session").** Places (`apps/desktop/src/places.ts`:
  `#brand/area/themes|foundations|components|patterns`, `#library`, `#labs/materials`; old links redirect,
  `tests/places.test.ts`); Titlebar: back / forward (per-tab history), browser-like tabs (Area, Library, Materials; saved
  and reopened), ⌘K search over every place (Command palette), the Library button; Sidebar: the nav (`src/app-nav.tsx`:
  Library, Brands › Area › Themes, Foundations › Color … Effects, Components, Patterns; ⌘-click opens a tab), a page with a
  list takes it over under "← Area" and its filter. New Themes page (Default drawn as Setup's screen; New theme opens
  Setup); Foundations = Browse, a page per registry group. Nav: a nested group inside another indents a level more (nav.css,
  spec). Inspector "Brand" words → Exact / Matched. Differences from the plan for the owner to confirm: the plan's README,
  Phase 1 "As built". Checks: typecheck, test:desktop 16/16 (fixed the stale brand.tsx entry), React 597/597, app-css,
  playgrounds, docs, manifest parity; looked at in Electron light and dark. Next: merge PR #173; then Phase 2 (Home, a fixed Home tab, several brands) in its own session.
  2026-10-29, owner's notes ("the floating tab component from claude codes browser"): tabs hug their names, close on
  hover / focus / the current tab (4 in on every side, Titlebar sets Nav's row height), + / ⌘T open search into a new tab; Nav horizontal items rest in `fg-muted` (Inspector views too) and a
  horizontal row with actions spaces as a closable tab (icon gap-md 5, xs close); Nav reopened with a Horizontal /
  closable tabs tile; approved, then reopened the same day: the close lands over the name's end and fades it (Figma's way,
  owner), tabs 120 to 170, too many scroll; approved, Nav Complete. Edge cases: https://claude.ai/artifact/1RWLR2gyESHHwxNKJ4XpsZ. Tab keys in an
  app menu (electron/main.cjs: ⌘T, ⌘⇧T, ⌘W close tab, ⌘⇧W window, ⌃Tab, ⌘1–9; tested by clicking each item in a throwaway
  profile) and a full-name Tooltip on cut tabs; the close names itself (⌘W). Before/after: https://claude.ai/artifact/Jt3DeSrHcKpaH7M1rjEGs4 (builder and crop.py in the
  session scratchpad).
- **Setup as a compact chat panel, branch `claude/theme-onboarding-chat-panel-2ce3b7` (owner 2026-10-28: "a more compact
  chat panel, just like cursor, claude, chatgpt ... make sure all components are built for it"), PR #172.** Setup's
  left side is a resizable Panel (320–560, default 400, `widths["setup-chat"]`) at the app's own scale, built as the
  Inspector's Chat view: Message prose, each chapter's answers as a framed justified Description list (an answer
  reopens its question, marked), the Plan tray over the question, and the question docked in the composer's place as
  an **Approval** (Claude Code's AskUserQuestion): numbered rows with descriptions, the given answer marked, a compact
  Pagination in the head, Use the default / Skip chapter / Continue in the foot; the final card is "What next?".
  Hover or focus on a row previews on the stage. Card questions lose their pictures (the stage is the picture); bar
  questions with named marks show the marks as rows (exact positions: Fine-tune → Inspector). Approval gains
  `items[].description`, `value`, `onActiveChange`, `actions`, `footer`, `dismissLabel` (spec, docs entry, 3 tiles,
  test) and is back In review. Testing › Chat frames: the sticky head no longer shows turns above it. Checks: React
  593/593, docs, parity, app-css, playgrounds, typecheck; `test:desktop` 11/12 (the known brand.tsx failure on main).
  Chat set review page (every chat tile + composed screens, guides, measurements): https://claude.ai/artifact/3ZRgoiUPiX6kkQxgt1MJTw
  (builder in the session scratchpad, not the repo). From it (owner: "move them to 13 anyway"): Plan bar/rail and the
  framed Description list put their text on the agent card column (12 in, 13 from the outer edge; were 16 / 15), and
  Composer menu's "No matches" takes the rows' text-sm. Plan, Description list, Composer menu back In review. Kept by
  the owner: Composer menu's label on Menu's icon column (14), Diff's sans fold (option C).
  Theme header fixed: Workspace gained `lead` (a region in the Sidebar's place at the app's scale); Setup's chat is the
  lead (its bar on the 47 header line, density 32 now, was Setup's 28), the stage is the Canvas, its controls in the Canvas
  header (Screen/Component + screen; Setup/Browse, Real/Wireframe, Light/Dark); no extra row. PRODUCT_UI.md Setup updated.
  App structure proposal (owner asked to re-evaluate the IA; nothing built): https://claude.ai/artifact/4nvLA9RLBaY2RZ1PedrcFn
  (System / Projects / Collections / Library, Home then drill in; themes inside a system; Cursor's agent window measured
  from its bundle: bars 40, sidebar 260, rows 28, 14 glyphs, composer radius 20 / text 13 in). Owner confirmed the model
  the same day (Workspace: several Brands, Projects, Library of boards; public Explore; Area system = Starter + parts
  catalog); phased build plan in docs/research/app-structure-2026-10-28/README.md. Shell chosen: variation A on
  https://claude.ai/artifact/Fb9YBdJ3B1oVqhvEZQgPKL (Cursor-style nav, Figma tabs, takeover panels); reopen the last
  place with its tabs; Inspector's Brand section → Brand colours. Phase 1 built (above).
- **Interaction and visual pass, rounds 75–80, merged PR #170 (a7112fc7; owner: the Slider's motion and detail pass on
  every component, then a by-eye visual pass in the Sidebar's order), every item owner-approved.** Interaction pass (docs/research/interaction-pass-2026-10-26/, re-runnable scripts): Tabs and
  Code block slide one indicator (`useTabIndicator`); Step, Plan, Queue, Edit summary bodies ease open; field hovers on
  `hover-in`; list checks are Menu's small mark; Color picker's knob lifts; Empty state and Toggletip glyphs at native
  cuts. Visual pass, Stage at 2x light and dark, plus geometry.mjs: Input's file button; Menu text shortcuts split into
  keycaps (`shortcutKeys`); Card thumbnail text centred; Dialog demos at 480; Asset card group cells draw their frame and
  the app's tile hooks stop at the Stage (canvas.css); Tabs focus rings stand `--_focus-room` clear; Kbd sides 3, corner
  = height × radius factor; Badge Modern tone tiles carry the dot; BadgeGroup auto-fit no longer flickers (restore the
  closed popover with `transition:none`); Breadcrumb's collapsed marker is the More glyph. Review pages: rounds 75–80
  (https://claude.ai/artifact/GHVzuznddswJviGqaUSyW4, KfTnQG1v72KbZRWoumjFsH, 1onkM1APdH5tk3K23HnxHf,
  7QcEb58UUcGU7yQ7oF5VWT, 3E3AB8qpUFU4d7EQLbpGAi, 18hz7hePnjJqoNG1vfHyH8). Families visited: Abbreviation to Citation in the
  Sidebar's order, plus Button, Input, Menu, Tabs, Card, Dialog. Breadcrumb stays in review for its nowrap layout (no
  verdict yet).
- **Inspector rows and sliders, branch `claude/project-status-electron-5fd266` (owner 2026-10-27):** every setting bar
  is one row: name in the label column, the label-inside bar without text, a soft value field 4–5ch wide (worded values
  show a signed number: Temperature -25, Shade +57; Hue 200°). Slider gains `gradient` (Temperature, Shade, Hue troughs);
  bars of 3–12 steps show step dots. Label-inside bar: empty at min, no grip at either end. Field gains `labelAction`
  (dimmed rows' reasons are Toggletips, no captions) and `orientation="auto"` (beside if it fits, else under).
  Panel rows are their control's height, 8 apart; a panel's Switch row is muted and 26 tall (Brand colours switch md).
  Segmented's track lost its ring (soft fields' edge under More). Headings: "Where it paints" → Emphasis; Status colours
  → Status. Segmented, Switch, Field back in review (with Slider). Sheets in docs/research/*-2026-10-27.png.
- **Next, after `claude/component-interaction-visual-polish-e45c8f` lands (owner: wait for it):** build Stroke › Frames
  and Stroke › Controls from docs/research/control-edges-2026-10-27/README.md (open decisions listed there). Both
  sessions edit `component-status.mjs`, `primitives.tsx` (different components) and `toggletip.md`.
- **Positions (owner 2026-10-26: "a slider that adjusts to every possible percentage"), PR from branch
  claude/color-lightness-slider-604a73:** Layer contrast, Card shade (±100), Text tint, Grey tint strength, Label tint and
  the Hover/Selected/Pressed fills (Hover and Pressed from 25) take every whole number 0–100; dark page every whole % 0–24;
  Tint hue every degree; Inspector Temperature one bar, Cool 100 … Neutral … Warm 100. Old steps are positions (×12.5
  Layers, ×25 Card/Text/Label/fills, ×6.25 Grey tint, rounded); saved Canvases convert once (`restoreCanvas`). Setup: Page
  chapter, dark twins, Grey strength and the three fills are sliders with marks; Browse draws quarters (`marks`). Walking
  positions fixed: hovered-mark text near white (MARK_HOVER_RAMP), dark layer floor ramp in the model, Asset card frame
  (FRAME_SAME 0.005, farther tone). Accent stays 5° (a 1° opt-in sheet was built, then withdrawn, owner 2026-10-27).
- **Exact colours, branch `claude/gifted-matsumoto-12dc07`, phases 1-4, synced with main after #170, owner-approved
  2026-10-28 (plan doc https://claude.ai/artifact/K4rswTACDiMB31nd4nzWz2):** a page pick (OKLCH) solves into ground, tint hue,
  room and strength (`packages/tokens/src/color/colours.ts`, CAST_FADE inverted, held at Tint 100 and the hue's room);
  `@area/tokens/colours` (`colourDeclarations`, `colourCss`, `pageInfo`, `presetPick`; page part 3 kB gzipped);
  `data-area-colours` restates the derivations; Tint hue split (`tint-hue-dark`, default Same as light); React `Theme`
  `colours`; `area-tokens colours`; the app saves picks (`apps/desktop/src/colours.ts`, old presets convert once where a
  pick reproduces them); Setup opens with a Colours chapter (light page, dark page, accent); Color picker gains a gamut
  mode (Complete); Inspector Page colour row; the accent's Exact colour merged the Brand colours switch. Tests:
  `colours.test.ts` (34 greys, dense pick grid both modes, coarse grid at every position, CSS vs model); token suite
  ~60s (was ~110s). Review round 75 on https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG, all approved by the owner 2026-10-28 (not the
  visual pass's own round 75):
  `component-review.mjs --colours` adds a Colours switch (Defaults / Preset → pick / Exact pick) comparing every variant,
  Before at main faadea6a; Exact pick keeps Action neutral (owner: Layer contrast stays Flat there too); at the defaults 1189 of 1190 variants unchanged, Color picker's Gamut tile new. Built with a
  JSON import hook for Node 26 (docs/research/exact-colours-2026-10-28/review-note.md says how). Not done: the Theme
  tab's Browse view still shows the attribute settings; the accent open item (solid flips its label between 35° and 40°).
- **Rounds 72-73 (owner 2026-10-26):** Complete: asset-card, code-block, color-picker, command-palette, inline-list, nav,
  panel, plan, queue, separator, shortcut-list (r72), radio, checkbox (r73). Infobox REMOVED (code, styles, manifest,
  demos, page, test). Round 73 notes page https://claude.ai/artifact/2Lg4zR9oKdhf8XaT7vCVex: Edit summary diff: option C
  (owner pick, Cursor's): bordered box on the text line, own pink/green tints, sans fold; File upload buttons concentric 4 (hover-only); Description list kept (owner); columns spacing reworked: rows 8 apart, no inset, label column fits (≤40%), value 12 after. Icons person (larger, median) and circle-dashed family (longer dashes) redrawn 2026-10-26, kept approved (review icons leave the main export); summary card parts in CardContent. Picture
  slot mat 8; gallery picture tiles use an image placeholder.
- **Picture answers (owner 2026-10-26, page https://claude.ai/artifact/GCcZyYciSsd9hooqBYhSLK v2):** Radio/Checkbox
  `layout="media"` and `"media-row"` (picture in a 4px mat, concentric corners; the row aligned to its start, so the
  control, name and meta share one centre); preview cards take the same mat. Setup's header switches picture answers
  between third (default), half and row (`view:theme-setup-answers`).
- **Option rows and review (owner 2026-10-26):** a chosen soft row draws the card's selected edge and tint; list rows
  put the text 12 after the control; RadioGroup `readOnly` (radiogroup + aria-readonly, no selected edge) for Setup's
  answers. Divider-free spacing rule in DESIGN_SYSTEM.md Lines ("Space replaces the line"). Review: round 72 on
  KSG5sYR4 (v108), Setup as live parts (`--screens` takes HTML). Before copy: scratchpad/before at a16397fe.
- **Asset card corners (owner 2026-10-26):** every inner corner concentric (measured, Radius 0–pill × Stroke 0–2); the app's corner and inset hooks no longer reach the gallery specimens (canvas.css tile stage).
- **Preview frame folded into Asset card (owner 2026-10-26):** Asset card `name` optional (no head without it and
  actions; containerless = the frame alone, edge at rest, container corner), `aspect="wide"`, `fill="checker"`. The
  Inspector's Preview (inspector.tsx) is that card. PreviewFrame stays as deprecated code; Asset card back in review.
- **Dividers (owner 2026-10-26, page https://claude.ai/artifact/3Fc3sXEgfKJmHEf2arA9hE):** no lines between a head,
  foot or section and its content (Color picker, Code block Show more, Panel bar/sections/footer, Command palette footer,
  Setup, Typography rows); Shortcut list `divided` opt-in; separators and Infobox at `border-decorative`. Rule in
  DESIGN_SYSTEM.md Lines + cohesion test; nine families back in review. Notes: docs/research/dividers-2026-10-25.
- **No header rules (owner, compared on https://claude.ai/artifact/914gYc7RXYaRuK8mk2erRb):** Code block, Edit summary,
  Queue and Plan draw no line under their head; Code block's code starts right under its header (28), Plan's open bar
  keeps 8 under it (was 16 above a rule). Code block, Edit summary and Queue back in review (Plan already was).
- **Setup's whole flow (owner: "build the whole chat/onboarding flow"):** the welcome asks "What are you making?"
  (picks the preview screen), then the pace; the finish ends on the theme as an `html` Code block of the changed
  `data-area-*` attributes and Prompt suggestions chips (Fine-tune, components, Every detail). Notes in
  setup-chat-2026-10-25 README, round 4.
- **Plan steps box, round 2 (owner's five timeline references; research in progress-tracker README "Round 2"):** an
  item's steps sit in a recessed box again (text column to row edge, padding 4 0, radius-list, `.area-plan__steps` in
  layers.css's recessed lists), muted and 2 shorter each side; done and cancelled are drawn rings with Checkbox's tick
  or a cross (no glyph); the rail stops 4 short of each ring. React 567/567.
- **Owner follow-ups:** Plan's steps have no container (rows under the item, marks on its text column, even 33/36 rhythm); an
  answer's colour swatch sits in Radio's visual slot so it centres with the radio and meta. The swatch is the
  Inspector's own mark (`optionMark` → Area's Color swatch, 16 square, the real accent token), not an app circle; Setup's
  chapter glyphs are gone (headings, review table, tracker head): the Inspector names groups in words, and the glyphs
  were generic stand-ins, not one specific icon per category. Plan keeps its `icon` prop.
- **Option rows (owner: "build the filled option rows ... into Radio's card"):** Radio and Checkbox gain `variant="soft"`
  (control fill, no edge, selection surface when chosen; groups 4 apart), `layout="list"` (control first) and `meta`
  (trimmed to its cap, centred with the control, inset.css); both reopened to In review. Setup's welcome choice and every
  answered question are soft list rows (an answer reopens its question); the reply bubbles and `activate` are gone. Plan's
  steps box: padding 4, `radius-list`.
- **Plan tracker spacing (owner: "Apply the proposed spacing"):** a Plan with a bar or a rail sits 16 in, title 14 from
  the top, bar 12 under the title and 16 above the bottom, rail rows 4 apart; the plain tray keeps 12 with Edit summary
  and Queue. Next idea from the owner's references (Notion Calendar settings rows, a proposal card's vote rows): filled
  option rows with the control first and a trailing value; Radio card has no trailing slot or control-first row yet.
- **Component review round 71 (collection `components71`) on https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG:** Plan
  (3 changed, 3 new tiles; Before = main at a16397f) and a "Setup chat" family of 8 screens (light and dark), added by
  the generator's new `--screens <dir>` flag (PNG tiles plus a README with a Review note). The archived docs build fails
  on Node 26 (app modules import `tokens.json` without `with { type: "json" }`); built with a loader hook that adds the
  attribute (`NODE_OPTIONS="--import <register.mjs>"`, a `load` hook setting `importAttributes.type = "json"` for
  `.json` URLs). Read verdicts with ArtifactData before acting.
- **Chat refinement pass:** answered questions carry Default / a blue Changed badge at the end; the choice hint's
  Default is a Badge; Exact value folds behind a chevron; recap heads sit 12 over their tables; the review is a Table
  sm with chapter glyphs and Changed counts in the info ink.
- **Plan as a progress tracker, same branch (owner 2026-10-25: "a collapsible and expandable container ... that shows
  overall progress and added detail"), uncommitted; Plan reopened to In review.** Research:
  docs/research/progress-tracker-2026-10-25/README.md (Cursor todo tray and segmented bar, Codex "Step 4 / 5" pill,
  Claude's todo rail, GitHub/Primer ProgressBar and sub-issue ring, Linear's ring-with-pie). Intake: not a new family;
  Plan gains `bar` (single | segmented: Progress sm segments 2 apart, one progressbar for the plan, stays folded),
  `PlanItem.meta`, `PlanItem.progress` (the ring) and `count`. Tiles Bar / single, Bar / segmented; spec, docs entry,
  React test updated. Setup's pinned progress is a folded segmented Plan. Done items with meta (phases) are not
  struck (owner). Open: naming the current item in the folded head (Cursor does).
  Density pass (owner: "detailed, dense, and visually balanced"; Claude's Context panel, Linear's activity): Plan's head
  reads title, chevron, count at the end over the items' meta; Setup's chapter heads carry a glyph and their numbers at
  the end (Changed in the info ink); recaps are Table sm with no header row on one fixed column grid (setting muted 40%,
  choice with its swatch, Changed badge); replies drop the screen thumbnail for an inline swatch; chapters 32 apart.
  One container (owner: "the whole progress data tracker to be in 1 container", an agent-run timeline): Plan gains `rail`,
  `icon`, item `detail` (chips) and item `items` (steps in an inset box, a recessed ground in layers.css); Setup's tracker
  is one rail Plan: chapter glyph in the head, chapters on the rail with answers as Badges (changed ones info), the
  current chapter's questions inset with their answers; it scrolls inside at 50vh.
- **Setup's chat, `claude/left-panel-chat-design-fd13fa` (owner 2026-10-25: tables, chat responses, "a normal chat
  experience"; the question "directly in the chat, aligned with the tables ... not inside its own container", after
  Craft), uncommitted.** Research: docs/research/setup-chat-2026-10-25/README.md (ChatGPT and Claude prose 16/24, tables
  a step below at 14). Progress is a framed container pinned over the thread; the question is a 20/28 title, its line and
  numbered choice cards on the thread's edges (1–9 pick, Enter continues); replies carry a picture of the pick; a chapter
  not being asked folds into a Table recap; the review is a Table of chapters. Charts tried in round 1 were removed at the
  owner's word. Chat column 440–600. `npm run test:desktop` fails on main too (plain-tile test reads a missing
  `pages/brand.tsx`).
- **Slider: motion, three looks, label inside (owner 2026-10-26), branch `claude/slider-component-refinement-ec1559`,
  uncommitted, rebased onto main at 5f15f7e8 (PR #165's field mark and Inspector `SettingBar` kept as `labelPosition="inside"`; `onValueCommit` kept).** The rail, fill and thumb are drawn over the native input (slider.css): every change but a drag eases on
  `fast` (`--_slider-ratio`), a drag follows 1:1 (`data-dragging`), a press lifts the knob (`data-pressed`, Feedback),
  hover fades; SliderRange eases too. `variant="field"` is folded into `bar` + `labelPosition="inside"` (deprecated alias,
  GOVERNANCE), its fill's end rounded as the bar's, with a 2px grip inside the fill's end and 3px step dots inside any bar (owner's Path panel reference);
  inside sides clear the grip. Budget reference's "No limit" = composition tile (bar + soft toggle Button). Tiles regrouped,
  one look each. Checked in Chromium and Electron captures light/dark; not checked: RTL, vertical, Firefox/Safari, the
  material lab. `test:desktop` still fails as on main (pages/brand.tsx).
- **Area's defaults chosen and applied (owner 2026-10-25), branch `claude/elated-tu-968fa3`, uncommitted.** On the
  defaults review (https://claude.ai/artifact/Nhy8FtHpYR4nMkRLUUqpWP; docs/research/defaults-2026-10-25/) the owner
  decided all twelve groups: Type 13 (was 14), Corner 10 (was 8), Layer contrast 0, Flat, both modes (was 4), Selection
  Neutral (was Accent); the rest kept. Also (owner): the app's own UI is drawn in the shipped defaults and the Inspector
  paints only the Canvas (PRODUCT_UI rule 18 reversed; `studio.tsx` chrome, `appScale`, panel widths read
  `CANVAS_DEFAULTS`). Build, tests, contrast report, React suites and a full gallery sweep green at the new defaults.
  The canvas-header session's uncommitted `studio.tsx` rewrite will conflict on the chrome block (a few lines).
- **Components: Overview and Single, variants in the tree (owner 2026-10-25), branch
  `claude/component-card-copy-isolated-view-0d9970`, uncommitted, main merged at a16397fe.** All is now the Overview
  (every family a section of its tiles, one row until Show all, drawn as it nears the view); a card opens the tile alone
  (family tab Preview, was Overview), growing from the card; Esc / the Overview button / the breadcrumb go back, the
  Stage shrinking into its card, the section open and the tile selected, "Back to …" and Esc return. Variants are rows
  under each family in the Sidebar (Tree view branches, `SidebarTree reveal`). New Breadcrumb `nowrap` (Breadcrumb back
  to In review). Also: overlay cards' Copy now shows on hover (Asset card selector, cohesion test). Research and the
  owner's picks: docs/research/isolated-view-2026-10-24/. Known: `test:desktop` fails on main too (reads the renamed
  pages/brand.tsx). Not built: projects / Designs, explorations, the new statuses, systems.
- **Setup as a chat (owner 2026-10-24, after IDE / Codex / Cube references: "a 2 panel view ... a vertically scrolling chat
  like experience ... visuals on the right").** No Sidebar or Inspector in Setup (Workspace `panels`); questions arrive as
  messages with choices inline, answers stay as reply bubbles that reopen (Done returns to the latest), chapters as
  dividers, a dock with progress and Continue. Then (owner: sections not panels, fill the Canvas, a real detailed UI on a
  plain ground, view controls): two edge-to-edge sections; the visuals have a top bar (Screen / Component, product:
  Workspace, Analytics, Settings, Phone; Real / Wireframe; Light / Dark) and a bottom bar (caption, Zoom control); the
  Workspace screen has real copy; the chat at the default scale. Same branch as PR #162, uncommitted.
- **PR #161 merged, then fixes on the same branch (owner's review of an old window: the screenshot was another
  worktree's pre-#161 Setup).** Fixed a break #161 shipped: the app registered `--_fill` as a number, blanking every
  Checkbox, Radio and Slider fill in the app; renamed, Slider's registered ratio is `--_slider-ratio`, and a cohesion
  test now rejects a registered name another family uses. Slider `glide` (stepped ranges follow the pointer, settle on
  the step); Setup's stage on a contrasting ground with a window shadow; a heads-up when Fill shade makes the accent
  darker than its swatch (Match the swatch); Text tint as pictured cards (Plain, Tinted, Full).
- **Subtle motion as the default, same branch (owner 2026-10-24: "the smoothness of the sliders is not very smooth ...
  apply the motion in a subtle way ... implement the subtle package as the default"; bencho.dev).** New setting
  Feedback (`axes/feedback.ts`; Off / Subtle default / Pronounced): hover and press arrive over `hover-in` / `press-in`
  (≈91ms at Subtle) instead of 0s in 46 component files, and a pointer press gives 0.96–0.985 by size (Button, Chip,
  choice cards, linked Cards; never keys or menu triggers). Easing gains Subtle `(0.22, 1, 0.36, 1)` as the default.
  Segmented's plate slides (`data-plate`). Slider jank: the chrome restyle (~300ms on `<html>`) now settles 160ms after
  a drag (`useSettled`, studio.tsx); Setup's stage repaints at most every 180ms; drag frames 69ms → ~25ms mean in
  headless Edge. Setup steps slide and crossfade; the stage crossfades picks. Research:
  docs/research/motion-subtle-2026-10-24/systems.md. Open: Tabs' sliding underline, keeping fades under reduced
  motion (needs fade vs movement tokens), hover-plate scale-in for ghost buttons; not swept across all 119 families.
- **Setup as a questionnaire, `claude/theme-questionnaire-builder-1df19a` (owner 2026-10-24), uncommitted.** Setup
  rebuilt: a panel (welcome with Essentials 14 / Every detail, an opening card per chapter, one question at a time, a
  review) beside a stage holding one product screen (`setup-screen.tsx`) drawn with the area-illustration engine (the
  build copies `engine/abstract.css` to `dist/styles/figures.css`; `engine/markup.js` now shared with the skill). 44
  questions in 10 chapters (`pages/setup-questions.ts`): each has one sentence, the parts it changes (ringed on the
  stage), held states, and a control. Simplified the same day (owner: "less text overall, more simple and visual"):
  cards are a picture and a name, the choice's caption and Default one line under them; pictures drawn as shapes, a
  small part shown whole with the screen veiled round it; no text-only cards. Hovering a choice previews it on the
  stage. `theme-views.tsx` (Bento/Desktop/Mobile views) removed; `choice-visuals.tsx`'s
  ChoicePreview is now unused (MiniUI still feeds a gallery demo). Owner will add examples to the stage next. Open:
  the stage with the Inspector open is narrow (Setup doesn't close it); per-setting figures from the skill not ported.
- **Theme review, Inspector bars and Setup as a finder: PR #159 (`claude/theme-color-review-29db0d`), merged
  2026-10-24.** Next: the owner starts a new theme-creation session for Setup with the Hairline session's figures.
  - *Setup* (owner, a mouse-finder reference): a stage (the view in the theme so far, the library faint round it) and a
    floating dock: one question, one control (the Inspector's row at lg, cards, swatches), Continue. Quick (12) or Full
    (42 by chapter, moot ones skipped, Skip chapter, Dark mode re-asks the pairs); the summary hands over to the
    Inspector. Setup's stage mode stays apart from the app's (owner). Open: page and accent colour fields (dropped).
    Figures from `claude/hairline-area-visuals-00cda9` (area-illustration skill, `figures/index.jsx` SETTINGS = best
    figure per setting; merged PR #158) map onto three seams in `pages/theme-setup.tsx`: the stage (`SetupDrawing`), choice-card
    pictures (`ChoicePreview`) and the faint scatter (`SCATTER`); they must move into apps/desktop first.
  - *Inspector* (owner, a settings-panel reference): Slider `variant="field"` (label and value inside a field-height
    bar) and `origin` (fill from a neutral value; Temperature); Slider In review. `inspector-rows.tsx` is shared by
    Inspector, Setup and the review page (https://claude.ai/artifact/XbbMMBCfHriS8vZV9ARiaV, `round2`). Ordered settings
    are bars in units, named choices Segmented, Greys = Temperature + Tint colour, Card shade halves, Contrast quarters.
    Headings Page, Accent, Where it paints, Size, Shape, Stroke, Shadow, States, Effects; labels renamed in the
    registry, preset ids unchanged. Next (docs/research/theme-review-2026-10-23/controls-plan.md): finer 0–100 scales,
    Tint by hue room, every corner px, id renames with aliases, then the colour rules approved on the Axis review page
    (collection `verdicts`).
  - *Theme review* (owner: "no visual errors due to all the combinations"): rendered sweeps of all 119 families × 12
    combinations and 30 random all-setting combinations × light/dark (docs/research/theme-review-2026-10-23). Fixed: a
    setting scope inside a ground reset its fills (`@scope` per ground), Selected tint in inner scopes, pressed fill
    scopes, dark fills past white text's limit (`DARK_FILL_CEILING`), tonal/vivid inks on deep grounds, Label tint on the
    press, Code block and Box model inks, dark wash order (`DARK_WASH`), gallery fit clipping labelled demos. Defaults
    unchanged (token probe identical). Open for the owner: keycaps in accent Buttons, hued text on state fills, edges on
    grey grounds, Selection Accent at low strength. `claude/color-cards-refinement-2c56b7` edits layers.ts/.css: its
    frame grounds need `@scope` too.
- **Area figures, `claude/hairline-area-visuals-00cda9` (owner 2026-10-24, eleven rounds; merged to main by PR).** Area's
  own illustration style for theme visuals; next, per the owner, a new session combines it with a new theme creation
  process. Start at `docs/research/area-figures-2026-10-24/README.md` ("Pick up here": captures, each setting's figure,
  the proposed port into the Theme tab's option cards, open items). Skill `.claude/skills/area-illustration`: real
  components rendered to markup, every word a light shape, numbers as digits, field text overlaid, figures scaled
  with CSS zoom so strokes draw at exactly 1px; 14 desktop + 6 iPhone screens, 16 vignettes, 5 compositions (one per
  setting), all 119 families, 46 settings on screens. Review https://claude.ai/artifact/V1qnJfnVQ8Y1WhkUAFNgkt. The
  app is unchanged (`choice-figures.tsx` still draws the Theme tab's figures).
- **PR, `claude/nice-swirles-989844` (owner 2026-10-23: "a user wants to choose like 2-3 colors overall").** Any palette
  from a page colour and an accent. Accent takes the eleven or any hue in 5° (`color/generate.ts`: the palette's ladder
  between the two nearest families; named accents paint as before, checked pixel for pixel). New settings
  (`axes/accent.ts`): Accent strength 100–30 (an OKLab mix toward the gray of the colour's own luminance, not chroma
  scaling, which broke contrast; the solvers walk at every strength), Light / Dark solid (400–850, clamped toward the
  label). Tint to 16, held inside each hue's sRGB room (`tintRoom`; clipping had painted a blue tint cyan), Tint hue
  Accent, hued inks darken for tinted pages (`HUED_INK_MARGIN`). Setup: greys as one first choice (Neutral, Warmer,
  Cooler, Tinted, Accent) and an accent colour field that snaps. Then Label tint 0–4 (the label on an accent solid toward
  the most coloured rung that clears it, `tintedLabel`) and Status colours Fixed / Match (status tones quieted to the
  Accent strength; hues never rotate; tags stay). Gate: `contrast/accents.test.ts` (every accent ×
  strength × Solid × neutral × mode). Sweep of all 119 families in light and dark with two custom palettes: no new text
  contrast failures (Folder's count, 2.52:1, predates it). Research and review page: docs/research/
  palette-customization-2026-10-23. Open: palette names (presets not built), a separate button colour (deferred), P3.

- **PR, `claude/semantic-color-hover-states-c30c80` (owner 2026-10-23).** Danger hover (Fill; `axes/states.ts`,
  `row-danger-tint`): `tint` (default) turns a Menu danger row's hover and pressed plates to the danger hue at the
  neutral plates' lightness, `neutral` the old grey; the red follows the Pressed step (kept over PR #152's firmest press
  so the red plate matches the grey one). Dark extremes (ground 24, layers 8, heavy fills) fail for both, white
  included. Color picker: default is the editor alone, Saved colors its own tile, chips md (20 in 28, nine across) on the
  area's edge; sliders-view tracks one rhythm apart; header rule inset. Lists opened from a field (Select, Custom select,
  Combobox, Tag picker) take the field's corner (sm 10/6, md 12/8, lg 14/10); Menus keep 12/8.
  Corner audit (all 119 families, default settings; every nested rounded pair against outer − inset): fixed the pill
  Composer's other actions (now pills), Tag picker's tags (nested corner, 4 at every size; was 6 at lg), the bottom
  Drawer (Dialog's 16, was 12). Left by decision: keycaps keep 6 in Buttons (owner 2026-09-28), Asset card counts its
  edge (rounds 52/57), Composer context Chips stay pills (Pills set). Merged main with a sparse checkout that leaves out
  `.claude/skills/area-ui-*` (the app's merge refused: unconfirmed pinned origin); they are in the commit, not on disk.

- **PR #157, `claude/theme-dropdown-visuals-d6e169`, merged 2026-10-24** (main merged in by hand with `git merge
  origin/main` after the owner confirmed the pinned origin; the app's sync still refused). Main's palette settings keep
  their swatch marks; Danger hover got a plate glyph (red / grey); main's new settings have no figures yet (they open as
  lists in grid view). All checks passed locally; CI had not finished when merged.
  What it holds: Custom select `layout="grid"` + option `preview` (spec "Intake: Layout grid"; Custom select in
  review); the Inspector opens visual settings as figure grids (`choice-figures.tsx`), swatch grids for Accent and Tint
  hue, one List / Grid switch; one-idea option glyphs incl. Pills, shadow details, Material (owner prefers today's
  token-true marks for most menus: read the review page's picks before changing marks); Typography as one Headings and
  one Copy section, measures not usage, cards in grid view; Testing → Hairline empty states (trial,
  `@lucasmarkes/hairline` 0.5.1 mapped to tokens; owner deciding keep vs remove). Review page
  https://claude.ai/artifact/JvT2iJZHfe6A9nEekqT4xP: lineage, icon-to-illustration ladder (collection `ladder`), line
  illustrations after Medusa UI (collection `line`, owner's current direction: flat, one ink, light fills, no captions,
  one control kind per drawing). Research and sources: docs/research/theme-visuals-2026-10-23.
- **Branch `claude/eager-maxwell-0a929b`, committed, not pushed.** PR #151's three open proposals. Press room (`PRESS_ROOM`,
  color/layers.ts): inks solved on the deepest selected fill pressed 0.012 L (dark 0.04), so a press shows on every
  ground (it equalled selected on recessed in light at Layers 4–8, raised in dark from 16 + 8); muted #646464 (was
  #666666), page press L 0.913. Edges per ground (`GROUND_EDGES`, layers.css): every ground sets `edge-shift-*`, its
  children restate the roles from `<role>-page`; what a ground draws on itself keeps its parent's. Menu's danger red
  solved for the real press (sweep: 4.39:1 pressed). Setup stacks visual over panel under an 816 Canvas.
  `states.mjs` takes a Contrast level and records `no-press`. Research: docs/research/states-2026-10-21 (2026-10-23).
- **PR (this branch), `claude/neutral-accent-theme-ca527b`.** Every detail is a choice (PRINCIPLES.md 7, GOVERNANCE.md
  option gates; owner 2026-10-22). New settings: Tint hue / Light tint / Dark tint / Text tint (`axes/tint.ts`, custom
  neutral, Auto follows Neutral; text moves 0.25 × strength, `INK_MARGIN`), Light / Dark card tone (`axes/card-tone.ts`,
  Auto or −4…+4 around the page; Card paints `bg-card`, Asset card `bg-tile`), Layers 0/2/4/6/8, Contrast 0…8 (old names
  alias), Stroke strength in half steps. The app's chrome takes every committed setting incl. type/density
  (PRODUCT_UI.md rule 18); Theme tab body stays at defaults. Gallery: ≥260 cards, ≤4 columns, Auto zoom one 70% scale,
  Asset card `aspect="landscape"`, `caption`, `fill`, `borderless`, `container="basic"`, frame = page tone. Pressed fill
  re-derives on every scope (cohesion test). Setup: separate Dark mode step, layer map stage, page colour picker.
  Research: docs/research/custom-neutral-2026-10-22; artifacts Layer Map https://claude.ai/artifact/2AtkSCcTm3GqwAveDbdqXY,
  Neutral Tint https://claude.ai/artifact/8Czr8Wcu9rTwdW97SzFLzQ. Its open proposals (recessed press cap, per-tone edges,
  the setup's narrow stage at 1024) are built on `claude/eager-maxwell-0a929b`, above.

- **UI composition skills (`claude/ui-patterns-research-b87a2f`, merged by its PR).** Research on how ChatGPT desktop,
  Cursor, Figma, Notion, Spotify, Airbnb, Nike, YouTube, Apple and 13 design systems lay out whole UIs, and how shells
  separate regions and treat navigation (`docs/research/ui-patterns-2026-10-22/`, README first); skills
  `area-ui-compose` (shell, treatments, spacing, content, copy, components, screen recipes) and `area-ui-review`
  (`scripts/layout-audit.js`); three layout candidates in COMPONENTS.md (App-shell layout, Grid, Shelf). Not yet
  reviewed by the owner. Open: region treatment as a setting (recommended, undecided; `region-treatments.md` › In Area).
- **PR #150, `claude/electron-canvas-feed-layout-8b2924`.** The Canvas as a documentation feed (32 margin, 12 / 40
  rhythm measured to ink, title + count + subtitle per section), Code block md corner concentric with its copy (11),
  flush Table trims its outer rows, and the Cursor audit's validated items: Menu-family group labels take Nav's (rows'
  size, 500), `check:app-css` (21 known rules, gaps in PRODUCT_UI.md), `studio.css` split into `src/styles/` (pixel
  identical), layout values in one block. Owner reviewing on https://claude.ai/artifact/KFRgrD8c6v2BtS8hcyGPWa
  (collection `verdicts`, one doc per item 1–13). Owner decided 2026-10-23: rows 28 at Compact, unruled Canvas and
  Inspector bars with the Sidebar on the chrome ground, Pin in the count's place (rule 2 exception) all applied.
  Audit and verdict table: `docs/research/cursor-audit-2026-10-22.md`.

- **Status.** `main` is at PR #148; branch `claude/component-motion-review-1ac5f3`, uncommitted. 119 of 119 families
  Complete: rounds 67–70 approved (round 69's last 27 in chat, "same Selection change"). This branch holds: motion
  sweep fixes, text-pair rule, every Kbd a keycap, Selection defaults to the accent with `stroke-selected` and
  `focus-color` as Selection roles (both Neutral = entirely neutral), Stepper Kbd-plate markers, static palette hints,
  `PopoverStep`. Review page https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG, last round `components70`.
- **Text and gaps (docs/research/text-gaps-2026-10-22).** DESIGN_SYSTEM.md "Text pairs": a line joins its title
  (baseline to cap 12 / 10 / 10.5), label → control ui-stack, label beside value = fitted column + 12; text that introduces a set sits one ladder step further than the set's items
  (choice groups 12 over options 8 apart). Open for the
  owner: Description list's fixed 160 column, agent card head weights, small group label weights, the selected edge vs
  check colour (Selected stroke is always the accent; Selection is Neutral by default), Stepper and Queue options.
- **Motion sweep (2026-10-22, docs/research/motion-2026-10-22).** Easing never reached the Canvas (`canvasAttributes`
  lacked it; fixed, `canvas-scope.test.ts`); Tree view row controls' hover plate now fades out; a cohesion test bans
  literal curves and durations. Everything else follows MOTION.md in all 119 families.
- **Interaction states as settings (PR #146).** Owner's picks (collection `state-picks` on
  https://claude.ai/artifact/3uKMHRhpWnPqNA6pK4WfD9) are the defaults: `axes/states.ts` (Focus ring, Hover stroke,
  Selected stroke, Selected tint, Hover / Selected / Pressed fill), Hover shadow in `axes/depth.ts`, the accent's
  indicator rung for `focus-color` and `stroke-selected` (`semantic/aliases.ts`), resting and lift one tight layer.
  THEMING.md "Interaction states"; docs/research/states-2026-10-21. Inspector rows under Stroke, Shadow and Fill; a
  Theme tile and a Setup question for each.
- **Open for the owner.** Pressed in light at default Layers is capped by muted text 4.6:1 (about 10%, not 12%), so its
  four steps are 0.009 apart there; the indicator blue is #0160d9 / #79aeff, not ChatGPT's #3a83f7 (fails 3:1 on
  fills and APCA on the dark page); Rest shadow applies to cards and panels, not outline buttons.
- **Theme tab (PR #145, merged).** No option label says "(Default)" (`registry.test.ts` enforces it); Language is
  **Theme** again; Theme → Setup (default) / Browse, one question per setting, not yet reviewed by the owner. The
  owner's saved Canvas differs from Area's defaults on Layers 1/0, Selection Accent, Stroke width 0.5, Stroke strength
  3, Rest shadow 3; whether to make those the defaults is still open.
- **Sessions.** One session at a time. Each starts from `origin/main` in its own worktree (`claude/*`) and merges
  through a PR. Check open PRs first.
- **Running the app.** `npm run dev` runs Electron and `npm run preview` adds http://localhost:4400 (check who holds
  the port first). Static build: `npm run build -w @area/desktop`, launch config `desktop-dist` (4410).
- **Docs (PR #140).** `docs/PRINCIPLES.md`, `GOVERNANCE.md` and `ARCHITECTURE.md`; every family has a Documentation
  entry (`npm run check:docs -w @area/desktop`, in CI); skills `area-component-intake`, `area-component-docs`,
  `area-foundation-change`.
- **Open.**
  - Owner picks from the 2026-10-19 audit (listed in PR #142's report); Agent chat Phase 3 not started; Material
    bundles are named presets (ask before changing).
- **Rule for this file.** This section stays under 40 lines and is rewritten, not appended.
  Entries below are history, newest first.

## Surface and Stack follow-up (2026-10-20, branch claude/cool-payne-49761d)

After PR #141: Card and Panel join Surface's corner chain (`surface.css`, `--_panel-corner`); tiles "in a card", "in a
panel". Layout review round 1 (`layout1`): both rethink with questions → examples page (Linear's settings, board pins
03 and 11 vs Area, 13 systems) → owner "go with your recs". Correctness sweep at density 28/32/36 × radius 0/8/14/pill,
light and dark: corners, insets, gaps and Layers fills all follow the rules. Found and fixed: text in a Surface kept the
page's size (Surface now `text-sm`), demo titles at weight 700 (now Section heading), and the system gap behind it (Type
scopes restart at the body role). Round 2 (`layout2`, Before = round 1 dist). Checks: build, tokens 24272, React 534,
contracts, desktop, typecheck, check:docs 119/119, playgrounds.

## Language tab from the axes (2026-10-19, same branch, uncommitted)

Owner: align the Language tab with the theming axes, a cohesive name, axes as the source of truth, and Stroke and
Shadow visuals tailored to each variable. The tab stays **Language** (owner: "i prefer language"; Theme tried and dropped).
`SETTING_GROUPS`, `SCOPED_SETTINGS` and `settingLabel` in `packages/tokens/src/axes/registry.ts` (emitted in config) own
every setting's heading, order and name; axis labels renamed (Mode, Stroke strength, Floating shadow, Resting shadow,
Shadow softness, Shadow light). The Inspector (canvas-settings.tsx, gallery/controls.ts) and the Language tab read them;
the Language tab's Sidebar has the Inspector's headings, its Inspector shows the tokens a preset writes and what a preview holds
fixed. Stroke and Shadow tiles show the whole real component (card, card + field, field + button, menu) centred at 1.25–1.5x
on the page ground (abstract.tsx CloseUp), other strokes and shadows off, the shared shadow controls on Floating 8;
Neutral draws on the window with layers 8. A pixel audit (scratchpad audit3.mjs) found: every shadow invisible in dark
(black on a near-black page), Neutral's tint at most 5/255 in light, Resting faint even at 8 (a 4% shadow). Fixed: Shadow
light hid in Dark (matched the per-theme pattern). Open: Shadow colour's Warm and Cool stay subtle (their tint is small
by design); Resting and Rest shadow are faint because they are. Checks: tokens 24272, React 501, desktop 5, contracts,
typecheck, manifest; headless Edge captures. The Inspector's Theme view is now **Language** too (id `theme`
kept), so the tab and the Inspector use one word.

## Surface and Stack (2026-10-19, same branch, uncommitted; main merged at 00ba7606)

Owner, after the abstract board: build layout primitives "so nested corners, layers and gaps come out right without
hand-set values", without bloating the system (no XL badge or new type, icon or Language sizes: read at true scale,
the board's text, icons and badges all land on existing sizes; lessons page https://claude.ai/artifact/XJg47r98ykX5Ysn77o6VVo).
Two new families, In review (`docs/specs/surface.md`, `stack.md`):
- **Surface** (`surface.css` section, `Surface.tsx`): variant surface / soft / plain, size sm / md / lg = Card's corner
  and inset. Nested corner = parent corner − parent inset, floored (16 → 8 → 4; Compact 12 → 6 → 4), through two
  private properties alternating by depth with `inherit` (a custom property cannot read its parent's value of a name it
  sets), four levels. A Surface holding Surfaces or Cards uses its media inset. Outermost raised lifts; nested draws its
  line only; soft is a fill step only. `layers.css` lists surface as raised, soft as recessed. A Card inside a Surface
  reads the Surface's corner (Card unchanged elsewhere).
- **Stack** (`stack.css`, `Stack.tsx`): orientation, gap related / group / section (ui-cluster, gap-row, 2 × gap-row),
  align, spread, wrap; gap capped at the nearest Surface's inset (`--_surface-room`).
Board scenes 03, 04 (Card in a Surface bezel) and 11 rebuilt on them. Checks: build, typecheck, tokens 24272, React
521, contracts, desktop, check:docs 118/118, playgrounds. Not done: Card / Panel publishing their own corner to a
Surface inside them; the review page for the two families.

## Abstract board rebuild (2026-10-19, same branch, uncommitted)

Owner: recreate the Pinterest board oval / abstract (27 pins; #22 a blank video thumbnail, skipped), then: "treat these
images as images ... reconstruct the layout and composition as close as possible", no unnecessary variants. Testing →
Abstract board (`apps/desktop/src/content/examples/abstract-board.tsx`) now renders 26 scenes
(`examples/abstract/scenes-a|b|c.tsx`, `scene.tsx`): each is the reference's exact frame at the zoom where its controls
land on Area's sizes (`box(zoom)` places measured reference px; Scene sets `--z` so `.sc-*` CSS in studio.css writes
`calc(Npx / var(--z))`), built from Area components under scoped settings (ground, type, density, accent, pills,
Material, nested grounds), with pictures drawn (map traced from the shot, photos as sampled bands marked spec). Each was
compared ref | Area | overlay in headless Edge (scratchpad pieces.mjs, compare.py) and refined. 17 spans two board columns.
Review: https://claude.ai/artifact/AmNsfSyEZWy8w9Wy8SoR1G (version 2, wipe slider per piece): 5 match, 36 gaps in four
themes (drawn for want of a component, missing slot/option, colour and material, type). References live in the
session scratchpad only, never the repo.

## Dark shadows visible; Language readouts removed (2026-10-19, same branch, uncommitted)

Owner: "make the shadow settings visible in dark mode on the near-black page". Every shadow role gains a dark rim
(axes/depth.ts `rim`, slot 2 of now nine): `0 0 0 1px` white at the role's own step × 2, to 16%, transparent in light
(Radix's dark light edge 17%, Fluent's 9.4% top, Raycast's ring; research elevation-stroke-2026-10-18 finding 7).
Dark Floating / Resting / Field now measure 20–41/255 first-to-last (were 0–3); Shadow size still invisible in dark (a
rim shows strength, not reach). cohesion.test.mjs: nine slots and a rim assertion. Light unchanged by construction.
Then the owner: "i dont want to see any information visible on each card container, just the isolated visual" → the
Language readouts are removed (the tile's name stays; ask whether it should go too).

## Easing setting (2026-10-19, same branch, uncommitted)

Owner: "add an easing setting (Standard, Snappy, Gentle, Spring) beside the duration, following the foundation-change
process". New axis `easing` (`packages/tokens/src/axes/easing.ts`, `data-area-easing`) owns `--area-ease-*` (moved from
Motion, which now moves time only); Standard is the default and emits today's curves exactly. Curves from
docs/research/motion-2026-10-07 (table in docs/MOTION.md; row in docs/THEMING.md). Effects = Motion, Easing in
SETTING_GROUPS; Inspector Select with a curve mark per option (option-marks.tsx); Language tiles flip the switch at
Motion 300 with a curve readout. Checks: tokens 24272, React 501, desktop 5, typecheck, manifest, contrast report.
Not swept: every family's transitions at Spring (overshoot on enters and moves, e.g. accordion height, toast).

## Language readouts and terms (2026-10-19, same branch, uncommitted)

Owner: "very simple, understandable visuals that show the details being considered for that axis"; asked for the
terminology. Every Language tile now has a readout (abstract.tsx Readout) measured live from its drawing: Corner px,
Row px, Line px, edge contrast ratios, page/sidebar/fill hex, shadow y · blur · %, Softness layer count, Light's
highlight/lip %, Motion's duration ladder (fast · base · moderate · slow, with bars). Terms on the page: Language →
Category → Setting → Value (code keeps axis and preset). Open for the owner: Motion has one number today (durations
scale, curves fixed); candidate additions (easing, travel distance, reduced-motion) not built. Width 0.5/1.5 read
1px on 1x screens (Chromium snaps borders).

## Container views: containerless on Components, waterfall on Brand (2026-10-19, branch `claude/electron-ui-container-views-e74195`, uncommitted)

Owner: a view setting for how asset/group containers show (containerless, a waterfall that hugs assets); then
"test containerless on components first, not the brand assets and groups". Asset card gains `container` (framed ·
containerless), `aspect` (square · hug), `mediaRatio`; AssetGrid gains `layout` (grid · waterfall, JS shortest-column
placement, `data-placed`) and `container`. Containerless: a component keeps the frame's box with a clear edge (hovered
edge on hover, selected edge when selected, no lift, no raised ground); an image or group drops the inset and is the
surface. Components header: Container select after the zoom (All grid and a family's tiles; the Stage stays framed).
Brand: Waterfall between Grid and List, no Container. Fixed: ListBox plates painted behind asset grid cards; Asset card
now lists its gallery specimens. Picks in the spec's Open. Checks: React 501/501, desktop 5/5, typecheck, manifest;
headless Edge captures. Electron runs from this worktree (the design-system-docs session's dev server was stopped).

## Inspector chat merged with main (2026-10-19, branch `claude/unmerged-running-sessions-cb0df1`, PR)

Round 54 approved Approval: the whole agent chat set and the chat additions are Complete. Merged main (PRs #137, #138)
and reconciled #137's Stroke width and Rest shadow with this branch's Edge and Depth, as main's handoff asked: main's
`surface` (0 flat / 0.5 / 1 / 1.5 / 2) and `shadow-rest` (Rest shadow, the divider shadow, `shadow-edge`) are kept;
this branch's resting control is renamed `shadow-resting` (Resting lift); its `hover` shadow role became main's `lift`;
the depth engine (axes/depth.ts) stays the one source of the shadow roles. Inspector: Stroke = Width, Strength, Rest
shadow. Main's tabbed Components page and rebuilt Language page take this branch's Inspector views (Theme / Design /
Code); Language previews cover the depth controls.

## Round 53: Kbd gap rule (2026-10-19, same branch, uncommitted)

Round 52 approved Attachment, Edit summary, Plan, Queue and Step. Round 53: a keycap sits one ui-cluster from its words
(docs/specs/kbd.md; ChatGPT's tooltip 8, Area's Tooltip); Button.tsx lifts a trailing Kbd out of the label (inset.css
selectors follow); Approval's hint is a row with that gap. Only Approval and Kbd remain in review (`components53`).

## Round 52: corners, insets, Kbd rule (2026-10-19, same branch, uncommitted)

Round 51: Approval and Queue approved; Plan and Kbd reopened. Round 52: a button set into a corner takes that corner
less its inset (Edit summary head and rows, Queue rows, Attachment's close, Plan/Queue chevron plates); Plan/Queue
heads' plate as far from the end as from the top; Edit summary's head a small control plus its inset, stable with or
without buttons; Step's rail back; Approval's Esc a keycap; Kbd's backplate rule in docs/specs/kbd.md. Review page
round 52 (`components52`), Before = round 51. Checks pass.

## Coherence pass, round 51 (2026-10-19, same branch, uncommitted)

Round 50: approved Composer, Composer menu, Plan, Queue, Timestamp, Turn notice (Complete). Round 51 fixes the four
rethinks and the shared interaction gaps the pass found: Step's rail removed (Cursor draws none); Approval's numbers at
the label's size, muted, unboxed (Claude Code .shortcutNum); Kbd's filled keycap now the translucent mark fill (it
vanished on a pressed row); Attachment's close inset in Video player's glass with hover and press; Edit summary and
Queue row actions ink-only (cohesion test extended), a pressed row plate, a focusable diff; every chevron turns on
`fast`; Plan and Queue heads get Accordion's chevron hover plate. Review page round 51 (`components51`), Before = round
50 (apps/docs/.cache/before-50). Checks all pass. Preview on 4421 (4420 belonged to another chat).

## Chat additions (2026-10-19, same branch, uncommitted)

After round 49 the owner asked for "chat components like composer improvements" (Astryx's set). Evidence from the
installed bundles: docs/research/inspector-chat-2026-10-18/composer-additions.md. Built (In review, on round 50 of the
review page): Attachment (an image in the composer: remove, uploading ring, failed), Composer menu (@ and / above the
composer: Menu rows, muted path), Queue (messages written mid-run; Send now, Remove, sending, failed, paused after a
stop), Timestamp (Codex's centred time after an hour's pause; no product puts time or model on every message, so no
per-message metadata), and Composer's `context`, `menu` and `onQueue`. The Chat view uses all of them (paste or drop
images, @ files, /new, queueing). Approval now ignores keys for 500ms after it appears (an Enter meant for the composer
approved an edit in the browser check). Checks: React 500/500, contracts, typecheck, playgrounds, desktop 5/5. Not
done: a labelled date divider (would change Separator; owner's call), Markdown as an Area component, the engine.

## Agent chat cleanup, round 50 (2026-10-19, same branch, uncommitted)

Round 49 came back with Step "needs changes" and the rest "rethink" (type, colour, spacing; Approval's backplates and
keys; Plan's missing variants). One set of rules now covers all five (each spec's "Cleanup pass" section): lines in the
reply's type; cards (Edit summary, Plan) at text-sm on Code block's frame with a one-row head and Menu rows on a 12
column; the Diff on Code block sm's metrics with its +/− marker; Approval with quiet Kbd keys and "instead" as the last
row (one backplate); Plan gains `cancelled`; everything a line opens sits on the 12 rail. Review page round 50
(`components50`) with Before = round 49 (apps/docs/.cache/before-49). Generator fixes in apps/docs/scripts
(component-review.mjs resolves --before; review-diff.mjs fresh Edge profile, surfaces Edge errors). Checks: React
495/495, contracts, typecheck, playgrounds, desktop 5/5; seen in the browser preview. Next: chat additions.

## Chat in the Inspector, Phase 2 (2026-10-19, same branch, uncommitted)

Owner: "Keep it uncommitted for now and start Phase 2". Built five In-review families for the agent chat: Step (with
StepGroup, Reasoning), Edit summary (with Diff), Approval, Plan, Turn notice: specs in `docs/specs/`, CSS, manifest,
React, `agent-chat.test.mjs`, gallery tiles (`demos/agent-chat.tsx`), pages, status ("Agent chat" batch). The Chat view
uses them; the recorded run now has a plan, an approval (pauses; 1–3, Esc) with a no branch, and an edit to Keep or
Undo. Details: research README "Phase 2, built". Checks: React 495/495, contracts 14/14, tokens, typecheck (app, react,
tokens, styles), parity, playgrounds, desktop 5/5. Browser preview (4420) only, no Electron. Not done: live captures for
side-by-side, review page. Next: Phase 3 (Agent SDK engine).

## Chat in the Inspector, Phase 1 (2026-10-18, same branch, uncommitted)

Owner: "Go with your recommendations on all six decisions and start Phase 1: the Chat view on a recorded run." Built:
the Inspector's fourth view, Chat, on every tab (`apps/desktop/src/chat/`: recording.ts SDK-shaped recorded runs,
session.ts reducer + player, markdown-parse.ts + markdown.tsx, chat.tsx view, composer, Testing screen). ⌘L opens it,
Esc stops. Panel gained `viewportRef` and `bareFooter`. Testing → "Chat in the Inspector" shows 256 / 360 / 500.
Details and what changed from the plan: research README "Phase 1, built". Checks: React 486/486 (panel test passes the
new flag), contracts 14/14, `npm run test:desktop` 5/5 (not in CI yet), typecheck (app, tokens, styles, react),
manifest parity, playgrounds. Seen in the browser preview (4420) at 256 in light and dark; no Electron (owner: "no
electron preview for now"). Next: Phase 2 components.

## Chat in the Inspector: research and plan (2026-10-18, same branch, uncommitted)

Owner: "look into cursors ui and build a chat interface in the inspector panel. for now, research, and plan". Research
only, nothing built: `docs/research/inspector-chat-2026-10-18/` (README = comparison, recommendation, components,
phases, six open decisions; cursor.md, claude-code.md, codex.md read from the installed bundles; area.md inventory).
Recommended: a fourth Inspector view "Chat", the Claude Agent SDK in Electron's main process, Phase 1 against a
recorded run. Waiting on the owner's answers. (A file named `claude.md` is read as CLAUDE.md on this filesystem; the
notes are `claude-code.md`.)

## Even control insets in the app's bars (2026-10-18, same branch, uncommitted)

Owner: "these controls are not evenly inset, theres too much space horizontally … fix this throughout the electron ui".
Every bar's controls now sit 7 from the side, 7 from the top and 7 above the rule, all 24 tall (measured: Titlebar,
Canvas header incl. the Stage's, Inspector pills). Titlebar (app-shell.css) and Panel (panel.css, inset.css: bars of
controls alone; Nav in a bar at the small control's height) changed as components, with spec notes; the Canvas header
in studio.css. PRODUCT_UI rule 14 records it. Note: another session ("Electron browser UI tweaks",
worktree electron-ui-tweaks-ccf407) was editing studio.css, components.tsx and PRODUCT_UI.md at the same time and holds
port 4400; this session's `pkill` of Electron closed its window once. Expect conflicts when the two merge.

## Inspector views: Theme, Design, Code (2026-10-18, same branch, uncommitted)

Owner: "a figma style panel based on dev mode and the standard design panel … add the tab controls at the top …
separate the current inspector to themes, design, and code. i like the use of containers/tables". Built:
- `src/studio.tsx` InspectorPanel: Workspace's `inspector` takes `{ theme, design, code }`; Nav pills (the Titlebar's,
  Figma's filled pills; Tabs keeps its underline per tabs.md) in the Panel's bar, on the Canvas header's line (both 39);
  the chosen view is stored (`inspectorView`) and a view a tab lacks is left out. Panel no longer draws an empty heading
  in a bar that holds only an action (primitives.tsx, panel.md log).
- Every tab split by one rule: Design = what it is (preview, Properties, values, status, purpose, source); Code = how to
  use it (copy actions, import and code in `CodeWell` = Code block `sm`, tokens, class and modifiers, attribute).
- Components' Code on the Stage: `src/specimen-box.tsx` measures the specimen's root (Box model like Dev Mode's Layer
  properties; Style table with type, ink, fill, edge as hex, shadow layers), re-measured on setting changes. It uses a
  timer, not rAF: a hidden window runs no frames.
- PRODUCT_UI rule 14 rewritten for the three views. Open: owner's look in Electron; Code for Brand / Materials (none).

## Edge and Depth: nine controls (2026-10-18, branch `claude/unmerged-running-sessions-cb0df1`, uncommitted)

Owner: "finalize the material, surface, stroke, elevation axis theming"; built first with packages and Looks, then (owner:
"i dont want any prepackaged, named themes … the previous system was too bloated") cut to nine individual controls,
the set the owner chose. Research README "Built" has the table.
- **Tokens:** `axes/depth.ts`: seven new registry axes (Stroke, Rest shadow, Field shadow, Shadow size, Softness, Light,
  Shadow colour) beside Surface (Stroke width, now 0 / 0.5 / 1 / 2) and Elevation (Shadow: floating roles and hover,
  writes `--area-elevation` alone). Seven roles derived in base.ts (control, field, resting, tooltip, float, hover,
  modal), each eight slots (lip, six soft layers, highlight last so lists crossfade). `strokeEdge` (color/layers.ts)
  scales stroke offsets; rails and toggle fills keep `rawEdge`. Config exports `DEPTH_LEVERS`. Defaults compute exactly
  as shipped.
- **Styles:** outline fields and outline / soft Buttons rest on `shadow-field` (0 by default); soft fields stay flat; the
  focus halo lists after it. Linked Card and gallery tiles hover on `shadow-hover`. Material keeps the field shadow.
- **App:** the Inspector shows them under two headings, Stroke (Width, Strength) and Shadow (Floating, Resting, Fields,
  Size, Softness, Light, Colour) (owner: "can you separate edge from depth … maybe edge can just be called stroke").
  The Language tab has a row per control, under the registry's labels (Surface, Stroke, Elevation, Rest shadow …).
- Open: owner's look in Electron; Material's stroke styles, contact and emboss still overlap Light and Stroke.
- Checks: tokens, React 486/486, contracts, manifest parity, token refs, typecheck, playgrounds (see the end of the
  session). Setup: this worktree has its own `node_modules` (APFS clone, plus `electron`).
## File explorer coherence pass (2026-10-19, branch `claude/brand-folder-ui-component-e54b70`, uncommitted)

Owner: "a deep coherence pass with current area components". Folder / File page: outline fill `bg-component` (the
recessed `bg-subtle` read as a hole in dark), quiet ink derived from muted, edge on `--area-stroke-width`, open motion
`base` ease-in-out in / `fast` out (MOTION.md row), the outline sheet drawn over the back's edge. File tile: Asset card's
caption type (UI text strong, xs muted detail) and 8 gap, no figure movement on hover (rule 2), bare glyph at the
stroke width. Specs have a "Coherence pass" section each. Brand now uses Asset card (another session) and was left as is.

## App UI tweaks (2026-10-18 to 19, branch `claude/electron-ui-tweaks-ccf407`, merged to main in PR #137)

Owner rule: design feedback applies to the real components and tokens, never as an app-only override. When the owner
leaves feedback, say why the design is as it is and what changing it affects before changing it.

**Built (all on main now):**
- **Hover lift**: Elevation's `lift` role (shadow8 at half the float's weight) for the linked Card and gallery tiles.
- **Component page tabs** (`apps/desktop/src/family-tabs.tsx`, `scripts/sources.mjs`): Overview / Documentation / API /
  Code / Spec, tables wherever data has rows. Only Button has written Documentation rows
  (`src/content/documentation.mjs`); other families show what their manifest and spec hold. Stage code is its own block.
- **Asset card** (new component, In review, `docs/specs/asset-card.md`): square frame; caption `inside` (name at the
  top, the owner's 2026-10-19 trial, the default) or `below`; `group` = 2×2 mosaic (16 gaps, 12 margin, no strokes);
  `AssetGrid`. Brand shows groups and assets with it. **Every gallery tile is an Asset card** (`src/tile.tsx`).
- **Image corners by size** (DESIGN_SYSTEM.md): standalone 12 (Figure, Asset card, viewer), thumbnails 6.
- **Language** (`src/pages/language.tsx`, `src/abstract.tsx`): built from the Inspector's own controls list; one real
  component per setting with real text; cards >= 200; drawings scaled (never above 0.8x), one scale per setting so
  presets compare; card frames never change with the setting; Light / Dark preview switch; Ground and Layers named
  without Light/Dark and drawn as windows; Type is a ramp with px sizes.
- **Previews scale whole** (gallery `fit.ts`, Language): `scale`, not `zoom`, so parts keep proportions (MOTION.md,
  Crispness). Switch's thumb now centres on its track (`switch.css`), so it holds at any scale or browser zoom.
- **Type**: titles and display scale with the base size (whole px; 14 unchanged). Size and leading ramps gained rungs.
- **Stroke width** (`data-area-surface`: 0 Flat / 0.5 / 1 / 1.5 / 2) and **Rest shadow** (`data-area-shadow-rest`,
  0–8) in `packages/tokens/src/axes/surface.ts`: independent (line, shadow, both or flat); `shadow-edge` is the rest
  shadow. Inspector → Effects.
- **Ground / Layers audit** (docs/research/layers-2026-10-16/sweep/README.md, "Audit, 2026-10-19"): grounds 90–94 and
  layers 7–8 add no findings beyond the default; the owner keeps every step.

**Open / next:**
- The other session (worktree `unmerged-running-sessions-cb0df1`, uncommitted "Edge and Depth", `axes/depth.ts`) also
  writes `surface` (0 / 0.5 / 1 / 2) and `shadow-rest`. Main now has this branch's versions: rebase that work onto main
  and reconcile (keep 1.5 and 0 = flat; Rest shadow as the divider shadow) before it merges.
- Review with the owner: Asset card (In review), the inside-caption trial, Language visuals, the Shadow look in dark
  and at Elevation 0.
- Recorded, not changed: Command palette's selected row is faint at Layers 0 (0.027 step); Folder count and File page
  label text are 2.1–3.3:1. The typography spec still describes fixed titles.
- Documentation rows for families beyond Button.

## File explorer components and the Brand tab (2026-10-18, branch `claude/brand-folder-ui-component-e54b70`, uncommitted)

Owner: download the Pinterest board oval / brand into "an organized place in the electron browser called brand … in
organized folders", and "work on the folder ui component first … add file explorer components".
- **Library:** all 834 pins fetched through Pinterest's own page API in the owner's Chrome, downloaded (originals and
  474 thumbnails, 242 MB) to `~/Library/Application Support/Area/Brand/`, never into the repo. Sorted by eye from
  contact sheets into 12 folders (`folders.txt` there; `library.json` is the index the app reads).
- **Components (in review):** Folder (`docs/specs/folder.md`: Finder's GenericFolderIcon geometry read at 256, sizes
  48 / 64 / 96, palette tones, contents peeking, badge, open) and File tile + FileGrid / FileGridItem
  (`docs/specs/file-tile.md`: Finder's icon-view item on ListBox's grid, Enter / double click opens). Gallery batch
  "File explorer". Research and survey results: `docs/research/file-explorer-2026-10-18/README.md`.
- **Brand tab** (`apps/desktop/src/pages/brand.tsx`): folders in the Sidebar, a FileGrid of Folders, a folder's images
  as tiles (size Small / Medium / Large, grid / list), the chosen image in the Inspector (Pinterest, Source, Show in
  Finder), a full-size viewer (Enter, ← →, Esc). Electron serves the library as `area-brand://library/`
  (`electron/main.cjs`, CORS on for the file:// page); the browser preview as `/__brand/` (`scripts/dev.mjs`).
  `.claude/launch.json` gained `desktop-browser` (port 4420, no Electron) for when another session holds 4400.
- Folder redrawn the same day (owner: "very simple shapes … styled exactly like apples finder folders … just 1 paper"):
  measured from the live Finder icon (NSWorkspace, macOS 27.2), Finder blue by default, one straight white sheet.
- Badge: the label's baseline now rounds to a whole pixel from the plate (owner saw uneven centring); every badge of a
  size matches at 100%; in the gallery's 90% Auto zoom ~6 of 73 still differ by half a pixel (zoom makes 1px fractional).
- Owner, 2026-10-18: leave the gallery's Auto zoom at 90% for small specimens (the half-pixel drift there is accepted).
- Then (owner: "more round … more large … more soft … brighter"; file glyphs "way too thick … not correctly positioned"):
  Folder corners 56, fills 92 × 84% of its box, brighter softer stops and shadow; new **File page** (`FilePage`,
  `docs/specs/file-page.md`: Finder's document page, glyph thinned to ~1.25px via `--area-weight-icon`, extension
  label); File grid tiles now start at the top of their row (ListBox's grid centred them). Round 48 has all four.
- Then: File page matched to Folder (corners 54 = Folder's on screen, top-lit, no edges, same shadow); Folder's sheet
  corners concentric (34); `variant="outline"` on both (owner's simplified grey folder, AccessGrid reference) and
  Folder `count`. Icon-line survey in the file-explorer research README §9. React 486/486.
- Then: outline Folder draws back and pocket (two layers); outline edges clamp(0.75px, 0.85%, 2px); File page's flap
  shares one diagonal with the page (no doubled stroke), solid flap shaded #fbfbfc → #d9dde3.
- Then, after an illustration survey (research README §10): whole-pixel outline edges, Folder `__rim` (back edge only
  where it shows, no doubled foot), solid pocket 1px lips, page near flat with a light flap, page corner 40 (folder
  1.4×), count and label one type (cap ≈ 9%, regular, 7% up). **Icon line above 24px** now continues at size^0.74
  (Fluent's slope; `SIZE_CURVE_LARGE` in packages/icons/scripts/generate.mjs; icons.md "Line above 24px"): 48 → 2.25px,
  96 → 3.75 (were 2.7 / 5.4). Icons tests 11/11, React 486/486.
- Then: outline page diagonal redrawn at 1.35× the edge; page #fff → #f4f5f7, flap #f0f1f4 → #f6f7f9; glyph and label in
  one centred column; label and count share one type exactly (tracking removed).
- Then: outline is the default `variant` for Folder and File page (solid is the alternate). Every stroke one weight
  (owner): no heavier diagonal; File page's glyph draws at `--_edge` as a non-scaling stroke.
  The diagonal looked thin because the flap's fill covered half its stroke; the outline's edge, crease and diagonal are
  now drawn after the flap at one width (measured equal, scratch ink.py method in the spec).
- 2026-10-19: round 48 approved all four (Folder, File page, File tile, Badge): the three new families are Complete.
  After: figures snapped to even whole pixels, badge 12.5% of the box, a clear open state (pocket tips forward, a sheet
  rises). Note: another session (design-system-motion-theme) relaunched its own dev server and Electron on 4400 and
  closed this worktree's window; `desktop-browser` (4420, no Electron) is this worktree's preview.
- Open for the owner: sm / lg folder sizes.
  Not built: multi-select, rename, moving images between folders, FileRow, a file-type icon map.
- Checks: React 484/484 (new file-tile.test.mjs), contracts 14/14, manifest parity, token refs, typecheck,
  check:playgrounds. Seen in the browser pane (light and dark) and in an Electron capture.
- Review: round 48 (`components48`) on https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG holds Folder and File tile
  (review notes in both specs). `npm run build -w @area/docs` fails its dogfood audit on an inline style in
  `gallery.tsx` / `badge.tsx` that predates this branch; the review page still generates.

## Settings that show their effect, card lift, Fit groups (2026-10-18, same branch, uncommitted)

- **Settings (owner: keep every option, make choosing visible):** every Inspector list is a Custom select whose options
  draw what they set (`apps/desktop/src/option-marks.tsx`: colours as Color swatches under the option's own scope,
  marks for Layers, Contrast, Density, Radius, Surface, Elevation, Motion) and whose highlighted option previews on the
  Canvas until the list closes (Studio `previewCanvas` / `previewMaterial` / `shown`; Material bundles and levers too).
  Custom select gained `onHighlightChange` (spec note, test). Research: `docs/research/settings-pickers-2026-10-18/`
  (shadcn Create previews on hover; tweakcn draws swatches). Open: "Neutral (Default)" truncates by 17 in the 256
  Inspector (Panel's 1 : 1.5 field split); Segmented settings (Action, Selection, Type) have no marks or preview.
- **Card hover (owner: no stroke change, a subtle shadow, smooth motion):** a linked Card and the gallery tiles keep
  their edge and lift to the float shadow, in on `fast` ease-out, out on `base` ease-in; a press drops it; Elevation 0
  keeps the edge step. Measured from Notion's tatami card and Fluent's: `docs/research/card-hover-2026-10-18.md`;
  PRODUCT_UI rules 2–3, MOTION.md "Lift", card spec log. Card stays Complete pending the owner's look.
- **Zoom (owner: no upscaling, granular groups, clearer options):** component cards are at least 380 wide. The zoom is
  Auto (default), Fit (each specimen as large as its card allows, to 200%), then 50–200% in ten steps; − and + step
  through the percentages, from 100% on Auto or Fit; Zoom control gained `views`, `stepRows`, `field`, `presetLabel`
  and a 2 gap between its plates (spec log). Auto groups by
  painted area at type 14 / 32 (`data-fit-area` on each tile): small 90%, medium 85%, large 80%, largest 75% (Code
  block, Board, Color picker, Command palette, Panel …), shrunk further only to fit (`src/gallery/fit.ts`).
- Motion setting audit: every component transition reads the duration tokens; no hard-coded durations.
- Checks: React 480/480, contracts 14/14, check:playgrounds, manifest parity, typecheck. Checked in the browser pane.

## Materials lab (2026-10-18, branch `claude/ui-improvements-cleanup-19e92d`, uncommitted)

Owner: "a new temporary tab in electron for materials where i can really experiment, research, fine tune, improve, and
clean up the materials". Built the **Materials** tab (`apps/desktop/src/pages/materials.tsx`, `.lab-*` in studio.css),
temporary: remove it once the bundles are settled and written back to `packages/tokens/src/axes/material.ts`.
- Sidebar: the bundles (Edited when the draft differs). Canvas: Every part / one part group / Page / Screen (Analytics
  dashboard) / Readings (contrast of body and muted ink on cards, overlays and chrome over each backdrop's extremes), light
  and/or dark, over Page, Wallpaper, Photo, Text or Stripes, beside Shipped or a snapshot. Inspector: every lever as a
  continuous slider, switches, stroke styles, per-lever targets, group strengths (`--area-material-scope-*`), notes;
  Reset, Save snapshot, Copy bundle (source for MATERIAL_BUNDLES), Copy changes (a list to paste into a session).
- The draft is written as the material's own inputs (`--area-material-*`) on a `data-area-material` scope, so it paints
  through material.css exactly as shipped; an unedited draft matches Shipped. Drafts and snapshots live in the app's
  localStorage (storage.ts, keys `lab:drafts` and `lab:snapshots`).
- Tokens config now also exports `MATERIAL_ROLES`, `MATERIAL_TARGETS`, bundle `targets`, switch `gates`, stroke `gate` and
  `materialGrainImage()`.
- Fixed (found in the lab): under any material the Slider's track was blank and its thumb hollow (material.css replaced
  the Slider's own gradients); the material now lies over them.
- Checks: tokens 24,270, React 479/479, contracts 14/14, check:playgrounds, manifest parity, typecheck. Checked in the
  browser pane (every view, both themes, backdrops, Soft's Layers, copy output); Electron relaunched from this worktree.
- Setup: this worktree needed its own `node_modules` (APFS clone `cp -cR ~/Desktop/area/node_modules .`, plus
  `node_modules/electron/dist` and `path.txt` from another worktree) so `@area/*` resolve here, not to the main checkout.

## Edge and Depth research (2026-10-18)

Owner: shadows at rest packaged from offset, blur, spread, colour, opacity; stroke + shadow combinations; stroke width;
relation to Contrast. Research and proposal only, nothing built: `docs/research/elevation-stroke-2026-10-18/`
(README, `sources.md` with 20 pinned sources, `lab.html`). Review page with live levers and presets:
https://claude.ai/artifact/5CoJiyCuttgfg4UDGV4twS. Waiting on the owner's picks (presets, levers, Field lift default,
Stroke width 2). The audit gaps are fixed (same PR): surfaces, overlays and Scroll to latest list a Material's layers in
`--_m-layers` beside their own shadow, so the modal lift, selected Card ring and Video ring survive; `--area-shadow-edge`
follows `border-width`, so Surface 0 + Contrast draws one edge; framed Infobox has its edge. Material no longer paints the
Toggletip button, and a searchable Menu is one overlay. Owner: the Toggletip note stays a Tooltip, no Material.

## Board corners, Contrast equal for every stroke, radius audit (2026-10-18, same branch, PR open)

- Board: column 16 (was 20, the roundest surface), cards and add row `radius-row` 8 (were 12). Spec updated.
- Contrast (owner: "some components get an obviously darker stroke whereas some … dont visibly change at all"): one share
  for every stroke. Neutral rest edges → `stroke-control`, hover edges → `stroke-control-hover`, tonal `<tone>-border`
  (now written as `-rung`, derived in base.ts) → `fg-<tone>`, plus the swatch ring, soft Button edge and Board's ring.
  Sweep: 202/202 light strokes move; dark all but Tooltip, Video player's on-media button, Color field's opacity seam.
- Radius audit (owner: "any other components that need a corner radius audit"): measured every painted corner at
  the default and swept Radius 0…Pill × density 28/32/36 × type 12–16 for poke-outs, over-half and concentric gaps.
  Board was the only outer-corner outlier. Fixed: Kbd and Code's swatch stop 2px short of a pill until Pill (they
  became a capsule / circle at 14). Accepted: Message bubble one-liners capsule from 14 (ChatGPT's); fields and buttons
  in Panel / Dialog rounder than concentric at 14 and Pill (the 1.5× inset corner cap); Alert / Toast 10, Alignment
  picker 6, Video player 6 are recorded decisions (radius audit D2, Figma, Figure's media corner).
- Checks: tokens 24,270, React 480/480, contracts 14/14, contrast report, typecheck, playgrounds, parity.

## Contrast levels, tile selection, motion gaps (2026-10-18, branch `claude/design-system-motion-theme-fa5802`, PR open)

Owner: dark strokes, meter track and switch under Contrast More; "refine the contrast axis … doesn't apply evenly";
selected tile's thick stroke; tiles at least 360; are all motion interactions in the system.
- Contrast is a level: Standard / **Medium** (new, 0.5) / More, System (Default) follows the OS. Every `border-*` steps a
  third of the way to `stroke-control` at More; rails (`fill-track`, `fill-track-hover`) never move; Switch outlines under
  More (edge + off-thumb ring). CONTRAST.md has the numbers. Standard is unchanged.
- Gallery tile selection: one line (the edge in the selection colour), crossfades on `fast`, lifts on hover. Cards ≥ 360.
- Motion audit: components all follow MOTION.md. Fixed: theme / Canvas setting switches now land at once
  (`data-area-switching`, base.css), tile focus ring instant, compact painted outline fades, section-link underline fades.
  Open: Sidebar / Inspector show-hide snaps (no recipe; owner decision).
- Checks: tokens 24,270, React 480/480 (cohesion literal for `border-width` updated), contracts 14/14, switch, slider,
  manifest parity, typecheck, playgrounds, contrast report. Seen in the browser pane (desktop-dist); Electron relaunched.

## Video player in Area's paint (2026-10-18, branch `claude/video-player-area-paint`)

**Done:** round 47 approved; Video player is Complete. Nothing is in review. Round 47 (collection `components47`: one set of parts in every layout, CC track in demos, captions icon 13 × 10, row gap 8, narrow corners). Open: captions-off redraw with captions. Before that, round 46 (collection `components46`: glass-tint plates, Cursor-style solid track and thumb; the review diff cannot see pseudo-element or hover changes). Before that, round 45 (collection `components45`: dark glass in every theme via color-scheme: dark, white 12% stroke, filled icons; generator "body" paint). Before that, round 44 (collection `components44`): the floating controller built from Area's parts (surface
Toolbar paint and corner, Material overlays group, ghost Buttons, outline icons, Slider's track and thumb, muted time);
still sample image. PR #126 (Link groups, Video player rounds 39–43) merged.

## Video player and Link groups (2026-10-17, branch `claude/link-groups-video-player`, PR #126, merged)

**Waiting on the owner:** round 43 (collection `components43`: even 16 insets measured on the glyphs). Before that, round 42 (collection `components42`: refined from 15 captured players, `docs/research/video-player-references-2026-10-18/`). Before that, round 41 (collection `components41`: thumb always shown, rail 30% in the panel, muted volume keeps its level). Before that, round 40 (collection `components40`): Video player rebuilt on QuickTime's floating controller
(`layout`: floating default, bar, minimal; `video-player-quicktime-2026-10-17.md`); placeholder is the avatar photo.
Earlier, round 39 (collection `components39`): the new Video player (`docs/specs/video-player.md`,
`docs/research/video-player-2026-10-17.md`); merge of PR #126 (the session's `gh pr merge` was blocked by permissions).
- Navbox renamed Link groups (owner). Abbreviation's tooltip is a span (no hydration error).
- Video player not built yet: settings menu (speed, caption track), Tooltips on its buttons and the scrubber's hover time,
  buffering Spinner, ended/replay, captures of Notion's and Loom's players. Open picks: played fill white vs accent;
  full-screen icon; on-media Button as a Button option.
- The sample clip `apps/docs/public/images/sample-video.webm` is a canvas recording (6 s, no personal content).

## Material in the Inspector (2026-10-17, branch `claude/materials-testing-inspector-00a2d4`, merged by PR)

Owner: test the defaults on Examples → Analytics dashboard, then materials, built "into the Inspector as a real
setting". Done: Inspector → **Material** (a bundle, then 14 levers with their switches) on Components and Examples.
Tokens `axes/material.ts`, receivers `styles/src/material.css`, app `src/material.ts`; details and what changed from the
prototype in `docs/research/astra/materials/27-levers/README.md` "Built into Area". The levers page and specimen held no
saved picks (collections `levers` and `materials` empty), so values are the levers page's bundles.
- Checks: tokens 24,270 (new `material.test.ts`), React 477/477 (cohesion test skips material-scoped rules and checks
  they keep the lift), contracts 14/14, typecheck, styles build (parity, token refs).
- Open: per-lever targets and group strengths are fixed per bundle (not in the Inspector); muted text on light gradients
  past 3 (caps.mjs); contrast sweep with materials on; Glass needs a backdrop to read (no wallpaper option yet).
- Then (owner): the Examples tab is **Testing** (`#testing/…`; old `#examples` links and saved tabs map to it). The
  Language illustrations (`src/abstract.tsx`) are now real Area components with placeholder text ("Title", "Option",
  "Button"), one card per setting (properties card, inspector card, menu over a card…), laid out at 320 × 248 and zoomed
  to fit the tile; the `.abs-*` drawing CSS is replaced by a few `.lang-*` layout rules. Checked in the browser pane
  (every setting; no tile overflows); not checked by eye in Electron.

## Spacing pass (2026-10-17, same branch and PR)

Owner: "fix the padding, gaps, etc. overall … research how design systems … ensure alignment, optical sizing, spacing …
be thorough". Record: `docs/research/spacing-2026-10-17/README.md` (research in `external.md`, 16 systems; sweep scripts
in `sweep/`). Review page (Before / After): https://claude.ai/artifact/JtDZ9LNfutFyfdkGUvQzL2.
- Measured all 102 families at type 14 / 32 and 13 / Compact in headless Edge at 1:1 (defects + cross-family metrics,
  1,116 title/action pairs, list label columns). The inset contract holds: no off-centre control at 14.
- Fixed: Tag at Compact (owner's notes): text 13px → 11 in the 14 tag, side 6 → 4 (room above the cap + 1, max 6), label lifted a quarter of cap − x-height so lowercase reads centred; then (owner: "see if there are other small components") a marks sweep (`sweep/marks-check.js`): Citation's pill sides now from its height (5 at 14, was 8); Badge, Tag and Citation share one optical centre (inset.css); then (owner: "go with 10px icons, draw the cuts") 10px cuts for the 8 icons the app puts in marks (`packages/icons/sources/10/`, `--_glyph-cut10`, spec "10px cuts"), Card header badge/marker centring (6px low), Kbd key gap (fractional 0.25ch), Select gap (browser 0.5em), Tag
  icon side/gap (to Badge's), Tag label and remove centring at 13, choice-group description/validation gaps (Field's
  ui-stack), Infobox and framed Description list insets (border counted once). Specs updated. These are Complete families
  (Infobox In review): owner review pending on the page; status not changed.
- Open (on the page): Popover gap 16 > inset 12; Table and framed data views add their frame; Tag picker lg tag corner;
  12-in-10 remove glyph at Compact 13.
- Language illustrations simplified (owner, relayed by the placeholder-copy session: "fix and simplify the ui being used in the language, maybe make it more abstract or small/simple"): per setting two or three components that show it (an action pair, three rows, a field and a button…), the Example copy (Title, Description, Button, Item one, One / Two), shown 1:1 on a 224 reference and zoomed down only in small tiles.
- Checks: React 477/477, contracts 14/14, tokens 24,270, typecheck, styles build. Raw sweep JSON is not in the repo.

## Round 35 / 34: Articles rethink and the Component icon (2026-10-17, branch `claude/wikipedia-link-underline-12add0`, uncommitted)

**Done:** round 38 approved Figure and Reference list; all eight Articles families are Complete. Nothing is in review.
Proposed, not started: a Video player family. Port 4400 and the Electron window belong to another session
(`materials-testing-inspector`); this session's earlier blanket pkills may have closed its app. Verify here with
`desktop-dist` (4410). Round 38 (collection `components38`): Reference list's em dashes back (owner prefers them);
Figure's `ratio` removed (a video will be its own player). Earlier, round 37 (collection `components37`): Reference list markers (one box for bullets and
numbers, 6 to the text) and no em dashes (Inline list dots); Figure's 16:9 tile is an image. Round 36 approved Infobox.
Open: a Video player as its own family (owner asked; proposed, not started).

Earlier, round 36 (collection `components36`, Before = round 35 rebuilt from the page): Figure
(`ratio`, no-caption and video tiles), Infobox (`layout="stacked"`, `action`), Reference list (numbered by default, numbers
flush with the text above; `round-36-variants.md`); generic placeholder copy. Round 35 approved Inline list, Navbox, Table
of contents and Panel. Open: collapsible Infobox sections; rename Navbox.

Earlier, round 35 (collection `components35`; Before = round 34 rebuilt from the page's own data.js and
area.css). Round 34's verdicts are applied: Figure one form; Infobox Wikipedia density with Area's title roles; Inline list
blue-link tile (links standalone in a list); Navbox footer hierarchy; Reference list rebuilt on ChatGPT's Sources
(measured, `docs/research/articles-rethink-2026-10-17/round-35-measurements.md`); TOC label in the default ink; Panel
token rows 8 apart. Each spec's "Round 35" table gives every text style, ink and gap its basis.

Earlier: round 34 (collection `components34`) on https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG,
Before = round 33 (main at df7cfc6): Figure, Infobox, Inline list, Navbox, Reference list, Table of contents, Panel.
Built with `component-review.mjs --round <slugs>` (new flag). Read verdicts with ArtifactData.

- **Round 33 verdicts** (18/18): 12 approved and recorded in `component-status.mjs` (Link with the close underline,
  Citation footnote, Hover card, Abbreviation, Hatnote, and the link-underline peers). Six "rethink": not only
  Wikipedia; Figure: "look at other design systems/products ... simple and consistent and cohesive".
- **Rethink** (surveys in `docs/research/articles-rethink-2026-10-17/`; each spec's "Rethink, 2026-10-17 (round 34)"):
  Figure unframed (`align` start | center, `bordered`); Infobox composed of a header + Description list sections,
  `framed` optional; Inline list `dot` | `rule` | `none`, never bold; Navbox unframed columns of headed link groups,
  no toggle, `divided`; Reference list muted notes with one return-arrow backlink (`return` added to the component
  glyphs), `divided`, hook `data-target`; Table of contents "On this page", `levels`, no collapse.
- **Open for the owner:** rename Navbox ("Link groups")? Description list `stacked` (App Store, Chakra) would reopen
  an approved family; a faint marker track on every TOC row would change Nav marker everywhere; a "Sources" list
  (ChatGPT, Perplexity) for Reference list.
- **Link underline** 0.25em → 0.08em (link.md, "Close underline"), approved in round 33.
- **Component icon** redrawn larger (icons.md, "Component redrawn"; `data-angles="free"`); sheet in
  `docs/research/icon-review/2026-10-17/`.
- Checked: React 477/477, typecheck, icons 10/10, styles build (`build:docs` fails only the known dogfood audit).
  Not synced with main (#123, Examples tab, unrelated): the worktree has uncommitted work.
- Seen, not fixed: Abbreviation's tooltip renders a `div` inside a `p` (React hydration warning in the gallery).

## Wikipedia: links, footnotes and article families (2026-10-17, PR #122)

Owner: Wikipedia's "Systems[13]" ("i like the way the links and small numbers are styled", no hover-only underline,
links in blue, text, gray or other colours); then "build whatever you recommend".
- Link inks: purple, pink, green, red, orange, brown (each hue's readable text ink); Citation `variant="footnote"` ([13]).
- New families, all In review (`REVIEW_COMPONENTS`, batch "Articles"): Reference list, Table of contents, Figure,
  Infobox, Inline list, Abbreviation, Hatnote, Navbox. Specs in `docs/specs/`; tests `packages/react/tests/articles.test.mjs`.
- Area's type has no italic (Geist upright, `font-synthesis: none`): Hatnote is muted instead of italic.
- Checked: sweep text contrast at four Layers settings (0 findings), React 477/477, contracts, typecheck, styles build.
- Open: owner review; Notion's TOC and image caption not measured; no manual TOC section toggle.

## Interaction polish (2026-10-16, PR #120, merged)

Owner: components don't feel polished when clicking and hovering; then "fix the underline on the link component".
Research and every value: `docs/research/interaction-polish-2026-10-16.md`.
- **Presses show.** New `bg-component-pressed` (layers.css: selected fill 3% / 7% toward the ink, bounded by muted
  ink at 4.6:1) and `bg-pressed` (10% / 19%), one step past selected (Notion 5% → 10%, ChatGPT 5% → 12%). About 30
  families repointed or given the press they lacked (solid Button `--_solid-active`, Segmented, Chip, Calendar, Badge,
  Tag, Board, Breadcrumb…). Two presses never showed (specificity): Prompt suggestions, Nav rows with actions.
  PRODUCT_UI rule 3 and DESIGN_SYSTEM "Shared state paint" updated.
- **`user-select: none`** on every control (ChatGPT and Notion: 100%).
- **Link underline** at 0.25em, clear of descenders (link.md); peers and the app's section links too.
- **Components tab** blocked about 350ms; `fit.ts` batches reads and writes: about 175ms. Fits are identical.
- **Checked:** hover and press sweep (the states.mjs copy also reads descendants and pseudo-elements). No text under
  4.5:1 at light 100 + 4, light 90 + 8, dark 8 + 4 or dark 24 + 8 for the changed families. React 468/468, contracts,
  typecheck, styles build.
- **Not done:** owner review of the changed (Complete) families; Color tab's 260ms first layout.
- Another session (`remaining-work-axis`) is changing the Layers axes; this pass avoided `packages/tokens`.

## Icons: balance over 1× crispness (2026-10-16, branch `claude/icon-review-5957f0`, merged)

- Owner: optical balance, size and even spacing outrank 1× pixel crispness (spec "Balance over 1× crispness").
  The 2026-10-14 frames moves (273 sources) are restored to their 13 Oct drawings; qr-code, diamond, gamepad kept.
- Balance pass, rounds 1–4 (spec): wand, eye-off (matched to eye for the toggle), lock / unlock, broadcast, quote,
  scissors, atom; the writing tool ×1.25 wider in pencil, pen, pencil-off and every composite pen; slice, broom, wrench;
  mountain. Measured against Lucide and Phosphor (`docs/research/icon-review/2026-10-16/`: measure.mjs, compare.py,
  bal.mjs, toggle.mjs, grid.mjs). Lint 808, icons tests 10/10.
- dismiss × is 9 (owner-approved; every component's close mark ~10% smaller). Final pass: no new sliver, doubled
  stroke or escape (spec "Final visual pass"). React 466/466, typecheck, build. Not checked: the Electron app by eye.


## Start here (2026-10-17, branch `claude/sample-dashboard`, uncommitted)

- **Examples tab** (owner: "test this with a sample ui dashboard built entirely from this design system, i will start
  with the defaults then move on to materials and other axis of customization"):
  - A sixth Titlebar tab, Examples (`pages/examples.tsx`). Its first example is a product analytics dashboard
    (`content/examples/analytics.tsx`), built from 26 Area families.
  - It renders on the Canvas inside the Canvas settings, so every Inspector setting reaches it.
  - The chart is an SVG in tokens: Area has no Chart (docs/COMPONENTS.md, "Known gaps").
  - Checked in the browser pane (light, dark, no overflow); typecheck, desktop build, playgrounds 0 mismatches.
  - Next: the owner tests the defaults, then the settings, then materials, which need the Material setting built into
    the Inspector (levers from `materials/27-levers`).

## Earlier (2026-10-17, session `remaining-work-axis-d71922`, merged as PR #121)

**Waiting on the owner:**
- Round 32 on the review page (collection `components32`): Hover card's examples rethought (spec "Content").
  Round 31 approved Board and Menu; they are Complete.
- Materials restarted (owner: "yes, start there"): https://claude.ai/artifact/6yuLW5kY176hsCeJf2Abzo shows None,
  Glass, Tactile and Soft on real components with controls and the board; picks in collection `materials`, doc
  `picks`. Reports 19–21 reviewed and Layers × Material recommended in `docs/research/astra/materials/REVIEW.md`;
  values in `22-calibration`, page source in `23-specimen-v2`. Open for the owner: the Glass reading floor (body text
  56/62%, muted 90/73%), engraved glyphs, D10 under Layers. Next: tasks 24–26, then the Material axis (start with
  None + Glass on floating surfaces, per the 21 review).
- Owner then asked for materials as separate levers: https://claude.ai/artifact/BpDuXHDq1vo2Rv5vKdhUB3 (13 levers,
  0–8 each, targets per lever, one light; bundles for None/Glass/Tactile/Soft/Aero/Glow; picks in collection `levers`,
  doc `picks`). Source `docs/research/astra/materials/27-levers/`.
- Then the owner narrowed to eight references: https://claude.ai/artifact/NXTVuD3ajRMbHaJZmaPCXR rebuilds each in CSS
  with its recipe and a lever matrix (`materials/28-recipes/`). Lever changes it found: tone ring, catch-light, wells
  reverse gradients, radial position, content-based transparency floors, a softer Elevation resting shadow.
- Then scope: https://claude.ai/artifact/4GwjuWZeFx9Tj8S31iVEQ7 (`materials/29-scope/`): 16 sources agree; Area's 94
  families placed (10 carry, 32 echo on one part, 11 overlay, 5 chrome, 36 none). The levers now target part groups
  with strengths (primary 1; secondary, badges, fields, selected rows 0.5). Levers page updated with the five recipe
  changes; recipes page's console and folder reworked.

**Done:**
- Layers: contrast is one setting per theme, `layers-light` and `layers-dark` (was `layers`); every ground and step
  kept (owner: "save all the layer picks for the most possible customization"; saved to the Layers page, doc
  `picks`). The app restores a saved `layers` as both. The Layers page (rebuilt from the shipped CSS and model):
  https://claude.ai/artifact/5crS7DCaWEBbAjvTXYpJhn.
- Surface 0 (Borderless): the dark edge is a crisp 1px 20% white line, not a 1px blur (owner: "make it firmer").
- Review diff: renders the Layers extremes with both the old and new attributes and clears them between modes.
- Checks: tokens 24,266, React tests, typecheck. `build:docs` still fails only the known dogfood audit.

## Earlier (2026-10-17, session `project-status-components-16382f`)

**Waiting on the owner:**
- Round 30 approved six; round 31 Board and Menu. The first sweep merged as PR #117.

**Since PR #117 (uncommitted):**
- The hover and pressed sweep (`sweep/states.mjs`; README "Hover and pressed").
- Muted text is also solved on the hovered soft mark, so it is slightly darker on gray pages only.
- In dark, `edge-control-hover` steps to `border`: outline fields showed no hover there.
- Review diff: a "light focused" mode, so actions shown on hover or focus count as changes.

**Done:**
- A sweep of every family at 18 Layers settings (headless Edge against the static build), then fixes. The re-runnable
  sweep and its results are in `docs/research/layers-2026-10-16/sweep/README.md`.
- Text failures went from about 1,000 items in 32 families to 0. What changed:
  - Hued inks (vivid and tonal) follow the light page.
  - Muted is also solved on the selected fill and on the soft mark.
  - Tinted labels lift on light dark grounds.
  - The app marks its grounds: gallery tiles are raised, and there is a new `page` ground for Titlebar and flush Panel.
  - Segmented and Toggle group take the control fill for their track.
  - Code block's marked lines and Box model's insets adjust their inks.
- Light 100 + 4 is unchanged except Code block's highlighted and diff lines, which already failed. Dark 8 + 4 is
  unchanged except Segmented's and Toggle group's tracks (#2c, near the approved #28 groove).
- The review diff now renders at the Layers extremes and compares colours by what paints.

**Open:**
- The Layers picks: every option kept, defaults unchanged (doc `picks`).
- The inset-controls rule (Nav's row − 8, ink-only hover).
- Badge dismiss and Tag remove: a 10px box holding a 12px glyph.
- Chip and Tag press with the hover paint.
- Code's on-colour plate.
- Not swept: hover and pressed states; forced colours; the Electron window by eye.
- `npm run build:docs` fails its dogfood audit on main too (one inline style in `index.html`); the pages still build.

## Earlier start (2026-10-16, session `project-evaluation-97084a`, branch `claude/project-evaluation-97084a`)

**Done:**
- *Component reviews:* every family is Complete; `REVIEW_COMPONENTS` is empty.
  - Rounds 27–29 ran on the old-format review page, https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG (1×/2×,
    Before/After, verdicts in collections `components27`–`29`).
  - The archived docs build runs again, so `apps/docs/scripts/component-review.mjs` works. Build the Before with
    `node apps/docs/scripts/build.mjs` in a worktree of the old commit.
- *Layers, built in:* three axes.
  - `ground-light`: 100 (white) to 90 in 1% steps.
  - `ground-dark`: 0 (black), 8 (Default, #020202), 12 to 24.
  - `layers`: layer contrast, 0 (Flat) to 8, 4 the default.
  - Page, layers, control fills, edges and inks are derived live from those numbers and the Neutral cast
    (`packages/tokens/src/color/layers.ts`).
  - Surfaces point control fills at their own ground (`packages/styles/src/layers.css`; `data-area-ground` for app
    regions). The Inspector shows them under Color.
  - Light 100 + 4 = the old light theme exactly. Dark 8 + 4 brings cards and sidebars closer (#121212 / #0b0b0b; were
    #1d1d1d / #282828).
  - `layers.test.ts` checks every combination in every neutral. Research:
    `docs/research/layers-2026-10-16/README.md`.

**Open:**
- The owner's picks on the Layers page (https://claude.ai/artifact/5crS7DCaWEBbAjvTXYpJhn, db `layers` / `tuning`).
  It still shows the 4-step contrast; the shipped scale is 0–8.
- Whether every inset control takes Nav's rule (the row less 8, ink-only hover): Tree view, Chip, Tag, Badge dismiss,
  field actions (`docs/research/inset-actions-2026-10-16.md`).
- Found, not fixed:
  - Badge dismiss and Tag remove are a 10px box with a 12px glyph at Compact 13.
  - Chip, Tag and others press with the hover paint.
  - Code's on-colour chip still has the plate Badge dropped.
- Not run locally: the consumer check's install step (stalled; CI runs it). Not swept: every family at every Layers
  combination in the app.

## Earlier start (2026-10-15, end of session `icon-work-followup-2fcf1e`; everything merged, PRs #88–#114)

**Waiting on the owner:** eight families In review, all on one page with live specimens, what changed and why:
https://claude.ai/artifact/HwkKUmDzVH4B8eUGpjRwcD (approve in chat; record approvals in
`apps/desktop/src/content/component-status.mjs`, moving each from `REVIEW_COMPONENTS` to `COMPLETE_COMPONENTS`).

| Family | What | Spec |
|---|---|---|
| Copy button (new) | Button that copies; check for 2000 ms (uui, shadcn; ChatGPT 2016 ms), name fixed, said once; `useCopy` / `CopyStatus`. Code block, Token row, the app's copies use it | `copy-button.md` |
| List box (new) | listbox, one Tab stop, list (Menu rows) or grid (the app's icon cells); Icons, Typography (options `<weight>:<role>`), Color (Tile `option`) use it; `grid-keys.ts` gone | `list-box.md` |
| Badge (reopened) | `onColor`: Code's on-colour chip; the Color tab's badges (old 12% ink wash left 34/345 steps under AA) | `badge.md`, `docs/research/badge-on-color-2026-10-15/` |
| Nav (reopened) | `revealActions`: Board's hover / focus reveal on a row | `nav.md` |
| Context menu (reopened) | `itemSelector` + `menu(item)`, `data-context-target`; the app's PinMenu uses it | `context-menu.md` |
| Card (reopened) | pressed (`border-hover`) and `selected` (stroke-selected 2 inside, Surface-0 safe) | `card.md` |
| Titlebar, Section heading (new) | the app's bar and section titles (values unchanged); the app uses them | `app-shell.md` |

Also merged this session, no review needed: Density as one number (`28 / 32 / 36`, research `density-2026-10-14.md`);
More contrast restores Surface 0's frames (`border-width` derived from `frame-width` and `contrast-more`); Hover card
`openOnFocus` (off for the icon cells); `TableCell` / `TableHeaderCell` (`numeric`, `fit`); the Indicator React test
reads the app (suite fully green); the icon 2026-10-10 proposals closed as kept-as-approved.

**State:** PRODUCT_UI.md's open component gaps: none left. React 466/466, tokens 24,254, contracts, typecheck, playgrounds
0, CI on pull requests (#104). Not checked this session: a screen reader; forced colours by eye (List box selection
paints a background); the Electron window by eye (Titlebar's macOS 83 / 13 computed only).

**Next, in order:** (1) the owner's verdicts on the eight; (2) paint `[data-context-target]` (Finder / Notion keep the
right-clicked row marked; a hook today); (3) the app's Tile could take Card's selected rule instead of its own copy.

**Gotchas found:** the hidden preview pane fires no focus events (`document.hasFocus()` false): test keys in headless
Edge with `Emulation.setFocusEmulationEnabled` (scratch scripts were in /private/tmp). The preview server is sometimes
stopped by another session, and a stale server can hold its old port: restart `desktop` and check the port. `npm run
build` can race the preview's watcher (`ENOTEMPTY` in a dist folder): rerun that workspace. A file sync makes
" 2" copies (git refs were moved to `~/Desktop/area/.git-stray-refs-backup-2026-10-14/`; `packages/styles/dist/area
2.css` and some committed ` 2.json` captures remain). `component-review.mjs` needs the archived docs build, which fails
on the removed `ui` axis (`apps/docs/scripts/build.mjs`); review pages were built from the app's demos instead.

## CI (2026-10-15, branch `claude/ci-workflow`)

- Owner: "set up the CI workflow". `.github/workflows/ci.yml` on pull requests and `main` (Ubuntu, Node 24):
  install, build (icon lint included, so `lint:icons` isn't repeated), typecheck, tokens, contracts, icons, React,
  desktop build + playgrounds, consumer install, and a clean-tree check after the build. DEVELOPMENT.md
  "Continuous integration". `package-lock.json` synced (`@area/icons` 0.1.0, MIT) so `npm ci` matches.
- Local timings (M-series): build 242s, typecheck 33s, tokens 16s, the rest under 10s each. Linux was not run
  locally; the first run on the pull request is the first Linux check.

## Astra research folded into main (2026-10-15, branch `claude/fold-astra-research`)

- Owner: Astra (Codex) is no longer available; "fold it into this main repo". `astra/research` merged:
  `docs/research/astra/` (archive; README and INDEX say how to read it). The materials series (01–21) and the
  owner's decisions D1–D16 are in `docs/research/astra/materials/` (REVIEW.md); tasks 22–26 were never run and
  now belong to Claude sessions. Note: Elevation (2026-10-14) already owns every shadow by role, so the Material
  axis sits beside Surface and Elevation.
- Astra's React server-render tests (`astra/react-tests`): 29 files folded into `packages/react/tests`, 19 stale
  assertions updated to current intended markup. They found three real bugs, fixed on `claude/fix-caller-props`:
  Composer dropped `inputProps.className`; Popover and Tooltip with a trigger dropped a caller `id`
  (`AnchoredPopover` / `AnchoredTooltip` now take `id`, as `AnchoredMenu` does). React suite 451, all pass.
- Checks: tokens 24,254, typecheck, contracts 14, React suites as above.

## Gallery UI: one inset, cards, zoom, Fit groups (2026-10-15, branch `claude/gallery-ui-spacing-audit-e5e0d4`)

- Spacing: every region 14 in on all sides (Canvas margin 14, sections 28 apart, tile gap 12); text trimmed to cap /
  baseline. Panel bar title counts a flush seam once (panel.css). No titles over the Canvas or Inspector; the Canvas
  header holds only the view controls (PRODUCT_UI rule 14 rewritten).
- Inspector: settings grouped Color / Size / Shape / Effects; fields `soft`; Pills is a multi-select Custom select
  (new `multiple`). Dropdown windows hug their rows: `--area-menu-min-inline-size` (default 224; the app sets 128).
- Components: All shows one square card per family (Compass-style, title + copy-code button in the foot); a click
  opens the Stage. Zoom is Zoom control's new `stepper` (− Fit +; Fit or exact 50–200%). Fit scales by size group
  (≤48 tall and ≤160 tall at 125%, taller 100%) and lays stretching specimens out at their content's width + 20%
  (src/gallery/fit.ts). Colour cards are unit tiles hugging their text, short OKLCH.
- Not done: gallery tiles for CustomSelect `multiple` and ZoomControl `stepper`; Language tiles are not cards.

## Surface: one number, Borderless keeps an edge (2026-10-14, branch `claude/next-axis-9766b4`)

- Owner: "continue working on the next axis" (the Elevation session had recommended Surface after Motion).
  `axes/surface.ts`: the frame's width, `1` (Default) or `0` (Borderless), `data-area-surface="1"|"0"` (was
  outlined / borderless). New token `shadow-edge`: transparent at 1; at 0 ChatGPT's frameless-menu edge (`0 0 1px`
  black 62%, dark adds inset `0 0 1px` white 20%), listed first in the box-shadow of every surface the setting
  unframes (13 families), so the audit's open items (no edge at Borderless + Elevation 0; floats edgeless in dark)
  are closed. Card's dark-only ring (O2) replaced by it. Surface Select in the Inspector. Research:
  `docs/research/surface-2026-10-14.md`; spec log lines in 13 specs.
- Owner approved ("go with your recs"): review https://claude.ai/artifact/L4TCF2W5zcjvBK7xZmaDBN. The dark edge is
  ChatGPT's and fainter than Card's old ring.
- Checks: build, tokens 24,254, contracts 14, manifest, React 291/292 (known Indicator), cohesion 8 (pins the edge),
  typecheck, playgrounds 0. Not checked: the Electron window by eye, forced colours, a 1× display.
- Then ("go with your recs, then continue working"): the Popover arrow takes the edge as a drop-shadow
  (`shadow-edge-filter`). The Inspector's Canvas section adds the colour settings, Neutral and Accent (Selects,
  "Blue (Default)"), Action and Selection (Segmented), options and defaults read from `AXIS_PRESETS` /
  `DEFAULT_AXES`; Canvas Buttons paint the accent at Action: Accent.
- Audit items closed as not bugs: the Toolbar's 112px spill at type 16 Comfortable only appears with the tile zoom
  forced to 1 (the gallery's fit scales it to 0.70 and it fits); the Stepper's 10px is its documented behaviour
  ("overflows rather than overlaps"), inside its tile.
- Merged (PR #86). Then the audit's last open item: loops stop through a Motion token, `duration-loop` (1, or 0 at
  step 0 and under reduced motion), which multiplies each loop's period (a zero-length animation draws nothing)
  and fades the Skeleton band and the Progress stripe's gaps. The nearest scope decides, so a nested non-zero
  scope runs its loops; the `[data-area-motion="0"] .x` and per-loop reduced-motion rules are gone. Cohesion test
  pins every infinite animation to the factor (a mutation fails it). Checked live: outer 0 stops, nested 210 runs.
  Not captured: a screenshot of the stopped stripe (computed values only). Merged (PR #87).
- Then a Surface 0 sweep (headless Edge, 90 families, light and dark): left only inner seams. Fixed: subtle Code /
  Token and Token row's outline (no fill) draw a required edge via Code's `--_code-border`; the Scroll area and
  Separator demo frames are `stroke-width`. Research note "Sweep after the change".
- Found: `git fetch` fails in the shared repo on two stray refs, `refs/heads/claude/elevation-axis-gallery-e500be 2`
  and `icon-work-ea140f 2` (copies with a " 2" suffix, likely from a file sync). Moved aside 2026-10-14 (see Start here, Gotchas).
- Merged (PR #89). Verified against a static build (port 4410; 4400 was another session's server): Surface 0 sweep
  clean in light and dark, forced colours lose no frame, 1× / 2× sheets in `docs/research/captures/surface-2026-10-14/`.
  Open (owner): the dark soft edge is faint at 1× at Elevation 0.
- Merged (PR #91). Language tab: the default preset tile said "Default" twice ("1 (Default)" plus a Default
  value) for every number setting; the value now shows only where the label lacks it, and the defaults-only view
  drops the suffix. Radius's registry labels now read "0 (Sharp)" / "8 (Default)", as the Inspector's and the other
  number settings' do. Owner did not take the firmer dark edge; left as is.
- Merged (PR #92). Inspector: Contrast (System / Standard / More, a Select: "Standard" clips in a segment), writing
  `data-area-contrast` on the Canvas only (System writes none, so the OS decides). Checked: More strengthens the
  Input edge to #838383. Note: in the hidden browser pane CSS transitions never advance (currentTime 0), so a value
  read after a change can look unchanged; read with `transition: none` or in headless Edge.
- Merged (PR #93). Color tab (PRODUCT_UI rule 14): its Inspector offers Neutral, which tints the neutral ramp.
  The Neutral setting maps `--area-neutral-*` onto Cool / Warm step for step (checked equal), so with Neutral
  set, the neutral ramp's tiles, list rows, contrast filter and Inspector describe that ramp's step (a "Paints"
  row says so); the Inspector's Hex used to read the document root and disagree with the swatch.
- Merged (PR #94). Contrast sweep of the settings added since the audit (headless Edge, 90 families × 7: default,
  Contrast More light, More dark + Surface 0 + Elevation 0, purple accent roles light and dark, Cool dark, Warm
  12 Compact; WCAG 4.5 / 3 large, disabled skipped): the only failure was on-color Code on the accent solid
  (4.06-4.37:1 on 8 of 11 accents); its plate is now 8% of the ink's opposite (5.30:1 and up). No console errors.
  Headless Edge degrades after many reloads; run long sweeps in fresh processes per combination.
- Merged (PR #97). Boundary sweep under Contrast More (90 families, light and dark; CONTRAST.md's 3:1 target):
  soft fields (Input, Number, OTP, Select, Custom select, Date picker, Tag picker, Textarea, Input group) had no edge
  (fill 1.07:1) → `input-edge-soft`; Composer's frame stayed the card edge (1.16 / 1.33:1) → `composer-edge`. Both
  3.79:1 light, 5.49:1 dark at More, unchanged at standard. Left as by design: ghost fields, Segmented items (the track
  carries it), Command palette's search input, gradient slider tracks.

## All-axis audit (2026-10-14, branch `claude/elevation-axis-gallery-e500be`)

- Owner: "do an all axis check ... visual errors, inconsistencies, discrepancies, or bugs". Method: axis independence
  in the app (every token one setting moves is its own or a documented derivation), painted colours (accent reaches
  action / selection only when they are accent), a headless-Edge sweep of all 90 families × 9 combinations (default,
  dark, 12 / compact / sharp / flat / motion 0, 16 / comfortable / pill / elevation 8, the app's 13 compact dark,
  warm + purple accent dark, borderless flat, borderless dark, no pills) for clipped text, overflow, control heights,
  text contrast (1px canvas sampling), motion left at 0 and surfaces with no edge; a static code audit; forced colours
  emulated. Scripts were scratch only (not committed).
- Fixed: Switch, Checkbox and Radio now follow the type size. Their size classes set fixed 16 / 20 / 24 marks and
  overrode the 2026-10-12 type-following rule, so they never changed; check and dash drawings are now 1:1 and centred.
  Box model values took `info-solid` (4.35:1 light, 3.16:1 dark) → `fg-info`. Forced colours: frames come back at 1px
  under Borderless; the floating Toolbar gets an outline. `restoreCanvas` keeps only values its controls list (an old
  `minimal` elevation left the Select blank). Citation hover-card demo was a `<div>` in a `<p>`; Breadcrumb ellipsis keys
  collided on equal hrefs. Badge group `visibleCount="auto"` looped ("Maximum update depth") at type 12 / Compact: hidden
  badges measured 1.5px narrower inside the popover; measuring now unsets the popover's styles. ScrollToLatest and the Card carousel read the nearest motion scope. `@property` duration
  fallbacks follow the default step. Language illustrations draw control edges at `stroke-width`. Stale docs, specs and
  comments (old presets, Notion's 0 20 24 lift, axis counts, border-float #f3).
- Open (owner): Borderless + elevation 0 leaves Cards, Panels and every floating surface with no edge in light (77 in
  the sweep); in dark, floating surfaces at Borderless keep no edge (Card has a dark-only ring, floats don't). At type 16
  Comfortable the Toolbar's Segmented overflows its bar (112px) and a horizontal Stepper step overflows by 10. CSS loop
  stops are `[data-area-motion="0"] .x` descendants, so a nested non-zero scope inside a 0 scope still stops loops.
  No Surface control in the Inspector.

## Motion: one number (2026-10-14, branch `claude/elevation-axis-gallery-e500be`)

- Owner: "go with motion, same one-number approach as elevation", and labels "(Default)" / "(Flat)", not "· Default".
  `axes/motion.ts`: the Menu's open in ms (`duration-base`), 0 (None) to 300 in steps of 30; fast /
  base / moderate / slow = 2/3, 1, 4/3, 5/3 of it (150 = old Subtle exactly, 240 = old Expressive within 10ms, 300
  puts slow at Primer's 500 ceiling). Default 210 (owner, after review page
  https://claude.ai/artifact/H1ygA6Xz18xQfJYp6BZ7RM: matches ChatGPT's popover 220, Figma's dropdown 250), so every
  transition is 40% longer than before (140 / 210 / 280 / 350). Loops (Skeleton 3s, Progress 1.8s, Indicator and
  Message 1s) now run fixed measured periods instead of token multiples, which would have drifted. `data-area-motion="none"` → `"0"` in CSS, ScrollToLatest, specs; reduced
  motion resolves to step 0 (`MOTION_NONE`). Motion select in the Inspector's Canvas section. Radius, Elevation and
  Motion labels now read "0 (Sharp)", "8 (Default)", "0 (Flat)", "3 (Default)", "0 (None)", "210 (Default)".
  Docs: THEMING.md, MOTION.md token table.
- Checks: build, npm test (24,254), contracts 14, React 291/292 (known Indicator docs-dist), typecheck (all);
  preview: thumb and tokens at 0 / 150 / 240 / 300, Spinner stops at 0, Language tab lists 11 steps. Not checked:
  the Electron window by eye, dark mode, a menu opening at each step by eye.

## Icons: counterpart map completed, coverage re-measured (2026-10-14, branch `claude/icon-work-ea140f`, PR)

- Owner: "continue the icon work". Coverage by use, re-measured against Lucide 1.57 / Phosphor / Fluent / Hugeicons:
  product UI coverage is complete; the 15 concepts all four draw that Area lacks have no product surface (backpack,
  pill, tent …), and the rest are the audit's excluded classes (vehicles, food, animals, medical, sport). No new
  drawings; a further round needs a use (production-gaps README item 8).
- Found instead: 211 icons (everything drawn after the 2026-10-02 audit) had no `area-map.json` entry, so migration
  search missed them (Lucide `toggle-left`, `user-x`, `message-square-off`). All mapped (723 names, checked to exist;
  spec "Keywords and names", "Map completed"): names Lucide 711 → 747, Fluent 559 → 644, Phosphor 530 → 585 of 808.
  Fixed three old entries (arrow-right-to-line, sort-ascending / -descending's Fluent) and signal-low / -medium's
  Fluent citations (`cellular_data_N` counts down). `keywords.json` rebuilt; crown "premium", utensils "knife" kept.
- Checks: `npm run build`, typecheck, icons tests 10/10; app Icons tab: `toggle-left` finds Toggle Off.
- Then the optical audit's outliers: qr-code (+15% size, +36% density), diamond (−15%), gamepad (+8%) redrawn as
  candidates (`docs/research/icon-review/2026-10-14/`, not in `sources/`), plus a question on the 295 icons with long
  whole-pixel strokes (soft at 1×). **Waiting on the owner:** review page https://claude.ai/artifact/MZqhevHfrGVHhDANQLaKcA,
  verdicts in its `verdicts` collection (ArtifactData list). On approval: copy the candidate over the source, drop
  qr-code's `data-gap="aligned"` rule note, regenerate, record (spec, batches.json stays approved only after the owner).
- Owner's verdicts (round 1): qr-code, diamond, gamepad approved → in `sources/`; "fix the frames" → 242 icons moved
  onto half pixels for 1× (spec "Optical outliers and 1× frames"), owner-approved (both batches, no flags). Rounds 3 (31 icons) and 4 (18 half-unit redraws) owner-approved;
  centred lines stay symmetric (owner: "leave"). 37 icons stay soft at 1× by construction.
- Fixed: `generate.mjs --only … --emit` stopped on the `rtl.json` check; `2026-10-07/look.mjs` still calls the removed
  docs generator (README there has the workaround).

## Elevation setting (2026-10-14, branch `claude/component-display-ui-research-11dc77`, PR)

- Owner: "add elevation as an option", then "toned down ... a naming convention similar to the existing axis ...
  2px scale for corner radius, 1px scale for typeface ... look into each component". Axis `elevation`
  (`packages/tokens/src/axes/elevation.ts`): one number, 0 (Flat) to 8, default 3 = the Menu's shadow in %. Five
  roles components name (`shadow-control`, `-resting`, `-tooltip`, `-float`, `-modal`); geometry fixed per role
  (Fluent tiers 2/4/8/16/28), key = step × weight %, ambient half, dark doubled; anchors 3 Notion chip, 5 Notion
  popover, 8 ChatGPT menu. Every role two layers; step 0 transparent. Dialog, Drawer, Command palette are modal;
  Scroll to latest now floats. Surface axis is stroke only (Outlined / Borderless). Per-component audit and research:
  `docs/research/elevation-2026-10-14.md`; rule: DESIGN_SYSTEM.md "Elevation". App: Elevation select (0–8) in the
  Inspector and on the Language tab. Review page: https://claude.ai/artifact/43C4ijRqFNdwoXmmKTBVcb.
- Composer takes the resting role (owner, "go with your recs"). Not built: a drag role; an automatic step under prefers-contrast.
- Checks: npm test (24,254), contracts 14, cohesion 8, React suites (Indicator's known docs-dist failure only; a
  run raced the preview watcher's package rebuild, so stop the preview before the full sequence), desktop
  typecheck and build. Not run: build:docs / audit.

## Minimal elevation (2026-10-13, branch `claude/component-display-ui-research-11dc77`, PR)

- Owner: "an extremely subtle, very minimal shadow system ... i barely want to see any shadows". Captures
  (ChatGPT, Notion light and dark, Cursor's bundle) and the decision: `docs/research/elevation-2026-10-13.md`;
  rule: DESIGN_SYSTEM.md "Elevation". Outlined (default): `shadow-card` none (Card, Panel, Board card),
  `shadow-float` Notion's small chip (0 8 12 / 0 2 6 at 2.7%; dark one 8% layer), Tooltip no drop shadow,
  floating Toolbar on the shared lift with a real edge, `border-float` light 75 → 100. Raised / Elevated keep the
  old recipes. Review: https://claude.ai/artifact/7mmvZzP8CZCG8gpUxZR8fv (Before / After, light and dark).
- Checks: npm test (24,254), contracts 14, cohesion 8 (now pins the minimal default), React suites (Indicator's
  known docs-dist failure only). Not run: build:docs / audit.

## Component Stage (2026-10-12, branch `claude/component-display-ui-research-11dc77`, PR)

- Owner: research how component pages and playgrounds show a component, then "go with your recommendations".
  Research and decisions: `docs/research/component-stage-2026-10-12.md`. The grid stays the overview; a family
  opens as a Stage (`src/stage.tsx`): the tile on it at real size, code attached, the family's tiles in their
  groups below (small groups share a row), then Props, Anatomy and States from the manifest. Properties in the
  Inspector for Accordion, Badge, Button, Checkbox, Chip, Count, Input, Spinner, Switch and Tag
  (`src/content/playgrounds.tsx`, generated from `manifest.ts`); `npm run check:playgrounds -w @area/desktop`
  checks every mapped tile against its demo (0 mismatches). Double-click, ⌘↓ or Open to open; Escape,
  ⌘↑, ⌘[ or All to go back with the tile revealed. `#components/<family>/<tile>`.
- Demo source for the code is main's `scripts/snippets.mjs` (`virtual:demo-snippets`); this branch fixed its
  first-line indent. Merged main on 2026-10-13 (the Stage's Inspector takes main's Copy code / Copy import and facts).
- Tiles (owner, 2026-10-13: "corner radius sharper, the text label larger, the margin/padding can be smaller"):
  corner 20 → 12, inset 16 → 12, label text-xs (11 at the app's 13) → text-sm (13), so component and colour
  tiles share one label size.
- Checks: desktop typecheck and build; browser preview at 1440 (light, dark, compact; Button, Badge, Menu, Confirm
  dialog; Properties, Escape / ⌘↓ / ⌘↑, reveal, width handle). Not verified: the Electron window, docs build.

## Icons: last three approved, MIT licence, no Figma library (2026-10-14, branch `claude/icon-work-status-d12c1f`)

- Owner approved grip, padding-side and sides as drawn (batch 4): 808 of 808 approved, `@area/icons/review` is empty
  (generator writes `export {}`). Owner chose MIT for Area's drawings: `packages/icons/LICENSE` (copyright Ethan Wong),
  `"license": "MIT"`, shipped in `files`. Owner dropped the Figma library and a separate catalogue: the app's Icons tab
  is the catalogue. Spec "Versions, deprecation and credits"; production-gaps README items 1, 6, 7.
- Checks: `npm run build`, icons tests 10/10, typecheck (all), consumer test; app Icons tab shows padding-side Approved.
- Integrations: File upload demos pass file-type icons through `icon` (spec feedback log); Search field already used
  dismiss-circle (spec table row fixed). Not adopted: calendar-range in Date range picker, tag-plus in Tag picker's
  create row, chevron panel toggles (reasons in the production-gaps README).
- Left: coverage by use, deleting the docs site's Fluent copy with the site, pixel nits
  (kanban, form, heavy qr-code / calculator / gamepad).

## Icons: 12px cuts (2026-10-13, branch `claude/icon-work-2974ee`, PR)

- PR #79 (pipeline into `packages/icons`) had merged into the already-merged `claude/icon-work-status-38f2b6`, not
  `main`; this branch merges it, so it reaches `main` with this branch.
- Production gap 5: 9 cuts in `packages/icons/sources/12/` (chevron-down, check, add, info, open, link, bell, arrow-up,
  globe = Fluent's), chosen by measuring every 12px icon slot in the gallery. Fluent's 12 grid, lines on half pixels;
  add / arrow-up / info / link sit 0.5 off centre so their centre line stays one pixel. Generator: `size === 12` draws
  the cut (`sw12`), turns follow, `cuts: [12]` in meta, `svg/12`. Glyph: both drawings, base.css shows the cut where
  the xs slot is 12 (new token `--area-type-icon-xs-cut`, override `--_glyph-cut`; Panel md sets 0). Spec "12px cuts";
  sheet in `docs/research/icon-review/2026-10-13/`. Owner approved the cuts ("go with your recommendations");
  `@area/icons` at size 12 is slot-aware like Glyph (`cutOpacity`, `sw`), and Badge / Tag demos pass `size={12}`.
- Checks: icons 9, React 274/275 (known docs-dist), tokens 24,254, contracts 14, manifest, typecheck; app preview
  (Link mark at type 13 / 16, Icons grid at 12). Not checked: forced colours, a 1× external display.
- Then production gap 9 for the app: demos import `@area/icons` names (78 pass-throughs, nothing renders differently),
  Copy / SVG export in `apps/desktop/src/copy.tsx`, the docs-only Iconography demos in `content/registry-docs.tsx`
  (the docs render reads it); the app bundle has no Fluent ink (4.66 → 2.91 MB). Spec "Fluent map retired from the app".
- Then gap 6 minus the licence: `@area/icons` 0.1.0, `CHANGELOG.md`, semver / deprecation policy (README), credits
  (`data-source` → meta `source`, `packages/icons/THIRD_PARTY_NOTICES.md`: Fluent's globe in globe, globe-off). Open: the
  licence for Area's own drawings (owner).
- Found: `npm run build:docs` fails on `main` since PR #75 (`build.mjs` reads the removed `ui` axis); not fixed (archived).
## Compass review → Password field, OTP field, Time field, Stepper, Spinner value (2026-10-13, branch `claude/design-compass-components-cfd9eb`, PR)

- Owner reviewed compass.designcompass.org ("anything worth using/building?"). Gallery tile Copy/Reset and the app at
  type 13 / Compact / radius 10 were handed to the **gallery** session: type 13 / Compact is on main (PR 75); Copy/Reset
  (`apps/desktop/src/actions.tsx`) and radius 10 sit uncommitted in its worktree (`icon-hover-card-button-variant-c2d0bf`)
  as of this merge. Research: `docs/research/compass-components-2026-10-13/`.
- All Complete after review rounds 24-26 (`components24`-`26` on https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG);
  nothing in review:
  - **Password field**: Input + an eye / closed-eye InputAction ("Show / Hide password", in the Tab order, caret kept),
    hidden again on submit. Input's "Password" tile now renders it.
  - **OTP field**: Input-shell slots (8 apart, groups, mask, alphanumeric) over one transparent real input: autofill,
    paste cleaned of spaces and dashes, a caret before a character selects its slot.
  - **Time field**: spin-button segments in Input's shell (React Aria keys), the editing segment on `selection-surface`
    with the field's ink, plates hanging 2 so digits sit at Input's inset and read "9:30 AM"; `step` adds ChatGPT's
    list of times (Menu check rows, centred on the value); chevron `tabindex=-1`, Alt+Down opens (Combobox).
  - **Stepper**: `ol`, `aria-current="step"`, Timeline's geometry (24 column, text 36 in, 400, its divider line 4 short
    of markers); upcoming Checkbox ring, current the Selection fill, done a Selection ring + check.
  - **Spinner `value`** (was the Progress circle family, owner: "is this not the same as spinner?"): the ring stopped at
    a value, progressbar or meter (Cursor's context and review rings), linear value motion (MOTION.md progress).
    Open: Progress's bar still eases out on value change.
- Glyphs `eye`, `eye-off`, `clock` added to the component set (`gen-pilot-icons.mjs` PACKAGE_GLYPHS). Captures:
  ChatGPT's schedule time list and Figma's sign-in (redacted), Mantine, Area 1:1 light and dark via headless Edge.
- Checks: build, typecheck, npm test (24,251), React 291/291, contracts, build:docs, diff check. Not verified: the
  Electron window, forced colours, screen readers, Time field on touch keyboards, SMS autofill.

## Preview frame (2026-10-13, branch `claude/component-work-1c5100`, PR)

- Owner: "continue the component work" → Preview frame, the inspector plan's last part (PRODUCT_UI gap "an Inspector
  preview well"). Approved in round 22, then the owner: "share the same visual as the component container, with a
  white background and light stroke?" → default ground `bg-surface` in `border-card` (the tile's); `ground="subtle"`
  keeps the grey well; checker and colour keep the swatch ring. Round 23 (`components23`): approved → Complete;
  nothing in review. `PreviewFrame` (`aspect` square | landscape | wide, `ground` subtle | checker, `color`
  over the checker, `label` → role img): `bg-subtle`, `radius-container`, swatch ring inside, 12 inset, content
  contained and only scaled down, media corners nested (4). 6 tiles, docs entry, tests (3). Spec
  `docs/specs/preview-frame.md`; Figma Assets captured read-only (tile rest / hover, folder row: its well renders
  radius 5, inset 6; drawn at 2× and scaled 0.5) plus Area light / dark in `docs/research/captures/preview-frame/`.
- The app's icon and colour Inspectors now use it (`studio-icon-preview` / `studio-color-preview` removed).
- Fixed in passing: the app never served `/images/` (Electron loads `file://`; the preview server fell back to the
  page), so Avatar, Chip, Popover and Asset row photos were broken in the app. `renderer.mjs` copies
  `apps/docs/public/images` into `dist/images`; demos use relative `images/…` paths.
- Review round 22 (`components22`) published to https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG (6 new, 0 changed;
  Before = main at 0b8dafc). Checks: build, typecheck, npm test (24,251), React 272/274 (the 2 known docs-dist
  failures), contracts 14, build:docs + audit, diff check. Not verified: forced colours, Electron window (browser
  preview and headless Edge only).

## Consistency and cohesion pass (2026-10-12, branch `claude/component-consistency-pass-7bd512`, uncommitted)

- Owner: "a consistency and cohesion pass on all the components ... stroke values and how they are used". Report:
  `docs/research/consistency-audit-2026-10-12.md` (every declaration of 69 stylesheets catalogued; 18 findings, 5 open
  questions O1–O5 for the owner). New rule, DESIGN_SYSTEM.md "Strokes": `stroke-width` for required lines (controls,
  state, swatch rings, cutouts, joined seams, `border-divider` rules, frames with no shadow), `border-width` for frames of
  shadowed surfaces, their seams and filled shapes; guarded by two new tests in `cohesion.test.mjs`. 21 stylesheets.
- Visible changes, reopened (REVIEW_COMPONENTS): Badge modern edge `edge-selected`, Board card actions `border-float`
  frame, Chip swatch takes the swatch ring, Select picker `border-float` (dark), Tree view check `edge-control-hover`.
  Everything else paints the same at default (Elevated / increased contrast differ). Review round 21 (`components21`)
  published to https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG; Before = be98603's gallery.
- Checks: build, build:docs, npm test (24,251), React 271, contracts 14, typecheck, contrast report.
- Owner then: "go with your recommendations" (O1–O5 done: nested pill controls ring at 0; Card keeps a dark edge under
  Elevated via an `stroke-width − border-width` outline; Empty state md title `title-xs`; Meter 500 named in the weight
  rule; new roles `bg-mark(-hover)`, `border-card`, `fg-quiet`, `edge-control-strong`). Board: hover 6% (Notion measured
  read-only: hovered card = its column's tint), add row 6 / 9%, column corner concentric (20), actions plate 4. Badge
  approved in round 21 → Complete; Empty state reopened. Round 21 republished (same collection, Badge's verdict kept).
- Round 21: owner approved all seven (Badge, Board, Chip, Description list, Empty state, Select, Tree view), open
  questions on the recommendations (Board, Description list: keep as built). Nothing in review.

## Description list show more; PR (2026-10-12, same branch)

- Owner: "use Design-system evidence: build it from Ant Design, Polaris, Primer and similar collapse patterns ... then open
  a pr and merge it". Survey `docs/research/show-more-survey.md`. `DescriptionList` takes `visibleCount`, `expanded` /
  `defaultExpanded` / `onExpandedChange`, `moreLabel` / `lessLabel`: hidden rows keep `hidden`; a "Show {n} more" /
  "Show less" button after the `dl` (`__more`, `__more-label`) with `aria-expanded` / `aria-controls`, a rotating 16
  chevron in the term's icon slot, muted 400, underline on hover. Gallery tile "Behavior / show more" (hydrated:
  `switch-client.tsx` now also loads description-list and inspector demos). Description list is In review.
- The gallery's prod bundle can be cached by the browser after a rebuild: load it under a fresh name to check hydration.
  Pre-existing: Date range picker demos mismatch on hydration (their date text), and React regenerates them.

## Rounds 18 → 20: palette outline (2026-10-12, same branch)

- Round 18 rethink with an iOS colour-grid screenshot ("maybe just an outline that goes around the swatch") → selected =
  white outline straddling the cell, radius-min, cell raised, a fixed black 15% line inside; round 19 "is the stroke
  thickness correct?" → pixel scan of the owner's screenshot: ring 3.5 of a 35 cell (10%), ~2.5 out / 1 in → Area 2px
  (1 out, 1 in). Round 20: approved. Nothing is in review (`REVIEW_COMPONENTS` empty).
- Description list "show more": Dev Mode's List view is unreachable under its dialog; Notion shows "N more properties"
  only for databases with hide-when-empty properties (the owner's "tasks" pages show all), and setting that up changes
  the owner's data. Waiting on the owner for a fixture or a go-ahead on design-system evidence.
- All of today's work (Box model rounds, Code block sm, Token row, Asset row, swatch ring, colour picker and palette
  states, the Dev Mode recipe, EXIF strip) is uncommitted on this branch.

## Round 17 → 18: palette states (2026-10-12, same branch)

- Round 17: Color picker approved (COMPLETE). Color swatch picker rethink (palette: "looks odd, can you look at other
  real examples and how they do the hover/selected state") → survey `docs/research/swatch-palette-survey.md` → palette
  hover `inset 2px bg-surface + 1px swatch ring`, selected `inset 2px fg-selection + 2px surface + 1px swatch ring`;
  no outer edge, z-index raise or radius. Round 18 published (1 changed tile).
- Also: the review page's `.wrap select` chrome rule leaked into Select specimens (overlapping chevron); now
  `:not(.canvas *)`. The dev server stalled once on restart; `apps/docs/dist` served with `python3 -m http.server` works.
- Open: a selected corner cell's ring is clipped by the palette's rounded corner; hover on dark cells in dark mode is faint.

## Round 16 → 17: Color picker thumb edge (2026-10-12, same branch)

- Round 16 (`components16`): Asset row, Code, Color field, Color swatch, Panel, Property list approved (COMPLETE); Color
  swatch picker approved, then reopened for the palette change below. Color picker changes: "the slider circle
  transparency on the outer stroke is kinda odd? ... is the color selected state correct/consistent? what are the selected
  states for things like that and inputs when typing" → thumbs: outer edge opaque `border-subtle` (was black 20%, which
  changed colour where the 16 thumb meets the 16 track), inner edge the swatch ring; the palette's selected cell the same.
  States answered in color-picker.md "States compared" (selection = neutral `fg-selection` ring; focus and typing =
  `focus-color`; no change).
- Round 17 (`components17`) published: Color picker 13 changed, Color swatch picker 1 (layout-palette).

## Round 15 → 16: swatch ring (2026-10-12, same branch)

- Round 15 (`components15`): Token row approved (COMPLETE). Asset row changes: "should the image be full container?
  should there be a light stroke too?" → images `cover` the 40 well (icons stay centred), a 1px ring over the well.
- Owner: "yes apply the swatch fix" → `--area-token-swatch-ring` (tokens emit/base.ts) is
  `light-dark(rgb(0 0 0 / 0.1), rgb(255 255 255 / 0.1))`, drawn over the colour: Code's swatch (its inset shadow),
  ColorSwatch (root `box-shadow`, inherited by the colour layer; layers now fill the shape, `--_edge: 0`), Asset row's
  preview (`::after`). Token tests (24,251) pass.
- The ring changes swatch tiles in 7 approved families; reopened: code, color-swatch, color-field, color-picker,
  color-swatch-picker, panel (also shows the Dev Mode recipe, new), property-list. Each spec has a "swatch ring" review note.
- Round 16 (`components16`) published; Before = main 9e613c1's gallery + round 15's Asset row, styled by round 15's CSS:
  29 changed (exactly the swatch tiles and Asset row), 1 new, 28 unchanged.

## Round 14 → 15 (2026-10-12, same branch)

- Round 14 (`components14`): both rethinks. Token row: "1 cohesive backplate, just styled like the existing token
  component? ... outline only as a style is acceptable" → the row carries Code's token classes (`area-code
  area-code--swatch area-token-row`), widened, value at the end; `outline` boolean. Asset row: "look up other asset rows,
  not just figma" → survey `docs/research/asset-row-survey.md` (Penpot, Material 3, shadcn, Untitled UI, Fluent,
  Polaris, Carbon, Atlassian, Zeplin; source at pinned commits) → 40 preview inset 8 in a 56 row, 12 gap, name strong,
  action visible.
- Owner asked why the swatch stroke shows only at corners: the edge is `bg-component` (#f7), merging with the light
  ground on straight edges; corners antialias edge and fill on one curve, leaving grey fringe. Proposed (not applied,
  needs the owner): a translucent ring over the colour, as Figma's, for Code's swatch and ColorSwatch.
- Round 15 (`components15`) published; Before = round 14 (from the live page's data.js and area.css).

## Dev Mode inspector recipe; EXIF (2026-10-12, same branch)

- "Link row" not built: Dev Mode's header rows are a muted 16 icon + text/Link, which Link (standalone, muted) already
  covers. Instead the plan's last step: Panel tile "Recipe / Dev Mode inspector" (`demos/inspector.tsx`,
  `GalleryPanelDevMode`): header rows, Box model, Code block sm, copyable Token rows, an Asset row with download, in a
  280 Panel sm. Panel is Complete, so it isn't on the review page (screenshots sent to the owner instead).
- `chip-filter.png` carries a C2PA "made by OpenAI gpt-image" credential (left in).
- The session scratchpad was cleared mid-session; review builds are regenerated from `component-review.mjs` when needed.

## Round 13 → 14: Token row rethink, Asset row (2026-10-12, same branch)

- Round 13 (`components13`): Box model approved (COMPLETE). Token row rethink: "looks long, how does this fit in to the
  existing token component?" → rebuilt on Code's token (hugs the name, its own swatch), value muted at the end of a 32
  row; no box, swatch or icon slot of its own. Demos use Area palette tokens (the docs audit rejects literal hex).
- Asset row (new, in review): `AssetRow` (`preview` URL or element, `previewAlt`, `name`, `meta`, `actions`): a 48 well
  (`bg-subtle`, `radius-small`) in a 56 row, text 16 after it, 12/16 name and muted meta. File upload item was not a fit
  (an upload card with progress). 5 tiles, docs entry, tests (2).
- Round 14 (`components14`) published: Token row (4 changed, 1 new) and Asset row (5 new), Before = round 13.
- Next: Link row from the layer-header capture (16 icon + 8 + text, rows 16 apart); Description list "show more" needs
  Dev Mode's List view (not reachable under the dialog).

## Token row; review rounds 12 → 13 (2026-10-12, same branch)

- Round 12 (`components12`): Code block approved (back in COMPLETE). Box model needs changes: "no dashed lines, the outer
  container can be its own unique radius, that matches whatever component family it should be. but the inner radius
  should be round. maybe" → solid `border-subtle` margin stroke at `radius-container` (12); inner corners kept 12 / 8 / 6;
  content stroke in the tone's border.
- Figma Dev Mode measured with the automation window in front (the copy's pages render only once visible; Component
  Overview page, a "Section Header" instance; Dev Mode behind its dialog, then "Back to Design Mode"). Captures in
  `docs/research/captures/inspector-rows/` (6, redacted): token row, colors group, asset row, assets panel, layer header,
  Ready-for-development list row. Asset rows: 56 tall, a flush 56 grey preview square, details 16 in; layer header rows:
  16 icon + 8 + text, 16 apart (Link row basis). The List / Code toggle isn't reachable under the dialog ("show more").
- Token row (in review): `TokenRow` (`name`, `value`, `swatch` → ColorSwatch sm, `icon`, `copyable` / `copyText`),
  `token-row.css` (control-xs ringed row, `border-divider`, `radius-small`, 12/16), 6 tiles, docs entry, tests (2).
- Round 13 (`components13`) published, same link: Box model (4 changed) and Token row (6 new), Before = round 12.
- Next: Asset row (with a Preview frame as its media) from the asset captures; Link row from the layer header.

## Review round 11 → 12 (2026-10-12, same branch)

- Round 11 (`components11`): both rethinks. Box model: "background can still be gray ... strokes at every container
  level just the colors can be different ... i do like the margin in a box with lines ... corner radius rounder and the
  layer shapes bigger". Applied: margin `bg-subtle` inside dashed `border-hover`; inset 1px strokes per level
  (border `edge-control`, padding the tone's strong border, content `border-subtle`); rings `control-md` 32; corners
  16 / 12 / 8 / 6. Code block sm: "inset corner radius for the copy button is not correct" → corner = copy radius +
  inset + border (6 + 3 + 1 = 10, compact 9), header copy at the same inset (header 35).
- Round 12 (`components12`) published, same link; Before = the round-11 page (a fake dist in the scratchpad built from
  its data.js and area.css): 6 changed (4 Box model, 2 Code block sm), 11 unchanged.
- The browser pane was hidden, so visuals were checked as headless Edge screenshots (light and dark at 2×).
- Chrome: the automation window (tab "Foundation Doc Assets (Copy) – Figma") stays `hidden` even with Chrome in
  front; it is a separate window. Figma Dev Mode work waits for that window to be brought forward.

## Code block size sm (2026-10-12, branch `claude/component-work-afb752`)

- Owner: "continue the component work". No verdicts in `components11` yet. Chrome's window was hidden
  (`visibilityState` hidden), so Figma Dev Mode's preview / properties sections couldn't be measured; the part with
  captures in hand went first: Code block `size` sm (the inspector's code well; Dev Mode's code from the Box model
  captures): 12/18 mono (compact 12/16), 8 insets (6), gutter 28 with numbers 4 in (24), header 2 + Button sm + 2,
  copy 3 from top and end. md is byte-identical (review diff: 11 unchanged, 2 new). Root-level `--_code-*`
  properties now carry every metric; `.area-code-block--sm` overrides them. Back In review (removed from COMPLETE).
- Review page republished (same link, still `components11`): Box model keeps its round-10 Before (spliced from the
  live page's data.js and area-before.css), Code block's Before is main at 9e613c1.
- Open: md's floating copy uses a literal 12 inset, so in compact it sits 4px low against line 1 (8 inset); left as
  is (approved family). Next inspector parts need Chrome in front: Preview frame + Description list "show more"
  (Figma's well rgb(245,245,245) radius 5), Link / Asset row, Token row; then the inspector rebuild.

## Icons: pipeline moved to packages/icons (2026-10-12, branch `claude/icon-pipeline-package`, on top of PR #78)

- Migration step 2 done (see "Migration" below; spec "Pipeline moved to packages/icons"). npm scripts keep their names;
  new `icons:refs`, `icons:keywords`. The generator now checks categories (was in the docs build). The reference cache
  is `packages/icons/.cache/refs` (gitignored); move or refetch it in other worktrees.
- Generated drawings byte-identical (only header comments changed). Checks: full lint + generate, `npm test -w
  @area/icons` (8), typecheck (all), consumer test, tools smoke-tested (find, geometry, generate --only, keywords);
  app checked in the preview (Icons tab 808 icons, Empty state demo).
- Pre-existing, not fixed: `npm run build -w @area/docs` fails on main since 00770d8 (the docs inspector still asks for
  the removed `ui` axis in several places); the site is archived and due for deletion (step 4).

## Icons: accessible name, right-to-left, keywords (2026-10-12, branch `claude/icon-work-status-38f2b6`)

- Owner: "continue working with your recs" → production gaps 3 and 4. Reviews were clear first (all 410 `reviews7`
  rows decided; 805 of 808 approved, the 3 left — grip, padding-side, sides — aren't in batches.json).
- **API** (spec "Accessible name and right-to-left"): decorative by default; `title`, `aria-label` or
  `aria-labelledby` → `role="img"` (title becomes aria-label, no `<title>`). 23 reading-direction icons
  (`assets/area-icons-pilot/rtl.json`, from Fluent's and Material's published lists and the guidance) carry
  `data-area-rtl="mirror"`; `[data-area-rtl="mirror"]:dir(rtl) { scale: -1 1 }` in `@area/styles` base and
  `@area/icons/rtl.css`; `mirrored` true/false overrides. One `root()` helper in the generator's RUNTIME.
- **Keywords and names** (spec "Keywords and names"): `apps/docs/scripts/icon-keywords.mjs` →
  `keywords.json` (committed; Lucide 1.55.0 and Phosphor 2.1.1 tags, area-map counterparts, measured word swaps,
  demo labels, Area words in `keywords-area.json`). Metadata gains `keywords`, `names`, `rtl`; the app's Icons search
  reads them and the Inspector shows a Search section and "Right to left". `icon-refs.mjs fetch` now also fetches
  `@material-symbols/metadata`.
- Checks: `npm test -w @area/icons` (8, 3 new), build, typecheck, manifest parity, consumer test; app checked in
  the browser preview (search "user" / "close" / "redo", Inspector, `dir=rtl` computes `scale: -1 1`). Not checked:
  a real RTL page in the Electron window, screen readers.
- Next on the production list: 12px cuts, licence and semver, Figma library, moving the pipeline to `packages/icons`.

## Icons: review round 12 and the optical size pass (2026-10-12, branch `claude/icon-divider-symbol-2b41bc`)

- Every letter and number icon re-reviewed (53, all approved after at / quote / sort-alpha / strikethrough redraws);
  divide redrawn on Lucide's proportion; the 43 round-11 redraws reviewed and settled; optical size pass (11 frames that
  filled the whole keyline brought to the shared frames; rule in the icon skill). 805 of 808 icons approved; the 3 left in
  review are unchanged drawings awaiting a verdict.
- Review page (https://claude.ai/artifact/4sGs7JYAfNQexTPW9TQR9w, `reviews7`) gained Side by side (filled together,
  letters by tier, set notes in `setnotes`) and an in-a-row strip. Data: `docs/research/icon-review/2026-10-11/round12-data.mjs`
  (refuses to build from stale components; `BEFORE_TSX` and fixes JSON for redraw rounds). Record: spec "Owner review
  round 12" … "12h", "Optical size pass"; READMEs in `docs/research/icon-review/2026-10-11/` and `2026-10-12/`.
- Recorded exceptions: globe and globe-off are Fluent's ink exactly (solid shapes, owner); keyboard-off keeps all keys
  under the slash (`data-gap="slash"`, new in the generator). Open calls: qr-code, calculator and gamepad stay heavy
  (constructions you set); kanban 0.5 right of centre; form's middle line on a whole pixel.

## Round 9 approvals; inspector components begin (2026-10-12, same branch)

- Round 9 (`components9`): Badge, Board, Editable text, Timeline approved (Complete; page and chat agree).
- Owner: "keep working, start on the inspector components" (the Dev Mode reference, parts A–J; plan: Box model,
  Preview frame + Description list "show more", Link row / Asset row, Token row + compact Code block, then an
  inspector rebuild). Dev Mode is paywalled on the owner's plan, but its real layout renders behind "Upgrade to
  Professional" with placeholder bars: measured from there (Layer properties box model, List / Code tabs, CSS picker,
  code heading and well), then switched back to Design Mode. Captures in `docs/research/captures/box-model/`.
- Box model (in review): `BoxModel` (margin / border / padding per side, `radius` per corner, width × height, `caption`,
  `labels`, tone info | neutral), 4 tiles, docs entry, tests. Round 10 rethink ("more like area ... not just copying
  figma"; corners inset equally) → redrawn: dashed margin outline, plain values (spacing in the tone's ink), square
  `control-xs` rings, Margin / Border / Padding labels, corner radii by cap box at (ring − 1cap) / 2 (7.7 from both
  edges, measured). Round 11 (`components11`) published; its Before came from the live round-10 page's data and CSS.
- Next: the remaining inspector parts. Evidence notes: Figma's "well" (`common--well`, rgb(245,245,245), radius 5) is
  shared by the box model and should be the Preview frame's basis; the code well is a 1px rgba(0,0,0,.1) ring, radius
  5, an 8-top 20-wide line-number gutter at 30% ink, 11/18 Roboto Mono lines (compact Code block basis); the List /
  Code toggle is 24-tall tabs, selected rgb(245,245,245) 550; the language picker a 24 hug select with a 1px ring.

## Review round 8 → 9 (2026-10-11, branch `claude/accordion-sizing-centering-5e1980`)

- Round 8 (`components8`): Citation and Search field approved (Complete). Board needs changes (coloured card hover),
  Badge rethink (smaller icons, less side spacing), Editable text rethink (not discoverable), Timeline rethink (chat
  references: Linear activity, an activity feed, a run log; bare icons, gaps at the marks, dates too small).
- Applied: Board card hover = column colour at 8% over the surface; Badge icon slot 12 at every size (Untitled), icon
  centred in the pill end again (md 4 from the end); Editable text hover plate (`bg-hover`) + `hint` Tooltip; Timeline
  bare icons in `--_mark-ink`, the line 4 short of each mark (`--_mark` by kind via :has), one line "title · meta ·
  time" at 14/20 muted, titles 400 (new elements `line`, `sep`).
- Round 9 published (same link, `components9`), Before = the round-8 build (scratchpad `before9-dist`). Board and
  Editable text changes are hover-only, so the page lists them unchanged; their notes say to hover.

## Accordion framing, Timeline, Badge icon side, gallery 1:1 (2026-10-11, branch `claude/accordion-sizing-centering-5e1980`)

- Accordion (owner: "looks off center and also moves when i interact"): gallery framing only, component unchanged.
  Tiles were a centred flex row, so a plain item shrank to its text and re-centred on toggle. Now every tile is a fixed
  240 frame with a hidden inert "tallest" copy behind it (build.mjs `demoMarkup`), as shadcn's preview pins the top.
- Timeline (in review): `Timeline` / `TimelineItem` (dot, icon or media marker in a 24 column, 1px divider line at
  11.5, text at 36, title 14/20 500, meta 12/16 muted "time · meta", body), 5 tiles, docs entry, tests. Evidence:
  Figma's version history and Notion's page updates (read-only, redacted). Chrome's window went hidden mid-capture:
  the clipboard fails then, but `get_page_text` reads a temporary off-screen `<article>` holding the capture JSON.
  Local-network fetches from product pages are blocked (Chrome would prompt); the built-in browser can POST to a
  127.0.0.1 relay.
- Badge (owner: icons too close to the side): icon side = text side − 2 (Untitled 6 / 8) in inset.css; back In review.
- Gallery (owner: closer to actual size, minimum container sizes, gaps −2/4): fit MAX 1 (was 0.8), tile min 300,
  canvas/grid gaps 6, tile padding 8, view padding 20 / 28. 589 of 892 tiles now show at 1:1. Wide compositions
  (Toast 360, Meter's 384 frame, dialogs) still scale.
- Owner: "keep working, what are your recs for the open questions" → Timeline recs: keep the default dot; no
  success / danger tones until a product uses one. Review page republished (same link, still round `components8`, no
  verdicts there yet): Board, Citation, Search field (Before = the live round-7 Before, kept), Badge (8 icon tiles
  changed), Timeline (new), Editable text (new). Accordion stays Complete (gallery framing only).
- Editable text (in review): `EditableText` (`label`, value / defaultValue / onValueChange per commit, `activation`
  dblclick | click | focus, Enter / F2 opens from the keyboard, Enter commits, Escape cancels, blur commits, IME-safe,
  `fill`, `placeholder`, `defaultEditing`, `inputProps`), `editable-text.css` (8 side padding in both states, field
  width 0 / min 100% so it takes the hidden draft's width), 7 tiles (hydrated through switch-demos), docs entry, tests.
  Evidence: Figma layer rename (double-click, Escape), Notion database title; ChatGPT's Rename field not captured
  (its tab hung with the chat menu open; nothing renamed).
- Scratch: a detached worktree of 8dfb834 sits in the session scratchpad (`before/`); removing it was declined, run
  `git worktree prune` after the scratchpad is cleared.
## Icons: approvals synced, review reopened, @area/icons (branch `claude/icon-work-01002a`)

- Every review-page collection read: all 150 `reviews7` rows were approvals. batches.json now marks 489 icons approved
  (those whose approval is newer than the drawing, or whose drawing is unchanged since). The review page (same link)
  holds 224 for the owner: the 103 held icons plus 121 reopened (changed after approval, old fix verdicts, never
  reviewed), filter "Changed since your verdict, or never reviewed". Record: README of
  `docs/research/icon-review/2026-10-10/` ("batches.json synced"); `reopen.mjs` and `review-page.html` rebuild it.
- New `packages/icons` (`@area/icons`): the generator's `iconSource`/`RUNTIME` now feed both `pilot-icons.tsx`
  (unchanged output) and the package's gitignored `src/generated` (`--package`). Approved icons in the main entry,
  the rest in `./review`; per-icon modules, raw SVGs 16/20/24, sprite, `icons.json`. `npm test -w @area/icons`;
  `npm run test:consumer` covers it. Root `npm run build` now builds it too (the icon lint makes that ~4 minutes
  longer). Next on the production list: label/RTL API, keywords and aliases.
- `form` redrawn on the owner's reference (page, title line, two text lines, pen over the lower right; spec
  batch 70 table). On the review page as redrawn, awaiting a verdict. Another icon session ran in parallel (batch 75 on
  the review page); merge its branch onto this one.

## Icons: coverage survey, batch 75 (2026-10-11, branch `claude/icon-work-chrome-d39913`)

- Owner: "continue the icon work, chrome is at the front" → production gap 8, coverage by use, read live in the owner's
  Chrome (read-only): ChatGPT's whole icon sprite (426 concepts), Notion's loaded icon names (206), Figma's 743 unnamed
  24px editor icons on a contact-sheet overlay. Most is covered; 14 gaps drawn plus rectangle-vertical as a turn
  (batch 75: the AI sparkle composites, people-group, person-dashed, circle-dollar, chat-pen, sun-moon, heading-4–6,
  pilcrow-left/right). On the review page (same link, filter "batches 70–75"); 118 now held for one review. Record and
  delegated calls: `docs/research/icon-review/2026-10-10/README.md` "Batch 75". trash-restore and folder-user were not
  drawn (gap-scale and keyline conflicts; options in the README). Categories updated; full lint (808), build and
  typecheck pass (typecheck needs `npm run build` first after the component merge).
- Then synced with main (PR #62: approvals sync, reopen, @area/icons, form redraw) and took round 9 from the review page
  (149 reviewed: 146 approve, 6 of them newly applied to batches.json) plus the owner's chat notes: form's lines 3 in
  from both page edges, left-aligned; blur redrawn as a ring halved with 45° hatching (owner's droplet reference);
  superscript, subscript and list-numbered share a 2 whose base starts left of the bowl, tangent diagonal. Page
  republished (version 47) with the five as redrawn + Before. Record: `docs/research/icon-review/2026-10-11/README.md`,
  spec "Owner review round 9". Build, typecheck, `npm test -w @area/icons`, consumer test and docs build pass.
- Round 10 (owner): curved knockouts now run out square (generator fix: umbrella, banknote, basketball, globe-off); type
  audit of the 60 glyph icons with fixes to the heading family, binary, whole-word, case-sensitive, remove-formatting and
  text-size; the filled-treatment page https://claude.ai/artifact/1oCSG2MmsfkpxcNAtDnpBY (all 375 reviewed icons by
  treatment, with reasons); shield-lock now fills like the shield family. Review page version 48. Record: spec "Owner review
  round 10", `docs/research/icon-review/2026-10-11/README.md`. iCloud sync-conflict copies ("name 2.svg") appeared in the
  icon folder and were removed; others remain in dist, captures and node_modules (untracked).
- Round 11 (owner, 243 page decisions + chat): 195 approvals applied; 53 icons changed (Lucide's 1 everywhere, a
  Lucide-like 2 with a wider base, `data-ends="keep"` so 1/2/Z keep proportions when filled, umbrella and globe cuts edge to
  edge, the face and battery families, file marks centred, library redraws). Four parallel helpers did 37 of them. Review
  page version 49. Record: spec "Owner review round 11", `docs/research/icon-review/2026-10-11/README.md` (calls to
  confirm listed there). Full lint, build, typecheck, @area/icons tests and docs build pass.
## Desktop app: sorting, pinning, interaction pass (2026-10-12, `claude/gallery-interactions-design-gaps-0ff0c1`)

- Sort and group (`src/organize.tsx`): one ghost icon Menu at the end of the Canvas bar (Components, Icons, Color);
  Sort by / Order / Group by radio rows that keep the menu open, Reset once changed; saved per tab
  (`arrange:<tab>`). Components default = the old Sidebar (A to Z, In review first); the All Canvas now follows the
  Sidebar's order. Icons group by Category / Status / None; Color by Neutrals and hues / None, sort incl. chroma.
- Pins (`pins:<tab>`): Pinned group at the top of the Sidebar (Components, Icons); pin from the Inspector heading
  or a right-click menu (`PinMenu`, rows carry `data-key` / `data-name`).
- 2026-10-12 later: Sidebar toggle moved to the Titlebar's start (after the traffic lights); Icons and Typography
  sit on the Canvas surface (no tiles or frames: icon sheets hang their plates into the margin, type grid = cells
  with row plates, one role = ruled rows, lists = `Table flush baseline`, new Table booleans); icon cells open an
  Area Hover card (name, category, icon at 96, Copy SVG / Download SVG / Copy name), built only while open.
  PRODUCT_UI.md rules 11 (containers vs surface) and 12 (panel toggles at their sides).
- Color (owner, 2026-10-12, brand-sheet references): every step is its own card (painted Tile, `ColorCard` in
  pages/color.tsx) on the components' grid (wide tiles, 280 min, 5:4; owner), in All and one-scale views (the joined ramp strip
  and the Hex / OKLCH filter are gone). Card: level 14 strong + contrast badge (grade · ratio, ink at 12%), hex, RGB,
  full OKLCH at the foot. Painted tiles' edge = Color swatch picker's palette hairline (1px black / white
  10%, outline inside); its states step that one outline (hover ink 24%, pressed 48%, selected 2px ink), never
  a second ring (owner: hover read as a double stroke). Inspector adds RGB and contrast on white and on black.
- `.claude/launch.json` "desktop-dist" serves `apps/desktop/dist` read-only on 4410, for hover checks in the
  browser while `npm run dev` owns the build.
- Trial (owner): the Canvas ground is `bg-page` (white light, near-black dark; was neutral 25), so every tab sits on
  white. White component tiles then read only by their #f3 hairline.
- Don't run `npm run preview` while `npm run dev` runs in the same worktree: both esbuild watchers write
  `apps/desktop/dist/app.js` and interleave into a broken bundle ("Unexpected end of input").
- Owner: "this electron app is the full source of truth" → AGENTS.md / README say so. Audit (styles + component
  use) fixed in the app: chrome icons from `@area/icons` (no docs import), facts back as a real `Table` (owner: style it as the Table
  component; DescriptionList's framed rules differed), `Code` for every token/name, `ColorSwatch` for colour marks, status as sm Badges, every list a
  `Table flush`, Card's edge on tiles, pressed step on every tile, compact focus/hover above neighbours, bars from
  Panel's bar formula, abstract check/toggle on the real controls' paint and Switch's clock, section-link focus
  ring, Language tiles keyboard-selectable (`role=button` + aria-pressed when the stage is inert) with the
  selected preset shown, Language EmptyState, Icons Sidebar follows the arrangement, no native titles left.
  Remaining gaps listed in PRODUCT_UI.md.
- Migration (owner: start here now). Step 1 DONE (git mv, imports rewritten; docs build, dogfood, react
  264/264, contracts, consumer, both typechecks pass): content, status, specimens, names, registry, demos →
  `apps/desktop/src/content/`, fit + controls → `src/gallery/`, `highlight`/`escapeHtml` → `content/highlight.mjs`
  (docs layout re-exports). Sessions with uncommitted edits to the old paths: git's rename detection carries
  them on merge. Remaining:
  1. (done) `pages.mjs`, `component-status.mjs`, `gallery/specimens.mjs`, `scripts/specimen-names.mjs`, `registry.tsx`,
     `demos/` (37 files), `gallery/fit.ts`, `gallery/controls.ts` → `apps/desktop/src/content/` and `src/gallery/`.
  2. (done 2026-10-12, branch `claude/icon-pipeline-package`) Area's drawings → `packages/icons/sources`, generator
     and tools → `packages/icons/scripts` (`generate.mjs`, `find`, `geometry`, `batch`, `sheet`, `refs`, `keywords`),
     categories → `packages/icons/src/categories.ts` (exported from `@area/icons/meta` with `batches`); the app's Icons
     tab and the demos read `@area/icons`. Left in `apps/docs` until the Fluent map is retired: `gen-icons.mjs`,
     `assets/area-icons*`, the sprites, `src/icons.tsx` (the Iconography demo's Fluent plates and AREA_SWAP names),
     and the generated `pilot-icons.tsx` / `pilot-explore.tsx` (docs, Iconography demo, package test oracle).
  3. `CopyButton` → `@area/react`; `area-capture.js` → `tools/`.
  4. Repoint skills, AGENTS, README, DEVELOPMENT, root scripts, react tests that read `apps/docs/dist`; then delete
     the site (build, html, preview).
- 2026-10-12 later: tile corner 20 (was 24, owner "slightly too round"); colour cards' level regular weight; ColorSwatch
  edge = the palette's transparent 10% hairline everywhere (reverses the 2026-09-28 solid ring; spec logged); Panel:
  seam counted once and Nav / Tree view hang their plates in a panel (Sidebar plates 6, text 14); `Table flush` rules
  and text on the content edges, the row plate overhangs as a shadow; Code in fit cells doesn't wrap; Components
  1x / 2x zoom in the Canvas bar (`view:components-zoom`; fit.ts reads [data-zoom]; only fixed-size specimens scale
  past 1; units 204 at 2x).
- Arrow keys across icon cells, swatches, ramp steps and type tiles (`src/grid-keys.ts`); selection follows focus.
- States (studio.css): tile edge rest → hover `edge-control-hover` → press `border-hover` → selected; painted
  tiles and ramp steps ring in their own ink; icon cells hover / press plates; all instant in, `fast` out. Fixed a
  selected swatch drawing the selection stroke outside its ink ring.
- Titlebar buttons use Area Tooltips (`ChromeButton`) with shortcuts: ⌘B Sidebar, ⌥⌘B Inspector.
- Owner adopted the recs → `docs/PRODUCT_UI.md` (13 rules, linked from AGENTS.md; evidence in
  `docs/research/product-ui-gaps-2026-10-12.md`). Built with it: row pressed plates (Nav, Menu, Tree view,
  interactive Table: `bg-component-active` while held), `MenuItem keepOpen`, `Menu tooltip`, Tooltip `describes`,
  icon-only Segmented options get Tooltips; the app's native `title`s became Area Tooltips (icon cells, ramp steps,
  copy-token); Typography's empty search shows an EmptyState. Spec feedback logs updated. Open component gaps are
  listed at the end of PRODUCT_UI.md. React tests 262/264 (the 2 failures read the archived `apps/docs/dist`).
- The browser pane caches `studio.css`; open `/studio.css` once to refresh. `.claude/launch.json` now has autoPort.

## Desktop app: gallery homepage (2026-10-11, `claude/gallery-homepage-ui-2a0b30`)

- Owner: new sessions work on the app (`apps/desktop`, Electron); the docs site is archived; reviews go through
  artifacts. `npm run dev` (window, reloads on change), `npm run preview` (browser, :4400). Regions: **Titlebar**,
  **Sidebar**, **Canvas**, **Inspector** (`src/studio.tsx`); tabs Language, Components, Typography, Icons, Color;
  location `#<tab>/<item>`. `electron . --capture=<png> [--theme=dark] [--hash=...] [--store='{...}']` saves one
  frame from an in-memory session (native traffic lights not included).
- Shared with docs: specimen table and demo wrappers in `apps/docs/src/gallery/specimens.mjs` (docs output
  byte-identical when moved; main's Box model / Editable text / Timeline tiles and accordion copy ported in the
  merge); `fitTiles` returns a cleanup; `standaloneSvg` / `CopyButton` exported.
- Shell: Titlebar 41, text tabs from 14 (macOS 84); Sidebar has no title, starts with **All**, group labels on the
  item text; Canvas and Inspector bars 41 on one cap line; one divider stroke (Panel seams and rules, 1px
  decorative); Inspector 256 (narrowest without clipping), one-row controls, facts as Area Tables.
- Canvas: one Tile (`src/tile.tsx`) on one grid (136 unit, even columns, wide 2x2, row spans; 5:4), corners 24,
  inset 16, margin 16 > gap 8; compact density is a hairline contact sheet. The visual is the container (painted
  swatches, ramp strips, setting-scoped tiles, icon sheets). Grid / list + a filter per tab
  (`src/view-controls.tsx`). Typography: Geist-style table, Regular and Strong as separate ramps. Language:
  abstract illustration family (`src/abstract.tsx`, `.abs-*`) drawn from live tokens. Props table under a family.
- Picks, not measured: Titlebar 41, Sidebar 240, search 240, traffic lights (16, 14), tile unit 136, corner 24,
  illustration sizes. Open: measure Cursor / Notion title bars; Radix-style role groups and light/dark pairs in
  Color.


## Review round 7 → 8 (2026-10-11, same branch)

- Round 7 (`components7`): Meter, Shortcut list, Date range picker, Zoom control and Menu approved (Complete). Rethink:
  Board (plain title, Badge count, header buttons, custom colours with neutral default, a card-sized "Add new" row in
  the column's colour), Citation (12px on a 20 pill after AI Elements and prompt-kit), Search field (focus question:
  identical to Input; pickers differ by design). All applied; round 8 (`components8`) republished with a round-7 Before
  (scratchpad `before8`). Search field's clear is now `dismiss-circle` (icon PR 60 merged; Glyph.tsx knockout mask).
- Owner wrote "approved 8/8" in chat while the page held three rethinks with notes; the page's verdicts were followed
  and that was flagged.

## Board (2026-10-10, same branch)

- Owner: "can you keep working, ill bring chrome to the front later" → Board (in review): `Board`, `BoardColumn` (Tag-toned
  header + Count, the tone's ink as the tint at Notion's alpha, footer), `BoardCard` (title link stretched over the card,
  icon, properties, hover / focus actions), `board.css`, 13 tiles (one per tone), docs entry, tests. Evidence: Notion's
  "tasks" board at rest (redacted). Timeline still waits for Chrome in front (Figma version history).

## Menu reopened; Citation and Zoom control decisions (2026-10-10, same branch)

- Owner: "go with your recommendations then keep working". Citation: 11px, ink fixed (no change). Zoom control: light
  Menu kept; its shortcut-column fix moved into Menu (inset.css `--_box-end` + surface.css margin for plain rows ending
  in a shortcut in a menu with check rows; shortcuts 36 from the end in every row). Menu is back In review (removed
  from COMPLETE) with a new "Content / plain and check rows" tile; its round-7 Before is the Menu section of the pre-change
  dist added to the scratchpad Before (`add-section.mjs`).
- Next tried: Timeline from Figma's version history (File menu › Show version history, or ⌥⌘H). Not started: Chrome's
  window was hidden, and Figma opens neither its file menu nor the shortcut there. Needs the window in front. Password
  field was skipped: Area's reveal is already an Input + InputAction demo, and a packaged one needs eye / eye-off
  package glyphs from the icon session.

## Zoom control (2026-10-10, same branch)

- Owner: "keep working". ThinkingDisclosure first: no reasoning line in the owner's recent ChatGPT chats, and one
  can't be produced read-only, so → Zoom control (in review): `ZoomControl` (ghost Button sm with the percentage and a
  chevron; Menu with a typed zoom Input, in / out ×÷`step`, fit, presets as radio rows, children for view toggles),
  `zoom-control.css` (tabular value; plain rows reserve Menu's check column so shortcuts align), 5 tiles, docs entry,
  tests. Evidence: Figma's "48%" zoom and view options (button and open menu, read-only). Open: Menu-wide check
  column reserve. Review page round 7 republished.

## Citation; round-7 recommendations (2026-10-10, same branch)

- Owner: "go with your recommendations then keep working". Date range picker and Shortcut list open questions resolved
  as recommended (no code change). Then Citation (in review): `Citation` (a link pill: `label`, `title`, `icon` URL or
  element, `more` → "+N"), `citation.css`, 5 tiles in an assistant Message (one with a HoverCard preview), docs entry,
  tests. Evidence: ChatGPT's `chatgpt-citation` pills in an earlier chat (read-only, redacted). 11px type over
  ChatGPT's 9 (Area's floor); baseline-aligned, no nudge. Review page round 7 republished.
- Gallery tip: don't override a tile's grid span when isolating it; the fit collapses the stage to 0 height.

## Date range picker (2026-10-10, same branch)

- Owner: "continue working" → Date range picker (date family; Date picker's open question 1 as a sibling, so the
  approved Date picker is unchanged). In review. `DateRangePicker` (Date picker's classes and field, `presets`
  rows above a range Calendar with Menu's rows / check / separator, `visibleMonths` 1 | 2, formatRange short month,
  Clear, `<name>-start/-end`), `date-range-picker.css` (presets bleed), 6 tiles, docs entry, tests. Evidence: Notion's
  search date filter (Calendar pass captures); React Aria, shadcn, Untitled UI. Review page round 7 republished.

## Shortcut list; Search field decisions (2026-10-10, same branch)

- Owner: "proceed with your suggestions and keep building". Search field: clear shown whenever there is text; the
  filled circled × is the icon session's `error` icon, but the glyph pipeline can't paint a solid with a knockout yet.
  Agreed split with the Icon work session (cross-session messages): it adds a "knockout" glyphPaint plus
  `glyphKnockouts` and `"dismiss-circle": ["error", undefined, "knockout"]` after its quality pass; this side then
  renders knockouts in Glyph.tsx with a mask and switches SearchField's clear to `dismiss-circle`. Done on this side:
  Glyph.tsx renders "knockout" (reads `glyphKnockouts` from the module, so it builds before the data lands). After
  `claude/icon-work-95225c` merges: SearchField.tsx `<Glyph name="dismiss" />` → `"dismiss-circle"`, rebuild, recapture.
- Shortcut list (in review): `ShortcutList` (section + optional title, `quiet`) / `ShortcutListItem` (`label`, `keys`
  chord or alternatives, `shortcut` override) over Kbd; 36 rows, divider role, no side inset (the surface owns it),
  groups 32 apart. Evidence: ChatGPT's ⌘/ Keyboard shortcuts dialog (read-only; its bindings are editable, nothing
  inside was clicked) and Figma's shortcuts panel from the Kbd pass; Notion not found. 5 tiles, docs entry, tests.
- Review page round 7 republished with Meter, Search field and Shortcut list (`components7`).

## Search field and review round 7 (2026-10-10, branch `claude/component-work-93f50e`)

- Owner: "continue the component work" → Search field (first in "Entry and forms" and "Shared and small"). In review.
  `SearchField` (Input + search glyph; clear InputAction with the dismiss glyph once there is text, `tabindex=-1`,
  focus kept in the field; Escape clears a query and is left to the page when empty; `onSubmit` on Enter; `shortcut`
  Kbd while empty + `aria-keyshortcuts`), `search-field.css` (block hook only), 10 tiles, docs entry,
  `search-field.test.mjs`. Evidence: ChatGPT GPTs search, Notion database search, Figma Assets search and Find
  (redacted, read-only; Chrome's window reported hidden, so no hover); React Aria, Fluent, Untitled sources pinned.
  Open: a filled circled × (ChatGPT, Notion) needs a new Area icon from the icon session.
- Review page republished (same link), round 7: ArtifactData `components7`; Meter (7 changed) against its round-6
  build, rebuilt from the round-6 page's data.js and area.css (the old session's scratchpad `review10`), and Search
  field (10 new). component-review.mjs's date window now runs past 10-09.

## Icons: batch 70 (2026-10-10, branch `claude/icon-work-95225c`)

- Every `reviews7` verdict was an approval, so a fresh library gap pass led to 39 new icons. They are in review on the
  icon review page (same link, filter "New icons not yet reviewed (batch 70)", decisions in `reviews7`). Record:
  `docs/research/icon-review/2026-10-10/README.md`, which also lists the delegated calls to confirm, and the spec section
  "Batch 70 · New icons".
- Open: `batches.json` still marks 356 icons `review` that the owner approved on the page (the sync waits for the
  owner; see the README).
- Then (owner: "pause making new icons") a whole-set quality and consistency pass: eleven group reviewers, then
  integration. 34 icons changed and are in review on the page (filter "Changed in the quality pass"); 89 sources only
  dropped a stale `data-angles="free"`. Proposals for the owner are in the spec section "Quality and consistency pass,
  2026-10-10" and `docs/research/icon-review/2026-10-10/quality/`. New checks: `quality/tools/px.mjs` (1× view),
  `quality/tools/dups.mjs` (strokes drawn twice).
- Demo swap (owner: "implementing them into the actual components"): AREA_SWAP in gen-icons.mjs makes the component
  demos' icons Area drawings (137 specimens in 35 families changed). Review page: https://claude.ai/artifact/EyvzqrhCmbDrrc1qdcBEqz
  (`iconswap1`). Fluent cuts stay as FluentCut<Name> for the icon pages. The toolbar (icons.generated.mjs) is still Fluent.
- Next icon session: start from README "Next icon session: production gaps" (packaging, metadata, accessibility and RTL,
  12px cuts, licence and versioning, catalogue, coverage).
- Package glyph `dismiss-circle` (`error` with a new "knockout" paint, `glyphKnockouts` in glyphs.ts) for the component
  session's Search field; that session renders it with a mask in Glyph.tsx once this is on main.
- Owner then: "keep working on any new icons, hold the ones that were updated so i can review them all at once" →
  batch 71 (24), batch 72 (7) and batch 73 (9, from a product-surface pass) and batch 74 (bottom panel toggles; README "Batch 71"–"Batch 74"). The review page now holds 103 for one review: the quality pass's 34 changes,
  batch 70's other 27 and the 42 of batches 71–74. The library gap list is nearly exhausted (what's left is niche or
  drawn under another name); replace-all waits on an owner call (README "Batch 72"). Nothing else was changed in existing icons (noticed items are listed).

## Review round 6 → 7 (2026-10-10, same branch)

- Round 6 (`components6`): Toggle group approved (Complete). Meter "needs changes": "are the type sizes too small? is
  the gaps/spacing consistent with current area components" → laid out as a Field: label and value (now the UI type,
  14/20 muted, was 12/16) on one row, the bar, the description under it in Field's description type, each `ui-stack`
  apart (6, 4 compact; were ChatGPT's 4 and 5). Still in review; owner: "go with your recommendations, then open a PR
  and merge it". Round-6 captures in `meter/before/`.

## Meter (2026-10-10, same branch)

- After the round-6 rethink, "keep building" → Meter (next tier of the gap audit). In review. `Meter` (`value`, `min`,
  `max`, `label`, `description`, `valueText`, `tone` neutral / warning / danger, `size`; `role="meter"`) over Progress's
  bar, `meter.css`, 7 tiles, docs entry, tests. Evidence: ChatGPT Settings › Usage (read-only), Figma's usage card
  from the Progress spec. Circular meter and Stepper remain on the list; editable text waits for the Chrome window.

## Review round 5 → 6 (2026-10-10, same branch)

- Round 5 (`components5`): Empty state and Description list approved (Complete). Toggle group "rethink": "should there
  be strokes around it? are the hover states correct?" → soft was ButtonGroup soft, hover one rung from rest (247 →
  243), pressed one more (238); soft is now Segmented's track (hairline, hover wash, pressed raised white plate, any
  number raised); outline and ghost unchanged. Round 6 (`components6`) shows it against a round-5 Before (current dist
  with the round-5 area.css and the old soft classes patched in).
- Tooling: the built-in pane reports `visibilityState` hidden, so CSS transitions don't finish there: inject
  `*{transition:none!important}` before reading computed colours, and cache-bust stylesheets after a rebuild. The dev
  server (`npm run dev`) served an empty page twice this session; serving `apps/docs/dist` statically after
  `build:docs` works. `git mv -k` silently skips untracked files.

## Description list (2026-10-10, same branch)

- Owner: "go with your recommendations, keep building" → Description list (editable inline text is next on the list
  but needs its edit mode captured with Chrome's window in front; Notion's Library rename was seen in passing and is in
  the baseline). In review. `DescriptionList` (`dl`; `layout` columns / justified, `divided`, `framed`) and
  `DescriptionListItem` (`term`, `icon`, value as children), `description-list.css`, 6 tiles, docs entry, tests.
- Evidence: Notion page properties (a "tasks" page opened by its link) and ChatGPT Settings › Account, read-only and
  redacted. Copying out of Notion needs a window-level capture `copy` listener (Notion's own copy handler empties a
  textarea copy).

## Toggle group (2026-10-10, same branch)

- Owner: "keep building" → Toggle group (next tier of the gap audit; SliderRange already covers the range slider). In
  review. `ToggleGroup` / `ToggleGroupItem` (`value` / `defaultValue` / `onValueChange` string[], `selectionMode`
  multiple / single with release, `variant` soft / outline joined through ButtonGroup's classes or ghost 8 apart,
  `size`, `fullWidth`, `disabled`; one Tab stop and arrow keys, or the Toolbar's roving inside a Toolbar),
  `toggle-group.css`, 10 tiles, docs entry, `toggle-group.test.mjs`.
- Evidence is design-system only (Untitled UI's ButtonGroup is a React Aria toggle group; shadcn / Radix ToggleGroup).
  Notion's formatting bar was not captured: with Chrome's window hidden a double-click in the page opened its block
  menu (nothing changed, page still "Edited 2h ago"); don't drive Notion's editor blind.

## Empty state (2026-10-10, branch `claude/next-component-537b57`)

- Owner: "work on the next component" → Empty state (the twelve gap-audit priorities are built; the next tier was
  Link, EmptyState, Pagination). In review. `EmptyState` (icon on a soft tile, title as `titleAs` h2…p, muted
  description, actions; `size` md / sm), `empty-state.css`, 6 tiles, docs entry, `empty-state.test.mjs`.
- Evidence: ChatGPT Space › Trash / Sites / Favorites (md: 48 tile, 18/24 title, 16 / 8 / 16), Notion Library ›
  Favorites / Skills / no-match (sm: 14/20 title, 12 / 2 / 8), Figma file browser (one 11/16 line); all redacted,
  read-only, light only. Untitled UI, shadcn and Primer sources pinned in the spec. Open questions resolved as
  recommended (owner): File upload keeps its edged tile, sm keeps a tile, the title stays in the default ink.
- Review page republished (same link), round 5: ArtifactData `components5`, Before = main at 3bcc6a9.
- Tooling: Chrome reported `visibilityState` hidden all session (rest captures fine, no hover); full navigations drop
  injected scripts, so stay on in-app navigation between captures; the extension blocks base64 results, use the
  execCommand copy button. Area captures can go out through a local relay (`fetch` from localhost to 127.0.0.1 works).

## Review round 3 (2026-10-09, same branch)

- Approved: Link, File upload, Menu, Command palette, Panel, Alert, Card, Kbd, Number field, Property list. Chip: "the
  link underline is doubled" → the link chip is an `<a>` and `.area-chip` never cleared the browser's underline; the
  gallery's docs CSS resets links and hid it, the review page (Area's CSS alone) showed it. Fixed (`text-decoration:
  none`); the icon link chip also lost a stray rest underline. Round 4 (`components4`): Chip approved, so nothing is
  in review.
- Lesson: the gallery can mask component bugs through the docs site's own resets; the review page and review-diff render
  with Area's CSS only, so trust them for what a consumer sees. The review page now loads area.css with a `<link>`
  before the specimens (it was fetched afterwards, so specimens rendered first with browser defaults).

## Review round 2 feedback applied (2026-10-09, same branch)

- Owner: "start on the five". In review again (round 3, ArtifactData `components3`; page republished with Before =
  the round-2 build, each family led by its spec's `## Review note, 2026-10-09`):
  - Menu: group labels over text-only rows start on the row text column (11; was 8); over icon rows they stay on the
    icon column. Labels now wrap their text in `.area-menu__label-text` (MenuLabel, Combobox, CustomSelect,
    CommandPalette, TagPicker), so the label box takes the rows' type for the inset.
  - Command palette: hint buttons centre their content (the arrows sat 4 / 11.5 in their 24 plates).
  - File upload: actions 8 from the row's top and side (Untitled -mt-2 -mr-2); zone and row padding net of the border;
    size line 2 under the name.
  - Panel: every step 2 smaller (md 14 / 10 / 4, sm 10 / 6 / 4), the edge counted once (`--_edge`, `--_side`); the
    resizable demo's Dimensions row carries the constrain toggle; the collapsible chevron is centred on the title row.
  - Link: underline in the link's own ink at rest (was 40%); new `ink="blue"` (`fg-info`; ChatGPT rgb(44,103,197) and
    Figma rgb(0,123,229) UI links, measured read-only). Alert, Card, Chip follow (reopened). Kbd, Number field and
    Property list reopened as knock-ons (a tile of each shows the palette footer or a Panel).
- review-diff.mjs now pins each specimen to a whole-pixel slot (a tile added above shifted later ones by a fraction and
  snapping read as a change). Before dist for round 3: a copy of apps/docs/dist taken before the edits (scratchpad).

## Toggletip (2026-10-09, branch `claude/next-component-befcb2`)

- Owner: "work on the next component, load the component review artifact for anything that needs me to review" →
  Toggletip (next on the gap audit's order after File upload; no new verdicts were waiting in `components1`). In
  review. `Toggletip` (button + note; `content`, `icon` info / help, `size` sm / md, `label`, Tooltip's side / align /
  offset / delay, open state), `AnchoredToggletip` in Overlays.tsx (hover and keyboard focus preview as Tooltip; a
  press pins, `aria-expanded`; outside press, Escape, second press or focus leaving closes), `toggletip.css`, 6
  tiles, docs entry, `toggletip.test.mjs`. `info` and `help` added to the package glyphs; the generator now allows
  stroked circles and filled dots in a line glyph (`glyphFills`, icons.md).
- Evidence: ChatGPT (Settings › Usage info button) and Notion (Settings › Notifications "?") captures, redacted,
  read-only; Fluent InfoLabel, Spectrum 2 ContextualHelp, Carbon Toggletip rendered; Untitled UI source. Figma: none
  in the file browser. Open questions in the spec (Field label slot, info vs help default, ink).
- Review page republished (same link) for round 2: the 15 families in review, Before = main at 6f89678. Decisions
  now go to ArtifactData collection `components2` (the template's ROUND), so reopened families start undecided.
- Review round 2 (owner, same day): Pagination, Scroll area, Toggletip, Alert, Card, Chip, Combobox, Custom select,
  Tag picker, Drawer approved; Link, File upload, Panel "rethink", Menu, Command palette "needs changes" (notes in each
  spec's feedback log; not yet worked). Owner asked for more explicit reviews: the page now leads each family with
  the spec's `## Review note, <date>` (What changed / Why, plain words), renders every specimen in both builds
  (`apps/docs/scripts/review-diff.mjs`, headless Edge, light/dark × default/compact, painted boxes and text only) to
  mark variants Changed / New / Unchanged, shows changed ones side by side (2× zoom available) and folds the rest.
  Regenerate: `node apps/docs/scripts/component-review.mjs --before <dist> --before-label "main at <sha> (<date>)"
  --unapproved --out <dir>`; the Before dist is a detached worktree of that commit after `npm ci && npm run build:docs`.
- Tooling: from https pages the built-in pane can't post to a local relay (fetch fails; a form POST becomes a GET in
  the same tab and loses the page) and its clipboard API is denied; a button whose handler runs
  `document.execCommand("copy")` works (restore the owner's clipboard afterwards). The gallery tile zoom re-fits:
  pin it with an injected `#component-x .gallery-tile__stage { zoom: 1 !important }`. The gallery's Mode and Density
  persist in localStorage: check them before capturing.

## File upload (2026-10-09, same branch)

- Owner: "move on to the next component" → File upload, the last of the four. In review. `FileUpload` (zone: accept,
  maxSize, multiple, name, onFiles / onReject), `FileUploadList`, `FileUploadItem` (uploading / complete / error,
  progress, retry, remove), helpers `fileMatchesAccept`, `formatFileSize`; `file-upload.css`; 8 tiles (one an
  interactive simulated flow); `upload`, `document`, `reset` added to the package glyphs.
- Evidence: Untitled UI readout only; owner declined a ChatGPT test upload. Open questions resolved as recommended
  (field edge kept, `document` kept, Composer chip later).

## Scroll area (2026-10-09, same branch)

- Owner: "move on to the next component" → Scroll area. In review (Review batch "New: Pagination, Link and
  Scroll area"). `ScrollArea` (type hover / scroll / always; viewportRef, viewportProps), `scroll-area.css`,
  5 tiles, docs entry, `scroll-area.test.mjs`. Native viewport with the platform bar hidden; Figma's overlay bar.
- Evidence: Figma editor panel captures (a community file, viewed only); ChatGPT, Notion, shadcn readouts.
- Owner went with the recommendations: adopted in Menu (anchored), Combobox, Custom select, Tag picker, Command
  palette, Drawer and Panel (scroll-area.md, "Adoption"); those seven are back in review. Dialog body and Nav's
  overflow menu still use the platform bar.
- Tooling: Figma's CSP blocks form posts; open `127.0.0.1:8791/recv.html` from a button and `postMessage` the
  captures to it. The gallery re-fits tile zoom after a pause: clear it and capture in the same script.

## Link (2026-10-08, same branch)

- Owner: "move on to the next component" → Link (next on the list after Pagination). In review with
  Pagination (Review page batch "New: Pagination and Link"). `Link` + `linkVariants`, `link.css`, manifest
  (variant inline / standalone, ink inherit / muted / action), 7 tiles, docs entry, `link.test.mjs`; `open`
  added to the package glyphs (`PACKAGE_GLYPHS` in gen-pilot-icons.mjs; only glyphs.ts changed).
- Evidence: ChatGPT (logged-out composer note) and Notion (an inline link, owner's Chrome, read-only)
  captures; Primer rules; Untitled source classes. Underline: currentColor at 40% (Notion), 1 stroke, 2 below.
- Owner went with the recommendations: Link's open questions resolved; Alert's link, Card's action and Chip's
  link label moved to Link's line (link.md, "Peers aligned"), so Alert, Card and Chip are back in review.
- Tooling: a form POST (`target=_blank`) to the 127.0.0.1 relay saves captures from https pages in both
  browsers without the clipboard (fetch is blocked there).

## Pagination (2026-10-08, branch `claude/next-component-5018a1`)

- Owner picked Pagination as the next component. Built and in review (`REVIEW_COMPONENTS`, Review page
  batch "New: Pagination"): `Pagination` (+ `paginationRange`), `pagination.css`, manifest (layout
  pages / compact, size sm / md / lg), 10 gallery tiles, docs entry, `pagination.test.mjs`. Spec
  `docs/specs/pagination.md`; its three open questions were resolved as recommended (owner, same day). Awaits approval.
- Evidence: Untitled UI and shadcn captures, Primer as a readout; ChatGPT and Notion have no pager
  (searched read-only in the owner's Chrome). Steps are ghost Buttons; the current page is the shared
  selected plate; 32 squares, 2 gap.
- Tooling: the built-in pane can't reach a local relay from https pages (fetch and script tags fail), so
  references needed the capture script pasted in; captures left through the clipboard until the owner
  copied something else. From localhost pages, `fetch` to a 127.0.0.1 relay works. `.claude/launch.json`
  (untracked) serves the static docs on 4395; restart it after each `build:docs`.

## Review decisions applied (2026-10-08, merged in the 2026-10-08 PR)

- Approved (component-status.mjs): Accordion, Alignment picker, Custom select, Drawer, Tag. Changes
  requested and applied, back in review: Confirm dialog (Default specimen is the neutral confirm, danger
  a tone; soft/outline/ghost Buttons now weight 500 like solid), Date picker and the "black on black"
  report (the review page's own unlayered button CSS, fixed there), Tag picker (× hover plate legibility:
  Tag inks deepened to OKLCH L <= 0.49, contrast >= 4.5 under the plate; dark green/yellow calmed in Tag).
- Recommendations applied: Alignment picker radius-control-sm and no edge; field chevrons inset 8
  (`--_chevron-inset` in inset.css) and `--area-input-chevron` (stroke-control) ink; chosen rows in
  Select / Combobox / Custom select show the check only.
- Review page republished with only the unapproved families (`--unapproved`). Second round (same day):
  Confirm dialog, Date picker and Tag picker approved too, so nothing is in review.

## Component review page and archived docs (2026-10-07, merged in the 2026-10-08 PR)

- Component review artifact (owner): https://claude.ai/artifact/KSG5sYR4ERxq9rb4cqoqSG — every
  gallery family at 100% (hydrated), Before (the build at 5bb91df, static, in a frame) / After / side
  by side, light/dark, default/compact, the spec's dated changes, open questions and references, and
  approve / needs changes / rethink with per-specimen flags. Decisions: ArtifactData collection
  `components1` (doc id = family slug; round 2 from 2026-10-09: `components2`). Regenerate: `npm run build:docs`, then
  `node apps/docs/scripts/component-review.mjs --before <old dist> --out <dir>` (page template
  `apps/docs/src/component-review.html`), and republish to the same URL.
- Docs site archived (owner): `DOCS_ARCHIVED` at the end of `apps/docs/scripts/build.mjs` turns every
  non-gallery page into a redirect to the gallery; check-dogfood skips the Field page check while
  archived. Set it to false to bring the docs back.

## Motion and crispness pass (2026-10-07, merged in the 2026-10-08 PR)

- Contract: `docs/MOTION.md` (tokens, per-interaction recipes, crispness rules, reduced motion);
  research in `docs/research/motion-2026-10-07/` (packages and craft, design systems incl. ChatGPT /
  Figma values, crispness and the pre-pass state). Tokens: `duration-moderate` (200), `ease-drawer`
  (Vaul), softer `ease-in`; `ease-spring` deprecated and unused; reduced motion now wins over an
  explicit `data-area-motion`.
- "Pixelated": the gallery shrank specimens with transform `scale` (0.736 etc.); fit.ts now uses CSS
  `zoom`. overlay.ts divides by `currentCSSZoom`, so anchored surfaces place correctly under zoom.
- Eight agents applied the contract per component (instant hover/press/focus, `fast` fade out; one
  chevron rule; anchored surfaces 150 in / 100 out from the trigger; Dialog 200/150; Drawer 250/200
  ease-drawer; Toast enter/exit/reflow; Switch thumb by whole-pixel translate; Checkbox/Radio marks
  1:1; Accordion and Code block height via interpolate-size; Progress by translate; whole-pixel
  fixes in Dialog, Nav marker, Slider ticks, Indicator, Alignment picker bars). Each spec has
  "Motion and interaction, 2026-10-07" with open questions. Not watched live: every check ran in
  hidden tabs (computed styles, getAnimations, rects); hidden pages also never opened the Dialog or
  Drawer demos, so open/close needs a look in a visible browser.

## Review components, Chrome audit (2026-10-06–07, branch `claude/tag-picker-design-039723`, merged 2026-10-08)

- Tag: owner asked for lighter tints, more vibrant ink → opaque OKLCH L 0.955 / C 0.035 tints under
  `fg-*` inks (dark: vivid ink on 16%); × in the tag's ink, drawn at its 12 line (`Glyph size={12}`).
- Disclosure renamed **Accordion** (owner): `Accordion` (stack, was DisclosureGroup) + `AccordionItem`
  (was Disclosure); `area-accordion`, `area-accordion-item`, slug `accordion`, captures moved. Divided
  hover is the chevron plate (only shadcn underlines; Google, Notion, Apple, Figma don't).
- Gallery chrome: page links (Components, Review, Corner radius, Icons → gallery-icons.html, still the
  old shell) are a sticky Panel section; the theme panel collapses from a ghost icon button that stays
  in place (offsets in localStorage `area-gallery-rails`). check-dogfood exempts icon dots' `r:` styles.
- Seven parallel Claude in Chrome audits (each spec's "Claude in Chrome audit, 2026-10-07"): fixes in
  Drawer (16 insets, border once), Confirm dialog (footer gap 16), Date picker (Clear row at Menu's
  inset), Custom select (no focus edge on a mouse open; 17 captures, pass-status entry), Accordion
  (divided rows = half the line: sm 40, md 48). Open questions are in each spec. Blockers: the auto-mode
  classifier refused JS reads on some third-party sites and any local capture relay; background tabs
  can't copy captures out, so most numbers are computed reads, not capture files.
- area-capture.js: baseline by the ascent's share of the content box (canvas rounds system-font
  ascents; Notion text had read 0.67 low). Alignment picker test no longer expects removed sizes.

## Icon quality pass (2026-10-07, branch `claude/icon-quality-consistency-dade1f`)

- clapperboard is Fluent's movies_and_tv (owner: "exactly like fluent"). Whole set reviewed again icon by
  icon in ten groups plus four redraws; 94 sources changed, all in review (spec "Quality and consistency
  pass, 2026-10-07"; sheets, reports, scripts and open decisions in `docs/research/icon-review/2026-10-07/`).
- The 16 round-2 "replace" verdicts are applied on the named libraries (key, handshake, camera, pushpin,
  palette, shapes, gamepad, chess-rook, bank, building, lightbulb, lasso, translate, piano, hammer, trash),
  plus bot-generator's wizard hat and the person's smaller head gap (2) across its family. Other open owner
  notes applied (car, vault, gallery, vr-goggles, quote, newspaper, party-popper, calculator, piggy-bank, the
  handset curve, call arrows, frown).
- Tools: `2026-10-07/look.mjs` (render from sources, parallel-safe, `--before --slivers`, reference rows),
  `geometry-audit.mjs` (kinks, subpath gaps, lattice in `free` icons: the lint's blind spots),
  `edge.mjs` (stops headless Edge once its output is written; stray headless Edge runs hold the profile and
  hang every later sheet: kill them). `2026-10-06/person-family.mjs` is superseded by `2026-10-07/scripts/family.mjs`.
- Review page round 7 (same link, `reviews7`): 16 of the 94 approved so far (recorded in batches.json and
  `2026-10-07/reviews7-approved.json`); the "New icons" tab holds 43 candidates (`candidates1`), undecided.
  Open the page for the owner at the start of the next icon session.
- Open: the delegated picks and proposals in that README.

## Icon batch 69 and filled rules (2026-10-07–10, branch `claude/icon-design-review-460199`)

- Batch 69: 42 new icons from the review page's candidates, through owner rounds 8–23 on
  https://claude.ai/artifact/4sGs7JYAfNQexTPW9TQR9w (`reviews7`; page data `docs/research/icon-review/2026-10-07/review-data.mjs`,
  which marks redrawn icons and voids the verdict a redraw answers). Log of every round: that folder's README.
- Filled rules now (spec "Filled is simple…" + revisions): body solid, marks inside are knockouts, attached parts stay
  lines; an overlapping element sits wholly on the body as an `inset` (new generator role) with ≥ 1 weight of fill, or
  keeps a halo; notebook's attached rings split (knockout over the cover, ink beyond). Research:
  `docs/research/icon-review/2026-10-09/` (inventory, taxonomy, references).
- Cloud family redrawn on option D (three humps, big middle left of centre; `2026-10-10/`). tree's crown still uses
  the old cloud. Generator also gained `SLASH_GAP_BELOW` (unused after unpin reverted).
- Open: square-terminal alias (New icons tab); bookmark tips vs repository's sharp ribbon.

## Icon consistency audit (2026-10-05, branch `claude/icon-audit-consistency-96540c`)

- bot-guard filled: only the cap's top and the visor fill, the band stays open (owner); bot hats
  follow. Whole set audited outline and filled; 53 icons fixed and back in review (spec
  "Consistency audit, 2026-10-05"); batch 68 adds 24 icons and 7 turns from the audit's gaps.
  Findings, sheets and open owner questions: `docs/research/icon-review/2026-10-05/README.md`
  The owner answered the open questions the same day (spec "Owner decisions on the open
  questions"): spell-check redrawn, agent marks with full flats, bot-designer's cap one mass, the
  delegated picks confirmed, smile-plus filled a badge, maximize/minimize as arrows. Generator:
  dots follow the size curve (`style r` from `sw`); Glyph.tsx's package glyphs (more) still draw a
  fixed r. Then: `agent` is an alias of bot-agent (agent-circle/-square removed), smile-plus uses the
  small face, bot-designer's brim runs past the head, spell-check's B has a larger lower bowl.
- Tooling: headless Edge `--dump-dom` can hang when given a private `--user-data-dir`; the shared
  sheet scripts write into `apps/docs/.cache` (create it in a fresh worktree).

## Icon browser (2026-10-05, branch `claude/icon-gallery-organization-4a1c05`)

- `icons.html` (gallery nav: Icons, in the component gallery shell): every icon grouped by category
  (`apps/docs/src/icon-categories.ts`; the build fails if an icon has no category), Cursor-style
  toolbar (search, Outline/Filled, size 12–64 on the size curve), Names / Rotations / review-mark
  options, and a docked preview (size 16–256, 16–48 strip, rotations family, facts, Copy / Download
  SVG with token weights resolved). Source `src/gallery/icon-browser.tsx`, hydrated by
  `src/icons-client.tsx`. New icons need a line in `icon-categories.ts`. The old Icons page is now
  "Icon review" (`gallery-icons.html`).
- `npm run dev` doesn't publish on current main: the dogfood audit fails on numeric `r:` inline
  styles from the icon generator (pre-existing). Build with `node apps/docs/scripts/build.mjs` and
  serve `apps/docs/scripts/serve.mjs` meanwhile.

## Filled audit and size-curve hold (2026-10-06, same branch)

- Filled audit of the whole set (spec "Filled consistency audit and the size curve's hold"; sheets and
  tools in `docs/research/icon-review/2026-10-06/`): a part is one colour. import, cloud-upload and
  cloud-download now cut round their arrow (halo) like cloud-lightning; notebook's rings join the body.
- The size curve holds at 24 (`SIZE_CURVE_MAX`): 32 and 48 are the 24px drawing scaled (1.8 / 2.7px).
- Redrawn on owner notes: desktop-check, qr-code, globe, plane (cockpit window), fingerprint (concentric
  tracks), graduation-cap, bandage (filled). All delegated items are listed as open in the README.
- Second round: import is a line glyph like share; every filled cut is one line weight at every size
  (halo = 3 weights; gaps follow the curve; 15 front-part gaps became `data-halo`, dots included);
  fingerprint has an S core (fourth round); person-key carries the key icon; ? gap = ! gap; icons-inside-icons audit in `embedded.mjs`. Fifth round: person family on person's proportions with one lower-right badge bite, faces centred, cart wheels on the bar, ten fingerprint candidates in `explore/` awaiting a pick. Open: the outline's geometric overlap cut is 1.5×
  the line above 24px.

## Icon quality pass (2026-10-03–04, branch `claude/icon-library-quality-pass-009345`)

- Whole set reviewed in 32 groups; 20 icons fixed (filled slivers, islands, negatives, broken
  cuts; bluetooth-off's arm along the slash) and back in review. Spec "Quality pass, 2026-10-03";
  sheets and to-confirm list in `docs/research/icon-review/2026-10-03/README.md`. Generator: a
  `gap` with `stroke="none"` cuts out whole. Typecheck needs `npm run build` first in a new worktree.
- Second round: filled knockouts and cuts follow the size curve (slash gap via `slashGap`);
  newspaper/receipt parted the same way. Owner is reviewing every icon on
  https://claude.ai/artifact/4sGs7JYAfNQexTPW9TQR9w; read its `reviews` collection
  (ArtifactData) and act on fix/replace rows next.
- Owner review round applied (2026-10-03): 186 sources changed in six parallel passes plus
  integration (spec "Owner review round, 2026-10-03"); all in review. Round 2 on the same page
  ("Redrawn this round" filter) saves to the `reviews2` collection. Open owner questions are listed
  in the spec's partition notes (agent icon needed?, bold outline, gallery/images, usb notches).
- Filled story (2026-10-04, owner-chosen; research `docs/research/icon-review/2026-10-04/`): fill the
  body only, parts keep their outline drawing, marks inside containers, knockouts sawn at edges.
  41 more icons changed (spec "The filled story, 2026-10-04"); the review page's "Redrawn this
  round" filter now covers both rounds (204 icons, `reviews2`).

- Fills and pens (2026-10-04–05, branch `claude/new-icons-updated-fills-b6d86d`): secondary parts stay
  lines; the document fold is exact at every size (`data-shift`, `data-part`); filled lines follow the
  size curve; halos and `data-halo` use the overlap cut; marks on folded pages sit bottom-left; one
  pen/pencil shape plus a new `pen`; Fluent's eraser. Spec sections from "Secondary parts stay lines"
  on. Review page rounds `reviews2`–`reviews6` (round 6, bot-guard and signature, not yet reviewed).
  Open: the 26 replace verdicts and other non-fill notes listed under "Still open from reviews2";
  whether compose and file-pen's slim pen gets the clip too.

## Corner radius audit (2026-10-03, same branch)

- Note: `docs/research/radius-audit-2026-10-03.md` (604 reference captures mined, 2,464 Area
  corners measured at both densities). Applied: Standard curve 24px 4 -> 5 at both densities
  (`radius.ts` xs and dense sm); nested shapes concentric with a floor of `radius-control-xs`
  (Segmented items, Input actions, NumberField steppers, AlignmentPicker cells), so compact
  Segmented is 24 r5 / items 20 r4 (was r4 / r2). DESIGN_SYSTEM.md's nested rule updated.
- D1-D7 applied (owner, 2026-10-03; table in the note): surfaces 12 at both densities (compact
  rows in floating surfaces 24 r8), one-line Alert / banner / Toast 10 (compact 8), Tooltip
  compact 8, Kbd 6 everywhere, Card concentric with its media (16, compact 12), Breadcrumb
  plate 5, whole-pixel swatch and split-trigger corners. Families keep their status.
- Roundness (2026-10-03): `roundness` axis, −12…+12 in 2px steps (owner: no odd steps; show
  each component from 0 to pill). `clamp(0, min(family, h × cap) + offset, h/2)`: offset in
  `emit/base.ts`, caps move with it (`radius-shift` in all 44 cap expressions), floor 0.
  Gallery: Roundness slider; `roundness.html` lays each family out square -> pill with magnified
  corners and the inset arithmetic. Dialog cap is surface + 4, palette = surface, so both step
  by 2. All even (owner): 24px -> 6, `radius-floor` 4 for nested shapes, menu rows 8 (border
  left out), 2px rounding for swatches, checkbox, split trigger and caps.
- One corner setting (built 2026-10-03, branch `claude/corner-radius-segmented-slider-0a6b56`,
  uncommitted): the `radius` axis is `sharp`, `2` … `14`, `pill`, named by the md Button's corner
  (default `8`); the roundness axis and the families Subtle…Rotund are gone. Corner = setting ×
  height ÷ 32 in even pixels, min 2 (`emit/base.ts`), so all heights go square / pill together;
  surfaces 0, 2, 4, 8, 12, 16, 20, 24 (24 at Pill), Card = surface + inset − 4, Dialog = surface + 4;
  nested floor min(4, setting); floating-surface rows up to a pill, surface ≤ row pill + inset (20).
  Badge, Chip, Count, Switch: pill by default, `pill={false}` (`--rounded`) follows. Checkbox and
  square Avatar cap at 7/16 (rounded square at Pill). Preset ids are one number (`0` = Sharp, …, `pill`). Gallery Radius is a Select; `roundness.html`
  is the Corner radius page. 8 reproduces the previous values (swept both densities). Open: small
  boxes repeat values between neighbouring settings (24px: 2 at 2 and 4; 6 at 8 and 10).
- Pills (2026-10-04, same branch): `data-area-pills` lists the components drawn as pills (button,
  field, segmented, chip, badge, count, switch, avatar; default chip badge count switch avatar),
  `Theme pills`, gallery Pills row; `pill` props are three-way, Avatar `shape` unset by default.
  Floating-list rows use `radius-list-row` (pill only at Pill), lists `radius-list` (rows + 4).
  Corner radius page has "Components by group". Open: list surfaces lag other surfaces from 10 up
  (Menu 16 vs Popover 20 at 12); compact list rows plateau at 10.

## Review page and new components (2026-10-04, same branch)

- `review.html` (gallery nav: Review): `REVIEW_BATCHES` in `component-status.mjs`, specimens at 1:1.
  Batch "In review": Alignment picker (reopened: responsive grid, hover preview, sizes removed) and
  Disclosure. Batch 1 of new components (owner pick): Custom Select, Tag picker, Date picker, Drawer
  + confirm dialog, listed as planned; each needs captures in Claude in Chrome first.
- Alignment picker measured 2026-10-04 in Claude in Chrome (owner's Figma file, selection only):
  `captures/alignment-picker/figma--auto-layout-alignment--{rest,hover}--light.json` and Area's
  `area--default--{rest,hover}--light.json`. 88 x 56 default (min cell = 16 glyph), no hover fill,
  preview glyph in fg-muted. Open: per-cell tooltip like Figma's. Chrome tip: the injected
  area-capture.js must match `capture-compare.mjs --fingerprint` (091bb143); copy JSON out with a
  full-viewport button + clipboard (base64 output is blocked); select nodes with the page's `figma`
  global, never edit.

## Batch 1 new components and the alignment picker plate (2026-10-04–05, branch `claude/alignment-picker-backplate-962951`)

- Alignment picker: the soft `bg-hover` plate is back under the hover preview glyph (owner).
- Built, on the Review page, in review (each spec lists open questions):
  - `CustomSelect` (select-only combobox; Select's chrome plus ghost; Menu rows with icons,
    descriptions, check, group labels and rules). Notion Share-popover captures.
  - `TagPicker` (multi-select: Badge tags in an Input-chrome field that wraps; Menu rows with a
    check; create on type; Backspace removes). Notion select-property editor captures.
  - `DatePicker` (field opening a Popover: typed date Input, plain Calendar, Clear row). Notion
    date-property editor capture.
- Avatar demo image (`apps/docs/public/images/david-tee.jpg`) is now the owner's crayon drawing,
  square-cropped to full height with the green bus's face centred left to right (owner, 2026-10-05).
  - `Tag` (2026-10-06): Notion's tag (20, 14 regular, radius 4, Notion palette in light, muted ×
    with a concentric hover plate); Tag picker uses it. Review page now uses the gallery's tiles.
    Disclosure divided rows 16 → 10 (shadcn's rendered accordion). Tokens: new semantic tones `pink`
    (pink family, full block) and `gray` (warm cast, tints + inks only), light/dark, contrast-checked;
    `brown` is a new palette family
    (generated from orange, `MUTED_SCALES`, owner 2026-10-06); Tag has 10 tones, dark tints are the tone
    ink at 20% (option 1).
  - `ConfirmDialog` (alertdialog on Dialog, 420 wide, focus on Cancel, async confirm) from ChatGPT's
    "Delete chat?" (opened from a chat menu and cancelled with the owner's OK; nothing deleted).
  - `Drawer` (native modal sheet from end / start / bottom, sm 384 / md 480, Dialog's anatomy)
    from shadcn's Sheet. Dialog now passes `role` to its `<dialog>`. 2026-10-06 (owner): `actions`
    variant (row / stacked) and `modal={false}` (manual popover, Notion side-peek behaviour);
    ConfirmDialog keeps Dialog's 16/24 title and 16 inset (owner likes it; four references agree).
  - Batch 1 is complete (all five in review). shadcn Sheet and all Area tiles captured 2026-10-06.
    ChatGPT's confirm file is not saved: reopening the delete confirm was refused by the permission
    check; the owner decides whether to re-capture.
- Claude in Chrome: `visibilityState` reads `hidden` even when the window renders; trust the DOM,
  not lagging screenshots, and click by `find` refs (a stale screenshot once opened a property
  menu instead of a value). Docs dogfood fails on main (icon-page inline styles; separate task),
  so the dev server only shows a fresh `node apps/docs/scripts/build.mjs` after a restart; the
  hidden browser pane doesn't run rAF (DatePicker's select-on-open looks broken there).

## Component gallery (2026-10-02, branch `claude/component-gallery-theme-99e822`)

- `index.html` is the component gallery: one grid of tiles per family (alphabetical, tiles in
  specimen-group order, labelled `Group / value`), a left Nav that scroll-spies the canvas, and
  a right Theme panel (Mode, Density) built from Panel, PanelRow and Segmented. The review
  gallery (`gallery-components.html`: Pass review, approval batches) is retired (owner) and
  redirects here; `pass-status.mjs` and `APPROVAL_BATCHES` are kept but no page reads them.
- Theme isolation: the controls write `data-area-theme` / `data-area-ui` on `#gallery-canvas`
  only (saved as `area-gallery-theme`, restored before paint). The rails inherit the root
  defaults. Section and tile labels pin `data-area-ui="default"`; tile frames use
  `radius-base-container`. When measuring compact here, read the canvas scope, not `<html>`.
- Layout (owner, 2026-10-03): modelled on Cursor; rails pinned to default density and radius 10
  (owner 2026-10-04; were compact), resizable Panels (nav 200, 160–360; theme 240, 200–400; rows stack
  their labels below 296, where "Compact" stops fitting beside its label),
  widths saved as `area-gallery-rails`. Theme rows are horizontal Fields with Segmented; the
  bar reads "Theme · Canvas". Canvas ground neutral 25 (dark neutral 975); 8 for canvas margin,
  row and column gaps.
- Tiles: 5:4 (owner 2026-10-04), title top left, all one size, columns as many as fit at `--docs-tile-min` 280 (3 at
  1440, 5 at 1920). Owner 2026-10-04 (Frame Supply reference): tile inset 12, view margin 24 / 32,
  every specimen at 0.8 at most and scaled down to fit (`src/gallery/fit.ts`; fluid specimens laid
  out at view / 0.8, widened until nothing truncates). No 2x2 tiles; smallest scale 0.18 (Figma
  properties panel recipe). Tile frames read `--docs-tile-radius`, resolved outside the canvas.
- Alert corners (owner asked 2026-10-03): consistent by role, per alert.md: in-place 12
  (`radius-container`), banner 6 (`radius-control-sm`, OpenAI and Primer 6), flush 0. Open.
- Add a control: an entry in `apps/docs/src/gallery/controls.ts`. Add a family: `src/pages.mjs`
  plus its tiles in `gallerySpecimenTable()` (build.mjs). No approval batch is needed now.
- Verifying in the hidden browser pane: rAF and ResizeObserver don't run while the pane is
  hidden; take a screenshot to force a frame before reading scales.

## Disclosure (2026-10-02, branch `claude/disclosure`): in review

- New family: `Disclosure` (plain = Notion toggle: leading chevron in a line-height square, title
  column, chevron hover plate; divided = shadcn accordion: trailing chevron, rule between items,
  underline hover) and `DisclosureGroup` (single open by default, `multiple`, `value` /
  `defaultValue` / `onValueChange`, headings at level 3, regions named by triggers). Sizes sm
  14/20 and md 16/24 (default, Notion). Closed content is `hidden="until-found"`.
- Evidence: `captures/disclosure/` (Notion toggle, ChatGPT sidebar section, 10 Area tiles), Figma
  from `captures/panel/`, shadcn source @ 295a1f1. Spec `docs/specs/disclosure.md`; cohesion
  audit fifth pass. Open for the owner: a filled caret for plain (Notion's) vs Area's outline
  chevron. Unverified: product dark, rendered shadcn, on-screen dark paint.
- Capture tip: on localhost pages post captures to a local relay with `fetch`; product pages
  still need the clipboard button (a full-viewport button catches the click wherever it lands).

## Compact pass: tokens, rows and floating surfaces (2026-10-01, branch `claude/family-compact-pass-150bc8`, PR #36; merged with main's phases 6–7)

- Owner: compact is a proportional step-down of the whole set (`data-area-ui="compact"`), UI type
  12/16, rows 24, corners one step down; checked against vscode.dev until Cursor is measured.
  Note with tables: `docs/research/compact-pass-2026-10-01.md`; captures in
  `docs/research/captures/compact/` (14 vscode.dev, 3 Figma, Area compact after).
- Tokens: `COMPACT_TIERS` md 28/8/16/4 at 12/16, sm icon 16, xs 12/16; new density roles
  `ui-row` (32/24), `ui-row-inset` (8/6), `ui-dense` (0/1); `gap-row` 12/8; `inset-surface-sm/md`
  12/16 and 8/12. Text scales along the UI ramp (compact 12/16, 12/16, 14/20).
- Radius: the radius axis publishes `radius-base-*` and `radius-dense-*` (a compact tier reads the
  curve's value for its painted height); `emit/base.ts` derives `radius-control*`,
  `radius-container`, `radius-small`, `radius-row` from them and `ui-dense`. Leaves registered,
  derived tokens not.
- Rows read `ui-row` / `ui-row-inset` (inset.css, Menu, Nav, Tree view, Combobox, Command palette,
  Select picker); Popover gap and Dialog corner read `inset-surface-md`, Toast `inset-surface-sm`.
  Default density renders exactly as before (verified live).
- Comparison page: https://claude.ai/artifact/ULwhW84UswgMc9NY1dBLci (republish from the
  scratchpad builder with `packages/styles/dist/area.css`).
- Round 3 (smallest-first, owner): compact marks 16/16/20; Badge, Count and Kbd inner values are
  functions of their height (default identical, compact md drawn as default sm); inline Code
  floored at 12; Toast block inset derived so the last control is concentric (compact 32 tall).
- Round 4 (owner: equal insets): trailing plates end as far from the end as from the top, trailing
  ink ends on the glyph edge; fixed Nav plain counts, Tree view and Nav row actions (concentric),
  mark-height literals in inset.css, Alert's phantom grid gap (default action 14 -> 6) and insets,
  the banner Badge, the compact sm field action. A sweep script in the session checks all tiles.
- Round 5 (controls): inputs and controls already scale via the control ladder; new layout roles
  `ui-stack` (Field label gap 6/4) and `ui-cluster` (Toolbar inset and gaps, horizontal Field 8/6);
  choice rows keep the 24px WCAG target. Start and end equal-inset sweeps: zero mismatches.
- Round 6 (containers): Card inset/step, Panel sides (surface insets) and gaps, Property list and
  Table cell padding step down one rung; component values written `default − diff × ui-dense`.
- Round 7 (conversation and tools): Message, Composer, Code block, Command palette search row step
  down; bubble corner = Composer corner. Calendar compact 32/28 (Notion), default 36/32 kept.
- Round 8 (sweep): fixed 8 / 16 / 12 / 20 gaps across the gallery read `ui-cluster`,
  `inset-surface-md` or step one rung; Code block header action 4 / 4. Default verified against
  HEAD (11,584 elements; 120 intended differences in 14 tiles).
- Merge with main (phases 6–7): main's S21a C held marks under compact; the owner's later
  proportional direction steps them down (16/16/20). Main's titles-hold rule (H-7 A), Input's
  4px action ring (B-7 B), `border-float` and the pruned tokens are kept.
- **Compact evidence audit (2026-10-02, PR 37):** `docs/research/compact-evidence-2026-10-02/`
  classifies all 119 compact values (22 measured, 81 rule-only, 11 conflicts, 4 picks) and pins
  how antd, Material, Spectrum, Carbon and Primer step down. Applied R1–R8: row glyph edge 8,
  tooltip sides 8 / corner 4, Panel md and Color picker hold 16, xl 40 / 12, `ui-row-gap` 2 / 0,
  Dialog 12 / 12. Code block corner 12 / 8. Owner rule: values follow measured data and system
  coherence; picks are adjustments. Open: Cursor capture, a Figma dialog and sectioned popover.
- Measuring at compact: tiles that pin `data-area-ui="default"` don't follow the root switch;
  filter by `closest('[data-area-ui]') === <html>` before reading values.
- Round 9 (2026-10-02, second both-density sweep): choice groups and cards, Chip/Badge groups,
  Box field, Panel labels, Tabs sm and panel, Command palette hints, Code block gaps now step down;
  default identical (0 gallery differences). Remaining holds are listed in the compact note.
- Closed 2026-10-02 (owner): changed families keep Complete; R9–R12 keep what ships. Next:
  retry the Figma dialog and sectioned popover in the owner's Chrome; Cursor stays unmeasured
  (vscode.dev stand-in).
- Cursor web measured (2026-10-02, owner's Chrome): 25 captures `captures/compact/cursor-web--*`,
  note `compact-evidence-2026-10-02/cursor-web.md`. Matches control-md 28/8/6, label column 30,
  menu inset 4, palette search 40, badge 16/4; conflicts (owner's call, nothing applied): composer
  inset 12, separator 5/1/5, 24-control corner 6, row gap 1, icons 14. R11 keep. Chrome hand-off: the
  local relay was refused this session; the clipboard button works with the window hidden.
- Cursor desktop + Figma measured (2026-10-02): 55 Cursor captures (`cursor-app--*` Agents window,
  `cursor-ide--*` IDE, no folder opened) via Cursor relaunched with `--remote-debugging-port=9222`
  and CDP (owner quits Cursor first); 5 Figma (Share dialog, Edit text style popover) in Chrome.
  Note `compact-evidence-2026-10-02/cursor-desktop.md`. Confirms xs 20/6, label column 32, flush
  menu rows; reopens R9 (popover inset: Cursor and Figma 16, Area compact 8) and weakens R8
  (Figma dialog 16 sides). Owner applied both: Popover compact inset 12 (held), Dialog compact
  16 / corner 16; plus standard dense xs corner 3 -> 4 (Cursor 20px buttons). Family pass results
  in cursor-desktop.md. Then (owner) Menu separator 6/1/6, compact 5/1/5; Prompt suggestion rows
  compact 40 (the compact composer's height, was 44). Dark: 48 Cursor Dark captures (Cursor's
  theme switched for the session, settings restored from backup); Area's dark sits inside the
  range, no change. Both-density sweep (54 docs pages): no unlisted holds; fixed Popover's compact
  corner 8 -> 12 so its close stays concentric (capped at radius-base-container; default unchanged
  under every preset). Toast with actions measured on vscode.dev (matches compact). Live
  before/after page: https://claude.ai/artifact/UsB2z9j8wAexzae2ffCYRm (scratchpad builder:
  specimen.html + before/after CSS). Still unmeasured: chat code block, dark tooltip. Prompt
  suggestions' offset below the composer now 24 / compact 16 in the demos (owner question).
  Inset audit (owner): horizontal text inset now reads 1cap everywhere (the 1lh fallback gave 5px
  sides without text-box; Chrome unchanged, Textarea too). Then (owner): `gutter-*` tokens removed
  (consumers rewritten: table 12/8 literal, Slider range field and Field label from the inset rule,
  grouped Select text ends on the chevron box, docs chrome from space tokens; UI-scale page explains
  derived padding); inset rule rounds to whole pixels (`--_inset-start/end`); Badge joined the
  shared rule (text side reserves a 4px box: h/2 - 2; dot/icon/media use their boxes) with 0 pixel
  differences. Gallery sweep: only sub-pixel rounding plus the intended Select and Slider changes.
  Composer autosize fixed: native field-sizing, script fallback (refits across density switches). Figma
  pages stall the extension when the Chrome window is hidden: ask the owner to bring it forward.
- Chat code block (2026-10-02): GitHub Copilot, one throwaway chat (owner OK). Corner 12 matches
  Area's default; Copilot is 14px default density, so compact still rests on Figma Dev Mode. No change.
  Still open: a dense chat code block (Cursor needs an agent run) and Cursor's dark tooltip.

## Start here (next session)

**Reconciled with `main` (2026-10-01, owner: "take this branch's side for the conflicts").**
PR 32 (a parallel phases 6–7 from `claude/component-work-continuation-aef804`) is merged into this
branch. The 126 conflicted files keep this branch's version; from `main` this branch keeps what
merged cleanly (its 19 dark captures and `docs/research/dark-pass-2026-09-30.md`, 20% dark
shadow ink, no Card halo in dark, NavSeparator ref, neutral Field validation, gated reveal rules)
and ports by hand the dark Tooltip (#282828 + 5% white inset), the tooltip popover-border fix and
the gated-hover test (the four reveal rules were split to pass it). Kept from this branch where
the two differed: `border-float` (not `edge-float`), `items` for collections, Input
`leadingIcon`, Card `layout="thumbnail"`, Presence without `xs`, Code/Token booleans,
single-value-axis exception, `mark-*` only (no `inset-surface-*` yet; revisit in the compact pass).


- **State:** the 2026-09-29 audit is implemented: 238 of 239 findings done, every one of the 91
  owner picks applied (JSON statuses; page https://claude.ai/artifact/HPeEX5JVpgzugs4uJMQV7i,
  version 14). Phases 6–7 are in the PR from branch `claude/component-work-51c375`.
- **Done in PR #36 (see "Compact pass" above): compact density for the whole set (H-4).** The
  notes below are the brief it started from. One switch,
  `data-area-ui="compact"`, should tighten every component; never per-instance `size="sm"`.
  Today compact reaches control heights, type and icon gaps; marks hold on purpose (`mark-*`,
  S21a). Still fixed: menu and list rows, floating-surface insets (Popover, Card, Dialog, Panel,
  Toast), group spacing, Tabs/Table/Calendar/Composer frames. Work family by family with dense
  captures: vscode.dev needs no login (built-in browser, paste `area-capture.js`; fingerprint
  091bb143), Figma and Notion through the owner's Chrome (Claude in Chrome blocks long or
  query-string-like output, so read values in chunks of ~18). Rows and floating surfaces first.
- **Owner preferences this session:** dark mode as close to #000 as possible (dark page is
  neutral 975); go with recommendations unless breaking; breaking changes need an explicit yes.
- **Runtime theme switching:** Chromium can keep stale `light-dark()` colours after a live
  `color-scheme` flip; force one restyle (THEMING.md). Measure contrast only after a reload or
  restyle.
- **Checks:** `npm run build`, `npm run typecheck`, `npm test` (19,590), `node --test
  packages/react/tests/*.test.mjs` (205), `npm run test:contracts`, `npm run test:consumer`,
  `npm run lint:icons`, `npm run build:docs`, `npm run audit:page -- --check`. The dev server
  (`.claude/launch.json`, port 4391) rewrites `dist`; if a check flakes, rebuild and re-run.

## Audit moved into the repo (2026-09-29, branch `claude/cool-kirch-9facec`)

- The audit lives in `docs/research/audit-2026-09-29.json` (source of truth: 239 findings with
  route, status and resolving PR; 21 rules / 32 choices and 59 family calls with options,
  recommendation and `pick`; owner decisions D1–D4; docs drift; checks). The original eight
  reports are in `docs/research/audit-2026-09-29/reports/` (evidence with file:line refs).
- `npm run audit:page` regenerates `docs/research/audit-2026-09-29.md` (committed; `--check`
  verifies it) and the decisions page in `.cache/audit-2026-09-29/` (`index.html` + `area.css`
  from `packages/styles/dist`, so run `npm run build` first). Page templates (specimen markup,
  CSS, script) are in `docs/research/audit-2026-09-29/page/`.
- Page: https://claude.ai/artifact/HPeEX5JVpgzugs4uJMQV7i (new link; the old "Area Audit
  Decisions" artifact is frozen). Republish with `files: { "area.css": ".cache/audit-2026-09-29/area.css" }`
  and the page URL as `url` — the page alone is ~250 KB.
- Owner picks (2026-09-30): the recommended option on all 91 choices (32 rule choices, 59 family
  calls), recorded as `pick` in the JSON (D5); every rule is `decided`. Page republished.
- Phase 1 done (2026-09-30):
  - **S1** field focus: `field-focus-color` = `focus-color`, new `field-focus-halo-color` (focus at
    14%) on Input, Textarea, Select, NumberField, InputGroup; Composer keeps the quiet neutral edge
    via `composer-focus-color`. Verified live: light #004cb0, dark #c1d9fd, both with the halo.
  - **S2** weight 500: docs rewritten to match the code (DESIGN_SYSTEM, typography, alert, panel,
    calendar). No CSS changed.
  - **S3** corners: radius axis token `radius-concentric` (0 at Sharp, 1 otherwise) scales the
    distance in Card (all sizes and well), Composer, Message, Prompt suggestions, Toolbar,
    Segmented track and the ColorSwatch shape. Verified live: Standard unchanged (card 24/28,
    composer 16, toolbar 16, segmented 10), Sharp 0 everywhere. DESIGN_SYSTEM radius rule rewritten
    (S3b). F-1 stays partly open: a small card still derives from the md control radius.
- Phase 2 done (2026-09-30):
  - **S5** off greys: Slider rail and range rail, Progress rail → `edge-control` #e2 (as Switch);
    Slider thumb edge → `edge-control-hover` #d4 (as Checkbox/Radio). Spinner track unchanged, so
    E-22 is partly open.
  - **S6a** Badge soft neutral and Chip input → Count's 6% translucent plate (hover 10.7%, press
    12.3%; dark 10/22.6/27.9% white). **S6b** Message actions drop their fg-muted override.
  - **S7a** Composer and Code block edge → Card edge (neutral 100 / dark 750); Composer hover →
    `input-edge-hover`. **S7b** documented (Card #ee with halo, Table frame #e2).
  - Verified live in the gallery (computed values). DESIGN_SYSTEM "Shared state paint" and the
    edges paragraph rewritten; specs updated by a subagent pass.
- Phase 3 done (2026-09-30):
  - **S4** per-tier radius (6/8/10) on Input, Textarea, NumberField, Select (`--_radius` per size)
    and InputGroup (`--_group-radius`); Segmented track takes the tier radius, items concentric
    inside (md 8 around 6; was 10 around 8); Calendar days control-md 8 (F-12).
  - **S8** joined-control seams keep #e2: written exception in DESIGN_SYSTEM (docs only).
  - **S9** Alert close is a ghost sm Button with the Area glyph (tinted: tone ink, 12% ink plate);
    Chip remove uses the Area glyph; `onDismiss`/`dismissLabel` on Chip and Dialog (old
    `onRemove`/`removeIcon`/`removeLabel` and `onClose` are deprecated aliases). Demos and
    pages.mjs moved to the new names. Tests: `packages/react/tests/audit-rules.test.mjs`.
  - Also F-6 (ColorPicker inner rules → border-decorative) and G-18 (prompt-suggestion dismiss sm,
    pressed plate).
- Phase 4 done (2026-09-30):
  - **S10** Surface axis roles `shadow-card` and `shadow-float` (none at Flat); nine floating
    literals and Card's halo read them; Table frame on `stroke-width` (keeps its edge at Elevated);
    cohesion test now asserts the role. Tooltip and the Toolbar floating bar keep own recipes.
  - **S11a** density token `gap-row` (12) puts every icon row's label at 36: Menu, Palette,
    Combobox, Select options, and Nav via `inset.css` (row gaps live there, not in nav.css).
    **S11b** Nav/Tree inset focus ring; Breadcrumb ring on its plate. **S11c** nested row controls
    hover with `bg-hover`.
  - **S12** quiet Kbd = string shortcut (Geist 12/16 400 muted, danger row ink); "Esc"; keycap in
    any Button `currentColor` 14%.
  - Verified live (computed values); gallery "before" review demo still pins the old 8 menu gap.
- Phase 4 follow-up: a quiet Kbd in a menu takes the text end inset (inset.css reserves the
  keycap box only for `--on-color`) and has no border: ends 11 from the row like a string.
- Phase 5 done (2026-09-30):
  - **S13** menus check-only (MenuItem `radio` → menuitemradio; ModelPicker uses it); value
    pickers plate + check (Combobox sets `data-selected`); gallery Selected tile and Composer mode
    menu moved off raw data-selected.
  - **S14** density gap sm/md/lg → 6 (default); Button reads tokens; Button group and Toolbar stop
    overriding child gaps; layout uses of the gap tokens pinned to space-8/space-4 (Card header,
    footer, overlay pad, horizontal Field, Alert/Toast row, Slider range, Breadcrumb items, Alert
    actions, Kbd chords). Unused `--_group-gap` / `--_toolbar-gap` declarations remain.
  - **S15a** Segmented thumb `light-dark(bg-surface, bg-component-active)` (dark #3f on #28).
    **S15b** neutral soft Split button = soft Button group recipe.
- Branch `claude/cool-kirch-9facec` merged as PR 31; its JSON sessions are now "PR 31 (phase N)".

## Audit phase 7 (2026-10-01, branch `claude/component-work-51c375`, in PR)

Every remaining open fix and picked family call, family by family; statuses are in the audit
JSON (session "this branch (phase 7)"), with `note` on anything left partly done.
- Buttons and Toolbar: ToolbarSize context; soft selected edge; a menu button that's open shows the
  pressed plate; a disabled seam is drawn by its enabled neighbour; a fully disabled group dims as a
  whole; Kbd `on-emphasis` merged into `on-color`; Button `defaultSelected`/`onSelectedChange`.
- Fields: Select picker icon and checkmark drawn as Area glyph masks; options use the Menu row model;
  field actions are height − 8 with concentric corners; read-only and disabled paint; InputGroup
  context; Textarea lg removed; NumberField read-only hides steppers, Escape cancels a scrub.
- Choices and marks: new `SliderRange`; Slider RTL and Shift+arrow ×10; Chip Backspace/Delete;
  Indicator `hidden`/`label`; ChipGroup role group; Avatar renders a span; Presence xs removed.
- Navigation: `MenuSub` (nested submenus); one 1s typeahead; Breadcrumb ellipsis with `items`
  opens a Menu of links (D-19); `NavGroup nested` steps rows in one Tree view level (D-20, applied
  in inset.css, which owns row padding); MenuSearch deprecated (D-22).
- Overlays: `Toaster`/`useToaster`; `useHoverIntent` shared by Tooltip and Hover card (mouse and
  pen, focus opens at once, one Escape handler; E-18); Dialog and scrim fade and scale over 150ms on
  the motion axis (E-19); `PopoverClose`, PopoverTitle `level` (`false` in Hover cards; E-8); review
  rows for complete families and dead demos removed (E-26, H-24).
- Surfaces: Calendar default is `surface` (bare class draws it; `plain` resets; F-21); Property list
  panels at sm (F-28); CardTitle/Panel/Calendar heading levels; TableLink; sort headers.
- Conversation: demos use the placeholder vocabulary and author "Assistant" (G-23); Composer action
  slots are `<fieldset disabled>`; CodeBlock copy state.
- System: title-xs; Token deprecated in code (H-25); loops scale from the duration tokens (H-20).
- Owner said go with recommendations unless breaking (2026-10-01): every value callback passes
  `(value, event)` (event optional where none exists); names follow `aria-label` (own element) /
  `<part>Label` (sub-part) / `label` (visible text), collections are `items` — old props kept as
  deprecated aliases (rule in DESIGN_SYSTEM "CSS, manifest and React"); BoxField caption outside a
  Panel is Field's label; field leading glyphs stay muted when invalid; F-1 keeps the owner's 22.
- Docs-only calls recorded in the specs (C-20, C-21, C-32, D-16, D-23, F-26, F-31, F-32, G-26).
- S21a: `mark-sm/md/lg` (16/20/24, held in compact) on the density and ui axes, read by Badge,
  Count, Switch, ColorSwatch, Presence and the Indicator count; evidence from vscode.dev (no
  login; captures `docs/research/captures/*/vscode--*`). A surface-inset role waits for compact
  surface captures. H-9 closed.
- 2026-10-01, owner go-ahead: H-13 renames (breaking): Button `align` start|end, IndicatorAnchor
  `overlap` rectangular|circular and `inset` (was `compact`), Card `layout="thumbnail"` (was
  `compact`), Switch tone axis removed for the `--area-switch-color` hook.
- S21c first dark pass: ChatGPT dark read live in the owner's Chrome (theme switched, then restored
  to System; `docs/research/captures/baseline/chatgpt--dark-tokens--2026-10-01.md`). Owner prefers a
  near-black dark mode: dark `bg-page` is neutral 975 (#020202, was 900), dark scrim 50%.
- Composer Stop: owner confirmed it is the stop square (screenshot); no capture needed.
- Dark pass done (H-5): all families swept in dark; new `border-float` role (dark neutral 650) for
  floating frames; docs theme switch forces one restyle (Chromium kept stale light-dark() colours
  after a runtime color-scheme flip; THEMING.md documents it for consumers).
- Next (owner, 2026-10-01): a full compact version of every component, set once with
  `data-area-ui="compact"` rather than per-instance `sm` (H-4). Needs dense evidence per family:
  vscode.dev works without login; Figma and Notion through the owner's Chrome.

## Audit phase 6 (2026-09-30, branch `claude/component-work-51c375`, in PR)

- **S18** loading keeps focus: Button `loading` = `aria-disabled` + `aria-busy` + `data-loading`,
  clicks dropped (no implicit submit), full ink, spinner fills the tier icon box. Composer `loading`
  (`busy` deprecated): field stays editable, Enter doesn't send, send becomes Stop (`onStop`,
  `stopLabel`). Stop's filled square is the pilot `stop` icon; ChatGPT's stop state is **not
  captured** (needs a sent message; ask the owner, e.g. a temporary chat).
- Component glyphs: `gen-pilot-icons.mjs` exports rects and filled-circle glyphs; `glyphPaint`
  (`stop` solid, `more` fill) read by Glyph.tsx. Icon sessions: this touched the generator.
- **S16** one floating engine: Hover card on `useAnchoredPosition` (start, 8); `.area-popover-anchor`
  and the `popoverAnchor` manifest entry deleted; Combobox list on the engine (4, ≥224, ≤324);
  Select's native picker flips, ≥224, ≤324, plate-only focus (B-5 B supersedes the 09-24 no-flip
  call); ToolbarOverflow = ghost icon Button + Menu of MenuItems (breaking); menus from a toolbar
  command clear the bar by 4 (`clearToolbar`, shared with SplitButton); InputAction hint is an
  AnchoredTooltip. Verified live (gaps, alignment, flip, focus, paint).
- **S17** API vocabulary, four slices, renamed props keep deprecated aliases (rule in
  DESIGN_SYSTEM "CSS, manifest and React"):
  1. Callbacks and open state: Segmented `onValueChange(value, event)` (+ `name`/`form`, group
     `disabled`, reset), Checkbox `onCheckedChange`, events on Switch/Slider/Chip/Tabs; Dialog
     `open`/`defaultOpen` (opens without a trigger); Hover card `open`/`defaultOpen`/`align`/
     `offset`/`delay`; Tooltip `closeDelay`; Popover manifest side `bottom`; CodeBlock `onValueChange`.
  2. Manifest axes: Kbd `size: sm|md` + `variant` (CSS `--sm`/`--md`), Code/Token booleans,
     Badge tone `inverse`, Tabs/Table default `md`; single-value axes and forwarding props are
     written exceptions.
  3. Names and slots: MenuItem `icon` (demos converted), pickers let `aria-label` win (ColorPicker's
     inner controls follow it), group `aria-disabled`, ColorSwatchPicker no preselection,
     AlignmentPicker `soft` (was `surface`), ColorPicker `variant: surface|plain`.
  4. Fields and wrappers: `style` on the shell with `className` (Input, NumberField, Combobox),
     NumberField `invalid`, BoxField `readOnly`, ModelPicker `triggerProps`, ScrollToLatest
     `buttonProps`, Message default author, `--area-composer-inline-size` hook.
  Left (in the JSON `progress` notes): `(value, event)` in Combobox, ColorField, ColorPicker,
  Calendar, NumberField, BoxField, Composer; ContextMenu uncontrolled; label vs aria-label and
  slot/collection renames (H-14); Button toggle controlled-only.
- **S19** Alert/Toast one tone set in Badge order, Alert neutral icon muted (#666 on #f7, 5.36:1);
  Indicator's danger default is a written exception. **S20** Indicator count 12/16/500 ("99" on a
  32px avatar checked live). **S21b** started: `--area-opacity-disabled` replaces 16 literals.
- JSON statuses and `audit-2026-09-29.md` regenerated; the artifact page is **not republished** yet
  (owner said keep working; read the live page first when republishing).
- **S21b** done (2026-10-01): `--area-opacity-disabled`; `--area-scrim` (a themed literal alias:
  13.3% light, 65% dark; `literal()` now takes `{ light, dark }`); 4 dead tokens pruned
  (badge-bg, badge-fg, badge-tracking-wide, radius-nested); 48 hover rules plus 6 split paint rules
  under `@media (hover: hover)` (focus, `data-hover` and hover-to-reveal stay outside; Tree view row
  actions got the missing `hover: none` fallback, H-17); z-* parked (components stack locally).
  Palette ramps and primitive ramps are kept even where unused.
- **S21a** blocked on evidence: the 16/20/24 marks don't map to one tier ladder, and the only
  compact evidence (Notion and Figma checkboxes, 16) says marks hold. Needs compact captures of
  Badge, Switch, ColorSwatch, Count, Kbd, Presence and surface insets before mark-*/inset roles.
- **S21c** needs the owner to switch product themes for a dark capture pass (overlays, Card first).
- Composer's Stop glyph still needs a ChatGPT capture (owner declined for now).

## Audit medium fixes, batch 1 (2026-09-29, branch `claude/component-audit-progress-60ca4b`, uncommitted)

- Owner decisions from the audit (emphasis roles; fix all of section 1) are recorded on the
  "Area Audit Decisions" artifact with their status; before/after page: "Area Audit Progress"
  (https://claude.ai/artifact/DUUr5tgGFccjFaKNnhStzj). No system rule (S1–S21) or family call is
  decided yet.
- Fixed (no taste call): B-2 Select rests without shadow-1; F-11 circle calendar days hover to
  bg-component-active; D-5 disabled tree rows dim to 50%; B-8 InputAction pressed/disabled paint;
  E-7 a triggered Dialog takes aria-label on the native dialog; E-8 (partly) PopoverTitle labels its
  Popover (no PopoverClose, title still a fixed h2); C-9 RadioGroup and F-13 Calendar reset with
  their form; B-12 Combobox submits the option value through a hidden input and resets; B-13 IME
  Enter guard in Combobox and NumberField; C-10 Slider aria-valuetext from its readout; A-12
  icon-only Button keeps children as its name. Tests in `packages/react/tests/audit-medium.test.mjs`;
  specs (select, calendar, tree-view, input) and DESIGN_SYSTEM updated. Form resets verified live.
- `node --test packages/react/tests` fails on Node 26 (directory argument); use
  `node --test packages/react/tests/*.test.mjs` (166 pass after `build:docs`).
- Next (owner, 2026-09-29): restructure the audit workflow before more fixes:
  1. Move the audit into `docs/research/audit-2026-09-29.md` (or .json + md): every finding ID,
     severity, status (done PR 28 / done batch 1 / partly / open), the 21 system rules and 59 family
     calls with options and recommendation, and owner picks. Data source today: the "Area Audit
     Decisions" artifact's FIXES / DRIFT / SMALL arrays and S-cards.
  2. Generate the decisions page from that file with a script; publish Area's stylesheet as a
     separate file (`files`), not inlined (the inlined 590 KB made each republish cost ~350k tokens).
  3. Then one phase per session: owner picks → implement ~10 fixes or ~3 rules → docs → page update.
     Broad reading (spec drift sweeps) goes to subagents.
- Default accent is now blue (owner, 2026-09-29; was indigo): `ROLE_SCALES.accent` and
  `DEFAULT_SELECTION.accent`. Focus follows the accent (`tokens/src/semantic/aliases.ts:181`), so
  rings are blue (#004cb0 light, #c1d9fd dark). Blue now equals `info`; accepted. Whether focus
  becomes its own `focus: neutral | accent` role is still open (S1 field focus reads it either way).

## Audit, emphasis roles and fix-first (2026-09-29, branch `claude/component-audit-visual-guide-ac7bc4`, uncommitted)

- Whole-library audit (8 parallel audits, 239 findings) published as the "Area Audit Decisions"
  artifact (https://claude.ai/artifact/6mjomgM6ZogMfoHX6BvFXR): 21 system decisions, 59 family
  decisions, 99 fixes, docs drift. Reports were kept in the session scratchpad only.
- **Emphasis roles (owner):** accent is no longer a component variant. New axes `action` and
  `selection` (neutral | accent, default neutral; `tokens/src/axes/emphasis.ts`) switch role
  tokens derived in `emit/base.ts` (`action-solid`, `fg-on-action`, `selection-solid`,
  `fg-selection`, `selection-surface`, `-band`, `-edge`…). Action = solid neutral Buttons (and
  Split button, send); Selection = checked/on/filled/current marks. Row plates, Segmented thumb,
  soft/outline/ghost Buttons stay neutral. `tone="accent"` removed everywhere; single-value tone
  axes dropped (Checkbox, Radio, Chip, AlignmentPicker, Calendar, Slider, Progress, Spinner,
  Count, Nav). Gallery "Tone / accent" tiles became "Selection / accent" and "Action / accent"
  (scoped `data-area-*`). DESIGN_SYSTEM "Emphasis roles" and THEMING updated; per-family specs
  still mention accent tones (drift).
- **Fix-first applied:** Button group hover edge and solid children (A-1/A-2), Tree selected row
  under hover (D-4), dark code rules (G-3: dark code ground 850, inline Code faint edge),
  reduced-motion Progress (E-9), Pill caps on uncapped shapes and Card (H-1; Sharp is still
  decision S3), required edges on `stroke-width` (H-3, F-5), RadioGroup generated name (C-8),
  Calendar unavailable days focusable via aria-disabled (F-9), tooltip/hover-card Escape no
  longer closes the parent surface (E-4), Model picker on Menu's trigger path (G-11). Consumer
  fixture updated; `test:consumer` passes again. Families keep their Complete status.

## Owner direction

- **Icon sessions open with the owner's decisions** (owner, 2026-09-28): before drawing, list
  the decisions pending for the next icon batches, with options and a recommendation (the
  "To settle with the owner" section of `docs/research/icon-inventory.md` and open questions
  below). Work starts once they are made.

- Visual-first: get every component and variant exactly right from measured evidence
  (ChatGPT, Notion, Figma, Cursor, Untitled UI, Fluent), then systematize tokens.
- Lighter UI: regular-weight titles, few sizes/weights/colors, one variable per distinction.
- Area draws its own stroked icons at 1.125px (`--area-weight-icon`).
- A compact density of the whole system is planned for dense products (Cursor and other
  IDEs, Figma, Notion). Dense sizes (24/28px) go to compact density, not new component sizes.
- The documentation site is hidden. Work happens in the gallery pages until the owner
  asks to populate the docs.

## Process (read before component work)

- `docs/COMPONENT_ADAPTATION.md` (process), skills `area-component-build` and
  `area-visual-language` (`.agents/skills`, linked from `.claude/skills`).
- Capture: `apps/docs/public/area-capture.js` (checksummed, with a fingerprint check);
  `npm run capture:compare`. The Edge extension truncates results at about 900 characters
  (read in chunks), background tabs stall async scripts, and products are read-only (ask
  before switching a product's theme).
- Specs: `docs/specs/` (indicator, icons, typography, PRIOR_DECISIONS); baseline
  `docs/research/BASELINE.md`; captures in `docs/research/captures/`.

## Current state

- **Gallery:** eight pages with a nav: components, typeRamp, iconography, color, scale,
  radius, surface, motion. `index.html` and `gallery.html` redirect to the components page.
- **Type ramp (applied):**
  - text 12/16, 14/20, 16/24; titles 20/28, 24/32, 32/40; titles fixed in compact;
  - small controls 14/20 at default density (12/16 only under compact, `density.ts`);
  - weight 400 everywhere except labels on fills (500).
- **Icons:** 529 sources in 64 batches, 130 approved, the rest in
  review; rules in the `area-icon-construction` skill, record in `docs/specs/icons.md`. Latest: the
  whole-set audit (2026-10-01, `docs/research/icon-audit/`: coverage against Fluent, Lucide,
  Phosphor, Hugeicons and SF Symbols, 50 icons cleaned up and back in review, owner questions by
  batch) and batch 61, the bot cast (`agent-cast.py` in `docs/research/icon-review/2026-09-29/`).
  2026-10-02 (branch `claude/icon-work-c10522`, PR 35): the audit's owner questions drawn,
  then the owner's rounds. Rules now in the skill: multiples keep Phosphor's geometry as Cursor's
  open L; "a gap is information, never style" (flat slash in the outline, shapes cross whole, no
  stylistic openings); dots by role (⌀1.5 detail, ⌀2 mark, ⌀3 badge); aliases (`data-alias-of`);
  `pin` renamed `location`. Batches 62 and 63 (coverage rounds 1 and 2, 35 + 42 icons) recorded;
  every priority and secondary gap from the audit's coverage list is drawn (folder-zip as batch 64, Fluent's zip, branch `claude/icon-work-867413`, redrawn closer to Fluent on `claude/icon-work-b0302f`; there too: the four open items (file-code, vault, circuit-board, call-end; sheet 33) batch 65 (7 kept of the build queue after the owner cut the niche ones, sheet 34), the cross-library relevance audit (`docs/research/icon-audit/relevance-2026-10-02.md`, all 5 systems; owner: judge by use, keep the niche list) and batch 66, its 32 build-next icons (sheet 38); then the size-curve fix for filled icons (`filledUniform`) and the mark pass over every +, ×, ✓, !, ?, dot, slash and arrow (15 icons fixed, spec "Mark pass", sheets 39a–b); blocks as four equal blocks, image family re-laid (sun dot top right), basket redrawn, chip on x.5, knockouts exit square at edges (generator), slivers removed set-wide (`slivers.mjs`); cleanup round and owner picks in the spec, sheets 20–31; open items: the 2026-10-02 README). Tools: `--parts` drift report, `sheets.mjs` explainers. Review
  sheets and open decisions: `docs/research/icon-review/2026-10-02/README.md`; rules write-up
  `cursor-rules.md` there.
  Filled is "more ink, never a negative" (skill). Reference sheets: `icon-refs.mjs` (SF Symbols
  local only, via `sf-render.swift`).
  - Sources: `apps/docs/assets/area-icons-pilot/` (`npm run icons:pilot`, `npm run lint:icons`,
    `--report`, `--audit`). The lint checks the grid, the diagonal lattice, keylines, the
    gap and counter scale, acute corners, filled gaps, and live area.
  - Review: `gallery-icons.html`, grouped by `batches.json` with owner status and a
    whole-set grid per batch; open questions go in `explore/`.
  - Batch 1 (core) is approved except items back in review; batches 2–13 are in review.
  - Components drawing Area glyphs: Badge dismiss, NumberField steppers, TreeView chevron
    and check, Composer send (`glyphs.ts`, `Glyph.tsx`, with sizes on the size curve).
    Fluent remains elsewhere and in demos.
  - Remote review: render a sheet with headless Edge (see the batch 5 note in the spec).
- **Indicator (pilot component):**
  - 6px dot; 16px count with 10/14 text, weight 500;
  - 1px surface cutout;
  - counts centre on the corner (`compact` is opt-in); dots centre on the icon corner;
  - tabs reserve space after the label; circular owners sit 2px outward.

- **2026-09-26 (branch `claude/component-variants-audit-fc1ee4`, uncommitted):**
  - gap audit of 13 design-system catalogues: `docs/research/component-gap-audit.md`,
    summarized in `docs/COMPONENTS.md` (Gap audit section);
  - ColorPicker Figma pass (`docs/specs/color-picker.md`, 11 Figma captures): ten-row width,
    16px pill tracks, ringed thumbs, eyedropper, Hex/RGB/CSS/HSL/HSB value row, header slot;
  - Calendar, new (`docs/specs/calendar.md`, 7 Notion captures): single/range/multiple,
    two months, bounds, APG grid keyboard; gallery tiles use the new `1x2` span;
  - later passes: Calendar neutral tone, 12/16 days, circle/tile days, markers, week strip,
    Schedule composition; ColorPicker views (spectrum/grid/sliders), OKLCH, contrast band,
    preview, save; `scripts/gen-color-grid.mjs` generates the palette grid;
  - captures from pages that block the script: paste it, then hand results over the
    clipboard (`pbpaste` needs `LANG=en_US.UTF-8`) or a local `postMessage` relay
    (COMPONENT_ADAPTATION.md, "Browser tools");
  - neutral-by-default sweep: Checkbox, Radio, Chip and AlignmentPicker gained a `tone`
    axis (neutral default);
  - **cohesion audit** (`docs/research/cohesion-audit.md`): every family accepted before the
    evidence process re-checked; 37 new specs; shared state paint (row plates, disabled,
    fixed ink, neutral markers, one floating lift, one label weight) written into
    DESIGN_SYSTEM.md and the skills; 20 families reopened for review; `check-token-refs.mjs`
    in the styles build and `packages/react/tests/cohesion.test.mjs` guard the rules; Untitled
    UI values pinned in `docs/research/untitled-ui-reference.md`; 23 ChatGPT baseline captures;
  - **second and third passes (2026-09-26/27):** 77 Notion and Figma captures and 424 Area
    recaptures; every audited spec carries them. Every open question is settled in the audit
    ("Second pass" and "Third pass" sections): dark neutral alphas solved against the page
    rung, `border-divider` role, Kbd filled and concentric inside Buttons, Switch travel,
    Segmented muted ink, Card container radius and divider edge, Select `soft`, Button group
    full-height seam, Panel all-soft rows, and more;
  - **gallery:** Pass reviews removed at the owner's request (`cohesion.tsx` deleted). Tiles
    are grouped per family (Default, Variants, Tones, Sizes, Layout, Content, States, Behavior,
    Variant × tone; `specimenGroup` in `apps/docs/scripts/specimen-names.mjs`). Every
    non-default manifest value has a tile; extra tiles live in
    `apps/docs/src/demos/gallery-variants.tsx`.

  - **Card (2026-09-27, In review):** layouts vertical, horizontal (40 / 60, media start or
    end by order, stacks below 480px via a container query), compact, immersive; `CardMedia
    bleed`; size (12/16/24 corners, 6/8/12 insets); linked cards (`CardLink` stretched over the
    card, edge-step hover, card focus ring, `CardOverlay reveal`); CardHeader, CardOverlay,
    well, CardList; eight templates in a Templates gallery group. Appearances were removed at
    the owner's request (a later system-wide pass); their evidence stays in
    `docs/research/captures/card/`. Spec: `docs/specs/card.md`. Paint pass: neutral 25
    media, edge #ee, faint two-layer shadow; type audit added tracking, `CardValue`,
    `CardCarousel`, a well that stacks its contents, and space reserved beside bottom overlays.

  - **Overlay behavior (2026-09-27, In review):** `trigger` on Popover, Menu and Tooltip
    (native popover top layer, `popovertarget` on button triggers, JS `computePosition` with
    flip and shift, menu button keyboard, tooltip delays and hover bridge, 150ms motion).
    Spec `docs/specs/overlay.md`; tests `packages/react/tests/overlay.test.mjs`; gallery
    `behavior-*` tiles. Tooltip is Complete; its behavior was approved in batch 17.

## Batch 11 Chrome pass and Kbd corner (2026-09-28, branch `claude/kbd-button-refinement-21fa0c`)

- Owner: Kbd "looks too sharp", "thought kbd had a stroke?". Corner 4 → 6 (`--_radius`), no longer
  concentric in Buttons (was 2 at every size); Tooltip takes max(own, concentric). Kbd moved back to
  In review. The stroke is not applied: `GalleryReviewKbd` shows it as a proposal (surface fill +
  `edge-control`). Evidence: Notion and ChatGPT inline hints have no edge (ChatGPT forces
  `!border-0`); Figma's keyboard-shortcuts panel outlines each key (1px 70%, corner 2); Untitled rings.
- Batch 11 side by side recorded in `pass-status.mjs` (Button vs Figma Share, Notion, ChatGPT;
  Button group vs Figma's Present pair; Kbd). Button and Button group unchanged, now officially
  complete; Kbd awaits the owner's decision on the stroke and approval of the corner.
- Owner follow-up: 6px keycap corner everywhere as a rule (token `radius-control-sm`); Kbd
  Templates tiles show it in twelve hosts; Input suffix now centres a keycap (inset.css).
  Open: menus and the command palette show shortcuts unboxed (quiet, as Notion and Figma);
  Escape renders as the ⎋ glyph where ChatGPT and Notion write "Esc".
- Batch 11 approved (Kbd complete as shown). Batch 12 (Text entry) side by side recorded: Notion's
  search and invite fields, Figma search, ChatGPT multiline fields; no paint change; specs' stale
  resting shadow corrected; 51 Area tiles retaken. Input back to In review (Kbd suffix fix).
  Open: Textarea lg is barely distinct from md (same 14/20 and 12 inset).
- Batch 12 approved (date picker: a Popover holding only a Calendar hugs it). Textarea inline
  inset follows Input's per size; gallery date field = Input + Calendar in a Popover (`anchor`).
- Batch 13 (Select, Combobox, Field): no changes; visual passes written; side by side with
  ChatGPT's settings dropdown (rest, hover, open menu) and settings row, saved after the owner
  brought the Claude tab group's window forward (a hidden tab never reaches idle).
- Batch 14 (Checkbox, Radio, Switch) side by side recorded; no code change. ChatGPT switches (off /
  on, rest / hover) saved. Open for the owner: Switch off fill #d4 is darker than ChatGPT (≈#e6) and
  Notion (≈#db); Checkbox / Radio sm equals md except the label gap since small text became 14/20.
  Specs' stale control shadows corrected. Combobox (batch 13) still awaits approval.
- Owner: Switch off track lightened (#e2, hover #d4, local to Switch; fill-toggle unchanged for
  Slider); Checkbox / Radio sm removed. Batch 14 back to ready. Batch 15 side by side recorded, no
  change (Slider sm kept: row height differs).
- Checkbox / Radio card rebuilt from owner references + shadcn Choice Card: control at the end,
  chosen card outlined 2px in the checked colour, `layout` row / tile (tile grid 144 min), Radio
  gained card, leadingVisual and caption. Both remain In review.
- Batch 14 approved. Batch 16: Table compared with Notion's table view (returns), Card's 09-27
  Chrome pass recorded; no change. Card awaits approval. Dev server hang: `apps/docs/dist` held
  an iCloud duplicate ("… 2.html") whose read blocked readSnapshot; it cleared after ~80s.
- Card (owner): one text/button column 4 inside the media inset; corner = default Button radius +
  column distance (sm 18, md 20, lg 24); footer on the column; transport footers centred;
  immersive text on two insets. Card stays In review.
- Batch 17: visual passes written for Dialog and Hover card from the gallery + captures on file;
  live Chrome check blocked (tab hidden again). Open: Dialog's corner under Card's new rule
  (16 by the close vs 24 by the footer buttons).
- Clipboard hand-off failed once (clipboard held other content); the postMessage relay page
  (scratchpad relay.mjs on 3197, window.open + postMessage) works from Notion.
- Chrome was a background window (`visibilityState` hidden): rest captures and clipboard worked,
  hover states were not retaken. Local captures leave through a relay on 127.0.0.1 (CORS `*`).

## Batch 17 live check (2026-09-28, branch `claude/components-work-continuation-3d0d7d`)

- Started from main at PR 24 (`7b5ec4c`). Dialog and Tooltip compared live with ChatGPT in Claude in
  Chrome and recorded in `pass-status.mjs`; new capture `dialog/chatgpt--close-button--hover--light`.
  ChatGPT's tooltip re-measured identical to the 09-25 file. No CSS change.
- Dialog corner decided: stays 16 (set by the close, 8 + 8). ChatGPT's corner is concentric with
  neither its close (12 + 8) nor its pill footer button; Card's rule stays Card's. Owner deferred
  the call ("do whatever you think is best").
- Hover card: still no live side-by-side. The Chrome window went hidden again after the relay popup
  opened (the relay opens a window; close it, then ask the owner to bring Chrome forward).
- Relay for captures: scratchpad `relay.mjs` on 3201. `.claude/launch.json` has `autoPort` (3000
  is held by another session's server).
- Owner round: Dialog body bleeds by the focus ring (a full-width field's halo was clipped);
  chosen Checkbox / Radio card = 1px edge in the checked colour (no 2px ring); batch 13 approved
  (Combobox Complete); Card title + description join (baseline to cap 15 → 11.6) and the last line
  ends at its descent (md 12 → 16 below the baseline). Card stays In review.
- Badge group Chrome pass: the owner's Notion has no multi-select, so a public page
  (thomasfrank.notion.site) was measured: gap 6 between lines / 8 between tags (was 4 / 4, Primer).
  Badge group back to In review. Captures from a hidden window leave through the relay by
  `window.name` + navigating the tab to the relay (popups need a visible window).
- Batches 15 and 16 approved (Chip, Badge group, Card Complete). Batch 17 type checked against the
  captures; Hover card description stays 14 (owner, over Notion's 12). Palette footer plates now 8 on every side.
- Hover card live (Notion sub-page preview) and batch 18 live (Notion context menu and search,
  ChatGPT search palette, first capture) recorded; no CSS change. Batches 17 and 18 ready for
  approval. Open: both products draw the palette larger than their menus (corner 16–20, rows
  36–48); Area keeps the list model (12 / 32).
- Chrome must stay uncovered (macOS reports a covered window as hidden). ChatGPT clears
  `window.name` on navigation, so use the popup relay there (needs a visible window).
- Palette footer: plates 8 on every side; the Move label 6 from the ↓ plate (was 2).
- Batch 19 live on ChatGPT: composer and suggestions unchanged; new captures of a suggestion's
  hover (5% wash + ink lift, which Area does not follow) and the user message's hover actions.
  No CSS change; ready for approval.
- Batches 17-19 approved (Hover card, Context menu, Command palette, Message, Prompt suggestions
  Complete). Batch 20 live on ChatGPT: picker and scroll button unchanged since 09-26; new capture
  of the scroll button's hover (no paint change). No CSS change; ready for approval. Open: both
  ChatGPT controls use muted ink (trigger 16 #8f, glyph #5d) where Area's Buttons use default ink.
- Owner: all neutral ghost / outline Buttons a step lighter for consistency: ink = fg-default
  mixed 75% toward fg-muted (#56 light, 7.3:1; #cf dark, 10.8:1); selected toggles keep body ink.
  This settles batch 20's ink question.
- Card (owner): step 8, so text and controls sit 16 from the edge on every md card (14 / 20 at
  sm / lg), corners 22 / 24 / 28; carousel items on the title's column with 14/20 item titles;
  ghost header controls centre on the title's cap; a card in a well is a compact 44 row. Card
  back to In review.
- Batches 16 (Card again) and 20 approved. Batch 21 live on Notion: view tabs and topbar path
  unchanged; new hover captures (view tab, path item: 5% warm wash, ink fixed, as Area). No
  change; Tabs and Breadcrumb were already Complete.
- Batch 22 live: ChatGPT inline code (first capture) and code block, Notion menu rules. No change;
  Code block ready for approval (the last family in review). Open: ChatGPT's code block uses a 24
  corner and 12/20 code where Area keeps 12 and 14/20 (owner decisions).
- The dev server restarted on port 3000 (same worktree) after the app stopped 51597.
- Code block pass (owner: lighter ground, more vibrant colours): `INVERSION.code.light` = white, so
  the vivid syntax rungs moved 550 → 500 on their own (all ≥ 4.6:1); inline Code and `token-bg`
  keep #fafafa via `bg-stripe`.
- Batch 22 approved: every family in the approval batches is Complete.
- Next: the owner's call (docs site, dark themes, compact density, or new components).

## Avatar photo, initials, Calendar cleanup (2026-09-28, branch `claude/component-variants-gallery-f433f2`, uncommitted)

- This branch fast-forwarded to main at PR 15; a parallel batch 4 pass was dropped and only its
  new pieces re-applied. Owner approved them: Avatar initials 12 / 14 / 16 by size (Notion 14 on
  32); Irene's photo `apps/docs/public/images/irene-yamaguchi.jpg` (owner-supplied, replaces
  `chip-avatar.png`); the avatar badge shows one initial in its 16px disc; dot placement kept.
- Calendar (batch 7, owner): Schedule time list on the grid's rhythm (md rows 4 apart, 13 from each
  side, the calendar's height, shared lift; `align="start"` was pulling the plate onto the rule);
  week strip 12 all round; the two-month tile is a new full-width `4x2` gallery span.
- Batch 7 approved (Calendar). Batch 8 (Panel, Number field, Box field): Claude in Chrome side by
  side with Figma's Design panel; Panel section rules now sit midway (16 below the last field, the
  next title's cap 16 below the rule, via `(row - 1cap) / 2`); Number field and Box field unchanged.
  Panel is Ready for approval; the other two were already approved and are now officially complete.
- Batch 9 (owner feedback): Color field opacity sized to content with "%" anchored at the end (plain
  NumberFields keep "%" after the number); Select single-line with ellipsis, in-group text runs to the
  chevron box; InputGroup visual + Select joins like visual + Input; Property list tiles at 280 (240
  cannot hold hex + opacity at 14px). Gallery-wide check: no clipped input or select text.
- Color swatch (batch 9, approved): solid neutral-50 edge drawn as the swatch's background, layers
  1px inside concentric (radius - edge), corner 20% of the side, Area's own pixel checker (2 x 2 SVG
  mask, 5 cells, meets the edges). Swatch-picker cells concentric with it.
- Batch 10 (Color swatch picker, Color picker, Alignment picker): Claude in Chrome vs Figma's picker
  and Alignment grid; picker opacity sized like Color field, channel fields hug their digits, alpha
  checker 3 rows; a stale 2026-09-24 slider block that overrode the picker's 16px tracks removed.
  Questions: Figma's split translucent chits; Alignment grid sized to the layout (88 x 56).
- Panel (batch 8, approved 2026-09-28): insets 12 sm / 16 md; headings and the bar are rows whose button has one
  field gap above and below (8 / 12, Figma 8 / 8); actions one field gap after the fields; panel text and
  gaps step by tier (sm labels 12/16, gaps 8; md 14/20, 12), shared with BoxField and PropertyList via
  --_panel-*; md size tile shown at 280 (default width stays 240).
- The dev server rebuilds only when a source file's content changes (touch is ignored) and copies `public/` then; restart it after changing an image.

## Count and Banner (2026-09-28, branch `claude/component-banner-count-81af92`, in review)

- **Count** (new, `count.css`, `Count.tsx`, manifest `count`, spec `count.md`): plain (default,
  Notion) / soft (Primer, 6% black translucent plate), neutral / accent, sm 16 / md 20, 12/16
  tabular, `max+` via `count-format.ts` shared with Indicator, hidden `label`. Nav and Tabs demos
  use it.
- **Banner** = Alert `layout="banner"` + `flush` (spec `alert.md`, Banner): OpenAI 12 / 16 inset,
  44 tall, corner 6, flex row, link at the end on the inset. Alert moved Complete → In review; new
  batch "Counts and banners".
- Captures: `captures/count/`, `captures/alert/*banner*` (OpenAI business and Daybreak, Primer). Route
  for public pages in the built-in browser: paste the script, put captures in `window.name`, then
  navigate to a 127.0.0.1 relay page that POSTs them (popups open in the same tab there).
- Chrome side by side done (Notion board counts, OpenAI Daybreak); open: Count text 14 (Notion) vs 12;
  dark theme; no target product showed a banner. `npm run test:consumer` fails on an old
  `Panel size="xs"` in its fixture (unrelated).

## Batch 4 approved, batch 5 Chrome pass (2026-09-28)

- Owner approved batch 4 (Count, Alert with banner). Count stays a pill.
- Batch 5 (Avatar, Indicator, Badge): Claude in Chrome side by side done and recorded in
  `pass-status.mjs` (Figma avatars, bell and AI label; Notion person and workspace avatars, help
  dot, tags). No change to the three families; awaiting owner approval.
- Avatar in Chip: the initials overflowed (Chip used `control-sm-text`, 14 since small controls
  moved to 14/20); now `control-xs-text` like Badge, and the slot is `aria-hidden`. Chip moved
  Complete → In review. Avatar and Chip demos use Irene Yamaguchi (group: Irene + teams).

## Batch 5 approved, batch 6 Chrome pass (2026-09-28)

- Owner approved batch 5 (Avatar, Indicator, Badge).
- Batch 6 (Loading): transient states caught with a MutationObserver installed alongside the
  capture script; ChatGPT and Notion clear `window.name` (COOP), so their captures leave through
  the clipboard (injected button, real click, `LC_ALL=en_US.UTF-8 pbpaste`). Skeleton now takes
  ChatGPT's 10% / 16% grey and 3s linear shimmer (Figma agrees); Spinner unchanged (owner's 1s
  over ChatGPT's 2s). Progress: no product bar found again; not validated.
- Owner feedback: Spinner redrawn as SVG masks with round caps, stroke 1/8 of size (lg 3); a
  2.5px md option waited in `GalleryReviewSpinner` (since removed). Skeleton: rectangle 4px corner, `animated`,
  `lines`, wrap mode (children + `loading`), list tile; `skeleton.test.mjs`.
- Skeleton rethink (owner chose option A from `research/skeleton-rethink-survey.md`): shapes block
  (default) / text / circle; `rounded` and `rectangle` removed; wrap paints the child (utilities
  layer); compositions omit control placeholders.

## Gallery tiles and batches 6-7 (2026-09-28)

- The tall single-column tile (1x2) is gone (`GALLERY_SPANS`): Calendar tiles are 2x2 (two
  months 2x3), Count nav 2x1, every Skeleton tile 2x1. The Pass review's 2x copy now has the
  tile's content width (it collapsed full-width specimens). A DOM audit found no clipped tiles.
- Port 3000 serves a different worktree (`icons-branch-strategy-a94020`); this branch is on 4331.
  The dev server reads `pass-status.mjs`, `component-status.mjs` and the capture folders once at
  start: restart it after changing them, or the Pass review shows stale phases.
- Batch 6: Progress validated against Figma's AI-credits meter (open: Figma's tracks #f5 / #e6
  are lighter than Area's shared rail #dd). Batch 7: Popover validated against Notion's Share
  popover; Calendar against Notion's search Date filter (month label now 500). Batch 6 approved.
  Chrome tip: Notion's menus open reliably with synthetic pointer events dispatched to the
  element (`pointerdown`/`mousedown`/`pointerup`/`mouseup`/`click`); zoomed tabs misplace clicks.

## Owner feedback round (2026-09-27, branch `claude/component-gallery-status-4b51ac`, uncommitted)

- Message action plates align to the text / bubble edge; Card carousel 18.3 under the header;
  Command palette footer hints are working buttons (↑ ↓ Open Close).
- Panel: sizes sm / md only, rows fill the width, `actionColumn` (Figma recipe), width 240.
  Rule: a divider is never darker than its container (Panel, Code block → `border-decorative`).
- Toolbar: pressed = Button selected fill; track painted as Segmented (stroke, no shadow plate).
- Alert fills mixed 50% to surface, brighter icon rungs (Toast icons too); text ink kept (4.5:1).
- Avatar count centred on the circle edge; Calendar 36 / 32 cells, 12/16 numbers, `fixedWeeks` off.
- Nav from ChatGPT / Notion captures (`captures/nav/`): items default ink, labels 12/16 muted, 12
  between groups. Open: Menu's label still 14/20.
- Spinner 1s, track = arc ink 25%, reduced motion slows; Skeleton text keeps its line box, 4
  corners. Survey: `docs/research/skeleton-spinner-code-slider-survey.md`.
- Eight Complete families moved to In review (status file). Headless screenshots:
  `scratchpad/shot.mjs` pattern (Edge + CDP). Relay for Chrome captures: postMessage page on 3199.
- Claude in Chrome round 2: 37 captures (Figma split tools, sliders, design-panel rows, library
  swatches, divider; ChatGPT code block, textarea, stacked field, mode radio cards, colour field;
  Notion link preview). Not found in the owner's pages: inline code, a badge group; skeleton and
  spinner only appear while loading.
- **Approval batches** (`APPROVAL_BATCHES`, 21 batches of 2-3): phases audit → visual pass →
  Chrome side by side → owner approval; gallery leads with the current batch, officially complete
  at the bottom. Batch 1 (Toolbar, Split button, Segmented) is Ready for approval.
- Round 3: one size per gallery tile (7 families split; rule in AGENTS.md); Split button menus
  placed by `useAnchoredPosition` (were CSS anchor, misplaced); toolbar separator lighter
  (`border-decorative`). Batch 2 side by side done: Nav, Menu (labels now 12/16, back to review)
  ready; Tree view officially complete (approved earlier, unchanged). Batches 1-2 await approval.
- Round 4: Nav titles from ChatGPT (14/20 500 muted; Menu keeps 12/16), Nav recipe tile
  "sidebar in context"; batch 3 side by side (Alert vs Notion callout, Toast vs Notion toast).
  Ready for approval: Toolbar, Split button, Segmented, Nav, Menu, Alert, Toast.
- Toolbar: track group removed (Segmented in the toolbar, joins its roving); Figma tools are
  icon-only ghost SplitButtons (no drawn divider, 1px gap). `toolbar-context.ts` makes composite
  controls roving items inside a Toolbar.

## Merge and audit round (2026-09-27, branch `claude/component-variants-audit-fc1ee4`)

- Committed this branch's work and merged `origin/main` (22 commits: inspector and Figma
  properties panel, product components, Dialog/Popover/Menu/Toast/Button passes). Main's passes
  won their conflicts; Card, overlay behavior (`trigger` on Popover/Menu/Tooltip) and the fixes
  stayed on top. Not pushed.
- After the merge: Alert takes Toast's inset (40 tall, controls 6 from the corner); Chip's
  remove is a concentric circle 4 inside the pill; Slider hover keeps the rail; the large and
  interactive Table tiles lost a doubled wrapper; CommandPalette and Combobox no longer scroll
  the page on mount (the gallery jumped ~35,000px on load). Pass reviews for Card, Table, Chip,
  Alert and Slider were in `apps/docs/src/demos/reviews.tsx` (removed 2026-10-01, audit E-26 / H-24).

## Next (historical; superseded by the audit phase sections at the top, and Combobox is Complete)

1. Owner: review the 20 In-review families in the grouped gallery and confirm completion in
   `apps/docs/src/component-status.mjs`. Slider, Separator and Panel (Complete) changed after the
   owner accepted them.
2. Owner: two candidates the evidence raised but that were not started: a borderless (ghost)
   Select trigger (Notion, Figma), and Card as a link with hover actions (Notion, Figma).
3. Product dark themes need the owner's go-ahead; then recapture the changed families dark.
4. Owner: review Calendar and the ColorPicker pass; decide whether ColorField adopts the
   picker's surface-gap divider.
5. Next gap after overlay behavior (audit order): custom Select listbox, then Combobox.
6. Owner: confirm the size model (scale 12–20px, recommended) and the 12px glyphs in
   Badge and NumberField (`docs/specs/icons.md`, fifth pass).
7. Icons: batch 4 (alignment) per `docs/specs/icons.md`; replace the remaining Fluent
   families and move Area's marks to 1.125px at the same time.
8. Compact density: 20–24px avatars, 24/28px rows (see the audit's Kept table).
## Tree view passes 2–3 (2026-09-25, in review)

Chevron plate 20px; row `actions` slot (`data-pinned`); chevron, icon and label on shared
columns (6px gaps, 22px indent); current-row marker removed; variant pass (Variants table,
Disabled row tile, full API). Open: Figma layers capture, layer-type glyphs and a lock icon,
screen-reader check of row actions. Spec: `docs/specs/tree-view.md`.

## Button pass 1 (2026-09-25, in review; reopened from Complete)

Labels 400 (solid 500), 6px icon gap at md/lg, no shadow; neutral ghost hovers with the
`bg-hover` wash, outline and tone ghosts one rung stronger; neutral soft keeps its stroke and
hovers with the wash plus a translucent border (≈235 / 224); Trailing icon tile added. 58 reference captures in
`docs/research/captures/button/`; spec `docs/specs/button.md`.

## SplitButton (new) and ButtonGroup pass (2026-09-26, in review)

Survey of 15 systems: standalone in Fluent, Material 3, Carbon, Atlassian; composition in
Primer, shadcn, Polaris, Mantine, Chakra; never a Button variant. SplitButton is standalone:
two Buttons, trigger width = height − 4 (Notion 24 at 28), full-height divider (solid: label
ink 24%; soft/outline: control line), Menu in a native popover anchored 4px under the end
edge; arrow keys, Escape and focus return verified. ButtonGroup divider is now full height
in `edge-control`. Specs: `split-button.md`, `button-group.md`. Unverified: dark, screen
reader, RTL divider. ButtonGroup has nine variant tiles.

Small controls (default density sm, 28px) now use 14/20 (owner delegated); captions that
borrowed the sm token use the caption role (text-xs), so they did not change.

## Menu pass (2026-09-26, in review; reopened from Complete)

Label column 36 (gap 12 via `inset.css`), hover/keyboard focus share the `bg-hover` wash,
danger keeps red text with a neutral hover, shortcuts in the UI font, Notion's two-layer lift,
and Menu now handles arrows/Home/End/typeahead (SplitButton reuses it). Divider 4 / 1 / 4
(Notion). `MenuItem checked` makes a checkable row (trailing check, or `indicator="switch"`
drawn display-only via `.area-switch__track[data-checked]`). Spec `menu.md`.
Open: submenu keys, a general menu trigger (overlay work).

## Popover pass (2026-09-26, in review; reopened from Complete)

Menu's lift, 320 preferred width, 16 section gaps; new `trigger` prop anchors a native
popover (4px, `side`, flips), moves focus in on open and back to the trigger on close.
Pass 2: description lives in the header (6 under the title), close on the title line with its
icon on the 12 inset, title cap 12 from the top; ladder 12 / 16 / 8 / 6. Spec `popover.md`.
Pass 3: close box 6/6 in the corner (half the inset, concentric radius), title centred on it
(cap 15), title strong (500). Open: same-size titles (Alert, Toast, Card) still regular.
Open: dark theme, arrow when the popover shifts, Dialog's title gap (8) vs Popover's (15). Capture route that works: the built-in browser
returns results in full; Claude in Chrome blocks encoded output, so logged-in captures were
saved as one JSON download per product (owner-approved) and split with a scratch script.

## Next (historical; the icon item still holds, the component items are superseded by the audit phase sections)

0. **Next icon session opens with the review sheets (owner, 2026-09-29):** send the six sheets in
   `docs/research/icon-review/2026-09-29/` (re-render first if sources changed; commands and the open
   decisions are in its README): the redrawn batch 44–60 icons, the bot agent cast (Agent, Builder,
   Researcher, Scholar, Guard A/B, Lead, Designer, Generator, Automator), six sunglasses, six goggles.
1. **Icons, 2026-09-29 (branch `claude/icon-refinements-stroke-7751a3`):** the owner's
   notes on batches 44–60 are drawn: 22 icons (spec "Owner round, batches 44–60"), all in review.
   Second pass the same day (stacks, bug-off legs, brain folds, VR, step-over). Open: the agent mark
   (Exploration sheet: bot in sunglasses with a fedora or a headset, infinity, the current hexagon),
   whether gallery's stack faces lower right like folders and files, and the rejected
   icons the owner has not commented on again (blocks, bandage, person-chat, binoculars,
   waypoints, toy-brick).
   Earlier (2026-09-28): the owner rejected the last refinement round (vault, blocks, clapperboard filled, check-check, bandage, case-upper and case-sensitive A, folders, bug-off, person-chat, binoculars, brain, waypoints, toy-brick, dumbbell, debug step-over, VR goggles, chef hat, chess rook): redo them, and show the owner candidates before settling. The 18 undrawn concepts have a decision sheet (spec "Refinement round" and the owner's pending answer; recommendations: draw plug-off, binary, cost tiers, chat-dashed, folder-dashed, goal, radar, broom, satellite; use existing for chat-question, file-diff, deck-chair, head-thinking; drop braces-dot, compass-check, bug-play, brain-thinking, file-pdf).
   Owner review on `gallery-icons.html` (In review lists what's open): the detail round (2026-09-28: lint floors relaxed, bank, banknote, crown, tree, paw, plane, git, rain, QR and the type family redrawn, overlap cuts evened; spec "Owner round: detail"); then build-queue batches 44–51 and 53–56 (the owner confirmed the system choices; the owner round after them redrew the agent family as Fluent's agents shape, chat-sparkle, search-off, square-list, dollar, id-card, newspaper, plane (side view), translate, text-size, banknote, bank, award, captions, variable, qr-code and boolean-exclude: spec "Owner round: decisions, agents, Fluent likeness"); then batches 57–60 (queue remainder, AI and people, leisure, debugger); still undrawn (need a new idea or the owner): chat-question, file-diff, plug-off, braces-dot, compass-check, bug-play, binary, cost tiers, chat-dashed, folder-dashed, goal, radar, broom, brain-thinking, deck-chair, satellite, head-thinking, file-pdf; batches 32–42 (the full-set roadmap, part 2 in `docs/specs/icons.md`: demo gaps, Figma tools 2 with the boolean operations as solid results, code and git, media, documents/money/awards, people, nature, type, keys; open: the booleans and contrast are solid exceptions in the outline style, filled tree reads as a club); batch 31 (weather, shapes and money: cloud rain and cloud lightning on cloud-download's open cloud, wind, star off, QR code on grid's squares, rectangle, ellipse, coins); batch 30 (nature and tools); the list family (bullet, numbered, checklist share rows 5, 8, 11); filled lines beside solids keep the icon weight; mark placement is set by the shape; batches 27–29 (AI and chat, Figma tools, commerce; open: unpin's cut); batch 26 (checkbox, checklist, bookmark remove, filter add, top panel, pushpin, palette); batches 24–25 (lists and sorting; view and tools; clear filters and the 1's sharp flag approved; the 2 and percent (Geist's 54° slash) revised; mark placement is set by the shape; filled lines beside solids keep the icon weight); batch 23 (call,
   reply/forward, sync, eraser, text align, indent/outdent, columns/rows, container remove);
   the negative-space round (graduation cap, bell, bell off, clipboard, car, watch: gaps on
   the outline's lines); batch 22; keyboard and repeat; batches 18–21.
   Rules: skill (Shared parts, Families, Filled variants: negative space on the outline's
   lines, only where fill is on both sides) and the spec's last sections; the lint checks
   dot sizes, the shared slash on `-off` icons and knockouts that never enter a solid.
   Batch 43 redrew thirteen dropped icons with one simplification each (skill: Fitting a dense
   idea at 16px). Process tools (2026-09-28): `icons:find` (does it exist?), `icons:geometry`
   (fillet, cut, behind, lobes, transform, gap), `gen-pilot-icons.mjs --only a,b` (a second,
   not a minute; near misses name the distance to fix), `icons:sheet compare out.png batch-NN`
   (beside Fluent), `icons:batch batch.json` (records a batch everywhere). The build queue from
   the owner's Cursor references is `docs/research/icon-inventory.md`.
   The drawing roadmap is done; what remains is the swap below. New rules this round: every
   cloud is the one shape (weather clouds moved up, rain hangs from the foot, the bolt crosses it
   with a filled-only `halo`); qr-code's `data-gap="aligned"`. Batch sheets:
   `icon-sheet.mjs filled out.png <icons…>`.
   The lint doesn't measure gaps within one path (paperclip's were solved by hand).
   `npm run typecheck` fails while the dev server rebuilds `packages/react/dist` (TS7016 on
   `@area/react`); rerun once the rebuild settles. Review filled variants with
   `node apps/docs/scripts/icon-sheet.mjs filled out.png`.
2. Icons: auto-position needs a new concept. Then swap the demo-level Fluent imports for
   Area icons, one family at a time with the owner's approval, and retire the Fluent map.
3. Components happen on branch `components`, in its own worktree session.
4. A stroke and type baseline across Cursor, ChatGPT, Notion and Figma (needs the owner's
   go-ahead for product dark themes).

## Verification (2026-09-27, historical)

As of 2026-10-01, 204 React tests and the consumer check pass (phase 7 section). On 2026-09-27 these passed:
- 19,491 token tests (contrast gate unchanged);
- 114 React tests, including `tone.test.mjs` and the new `cohesion.test.mjs`;
- typecheck, docs build and audit, manifest parity, token-reference check;
- 14 contracts, 4 preview tests, consumer check, capture checksums, `git diff --check`.

Unverified: cross-engine, screen reader, forced colors (execution), product dark themes, and
the third-pass changes in dark mode.

The docs build can fail with "Could not resolve @area/styles/manifest" while `npm run dev`
is rebuilding the styles package; rerun it.

About 284MB of ignored leftovers under `archive/` (old source caches and logs) remain on
disk; delete them manually if wanted.

## Dialog pass (2026-09-26, in review)

Close is a 32px ghost Button 8/8 in the corner (shadcn, Primer 8/8; ChatGPT 12/12), icon on
the 16 inset, title centred on it; title baseline to description cap 15 (Popover's rule);
Menu/Popover lift; scrim 13% black (ChatGPT) without blur; `trigger` opens a native modal
(verified: focus, Escape, scrim click, focus return). Spec `dialog.md`. Open: dialog title
type (references 14–16 at 500–600 vs Area 20/28 regular), dark scrim, AlertDialog.
Chrome capture route: downloads need "allow multiple downloads" per site (chatgpt.com now allowed).

## Type and radius pass (2026-09-26)

Every surface title strong: 14/20 compact (Popover, Panel, Alert, Toast), 16/24 standalone
(Card, Dialog; Dialog was 20/28). Descriptions 14/20 muted (Popover was 14/18). Role table in
typography.md. Dialog corner 16 = close radius + offset (concentric); radius audit in
dialog.md (Alert, Code block, Input, ColorSwatchPicker flagged, not changed).

## Toast pass (2026-09-26, in review)

Popover's numbers: 12 inset, icon 12/12, 40 tall with or without controls, last control 6/6
(concentric with the 12 corner), shared lift (Notion uses the same), strong title, muted
description (`area-toast__description`, manifest element added). Spec `toast.md`. Open: an
inverse (dark) toast like Notion's.

## NumberField pass (2026-09-26, in review)

Figma model: `scrub` takes the field's letter or icon (grip only for `true`), whole square is
the target; unit sits after the number (`field-sizing: content`), hidden beside Mixed/empty;
inspector demo is soft with X/Y/W/H handles. Spec `number-field.md`. Screenshot route for the
owner: `scratchpad/shot.mjs` (headless Edge + CDP, element PNG) then SendUserFile.

## NumberField pass 2 + Inspector (2026-09-26, in review)

Steppers are minus/plus nested 24px squares (press-and-hold repeat, out of tab order); no
resting shadow on Input, NumberField, InputGroup, Textarea, Checkbox, Radio (as Button).
New: PanelRow (two columns + trailing square), PanelSection `actions`, ButtonGroup
`fullWidth`, NumberField `grouping`; Figma Design panel recipe (`GalleryPanelFigma`). Specs
`number-field.md`, `inspector.md`. Panel is marked complete but gained these pieces; the owner
should re-review it.

## PropertyList (2026-09-26, in review)

New component (`PropertyList`, `PropertyListItem`, `property-list.css`, manifest `propertyList`,
docs page `property-list`): value + consumer buttons per row; handle in the panel inset (new
`grip` glyph); pointer drag with drop line, keyboard ArrowUp/Down/Home/End with focus kept and
a live announcement. Figma recipe's Fill section uses it. Verified with real events in
headless Edge (`scratchpad/plist.mjs`). Open: 8px small-panel inset is tight for the handle.

## Collapsible sections (2026-09-26, in review)

`PanelSection` `collapsible` / `open` / `defaultOpen` / `onOpenChange` / `summary`: h3 > button
disclosure, chevron in the inset on hover, summary while collapsed, heading-only sections
centred. Figma recipe sections collapse; Selection colors and Export added. Tests in
`dialog.test.mjs`; interaction verified in headless Edge. Dev server was stopped by the app
once; restart with preview_start "dev".

## BoxField (2026-09-26, in review)

New component (`BoxField`, `box-field.css`, manifest `boxField`, docs page `box-field`, spec
`box-field.md`): padding (horizontal/vertical, split per side) and corner radius (one field,
split per corner) on the PanelRow grid with a pressed toggle in the trailing square. Five new
package glyphs (corner, corners, padding-side, padding-axis, sides; rotation for directions).
Figma recipe: padding in Layout; Independent corners opens a Popover with the four corners.
NumberField Escape now only claims the key during an edit. Figma's split layouts are
unmeasured (owner asked whether panels may be opened).

## Variant audit (2026-09-26)

Report-only audits of every in-review family plus Panel ran; findings are in the session
report (missing size/state tiles, no specs for the color family, alignment picker, toolbar
and input group, disabled dimming, Menu selected state). Nothing from them is fixed yet.

## Approvals, Composer radius, resizable Panel (2026-09-26)

Owner: every built component without requested changes is approved — all former In review
families moved to COMPLETE (specs marked accepted). Composer: option B — the send action is an
Area Button (8 radius) and the shell corner is concentric (button radius + 8 = 16; `submitPill`
makes both pill); resting shadow removed. Panel `resizable` ("start" | "end", width /
defaultWidth / onWidthChange / minWidth 240 / maxWidth 500): window-splitter separator with
Figma's 8px handle (6 out, 2 in), cursor-only hover, directional cursor at limits, 4px focus
pill; captures in `captures/resizable/`; spec `resizable-panel.md`. Panel is back In review.
Variant-audit findings (ButtonGroup selected/hover bugs, InputGroup icon boxes, missing tiles,
unspecced color family/toolbar/input group) are not fixed yet.

## Panel audit (2026-09-26, in review)

Bar action on the action column (Figma 208), lg rows and a bar that follows the tier, PanelRow
tiles at matching control sizes plus xs/md/lg/flush/bare-bar tiles, named panels are regions,
`PanelSection headingLevel`, docs API/examples, Property list rows 28. Details in
`inspector.md` "Audit". COMPONENTS.md gained a product-specific inventory (ChatGPT, Notion,
Figma); Combobox is the recommended next foundation.

## Product-specific inventory, in order (2026-09-26, owner: "do each of them subsequently")

Gallery now sorts by RECENT_COMPONENTS first (newest leads). Built and in review, each with a
spec, captures where a target product had one, React test and real-event test script:
Combobox (Figma font size / font picker), CommandPalette (Notion search, 600 wide, 77 from
top), ContextMenu (Notion page menu at the pointer), HoverCard (700/300 ms, GitHub timing).
Package glyph `search` added (pilot circle redrawn as arcs). Next in COMPONENTS.md order:
ChatGPT conversation pieces (Message, MessageActions, ThinkingDisclosure, SourceChip,
AttachmentCard, PromptSuggestions, ModelPicker, ScrollToLatest, VoiceInput), then Notion,
Figma and shared groups. Chrome note: the ChatGPT tab sometimes hangs; screenshot scale can
differ between frames, so click by accessible name, not coordinates.

## List pass, suggestions choice, ChatGPT pieces (2026-09-26)

- One list model for Menu, Combobox, Command palette, Context menu (4 inset, 32 rows 2 apart,
  radius 8, corner 12, Menu label rows, icon gap 12); the palette's search icon, rows, labels
  and footer hints share one column. Footer items are keyboard hints, not controls.
- Prompt suggestions: owner delegated the choice; list is the default (radius 16 = composer,
  rows 2 apart), `layout="chips"` for narrow places.
- Built from ChatGPT captures (Chrome in front): Message + MessageActions, ScrollToLatest,
  ModelPicker (Menu gained `MenuItem.description`, two-line rows 48). Captures in
  `captures/{message,scroll-to-latest,model-picker,prompt-suggestions}`.
- Remaining ChatGPT pieces: ThinkingDisclosure, SourceChip, AttachmentCard, VoiceInput — need a
  chat that shows them and Chrome in front (hidden tabs stall timers; ChatGPT does not render
  turns while hidden). The user bubble's blue is the owner's accent setting, not ChatGPT's default.

## Badge md text (2026-09-27)

Owner: md badges read too large on Card; md text is now 12/16 (was 14/20) at 20px, weight
500; lg keeps 14/20. Gallery audit: all 120 md badges render 20px and no demo passes a stale
size or inline size override. Open: the 12px label hangs 0.7px below a 14/20 line (spec).

## Audit of post-audit families (2026-09-27)

Owner: "work on any components that have not been audited yet." The twelve families that
reached main after the cohesion audit were checked against its rules and fixed: see
`docs/research/cohesion-audit.md`, "Fourth pass". Biggest find: a later literal shadow drew the
shared lift's second layer at full strength on Menu, Popover, Dialog, Toast and the palette; the
cohesion test now checks the painted `box-shadow`. Seven owner questions are listed there.
Complete families touched: Box field, Button, Property list, Composer, Split button, and the
lift on Menu/Popover/Dialog/Toast. Status in `component-status.mjs` unchanged.

## Toolbar redesign and Pass reviews (2026-09-27)

- Toolbar redesigned from Figma's toolbelt (7 Claude in Chrome captures) and the owner's three
  reference shots: 8 inset, Figma's bar shadow, 8 spacing, command-height separators, a raised
  plate for pressed toggles (dark: `bg-component-active`), `ToolbarGroup variant="track"`
  (Figma's mode switch), selects hug their options. Tiles Tools, Content / text formatting,
  Behavior / overflow. Back In review. Spec `toolbar.md`.
- Every family now opens with a Pass review: audit, visual pass and Claude in Chrome evidence
  read from the repo, the default tile at 2x (inert copy). Validated needs an entry in
  `apps/docs/src/pass-status.mjs`; only Toolbar has one. Process doc and both skills updated.
- Chrome notes: the gallery uses smooth scrolling, so scroll with `behavior: "instant"`; the
  gallery tab can freeze the extension, so move captures out with the 127.0.0.1 relay.
- Open: Segmented's selected shadow vs the toolbar plate; a 24px-icon "tools" size (Figma).
- Hydration (#418) fixed: GalleryPanelFlush / BareBar were exported by both gallery.tsx and
  gallery-variants.tsx (server rendered one, client hydrated the other; registry.tsx now throws
  on a duplicate demo name), and HoverCard demos sat in a <p> the HTML parser split. A fresh
  gallery load logs no #418; the two remaining 404s are the Avatar fallback demo's missing image.

## Card consistency pass (2026-09-27, in review)

One geometry rule: text inset = inset + (control − cap) / 2 with the first line trimmed to the
cap and the last to the baseline, so a title is as far from the top as from the side (18.3 at
md); header and footer controls sit on the inset, concentric. One type ramp (title 16/24, body
14/20, value 32/40) at every size; size is corner and inset only. Media inset everywhere but
bleed (immersive too), 16:9 by default. Templates: video, music, weather, stat, plan, feature,
all md (news and tool removed); tiles size-md, horizontal-stacked, horizontal-bleed removed.
Carousel rebuilt (reaches the inset, 3.25 items, header paging; demo `GalleryCardCarousel`,
hydrated; only Gallery/Badge/Switch/Slider demo names render with hydration markers, see
`render.mjs`). Spec `card.md`. Unverified: smooth paging (browser windows were in the
background), Firefox and Safari.
- 2026-12-11 round 14 (icons): one badge placement per icon (ROLLOUT 56, rollout/R14-BRIEF.md). 20 inside in both (folder, document, calendar, cloud signs, bell-add, tag-add), 14 on the corner in both (database, mail, smile-add, file-alert, file-question); turtle redrawn from the owner's reference. Build, baseline 2142, 122 icon tests, typecheck, output tests pass. Page published; picks r11-neg, r14-final open. App not opened; nothing committed.
- 2026-12-11 round 15 (icons): corner cuts on file-alert, file-question and the four mail badge icons are one square bay (ROLLOUT 57); tortoise tail is a short line. Page published; picks r11-neg, r14-final open. Nothing committed.
- 2026-12-11 round 16 (icons): corner cuts follow the sign and end square (ROLLOUT 58, replaces 57) on file-alert, file-question, four mail and seven database badge icons; mail-alert flap runs through in filled; tortoise tail at the shell bottom. Page published; picks r11-neg, r14-final open. Nothing committed.

- 2026-12-12 round 17 (icons): corner cuts redrawn as one smooth outline (ROLLOUT 59) on 12 icons (database-add/-check/-dismiss/-flash/-settings, mail-add/-alert/-check/-dismiss, file-alert/-question, smile-add); before copies in rollout/r17-before*. Awaiting the owner's verdict; nothing committed.
- 2026-12-12 round 18 (icons): owner rejected round 17's hull cuts as generic; the 14 corner cuts now follow the sign as one path at 1.5 (ROLLOUT 60). Filled path sizes measured: Area median 28 commands per icon, same as Fluent 16 filled (28) and Phosphor fill (26); badge icons run 65 to 75.
- 2026-12-12 round 19 (icons): corner cuts wrap the sign all round on 10 icons (ROLLOUT 61). Owner asked for file-alert/-question marks inside: they do not fit under the fold; candidates and pick `r19-file` on the page (keep corner / smaller fold on all file icons / short mark). Nothing committed.
- 2026-12-12 round 20 (icons): dot spacing on every ! and ? set to 2.375 (14 icons); thin-part rule 0.75 / 1.5 with checker filled/thin.mjs (ROLLOUT 62); three thin spots removed. Whole set: 69 thin findings in 43 icons still open. Owner pick `r19-file` open.
- Icons round 21 (2026-12-14, uncommitted): thin-part check clean on the whole set; 12 drawings changed, notch and small-piece rules added to `filled/thin.mjs` (ROLLOUT amendment 63). The worktree moved to ~/Developer/area; rounds through 20 are in commit 9440f749.
- Icons round 22 (2026-12-14, uncommitted): corner cuts are the sign's halo only (ROLLOUT 64); 7 database/mail variants removed (set 1,064); question hook tails longer; globe-clock and bug-off fully filled; book, pen-tool, archive-restore restored. Review page built by `page/latest.mjs`, no questions on it. `icons:keywords` cannot run until `npm run icons:refs fetch` refills `.cache/refs` (lost in the move); keywords.json was edited by hand.
- Icons round 23 (2026-12-14, uncommitted): thin-part rule is extreme cases only (0.4, ROLLOUT 65); globe, globe-off, book, pen-tool, archive-restore, bike back as committed; question marks get a longer stem, not a longer hook; person-*, smile-add, clock-alert cuts follow the sign.
- Icons final pass (2026-12-15, uncommitted): full audit + mechanical fixer + eye review of all 1,064; info/square-info dot spacing, clock-check sign lower right, sunrise = sunset with arrow up, panel-left-text on the panel frame, autocorrect up 1, person-* filled cut ends square, turtle feet tangent; exact-geometry tidy on ~25 more (ROLLOUT 66). Stale audit rules (radii/container, parts.dots-rings) still warn. Owner approval of the drawings is the next gate before packaging.
- Icons approved and packaged (2026-12-15, uncommitted): owner approved the drawings; batches.json all 1,064 approved, redraws empty, `@area/icons/review` empty; README opening and CHANGELOG 0.1.0 rewritten for outside users; tarball packed and tested from an outside folder (2,128 components render, all files present, only react imported). Not done, owner's calls: commit and PR, publishing to npm (and whether the `@area` scope is his there), making the repository public or splitting the icons into their own, the app looked at in light and dark.
