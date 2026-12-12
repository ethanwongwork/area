# Owner's mocks vs Area today (2026-12-11)

Mocks: `1.webp` (Home) and `2.webp` (element page), 2000 × 1125 px, from the owner's message.
Area: the browser build (`npm run preview -w @area/desktop -- --no-electron`, port 4480), driven in headless Edge as a guest
(`scripts/rendered/cdp-lib.mjs`), light mode, at the app's published look (`data-area-type=13`, `density=32`, `radius=10`,
`stroke=4`, `layers-light=50`).

**Scale of the mocks.** They are not a 2× capture of a 1000 × 562 window. At 2× the text would be about 7 px. Three checks
put them at **1.2× of a 1667 × 938 CSS px window**:
- the traffic lights are 24 image px apart (macOS: 20);
- "Home" measures 40 image px wide and "References" 79, against 39.9 and 78.4 for Geist 13/400 at 1.2× (canvas `measureText`);
- Area itself, captured at 1667 × 938 and device scale 1.2, gives the same words 40 and 78 px.

So Area was captured on the same grid (`captures/area-*-1667x938@1.2x.png`), and every mock length below is
**image px ÷ 1.2**. Uncertainty is about ±1 image px (±0.8 CSS px) on edges, since every edge is antialiased.

Mock values were measured from the image with a pixel probe: runs of colour along a line, ink bounding boxes, and
darkest-pixel ink colour. Area values come from `getComputedStyle` and `getBoundingClientRect` in the running app,
except where a row says *capture*. OKLCH L values for the mocks were computed from the sampled sRGB hex.

Captures:
- `captures/area-home-1667x938@1.2x.png`: Home, on the mocks' grid.
- `captures/area-home-chat-1667x938@1.2x.png`: the same, with a recorded chat run, for chat text.
- `captures/area-element-slider-1667x938@1.2x.png`: element page (`#labs/library/c-slider`).
- `captures/area-home-density28-1667x938@1.2x.png`: Home with `data-area-density=28` set on `<html>` in the headless page only. It is an experiment and was not saved to any setting.
- `captures/area-home-1000x562@2x.png`: the size first asked for. Kept for reference; it was not used to compare.

## 1. Verdict

1. **Closely aligned on colour.** The grounds match: white regions, a `#f8f8f8` stage and media ground, `#eeeeee`/`#efefef` tab plates and a green Badge within ΔL 0.01. Text inks match within ΔL 0.02, and corners match (card 16, media 8).
2. **The mocks are lighter on lines.** Every region edge, header rule and sidebar divider in the mocks is about L 0.98–0.99. In Area they are L 0.94–0.965. The mocks barely draw them.
3. **The mocks are denser.** Their numbers fit Area's **Compact density (28)** almost exactly: rows 28, bars about 39, tabs 24. Area runs at 32. Tree rows (21) and card header (32) are tighter still.
4. **The mocks' secondary text is smaller.** Chat and composer text are 13 (Area 15), the canvas title is 16 (Area 18), and card header and toolbar text are 11–12 (Area 13). Their icons read at about 14 (Area 16).
5. **The structure is the same apart from a few parts.** The mocks have a card header with Metadata and a Button menu, a Home tab with a label, a framed specimen on the Stage, and a tinted model pill. They have no sidebar profile footer and no panel toggle. Expressed as settings, the gap is mostly Density 28 plus Region and Divider strokes 3–4 → about 1. It is not a redesign.

## 2. Region by region

Gap: **none** (within measurement error), **small** (visible only side by side), **clear** (a reader would notice).

### Window and regions

