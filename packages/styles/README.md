# @area/styles

Area's component CSS, framework-free: one stylesheet with the tokens, every setting, the reset, base styles, every
component and print rules, in cascade layers so your own CSS wins without `!important`. Also the components'
manifest (variants, parts, states) as data.

## Install

Not on a registry yet, so it installs from packed files. In an Area checkout, with your project's folder in `APP`:

```sh
npm ci && npm run build
mkdir -p "$APP/vendor"
npm pack -w @area/styles --pack-destination "$APP/vendor"
```

Then in your project:

```sh
npm install ./vendor/area-styles-0.0.0.tgz
```

## Use

```html
<link rel="stylesheet" href="/node_modules/@area/styles/dist/area.css">
<body data-area-theme="system" data-area-accent="teal">
  <button class="area-button area-button--soft" type="button">Save changes</button>
```

- Import `@area/styles/area.css` (readable) or `@area/styles/area.min.css` from a bundler. The Geist fonts ship beside
  it (`dist/fonts`) and are named relative to the stylesheet; esbuild needs a loader for `.woff2`, Vite and webpack
  handle it.
- Settings are `data-area-*` attributes on any element, inherited by everything inside it. `data-area-theme` is
  `light`, `dark` or `system`, which follows the device's `prefers-color-scheme` with no script.
- Layer order: `area.reset, area.tokens, area.axes, area.base, area.components, area.utilities, area.print,
  area.overrides`. Unlayered CSS beats all of them.
- On paper, everything prints light, black on white, without shadows or floating parts.

## Browsers

Supported browsers: Chrome and Edge 125, Safari 18 and Firefox 146 and later (the same list is in `browserslist`). Why each, and how older browsers degrade: [Browser support](https://github.com/ethanwongwork/area/blob/main/docs/ARCHITECTURE.md#browser-support).

## Docs

[Theming](https://github.com/ethanwongwork/area/blob/main/docs/THEMING.md), [Design system](https://github.com/ethanwongwork/area/blob/main/docs/DESIGN_SYSTEM.md) (the rules) and
[Architecture](https://github.com/ethanwongwork/area/blob/main/docs/ARCHITECTURE.md) (the files and layers).

## License

MIT (`LICENSE`), except the Geist fonts in `dist/fonts/geist`, which keep their own license, the SIL Open Font License 1.1 (`LICENSE.txt` beside them). Adapted code is listed in `THIRD_PARTY_NOTICES.md`.
