# Containers, 2026-12-05

The owner's new design for every Library container (`~/Downloads/containers 3`, 28 PNGs at 2×): a big frame (300 × 300)
per kind, a thumbnail cover frame (300 × 215), a small file-explorer frame (120 × 178) per kind and an extra-small tile
(48 × 48). Asked: "redesign these exactly as they appear and use the exact content that is in them, or use real images
and colors from area's set and the pinterest board."

## Where it is built

| Part | File |
|---|---|
| Header frame (`caption="head"`), boxed stack, room, placement margin, `--area-design-card-tools-fill`, `--area-design-card-margin` | `packages/react/src/components/DesignCard.tsx`, `packages/styles/src/components/design-card.css`, `docs/specs/design-card.md` (2026-12-05) |
| What each kind puts in a room (`roomOf`), the collage, the small room (`MiniRoom`), the extra-small tile (`XsTile`), folders | `apps/desktop/src/library/gallery.tsx`, `apps/desktop/src/styles/library-gallery.css` |
| Extra small size, Automatic shape (square frame; a folders-only view the cover frame, room 282 × 169) | `apps/desktop/src/library/store.ts`, `header.tsx` |
| The references' content | `apps/desktop/src/library/catalog-examples.ts` (`ex.c.*`), drawings in `element-kit.tsx` (hex colour, hex palette, notes, wordmark) and `library/area-drawings.tsx` (icon set by names at 16, a component by demo with props) |
| Area Serif in the app's typeface library (today's build, OFL) | `apps/desktop/assets/fonts/area-serif/`, `content/typefaces/catalogue.mjs`, regenerated `generated/*.json`, `styles/typefaces.css` |

## Measured (1×)

See the spec's 2026-12-05 entry for the frames. Rooms:

- Set: 3 × 3 tiles 4 apart on the frame (no room grey), tile `#f8f8f8` corner 8; glyph 24 black (cap 17), icon 16 `#242424`.
  The small room shows the 3 × 3's top-left 2 × 2 (& a / F 5).
- Collage: five cells (palette) one 2 × 2, one tall, three under; four (project) one across the top two rows, three under.
  Small: one 2 × 2, two under.
- Colour paints the room; a picture covers it; a page is mono 12 on 16, 8 in, heading `#4c4c4c`, body `#868686`, no fade,
  bullets 4 in with words 14 in; the small page is a document icon at 48.
- A part (the wordmark, a component) at true size in the room's middle; the small room is the big room scaled whole
  (0.39 at 110). A component stands on a card: white, `#eeeeee` edge, corner 16, 12 in, room width less 16.
- A screen whole, 8 in. The cover covers the big room; in the small room it is whole at 282:169, centred.
- Extra small: 48, white, `#f0f0f0` edge, corner 12, 8 apart; paint fills, pictures cover, icon 16, glyph 24.

## Content

| Reference | Here |
|---|---|
| Component: Density bar slider | Slider `SliderEndLabelsBar` with `label="Density"` on its card |
| Colour | `#5C97B9` |
| Doc | the 0.83 changelog, as written |
| Glyph set | Area Serif, & a K F 5 m ! { g |
| Icon set | Area's signature, move, gamepad, leaf, car, wallet, usb, save, megaphone (the reference's train has no Area icon: car) |
| Illustration | not on the board: stand-in, board picture 26 |
| Image | board 107 (the hand) |
| Misc | "area™" in Area Serif 600, `#003e8f`, 189.5 wide |
| Palette | `#5C97B9 #E3DFDE #F54C48 #59B7F6 #AFECB7` |
| Project | board 10, 184, 47, 97 |
| UI | the reference is another product's page: Area's Workspace screen |
| Thumbnail cover | not on the board: stand-in, board picture 575 |

## Left different, on purpose or by the system

- Copy (Title, Metadata, Badge, Button) is placeholder: each frame shows its own name, fact and status; In progress is the
  info (blue) Badge, In system the success (green) one. A dropdown shows only where the kind has a choice (variant,
  colour format, stage, weight); the references draw one on every frame.
- The copy icon is Area's Copy; the document icon at 48 is Area's 48 cut (with lines).
- The slider's fill follows the system's Selection setting (neutral by default, the reference's is the accent's light
  fill) and its step marks are the current bar's dots.
- The small palette reference shows blue, dark blue, beige; the rule shows the palette's first three.
- The small doc and cover references draw their Copy and More plates in the room's own grey; the rule's `#e8e8e8` is kept.
