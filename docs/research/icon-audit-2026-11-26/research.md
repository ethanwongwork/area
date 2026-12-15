# Icon consistency and optical balance: rules, maths and measurable checks

Research for the icon audit, 2026-11-26. Scope: how professional icon sets are made consistent and optically
balanced, turned into checks an automated audit can compute from SVG path data or a raster. Area's own rules are
in `.claude/skills/area-icon-construction/references/construction-system.md` (CS below),
`references/owner-preferences.md` (OP) and `docs/specs/icons.md`; this file does not restate them except to mark
which checks already exist. Library numbers are converted to a 16px canvas linearly unless stated. Values
measured in this pass from published SVG sources are marked *measured*.

Contents: A. Cursor's process · B. Numeric rules across libraries · C. The mathematics · D. Proposed checks ·
E. Sources.

---

## A. Cursor's icons: process and rules (minoradventures.co, read in full)

The article was fetched and read in full on 2026-11-26. Everything below is a summary of its content; numbers are
the article's.

### A.1 Scope and the starting point

- About one year of work; 600+ icons, two sizes × two styles; every exploration and final drawn by hand.
- The old set was VS Code's Codicons plus inconsistent custom additions. The author's audit found 468 icons where
  the docs claimed 498, and some codepoints pointed at nothing (an inventory check, not a drawing check).
- Explorations ran to tens or hundreds of attempts per concept (156 hamburgers is the quoted example).
- 155+ recurring elements, objects or visual properties were tracked across the set; 1,274 search tags.

### A.2 Sizes, weight and the optical-size idea

| Size | Grid | Stroke | Use range | Detail |
|---|---|---|---|---|
| 16 | 16px | **1.25px** | about 12–20px | simplified; prefers empty space over detail |
| 24 | 24px | **1.5px** | 22px and up | more detail where room allows |

- Weight was chosen against the brand typeface at 16px: 1px read too thin beside text, 1.5px too heavy, 1.25px
  matched the text stem.
- Scaling one drawing fails: 1.25 at 16 becomes 2.5 at 32, too heavy. Two masters parallel a typeface's Text
  and Display cuts. (Implied size curve: stroke ∝ size^0.45, since ln(1.5/1.25)/ln(24/16) = 0.45. Area uses
  exactly this exponent, CS "Sizes".)
- **No pixel snapping**: 1.25 cannot snap, and the icons render at 12, 14, 16 and 20, so no single grid applies.
  The author relies on high-density displays and treats icons as symbols, like type glyphs or logos.

### A.3 Styles

- Outline is built from strokes. Filled is solid shapes with interior details cut out of the fill.
- Only icons the product needs get a filled version.

### A.4 Optical shapes (keylines)

- Four base shapes: square, circle, horizontal, vertical, each sized so icons on different shapes look equally
  large; the circle is drawn slightly larger than the square. (The article gives no dimensions; the repo records
  Cursor's circle : square as 14 : 13 from the owner's keyline diagram, CS "Keylines".)
- Diagonal icons fit badly; the author takes the closest shape (usually the circle) and adjusts by eye.

### A.5 Construction

- Start from horizontal, vertical and 45° lines; other angles only when the concept needs them.
- Round the corners so the shape follows the concept. Organic objects (cloud, fire) are built from straight
  segments with rounded joins, not from circles. Freeform or circle-based curves are "extremely rare".
- Round caps on every stroke. The intended feel: technical, stripped down, diagrams with a friendly finish.
- **Close shapes** where an open version was possible (overlaps, style choices): it reads better small.
- **Slashes cut flat** through the icon, with no shadow behind them.
- **Extend lines** where possible, as monospace type fills its width (a tendency, not a rule).
- **Keep natural proportions** (a pencil tall and narrow, a banknote wide); stretching to fill a box gives a toy
  look.
- **Direction**: the pointer runs bottom-left to top-right; diagonal arrows, flying objects and stacked
  compositions follow it, the smaller object top-right. Slashes run top-left to bottom-right, against it.
- **Corner rounding** calibrated between too sharp and too soft.
- **Shared parts are identical**: folders, files, flasks, flags, eyes, arrows, notches, badges are the same drawing
  in every icon.
- A sharp-detail exploration (big curves round, caps and small details sharp) was rejected: indistinguishable at
  normal distance, solved nothing.

### A.6 Optical adjustments

- **Optical breaks**: where two or more lines meet, the junction clogs and looks darker; a small notch opens it,
  like the opened crotch of a typeface's A.
- **Stroke thinning**: where many lines converge, some are thinned locally.
- **Dots, three roles, three sizes**: a dot ending a line, a "more" dot, a standalone dot; the set tracks which size
  each uses.
- **Cuts between overlapping shapes**: minimum **3 grid units**; at **2.5 or less** shapes touch and merge
  (examples: a plus on a folder, two stacked squares). *Ambiguity:* the article does not say whether a unit is a
  pixel or a sub-unit, nor whether the distance is ink-to-ink or centre-line-to-centre-line. A 3px ink gap at 16px
  would be very loose; the repo reads it as centre-line distance (3 between centre-lines = 1.75 ink at 1.25px,
  1.4 × the stroke), which fits the drawings. The audit should treat it as "≥ 1.4 w of ink, < 1.0 w merges".
- **Precision**: compared versions differ by as little as 0.25px; iteration continued until it felt right even
  where the difference is barely measurable at 12–16.

### A.7 Consistency as infrastructure (the Figma files)

