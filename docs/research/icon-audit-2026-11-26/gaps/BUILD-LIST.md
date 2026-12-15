# Icon gaps and build list (2026-11-29)

What Area's icon set still needs, from three inventories: the product's design items (A), the concepts 13 other libraries
share (B) and the set's own families (C), ending in one build list (D). Data: `build-list.json` (rows), `product-items.json`
(A), `coverage.json` (B), `aliases.json` (search words for existing icons).

**Method.** Every name below was checked against Area's sources and their turns and mirrors (`data-rotations`), with
`npm run icons:find` (names, labels, Fluent counterparts, construction lines, the inventory's plans) and against
`keywords.json`'s counterpart names and search words; every library name a row cites was checked against that library's
downloaded name list. Reference names are for reading the convention only: never trace a path.

## Summary

- **A · the product:** 347 design items (126 of them component families). Verdicts: 53 specific, 40 shared, 252 none, 2 generic. Of the 294 without a specific icon, 95 need a new drawing from D and the rest can take an existing icon (often with an alias).
- **B · other libraries:** 19215 concepts across 13 libraries; 384 appear in 6 or more, and 44 of those matched no Area name automatically. Checked by hand, 32 rows of P2/P3 come from 6+ libraries; the rest were false gaps (document already has lines, book is open, toggle is a switch…) and are in Rejected.
- **D · build list:** 194 drawings (+20 names as turns): P0 36, P1 68, P2 40, P3 50; 6 batches.
- **Aliases:** 55 existing icons gain 94 search words.

## A · Design items without a specific icon

The most important (P0 first): **system** (System (the place, tab and folder kind)), **color-ramp** (Color ramp element), **gradient** (Gradient element), **texture** (Texture element), **typeface** (Typeface element), **type-style** (Type style element), **glyph** (Glyph element), **grid-guides** (Grid element (layout guides)), **material** (Material element and setting), **icons** (Icon and Icon set elements), **logo** (Logo element), **app-icon** (App icon element), **illustration** (Illustration and Illustration style elements), **pattern** (Pattern element), **browser** (Web page element), **poster** (Poster element), **social-post** (Social post element), **banner** (Banner element), **chat-quote** (Voice element (how the system speaks)), **microscope** (Research file kind), **file-bot** (Agent instructions file kind), **clipboard-sparkle** (Brief file kind), **moodboard** (Board folder kind), **variants** (Variants (sub-element)), **alternates** (Alternates (sub-element)), **scan** (Captured (an element's origin)), **pencil-circle** (Draft status), **focus-ring** (Focus ring setting (States)), **mouse-pointer-hover** (Hover settings (fill, stroke and shadow on hover)), **selection** (Selection settings (selected fill, stroke, tint)), **easing** (Easing setting), **density** (Density setting (Room)), **capsule** (Pills setting), **button** (Button family), **separator-horizontal** (Separator family), **progress-bar** (Progress family).

Full table: `product-items.json`. Reassignments that need no drawing (an existing icon fits better than the one used):
- Preview (project), Show the running app (`app-nav.tsx:395`): app-window → desktop-play (Present) or eye
- Files (project) (`app-nav.tsx:397`): code → folder-code (Code folder)
- Duplicate (page, layer) (`app-nav.tsx:321`): copy → duplicate (exists)
- Collections (`pages/imagery.tsx:214`): grid → moodboard (A) or folders (labelled Collections)
- Settings › Appearance (`pages/settings.tsx:65`): contrast → sun-moon (System theme)
- Settings › Coding apps, Connect a coding app (`pages/settings.tsx:69`): code → plug (connect) or terminal
- Appearance: System (match the Mac) (`pages/settings.tsx:588`): desktop → sun-moon (labelled System theme)
- Lines (stroke width, question card) (`question-kit.tsx:364`): line-style → stroke-weight (exists)
- Undo one change (`design-inspector.tsx:277`): dismiss → undo (exists)
- Marked priority (`activity-kit.tsx:34`): tag → flag (exists)
- Changed tokens (`activity-kit.tsx:36`): braces → token (exists)
- Updated components (`activity-kit.tsx:37`): layers → component (exists)
- System began / release published (Home timeline) (`pages/home.tsx:168`): system, tag → rocket (Published) for releases
- Mention a design thing (`chat/chat.tsx:804`): component → at (labelled Mention)
- Mode: Plan (`chat-kit.tsx:55`): clipboard-list, list → clipboard-list (exists) in both
- Mode: Ask (`chat-kit.tsx:238`): chat → chat-question (labelled Ask)
- Mode: Run several agents (`chat-kit.tsx:57`): layers → bot-agents (exists)
- Effort: High (`chat-kit.tsx:61`): sparkle → brain (labelled Reasoning) or gauge

| Group | Items | specific | shared | generic | none |
|---|---|---|---|---|---|
| Places | 5 | 2 | 3 | 0 | 0 |
| Chrome | 7 | 7 | 0 | 0 | 0 |
| Project nav | 9 | 2 | 7 | 0 | 0 |
| System nav | 14 | 0 | 0 | 0 | 14 |
| References | 5 | 1 | 1 | 0 | 3 |
| Inspector | 4 | 0 | 0 | 0 | 4 |
| Settings | 8 | 4 | 4 | 0 | 0 |
| Settings registry | 25 | 3 | 2 | 1 | 19 |
| Design tools | 23 | 8 | 2 | 0 | 13 |
| View controls | 5 | 2 | 3 | 0 | 0 |
| Layers | 2 | 2 | 0 | 0 | 0 |
| Status | 10 | 7 | 2 | 1 | 0 |
| Activity | 14 | 6 | 7 | 0 | 1 |
| Chat | 19 | 9 | 9 | 0 | 1 |
| Connect | 8 | 0 | 0 | 0 | 8 |
| Elements | 63 | 0 | 0 | 0 | 63 |
| Components (actions) | 18 | 0 | 0 | 0 | 18 |
| Components (content) | 27 | 0 | 0 | 0 | 27 |
| Components (conversation) | 15 | 0 | 0 | 0 | 15 |
| Components (fields) | 19 | 0 | 0 | 0 | 19 |
| Components (navigation) | 16 | 0 | 0 | 0 | 16 |
| Components (pickers) | 14 | 0 | 0 | 0 | 14 |
| Components (status) | 17 | 0 | 0 | 0 | 17 |

## B · Coverage against other libraries

Libraries fetched (names into the session scratchpad, never the repo): lucide 2151, phosphor 1512, tabler 5525, heroicons 324, feather 287, fluent 2938, material 3945, radix 318, iconoir 1383, remix 1689, bootstrap 1409, carbon 2788, sf 8116. Versions in `build-list.json`.
SF Symbols are names from the installed app's metadata only. Nothing failed to fetch.

Coverage of Lucide's categories (Lucide icons whose concept Area has, by counterpart names and synonyms; a proxy, since a
category also holds variants Area draws as one icon):

| Category | Lucide | Area has | Share |
|---|---|---|---|
| arrows | 155 | 87 | 56% |
| layout | 157 | 72 | 46% |
| text formatting | 171 | 107 | 63% |
| design tools | 164 | 79 | 48% |
| media | 172 | 77 | 45% |
| files | 54 | 33 | 61% |
| communication | 101 | 60 | 59% |
| devices | 125 | 61 | 49% |
| commerce | 84 | 28 | 33% |
| weather | 26 | 12 | 46% |
| maps | 152 | 31 | 20% |
| people | 77 | 45 | 58% |
| security | 57 | 27 | 47% |
| data/charts | 28 | 11 | 39% |
| development | 200 | 101 | 51% |
| accessibility | 29 | 16 | 55% |
| shapes | 44 | 17 | 39% |
| maths | 75 | 29 | 39% |
| time | 23 | 11 | 48% |
| social/brand | 81 | 34 | 42% |

Top 30 concepts most libraries have that Area lacks (verified), with how many of the 13 cite them in the row:
`eyeglasses` 10, `luggage` 9, `backpack` 8, `bike` 8, `stethoscope` 8, `tornado` 8, `border-top` 7, `bus` 7, `cake` 7, `cloud-drizzle` 7, `drone` 7, `globe-clock` 7, `hospital` 7, `microscope` 7, `recycle` 7, `router` 7, `scan` 7, `scooter` 7, `balloon` 6, `bed` 6, `certificate` 6, `chat-quote` 6, `elevator` 6, `file-html` 6, `flashlight` 6, `flower` 6, `folder-user` 6, `handbag` 6, `hd` 6, `pill` 6.

## C · Family completeness

Modifiers that 3 or more libraries pair with a base Area has, and that a product would plausibly use, are rows of tier P3
(batches E and F): database (check, cog, x, warning, add), mail (x, off), shield (question, minus), cloud (x, add), code-off,
tag-off, link-add, folder-user, chat (text, search), calendar (cog, star), image (search, pen), location (check, search),
person (alert, off), square container (info, help, chevron), solid carets, move-diagonal, Z–A and 9–0 sorts, text-wrap-off,
text size up and down, wifi-medium, call-forwarded, globe-clock, sunset (sunrise's pair), cloud drizzle and fog, the
labelled file types (font, svg, csv, css, html) and three currencies. Paired states already complete: eye, lock, pin, link,
bell, star (half too), heart, bookmark, mic, video, camera, wifi, cloud, sparkle, globe, folder and mail open, toggle,
expand/collapse, fold/unfold, every panel side open/close, maximize/minimize, play/pause, sun/moon, battery and signal
levels. Arrows: four directions, four diagonals, circles, squares, from/to line and three corners exist; corner-down-left
is return. Chevrons have one size by design (12px cuts where needed). Number and letter series are rejected.

## D · Build list

### Batch A · 36 drawings · P0 · elements, sub-elements, states and inserted parts the product shows or plans now

| name | concept | family | keyline | libs | their names | telling detail | collisions | where |
|---|---|---|---|---|---|---|---|---|
| `system` | System (the place, tab and folder kind) | system | square | 0 | none (Area-only) | Its own drawing to replace the interim alias of shapes (owner 2026-10-31: never a palette or four diamonds); the triangle-square-circle mark stays with Shapes and Icons | system is an alias of shapes today: Systems, a system's tab, the Home timeline and Shapes draw the same icon | app-nav.tsx:45, app-nav.tsx:468, pages/home.tsx:168, docs/research/companion-layer-2026-11-22/elements.md:67 |
| `color-ramp` | Color ramp element | swatch-book | square | 2 | carbon sequential-palette, phosphor swatches | A row of four or five chips stepping light to dark (Carbon's sequential palette steps one hue); Phosphor's swatches is a fan of chips, which swatch-book already is | swatch-book (Swatches), palette (Palette kind, Theme) | docs/research/companion-layer-2026-11-22/elements.md:57, docs/BRIEF.md:102 |
| `gradient` | Gradient element; Figma's gradient fill | rectangle | square | 3 | phosphor gradient, carbon gradient, material gradient | Phosphor: rows of dashes growing longer toward one side (a dithered ramp); Carbon: a checker fading across a square. No frame needed | opacity (a dot grid), line-style | docs/research/companion-layer-2026-11-22/elements.md:57, design-edit.ts:199 (Fill row) |
| `texture` | Texture element; pattern fill | rectangle | square | 2 | tabler texture, material texture | Tabler: parallel 45° hatching filling a square with no frame | opacity, line-style | docs/research/companion-layer-2026-11-22/elements.md:60 |
| `typeface` | Typeface element; Foundations › Typography | text | square | 4 | tabler typeface, fluent text_font, radix font-family, remix font-family | Fluent text_font: a small and a large serif A; Tabler: one A in a rounded square. One serif A keeps it apart from text (T), text-size (two Ts) and case-sensitive (sans Aa) | text, text-size, case-sensitive (keywords already say typeface) | app-nav.tsx:58, pages/typefaces.tsx:10, docs/research/companion-layer-2026-11-22/elements.md:58 |
| `type-style` | Type style element; the Style row | typeface | square | 1 | fluent text_edit_style | Fluent: an A with a brush. Area: typeface's A beside two text lines, a style applied to words | text-size, heading | docs/research/companion-layer-2026-11-22/elements.md:58, design-edit.ts:206 |
| `glyph` | Glyph element; the glyph sheet | typeface | square | 3 | material glyphs, sf character, carbon character--lower-case | One letter set inside a dashed em box (a glyph-sheet cell); SF character is a lone letter | square-text (a T in a solid square) | docs/research/companion-layer-2026-11-22/elements.md:58, pages/typefaces.tsx:10, glyph-sheet.tsx |
| `grid-guides` | Grid element (layout guides) | columns | square | 1 | material grid_guides | A frame with three tinted column bands, gutters open (Figma's layout guides); grid is four tiles (Apps) and columns one split frame | grid, columns, layout | docs/research/companion-layer-2026-11-22/elements.md:59 |
| `material` | Material element and setting; Labs › Materials | rectangle | square | 0 | none (Area-only) | Area-only: a pane with a diagonal sheen streak across one corner (glass); no reference library draws a material | blur, background-blur | docs/research/companion-layer-2026-11-22/elements.md:59, pages/materials.tsx:569 |
| `icons` | Icon and Icon set elements; Foundations › Icons | shapes | square | 2 | tabler icons, fluent icons | Fluent and Tabler draw small mixed glyphs in a cluster. Area: a 2 × 2 sheet of small glyph cells (a star, a circle, a check, a plus), since shapes is taken by system and Shapes | shapes, system, grid, dots-four (Components) | app-nav.tsx:63, docs/research/companion-layer-2026-11-22/elements.md:60 |
| `logo` | Logo element | shapes | horizontal | 1 | material branding_watermark | Area-only: a round mark beside two wordmark bars, a lockup; real brand logos stay out of the set | badge, id-card | docs/research/companion-layer-2026-11-22/elements.md:60 |
| `app-icon` | App icon element | squircle | square | 5 | lucide squircle, fluent app_generic, sf app, bootstrap app, carbon app | A squircle (superellipse) tile with a small centred mark so it reads as an app icon, not a shape; squircle (batch B) is the same tile bare | square-badge (App with news), stop | docs/research/companion-layer-2026-11-22/elements.md:60 |
| `illustration` | Illustration and Illustration style elements; Foundations › Illustrations | image | square | 2 | fluent draw_image, material draw_abstract | Fluent draw_image: a picture frame with a pen over its lower-right corner | image, image-sparkle (Create image), pencil | app-nav.tsx:64, pages/illustrations.tsx:81, docs/research/companion-layer-2026-11-22/elements.md:61 |
| `pattern` | Pattern element; a system's Patterns | layout-template | square | 0 | none (Area-only) | Area-only: layout-template's panes with component's diamond mark in the large pane, a screen composed of components | layout-template (Template element), blocks | app-nav.tsx:66, docs/research/companion-layer-2026-11-22/elements.md:62 |
| `browser` | Web page element | app-window | square | 4 | phosphor browser, tabler browser, iconoir web-window, fluent globe_desktop | app-window's frame with an address pill in its top bar instead of the window dots, so a web page reads apart from an app screen | app-window: the inventory gave it Lucide's app-window (browser) role, but the app uses it for Screen layers and Preview | docs/research/companion-layer-2026-11-22/elements.md:63 |
| `poster` | Poster element | image | vertical | 2 | fluent rectangle_portrait, material crop_portrait | A portrait sheet with an image block over two text bars | rectangle-vertical, document | docs/research/companion-layer-2026-11-22/elements.md:64 |
| `social-post` | Social post element | image | square | 1 | iconoir post | Area-only: a square post, a small avatar ring and bar on top, an image block, heart below | image, gallery | docs/research/companion-layer-2026-11-22/elements.md:64 |
| `banner` | Banner element | image | horizontal | 0 | none (Area-only) | Area-only: a wide strip with a headline bar and a small button pill at its right | panel-top, toast | docs/research/companion-layer-2026-11-22/elements.md:64 |
| `chat-quote` | Voice element (how the system speaks) | chat | square | 6 | lucide message-square-quote, fluent comment_quote, remix chat-quote, bootstrap chat-quote, iconoir quote-message, sf quote.bubble | chat's bubble holding quote's two marks | waveform (labelled Voice, for dictation), megaphone | docs/research/companion-layer-2026-11-22/elements.md:65 |
| `microscope` | Research file kind | flask | square | 7 | lucide microscope, phosphor microscope, tabler microscope, fluent microscope, iconoir microscope, remix microscope, carbon microscope | The tube on the rising diagonal over a stage, a curved arm to a flat base | flask (Labs), binoculars | docs/research/companion-layer-2026-11-22/elements.md:66 |
| `file-bot` | Agent instructions file kind | document | vertical | 2 | tabler file-ai, remix file-ai | Tabler and Remix write AI on a page; Area: document's page with bot's head as the corner mark (no letters) | file-code, bot | docs/research/companion-layer-2026-11-22/elements.md:66, docs/BRIEF.md:122 |
| `clipboard-sparkle` | Brief file kind; the chat's prepared brief | clipboard | vertical | 0 | none (Area-only) | clipboard with the sparkle where its lines are, the AI family's sparkle modifier (chat-sparkle, text-sparkle) | clipboard-list (Tasks) | docs/research/companion-layer-2026-11-22/elements.md:66, docs/BRIEF.md:164, docs/BRIEF.md:284 |
| `moodboard` | Board folder kind; References' collections | layout-dashboard | square | 0 | none (Area-only) | Area-only: four tiles of mixed size, loosely placed with one tilted, a pin on it; kanban is columns of cards, layout-dashboard a fixed grid | kanban (labelled Board), layout-dashboard (Dashboard, Waterfall view), grid (Collections today) | docs/research/companion-layer-2026-11-22/elements.md:67, pages/imagery.tsx:214 |
| `variants` | Variants (sub-element) | component | square | 1 | tabler components | Figma draws a variant set as a dashed frame round its members: component's four diamonds inside square-dashed's frame | component (Tabler's components is the same four diamonds) | docs/research/companion-layer-2026-11-22/elements.md:78, docs/BRIEF.md:118 |
| `alternates` | Alternates (sub-element); a project's Explorations | copy | square | 0 | none (Area-only) | Area-only: a card with a dashed copy offset behind it and a small two-way arrow, designs being tried; replaces git-branch on Explorations (design words, not git) | git-branch (Branch), arrow-split (Split off), copy | docs/research/companion-layer-2026-11-22/elements.md:79, docs/BRIEF.md:119, app-nav.tsx:411 |
| `scan` | Captured (an element's origin); the scan family's base | scan | square | 7 | lucide scan, phosphor scan, tabler scan, fluent scan, remix scan, carbon scan, material scan | Four corner brackets alone: the part scan-check, scan-qr, scan-text and scan-face already share | square-dashed (corners plus dashes) | docs/BRIEF.md:128, design-capture.ts (captures a screen into a design) |
| `pencil-circle` | Draft status | add-circle | circle | 5 | phosphor pencil-circle, tabler edit-circle, fluent circle_edit, remix edit-circle, sf pencil.circle | The shared ring with pencil inside (Phosphor; Fluent breaks the ring with the pencil); replaces the bare ellipse | ellipse (Ellipse tool), compose | tile.tsx:92 |
| `focus-ring` | Focus ring setting (States) | rectangle | square | 0 | none (Area-only) | Area-only: a small rounded rectangle inside a second outline a gap away (the ring outside the control) | target (planned for focus, meaning goal), scan; Lucide's focus is a viewfinder | packages/tokens/src/axes/registry.ts:109, pages/setup-questions.ts:452 |
| `mouse-pointer-hover` | Hover settings (fill, stroke and shadow on hover) | pointer | square | 1 | fluent cursor_hover | Fluent: a rounded rectangle with the pointer resting on its lower-right edge | square-mouse-pointer (Select element), mouse-pointer-click (Click) | packages/tokens/src/axes/registry.ts:109 |
| `selection` | Selection settings (selected fill, stroke, tint) | rectangle | square | 2 | phosphor selection, tabler marquee | A square with four small square handles on its corners (a selection box); the dashed square references draw is Area's square-dashed (Placeholder) | square-dashed, square-mouse-pointer, brackets (planned for selection) | packages/tokens/src/axes/registry.ts:103, packages/tokens/src/axes/registry.ts:109 |
| `easing` | Easing setting | motion | square | 2 | tabler ease-in-out/ease-in-out-control-points, iconoir ease-in-out/ease-curve-control-points | An S-curve from bottom left to top right with no frame; motion's record says an S-curve inside a frame read as an integral or a chart | motion, activity, trending-up | packages/tokens/src/axes/registry.ts:110 |
| `density` | Density setting (Room) | list | square | 3 | tabler baseline-density-medium, fluent text_density, material density_medium | Three rows with a vertical double arrow beside them; three bare lines would be menu | menu, list, line-height | packages/tokens/src/axes/registry.ts:104, question-kit.tsx:366 |
| `capsule` | Pills setting; Pill corners | rectangle | horizontal | 4 | tabler capsule-horizontal, remix capsule, bootstrap capsule, sf capsule | A horizontal pill outline, fully round ends | ellipse (Pill corners today), toggle's track | question-kit.tsx:370, packages/tokens/src/axes/registry.ts:105 |
| `button` | Button family; Insert › Button, Icon button | capsule | horizontal | 3 | fluent button, carbon button--centered, radix button | Carbon: a rounded rectangle with one centred label bar; Fluent adds a leading dot | capsule, toggle | design-render.tsx:118, design-render.tsx:120, documentation/actions.mjs |
| `separator-horizontal` (+ `separator-vertical`) | Separator family; Insert › Separator | minus | square | 4 | lucide separator-horizontal, tabler separator-horizontal, radix divider-horizontal, fluent divider_short | One rule across with two small chevrons pointing away from it (Lucide); Tabler's separator is a dot-rule-dot | minus (its keywords say separator, divider) | design-render.tsx:132 |
| `progress-bar` | Progress family; Insert › Progress | capsule | horizontal | 2 | carbon progress-bar, tabler progress | Carbon: a rounded track with a shorter fill bar inside; Tabler's dashed ring is Area's circle-dashed | loader, circle-progress | design-render.tsx:130 |

### Batch B · 32 drawings · P1 · design-tool vocabulary: stroke ends and joins, stroke position and sides, hug/fill/fixed, spacing, constraints, order, vertical text alignment

| name | concept | family | keyline | libs | their names | telling detail | collisions | where |
|---|---|---|---|---|---|---|---|---|
| `stroke-cap-butt` | Stroke end: butt | stroke-weight | horizontal | 2 | lucide stroke-line-cap-butt, tabler cap-straight | Lucide: a thick stroke's end cut flush with a dashed centre-line's end | line, minus | design-inspector.tsx:34 (a Stroke group joins Fill and Corner) |
| `stroke-cap-round` | Stroke end: round | stroke-weight | horizontal | 2 | lucide stroke-line-cap-round, tabler cap-rounded | The same stroke ending in a half circle past the centre-line |  | design-inspector.tsx:34 |
| `stroke-cap-square` | Stroke end: square | stroke-weight | horizontal | 2 | lucide stroke-line-cap-square, tabler cap-projecting | The same stroke projecting square past the centre-line |  | design-inspector.tsx:34 |
| `stroke-join-miter` | Stroke join: miter | stroke-weight | square | 1 | lucide stroke-line-join-miter | A thick corner with a sharp outer point over a dashed centre-line corner | corner | design-inspector.tsx:34 |
| `stroke-join-round` | Stroke join: round | stroke-weight | square | 1 | lucide stroke-line-join-round | The same corner rounded outside | corner | design-inspector.tsx:34 |
| `stroke-join-bevel` | Stroke join: bevel | stroke-weight | square | 1 | lucide stroke-line-join-bevel | The same corner cut flat at 45° | corner | design-inspector.tsx:34 |
| `stroke-inside` | Stroke position: inside | stroke-weight | square | 0 | none (Area-only) | Area-only (Figma's stroke position): a dashed square for the shape's edge with the stroke drawn just inside it | square-dashed, padding | design-inspector.tsx:34 |
| `stroke-center` | Stroke position: center | stroke-weight | square | 0 | none (Area-only) | The stroke straddling the dashed edge |  | design-inspector.tsx:34 |
| `stroke-outside` | Stroke position: outside | stroke-weight | square | 0 | none (Area-only) | The stroke just outside the dashed edge |  | design-inspector.tsx:34 |
| `border-top` (+ `border-right`, `border-bottom`, `border-left`) | Stroke on one side (top; right, bottom, left are turns) | sides | square | 7 | tabler border-top, iconoir border-top, bootstrap border-top, fluent border_top, material border_top, radix border-top, carbon border--top | A dotted square with its top edge solid | sides (individual strokes), padding-side | design-inspector.tsx:34 |
| `border-all` | Stroke on every side | sides | square | 5 | tabler border-all, fluent border_all, material border_all, radix border-all, bootstrap border-all | The square solid with a solid cross inside (every edge, inner ones too) | rectangle, table, grid | design-inspector.tsx:34 |
| `hug-horizontal` (+ `hug-vertical`) | Hug contents, width (Figma's Hug) | fold-horizontal | square | 2 | fluent arrow_autofit_width, tabler arrow-autofit-width | Fluent: a box with arrows along its width. Area: two arrows pointing in at a box's sides | fold-horizontal (arrows into a line), unfold-horizontal | design-edit.ts:218, design-select.tsx:600 |
| `stretch-horizontal` (+ `stretch-vertical`) | Fill container, width (Figma's Fill) | arrow-left-right | square | 4 | lucide stretch-horizontal, fluent align_stretch_horizontal, radix stretch-horizontally, material align_stretch | Fluent: bars running full width between two edge lines; Lucide: two wide bars stacked | arrow-left-right (Resize), unfold-horizontal | design-edit.ts:218 |
| `width` (+ `height`) | Fixed width (height is its turn) | ruler | square | 3 | fluent fixed_width, radix width/height, material width_normal | Fluent: a box with a dimension line with end ticks above it | ruler, arrow-left-right | design-edit.ts:218 |
| `dimensions` | Size (width and height) | ruler | square | 3 | tabler dimensions, radix dimensions, lucide square-dimensions | Tabler: a box with a dimension arrow across its top and another down its side | aspect-ratio, expand | design-edit.ts:111 (size rows) |
| `align-baseline` | Align to text baseline | align-bottom | square | 2 | radix align-baseline, fluent text_baseline | Fluent: an A standing on a line; Radix: two items of different height on one line | text-color (an A over a bar; Lucide calls it baseline), align-bottom | design-edit.ts:190 (Layout group) |
| `space-between-horizontal` (+ `space-between-vertical`) | Auto layout: space between | distribute-horizontal | square | 4 | lucide align-horizontal-space-between, fluent align_space_between_horizontal, radix space-between-horizontally, material align_space_between | Lucide: two items pushed against two edge lines, the space between them | distribute-horizontal, gap | design-edit.ts:190 |
| `space-around-horizontal` (+ `space-around-vertical`) | Auto layout: space around | distribute-horizontal | square | 3 | lucide align-horizontal-space-around, fluent align_space_around_horizontal, material align_space_around | One item centred between two edge lines with equal space each side | align-center, padding-sides | design-edit.ts:190 |
| `constraint-left` (+ `constraint-top`, `constraint-right`, `constraint-bottom`) | Constraint: left (top, right, bottom are turns) | absolute-position | square | 2 | radix pin-left, carbon constraint | Radix pin-left: an item tied to a frame's left edge by a short line | absolute-position, pushpin, align-left | design-edit.ts:111 |
| `constraint-center-horizontal` (+ `constraint-center-vertical`) | Constraint: center | absolute-position | square | 0 | none (Area-only) | Area-only: an item on a frame's dashed vertical centre-line | align-center | design-edit.ts:111 |
| `constraint-scale` | Constraint: scale | absolute-position | square | 0 | none (Area-only) | Area-only: an item with lines to two opposite edges and expand's corner arrows | expand | design-edit.ts:111 |
| `clip-content` | Clip content (frames) | frame | square | 0 | none (Area-only) | Area-only: a frame whose inner shape runs past its edge and is cut there | crop, mask | design-edit.ts:111 |
| `bring-forward` | Bring forward one step | bring-to-front | square | 3 | remix bring-forward, carbon bring-forward, fluent position_forward | Two overlapping squares, the front one lifted with a short up arrow; bring-to-front keeps the whole stack | bring-to-front is labelled Bring forward today: relabel it Bring to front when this lands | design-select.tsx:848 (the stage toolbar) |
| `send-backward` | Send backward one step | send-to-back | square | 3 | remix send-backward, carbon send-backward, fluent position_backward | The mirror: the back square lowered one step | send-to-back is labelled Send backward today | design-select.tsx:848 |
| `text-align-top` | Vertical text alignment: top | text-align-left | square | 2 | radix text-align-top, fluent textbox_align_top | Fluent: a box with two short text lines against its top edge | align-top (aligns objects) | design-edit.ts:206 (Type group) |
| `text-align-middle` | Vertical text alignment: middle | text-align-left | square | 2 | radix text-align-middle, fluent textbox_align_middle | The lines centred in the box | align-middle | design-edit.ts:206 |
| `text-align-bottom` | Vertical text alignment: bottom | text-align-left | square | 2 | radix text-align-bottom, fluent textbox_align_bottom | The lines against the bottom edge | align-bottom | design-edit.ts:206 |
| `paragraph-spacing` | Paragraph spacing | line-height | square | 1 | fluent text_add_space_after | Two blocks of text lines with a vertical double arrow between them | line-height, gap-vertical | design-edit.ts:206 |
| `text-weight` | Weight setting and Weight row | bold | horizontal | 0 | none (Area-only) | Area-only: three bars of rising thickness ending in bold's solid B; a lone B is Bold | bold, stroke-weight | packages/tokens/src/axes/registry.ts:104 (regular-weight), design-edit.ts:207 |
| `squircle` | Corner smoothing | rectangle | square | 1 | lucide squircle | Lucide squircle: a superellipse outline, the app-icon tile bare | app-icon, stop, rectangle | packages/tokens/src/axes/registry.ts:105 (Shape) |
| `bezier` | Edit vector points | spline | square | 5 | phosphor bezier-curve, bootstrap bezier, tabler vector-bezier, fluent bezier_curve_square, sf beziercurve | A curve through a square anchor with a straight handle and two round end nodes | spline (Path), pen-tool | design-select.tsx:51 (stage tools) |
| `pencil-ruler` | The Inspector's Design view | pencil | square | 5 | lucide pencil-ruler, phosphor pencil-ruler, tabler pencil-ruler, remix pencil-ruler, sf pencil.and.ruler | A pencil and a ruler crossed in an X | ruler, pencil, pen-tool | studio.tsx:1291 |

### Batch C · 36 drawings · P1 · component families, effects, easing, 3D primitives, connections

| name | concept | family | keyline | libs | their names | telling detail | collisions | where |
|---|---|---|---|---|---|---|---|---|
| `tabs` | Tabs family | app-window | square | 4 | phosphor tabs, tabler tabs, fluent tabs, material tabs | Tabler: a window whose top edge steps up into one raised tab | app-window, folder | documentation/navigation.mjs (tabs) |
| `breadcrumb` | Breadcrumb family | chevron-right | horizontal | 0 | none (Area-only) | Area-only: three short bars joined by two small chevrons in a row | chevrons-right, route | documentation/navigation.mjs (breadcrumb) |
| `pagination` | Pagination family | chevron-left | horizontal | 0 | none (Area-only) | Area-only: three dots, the middle one solid, between a left and a right chevron | more-horizontal, chevron-first | documentation/navigation.mjs (pagination) |
| `stepper` | Stepper family | git-commit | horizontal | 3 | phosphor steps, fluent steps, material steppers | Three nodes on one line, the first two solid; Phosphor and Fluent draw stairs instead | git-commit, workflow, timeline | documentation/navigation.mjs (stepper) |
| `tooltip` | Tooltip family | chat | square | 3 | tabler tooltip, material tooltip, fluent tooltip_quote | Tabler: a small rounded box with a pointer below it and a target dot under the pointer | chat, info (keyword tooltip) | documentation/navigation.mjs (tooltip) |
| `popover` | Popover and Hover card families | app-window | square | 1 | carbon popup | Area-only: a panel with a small notch on its top edge floating over a short trigger bar; Carbon's popup is two stacked windows | picture-in-picture, copy | documentation/navigation.mjs (popover, hover-card) |
| `dialog` | Dialog and Confirm dialog families | app-window | square | 1 | material dialogs | A small box with a title bar centred inside a larger frame (the dimmed page) | app-window, picture-in-picture | documentation/navigation.mjs (dialog, confirm-dialog) |
| `toast` | Toast family | panel-bottom | square | 1 | material toast | A short rounded card near the bottom of a frame | panel-bottom, bell | documentation/status.mjs (toast) |
| `skeleton` | Skeleton family | square-dashed | square | 1 | material skeleton | A circle beside two rounded bars of different length, light (a loading placeholder) | square-dashed (Placeholder) | documentation/status.mjs (skeleton) |
| `textarea` | Textarea family | square-text-cursor | square | 3 | bootstrap textarea-resize/textarea, phosphor textbox, fluent textbox | Bootstrap: a field with a resize grip in its lower-right corner; Area adds two text lines | square-text-cursor (Input field) | documentation/fields.mjs (textarea) |
| `dropdown` | Select and Custom select families | square-text-cursor | horizontal | 4 | radix dropdown-menu, material dropdown, carbon list--dropdown, remix dropdown-list | A field with a chevron-down at its right end | chevrons-up-down (labelled Select) | documentation/fields.mjs (select, custom-select) |
| `slider` | Slider family | sliders | horizontal | 2 | radix slider, iconoir control-slider | One track with a round knob part way along, filled before the knob | sliders (Adjust: three faders), toggle | documentation/actions.mjs (slider) |
| `segmented` | Segmented and Toggle group families | capsule | horizontal | 2 | bootstrap segmented-nav, material segment | Bootstrap: a pill track split in three, the first segment filled | toggle, columns | documentation/actions.mjs (segmented, toggle-group, button-group) |
| `toolbar` | Toolbar family | capsule | horizontal | 1 | material toolbar | A long rounded bar holding three small squares (tools) | panel-top, menu | documentation/actions.mjs (toolbar) |
| `split-button` | Split button family | button | horizontal | 0 | none (Area-only) | Area-only: button's pill divided by a rule, a chevron-down in its right part | button, dropdown | documentation/actions.mjs (split-button) |
| `card` | Card, Design card and Asset card families | rectangle | square | 3 | fluent card_ui, bootstrap card-heading, lucide rectangle-horizontal | Fluent card_ui: a rounded card with a filled band and a short bar; Area: an image band on top, two text bars below | cards (labelled Stack), credit-card, id-card | documentation/content.mjs (card, design-card, asset-card) |
| `box-model` | Box model family (margin, border, padding) | padding | square | 2 | tabler box-model, radix box-model | Tabler: nested squares with their corners joined | padding, cube | documentation/pickers.mjs (box-model) |
| `composer` | Composer family | chat | horizontal | 0 | none (Area-only) | Area-only: a rounded input with one text line and arrow-up-circle's send at its right end | compose (labelled New chat), chat | documentation/conversation.mjs (composer) |
| `queue` | Queue family | list | square | 3 | phosphor queue, heroicons queue-list, material queue_music | Phosphor: three list lines with a small play triangle on the last | playlist, list | documentation/conversation.mjs (queue) |
| `count` | Count family; Insert › Count | badge | horizontal | 1 | carbon notification-counter | Area-only: a small pill holding a short bar for its number; Carbon puts a dot on a corner, which bell-dot and square-badge already do | badge, square-badge, hash | design-render.tsx:124, documentation/status.mjs (count) |
| `context-menu` | Context menu family | menu | square | 0 | none (Area-only) | Area-only: a menu card with three item lines and the pointer at its top-left corner | menu, more-vertical | documentation/navigation.mjs (context-menu) |
| `shadow-inner` | Inner shadow (Figma's effect) | shadow | square | 2 | radix shadow-inner, tabler inner-shadow-bottom | shadow's square with the solid band inside its top-left edges | shadow | pages/materials.tsx:569 (Effects) |
| `grain` | Noise effect | opacity | square | 3 | phosphor grains, tabler grain, material grain | Tabler: scattered dots of two sizes in a loose square, no frame | opacity (an even dot grid in a frame) | pages/materials.tsx:569 |
| `gradient-radial` | Radial gradient fill | gradient | circle | 0 | none (Area-only) | Area-only: gradient's ramp drawn as rings tightening toward the centre | token (two rings), target | design-edit.ts:199 |
| `gradient-angular` | Angular gradient fill | gradient | circle | 0 | none (Area-only) | Area-only: a circle swept by short radial dashes growing around it | loader, circle-progress | design-edit.ts:199 |
| `diamond-swap` | Swap instance | diamond | circle | 0 | none (Area-only) | Area-only: diamond (Instance) between two curved arrows | sync, refresh | design-edit.ts:111 (Component group) |
| `diamond-off` | Detach instance | diamond | circle | 1 | radix component-none | diamond with the shared slash | prohibited | design-edit.ts:111 |
| `ease-in` | Easing: ease in | easing | square | 2 | tabler ease-in, iconoir ease-in | easing's curve, flat at the start and steep at the end | trending-up | packages/tokens/src/axes/registry.ts:110 |
| `ease-out` | Easing: ease out | easing | square | 2 | tabler ease-out, iconoir ease-out | Steep at the start, flat at the end |  | packages/tokens/src/axes/registry.ts:110 |
| `transition` | Flow transitions (prototype) | arrow-right-from-line | square | 4 | tabler transition-right, iconoir transition-right, fluent slide_transition, material transition_push | Tabler: a frame with an arrow leaving it through a second frame's edge | arrow-right-to-line, log-out | flow-map.tsx:271 |
| `cylinder` | 3D render element (a primitive beside cube) | cube | vertical | 5 | lucide cylinder, phosphor cylinder, tabler cylinder, iconoir cylinder, sf cylinder | An upright cylinder: an ellipse top and a curved base | database (stacked discs) | docs/research/companion-layer-2026-11-22/elements.md:61 |
| `cone` | 3D primitive | cube | square | 5 | lucide cone, tabler cone, fluent cone, bootstrap cone, sf cone | An apex over an ellipse base | polygon (triangle) | docs/research/companion-layer-2026-11-22/elements.md:61 |
| `pyramid` | 3D primitive | cube | square | 3 | lucide pyramid, tabler pyramid, sf pyramid | A triangle with one inner edge from apex to the base's front corner | polygon, cube-wireframe | docs/research/companion-layer-2026-11-22/elements.md:61 |
| `plug-check` | A connection's Test (it read the system back) | plug | square | 3 | fluent plug_connected_checkmark, phosphor plugs-connected, tabler plug-connected | plug with the check as its corner mark (Fluent) | plug, plug-off | docs/BRIEF.md:264, pages/settings.tsx:235 |
| `copy-sparkle` | Copy for any AI | copy | square | 0 | none (Area-only) | copy with the sparkle as the front sheet's mark (the AI family's modifier) | copy, duplicate | docs/BRIEF.md:267 |
| `token-off` | A literal value introduced (off-system), in Activity | token | circle | 0 | none (Area-only) | token's rings with the shared slash | prohibited | docs/BRIEF.md:302, activity-kit.tsx:36 |

### Batch D · 40 drawings · P2 · general objects most libraries have: everyday, travel, health

| name | concept | family | keyline | libs | their names | telling detail | collisions | where |
|---|---|---|---|---|---|---|---|---|
| `eyeglasses` | Glasses (reading, preview, accessibility) |  | horizontal | 10 | lucide glasses, phosphor eyeglasses, tabler eyeglass, fluent glasses, material eyeglasses, iconoir glasses, remix glasses, bootstrap eyeglasses, carbon reading--glasses, sf eyeglasses | Two lens rings joined by a bridge, arms back from the outer edges | incognito (hat and glasses) | demo scenes |
| `moon-stars` | Night, sleep, do not disturb | moon | square | 5 | phosphor moon-stars, tabler moon-stars, material moon_stars, bootstrap moon-stars, sf moon.stars | moon with two small stars beside it (a single sparkle stays single in Area: use small four-point stars) | moon, sparkle | demo scenes |
| `rainbow` | Rainbow; color variety |  | horizontal | 6 | lucide rainbow, phosphor rainbow, tabler rainbow, remix rainbow, bootstrap rainbow, sf rainbow | Three concentric half rings on a baseline |  | demo scenes |
| `tornado` | Severe weather | wind | square | 8 | lucide tornado, phosphor tornado, tabler tornado, material tornado, remix tornado, bootstrap tornado, carbon tornado, sf tornado | Stacked horizontal strokes narrowing downward and leaning | wind | demo scenes (weather) |
| `flower` | Flower; nature, gifts | leaf | square | 6 | lucide flower, phosphor flower, tabler flower, iconoir flower, remix flower, bootstrap flower1 | A ring centre with five round petals | leaf, tree | demo scenes |
| `cake` | Birthday, celebration | party-popper | square | 7 | lucide cake, phosphor cake, tabler cake, heroicons cake, material cake, remix cake, bootstrap cake | A tiered cake with candles on top | gift, party-popper | demo scenes |
| `balloon` | Celebration | party-popper | vertical | 6 | lucide balloon, phosphor balloon, tabler balloon, fluent balloon, bootstrap balloon, sf balloon | An oval balloon with a knot and a wavy string |  | demo scenes |
| `certificate` | Certificate, credential | award | square | 6 | lucide certificate, phosphor certificate, tabler certificate, fluent certificate, remix certificate, carbon certificate | A sheet with a rosette seal on its lower corner | award, badge-check | demo scenes |
| `feather` | Lightweight, writing (quill) | pen | square | 5 | lucide feather, phosphor feather, tabler feather, feather feather, bootstrap feather | A feather on the rising diagonal with a central shaft | pen | demo scenes |
| `flashlight` | Torch | lightbulb | vertical | 6 | lucide flashlight, phosphor flashlight, fluent flashlight, material flashlight_on, remix flashlight, sf flashlight.on.fill | A torch body with a wider head (lightbulb's keywords say flashlight) | lightbulb | demo scenes |
| `lamp` | Lamp, home | lightbulb | vertical | 5 | lucide lamp, phosphor lamp, tabler lamp, iconoir lamp, bootstrap lamp | A trapezoid shade on a stem and foot | lightbulb | demo scenes |
| `sofa` | Furniture, living room | home | horizontal | 5 | lucide sofa, tabler sofa, iconoir sofa, remix sofa, sf sofa | A sofa: back, two arms, seat |  | demo scenes (store) |
| `bed` | Bed, stay, sleep | home | horizontal | 6 | lucide bed, phosphor bed, tabler bed, fluent bed, material bed, iconoir bed | A bed in side view with a pillow and headboard |  | demo scenes (travel) |
| `hd` | Video quality | captions | horizontal | 6 | lucide hd, fluent hd, material hd, iconoir hd, remix hd, carbon hd | captions' rounded box holding HD | captions | video-player family |
| `hdr` | High dynamic range | captions | horizontal | 5 | tabler hdr, fluent hdr, material hdr_on, iconoir hdr, carbon hdr | The same box holding HDR (dense at 16: needs a 3-letter cut) | captions, hd | video-player family |
| `aperture` | Camera aperture; photography style | camera | circle | 5 | lucide aperture, phosphor aperture, tabler aperture, feather aperture, carbon aperture | A ring with six blades meeting round a hexagonal opening | camera, disc | docs/research/companion-layer-2026-11-22/elements.md:61 (Photography style) |
| `router` | Router, network | server | horizontal | 7 | lucide router, tabler router, fluent router, material router, remix router, bootstrap router, carbon router | A flat box with two antennas and port dots | server, wifi | demo scenes |
| `recycle` | Recycle, reuse | repeat | square | 7 | lucide recycle, phosphor recycle, tabler recycle, fluent recycle, remix recycle, bootstrap recycle, carbon recycle | Three chasing arrows round a triangle | repeat, sync | demo scenes |
| `joystick` | Arcade, game input | gamepad | square | 5 | lucide joystick, phosphor joystick, fluent joystick, material joystick, bootstrap joystick | A stick with a ball top on a low base | gamepad | demo scenes |
| `ear` | Hearing, listen |  | vertical | 5 | lucide ear, phosphor ear, tabler ear, bootstrap ear, sf ear | An ear outline with an inner curve | headphones | accessibility settings |
| `section` | Section sign (§) | pilcrow | vertical | 3 | lucide section, tabler section, radix section | The § mark, pilcrow's sibling in the Type set | pilcrow | documentation (hatnote, references) |
| `backpack` | Backpack: school, travel | briefcase | vertical | 8 | lucide backpack, phosphor backpack, tabler backpack, fluent backpack, material backpack, radix backpack, bootstrap backpack, sf backpack | A rounded pack with a front pocket and a top loop | briefcase, shopping-bag | demo scenes |
| `luggage` | Luggage, trip | briefcase | vertical | 9 | lucide luggage, tabler luggage, fluent luggage, material luggage, bootstrap luggage, phosphor suitcase, iconoir suitcase, remix suitcase, sf suitcase | A tall case on two wheels with a top handle (briefcase's keywords say suitcase; this is the travel case) | briefcase (Work) | demo scenes (travel) |
| `handbag` | Handbag, fashion | shopping-bag | square | 6 | lucide handbag, phosphor handbag, iconoir handbag, remix handbag, bootstrap handbag, sf handbag | A trapezoid bag with an arched handle | shopping-bag, basket | demo scenes (store) |
| `shirt` | Clothing |  | square | 5 | lucide shirt, tabler shirt, fluent shirt, iconoir shirt, remix shirt | A T-shirt outline with short sleeves |  | demo scenes (store) |
| `bike` | Bicycle | car | horizontal | 8 | lucide bike, phosphor bicycle, tabler bike, iconoir bicycle, remix bike, bootstrap bicycle, carbon bicycle, sf bicycle | Two wheels joined by a triangular frame with a seat and bar |  | demo scenes (travel) |
| `scooter` | Kick scooter | car | square | 7 | lucide scooter, phosphor scooter, tabler scooter, material scooter, bootstrap scooter, carbon scooter, sf scooter | Two small wheels, a deck and a tall stem with a bar |  | demo scenes (travel) |
| `bus` | Bus, transit | car | square | 7 | lucide bus, phosphor bus, tabler bus, iconoir bus, remix bus, carbon bus, sf bus | A front view: windscreen band, two lights, two wheels | car, truck | demo scenes (travel) |
| `train` | Train, rail | car | square | 6 | phosphor train, tabler train, material train, iconoir train, remix train, carbon train | A front view with a rounded top, a window band, two lights and rails below | bus | demo scenes (travel) |
| `tram` | Tram | train | square | 5 | phosphor tram, material tram, iconoir tram, carbon tram, sf tram | train's front with a pantograph on top | train | demo scenes (travel) |
| `sailboat` | Sailing, sea travel | anchor | square | 5 | lucide sailboat, phosphor sailboat, tabler sailboat, remix sailboat, sf sailboat | A hull with a triangular sail on a mast | anchor | demo scenes (travel) |
| `drone` | Drone, aerial |  | square | 7 | lucide drone, phosphor drone, tabler drone, material drone, iconoir drone, carbon drone, sf drone | A small body with four rotor rings on arms |  | demo scenes |
| `road` | Road, trip distance | route | square | 5 | lucide road, tabler road, fluent road, material road, carbon road | Two edges converging to the horizon with a dashed centre line | route, milestone | demo scenes (travel) |
| `elevator` | Elevator, floors | building | square | 6 | lucide elevator, phosphor elevator, tabler elevator, fluent elevator, material elevator, iconoir elevator | A door frame with up and down triangles | building | demo scenes (places) |
| `stairs` | Stairs, steps | building | square | 5 | phosphor stairs, tabler stairs, material stairs, remix stairs, sf stairs | A stepped line rising left to right | stepper (Phosphor's steps) | demo scenes (places) |
| `tent` | Camping, outdoor stay | mountain | square | 6 | lucide tent, phosphor tent, tabler tent, fluent tent, remix tent, sf tent | A triangular tent with an open door flap | polygon | demo scenes (travel) |
| `hospital` | Hospital, care | building | square | 7 | lucide hospital, phosphor hospital, tabler hospital, iconoir hospital, remix hospital, bootstrap hospital, carbon hospital | building with a plus on its front | building, add | demo scenes (places) |
| `stethoscope` | Health, checkup |  | square | 8 | lucide stethoscope, phosphor stethoscope, tabler stethoscope, fluent stethoscope, material stethoscope, remix stethoscope, carbon stethoscope, sf stethoscope | Two ear tubes joining a looped tube to a round chest piece | activity | demo scenes |
| `pill` | Medicine | capsule | square | 6 | lucide pill, phosphor pill, tabler pill, fluent pill, material pill, sf pill | capsule's pill turned to the rising diagonal and split across | capsule (the shape), the Pills setting's word | demo scenes |
| `syringe` | Vaccination, injection |  | square | 6 | lucide syringe, phosphor syringe, fluent syringe, material syringe, remix syringe, sf syringe | A barrel on the falling diagonal with a plunger and needle |  | demo scenes |

### Batch E · 25 drawings · P3 · family completeness: containers, carets, sorting, text size, people, places, weather

| name | concept | family | keyline | libs | their names | telling detail | collisions | where |
|---|---|---|---|---|---|---|---|---|
| `square-info` | Info in the square container | square-alert | square | 3 | tabler info-square, bootstrap info-square, sf info.square | stop's square holding info's i | info | status marks |
| `square-help` | Help in the square container | square-alert | square | 1 | sf questionmark.square | The square holding help's hook and dot | help | status marks |
| `square-chevron-up` (+ `square-chevron-right`, `square-chevron-down`, `square-chevron-left`) | Chevron in a square (right, down, left are turns) | square-arrow-up | square | 4 | lucide square-chevron-up, tabler square-chevron-up, bootstrap caret-up-square, sf chevron.up.square | The square holding chevron at its inside size | chevron-up-circle | accordion, tree rows |
| `caret-down` (+ `caret-up`, `caret-left`, `caret-right`) | Solid disclosure caret (up, left, right are turns) | polygon | square | 5 | phosphor caret-down, tabler caret-down, fluent caret_down, radix caret-down, bootstrap caret-down | A small solid triangle pointing down (Radix triangle-down; Phosphor's caret is a chevron) | chevron-down, polygon, eject | tree-view, select |
| `caret-up-down` | Sort or select caret pair | caret-down | vertical | 1 | radix caret-sort | Two small solid carets, up over down | chevrons-up-down | table headers |
| `move-diagonal` (+ `move-diagonal-2`) | Resize on the diagonal (move-diagonal-2 is its mirror) | move-horizontal | square | 2 | lucide move-diagonal, tabler arrows-diagonal | One diagonal stem with a head at each end | expand (corner arrows apart) | resize handles |
| `sort-alpha-descending` | Sort Z to A | sort-alpha | square | 2 | lucide arrow-down-z-a, remix sort-alphabet-desc | sort-alpha with the letters reversed | sort-alpha (A to Z) | data views |
| `sort-numeric-descending` | Sort 9 to 0 | sort-numeric | square | 1 | remix sort-number-desc | sort-numeric reversed | sort-numeric | data views |
| `text-wrap-off` | No wrap; truncate | text-wrap | square | 2 | tabler text-wrap-disabled, fluent text_wrap_off | text-wrap's lines running straight past a bar, no return arrow | text-wrap | design-edit.ts:206 (text resizing) |
| `text-size-increase` | Larger text (text-size-decrease is its pair) | text-size | square | 4 | lucide a-arrow-up, tabler text-increase, fluent font_increase, material text_increase | A with a small up arrow beside it | text-size | type controls |
| `text-size-decrease` | Smaller text | text-size | square | 3 | lucide a-arrow-down, fluent font_decrease, material text_decrease | A with a small down arrow | text-size | type controls |
| `person-alert` | Account problem | person | square | 5 | lucide user-exclamation-point, tabler user-exclamation, fluent person_alert, material person_alert, bootstrap person-exclamation | person-add's figure with warning's ! beside it | person-x | settings, people lists |
| `person-off` | Deactivated, hidden person | person | square | 4 | tabler user-off, material person_off, bootstrap person-slash, sf person.slash | person with the shared slash | person-x, person-remove | people lists |
| `image-search` | Find images | image | square | 3 | tabler photo-search, fluent image_search, material image_search | image with a small lens as its corner mark | search, square-search | References search |
| `image-pen` | Edit image | image | square | 3 | tabler photo-edit, fluent image_edit, remix image-edit | image with the pen corner mark (file-pen's) | pencil-sparkle, image-sparkle | asset actions |
| `location-check` | Confirmed place | location | square | 3 | lucide map-pin-check, tabler location-check, fluent location_checkmark | location with the check corner mark | location-add | demo scenes |
| `location-search` | Find a place | location | square | 2 | lucide map-pin-search, tabler location-search | location with the lens corner mark | locate | demo scenes |
| `calendar-cog` | Calendar settings | calendar | square | 3 | lucide calendar-cog, tabler calendar-cog, fluent calendar_settings | calendar with the cog corner mark (file-cog's) | calendar-sync | settings |
| `calendar-star` | Special date, highlight | calendar | square | 3 | phosphor calendar-star, tabler calendar-star, fluent calendar_star | calendar with a small star in its body | calendar-check | demo scenes |
| `call-forwarded` | Forwarded call (with call-incoming, call-outgoing, phone-missed) | call | square | 5 | lucide phone-forwarded, fluent call_forward, material phone_forwarded, bootstrap telephone-forward, feather phone-forwarded | call's handset with a short right arrow above it | call-outgoing (a diagonal arrow out) | demo scenes |
| `globe-clock` | Time zone | globe | circle | 7 | lucide globe-clock, tabler timezone, fluent globe_clock, material globe_clock, iconoir time-zone, remix time-zone, sf globe.badge.clock | globe with the clock corner mark | clock, globe | settings (time zone) |
| `wifi-medium` | Wi-Fi, two of three bars (between wifi-low and wifi) | wifi | square | 6 | phosphor wifi-medium, tabler wifi-2, fluent wifi_2, material wifi_2_bar, remix signal-wifi-2, bootstrap wifi-2 | wifi with its outer arc dropped | wifi-low | status bars |
| `sunset` | Sunset, sunrise's pair | sunrise | square | 6 | lucide sunset, tabler sunset, bootstrap sunset, carbon sunset, feather sunset, sf sunset | sunrise with its arrow pointing down | sunrise (its keywords say sunset) | demo scenes (weather) |
| `cloud-drizzle` | Light rain | cloud-rain | square | 7 | lucide cloud-drizzle, fluent weather_drizzle, remix drizzle, bootstrap cloud-drizzle, carbon rain--drizzle, feather cloud-drizzle, sf cloud.drizzle | cloud-rain with short dots instead of streaks | cloud-rain | demo scenes (weather) |
| `cloud-fog` | Fog | cloud | square | 5 | lucide cloud-fog, phosphor cloud-fog, tabler cloud-fog, bootstrap cloud-fog, sf cloud.fog | cloud over two horizontal lines | cloud, wind | demo scenes (weather) |

### Batch F · 25 drawings · P3 · family completeness: database, mail, shield, cloud, files, currencies

| name | concept | family | keyline | libs | their names | telling detail | collisions | where |
|---|---|---|---|---|---|---|---|---|
| `folder-user` | Shared folder, a person's folder (file-user's modifier) | folder | square | 6 | lucide folder-user, phosphor folder-user, tabler folder-user, fluent folder_person, material folder_shared, remix folder-user | folder with the person corner mark | folders (Collections) | projects shared with a team |
| `chat-text` | Message with text, transcript | chat | square | 5 | phosphor chat-text, fluent comment_text, iconoir message-text, bootstrap chat-text, sf text.bubble | chat's bubble with two text lines inside | chat-more (Typing), chat-dot | chat history |
| `chat-search` | Search chats | chat | square | 3 | tabler message-search, iconoir bubble-search, remix chat-search | chat with the lens corner mark | search | chat/chat.tsx:913 (Past chats) |
| `database-check` | Data verified, synced | database | square | 5 | lucide database-check, tabler database-check, fluent database_checkmark, iconoir database-check, bootstrap database-check | database with the check corner mark | cloud-check | Data element, connections |
| `database-cog` | Database settings (server-cog's modifier) | database | square | 5 | lucide database-cog, tabler database-cog, fluent database_settings, iconoir database-settings, bootstrap database-gear | database with the cog corner mark | server-cog | settings |
| `database-x` | Data error, remove source | database | square | 4 | lucide database-x, tabler database-x, iconoir database-xmark, bootstrap database-x | database with the × corner mark |  | connections |
| `database-warning` | Data problem | database | square | 4 | tabler database-exclamation, fluent database_warning, iconoir database-warning, bootstrap database-exclamation | database with warning's ! as its corner mark |  | connections |
| `database-add` | Add a data source | database | square | 3 | lucide database-plus, tabler database-plus, bootstrap database-add | database with the add corner mark |  | Library › Add (Data) |
| `mail-x` | Bounced or discarded mail | mail | square | 4 | lucide mail-x, tabler mail-x, fluent mail_dismiss, bootstrap envelope-x | mail with the × corner mark | mail-warning (Delivery failed) | demo scenes |
| `mail-off` | Email notifications off | mail | square | 3 | tabler mail-off, fluent mail_off, material mail_off | mail with the shared slash | bell-off | settings |
| `shield-question` | Unverified, security question | shield | square | 5 | lucide shield-question-mark, tabler shield-question, fluent shield_question, material shield_question, iconoir shield-question | shield holding help's ? | shield-alert | Permissions |
| `shield-minus` | Remove protection or permission (shield-plus's pair) | shield | square | 4 | lucide shield-minus, tabler shield-minus, iconoir shield-minus, bootstrap shield-minus | shield holding a minus | shield-off | Permissions |
| `cloud-x` | Upload failed, removed from cloud | cloud | square | 4 | phosphor cloud-x, tabler cloud-x, fluent cloud_dismiss, iconoir cloud-xmark | cloud with the × mark | cloud-alert, cloud-off | remote connector status |
| `cloud-add` | Add to cloud, new remote | cloud | square | 3 | tabler cloud-plus, fluent cloud_add, bootstrap cloud-plus | cloud with the add mark | cloud-upload | remote connector |
| `code-off` | Code hidden, technical tools off | code | square | 4 | tabler code-off, fluent code_off, material code_off, bootstrap code-slash | code with the shared slash | bug-off | tech-tools.ts (Technical tools off) |
| `tag-off` | No category, untagged | tag | square | 4 | tabler tag-off, fluent tag_off, material label_off, sf tag.slash | tag with the shared slash | tag | categories filter |
| `link-add` | Add a link (Link file kind) | link | square | 2 | tabler link-plus, fluent link_add | link with the add corner mark | link | docs/research/companion-layer-2026-11-22/elements.md:66 (Link) |
| `file-font` | Font file (a Typeface's source) | file-code | vertical | 1 | bootstrap file-font | document's page with a small A; the labelled file-type family the inventory plans (PDF, CSV, ZIP) may cover it | file-code | docs/BRIEF.md:116 (sources: a font) |
| `file-svg` | SVG file (an Icon's source) | file-code | vertical | 3 | phosphor file-svg, tabler file-type-svg, bootstrap filetype-svg | The page with a small pen node, or SVG in the labelled family | file-image | docs/BRIEF.md:116 |
| `file-csv` | CSV file (a Data element's source) | file-spreadsheet | vertical | 1 | phosphor file-csv | The labelled family's CSV (inventory: file-pdf row, later) | file-spreadsheet | docs/BRIEF.md:116 |
| `file-css` | CSS file (generated design-system/css) | file-code | vertical | 1 | phosphor file-css | The labelled family's CSS | file-code | docs/BRIEF.md:232 |
| `file-html` | HTML file, web page source | file-code | vertical | 6 | phosphor file-html, tabler html, material html, iconoir html5, remix html5, carbon html | The labelled family's HTML (Tabler and Material draw the word or tag) | file-code, code | file kinds |
| `currency-pound` | Pound price | currency-euro | square | 5 | tabler currency-pound, heroicons currency-pound, material currency_pound, bootstrap currency-pound, carbon currency--pound | currency-euro's construction with £ | dollar | commerce demos |
| `currency-yen` | Yen price | currency-euro | square | 5 | tabler currency-yen, heroicons currency-yen, material currency_yen, bootstrap currency-yen, carbon currency--yen | The same with ¥ |  | commerce demos |
| `currency-rupee` | Rupee price | currency-euro | square | 5 | tabler currency-rupee, heroicons currency-rupee, material currency_rupee, bootstrap currency-rupee, carbon currency--rupee | The same with ₹ |  | commerce demos |

## Rejected

| Concept | Why |
|---|---|
| brand logos (apps under Open in, Figma, GitHub, Cursor, social networks) | trademarks: out of scope for a trademark-clean open-source set unless the owner asks; the inventory already lists Cursor's mark and file-type logos as not planned |
| number, letter and digit series (circle-1…, square-a…, SF indices) | Count and Badge draw digits as text; dense at 16px; earlier coverage audit (2026-10-01) also left series out |
| file-text / document-text (10 libraries) | duplicate: Area's document already carries two text lines; it is the file-text concept |
| book-open (7) | duplicate: Area's book is two pages meeting at the spine, an open book |
| dashboard (7) | duplicate: layout-dashboard (Dashboard) |
| switch (7) | duplicate: toggle (Switch on) |
| tools (6) | duplicate: wrench is labelled Tools; toolbox exists |
| planet (6) | duplicate: orbit is Fluent's planet counterpart |
| album (5) | duplicate: disc is labelled Album |
| restart (5) | duplicate: reset and rotate-ccw (Restart in the project player) |
| circle-off / circle-slash (5) | duplicate: prohibited |
| circle-info (5), square-pencil (4), list-check (5) | duplicates: info is a ring, compose is the square and pencil, list-checklist |
| question-mark alone (7) | help (ring and hook) and chat-question cover it; a bare mark is a part, not an icon |
| accordion | duplicate: list-collapse is Lucide's accordion-like toggle list |
| case-title | duplicate: case-sensitive is Fluent's text_case_title counterpart |
| versions as its own drawing (Tabler versions) | Tabler's versions is the same card-and-bars drawing as Area's gallery; history is the version-history convention (alias 'versions') |
| slide as its own drawing | presentation was planned for slides (inventory batch 56) |
| type-ramp, spacing, elevation, mockup | aliases of text-size, gap, shadow, devices (aliases.json) |
| droplet (9) | duplicate: color is a droplet |
| airplay (7) | cast covers it; AirPlay is Apple's feature name |
| mailbox (5) | inbox covers it (inbox's keywords say mailbox) |
| resize corner (4) | arrow-left-right (Resize), expand and grip cover it |
| file (a blank page) | document is the base page and file-* are types; a second base would split the family |
| cross (6) | ambiguous: medical plus, religious cross or Radix's ×; add and dismiss cover the UI meanings |
| apple (6) | reads as Apple's mark at 16px |
| weight / kettlebell (5) | dumbbell covers fitness |
| skull, virus, fire-extinguisher, microwave, egg, fish, football, desk (5–6) | objects with no product or demo use; the 2026-10-01 coverage audit left food, animals and sport objects out |
| person-heart (6), home-heart (5), calendar-heart, chat-heart, bookmark-heart | heart as a modifier adds a favourite to everything; person-star (Favourite contact) and star cover favourites |
| Lucide's 12 align-*-distribute/justify and 9 square-text-align positions | too fine to tell apart at 16px; the Alignment picker draws positions, and distribute-horizontal/vertical, align-* and text-align-top/middle/bottom (B) cover the choices |
| Fluent's _ltr/_rtl and rotate_90/270 cuts | Area mirrors with rtl.json and derives turns with data-rotations |
| roman and lettered list types (Fluent text_list_roman/abc) | letters too dense at 16px; list-numbered covers ordered lists |
| scroll-area, abbreviation, hover-card as own icons | no convention in any library; scroll is a paper scroll in Area; hover-card shares popover |
| line end markers (arrow, circle, diamond ends) | no product use yet; revisit with a Stroke group in the Inspector |

## Aliases

`aliases.json` proposes 94 search words for 55 existing icons (droplet → color, spacing → gap,
elevation → shadow, versions → history, mockup → devices, slide → presentation, switch → toggle, avatar → person-circle,
spinner → loader-circle, select → chevrons-up-down, accordion → list-collapse …), so a search finds the icon a design item
should use. Words an icon already has were filtered out.

## Notes for the drawing sessions

- **Labels to fix when rows land:** bring-to-front is labelled Bring forward and send-to-back Send backward; compose and
  chat-add are both New chat; cards is labelled Stack; desktop is labelled System (Appearance).
- **Recorded decisions this list respects:** system never a palette or four diamonds; sparkle stays single (moon-stars uses
  small stars); filled means more ink; an S-curve in a frame read as a chart (easing has no frame); presentation is the
  slide; app-window kept Lucide's app-window role in the inventory, so browser is a new drawing beside it.
- **Elements:** the 55 kinds come from `docs/research/companion-layer-2026-11-22/elements.md`; `apps/desktop/src/element-kinds.ts`
  (Labs › Elements) is not in this worktree, so their cards' icons could not be read here.
