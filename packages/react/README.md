# @area/react

Area's React components: each family's parts, behaviour, keyboard and ARIA, and the `Theme` scope that sets the
system's settings on a subtree. It holds no CSS; the look comes from `@area/styles`.

## Install

Not on a registry yet. In this repository it is a workspace: `npm ci && npm run build`. Elsewhere, run `npm pack` in each Area package you use and install the tarballs.

Peers: React and React DOM 18.3 or 19.

## Use

```tsx
import "@area/styles/area.css";
import { Button, Theme } from "@area/react";

<Theme value={{ theme: "system", accent: "teal" }}><Button variant="soft">Save changes</Button></Theme>
```

- `Theme` writes every setting as a `data-area-*` attribute on its `div`; omitted settings inherit from the nearest
  Theme. `theme` is `"light"`, `"dark"` or `"system"` (follows the device, in CSS alone). `useTheme()` reads
  the effective settings. A `value` written inline is fine: the scope changes only when a setting does.
- Server rendering: every component renders to a string with no DOM. Modules that need the client start with
  `"use client"`, so they can be imported from a server component.
- `@area/react/variants` has the typed variant helpers; `@area/react/theme` is `Theme` alone.

## Browsers

Supported browsers: Chrome and Edge 125, Safari 18 and Firefox 146 and later (the same list is in `browserslist`). Why each, and how older browsers degrade: [Browser support](../../docs/ARCHITECTURE.md#browser-support).

## Docs

[Theming](../../docs/THEMING.md) (every setting), [Architecture](../../docs/ARCHITECTURE.md) (how the packages fit),
and one spec per family in [docs/specs](../../docs/specs/README.md).
