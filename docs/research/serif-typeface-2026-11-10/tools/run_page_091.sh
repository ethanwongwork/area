#!/bin/sh
# Regenerates the Area Serif 0.91 review page: the type tester at the top (0.91, 0.90, 0.89), then "What changed in 0.91"
# (p091_changes.py, drawn from the builds), then "What changed in 0.90" kept as it was (p090_changes.py, its live text
# moved to the families holding 0.90 and 0.89), then the earlier sections. Run from the repository root.
# The 081 worktree is only read (its base page, weight-scale and owner8 data).
set -e
O=../area-serif-081/typefaces/area-serif/build
[ -d "$O" ] || O=.claude/worktrees/area-serif-081/typefaces/area-serif/build
B=typefaces/area-serif/build
PY=typefaces/area-serif/.venv/bin/python
T=docs/research/serif-typeface-2026-11-10/tools
P=$B/r091/I/page
$PY $T/p090_changes.py --after $B/r090/E/snap --after-label 0.90 --before $B/axis087/W78/snap --before-label 0.89 \
  --mid $B/r090/D/snap --out $P/intro-090.html
$PY $T/p091_changes.py --after $B/r091/I/snap --after-label 0.91 --before $B/r090/E/snap --before-label 0.90 \
  --keep $P/intro-090.html --keep-before-family "Area Serif t089" --out $P/intro-091.html
exec $PY $T/page_082.py \
  --after $B/r091/I/snap --after-label 0.91 --before $B/r090/E/snap --before-label 0.90 --cards-label 0.83 \
  --base "$O/pages081/area-serif-evaluation.html" --weightscale "$O/weightscale" --owner8 "$O/owner8" \
  --intro $P/intro-091.html \
  --lede "The second refinement round, from your notes. The § and the @ rebuilt, rounder arches and smoother joins, a's bowl with a real left side and a round counter, B's lower bowl, and one size for the tails' balls, hooks and ends; the Light and Bold follow. The type tester comes first, then what changed, shown 0.90 beside 0.91, then the 0.90 round as it was; the sections after it are the earlier rounds' and compare this build with 0.90." \
  --tester-version "0.91=$B/r091/I/snap" --tester-version "0.90=$B/r090/E/snap" \
  --tester-version "0.89=$B/axis087/W78/snap" --tester-pass none --no-trials \
  --out $B/pages082/area-serif-evaluation.html "$@"
