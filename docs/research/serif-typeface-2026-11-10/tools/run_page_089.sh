#!/bin/sh
# Regenerates the Area Serif 0.89 review page (with the type tester at the top). Run from the repository root.
# The 081 worktree is only read (its base page, weight-scale and owner8 data, and its snap082i font for the tester).
O=../area-serif-081/typefaces/area-serif/build
[ -d "$O" ] || O=.claude/worktrees/area-serif-081/typefaces/area-serif/build
B=typefaces/area-serif/build
exec typefaces/area-serif/.venv/bin/python docs/research/serif-typeface-2026-11-10/tools/page_082.py \
  --after $B/axis087/W78/snap --after-label 0.89 --before $B/snap088full --before-label 0.88 \
  --base "$O/pages081/area-serif-evaluation.html" --weightscale "$O/weightscale" --owner8 "$O/owner8" \
  --intro $B/axis087/W9/page/intro-089.html \
  --lede "The weight-axis round. The Regular (400) is unchanged from 0.88; the Light, the Bold and every weight between them now follow one law per part. What changed is listed first; the sections after it compare this build with 0.88." \
  --tester-version "0.89=$B/axis087/W78/snap" --tester-version "0.88=$B/snap088full" \
  --tester-version "0.86=$B/snap086a" --tester-version "0.82=$O/snap082i" \
  --out $B/pages082/area-serif-evaluation.html "$@"
