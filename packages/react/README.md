# @area/react

Area's React components: each family's parts, behaviour, keyboard and ARIA, and the `Theme` scope that sets the
system's settings on a subtree. It holds no CSS; the look comes from `@area/styles`.

## Install

Not on a registry yet, so it installs from packed files. In an Area checkout, with your project's folder in `APP`:

```sh
npm ci && npm run build
mkdir -p "$APP/vendor"
npm pack -w @area/tokens -w @area/styles -w @area/react --pack-destination "$APP/vendor"
```

Then in your project:

```sh
npm install ./vendor/area-tokens-0.0.0.tgz ./vendor/area-styles-0.0.0.tgz ./vendor/area-react-0.0.0.tgz react react-dom
```

All three go in one command: `@area/react` depends on the other two, and npm cannot find them anywhere else.

Peers: React and React DOM 18.3 or 19. The icons in the examples are `@area/icons`, a package of its own.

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

A form, whose Field names the control and announces its error:

```tsx
import { Button, Field, Input } from "@area/react";

<form onSubmit={save}>
  <Field label="Email" description="Used to sign in." error={problem} required>
    <Input type="email" name="email" autoComplete="email" />
  </Field>
  <Button type="submit">Save changes</Button>
</form>
```

A menu, which opens from the button it is given and handles the arrows, typing, Escape and focus:

```tsx
import { Button, Menu, MenuItem } from "@area/react";

<Menu trigger={<Button variant="soft">Actions</Button>}>
  <MenuItem onClick={rename}>Rename</MenuItem>
  <MenuItem tone="danger" onClick={remove}>Delete</MenuItem>
</Menu>
```

## Components

Each name links to its spec: its values, states, keyboard and what it does not do.

