# Architecture

How Area is built in code, from a token to a tile in the app, and which files a component
touches. Commands and checks are in [Development](DEVELOPMENT.md); the rules the code
follows are in [Design system](DESIGN_SYSTEM.md).

```
packages/tokens  →  packages/styles  →  packages/react  →  apps/desktop
 settings, roles      framework-free CSS     components, behaviour    the app: gallery,
 and derivations      + the manifest         typed from the manifest  docs, Inspector
                                                         ↑
                      packages/icons  →  Glyph (generated into react)

packages/output reads all four (and the app's Documentation entries) to write a system into a project:
 `area init | build | check | mcp`, and the app's Write to folder
```

Each package depends only on the ones to its left. CSS never depends on React, and React
contains no CSS. `apps/docs` is archived: the app no longer reads from it except for two
leftovers listed under [Loose ends](#loose-ends).

## Tokens (`packages/tokens`)

**Settings are axes.** Each axis (`src/axes/*.ts`) is a list of presets selected with
`data-area-<id>="<preset>"` on any element. Axes write only *leaf* tokens, usually a
single number: `--area-elevation: 3`, `--area-density-level: 0`, `--area-radius-factor`.
There are 30 axes in `src/axes/registry.ts`. Their meaning and values are documented in
[Theming](THEMING.md).

Two attributes look like axes but are not:

- `data-area-pills` (`axes/pills.ts`) is a set.
- `data-area-material*` (`axes/material.ts`) is a bundle of levers.

`data-area-contrast` (`standard` / `medium` / `more`) is an accessibility preference, and
`data-area-ui` is shorthand for type and density together.

**Derivations live in one place.** Anything that depends on more than one axis is a
`calc()` / `color-mix()` in `src/emit/base.ts`:

- control heights from type and density;
- corners from height and radius;
- the emphasis roles from neutral, accent and the action / selection switches;
- shadow roles from the depth levers;
- edges from the contrast level.

An axis never reaches into another axis's namespace.

**Integrity is enforced.** `assertAxisIntegrity` (`registry.ts`) fails the build when:

- two axes write the same property;
- presets set different keys;
- a token falls outside its axis's namespace;
- a value is empty or `NaN`.

**Colour.**

- `color/palette.json` is vendored and never edited.
- `color/curves.ts` holds the explicit adjustments and the light/dark `INVERSION`.
- `semantic/aliases.ts` maps each semantic role to a light/dark pair, emitted as
  `light-dark()`, so polarity resolves where the colour is used.
- `color/layers.ts` derives grounds, control fills, edges and inks live from the Layers
  settings.
- `color/brand.ts` builds a brand's families from exact colours (its own family, harmonised
  status families, the supporting palette); `semantic/brand.ts` resolves a brand theme
  (`resolveBrandTheme`) and the new roles (secondary, tertiary, `support-1`…`8`, brand
  surfaces). With no brand the theme is `resolveTheme`'s, token for token; brand families
  never enter `palette.json` (2026-10-26, docs/research/brand-palette-2026-10-26).
- `contrast/assertions.ts` is the gate: 243 pairings that `npm test` checks, with an empty
  exceptions list.

**Outputs** (`npm run build -w @area/tokens` → `dist/`):

