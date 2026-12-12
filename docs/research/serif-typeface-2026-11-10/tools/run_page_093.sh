#!/bin/sh
# Regenerates the Area Serif 0.93 review page: the type tester at the top (0.93, 0.92, 0.91), then "What changed in 0.93"
# (p093_changes.py: 0.91 against 0.93, drawn from the builds and the type audit's findings), then "What changed in 0.92"
# kept as it was but marked withdrawn (p092_changes.py's output, its live text on the tester's 0.92), with 0.91's below
# it, then the earlier sections. Run from the repository root. The 081 worktree is only read (its base page,
# weight-scale and owner8 data).
set -e
O=../area-serif-081/typefaces/area-serif/build
[ -d "$O" ] || O=.claude/worktrees/area-serif-081/typefaces/area-serif/build
B=typefaces/area-serif/build
PY=typefaces/area-serif/.venv/bin/python
T=docs/research/serif-typeface-2026-11-10/tools
P=$B/r093/R1/page
mkdir -p $P
# the 0.92 page is kept beside it once, as 0.92 kept 0.91's
[ -f $B/pages082/area-serif-evaluation-092.html ] || cp $B/pages082/area-serif-evaluation.html $B/pages082/area-serif-evaluation-092.html
# the points-and-handles view (p093_outlines.py, when it exists) goes right after "What changed in 0.93";
# without it p093_changes.py leaves the marker <!-- OUTLINES --> in its place
OUTL=""
if [ -f $T/p093_outlines.py ]; then
  $PY $T/p093_outlines.py $B/r093/R1/snap $P/outlines-093.html --embed --base $B/r091/I/snap
  OUTL="--outlines $P/outlines-093.html"
fi
$PY $T/p093_changes.py $OUTL --after $B/r093/R1/snap --after-label 0.93 --before $B/r091/I/snap --before-label 0.91 \
  --mid $B/r092/R/snap --mid-label 0.92 --ta-before $B/r093/A1 --ta-after $B/r093/R1/ta \
  --keep $B/r092/R/page/intro-092.html --extra-family "Area Serif t090=$B/r090/E/snap" --out $P/intro-093.html
exec $PY $T/page_082.py \
  --after $B/r093/R1/snap --after-label 0.93 --before $B/r091/I/snap --before-label 0.91 --cards-label 0.83 \
  --base "$O/pages081/area-serif-evaluation.html" --weightscale "$O/weightscale" --owner8 "$O/owner8" \
  --intro $P/intro-093.html \
  --lede "A fine-tuning round from your notes: 0.92's changes were withdrawn except the 5, and 0.93 starts again from 0.91 with smoother tails and ends, the @ on the alternate a, a lighter section sign, ? and ¿ following weight, a clean-up of every glyph's curves, and a lighter fraction bar for you to keep or revert. The type tester comes first, then what changed, shown 0.91 beside 0.93, then the withdrawn 0.92 round and the 0.91 round as they were; the sections after them are the earlier rounds' and compare this build with 0.91." \
  --tester-version "0.93=$B/r093/R1/snap" --tester-version "0.92=$B/r092/R/snap" \
  --tester-version "0.91=$B/r091/I/snap" --tester-pass none --no-trials \
  --out $B/pages082/area-serif-evaluation.html "$@"
