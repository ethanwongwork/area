# UI audit, 2026-12-05

Owner's ask: "is there anything that is not very consistent about the new additional design changes and container
designs, that area itself can be updated with? … audit the current state of the ui, the cohesiveness of the experience,
the visual consistency and quality, and the overall user flow for each feature … i think the chat and individual design
+ design system customization part needs to be worked on next. i want to really refine and perfect the gallery viewing
experience and the transition to full screen design 'canvas' for iteration, testing, and interacting at full scale."

Method: the app in a browser at 1440 × 900 (`npm run app`, production React), light and dark; every finding below was seen
on screen or read in code (file:line). Nothing was changed for this audit.

Findings are grouped by feature, worst first. Each has a proposal; **Rec** marks the one recommended. "Area" means the
fix belongs in a package (a component, a token, a rule), not only in the app.

---

## A. Gallery → canvas (the owner's priority)

| # | Finding | Evidence | Proposal |
|---|---|---|---|
| A1 | **Three card designs for one job.** Library folders use frames (name *inside* the card, bottom-left, controls along the top). Home, Discover and Variants use cards with the name *below* and a fact on the right ("Default", "2,067 elements", "Photo team"). Systems pages use specimen tiles. | Folder `area-components-actions-and-choices` vs Home vs Discover vs the element's Variants. | **Rec:** one Design card everywhere: name below, one fact right, the design inside a well. Frames stay as a *look* only for full-bleed media. Area: Design card's `look` default and the gallery recipe in `area-ui-compose`. |
| A2 | **Every card's controls show at rest.** Each of 18 cards carries `Default ▾`, `Light ▾`, copy and More at opacity 1, so a folder reads as 72 controls. | `.area-design-card__controls` opacity 1 with the pointer away. | **Rec:** controls show on hover and focus only (Design card's `reveal`); light/dark moves to the folder's View menu (one setting for the folder, a card's own override in its More menu). |
| A3 | **No single rule for fitting a design into a card.** Filter bar is clipped at both edges; Selection bar is shrunk to unreadable; Button sits at true size. | Folder Actions and choices, cards 3 and 12. | **Rec:** one rule: true size when it fits, else scaled to the card's width down to 50%, else cropped from the start with a fade. The full canvas always shows true size. Area: Design card's fit rule. |
| A4 | **Opening is hard to find.** Double-clicking the live design (the button itself) does nothing, because the live component takes the click; only empty card space opens. | Double-click on Button's button: no change; on empty space: opens. | **Rec:** designs in a gallery are pictures (inert); click selects, double-click or Enter opens, the name is a link. They become live on the canvas, where interacting is the point. |
| A5 | **Full view is sticky and nameless.** `elementView.full` is saved, so after one use every open lands in full view: no Sidebar, no tabs and no name anywhere at rest. The Sidebar's header (search, back, forward) stays alone as a strip. | Reload, then open Button: full view, blank title. `store.ts:163` persists `full`. | **Rec:** merge the two modes. Opening an element *is* the canvas (edge to edge, drawer below, built 2026-12-05); the Sidebar and Inspector stay toggles as everywhere else; the top row carries the name and its path. "Full view" then only hides the Sidebar and Inspector (⌘\\), not the page's parts. |
| A6 | **The open is not a transition into the canvas.** The card grows into the page-mode playground (`morph.ts`); full view arrives with no motion, and leaving it does not return to the card. | `element-view.tsx` morph runs in `useLayoutEffect` on open only. | **Rec:** card → canvas grows from the card's box to the Canvas (Motion setting, reduced motion = cross-fade); Back or Esc shrinks it into the same card with the folder's scroll position kept. |
| A7 | **Two canvases for one job.** Systems pages have a stage toolbar (`Screen ▾ · Light ▾ · Grey ▾ · – Fit +`); the Library's stage has `Preview / In context / Code` and zoom only in the header's View menu. | `#system/area/themes` vs `#labs/library/c-button`. | **Rec:** one canvas toolbar for both (Area: a Canvas toolbar composition): what it shows, screen/width, light/dark, zoom − Fit +, and the full-view toggle. |
| A8 | **Missing tools for testing at full scale.** No visible zoom, no state switches (hover, focus, pressed, disabled), no width readout. The width handle on the stage's edge looks like a scrollbar. | Stage at 1440 shows a 26 px button on an empty well. | **Rec:** zoom on the toolbar and ⌘±; a States menu that pins hover/focus/pressed (the component's documented `data-*` hooks); the width handle shows its width while dragged, with preset widths (phone 390, tablet 768, desktop 1280). |
| A9 | **Two page margins.** Home's content sits 32 from the Canvas edge; a folder's gallery 12. | Measured: Home x = Sidebar + 32, folder x = Sidebar + 12. | **Rec:** galleries keep 12 (the owner's Figma references), Home and every feed use the same 12 with sections 48 apart, or both 32. One number. |

## B. Individual design customization

| # | Finding | Evidence | Proposal |
|---|---|---|---|
| B1 | **The properties table and the Design controls disagree.** The table lists `iconOnly`, `rounded`, `onColor`, `align`; the Design view instead lists Content, Selected, Loading, Inactive, Disabled. | Button: page table vs Inspector › Design. | **Rec:** one property list per element (from the manifest plus its React props), drawn twice: as a table in Overview, as controls in Design. |
| B2 | **Booleans are full-width Off / On segmented rows**, six in a row for Button; the Theme view uses switches and side labels. | Inspector › Design on Button. | **Rec:** a switch row (label left, switch right), as the settings rule of 2026-10-24. Area: Setting row. |
| B3 | **Two inspector row layouts.** Library's Design view puts labels above controls; the System Theme view puts them beside. | Both panels at 1440. | **Rec:** labels beside (the Theme view's), one Setting row component for both. |
| B4 | **Duplicates.** About (Kind, Kept as, File) appears in the Design panel and in Overview; Files appear in the panel and under the stage / in the drawer; "New alternate", "Keep as alternate" and the bar's Keep as alternate do the same thing. | `inspector-design.tsx:102-112`, `element-view.tsx:717,789,694`. | **Rec:** the Inspector edits (Design, Chat); the canvas's drawer reads (Overview, Variants, Alternates, Versions, Files). One "Keep as alternate". |
| B5 | **Keep stays in the browser.** Keep, alternates, versions and Add to system write only the Library's local storage (`libraryChanges`); nothing reaches code, the system or an agent. | `store.ts:94,203,499-554`. | **Rec:** Keep writes the open system's working copy (a variant's defaults, an alternate as an exploration), so Publish carries it; a change that needs code becomes a brief (see C1). |
| B6 | **One idea, several names.** Alternates (Library) vs Explorations (projects); Make current (alternates) vs Bring back (versions); Versions = element history and system releases; Keep = save a design and accept a file edit. | `pages/project.tsx:13`, `element-view.tsx:697`, `systems.ts:88`, `agent.cjs:16-19`. | **Rec:** Alternates everywhere; "Use this" for both; element history = History, system releases = Versions; chat file edits = Accept / Undo. Owner to confirm words (WRITING.md). |
| B7 | The change input overlaps the About rows (sticky Composer with no ground under it), and its context chip is cut. | Inspector › Design, Button. | Folded into C3. |

## C. Chat

| # | Finding | Evidence | Proposal |
|---|---|---|---|
| C1 | **No brief.** BRIEF.md's chat "prepares briefs for agents"; today the agent edits source directly (system prompt `agent.cjs:60-69`), and nothing produces a brief. | Agent map. | **Rec:** a chat ends in one of three outcomes, shown as a card: *a change on the canvas* (an alternate to Keep), *a system change* (settings in the working copy), or *a brief* (a file on the element: goal, references, the system's rules, acceptance) with Copy and Send to agent. |
| C2 | **Chat changes aren't seen on the canvas.** The recorded run asks "Change Button's styles? Yes / Yes for this session / No" as a coding agent would; the stage never shows the proposal. | Chat › suggestion 1 on Button. | **Rec:** a proposal lands on the stage as an unkept change (the same Keep / Keep as alternate / Reset bar as the Design view), before any file is touched. |
| C3 | **Two composers.** The Design view's "Describe a change" and the Chat view's composer differ (model picker, chip, attachments); the Design one sends no mode and not the unkept property changes, while the project Design view sends a "changes" card. | `inspector-design.tsx:68-77,74`; `design-inspector.tsx:251-262`. | **Rec:** one composer (the Chat view's), docked at the foot of Design too; it always attaches the element, its unkept changes and the system. |
| C4 | Suggestions ignore the open element (card prompts on Button's page). | Chat empty state on Button. | **Rec:** three suggestions from the element: its kind, its unkept changes, its alternates. |
| C5 | Narrow-panel text: token names in inline code break mid-word; the chip "Button · Component · packages/react/src/co…" is cut. | Chat reply on Button. | Inline code never breaks inside a token (`overflow-wrap: normal`, wrap the line instead); the chip shows name and kind, the path in its tooltip. Area: Inline code, Chip. |
| C6 | Each place starts a new conversation (Library's thread is gone in Systems). Not verified whether intended. | Library Chat vs System Chat. | Decide: one thread per element/system (recommended) or one per window. |

## D. Design system customization

| # | Finding | Evidence | Proposal |
|---|---|---|---|
| D1 | **Two places to customize, not linked.** System settings live in Systems (Theme view, Publish); element edits live in the Library (local). The Library's Inspector has no Theme view. | `library/panel.tsx:61-64`. | **Rec:** the Library's Inspector gets Theme (the open system's working copy), so a design and the settings that draw it are changed in one place. |
| D2 | **The Library ignores the system's inventory.** A family left out of a system still shows in its Area folder; defaults set per family aren't used. | Nothing under `src/library/` reads `resolveFamily` (agent map). | **Rec:** the Area folder is drawn from the open system's library (left-out families hidden or marked). |
| D3 | **The same tree twice.** Library › Area › Color / Type / Foundations / Icons / Components and Systems › Area › Themes / Foundations / Components / Patterns hold the same things. | Both Sidebars. | **Rec:** a system *is* a Library folder: Systems' pages become that folder's views (Themes, Versions), one tree. Structural; per BRIEF.md's build sequence. |
| D4 | The Themes canvas shows a 1920 screen at Fit (~450 wide): every setting's effect is too small to judge. | `#system/area/themes`. | Zoom to 100% on a region, or a strip of real elements beside the screen (Button, Field, Card) that follow every change. |
| D5 | Settings › Theme repeats the Inspector's Theme view on purpose (`settings.tsx:17-18`). | — | Keep for now; revisit with D1. |

## E. Shell

| # | Finding | Proposal |
|---|---|---|
| E1 | The Library draws its own browser-style tab row (Home closable) in place of the app's tabs (Home fixed, then Library, Area…). Two tab systems. | **Rec:** one tab row: the app's, with the Library's places as tabs. |
| E2 | Inspector views differ by place: Library = Design / Files / Chat; System = Theme / Design / Chat. | One set: Design, Theme, Chat (Files reads in the drawer). |
| E3 | The View menu (sliders icon) sits at the Canvas header's end beside the Inspector toggle, far from the canvas it changes. | Moves into the canvas toolbar (A7). |

---

## What is left, in order

1. **Gallery → canvas** (A1–A9, E3): one card; inert gallery designs; open = the canvas with a grow transition and a return;
   one canvas toolbar with zoom, states and widths; one page margin.
2. **Design view** (B1–B4, B6): one property list; switch rows; one inspector row; no duplicates; names settled.
3. **Chat on the canvas** (C1–C6, B7): one composer; proposals as unkept changes on the stage; contextual suggestions;
   briefs as an outcome.
4. **Library ↔ system** (B5, D1–D4, E1, E2): Keep writes the system's working copy; Theme in the Library's Inspector; the
   system's inventory drives the Area folder; one tree and one tab row.

Steps 1 and 2 are mostly app and component work; 3 needs the agent's prompt and tools (`electron/agent.cjs`); 4 changes
the app's structure, which BRIEF.md's build sequence owns.

---

## Step 1 built (2026-12-05, owner: "Yes, take the recs"; uncommitted)

| # | Built | Where |
|---|---|---|
| A2 | Frames' controls show on hover and focus by default; a stored "Always" starts at hover once (`revealed` in the view's storage). View › Controls › Always still works. | `library/store.ts` |
| A3 | One fit rule for parts: true size, else scaled to the room down to 50%, else held at 50% and cropped **from the start** (it was the centre). Filter bar and Selection bar now both read from their start at 50%. | `library/gallery.tsx` `Framed` |
| A4 | A gallery's designs are pictures (`inert`): a click anywhere on a frame, the live button included, opens it. One click still opens (the gallery's documented rule), so no separate select step. | `library/gallery.tsx` `PICTURE` |
| A5 | Opening an element is the canvas: the playground edge to edge with the drawer under it, always. Full view only takes the Sidebar and the Inspector away; the tabs (the element's name) stay. Full view is never stored, and leaving the element ends it. | `library/element-view.tsx`, `library/header.tsx`, `library/store.ts`, `styles/library-element.css` |
| A6 | Back (and Escape) shrinks the canvas into the card it came from, the card brought into view and focused. Escape steps out one level: Full view → canvas → folder. | `element-view.tsx` `backToFolder`, `gallery.tsx`, `pages/library-lab.tsx` |
| A7, A8, E3 | The canvas's own toolbar, always shown: Back · Preview / In context / Code · width (Fill, Desktop 1280, Tablet 768, Phone 390) · zoom − percent + (the percent a menu: Fit, 50, 100, 200; keys − + ⇧0 ⇧1) · light/dark stage · Full view · Copy link. The header's element View menu is gone. A narrowed stage stands centred, its edge a grip (not a scrollbar thumb) with the width beside it. | `element-view.tsx` `PlayTop`, `stage.tsx` (`width`, `onWidthChange`), `styles/canvas.css` |
| A9 | Home takes the galleries' 12 margin: one margin across the Library. | `styles/library-gallery.css` |

Checked in the browser at 1440 × 900, light and dark: click on Button's live design opens it; width presets and zoom; Back plays the 280 ms return and focuses the card; Escape twice (Full view, then the folder). typecheck, test:desktop 153 pass (1 skipped), check:app-css 13 known, check:docs 126/126.

**Not done in step 1:**

- **A1 one card design.** Frames (name inside) were the owner's container picks of 2026-12-04; replacing them with the name-below card needs the owner's word, not only the audit's.
- **A3's fade** on a cropped edge: the frame's room lets a cropped part run into the mat, so a fade belongs in Design card (package) with the crop clipped to the room.
- **A8's States** (pin hover, focus, pressed): no family has a forced-state hook; it is a foundation change across every family (`area-foundation-change`).
- **A2's folder-wide light/dark**: each component frame still has its own Light ▾ (now shown on hover only).
- The Systems pages' stage toolbar (`Screen · Light · Grey · – Fit +`) is not yet the same toolbar (A7 covers the Library's canvas only).