| Property | Mock (measured from image) | Area now | Token / setting behind Area | Gap |
|---|---|---|---|---|
| Window grounds (all three regions) | `#ffffff` L 1.00 | `oklch(1 0 0)` | `--area-bg-page` / `--area-chrome-bg`, `ground-light` 100 | none |
| Sidebar width | 312.5 img → 260 | 280 | `--area-panel-inline-size` 280 (scaled by type, `app-scale.ts`) | small |
| Inspector width | 313.5 img → 261 | 280 | same | small |
| Sidebar \| Canvas edge | 1 px pair `#fafafa`/`#fcfbfc`, L 0.985–0.989 | `#efefef` + `#fcfcfc` (capture), L 0.952 | Stroke › Regions 3 (7.5% of ink) | **clear** |
| Canvas \| Inspector edge | `#fdfdfd`/`#fcfbfc`, L 0.99 | `#f9f9f9`/`#f5f5f5` (capture), L 0.97–0.98 | Stroke › Regions 3 | small |
| Header bottom rule | `#f9f9f9` at y 46 img, L 0.982 | `#f3f3f3` (inset shadow `oklab(0.964)`), L 0.964 | `--area-border-decorative` (Stroke › Dividers 4) | clear |
| Header height (all three) | rule at 46.5 img → about 39 | 40 (38 at Compact) | `--_bar` from density | small |
| Shadows | none visible | none (`--area-shadow-edge` at 0, panels `box-shadow: none`) | `shadow-rest` 0 | none |

### Sidebar rows and tree

| Property | Mock | Area now | Token / setting | Gap |
|---|---|---|---|---|
| Nav text | Geist-metric 13/400 ("Home" 40 img); ink `#2c2c2c` L 0.29 | 13/400 (line 18), `oklch(0.277)` `#282828` | `--area-ui-size`, `--area-fg-default` | none |
| Nav icon | ink 13 img ≈ 11 CSS, so about a 14 box; ink `#3f3f3f` L 0.37 | 16 box (ink 12.5), `--area-fg-muted` L 0.50 | Glyph at native 16, `--area-fg-muted` | small (size), small (icons darker in mock) |
| Nav row pitch | 33.3 img → 27.8 | 32 (row 30 + gap 2); 30 at Compact (28 + 2) | `--area-nav-row` → `--area-ui-row` (density) | **clear** at 32, small at 28 |
| Current-row plate | `#f8f8f8` L 0.979, about 20–21 tall (y 229.5–254 img), no edge | `rgb(243 243 243)` L 0.964, 30 tall (= row), radius 8 | `--area-nav-current-fill` → `--area-bg-component-active` | clear (lighter and shorter in mock) |
| Row insets | plate x 9 img → 7.5; icon ink at 15 img → 12.5; text at 39 img → 32.5 | plate x 8, icon box 14, text 38 | `--_inset-start` 6, `gap` 8 | small (text 5.5 further left in mock, because of the smaller icon and gap) |
| Section label "Projects" | about 12/400 (ink 49 img); `#727272` L 0.55 | 13/500, `oklch(0.502)` L 0.50 | `--area-fg-muted`, weight strong | small |
| Dividers in sidebar | `#fafafa` / `#f8f8f8`, L 0.98 | `#f3f3f3` (2 px) and `#ebebeb`, L 0.94–0.965 (capture) | Stroke › Dividers 4 | **clear** |
| Tree row pitch | 25 img → 20.8 | 26 (24 at Compact) | `--area-tree-view-row` → `--area-ui-row` | **clear** |
| Tree indent step | 20.5 img → 17 | about 24 (chevrons at 26/54/84/112 img, capture) | `--_tree-step` | small |
| Tree text | about 11–12 ("Title" 25 img wide); ink `#363636` L 0.33 | 13, `#282828` | `--area-ui-size` | small |
| Tree chevron and icons | ink about 11 | 16 box | Glyph 16 | small |
| Profile footer | absent | DT avatar, David Tee, settings, 46 tall | Panel footer | structural |

### Canvas header and tabs

| Property | Mock | Area now | Token / setting | Gap |
|---|---|---|---|---|
| Current tab plate | **filled** `#f8f8f8` L 0.979 with a faint edge `#f1f1f1` (L 0.958); about 24 tall (y 9–37 img) | **white** fill + 1 px ring `#d7d8d8` / `#e5e5e5` (L 0.88–0.92); 26 tall (24 at Compact); radius 8 | `--area-nav-current-fill` = `bg-page`, `--area-nav-current-edge` = `oklab(0.8699)` in `.studio-titlebar__nav` | **clear** (fill vs outline) |
| Home tab | icon + "Home" + close; text 13/400 | icon only, 26 × 26, fixed | app structure (`studio.tsx`) | structural |
| Inactive tab text | `#878787` L 0.62, folder icon `#949494` | `--area-fg-muted` L 0.50 | `--area-fg-muted` | small |
| Tab text size | 13/400 | 13/400 | `--area-ui-size` | none |
| Header end | nothing | References (bookmark) button | app | structural |

