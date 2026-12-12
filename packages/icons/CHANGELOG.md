# Changelog

`@area/icons` follows semantic versioning (README, "Versions, deprecation and credits"). The drawings' history before
versioning, review round by review round, is in `docs/specs/icons.md`.

## Unreleased

The icon audit of 2026-11-26 to 2026-11-29 (`docs/research/icon-audit-2026-11-26/`).

- **Audit tool:** `npm run icons:audit` measures every source drawing against the construction rules (grid, lattice,
  keylines, parts, curves, optics), and `npm run icons:audit -- --checks filled` measures the built filled variants
  against their outlines.
- **Drawings:** about 160 icons redrawn or cleaned from its findings. The 60 that were approved are back in the
  owner's review and stay in the main entry while it lasts (`redrawn: true` in the metadata; with their turns, 62).
- **New icons:** 182 drawings in batches 79–84 (203 icons with their turns and mirrors), in `@area/icons/review`.
- **Filled variants:** fixes from the filled audit (knockouts, halos and cuts that left their solid, line glyphs that
  did not thicken).
- **Filled variants are closed geometry** (`docs/research/icon-audit-2026-11-26/filled3/RULES.md`, rules 1, 4 and 5):
  every filled component and raw `-filled.svg` is one `<path>` with nonzero fill, built by stroke expansion and boolean
  operations (`scripts/filled-geometry.mjs`), with no mask, clip path, stroke or id. A filled component carries one path
  per line width (Area's line at 12, 16, 20, 24, and five more) and follows the Type size's `--area-weight-icon`
  through an opacity switch on the new `--area-type-step` token (a numeric `weight` draws one path). A corner mark's cut
  is the mark's own shape grown by one line and closed with a 1.5-line disc (`data-bite=""`: a disc, lens, lock,
  person, pen), or one circle round a line or many-pointed mark (`data-bite="bay"`: plus, check, ×, !, sparkle, star,
  cog, arrows); the convex hull and `data-bite-to` are retired, and a finishing pass
  removes what a cut leaves thinner than 0.9 of a line (and a tongue under 2 lines where a mark's cut meets the
  silhouette). Preview from the sources: `node packages/icons/scripts/filled-preview.mjs`. New devDependency: `pathkit-wasm` 1.0.0 (Skia PathOps,
  BSD-3-Clause), used only by the build.
- **Without Area's CSS** the outline's line falls back to the token's default, `var(--area-weight-icon, 1.125px)`:
  1.125px at 16. It was SVG's 1 unit.
- **Refs:** every component forwards its ref to the `<svg>` (`forwardRef`, React 18.3 and 19).
- **Raw SVGs and sprite:** the shared stroke attributes are on the root (on each `<symbol>` in the sprite), with no
  inline styles, no transforms (turns are baked into the paths), numbers to 4 decimals and `aria-hidden="true"`. The
  outline files draw the same pixels as before; the filled files are one path each (above).
- **Metadata:** `redrawn`, and a `deprecated: { by, since }` field for the deprecation policy (unused so far).

## 0.1.0 (unreleased)

The first versioned state, as built now:

- 1,020 icons, each an outline and a filled component: 812 in the main entry (750 approved, 62 approved and
  redrawn, in review) and 208 in `@area/icons/review` (203 from batches 79–84 and 5 earlier: bot-agents, file-lock,
  person-lock, sort-alpha, sort-numeric). 101 are turns or mirrors of another drawing, 14 aliases.
- MIT licence for Area's drawings (`LICENSE`).
- Size curve: the line grows with size^0.45 up to 24, larger sizes scale the 24px master.
- Size cuts (turns included): 17 icons have a 12px cut (`size={12}` is slot-aware, `--area-type-icon-xs-cut`) and 12
  a 10px cut for a mark's Compact slot (`size={10}`, `--_glyph-cut10`); `cuts` in the metadata lists them.
- Accessible name (`title`, `aria-label`, `aria-labelledby`) and right-to-left mirroring for 24 icons (`mirrored`,
  `rtl.css`).
- Metadata: name, components, category, keyline, fill, status, batch, `redrawn`, `derivedFrom` and `turn`, `aliasOf`,
  `rtl`, `cuts`, `source`, search `keywords` and other libraries' `names`; `categories` and `batches`.
- Raw SVGs at 12, 16, 20 and 24, a 16px sprite, `icons.json`; `THIRD_PARTY_NOTICES.md` for Fluent's globe (globe and
  globe-off).