1. **Explorations**: private; one section and row per concept.
2. **Overviews**: the set's audit file, by category: optical shapes (which icon uses which keyline), cuts and gaps,
   modifiers (+ − × badges sized and placed identically), hinting (one-line reductions handled the same way),
   solid styles (each filled method consistent), dots and notches (sizes and depths), perspective and diagonals
   (shared angles), recurring objects. Plus groups (animals, arrows, charts, devices, folders, files, locks,
   sparkles, letters A–Z…).
3. **Icons**: final components with two properties, Filled (true / false) and Size (16 / 24).
- The Overviews prototype is checked on a phone, the only place it shows at true size without zoom.

Every Overviews category is an audit dimension: keyline class, gap scale, modifier identity, reduction rules,
filled method, dot and notch sizes, angle set, part identity. Section D turns each into a computation.

### A.8 Delivery and tooling (process, not geometry)

- Flatten to single paths before export (the font compiler cannot take booleans or live strokes).
- One command registers new SVGs and codepoints, compiles four fonts (16/24 × outline/filled), merges styles,
  fixes font metadata, regenerates the companion site's data, checks docs for stale icon counts, commits and
  pushes.
- Migration keeps old codepoints so the product swaps fonts with no code change; four states per old icon (to be
  processed, processed, removed, coupled); the dashboard warns on missing SVGs and duplicate codepoints.
- Companion site: search by tags as well as names; a concepts page maps each product concept to exactly one icon.

### A.9 Principles

Icons should not draw attention; cohesion comes from one construction logic, one stroke voice, four optical
shapes and many small optical corrections; the author holds that the last mile is judgement, not writable rules.
That last point bounds this audit: checks can find outliers and rule breaks, and the owner judges them.

---

## B. Numeric rules across libraries

Normalised to a 16px canvas; *w* = stroke. "Measured" = read from the library's own published SVGs in this pass
(circle and square primitives), ink = centre-line ± w/2.

| Set | Grid | Stroke (at 16) | Padding / live area | Keylines | Corner radius | Min gap | Angles | Terminals |
|---|---|---|---|---|---|---|---|---|
| **Cursor** | 16 and 24 masters | 1.25 (1.5 at 24) | not published | 4 shapes; circle 14 : square 13 (repo record) | "just enough round", no number | cut ≥ 3 units; ≤ 2.5 merges | 0/45/90 first | round |
| **Area** | 16, cuts at 12 | 1.125 rendered (1.25 authored) | centre-lines 1.5–14.5 | square 13, circle ⌀14, horiz 14 × 11, vert 11 × 14 (ink) | 1.5 (frames ≥ 9 × 7), 1 (5–8, bars) | 1.125 (= w), standard 1.75–2 | 0/45/90 + declared | round |
| **Lucide** | 24 | 1.33 (2 at 24) | ≥ 0.67 (1 at 24) | measured: circle ink 14.67, square ink 13.33 (ratio 1.10) | 1.33 for shapes ≥ 5.3, 0.67 below; 1.61 (1+√2 at 24) where diagonals meet at 90°; sharp where > 2 lines meet | 1.33 between elements; a ⌀2 (24) circle must fit inside shapes | pixel-aligned where possible | round caps and joins |
| **Tabler** | 24 | 1.33 | ≥ 0.67 | measured: circle ink 13.33 = square ink 13.33 (ratio 1.00) | 1.33 | 1.33 | not published | round; dot = zero-length line |
| **Feather** | 24 | 1.33 | not published | not published | not published | not published | not published | round |
| **Phosphor** (regular) | 256 units | 1.0 (16/256); thin 0.5, light 0.75, bold 1.5 | square ink 2px in, circle 1.5px in | measured: circle ⌀12 centre-line (ink 12.5), square 11 (ink 11.5), ratio 1.087; Android rules 28 : 25 = 1.12 | 0.5 on the square primitive | not published | not published | round |
| **Heroicons** (outline) | 24 | 1.0 (1.5 at 24); solids at 20 and 16 | not published | circle ink 13 (check-circle) | 1.5 centre-line (2.25 at 24) on stop | not published | not published | round |
| **Iconoir** | 24 | 1.0 | ≈ 1.0 (circle) | measured: circle ink 14.33, square ink 13 (1.10) | 0.4 | not published | not published | round |
| **Material (M2 system)** | 24 (dense 20) | 1.33 (2dp) | 2dp → live 20 (83%); dense live 16 in 20 | square 18, circle ⌀20, portrait 16 × 20, landscape 20 × 16 (ink, at 24); ratio 1.11 | 2dp exterior on silhouettes; interior square; strokes ≤ 2dp unrounded | not published | orthogonal + 45° keylines | **square** |
| **Material Symbols** | variable | wght 100–700 (400), GRAD −50…200 (fine weight, no size change), opsz 20–48 (stroke tracks size) | inherits | inherits | ROND axis 0–100 | — | — | — |
| **IBM Carbon** | 32 master, scaled linearly | 1 at 16, 1.5 at 24, 2 at 32 | 2 at 32 (live 28, 87.5%); 1 at 16 | not found in text | 2 at 32 | not found | pixel grid | not found |
| **Fluent System** | 16/20/24/28/32/48 cuts | 1.0 at 16 and 20, 1.5 at 24 (repo measured) | circle ink 1–15 (1px) | measured: circle ink 14, square ink 12 (1.167) | square: outer 2.5, inner 1.5 (concentric, inner = outer − w) | not published | not published | filled outlines (caps baked) |
| **GitLab** | 16 (12 for status) | 1.5 | 1 (live 14) | squares fill the live area; circles, rectangles may overshoot into padding | inside / centre: 1 / 0.25, 2 / 1.25 (default), 3 / 2.25 | ≥ 1px, preferred 2px; remove counters < 1px | **15° increments** | round default; square caps to show clipping |
| **Volue Wave** | 24 | 1.33 | ≈ 0.67 soft | 4 shapes, guidance | 1.33, larger in multiples | 1.33 break where elements overlap | 0, then 45° | round |
| **Streamline** | 12 primary (+24 sub-units) | — | 1 in 12 | circle a little larger than square; horizontal = circle's width, a bit shorter than the square; vertical = circle's height, a bit narrower | — | widen gaps between combined signs | — | — |
| **SF Symbols** | text-relative | 9 weights matched to the system font's | per-variant margins (template v3+), negative side margins for badges | 3 scales defined from cap height; centred on cap height | — | — | — | outline has no solid areas |

