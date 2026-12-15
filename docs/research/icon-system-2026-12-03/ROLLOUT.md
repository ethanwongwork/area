# Rolling the outline system into the sources

The owner approved the rollout on the recommended picks (2026-12-03): corners 1 and 0.5, the 2.5 floor, the new dots,
marks on the corner, straight first with named exceptions, less detail, family batches shown before and after. Filled
icons are not the subject yet, but every source still has to build a sound filled file.

## State when you start

- `packages/icons/sources/<name>.svg` already has the mechanical pass: frame corners 1.5 → 1, closed small parts
  (short side under 3.5) 1 → 0.5, detail dots r 0.5625 → 0.75. Round forms (stadiums, circles) were left alone.
- `docs/research/icon-system-2026-12-03/before/<name>.svg` is every source as it was before the rollout. Never edit it.
- `docs/research/icon-system-2026-12-03/trial/system/<name>.svg` holds 115 icons already redrawn under the system as
  plain outline drawings (no filled roles). Where your icon, or your family's base, has a trial drawing, that drawing is
  the outline to port, except the ones listed under "Keep today's drawing".
- `SYSTEM.md` in that folder is the system. Read it whole. Amendments since it was written are below and win.

## Amendments to SYSTEM.md

1. **Small-part radius.** r 0.5 applies to closed parts whose short side is under 3.5 (not 5). Parts 3.5 and over take
   r 1. A piece of a larger frame (an open path) takes the frame's radius.
2. **Named curve exceptions.** These keep their curves and today's drawing (with the mechanical pass only), because
   the straight construction lost the object: flame, sparkle and every sparkle part, wand's star, rocket, key, moon,
   library. Hearts, leaves, clouds' tops, bulbs, bells' domes are round forms and may use arcs.
3. **A container stays whole when something passes through its foot.** cloud-download, cloud-upload and their like
   keep the family's cloud; only the stretch of foot within 2.5 of the arrow's centre-line is cut.
4. **Keyline of a pointed shape** is measured at the sharp point before rounding (an r 1 tip on the lattice loses 0.41).
5. **Tips.** Arrowheads, chevrons and check elbows keep a plain round join (no fillet). The r 1 join rule is for
   corners of shapes.
6. **Marks in a ring:** + and − arms 5, × 4 × 4, ✓ the ring's 2 / 4 check. **Marks on a container's corner:** + and −
   arms 4, × 3 × 3, ✓ 4.5 × 3 with its vertex on the lattice nearest 12, 12 (11.75, 11.5 in the trial). The mark's
   centre is 12, 12 where the container reaches 13 or more on that side; on a narrower container (a 9-wide page) the
   mark's centre sits on the container's own lower-right corner region so that it overhangs the container's box by at
   most 1, and a stub of outline shorter than 2 is dropped.
7. **Diagonal pitch.** Parallel 45° runs are 2.83 apart (the lattice's step), which counts as meeting the 2.5 floor.
8. **Stem dots.** The dot of i, ! and ? is r 0.875; its edge sits 1.875 from the stem's end centre-line (the trial's
   info, help, warning show it).
9. **Strokes that meet through a third stroke** are one drawing, not a gap: join them into one path where you can.
10. **The flat slash** on an `-off` icon is exempt from the 2.5 floor against the base it crosses (it crosses flat by
    rule); everything else in the icon keeps the floor.

## Keep today's drawing (mechanical pass only)
flame, sparkle, wand, rocket, key, moon, library, mic, eye-off (the owner's closed eye), and any icon whose recorded
owner pick names an exact library drawing (clapperboard, gem, folder-zip's teeth). If the space rule fails in one of
these, record it; do not redraw.

## How to work on a source

- Edit `packages/icons/sources/<name>.svg` in place. Keep the root's attributes (`data-set`, `data-keyline` updated if
  the class changed, any `data-*` exceptions that still apply) and the element format: absolute commands, stroke-width
  1.25, round caps and joins, `fill="none"`; dots are `<circle … fill="currentColor"/>`.
- Keep every `data-filled` role working. Roles: `solid` (a stroked shape that fills), `knockout`, `hole`, `cut`, `line`
  (outline-only), and filled-only pieces `fill`, `gap`, `halo`, `stroke`, `inset`. When the outline's geometry moves,
  move the filled-only pieces with it so the filled file still shows the same object: body filled, marks as before.
  Do not design new filled treatments; keep the icon's existing treatment and make it follow the new outline. Where a
  corner mark needs the body cut, use the existing family's way (`data-bite` on the mark's parts; see how
  `mail-check.svg` or `cart-add.svg` in the sources do it) and say so.
