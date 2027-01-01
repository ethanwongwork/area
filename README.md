# Area

A design system whose core is a broad, customizable component library: every component and
variant measured from real products, refined into one consistent visual language, and correct
under every combination of settings. Area is becoming a layer beside the tools people already
use: one system of every visual element, given to any tool that makes things, with the tools'
work shown back as pictures ([Brief](docs/BRIEF.md)).

The stack stays small: **tokens → framework-free CSS → React → the app**. Components share
theme, color, type size, density, corner, stroke, depth and motion settings instead of
carrying their own light, dark or compact versions.

## Run locally

Use Node 22.18+, 24.x or 26+ and npm workspaces.

```sh
npm ci
npm run build   # the packages the app imports
npm run dev     # the desktop app (Electron), reloading on change
```

`npm run preview` also serves the app to a browser at http://localhost:4400.

## The app is the source of truth

`apps/desktop` (Electron) is the app: every component, icon, type style and color, and the one
place they are judged (owner, 2026-10-12). It is built only from Area's own components, drawn in
its chosen system's published theme. Three regions, each with its own header:

- **Sidebar:** window controls, search (⌘K), back and forward; then the open tab's own nav
  (Home, References, Projects and Systems; or a system's Foundations, Components, Patterns and
  Versions; or a project's pages); the profile and Settings (⌘,) at its foot.
- **Canvas:** the open tabs (Home first, then one per project, system or lab) and the selection,
  at the settings chosen in the Inspector.
- **Inspector:** Theme (the Canvas settings), Design (the selection), Code (how to use it)
  and Chat.

Each component family's page shows Overview, Documentation, API, Code and Spec. The
documentation site (`apps/docs`) is archived and is not a source of truth.

## Use the library

Build the workspace with `npm run build`, then import components and CSS separately:

```tsx
import { Button, Theme } from "@area/react";
import "@area/styles/area.css";

export function Example() {
  return (
    <Theme value={{ theme: "system", accent: "teal", density: "28" }}>
      <Button variant="soft">Save changes</Button>
    </Theme>
  );
}
```

`theme` is `light`, `dark` or `system`, which follows the device in CSS alone. Plain HTML uses
the same stylesheet with the `area-*` classes and `data-area-*` settings.

The packages are ESM and not on a registry yet. To use them in another project, pack them here and
install the files there. [`@area/react`](packages/react/README.md#install) has the commands, and
each package's README has its own install, use and supported browsers. The supported browsers are
listed once in [Architecture](docs/ARCHITECTURE.md#browser-support).

## Where things are

| Path | Holds |
|---|---|
| [`packages/tokens`](packages/tokens/README.md) | Palette, settings (axes), semantic roles, derivations, the contrast gate |
| [`packages/styles`](packages/styles/README.md) | Component CSS, print rules and the manifest (variants, parts, states) |
| [`packages/react`](packages/react/README.md) | Components, behaviour, the Theme scope and typed variant helpers |
| [`packages/icons`](packages/icons/README.md) | Area's icons: drawings, generator, tools, the `@area/icons` package |
| [`packages/output`](packages/output/README.md) | A system written into a project's folder as code it owns; the `area` command, checks and the MCP server |
| `apps/desktop` | The app; `src/content` holds families, demos, tiles, documentation and status |
| `docs/` | The guides below; `docs/specs` one spec per family; `docs/research` evidence |
| `apps/docs` | Archived site, still the renderer for review pages and the capture script |

## Documentation

Start with the first three; the rest are references.

| Doc | Read it for |
|---|---|
| [Brief](docs/BRIEF.md) | The product scope (2026-11-23): Area as a layer beside every tool; the Sep 27 brief is in `docs/archive/` |
| [Principles](docs/PRINCIPLES.md) | What Area is, the principles every component reflects, the design language |
| [Governance](docs/GOVERNANCE.md) | How the library grows: new component vs variant vs setting, vocabulary, lifecycle, where each fact lives |
| [Architecture](docs/ARCHITECTURE.md) | How it is built in code, and the files a new component touches |
| [Building a component](docs/COMPONENT_ADAPTATION.md) | The evidence process: captures, spec, build, visual pass, review |
| [Design system](docs/DESIGN_SYSTEM.md) | The rules: tokens, color, state paint, elevation, strokes, size and shape, insets, API |
| [Theming](docs/THEMING.md) | Every setting, its values and scopes |
| [Contrast](docs/CONTRAST.md), [Motion](docs/MOTION.md) | Color, focus and accessibility constraints; durations, recipes, crispness |
| [Product UI](docs/PRODUCT_UI.md) | Rules for building a product with Area, as the app does |
| [Components](docs/COMPONENTS.md) | The library by group, look-alike boundaries, candidates |
| [Design references](docs/DESIGN_REFERENCES.md), [Baseline](docs/research/BASELINE.md) | Where to measure; shared cross-product values |
| [Specs](docs/specs/README.md) | One per family: evidence, decisions, feedback |
| [Writing](docs/WRITING.md) | How labels, buttons, errors and empty states read |
| [Development](docs/DEVELOPMENT.md) | Commands, checks, CI, verifying in the app |

Agents start from [AGENTS.md](AGENTS.md) and the skills in `.claude/skills/`. Completion is
owner-confirmed in [`component-status.mjs`](apps/desktop/src/content/component-status.mjs).
Session notes are in [the handoff](.Codex/HANDOFF.md); history is in Git.

## Status, issues and license

- **Before 1.0, anything may change between minor versions:** names, props, tokens and looks. Pin an exact version.
- **Bugs and ideas** go in [GitHub Issues](https://github.com/ethanwongwork/area/issues). Outside pull requests are not
  accepted yet ([Contributing](CONTRIBUTING.md)).
- **Security problems** are reported in private ([Security](SECURITY.md)).
- **License:** Area's own code is [MIT](LICENSE). The fonts, Area Serif among them, and other third-party work keep their
  own licenses ([Third-party notices](THIRD_PARTY_NOTICES.md)).