**What the table says, in numbers:**

- **Stroke at 16** clusters at 1.0 (Phosphor, Heroicons, Iconoir, Fluent, Carbon) and 1.33 (Lucide, Tabler,
  Feather, Material). Area (1.125) and Cursor (1.25) sit between, tied to their typeface's stem.
- **Stroke across sizes**: linear in Lucide, Phosphor, Carbon (exponent 1); Fluent 1 → 1 → 1.5 over 16–20–24;
  Cursor and Area size^0.45; Material Symbols via opsz.
- **Circle : square (ink width)**: Tabler 1.00, Cursor 1.077, Area 1.082, Phosphor 1.087, Lucide 1.10, Iconoir
  1.10, Material 1.11, Phosphor Android 1.12, Fluent primitives 1.167. Equal width would be 1.00; equal area
  ≈ 1.11–1.13 (section C.1). Practice sits 60–90% of the way from equal width to equal area.
- **Radius / stroke** (centre-line r ÷ w): Phosphor 0.5, Iconoir 0.4, Lucide and Tabler 1.0 (0.5 for small parts),
  Carbon 1.0, Heroicons 1.5, Area 1.33 (frames) and 0.89 (mid frames), Fluent 2.0 (cl) on the square primitive.
- **Gap / stroke**: Lucide, Tabler, Volue 1.0 w; GitLab 0.67 w minimum, 1.33 w preferred; Cursor ≈ 1.4 w (if
  read as centre-line distance); Area 1.0 w floor, 1.56–1.78 w standard.