- Tools (run from the worktree root):
  - `npm run icons:geometry` prints the geometry toolkit (fillet, open-fillet, mirror, cut, behind, transform, gap).
  - `node packages/icons/scripts/generate.mjs --only name,name` lints those icons in about a second. Its gap messages
    still use the old scale's words; the floor that matters now is 2.5 centre to centre (1.375 of ink gap at 1.125).
    A lint failure that only says a gap is "between steps" while being 1.375 or more is acceptable: list it.
  - Before and after, outline: `node docs/research/icon-system-2026-12-03/tools/pairs.mjs <out.png> 48 name,name,…`
    (left as it was, right the current source; a true-size 16 pair under each).
  - Filled preview: `node packages/icons/scripts/filled-preview.mjs` (read its header for usage).
  - Measure a built outline: write outlines to a temp folder with `tools/outline.mjs`'s `outline()` and run
    `DIST=<folder> node docs/research/icon-system-2026-12-03/census/census.mjs name` (fillets, gaps, box, dots).
- Never edit `packages/icons/sources/batches.json`, anything in `before/`, or files outside your list. Never commit,
  push or stash. Never open, trace or copy the proprietary reference set. Open libraries in
  `packages/icons/.cache/refs` may be looked at for an idea, never copied.

## Done means
Every icon in your list: measured (radii 1 and 0.5 only apart from round forms; nothing under 2.5; box on its
keyline or the reason recorded), looked at large and at 16 beside its "before", its family base identical across
members, the lint run and its remaining messages listed, the filled preview looked at. Log each icon in
`docs/research/icon-system-2026-12-03/rollout/<your-batch>.json`: `{name, changed, dropped, exceptions, lint, filled}`
(`changed: "none"` is a fine answer when the mechanical pass already met the system; say so rather than touching it).
Put your sheets in `docs/research/icon-system-2026-12-03/rollout/sheets/`.

## Owner's review of round 1 (2026-12-04): these win over everything above

The owner kept every round-1 question as drawn (marks on the corner, the 9-wide page, tall objects on a corner) and
said yes to round 2, with these corrections:

11. **Character first.** "I am for consistency and visual cohesiveness but I do like the look or specific details of
    the before." Where round 1 rebuilt an object from straight runs and fillets, the owner preferred the earlier
    drawing: laptop, car, gift, puzzle, star, settings, bell, sofa, phone, snowflake (all restored from `before/`,
    with only the frame radius moved to 1 on laptop and phone and the gift's lid to 0.5), and library and cart (never
    changed). So in round 2 **today's drawing is the starting point and stays recognisably itself**. Apply the system
    to it: frame radius 1 and small-part radius 0.5, the 2.5 floor, the dot sizes, marks on the corner, the keyline
    box, less detail where a part is under the floor. Do **not** swap an object's curves for chamfers, re-proportion
    it, square off its round forms or redraw its silhouette. "Straight first" now only means: a run that is already
    straight sits on 0/45/90 (or 30/60, 1:2), and a new part you must draw starts straight. A curve that carries the
    object (a bow, a skirt, a lobe, a knob, a tooth, a tip) is kept. If the floor cannot be met without changing the
    object's character, keep the character and record the gap as an exception.
12. **A cloud is round underneath.** The flat-based cloud with r 1 lower corners is rejected. See the cloud batch.
13. **Shared parts are one drawing.** "Things like pens, pencils, arrows, text, etc. are consistently shaped across
    other icons where the same visual element appears." `rollout/PARTS.md` (when present) is the register of every
    recurring part with its canonical geometry at each size. An icon that contains a registered part uses that
    geometry exactly (translated, or at the registered reduced size), never a local redraw.
14. **Tips are plain.** Chevron and arrowhead vertices keep a plain round join (amendment 5). Round 1's snowflake put
    fillets in its chevrons; that was wrong.

## Owner's review of round 2 (2026-12-05)

The owner took every recommended pick (`r2-pencil`, `r2-others`, `r2-back`, `r2-noted`, `r2-filled`: one pencil, round 1's
objects kept, back sheets as two edges, noted cards kept, filled set next) and said the rest looks good. Notes applied the
same day (log `rollout/r3-notes.json`, earlier drawings in `rollout/r3-before/`):

15. **A sign inside a container uses the detail step.** A ? or ! inside a bubble sits 0.875 to 0.94 from the frame and
    between its own parts, so the sign is as large as the room allows (chat-question hook r 1.125, chat-warning stem 2).
    Going larger means a larger bubble, which is a family decision.