- **Actions and choices:** [Button](https://github.com/ethanwongwork/area/blob/main/docs/specs/button.md), [Button group](https://github.com/ethanwongwork/area/blob/main/docs/specs/button-group.md), [Split button](https://github.com/ethanwongwork/area/blob/main/docs/specs/split-button.md), [Toggle group](https://github.com/ethanwongwork/area/blob/main/docs/specs/toggle-group.md), [Toolbar](https://github.com/ethanwongwork/area/blob/main/docs/specs/toolbar.md), [Selection bar](https://github.com/ethanwongwork/area/blob/main/docs/specs/selection-bar.md), [Filter bar](https://github.com/ethanwongwork/area/blob/main/docs/specs/filter-bar.md), [Copy button](https://github.com/ethanwongwork/area/blob/main/docs/specs/copy-button.md), [Segmented](https://github.com/ethanwongwork/area/blob/main/docs/specs/segmented.md), [Checkbox](https://github.com/ethanwongwork/area/blob/main/docs/specs/checkbox.md), [Radio](https://github.com/ethanwongwork/area/blob/main/docs/specs/radio.md), [Switch](https://github.com/ethanwongwork/area/blob/main/docs/specs/switch.md), [Slider](https://github.com/ethanwongwork/area/blob/main/docs/specs/slider.md), [Chip](https://github.com/ethanwongwork/area/blob/main/docs/specs/chip.md), [Alignment picker](https://github.com/ethanwongwork/area/blob/main/docs/specs/alignment-picker.md), [Zoom control](https://github.com/ethanwongwork/area/blob/main/docs/specs/zoom-control.md), [Kbd](https://github.com/ethanwongwork/area/blob/main/docs/specs/kbd.md), [Link](https://github.com/ethanwongwork/area/blob/main/docs/specs/link.md).
- **Fields and text entry:** [Field](https://github.com/ethanwongwork/area/blob/main/docs/specs/field.md), [Setting row](https://github.com/ethanwongwork/area/blob/main/docs/specs/setting-row.md), [Input](https://github.com/ethanwongwork/area/blob/main/docs/specs/input.md), [Input group](https://github.com/ethanwongwork/area/blob/main/docs/specs/input-group.md), [Number field](https://github.com/ethanwongwork/area/blob/main/docs/specs/number-field.md), [Box field](https://github.com/ethanwongwork/area/blob/main/docs/specs/box-field.md), [Textarea](https://github.com/ethanwongwork/area/blob/main/docs/specs/textarea.md), [Select](https://github.com/ethanwongwork/area/blob/main/docs/specs/select.md), [Custom select](https://github.com/ethanwongwork/area/blob/main/docs/specs/custom-select.md), [Combobox](https://github.com/ethanwongwork/area/blob/main/docs/specs/combobox.md), [Tag picker](https://github.com/ethanwongwork/area/blob/main/docs/specs/tag-picker.md), [Date picker](https://github.com/ethanwongwork/area/blob/main/docs/specs/date-picker.md), [Date range picker](https://github.com/ethanwongwork/area/blob/main/docs/specs/date-range-picker.md), [Time field](https://github.com/ethanwongwork/area/blob/main/docs/specs/time-field.md), [Password field](https://github.com/ethanwongwork/area/blob/main/docs/specs/password-field.md), [OTP field](https://github.com/ethanwongwork/area/blob/main/docs/specs/otp-field.md), [Search field](https://github.com/ethanwongwork/area/blob/main/docs/specs/search-field.md), [Editable text](https://github.com/ethanwongwork/area/blob/main/docs/specs/editable-text.md), [Color field](https://github.com/ethanwongwork/area/blob/main/docs/specs/color-field.md).
- **Pickers, color and inspector parts:** [Color swatch](https://github.com/ethanwongwork/area/blob/main/docs/specs/color-swatch.md), [Color swatch picker](https://github.com/ethanwongwork/area/blob/main/docs/specs/color-swatch-picker.md), [Color picker](https://github.com/ethanwongwork/area/blob/main/docs/specs/color-picker.md), [Calendar](https://github.com/ethanwongwork/area/blob/main/docs/specs/calendar.md), [List box](https://github.com/ethanwongwork/area/blob/main/docs/specs/list-box.md), [Property list](https://github.com/ethanwongwork/area/blob/main/docs/specs/property-list.md), [Panel](https://github.com/ethanwongwork/area/blob/main/docs/specs/panel.md), [Splitter](https://github.com/ethanwongwork/area/blob/main/docs/specs/splitter.md), [Box model](https://github.com/ethanwongwork/area/blob/main/docs/specs/box-model.md), [Token row](https://github.com/ethanwongwork/area/blob/main/docs/specs/token-row.md), [Asset row](https://github.com/ethanwongwork/area/blob/main/docs/specs/asset-row.md), [File upload](https://github.com/ethanwongwork/area/blob/main/docs/specs/file-upload.md), [Scroll area](https://github.com/ethanwongwork/area/blob/main/docs/specs/scroll-area.md).
- **Navigation, menus and overlays:** [Nav](https://github.com/ethanwongwork/area/blob/main/docs/specs/nav.md), [Tabs](https://github.com/ethanwongwork/area/blob/main/docs/specs/tabs.md), [Breadcrumb](https://github.com/ethanwongwork/area/blob/main/docs/specs/breadcrumb.md), [Pagination](https://github.com/ethanwongwork/area/blob/main/docs/specs/pagination.md), [Stepper](https://github.com/ethanwongwork/area/blob/main/docs/specs/stepper.md), [Tree view](https://github.com/ethanwongwork/area/blob/main/docs/specs/tree-view.md), [Menu](https://github.com/ethanwongwork/area/blob/main/docs/specs/menu.md), [Context menu](https://github.com/ethanwongwork/area/blob/main/docs/specs/context-menu.md), [Command palette](https://github.com/ethanwongwork/area/blob/main/docs/specs/command-palette.md), [Popover](https://github.com/ethanwongwork/area/blob/main/docs/specs/popover.md), [Hover card](https://github.com/ethanwongwork/area/blob/main/docs/specs/hover-card.md), [Tooltip](https://github.com/ethanwongwork/area/blob/main/docs/specs/tooltip.md), [Toggletip](https://github.com/ethanwongwork/area/blob/main/docs/specs/toggletip.md), [Dialog](https://github.com/ethanwongwork/area/blob/main/docs/specs/dialog.md), [Confirm dialog](https://github.com/ethanwongwork/area/blob/main/docs/specs/confirm-dialog.md), [Drawer](https://github.com/ethanwongwork/area/blob/main/docs/specs/drawer.md).
- **Status, feedback and labels:** [Badge](https://github.com/ethanwongwork/area/blob/main/docs/specs/badge.md), [Badge group](https://github.com/ethanwongwork/area/blob/main/docs/specs/badge-group.md), [Count](https://github.com/ethanwongwork/area/blob/main/docs/specs/count.md), [Indicator](https://github.com/ethanwongwork/area/blob/main/docs/specs/indicator.md), [Avatar](https://github.com/ethanwongwork/area/blob/main/docs/specs/avatar.md), [Tag](https://github.com/ethanwongwork/area/blob/main/docs/specs/tag.md), [Alert](https://github.com/ethanwongwork/area/blob/main/docs/specs/alert.md), [Toast](https://github.com/ethanwongwork/area/blob/main/docs/specs/toast.md), [Progress](https://github.com/ethanwongwork/area/blob/main/docs/specs/progress.md), [Spinner](https://github.com/ethanwongwork/area/blob/main/docs/specs/spinner.md), [Skeleton](https://github.com/ethanwongwork/area/blob/main/docs/specs/skeleton.md), [Meter](https://github.com/ethanwongwork/area/blob/main/docs/specs/meter.md), [Empty state](https://github.com/ethanwongwork/area/blob/main/docs/specs/empty-state.md), [Separator](https://github.com/ethanwongwork/area/blob/main/docs/specs/separator.md), [Code](https://github.com/ethanwongwork/area/blob/main/docs/specs/code.md), [Code block](https://github.com/ethanwongwork/area/blob/main/docs/specs/code-block.md), [Shortcut list](https://github.com/ethanwongwork/area/blob/main/docs/specs/shortcut-list.md).
- **Surfaces, content, files, articles and media:** [Surface](https://github.com/ethanwongwork/area/blob/main/docs/specs/surface.md), [Stack](https://github.com/ethanwongwork/area/blob/main/docs/specs/stack.md), [Card](https://github.com/ethanwongwork/area/blob/main/docs/specs/card.md), [Table](https://github.com/ethanwongwork/area/blob/main/docs/specs/table.md), [Description list](https://github.com/ethanwongwork/area/blob/main/docs/specs/description-list.md), [Timeline](https://github.com/ethanwongwork/area/blob/main/docs/specs/timeline.md), [Board](https://github.com/ethanwongwork/area/blob/main/docs/specs/board.md), [Accordion](https://github.com/ethanwongwork/area/blob/main/docs/specs/accordion.md), [Design card](https://github.com/ethanwongwork/area/blob/main/docs/specs/design-card.md), [Asset card](https://github.com/ethanwongwork/area/blob/main/docs/specs/asset-card.md), [Folder](https://github.com/ethanwongwork/area/blob/main/docs/specs/folder.md), [File page](https://github.com/ethanwongwork/area/blob/main/docs/specs/file-page.md), [File image](https://github.com/ethanwongwork/area/blob/main/docs/specs/file-image.md), [File tile](https://github.com/ethanwongwork/area/blob/main/docs/specs/file-tile.md), [Video player](https://github.com/ethanwongwork/area/blob/main/docs/specs/video-player.md), [Figure](https://github.com/ethanwongwork/area/blob/main/docs/specs/figure.md), [Inline list](https://github.com/ethanwongwork/area/blob/main/docs/specs/inline-list.md), [Abbreviation](https://github.com/ethanwongwork/area/blob/main/docs/specs/abbreviation.md), [Hatnote](https://github.com/ethanwongwork/area/blob/main/docs/specs/hatnote.md), [Link groups](https://github.com/ethanwongwork/area/blob/main/docs/specs/link-groups.md), [Reference list](https://github.com/ethanwongwork/area/blob/main/docs/specs/reference-list.md), [Table of contents](https://github.com/ethanwongwork/area/blob/main/docs/specs/table-of-contents.md), [Titlebar](https://github.com/ethanwongwork/area/blob/main/docs/specs/titlebar.md), [Page header](https://github.com/ethanwongwork/area/blob/main/docs/specs/page-header.md), [Section heading](https://github.com/ethanwongwork/area/blob/main/docs/specs/section-heading.md), [Mention](https://github.com/ethanwongwork/area/blob/main/docs/specs/mention.md), [Chart](https://github.com/ethanwongwork/area/blob/main/docs/specs/chart.md).
- **Conversation and agent chat:** [Message](https://github.com/ethanwongwork/area/blob/main/docs/specs/message.md), [Composer](https://github.com/ethanwongwork/area/blob/main/docs/specs/composer.md), [Composer menu](https://github.com/ethanwongwork/area/blob/main/docs/specs/composer-menu.md), [Attachment](https://github.com/ethanwongwork/area/blob/main/docs/specs/attachment.md), [Queue](https://github.com/ethanwongwork/area/blob/main/docs/specs/queue.md), [Prompt suggestions](https://github.com/ethanwongwork/area/blob/main/docs/specs/prompt-suggestions.md), [Model picker](https://github.com/ethanwongwork/area/blob/main/docs/specs/model-picker.md), [Scroll to latest](https://github.com/ethanwongwork/area/blob/main/docs/specs/scroll-to-latest.md), [Citation](https://github.com/ethanwongwork/area/blob/main/docs/specs/citation.md), [Timestamp](https://github.com/ethanwongwork/area/blob/main/docs/specs/timestamp.md), [Step](https://github.com/ethanwongwork/area/blob/main/docs/specs/step.md), [Edit summary](https://github.com/ethanwongwork/area/blob/main/docs/specs/edit-summary.md), [Approval](https://github.com/ethanwongwork/area/blob/main/docs/specs/approval.md), [Plan](https://github.com/ethanwongwork/area/blob/main/docs/specs/plan.md), [Turn notice](https://github.com/ethanwongwork/area/blob/main/docs/specs/turn-notice.md).

## Browsers

Supported browsers: Chrome and Edge 125, Safari 18 and Firefox 146 and later (the same list is in `browserslist`). Why each, and how older browsers degrade: [Browser support](https://github.com/ethanwongwork/area/blob/main/docs/ARCHITECTURE.md#browser-support).

## Docs

[Theming](https://github.com/ethanwongwork/area/blob/main/docs/THEMING.md) (every setting), [Architecture](https://github.com/ethanwongwork/area/blob/main/docs/ARCHITECTURE.md) (how the packages fit),
and one spec per family in [docs/specs](https://github.com/ethanwongwork/area/blob/main/docs/specs/README.md).

## License

MIT (`LICENSE`). Adapted code is listed in `THIRD_PARTY_NOTICES.md`.
