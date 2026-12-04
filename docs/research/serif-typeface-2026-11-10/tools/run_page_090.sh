#!/bin/sh
# Regenerates the Area Serif 0.90 review page: the type tester at the top (0.90, 0.89, 0.88), then "What changed in 0.90"
# (p090_changes.py, drawn from the builds), then the earlier sections. Run from the repository root.
# The 081 worktree is only read (its base page, weight-scale and owner8 data).
set -e
O=../area-serif-081/typefaces/area-serif/build
[ -d "$O" ] || O=.claude/worktrees/area-serif-081/typefaces/area-serif/build
B=typefaces/area-serif/build
PY=typefaces/area-serif/.venv/bin/python
T=docs/research/serif-typeface-2026-11-10/tools
$PY $T/p090_changes.py --after $B/r090/E/snap --after-label 0.90 --before $B/axis087/W78/snap --before-label 0.89 \
  --mid $B/r090/D/snap --out $B/r090/E/page/intro-090.html
exec $PY $T/page_082.py \
  --after $B/r090/E/snap --after-label 0.90 --before $B/axis087/W78/snap --before-label 0.89 --cards-label 0.83 \
  --base "$O/pages081/area-serif-evaluation.html" --weightscale "$O/weightscale" --owner8 "$O/owner8" \
  --intro $B/r090/E/page/intro-090.html \
  --lede "The refinement round. Lower contrast (every thin stroke about a quarter thicker), lighter small figures, curves that run through their joins, the accents and the @ rebuilt from Area's parts, and fewer, smoother points; the Light and Bold follow. The type tester comes first, then what changed, shown 0.89 beside 0.90; the sections after it are the earlier rounds' and compare this build with 0.89." \
  --tester-version "0.90=$B/r090/E/snap" --tester-version "0.89=$B/axis087/W78/snap" \
  --tester-version "0.88=$B/snap088full" --tester-pass none --no-trials \
  --out $B/pages082/area-serif-evaluation.html "$@"
