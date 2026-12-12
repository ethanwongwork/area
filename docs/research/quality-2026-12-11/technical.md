# Area: technical quality audit (2026-12-11)

Scope: `packages/react` (134 `.tsx` component files, 221 exported components), `packages/styles`, `packages/tokens`,
`packages/icons`, `packages/output`, and the test suites. Read-only. Measured on worktree
`motion-component-consistency-890d07` (main through #253 plus the uncommitted motion pass).

This audit doesn't repeat the system evaluation (`docs/research/system-evaluation-2026-11-11/`, items C1–C8, F1–F10) or
the components audit (2026-11-07). Where one of their items is still open, it is listed once in
[Still open from earlier audits](#still-open-from-earlier-audits) with today's re-verified numbers, and not counted again
as a finding.

## Verdict

As a codebase the library is disciplined. Every one of the 221 components is a named `forwardRef`, there is no `any`, and
the props types extend the native element's attributes. Overlays share one `open` / `defaultOpen` / `onOpenChange`
contract (26 families), and value families share one `value` / `defaultValue` / `onValueChange` contract (33
families). The CSS uses logical properties throughout: 2,026 logical declarations against 8 physical left/right ones,
each with a stated reason. It is layered, covers forced colours in 44 files, and gates almost every new CSS feature
behind `@supports`. The consumer test packs the packages and checks that tree-shaking works.

What holds it back is outside the Electron app it was built in. Four things break a typical React product:

- **Server components.** Only 3 of 134 files are marked `"use client"`, so the library can't be imported into a
  server component.
- **React 18.** The library claims React 18 support but nothing tests it, and two of its patterns only work on React 19.
- **Routers.** There is no `render` / `asChild` / router hook, so navigation parts can't use a router's link.
- **The global stylesheet.** It removes the focus outline from every element on the page, and it loads fonts from a
  public CDN.

Testing is strong at the markup and behaviour level. It has no checks for hydration, Strict Mode, React 18, axe or
linting.

## API consistency

### A1 · No polymorphism or router integration · high
- **What.** No component takes `asChild` or `render`: 0 matches for `asChild` or `render?:` in
  `packages/react/src/components/*.tsx`. Only two components take `as`:
  - Badge: `"a"` or `"span"` (`Badge.tsx:48,51`);
  - Link: `"a"` or `"button"` (`Link.tsx:28`).

  Navigation parts render a native `<a href>` themselves: Nav items (`Nav.tsx:179,197`), Breadcrumb, Pagination,
  Table of contents and Reference list (13 files match `\bhref\b`). A Next.js `<Link>` or a React Router `<Link>` can't
  stand in for them, so every navigation through Area reloads the page or needs an `onClick` / `preventDefault`
  workaround.

  The escape hatch is the class builder: `buttonVariants(...)` on your own `<a>`. It restyles the element but leaves
  out the component's behaviour and inner parts.
- **Evidence.** `grep -lE '\bhref\b' packages/react/src/components/*.tsx` gives 13 files.
  `grep -nE '^\s+as\??:' …/*.tsx` gives 3 lines.
- **References.**
  - Radix composes through `asChild` (https://www.radix-ui.com/primitives/docs/guides/composition).
  - Base UI's `render` prop "lets you compose a Base UI part with your own React component"
    (https://base-ui.com/react/handbook/composition).
  - React Aria routes every link through a `RouterProvider` (https://react-aria.adobe.com/frameworks).
- **Fix (M).**
  1. Add a `render` prop (Base UI's shape) to Button, Link, Nav item, Breadcrumb link, Pagination item, Menu item and
     Card link.
  2. Add a `linkComponent` entry to `SystemDefaults`, so every anchor Area draws can go through the app's router.

### A2 · Field associates its control by cloning the first child · medium
- **What.** `Field.tsx:138` uses `cloneElement` on the first valid child to set `id`, `aria-labelledby`,
  `aria-describedby`, `aria-invalid`, `required` and `disabled`. If the control is wrapped in anything (a Tooltip, an
  app component that doesn't forward those props, a fragment holding two controls), the props land on the wrapper and
  the label no longer names the control. Nothing reports the failure.
- **Reference.**
  - React Aria and Radix Form pass field state through context, and each control reads it.
  - Primer's `FormControl` uses context plus slots (https://primer.style/react/FormControl).
- **Fix (M).** Add a `FieldContext` that the field families read with a `useFieldProps()` hook. Keep the clone only as a
  fallback for plain native elements.

### A3 · Refs merged by hand, with a new callback on every render · medium
- **What.** 23 files merge refs inline (`typeof ref === "function" ? ref(node) : ref.current = node`), and 14 more use
  `assignRef`. Each builds a new callback ref on every render. React therefore detaches and re-attaches the ref on
  every render, and a consumer's callback ref is called with `null` and then the node again each time.
  - Examples: `Checkbox.tsx:72` (`setControl`), `Calendar.tsx:359`, and `useTriggerRef` (`Overlays.tsx:56-61`), which
    every Popover, Menu and Tooltip trigger goes through.
  - Checkbox's `indeterminate` effect (`Checkbox.tsx:78-80`) only handles object refs. It works only because of that
    per-render churn.
- **Evidence.** `grep -c 'typeof ref === "function"' *.tsx` gives 23 files.
- **Reference.** Radix memoises the merge with `useComposedRefs`
  (https://github.com/radix-ui/primitives/tree/main/packages/react/compose-refs).
- **Fix (S).** Add one `useMergedRefs` to `shared.ts`, replace the 23 inline copies, and add a cohesion grep that bans
  the inline form.

### A4 · Controlled and uncontrolled state written per family · low
- **What.** Open state is shared: `useOpenState` is used in 14 files. Value state is not: 27 files write their own
  `useState(default…)` plus a `prop !== undefined ? prop : own` check, each with its own reset and sync rules. The
  copies I read are correct today, including the `null`-as-controlled case in Combobox, Date picker and Calendar, but
  each one drifts on its own.
- **Evidence.** `grep -lE 'useState\((default[A-Z]\w*)' *.tsx` gives 27 files.
- **Reference.** Radix's `useControllableState`
  (https://github.com/radix-ui/primitives/tree/main/packages/react/use-controllable-state).
- **Fix (S–M).** Write a `useControllableValue(value, defaultValue, onValueChange)` hook. C3's `useFormField` should be
  built on it.

### A5 · `onValueChange`'s event argument is optional in some families and required in others · low
- **What.** The event is optional (`event?:`) in 10 families: Accordion, Box field, Color picker, Color field, Date
  picker, Date range picker, Combobox, Number field, Tag picker and Table of contents. It is required in the other 23.
  A shared handler typed for the required form won't accept the optional one.
- **Evidence.** `grep -nE '^\s+onValueChange\??:' *.tsx`.
- **Fix (S).** Always pass an event (a `SyntheticEvent`, or a documented `{ reason }` details object as Base UI does),
  and type it as required.

### A6 · 29 exported parts have no exported props type · low
- **What.** Breadcrumb List, Item, Link and Page; Toolbar separator; File upload list; Board; Copy status; Composer
  note; Nav separator; Hatnote; Card Content, Description, Value, Link, List, Action and Carousel; Panel stack; Table
  link; Popover Header, Close, Description, Body, Footer and Media; Menu Label, Separator and Search.
- **Evidence.** A TypeScript-API pass over `dist/modules/index.d.ts` found 221 value exports, 29 of them without a
  matching `<Name>Props` (script: for each exported value, check that `<Name>Props` is also exported).
- **Fix (S).** Export the types. A one-line check in `check:contracts` keeps them exported.

### A7 · Button finds a trailing Kbd by function name · low
- **What.** `Button.tsx:125` compares `last.type.render?.name === "Kbd"`. A consumer's minifier renames functions, so
  this falls back to the `"keys" in props` heuristic, which any child with a `keys` prop also matches.
- **Fix (S).** Mark Kbd with a static marker (`Kbd.areaPart = "kbd"`, or a Symbol) and test for that.

### A8 · An inline Dialog says it is modal · low
- **What.** Without `trigger`, `open` or `defaultOpen`, the surface renders `role="dialog" aria-modal="true"`
  (`Dialog.tsx:106`), but nothing makes the rest of the page inert. The test asserts this
  (`packages/react/tests/dialog.test.mjs:9`), and so does the spec (`docs/specs/dialog.md:139`). Screen readers that
  honour `aria-modal` hide the rest of the page around an inline specimen.
- **Reference.** The WAI-ARIA APG sets `aria-modal="true"` only when the dialog really is modal
  (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
- **Fix (S).** Drop `aria-modal` from the inline surface, and update the test and the spec.

## Runtime

### R1 · Server components: `"use client"` on 3 of 134 files · high
- **What.**
  - Only `Theme.tsx`, `Badge.tsx` and `BadgeGroup.tsx` start with `"use client"`. The build keeps directives
    (`dist/modules/components/Badge.js:1`), so marking the files is enough.
  - 95 of the 134 `.tsx` files use hooks or `createContext`. They include `SystemDefaults.tsx:19`, whose
    `createContext` runs at import, and `useSystemDefault`, which 25 families call, Button among them
    (`Button.tsx:103`).
  - `dist/modules/index.js` has no directive.

  As a result, `import { Button } from "@area/react"` in a Next.js App Router server component fails with "createContext
  only works in Client Components" or a hook error.
- **Evidence.**
  - `grep -rln "use client" packages/react/src` gives 3 files.
  - `grep -lE 'use(State|Effect|LayoutEffect|Ref|Context|Id|Reducer|SyncExternalStore|Memo|Callback|SystemDefault)\b|createContext' *.tsx`
    gives 95 files.
- **Reference.** Mantine: "Entry points of all `@mantine/*` packages (`index.js` files) have the `'use client';`
  directive at the top of the file" (https://mantine.dev/guides/next/).
- **Fix (S).**
  1. Add `"use client"` to every module that uses a hook or context, and to the entry.
  2. Add a consumer test that bundles the entry with esbuild's `react-server` condition, or checks every hook-using
     module for the directive.

### R2 · React 18 is a declared peer but untested, and two patterns depend on React 19 · high
- **What.** `packages/react/package.json` declares `"react": "^18.3 || ^19"`, but `scripts/check-consumer.mjs` copies
  only the installed React, which is 19. Two patterns only work on React 19.
  - **Trigger refs are read from `props.ref`** (`Overlays.tsx:58`, `HoverCard.tsx:90`). In React 18 an element's ref
    lives on `element.ref` and `props.ref` is undefined. A consumer's ref on any Popover, Menu, Tooltip, Toggletip or
    Hover card trigger is therefore silently replaced by Area's own.
  - **`inert` is written as a boolean JSX attribute** (`Skeleton.tsx:36`, `Indicator.tsx:73`, `Approval.tsx:198`,
    `AssetCard.tsx:131`). React 18 doesn't know `inert`: it warns about a non-boolean attribute and drops it. Skeleton's
    placeholder content then stays focusable.
- **Reference.**
  - React 19 moved refs to `element.props.ref` and deprecated `element.ref`
    (https://react.dev/blog/2024/04/25/react-19-upgrade-guide, "Deprecated: element.ref").
  - Radix Slot's `getElementRef` reads both forms ("Access the ref using the method that doesn't yield a warning";
    https://github.com/radix-ui/primitives/blob/main/packages/react/slot/src/slot.tsx).
- **Fix (S).**
  1. Add a `getElementRef(element)` helper for both forms.
  2. Write `inert={"" as never}`, or set the property in an effect.
  3. Add React 18.3 to the consumer test's matrix. Or narrow the peer range to `^19` and say so.

### R3 · No "follow the system" theme · medium
- **What.** The theme axis has two presets, which write `color-scheme: light` and `color-scheme: dark`
  (`packages/tokens/dist/css/axes.css:1447`, `:2758`). Area emits no `prefers-color-scheme` rule anywhere: 0 matches in
  `dist/area.css`.

  The app follows the OS with `matchMedia` in JavaScript (`apps/desktop/src/studio.tsx:419,493`). A server-rendered
  consumer that does the same gets a flash of the wrong theme before hydration. Every colour is already `light-dark()`,
  so a third preset that sets `color-scheme: light dark` would follow the OS with no JavaScript at all.
- **Reference.** Mantine has `defaultColorScheme="auto"`, and its `ColorSchemeScript` sets the attribute before
  hydration (https://mantine.dev/theming/color-schemes/). Radix Themes has `appearance="inherit"`.
- **Fix (M).** Add `theme: "system"` to the axis and its registry. Under it, `color-scheme: light dark`; the existing
  presets stay as they are.

### R4 · Theme rebuilds its context on every render · low
- **What.** `Theme.tsx:38` runs `useMemo(() => mergeAxes(parent, value), [parent, value])`. A `value` written inline
  (the README's own example) is a new object every render. Every nested Theme and every `useTheme` reader then
  re-renders, and the nested scopes rebuild their selections in turn.
- **Fix (S).** Memoise on a stable key (the sorted entries joined into a string), or compare shallowly before handing
  out a new selection.

### R5 · Date picker reads today's date during render · low
- **What.** `DatePicker.tsx:167` writes `placeholder={format(today ?? toIso(new Date()))}` while rendering. On the
  server and in the browser, across a timezone or midnight boundary, the two renders can differ and hydration fails.
  Calendar already does this correctly: it sets the client's today in an effect (`Calendar.tsx:131`).
- **Fix (S).** Reuse Calendar's pattern.

## CSS

### S1 · The single stylesheet resets the whole page, focus outline included · high
- **What.** `@area/styles/area.css` always includes `reset.css` (`index.css:30`), and its rules apply to the whole
  page, not only to Area's components:
  - `:focus-visible { outline: none; }` (`reset.css:46`) removes the browser's focus ring from every element on the
    page, the consumer's own links, buttons and inputs included;
  - `* { margin: 0 }` (`reset.css:9-10`);
  - `img, picture, video, canvas, svg { display: block }` (`reset.css:23`).

  The rules are layered, so the consumer's own unlayered CSS wins. A consumer that relies on the browser's default
  ring, as most pages do, ends up with invisible focus outside Area's components (WCAG 2.4.7). This matters more under
  the 2026-11-23 direction: Area as a layer added to existing tools and projects.
- **Reference.** Mantine ships its global styles as their own file (`@mantine/core/styles/global.css`), imported or
  not (https://mantine.dev/styles/css-files-list/). Radix Themes scopes its styles to the `.radix-themes` root.
- **Fix (S).**
  1. Scope the ring reset to Area's own parts: `:where([class^="area-"], [class*=" area-"]):focus-visible`.
  2. Export `@area/styles/reset.css` separately. Keep `area.css` as the all-in-one file, and add an `area.components.css`
     without the reset.

### S2 · The stylesheet loads fonts from a public CDN · medium
- **What.** `fonts.css:19,28` point `@font-face` at `https://cdn.jsdelivr.net/npm/geist@1.7.2/...`, and these rules
  are part of `dist/area.css`. Every consumer page makes a request to a third party. The fonts are blocked under a
  strict CSP (`font-src 'self'`), missing offline and in sandboxed Electron, and the request raises the same GDPR
  question that self-hosting Google Fonts answers.
- **Reference.** Radix Themes, Mantine and Primer ship no remote font URLs; the consumer loads the face.
- **Fix (S).** Vendor the two woff2 files into the package (the OFL allows it), or export
  `@area/styles/fonts.css` and leave loading the face to the consumer.

### S3 · Browser floor: `@scope` is unguarded, and the support policy is in only one place · medium
- **What.** `layers.css` has 7 `@scope` blocks between lines 352 and 501, with no `@supports` fallback. They re-point
  control fills on every ground (Card, Dialog, Menu, Table header…). THEMING.md:492-496 says there is "no fallback" and
  names Firefox 146 and Safari 17.4. MDN rates `@scope` "Baseline 2026, newly available" since March 2026
  (https://developer.mozilla.org/en-US/docs/Web/CSS/@scope). Below that floor, fields inside Cards and menus fill from
  the page.

  The rest of the modern CSS degrades well. Twenty files guard their features with `@supports`: `text-box`,
  `interpolate-size`, `field-sizing`, `anchor-name`, `animation-timeline` and `appearance: base-select`. `calc-size()`
  isn't guarded but falls back to `fit-content`.

  No package states the browser floor (no README, no `browserslist`).
- **Reference.** Primer and Mantine publish a supported-browsers list.
- **Fix.**
  - (S) Put the floor (Chrome 125, Safari 18, Firefox 146) in each package's README, and add a `browserslist` field.
  - (M) Add an unscoped fallback for the two most common grounds, Card and floating surfaces.

### S4 · No print rules · low
- **What.** `@media print` has 0 matches in `dist/area.css`. Dark scopes, shadows, sticky headers and Scroll areas
  print as they appear on screen.
- **Fix (S).** One print block: force `color-scheme: light`, remove shadows, let Scroll areas and Dialog bodies
  overflow visibly.

**Holds well (no finding).** Logical properties: 2,026 logical declarations against 8 physical left/right ones, each
with a reason. Forced colours: 44 files plus `forced-colors.css`. Reduced motion zeroes every duration token
(`axes.css:29508`). `prefers-contrast: more` maps onto the contrast axis (`axes.css:27120`). Overrides need no
specificity tricks: 3 `!important`s in all, none in components.

## Testing

### T1 · What each layer covers, and what no layer covers · medium
- **What each layer covers.**
  - **Markup, in `packages/react/tests`.** 119 files call `renderToString`. 907 tests ran: 901 pass and 6 fail. All six
    failures are in Design card (`audit-low:67`, `cohesion:923,1611`, `density:62`, `literal-paint:76`,
    `opacity:56`), as known.
    - Every component name appears in at least one test.
    - 40 of the 134 component files have no file of their own. Among them: Combobox's neighbours Custom select, Date
      picker, OTP field, Segmented, Slider range, Tabs, Tag picker, Drawer, Confirm dialog and Input, which are only
      exercised inside shared files.
  - **Behaviour in a real browser, in `tests/behaviour`.** 10 suites and 78 tests, rendering 56 of the 134 component
    files.
  - **Rendered checks.** Not run here.
  - **Consumer.** `npm run test:consumer`: 46 export checks pass, plus strict NodeNext types and tree-shaking.
- **Covered by no layer.**
  - Hydration: no `hydrateRoot` / `hydrate` test anywhere.
  - Strict Mode double effects: no `StrictMode` in any fixture.
  - React 18: see R2.
  - Automated accessibility: no `axe-core` in any test. This is system gaps Q3, still open.
  - Output: `@area/output` has 15 tests in one file for the CLI, the three-way merge, the MCP server and the checks.
- **Reference.** React Aria runs each package's tests under Strict Mode and on both React majors. Radix and Mantine run
  axe in their component tests.
- **Fix (M).** Add one behaviour fixture that renders every export inside `<StrictMode>`, hydrates it from
  `renderToString` output, and asserts no console errors and an axe pass. Run the consumer test on React 18.3 and on
  19.

### T2 · No linter, so the 18 react-hooks suppressions do nothing · medium
- **What.** There is no ESLint, Biome or oxlint config or dependency anywhere in the repo. Yet 18
  `// eslint-disable-line react-hooks/exhaustive-deps` comments sit in `packages/react/src`, for example
  `CustomSelect.tsx:183,227,255,268,274`, `Combobox.tsx:127,146,191` and `TreeView.tsx:267`. Nothing enforces the
  rules of hooks, and nothing reviews the suppressions.
- **Evidence.**
  - `ls node_modules | grep -iE '^eslint|biome|oxlint'` finds nothing.
  - `grep -rn eslint-disable packages/react/src | wc -l` gives 18.
- **Reference.** Radix, Primer and Mantine run `eslint-plugin-react-hooks` in CI.
- **Fix (S).** Add ESLint with `react-hooks` (rules-of-hooks as an error, exhaustive-deps as a warning) to the CI
  `checks` job, and re-review the 18 suppressions.

## Docs and developer experience

### X1 · `@area/output` can't run once installed · medium
- **What.** Its `exports` point at `"./src/index.ts"`, and `bin/area.mjs:3` imports `../src/cli.ts` to be stripped by
  Node at run time. Node "refuses to handle TypeScript files inside folders under a `node_modules` path"
  (https://nodejs.org/api/typescript.html). The package is `private` today, but F10 and the HANDOFF plan
  `npx area`. Installed from a registry, the command would fail at once. The package has no `engines` field either.
- **Fix (M).** Compile with `scripts/build-modules.mjs`, as the other packages do. Point `exports` and `bin` at `dist`,
  and add `engines`.

### X2 · No per-package README, a stale root README, loose workspace ranges · low
- **What.**
  - Only `packages/icons` has a README. Its CHANGELOG and LICENSE are F10's concern and not repeated here.
  - The root README still describes a Titlebar with eight tabs (`README.md:29`), which the three-region shell replaced
    on 2026-10-30.
  - THEMING.md:498 says `axes.css` is about 790 KB; it is now 1,917,197 bytes.
  - `@area/react` depends on `"@area/styles": "*"` and `"@area/tokens": "*"` (`package.json:37-38`).
  - No package exports `./package.json`.
- **Fix (S).** Write a README for each package (install, CSS import, Theme, browser floor, SSR notes). Fix the two
  stale docs. Use `workspace:`-style exact ranges at publish time. Add `"./package.json": "./package.json"` to each
  `exports`.

## Still open from earlier audits

Re-verified today. Not counted again above.

| Item | Today |
|---|---|
| C7.2 delivery | `dist/area.css` is 3,971,620 B, 580,189 B gzipped. It was 3,376,156 B and 518,880 B on 2026-11-11, so it has grown. Still unminified, one entry, no source or declaration maps. `Overlays.tsx:224-229` still installs window listeners at import under `sideEffects: false`. |
| C7.1 performance | `React.memo` in 1 file. Raw `useLayoutEffect` is in 22 files, up from 15 (I21), with three private iso copies (`overlay.ts:147`, `HoverCard.tsx:8`, Overlays). Progress: one shared ResizeObserver and frame (`after-layout.ts`, 2026-12-04). No virtualisation. |
| C3 useFormField | Forms suite marks: `NO_RESET` 7 families, `NOT_REQUIRED` 6, `SUBMITS_DISABLED` 2 (`tests/behaviour/suites/forms.test.mjs:22-30`). |
| C1.1 / C2.1 / C2.2 | 5 `gap("C1.1")` and 2 `gap("C2.1")` marks in the menu and list suites. No shared roving-focus hook. |
| F10 / Q3 | Versions 0.0.0, no LICENSE or CHANGELOG outside icons. No axe. |

## Checks run

- `node --test packages/react/tests/*.test.mjs`: 907 tests, 901 pass, 6 fail (all Design card, known).
- `npm run typecheck`: passes, every workspace.
- `npm run test:contracts`: 23 of 23 pass.
- `npm run test:consumer`: passes (46 export checks, strict types, tree-shaking).
- `npm run test:output`: 15 of 15 pass.
- `npm run test:icons`: 11 of 11 pass.
- Not run: `test:behaviour`, `check:rendered`, the tokens suite (about 20 minutes).

## Top 15, ranked

1. **R1** (high, S): `"use client"` on every module that uses a hook or context; today the library can't be imported
   into a server component.
2. **S1** (high, S): scope the reset; the global `:focus-visible { outline: none }` hides consumers' own focus rings.
3. **R2** (high, S): support React 18 properly or drop it from the peer range; trigger refs and `inert` fail on 18,
   untested.
4. **A1** (high, M): a `render` prop plus a router link hook for every navigation part.
5. **T1** (medium, M): hydration, Strict Mode, axe and React 18 checks in the behaviour harness.
6. **C7.2** (still open, M): the stylesheet has grown to 3.97 MB unminified. Minify it, split it per component and per
   axis, and stop installing listeners at import.
7. **S2** (medium, S): vendor the fonts instead of linking jsDelivr from the published CSS.
8. **R3** (medium, M): a `system` theme preset (`color-scheme: light dark`), so following the OS needs no script.
9. **T2** (medium, S): ESLint with react-hooks in CI.
10. **A2** (medium, M): Field context instead of `cloneElement` on the first child.
11. **A3** (medium, S): one memoised `useMergedRefs` in place of 23 inline merges.
12. **X1** (medium, M): compile `@area/output` before anyone runs `npx area`.
13. **S3** (medium, S/M): publish the browser floor, and add a fallback for `@scope` grounds.
14. **C3** (still open, M): `useFormField`, built on A4's `useControllableValue`.
15. **A8** (low, S): an inline Dialog drops `aria-modal`.

Smaller items, not ranked: A4, A5, A6, A7, R4, R5, S4, X2.