- **Padding**: 1px at 16 in most (Fluent, GitLab, Carbon, Lucide's 0.67); Material and Phosphor 1.5–2px.

---

## C. The mathematics

Notation: the icon is a set of centre-line paths *P* with stroke *w*; *I(x, y)* ∈ [0, 1] is its rasterised alpha
at a supersampling factor *k* (the repo renders at 64px, *k* = 4); *A* = Σ I / k² is ink area in px².

### C.1 Apparent size, and the circle–square relation

- **Apparent size** S = √(area of the convex hull of ink). Hull from the raster's ink pixels (monotone chain) or
  analytically from the stroked outline. (Repo: `--audit`, `measure.mjs`.) Bjango argues for hull area and
  ignoring holes and concavities; it fails for thin-spoked stars, so report the hull fill ratio with it.
- **Shape factor** F = hull area / ink-box area: ≈ π/4 = 0.785 round, ≈ 1 square, ≈ 0.5 triangle or diamond.
- **Equal-area circle** for a square of side s: d = s·√(4/π) = 1.1284 s (Bjango's 112.84%).
  For a rounded square of ink side W with outer radius R (R = r_cl + w/2):
  hull = W² − (4 − π)R², so d_eq = √(4(W² − (4 − π)R²)/π).
- **Where sets sit** (*measured* from primitives; "position" = (d/W − 1)/(d_eq/W − 1), 0 = equal width, 1 = equal
  area):

  | Set | d / W | circle hull ÷ square hull | position |
  |---|---|---|---|
  | Tabler | 1.000 | 0.80 | 0.00 |
  | Cursor (14 : 13, R ≈ 2 assumed) | 1.077 | 0.93 | 0.66 |
  | Area (ring r 6, square 2.5–13.5 r 1.5) | 1.082 | 0.94 | 0.72 |
  | Phosphor | 1.087 | 0.93 | 0.70 |
  | Lucide | 1.100 | 0.97 | 0.85 |
  | Iconoir | 1.103 | 0.96 | 0.81 |
  | Material | 1.111 | 0.98 | 0.91 |
  | Fluent primitives | 1.167 | 1.11 | 1.56 |

  Consensus: a circle gets 93–98% of the square's hull area. For Area, equal area would be a ring ⌀13.51
  (r ≈ 6.19); the set uses 13.125. This is a target band for class medians, not for single icons.
- **Triangles**: an equilateral triangle of side a has area (√3/4)a² = 0.433 a²; equal area with a square of side
  s needs a = 1.52 s, which never fits, so triangles always read small and sets grow them to the circle keyline
  (Area's warning, play) and accept the shortfall. Class medians must be computed per shape class.
- **Perceived size is sub-linear in area** (Stevens' power law for area, exponent about 0.7–0.8), so a 10% hull
  difference reads as about 7–8%. A tolerance written on S = √hull (10% in S = 21% in area) is coarser than it
  looks. The repo's 7–8% S tolerance corresponds to about 15% hull area.

### C.2 Optical centre

Three centres, each from the raster or the outline:

- **Box centre** B = midpoint of the ink box.
- **Ink centroid** G_ink = (Σ x·I, Σ y·I) / Σ I. For an outline icon this is the centroid of the strokes, not the
  silhouette: a ring's is its centre; a stroked triangle's is near its perimeter's centroid.
- **Silhouette (hull) centroid** G_hull: centroid of the filled convex hull (polygon centroid:
  C_x = (1/6A) Σ (x_i + x_{i+1})(x_i y_{i+1} − x_{i+1} y_i), same for y).
- **Perceptual centre** (proposed): G_blur = ink centroid of I ∗ Gaussian(σ = 1px at 16). Blurring is the test
  Lucide and Streamline prescribe ("blur the set"); the centroid of the blurred image gives the same number as
  G_ink for any symmetric blur, so the blur matters only for a peak or mass map (C.6), not the centroid itself.
  Use G_ink and G_hull.
- **Offset** Δ = G − (8, 8). Bjango shows centroid alignment beats box alignment for a play triangle. For a
  right-pointing triangle of width t, the centroid is t/3 from the flat side, so centroid-centring puts the box
  centre t/6 toward the tip: about 1.9px for a 11.5-wide play. Designers usually split the difference (move
  about half of it), so a triangle check should flag |Δ_hull| > t/6 and |Δ_box| > t/6 both, i.e. "neither box- nor
  centroid-centred".
- **Heavy base**: Area lifts heavy-based shapes about 0.25 (bell, i). With mass m_top, m_bottom, a vertical
  centroid below 8 by more than 0.25 + an allowance flags an icon that sits low.

### C.3 Grey value and density

- **Mass** A (ink area, px²); **density** D = A / hull (repo has both); **grey value at viewing size**: mean of
  I over the 16 × 16 box = A / 256.
- **Uniformity in a strip** (what the eye compares across a row): for a class, the coefficient of variation of A
  and of D. The repo's cohesion table gives Area mass CV 27.6%, density spread 22.4%, both at the libraries'
  level.
- **Local density / dark spots**: max of I ∗ G_σ over the icon divided by the same value for a lone straight
  stroke. For a straight stroke of width w and σ = w, the blurred peak is p₀ = erf(w / (2√2σ)) = erf(0.354) =
  0.383. Analytic ratios (union of half-planes, caps ignored):
  - straight stroke 1.00; L corner ≈ 1.0–1.15 (round join);
  - **T junction** (stem ending on the centre-line of a bar): (1.5 p₀ − 0.5 p₀²)/p₀ = **1.31**;
  - **X crossing**: (2 p₀ − p₀²)/p₀ = **1.62**;
  - a ⌀2 dot at w = 1.125: ≈ 1.5–1.7; a solid block: up to 1/p₀ = 2.6.
  This is Cursor's "junctions look darker" as a number: a peak ≥ 1.3 is a T or worse, ≥ 1.6 an X or a solid.

### C.4 Stroke weight perception

- A stroked arc of centre-line radius r ≥ w/2 has ink area exactly θ·r·w per angle θ: ink per unit length is
  constant, so weight changes on curves are perceptual (inner counter closing), not geometric.
- **Inner-edge cusp**: if r < w/2 the inner offset degenerates and the corner fills solid; at w = 1.125 that is
  r < 0.5625. Between w/2 and w the inner edge radius (r − w/2) is under half a line and the corner reads heavy.
  Rule: corner fillets r_cl ≥ w (1.125) read as round; 0.5625 ≤ r < 1.125 read as softened corners; below that
  they are invisible and should be r = 0 (sharp) or a join.
- **Horizontal vs vertical**: in type, horizontals look heavier than verticals of the same weight
  (horizontal–vertical illusion), so type thins horizontals about 5–15%. Monoline icon sets do not compensate.
  Not a check; a known residual effect, worth a per-icon descriptor (share of ink in horizontal runs) if the
  owner reports a row of bar icons reading heavy.
- **Diagonals at 1×** cover more pixels partially; the sharpness of a 45° line is best when x − y or x + y is a
  whole number (CS: share of solid pixels 0.66 → 0.82).

### C.5 Pixel fit at 1× for w = 1.125 and 1.25

For an axis-aligned stroke centred on c, row coverages are c_i = |[c − w/2, c + w/2] ∩ [i, i + 1]|.
Crispness K = Σ c_i² / Σ c_i (1 = every ink pixel solid). Solid share = Σ_{c_i ≥ 0.85} c_i / Σ c_i.

| w | centre on x.5 | K | solid share | centre on whole | K | solid share |
|---|---|---|---|---|---|---|
| 1.0 | 1 | 1.00 | 1.00 | 0.5, 0.5 | 0.50 | 0 |
| **1.125** | 0.0625, 1, 0.0625 | **0.90** | 0.89 | 0.5625 × 2 | **0.56** | 0 |
| **1.25** | 0.125, 1, 0.125 | **0.83** | 0.80 | 0.625 × 2 | **0.63** | 0 |
| 1.5 | 0.25, 1, 0.25 | 0.75 | 0.67 | 0.75 × 2 | 0.75 | 0 |

- At 1.125 and 1.25 the x.5 placement is 1.4–1.6 × crisper than whole-pixel. At 1.5 the two are equal, which is
  why 1.5 sets snap to whole or half freely.
- At 2× (w = 2.25 or 2.5 device px) neither placement is solid-edged; the best is the edge landing on a device
  pixel at one side: centre on x.0 at 2× = whole device pixel gives 0.125/1/1/0.125 for 2.25.
- Per icon, K is the ink-weighted mean over axis-aligned runs (repo: `frames.py` scores runs; CS records solid
  share). Circles cannot be fully crisp; their extremes on x.5 give the best top and bottom.

### C.6 Corner-radius harmony

- **Ladder clustering**: collect every corner fillet radius r (arc of < 3 units between two straight runs, plus
  rect rx) on the centre-line. Cluster in 1-D (sorted gaps > 0.15 split clusters, or k-means with k from the
  ladder). Expected ladder for Area: {0.5, 1, 1.5} for corners, plus shape-owned curves. A radius within 0.25 of a
  ladder value but not equal (|r − L| ∈ (0.01, 0.25]) is a near miss. (Repo: `radii.py` lists radius against
  frame size.)
- **Radius by frame size**: rule r = f(min(W, H)) (Area: 1.5 for ≥ 9 × 7, 1 for 5–8). Check each closed frame.
- **Concentric nesting**: where a shape sits inside another with centre-line offset d at a corner (both axes), the
  corners are concentric when r_in = r_out − d. Error e = |r_in − max(0, r_out − d)|. Fluent's square primitive:
  outer 2.5, inner 1.5, w 1: e = 0. A nested shape with r_in = r_out (a common copy-paste) has its arc centre
  offset (d, d) from the outer one, so the gap along the 45° diagonal is d√2: 41% wider at the corner than on the
  sides. In general, measured along the corner's bisector, g₄₅ = d√2 + (√2 − 1)(r_in − r_out) (centre-line
  values; with r_in = r_out − d this gives exactly d, with r_in = r_out it gives d√2, with a sharp inner corner
  under a large r_out it can fall below d). Report e and the corner-to-side ratio g₄₅ / d; target 1.0 ± 0.15.
- **Stacked copies** (multiples, offset along the diagonal): back copy same radius as front (CS); check equality.

### C.7 Continuity: G1 and G2

- **G1 error at a node** (tangent break): θ = angle between the incoming tangent (end of segment *i*) and the
  outgoing tangent (start of *i + 1*). Tangents of a cubic at its ends are P1 − P0 and P3 − P2 (fall back to the
  next control point if coincident); of an arc, perpendicular to the radius. Classify: θ < 0.5° smooth;
  0.5°–25° **kink** (an accidental near-tangent join, visible as a bump); > 25° a corner, which then falls under
  the corner rules (acute < 60°, rounded join). Repo: `geometry-audit.mjs` kinks.
- **G2 (curvature) jump**: curvature of a cubic at its start κ(0) = (2/3)|(P1 − P0) × (P2 − P1)| / |P1 − P0|³, at its
  end symmetric; arc κ = 1/r; line 0. Report Δκ at G1 nodes. A line meeting an r arc has Δκ = 1/r: every
  rounded-rect corner is G1-only, which is fine at 16px (no library uses G2 corners in UI icons). Flag only
  *curve–curve* joins with κ ratio > 3 (a flat curve meeting a tight one reads as a dent) and line–curve joins
  where the curve's curvature first rises then falls (a hand-drawn bump: sign change of dκ/dt within 0.2 of the
  join).
- **Curvature comb test** for freeform cubics: sample κ(t) at 64 points; flag inflections (sign changes of the
  cross product B′ × B″) that are not intended, and local curvature maxima within a segment that are not at its
  ends (bumps). Lucide: align cubic control points to avoid bumps.

### C.8 Arcs, Béziers and circularity

- **Kappa**: a circular arc of angle θ as one cubic has handle length h = (4/3)·tan(θ/4)·r; θ = 90° gives
  h = 0.5523 r (κ = 0.55228). Max radial error +0.027% r (*computed*); κ = 0.551915 halves it to ±0.020% r.
  Fluent's circle paths use κ exactly (handle 3.866 on r 7).
- **Arc-fit error** for a cubic meant to be circular (endpoint tangents symmetric about the chord's perpendicular
  bisector, both handles roughly equal): fit a circle to 32 samples (Kåsa least squares, or exact through the ends
  and the midpoint) and report max |dist − r| / r and in px. Expected ≤ 0.03% r for a kappa quarter; flag
  > 0.5% r or > 0.02px as "an approximate circle" (a bulge or flat that shows at 4× and makes shared parts differ).
  For SVG `A` commands the error is zero by construction, but check the radius solve: an arc whose radius is under
  half its chord is enlarged by the renderer (OP, 2026-10-07: the heart) — compare the stated r with
  max(r, chord/2).
- **Handle symmetry** for a symmetric arc: |h₀ − h₁| / max(h₀, h₁) ≤ 2%; and both handles along the tangent of
  the circle (angle to the radius 90° ± 0.5°).
- **Superellipse corners** (|x/a|ⁿ + |y/b|ⁿ = 1, n ≈ 4–5 for "continuous" corners): below about 32px the difference
  from a circular fillet is under a quarter pixel; not worth a rule at 16. If the set ever adopts them, the check
  is the same Kåsa fit against the superellipse instead of a circle.

### C.9 Vertex economy (path hygiene)

A node is redundant if removing it leaves the rendered outline within ε = 0.01px. Testable cases:

1. **Zero-length segment**: |P_end − P_start| < 1e-3 (and, for cubics, all controls coincident).
2. **Collinear lines**: consecutive L segments with |d₁ × d₂| / (|d₁||d₂|) < 1e-3 and d₁·d₂ > 0: merge.
3. **Degenerate cubic**: controls within ε of the chord → should be an L.
4. **Split curve**: two consecutive cubics with a G1 join that one cubic fits within ε (fit by least squares
   with the outer tangents fixed): merge.
5. **Split arc**: two consecutive `A` with the same centre and radius and the same sweep: merge.
6. **Missing extrema**: a cubic whose x′(t) or y′(t) has a root in (0.02, 0.98) is a curve whose horizontal or
   vertical extreme is not a node (type practice; makes the 0.5px grid check impossible on it). Report, since
   icon fillets and diagonal curves legitimately have none.
7. **Overlapping duplicates**: two strokes sharing a segment (repo: `dups.mjs`).
8. **Node count** per icon, relative to its class: robust z of log(nodes) (C.11) flags over-built drawings.
9. Handles that overshoot: a cubic whose control polygon self-intersects or whose handles cross (|P1 − P0| + |P3 −
   P2| > 1.5 × chord) produces loops or bumps.

### C.10 Symmetry, gaps, rhythm and proportions

- **Mirror symmetry error**: reflect the ink raster about the vertical axis x = a (a found by minimising the error
  over a ∈ [7, 9], step 0.125), E = Σ|I − I_mirror| / (2 Σ I) (0 = perfect, 1 = disjoint). Icons with E < 0.03 are
  symmetric; 0.03 ≤ E < 0.10 are *near-symmetric*, the suspicious band (an accidental 0.25 offset at 16px gives
  E ≈ 0.04–0.08). Same about the horizontal axis and the diagonals (for 45° compositions). Vector version: for each
  node, the distance to the nearest mirrored node; max > 0.05 in a near-symmetric icon pinpoints the defect.
- **Stroke gap**: for distinct elements a, b (and subpaths of one path), ink gap g = min distance between
  centre-lines − w. Compute on the flattened centre-lines (sample spacing ≤ 0.05) with a segment–segment distance;
  caps are accounted for automatically because caps are round (distance from an end point). Repo: the lint's gap
  scale.
- **Parallel-stroke rhythm**: group segments by direction (|Δangle| < 0.5°) and overlap of their projections
  (≥ 50% of the shorter); within a group sort by perpendicular offset and take pitches p_j. Rhythm error
  R = (max p − min p); flag R > 0.25 unless declared. Set-wide, histogram all pitches: they should fall on the
  gap scale's centre-line values (2.25 tight, 3 standard, ≥ 3.625 open for Area).
- **Counter balance**: for enclosed counters c_1..c_n (areas from the raster's background components not
  connected to the border), ratio min/max; flag < 0.15 where both are > 0 (CS "Balance", currently manual).
- **Aspect ratio vs concept** (Cursor: tall things stay tall): ink w/h compared with the consensus of other
  libraries for the same concept, log-ratio |ln(r_area/r_consensus)| > ln(1.2) flags a stretched or squashed
  object.
- **Minimum stroke run**: an open path whose centre-line length L < w reads as a dot, and L < 2w as a blob; flag
  unless it is a declared dot.

### C.11 Statistical outliers

- Class = keyline × fill kind (repo) and, for size, shape class (round / square / triangle / composition).
- Robust z = 0.6745 (x − median) / MAD, MAD = median |x − median|; flag |z| > 3.5 (Iglewicz and Hoaglin's rule),
  report 2.5–3.5 as "watch". Use log for mass and node count (skewed). With MAD = 0 (many identical values,
  e.g. stroke width), fall back to exact-match checks.
- Report each outlier with the measure, its class median, and its nearest library consensus, so the owner can
  tell "wrong" from "different by nature" (CS "Optical size pass": narrow, pointed, open-line and slash icons are
  outliers by nature).

---

## D. Proposed audit checks

Scope: **I** per icon, **F** per family (icons sharing a base or part), **S** whole-set statistical. Status:
**exists** = the repo computes and enforces or reports it now (where); **partial** = measured but no threshold, or
only some cases; **new**. Thresholds marked *proposed* need calibration on the set before they fail anything.

| # | Check | Measures | Formula | Threshold (source) | Scope | Status |
|---|---|---|---|---|---|---|
| 1 | Source hygiene | viewBox, absolute commands, stroke attrs, currentColor, round caps/joins, paths only | attribute tests | exact (CS, Pilot record) | I | **exists** (generate.mjs) |
| 2 | Half-pixel grid | axis edges, circle extremes on 0.5 grid | v mod 0.5 | 0 (CS "Pixel grid") | I | **exists** |
| 3 | Angle set | segment angles 0/45/90 | atan2 | ≤ 0.01° off; declared exceptions (CS) | I | **exists**; set-wide angle census exists (`angles.py`) |
| 4 | Diagonal lattice | 45° lines on pixel corners/centres | x ∓ y ∈ ℤ | exact (CS) | I | **exists** (lint + geometry-audit for free icons) |
| 5 | Acute joins | straight-to-straight join angle | angle between segments | ≥ 60° unless `data-acute` (CS) | I | **exists** |
| 6 | Drawing area | centre-lines inside 1.5–14.5 | sampled bounds | (CS) | I | **exists** |
| 7 | Keyline fit and reach | ink box vs keyline; long side not > 1.5 under | box | +0.25 over fails; 1.5 under reported (CS) | I | **exists** |
| 8 | Gap scale | ink gap between elements and subpaths | C.10 | tight / standard / open steps (CS) | I | **exists** (lint; subgaps in geometry-audit) |
| 9 | Counter floor | enclosed counters | C.10 | ≥ 1.5 (CS) | I | **exists** |
| 10 | Filled gaps at 1.5 | gaps on the heavier filled line | gap at w = 1.5 | ≥ 1 (CS) | I | **exists** |
| 11 | Dot roles | dot radii | r ∈ {1, 0.75, 0.5625} | exact (CS) | I | **exists** |
| 12 | Shared slash, aliases | slash path, alias identity | string equality | exact (CS) | F | **exists** |
| 13 | Kinks (G1) | tangent break at nodes | C.7 θ | 0.5°–25° fails (CS, OP 2026-10-07) | I | **exists** (geometry-audit) |
| 14 | Slivers and islands (filled) | thin fill between cut-outs | `slivers.mjs` | ≈ 1.1 (CS) | I | **exists** |
| 15 | Duplicate strokes | segments drawn twice | `dups.mjs` | 0 (OP 2026-10-10) | I | **exists** |
| 16 | Apparent size vs class | √hull | C.1 | ±8% of class median (spec, optical size pass) | S | **exists** (`--audit`), percent not robust z |
| 17 | Density vs class | A / hull | C.3 | class median ±20% (cohesion rule 1) | S | **exists** (`--audit`, measure.mjs) |
| 18 | Consensus size / density / mass | vs other libraries' same concept | `compare.py` | 7% / 20% / 25% (CS "Cohesion") | S | **exists** |
| 19 | Solid ink and largest blob | ink thicker than 1.6 w; largest island | measure.mjs | solids only as recorded roles (CS) | I/S | **exists** (measured; the rule is reviewed by hand) |
| 20 | Size-curve stability | density vs class across 16–48 | `sizes.py` | (CS "Measure at every size") | S | **exists** |
| 21 | 1× crispness | K and solid share on axis runs | C.5 | long runs on x.5 (OP 2026-10-14) | I | **exists** (`frames.py`); no set statistic |
| 22 | Radius vs frame size | fillet r vs min(W, H) | C.6 | 1.5 for ≥ 9 × 7, 1 for 5–8 (CS) | I/S | **partial** (`radii.py` lists, no fail) |
| 23 | **Radius ladder near-miss** | radii within 0.25 of a ladder step but not on it | C.6 | 0.01 < \|r − L\| ≤ 0.25 *proposed* | S | **new** |
| 24 | **Concentric nesting** | inner vs outer corner radius in nested shapes | e = \|r_in − max(0, r_out − d)\| | e ≤ 0.1, corner/side gap 1.0 ± 0.15 *proposed* (Fluent primitive shows e = 0; GitLab's inside/centre radius pairs follow r − w) | I | **new** |
| 25 | **Inner-edge cusp** | fillet r_cl vs w | r < w/2 cusps; w/2 ≤ r < w soft | flag r ∈ (0, 0.5625) always; (0.5625, 1.125) report *proposed* (C.4) | I | **new** (acute check covers straight joins only) |
| 26 | **Optical centre** | Δ of G_ink and G_hull from (8, 8) | C.2 | \|Δ_hull\| ≤ 0.35 and \|Δ_ink\| ≤ 0.5 unless declared; triangles: neither box- nor centroid-centred flags *proposed* (Bjango; CS allows 0.25 optical offsets) | I, then S by robust z | **partial** (measure.mjs reports cx, cy; no check) |
| 27 | **Junction darkness** | peak of blurred ink ÷ straight-stroke peak | C.3 (σ = w) | ≥ 1.31 report (a T); ≥ 1.62 flag unless a declared solid or crossing (Cursor's optical breaks; ratios computed) | I | **new** |
| 28 | **Curvature jump (G2)** at curve–curve joins, and in-segment bumps | Δκ, κ(t) maxima, unintended inflections | C.7 | κ ratio > 3; interior κ maximum or inflection not at a node *proposed* (Lucide: no bumps) | I | **new** |
| 29 | **Arc circularity** | cubics meant as circular arcs | Kåsa fit, max \|d − r\|/r | > 0.5% r or > 0.02px *proposed* (kappa error 0.027%) | I | **new** |
| 30 | **Handle symmetry** | symmetric-arc cubics | \|h₀ − h₁\| / max | > 2% *proposed* | I | **new** |
| 31 | **Arc radius solve** | SVG A whose r < chord/2 | compare r with chord/2 | any (OP 2026-10-07: the heart) | I | **new** as a lint (was a lesson) |
| 32 | **Redundant nodes** | zero-length, collinear, degenerate cubic, mergeable curves/arcs | C.9 1–5 | ε 0.01px (Lucide: no extra control points; Adobe: minimise anchors) | I | **new** |
| 33 | **Missing extrema** | interior x′ or y′ roots in cubics | C.9 6 | report only | I | **new** |
| 34 | **Node economy** | node count vs class | robust z of log(nodes) | \|z\| > 3.5 | S | **new** |
| 35 | **Mirror symmetry** | E about best vertical/horizontal/diagonal axis | C.10 | 0.03 ≤ E < 0.10 = near-symmetric, flag *proposed* | I | **new** |
| 36 | **Parallel rhythm** | pitch spread within a group of parallel strokes; set pitch histogram | C.10 | R > 0.25 unless `data-gap` declared *proposed* | I/S | **new** (equal spacing is a rule; `data-gap="aligned"` is manual) |
| 37 | **Counter balance** | min/max counter area | C.10 | < 0.15 *proposed* (CS "Balance") | I | **new** (manual now) |
| 38 | **Aspect vs concept** | ink w/h vs library consensus | \|ln(r/r_c)\| | > ln 1.2 *proposed* (Cursor: natural proportions) | S | **new** (compare.py has size, density, mass, not aspect) |
| 39 | **Minimum stroke run** | open path length vs w | L | L < 2w unless a dot *proposed* | I | **new** |
| 40 | **Keyline class medians** | circle-class vs square-class median hull | C.1 | circle/square hull ratio in 0.93–0.98 (measured across Lucide, Phosphor, Iconoir, Material, Cursor) | S | **new** (spec checks medians agree, not the band) |
| 41 | **Part identity by parameter** | rings, arrowheads, marks, dots, folds: cluster their parameters set-wide | 1-D clusters of r, head leg, mark length | values within 0.25 of a canonical part but not equal *proposed* (Cursor: identical recurring elements; CS mark sizes 11/4/9/3.5/5, heads 5/3/2.5/2) | F/S | **partial** (dots and slash linted; marks, heads, rings not) |
| 42 | **Modifier placement** | +, −, ×, ✓ badge size and offset within a family | compare position/size with family's | exact within a family (Cursor's modifiers category; CS placement) | F | **new** as a computed check (rule exists) |
| 43 | **Mass uniformity in strips** | CV of mass and density per family / nav group | CV | family CV above the set's class CV flags *proposed* | F | **new** (strip.mjs is visual) |
| 44 | **Robust outliers on every measure** | any S measure above | robust z | \|z\| > 3.5 flag, 2.5–3.5 watch (Iglewicz–Hoaglin) | S | **new** method (current audit uses % of median) |

### Notes for implementation

- Compute vector checks (13, 23–25, 28–33, 35 vector form, 36, 39, 41–42) on the centre-line geometry the lint
  already parses (`generate.mjs` samples arcs exactly; `reradius.py` parses paths). Raster checks (26–27, 35, 37,
  40, 43) reuse `measure.mjs`'s 64px alpha.
- Run each check on the outline at 1.125 and on the filled variant where relevant (27 and 37 change most when
  filled).
- Every new check starts as a report; it fails the build only after the owner reviews its first output, as with
  the optical size pass (many outliers are right by nature).

---

## E. Sources

Primary:
- Cursor's icons (read in full): https://www.minoradventures.co/blog/the-making-of-cursors-icons
- Lucide icon design guide: https://lucide.dev/guide/design/icon-design-guide
- Tabler icon design guide: https://docs.tabler.io/icons/design-guide
- Material Design v1 icons (system and product keylines): https://m1.material.io/style/icons.html
- Material system icons (M2): https://m2.material.io/design/iconography/system-icons.html
- Material Symbols guide (axes): https://developers.google.com/fonts/docs/material_symbols
- Apple HIG, SF Symbols (via the apple-hig-mcp mirror of the HIG text):
  https://developer.apple.com/design/human-interface-guidelines/sf-symbols,
  https://unpkg.com/apple-hig-mcp@1.1.3/content/sf-symbols.md
- Apple, custom symbol images: https://developer.apple.com/documentation/uikit/creating-custom-symbol-images-for-your-app
- IBM / Carbon icon usage and contribution: https://www.ibm.com/design/language/iconography/ui-icons/usage,
  https://v10.carbondesignsystem.com/guidelines/icons/contribute
- Fluent 2 iconography: https://fluent2.microsoft.design/iconography; Fluent System Icons repo:
  https://github.com/microsoft/fluentui-system-icons
- Windows app icon design (48 grid, exterior 2 / interior 1 radius):
  https://learn.microsoft.com/en-us/windows/apps/design/iconography/app-icon-design
- GitLab iconography: https://design.gitlab.com/product-foundations/iconography; "Hey icons, lighten up":
  https://about.gitlab.com/blog/hey-icons-lighten-up/
- Volue Wave icon guidelines: https://wave.volue.com/tokens/icon-design-guidelines.md
- Streamline, grids and key shapes: https://blog.streamlinehq.com/grids-and-keyshapes
- Adobe, how to design effective icons part 2:
  https://adobe.design/stories/leading-design/how-to-design-effective-icons-part-2
- Bjango, formulas for optical adjustments: https://bjango.com/articles/opticaladjustments/
- Published SVGs measured: Phosphor core raw (https://github.com/phosphor-icons/core), Lucide
  (https://github.com/lucide-icons/lucide), Tabler (https://github.com/tabler/tabler-icons), Heroicons
  (https://github.com/tailwindlabs/heroicons), Iconoir (https://github.com/iconoir-icons/iconoir), Fluent 16
  regular (circle, square).
- Feather README: https://github.com/feathericons/feather

Secondary / maths:
- Readme, odd vs even stroke and pixel grids: https://readme.com/resources/?p=3000
- iconbuddy, why your icons look off: https://iconic.iconbuddy.com/p/week-01-why-your-icons-look-off
- Kappa for circular arcs: 4/3·tan(θ/4) (standard result; errors computed in this pass).
- Robust outliers: Iglewicz, B. and Hoaglin, D. (1993), *How to Detect and Handle Outliers*, ASQC (modified
  z-score 0.6745 (x − median)/MAD, cut-off 3.5).
- Stevens' power law for perceived area (exponent about 0.7–0.8): Stevens, S. S. (1957), "On the psychophysical
  law", *Psychological Review* 64.
- Kåsa circle fit: Kåsa, I. (1976), "A circle fitting procedure and its error analysis", *IEEE Trans. Instrum.
  Meas.* 25.

### Could not read

- Material 3 "Designing icons" (m3.material.io), Apple's HIG page, IBM's ui-icons/design page and Carbon's
  current design page render client-side; WebFetch returned only titles. Material numbers come from the M1 spec;
  Apple's from the HIG text mirror; Carbon's from IBM's usage table as quoted in search results (32 / 2 / 28 / 2;
  16 → 1px) and the v10 contribution page.
- Helena Zhang's "7 Principles of Icon Design" (uxdesign.cc, Medium) returned 403; Phosphor's 28 : 25 keyline
  ratio is taken from the repo's 2026-10-31 cohesion research, which quoted it. Bumble's optical-alignment article
  (Medium) also returned 403.
- No primary icon-grid essay by Rasmus Andersson was found.
- Fluent's own construction guidance (grid, padding, radius) is not published as text; Fluent numbers are measured
  from its SVGs.
