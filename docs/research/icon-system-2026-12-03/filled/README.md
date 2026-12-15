# The filled set after the outline rollout (2026-12-05)

The owner picked "Review the filled set next" on round 2. Every outline changed in the rollout, so every filled
drawing changed with it. This folder holds the review.

## What was done

1. **Audit.** `packages/icons/scripts/audit/filled/run.mjs --out <this folder> --no-sheets` (about 50 s). `diff-findings.mjs`
   lists warnings that are new against the earlier run in `docs/research/icon-audit-2026-11-26/filled/data/findings.json`
   (2026-11-29). First run: 153 warnings. After the fixes below: 120.
2. **Every icon by eye.** `sheets.mjs` writes `sheets/sheet-NN.png` (40 icons each): the outline now, the filled drawing
   at the last commit (`icon-audit-2026-11-26/filled4/head`), and the filled drawing now, at 72 px and at a true 16 px.
   `data/parity.json` gives each icon's share of ink that differs from the last commit. All 26 sheets were read.
3. **Fixes.** One fault family: corner badges on filled bodies (below). Nothing else was changed.

## Finding: corner badges

Round 1 moved + − × ✓ ! and the cog from inside the container to its lower-right corner (the owner's "marks" pick).
The workers gave the filled body a cut that follows the badge's strokes (`data-filled="halo"` copies at three lines).
That left clover-shaped cuts, thin tips between the cut and the corner, and, where the ! stem lies wholly on the body
(cloud-alert, database-warning, mail-warning), an ink stem inside a white ring that reads as an outlined pill.
Pages already used one long curve from the fold to the foot, which is clean.

## Rule: the bay

A sign badge on a filled body sits in one round room, the bay:

- the smallest circle round the badge's ink (centre on the quarter grid), grown by one tight gap (1.125), radius rounded
  up to 0.05: 3.7 for + and −, 3.85 for ×, 3.95 for the cog, 4.1 for ✓, 4.25 for !;
- written in the source as `<path data-filled="gap" data-bay="" d="…circle…" fill="currentColor" stroke="none"/>`
  directly before the badge's elements;
- the engine (`packages/icons/scripts/filled-geometry.mjs`, `solidInk`) cuts the body and every unmarked line written
  before the bay, restores a front written after it (the cog's ring) so the body's own cuts do not cross the badge,
  opens the ink by 0.45 lines within 1.5 of the bay (the bay's corners end round like a line, and a tip thinner than
  0.9 lines is taken back), and drops a piece smaller than 1.5 lines squared that the bay leaves on its own;
- an icon without `data-bay` takes none of these paths: its drawing is unchanged.

`bays.mjs name…` converts an icon (halo copies out, bay in). `badges.mjs` lists each badge's centre, reach and the
frame ends near it. The sources as they were before the conversion are in `before-bays/`.

Converted (25): bell-plus, image-plus, tag-plus; calendar-add -check -remove -x -cog; cloud-add -alert -check -x;
database-add -check -warning -x -cog; folder-add -check -remove -cog; mail-plus -check -warning -x.
mail-warning also carries its flap's cut on to the edge in the filled drawing (a stroked gap).

## Left as built, with the reason

- **Object badges** (lens, lock, person, sparkle, clock): the cut follows the object's own outline one line clear.
  Round objects give a round cut already.
- **Sync** (calendar-sync, cloud-sync, folder-sync): the smallest circle round the arrows is 5.8, which leaves a
  crescent of the body; 4.75 leaves the arrow's tail touching the body. Kept the cut that follows the arrows. Open
  question for the owner (`f-sync`).
- **Pages**: too narrow for a centred bay (it leaves a shoulder under the fold). They keep the long curve. Its corners
  are sharp where a bay's are round (`f-pages`).
- **Slash icons** flagged for slivers: within 3% of the last commit's drawing, which the owner preferred on 2026-12-02.

## Not done

- The filled-parity test (`packages/icons/tests/filled-parity.test.mjs`) still compares against the last commit and
  fails on icons whose outline changed. A new baseline waits for the owner's answer (`f-baseline`).
- The app was not opened with these drawings.

## Second pass, same day: the owner's notes

The owner preferred the last commit's signs inside the body and did not want round rooms on the corner; cuts may follow
the badge simply, like sync. Done (amendments 21 to 28 in `../ROLLOUT.md`):

- 22 icons have the sign inside the filled body again (`before-inside/` holds the sources before; `bay-trial/` the bay
  versions). Database, mail and image signs and all object badges keep a cut that follows the badge.
- Engine: the opening and island removal that the bay had now also run near any `halo` or `data-halo` cut
  (`solidInk`, the branch without bays). An icon with neither is unchanged.
- Pages with an object badge are the whole page with the badge's cut (file-pen, -lock, -search, -user); cogs keep the
  bay (file-, calendar-, folder-, database-cog).
- Person bodies end straight. Cloud marks and file-export's arrow are centred (`centre.mjs`).
- Outlines redrawn: chat-question, file-question, heading-5, diamond-swap, balloon, bus, file-export.
- The review page has every icon sorted by category (outline and filled).

## 2026-12-07: baseline accepted

The owner accepted the filled set ("yes accept it"). `accept-baseline.mjs` copies the built filled drawings to
`baseline/{16,24}`; `packages/icons/tests/filled-parity.test.mjs` now compares every icon with that baseline. After an
owner-approved redraw, re-accept with `--only a,b`.

Changes the same day (amendments 29 to 33 in `../ROLLOUT.md`): the question mark form on five icons, the balloon string
as one curve, database-add/-x/-check/-warning/-search/-cog and mail-plus/-check/-x/-warning with the badge inside the
body in white (corner cuts left ragged bands and horns). Cogs with a round cut are now file-, calendar- and folder-cog.
Agent and bot-agents candidates are in `../agent/`, not in the sources, until the owner picks (`a-agent`, `a-group`).

Round 6, same day: 12 filled drawings changed and were re-accepted (agent, bot-agent, bot-agents, chat-question,
file-question, file-pen, file-lock, file-search, file-cog, image-sparkle, lightbulb-sparkle, person-alert); 52 new icons
joined the baseline. See amendments 34 to 38.