### Canvas body: title, grid, margins

| Property | Mock | Area now | Token / setting | Gap |
|---|---|---|---|---|
| Page title "Area" | 16/400 (ink 39 img = Geist 16 39.6); ink at x 18 from edge | 18/400, line 26, tracking −0.18; ink at x 20.8 | `--area-title-sm-size` (18) | **clear** |
| Title bar height (rule → first card) | 58.5 img → 48.75 | 56 (40 → 96) | `.studio-canvas__bar` padding 15/16 | small |
| Title bar end | filter icon + "Dropdown ⌄" | grid-view + add buttons | app | structural |
| Side margin to cards | 17 img → 14 | 16 | `.studio-canvas__body` padding 16 | none–small |
| Gap between cards (both axes) | 18 img → 15 | 16 | `.lib-grid` gap 16 | none |
| Columns at this window | 4 (cards 268 wide) | 3 (cards 348): the Canvas is 1107 wide because panels are 280, not 260 | gallery grid, min 260, max 4 (PRODUCT_UI.md) | clear (follows from panel width) |

### Cards and their header row

| Property | Mock | Area now | Token / setting | Gap |
|---|---|---|---|---|
| Card ground | `#ffffff` | `oklch(1 0 0)` | `--_paint` | none |
| Card edge | 2-px antialiased pair `#f8f8f8`/`#f7f7f7` (L 0.976–0.979) | pair `#f6f6f6`/`#f4f4f4` (capture); declared `oklab(0.9564)` | `--area-border-card`, Stroke › Cards 4 | none–small |
| Card corner | r ≈ 18 img → **15** (circle fit through 3 edge points, ±1) | **16** | `area-design-card__ground` radius 16 | none |
| Card shadow | none | none | `shadow-resting` 3 (contact layer at 0 alpha here) | none |
| Inset (edge → media) | sides 9 img → 7.5; bottom 10 img → 8.3 | 8 + 1 border | ground padding 8 | none |
| Header height (top edge → media) | 38.5 img → **32** | **37** (8 pad + 20 row + 8 gap + 1) | `--_tool-h` 20, ground gap 8 | clear (5) |
| Title | about 12/400 ("Title" 26 img; Geist 12 = 27.1); ink `#0c0c0c` L 0.15 | 13/400, line 20, `rgb(0 0 0)` | `--area-ui-size`, `--_ink` | small |
| Title start | 13.5 img → 11 from edge | 13 (8 + 4 + 1) | title padding-left 4 | small |
| Metadata text | `#6c6e6d` L 0.54, about 11–12 | absent | — | structural |
| Badge fill | `#b3feb9` L 0.931 C 0.119 h 147 | `#b5fac0` L 0.924 C 0.104 h 149 | Badge soft success | none |
| Badge text | `#42a04a` L 0.63 C 0.15; about 9–10 px | `#259b35` L 0.61 C 0.17; 11/400 | `--area-mark-label-sm` 14 high, `--_fg` | small (mock text a hair lighter and smaller) |
| Badge height | about 15 img → 13 | 14 | `--area-mark-label-sm` | none–small |
| Badge corner | about 6 (pill-ish, from image) | 6 | badge radius | none |
| Header buttons | "Button ⌄" text menu (11/400, ink `#080808`); copy and more as **ghost** icons on white, icon ink about 11 | copy and more as **soft** 20 × 20 plates `#f8f8f8`, radius 6, 16 icons, ink `#000` | `area-button--soft --sm`, `--_tool-h` | clear (plates vs ghost; icon size) |
| Media corner | r ≈ 10 img → **8** | **8** (`area-design-card__room`, collage paint) | nested radius | none |
| Media ground | `#f8f8f8` L 0.979 | `#f8f8f8` (capture, icon and type cells) | well fill (`layers-light` 50) | none |

