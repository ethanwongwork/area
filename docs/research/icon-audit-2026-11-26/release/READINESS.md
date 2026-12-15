# @area/icons: release readiness (2026-11-29)

Can a product adopt `@area/icons` 0.1.0 as an open-source icon set the way it adopts Lucide or Phosphor? Everything
below was measured in worktree `area-icon-audit-85394f` on 2026-11-29. Other workers were editing `sources/` at the
same time, so the icon counts are a snapshot. The library comparison and its citations are in `LIBRARIES.md` (primary
sources, fetched 2026-11-29). The SVG check is `svg-hygiene.mjs` (`node svg-hygiene.mjs packages/icons/dist/svg`).
Proposed keywords are in `keyword-proposals.json`.

**Verdict:** the core works. Tree-shaking, SSR, types, the a11y defaults, RTL metadata, semver policy and a licence
with a third-party notice all hold. It is not a 1.0 yet, for four reasons:

1. The React components draw the wrong line without Area's CSS.
2. The shipped SVGs are not clean files that other tools can consume.
3. The npm scope and name are unclaimed.
4. The README and CHANGELOG are behind the code.

None of these needs a redraw.

## 1. How the leading sets ship (summary; sources in LIBRARIES.md)

| Dimension | Lucide | Phosphor | Tabler | Heroicons | Radix | Material Symbols | Fluent | Carbon | Octicons | **Area 0.1.0** |
|---|---|---|---|---|---|---|---|---|---|---|
| Licence | ISC + Feather MIT, Feather icons listed by name | MIT | MIT | MIT | MIT | Apache 2.0 | MIT | Apache 2.0 | MIT | MIT + Fluent MIT notice |
| Formats | SVG, sprite, font, 10+ framework packages, Figma | SVG + catalog, React (+ `/ssr`), web font, Figma | SVG, sprite, webfont, 12 frameworks, PNG/PDF/EPS | SVG, React, Vue | React, SVG, Figma | variable font, SVG per instance | SVG, React (SVG or font), native | ES/CJS/UMD descriptors, React, Vue | SVG, React, Ruby, Rails | React, SVG at 12/16/20/24, sprite, JSON. No font, no Figma (owner's decision 2026-10-14), no Vue/Svelte/web component, no Iconify set |
| Sizes, weights | one 24 master, `strokeWidth` | 6 weights | 24, stroke 2/1.5/1 | 24 outline/solid, 20, 16 | 15 | opsz 20–48, wght, GRAD, FILL | 10–48 drawn sizes | 16/20/24/32 | 12/16/24/48/96 | 16 master, size curve to 24, 12 cuts (19) and 10 cuts (component slot), outline + filled |
| Root attributes | stroke attributes on the root, children geometry only | fill on root, 256 grid | Lucide's, plus classes | no width/height, `aria-hidden`, `data-slot` | fill on the path | 960 grid | fill stripped at build | `<style>`, ids | SVGO strips id/class/transform | stroke attributes and an inline `style` on **every child**; masks with ids; transforms (below) |
| Pipeline | SVGO, 3 decimals, lint | flatten | `validate-icons.mjs` (no `<g>`, no child stroke-width) | SVGO per size | n/f | generated | metadata PR check | build | SVGO multipass | own generator + lint (`generate.mjs`), no SVGO, no precision pass |
| Naming | kebab, named for what is drawn; aliases with reason + removal version | kebab, `alias` | kebab, `aliases.json` | `deprecated.js` → JSDoc | n/f | snake | `name_size_style` | `--` modifiers | `protectedGeometry` | kebab; `aliasOf` (second name for one drawing); deprecation policy written, unused |
| Metadata | tags, categories (45), contributors, use-cases | tags, categories, `published_in`, `updated_in` | tags, category, version | none | none | tags, popularity | keywords, metaphor, `directionType` | aliases | keywords | keywords, category (33), keyline, fill, status, turn, `rtl`, `cuts`, `source`, other libraries' names. No since-version, no contributors |
| A11y default | `aria-hidden`; label the button | `alt`, context | n/f | `aria-hidden` + `title` | `AccessibleIcon` wrapper | n/a | hide; name the button | `aria-hidden` unless labelled | `aria-label`/`title` | `aria-hidden` + `focusable=false`; `title`/`aria-label`/`aria-labelledby` → `role="img"` |
| RTL | none | `mirrored` prop | none | none | none | guidance list | `directionType`, context provider | none | none | `rtl: "mirror"` (24 icons), `data-area-rtl` + `:dir(rtl)` CSS, `mirrored` prop. Better than all but Fluent |
| Stroke scaling | `absoluteStrokeWidth`, `nonScalingStroke` | weights | stroke prop | fixed | fixed | axes | drawn sizes | drawn sizes | drawn sizes | size curve (line ∝ size^0.45 to 24), `weight` in CSS px |
| Tree-shaking, TS | `sideEffects:false`, types | yes | yes | `forwardRef`, types | n/f | font subsetting | atoms | per-icon ESM | yes | `sideEffects:["*.css"]`, ESM only, per-icon modules, `.d.ts`; no `forwardRef` |
| Brands | refused (Simple Icons) | some | some | none | some | refused | some | some | GitHub's own | none (bluetooth, usb, wifi are standards marks, as in Lucide and Material) |
| Contribution, CI | spec, naming, metadata guides; lint, preview comment, per-framework CI | n/f | validate + PNG preview on PR | closed | n/f | closed | metadata check | n/f | vitest + geometry hashes | `area-icon-construction` skill and `docs/specs/icons.md` (internal); CI: build with icon lint + `npm run test:icons`. No public CONTRIBUTING, no size budget, no pack check |

## 2. Audit of @area/icons, dimension by dimension

### Build and contents (run)

`npm run build -w @area/icons`: 3 min 0 s. Output: 817 icons (792 approved, 25 in review), each an outline and a
filled component.

| Output | Files | Bytes |
|---|---|---|
| `dist/svg/12` | 1,634 | 1,124,508 |
| `dist/svg/16` | 1,634 | 1,069,191 |
| `dist/svg/20` | 1,634 | 1,127,788 |
| `dist/svg/24` | 1,634 | 1,127,645 |
| `dist/modules` (ESM + `.d.ts`) | 1,654 | 2,548,715 |
| `sprite.svg` (1,634 symbols, all icons) | 1 | 1,023,926 |
| `icons.json` | 1 | 448,051 |

Mean SVG at 16 is 654 B (largest: person-star-filled, 2,413 B; smallest: subtract, 239 B). Lucide's are about
300 B, because Lucide puts stroke attributes on the root once.

`npm pack --dry-run -w @area/icons`: 8,196 files, **620.9 kB packed, 8.48 MB unpacked**. Only `dist/`, `rtl.css`,
`README.md`, `CHANGELOG.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md` and `package.json` ship. No sources, caches,
research or tests ship. The only questionable content is `@area/icons/review`: it ships the 25 icons still in review
as a public entry.

### Tree-shaking (run)

esbuild 0.x, `--bundle --minify --format=esm`, with react external:

| Import | min | gzip |
|---|---|---|
| `CheckIcon` from `@area/icons` | 2,598 B | 908 B |
| `Search`, `Check`, `Bell` from `@area/icons` | 5,152 B | 1,247 B |
| the same three from `@area/icons/icons/<name>` | 5,152 B | 1,254 B |
| `import * as I from "@area/icons"` (all) | 1,059,453 B | 91,961 B |
| `icons` from `@area/icons/meta` | 291,103 B | 53,440 B |

Tree-shaking works through the barrel. The shared runtime (size curve, cut switches) is about 1.7 kB of the first
icon.

### SSR and types (run)

- **SSR:** `renderToStaticMarkup` in Node 22 renders `SearchIcon`, a named icon, `ReplyIcon` (carries
  `data-area-rtl="mirror"`), a 12 slot and `size={10}` (draws the 10 cut alone). The meta entries load. Masks use
  `useId`, so SSR and hydration ids match.
- **Types:** a strict `nodenext` consumer resolves `@area/icons`, `/icons/<name>`, `/meta` and `/review`.
  `IconProps` takes `size`, `weight`, `title`, `mirrored` and every SVG prop, and an unknown prop fails as it
  should.
- **Type error from a README example:** `DocumentIcon` from `/review` does not exist (fixed, see section 4).

### The line without Area's CSS (wrong: P0)

Without a numeric `weight`, every path's line is `calc(var(--area-weight-icon) …)` with no fallback.
`--area-weight-icon` is defined only by `@area/tokens`/`@area/styles`. In a product without them the declaration is
invalid at computed-value time, so the line falls back to SVG's initial value: 1 unit.

| Icon | Intended line | Line without Area's CSS |
|---|---|---|
| outline at 16 | 1.125 px | 1 px |
| filled at 16 | 1.5 px | 1 px |
| outline at 24 | 1.35 px | 1.5 px |

The filled/outline ratio and the size curve's low end are lost.

Fix: generate `var(--area-weight-icon, 1.125)` in `runtime.ts`/`generate.mjs` (one string). The
`--area-type-icon-line, 1` and `--area-type-icon-xs-cut, 1` fallbacks already exist. The README now states the
requirement.

### SVG hygiene: built files (run: svg-hygiene.mjs)

| Check | 16px set (1,634 files) | Notes |
|---|---|---|
| Root | `xmlns`, `viewBox="0 0 16 16"`, `width`/`height`, `fill="none"` on all; `data-area-rtl` on 48 | consistent |
| Stroke attributes on children, not root | 100% | every child repeats `fill="none" stroke="currentColor" stroke-linecap stroke-linejoin` |
| Inline `style="stroke-width:…"` | 1,630 files | an inline style beats CSS: `svg { stroke-width: 2 }` and SVGR/Iconify `strokeWidth` overrides don't reach it; many SVG linters and CSPs (`style-src` without `'unsafe-inline'`) reject it |
| Float noise in stroke width | 279 at 16 (every filled one: `1.4999624999999999`); 1,629–1,630 at 12/20/24 (`1.317858638142966`) | round to 3–4 decimals |
| Geometry with 4+ decimals | 198 at 16 | cut points such as `6.883`; acceptable, but no precision pass |
| `id` attributes | 332 (`<mask id="area-<name>-filled-m">`) | ids collide when two sizes of one filled icon are inlined on a page (12 and 16 differ in geometry; the first wins) |
| `<mask>` / `<clipPath>` / `<g>` | 332 / 1 (notebook-filled) / 492 | masks need `fill="white"`/`"black"` (898 non-`currentColor` paints: all mask luminance, not colour) |
| `transform` | 191 at 16 (turns: `rotate(90 8 8)`, flips) | Lucide and Octicons forbid transforms; bake turns into the paths |
| `class` | 0 | good |
| `opacity` | 2 at 12 (book, dismiss: cut switches) | the 10 cut's CSS switch leaked into the raw 12px file |

The sprite has no duplicate ids. Its masks are referenced inside symbols, which works for same-document `<use>` and
not in every renderer for an external `sprite.svg#id`.

### package.json

| Field | State |
|---|---|
| name | `@area/icons`. The `@area` scope is **not on npm** (`npm view @area/icons` → 404); the scope must be claimed or the name changed before a publish |
| version | 0.1.0 |
| exports | map is complete for `.`, `/review`, `/meta`, `/icons/*`, `/icons.json`, `/sprite.svg`, `/rtl.css`, `/svg/*`, each with types. No `./package.json` export (some tools read it). ESM only, no CJS (acceptable for 2026 with React 18.3+) |
| types | per-entry types, no top-level `types` |
| sideEffects | `["*.css"]` (correct: `rtl.css`) |
| files | `dist`, `rtl.css`, `CHANGELOG.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md` |
| license | `MIT` |
| peerDependencies | `react ^18.3 \|\| ^19` |
| Missing | `repository`, `homepage`, `bugs` and `keywords` (added, see section 4); `engines` and `author` are still missing |

The repository is public on GitHub, and its root has no licence file (`gh repo view`: `licenseInfo` null). The package
has its own.

### README and CHANGELOG accuracy

Every documented API was checked against the build. What was wrong:

- `DocumentIcon` in `/review` does not exist.
- The metadata list said "turns, aliases"; the fields are `turn`, `derivedFrom` and `aliasOf`.
- The 10px cuts and `size={10}` were undocumented.
- The CSS-variable requirement was not stated.

All four are fixed. The rest checks out: `SearchIcon`, `SearchFilledIcon`, `ReplyIcon`, `size`, `weight`, `title`,
`mirrored`, the entries, the svg folders and the sprite ids.

**CHANGELOG is stale.** It says:

- 808 icons, all approved, with `/review` empty. The build has 817, with 25 in review.
- 23 RTL icons. There are 24 (arrow-split added).
- 12px cuts for 9 icons. There are 17 icons with a 12 cut and 12 with a 10 cut (19 with either).
- Nothing about 10px cuts.

Release 0.1.0 is still "unreleased", so it should be rewritten at release. That is outside this pass's allowed
files.

### Licence and attribution

- `LICENSE`: MIT, "Copyright (c) 2026 Ethan Wong". It ships.
- `THIRD_PARTY_NOTICES.md` has the exact Microsoft copyright line and the full MIT text, names globe and globe-off,
  and ships in the tarball. This meets MIT's one condition, in the form Lucide uses for Feather.

**Icons that reproduce another library's ink:** globe and globe-off only. Both are Fluent `globe_16_regular`,
`globe_16_filled` and `globe_12_regular`, traced exactly on the owner's instruction (spec rounds 12h). Both carry
`data-source` and `source` in the metadata, and the notice lists them. No other source SVG has `data-source`, and no
other spec entry says "traced", "Fluent's ink" or "copied from" another library.

**Icons drawn "after" another library** (a concept or proportion reference, Area's own coordinates):

- About 19 after Fluent, among them flash, cloud, compass, briefcase, rocket, car and package.
- About 7 after Lucide, among them bug, command, shopping-bag and thumbs.
- One after Phosphor.
- Many composites name a Lucide icon for the concept (folder-git, file-json, toolbox …).

These are design references, not copied paths, so neither MIT nor ISC applies. One borderline case is quote, built
from "Fluent text_quote's tail … Fluent's closing mark turned 180°". It is still Area's coordinates, and if it were
derived ink it would already be covered by the Fluent MIT notice.

Recommendation: state in `THIRD_PARTY_NOTICES.md` that the "after" references are concept references, and say that
no Lucide (ISC), Phosphor (MIT) or Remix paths are reused. Remix's 2026 licence forbids building a competing set from
its icons even when modified (LIBRARIES.md §8). The spec's line 89 ("Fluent is MIT: its shapes may be traced and
adapted, with the notice kept") should add one rule: any future traced icon gets `data-source`. The generator already
turns that into `source`.

### Naming

- All 817 names are kebab-case, lower-case and ASCII.
- 508 equal Lucide's name for the same concept, and 245 differ.

**Inconsistent modifier words** (the same idea, two or more words):

- add (10) vs plus (10): `bookmark-add` but `image-plus`, `list-plus`, `git-branch-plus`.
- remove (5) vs minus (3) vs x (6) vs dismiss (2): `document-dismiss` vs `file-x`; `person-remove` and `person-x` both exist.
- alert (6) vs warning (3): `cloud-alert` vs `file-warning`.
- cog (5) vs `person-settings`.
- document (5 names) vs file (21 names) for one page shape: `document-add` but `file-pen`.
- Containers: `-circle` is a suffix (21: `add-circle`, `arrow-left-circle`), but `square-` is a prefix (23: `square-arrow-left`).

**`aliasOf` pairs (12).** One drawing ships under two public names:

- `agent`=`bot-agent`
- `eye-closed`=`eye-off`
- `file-x`=`document-dismiss`
- `flow-wrap`=`grid`
- `maximize`=`expand`
- `minimize`=`collapse`
- `monitor-off`=`screen-share-off`
- `move-horizontal`=`arrow-left-right`
- `move-vertical`=`arrow-left-right` rotated
- `padding-axis`=`padding-sides`
- `subtract`=`minus`
- `system`=`shapes`

These are not deprecations. They are documented as intentional second names, but two of them are concept clashes:

- `eye-closed` means "closed eye" (sleep, hidden), while `eye-off` means visibility off.
- `flow-wrap`=`grid`.

**Names that mean something else in Lucide** (a product migrating from Lucide gets a different drawing):

| Name | Lucide's drawing | Area's drawing for that concept | Area's drawing under that name |
|---|---|---|---|
| `minus` | minus | `subtract` | an alias of the same drawing |
| `list` | list | `list-bullet` | n/a |
| `phone` | phone | `call` | n/a |
| `rotate-ccw` | rotate-ccw | `reset` | n/a |
| `equal` | equal | `grip` | n/a |
| `diff` | diff | `plus-minus` | n/a |
| `arrow-up-down` | arrow-up-down | `sort` | n/a |
| `shapes` | shapes | `system` | n/a |

Each pair is two Area icons where Lucide has one name. Search metadata (`names.lucide`) handles it, so nothing needs
renaming. A migration table in the README would help.

**Deprecation machinery:** written in the README (`deprecated: { by, since }`, `@deprecated` JSDoc), but no icon uses
it and `deprecated` is not in `IconMeta`'s type. The type should exist before 1.0, so the first rename is not a type
change.

### Keywords

- Every icon has at least 1 keyword (a test enforces it).
- Distribution: 18 icons have 1, 19 have 2, 37 have 3, 48 have 4, and 325 have 10 or more.
- **37 icons have fewer than 3.** They are mostly Area-only drawings with no library counterpart: agent, code-sparkle,
  compass-dot, corners-sparkle, grid-sparkle, text-sparkle, flow-free, padding-*, letter-spacing, line-height,
  stroke-weight, square-badge, regex, zoom-fit, import.
- Common words are missing too. `folder` has only "directory, directories", with no "files". `webcam` has no
  "camera". `letter-spacing` has no "tracking" or "kerning".
- 64 icons have no Lucide counterpart, so they get no Lucide tags.

`keywords.json` is generated by `scripts/keywords.mjs` from the hand-written `sources/keywords-area.json` plus a
reference cache (`.cache/refs`, absent here and needing `icons:refs fetch` from npm). Both files are under
`sources/`, so the additions are proposed in `keyword-proposals.json` rather than applied: 3–4 words each for all 37.

### Accessibility API

The component's API matches or beats Lucide, Heroicons and Carbon:

- It defaults to `aria-hidden="true"` and `focusable="false"`.
- `title`, `aria-label` or `aria-labelledby` turns it into `role="img"`, with `title` rendered as `aria-label`, not a
  `<title>` child, so there is no tooltip.
- A `tabIndex` ≥ 0 makes it focusable.
- Props spread last, so the caller wins.
- A test covers it (`decorative by default …`).

Gaps:

1. **No `forwardRef`.** Components are plain functions, so `ref` reaches the `<svg>` only in React 19. With React 18.3,
   which the peer range allows, refs are dropped with a warning. Either wrap the components in `forwardRef` or drop 18
   from `peerDependencies`.
2. The README has no guidance on labelling the button instead of the icon, or on target size and contrast. The spec
   has it; the README should have three lines.
3. Raw SVGs and the sprite have no `aria-hidden`. Heroicons adds it at build.

### RTL

24 icons mirror:

- reply, reply-all, forward, send, arrow-split, debug-step-over
- undo, redo
- indent, outdent, text-wrap
- list-bullet, list-plus, list-minus, list-x, list-collapse, list-tree, table-of-contents
- star-half, backspace, chevron-first, chevron-last
- trending-up, trending-down

The rule (`sources/rtl.json`) follows Fluent's `directionType: mirror` and Material's list. It correctly excludes
literal directions (arrow-left), circular arrows, clocks, slashes, media playback and the search handle, as Material
says. That is more than any set but Fluent ships.

Candidates the rule's own sources would mirror but Area doesn't:

| Icon | Basis in Material or Fluent |
|---|---|
| `list-numbered` | Material `format_list_numbered`: "the numbers move to the right" |
| `list-checklist`, `square-list`, `clipboard-list`, `playlist` | list-bullet's family |
| `log-in`, `log-out`, `exit-door` | Material `login`, `logout`, `exit_to_app` |
| `open` (external link) | Material `open_in_new` |
| `file-export`, `import` | `import` is excluded as symmetric; check the drawing |
| `return` | Material `keyboard_return` |
| `volume`, `volume-low`, `volume-off`, `speaker` | Material's volume rule |
| `chat` family with tails or text lines | Material's text-representation rule; check against Fluent's `directionType` |
| `quote`, `text-quote` | Material `format_quote` |
| `trending-up`/`down` analogues: `signal-*` | probably not, as charts |

Each needs one line of reasoning in `rtl.json` (sources/, owned by the drawing worker).

### Size cuts and stroke guidance

- **16:** master for all icons, line 1.125 px.
- **12:** 17 icons have a 12px cut drawn on a 12 grid: chevrons ×4, arrows ×4, add, check, info, link, bell, open,
  return, globe, alert-circle. The other icons' 12 files are the 16 drawing scaled, with the size-curve line
  (1.318 units = 0.99 px).
- **10:** 12 icons have a cut, for the component slot only (no raw files).
- **20 and 24:** the 16 drawing with the line on the curve (line px = 1.125 × (size/16)^0.45, so 1.35 px at 24, the
  ratio of Cursor's 1.25 → 1.5 step). Above 24 the line grows with (size/24)^0.74. 32 and 48 have no drawn masters.
  Fluent, Carbon and Octicons draw 20/24/32 separately, and Cursor draws 16 and 24 on separate grids.

The README says this in one line, and the spec's "Sizes" has the full curve. The README said "1.5px at 24", but
the build draws 1.35 px (raw 24 file: 0.9001 units × 1.5); that line is now corrected. Still missing from the README:

- a table of line width per size, computed from the runtime: 12 → 0.99, 16 → 1.125, 20 → 1.24, 24 → 1.35,
  32 → 1.67, 48 → 2.26 px;
- a statement that 32+ is a scaled 24 master, not a drawn one.

## 3. Release checklist

Effort: S under 2 h, M half a day to a day, L several days.

### P0: blockers for a public 1.0

| # | Change | File | Effort |
|---|---|---|---|
| P0-1 | Give the line a fallback: `var(--area-weight-icon, 1.125)` in every generated `sw`/`sw12`/`sw10`/`haloWidth`/`lineShift`/`slashGap` string, plus a test rendering one outline and one filled icon in a page with no Area CSS | `scripts/generate.mjs` (runtime template), `tests/icons.test.mjs` | S |
| P0-2 | Clean raw SVGs. Put `stroke`, `stroke-width` (as an attribute, rounded), `stroke-linecap`, `stroke-linejoin` and `fill="none"` on the root of outline files. Children carry geometry only. No inline `style` | `scripts/build-assets.mjs` | M |
| P0-3 | Round every emitted number to ≤ 4 decimals (stroke widths now print 16 digits) | `scripts/build-assets.mjs`, the runtime's `toFixed` already does 4 | S |
| P0-4 | Bake `transform` turns (191 files) into path data in raw SVGs, the sprite and the components | `scripts/build-assets.mjs`, `generate.mjs` | M |
| P0-5 | Claim the npm scope `@area`, or rename (for example `area-icons`) before the first publish, and add `publishConfig.access: public` | `package.json` | S (owner) |
| P0-6 | Decide what `/review` is in a public package: ship nothing in review (empty the entry at release) or document it as unstable outside semver | `package.json` exports, README, CHANGELOG | S |
| P0-7 | Rewrite CHANGELOG 0.1.0 (or 1.0.0) from the real build: icon count, review count, 12 and 10 cuts, RTL 24 | `CHANGELOG.md` | S |
| P0-8 | React 18: wrap components in `forwardRef` (Heroicons does), or set the peer range to `^19` | `generate.mjs`, `package.json` | S |
| P0-9 | Unique mask ids in raw SVGs, per size (`area-<name>-filled-<size>-m`) or a hash, so 12 and 16 copies on one page don't collide | `scripts/build-assets.mjs` | S |

### P1: should have

| # | Change | File | Effort |
|---|---|---|---|
| P1-1 | Keywords for the 37 icons under 3 (`keyword-proposals.json`), then rerun `icons:refs fetch` + `icons:keywords`; raise the test floor to 3 | `sources/keywords-area.json`, `tests/icons.test.mjs` | S |
| P1-2 | RTL: decide the candidates above (list-numbered, log-in/out, open, return, volume, chat, quote); one reason per line | `sources/rtl.json` | S |
| P1-3 | Name consistency before the 1.0 freeze: pick add/remove/dismiss (or plus/minus/x), one of document/file, alert/warning, cog/settings, and circle/square position. Rename the minority with `deprecated` aliases. After 1.0 each rename is a major | sources, `generate.mjs` alias machinery | M |
| P1-4 | Add `deprecated?: { by: string; since: string }` to `IconMeta` and the JSDoc emitter now, before it is needed | `src/meta-types.ts`, `generate.mjs` | S |
| P1-5 | Revisit two `aliasOf` concept clashes: `eye-closed` = `eye-off`, `flow-wrap` = `grid` | sources | S (owner) |
| P1-6 | Add `aria-hidden="true"` to raw SVGs and sprite symbols' `<use>` guidance; three README lines on labelling the control and on target size | `build-assets.mjs`, README | S |
| P1-7 | A notice line: the "after Fluent/Lucide" entries are concept references, no Lucide/Phosphor/Remix paths reused, and a lint rule that a traced icon must carry `data-source` | `THIRD_PARTY_NOTICES.md`, `docs/specs/icons.md`, `generate.mjs` | S |
| P1-8 | CI: `npm pack --dry-run` file-list check, a size budget (for example ≤ 1.5 kB gzip for three icons, ≤ 700 kB packed), and a consumer type test like the one in section 2 | `.github/workflows/ci.yml`, `tests/` | M |
| P1-9 | A size table (line per size, drawn vs scaled) and a Lucide migration table (minus → subtract, phone → call, list → list-bullet …) in the README | `README.md` | S |
| P1-10 | `engines` (`node >= 18`), `author`, `./package.json` export | `package.json` | S |
| P1-11 | A public `CONTRIBUTING.md` summarising the construction rules (16 grid, 1.125 line, keylines, gaps, naming, metadata), pointing at the spec | `packages/icons/CONTRIBUTING.md` | M |
| P1-12 | Repo root licence, so GitHub shows one (the package has its own) | `/LICENSE` | S (owner) |

### P2: nice to have

| # | Change | Effort |
|---|---|---|
| P2-1 | Iconify JSON collection export (lets Figma, Iconify, UnoCSS and Tailwind users adopt it without React) | M |
| P2-2 | Framework-free entry: per-icon SVG strings or a vanilla `createElement`, and Vue/Svelte through the same generator | L |
| P2-3 | Per-size sprites, or a sprite builder that takes a name list (today's sprite is 1 MB with every icon) | S |
| P2-4 | `since` and `updated` versions per icon in metadata (Phosphor's `published_in`/`updated_in`, Bootstrap's `added`) | S |
| P2-5 | Geometry lock: a hash per approved drawing in metadata, with CI failing on an unannounced change (Octicons' `protectedGeometry`); feeds semver patch vs major | M |
| P2-6 | Drawn 24px masters for the most used icons, as Cursor and Fluent ship, instead of scaling 16 | L |
| P2-7 | Public search site, or the app's Icons tab exported as a static page: search over keywords, copy SVG/JSX | M |
| P2-8 | PR preview comment rendering changed icons at 16/24 (Tabler, Lucide) | M |

## 4. Changes made in this pass

- `packages/icons/README.md`:
  - The example imports `ReplyIcon` (it was used but not imported) and `* as inReview` from `/review` (the
    `DocumentIcon` it named does not exist).
  - The metadata field list now matches `icons.json` (`derivedFrom`, `turn`, `aliasOf`, `cuts`, `source`).
  - New paragraph: the `--area-weight-icon` requirement and its no-fallback consequence.
  - The cuts paragraph covers 10px cuts and `size={10}`.
  - The size example says 1.35px at 24, which is what the build draws (it said 1.5).
- `packages/icons/package.json`: `keywords`, `homepage`, `bugs`, `repository` (with `directory`). Exports, files and
  the build are unchanged.

Verified:

- `package.json` parses.
- `npm pack --dry-run`: the same 8,196 files.
- SSR renders `size={10}`, and `/review` imports as a namespace.
- `npm test -w @area/icons`: 90 pass, 1 fail. The failure is "every component draws what the docs' pilot component
  draws", for gift. It comes from another worker's in-progress `sources/gift.svg` edit against the stale
  `apps/docs/src/pilot-icons.tsx`. It is unrelated to this pass and was failing before it.

Not applied:

- **Keyword additions.** The write to `sources/keywords-area.json` was refused because `sources/` is out of bounds.
  They are in `keyword-proposals.json`.
- **Regenerating `keywords.json`.** It needs the npm reference cache, which is not present.
