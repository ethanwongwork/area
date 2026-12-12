# Library quality audit, 2026-12-11

Four read-only audits, one report each. Nothing was built. The owner picks what to build.

| Report | Covers |
|---|---|
| [inventory.md](inventory.md) | Components, variants and props open libraries ship that Area lacks |
| [technical.md](technical.md) | API, runtime, CSS, tests and packaging of the packages |
| [interaction.md](interaction.md) | Keyboard, focus, overlays, touch and accessibility behaviour |
| [mocks.md](mocks.md) | The owner's two mocks measured against the running app; captures in `captures/` |

## Ranked gaps (conductor's merge)

**1. Blocks use outside this app (technical, high).**
- `"use client"` is on 3 component files; 95 use hooks or context, so the package cannot be imported into a server component. S.
- The reset's page-wide `:focus-visible { outline: none }` (`packages/styles/src/reset.css:46`) hides a consumer's own focus rings. S.
- React 18 is a declared peer and fails (trigger refs read from `props.ref`, boolean `inert`). Support it or narrow the peer. S.
- No `render` prop or router link hook; navigation parts render a bare `<a href>`. M.
- Fonts load from a CDN inside the published stylesheet; `area.css` is 3.97 MB unminified. S / M.

**2. Behaviour (interaction, high to medium).**
- Submenus close on a diagonal move; two highlighted rows across menu engines (open since 2026-11-11). M.
- `required` does not stop an empty submit in six pickers; seven families ignore form reset. M.
- Context menu cannot open by touch on iOS. M.
- IME: Enter picks an option in Custom select's filter; Escape cancels edits in Editable text, Composer, the palette. S.
- Tree view: checkbox mode not multiselectable, row actions not reachable by key. M.
- Toasts: focus drops to the page on dismiss; no Escape or swipe. M.
- No loading state on Combobox, Tag picker, Custom select. M.
- No behaviour suite: Accordion, Table, Stepper, Toolbar, Board, Composer, Editable text.

**3. Missing from the inventory (candidates, the owner's call).**
Typed date field; circular Progress; navigation menu with flyouts; app shell layout; list row (composition first);
Table selection, empty state, expandable rows, load more, resize; Toast promise/update/placement; Rating; Menubar.

**4. The mocks.** Colours, grounds, card and media corners, Badge and plates already match. Differences: lines lighter
in the mock (L 0.98–0.99 against 0.94–0.965), rows tighter (28 against 32), tree rows 21 against 26, chat and composer
text 13 against 15, page title 16 against 18, card header 32 against 37, composer corner about 11 against 16, the
current window tab a filled plate against white with a ring. Proposals 1 to 10 in mocks.md, as settings where possible.

## Known limits
- Mock sizes rest on an inferred 1.2× scale (three cross-checks agree to ±1 px); weights and the mock's font were not identified.
- Touch and screen-reader behaviour were read from source, not exercised.
- The behaviour suites ran 392 of 431 in a full run; all 39 failures were the hit fixture timing out on load, and hit alone passed 39 of 39.