### Element page: Stage, toolbar, specimen

| Property | Mock | Area now | Token / setting | Gap |
|---|---|---|---|---|
| Stage ground | `#f8f8f8` L 0.979 | `rgb(248 248 248)` | `.el-play` background (well, layers 50) | none |
| Stage height | 46 → 691.5 img → 538 | 538.8 | `.el-play` | none |
| Rule between header and Stage | none (white → `#f8f8f8` directly) | `#f3f3f3` rule at y 47 img | header rule (`--area-border-decorative`) | small |
| Toolbar row | text centre 64.5 img → about 15 below the header; row about 30 | 40 tall, text centre 19 below | `.el-play__top` (40) | small |
| Toolbar text | "Title" about 12, "Button"/"100%" about 11, ink near-black; Metadata `#737373` | 13/500 ghost buttons in `oklab(0.4455)`; title 13 | Button sm, `--area-control-sm` | small |
| Toolbar icons | ink 13 img → about 14 box | 16 | Glyph 16 | small |
| Toolbar start inset | 12.5 img → 10.4 | 16.7 (to ink) | `.el-play__top` padding 7 + start 8.4 | small |
| Specimen frame | white card on the Stage: 346 × 76, edge `#f0f0f0`–`#f3f3f3` (L 0.955–0.964), r ≈ 10–12 | no frame; the specimen sits bare on the Stage | — | structural |

### Bottom tab panel (Peek)

| Property | Mock | Area now | Token / setting | Gap |
|---|---|---|---|---|
| Tabs | Layers, Docs, Variants, History, Info, Code | the same, plus a count ("Variants 27") | Tabs, `selection="plate"` | none |
| Tab text | 13/400 ("Variants" 58 img, "Layers" 45, the same as Area) | 13/400 | `--_tab-text` | none |
| Inactive tab ink | `#323232` L 0.32 (default ink) | `--area-fg-muted` L 0.50 | `--area-fg-muted` | clear |
| Selected plate | `#efefef` L 0.952, about 24 tall (700–728 img), r about 8 | `#eeeeee` L 0.949, 26 tall, r 8 | `--area-tabs-plate-fill` → `--area-bg-component-active` | none (colour); small (height) |
| Top edge | none (Stage `#f8f8f8` meets white) | 1 px `oklab(0.964)` | `.el-peek` border-top (decorative) | small |
| Tab row height and rule | about 38 (691.5 → 737 img); rule `#f7f7f7` L 0.976 | 40; rule `oklab(0.964)` | `.el-peek__row` inset shadow | small |

### Right panel: tabs, chat, composer

| Property | Mock | Area now | Token / setting | Gap |
|---|---|---|---|---|
| Views | Agent, Design, Code (+ Info on element) | Agent, Files (Home); Agent, Design, Files (element) | `studio.tsx` views | structural |
| Selected plate | `#efefef` L 0.952, about 24 tall (9–37 img) | `oklch(0.949)` `#eeeeee`, 26 tall (24 at Compact), r 8, padding 10 | `--area-bg-component-active`, `--area-control-sm` | none (colour); small (height) |
| Inactive view ink | `#313131` L 0.31 (default ink) | `--area-fg-muted` `#545454` (capture) | `--area-fg-muted` | clear |
| Panel toggle at end | absent | present | app | structural |
| Chat text | **13**/400 ("The walk is done…" 278 img = Geist 13), line about 21 (25 img), ink `#2d2d2d` | **15**/400, line 22 | `--area-text-lg-size` / `-leading` (`.area-message`) | **clear** |
| Chat inset | 13.5 img → 11 | 13 | panel body padding | small |
| Composer edge | `#f2f2f2` L 0.961, 1 px | `oklab(0.949)` → `#f1f1f1`/`#f2f2f2` (capture) | `--area-border-card` | none |
| Composer corner | r ≈ 12–14 img → **10–12** | **16** | `--_composer-corner` (Panel/Composer pill setting `pills=composer`) | **clear** |
| Composer height | 107 img → 89 | 110 (100 at Compact) | `--_composer-*` (density) | clear (small at 28) |
| Composer inset from panel | 9 img → 7.5 | 13 | panel footer padding | small |
| Placeholder | 13/400, `#868686` L 0.62, "Describe a task or ask a question" | 15/400, `oklch(0.521)` L 0.52 | `--_composer-text` (text-lg), `--area-input-placeholder` | **clear** (size), small (ink) |
| Model control | tinted pill, fill `#ceedff` L 0.93 C 0.04 h 233, text `#78a9d8`, about 11 | ghost "Claude Opus 5.5 ⌄", 13/500 | Button ghost | structural |
| Send / mic | mic icon, no visible send | round grey send button (30) | Button outline/pill | structural |
| Under the composer | "Project ⌄", "Variation ⌄" | "Area ⌄" | `.studio-agent-scope` | structural |

