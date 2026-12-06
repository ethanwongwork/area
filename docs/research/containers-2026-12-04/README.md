# Containers: the gallery's frames (2026-12-04)

The owner's Figma references (44 PNGs, `~/Downloads/containers/`, not committed) define how every element in the Library
is shown: one container for every kind, so a colour, an icon, a component, a photo and a project sit side by side as
peers. This page is the guideline for using them. The component is Design card (`look="frame"`, spec
`docs/specs/design-card.md`); the gallery is `apps/desktop/src/library/gallery.tsx`, its actions
`apps/desktop/src/library/frame-parts.tsx`.

## What the references show

| Reference | What it is | Built as |
|---|---|---|
| `container.png`, `container-19/20/21.png` | A square frame, no edge: controls, the design, the caption | Grid, Square frame, Container Plain |
| `container 1_1*.png` | A frame whose picture is 1:1, edged | Grid, 1:1 picture (`room`) |
| `container 16_9*.png` | A frame whose picture is 16:9, edged | Grid, 16:9 picture (`room`) |
| `container hug*.png` | A frame that hugs its content's shape (a tall image, a project mosaic) | Waterfall (`room` at the content's ratio) |
| `container (small for file explorer grid)*.png` | 120 wide: a square room, then name, metadata and badge stacked; Copy and More on hover; an edge on hover | Explorer (`room`, `caption="stack"`, `reveal`, ground plain) |
| `container-1…18.png` | Icon tiles at 64, 48, 32, edged or plain | Marks in small frames (`size="sm"`), the ground from Container |
| `dropdown*.png` | More: name and code point, the picture, then Copy code, Copy SVG, Documentation, Move to project, Rename | `FrameMore` |
| `containers 2/container glyph set.png`, `icon set.png`, `palette set.png` | A set: nine members in a 3 × 3 grid of light tiles filling a 5:4 room, ghost controls | `SetTiles` (a drawing's `set`) |
| `containers 2/container doc.png` | A document: its words from the top start at reading size, soft Copy and More over it | `.lib-framed__page` |
| `containers 2/container (small …)*.png` | The explorer's small container again, a project's collage one large over two | Explorer |

## Measured (2× PNGs, read by a decoder, halved)

- Edge: 1 of `#f0f0f0` on white. Area: Surface, `border-faint` on `bg-surface` (measured equal in the app).
- Corner: 15 to 16 on the outer edge. Area: the small control's corner plus the mat, 8 + 8 = 16, concentric with the controls.
- Mat: the controls, the picture and the title row sit 8 inside the edge and 8 from each other. Area: `--area-space-8` at every density (the frame recipe's mat is 7 at Compact).
- Controls: soft grey fill (`#f6f6f6`), 24 tall, an 8 corner, the dropdowns hugging their label and chevron, Copy and More square at the end, 4 apart. Area: Button `size="sm" variant="soft" tone="neutral"` (26 at type 13, its corner 8), a Menu behind each dropdown.
- Picture: the room between the rows, 8 in each side, its corner 7 to 8: the frame's corner less the mat (8).
- Foot: in the reference one text line with the name, muted metadata and a Badge. Owner, 2026-12-04: the title alone,
  regular weight, in a row of its own with horizontal padding. Area: a row of `control-sm`, the title inset as a small
  button's label (8 at type 13), so it stands under the first dropdown's label; no metadata or badge unless the element
  needs one (a flat colour's value).
- Small container: 120 wide, a 104 square room, the name, the metadata and the badge on three lines.
- More: about 160 wide, the name with the code point muted at the end, the picture about 120 tall, rows with a 16 icon.

## Rules

1. **One container for every kind.** Every element is a frame with the same rows, so the gallery reads as peers.
   What changes by kind is only what fills the room (below) and which dropdowns it offers.
2. **Rows.** Top: dropdowns at the start (a variant, a stage, a format, a weight; at most two), Copy and More at the end,
   on folders too. Ghost where the controls have a row of their own, soft (a fill to read on) where they lie over the
   design: on hover in a frame without a room, and in the explorer (owner, 2026-12-04, round 3). Foot: the title, in a row the controls' height. A fact only when the thing needs it (a colour's
   value). Nothing else lives on a frame; everything else is in More or on the page.
3. **The room.** A colour is a swatch; a picture covers the room; a set is a collage of three; a part (a component, a
   ramp, a sample) is placed at its true size, never enlarged; a mark at a whole multiple; a screen whole. A set (icons,
   glyphs, a palette) is its first nine members in a 3 × 3 grid of tiles, 4 apart; a typeface's glyphs are drawn in the
   face. A document is its own words at reading size from the room's top start, 8 in, cropped with a short fade.
4. **One grid.** A folder's view is one grid of one container: its folders, then every element, marks too. No groups by
   kind and no separate rows (owner, 2026-12-04).
5. **Shape.** Grid is even: a 5:4 picture under the controls by default (owner, round 3: the room 5:4 or 3:2), or a
   square frame, 1:1, 3:2 or 16:9 (the frame then hugs it). The grid runs the Canvas's full width, 12 from its edges. Waterfall
   gives each frame its content's own shape (hug), in balanced columns, like a pin board. Explorer is the small
   container, about 120 wide. Every box is sized in CSS before anything draws, so nothing moves as frames mount.
6. **Container.** Surface (the faint edge on the page; the default), Plain (no edge until hover), Well (a light grey,
   the tile's). It is one choice for the whole gallery, never per frame.
7. **Controls.** Always (the references) or On hover. On hover, a frame's own shape lets a picture or a colour run to the
   edge with its name over a fade; a 1:1, 16:9 or hug frame keeps its name under the picture.
8. **Copy.** The Copy button copies the element for a chat: its name and kind, where it is in the Library, its status,
   its files (the source, the spec, the usage), a link, and its code in a fence. A picture copies as the picture itself
   with the same text beside it.
9. **More.** A head first, with no rule under it: the name 12 from the top (a glyph's code point beside it, no other
   fact), the picture 12 under it and 12 over the first row. Then the rows in Finder's order, in groups: Open in new tab,
   Full view | Documentation, Rename…, Duplicate, Copy for chat, Copy code (Copy SVG for a mark, Copy CSS for tokens and
   type), Download for a picture | Move to ›, Add a copy to › | Remove (with Undo). A folder's: Open in new tab,
   Documentation when it carries a guideline, Copy for chat, then Remove for a folder you made.
10. **Open.** A click anywhere but a control opens the element's page, its full view (Preview, In context, Code, Full view).
   ⌘-click or a middle click opens a new tab.
11. **Content.** References holds the saved collections (the Pinterest board's sections in the app's data folder,
    `library.json`): a collection per section, each pin a photo. They join the Library when the imagery library is read.

12. **Overlay frames** (owner, round 4). What leaves its room's top end open (a document's ragged lines, a single mark in
    its margin, a type sample from the start) takes the controls' row into its room; its controls show on hover over it,
    soft. Everything that fills its room (a set, a picture, a colour, a component) keeps the row. The frame's box is the
    same either way (`--area-design-card-room-size`), so the grid stays even.
13. **Documents** are set in the mono face, the title in the regular weight, the lines muted, 8 in, faded at the foot.
14. **Folder covers** (owner, round 4: "only use the collage layout for images"). Pictures → a collage of three (one
    large beside two in a wide room, over two in a square-ish one). A set among what it holds → that set's tiles (Color:
    the scales; Type: a face's glyphs; Icons: the icon set). Colours or marks alone → their members as tiles. Anything
    else → its first member as its own frame draws it. Tiles and collage cells share one grid: 4 apart, each at the
    room's inner corner (8), the light tile grey (`#f8f8f8`, the well in dark).
15. **Room shape.** Automatic: a view of folders only gives them a 16:9 room (thumbnail covers); a view with elements
    5:4. A set's columns follow the room so each tile stays near the references' 5:4.

## Settings (the header's View menu)

Size (Small, Medium, Large), Container (Surface, Plain, Well), Shape in Grid (Automatic, the default; Square frame, 1:1,
5:4, 3:2, 16:9 picture),
Controls in Grid and Waterfall (Always, On hover). Group by kind went (one grid).

## Open

- Not owner-reviewed. The defaults: Surface, 5:4 picture, controls Always, ghost.
- Finder's Get Info, Compress, Make Alias, Quick Look, Share and Tags have no Library counterpart yet, so More leaves them out.
- Copy writes through `navigator.clipboard`, as Area's Copy button does: it works in the Electron app; the browser pane
  refuses it.
- Rename keeps a name of the owner's over the catalog's (`renamed` in the Library's store); the source file keeps its name.
- Sorting by name or date is not built: the order is the folder's.
- A few kinds are small at true size in a large frame (Print, Voice, Slide, Email): asked the owner how to show them.
- A collection's place in Home's Continue reads "Library" until the Library has been opened once (the collections load
  with the Library).