16. **Shapes shown together are sized by eye, not by box.** Beside a square of side s: a circle is about 1.1 s across, a
    shape on its point (diamond) about 1.25 s, a triangle at least 1.1 s wide. A small triangle's corners are r 0.5, which
    cuts as much from a 60° corner as r 1 cuts from a square's (shapes, system, pattern).
17. **A crown and its trunk are two parts** (tree): the crown closes along its foot.
18. **A string or tail is one curve** where two bends do not fit in 3 units (balloon).
19. **Numeral 5**: the neck drops into the side of the shared r 1.5 bowl (x 12, bowl left edge 11.5); no flat top.

The review page marks every card Updated or No change, lays before and now over each other, and prints the logged change.

## The filled set (2026-12-05)

The owner picked "Review the filled set next". Record, tools and sheets: `filled/README.md`.

20. *(Withdrawn the same day.)* The round bay: one round room per sign badge. The owner did not like it; see below.

## Owner's review of the filled set (2026-12-05, second pass)

"I actually like the filled ones from before where the symbol x or + or checkmark was more incorporated into the actual
icon … I would prefer to not have round room corner cutouts or have cuts that follow the actual symbol very simply.
Like the sync badge." Log `rollout/r4-notes.json`, outlines before in `rollout/r4-before/`, filled sources before in
`filled/before-inside/`, the bay versions in `filled/bay-trial/`.

