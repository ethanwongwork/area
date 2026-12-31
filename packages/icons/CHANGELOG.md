# Changelog

`@area/icons` follows semantic versioning (README, "Versions, deprecation and credits"). The drawings' history before
versioning, review round by review round, is in `docs/specs/icons.md`.

## 0.2.0 (unreleased)

- **Thirteen icons renamed** to their family's word (owner, 2026-12-23). Each old name still draws the icon, marked `@deprecated`
  and `deprecated: { by, since }` in the metadata, until the next major; search finds the icon by either.

  | Was | Now |
  | --- | --- |
  | `file-user`, `folder-user`, `shield-user` | `file-person`, `folder-person`, `shield-person` |
  | `document-add`, `document-check`, `document-remove` | `file-add`, `file-check`, `file-remove` |
  | `bar-chart`, `pie-chart` | `chart-bar`, `chart-pie` |
  | `monitor-settings`, `monitor-off` | `desktop-settings`, `desktop-off` |
  | `phone-missed` | `call-missed` |
  | `unpin` | `pin-off` |
  | `moon-stars` | `moon-star` |

- `deprecated` names are in no category's `icons` list.
- **Redrawn:** file-diff, file-audio, folder-person, calendar-sync, folder-sync, cloud-sync, calendar-clock, chat-pen, form,
  desktop-settings, equal, townhouse and package-check, small defects only (`docs/specs/icons.md`, "Review of 2026-12-22").
- **Redrawn, frame corners only:** gas-can, gas-pump, layout-sparkle, meeting-display, microwave, midi, propane-tank, refrigerator, video-bar,
  washing-machine, desk, projector-screen and rename have corners of 1, and dialog's inner box 0.5 (`docs/specs/icons.md`, "Frame corners,
  2026-12-28").
- **Credits:** `THIRD_PARTY_NOTICES.md` names the 46 icons that follow another set's shapes; it gave only their count.

## 0.1.0

The first release.

- **1,064 icons**, each an outline and a filled component, all approved and in the main entry; `@area/icons/review`
  is empty. 101 are turns or mirrors of another drawing and 14 are second names for one. 33 categories.
- **One system** (`docs/research/icon-system-2026-12-03/SYSTEM.md`): one line, frame corners of 1 (0.5 on parts under
  3.5), a 2.5 centre-to-centre floor, three dot sizes, corner signs at one place and size. Every drawing was measured
  against it and redrawn where it differed, then checked by eye, outline and filled, in a final pass.
- **Filled variants are closed geometry:** every filled component and raw `-filled.svg` is one `<path>` with nonzero
  fill, built by stroke expansion and boolean operations, with no mask, clip path, stroke or id. The cut round a
  corner sign follows the sign's own shape at one even distance. A filled component carries one path per line width
  and follows the Type size's `--area-weight-icon`; a numeric `weight` draws one path.
- **Sizes:** the line grows with size^0.45 up to 24; larger sizes scale the 24px master. 26 icons have a 12px cut and
  12 a 10px cut for a mark's Compact slot; `cuts` in the metadata lists them.
- **Accessibility and direction:** decorative unless named (`title`, `aria-label`, `aria-labelledby`); 24 icons mirror
  in right-to-left text (`mirrored`, `rtl.css`). Every component forwards its ref to the `<svg>`.
- **Without Area's CSS** the outline's line falls back to `var(--area-weight-icon, 1.0625px)`.
- **Files:** raw SVGs at 12, 16, 20 and 24 with the shared stroke attributes on the root, no inline styles and no
  transforms; a 16px sprite; `icons.json`.
- **Metadata:** name, components, category, keyline, fill, status, batch, `redrawn`, `deprecated`, `derivedFrom` and
  `turn`, `aliasOf`, `rtl`, `cuts`, `source`, search `keywords` and other libraries' `names`; `categories`, `batches`.
- **Licence:** MIT for Area's drawings (`LICENSE`); `THIRD_PARTY_NOTICES.md` for the one borrowed drawing (the globe,
  in globe and globe-off).
- **Removed before release:** database-alert, -check, -dismiss, -flash, -settings, mail-alert and mail-add, which a
  plain database or mail icon covers.
- **Tools:** `npm run icons:audit` measures every source drawing against the construction rules, and the filled
  variants against their outlines. Build-only devDependency: `pathkit-wasm` 1.0.0 (Skia PathOps, BSD-3-Clause).
