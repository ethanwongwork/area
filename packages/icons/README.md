# Area icons

1,077 icons for product interfaces, each drawn as an outline and as a filled variant on a 16px grid. One line weight,
one set of corner radii and one spacing scale run through the whole set, so any two icons sit together.

- **React components**, one per icon and variant, tree-shakeable, with typed props and forwarded refs.
- **Raw SVGs** at 12, 16, 20 and 24, a **sprite**, and **metadata** (categories, search keywords, other libraries' names).
- **Filled variants are plain geometry:** one closed path each, no masks or clip paths, so they work in design tools,
  icon fonts, Android and PDF.
- **Right-to-left** mirroring for the 24 icons that follow reading direction, with one CSS rule.
- **MIT licence.** No runtime dependencies; React 18.3 or 19 is a peer dependency for the components only.

## Install

Not on a registry yet, so it installs from packed files. In an Area checkout, with your project's folder in `APP`:

```sh
npm ci && npm run build
mkdir -p "$APP/vendor"
npm pack -w @area/icons --pack-destination "$APP/vendor"
```

Then in your project:

```sh
npm install ./vendor/area-icons-0.1.0.tgz react
```

React is needed for the components only.

## Use

React:

```tsx
import { SearchIcon, SearchFilledIcon } from "@area/icons";

<button aria-label="Search"><SearchIcon /></button>
<SearchFilledIcon size={24} />
```

Without React, use the files. They draw in `currentColor`:

```html
<img src="node_modules/@area/icons/dist/svg/16/search.svg" alt="Search" width="16" height="16">

<svg width="16" height="16" aria-hidden="true"><use href="sprite.svg#area-search"/></svg>
```

```js
import icons from "@area/icons/icons.json" with { type: "json" }; // names, categories, keywords
import searchUrl from "@area/icons/svg/16/search.svg";            // with a bundler that resolves assets
```

Names are kebab-case (`arrow-up-right`); a component is the name in PascalCase plus `Icon` or `FilledIcon`
(`ArrowUpRightIcon`, `ArrowUpRightFilledIcon`).

## React props

```tsx
import { SearchIcon, SearchFilledIcon, ReplyIcon } from "@area/icons";
import { BellIcon } from "@area/icons/icons/bell";      // one icon's module

<SearchIcon />                 // 16px, line from --area-weight-icon
<SearchIcon size={24} />       // the line follows the size curve (1.0625px at 16, 1.275px at 24)
<SearchIcon weight={1.25} />   // a fixed line in CSS px at 16
<SearchIcon title="Search" />  // named: role="img" and aria-label (also aria-label / aria-labelledby)
<ReplyIcon mirrored />         // flip it; mirrored={false} never flips
<SearchIcon ref={svgRef} />    // the ref is the <svg> element (forwardRef, React 18.3 and 19)
```

Icons are decorative (`aria-hidden`) unless named. Give an icon a name only when it means something on its own,
as in an icon-only button without its own label. Icons tied to reading direction (reply, undo, indent …, `rtl:
"mirror"` in the metadata) mirror in right-to-left text with one CSS rule, in `@area/styles` or
`import "@area/icons/rtl.css"`; it reads `:dir(rtl)`, so there is no provider and the server renders the same markup.

The raw SVGs and sprite symbols are decorative too (`aria-hidden="true"` on each file). Where a file means something
on its own, name it where it is used: `<img src=".../search.svg" alt="Search">`, or, for an inlined file, replace
`aria-hidden="true"` with `role="img" aria-label="Search"`; for a sprite, label the `<svg>` that holds the `<use>`.

| Entry | What |
| --- | --- |
| `@area/icons` | Approved icons, and approved icons whose redraw is in review (`redrawn` in the metadata): `<Name>Icon` and `<Name>FilledIcon`, `IconProps` |
| `@area/icons/review` | New icons still in review (they move to the main entry when approved). Empty in this release: every icon is approved |
| `@area/icons/icons/<name>` | One icon's module |
| `@area/icons/meta` | `icons` (below), `categories` in their curated order, review `batches` |
| `@area/icons/meta`, `@area/icons/icons.json` | Each icon's name, component names, category, keyline, fill, status, batch, `redrawn` (an approved drawing back in review because it was redrawn; it stays in the main entry), `deprecated` (`{ by, since }`: an earlier name and the icon that replaces it), `derivedFrom` and `turn` (a turn or mirror of another icon's drawing), `aliasOf` (a second name for another icon's drawing), `rtl`, `cuts`, `source`, search `keywords` and the same icon's `names` in Lucide, Phosphor, Fluent and Material |
| `@area/icons/svg/<12\|16\|20\|24>/<name>[-filled].svg` | Raw SVGs at 12 (the 12px cut where an icon has one) and the size curve's masters, line 1.0625px at 16. Plain files: an outline has `fill`, `stroke="currentColor"` and the shared stroke width, caps and joins on the root, numbers to 4 decimals; a filled file is one closed `<path fill="currentColor">` (nonzero, numbers to 3 decimals). No inline styles, transforms, masks, clip paths or ids |
| `@area/icons/sprite.svg` | 16px symbols `area-<name>` and `area-<name>-filled` |
| `@area/icons/rtl.css` | The right-to-left mirroring rule, for use without `@area/styles` |

Components take every SVG prop; props passed through win.

Without a numeric `weight` the outline's line is `var(--area-weight-icon, 1.0625px)`: `@area/styles` sets the property
(1.0625px at 16, scaled with the type size); without it the fallback draws the same default line (1.0625px at 16, on the
size curve at other sizes).

A filled component is closed geometry: one `<path>` with nonzero fill, no mask, clip path or stroke, so it renders the
same in any tool that reads SVG (icon fonts, design tools, Android, PDF). The line inside it (edges, gaps, knockouts)
is fixed by the geometry, so each filled component carries one path per line width: Area's 1.0625px line at 12, 16, 20
and 24 (the raw SVGs) and five more, so every line the Stroke weight can take has one within 3.3%. With a numeric
`weight` it draws the one path nearest `weight × the size curve`. With the token line it follows the Type size's
`--area-weight-icon` as the outline does: it draws the paths the five type sizes
need and shows one by an opacity switch on `--area-type-step`, which `@area/styles` sets with the type size (2, Area's
1.0625px line, without it). Measured line error at every type size and at the slot, 12, 16, 20 and 24px: 3.3% at most.

`size={12}` with the token line is the xs icon slot (`--area-icon-xs`: 12px below type 16, 16px at 16). An icon with
a 12px cut (`cuts` includes 12 in the metadata) carries both drawings there and shows the cut only where the slot is
12; with a numeric `weight` it draws the cut alone. An icon with a 10px cut (`cuts` includes 10) also carries it at
`size={12}`, shown where `--_glyph-cut10` is 1 (Badge, Tag and Citation in Compact), and `size={10}` draws it alone.
The 10px cuts are a component slot only: there are no raw SVGs at 10.

## Versions, deprecation and credits

The package follows semantic versioning; `CHANGELOG.md` lists every release.

- **Major:** an icon or export removed or renamed (after its deprecation), a prop or metadata field changed
  incompatibly, an approved icon moved back to `@area/icons/review`.
- **Minor:** icons added or approved into the main entry, new cuts, props, entries or metadata fields.
- **Patch:** a drawing refined without changing its meaning, keyline or box (optical fixes, review redraws), metadata
  corrections (keywords, names).
- **Before 1.0** any minor may break, as semver allows for 0.x; reopened icons still move to `review`. 1.0 freezes the
  main entry: from then an approved icon is redrawn in place and never leaves it.
- **Deprecation:** a renamed icon keeps its old name for at least one minor release as an alias of the new drawing,
  marked `@deprecated` in its JSDoc and `deprecated: { by, since }` in the metadata, and is removed in the next major.
  In the sources that is the old name's file with `data-alias-of` and `data-deprecated="<version>"`. Thirteen names moved in
  0.2.0 (`CHANGELOG.md`).
- **Credits:** globe and globe-off reproduce the ink of Fluent System Icons and carry `source` in the metadata. The
  drawing records also say that 43 more icons, mostly folders, were redrawn on Fluent's center lines (24 close, 21 in
  part), and that `quote` and `call` take part of their shape from it. Those do not carry `source` yet: the records
  give the count, not every name. The rest are Area's drawings.
