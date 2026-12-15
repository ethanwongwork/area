# How leading icon sets ship (primary sources, fetched 2026-11-29)

Abbreviations: GH = `https://github.com/`, RAW = `https://raw.githubusercontent.com/`. Every row was read from the file named in its citation. "n/f" = not found in the sources read.

## 1. Licence, formats, sizes

| Set | Licence | Formats shipped | Sizes / weights |
|---|---|---|---|
| **Lucide** | ISC, plus MIT for icons derived from Feather (the LICENSE lists them and includes Cole Bemis's MIT text) [RAW lucide-icons/lucide/main/LICENSE] | `lucide` (vanilla), `lucide-react`, `@lucide/vue`, `@lucide/svelte`, solid, preact, react-native, `@lucide/angular`, `@lucide/astro`, `lucide-static` (SVG, sprite, font, string modules), Figma plugin [GH lucide-icons/lucide README]. lucide-static warns that sprite and font contain **all** icons [docs/guide/static/getting-started.md]. Iconify `lucide`, 2140 icons [RAW iconify/icon-sets/master/collections.json] | One 24 grid, 2px stroke; `strokeWidth` prop [docs/guide/react/basics/stroke-width.md] |
| **Phosphor** | MIT [GH phosphor-icons/core README] | `@phosphor-icons/core` (raw SVG + catalog), `/react` (with `/ssr` entry point), `/web` (font), flutter, Figma plugin, `pack` font subsetter [core README; GH phosphor-icons/react README] | 6 weights: thin, light, regular, bold, fill, duotone (duotone = second layer at 20% opacity) [react README] |
| **Tabler** | MIT [GH tabler/tabler-icons README] | `@tabler/icons` (SVG + metadata), `-sprite` (outline, filled, and "nostroke"), `-webfont` (CSS at stroke 2/1.5/1), react, react-native, preact, vue, svelte, svelte-runes, solidjs, astro, angular, png, pdf, eps; all on one version number [README] | 24 grid, 2px stroke, 5525 outline + 1056 filled; drawn to "render well at other stroke widths" [README] |
| **Heroicons** | MIT [GH tailwindlabs/heroicons README] | Copy-paste SVG, `@heroicons/react`, `@heroicons/vue` only. No new icons or other frameworks accepted [README] | 24 outline, 24 solid, 20 solid ("mini"), 16 solid ("micro"); each has its own SVGO config [package.json scripts] |
| **Feather** | MIT [GH feathericons/feather README] | `feather-icons` JS (`icons[name].toSvg()`, `replace()`), SVG sprite, Figma [README]. Last push 2025-03-11 (GitHub API) | 24, 2px stroke [RAW feathericons/feather/main/icons/x.svg] |
| **Radix Icons** | MIT, © WorkOS [GH radix-ui/icons README] | `@radix-ui/react-icons`, SVG download, Figma [radix-ui.com/icons] | One size, 15×15 [README] |
| **Iconoir** | MIT [GH iconoir-icons/iconoir README] | `iconoir` (SVG), `iconoir-react`, `-react-native`, `@iconoir/vue`, `iconoir_flutter`, CSS (mask classes), Figma, Framer, Swift [README] | 24 grid; regular, plus solid for 288 icons; default `strokeWidth` 1.5 [iconoir-react README] |
| **Remix Icon** | **Remix Icon License v1.0 (Jan 2026)**, not Apache any more. It bans standalone icon sales, **"a competing icon library or icon set"** made from the icons "even if modified", and use as a logo [RAW Remix-Design/RemixIcon/master/License]. Iconify still says Apache-2.0 [collections.json] | Webfont (`ri-*-line` / `ri-*-fill`), SVG/PNG from the site, `@remixicon/react`, `@remixicon/vue`, `tags.json` [README] | 24 grid; Outlined (`-line`) and Filled (`-fill`) [README] |
| **Bootstrap Icons** | MIT [GH twbs/icons README] | Single SVGs, combined sprite, icon font, CSS, Sass, Figma community file [README] | 16 grid, fill-only. Drawn in Figma and exported as flattened fills [README "Adding SVGs"] |
| **Material Symbols** | Apache 2.0 [developers.google.com/fonts/docs/material_symbols]. Google does not maintain the npm package after v3 (2016); `material-symbols` and `@material-design-icons/svg` are a third party's work [GH google/material-design-icons README] | Variable fonts (Outlined, Rounded, Sharp), static SVG per axis instance, Google Fonts CSS with `icon_names=` subsetting (295 KB for all 3,800+ icons vs 1.7 KB for three) [Fonts docs] | Axes: opsz 20–48 (default 24), wght 100–700, GRAD −50…200, FILL 0–100. Only the 20 and 24 cuts are pixel-aligned [README] |
| **Fluent System Icons** | MIT, "Copyright (c) 2020 Microsoft Corporation" [RAW microsoft/fluentui-system-icons/main/LICENSE] | `@fluentui/svg-icons`, `@fluentui/react-icons` (SVG, or font via the `fluentIconFont` condition plus a subsetting webpack plugin), Android (Maven), iOS (CocoaPods/Carthage), Flutter [README; packages/react-icons/README.md] | Sizes 10, 12, 16, 20, 24, 28, 32, 48; styles regular, filled, light (some icons), color (deprecated) [packages/svg-icons/README.md] |
| **Carbon** | Apache 2.0 [GH carbon-design-system/carbon packages/icons README] | `@carbon/icons` (ES/CJS/UMD icon descriptors + `@carbon/icon-helpers`), `@carbon/icons-react`, `-vue`, community Svelte. Collects IBM telemetry unless you opt out [README] | React supports 16/20/24/32, default 16 [packages/icons-react/README.md]. `icons.yml` lists each icon's drawn sizes (often only 32) |
| **Octicons** | Code MIT. The GitHub logos follow GitHub's logo guidelines [GH primer/octicons README] | `@primer/octicons` (Node), `-react`, `styled-octicons`, Ruby gem, Rails helper, Jekyll plugin [README] | Files: 405 at 16, 366 at 24, 9 at 12, one each at 48 and 96 (repo tree) |

## 2. SVG conventions in the shipped files

| Set | Root attributes on a sample file | Pipeline and precision |
|---|---|---|
| Lucide | `width/height 24`, `viewBox 0 0 24 24`, `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap/linejoin="round"`, all on the root. Children carry geometry only [RAW …/icons/x.svg] | Allowed elements: path, line, polygon, polyline, circle, ellipse, rect. No transforms, filters, fills, explicit stroke colours or `<use>` (ID clashes). Paths tidied to 3 decimals in Lucide Studio [docs/contribute/icons/code-conventions.md]. Scripts `optimizeSvgs.mts`, `lintFilenames.mts`, `lintSpelling.mts` (repo tree) |
| Tabler | Same root as Lucide, plus classes `icon icon-tabler icons-tabler-outline`. Older files carry a `<path stroke="none" d="M0 0h24v24H0z" fill="none"/>` [README]. Source files keep metadata in an HTML comment: category, tags, version, unicode [RAW tabler/tabler-icons/main/icons/outline/x.svg] | `validate-icons.mjs` rejects: `<g>`, elements that should be paths, `stroke-width` on children, `v0`/`h0`, empty or M-only paths, relative `m` after `M`, a `z` followed by h/v, missing or duplicate unicode, missing version, duplicate tags, a filled icon with no outline twin, a broken alias [.build/validate-icons.mjs] |
| Heroicons | No width/height (`removeDimensions`). `viewBox`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.5"`, `aria-hidden="true"`, `data-slot="icon"` on the root. Linecap and linejoin stay on the path [RAW …/optimized/24/outline/x-mark.svg; svgo.24.outline.mjs] | SVGO preset-default + removeAttrs `stroke`, `path:stroke-width` + addAttributesToSVGElement [svgo.24.outline.mjs] |
| Feather | Lucide-style root, minified, `<line>` elements [RAW feathericons/feather/main/icons/x.svg] | n/f |
| Radix | `width/height 15`, `viewBox 0 0 15 15`, `fill="none"` on the root, `fill="currentColor"` on the path. Strokes are outlined to fills, 4–5 decimals [RAW radix-ui/icons/master/packages/radix-icons/icons/cross-1.svg] | n/f |
| Iconoir | `width/height 24`, `stroke-width="1.5"` on the root. `stroke="currentColor"` and caps on the path [RAW …/icons/regular/xmark.svg] | n/f |
| Phosphor | `viewBox 0 0 256 256`, `fill="currentColor"`, no width/height, one outlined path [RAW phosphor-icons/core/main/assets/regular/x.svg] | Custom icons: draw on 256, flatten to paths, strip fill and stroke [react README] |
| Remix | `viewBox 0 0 24 24`, `fill="currentColor"`, no width/height, 4-decimal fill paths [RAW …/icons/System/close-line.svg] | n/f |
| Bootstrap | Root rewritten in a fixed order: `xmlns, width 16, height 16, fill currentColor, class "bi bi-<name>", viewBox` [RAW twbs/icons/main/icons/x.svg] | SVGO multipass, keeps `viewBox` and `role`, strips `data-*`, `fill`, `clip-rule`, plus a custom `explicitAttrs` plugin [svgo.config.mjs] |
| Material Symbols | `height/width 24`, `viewBox="0 -960 960 960"` (integer coordinates on a 960 grid), no fill attribute [RAW google/material-design-icons/master/symbols/web/close/materialsymbolsoutlined/close_24px.svg] | Generated from Google's upstream sources. PRs for icon files are refused [README] |
| Fluent | `width/height 24`, `fill="none"` on the root, `fill="#212121"` on the path. The svg-icons build strips the `#212121` so the icon recolours [assets/Dismiss/SVG/…_24_regular.svg; packages/svg-icons/README.md] | A PR check keeps `metadata.json` `size`/`style` arrays in sync with the files [README] |
| Carbon | `id="icon"`, width/height 32, a `<style>` block, a transparent 32×32 `<rect>`, polygons [RAW …/packages/icons/src/svg/32/close.svg] | Build turns sources into JS descriptors [README] |
| Octicons | `width/height 16`, `viewBox`, no fill [RAW primer/octicons/main/icons/x-16.svg] | SVGO multipass, keeps viewBox, strips id, class, fill, transform, clip-path [svgo.config.mts] |

## 3. Names, aliases, deprecation, metadata

| Set | Naming | Rename / alias / deprecation | Per-icon metadata |
|---|---|---|---|
| Lucide | Lowercase kebab-case, American English, named for **what it depicts, not its use** (`floppy-disk`, not `save`) [docs/contribute/icons/naming-conventions.md]. Exports `House`, `HouseIcon`, `LucideHouse`; prefixed or suffixed-only builds are available [docs/guide/react/advanced/aliased-names.md] | `aliases[]` with `deprecated`, `deprecationReason` (`alias.typo`, `alias.name`, `alias.duplicate`), `toBeRemovedInVersion`. Whole icons can be deprecated with `icon.design` or `icon.use-case` [RAW …/icon.schema.json]. CI fails when an alias collides with a name [.github/workflows/linting-icons.yml] | `icons/<name>.json`: `contributors` (min 1), `tags` (min 1, `$group:` markers pull in shared tags), `categories` (fixed enum of 45), `use-cases` [icons/x.json; icon.schema.json] |
| Phosphor | kebab + Pascal. React exports `HeartIcon` [react README] | `alias` field holds deprecated names; React package renamed `phosphor-react` to `@phosphor-icons/react` with the API unchanged [core README; react README] | `IconEntry`: name, pascal_name, alias, codepoint (stable since 2.1.0; duotone uses two codepoints), categories, tags (`*updated*` marker), `published_in`, `updated_in` [core README] |
| Tabler | kebab. Components `IconAward` [README] | `aliases.json` maps old to new per style (`box-seam` → `package`, typo fixes such as `kering` → `kerning`) [RAW tabler/tabler-icons/main/aliases.json] | In-file comment: category, tags, version, unicode. New icons may not set version or unicode, which the release assigns [validate-icons.mjs] |
| Heroicons | `BeakerIcon`, always suffixed `Icon`; path names the size and style (`/24/outline`) [README] | `scripts/deprecated.js` list (for example `arrow-small-*`, `plus-small`); components get a `/** @deprecated */` JSDoc [scripts/build.js] | None shipped |
| Bootstrap | kebab, `-fill` suffix [README] | n/f | Front matter per icon: title, categories, tags, `added: 1.11.0` [RAW twbs/icons/main/docs/content/icons/github.md] |
| Material | snake_case ligature names | n/f | Site metadata JSON: name, version, popularity, codepoint, categories, tags, sizes_px, unsupported_families [fonts.google.com/metadata/icons?key=material_symbols] |
| Fluent | `ic_fluent_{name}_{size}_{style}.svg` in the repo; `{name}_{size}_{style}.svg` in the package; React `{Icon}{size}{Style}_{locale}`, with resizable names dropping the size [svg-icons README; react-icons README] | n/f | `metadata.json`: name, size[], style[], keyword, description, metaphor[], `directionType` [assets/Send/metadata.json] |
| Carbon | kebab with `--` modifiers (`warning--filled`) [icons README] | n/f | `icons.yml`: name, friendly_name, aliases (search terms), sizes [RAW …/packages/icons/icons.yml] |
| Octicons | `name-16.svg` | `icon-metadata.json`: per-alias `deprecated` + heights, and a `protectedGeometry` hash per size that locks drawn geometry. A deprecated `bookmark-filled` "retains its 16px drawing at every display size" [RAW primer/octicons/main/icon-metadata.json; README] | `keywords.json` (repo tree) |
| Iconoir | kebab → Pascal (`airplane-helix-45deg` → `AirplaneHelix45deg`) [iconoir-react README] | n/f | n/f |

## 4. Runtime API: accessibility, stroke, tree-shaking, TypeScript

| Set | Accessibility default | Stroke and size API | Tree-shaking and TypeScript |
|---|---|---|---|
| Lucide | Ships `aria-hidden="true"`. Passing a `<title>` child or `aria-label` removes it. Label the **button**, not the icon inside it [docs/guide/react/advanced/accessibility.md]. Guide: keep decorative icons hidden, avoid standalone functional icons, visually hidden text is "often more reliable" than aria-label [docs/how-to/accessibility.md] | `size`, `strokeWidth`. `nonScalingStroke` keeps 2px on screen at any size; `absoluteStrokeWidth` is still accepted beside it [stroke-width.md; packages/lucide-react/src/Icon.ts]. Context provider for defaults (Icon.ts) | `sideEffects: false` on npm (lucide-react 1.84.0, registry.npmjs.org); per-framework `typescript.md` guides (repo tree) |
| Radix | Icons carry no labels. The `AccessibleIcon` primitive wraps an icon with a required `label`, built on Visually Hidden, because the same cross can mean "close" or "delete" [radix-ui.com/primitives/docs/utilities/accessible-icon] | Fixed 15 | n/f |
| Heroicons | Shipped SVG and React components have `aria-hidden="true"`; React takes `title` and `titleId` (SVGR `titleProp`) [svgo.24.outline.mjs; scripts/build.js] | Size by CSS (`size-6`) | Components wrapped in `/*#__PURE__*/ React.forwardRef`; `.d.ts` generated [build.js] |
| Phosphor | `alt` prop; IconContext passes aria-label to all icons [react README] | `size`, `weight`, `color`, `mirrored`; `IconContext.Provider`; `/ssr` entry for Server Components [react README] | "supports tree-shaking"; `import *` may defeat it [react README] |
| Octicons | `aria-label`, `aria-labelledby` + `title`, `tabIndex` [lib/octicons_react/README.md] | `size` small/medium/large = 16/32/64 height; `verticalAlign` [same] | Tree-shakeable [same] |
| Carbon | `aria-hidden="true"` unless `aria-label` or `aria-labelledby` is given; focusable with `tabIndex` [icons-react README] | `size` 16/20/24/32 | ESM `es/` per icon and size [icons README] |
| Bootstrap | Examples use `aria-hidden="true"`; decorative `<img>` gets `alt=""`; prefer visible or `visually-hidden` labels [README] | `1em` + `currentColor` | n/a (static) |
| Fluent | Name the button and hide the icon; meaningful masks and inline SVG get `role="img"` + a name; test real high-contrast modes [svg-icons README] | Sized exports (`AccessTime24Filled`) recommended over resizable `1em` ones; `bundleIcon(Filled, Regular)` with a `filled` prop [react-icons README] | One atom per icon, so unused names add nothing; localized icons sit in separate atom groups [react-icons README] |
| Tabler | n/f | `size`, `stroke`; webfont at three stroke widths; `nostroke` sprite [README] | ES modules, "unused icons are tree-shaken" [README] |
| Iconoir | n/f | `IconoirProvider` defaults (`strokeWidth`) [iconoir-react README] | n/f |

## 5. RTL and mirroring

- **Fluent** is the only set with machine-readable direction. `metadata.json` has `directionType: "unique"` (separate LTR and RTL drawings) or `"mirror"` (may be flipped), plus `singleton` for the default direction [GH microsoft/fluentui-system-icons README]. For example, `Send` and `Text Indent Increase` are `mirror`, while `Arrow Left` has no flag [assets/*/metadata.json]. In React, only `mirror` icons flip, and only when `IconDirectionContextProvider` supplies `textDirection: 'rtl'`; `_ltr`/`_rtl` exports are picked explicitly [react-icons README]. The SVG package does no automatic mirroring, and `dir="rtl"` does not switch artwork [svg-icons README].
- **Phosphor** has a `mirrored` boolean prop ("useful in RTL languages") and leaves the choice to the user [react README].
- **Lucide, Tabler, Heroicons, Radix, Bootstrap, Octicons, Carbon, Iconoir, Remix:** I found no RTL policy in the sources read. In Lucide, "direction" appears only as tag groups (`$group:direction-left`) [icon.schema.json].
- **Android / Material implementation:** icons are not mirrored by default. Supply `drawable-ldrtl/` assets or set `android:autoMirrored="true"` (API 19+) [Material Icons Guide, via web.archive.org/web/2019id_/https://google.github.io/material-design-icons/].

### What Material says to mirror and not to mirror
Source: Material Design "Bidirectionality" (m2.material.io now needs JavaScript; read through web.archive.org/web/2019id_/https://material.io/design/usability/bidirectionality.html) and the Material Icons Guide (above).

**Mirror:**
- Icons that communicate direction, such as arrows. The most important are **back and forward**.
- Icons showing forward movement, such as a bicycle facing forward.
- Anything depicting the linear **passage of time**.
- A **volume** icon whose slider sits to one side (the slider progresses RTL and the waves come from the right).
- Icons containing **representations of text** with an indent, an unfinished last line or a ragged edge (for example chat bubbles with lines, text alignment, lists).
- Text-editing icons tied to line start and end.
- Icons that depict a layout that differs in RTL (in a numbered list, the numbers move to the right).
- **Undo/redo**, which imply both linear and circular time: choose one reading.
- Question marks: mirror in Arabic and Farsi but not in Hebrew [Icons Guide].
- "Icons should only be mirrored if their direction matches other UI elements in RTL mode" [Icons Guide].

**Do not mirror:**
- Icons with no direction (camera).
- Numbers, clocks and phone numbers; charts and graphs.
- **Circular time**: clock, refresh (clockwise), history (counter-clockwise).
- **Slashes** ("off" states keep the LTR slash).
- Physical objects that look the same everywhere (keyboard, headset).
- Right-handed objects (**search** magnifier handle, local cafe cup).
- **Media playback** buttons and progress, which follow the direction of tape, not time.
- Untranslated text.

## 6. Brands and trademarks
- **Lucide** does not accept brand logos, for legal reasons (trademark, no-modification rules), consistency and maintenance; it points to Simple Icons [RAW lucide-icons/lucide/main/BRAND_LOGOS_STATEMENT.md]. v1 removed Github, Figma, Slack, Chromium and others [docs/guide/react/migration.md].
- **Material** excludes third-party logos "due to legal reasons" and has removed past ones [google/material-design-icons README].
- **Bootstrap** ships brand icons in a `Brand` category (github.svg, `added: 1.11.0`).
- **Remix** ships a `Logos` category and limits brand icons to representing that brand [License §4].
- **Octicons** defers to GitHub's logo guidelines.
- **Simple Icons** is CC0 for the project, but "that doesn't mean… all icons within the project are also CC0" [RAW simple-icons/simple-icons/develop/DISCLAIMER.md].

## 7. Contribution and CI
- **Lucide:** design specification with must/should levels: 24 canvas, 1px edge padding, 2px stroke, round caps and joins, 2px radius on elements of 8px or more and 1px below that, ≥2px gaps, shared geometry reused [docs/contribute/icons/specification.md]. There are separate guides for eligibility, naming, metadata (tags, use-cases) and Figma/Illustrator/Inkscape/Affinity (repo tree). Workflows include linting-icons (filenames, `checkIcons`, lab icons not duplicated, alias uniqueness), **pull-request-icon-preview** (posts a rendered preview comment), **pull-request-metadata-suggestions**, and one CI job per framework package [.github/workflows/].
- **Tabler:** `validate-pr` runs in the unprivileged `pull_request` context; it validates the icons and renders PNG previews with `rsvg-convert` into a PR comment. `build` chains validate, update, `validate --hard`, optimize, build packages, preview, changelog image, zip and README count update [.github/workflows/validate-pr.yml; package.json].
- **Closed to icon PRs:** Heroicons (bug fixes only), Iconoir (open an issue instead) [CONTRIBUTING.md], Material (concepts only, no SVGs) [README], Bootstrap ("typically only added by @mdo") [README].
- **Fluent:** metadata check through `nx affected` on PRs [README].
- **Octicons:** vitest checks on icon metadata, plus `protectedGeometry` hashes [package.json; icon-metadata.json].
- **Search:** Material's metadata carries `popularity` for ranking. Remix improves site search through `tags.json`. Phosphor's catalog "serves as the basis for our fuzzy-search" [core README].

## 8. Reusing paths from an MIT set (Fluent, © Microsoft)
The MIT condition is a single sentence: "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software" [RAW microsoft/fluentui-system-icons/main/LICENSE]. A third-party notice for derived icons should therefore contain:
1. The exact copyright line, `Copyright (c) 2020 Microsoft Corporation`.
2. The full MIT permission text, including the warranty disclaimer.
3. In practice, which icons are derived.

Lucide's LICENSE is a working model. After its own ISC text it lists every Feather-derived icon by name, then gives "The MIT License (MIT) (for the icons listed above)" with "Copyright 2013-present Cole Bemis" and the full text [RAW lucide-icons/lucide/main/LICENSE]. The notice has to travel with the shipped package (npm tarball, font package), not only sit in the repo. Lucide's own ISC licence likewise requires its copyright and permission notice "appear in all copies" [same]. **Do not reuse Remix paths:** its 2026 licence forbids using them to make a competing icon set, even modified [Remix License §3.2].

## 9. Cursor's icons: shipping and implementation only
Source: https://www.minoradventures.co/blog/the-making-of-cursors-icons (30 Jul 2026).
- **Set:** 600+ icons in **two sizes, each drawn on its own grid**: 16 (1.25 stroke, used from 12 to 20) and 24 (1.5 stroke, from 22 up). Two styles, Outline and Filled; filled exists only where the product needs it. Strokes are deliberately not pixel-snapped.
- **Delivery:** two **icon font families**, "Cursor Icons 16" and "Cursor Icons 24", which compile to four fonts (size × style). Hard requirement: replace the old Codicons-based font **without breaking a reference**, so every old icon was remapped to its replacement **at the same codepoint**, and icons with no replacement were retired deliberately. A migration dashboard tracked 645 icons in four states (To Be Processed, Processed, Removed, Coupled), warned on missing SVGs and duplicate codepoints, and showed before/after views.
- **Figma:** three files: Explorations, Overviews (an audit of about 155 recurring elements plus the export boards), and Icons, where each icon is a component with properties Filled (true/false) and Size (16/24). The library is published so consumers update.
- **Pipeline:** draw → flatten to single paths (the font compiler cannot handle booleans or unoutlined strokes) → publish the library → export SVGs into the repo folders → one `ship it` command. That command assigns codepoints to new SVGs, compiles the four fonts in every needed format, merges the stylesheets, rewrites font naming metadata, regenerates the site data (icons, codepoints, tags), rebuilds the site, checks that the docs' icon count is current, then commits and pushes. SVGs, fonts, data and sites live in one repo.
- **Companion site:**
  - Grid with size, style and search controls.
  - Hovering shows a larger icon, its codepoint and copy SVG / download / copy symbol.
  - The detail view has a scale slider and tags.
  - Search covers names plus 1,274 tags.
  - A **Concepts table** gives one icon per product concept.
  - A file-types page.
  - Current font downloads and an add-an-icon guide.
- **Naming:** kebab names such as `arrow-up` and `magnifying-glass` (named for what is drawn, with "search" found through tags).

## Failures and gaps
- m2.material.io and m3 pages need JavaScript, so I read the 2019 archive copies.
- Lucide's own docs have no RTL page.
- I did not open Fluent's `singleton` examples or the full Tabler website search.
- GitHub code search needs authentication, so I could not count Fluent `directionType` values across the set.
- Feather's sprite and Iconoir's a11y docs were not checked beyond their READMEs.
