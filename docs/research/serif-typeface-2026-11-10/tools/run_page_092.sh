#!/bin/sh
# Regenerates the Area Serif 0.92 review page: the type tester at the top (0.92, 0.91, 0.90), then "What changed in 0.92"
# (p092_changes.py, drawn from the builds), then "What changed in 0.91" kept as it was (p091_changes.py without its own
# kept section, its live text moved to the families holding 0.91 and 0.90), then the earlier sections. Run from the
# repository root. The 081 worktree is only read (its base page, weight-scale and owner8 data).
set -e
O=../area-serif-081/typefaces/area-serif/build
[ -d "$O" ] || O=.claude/worktrees/area-serif-081/typefaces/area-serif/build
B=typefaces/area-serif/build
PY=typefaces/area-serif/.venv/bin/python
T=docs/research/serif-typeface-2026-11-10/tools
P=$B/r092/R/page
mkdir -p $P
# the 0.91 page is kept beside it once, as 0.91 kept 0.90's
[ -f $B/pages082/area-serif-evaluation-091.html ] || cp $B/pages082/area-serif-evaluation.html $B/pages082/area-serif-evaluation-091.html
$PY $T/p091_changes.py --after $B/r091/I/snap --after-label 0.91 --before $B/r090/E/snap --before-label 0.90 \
  --out $P/intro-091.html
$PY $T/p092_changes.py --after $B/r092/R/snap --after-label 0.92 --before $B/r091/I/snap --before-label 0.91 \
  --keep $P/intro-091.html --keep-before-family "Area Serif t090" --out $P/intro-092.html
exec $PY $T/page_082.py \
  --after $B/r092/R/snap --after-label 0.92 --before $B/r091/I/snap --before-label 0.91 --cards-label 0.83 \
  --base "$O/pages081/area-serif-evaluation.html" --weightscale "$O/weightscale" --owner8 "$O/owner8" \
  --intro $P/intro-092.html \
  --lede "A small, focused round from your notes: the tails and ends of j y f J t a, the figures and the fraction bar, the section sign and the @; the Light and Bold follow. The type tester comes first, then what changed, shown 0.91 beside 0.92, then the 0.91 round as it was; the sections after it are the earlier rounds' and compare this build with 0.91." \
  --tester-version "0.92=$B/r092/R/snap" --tester-version "0.91=$B/r091/I/snap" \
  --tester-version "0.90=$B/r090/E/snap" --tester-pass none --no-trials \
  --out $B/pages082/area-serif-evaluation.html "$@"