- **Licence:** Area's drawings are MIT (`LICENSE`); what comes from Fluent keeps Fluent's MIT notice, in
  `THIRD_PARTY_NOTICES.md`.

## Working on the icons

The drawings live in this repository, and changes to them are made here: the sources are stroked 16px SVGs, and
everything else (components, filled variants, sizes, sprite, metadata) is generated from them. The construction
rules are in `docs/specs/icons.md` and `docs/research/icon-system-2026-12-03/SYSTEM.md`.

| Folder | What |
| --- | --- |
| `sources/` | The drawings (stroked 16px SVGs), `batches.json` (owner status), `keywords*.json`, `rtl.json`, `status/` (presence marks), `explore/` (candidates) |
| `src/categories.ts` | The categories, in order; every icon in exactly one |
| `scripts/` | `generate.mjs` (lint and generate), `find`, `geometry`, `batch`, `sheet`, `refs`, `keywords` (root `npm run icons:*`) |

The process is the `area-icon-construction` skill. The sources (`src/generated`) are generated from `sources/` by
`scripts/generate.mjs` and are not committed:
`npm run build -w @area/icons` regenerates them, compiles, then renders the SVGs, sprite and `icons.json`.
`npm test -w @area/icons` checks the split by status and that every component draws exactly what the docs draw.
