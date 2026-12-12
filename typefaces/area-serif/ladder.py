"""Area Serif 0.84 (Regular pass 6, item 2; values 0.90 C5, below): the Regular's stroke ladder, one place for every named stroke weight.

The owner (21 November 2026): "The thickness of strokes should be defined to be a range of values and set as a specific
number of values to prevent too much of a wide range of thicknesses across all glyphs... I would like all the
non-Latin-character glyphs to be more cohesive with the letters."

Units per 1000 at the Regular (400). A rule that sets a straight stroke, a hairline or a stem takes its number from
here, never from a loose literal; a value between two steps is a taper or a junction (read by audit_rays), not a step.
The masters carry each step by its own law (bold.py: stems by f, thins by ft, sign strokes 1 + 0.37 ft); this module
names the Regular's values only. The table is copied in the construction skill (`area-serif-construction`, "The
stroke ladder").

Where each value comes from (SKILL rule 2: measured, solved or the owner's). 0.90 (C5, the owner's picks C2 and S1 of
the contrast trials, build/r090/A2): every thin step times 53 / 43, the bar and the sign at their 0.89 share of the way
from the hairline to the stem; the thicks unchanged. 0.89's values in OLD.
- TIP 37: every serif's end (derive.TARGET_TIP; joins.TIP, END_MIN: no cut end thinner), 30 x 1.233.
- SMALL_HAIR 36: the small figures' hairline (S1), 0.55 of their stem; its own step, no longer the figures' share
  (charset.SMALL_HAIR_SHARE).
- THIN_DIAG 48: v w x y k's thin diagonal (balance.THIN_LOW), 39 x 1.233. 0.93 (C1, G21; 0.92 H-B): also the fraction slash family
  across itself (charset.FRACTION_BAR; the sign stroke until 0.91).
- HAIR 53: the lowercase hairline, o's top (0.68 of the stem).
- CAP_HAIR 58: the capitals' and the figures' hairline, the capitals' arms and thin diagonals (balance.CAP_ARM,
  THIN_CAP_DIAG), the currency bars, 47 x 1.233.
- BAR 59: the level bars: t f, H A's crossbars (balance.CAP_BAR), z's arms; 53 + 9 / 35 of the way to 78.
- SIGN 64: the sign stroke (every plain stroke outside the letters), 53 + 15 / 35 of the way to 78.
- NECK 39: a branch's true neck (parts.NECK_BRANCH; the run-in its 54 / 32 share), 0.74 of the hairline.
- SMALL_STEM 66: the small figures' stem (S1), 0.77 of the figures' 86.
- THICK_DIAG 74: v w x y k's thick diagonal; the figures' flat strokes stand at 73, the @'s a's stem at 74.
- STEM 78: n's stem.
- ROUND 82: o's side at its widest.
- CAP_STEM 86: H's stem.
- CAP_ROUND 92: O's side at its widest.
"""

# 0.90 (C5): the owner's pick of the contrast trials, C2 (thin steps x 1.233 = 53 / 43, bar and sign kept at their
# share of the way from the hairline to the stem) and S1 (small-figure stem 66). The 0.89 values are kept in OLD for
# the shares that rules wrote against them (an owner's number set against a step keeps its share of the step).
OLD = dict(TIP=30, SMALL_HAIR=39, THIN_DIAG=39, HAIR=43, CAP_HAIR=47, BAR=52, SIGN=58, SMALL_STEM=72, NECK=32)
TIP = 37            # 30 x 53 / 43 = 37.0
SMALL_HAIR = 36     # S1: the small figures' own hairline, 0.55 of their stem (66 x 0.55 = 36.3)
THIN_DIAG = 48      # 39 x 1.233 = 48.1
HAIR = 53           # C2: the lowercase hairline (o's top), 0.68 of the stem
CAP_HAIR = 58       # 47 x 1.233 = 58.0
BAR = 59            # 53 + 9 / 35 x (78 - 53) = 59.4
SIGN = 64           # 53 + 15 / 35 x (78 - 53) = 63.7
NECK = 39           # a branch's true neck (parts.NECK_BRANCH): 0.74 of the hairline, 32 x 1.233 = 39.5
SMALL_STEM = 66     # S1: the small figures' stem (0.77 of the figures' 86)
SMALL_ROUND = 71    # 0.90 (C5): a family's step, not a rule's input: the small figures' round sides (⁰ ⁶ ⁸ ⁹ and their
                    # inferiors, the fractions' 0 6 8 9, % ‰ zeros: 69 to 72, 20+ glyphs) stand as the figures' rounds do
                    # over their stem: 66 x 92 / 86 = 70.6
THICK_DIAG = 74
STEM = 78
ROUND = 82
CAP_STEM = 86
CAP_ROUND = 92

STEPS = [("tip", TIP), ("small-figure hairline", SMALL_HAIR), ("thin diagonal", THIN_DIAG), ("lowercase hairline", HAIR),
         ("capital / figure hairline", CAP_HAIR), ("lowercase bar", BAR), ("sign stroke", SIGN),
         ("small-figure stem", SMALL_STEM), ("small-figure round", SMALL_ROUND), ("thick diagonal / figure flat", THICK_DIAG), ("lowercase stem", STEM),
         ("lowercase round", ROUND), ("capital stem", CAP_STEM), ("capital round", CAP_ROUND)]


def nearest(w):
    """The step nearest a reading: (name, units)."""
    return min(STEPS, key=lambda s: abs(s[1] - w))
