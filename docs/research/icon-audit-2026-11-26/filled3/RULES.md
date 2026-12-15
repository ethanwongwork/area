# Filled icons: the rules (2026-11-30)

Written by the conductor from the round-3 research (`research/measurements.json`, `summary.json`, `bite-excess.json`,
`production.md`, `research/sheets/`): 498 filled files from nine open-source sets (Fluent 16 and 20, Phosphor, Material
Symbols, Heroicons, Tabler, Iconoir, Bootstrap, Ionicons, Carbon) and 88 of Area's, measured from rasters at 384 px.

L is the line: 1.25 in a source, the size curve's line in a built file (1.125 at 16).

## What the sets agree on (measured)

- No set uses a mask. A filled icon is closed geometry: one compound path in every Fluent and Material file.
- One separation value, equal to the outline stroke: gap ÷ stroke medians 0.96–1.00 in seven of nine sets.
- Details inside a body are knocked out at exactly one stroke, round-ended inside the body.
- A separation follows a shape at a constant distance (the mark's own outline or a disc). No set cuts round a convex
  hull. Area's hull bite removed a median 5.7 square units more body than a cut that follows the mark (cart-add 23% of
  its body, database-check 16%).
- A mark that fits inside its container goes inside as a knockout; one that cannot stays ink with a one-stroke gap round
  its own shape.
- A slash is ink with one gap on one side; the body keeps 85–91% of its ink. Area's already measures the same.
- Stems, legs, handles and shafts stay ink lines joined to the body. Icons with no body keep their drawing, heavier by
  one factor across the set.
- Silhouettes do not change between outline and filled.

## Rules

1. **Closed geometry.** A built filled file is one `<path>` with nonzero fill: no mask, no clip path, no stroke.
2. **One gap.** Every white separation between two ink parts is L, constant along the whole facing edge: mark and body,
   slash and body, layer and layer, part and body. No wedges, no point contacts.
3. **Knockouts are one line.** A detail inside a body is its centre-line at L with round ends. Where it reaches the
   silhouette it runs out straight and ends square.
4. **A mark on a body.** Inside the container when the outline has it inside: a knockout (rule 3). At the corner or
   over the edge the mark stays ink exactly as drawn (a line mark at the filled weight, a closed mark filled), and the
   body loses one of two cuts, never a hull (amended 2026-11-30):
   - **Own-shape cut** (`data-bite=""`), for a mark whose ink is one simple closed silhouette or a ring with a handle
     (a disc or clock, a lens, a lock, a person, a pen or pencil, a shield, a cloud, a bell and the like): the mark's
     own ink grown by L, closed with a disc of radius 1.5 L, so the cut's edge has one radius: every concave turn (a
     lens and its handle) is a 1.5 L fillet.
   - **Circular bay** (`data-bite="bay"`), for a line mark or a many-pointed mark (plus, minus, check, ×, ! with its
     dot, ?, sparkle, star, cog, sync or refresh arrows, arrows, bolt, dots, heart): ONE circle, centred on the centre
     of the mark's ink box (a single closed mark, a star: on its own centre), radius the farthest point of the mark's
     ink from that centre plus L. Nothing else is cut; where the bay meets the body's silhouette the corner falls as it
     falls (no fillet).
   The same mark takes the same cut in every family. Body ink either cut leaves under 0.9 L goes by rule 5.
5. **Nothing thin.** No ink narrower than 0.9 L and no white narrower than L, except a designed gap or knockout. What a
   cut leaves thinner than that is removed with the cut (the cut widens to take it), or the part is redrawn for the
   filled variant.
6. **Slash.** Ink at the filled weight, round caps, joined to the body on its lower-left side; one gap of L on the
   upper-right side, straight out through the silhouette. Both pieces of the body stay; the body keeps at least 80% of
   its ink. If a piece would be thinner than rule 5 allows, the filled drawing is adjusted, never left as a scrap.
7. **A crossing part keeps one color** along its length: wholly inside as a knockout with at least L of body round it,
   or ink outside with one gap. Recorded exception: notebook's rings (owner, 2026-10-08), until the owner says otherwise.
8. **Layers.** The front fills. A layer behind is cut by the front's silhouette plus L; it fills when at least 2 L of it
   shows, and stays a line when it shows only as an echo (copy, bookmarks, cards).
9. **No body, no new shapes.** The same drawing at the filled weight.
10. **Frames** fill when the inside is the object's own surface (screen, photo, page, tray, lens). Recorded open bands
    stay (calendar header).
11. **The outline does not move.** Filled work changes filled-only roles and filled-only shapes; an outline changes only
    when the owner asked.

Open for the owner: notebook's rings (rule 7), the calendar header's band, 1.6 L of white (rule 10).