## 3. Structural differences

- **Card header.** The mock has Title, gray **Metadata**, Badge, then a **"Button ⌄" text menu**, then copy and more as ghost icons. Area has Name and Badge, then copy and more as **soft plated** icon buttons. Area has no metadata slot and no menu button in DesignCard's header.
- **Home tab.** The mock's Home tab carries a label and a close (×). Area's is an icon-only fixed tab. The mock's other tabs are "Tab item" with folder icons.
- **Canvas title bar end.** The mock has a filter icon and a Dropdown. Area has view and add buttons. The mock has no References button at the header's end.
- **Specimen on the Stage.** The mock frames the specimen in a white card, with an edge and a 10–12 corner. Area shows it bare on the grey Stage.
- **Inspector.** The mock's views are Agent / Design / Code (+ Info). Area's are Agent / Files (+ Design on element pages). The mock has no panel toggle.
- **Composer.** The mock has a tinted model pill, a mic, and Project / Variation scope menus. Area has a ghost model menu, a round send button and one scope menu.
- **Sidebar.** The mock has no profile and settings footer. The mock's "current" plate is on a project row, not Home.
- **Window controls.** The mock shows the macOS lights in the Sidebar header. The browser build has none (Electron draws them), so they could not be compared.
- **Element-page toolbar.** The mock's toolbar has "Button ⌄" where Area has "Preview ⌄". Both have zoom, fullscreen, theme, copy and more.

## 4. Proposed adjustments (as settings first)

1. **Density 32 → 28 (Compact).** Measured in the headless page with `data-area-density=28`:
   - nav rows 28, pitch 30 (mock 27.8);
   - headers 38 (mock about 39);
   - tabs 24 (mock 24);
   - tree 24 (mock 21);
   - composer 100 (mock 89).

   *Affects:* every control height, row, gap, inset and region spacing in the app's look. Specimens are not affected (the Inspector scope). It is the documented Compact level, so no new value is needed.
2. **Stroke › Regions 3 → about 1 and Stroke › Dividers 4 → about 1–1.5.** This brings the mock's barely-there edges and rules (L 0.98–0.99) from Area's L 0.94–0.965.

   *Affects:* every region edge, every divider and the header and Peek rules in all systems that use this look. Check against `docs/CONTRAST.md`: rules may fall under the dark-mode floor. The 2026-11-11 note says rules "vanished on near black" at 7.5%. The change may need to be light-only, if the stroke groups allow it, or be left to the owner. Cards (4), Fields and Tags stay: the mock's card edge already matches.
3. **Reading text 15 → 13 in panels: chat messages and the composer.** This is not a setting today: `text-lg` is 1 over `type` by the ramp. It would be a change to which role Message and Composer use in a compact panel (`text-base`), or a rule on the ramp.

   *Affects:* Message and Composer in every product, and the Chat kit. Route it through `area-type-usage` and the owner. The documented ramp ("reading text-lg = Claude 15/22") is a recorded owner decision.