| File | Holds |
|---|---|
| `css/properties.css` | `@property` registrations, for leaf tokens only. Derived tokens and colour pairs are never registered, or inheritance would freeze them. |
| `css/tokens.css` | Every default under `:where(:root)` in `@layer area.tokens` |
| `css/axes.css` | One rule per preset in `@layer area.axes`. Each derived token is re-stated on every element that carries an axis attribute feeding one of its inputs, because a custom property resolves where it is declared (`emit/rederive.ts`, since 2026-10-25: one rule per set of attributes, so an element restates a token at most once). A derived token that reads or is a token some stylesheet or inline style overrides (`OVERRIDABLE`) is re-stated at every axis attribute, as all were before. |
| `tokens.json`, `tokens.d.ts` | The token table and types (the app's Foundations › Color reads the JSON). `usage` gives every public token its kind and what it is for, with `rules` naming quotes in `tokenRules` from DESIGN_SYSTEM, CONTRAST and THEMING (`emit/usage.ts`; plan F7) |
| `config.js` | `AXIS_PRESETS`, `DEFAULT_AXES`, `mergeAxes`, `themeAttributes`, `DEPTH_LEVERS`, `MATERIAL_*`: DOM-free helpers the app's Inspector and React's `Theme` use |
| `brand.js`, `brand.d.ts` | `@area/tokens/brand` (2026-10-26): `brandDeclarations`, `brandCss`, `brandInfo`, bundled by esbuild from `src/brand-entry.ts` with the derivations a brand restates embedded as data (`emit/brand-derived.ts`), so it never loads the axes. The build prints its size: 205.7 kB minified, 29.8 kB gzipped |
| `cli.js` | The `area-tokens` command: `area-tokens brand --primary <hex> [--secondary] [--tertiary] [--status] [--selector] > brand.css` |

## Styles (`packages/styles`)

`src/index.css` declares the layer order once:
`area.reset, area.tokens, area.axes, area.base, area.components, area.utilities, area.print, area.overrides`.
Unlayered consumer CSS beats all of them. It imports the tokens' CSS, then these shared
files:

| File | Job |
|---|---|
| `reset.css`, `fonts.css`, `base.css` | Reset (its `:focus-visible { outline: none }` reaches only elements with an Area class, so a page's own buttons and links keep the browser's ring; audit S1, `tests/behaviour/suites/reset.test.mjs`), Geist (the two variable woff2 files and their OFL licence copied from the `geist` package into `dist/fonts/geist/` at build and named relative to `area.css`: no CDN request, works offline and under `font-src 'self'`), body type, `::selection`, Glyph stroke widths, `data-area-switching` (no transitions while a setting changes), `.area-sr-only` |
| `layers.css` | Every component that paints a ground (raised, recessed or page) points the control-fill tokens at it, so a field on a Card fills from the Card and a button on a recessed head plates from the head; `cohesion.test.mjs` fails an undeclared ground. A setting scope inside a ground keeps the ground through `@scope`, with an unscoped copy of each block for a browser without it (Browser support, below) |
| `inset.css` | The shared inset contract: `--_inset-start/end` from box height, border and cap height for Button, Input, Menu item, Badge and others |
| `selection.css` | The shared selection paint: the selected edge a chosen tile or swatch draws (`--_selected-border` in, `--_selected-edge` and `--_selected-ring` out), and the ink scope under a chosen row |
| `material.css` | Material paints, active only under `[data-area-material]`. They fill `--_m-layers` and never replace a component's shadow. |
| `forced-colors.css` | System colours for required edges, selection and focus under `forced-colors: active` |
| `print.css` | `@layer area.print`, imported last: on paper every scope is light, black on white; floating and pointer-only parts (tooltips, menus, popovers, dialogs, toasts, scroll bars) are hidden; surfaces lose their shadows; scroll areas open to full height; an Area link to another address prints it (audit S4) |

After those come the 129 component files in `src/components/`, all in
`@layer area.components`: one per block family, named by its slug, with the family's parts in
it (Avatar group in `avatar.css`, Toaster in `toast.css`). Two families still share one:
`choice.css` holds Checkbox and Radio, whose rules interleave through shared
`:is(.area-checkbox, .area-radio)` rules. Two shared files hold rules several families read,
each imported where the cascade needs it: `popup.css` (the floating frame Popover and Menu
both draw, and the corner of a list opened from a field), before `popover.css` and
`menu.css`; `overlay.css` (Popover, Menu and Tooltip opened in the top layer), after
`toast.css`. `surface.css` holds 3 blocks: Surface, and the corner it reads from Card and
Panel. `check:docs` keeps these counts true.

`scripts/build.mjs` inlines every import into `dist/area.css` (the readable stylesheet) and writes `dist/area.min.css`
beside it (esbuild's minifier with no target, so `@layer`, `@scope`, `@property`, `light-dark()` and `text-box` pass
through; it drops empty rules and joins adjacent rules with the same body). Both are exported (`@area/styles/area.css`,
`@area/styles/area.min.css`), as are the fonts (`@area/styles/fonts/*`). A bundler follows the fonts' `url()`: esbuild
needs a loader for `.woff2` (`file` or `dataurl`); Vite and webpack handle it by default.

### Browser support

The one place the floor is stated. Each package's README repeats it, and `@area/tokens`, `@area/styles` and
`@area/react` carry it as `browserslist`.

| Browser | Floor | What it needs there (first version) |
|---|---|---|
| Chrome, Edge | 125 | `light-dark()` (123), relative color syntax (119), `@scope` (118), cascade layers, nesting |
| Safari, iOS Safari | 18 | Relative color syntax inside `color-mix()` for the accent's paint (18), `@scope` (17.4) |
| Firefox | 146 | `@scope` (146), relative color syntax (128) |

- **Below the floor nothing is promised**, but `@scope` degrades safely. Each ground's `@scope` block in `layers.css`
  has an unscoped copy, nested under `:where()` so it adds no weight. Where `@scope` works the copy never decides
  anything, because a scoped rule is nearer than an unscoped one of equal weight. Without it, a setting scope in a card
  or a menu still fills from that ground; only where two grounds nest does the later one win instead of the nearer.
  `stylesheet-delivery.test.mjs` fails a built `@scope` block with no copy.
- **Newer features are guarded**, so the floor shows them where they exist and falls back where they don't:
  `@supports` around `text-box`, `interpolate-size`, `field-sizing`, `anchor-name`, `animation-timeline` and
  `appearance: base-select`; `calc-size()` falls back to `fit-content`.
- **Raising the floor** changes this table, the READMEs and the `browserslist` fields together.

### The component CSS pattern

From `components/count.css`, the smallest complete example:

```css
@layer area.components {
  .area-count {
    /* 1. Private slots with defaults (the md tier, the plain variant). */
    --_count-height: var(--area-mark-label-md);
    --_count-ink: var(--area-fg-muted);
    --_count-plate: transparent;
    --_count-weight: var(--area-weight-regular);
    /* 2. A shared recipe's inputs (inset.css, "One mark"): the height and the Pills flag. */
    --_mark-height: var(--_count-height);
    --_mark-pill: var(--area-pill-count);
    /* 3. One base rule consumes the slots and the recipe's outputs: geometry, paint, type. */
    block-size: var(--_count-height);
    padding-inline: var(--_mark-side);
    border-radius: var(--_mark-corner);
    background: var(--_count-plate);
    color: var(--_count-ink);
    font-weight: var(--_count-weight);
  }
  /* 4. Modifiers only re-point slots. */
  .area-count--sm   { --_count-height: var(--area-mark-label-sm); }
  .area-count--soft { --_count-plate: var(--area-bg-mark); --_count-weight: var(--area-weight-strong); }
}
```

The rules:

- **Slots.** Private custom properties are `--_<component>-<slot>` or `--_<slot>`, and
  nothing outside the file reads them.
- **One base rule.** Only the base rule paints. Variant, tone and size modifiers re-point
  slots. Size rules set tier tokens only.
- **Literal measured values** carry `/* spec */` and cite the spec. Otherwise every
  `var(--area-*)` names a defined token or carries a fallback for a public hook.
- **States.**
  - Native or ARIA first (`:disabled`, `[aria-expanded="true"]`), then documented `data-*`
    hooks (`[data-selected]`, `[data-highlighted]`).
  - Pointer hover sits inside `@media (hover: hover)`.
  - Hover and press change the plate, edge or shadow, never `color`.
- **Logical properties** (`inline-size`, `padding-inline`) so direction follows the scope.

### The manifest

`src/manifest.ts` declares every block once; there are 150 blocks:

```ts
export const count = {
  block: "area-count",
  description: "Shows how many items the element it sits in holds, beside that element's label.",
  variants: { variant: ["plain", "soft"], size: ["sm", "md"] },
  booleans: ["pill", "rounded"],
  elements: ["label"],
  defaults: { variant: "plain", size: "md" },
} as const satisfies ComponentManifest;
```

Fields:

- `variants`: each value becomes `.block--value`;
- `booleans`: `.block--flag`;
- `elements`: `.block__part`;
- `elementModifiers`: modifiers on a part;
- `states`: each must have a component-scoped selector;
- `stateAttributes`: native or ARIA exceptions to `data-<state>`;
- `defaults`: what the base rule renders.

The styles build runs two checks:

- `scripts/check-manifest-parity.mjs` fails on any declared modifier, element or state
  without a selector, and on any `.block--*` or `.block__*` selector that is not declared.
- `scripts/check-token-refs.mjs` fails on any undefined `var(--area-*)` or private `var(--_*)`, in the component CSS, the
  desktop app's CSS and the values TSX writes.

## React (`packages/react`)

`src/variants.ts` turns each manifest into a typed class builder:

```ts
export const countVariants = createVariants(manifests.count);
// countVariants({ variant: "soft", size: "sm" }, className)
//   → "area-count area-count--soft area-count--sm <className>"
```

It throws on an unknown option or value, so a typo fails loudly. `VariantProps<typeof
MANIFESTS.count>` types the props from the same object.

A family imports its own manifest by name (`import { count } from "@area/styles/manifest"`), so one component never
bundles every manifest. Behaviour that several families share has one helper each, which a cohesion test holds them to:

| Helper | Job |
|---|---|
| `compose.ts` | A consumer's handlers and the family's own both run; `preventDefault` stops the family's |
| `field-context.ts` | What a Field gives its control (`fieldControl`, `useFieldControl`) |
| `form-value.tsx` | The hidden form value, reset and required check |
| `list-keys.ts` | Arrow keys and typeahead in lists and menus |
| `focus-after.ts`, `scroll-stop.ts` | Focus after a row goes; a scroller's Tab stop |
| `dates.ts`, `number-math.ts` | Dates and their language; ratios and steps |

A component file (`src/components/Count.tsx`):

```tsx
export interface CountProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The number shown. */          count: number;
  variant?: CountVariants["variant"]; size?: CountVariants["size"];
  /** Unset: follows the theme's pills list. */ pill?: boolean;
}
export const Count = forwardRef<HTMLSpanElement, CountProps>(function Count(
  { count, variant, size, pill, className, ...rest }, ref) {
  return <span ref={ref} {...rest}
    className={countVariants({ variant, size, pill: pill === true, rounded: pill === false }, className)}>…</span>;
});
```

The contract:

- `forwardRef` to the native element.
- Props extend that element's native attributes, and `...rest` is forwarded.
- Variant props come from the manifest types: `VariantProps<typeof MANIFESTS.x>[axis]` (or a family's `*Variants`), never
  a literal union; `check:contracts` fails on a hand-typed one and on a value or state one side lacks.
- Every prop has JSDoc, which the app's API tab shows.
- Every exported part has an exported `<Name>Props` type, even when it is only its element's attributes
  (`exported-props.test.mjs`; quality 2026-12-11, A6).
- State goes to native or ARIA attributes first and `data-*` hooks second.
- Behaviour names follow the [vocabulary](GOVERNANCE.md#4-one-vocabulary).

Shared behaviour:

- `components/overlay.ts`: `computePosition`, `useAnchoredPosition`, `useNativePopover`,
  `useHoverIntent`.
- `Overlays.tsx`: anchored Popover, Menu, Tooltip, Toggletip, with the shared offsets and
  delays.
- `Theme` / `useTheme`: a scope from `mergeAxes` + `themeAttributes`.
- `field-context.ts`: how Field reaches its control. Controls marked with `fieldControl` read the field's id,
  descriptions and state with `useFieldControl`; Field clones only a child that isn't marked (quality 2026-12-11, A2).
- `merge-refs.ts`: `useMergedRefs`, the one way a part joins its own ref to the forwarded one: a stable callback
  for function and object refs, with React 19 ref cleanups and React 18.3 `null` calls (quality 2026-12-11, A3).
  `cohesion.test.mjs` fails on a ref merged by hand; `tests/behaviour/suites/refs` (and `react18`) hold that a merged
  ref is attached once.
- `Glyph.tsx`: draws Area icons from the generated `glyphs.ts`.
- One file per family, its compound parts with it (`Card.tsx` holds Card's twelve parts).
  What more than one family reads sits in a lower-case module: `shared.ts` (`Div`,
  `NO_ITEMS`), `tab-indicator.ts` (Tabs and Code block's language tabs) and `choice.ts`
  (Checkbox and Radio's props), which `index.ts` doesn't export, and `loading-delay.ts`
  (Skeleton, Spinner, Table and Message), whose `LoadingDelay` and `useLoadingDelay` are public.

**Links and routers** (quality 2026-12-11, A1). Every part that navigates (Link, Nav item, Breadcrumb link and
hidden pages, Pagination with `getHref`, Card link and action, Board card, Chip link, Citation, Mention, Badge as a link,
Table link, Table of contents, Code block line links, Reference list backlinks) draws its anchor through one client
leaf, `LinkAnchor` in `components/link-component.tsx`. `LinkProvider` sets the component it renders for an address
inside the app; without one it is `<a>` and the markup is unchanged:

```tsx
import NextLink from "next/link";             // Next.js: takes href, anchor props and a ref as it is
<LinkProvider component={NextLink}>{app}</LinkProvider>

// React Router and TanStack Router take `to`, so give them a small client wrapper:
const RouterLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(({ href, ...rest }, ref) => <Link ref={ref} to={href} {...rest} />);
<LinkProvider component={RouterLink}>{app}</LinkProvider>
```

The component gets exactly what `<a>` would: `href`, `ref`, `className`, ARIA and `data-*` attributes, handlers,
children. One rule, `opensOutsideApp`, keeps a plain `<a>` for no address (a disabled or inactive link), `download`,
a `target` other than `_self`, an address with a scheme or host (`https:`, `mailto:`, `tel:`, `//…`; a full URL to the
same origin too, since a server render can't know the origin) and a place on the page (`#…`). `useLinkComponent()`
reads the provider for an app's own parts. Parts render `LinkAnchor` as a tag and never read the context themselves,
so only `link-component.js` became a client module; Breadcrumb, Citation, Mention and Reference list stay server
modules. In a Server Components app, pass the router's link (itself a client component) or a wrapper in a client
module.

**Server components.** The build (`scripts/build-modules.mjs . --client-directives`) keeps one output module per
source file and adds `"use client"` by rule (`scripts/client-directives.mjs`), so no source file needs it by hand:
a module gets it when it calls a hook other than the four React's server build exports (`useId`, `useMemo`,
`useCallback`, `useDebugValue`), creates a context, declares a class, reads a browser global, sets an `on…` handler
or passes a function as a JSX prop, or uses something from a client module as a value rather than a JSX tag. A
directive already in the source is kept once. The entry `index.js` only re-exports, so it stays unmarked and its pure
exports (variants, helpers, presentational families such as Stack, Kbd, Separator) stay server-side.
`use-client.test.mjs` checks the rule against the sources, and imports and renders every unmarked module under
`--conditions=react-server` with client modules stubbed as client references.

**Tests** (`packages/react/tests/*.test.mjs`, `node:test`, against `dist/`, so build first):

- one file per family for markup, ARIA, ref and prop forwarding;
- `cohesion.test.mjs` parses `area.css` and enforces the cross-family rules: hover never
  changes ink, one row plate ladder, every surface on its elevation role, required lines on
  `stroke-width`, every loop stops through the motion axis, and the rest;
- `tone.test.mjs`: no component offers an accent tone.

## Icons (`packages/icons`)

- `sources/*.svg` are the drawings (16px grid; `sources/12`, `sources/10` for small cuts).
- `scripts/generate.mjs` lints the construction rules and generates the package. A full run
  (`npm run icons:pilot`) also writes the tracked `packages/react/src/components/glyphs.ts`
  and `status-marks.ts`, which is how components get icons without depending on
  `@area/icons`.
- The app imports `@area/icons` directly. Process: the `area-icon-construction` skill.

## Output (`packages/output`)

A published system written into a project's folder as code the project owns, and the contract that keeps agents inside
it. Decisions and research: `docs/research/system-output-2026-11-08/`. No dependencies. In this checkout the sources run
as TypeScript (Node 22.18+ and Electron's Node strip types): the app imports `src/index.ts`, and `bin/area.mjs` runs
`src/cli.ts`. Node won't strip types under `node_modules`, so `npm run build -w @area/output` compiles them to
`dist/modules` as the other packages build, the package's `exports` point there, and an installed `bin/area.mjs` runs
the compiled `cli.js` (audit X1). `tests/install.test.ts` packs the package and runs `area --help` from a temp folder.

- `src/definition.ts` `.area/system.json`, the choices, from a release (`definitionFromSystem`).
- `src/library.ts` every input loaded into plain data, with a version that hashes them (a library update is a new one).
- `src/inventory.ts` what a system holds: chosen components, the ones they need, left-out options and what can't go.
- `src/targets/` `css.ts` (the axes sheet pruned to the chosen values and rebound to `:root` or a theme's scope;
  component sheets without left-out selectors), `react.ts`, `icons.ts`, `agents.ts` (DESIGN.md, the AGENTS.md block,
  components.json). `src/css.ts` is the walker they share (parse and print are the identity on every Area sheet).
- `src/write.ts` plan then apply: the lock, `.area/base/` copies and the three-way merge (`src/merge.ts`).
- `src/check.ts`, `src/project.ts`, `src/mcp.ts` the checks and the MCP server, answering from the project's files.
- `src/cli.ts` the `area` command; the app calls `writeRelease` from `apps/desktop/electron/output.cjs`.

## The app (`apps/desktop`)

`scripts/renderer.mjs` bundles `src/main.tsx` with esbuild and copies `area.css` and its `fonts/`. It
provides two virtual modules, and `build.mjs` and `dev.mjs` add a third:

- `virtual:demo-snippets`: the source text of every `export const GalleryX = () => (…)` in
  `src/content/demos/*.tsx`, so a tile and its code sample are the same function;
- `virtual:component-sources`: specs, component CSS, React sources and their `*Props`
  JSDoc, which feed the family's Documentation, API, Code and Spec tabs;
- `virtual:api-rows` (`scripts/api-rows.mjs`): each family's API rows, generated with the TypeScript compiler from the
  manifest (each visual prop's values and default) and the `*Props` interfaces (every other prop, its type, default and
  JSDoc), then the page's own `api` notes. `node apps/desktop/scripts/api-rows.mjs <slug>` prints a family's rows.

**Content** (`src/content/`):

| File | Holds |
|---|---|
| `pages.mjs` | `COMPONENT_PAGES`: one entry per family (slug, name, manifest, imports, `api` notes the sources cannot give, `examples` with notes). 126 families (one deprecated), plus the icon pilot page. |
| `demos/<family>.tsx` | The demos, one exported function each, unique names across files |
| `registry.tsx` | Imports every demo module into `DEMOS` (a duplicate name throws) |
| `specimens.mjs` | `GALLERY_SPECIMENS`: each family's tiles, one variant per tile; without an entry, `Gallery<Name>` or the first example |
| `specimen-names.mjs` | Tile names (`size-sm`, `tone-danger`, `state-disabled`) and their groups (Default, Variants, Tones, Sizes, Layout, Content, States, Behavior, Templates) |
| `documentation.mjs` | Each family's usage: when to use something else, do and don't, parts, states, keyboard, ARIA |
| `component-status.mjs` | Owner-confirmed status: `COMPLETE_COMPONENTS`, `REVIEW_COMPONENTS`, approval batches |
| `playgrounds.tsx` | Interactive controls for some families, checked against their snippets by `check:playgrounds` |

**Regions.**

- `src/places.ts` names every place (`#brand/area/components/…`, `#library/…`, `#labs/…`) and
  redirects the old tabs' links; `src/studio.tsx` holds the open tabs, their history and the
  Titlebar; `src/app-nav.tsx` the Sidebar's nav, the tabs and the takeover; `src/search-palette.tsx`
  the ⌘K search.
- `src/pages/*.tsx` fill the Sidebar (a page's own list), Canvas and Inspector for each place.
- The Inspector's Theme view writes `data-area-*` from `src/gallery/controls.ts` onto the
  Canvas only. The app chrome stays at type 13, Compact (`src/app-scale.ts`).
- `src/gallery/fit.ts` scales each tile's specimen to its card; it never upscales.
- **A family's Specs tab** (`src/specs-tab.tsx`, plan F7, 2026-11-11) is measured, never written: it draws the family's
  Default, Sizes, Variants and leading-icon tiles twice on an out-of-sight bench at scale 1, once in the specimens' scope
  and once in Area's defaults, and `src/specs-measure.ts` reads height, sides (border + shell + slot), icon box and gap,
  corner, stroke and each text part's type from computed styles and rects, names the tokens whose resolved value equals
  each (the family's own stylesheet's first), and reads each state's paint from the document's rules for that state's
  hook. What it can't read is left out. `tests/specs.test.ts` holds its defaults to the rendered check's capture.

## Adding a component: the files

The order that keeps every check green. `<slug>` is kebab-case (`count`); `<name>` is the
manifest's camelCase key (`count`); `<Name>` the React export (`Count`).

1. **Spec**: `docs/specs/<slug>.md` from [the template](specs/TEMPLATE.md): job,
   variants, sources, anatomy, decisions ([Building a component](COMPONENT_ADAPTATION.md)).
2. **CSS**:
   - `packages/styles/src/components/<slug>.css` in `@layer area.components`;
   - import it in `src/index.css`;
   - if it paints a ground (`bg-surface`, `bg-code`, `bg-subtle`, `bg-page`) under
     controls, list it with that ground in `layers.css` (enforced by `cohesion.test.mjs`,
     "every painted ground is declared"); if it is an inset participant, a material part
     or needs a forced-colours repair, add it to `inset.css`, `material.css` or
     `forced-colors.css`.
3. **Manifest**: `export const <name> = {…} as const satisfies ComponentManifest` in
   `manifest.ts`, and add it to `MANIFESTS`.
4. **React**:
   - `export const <name>Variants = createVariants(manifests.<name>)` in `variants.ts`;
   - `src/components/<Name>.tsx`;
   - export it from `src/index.ts`.
5. **Tests**: `packages/react/tests/<slug>.test.mjs`. Extend `cohesion.test.mjs` when the
   component paints a shared role in a new way.
6. **Demos**:
   - `apps/desktop/src/content/demos/<slug>.tsx`, one `export const Gallery<Name>… = () => (…)`
     per tile;
   - import the module in `registry.tsx`.
7. **Family**:
   - a `COMPONENT_PAGES` entry in `pages.mjs`;
   - tiles in `specimens.mjs` (`default`, then `variant-*`, `tone-*`, `size-*`, `state-*`);
   - usage in `documentation.mjs` (the `area-component-docs` skill).
8. **Status**:
   - add the slug to `REVIEW_COMPONENTS` and to an `APPROVAL_BATCHES` entry in
     `component-status.mjs`;
   - only the owner moves it to `COMPLETE_COMPONENTS`.
9. **Inventory**: add it to [Components](COMPONENTS.md).

Then build, test and look at it in the app ([Development](DEVELOPMENT.md#checks-by-change)).

## Loose ends

Known debt, recorded so nobody builds on it:

- **`apps/desktop` → `apps/docs`.**
  - `demos/icons.tsx` imports `apps/docs/src/pilot-icons.tsx` and the Fluent map. It is
    bundled only by the docs, but it is typechecked with the app.
  - `renderer.mjs` copies `apps/docs/public/images`.
  - The capture script lives at `apps/docs/public/area-capture.js`, and the app does not
    load it.
- **Docs-only exports.** These are read only by the archived docs: `registry.tsx` `SOURCES`,
  `RECENT_COMPONENTS` and `REVIEW_BATCHES`, and `demoWrapper`'s `data-*-demo` attributes.
- **Manifests without a `*Variants` helper.** 25 manifests have none (Card, Dialog,
  Kbd, Code, Titlebar, Board…), so their React files write class strings by hand. Add the
  helper when the family is next touched.
- **Undocumented props.** The API tab is generated (`virtual:api-rows`), so a prop without JSDoc shows no
  description. Write it when the family is next touched.
