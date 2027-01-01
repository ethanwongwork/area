# @area/tokens

Area's design tokens: the palette, every setting (theme, grey, accent, type size, density, corners, strokes, depth,
motion…) as CSS custom properties selected by `data-area-*` attributes, the derivations between them, the contrast
checks, and a small configuration API for code.

## Install

Not on a registry yet, so it installs from packed files. In an Area checkout, with your project's folder in `APP`:

```sh
npm ci && npm run build
mkdir -p "$APP/vendor"
npm pack -w @area/tokens --pack-destination "$APP/vendor"
```

Then in your project:

```sh
npm install ./vendor/area-tokens-0.0.0.tgz
```

## Use

```ts
import { DEFAULT_AXES, mergeAxes, themeAttributes } from "@area/tokens/config";
const selection = mergeAxes(DEFAULT_AXES, { theme: "system", density: "28" }); // throws on an unknown setting or value
const attributes = themeAttributes(selection); // { "data-area-theme": "system", … }
```

- The CSS: `@area/tokens/css/properties.css`, `tokens.css` and `axes.css`, in that order (`@area/styles` includes
  all three). Every color is a `light-dark()` pair; `color-scheme` picks the side.
- `@area/tokens/tokens.json` has every token and setting as data; `@area/tokens/brand` and `@area/tokens/colours`
  work out a brand's or exact page colors' declarations.

## Browsers

Supported browsers: Chrome and Edge 125, Safari 18 and Firefox 146 and later (the same list is in `browserslist`). Why each, and how older browsers degrade: [Browser support](https://github.com/ethanwongwork/area/blob/main/docs/ARCHITECTURE.md#browser-support).

## Docs

[Theming](https://github.com/ethanwongwork/area/blob/main/docs/THEMING.md) (every setting and value), [Contrast](https://github.com/ethanwongwork/area/blob/main/docs/CONTRAST.md) and
[Architecture](https://github.com/ethanwongwork/area/blob/main/docs/ARCHITECTURE.md#tokens-packagestokens).

## License

MIT (`LICENSE`).