4. **Page title 18 → 16 (`title-xs` instead of `title-sm`) for the Canvas heading.** This is a role choice in `.studio-canvas__heading`, not a setting. It affects every Canvas page title.
5. **Current-tab plate in the window's tab strip: white + ring → filled `bg-component-active`.** This is the same treatment the Inspector views and Peek tabs already use. The edge would be at most Dividers strength. It is a token re-map of `--area-nav-current-fill` / `-edge` in `.studio-titlebar__nav`. It needs the owner, because it reverses the "open docs keep same plate" decision (memory `tabs-plate-2026-11-06`). It affects only the tab strip.
6. **Inactive view tabs (Inspector, Peek) to default ink.** The mock uses L 0.31 where Area uses `fg-muted` L 0.50. It is a Tabs/Nav colour role, `--area-fg-muted` → `--area-fg-default` for unselected plate tabs. It affects every Tabs `selection="plate"` and horizontal Nav. Selected and unselected would then differ only by the plate, which is weaker. Decide with the owner.
7. **Sidebar current-row plate lighter (L 0.964 → about 0.979).** In the app, the sidebar's `--area-nav-current-fill` resolves to `rgb(243 243 243)`, L 0.964, set inside `.studio-sidebar` scope. That is the `layers-light`-derived `bg-component-active`. Moving it to `#f8f8f8` means either `layers-light` below 50, which also lightens wells, the Stage and media (the mock keeps those at `#f8f8f8`, so this is not a fit), or a nav-current role at well strength. Prefer leaving it. The mock's 20-tall plate in a 28 row is also unlike every Area row (plate = row).
8. **Card header and toolbar text 13 → 12 (`text-sm`) and icon buttons soft → ghost.** These are DesignCard's own decisions (spec `docs/specs/design-card.md` if present). They affect every DesignCard and the Stage toolbar. Header height would drop from 37 to about 32 with Compact plus a 20 tool row.
9. **Panel widths 280 → 260.** These follow type scale in `app-scale.ts`. At 260 the Canvas gains 40 px, and the gallery reaches 4 columns in this window, as in the mock. It affects every page's columns.
10. **Composer corner 16 → about 12.** The `pills` setting includes `composer`. Taking Composer out of Pills (`data-area-pills` without `composer`) would give it the surface corner. This is a setting change that affects the Composer everywhere. Check what corner it gets at Corner 10.

Leave unchanged: grounds, the Stage and media `#f8f8f8`, the card edge, card corner 16, media corner 8, grid gap 16, the Badge colours, plate colours (`#eeeeee`), nav and tab text 13, and ink colours. These already match.

## 5. Not measured, or measured with caveats

- **Mock scale.** It is inferred (1.2×) from macOS light spacing and text widths in Geist. If the mock's font is not Geist-metric, all its sizes shift together; the cross-checks agree to ±1 px.
- **Font family in the mock.** It was not identified. Widths match Geist at 13 to within 1 image px.
- **Hairline widths.** These cannot be separated from colour on an antialiased 1.2× grid. Each line is reported as its pair of pixels. A 0.5 px darker line and a 1 px lighter line look the same.
- **Mock corner radii.** These come from circle fits through 2–3 antialiased edge points, ±1–2 image px (±1–2 CSS px). The Badge, tab plates and specimen card are approximate.
- **Mock font weights.** Weights were inferred from ink width only. 400 and 500 differ by about 1 image px at these sizes, so Title, Badge and toolbar text may be 11/500 or 12/400.
- **Hover, focus, pressed states, motion, dark mode and the mocks' behaviour.** The mocks are static and light only.
- **Window controls.** These do not exist in the browser build. The Electron window was not launched, per instructions.
- **Mock "Button ⌄" plate.** There is a faint feathered `#f8f8f8` area around it (y 118–130 img). It could be a soft plate or compression noise; it was not resolved.
- **Tree at Compact in the real app look.** It was measured only with the attribute set in the headless page. Electron's real setting path (`app-look.ts`) was not exercised.
- **Specimens.** The mock's Density slider and Area's Slider differ in content. The specimen itself was not compared, only its frame.