21. **A sign on a filled body is inside it, in white** (+ − × ✓ ! ? and file-audio's note), centred in the body's room,
    as at the last commit. The outline keeps the sign on the corner: the corner sign is `data-filled="line"` and the
    filled drawing has an `inset` path (and an unstroked `gap` disc for a dot). 22 icons.
22. **Where there is no room inside** (database bands, envelope flap, image) and for object badges (pen, lock, lens,
    person, sync), the body is cut one line clear of the badge's own shape (`halo` copies, `data-halo` fronts). The
    engine opens the ink by 0.45 lines near that cut and drops islands, so the cut's corners end round. Pages are the
    whole page with this cut; the long curve from fold to foot is gone.
23. **The cog is round, so its cut is round**: the one use of `data-bay` (r 3.95) left.
24. **A person with a badge**: the filled body ends in one straight edge (a chamfer along a diagonal badge), never a
    hollow curve.
25. **A mark cut out of a body is centred in it** unless the body points somewhere. `filled/centre.mjs` lists the room
    on each side of every white mark.
26. **Small question mark**: a half-round hook, a diagonal back to the middle, a straight tail (chat-question,
    file-question).
27. **Numeral 5**: bar and neck share the left edge; the bowl (r 1.75) reaches 0.5 past the bar on the right. This
    replaces amendment 19's r 1.5 bowl.
28. **A vehicle seen from the side** uses the truck's construction (bus).

## Owner's review, 2026-12-07

The owner accepted the filled set as the baseline (`filled/baseline/`, `filled/accept-baseline.mjs`; the parity test
compares every icon with it). Notes applied (log `rollout/r5-notes.json`, before in `rollout/r5-before/`):

29. **Question mark, every size**: a three-quarter hook, a curved return to the middle (one cubic), a short straight
    tail; no straight diagonal. This replaces amendment 26 (help, square-help, shield-question, chat-question,
    file-question).
30. **Balloon string**: one curve (open libraries draw one curve or none). Replaces amendment 18's two bends.
31. **A database draws its badge inside the cylinder in white**, the lower band's white line stopping at x 8, as
    database-zap always did. This replaces the corner cut for database signs, lens and cog (amendments 22, 23).
32. **Agent**: `agent` is an alias of `bot-agent` on purpose. The owner wants the agent's top to differ from the bot's
    and does not like bot-agents. Candidates in `agent/` (hat, ears, earpiece, flat top, person; pair, pair with hat,
    three); picks `a-agent`, `a-group`. Nothing in the sources changes until the owner picks.
33. **Mail badge inside**: mail-plus, -check, -x and -warning draw the sign inside the envelope under the flap in white (centre (11, 10.25)); the corner cut left a horn of envelope between the flap cut and the badge cut. mail-warning keeps its short outline flap and a filled-only gap carries the flap to the edge.

## Owner's review, 2026-12-07 (second message) and round 6

34. **Agent**: the owner picked the hat and the pair, asked for a wider hat and clearer sunglasses. Head 9 wide (3.5 to 12.5), crown 7 wide, brim 2 to 14. Sunglasses: one filled shape, a bar 1 thick from wall to wall (8.5 to 9.5) with two lenses 2.5 wide hanging to 12, bottoms a half circle. `bot-agents` is a front head 9 wide with the same glasses and a second head behind as two edges.
35. **Small question marks**: hook radius 1 on a bubble, 0.875 on a page corner; the left end may start up to 15 degrees below the horizontal where the counter stays open.
36. **Objects on a page**: pen, note, lock, lens and cog sit on the lower left at the larger size, crossing the page edge, as clock, bot and person already did (the owner: "the small icon doesn't look as good"). The page line stops 2.5 short of the object. This replaces the round-1 small corner badge for objects on pages; signs (+ − × ✓ ! ?) stay on the lower-right corner.
37. **Corner ! where the host leaves the corner open** (person, cloud) sits at x 13.5 (balance pass). Not yet confirmed by the owner.
38. **Round 6 new icons**: 52 in batches 85 to 88 (the owner's reference folder and the app's own needs); logs `rollout/r6-*.json`, brief `rollout/R6-BRIEF.md`, candidates `candidates/CANDIDATES.md`.

## Owner's review, 2026-12-07 (third message) and round 7

39. **Stairs**: the owner meant `stairs` (not stars): the frame is gone; four treads of 3 with risers of 3 from (2, 12.5) to (14, 3.5); filled = the solid staircase. A drawing does not need a frame to be an icon.
40. **Agent**: the owner disliked the round-6 agent. It is the bot's head at its exact size (rect 2, 6.5, 12 x 7.5) with the old sunglasses and a hat (crown 4.5 to 11.5, brim 1.5 to 14.5, keyline class circle). `bot-agents`: front head 9 wide with lenses 2 wide, back head as two edges. Further ideas are candidates in `agent/n-*.svg` (page pick `a2-agent`, which includes removing the icon).
41. **Icons the owner brings as pictures are matched, not reinterpreted** (owner: "redraw the new icons to look more closely almost exactly like what fluent has drawn"). Read the open set's real geometry (`node_modules/@fluentui/svg-icons`, MIT), take each stroke's centre line, redraw in Area's line on the 0.5 lattice; the picture's composition wins up to the lint; drop the smallest detail first. Brief: `rollout/R7-BRIEF.md`; logs `rollout/r7-*.json` (close / partial).
42. **Round 8 (owner, 2026-12-09).** The agent keeps the hat (pick closed). The owner's faults on the new icons fixed in 34 sources (`rollout/r8-before/`, old filled in `rollout/r8-before-filled/`, logs `rollout/r8-*.json`): filled stubs and seams (rename, desk), filled detail restored (camper windows, townhouse, mailbox, tractor, lighthouse), motorcycle with tank, engine, fork and headlight, cat head, dog ear and legs, rabbit ear as a band, turtle feet, person-standing filled head, guest with Area's small person. The owner allowed more room for detail: `data-gap="close"` (2 between centres) is used where a detail sits inside or against its own body, never between separate objects. Still partial: person-running, patient, motorcycle (no exhaust), capitol, rename (no letter), math, midi, projector-screen.
43. **Line weight is an open owner question (2026-12-09).** Owner: "all the icons are very thick currently. i like cursors icon weight but open to slightly thinner than that." Area ships 1.125 at 16 (sources 1.25); the liked reference is about 1.07 at the same scale. The page shows 1.125, 1.0625 and 1 on the same drawings (picks `w-weight`, `w-room`). Nothing changed in the package: a new weight moves `WEIGHT` in generate.mjs, `--area-weight-icon`, the size curve, every gap floor, the filled masters and the baseline.
44. **Line weight 1.0625 (owner, 2026-12-09: "go with 1.0625 for now"; closes 43's pick for now).** `--area-weight-icon` is 1.0625 px at the default type 13 and scales with the type (1.0625 × type / 13; it was 1.125 × type / 14, so 1.045 at 13). Package default and raw SVGs 1.0625 (`WEIGHT` in generate.mjs, build-assets.mjs, filled-preview.mjs). The lint still judges gaps and keylines at 1.125 (`LINT_WEIGHT`), so every drawing holds at both. Filled masters retuned (extras 0.79, 0.995, 1.15, 1.325, 1.43). Spinner's ring keeps 2 at type 13 (ratio 1.882353). Sources stay authored at 1.25.
45. **The optical weight, measured (`weight/WEIGHT.md`).** Geist regular's stem is 0.084 em (1.09 px at 13; medium 0.106). A line 0.9 to 1.05 of the regular stem matches the text. Claude's app draws its own icon font at 1.25 px on 16 and 20 px icons beside 14 text (1.04 of its stem); the reference set draws 1.25 on a 16 grid, mostly shown at 14 (1.10 px, 1.0 of its stem). Area at 1.0625 is 0.97; a 1 px line would be 0.92. The owner will not go thinner only to fit detail. Heaviness comes from ink size (13 of 16, 1.31 of cap height against 1.22) and density, not the line.
46. **Round 9.** Redrawn from the owner's second list: person-standing (matches), dog's filled ear as a clean cut, rabbit, turtle (solid feet, partial), person-running (solid bands in both styles, partial; the path is a machine union, not hand arcs), desk, motorcycle (teardrop tank, split filled body; still weak), layout-sparkle (circle 2 past the square). **Filled with white gaps** (owner liked the reference's filled database and atom): a line inside a silhouette becomes an even white gap that exits square; applied to atom, blend, target, award, layers, gem; database family already did. Open: goal (needs its own filled drawing), target/goal now differ, rings round a solid centre left as recorded. Logs `rollout/r9-*.json`, before copies `rollout/r9-before*/`.
47. **Round 10 (owner, 2026-12-09: "i think 1.0625 looks good").** Weight pick closed. One agent icon: `agent` is its own drawing (the bot's head, the sunglasses, the incognito icon's fedora: tapered crown `M3.5 6.5L5.224 3.053A1 1 0 0 1 6.118 2.5L9.882 2.5A1 1 0 0 1 10.776 3.053L12.5 6.5` on a 1.5–14.5 brim); `bot-agent` and `bot-agents` are removed (owner: several agents use the same icon). `patient` removed; `guest` replaced by `id-badge` (upright badge, lanyard slot, photo window, name line). `turtle` is a tortoise (domed shell, wide feet; name kept, label Tortoise). Rabbit's ear a wide loop. `person-running` a hand-drawn stick figure in both styles. 970 sources.
48. **Final sweep (`rollout/r10-sweep.json`).** Six objective defects fixed (doubled strokes in eyedropper, image-off, cart-add, flag-off; zero-length segments in service-bell; number tidy in database-cog). Thirteen leftovers wait on the owner (page picks `r10-left`, `r10-final`): menu = text-align-justify, corner plus/cog 0.5 off in cloud-add, mail-plus, calendar-cog, folder-cog, clock-alert's !, filled of panel-left-float, person-chat, washing-machine, flask-off, translate, banknote, goal, tortoise's filled feet, mixed names (add/plus, remove/minus, x/dismiss, warning/alert, cog/settings), nine clogged 12 px cuts. The audit's stem-dot rule is stale (expects ⌀1.5; the set uses r 0.875). Alias metadata of turned aliases (move-vertical, space-around-vertical) reports the unturned target: a generator matter.
49. **Next (owner):** once these changes are approved, finish the set and prepare it as an open source package, then implement it. Known gaps: licence and third-party notices (Fluent-derived drawings are MIT), naming pass, 12 px cuts, a11y/RTL API, README and changelog, `docs/specs/icons.md` and the app's Icons page still say 1.125.
50. **Round 11 (owner, 2026-12-10: "take them all and show me").** Leftovers applied (`rollout/r11-sweep.json`): folder cog to 12,12; clock-alert's ! on the right, hands mirrored; filled of panel-left-float, person-chat, washing-machine, flask-off, banknote; goal has its own filled drawing; bookmark-check, brain-circuit, file-question aligned to their families; nine 12 px cuts (globe-off, translate, cube-wireframe, snowflake, bug-off, gem, atom, aperture, brain). Not moved: cloud-add, mail-add, calendar-settings (the mark at 12,12 pushes the ink over the keyline); calendar-sync was consistent; translate was already a line glyph. `text-align-justify` is an alias of `menu`. A turn of an alias now reports the same turn of the alias's target (generate.mjs).
51. **A line over another body (`data-over`, `data-band`; filled-geometry.mjs).** Owner: "the negative space cutout can be more aligned with the arcs… really align the negative space lines with the ink." An `inset` with `data-over="k"` cuts the line's own band only where it lies on element k's paint, so the white line is the outline's line and ends where that line leaves the body. `data-band="outer"` takes the band from the centre-line outward (one line wide): the inner piece ends on the centre-line and two parts never meet at a point (exactly centred, atom's petals and blend's crescents touch at points; shown to the owner as pick `r11-neg`, alternates in `rollout/r11-alt/*-exact-filled.svg`). Atom and blend use it; the radial slots are gone. Layers' lower bands 1.58 → 1.82 thick (gap one line).
52. **Tortoise and runner again.** `person-running` is a body contour (ring head r 1.5, limbs 2 between edges like person-standing's legs, circle keyline, no speed lines); its filled drawing fills the contour at its centre-lines (as person-standing's own filled paths are narrower than its outline) so the limbs stay apart. `turtle`: high dome, two plate lines, head r 1.5 on a neck, splayed feet, tail; filled is one solid animal (plate lines as white dashes read as eyes and were dropped). Alternates in `rollout/r11-alt/`.
53. **Names (`rollout/r11-renames.json`, 35).** A badge takes its base icon's word, the vocabulary keywords-area.json `$words` already recorded: -plus → -add, -minus → -remove, -x → -dismiss, -warning → -alert, -cog → -settings, zap → flash (`plus-minus` stays). `$words` gained settings: cog and flash: zap, lightning, so the old words still search. Left: circle as prefix or suffix; 77 turned icons without labels.
54. **Round 12 (owner's second list, 2026-12-10).** `id-badge` takes back the drawing guest had before round 10 (badge, slot, head and shoulders; owner: "id-badge before was better"). Tortoise: no plate lines, a rim that overhangs the dome, head wider than the neck, tapered feet, no tail. Runner: neck stalk gone, head (r 1.5) at 11.5,3 one line above the shoulders; body kept (owner: "the body shape is better"). Layers' lower bands 1.42, the filled line weight (4/3 of the line): the answer to "what is correct" is that a line in a filled drawing is drawn 4/3 heavier everywhere in the set. Banknote's filled corner arcs restored. file-question's white ? at the outline's size where file-alert's ! sits. brain-circuit's node dots r 1 (`data-gap="close"`). flask-off filled is the whole flask parted by the slash and its gap (bell-off's construction). goal filled: tail with a notch (a filled-only fletch), solid centre with the shaft cut into it. translate's 12 px cut draws the second character as 文 (straight strokes). Rabbit approved. Page picks `r11-neg`, `r12-final`.
55. **Round 13 (owner, 2026-12-11).** id-badge, banknote, layers, rabbit approved. brain-circuit and brain: filled traces/folds run out through the lobe wall (filled-only butt gaps; a knockout that ends on a curved wall's centre-line does not run out by itself). flask-off filled keeps flask's level line (gap ending under the slash). goal filled: white centre dot back, tail the outline's own shape (a notched tail fails the counter floor in the outline). Tortoise filled: one white gap parts neck and head from the shell. Runner: head on the shoulders (ring meets the contour, no stalk), nine points, one bend per limb; filled head is the centre-line disc merged with the body. translate's 12 px cut keeps あ and the lowercase a (owner: "i like using the あ"). file-question's ? stays inside (amendment 31). Sweep for the same errors (`rollout/r13-sweep.json`): ten fixed (brain, aperture, salad, noodles, lighthouse, send, database-search, database-check, database-alert, location-off), seven left as choices. Page pick `r13-final`.
56. **One badge placement per icon (owner, 2026-12-11; replaces amendment 31).** "if the icon is cutout in the monoline version, then it should be cutout in the filled version too, not both for the same icon. if it makes sense to have it be inside that would be prefered but if there is no room then cutout is good." A badge has one position and size in both styles. Inside when a sign at least 3 across keeps 2 between its centre-line and every line of the body (outline whole, sign a line; filled solid, the same sign a knockout). Otherwise the family's corner, cut out in both styles (filled: the badge as ink, the body one line clear). A family keeps one answer. Brief and numbers: `rollout/R14-BRIEF.md`; logs `rollout/r14-*.json`. person-running, goal, flask-off, translate approved; tortoise redrawn from the owner's reference picture.
57. **Corner cut = one square bay (owner, 2026-12-11: the corner cutouts on file-question, file-alert, mail-alert, mail "have some odd placements with the line/fold at the top right").** In a filled drawing a corner sign on a body with interior lines sits in one rectangular bay (an unstroked `gap`, written last; the sign and its dot are plain ink, no halos). The bay starts one line clear of the sign; on a page it starts under the fold line (y 7.03) so the fold stays closed. mail-alert's flap ends in the bay. Tortoise: the tail is one short line (`M3.685 7.5H2.5`).
58. **Corner cut = the sign's own shape, ending square (owner, 2026-12-11: "the mail and doc cutouts should be actual cutouts, not just rectangle cutouts"; replaces 57).** Filled: the body is cut one line round the sign (`halo`), and where that cut leaves the body it ends square: an unstroked `gap` of two rectangles, right of the sign's exit from the cut's top and below the sign from the cut's left. A piece left thinner than a line is removed (database-search, database-alert: the gap runs up to the lid line). Dots in a cut are plain circles. mail-alert's flap runs through in filled only (in the outline it would sit 0.66 from the stem). Tortoise tail: `M3.298 9.5H2`.

59. **Corner cut: one smooth outline (2026-12-12, replaces 58).** The filled cut round a corner badge is the convex hull of the sign's centre lines together with their shadows to the right and bottom edges, grown by 1.6 with round corners, written as one unstroked `gap`; no `halo`. Straight slopes replace the stepped and scalloped edges. database-search and database-alert already had this shape. mail-alert: the flap gap runs to 15.5,4.75 and the cut starts on it. database-settings: the ring is a plain circle so the plain cut leaves it; no `data-bay`.

60. **Corner cut follows the sign (2026-12-12, owner; replaces 59).** The owner rejected the hull cut as generic: the cut outlines the sign itself. It is written as one unstroked `gap` path, 1.5 from the sign's centre lines (0.91 of a line of clear space), with flat exits to the right and bottom edges: plus = both arms with the corner between them rounded by 0.4; check = both strokes meeting in a square corner; x = three arm ends and the two notches between them; bolt, lens, cog, ! and ? = their outer edge. No `halo` plus rectangles (their joins left 0.1 jogs). 1.5, not 1.6, keeps a full line of ink between the envelope flap and the cut.

61. **Corner cut wraps the sign all round (2026-12-12, owner; extends 60).** The cut is the sign's own outline grown by 1.5 on every side (capsules round strokes, discs round rings and dots), written as separate unstroked `gap` elements (overlapping subpaths in one `d` cancel). Body left beyond the sign stays when it is a line wide (mail-add tab, mail-alert bar, database-search and -settings band ends); thinner ends are squared off with a rectangle. database-add and smile-add keep 60's path: nothing lies beyond their plus. file-alert and file-question stay on the corner: under the fold the room at x 8 is 3.3 high (8.33 to 11.69), a standard ! needs 4.4; candidates in rollout/r19-candidates.

62. **Thin parts and mark spacing (2026-12-12, owner).** (a) Filled drawings: ink and white gaps at least 0.75 across, loose pieces at least 1.5 square units; `node docs/research/icon-system-2026-12-03/filled/thin.mjs [names]` measures it on the built 16 px drawings (whole set at this date: 69 findings in 43 icons after this round, not yet fixed). (b) Every ! and ?: dot centre 2.375 below the end of the stem or hook (one line of space), was 2.75 on 14 icons; corner marks moved the dot up, marks inside a body got a longer stem, question marks inside moved the dot up. (c) file-alert inside fits at x 6.5 (stem 7.25 to 9.25, dot 11.625); no ? fits; owner to pick (`r19-file`).

63. **Thin parts, whole set (owner, 2026-12-14: "Yes, fix them").** `filled/thin.mjs` passes on every icon. Of the 69 findings of amendment 62: 24 in 12 icons were real and are fixed (globe, globe-clock, globe-off: outer pieces end square at 2.228 / 13.778 where they met the rim in a point; book, pen-tool: the middle line is a stroked gap that stops 1.25 short, so no needle points remain; archive-restore: arrow head arms 1.5; package-check: tip beside the check squared at 10.45; location-off: lower sliver gap dropped; flask-off: spike right of the slash cut; bug-off: filled leg starts at 12.1; bike: filled wheels r 1.75 as `stroke` paths, outline r 2 as `line`; translate: filled stroke ends 0.8 apart; globe-off also loses the strip beside the slash and its middle piece is cut parallel to the slash at 1.5). 40 were notches, the pointed inside corner of two strokes that meet: a thin gap under 0.65 square units that opens to space at one end only is not counted (`NOTCH`). 4 were parts drawn on purpose (notebook's rings, siren's light): a loose piece is counted under 0.85 square units, the area of a dot one line across (`ISLAND`, was 1.5). One exception is written into the check with its reason (`ALLOW`): chat-question's hook counter; the standard hook (r 1.25) fails lint in the bubble by 0.38. Before copies: `rollout/r21-before*`.

64. **Cuts that follow the sign all round; fewer variants (owner, 2026-12-14: "hug the outline a lot better ... like in the x mail example"; "not sure about database and mail needing so many").** Replaces the squaring-off of 60-61. A corner sign's cut is the `halo` of the sign's own path (one even distance all round, the construction folder-search and calendar-search already had) and nothing else: no rectangles out to the canvas edge, the body carries on past the sign. Applied to database-add, database-search, mail-check, package-check (its fill is the whole box again), file-question, file-alert (halo path runs on through the dot). mail-dismiss keeps its capsules, which the owner named as the model. Question marks: the hook's start runs 25 degrees further round on help, square-help, shield-question; file-question's hook is r 1 (was 0.875), 0.25 lower, start 7.5 degrees further (more closes its counter); chat-question unchanged (no room). Removed from the set (sources kept in `rollout/r22-removed/`): database-alert, -check, -dismiss, -flash, -settings, mail-alert, mail-add; kept: database, database-add, database-search, mail, mail-open, mail-dot, mail-check, mail-dismiss, mail-off. globe-clock: the polygon that dropped sections is gone, every section is filled and only the clock's halo cuts. bug-off: the filled drawing has all six legs. Owner preferred the drawings before amendment 63 for several icons: book, pen-tool, archive-restore are back as they were and listed in `thin.mjs` `ALLOW` with bug-off; 63's other fixes stay. The review page is now `page/latest.mjs` (changed since the last commit, removed, whole set; no questions on the page); `page/build.mjs` is the old round-by-round page.

65. **Thin parts: extreme cases only (owner, 2026-12-14: "the thin part changes should only be for very extreme thin parts"; "the globe before was better").** `thin.mjs` counts ink and gaps under 0.4 (was 0.75); loose pieces and notches as in 63; `ALLOW` is empty. Back exactly as at the last commit: globe, globe-off, book, pen-tool, archive-restore, bike. Kept from 63, each an extreme case: location-off (sliver), flask-off (spike and speck), translate (stroke ends 0.26 apart), globe-clock's one loose speck, bug-off's leg start (0.21 gap in the slash's clear space). Question marks (corrects 64): the hook is as before; the stem below it is longer, 0.375 on help, square-help, shield-question (dot moves with it) and 0.25 on file-question (hook back to r 0.875); chat-question unchanged (lint: no room). More cuts made the sign's halo: person-add, -check, -dismiss, -remove, -alert, -search (the body is the whole shoulder shape `M1.5 13.5A3.5 3.5 0 0 1 5 10H8A3.5 3.5 0 0 1 11.5 13.5Z`, no straight end), smile-add, clock-alert (whole disc).

66. **Final pass (2026-12-15, owner: "do a final pass on all the icons overall and fix any small mistakes/inconsistencies. do an optical and visual balance").** Method: the full audit (`npm run icons:audit`), `fix-mechanical.mjs --write` (merged arcs of one circle, exact semicircle radii, collinear nodes), then hand fixes for what its guard refuses; a census of marks, dots, rings and frame corners; every icon looked at on contact sheets (outline and filled at 16, 48 and 100 with the centre and the 2 to 14 box) by four independent reviewers, each claim checked at high zoom before any change. Drawing changes: `info` and `square-info` (so `alert-circle`) put the dot 2.375 from the stem, as 62(b) did for ! and ? (they were still 2.75); `clock-check` carries its check at the lower right like clock-alert (ring cut 2.5 from the check, hands mirrored, whole disc and the check's halo when filled); `sunrise` is sunset with the arrow turned up; `panel-left-text` takes the panel frame (2 to 14, r 1); `autocorrect` up 1; person-add, -remove, -check, -dismiss get a filled-only square gap from the halo's leftmost point down, so the body ends in a straight drop (amendment on negative space leaving square); `turtle`'s legs are tangent to the r 0.75 soles. Exact geometry, no visible change: quote, attach, atom, dog (back handles collinear, tail start on the circle), box-model (diagonals start on the frame corner's centre-line), hand and hand-wave (finger slots on sixteenths), person-running (the filled body is the head disc plus the outline's own contour, replacing a 118-segment machine union). Looked at and left, with the reason: eye-off low (toggle pair, recorded), calendar-check's check (the lattice allows no half step), grid-add and person-add plus positions (centred in their own room), caret, wifi, signal and volume steps (family position), letter files past 2 to 14 (the type family), cloud-lightning's bolt inside when filled (knockout, not halo), call-off, search-off and tag-off slashes (`data-off="own"`), aliases that share a drawing, smile-add's neck between mouth and cut (0.8, over the 0.4 floor), database-search's wall end above the lens. The audit's `radii/container` and `parts.dots-rings` rules still describe the scale before SYSTEM.md (frame r 1.5, stem dot 1.5 at 2.25): their warnings are stale, not faults; rewriting those two rules is open.
