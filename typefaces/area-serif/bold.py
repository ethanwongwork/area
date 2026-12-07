"""Area Serif: the Bold master, made from the Regular's own points by rule.

Nothing here draws. A glyph's on-curve points sit on a set of x positions and a set of y positions (its knots).
`read` finds, on the Regular, which pairs of knots are the two edges of a stroke, which are the two sides of a
counter, which are a serif's reach and which are a stroke's end; `targets` gives each its Bold size from ONE number,
the lowercase stem (`vector`); `solve` moves the knots so every stroke is exactly its target and everything else
changes as little as it can, in proportion to its length (a 7-unit corner stays 7, a long stem takes up the slack).
Heights are pinned. Handles are never placed: a curve is carried into the box its two nodes now span, so its
tension and the direction it leaves each node are the Regular's, which is what keeps every instance between the
masters free of kinks.

docs/research/serif-typeface-2026-11-10/bold-master-plan.md has the measurements behind every number.
"""
import math

import numpy as np

import ladder as LD

REG_STEM = 78
STEM = 140                        # the Bold's lowercase stem: the one number (128 is `bold.vector(128)`)
STEM_REF = 140                    # the stem the references' ratios were read at
# Gains when the lowercase stem gains 62. Mean of Georgia Pro's and Serrif's Bold / Regular, on Area's Regular.
THICK = dict(straight=62, round=64)        # stems 78 > 140 and 86 > 148; round strokes 82 > 146 and 92 > 156
THIN_UPRIGHT = 1.32                        # upright hairlines (N's, M's): 1.10 to 1.25, 1.42 to 1.48
# 0.90 (D): the laws below that were keyed by the 0.89 Regular's thin values read the ladder by name; each class keeps
# its 0.89 growth (Bold over Regular): the hairline 43 > 53 (1.233), the capital hairline 47 > 59 (1.255), an arch at its
# top 50 > 66 (1.32), H's bar 49 > 65 (1.327). The 0.90 Regular's thin steps are 0.89's x 53 / 43 (ladder.py, C5):
# hairline 53, capital hairline 58, arch 62 (parts.ARCH; n's reads 60 across its top: ARCH_READ)
HAIR_GROWTH = {"hair": 53 / 43, "cap_hair": 59 / 47, "arch": 66 / 50}
HAIR = {LD.HAIR: LD.HAIR * HAIR_GROWTH["hair"], LD.CAP_HAIR: LD.CAP_HAIR * HAIR_GROWTH["cap_hair"]}
ARCH_READ = (LD.HAIR + 6, LD.HAIR + 10)       # 59 to 63: an arch's top as the level scan reads it in a glyph with a branch
CAP_STEM, CAP_HAIR, LC_HAIR = 86, LD.CAP_HAIR, LD.HAIR      # the ladder's capital stem and the hairlines (construction skill)
HAIR_RATIO = 1.24                          # any other curved thin stroke
BAR = {LD.BAR: LD.BAR * 65 / 49}           # H's bar (0.89: 49 > 65; 0.90: the ladder's bar, 59)
LEVEL = 1.33                               # arms and other straight level strokes (46 > 61)
TIP = 41 / 30                              # serif tips and a flag's end (Georgia Pro 39.5, Serrif 44.4 at Bold;
#                                            34, Libre Baskerville's step, is under both: `vector(140, tip=34)`)
FOOT = 0.95                                # a serif's reach from its stem (Georgia Pro 1.05, Serrif 0.85)
INWARD = dict(straight=0.34, round=0.53)   # of the ink gained, the share the counter gives up
BEARING = 0.80                             # side bearings (n: Georgia Pro 0.71, Serrif 0.90)
DOT = 1.51                                 # i's dot; its centre holds
DOT_ALONE = dict(mark=1.38, point=1.47)     # a dieresis's dots (Georgia Pro 1.34, Serrif 1.42); the period (1.43, 1.52)
# 0.87 (W2): a punctuation dot stands on its line and grows from it, as the references' do (the period's bottom: Crimson
# Pro -10 at 300 to 800, Noto Serif JP -14 to -17; Area's grew about its centre, +1 / -10 / -39 at 300 / 400 / 800,
# where o's overshoot stays -10). OVERSHOOT is o's ymin, the same in every master (Light, Regular, Bold: -10). A dot
# whose bottom is there holds it (. : … ! ?); a punctuation dot that is its glyph's top holds its top (¡ ¿, the
# upright ones turned within their box, whose stroke's top, 721, holds; the colon's upper dot, 310 to 434: the Regular's
# colon is its own mirror about 212, the lower dot turned over, which `symmetric` keeps in every master: holding the
# upper dot's centre broke it, and the mirror moved both dots a unit and pressed the Light's lower dot 102 x 101;
# Crimson Pro's upper dot likewise keeps its top, 437 to 453 with its x-height; the semicolon's dot is the colon's);
# every other dot keeps its centre (i and j: the 0.76 decision, bold-master-plan.md, Georgia Pro's centre -12,
# Serrif's +7, and Crimson Pro's held at 608 from 300 to 800). One punctuation dot (hair.PUNCT_DOT, the Regular's 0.83 rule: . : ; ! ? and the comma's head are the
# period's 124): in every master each is the period's, DOT_ALONE["point"] (the ! ? ; dots took the i's DOT, 188 at
# the Bold beside the period's 182).
OVERSHOOT = -10
# 0.87 (W2): the comma in the masters (comma_master). Its head is the period's dot: the Regular's head (2 x (top
# node - left node) = 124, the period's; its top 120, the period's 114 + 6, its foot 0) scales by the period's ratio
# about the point that keeps the top at the period's top + 6 (y = -4: -4 + 124 s = -10 + 124 s + 6 at every s), its
# x the head's centre (the top node's). The tip's cut takes the serif tip's law (v["tip"]); the cut's middle lies
# off the head's anchor by the Regular's offset times s ** COMMA_TAIL. COMMA_TAIL = 0.30: the tail's length (head
# foot to tip) against the head's size, Regular to heaviest, in the references (Crimson Pro 166 > 212 as its head
# 122 > 205: 0.47; Noto Serif JP 158 > 165 as 123 > 174: 0.12; mean 0.30; their tail over head falls 1.36 > 1.03
# and 1.28 > 0.95). The tail between head and tip is carried by the engine's rule (carry, keep_tangents): its
# thickness runs from the head's ratio at the crotch to the tip's at the cut.
COMMA_ANCHOR_Y = -4
COMMA_TAIL = 0.30
# 0.87 (W2): with the dot on its line, the white between it and the stroke over it (! ?; under it, ¡ ¿) is set by its
# own law, not left to the dot's growth (the dot grown upward from -10 took the !'s white 75 > 17 at the Bold). The
# references raise the stroke's end as the dot grows (Crimson Pro ! and ? 182 > 240, Noto Serif JP 217 > 254 and
# 213 > 242), the white Regular to heaviest x 0.643, 0.643 (Crimson Pro ! ?), 0.832, 0.752 (Noto ! ?): mean 0.718;
# Regular to 300 x 1.086, 1.086, 1.027, 1.046: mean 1.061. The white is the Regular's times the master's ratio, the
# stroke's end (its nodes within DOT_WHITE_END of its extreme, the cut and its corners, their handles with them)
# moved to it; the white law's counters do not cover it (white.Law.narrow: 75 and 102 are over twice the floor).
DOT_WHITE = dict(bold=0.718, light=1.061)
DOT_WHITE_END = 8
# owner round 8 (0.82): parts whose shape is the owner's pick over curvecheck; the masters' curvature evening
# (loops.even_part) leaves them as built (g.ss02: 0.80's tail, charset form E)
G_OWNER_SHAPE = {"g.ss02"}
Y_THIN = ("y",)                 # 0.89 (W0): loops.y_thin in every master (bold_font, the tails), as in the Regular
BALL = 1.40                                # a ball terminal's width (a 1.43, c 1.49, f 1.34, r 1.29: the two's mean)
SPINE = 58                                 # the spine of s and S across itself (84 > 142, 95 > 154: 1.70 and 1.61)
# A round stroke thinner than a stem gains a multiple of what the o's round stroke gains (bold_diag.py, level cut at
# the stroke's extreme). The turns of s: Georgia Pro 1.22 and 1.36, Serrif 1.22 and 1.23, mean 1.26: in both Bolds
# the turns reach the o's weight (188 and 200 beside 191; 177 and 182 beside 180). The sides of g's loop: Georgia
# Pro 0.91 and 1.00, Serrif 0.55 and 1.74, mean 1.05.
SUB_ROUND = dict(turn=1.26, loop=1.05)
ROUND_STROKE = 82                          # the lowercase round stroke at its widest (o's sides), the THICK["round"] base
LEVEL_THICK = 1.57                         # g's loop at its top, 81 > 127 (Georgia Pro 1.38, Serrif 1.75); Q's tail by the same
# Signs (bold_signs.py). A sign's own stroke (Area 52: hyphen, dashes, plus, equals, slash, bar; 54 on less-than):
# hyphen 1.39 and 1.44, dashes 1.28 and 1.44, plus 1.28 to 1.42, equals 1.29 and 1.43, slash 1.37 and 1.37, bar 1.35
# and 1.43, less-than 1.33 and 1.43 (Georgia Pro, Serrif). Mean 1.37.
SIGN = 1.37
# 0.84 (Regular pass 6, item 3): a straight sign stroke is the ladder's sign stroke (58; it was the minus's 52, read
# 50 to 55): the band the sign law reads, ahead of the upright signs' bracket law
SIGN_BAND = (LD.CAP_HAIR + 2, LD.SIGN + 1)
# 0.90 (D): the band was (50, 60) about 0.89's sign 58, under it the capital hairline 47 (out) and over the bar 52 (in);
# with the bar 59 and the capital hairline 58 one step apart, the band is the sign's own (60 to 65): the small figures'
# stem 66 (0.89: 72) stays out of it, as it was
# 0.90 (D): where a tip ends and a stroke begins, by the ladder (0.89: 36 level, 35 upright, about its tip 30): the tip
# 37 and the ends the scan reads 37 to 39 (u d's foot 38, ɲ ɽ 39) on the tip's law; upright from 38 a thin upright
TIP_READ = LD.TIP + 3
TIP_READ_X = LD.TIP + 1
# 0.90 (D): a thin diagonal is the lowercase's below the step between THIN_DIAG 48 and CAP_HAIR 58 (0.89: 44, between 39
# and 47); a diagonal is thick from 66 (0.89: 64, over the signs' and capitals' slashes at 58, which are now 64 and 65)
DIAG_LC = LD.HAIR + 1
DIAG_THICK = LD.SIGN + 2
# An upright stroke lighter than a stem in a sign (bracket 73, brace 73): bracket 1.76 and 1.75, brace 1.80 and 1.79.
SIGN_UPRIGHT = 1.77
BULLET = 1.22                              # the bullet's width: 1.20, 1.24
NECK = 1.22                                # a branch's neck grows as the hairline does
ZONES = (0, 520, 712, 780, -224)
MATCH = 1.0                                # a scan line's ink edge within this of a knot is that knot's edge
RUN = 10                                   # and for at least this many units, to be a stroke or a counter


# 0.80, the Light master: the same engine run below the Regular (f under 0). Thick parts follow the stem as they do
# towards the Bold. Thin parts do not: a Bold's hairline gains little (contrast rises), and a Light's gives up
# more of what the stem does (contrast nearly holds). tools/light_refs.py, Light over Regular on six faces (Georgia
# Pro, Serrif, Source Serif 4, Literata, Newsreader, Merriweather):
#   n's stem        0.629 0.792 0.576 0.763 0.674 0.766   mean 0.700   Area 78 > 55
#   o's hairline    0.947 0.902 0.643 0.846 0.666 0.912   mean 0.819
#   H's bar         0.909 0.886 0.664 0.810 0.680 0.854   mean 0.800
#   a serif's tip   0.919 0.856 0.714 0.778 0.751 0.870   mean 0.815
#   i's dot         0.656 0.878 0.670 0.815 0.796 0.868   mean 0.781
#   n's advance     0.970 0.981 0.998 0.973 0.972 0.985   mean 0.980
#   a foot's reach  0.986 1.040 1.133 1.000 1.000 1.054   mean 1.036
# At stem 55 the thick parts' share of the Bold's step is f = -0.371. The share that brings each thin part to its
# ratio: the hairline -0.78, other curved thins -0.75, upright thins -0.57, the bar -0.61, level strokes -0.61, the
# tip -0.50: mean -0.64, which is LIGHT_THIN times f. The dot wants -0.43 and the reach and the advance come out at
# 1.02 and 0.98 on f itself, so those stay on f.
LIGHT_STEM = 55
LIGHT_THIN = 1.72
# 0.82 (owner round 8, axis B): the Thin master (stem 32, weightaxis.THIN_STEM). Run on to stem 32, the law above (a
# thin part's Bold gain run backwards, ft = 1.72 f) gives the hairline 30.2 against the stem's 32: contrast 1.06,
# almost monoline, under every reference's lightest weight (stem / o's thinnest: Literata 200 1.22, Source Serif 4 200
# 1.42, Crimson Pro 200 1.42, Serrif 100 1.50, Newsreader 200 1.95; median 1.42). Below the Light's stem a letter's
# thin stroke (hairlines and every curved thin, H's and E's bars and arms, e's bar, the upright and the slanted thins,
# the arm-crotch and neck floors that read the hairline) is the Light's value times (stem / 55) ** K_THIN: continuous
# with the Light at 55 (which does not change) and monotone to the Thin. K_THIN from the contrast wanted at the Thin,
# 1.46 (half way between the references' lightest median, 1.42, and Serrif 100's 1.50, the one real 100): the Light's
# hairline 36.6 > 21.9 at 32, stem / hairline 1.46 (the Light's own 1.50). The references' own exponent from their 300
# to their lightest is lower (o's thinnest: median 0.54, 0.35 to 1.01; build/weightscale/thinparts.py), because their
# 300 has more contrast to give up (Serrif 2.27, Source Serif 4 1.69, Literata 1.45, Newsreader 1.95, Crimson Pro 1.59)
# where Area's Light has 1.50. The parts that are ends, not strokes, keep the law above, which already lands on the
# references' own exponent below 300 (thinparts.py medians): the serif tip (Area 0.67 at 32, references 0.57, 0.33 to
# 0.92: tip 16.0, 0.74 of the hairline, references 0.70 to 1.09), the branch neck (0.33, references 0.33: 23.0), the
# dot (on f: 0.49, references 0.49), the period and a dieresis (0.44 / 0.45, references 0.60, 0.47 to 0.72), the sign
# strokes (the minus's 1 + 0.37 ft: 0.68, references 0.77, 0.39 to 1.07: hyphen 27.4, 0.86 of the stem, references
# 0.84 to 1.04 at their lightest) and the small signs (SIGN_K)
K_THIN = 0.95


def vector(stem=STEM, **over):
    f = (stem - REG_STEM) / (STEM_REF - REG_STEM)
    ft = f if f >= 0 else f * LIGHT_THIN
    v = dict(stem=stem, f=f, ft=ft, tip=1 + (TIP - 1) * ft, foot=1 - (1 - FOOT) * f, bearing=1 - (1 - BEARING) * f,
             dot=1 + (DOT - 1) * f, neck=1 + (NECK - 1) * ft,
             ftL=(LIGHT_STEM - REG_STEM) / (STEM_REF - REG_STEM) * LIGHT_THIN)    # 0.82: ft at the Light (thin_law)
    if "tip" in over:
        v["tip"] = over["tip"] / 30
    return v


def thin_law(v, law):
    """A letter's thin stroke in this master (0.82, axis B): law(ft), the law above, down to the Light's stem; under it
    the Light's value times (stem / LIGHT_STEM) ** K_THIN. law: ft -> the part's size (or ratio)."""
    if v["stem"] >= LIGHT_STEM:
        return law(v["ft"])
    return law(v["ftL"]) * (v["stem"] / LIGHT_STEM) ** K_THIN


# 0.89 (W56): the Light's thin parts that are not hairlines thin with the hairline, not faster. Run backwards as
# 1 + (r - 1) ft (ft = 1.72 f), each thin class's Bold ratio r gave it its own exponent towards the Light (k = ln(part
# ratio) / ln(55 / 78), refs/measure.py on 0.89 W4): serif tip 0.76, H's bar 0.65, E's arms 0.70, t f bars 0.65 to
# 0.68, A's thin diagonal 0.61, N's thin upright 0.65, where the o's hairline thins at 0.43 (37.0 / 43 at 300). The
# references' Light side (300 against 400, same instrument, refs/refs.tsv): serif tip Crimson Pro 0.39 / 0.46 (n / H),
# Noto Serif JP 0.10 / 0.13; H's bar 0.45 / 0.14; E's arms 0.30 to 0.35 / 0.07 to 0.13; t f bars 0.41 / 0.10; A's thin
# 0.42 / 0.15. Towards the Light a letter's thin part (the serif tip and any end read as one, the bars, arms and level
# strokes, the thin uprights, the thin diagonals) is the Regular's times (stem / 78) ** LIGHT_THIN_K, the o
# hairline's own exponent at the Light (0.43: 43 > 37.0 at stem 55): tip 30 > 25.8, H's bar 49 > 42.2, E's arms 46 >
# 39.6, t f bars 52 > 44.7, A's thin 49 > 42.1. The hairlines themselves (HAIR, HAIR_RATIO) keep the policy, and the
# Bold side keeps its laws: the change runs only where f < 0. Signs (SIGN, SIGN_K), marks and the comma keep theirs.
LIGHT_THIN_K = 0.43


def letter_thin(v):
    """True when this glyph's thin parts take the letters' Light law (thin_part): not a sign, a small sign or a mark."""
    return v.get("sub") not in ("sign", "small sign") and not v.get("mark") and not v.get("hooked")


def thin_part(v, r):
    """A letter's thin part as a ratio of the Regular's, its Bold ratio r: towards the Bold 1 + (r - 1) ft; towards the
    Light (stem / 78) ** LIGHT_THIN_K; under the Light's stem as thin_law."""
    return thin_law(v, lambda ft: 1 + (r - 1) * ft if ft >= 0
                    else (1 + (STEM_REF - REG_STEM) * ft / (LIGHT_THIN * REG_STEM)) ** LIGHT_THIN_K)


# 0.89 (W56): a letter whose slanted stroke runs into a tilted ball (Khook Nhookleft Rtail Whook Yhook florin whook yhook:
# a straight diagonal and a tilted ball in one glyph, a hook curvecheck.hook_regions reads; y's tail is a REGION) keeps the 0.80 Light thins (letter_thin False). On the
# Light thin law its hook came out of the engine with more curvature faults (Khook 2 > 3, Whook 3 > 5, yhook 1 > 2)
# and the hooks' evening (loops.even_part) left 1 to 2 of them (hooks-light, W56a); with the diagonals and tips on
# the old law the evening clears them as before (build/axis087/W56/tools/hooktest.py). Held for W7: the hook's
# solve on the thicker Light diagonal.
def hooked_diagonal(contours):
    body = [P for P in contours if not is_dot(P)]
    if not body or not any(q[2] is not None for P in body for q in P):
        return False
    try:
        return bool(tilted_balls(body)) and bool(diagonals(body, polys(body)))
    except Exception:                                          # noqa: BLE001  a reading that fails is no hook
        return False


def tip_of(v):
    """The serif tip's ratio in this master: the letters' Light law towards the Light (thin_part), v["tip"] otherwise."""
    return thin_part(v, TIP) if v["f"] < 0 and letter_thin(v) else v["tip"]


# ---------------------------------------------------------------- reading the Regular

def _bez(p, t):
    u = 1 - t
    return tuple(u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k] for k in (0, 1))


def segments(P):
    """[(i, [handle indices], j)] round a closed contour, lines included (no handles)."""
    on = [i for i, p in enumerate(P) if p.type is not None]
    out = []
    for k, i in enumerate(on):
        j = on[(k + 1) % len(on)]
        mid, q = [], (i + 1) % len(P)
        while q != j:
            mid.append(q)
            q = (q + 1) % len(P)
        out.append((i, mid, j))
    return out


def polys(contours, step=1.5):
    """contours: [[(x, y, type, smooth)]]. Closed polylines."""
    out = []
    for P in contours:
        class _P:                                           # segments() reads .type
            def __init__(s, q):
                s.type = q[2]
        poly = []
        for i, mid, j in segments([_P(q) for q in P]):
            a = P[i][:2]
            if not mid:
                poly.append(a)
                continue
            pts = [a] + [P[m][:2] for m in mid] + [P[j][:2]]
            if len(pts) != 4:
                raise ValueError("not a cubic")
            n = max(2, int(math.ceil(sum(math.dist(pts[k], pts[k + 1]) for k in range(3)) / step)))
            poly += [_bez(pts, k / n) for k in range(n)]
        out.append(poly)
    return out


def scan(polys_, v, ax):
    """Ink spans along the line where coordinate `ax` equals v (non-zero winding): [(lo, hi)] on the other axis."""
    hits = []
    v += 0.0137
    o = 1 - ax
    for c in polys_:
        n = len(c)
        for i in range(n):
            a, b = c[i], c[(i + 1) % n]
            a0, b0 = a[ax], b[ax]
            if (a0 <= v < b0) or (b0 <= v < a0):
                t = (v - a0) / (b0 - a0)
                hits.append((a[o] + t * (b[o] - a[o]), 1 if b0 > a0 else -1))
    hits.sort()
    spans, w, st = [], 0, None
    for x, d in hits:
        if w == 0:
            st = x
        w += d
        if w == 0 and st is not None and x - st > 0.3:
            spans.append((st, x))
    return spans


def _longest(vals, step):
    """The longest run of consecutive scan positions: (length in units, lo, hi)."""
    best, lo = (0, None, None), None
    prev = None
    for v in vals:
        if prev is None or v - prev > step * 1.5:
            lo = v
        if v - lo + step > best[0]:
            best = (v - lo + step, lo, v)
        prev = v
    return best


def read_axis(polys_, knots, ax, lo, hi, step=2.0):
    """Strokes and counters across one axis. ax = 1 scans level lines (strokes between x knots), ax = 0 upright
    lines (strokes between y knots). {(ka, kb): {"run": units, "at": (lo, hi), "straight": bool}}."""
    def near(x):
        return [k for k in knots if abs(k - x) <= MATCH]
    strokes, gaps = {}, {}
    v = lo + 1.0
    while v < hi:
        sp = scan(polys_, v, ax)
        m = [(near(a), near(b)) for a, b in sp]
        for (A, B), (a, b) in zip(m, sp):
            for ka in A:
                for kb in B:
                    if kb > ka:
                        strokes.setdefault((ka, kb), []).append((v, abs(a - ka), abs(b - kb)))
        for k in range(len(sp) - 1):
            for ka in m[k][1]:
                for kb in m[k + 1][0]:
                    if kb > ka:
                        gaps.setdefault((ka, kb), []).append((v, abs(sp[k][1] - ka), abs(sp[k + 1][0] - kb)))
        v += step
    out = []
    for d in (strokes, gaps):
        res = {}
        for key, rows in d.items():
            n, a, b = _longest([r[0] for r in rows], step)
            if n >= RUN:
                run = [r for r in rows if a <= r[0] <= b]
                da, db = sum(r[1] for r in run) / len(run), sum(r[2] for r in run) / len(run)
                res[key] = {"run": n, "at": (a, b), "straight": (da < 0.05, db < 0.05), "off": da + db}
        for key in sorted(res, key=lambda k: res[k]["off"]):     # two knots a unit apart: the edge is the nearer
            if key not in res:
                continue
            for other in list(res):
                if other != key and abs(other[0] - key[0]) <= MATCH and abs(other[1] - key[1]) <= MATCH \
                        and res[other]["at"][0] <= res[key]["at"][1] and res[key]["at"][0] <= res[other]["at"][1]:
                    del res[other]
        out.append(res)
    return out


def one_stroke(found, reach=20):
    """A stroke read twice because one of its edges has two nodes a little apart (a stem that tapers by two units, a
    bar whose top steps): the longer reading is the stroke; the other edge's second node keeps its distance from
    the first. Returns (strokes, [(knot, knot)] to keep)."""
    keys = sorted(found, key=lambda k: -(found[k].get("run") or 0))
    keep, drop = [], set()
    for i, k in enumerate(keys):
        if k in drop:
            continue
        for o in keys[i + 1:]:
            if o in drop:
                continue
            if k[0] == o[0] and 0 < abs(k[1] - o[1]) <= reach:
                drop.add(o)
                keep.append(tuple(sorted((k[1], o[1]))))
            elif k[1] == o[1] and 0 < abs(k[0] - o[0]) <= reach:
                drop.add(o)
                keep.append(tuple(sorted((k[0], o[0]))))
    return {k: v_ for k, v_ in found.items() if k not in drop}, keep


def end_caps(contours):
    """A stroke's squared end with softened corners: node, corner curve, short straight, corner curve, node.
    [(axis the stroke's thickness lies on, lo, hi)]."""
    out = []
    for P in contours:
        on = [q for q in P if q[2] is not None]
        n = len(on)
        for i in range(n):
            a, b, c, d = on[i], on[(i + 1) % n], on[(i + 2) % n], on[(i + 3) % n]
            for ax in (0, 1):                               # the short straight runs along axis 1 - ax...
                o = 1 - ax
                if b[ax] == c[ax] and 4 <= abs(b[o] - c[o]) <= 60 and abs(a[ax] - b[ax]) <= 9 and abs(d[ax] - c[ax]) <= 9 \
                        and a[ax] == d[ax] and a[ax] != b[ax] and abs(a[o] - b[o]) <= 12 and abs(d[o] - c[o]) <= 12:
                    out.append((o, min(a[o], d[o]), max(a[o], d[o])))
    return out


def corners(contours):
    """Softened corners (a curve no more than 9 units each way): [(axis, lo, hi)]. They keep their size."""
    out = set()
    for P in contours:
        class _Q:
            def __init__(s, q):
                s.type = q[2]
        for i, mid, j in segments([_Q(q) for q in P]):
            a, b = P[i], P[j]
            if mid and 0 < abs(a[0] - b[0]) <= 9 and 0 < abs(a[1] - b[1]) <= 9:
                for ax in (0, 1):
                    out.add((ax, min(a[ax], b[ax]), max(a[ax], b[ax])))
    return out


def extreme_pairs(contours, polys_, ax, reach=8, apart=80):
    """Strokes between two facing extremes that do not sit over each other (an arch: its counter's top and its own
    top are 42 units apart on n). ax = 1: level extremes, strokes between y knots. [(lo, hi)]."""
    o = 1 - ax
    ext = []
    for P in contours:
        n = len(P)
        for i, q in enumerate(P):
            if q[2] is None or not q[3]:
                continue
            a, b = P[i - 1], P[(i + 1) % n]
            if a[2] is None and b[2] is None and a[ax] == q[ax] == b[ax]:
                ext.append(q)
    out = set()
    for q in ext:
        for lo, hi in scan(polys_, q[o], o):
            for mine, far in ((lo, hi), (hi, lo)):
                if abs(mine - q[ax]) > 0.6:
                    continue
                cand = [e for e in ext if e is not q and abs(e[ax] - far) <= reach and abs(e[o] - q[o]) <= apart]
                if cand:
                    e = min(cand, key=lambda e: abs(e[ax] - far))
                    if 20 <= abs(e[ax] - q[ax]) <= 130:
                        out.add((min(e[ax], q[ax]), max(e[ax], q[ax])))
                elif 20 <= abs(far - q[ax]) < 64:              # a thin stroke whose other edge has no extreme (the
                    hit = (q[o], far) if ax == 1 else (far, q[o])   # foot of g's bowl): its nearest node stands for it
                    near = [e for P in contours for e in P if e[2] is not None and e is not q
                            and math.hypot(e[0] - hit[0], e[1] - hit[1]) <= 28 and abs(e[ax] - far) <= 12
                            and 20 <= abs(e[ax] - q[ax]) < 64]
                    if near:
                        e = min(near, key=lambda e: math.hypot(e[0] - hit[0], e[1] - hit[1]))
                        out.add((min(e[ax], q[ax]), max(e[ax], q[ax])))
    return sorted(out)


def roots(contours, polys_):
    """A thin stroke's root on a stem: two corners on one upright edge, the stroke's ink between them on one side
    and none above or below it there (the upper stroke of a's bowl where it enters the stem). [(y lo, y hi)]."""
    def ink(x, y):
        return any(a <= x <= b for a, b in scan(polys_, y, 1))
    corners_ = [q for P in contours for q in P if q[2] is not None and not q[3]]
    out = set()
    for i, p in enumerate(corners_):
        for q in corners_[i + 1:]:
            if p[0] != q[0] or not 25 <= abs(p[1] - q[1]) < 64:
                continue
            lo, hi = sorted((p[1], q[1]))
            ym = (lo + hi) / 2
            for d in (-5, 5):
                if ink(p[0] + d, ym) and ink(p[0] - d, ym) and not ink(p[0] + d, hi + 6) and not ink(p[0] + d, lo - 6) \
                        and ink(p[0] - d, hi + 6) and ink(p[0] - d, lo - 6):
                    out.add((lo, hi))
    return sorted(out)


def is_dot(P):
    xs, ys = [q[0] for q in P], [q[1] for q in P]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    return len(P) == 12 and 60 <= w < 262 and abs(w - h) <= 2 and not any(q[2] == "line" for q in P)


# ---------------------------------------------------------------- the Bold's sizes

def thick_gain(t, straight, v):
    return (THICK["straight"] if straight else THICK["round"]) * v["f"]


def x_target(t, straight, v):
    if t > 130:
        return None
    if v.get("fence") and THIN_READ <= t < 130:  # 0.89 (W4): FENCES' upright strokes, the signs' law (SIGN_K)
        return t * sign_ratio(v)
    if v.get("stemlike") and 35 <= t < 64 and (straight or v["f"] >= 0):   # 0.89 (W4): GLOTTALS' stem and bowl,
        return t * v["stemlike"]                 # in proportion to the stem (towards the Light the bowl's side keeps
        #                                          the thin law: in proportion its tilted side thinned to 0.55 of the
        #                                          Regular's across itself at (321, 373) on ɂ, audit_rays' light rule)
    if v.get("sub") == "small sign" and THIN_READ <= t < 130:   # 0.81: SIGN_K
        return t * sign_ratio(v)
    if v.get("sub") == "sign":
        if SIGN_BAND[0] <= t <= SIGN_BAND[1]:    # owner round 8 (0.82): a straight one the minus's own law (ft), level
            return t * (1 + (SIGN - 1) * (v["ft"] if straight else v["f"]))   # or upright (the plus's upright stroke
            #                                      was 44 beside its level 40 at 300); a curved one as before
        if SIGN_BAND[1] < t < 76:                # 0.90 (D): over the band (0.89: 56, under its sign 58)
            return t * (1 + (SIGN_UPRIGHT - 1) * v["f"])
    if v["f"] < 0 and (t >= 76 or (straight and t >= 64) or (t >= 56 and not straight and v.get("sub") in SUB_ROUND)):
        # 0.81, towards the Light: a thick part loses in proportion to itself, as the stem does (78 > 55). The
        # Bold's gains are amounts (the stem's 62, s's turns 1.26 of the round stroke's 64, measured on Bold
        # references); run backwards as amounts they took from a 60-unit turn what they take from a 78 stem, and
        # s's turns, j's tail, g's bowl thinned half as fast again as the stem (rays on the variable font, 0.81).
        return t * v["stem"] / REG_STEM
    if t >= 76 or (straight and t >= 64):
        return t + thick_gain(t, straight, v)
    if t >= 56 and not straight and v.get("sub") == "turn":
        # owner round 4: an S-turn lighter than a round stroke grows by the round strokes' ratio (82 > 146), not by
        # 1.26 of their amount: s's turns 62 > 143 (2.31) where Georgia Pro's grow 1.97 and Source Serif 4's 1.62 at
        # 0.75 of the height, and the top-right quarter of the s lost ink share 0.19 > 0.15 (references hold 0.20)
        return t * (1 + THICK["round"] / ROUND_STROKE * v["f"])
    if t >= 56 and not straight and v.get("sub", "loop") in SUB_ROUND:   # 0.90 (D): a sign's curved stroke under its
        return t + SUB_ROUND[v.get("sub", "loop")] * THICK["round"] * v["f"]   # band (58, 0.89's 47) is a thin one
    if t >= TIP_READ_X:                          # 0.90 (D): 35 until 0.89
        if v["f"] < 0 and letter_thin(v):        # 0.89 (W56): the letters' Light thins (thin_part)
            return t * thin_part(v, THIN_UPRIGHT)
        return thin_law(v, lambda ft: t * (1 + (THIN_UPRIGHT - 1) * ft))
    if t >= THIN_READ:                           # 0.81: an upright stroke thinner than a hairline (the asterisk's
        return t * tip_of(v)                     # arms, a small figure's hairline) follows the serif tip, as a level
    return None                                  # one under 36 always has (y_target); 0.80 left it to the slack


THIN_READ = 18                                   # thinner than this across is a corner or a sliver, not a stroke
# 0.81: a sign's parts that are not plain strokes (the asterisk's arms and their round ends, the daggers' stems,
# bars and ends, the small T and M of the trademark) change with weight by part(w) / part(400) = (stem(w) /
# stem(400)) ** SIGN_K, on both sides. Measured (tools/weight/sign_k.py, scan lines on Georgia Pro's Light, Regular
# and Bold and on Serrif, Crimson Pro, Literata, Source Serif 4, Newsreader, Merriweather, Lora at 300, 400, 700):
# asterisk arm 0.81 / 0.77 (Light side / Bold side medians), dagger stem 0.75 / 0.90, trademark's T 0.71 / 0.68;
# the mean of the six, 0.77. Those signs: SMALL_SIGNS (the signs the measure was made on and their kin), drawn at
# a size of their own with no part at a stem's weight. Georgia Pro holds its signs (0.26 to 0.47), Merriweather lets them run with the stem
# (0.6 to 1.1). Until 0.80 they took the letters' rules: a petal 60 wide gained the round stroke's 64 (a balloon at
# 700) and lost the hairline's share at 300 (the asterisk's arms 23 > 15).
SIGN_K = 0.77
SMALL_SIGNS = ("asterisk", "dagger", "daggerdbl", "trademark", "servicemark")
# 0.86 (pass D, fixlist 3.8): ™ ℠ are capitals at the superiors' size standing over the x-height: the letters' zone
# heights inside them are none of their lines, so a node of theirs on one is not held there (only their own top or
# bottom near a zone, as an overshoot, is). Once ™ stood on the superiors' flat top its T met its bar's underside at
# 712 exactly: held at the cap height while the bar grew down past it, the Bold turned a piece over and fell back to
# the Regular (pass C)
FREE_OF_ZONES = ("trademark", "servicemark")


def sign_ratio(v):
    return (v["stem"] / REG_STEM) ** SIGN_K


# 0.89 (W4): the fences ( ) [ ] { }: their upright strokes (73, the parentheses' 83) took the letters' rules (the
# upright signs' 1.77, the parentheses' stem gain 62: x1.75): k 0.92 to 0.97 against n's stem, where the references'
# fences run k 0.69 to 0.89 (build/axis087/W4/refs-strokes.txt: brackets Crimson Pro 0.83 / 0.88, Noto Serif JP 0.85 /
# 0.89; parentheses 0.82 / 0.87, 0.72 / 0.78; level scan at the middle, 300 / 800) and [ ] read 7.6 % darker than the
# lowercase at 800. They take the signs' law (SIGN_K 0.77, as ! and the daggers): x1.569 at the Bold, x0.764 at the
# Light. The brackets' arms stay on the minus's law (SIGN), and each fence keeps its top and bottom (the brackets'
# bottom ran 21 under the parentheses' at the Bold, 12 over at the Light)
FENCES = ("parenleft", "parenright", "bracketleft", "bracketright", "braceleft", "braceright")
# 0.89 (W4): the glottal stops ʔ ʕ ɂ Ɂ are ? drawn as a letter (charset.GLOTTALS): their stem and the hook's side, 45 to
# 50 across, read as thin uprights (1.32 at the Bold, 0.80 at the Light) while their letter neighbours' stems grow
# 1.795 / 0.705: ink x1.23 to x1.34 against the lowercase's x1.46 colour. Their stem and side grow as the stem of
# their case does (in proportion: stem / 78, the capital's cap_stem / 86); the ball and the foot serif keep the
# letters' ball and tip laws; the hook's root (where its curve leaves the stem) a branch's neck, NECK, as n's arch
# (tried in the stem's proportion: x1.82 at the Bold dropped the crotch into a wedge down the stem; withdrawn)
GLOTTALS = ("glottalstop", "glottalstopreversed", "Glottalstopsmall", "glottalstopsmall")


def glottal_hook(contours):
    """A glottal stop's hook root, (crotch y, floor y): the top of the stem's straight edge on the hook's side (an
    upright line over 100 long whose top is under the floor) and the counter's floor (a level line 5 to 60 long on
    the stem's other edge). The engine read no stroke between them (its two edges are a node each), so the root
    thinned towards the Bold (100 > 89 at the middle) and thickened towards the Light (> 105)."""
    P = contours[0]
    n = len(P)
    on = [i for i in range(n) if P[i][2] is not None]
    floor = next((P[i][1] for k, i in enumerate(on) if P[i][2] == "line" and P[on[k - 1]][1] == P[i][1]
                  and 5 < abs(P[on[k - 1]][0] - P[i][0]) < 60 and P[i][1] > 100), None)
    if floor is None:
        return None
    tops = []
    for k, i in enumerate(on):
        j = on[(k + 1) % len(on)]
        a, b = P[i], P[j]
        if P[j][2] == "line" and a[0] == b[0] and abs(a[1] - b[1]) > 100:
            top = max(a[1], b[1])
            if 100 < top < floor:
                tops.append(top)
    return (max(tops), floor) if tops else None


FIGURES = ("zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine")


def cap_stem(v):
    """The capital stem in this master by the straight thick law (x_target): 86 > 148 towards the Bold, in
    proportion to the lowercase stem towards the Light (86 > 60.6)."""
    return CAP_STEM + THICK["straight"] * v["f"] if v["f"] >= 0 else CAP_STEM * v["stem"] / REG_STEM


def eight_spine(contours):
    """0.89 (W56): 8's spine, the stroke between its two counters, has a straight edge on each (the lower counter's top,
    the upper's bottom, near parallel, 74 across in the Regular). The engine read it as a thick level thing that is
    no stroke and left it to the counters' knots, so it thinned as the weight rose: 84 / 74 / 57 at 300 / 400 / 800,
    where the references' grows with the stem (k 0.93 / 0.95 at 300, 0.83 / 0.99 at 800: Crimson Pro, Noto Serif JP,
    the middle run at the centre; build/axis087/W56/tools/figrefs.py). Returns the spine hints [(upper node, lower
    node)], each edge's two ends paired by side, or []: spine() moves each pair apart along the stroke's normal by
    the figures' law (its share of the capital stem, as fig_flat)."""
    edges = []
    for P in contours[1:]:
        n = len(P)
        for i, q in enumerate(P):
            j = (i + 1) % n
            if q[2] is not None and P[j][2] == "line" and abs(P[j][0] - q[0]) >= 30 and abs(P[j][1] - q[1]) < abs(P[j][0] - q[0]):
                edges.append(tuple(sorted((q[:2], P[j][:2]))))
    if len(edges) != 2:
        return []
    lo, up = sorted(edges, key=lambda e: e[0][1] + e[1][1])
    return [(up[0], lo[0]), (up[1], lo[1])]


def fig_flat(t, v):
    """Owner round 8 (0.82), item 12: a figure's flat stroke (2's base, 5's and 7's top bars, 73 in the Regular, 0.85
    of the capital stem: balance.fig_flats) keeps that share of the master's capital stem: 51.5 / 73 / 95 / 125.6 at
    300 / 400 / 550 / 700. It was read as 'a thick level thing that is not a stroke' and left to the slack (73 at
    every weight). Bar over stem growth at 700 0.96 (references: Serrif 0.92, Georgia Pro 1.00, Source Serif 4 0.80),
    at 300 1.00 (1.05, 1.22, 0.99)."""
    return t * cap_stem(v) / CAP_STEM


def fig_joins(R, N):
    """Owner round 8 (0.82), item 12. A curve leaving a figure's flat stroke at a corner on its inner edge (2's
    diagonal off its base) starts where its Regular tangent meets the master's inner edge: the engine lifts the
    corner with the bar's edge but keeps its x, so as the base thickened (73 > 126) the diagonal's foot thinned
    (audit_axis 51 > 34 at 700). The corner slides along the Regular's tangent by the bar's change; its handle keeps
    its height and lies on that tangent. Returns (contours, [moved corners])."""
    out, done = [list(P) for P in N], []
    ys = [q[1] for P in R for q in P if q[2] is not None]
    lo, hi = min(ys), max(ys)
    for ci, P in enumerate(R):
        n = len(P)
        for i, q in enumerate(P):
            if q[2] is None or q[3]:
                continue
            for side in (1, -1):
                h = (i + side) % n
                if P[h][2] is not None:
                    continue
                inner = [y for y in {q2[1] for q2 in P if q2[2] is not None} if 60 <= abs(y - lo) <= 80 or 60 <= abs(hi - y) <= 80]
                near = [y for y in inner if abs(q[1] - y) <= 3]
                if not near:
                    continue
                outer = lo if abs(near[0] - lo) < abs(near[0] - hi) else hi
                tx, ty = P[h][0] - q[0], P[h][1] - q[1]
                if abs(ty) < 1 or abs(tx) < 1 or (ty > 0) != (outer == lo):   # a slanted curve away from the bar
                    continue
                d = abs(N[ci][i][1] - outer) - abs(q[1] - outer)
                if abs(d) < 1:
                    continue
                Q = out[ci]
                nx = N[ci][i][0] + d * tx / abs(ty)
                Q[i] = (round(nx), N[ci][i][1]) + tuple(N[ci][i][2:])
                j = (i - side) % n                             # the bar's corner under it (2 units in the Regular)
                if P[j][2] is not None and P[j][0] == q[0] and abs(P[j][1] - q[1]) <= 3:
                    Q[j] = (round(nx), N[ci][j][1]) + tuple(N[ci][j][2:])
                hy = N[ci][h][1]
                Q[h] = (round(nx + (hy - N[ci][i][1]) * tx / ty), hy) + tuple(N[ci][h][2:])
                done.append(f"({q[0]},{q[1]}) {d:+.0f} > x {nx - N[ci][i][0]:+.0f}")
    return out, done


def y_target(t, straight, v):
    f = v["ft"]
    if v.get("fig") and straight and 64 <= t <= 130:
        return fig_flat(t, v)
    if t <= TIP_READ and abs(t - LD.SMALL_HAIR) > 0.5:   # 0.90 (D): 36 until 0.89; the small hairline (36, under
        #                                          the tip since C5) keeps the hairline's law, as its 39 did
        return t * (sign_ratio(v) if v.get("sub") == "small sign" and t >= THIN_READ else tip_of(v))
    if v.get("arch") and not straight and ARCH_READ[0] <= t <= ARCH_READ[1]:   # 0.90 (D): an arch's top, its 0.89 law
        return thin_law(v, lambda ft: t * (1 + (HAIR_GROWTH["arch"] - 1) * ft))
    if t >= DIAG_THICK and not (v.get("thin_level") and not straight and t < 72):   # a thick level stroke (0.90 (D):
        #                                          from 66; 0.89 64, over its sign 58: the sign stroke is now 64): only a curved one (the top of g's loop,
        return None if straight or t > 130 else t * (v["stem"] / REG_STEM if v["f"] < 0 else 1 + (LEVEL_THICK - 1) * v["f"])   # Q's tail); bold() lets through
        #                                          only those between two facing extremes
    if v.get("sub") == "sign" and straight and SIGN_BAND[0] <= t <= SIGN_BAND[1]:
        return t * (1 + (SIGN - 1) * f)
    if v.get("sub") == "small sign" and THIN_READ <= t <= 130:
        return t * sign_ratio(v)
    table = BAR if straight else HAIR
    if straight and v["f"] < 0 and letter_thin(v):   # 0.89 (W56): a letter's bar, arm or level stroke towards the
        return t * thin_part(v, table[t] / t if t in table else LEVEL)   # Light: thin_part (the hairlines keep theirs)
    if t in table:
        return thin_law(v, lambda ft: t + (table[t] - t) * ft)
    return thin_law(v, lambda ft: t * (1 + ((LEVEL if straight else HAIR_RATIO) - 1) * ft))


# Slanted strokes (bold_diag.py reads v y V A in each face, Regular and Bold).
# The opening between two slanted strokes gives up a share of what the two gain across: Georgia Pro 0.09, 0.16,
# 0.01, 0.03 (it widens the letter instead); Serrif 0.38, 0.39, 0.53, 0.43. Mean of the eight.
DIAG_INWARD = 0.25
# Owner round 3: two straight diagonals that cross and keep the Regular's angle (LEAN_KEEP_THICK) thicken about their
# centrelines, so each opening between them gives up half of what the two gain across: 0.5. The references' x and X
# measured 400 to 700 at 0.22 and 0.78 of the height: Source Serif 4 0.39 to 0.48, Georgia Pro 0.10 to 0.20 (Georgia
# flattens its strokes instead and widens the x 16%, Source 5%). The audit's opening target follows this rule.
DIAG_INWARD_CROSS = DIAG_INWARD    # owner round 5: the face's own share (the white law's 0.25) on the serif-end
#                                    openings; at 0.39 the x leaned -0.054 at 700, at 0.25 -0.045 (references -0.037
#                                    to -0.018), the audits passing at both
# Owner round 5: a crossed thick stroke turns this far from the Regular's angle where its ends pull it (radians; the
# references' x turns +1.0 and -2.2 degrees, Area's engine 6.3)
CROSS_TURN = 0.0                   # tried 0.006 (x's advance 0.990 of n's growth, lean -0.048) and 0.038 (1.134,
#                                    -0.080): turning the thick stroke widens the x and leans it; kept at the Regular's
# The flat where two slanted strokes meet outside (v's foot, A's head) is parts.VERTEX of its class's stem in the
# Regular (0.42: 33 and 36). The Bold keeps that rule on its own stems: 59 and 62. (The references' Bold flats
# are 0.57 and 0.39 of their stems on v, 0.54 and 0.54 on V; their Regulars 0.44 and 0.50.)
# Everything else about a slanted stroke follows parts.vertices, the Regular's construction: its thickness across
# itself is exact; its two edges are one line each, through the ends that stay (a serif end, a flat's end); a
# corner it makes with another straight edge is where the two lines meet, so a counter's vertex climbs, a crossing
# opens and an arm's end slides along its stem by geometry, with no number set for any of them.
DIAG = dict(thick_lc=59, thick_cap=60, thin_lc=1.27, thin_cap=1.32)
# Diagonals across themselves, Bold / Regular: v w x z thick 1.72 to 1.77 (Georgia Pro) and 1.82 to 1.86 (Serrif),
# thin 1.18 to 1.26 and 1.35 to 1.37; capitals thick 1.60 to 1.69 and 1.70 to 1.77, thin 1.10 to 1.25 and 1.42 to 1.48.


def diag_target(t, v):
    f = v["f"]
    if v.get("sub") == "small sign":
        return t * sign_ratio(v)
    if v.get("sub") == "sign" and SIGN_BAND[0] <= t <= SIGN_BAND[1]:
        return t * (1 + (SIGN - 1) * v["ft"])    # owner round 8 (0.82): a slanted plain stroke takes the minus's law
    if v.get("sub") == "sign" and f < 0:
        # axis round 2: towards the Light every slanted stroke of a sign takes the sign law, as its plain strokes do
        # (✓'s 66-unit stroke was read as a letter's thick diagonal, which loses a fixed 22 units: 0.666 of 400 at
        # 300; ⌦ and ⌫ 0.606, against the stem's 0.705)
        return t * (1 + (SIGN - 1) * f)
    if t >= DIAG_THICK and v.get("fig"):
        # 0.89 (W56): a figure's thick diagonal (7's: 68, 0.79 of the capital stem, the owner's) keeps that share of
        # the master's capital stem, as its flat strokes do (fig_flat): 48.0 / 68 / 117.2 at 300 / 400 / 800. As a
        # capital's diagonal it gained 60 a unit of f (127.6 at 800, 0.86 of the stem) and lost 22 at 300 (45.9)
        return t * cap_stem(v) / CAP_STEM
    if t >= DIAG_THICK:
        return t + (DIAG["thick_lc"] if t < 80 else DIAG["thick_cap"]) * f
    if f < 0 and letter_thin(v):                 # 0.89 (W56): a letter's thin diagonal towards the Light (thin_part)
        return t * thin_part(v, DIAG["thin_lc"] if t < DIAG_LC else DIAG["thin_cap"])
    return thin_law(v, lambda ft: t * (1 + ((DIAG["thin_lc"] if t < DIAG_LC else DIAG["thin_cap"]) - 1) * ft))


def diagonals(contours, polys_, tmax=130):
    """Slanted strokes: two straight edges, near parallel, with ink between. [(e1, e2, thickness)], an edge being
    its two nodes, e1 the left one."""
    edges = []
    for P in contours:
        on = [q for q in P if q[2] is not None]
        idx = [i for i, q in enumerate(P) if q[2] is not None]
        for k in range(len(on)):
            i, j = idx[k], idx[(k + 1) % len(on)]
            if (j - i) % len(P) != 1:
                continue
            a, b = on[k], on[(k + 1) % len(on)]
            dx, dy = b[0] - a[0], b[1] - a[1]
            if math.hypot(dx, dy) >= 70 and abs(dx) >= 12 and abs(dy) >= 30:
                edges.append((a[:2], b[:2]) if a[1] < b[1] else (b[:2], a[:2]))

    def x_at(e, y):
        return e[0][0] + (y - e[0][1]) * (e[1][0] - e[0][0]) / (e[1][1] - e[0][1])

    def ink(x, y):
        return any(a <= x <= b for a, b in scan(polys_, y, 1))
    out = []
    for i, e1 in enumerate(edges):
        for e2 in edges[i + 1:]:
            s1 = (e1[1][0] - e1[0][0]) / (e1[1][1] - e1[0][1])
            s2 = (e2[1][0] - e2[0][0]) / (e2[1][1] - e2[0][1])
            if abs(math.atan(s1) - math.atan(s2)) > 0.12:
                continue
            lo, hi = max(e1[0][1], e2[0][1]), min(e1[1][1], e2[1][1])
            if hi - lo < 30:
                continue
            ym = (lo + hi) / 2
            xa, xb = x_at(e1, ym), x_at(e2, ym)
            L, R = (e1, e2) if xa < xb else (e2, e1)
            h = abs(xb - xa)
            t = h / math.sqrt(1 + ((s1 + s2) / 2) ** 2)
            if 25 <= t <= tmax and ink((xa + xb) / 2, ym) and ink(min(xa, xb) + 2, ym) and ink(max(xa, xb) - 2, ym) \
                    and not ink(min(xa, xb) - 3, ym) and not ink(max(xa, xb) + 3, ym):
                out.append((L, R, t))
    return out


def slant_measure(st, at):
    """A slanted stroke across itself at the middle of its length, and how much wider it is at its upper end than
    its lower (its taper), from where `at` puts its nodes: a line through each edge's two farthest nodes."""
    def line(es):
        ns = sorted({at(q) for e in es for q in e}, key=lambda q: q[1])
        m = (ns[-1][0] - ns[0][0]) / (ns[-1][1] - ns[0][1])
        return m, ns[0][0] - m * ns[0][1], ns[0][1], ns[-1][1]
    (ml, cl, a0, a1), (mr, cr, b0, b1) = line(st["L"]), line(st["R"])
    lo, hi = max(a0, b0), min(a1, b1)
    if hi <= lo:
        lo, hi = min(a0, b0), max(a1, b1)
    cos = 1 / math.sqrt(1 + ((ml + mr) / 2) ** 2)
    w = lambda y: ((mr * y + cr) - (ml * y + cl)) * cos    # noqa: E731
    return w((lo + hi) / 2), (mr - ml) * cos * 100             # the taper: units wider per 100 units of height


def _adjacent(contours):
    """node -> (previous node, joined by a straight line?, next node, joined by a straight line?)."""
    adj = {}
    for P in contours:
        idx = [i for i, q in enumerate(P) if q[2] is not None]
        n = len(idx)
        for k, i in enumerate(idx):
            pi, ni = idx[k - 1], idx[(k + 1) % n]
            adj[P[i][:2]] = (P[pi][:2], (i - pi) % len(P) == 1, P[ni][:2], (ni - i) % len(P) == 1)
    return adj


def slant_strokes(dg):
    """Slanted strokes whole: an edge cut in two by a crossing stroke or a bar is one line. [{"L": [edges],
    "R": [edges], "t": thickness, "m": lean (dx / dy)}]."""
    edges = sorted({e for L, R, t in dg for e in (L, R)})
    group = {e: i for i, e in enumerate(edges)}
    for i, a in enumerate(edges):
        for b in edges[i + 1:]:
            d = (a[1][0] - a[0][0], a[1][1] - a[0][1])
            n = math.hypot(*d)
            off = [abs(d[0] * (q[1] - a[0][1]) - d[1] * (q[0] - a[0][0])) / n for q in b]
            if max(off) <= 2.5 and (b[0][1] >= a[1][1] - 1 or b[1][1] <= a[0][1] + 1):
                ga, gb = group[a], group[b]
                for e in edges:
                    if group[e] == gb:
                        group[e] = ga
    strokes = {}
    for L, R, t in dg:
        key = (group[L], group[R])
        st = strokes.setdefault(key, {"L": set(), "R": set(), "ts": []})
        st["ts"].append(t)
    for (gl, gr), st in strokes.items():
        st["L"] = [e for e in edges if group[e] == gl]
        st["R"] = [e for e in edges if group[e] == gr]
        st["t"] = sum(st["ts"]) / len(st["ts"])
        es = st["L"] + st["R"]
        st["m"] = sum((e[1][0] - e[0][0]) / (e[1][1] - e[0][1]) for e in es) / len(es)
    out = list(strokes.values())
    # owner round 3: two straight diagonals that cut each other's edges in two (x, X) cross; a straight stroke cut by
    # a curve (the ampersand's arm) or by a bar is not this part
    # a stroke both of whose edges are cut in two by strokes of the other lean that share its corners is crossed
    # through (x's thick stroke; A's legs are cut by the bar on one edge only, X's strokes are drawn whole)
    nodes_of = [({q for e in st["L"] + st["R"] for q in e}) for st in out]
    for k, st in enumerate(out):
        part = [j for j, o in enumerate(out) if o is not st and nodes_of[k] & nodes_of[j] and o["m"] * st["m"] < 0]
        st["cross"] = len(st["L"]) > 1 and len(st["R"]) > 1 and bool(part)
        st["crossers"] = part if st["cross"] else []
    return out


def _outer_flat(q, nx, adj, polys_):
    """A level edge between two slanted strokes is a vertex's flat when the ink lies on one side of it only and the
    strokes leave it on that side (a bar that crosses two slanted strokes has such edges too, with a stroke going
    on past them: those are not flats)."""
    pv, nn = adj[q][0], adj[nx][2]
    side = (pv[1] - q[1], nn[1] - nx[1])
    return side[0] * side[1] > 0                               # both strokes leave towards the same side


def _held(q, adj, pinned):
    """A corner on a pinned height that cannot slide along it (no level edge leaves it): the figure one's flag at
    the top of its stem."""
    pv, pl_, nx, nl = adj[q]
    return pl_ and nl and q[1] in pinned and pv[1] != q[1] and nx[1] != q[1]


LEAN_KEEP = 0.2                 # radians: a slanted stroke whose anchors would turn it further keeps the Regular's lean
# 0.81 (owner, 15 November: letters "start to lean as weight rises"). A thick diagonal keeps its lean within the
# references' own change from Regular to Bold: x's thick stroke 33.8 > 34.8 degrees (Georgia Pro), 34.4 > 32.2
# (Source Serif 4), at most 2.2 degrees (0.038 rad); Area's turned 36.4 > 42.7 as the anchors placed by the x knot map
# pulled its foot out, and the x leaned (top half's ink centre against the bottom's, -0.124 of its height from 400 to
# 700; the references -0.018 and -0.037). Thin diagonals turn more in the references (Georgia Pro's x 5.1 degrees)
# and keep LEAN_KEEP. Crossing strokes only (x X, whose edges the other stroke cuts in two): on v w V W, whose thick
# strokes meet at a vertex, keeping the lean pressed the vertices (W's middle stroke 41 > 27 at 700, an inflection in
# v's and V's brackets at 437, R's leg into the ring of the registered sign), so those keep LEAN_KEEP.
# tools: audit_lean.py, build/scratch4/ang.py (numbers only).
# NOT IN USE (None): kept on the x it left an inflection in both brackets of the thick stroke's top-left and
# bottom-right serifs between the masters (x at 315, 323, 443, 454; audit_bold --sweep at 325): serif_on_slant places
# the bracket's far end from the x knot map, not from the kept edge, so the Bold's bracket end stood 22 units left of
# the edge's line where the Regular's stands 10 right of it. The rule needs the serif placed from the kept edge first.
# Owner round 2: with the two-curve bracket placed from the kept edge (BRACKET_FROM_EDGE) the x's brackets no longer
# turn, and its lean at 700 came inside the references' band (-0.123 > -0.045), but the full build then missed parts
# audit targets (x's openings 193 and 166 against 219.5 and 196.5; v's and w's serif uprights 52 and 50 against 54 and
# 53; y's and Y's openings by 5 and 2) and the ampersand's crossing stroke fell 52 > 15 at 700. Both stay off until the
# opening rule and the ampersand's crossing take the kept edge too.
# Owner round 3: tried on crossing straight diagonals only (st["cross"]: x, X), with their openings by
# DIAG_INWARD_CROSS and the two-curve bracket from the kept edge. The engine places a slanted stroke's knots by the
# x map and its edges by lines afterwards, so an opening measured across the ink (audit_bold) is not the knots' gap
# the constraint sets: at 0.25 the x's openings came out 193 and 166 against 219.5 and 196.5, at 0.5 182 and 154
# against 197.9 and 174.9. The opening has to be constrained on the lines, not the knots, before the angle can be
# kept; off until then.
# Owner round 4: tried with the crossing's openings set where they are measured (crossing_openings). Infeasible
# under the round's constraints: each end of the x carries two openings, between its bracket and the thick stroke's
# (137..378, 184..402) and between its serif's end and the thick stroke's (181..334, 228..359); moving that end moves
# both alike. Their Regular difference is 88 and 87 and the rule's targets keep it (207.4 - 119.4, 184.4 - 97.4); with
# the thick angle kept and the brackets drawn from its edge the Bold's difference is 66 and 62, so whichever opening
# is met the other misses by 22 to 25 (bracket-level 185 and 159 against 207.4 and 184.4 with the serif-level ones
# met; serif-level 122 against 97.4 with the bracket-level met). Only the bracket's offset from the edge or the
# serif's reach could separate them, and both are fixed rules. Off.
# Owner round 5: on, the crossing keeping its serif-end openings (crossing_openings)
LEAN_KEEP_THICK = 0.038
LEAN_ALL = False
BRACKET_FROM_EDGE = True


def slant_lines(strokes, pos, adj, flats, v, pinned=()):
    """Each stroke's two edge lines in the Bold. pos: where the upright solve put every node. Anchors are the ends
    that stay: a node where the edge runs into a curve (a serif's bracket) and a flat's end; where a stroke has none
    apart in height, its corners (on stems, bars) guide it instead. Sets st["lines"] = ((m, c) left, (m, c) right): x = m y + c."""
    for st in strokes:
        want = diag_target(st["t"], v) + st.get("bias", 0.0)
        rows = []
        for side, es in ((-1, st["L"]), (1, st["R"])):
            for q in {q for e in es for q in e}:
                pv, pl_, nx, nl = adj[q]
                corner = pl_ and nl
                w = 100.0 if q in flats or _held(q, adj, pinned) else 0.01 if corner else 1.0
                rows.append((side, pos[q][0], pos[q][1], w))
        strong = [r for r in rows if r[3] >= 1.0]
        fit_m = len(strong) >= 2 and max(r[2] for r in strong) - min(r[2] for r in strong) >= 40
        if not fit_m:
            strong = rows
            fit_m = max(r[2] for r in rows) - min(r[2] for r in rows) >= 40 and not any(r[3] >= 1.0 for r in rows)
        m = st["m"]
        if v.get("arm_turn") is not None and not st.get("cross"):
            # owner round 8: an arm of a letter drawn as four arms meeting at a crossing (X) turns about the
            # crossing (its corners there), every arm the same way by the turn bold_font solves (cross_ends), so
            # the top ends move one way and the bottom ends the other and the openings between them stay
            crn = [(s_, x_, y_, 1.0) for s_, x_, y_, w_ in rows if w_ == 0.01]
            if crn:
                rows, fit_m, m = crn, False, math.tan(math.atan(st["m"]) + v["arm_turn"])
        slope = lambda es: sum((e[1][0] - e[0][0]) / (e[1][1] - e[0][1]) for e in es) / len(es)   # noqa: E731
        taper = slope(st["R"]) - slope(st["L"])                # the Regular's stroke may widen along its length (k's
        ends = [[pos[q][1] for e in es for q in e] for es in (st["L"], st["R"])]   # leg, 61 to 87): the Bold keeps
        lo_, hi_ = max(min(ends[0]), min(ends[1])), min(max(ends[0]), max(ends[1]))   # that, about the middle of
        ym = (lo_ + hi_) / 2 if hi_ > lo_ else sum(r[2] for r in rows) / len(rows)    # where its two edges face
        ym = st.get("ym", ym)                                  # (where they face once its ends have slid: bold())
        for _ in range(8):
            hw = want * math.sqrt(1 + m * m) / 2
            A, bvec = [], []
            for side, x, y, w in rows:
                sw = math.sqrt(w)
                off = side * (hw + taper / 2 * (y - ym))
                A.append([y * sw, sw] if fit_m else [sw])
                bvec.append((x - off) * sw if fit_m else (x - off - m * y) * sw)
            sol = np.linalg.lstsq(np.array(A), np.array(bvec), rcond=None)[0]
            if fit_m:
                m, c = float(sol[0]), float(sol[1])
                crossed = st.get("cross")                       # two straight diagonals crossing (x, X)
                keep_ = LEAN_KEEP_THICK if (st["t"] >= DIAG_THICK and (crossed or LEAN_ALL) and LEAN_KEEP_THICK) else LEAN_KEEP
                if abs(math.atan(m) - math.atan(st["m"])) > keep_:
                    # the ends that stay do not fix a lean this far
                    if keep_ == LEAN_KEEP_THICK and CROSS_TURN:
                        # owner round 5: a crossed stroke turns the way its ends pull, up to the references' change
                        # (the advance then grows as n's does: x 1.080 > 1.12 against n's 1.098)
                        a0 = math.atan(st["m"])
                        fit_m, m = False, math.tan(a0 + math.copysign(CROSS_TURN, math.atan(m) - a0))
                    else:
                        fit_m, m = False, st["m"]                   # from the Regular's (12 degrees): keep its lean
            else:
                c = float(sol[0])
        hw = want * math.sqrt(1 + m * m) / 2
        st["lines"] = ((m - taper / 2, c - hw + taper / 2 * ym), (m + taper / 2, c + hw - taper / 2 * ym))
        st["want"] = diag_target(st["t"], v)
        st["taper"] = taper


def serif_on_slant(strokes, adj, contours, X, Y, moved_to, v):
    """0.81: a serif on a slanted stroke keeps its reach from the stroke's edge. Its bracket runs from a node on the
    edge to a node where it leaves the serif's level underside (a level handle); the reach is measured from where
    the edge's line crosses that level (the corner the bracket rounds), and is the Regular's times v["foot"], as an
    upright stem's serif's is: that node and the serif's end beyond it move out together. 0.80 moved the serif's end
    with its x knot alone while the edge moved out with the stroke: x's top left serif kept none of its 47 units
    of reach at the Bold, and its bracket, with no room left, turned."""
    nodes_of = {}
    for ci, P in enumerate(contours):
        on = [i for i, q in enumerate(P) if q[2] is not None]
        for k, i in enumerate(on):
            nodes_of.setdefault(P[i][:2], (ci, k, on))
    for st in strokes:
        if "lines" not in st:
            continue
        for side, es in enumerate((st["L"], st["R"])):
            m, c = st["lines"][side]
            pts = sorted({q for e in es for q in e}, key=lambda q: q[1])
            if len(pts) < 2 or pts[-1][1] == pts[0][1]:
                continue
            (x0, y0), (x1, y1) = pts[0], pts[-1]
            mr = (x1 - x0) / (y1 - y0)
            for q in pts:
                pv, pl_, nx, nl = adj[q]
                for o, straight, step in ((pv, pl_, -1), (nx, nl, 1)):
                    if straight or o not in nodes_of:
                        continue
                    ci, k, on = nodes_of[o]
                    P = contours[ci]
                    # 0.81 (owner round): a bracket drawn as two curves (x's: from the edge up to an upright tangent,
                    # then round into the level underside) is one construction too: the node where it leaves the
                    # underside is found up to two nodes on, and the node between moves with the serif. Without it
                    # x's bracket end stayed on the knot map while its edge kept its lean, and the bracket turned
                    mids = []
                    for _hop in range(2):
                        i = on[k]
                        h = P[(i + 1) % len(P)] if step == -1 else P[i - 1]    # o's handle towards the bracket
                        if h[2] is None and h[1] == o[1]:
                            break
                        nxt_ = P[on[(k + step) % len(on)]]
                        if P[i][2] is None or nxt_[2] != "curve" and step == 1 or P[i][2] != "curve" and step == -1:
                            o = None
                            break
                        mids.append(o)
                        k = (k + step) % len(on)
                        o = P[on[k]][:2]
                    else:
                        o = None
                    if mids and not (BRACKET_FROM_EDGE and st.get("cross")):
                        continue
                    if mids:
                        # the node between keeps its offset from the edge's line, the Regular's times the foot rule
                        # (the bracket's lower curve is the stroke's; its upper curve and the serif stay as placed)
                        mq = mids[0]
                        off_r = mq[0] - (x0 + (mq[1] - y0) * mr)
                        yb = moved_to.get(mq, (0, Y.get(mq[1], mq[1])))[1]
                        want = m * yb + c + off_r * v["foot"]
                        now = moved_to.get(mq, (X.get(mq[0], mq[0]), yb))[0]
                        if round(want - now):
                            moved_to[mq] = (now + round(want - now), yb)
                        continue
                    if o is None:
                        continue                                # the bracket does not leave a level underside
                    vr = x0 + (o[1] - y0) * mr                  # where the edge's line crosses that level
                    beyond = [P[on[(k + step * j) % len(on)]][:2] for j in range(1, 7)]
                    beyond = [w_ for w_ in beyond if (w_[0] - vr) * (o[0] - vr) > 0 and abs(w_[0] - vr) >= abs(o[0] - vr) - 1
                              and abs(w_[0] - o[0]) <= 20]
                    if not beyond or (o[0] - vr) * (q[0] - vr) > 0:
                        continue
                    yb = moved_to.get(o, (0, Y.get(o[1], o[1])))[1]
                    want = m * yb + c + (o[0] - vr) * v["foot"]
                    now = moved_to.get(o, (X.get(o[0], o[0]), yb))[0]
                    dx = round(want - now)
                    if not dx:
                        continue
                    for w_ in [o] + beyond:
                        cur = moved_to.get(w_, (X.get(w_[0], w_[0]), Y.get(w_[1], w_[1])))
                        moved_to[w_] = (cur[0] + dx, cur[1])


CROSS_DEBUG = False


S_SHAPES = ("S", "s")


def _bowl_extents(contours):
    pl = polys(contours)
    ys = [q[1] for P in contours for q in P if q[2] is not None]
    y0, y1 = min(ys), max(ys)
    H = y1 - y0

    def ext(a, b):
        lo, hi = 1e9, -1e9
        for k in range(1, 40):
            y = y0 + (a + (b - a) * k / 40) * H
            for l_, h_ in scan(pl, y, 1):
                lo, hi = min(lo, l_), max(hi, h_)
        return lo, hi
    return ext(0.55, 1.0), ext(0.0, 0.45), y0, H


def s_terminal(R, N):
    """The S's top terminal moved level so its top bowl keeps the Regular's share of the bottom bowl's width."""
    (rt, rb, _y, _h), (nt, nb, y0, H) = _bowl_extents(R), _bowl_extents(N)
    ratio = (rt[1] - rt[0]) / (rb[1] - rb[0])
    d = round(ratio * (nb[1] - nb[0]) + nt[0] - nt[1])
    if not d:
        return N, 0
    xr = max(q[0] for P in N for q in P if q[1] >= y0 + 0.55 * H)
    out = []
    for P in N:
        n = len(P)
        sel = set()
        for i, q in enumerate(P):
            if q[2] is not None and q[1] >= y0 + 0.62 * H and q[0] >= xr - 60:
                sel |= {i, (i - 1) % n, (i + 1) % n}
        out.append([(q[0] + d, q[1]) + tuple(q[2:]) if i in sel else q for i, q in enumerate(P)])
    return out, d


ROUND_ENDS = ("S", "s", "three")
ROUND_SIGNS = ("dollar", "section")   # owner round 8, item 17: the same rule on two signs of their own drawing
END_BAND = 0.4          # balance.py's bands: the top and bottom 40% of the glyph's height
END_RIGID = 0.3         # nodes within this share of a band's width from an end move with that end whole


def band_ends(contours):
    """The ink ends of the top and bottom 40% read on the flattened outline, as build/weightscale/balance.py reads a
    glyph's ends: ((top left, top right, bottom left, bottom right), y0, height)."""
    pl = polys(contours, step=1.0)
    ys = [p[1] for P in pl for p in P]
    y0, y1 = min(ys), max(ys)
    H = y1 - y0

    def ext(a, b):
        lo, hi = 1e9, -1e9
        for k in range(0, 121):
            for l_, h_ in scan(pl, y0 + (a + (b - a) * k / 120) * H, 1):
                lo, hi = min(lo, l_), max(hi, h_)
        return lo, hi
    (tl, tr), (bl, br) = ext(1 - END_BAND, 1.0), ext(0.0, END_BAND)
    return (tl, tr, bl, br), y0, H


def round_ends(R, N):
    """Owner round 8 (0.82), item 13. An open round letter (S s 3) in a master: on each side its top and bottom ends
    keep the Regular's difference, each moving half the gap. At 700 S's top terminal grew 20 and its bottom terminal
    23 about the four ends' centre while the bowls' outer sides grew 42 and 45 (the references within 1 to 13 of each
    other: every end grows alike); 3's top ball grew 12 where its bottom ball grew 39 (the top ball ran in with the
    knot it shares with the counter). Each band's nodes move level: those within END_RIGID of the band's width from an
    end with that end whole (a barb, a ball, a bowl's outer stroke keep their shape and thickness), those between by
    their share of the run (the counter takes it up); a handle with its node; nodes between the bands stay. Returns
    (contours, moves (top left, top right, bottom left, bottom right))."""
    (rtl, rtr, rbl, rbr), _, _ = band_ends(R)
    (ntl, ntr, nbl, nbr), y0, H = band_ends(N)
    gr = (ntr - nbr) - (rtr - rbr)
    gl = (ntl - nbl) - (rtl - rbl)
    mv = (-gl / 2, -gr / 2, gl / 2, gr / 2)
    out = []
    for P in N:
        n = len(P)
        on = [i for i, q in enumerate(P) if q[2] is not None]
        move = {}
        for i in on:
            x, y = P[i][0], P[i][1]
            if y >= y0 + (1 - END_BAND) * H:
                lo, hi, ml, mr = ntl, ntr, mv[0], mv[1]
            elif y <= y0 + END_BAND * H:
                lo, hi, ml, mr = nbl, nbr, mv[2], mv[3]
            else:
                move[i] = 0.0
                continue
            a, b = lo + END_RIGID * (hi - lo), hi - END_RIGID * (hi - lo)
            t = 0.0 if x <= a else 1.0 if x >= b else (x - a) / (b - a)
            move[i] = ml + (mr - ml) * t
        for k, i in enumerate(on):
            j = on[(k + 1) % len(on)]
            hs = [(i + d) % n for d in range(1, (j - i) % n)]
            if len(hs) == 2:
                move[hs[0]], move[hs[1]] = move[i], move[j]
        out.append([(round(q[0] + move.get(i, 0.0)), q[1]) + tuple(q[2:]) for i, q in enumerate(P)])
    return out, mv


G_LOOPED = ("g",)


def _g_parts(c):
    """(outer, bowl counter, loop counter) contour indices by size and height, and each contour's extents."""
    ext = []
    for P in c:
        xs, ys = [q[0] for q in P], [q[1] for q in P]
        ext.append(((max(xs) - min(xs)) * (max(ys) - min(ys)), (min(ys) + max(ys)) / 2, min(xs), max(xs), min(ys), max(ys)))
    o = max(range(len(c)), key=lambda i: ext[i][0])
    inner = sorted((i for i in range(len(c)) if i != o), key=lambda i: ext[i][1])
    return o, inner[-1], inner[0], ext


def g_centres(c):
    """The bowl's and the loop's outer ink extremes, read across the middle of each counter (the bowl under its ear),
    and the loop's centre less the bowl's."""
    o, bc, lc, ext = _g_parts(c)
    pl = polys(c, step=1.0)

    def band(y0, y1):
        lo, hi = 1e9, -1e9
        for k in range(1, 60):
            sp = scan(pl, y0 + (y1 - y0) * k / 60, 1)
            if sp:
                lo, hi = min(lo, sp[0][0]), max(hi, sp[-1][1])
        return lo, hi
    b, l = ext[bc], ext[lc]
    bowl = band(b[4] + 0.2 * (b[5] - b[4]), b[4] + 0.6 * (b[5] - b[4]))
    loop = band(l[4] + 0.2 * (l[5] - l[4]), l[4] + 0.8 * (l[5] - l[4]))
    return bowl, loop, (loop[0] + loop[1]) / 2 - (bowl[0] + bowl[1]) / 2


def _by_share(P, move):
    """Handles of P by their share of their curve's run between its two nodes' moves."""
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2] is not None]
    for k, i in enumerate(on):
        j = on[(k + 1) % len(on)]
        hs = [(i + d) % n for d in range(1, (j - i) % n)]
        if len(hs) != 2:
            continue
        run = P[j][0] - P[i][0]
        for h in hs:
            t = (0.0 if h == hs[0] else 1.0) if abs(run) < 1e-9 else min(1.0, max(0.0, (P[h][0] - P[i][0]) / run))
            move[h] = move[i] + (move[j] - move[i]) * t
    return [(round(q[0] + move.get(i, 0.0)), q[1]) + tuple(q[2:]) for i, q in enumerate(P)]


def g_loop_place(R, N):
    """Owner round 8 (0.82), item 14. g's loop keeps the Regular's left/right relation to its bowl: the loop (its
    counter, and the outer outline under the loop counter's top) moves level by D, the link between by its share of
    the run from the bowl counter's left to the loop counter's right; the notch where the link's turn meets the loop
    keeps the Regular's depth from the turn. At 700 the loop's centre stood 79 right of the bowl's where the Regular
    has 15.5 (the engine ties the loop's inner right to the bowl's outer right, 439 / 441, and its outer right to the
    ear ball's centre, 511), at 300 4.5 left. Returns (contours, D)."""
    D = g_centres(R)[2] - g_centres(N)[2]
    o, bc, lc, ext = _g_parts(N)
    ro, rbc, rlc, rext = _g_parts(R)
    top, xa, xb = ext[lc][5], ext[bc][2], ext[lc][3]

    def notch(c, o_, bc_, lc_, e):
        P = c[o_]
        cand = [i for i, q in enumerate(P) if q[2] is not None and not q[3] and e[lc_][5] - 20 <= q[1] < e[bc_][4] and q[0] < e[bc_][2]]
        if not cand:
            return None, None
        i = min(cand, key=lambda i: P[i][1])
        return i, min(q[0] for q in P if q[2] is not None and P[i][1] < q[1] < e[bc_][4])
    ri, rturn = notch(R, ro, rbc, rlc, rext)
    ni, nturn = notch(N, o, bc, lc, ext)
    out = []
    for ci, P in enumerate(N):
        move = {}
        for i, q in enumerate(P):
            if q[2] is None:
                continue
            if ci == lc or (ci == o and q[1] <= top):
                move[i] = D
            elif ci == o and q[1] < ext[bc][4]:
                move[i] = D * min(1.0, max(0.0, (q[0] - xa) / (xb - xa)))
            else:
                move[i] = 0.0
        if ci == o and ni is not None and ri is not None:
            move[ni] = (nturn + (R[ro][ri][0] - rturn)) - P[ni][0]
        out.append(_by_share(P, move))
    return out, D


def g_ear(R, N, ratio):
    """Owner round 8 (0.82), item 14. g's ear ball (its nodes more than a third of the ear's reach right of the bowl's
    outer right extreme, above the bowl counter's middle) moves level until it reaches past the bowl by the Regular's
    reach times the ball law; the neck's corners on the bowl stay. The engine reads the ear's ball and neck on the
    loop's right-side knots (441, 511), so the ear grew as the loop's side did: 118 > 201 at 700 (1.70; the ball law
    1.40); the neck between takes up the change (moving the neck's node too folded it into the bowl). Returns
    (contours, dx)."""
    o, bc, lc, ext = _g_parts(N)
    ro, rbc, rlc, rext = _g_parts(R)
    br, nbr = g_centres(R)[0][1], g_centres(N)[0][1]
    ymin = ext[bc][4] + 0.6 * (ext[bc][5] - ext[bc][4])
    rymin = rext[rbc][4] + 0.6 * (rext[rbc][5] - rext[rbc][4])
    rtip = max(q[0] for q in R[ro] if q[2] is not None and q[1] >= rymin)
    ntip = max(q[0] for q in N[o] if q[2] is not None and q[1] >= ymin and q[0] > nbr)
    # the ball: nodes past the neck (a third of the ear's reach from the bowl); the neck's node on the bowl's edge stays
    ear = lambda q: q[2] is not None and q[1] >= ymin and q[0] > nbr + (ntip - nbr) / 3    # noqa: E731
    d = (nbr + (rtip - br) * ratio) - ntip
    out = list(N)
    out[o] = _by_share(N[o], {i: (d if ear(q) else 0.0) for i, q in enumerate(N[o]) if q[2] is not None})
    return out, d


C_SHAPES = ("C", "c")


def c_terminals(R, N):
    """Owner round 8: the top and bottom terminals of a C moved level, half the difference each, until their rightmost
    ink keeps the Regular's difference (0 since 0.82: joins.terminal_line). Returns (contours, (top dx, bottom dx))."""
    import joins as _J
    gap = ((_J.terminal_reach(N, "top") - _J.terminal_reach(N, "bottom"))
           - (_J.terminal_reach(R, "top") - _J.terminal_reach(R, "bottom")))
    dt = -round(gap / 2)
    db = round(gap) + dt
    out = [_J.move_terminal(_J.move_terminal(N[0], "top", dt), "bottom", db) if (dt or db) else N[0]]
    return out, (dt, db)


CROSS_ENDS = ("x", "X")
Z_SHAPES = ("z", "Z", "z.ss06")


def bar_ends(R, N):
    """Owner round 8, item 4. Towards the Bold a Z's diagonal thickens about its centreline, so its outer corners (the
    top bar's right end, the bottom bar's left end) go out by half its gain across while the bars' free ends stay: at
    700 Z's grew +40 and +35 against +5 and +2, z's +36 and +32 against +5 and 0 (about the four ends' centre; the
    seven references' within -10 to +9 of each other, Georgia Pro 38 to 41 at all four). The bars' free ends (the
    nodes of the top 40% left of its middle, with the top-left beak; of the bottom 40% right of its middle) move out
    level by the difference, so the four ends grow alike, the diagonal and the letter's width stay the engine's, and
    each bar's level edges take up the length. A barred z's middle bar is in neither band. Towards the Light the same
    rule shortens them. Returns (contours, dx, growth before, growth after)."""
    g0 = end_growth(R, N)
    d = round(((g0[1] + g0[2]) - (g0[0] + g0[3])) / 2)
    if not d:
        return N, 0, g0, g0
    pts = [q for P in N for q in P if q[2] is not None]
    ys = [q[1] for q in pts]
    y0, y1 = min(ys), max(ys)
    H = y1 - y0
    top = [q[0] for q in pts if q[1] >= y0 + 0.6 * H]
    bot = [q[0] for q in pts if q[1] <= y0 + 0.4 * H]
    mt, mb = (min(top) + max(top)) / 2, (min(bot) + max(bot)) / 2
    out = []
    for P in N:
        out.append([(q[0] - d, q[1]) + tuple(q[2:]) if q[1] >= y0 + 0.6 * H and q[0] < mt else
                    (q[0] + d, q[1]) + tuple(q[2:]) if q[1] <= y0 + 0.4 * H and q[0] > mb else q for q in P])
    return out, d, g0, end_growth(R, out)


def end_tips(contours):
    """The outermost on-curve x of the top and bottom 40% of a glyph: (top left, top right, bottom left, bottom right),
    as build/weightscale/balance.py reads a glyph's ends."""
    pts = [q for P in contours for q in P if q[2] is not None]
    ys = [q[1] for q in pts]
    y0, y1 = min(ys), max(ys)
    top = [q[0] for q in pts if q[1] >= y0 + 0.6 * (y1 - y0)]
    bot = [q[0] for q in pts if q[1] <= y0 + 0.4 * (y1 - y0)]
    return min(top), max(top), min(bot), max(bot)


def end_growth(R, N):
    """Each end's outward growth from the Regular, about the centre of the four ends (so a shift of the whole glyph
    in its advance does not count): (top left, top right, bottom left, bottom right)."""
    r, n = end_tips(R), end_tips(N)
    cr, cn = sum(r) / 4, sum(n) / 4
    return tuple(s * ((b - cn) - (a - cr)) for s, a, b in zip((-1, 1, -1, 1), r, n))


def _cross_frame(P):
    """A one-contour letter of two straight strokes crossing (x): its four crossing corners, the four edge lines
    (each with its end node on either side of the crossing) and the four arms (the runs between the corners)."""
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2] is not None]
    ys = [P[i][1] for i in on]
    y0, y1 = min(ys), max(ys)
    nxt = {i: on[(k + 1) % len(on)] for k, i in enumerate(on)}
    prv = {i: on[k - 1] for k, i in enumerate(on)}

    def slanted(a, b):
        return (b - a) % n == 1 and abs(P[b][1] - P[a][1]) >= 30 and abs(P[b][0] - P[a][0]) >= 12
    corners = [i for i in on if slanted(prv[i], i) and slanted(i, nxt[i]) and y0 + 0.3 * (y1 - y0) < P[i][1] < y0 + 0.7 * (y1 - y0)]
    if len(corners) != 4:
        return None
    ends = {e: c for c in corners for e in (prv[c], nxt[c])}
    lines = []
    for e, c in ends.items():
        dx, dy = P[c][0] - P[e][0], P[c][1] - P[e][1]
        L = math.hypot(dx, dy)
        best = None
        for f, c2 in ends.items():
            if c2 == c or f == e:
                continue
            off = abs((P[f][0] - P[e][0]) * dy - (P[f][1] - P[e][1]) * dx) / L
            along = ((P[f][0] - P[e][0]) * dx + (P[f][1] - P[e][1]) * dy) / L
            if along > L and (best is None or off < best[0]):
                best = (off, f)
        if best and best[0] < 6 and {e, best[1]} not in [set(l_) for l_ in lines]:
            lines.append((e, best[1]))
    if len(lines) != 4:
        return None
    arms = []
    for c in corners:
        c2 = next(k for k in sorted(corners, key=lambda k: (k - c) % n) if k != c)
        arms.append([(c + d) % n for d in range(1, (c2 - c) % n)])
    yc = sum(P[c][1] for c in corners) / 4
    return corners, lines, arms, yc


def cross_shear(R, N, s):
    """x in a master: the two top arms move level by +s and the two bottom arms by -s, each whole (serif, bracket and
    the stroke's end), so both strokes turn about the crossing the same way and the openings between the ends stay;
    each stroke's two edges then come back to the engine's thickness across (half the difference each, its end nodes
    with their handles), and the crossing's corners are where the edge lines meet."""
    fr = _cross_frame(R[0])
    if not fr:
        return None
    corners, lines, arms, yc = fr
    P = [list(q) for q in N[0]]
    n = len(P)
    top = [a for a in arms if sum(N[0][i][1] for i in a) / len(a) > yc]
    for a in arms:
        for i in a:
            P[i][0] += s if a in top else -s

    def line(e, f, Q):
        m = (Q[f][0] - Q[e][0]) / (Q[f][1] - Q[e][1])
        return m, Q[e][0] - m * Q[e][1]
    strokes = {}
    for e, f in lines:
        m0, _ = line(e, f, N[0])
        strokes.setdefault(m0 > 0, []).append((e, f))
    for pair in strokes.values():
        if len(pair) != 2:
            return None
        (m0a, c0a), (m0b, c0b) = line(*pair[0], N[0]), line(*pair[1], N[0])
        (m1a, c1a), (m1b, c1b) = line(*pair[0], P), line(*pair[1], P)
        t0 = abs((m0b * yc + c0b) - (m0a * yc + c0a)) / math.sqrt(1 + ((m0a + m0b) / 2) ** 2)
        t1 = abs((m1b * yc + c1b) - (m1a * yc + c1a)) / math.sqrt(1 + ((m1a + m1b) / 2) ** 2)
        d = (t1 - t0) / 2 * math.sqrt(1 + ((m1a + m1b) / 2) ** 2)
        a_left = (m1a * yc + c1a) < (m1b * yc + c1b)
        for (e, f), sgn in ((pair[0], 1 if a_left else -1), (pair[1], -1 if a_left else 1)):
            for k in (e, f):
                for j in (k, (k - 1) % n, (k + 1) % n):
                    if j == k or N[0][j][2] is None:
                        P[j][0] += sgn * d
    L = {}
    for e, f in lines:
        L[e] = L[f] = line(e, f, P)
    for e, (m_, c_) in L.items():                              # the bracket leaves the edge along it, as it did
        for j in ((e - 1) % n, (e + 1) % n):
            if P[j][2] is None:
                r_ = math.hypot(P[j][0] - P[e][0], P[j][1] - P[e][1])
                sy = 1 if P[j][1] >= P[e][1] else -1
                k_ = math.sqrt(1 + m_ * m_)
                P[j][0], P[j][1] = P[e][0] + sy * r_ * m_ / k_, P[e][1] + sy * r_ / k_
    for c in corners:
        n_ = len(P)
        a, b = (c - 1) % n_, (c + 1) % n_
        (ma, ca), (mb, cb) = L[a], L[b]
        y = (cb - ca) / (ma - mb)
        P[c][0], P[c][1] = ma * y + ca, y
    Q = [[round(q[0]), round(q[1])] + list(q[2:]) for q in P]
    for e, f in lines:                                         # on whole units the bracket's handle again on its edge
        for k in (e, f):
            c = next(c_ for c_ in corners if k in ((c_ - 1) % n, (c_ + 1) % n))
            ux, uy = Q[k][0] - Q[c][0], Q[k][1] - Q[c][1]
            L_ = math.hypot(ux, uy)
            for j in ((k - 1) % n, (k + 1) % n):
                if Q[j][2] is None and j != c:
                    r_ = math.hypot(Q[j][0] - Q[k][0], Q[j][1] - Q[k][1])
                    best = min(((Q[k][0] + ux / L_ * r_ + dx_, Q[k][1] + uy / L_ * r_ + dy_)
                                for dx_ in (-1, 0, 1) for dy_ in (-1, 0, 1)),
                               key=lambda h: abs(math.atan2(round(h[1]) - Q[k][1], round(h[0]) - Q[k][0]) - math.atan2(uy, ux)))
                    Q[j][0], Q[j][1] = round(best[0]), round(best[1])
    return [[tuple(q) for q in Q]]


def cross_ends(g, v, out, w, rep):
    """Owner round 8, item 3 ("the top left and bottom right ends get longer and causes visual imbalance"). Towards
    the Bold the x's and X's thick stroke grows more across than the thin one, and each end's serif hangs off its
    stroke's outer edge, so the thick stroke's two ends (top left, bottom right) reached 20 to 25 units further out
    than the thin one's at 700, where the seven references stay within -6 to +4 (build/weightscale). The ends grow
    alike when the letter turns about its crossing, both strokes the same way, so the openings between the ends stay:
      x (two whole strokes crossing, `crossing_openings`): after the engine, the two top arms move level one way and
        the two bottom arms the other, each whole (`cross_shear`); each stroke's edges come back to the engine's
        thickness and the crossing's corners are where the edge lines meet. Turning the thick stroke inside the engine
        was tried and refused: the serif-end openings are held on the knots, so the thick stroke's inner bracket ran
        back under its serif (an S in the bracket at 700).
      X (four arms meeting at the crossing, each a stroke of its own): every arm turns the same way about its corners at
        the crossing (`arm_turn` in slant_lines), solved by halving.
    The four ends' mean growth and the openings stay the engine's. Kept only if the master is sound and nothing falls
    back. Returns (out, width, report, note)."""
    R = glyph_contours(g)

    def run(**kw):
        o_, w_, r_ = glyph_bold(g, dict(v, **kw))
        gr_ = end_growth(R, o_)
        return o_, w_, r_, gr_, (gr_[0] + gr_[3] - gr_[1] - gr_[2]) / 2

    g0 = end_growth(R, out)
    e0 = (g0[0] + g0[3] - g0[1] - g0[2]) / 2
    mean0 = sum(g0) / 4
    if abs(e0) <= 2 or rep.get("fallback"):
        return out, w, rep, f"left (thick ends {e0:+.1f} past the thin)"

    def solve(key, lo, hi, **kw):
        """The turn in [lo, hi] at which the thick and thin ends grow alike (e crosses 0), by halving."""
        a, b = run(**{key: lo}, **kw), run(**{key: hi}, **kw)
        if a[4] * b[4] > 0:
            return None
        for _ in range(14):
            mid = (lo + hi) / 2
            m_ = run(**{key: mid}, **kw)
            if (m_[4] > 0) == (a[4] > 0):
                lo, a = mid, m_
            else:
                hi, b = mid, m_
        best = min((a, lo), (b, hi), key=lambda z: abs(z[0][4]))
        return best[0] + (best[1],)
    if _cross_frame(R[0]) if len(R) == 1 else None:
        # the shear that brings the thick and the thin ends together (e falls 2 units per unit of shear), then the
        # nearest whole shear that leaves a sound master
        tries = []
        s0 = e0 / 2
        for ds in (0, 1, -1, 2, -2):
            M_ = cross_shear(R, out, round(s0) + ds)
            if M_ is None:
                continue
            gr_ = end_growth(R, M_)
            e_ = (gr_[0] + gr_[3] - gr_[1] - gr_[2]) / 2
            tries.append((bool(sound(R, M_)), abs(e_), round(s0) + ds, M_, gr_, e_))
        if not tries:
            return out, w, rep, "not a crossing of two strokes; left"
        bad_, _a, sh_, o_, gr_, e_ = min(tries, key=lambda z: (z[0], z[1]))
        if bad_:
            return out, w, rep, f"no shear near {s0:+.1f} is sound; left"
        xs0, xs1 = [q[0] for q in out[0] if q[2] is not None], [q[0] for q in o_[0] if q[2] is not None]
        dl_ = min(xs1) - min(xs0)                                # the left side bearing stays, the advance follows
        o_ = [[(q[0] - dl_,) + tuple(q[1:]) for q in P_] for P_ in o_]
        w_ = w - (max(xs0) - min(xs0)) + (max(xs1) - min(xs1))
        r_ = rep
        kw_ = f"top arms {sh_:+d}, bottom arms {-sh_:+d}"
    else:
        r_ = solve("arm_turn", -0.02, 0.06)
        if r_ is None:
            return out, w, rep, "no turn balances it; left"
        o_, w_, r_, gr_, e_, t_ = r_
        kw_ = f"arms turned {math.degrees(t_):.2f} degrees about the crossing"
    if sound(R, o_) or r_.get("fallback"):
        return out, w, rep, f"{kw_}: not sound ({(sound(R, o_) or [r_.get('fallback')])[0]}); left"
    return o_, w_, r_, (f"{kw_}; ends TL TR BL BR {', '.join(f'{x:+.1f}' for x in g0)} > "
                        f"{', '.join(f'{x:+.1f}' for x in gr_)} (mean {mean0:+.1f} > {sum(gr_) / 4:+.1f})")


def crossing_openings(strokes, adj, X, Y, moved_to, opens, v):
    """Owner round 4: two straight diagonals that cross (x) keep the thick stroke's angle; the openings between their
    ends are then set where they are measured, between the placed nodes (the parts audit's place), not on the x
    knots: the thin stroke's two ends move apart, its top end out by what the top opening lacks and its bottom end
    out by what the bottom one lacks, each end (its serif and bracket) as one piece; the thin stroke's edges are
    lines through their moved ends, widened by the cosine of its new lean so it keeps its thickness across itself,
    and the corners where they meet the thick stroke's edges are those lines' meeting points. Unknowns: the thin
    stroke's angle and so the advance; knowns: both thicknesses, the thick stroke's angle, the opening targets
    (DIAG_INWARD_CROSS of the two strokes' gain), the serif rules."""
    thick = [st for st in strokes if st.get("cross") and st["t"] >= DIAG_THICK]
    if len(thick) != 1:
        return {}
    tk = thick[0]
    parts = [strokes[j] for j in tk["crossers"] if strokes[j]["t"] < DIAG_THICK]
    if not parts:
        return {}
    tn = {"L": [e for p_ in parts for e in p_["L"]], "R": [e for p_ in parts for e in p_["R"]],
          "m": sum(p_["m"] for p_ in parts) / len(parts), "t": sum(p_["t"] for p_ in parts) / len(parts)}
    at = lambda q: moved_to.get(q, (X[q[0]], Y[q[1]]))     # noqa: E731
    tn_nodes = {q for e in tn["L"] + tn["R"] for q in e}
    tk_nodes = {q for e in tk["L"] + tk["R"] for q in e}
    corners = tn_nodes & tk_nodes                            # where the thin stroke's edges meet the thick's
    ends = {}
    for side, es in (("L", tn["L"]), ("R", tn["R"])):
        qs = sorted({q for e in es for q in e} - corners, key=lambda q: q[1])
        ends[side] = (qs[0], qs[-1])                          # (bottom end, top end) of that edge

    def cluster(a, b, up):
        """The nodes of one end of the thin stroke: from its left edge's end round to its right edge's end the way
        that does not run along the stroke (its serif and brackets)."""
        out, q = [a], a
        for _ in range(60):
            pv, pl_, nx, nl = adj[q]
            cand = [o for o in (pv, nx) if o not in out and o not in corners and o not in tn_nodes - {b}]
            cand = [o for o in cand if o == b or (o[1] >= min(a[1], b[1]) - 1 if up else o[1] <= max(a[1], b[1]) + 1)]
            if not cand:
                break
            q = cand[0]
            out.append(q)
            if q == b:
                break
        return out if out[-1] == b else None
    top = cluster(ends["L"][1], ends["R"][1], True)
    bot = cluster(ends["L"][0], ends["R"][0], False)
    if CROSS_DEBUG:
        print("crossing clusters", top, bot)
    if not top or not bot:
        return {}
    # the openings: each between a node of the thin stroke's end and one of the thick stroke's (the targets' knots).
    # Owner round 5 (the conductor's decision, reversible): an end of a crossing keeps its SERIF-END opening, the
    # narrowest white there and the first to clog; the opening at the bracket follows from the kept angle and the
    # bracket rule (one end cannot carry two independent openings once the angle is kept: their Regular difference
    # 88 and 87 becomes 66 and 62 at the Bold), so its target is the serif-end target plus that separation
    def openings_of(cl):
        found = []
        for a_, b_, want in opens:
            qa = [q for q in adj if q[0] == a_]
            qb = [q for q in adj if q[0] == b_]
            ina = [q for q in qa if q in cl]
            inb = [q for q in qb if q in cl]
            if ina or inb:
                mine, other = (ina, qb) if ina else (inb, qa)
                found.append((want, a_, b_, mine[0], other))
        return sorted(found, key=lambda f: f[0])

    def now_of(f):
        o = min(f[4], key=lambda q: abs(q[1] - f[3][1]))
        return abs(at(f[3])[0] - at(o)[0])
    op_top, op_bot = openings_of(top), openings_of(bot)
    if not op_top or not op_bot:
        return {}
    o_top = (op_top[0][0] - now_of(op_top[0]), 1)
    o_bot = (op_bot[0][0] - now_of(op_bot[0]), -1)
    if CROSS_DEBUG:
        print("crossing openings short by", o_top, o_bot)
    # the thin stroke's top end is to the right (x) or left: it moves away from the thick stroke's end beside it
    sx_top = 1 if at(ends["R"][1])[0] > at(ends["L"][0])[0] else -1
    d_top = max(0.0, o_top[0]) * sx_top
    d_bot = -max(0.0, o_bot[0]) * sx_top
    for cl, d in ((top, d_top), (bot, d_bot)):
        for q in cl:
            x_, y_ = at(q)
            moved_to[q] = (round(x_ + d), y_)
    # the thin stroke's edges through their moved ends, its level width grown by its new lean so its thickness holds
    def line(a, b):
        (x0, y0), (x1, y1) = at(a), at(b)
        m = (x1 - x0) / (y1 - y0)
        return m, x0 - m * y0
    mL, cL = line(*ends["L"])
    mR, cR = line(*ends["R"])
    m0 = (mL + mR) / 2
    want_t = sum(p_.get("want", diag_target(p_["t"], v)) for p_ in parts) / len(parts)
    yc = (at(ends["L"][0])[1] + at(ends["L"][1])[1]) / 2
    wl = (mR * yc + cR) - (mL * yc + cL)
    wl_new = math.copysign(want_t * math.sqrt(1 + m0 * m0), wl)        # its thickness across itself, on target
    extra = (wl_new - wl) / 2
    cL, cR = cL - extra, cR + extra
    lines_k = [line(*sorted({q for e in es for q in e}, key=lambda q: q[1])[::len(sorted({q for e in es for q in e})) - 1])
               for es in (tk["L"], tk["R"])]
    for q in corners:
        on_l = any(q in e for e in tn["L"])
        mt, ct = (mL, cL) if on_l else (mR, cR)
        on_kl = any(q in e for e in tk["L"])
        mk, ck = lines_k[0] if on_kl else lines_k[1]
        if abs(mt - mk) < 1e-9:
            continue
        y_ = (ck - ct) / (mt - mk)
        moved_to[q] = (round(mt * y_ + ct), round(y_))
    for side, (mt, ct) in (("L", (mL, cL)), ("R", (mR, cR))):      # the edges' ends onto the widened lines
        for q in ends[side]:
            x_, y_ = at(q)
            moved_to[q] = (round(mt * y_ + ct), y_)
    derived = {}
    for ops in (op_top, op_bot):                                     # the bracket-level opening: the serif-end
        if len(ops) > 1:                                             # target plus the separation the rules give
            sep = now_of(ops[1]) - now_of(ops[0])
            derived[(ops[1][1], ops[1][2])] = ops[0][0] + sep
    return derived


def slant_place(strokes, pos, adj, pinned=(), handles=None):
    """Every node on a slanted edge: an end that runs into a curve moves onto its line at its own height; a corner
    goes where its two edges' lines meet. Returns {node: (x, y)}."""
    line_of = {}
    for st in strokes:
        for es, (m, c) in zip((st["L"], st["R"]), st["lines"]):
            for e in es:
                line_of[frozenset(e)] = (m, c)                 # x = m y + c
    out = {}
    nodes = {q for st in strokes for e in st["L"] + st["R"] for q in e}

    def near(q, x, y, m1, c1):
        """Where two near-parallel lines meet is far away and means nothing (a slash through a letter): such a
        corner goes onto its own edge's line at its own height instead."""
        if math.hypot(x - pos[q][0], y - pos[q][1]) > 120:
            return (m1 * pos[q][1] + c1, pos[q][1])
        return (x, y)
    for q in nodes:
        pv, pl_, nx, nl = adj[q]
        mine = [line_of[frozenset((q, o))] for o, straight in ((pv, pl_), (nx, nl)) if straight and frozenset((q, o)) in line_of]
        other = [(o, straight) for o, straight in ((pv, pl_), (nx, nl)) if not (straight and frozenset((q, o)) in line_of)]
        if _held(q, adj, pinned):
            continue
        if len(mine) == 2:
            (m1, c1), (m2, c2) = mine
            if abs(m1 - m2) < 1e-6:
                continue
            y = (c2 - c1) / (m1 - m2)
            out[q] = near(q, m1 * y + c1, y, m1, c1)
            continue
        m1, c1 = mine[0]
        o, straight = other[0]
        if not straight:                                       # into a curve: the node keeps its height
            out[q] = (m1 * pos[q][1] + c1, pos[q][1])
            f_ = _fillet(q, o, adj, pos, m1, c1, nodes, handles or {})
            if f_:
                out[q], out[o] = f_
            continue
        (qx, qy), (ox, oy) = pos[q], pos[o]
        if math.hypot(ox - qx, oy - qy) < 20 and o not in nodes:
            f_ = _fillet(q, o, adj, pos, m1, c1, nodes, handles or {})
            if f_:                                             # 0.81: a short flat between this edge and a stem's
                out[q], out[o] = f_                            # (Nhookleft's 3-unit notch) keeps its place from
                continue                                       # the corner the two lines make
        if math.hypot(ox - qx, oy - qy) < 20 and abs(oy - qy) > 1e-6 and o not in nodes:
            out[q] = (m1 * qy + c1, qy)                        # a cut corner (z's 6-unit chamfer) goes with the edge
            out[o] = (ox + out[q][0] - qx, oy)
            continue
        if abs(oy - qy) < 1e-6:                                # a level edge
            out[q] = (m1 * qy + c1, qy)
        else:
            m2 = (ox - qx) / (oy - qy)                         # the other edge as it stands: x = m2 y + c2
            c2 = ox - m2 * oy if o not in out else qx - m2 * qy
            c2 = ox - m2 * oy
            if abs(m1 - m2) < 1e-6:
                continue
            y = (c2 - c1) / (m1 - m2)
            out[q] = near(q, m1 * y + c1, y, m1, c1)
    return out


def handles_of(contours):
    """{(node, the next node along): the node's handle towards it} for every curve."""
    out = {}
    for P in contours:
        n = len(P)
        for i, mid, j in segments([_Pt(q) for q in P]):
            if len(mid) == 2:
                out[(P[i][:2], P[j][:2])] = P[mid[0]][:2]
                out[(P[j][:2], P[i][:2])] = P[mid[1]][:2]
        del n
    return out


def _fillet(q, o, adj, pos, m1, c1, slanted, handles):
    """0.81: a slanted edge that runs into a short curve (a softened corner, under 20 units) and from it into a
    straight edge (Whook's diagonal into its upright, an N's diagonal into its stem): the two nodes of the curve
    stay where they are from the corner the two edges' lines make, in every master. 0.80 moved the slanted end along
    its own line at its own height and the other end with its knots: the slanted end passed the upright (Whook's
    17-unit fillet turned from 450). Returns ((x, y), (x, y)) or None."""
    if math.hypot(o[0] - q[0], o[1] - q[1]) > 20 or o in slanted:
        return None
    pv, pl_, nx, nl = adj[o]
    o2 = nx if pv == q else pv
    straight = nl if pv == q else pl_
    if straight:
        if math.hypot(o2[0] - o[0], o2[1] - o[1]) < 20:
            return None
        d2 = (o2[0] - o[0], o2[1] - o[1])
    else:                                                      # into a curve: its handle at o gives the edge
        h = handles.get((o, o2))
        if h is None or math.hypot(h[0] - o[0], h[1] - o[1]) < 10:
            return None
        d2 = (h[0] - o[0], h[1] - o[1])

    def meet(a1, b1, a2, b2):                                  # lines through two points each
        d1 = (b1[0] - a1[0], b1[1] - a1[1])
        d2 = (b2[0] - a2[0], b2[1] - a2[1])
        den = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(den) < 1e-9:
            return None
        t = ((a2[0] - a1[0]) * d2[1] - (a2[1] - a1[1]) * d2[0]) / den
        return (a1[0] + t * d1[0], a1[1] + t * d1[1])
    pq = adj[q]
    far = pq[0] if pq[2] == o else pq[2]                       # q's slanted edge runs to `far`
    VR = meet(far, q, (o[0] + d2[0], o[1] + d2[1]), o)
    VB = meet((m1 * pos[far][1] + c1, pos[far][1]), (m1 * pos[q][1] + c1, pos[q][1]), (pos[o][0] + d2[0], pos[o][1] + d2[1]), pos[o])
    if VR is None or VB is None or math.hypot(VR[0] - q[0], VR[1] - q[1]) > 40 or math.hypot(VB[0] - pos[q][0], VB[1] - pos[q][1]) > 120:
        return None
    nq = (VB[0] + q[0] - VR[0], VB[1] + q[1] - VR[1])
    # 0.81 (last round): the corner stays on its own edge: it never passes the level of the edge's far end (neck_range's
    # rule for a crotch). Where the two lines meet at a shallow angle a small move of the edge carries their meeting
    # far along it: @'s a's top crotch rode 100 up its slanted stem, 21 over the stem's top (a nub at the Bold)
    if (nq[1] - pos[far][1]) * (q[1] - far[1]) <= 0:
        return None
    return (nq, (VB[0] + o[0] - VR[0], VB[1] + o[1] - VR[1]))


def inside_flats(strokes, pos, adj, placed, pinned):
    """A short level flat between two slanted edges that is not on a pinned height (Y's crotch) keeps the width the
    solve gave it: it sits at the height where its two edges are that far apart."""
    line_of = {}
    for st in strokes:
        for es, (m, c) in zip((st["L"], st["R"]), st["lines"]):
            for e in es:
                line_of[frozenset(e)] = (m, c)
    for q, (pv, pl_, nx, nl) in adj.items():
        if not (nl and pl_ and q[1] == nx[1] and 1 <= abs(q[0] - nx[0]) <= 90) or q[1] in pinned:
            continue
        nn = adj[nx][2]
        if not adj[nx][3] or frozenset((pv, q)) not in line_of or frozenset((nx, nn)) not in line_of:
            continue
        (m1, c1), (m2, c2) = line_of[frozenset((pv, q))], line_of[frozenset((nx, nn))]
        w = pos[nx][0] - pos[q][0]
        if abs(m2 - m1) < 0.05:
            continue
        y = (w - (c2 - c1)) / (m2 - m1)
        if abs(y - pos[q][1]) > 120:                           # near-parallel edges: no meaning in where they part
            continue
        placed[q], placed[nx] = (m1 * y + c1, y), (m2 * y + c2, y)


def fork_stem(strokes, pos, adj, placed):
    """A stem under a fork (Y): its two edges each end on a slanted edge of a different stroke. It stands where the
    two junctions keep the difference in height they have in the Regular. Returns {node: (x, y)} for the stem's
    own nodes (everything between the two junctions that is not on a slanted edge), shifted."""
    slanted = {q for st in strokes for e in st["L"] + st["R"] for q in e}
    line_of = {}
    for si, st in enumerate(strokes):
        for es, (m, c) in zip((st["L"], st["R"]), st["lines"]):
            for e in es:
                line_of[frozenset(e)] = (m, c, si)
    ends = []
    for q in slanted:
        pv, pl_, nx, nl = adj[q]
        for o, straight, back, bstraight in ((pv, pl_, nx, nl), (nx, nl, pv, pl_)):
            if straight and bstraight and o[0] == q[0] and abs(o[1] - q[1]) >= 25 and frozenset((q, back)) in line_of \
                    and frozenset((q, o)) not in line_of:
                ends.append((q, o, line_of[frozenset((q, back))], o is nx))
    out = {}
    for i, (q1, o1, l1, fwd1) in enumerate(ends):
        for q2, o2, l2, fwd2 in ends[i + 1:]:
            if l1[2] == l2[2] or fwd1 == fwd2 or q1[0] == q2[0]:
                continue
            a, b = (q1, q2) if fwd1 else (q2, q1)              # walk from a forwards to b: the stem's own nodes
            chain, cur_ = [], adj[a][2]
            while cur_ != b and len(chain) < 200:
                chain.append(cur_)
                cur_ = adj[cur_][2]
            if cur_ != b or any(c in slanted for c in chain):
                continue
            (m1, c1, _), (m2, c2, _) = l1, l2
            x1, x2 = pos[q1][0], pos[q2][0]
            if abs(m1) < 1e-6 or abs(m2) < 1e-6 or abs(1 / m1 - 1 / m2) < 1e-9:
                continue
            want = q1[1] - q2[1]
            dx = (want - (x1 - c1) / m1 + (x2 - c2) / m2) / (1 / m1 - 1 / m2)
            if abs(dx) > 120:
                continue
            for c in chain:
                out[c] = (pos[c][0] + dx, pos[c][1])
            out[q1] = (x1 + dx, (x1 + dx - c1) / m1)
            out[q2] = (x2 + dx, (x2 + dx - c2) / m2)
            out["dx"] = dx
    return out


def balls(contours, tilted=False):
    """A ball terminal: two quarter turns the same way, about as wide as tall, that make a half round 50 to 130
    across. [(axis the diameter lies on, lo, hi, the other axis, lo, hi)]. tilted: also the balls drawn turned off
    the axis (`tilted_balls`, axis round)."""
    out = []
    sa = [sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))) for P in contours]
    ink = max(sa, key=abs) > 0 if sa else True
    for P, a_ in zip(contours, sa):
        if (a_ > 0) != ink:                                    # 0.81: a counter is not a ball (the command sign's
            continue                                           # round holes were read as balls and grew 1.4 times)
        on = [(i, q) for i, q in enumerate(P) if q[2] is not None]
        n = len(on)
        for k in range(n):
            (ia, a), (ib, b), (ic, c) = on[k], on[(k + 1) % n], on[(k + 2) % n]
            if (ib - ia) % len(P) != 3 or (ic - ib) % len(P) != 3:
                continue
            for ax in (0, 1):
                o = 1 - ax
                d = abs(c[ax] - a[ax])
                if abs(a[o] - c[o]) <= 6 and 50 <= d <= 130 and abs(abs(b[o] - a[o]) - d / 2) <= 0.2 * d \
                        and abs(b[ax] - (a[ax] + c[ax]) / 2) <= 0.15 * d:
                    cr1 = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
                    if abs(cr1) > 0.3 * d * d:
                        out.append((ax, min(a[ax], c[ax]), max(a[ax], c[ax]), o, min(a[o], b[o]), max(a[o], b[o])))
    if tilted:
        out += [t[:6] for t in tilted_balls(contours, out)]
    return out


# Axis round (16 November 2026): a ball at any tilt. The IPA hooks' balls (Ƙ Ⱳ Ƴ ⱳ ƴ, ƒ's two) are drawn turned off
# upright: the diameter's two ends 28 to 30 units apart across the axis (ƒ 14 and 18), so the reading above, which
# asks for them within 6, never found them and the ball law (`bold`'s "ball" spans, 1 + 0.40 f) never reached them:
# the engine read the ball's box as a stroke (Ƙ's ball 91 tall went to 64 in the Light, the stem's 0.70, and the
# neck before it to 0.59 of 400). A ball is found here by what makes it one, not by its alignment: three nodes joined
# by two curves, the chord between the outer two TILT_D_MIN to 130 long and within TILT_MAX of an axis, the arc's
# farthest point from the chord BALL_APEX of the chord out (a half round, or a half ellipse no flatter than 0.40 and
# no longer than 0.70) and within BALL_ALONG of the chord's middle, the turn as above, and ink all along the chord (a
# ball is solid across its diameter). A ball the reading above already found is not read again (an arc sharing two
# of its three nodes' box); of two arcs read on one ball, the rounder. Only a letter's: a sign's teardrop (comma,
# quotes) and an accent are parts of their own (`glyph_bold` reads them by the sign law and the marks' boxes). It adds
# 30 balls on 28 glyphs (the IPA and Latin Extended hooks and tails with a ball; see axis-0.81.md, axis round).
TILT_MAX = 25                       # degrees off the axis (the hooks 16.8 to 18.2, ƒ 8.0 and 11.3)
TILT_D_MIN = 70                     # the chord at least the smallest ball the upright reading finds on a full-size letter
                                    # (eopen's 71; only superiors and horns are smaller): x's and Y's bracket rounds, 56 to
                                    # 61, are not balls
BALL_APEX = (0.40, 0.70)            # the far point's distance from the chord, of the chord (a half circle 0.50)
BALL_ALONG = 0.12                   # its distance along the chord from the chord's middle, of the chord


def _bz(p, t):
    u = 1 - t
    return tuple(u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k] for k in (0, 1))


def _flatten(P, n=8):
    """A contour as a polyline (each curve cut in n)."""
    m = len(P)
    on = [i for i, q in enumerate(P) if q[2] is not None]
    pts = []
    for k, i in enumerate(on):
        j = on[(k + 1) % len(on)]
        ctl = [P[(i + d) % m][:2] for d in range((j - i) % m + 1)]
        if len(ctl) == 4:
            pts += [_bz(ctl, t / n) for t in range(n)]
        else:
            pts.append(ctl[0])
    return pts


def _inside(polys_, p):
    """Non-zero winding of point p against polylines."""
    w = 0
    for Q in polys_:
        for (x1, y1), (x2, y2) in zip(Q, Q[1:] + Q[:1]):
            cr = (x2 - x1) * (p[1] - y1) - (p[0] - x1) * (y2 - y1)
            if y1 <= p[1] < y2 and cr > 0:
                w += 1
            elif y2 <= p[1] < y1 and cr < 0:
                w -= 1
    return w != 0


def tilted_balls(contours, found=()):
    """Balls at a tilt of more than 6 units (see above): [(ax, lo, hi, o, lo2, hi2, (a, b, c), (ci, ia))]. ax is the
    axis nearer the chord, (lo, hi) the chord's ends on it, (lo2, hi2) the ball's half width on the other axis from
    the chord end nearer the far side's node b (as the reading above takes a's)."""
    out = []
    flat = None
    sa = [sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))) for P in contours]
    ink = max(sa, key=abs) > 0 if sa else True
    boxes = [((lo, hi) if ax == 0 else (lo2, hi2), (lo2, hi2) if ax == 0 else (lo, hi)) for ax, lo, hi, o, lo2, hi2 in found]
    for ci, (P, a_) in enumerate(zip(contours, sa)):
        if (a_ > 0) != ink:
            continue
        n = len(P)
        on = [(i, q) for i, q in enumerate(P) if q[2] is not None]
        for k in range(len(on)):
            (ia, a), (ib, b), (ic, c) = on[k], on[(k + 1) % len(on)], on[(k + 2) % len(on)]
            if (ib - ia) % n != 3 or (ic - ib) % n != 3 or P[ib][2] != "curve" or P[ic][2] != "curve":
                continue
            D = math.dist(a[:2], c[:2])
            if not TILT_D_MIN <= D <= 130:
                continue
            ax = 0 if abs(c[0] - a[0]) >= abs(c[1] - a[1]) else 1
            o = 1 - ax
            if abs(a[o] - c[o]) <= 6 or math.degrees(math.asin(min(1.0, abs(a[o] - c[o]) / D))) > TILT_MAX:
                continue
            ux, uy = (c[0] - a[0]) / D, (c[1] - a[1]) / D
            m = ((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)
            pts = [_bz([P[(i0 + j) % n][:2] for j in range(4)], t / 16) for i0 in (ia, ib) for t in range(17)]
            side = [(p[0] - m[0]) * uy - (p[1] - m[1]) * ux for p in pts]
            if min(side) < -2 and max(side) > 2:                   # the arc crosses its chord: no half round
                continue
            far = max(range(len(pts)), key=lambda i: abs(side[i]))
            h = abs(side[far]) / D
            along = ((pts[far][0] - m[0]) * ux + (pts[far][1] - m[1]) * uy) / D
            if not (BALL_APEX[0] <= h <= BALL_APEX[1]) or abs(along) > BALL_ALONG:
                continue
            cr1 = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
            if abs(cr1) <= 0.3 * D * D:
                continue
            if any(sum(1 for q in (a, b, c) if bx[0] - 1 <= q[0] <= bx[1] + 1 and by[0] - 1 <= q[1] <= by[1] + 1) >= 2
                   for bx, by in boxes):
                continue
            # a ball is solid across its diameter: the chord runs through ink from end to end (the outside of a curved
            # stroke, ʔ's and ʕ's tops, is a half round too, but its chord crosses the counter)
            if flat is None:
                flat = [_flatten(Q) for Q in contours]
            if not all(_inside(flat, (a[0] + (c[0] - a[0]) * f_, a[1] + (c[1] - a[1]) * f_)) for f_ in (0.2, 0.35, 0.5, 0.65, 0.8)):
                continue
            e = a if abs(a[o] - b[o]) <= abs(c[o] - b[o]) else c
            out.append((abs(h - 0.5), (ax, min(a[ax], c[ax]), max(a[ax], c[ax]), o, min(e[o], b[o]), max(e[o], b[o]),
                        (a[:2], b[:2], c[:2]), (ci, ia))))
    # one ball, one reading: of two arcs that share two nodes (a ball read from its neck and again from its side), the
    # rounder half
    keep = []
    for _h, t in sorted(out, key=lambda r: r[0]):
        if not any(t[7][0] == k[7][0] and len(set(t[6]) & set(k[6])) >= 2 for k in keep):
            keep.append(t)
    return keep


def shallow(contours, polys_):
    """Slanted strokes that lie nearer level than upright (the top of g's loop): two straight edges, near parallel,
    ink between. [(lower edge, upper edge, thickness)], an edge its two nodes, left first."""
    edges = []
    for P in contours:
        idx = [i for i, q in enumerate(P) if q[2] is not None]
        for k, i in enumerate(idx):
            j = idx[(k + 1) % len(idx)]
            a, b = P[i][:2], P[j][:2]
            if (j - i) % len(P) == 1 and abs(b[0] - a[0]) >= 70 and 4 <= abs(b[1] - a[1]) < 0.6 * abs(b[0] - a[0]):
                edges.append((a, b) if a[0] < b[0] else (b, a))

    def ink(x, y):
        return any(a <= x <= b for a, b in scan(polys_, y, 1))
    out = []
    for i, e1 in enumerate(edges):
        for e2 in edges[i + 1:]:
            s1 = (e1[1][1] - e1[0][1]) / (e1[1][0] - e1[0][0])
            s2 = (e2[1][1] - e2[0][1]) / (e2[1][0] - e2[0][0])
            lo, hi = max(e1[0][0], e2[0][0]), min(e1[1][0], e2[1][0])
            if abs(math.atan(s1) - math.atan(s2)) > 0.12 or hi - lo < 30:
                continue
            xm = (lo + hi) / 2
            ya = e1[0][1] + (xm - e1[0][0]) * s1
            yb = e2[0][1] + (xm - e2[0][0]) * s2
            t = abs(yb - ya) / math.sqrt(1 + ((s1 + s2) / 2) ** 2)
            if 25 <= t <= 130 and ink(xm, (ya + yb) / 2) and not ink(xm, min(ya, yb) - 3) and not ink(xm, max(ya, yb) + 3):
                out.append(((e1, e2) if ya < yb else (e2, e1)) + (t,))
    return out


def facing(contours, polys_):
    """Slanted smooth nodes and what faces them across the ink: another slanted smooth node (s's spine), or a
    straight slanted edge (R's leg: one edge straight, one curved). [(node, node or edge, thickness, kind)]."""
    nodes, lines = [], []
    for P in contours:
        n = len(P)
        idx = [i for i, q in enumerate(P) if q[2] is not None]
        for k, i in enumerate(idx):
            j = idx[(k + 1) % len(idx)]
            a, b = P[i], P[j]
            if (j - i) % n == 1 and math.hypot(b[0] - a[0], b[1] - a[1]) >= 70 and abs(b[0] - a[0]) >= 12 and abs(b[1] - a[1]) >= 30:
                lines.append((a[:2], b[:2]) if a[1] < b[1] else (b[:2], a[:2]))
        for i, q in enumerate(P):
            if q[2] is None or not q[3]:
                continue
            a, b = P[i - 1], P[(i + 1) % n]
            if a[2] is not None and b[2] is not None:
                continue
            d = (b[0] - q[0], b[1] - q[1]) if b[2] is None else (q[0] - a[0], q[1] - a[1])
            L = math.hypot(*d)
            if L >= 5 and abs(d[0]) >= 0.25 * L and abs(d[1]) >= 0.25 * L:
                nodes.append((q[:2], (d[0] / L, d[1] / L)))

    def ink(x, y):
        return any(a <= x <= b for a, b in scan(polys_, y, 1))
    out, seen = [], set()
    for q, u in nodes:
        for nrm in ((-u[1], u[0]), (u[1], -u[0])):
            if not ink(q[0] + nrm[0] * 3, q[1] + nrm[1] * 3):
                continue
            t = 3.0
            while t < 140 and ink(q[0] + nrm[0] * t, q[1] + nrm[1] * t):
                t += 1.0
            if t >= 140 or t < 25:
                continue
            ex = (q[0] + nrm[0] * t, q[1] + nrm[1] * t)
            cand = [(math.dist(ex, o), o) for o, _ in nodes if o != q and math.dist(ex, o) <= 28]
            if cand:
                o = min(cand)[1]
                if frozenset((q, o)) not in seen:
                    seen.add(frozenset((q, o)))
                    up, low = (q, o) if q[1] >= o[1] else (o, q)
                    out.append((up, low, t, "node"))
                continue
            for e in lines:
                (x0, y0), (x1, y1) = e
                L = math.hypot(x1 - x0, y1 - y0)
                off = abs((x1 - x0) * (ex[1] - y0) - (y1 - y0) * (ex[0] - x0)) / L
                along = ((ex[0] - x0) * (x1 - x0) + (ex[1] - y0) * (y1 - y0)) / L
                if off <= 2.5 and 0 <= along <= L and abs(u[0] * (x1 - x0) + u[1] * (y1 - y0)) / L > 0.9:
                    out.append((q, e, t, "edge"))
    return out


def spine(contours, up, low, v, t=None):
    """A curved slanted stroke (the spine of s; any stroke with a node on each edge facing the other): the two nodes
    move apart along the stroke's normal until it has its Bold thickness across itself. Returns the x and y
    constraints."""
    def tangent(pt):
        for P in contours:
            for i, q in enumerate(P):
                if q[:2] == pt and q[2] is not None:
                    h = P[(i + 1) % len(P)]
                    d = (h[0] - q[0], h[1] - q[1])
                    L = math.hypot(*d)
                    return (d[0] / L, d[1] / L)
        raise KeyError(f"no node at {pt}")
    tu, tl = tangent(up), tangent(low)
    if tu[0] * tl[0] + tu[1] * tl[1] < 0:
        tl = (-tl[0], -tl[1])
    t = ((tu[0] + tl[0]) / 2, (tu[1] + tl[1]) / 2)
    L = math.hypot(*t)
    nrm = (-t[1] / L, t[0] / L)
    d = (up[0] - low[0], up[1] - low[1])
    if d[0] * nrm[0] + d[1] * nrm[1] < 0:
        nrm = (-nrm[0], -nrm[1])
    across = d[0] * nrm[0] + d[1] * nrm[1]
    gain = across * (cap_stem(v) / CAP_STEM - 1) if across >= DIAG_THICK and v.get("fig") else SPINE * v["f"] if across >= DIAG_THICK else (across * (DIAG["thin_lc"] - 1) * v["ft"] if v["stem"] >= LIGHT_STEM else
                                                 thin_law(v, lambda ft: across * (1 + (DIAG["thin_lc"] - 1) * ft)) - across)
    if v.get("sub") == "small sign":                           # 0.81: SIGN_K, as every other part of such a sign
        gain = abs(across) * (sign_ratio(v) - 1)
    cons = {"x": [], "y": []}
    for ax, key in ((0, "x"), (1, "y")):
        a, b = sorted((low[ax], up[ax]))
        sign = 1 if up[ax] >= low[ax] else -1
        if a != b:
            cons[key].append((a, b, (b - a) + sign * gain * nrm[ax], "spine"))
    return cons, d[0] * nrm[0] + d[1] * nrm[1]


# ---------------------------------------------------------------- moving the knots

def solve(knots, cons, pins):
    """knots: sorted values. cons: [(a, b, target gap, weight)]. pins: {knot: value}. Least squares, then whole
    units. Returns {knot: new}."""
    idx = {k: i for i, k in enumerate(knots)}
    free = [k for k in knots if k not in pins]
    col = {k: i for i, k in enumerate(free)}
    rows, rhs = [], []
    for con in cons:
        if len(con) == 4:
            a, b, target, w = con
            coefs = {b: 1.0, a: -1.0}
        else:
            coefs, target, w = con
        r = [0.0] * len(free)
        c = target
        for k, cf in coefs.items():
            if k in pins:
                c -= cf * pins[k]
            else:
                r[col[k]] += cf
        if any(r):
            sw = math.sqrt(w)
            rows.append([x * sw for x in r])
            rhs.append(c * sw)
    if not free:
        return dict(pins)
    x = np.linalg.lstsq(np.array(rows), np.array(rhs), rcond=None)[0]
    out = dict(pins)
    for k in free:
        out[k] = float(x[col[k]])
    return out


def _cons(knots, strokes, gaps, extra, v, target, ax, keep=(), spans=()):
    """One axis's constraints: ([(a, b, target gap, weight)], strokes held exactly, counters)."""
    cons, hard = [], []
    for a, b in zip(knots, knots[1:]):
        g = b - a
        cons.append((a, b, g, 1e-3 / (g * g)))                   # a tie-breaker only
    for a, b in spans:
        g = b - a
        cons.append((a, b, g, 1.0 / (g * g)))                    # every piece of outline keeps its size, in proportion
    gain = {}
    for (a, b), s in strokes.items():
        t = b - a
        want = target(t, all(s["straight"]), v)
        if want is None:
            continue
        hard.append((a, b, t, want, "stroke"))
        gain[a] = gain[b] = (want - t, all(s["straight"]))
    for a, b, want, kind in extra:
        hard = [h for h in hard if (h[0], h[1]) != (a, b)]
        hard.append((a, b, b - a, want, kind))
    for a, b, t, want, kind in hard:
        cons.append((a, b, want, 1e4))
    soft = []
    if ax == 0:
        for (a, b), s in gaps.items():
            ga, gb = gain.get(a), gain.get(b)
            if not ga or not gb:                               # a counter lies between two strokes (a gap to a
                continue                                       # serif's tip is not one)
            lose = sum(INWARD["straight" if g[1] else "round"] * g[0] for g in (ga, gb) if g)
            c = b - a
            cons.append((a, b, c - lose, 400.0 / (c * c)))
            soft.append((a, b, c, c - lose, "counter"))
    for a, b in keep:
        cons.append((a, b, b - a, 1e3))
    return cons, hard, soft


def _exact(new, knots, hard, soft, keep, pins, spans, ax):
    """Whole units, with every stroke exactly its size. Returns the report rows."""
    exact = [(a, b, round(want)) for a, b, t, want, kind in hard]
    if ax == 0:
        exact += [(a, b, round(want)) for a, b, c, want, kind in soft]
    for a, b, w in sorted(exact, key=lambda e: (e[1], e[0])):
        d = (new[b] - new[a]) - w
        if not d:
            continue
        if ax == 0:
            for k in knots:                                    # across: everything from this edge on moves over
                if k >= b:
                    new[k] -= d
        elif b not in pins:
            new[b] -= d
        elif a not in pins:
            new[a] += d
    held = {k for e in exact for k in e[:2]} | set(pins)
    for a, b in sorted(keep):                                    # a softened corner keeps its size
        d = (new[b] - new[a]) - (b - a)
        if not d:
            continue
        if a not in held:
            new[a] += d
        elif b not in held:
            new[b] -= d
    rep = [(a, b, b - a, b - a, new[b] - new[a], "turned over") for a, b in spans if new[b] < new[a]]
    rep += [(a, b, t, round(want, 1), new[b] - new[a], kind) for a, b, t, want, kind in hard]
    rep += [(a, b, c, round(want, 1), new[b] - new[a], kind) for a, b, c, want, kind in soft]
    return rep


def carry(P, new_on):
    """Every point of a contour from its nodes' new places: a curve goes into the box its two nodes now span."""
    class _Q:
        def __init__(s, q):
            s.type = q[2]
    new = [None] * len(P)
    for i, q in enumerate(P):
        if q[2] is not None:
            new[i] = new_on[i]
    for i, mid, j in segments([_Q(q) for q in P]):
        a, b = P[i], P[j]
        for k, m in enumerate(mid):
            end_old, end_new = (a, new[i]) if k == 0 else (b, new[j])
            xy = []
            for ax in (0, 1):
                if abs(b[ax] - a[ax]) < 1e-6:
                    xy.append(end_new[ax] + (P[m][ax] - end_old[ax]))
                else:
                    xy.append(new[i][ax] + (P[m][ax] - a[ax]) * (new[j][ax] - new[i][ax]) / (b[ax] - a[ax]))
            new[m] = (round(xy[0]), round(xy[1]))
    return [(x, y, q[2], q[3]) for (x, y), q in zip(new, P)]


def keep_tangents(P, N):
    """At a smooth node that is not level or upright, both handles go back onto the Regular's direction (their
    lengths as carried), so the instance half way has the same tangent as both masters."""
    n = len(P)
    out = list(N)
    for i, q in enumerate(P):
        if q[2] is None or not q[3]:
            continue
        a, b = P[i - 1], P[(i + 1) % n]
        if a[2] is not None and b[2] is not None:
            continue
        for h, other in ((i - 1, (i + 1) % n), ((i + 1) % n, i - 1)):
            if P[h][2] is not None:
                continue
            d = (P[h][0] - q[0], P[h][1] - q[1])
            L = math.hypot(*d)
            if L < 5 or abs(d[0]) < 0.02 * L or abs(d[1]) < 0.02 * L:
                continue                                           # a softened corner, or level or upright
            if P[other][2] is not None:
                # a line on the other side: the handle follows the line's new direction
                ln = (N[i][0] - N[other][0], N[i][1] - N[other][1])
                Ln = math.hypot(*ln)
                u = (ln[0] / Ln, ln[1] / Ln)
            else:
                u = (d[0] / L, d[1] / L)
            nl = (N[h][0] - N[i][0]) * u[0] + (N[h][1] - N[i][1]) * u[1]
            nl = max(nl, 1.0) if P[other][2] is None else abs(nl)
            step = -1 if h == i - 1 else 1                       # the curve's other node: the handle stays in its box
            e = (i + 3 * step) % n
            for ax in (0, 1):
                room = (N[e][ax] - N[i][ax]) * (1 if u[ax] > 0 else -1)
                if abs(u[ax]) > 1e-9 and room >= 0:
                    nl = min(nl, room / abs(u[ax]))
            out[h] = (round(N[i][0] + u[0] * nl), round(N[i][1] + u[1] * nl), None, False)
    return out


def no_turn_back(P, N):
    """A curve that runs one way on an axis in the Regular runs one way in the Bold: a handle carried past its
    curve's nodes (after a node was placed on a line or a neck was set) is drawn back towards its own node, along
    its own direction, until it is inside the nodes' span. A handle never sits on its node."""
    class _Q:
        def __init__(s, q):
            s.type = q[2]
    out = list(N)
    for i, mid, j in segments([_Q(q) for q in P]):
        if len(mid) != 2:
            continue
        for m, own, far in ((mid[0], i, j), (mid[1], j, i)):
            k = 1.0
            for ax in (0, 1):
                reg = [P[i][ax], P[mid[0]][ax], P[mid[1]][ax], P[j][ax]]
                d = [b - a for a, b in zip(reg, reg[1:])]
                if any(x > 0 for x in d) and any(x < 0 for x in d):
                    continue
                lo, hi = sorted((out[own][ax], out[far][ax]))
                hv = out[m][ax] - out[own][ax]
                if out[m][ax] < lo or out[m][ax] > hi:
                    room = (hi - out[own][ax]) if hv > 0 else (out[own][ax] - lo)
                    k = min(k, max(room, 0) / abs(hv))
            if k < 1.0:
                out[m] = (round(out[own][0] + (out[m][0] - out[own][0]) * k), round(out[own][1] + (out[m][1] - out[own][1]) * k), None, False)
            xy = list(out[m][:2])
            for ax in (0, 1):                                  # the last unit, where whole units left it outside
                reg = [P[i][ax], P[mid[0]][ax], P[mid[1]][ax], P[j][ax]]
                d = [b - a for a, b in zip(reg, reg[1:])]
                if not (any(x > 0 for x in d) and any(x < 0 for x in d)):
                    lo, hi = sorted((out[own][ax], out[far][ax]))
                    xy[ax] = min(max(xy[ax], lo), hi)
            if tuple(xy) == out[own][:2] and P[m][:2] != P[own][:2]:
                ax = 0 if abs(out[far][0] - out[own][0]) >= abs(out[far][1] - out[own][1]) else 1
                if out[far][ax] != out[own][ax]:
                    xy[ax] += 1 if out[far][ax] > out[own][ax] else -1
            out[m] = (xy[0], xy[1], None, False)
        for ax in (0, 1):                                      # and the two handles in the order the curve runs
            reg = [P[i][ax], P[mid[0]][ax], P[mid[1]][ax], P[j][ax]]
            d = [b - a for a, b in zip(reg, reg[1:])]
            if any(x > 0 for x in d) and any(x < 0 for x in d):
                continue
            run = out[j][ax] - out[i][ax]
            h1, h2 = out[mid[0]], out[mid[1]]
            if run * (h2[ax] - h1[ax]) < 0:
                q = list(h1[:2])
                q[ax] = h2[ax]
                out[mid[0]] = (q[0], q[1], None, False)
    return out


def no_inflection(P, N):
    """A curve that bends one way in the Regular bends one way in the Bold: where carrying it into a narrower box
    has made it an S (a bracket whose end moved onto its stroke's line), the handle that overshoots is drawn back
    along its own direction until the curve bends one way again."""
    class _Q:
        def __init__(s, q):
            s.type = q[2]

    def turn(a, h1, h2, b):
        c1 = (h1[0] - a[0]) * (h2[1] - h1[1]) - (h1[1] - a[1]) * (h2[0] - h1[0])
        c2 = (h2[0] - h1[0]) * (b[1] - h2[1]) - (h2[1] - h1[1]) * (b[0] - h2[0])
        return c1, c2
    out = list(N)
    for i, mid, j in segments([_Q(q) for q in P]):
        if len(mid) != 2:
            continue
        r1, r2 = turn(P[i], P[mid[0]], P[mid[1]], P[j])
        b1, b2 = turn(out[i], out[mid[0]], out[mid[1]], out[j])
        if r1 * r2 < 0 or b1 * b2 >= 0:
            continue
        done = False
        for m, own in ((mid[0], i), (mid[1], j)):
            for k in (0.85, 0.7, 0.55):                        # no further: a handle cut shorter than this redraws the curve
                h = (round(out[own][0] + (out[m][0] - out[own][0]) * k), round(out[own][1] + (out[m][1] - out[own][1]) * k), None, False)
                trial = list(out)
                trial[m] = h
                t1, t2 = turn(trial[i], trial[mid[0]], trial[mid[1]], trial[j])
                if t1 * t2 >= 0 and h[:2] != out[own][:2]:
                    out, done = trial, True
                    break
            if done:
                break
    return out


def _interp(m, x):
    ks = sorted(m)
    if not ks:
        return x
    if x <= ks[0]:
        return m[ks[0]] + (x - ks[0])
    if x >= ks[-1]:
        return m[ks[-1]] + (x - ks[-1])
    for a, b in zip(ks, ks[1:]):
        if a <= x <= b:
            return m[a] + (x - a) * (m[b] - m[a]) / (b - a)


class _Pt:
    def __init__(s, q):
        s.x, s.y, s.type, s.smooth = q


class _Glyph:
    def __init__(s, contours):
        s.contours = [type("C", (), {"points": [_Pt(q) for q in P]})() for P in contours]


def necks_of(contours, pinned=()):
    """The crotches of parts.joins_of that are necks: between a branch's 32 and a run-in's 54 (parts.NECK_BRANCH,
    NECK_RUN; a's bowl stroke at its stem, 58, is a stroke, as parts.EXPECT has it), and not on a pinned height
    (the figure one's flag leaves the top of its stem at the cap line)."""
    import parts as PARTS
    return [r for r in PARTS.joins_of(_Glyph(contours)) if 25 <= r[2] <= PARTS.NECK_RUN + 2 and r[1] not in pinned]


# 0.89 (pass W0): a branch's neck is read at its TRUE narrowest place in every master, as the Regular holds it since
# 0.88 (parts.true_neck_at, pass T1: the crotch solved for 32 at the narrowest place, 25 to 40 units past the crotch
# point, which now reads 33.3 to 35.2). The masters aimed the crotch-point reading at its Regular value times the
# neck law, so their true necks were whatever the crotch point left. A branch is a crotch whose curve leaves the stem
# by parts.LEAVE in the Regular (n h m r u b d p q, a's lower join); a run-in and a hooked letter's first drawing keep
# the crotch-point reading. The target is the Regular's true neck times the same law (v["neck"], unchanged).
def is_branch(leave):
    import parts as PARTS
    return tuple(leave) == tuple(PARTS.LEAVE)


def _branch_curve(P, i, h):
    """The curve leaving crotch i through its handle h, crotch first: its four point indices."""
    n = len(P)
    s = 1 if h == (i + 1) % n else -1
    return [(i + s * k) % n for k in range(4)]


def neck_others(contours, ci, idx):
    """Dense points of every segment, curve or line, sharing no node with the branch curve idx (contour ci)."""
    import parts as PARTS
    ends = {(ci, idx[0]), (ci, idx[3])}
    pts = []
    for cj, Q in enumerate(contours):
        m = len(Q)
        on = [k for k in range(m) if Q[k][2] is not None]
        for a, b in zip(on, on[1:] + on[:1]):
            if (cj, a) in ends or (cj, b) in ends:
                continue
            ctrl = [Q[(a + k) % m][:2] for k in range((b - a) % m + 1)]
            if len(ctrl) == 4:
                pts.append(PARTS._bez_np(ctrl, 480)[0])
            else:
                (x0, y0), (x1, y1) = ctrl[0], ctrl[-1]
                u = np.linspace(0, 1, max(2, int(math.hypot(x1 - x0, y1 - y0) * 2)) + 1)[:, None]
                pts.append(np.hstack([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]))
    return np.vstack(pts)


def true_neck_of(ctrl, others):
    """parts.true_neck_at on a master's points: from the branch curve's first TRUE_T to the other segments."""
    import parts as PARTS
    o, t = PARTS._bez_np(ctrl)
    o = o[t <= PARTS.TRUE_T]
    return float(np.hypot(o[:, None, 0] - others[None, :, 0], o[:, None, 1] - others[None, :, 1]).min())


def branch_neck(contours, ci, i, h):
    """The true neck at crotch i (its leaving handle h) of contour ci."""
    idx = _branch_curve(contours[ci], i, h)
    return true_neck_of([contours[ci][k][:2] for k in idx], neck_others(contours, ci, idx))


NECK_FACING = False       # 0.91 (H1c): True: every glyph's set_necks reads its neck against the curve it faces in the
                          # Regular; False: only a glyph whose hints say neck_facing (a's family). Every glyph would
                          # move 51 glyphs' Bold or Light (eight, dollar, cent, ...): a round of its own


def set_necks(reg, new, v, pinned=()):
    """A crotch (where a curve leaves a stem's edge) climbs or drops along its stem until the neck, the least
    distance from the crotch to the curve facing it, is the Regular's times the hairline's growth. The curve's
    last handle moves with the crotch. 0.89 (W0): a branch's neck is its true narrowest place (above)."""
    import parts as PARTS
    done = []
    for x, y, d, leave, flat in necks_of(reg, pinned):
        ci, i = next((ci, i) for ci, P in enumerate(reg) for i, q in enumerate(P) if q[:2] == (x, y) and q[2] and not q[3])
        P, N = reg[ci], new[ci]
        n = len(P)
        h = (i - 1) % n if P[i - 1][2] is None else (i + 1) % n
        if is_branch(leave):
            r_ = _set_branch(reg, new, v, ci, i, leave)
            if r_:
                done.append(r_)
            continue
        want = d * v["neck"]
        segs = []
        for cj, Q in enumerate(new):
            for a, mid, b in segments([_Pt(q) for q in Q]):
                if mid and not (cj == ci and i in (a, b)):
                    segs.append([Q[a][:2]] + [Q[m][:2] for m in mid] + [Q[b][:2]])
        nx, ny = N[i][:2]
        rng = neck_range(P, N, i, h)
        if rng is None:
            continue
        # 0.91 (H1c): the neck is read against the curve the crotch faces in the Regular. Read against every curve,
        # a place far down the stem where another curve (a's bowl foot, under the counter) happens to stand at the
        # wanted distance can match a hair better than the true one: a's counter crotch dropped 26 units in the Bold
        keep = list(range(len(segs)))
        if NECK_FACING or v.get("neck_facing"):
            rsegs = []
            for cj, Q in enumerate(reg):
                for a, mid, b in segments([_Pt(q) for q in Q]):
                    if mid and not (cj == ci and i in (a, b)):
                        rsegs.append([Q[a][:2]] + [Q[m][:2] for m in mid] + [Q[b][:2]])
            if len(rsegs) == len(segs):
                keep = [min(range(len(rsegs)), key=lambda k: PARTS.neck((x, y), rsegs[k]))]
        segs = [segs[k] for k in keep] if len(keep) < len(segs) else segs
        score = lambda yy: abs(min(PARTS.neck((nx, yy), sg) for sg in segs) - want)   # noqa: E731
        if v["f"] < 0:
            # 0.81, towards the Light (which has no sparse master): a neck is a distance between a point and a
            # curve, so half way it sags off the straight line between its two values (g's ear 1.6 under at 375).
            # The crotch goes where the worse of the two misses, at the master and half way, is least: the rule
            # bold() keeps for a slanted stroke's thickness.
            half = [[((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) + p[2:] for p, q in zip(Pr, Qn)] for Pr, Qn in zip(reg, new)]
            hsegs = []
            for cj, Q in enumerate(half):
                for a, mid, b in segments([_Pt(q) for q in Q]):
                    if mid and not (cj == ci and i in (a, b)):
                        hsegs.append([Q[a][:2]] + [Q[m][:2] for m in mid] + [Q[b][:2]])
            hsegs = [hsegs[k] for k in keep] if len(keep) < len(hsegs) else hsegs
            want_h = d * (1 + (v["neck"] - 1) / 2)
            score = lambda yy: max(abs(min(PARTS.neck((nx, yy), sg) for sg in segs) - want),   # noqa: E731
                                   abs(min(PARTS.neck(((x + nx) / 2, (y + yy) / 2), sg) for sg in hsegs) - want_h))
        best = min(range(max(ny - 60, rng[0]), min(ny + 60, rng[1]) + 1), key=score, default=ny)
        dy = best - ny
        N[i] = (nx, best) + N[i][2:]
        N[h] = (N[h][0], N[h][1] + dy, None, False)
        done.append((x, y, d, round(want, 1), round(min(PARTS.neck((nx, best), sg) for sg in segs), 1), dy))
    return done


def branch_handle(P, i, leave):
    """The handle by which a branch's curve leaves crotch i (the neighbour off-curve point at the leave vector)."""
    n = len(P)
    for h in ((i - 1) % n, (i + 1) % n):
        if P[h][2] is None and (abs(P[h][0] - P[i][0]), abs(P[h][1] - P[i][1])) == tuple(leave):
            return h
    return None


def _set_branch(reg, new, v, ci, i, leave):
    """set_necks for a branch (0.89, W0): the crotch climbs or drops along its stem, its leaving handle with it, to
    where the master's TRUE neck is the Regular's true neck times v["neck"]; towards the Light, the worse of the two
    misses at the master and half way is least (set_necks' rule). Returns (x, y, Regular true neck, want, got, dy)."""
    P, N = reg[ci], new[ci]
    h = branch_handle(P, i, leave)
    if h is None:
        return None
    rng = neck_range(P, N, i, h)
    if rng is None:
        return None
    tr = branch_neck(reg, ci, i, h)
    want = tr * v["neck"]
    idx = _branch_curve(N, i, h)
    oth = neck_others(new, ci, idx)
    base = [N[k][:2] for k in idx]
    nx, ny = base[0]

    def ctrl(B_, yy, dy):
        c_ = list(B_)
        c_[0], c_[1] = (c_[0][0], yy), (c_[1][0], c_[1][1] + dy)
        return c_
    score = lambda yy: abs(true_neck_of(ctrl(base, yy, yy - ny), oth) - want)   # noqa: E731
    if v["f"] < 0:
        half = [[((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) + p[2:] for p, q in zip(Pr, Qn)] for Pr, Qn in zip(reg, new)]
        oth_h = neck_others(half, ci, idx)
        base_h = [half[ci][k][:2] for k in idx]
        want_h = tr * (1 + (v["neck"] - 1) / 2)
        score = lambda yy: max(abs(true_neck_of(ctrl(base, yy, yy - ny), oth) - want),   # noqa: E731
                               abs(true_neck_of(ctrl(base_h, base_h[0][1] + (yy - ny) / 2, (yy - ny) / 2), oth_h) - want_h))
    best = nearest_best(range(max(ny - 60, rng[0]), min(ny + 60, rng[1]) + 1), score, ny)
    dy = best - ny
    N[i] = (nx, best) + N[i][2:]
    N[h] = (N[h][0], N[h][1] + dy, None, False)
    return (P[i][0], P[i][1], round(tr, 2), round(want, 1), round(true_neck_of(ctrl(base, best, dy), oth), 2), dy)


BRANCH_TOL = 0.5          # parts.NECK_TOL's whole-unit step (a unit of crotch height moves the true neck 0.4 to 0.7)


def nearest_best(cands, score, at):
    """Of the places whose miss is within BRANCH_TOL of the least, the nearest to where the engine put the crotch: the
    true neck is not monotone along a stem (m's first crotch read the target 39 at +5 and again at +42, past the
    other arch's shoulder), so the least miss alone can jump to a far solution."""
    cands = list(cands)
    if not cands:
        return at
    sc = {c: score(c) for c in cands}
    least = min(sc.values())
    return min((c for c in cands if sc[c] <= least + BRANCH_TOL), key=lambda c: abs(c - at))


def neck_range(P, N, i, h):
    """0.81: where a crotch may go: (lowest y, highest y) in the other master N. The curves on both sides of it keep
    running the way they run in the Regular: the crotch never passes the level of either neighbouring node. 0.80
    moved a comma's crotch 57 up its tail past the ball's top (the quotes' balls swallowed their crotch and the
    curve turned), and dropped glottal stop's crotch 19 under the near-level curve leaving it, which turned back."""
    n = len(P)
    lo, hi = -10 ** 6, 10 ** 6
    for step in (-1, 1):
        far = (i + step) % n
        while P[far][2] is None:
            far = (far + step) % n
        if P[far][1] < P[i][1]:
            lo = max(lo, N[far][1])
        elif P[far][1] > P[i][1]:
            hi = min(hi, N[far][1])
        else:
            lo, hi = max(lo, N[far][1]), min(hi, N[far][1])
    del h
    return (lo, hi) if lo <= hi else None


# A neck is a distance between a point and a curve that both travel in straight lines from one master to the
# other, so along the axis it sags under the straight line between its two values (g's ear: 2.6 under at weight
# 550, 6% of the neck; every other neck stays within 1.5). No place for the Bold's crotch holds both the Bold and
# the middle (the best leaves 1.7 over and 1.8 under). So a glyph whose neck sags more than MID_MISS has a third,
# sparse master at MID_WEIGHT, where the sag peaks: the instance there, with the crotch moved along its stem until
# the neck is on its target. The research report's rule: an intermediate master only where a measured residual
# exceeds tolerance, and only for the glyphs that need it. 0.82 (owner round 8, axis): the same design place, stem
# 104.5, half way in ratio between the Regular and the Bold master; it was 550 on the 0.81 axis and is 600 (SemiBold)
# on the 0.82 axis (weightaxis.py).
MID_WEIGHT = 600
MID_MISS = 1.5


def mid_master(reg, new, v, pinned=None):
    """The glyph at MID_WEIGHT if it needs a master there, else None. reg, new: its two masters' contours."""
    import parts as PARTS
    stem = v["stem"]
    tm = (dict(axis_map(stem))[MID_WEIGHT] - REG_STEM) / (stem - REG_STEM)
    ys = sorted({q[1] for P in reg for q in P if q[2] is not None and not is_dot(P)})
    if pinned is None:
        pinned = {y for y in ys if y in ZONES or (min(abs(y - ys[0]), abs(y - ys[-1])) <= 1 and any(abs(y - z) <= 15 for z in ZONES))}
    M = [[(p[0] + (q[0] - p[0]) * tm, p[1] + (q[1] - p[1]) * tm, p[2], p[3]) for p, q in zip(P, Q)] for P, Q in zip(reg, new)]
    changed = False
    for x, y, d, leave, flat in necks_of(reg, pinned):
        ci, i = next((ci, i) for ci, P in enumerate(reg) for i, q in enumerate(P) if q[:2] == (x, y) and q[2] and not q[3])
        n = len(reg[ci])
        h = (i - 1) % n if reg[ci][i - 1][2] is None else (i + 1) % n
        if is_branch(leave):                                   # 0.89 (W0): a branch at its true neck, as set_necks
            hb = branch_handle(reg[ci], i, leave)
            if hb is None:
                continue
            tr = branch_neck(reg, ci, i, hb)
            want = tr * (1 + (v["neck"] - 1) * tm)
            idx = _branch_curve(M[ci], i, hb)
            oth = neck_others(M, ci, idx)
            base = [M[ci][k][:2] for k in idx]
            cx, cy = base[0]

            def tn_at(yy, base=base, oth=oth, cy=cy):
                c_ = list(base)
                c_[0], c_[1] = (c_[0][0], yy), (c_[1][0], c_[1][1] + yy - cy)
                return true_neck_of(c_, oth)
            if abs(tn_at(cy) - want) <= MID_MISS:
                continue
            best = nearest_best(range(round(cy) - 25, round(cy) + 26), lambda yy: abs(tn_at(yy) - want), cy)
            dy = best - cy
            M[ci][i] = (cx, best) + M[ci][i][2:]
            M[ci][hb] = (M[ci][hb][0], M[ci][hb][1] + dy, None, False)
            changed = True
            continue
        segs = []
        for cj, Q in enumerate(M):
            for a, mid, b in segments([_Pt(q) for q in Q]):
                if mid and not (cj == ci and i in (a, b)):
                    segs.append([Q[a][:2]] + [Q[m][:2] for m in mid] + [Q[b][:2]])
        want = d * (1 + (v["neck"] - 1) * tm)
        cx, cy = M[ci][i][:2]
        got = min(PARTS.neck((cx, cy), sg) for sg in segs)
        if abs(got - want) <= MID_MISS:
            continue
        best = min(range(round(cy) - 25, round(cy) + 26), key=lambda yy: abs(min(PARTS.neck((cx, yy), sg) for sg in segs) - want))
        dy = best - cy
        M[ci][i] = (cx, best) + M[ci][i][2:]
        M[ci][h] = (M[ci][h][0], M[ci][h][1] + dy, None, False)
        changed = True
    if not changed:
        return None
    return [[(round(x), round(y), t, s_) for x, y, t, s_ in P] for P in M]


def open_tail(t, v):
    """A curved level stroke from a round stroke out to a terminal: the mean of the round stroke's growth (146 / 82)
    and the terminal tip's (TIP), on f (a thick part's share) towards the Bold and the Light alike."""
    r = ((ROUND_STROKE + THICK["round"]) / ROUND_STROKE + TIP) / 2
    return t * (1 + (r - 1) * v["f"])


E_BAR = 8 / 41                    # 0.89's e bar, 41 > 49 at the Bold: its gain over itself per unit of ft
HINTS = {
    # e: the bar keeps its upper edge (the eye gives up only the hairline's gain: Georgia Pro 0.98, Serrif 0.90 of
    # its height) and thickens downward, 41 to 49 (1.02, 1.36)
    # 0.90 (D): the bar's knots are read on the Regular (open_tail_knots: 269 / 320, 51, the owner's share) and it keeps
    # 0.89's growth, x(1 + 8 / 41 ft): 41 > 49 then, 51 > 60.9 now
    "e": {"y": [(279, 320, lambda v: thin_law(v, lambda ft: 41 * (1 + E_BAR * ft)), "bar"), (-10, 43, lambda v: open_tail(53, v), "open tail")],
          "ypin": [320]},
    # c, e (owner round 5): the lower stroke running from the round stroke out to the terminal is no hairline: it
    # grows as the taper between the two, the round stroke's ratio at its root and the terminal's (the tip's) at its
    # end, read at its middle (open_tail). It grew 1.24 (the hairlines') where Georgia Pro's grows 1.58 and Source
    # Serif 4's 1.75 at the same place, and c's bottom-right quarter lost ink 0.157 > 0.128
    "c": {"y": [(-10, 46, lambda v: open_tail(56, v), "open tail")]},
    # s: its barbs (34 at the cut, the inside edge slanting, so the scan reads no stroke there) grow as C's, S's and
    # G's barbs do, by the thin upright rule (owner round 4: they grew 1.05 and 1.21 where the references' grow 1.27
    # to 1.53; with the turns on the round strokes' ratio the s's top-right quarter holds its share within 0.02)
    "s": {"sub": "turn", "x": [(370, 404, lambda v: 34 * thin_part(v, THIN_UPRIGHT), "barb"),     # 0.89 (W56): the
                               (47, 81, lambda v: 34 * thin_part(v, THIN_UPRIGHT), "barb")]},    # Light's thin law
}
# owner round 8 (0.82): the summation is a capital (Esh's drawing), not a sign of plain strokes: its diagonals take the
# capitals' laws (Z, A) and its two bars E's arms' (LEVEL, read as straight: their inner edges are curves into the
# serifs, so the engine took them for hairlines and grew them 1.24 where E's arms grow 1.33)
# 0.83 (Regular pass, item A): the summation is a construction run again in each master (sigma.master, at the end of
# bold_font), which replaces what the engine makes of it; the engine reads it with no hint (the 0.82 hints named the
# old drawing's knots, 0 / 46 and 666 / 712, which the operator's bars no longer have)
HINTS["summation"] = {}
# 0.89 (W78, census 7): A's bar keeps its upper edge, as e's does (its closed counter is above it), and thickens
# downward into the open one. The Y map carried the bar up with the inner apex's knot (575 > 602, the apex itself then
# set by the diagonals' geometry at 519): bar 256 / 305 > 267 / 332 at the Bold, the counter 0.52 of the Regular's
# against the capitals' 0.77. The references' bar top drops towards the Bold (Crimson Pro 185 > 165 from 400 to 800,
# Crimson Text 297 > 273 Regular to Bold); held, the counter is 0.68 (the rest is the apex: the diagonals' own laws)
HINTS["A"] = {"ypin": [305]}


# 0.90 (D2): ₹. The 0.90 top bar is the capital hairline (58, 654 to 712), so the Regular's white between it and the
# bowl's turned-up end over the second bar is 15 (0.89: 26). Towards the Bold the second bar grew up (570 > 587)
# carrying that end with it, the end's cut grew (58 > 73) and the top bar grew down: the end ran 36 into the top bar
# (audit_axis: parts meet from 629). As A's bar: the second bar keeps its upper edge and thickens downward into the
# bowl's counter; the end standing on it keeps the Regular's drawing (its knots held, its cut no stroke of its own),
# and the white over it is the white law's (keep_white gives the top bar's gain back where it must)
HINTS["uni20B9"] = {"sub": "sign", "ypin": [570, 581, 639], "not y": [(581, 639)]}


# 0.90 (D2): a struck glyph's strokes cross its letter's counters, and the whites they close off (₩'s bars over W's
# middle peak: a triangle 47 across under the peak's inner point) are counters. Towards the Bold the peak's inner
# point came down 61 onto the upper bar (the strokes ride the letter's map; the 0.90 bars are 58, 0.89's 47): the white
# closed at 733 (audit_axis: parts meet). Where a master has fewer whites than the Regular, the stroke nearest the
# lost white moves rigidly along its own normal, away from it, the least whole units (at most STRUCK_SHIFT) that give
# the white back (white.holes: the largest circle it holds) at the white law's least of the Regular's, or at the least
# share the glyph's other whites keep, if that is less (₩'s triangles under the bars keep 0.35 of theirs at the Bold:
# the white law cannot hold in this sign, and none of its whites is to close further than the others); the letter and
# the stroke's weight stay.
STRUCK_SHIFT = 60


def struck_whites(reg, font, struck):
    import overlap as _OVL
    import white as _WH
    from ufoLib2.objects import Point as _P
    if _OVL.LAYER not in reg.layers:
        return "struck whites: none"
    law = _WH.Law(reg, font)
    done = []
    for name in sorted(struck):
        if name not in reg.layers[_OVL.LAYER] or name not in font:
            continue
        og = reg.layers[_OVL.LAYER][name]
        nl = og.lib.get("area.overlap", {}).get("letter_contours")
        R = glyph_contours(og)
        N = glyph_contours(font[name])
        if nl is None or len(R) != len(N) or len(N) <= nl:
            continue
        hR, hN = _WH.holes(R), _WH.holes(N)
        if len(hN) >= len(hR):
            continue

        near = lambda h0, h: math.dist(h0[2], h[2]) < h0[0] + 25   # noqa: E731
        lost = [h for h in hR if not any(near(h, h_) for h_ in hN)]
        kept = [min(h_[0] for h_ in hN if near(h0, h_)) / h0[0] for h0 in hR if h0 not in lost]
        share = min([law.least(1.0)] + kept)                   # no white closed further than the glyph's others

        def found(h0, hs):
            return any(near(h0, h) and h[0] >= share * h0[0] - 0.5 for h in hs)
        best = None
        for k in range(nl, len(N)):
            (cx, cy), u, nrm, s_, d_ = _OVL._frame(N[k])
            for h in lost:
                side = (h[2][0] - cx) * nrm[0] + (h[2][1] - cy) * nrm[1]
                sg = -1 if side > 0 else 1                     # away from the lost white
                for t in range(1, STRUCK_SHIFT + 1):
                    dx, dy = round(sg * nrm[0] * t), round(sg * nrm[1] * t)
                    M = list(N)
                    M[k] = [(x + dx, y + dy) + tuple(q[2:]) for (x, y, *_r), q in zip(N[k], N[k])]
                    hM = _WH.holes(M)
                    if len(hM) == len(hR) and all(found(h0, hM) for h0 in hR):
                        if best is None or t < best[0]:
                            best = (t, k, M)
                        break
        if best is None:
            done.append(f"{name} left ({len(hR)} > {len(hN)} whites)")
            continue
        t, k, M = best
        for c, P in zip(font[name].contours, M):
            c.points = [_P(x, y, ty, smooth=sm) for x, y, ty, sm in P]
        done.append(f"{name} stroke {k} {t} back")
    return f"struck whites: {len(done)} glyphs ({', '.join(done)})"


def open_tail_knots(reg):
    """0.84 (pass 2, strokes 1): hair.hairlines moves c's and e's counter bottom (their lower stroke to the hairline),
    so the open-tail hints name the Regular's own knots: the outside's bottom and the counter's, read on the Regular
    (the pair of level extremes facing across the ink), the stroke's Regular height between them."""
    import hair as HAIR
    for name in ("c", "e"):
        if name not in reg or name not in HINTS:
            continue
        cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in reg[name].contours]
        prs = [p for p in HAIR.pairs(cs) if p[2] == "bottom"]
        if not prs:
            continue
        outer, inner, _k = min(prs, key=lambda p: p[0][3])
        lo, hi = outer[3], inner[3]
        ys = HINTS[name]["y"]
        if name == "e":                                # 0.90 (D): the bar, the outside's level line under the counter's
            bar = [(i, h) for i, h in enumerate(ys) if h[3] == "bar"]
            top = [q[1] for q in cs[1] if q[2] == "line"] if len(cs) > 1 else []
            levels = [cs[0][i][1] for i in range(len(cs[0])) if cs[0][i][2] == "line" and cs[0][i - 1][2] is not None
                      and cs[0][i - 1][1] == cs[0][i][1] and abs(cs[0][i][0] - cs[0][i - 1][0]) > 100]
            if bar and top and levels:
                t_, b_ = max(top), max(y for y in levels if y < max(top))
                ys[bar[0][0]] = (b_, t_, (lambda w: (lambda v: thin_law(v, lambda ft: w * (1 + E_BAR * ft))))(t_ - b_), "bar")
                HINTS[name]["ypin"] = [t_]
        for i, h in enumerate(ys):
            if h[3] == "open tail":
                ys[i] = (lo, hi, (lambda t: (lambda v: open_tail(t, v)))(hi - lo), "open tail")
# owner round 8 (0.82): the increment is drawn with A's weights (thin left, thick right, a level base): it takes the
# capitals' laws, as A does, not the plain strokes' sign law
HINTS["increment"] = {}
# 0.90 (D): a's and G's lower stroke (a's bowl at its foot, G's under its spur) read 67 across where 0.89's read 56: a
# hairline's place grown by the Regular (C5b), not a thick level stroke (LEVEL_THICK, g's loop top): it keeps 0.89's law
for _n in ("a", "ae", "astroke", "G", "Gstroke"):
    HINTS[_n] = dict(HINTS.get(_n, {}), thin_level=True)
# 0.91 (H1c): a's counter crotch at the stem reads its neck against the bowl's top it faces in the Regular (set_necks),
# not against whatever curve stands nearest: after the bowl's reshaping the foot under the counter matched 0.2 units
# better 26 units down the stem and the Bold's counter top dropped there (a 2.17 curvature jump at the counter's side)
for _n in ("a", "ae", "astroke", "ordfeminine"):
    HINTS[_n] = dict(HINTS.get(_n, {}), neck_facing=True)
_UNUSED = {}                        # glyph: {"x": [(a, b, target or None, kind)], "y": [...], "ypin": [y]}  (see families)


def bold(contours, width, v, name="", hints=None):
    """One glyph. contours: [[(x, y, type, smooth)]]. Returns (contours, width, report)."""
    hints = hints or HINTS.get(name, {})
    v = dict(v, sub=hints.get("sub", "loop"), fig=name.split(".")[0] in FIGURES, fence=bool(hints.get("fence")), mark=bool(hints.get("mark")),
             hooked=bool(hints.get("hooked")),
             stemlike=(cap_stem(v) / CAP_STEM if name[:1].isupper() else v["stem"] / REG_STEM) if hints.get("stemlike") else None,
             thin_level=bool(hints.get("thin_level")), neck_facing=bool(hints.get("neck_facing")), arch=False)
    if not hints.get("mark"):                                  # 0.90 (D): a glyph with a branch has an arch (y_target)
        try:
            import parts as _PARTS
            v["arch"] = any(is_branch(r[3]) for r in _PARTS.joins_of(_Glyph([P for P in contours if not is_dot(P)])))
        except Exception:                                      # noqa: BLE001  no reading, no arch
            v["arch"] = False
    body = [P for P in contours if not is_dot(P)]
    nodes = [q for P in body for q in P if q[2] is not None]
    if not nodes:                                              # dots only (period, colon, dieresis): each grows about
        kind = "mark" if any(k in name for k in ("dieresis", "dotaccent", "dotbelow")) else "point"   # its centre;
        r = 1 + ((BULLET if name == "bullet" else DOT_ALONE[kind]) - 1) * v["f"]   # dots side by side keep the gap between them
        if kind == "mark":                                     # 0.89 (W3): a mark's dot is the text dot (hair.dots: i's,
            r = v["dot"]                                       # the 116 of every lowercase mark's dot) and grows by i's
            #                                                    dot's law, DOT (Crimson Pro: dot accent x1.568, i x1.552,
            #                                                    dieresis x1.465 at 800; Noto Serif JP capital dieresis
            #                                                    x1.345, i x1.401); it was DOT_ALONE["mark"], 1.38
        boxes = [(min(q[0] for q in P), max(q[0] for q in P), min(q[1] for q in P), max(q[1] for q in P)) for P in contours]
        order = sorted(range(len(contours)), key=lambda i: boxes[i][0])
        mid = (min(b[0] for b in boxes) + max(b[1] for b in boxes)) / 2
        out, rep = [None] * len(contours), []
        cols = sorted({round((b[0] + b[1]) / 2) for b in boxes})
        for i, P in enumerate(contours):
            x0, x1, y0, y1 = boxes[i]
            d = 2 * round((x1 - x0) * r / 2)
            col = cols.index(round((x0 + x1) / 2))
            cx = round((x0 + x1) / 2 + (col - (len(cols) - 1) / 2) * (d - (x1 - x0)))
            if kind == "mark" and len(cols) > 1:               # 0.90 (D, C3): a mark's dots keep the Regular's white as a
                s0 = cols[1] - cols[0]                         # share of the dot (0.57), not its units: the centres part
                cx = round((x0 + x1) / 2 + (col - (len(cols) - 1) / 2) * s0 * (d / (x1 - x0) - 1))   # by the dot's ratio
            cy = y0 + d // 2 if y0 == OVERSHOOT else round((y0 + y1) / 2)   # 0.87 (W2): on its line, or its centre
            if y0 != OVERSHOOT and y1 == max(b[3] for b in boxes) and any(b[2] == OVERSHOOT for b in boxes):
                cy = y1 - d // 2                               # the colon's upper dot: the lower one mirrored, its top
            mx = {x: cx - d // 2 if x == x0 else cx + d // 2 if x == x1 else cx for x in {q[0] for q in P}}
            my = {y: cy - d // 2 if y == y0 else cy + d // 2 if y == y1 else cy for y in {q[1] for q in P}}
            out[i] = carry(P, [(mx[q[0]], my[q[1]]) if q[2] is not None else None for q in P])
            rep.append((x0, x1, x1 - x0, round((x1 - x0) * r, 1), d, "dot"))
        lsb, rsb = min(b[0] for b in boxes), width - max(b[1] for b in boxes)
        left, right = min(q[0] for P in out for q in P), max(q[0] for P in out for q in P)
        dx = round(mid - (left + right) / 2) if width == 0 else round(lsb * v["bearing"]) - left
        out = [[(x + dx, y, t, s_) for x, y, t, s_ in P] for P in out]
        y0, y1 = min(b[2] for b in boxes), max(b[3] for b in boxes)
        ny = [q[1] for P in out for q in P]
        maps = {"X": {min(b[0] for b in boxes): left + dx, max(b[1] for b in boxes): right + dx}, "Y": {y0: min(ny), y1: max(ny)}}
        return out, 0 if width == 0 else right + dx + round(rsb * v["bearing"]), dict({"x": rep, "y": [], "necks": [], "where": {}}, **maps)
    xk = sorted({q[0] for q in nodes})
    yk = sorted({q[1] for q in nodes})
    pl = polys(body)
    xs, xg = read_axis(pl, xk, 1, yk[0], yk[-1])
    ys, yg = read_axis(pl, yk, 0, xk[0], xk[-1])
    caps = end_caps(body)
    ball_pairs_ = {(ax_, lo_, hi_): (lo2_, hi2_) for ax_, lo_, hi_, o_, lo2_, hi2_ in balls(body)}

    def far_from_ball(axis, a, b, k):
        # owner round 6: a stroke read far from a ball's height is not that ball's sides read a unit off (the 9's
        # ball, its left side on the bowl's left extreme, took the bowl's stroke 57..149, read at 452..492, as its own
        # 57..145 at 87..136, and the bowl's side grew by the ball's 1.40, not the round strokes' 1.78)
        span = ball_pairs_.get((axis, a, b))
        at = found_at.get(k)
        return span is not None and at is not None and (at[1] < span[0] - 20 or at[0] > span[1] + 20)
    for axis, found, knots_ in ((1, ys, yk), (0, xs, xk)):
        found_at = {k: s_.get("at") for k, s_ in found.items()}
        for a, b in extreme_pairs(body, pl, axis):
            if not any(abs(k[0] - a) <= 8 and abs(k[1] - b) <= 8 for k in found):
                found[(a, b)] = {"run": 0, "at": None, "straight": (False, False), "off": 0, "pair": True}
            else:                                              # the scan found it a unit off: the extremes are the edges
                for k in [k for k in found if k != (a, b) and abs(k[0] - a) <= 8 and abs(k[1] - b) <= 8 and 40 < k[1] - k[0]]:
                    if far_from_ball(axis, a, b, k):
                        continue
                    found[(a, b)] = dict(found.pop(k), pair=True)
    for a, b in roots(body, pl):
        if not any(abs(k[0] - a) <= 8 and abs(k[1] - b) <= 8 for k in ys):
            ys[(a, b)] = {"run": 0, "at": None, "straight": (False, False), "off": 0, "pair": True}
    xs, same_x = one_stroke(xs)
    ys, same_y = one_stroke(ys)
    xg, same_g = one_stroke(xg)
    # serifs: a slab (a wide level span between two knots) around a thick upright stroke
    extra_x, extra_y, half = [], [], []
    stems = [(a, b) for (a, b), s in xs.items() if 64 <= b - a <= 130 and all(s["straight"])]
    for (a, b), s in xs.items():
        if b - a <= 130:
            continue
        inside = [st for st in stems if a <= st[0] and st[1] <= b]
        if not inside:
            continue
        first, last = min(inside), max(inside)
        if 8 < first[0] - a <= 130:
            extra_x.append((a, first[0], (first[0] - a) * v["foot"], "serif reach"))
        if 8 < b - last[1] <= 130:
            extra_x.append((last[1], b, (b - last[1]) * v["foot"], "serif reach"))
    for o, lo, hi in caps:
        t = hi - lo
        if o == 1 and (lo, hi) not in ys and t <= TIP_READ:
            extra_y.append((lo, hi, t * tip_of(v), "end"))
    mark = mark_like = bool(hints.get("mark"))                 # a mark is too small for the ball and facing readers
    bl = [] if mark else balls(body, tilted=v.get("sub") not in ("sign", "small sign"))   # axis round: a letter's ball
    ball_knots = {k for ax, lo, hi, o, lo2, hi2 in bl for k in ((lo, hi) if ax == 1 else (lo2, hi2))}
    def fig_bar(k, st):                                        # item 12: a figure's flat stroke, two level edges
        return v["fig"] and all(st["straight"]) and k[1] - k[0] <= 130 and st["run"] >= 2 * (k[1] - k[0])   # longer than
    for key in [k for k, st in ys.items() if k[1] - k[0] >= DIAG_THICK and (not st.get("pair") or set(k) & ball_knots)  # twice
                and not fig_bar(k, st)]:                       # its thickness, is a stroke (fig_flat)
        del ys[key]                                            # a thick level thing that is not a stroke (a ball, a blob)
    plain = bool(hints.get("upright"))                         # the fallback: upright and level parts only
    dg = [] if plain else diagonals(body, pl)
    on_straight = {q for L, R, t in dg for e in (L, R) for q in e}
    for q, o, t, kind in ([] if mark or plain else facing(body, pl)):
        if q in on_straight or (kind == "node" and o in on_straight) or (kind == "edge" and any(o in (L, R) for L, R, t in dg)):
            continue                                           # the end of a straight slanted stroke: slant_lines has it
        if kind == "node":                                     # a curved slanted stroke: its two facing nodes part
            cons, was = spine(body, q, o, v, t)
            extra_x += cons["x"]
            extra_y += cons["y"]
        else:
            half.append((q, o, t))
    for ax, lo, hi, o, lo2, hi2 in bl:
        r = sign_ratio(v) if v.get("sub") == "small sign" else 1 + (BALL - 1) * v["f"]
        (extra_x if ax == 0 else extra_y).append((lo, hi, (hi - lo) * r, "ball"))
        (extra_y if ax == 0 else extra_x).append((lo2, hi2, (hi2 - lo2) * r, "ball"))
    for up, low in hints.get("spine", []):
        cons, was = spine(body, up, low, v)
        extra_x += cons["x"]
        extra_y += cons["y"]
    for a, b, want, kind in hints.get("x", []):
        extra_x.append((a, b, want(v) if callable(want) else want, kind))
    for a, b, want, kind in hints.get("y", []):
        extra_y.append((a, b, want(v) if callable(want) else want, kind))
    for key in hints.get("not x", []):
        xs.pop(key, None)
    for key in hints.get("not y", []):
        ys.pop(key, None)
    extra_open = []
    def edge(y):                                               # the glyph's own top or bottom (or a node a unit
        return min(abs(y - yk[0]), abs(y - yk[-1])) <= 1       # inside it)
    near_zone = lambda y: any(abs(y - z) <= 15 for z in ZONES)  # noqa: E731
    pins = {y: y for y in yk if (y in ZONES and name not in FREE_OF_ZONES) or (edge(y) and near_zone(y))}   # zones, and a top or bottom that is one
    if mark_like:                                              # (an overshoot). A mark's foot holds (0.99 in both
        base = yk[-1] if yk[-1] < 100 else yk[0]               # references); under the letter, its top does
        pins.update({y: y for y in yk if abs(y - base) <= 1})
    # a sign that floats (a hyphen, a plus) has no pinned edge: it grows about its middle
    pins.update({y: y for y in hints.get("ypin", [])})
    cs = corners(body)
    sp = [[], []]
    for P in body:
        on = [q for q in P if q[2] is not None]
        for a, b in zip(on, on[1:] + on[:1]):
            for ax in (0, 1):
                if a[ax] != b[ax]:
                    sp[ax].append((min(a[ax], b[ax]), max(a[ax], b[ax])))
    kx, ky = [(a, b) for ax, a, b in cs if ax == 0], [(a, b) for ax, a, b in cs if ax == 1]
    kx += same_x + same_g
    ky += same_y
    adj = _adjacent(body)
    strokes = slant_strokes(dg) if dg else []
    flats = set()
    if dg:
        lean = lambda st: math.sqrt(1 + st["m"] ** 2)          # noqa: E731
        hg = [(diag_target(st["t"], v) - st["t"]) * lean(st) for st in strokes]
        thick, thin = [g for g, st in zip(hg, strokes) if st["t"] >= DIAG_THICK], [g for g, st in zip(hg, strokes) if st["t"] < DIAG_THICK]
        share_ = DIAG_INWARD_CROSS if (LEAN_KEEP_THICK and any(st.get("cross") for st in strokes)) else DIAG_INWARD
        lose = share_ * (sum(thick) / max(1, len(thick)) + sum(thin) / max(1, len(thin)))
        edges = {k for key in xs for k in key if 35 <= key[1] - key[0] <= 130}
        for (a, b) in xg:                                      # the opening between two slanted strokes (v's top,
            if a not in edges and b not in edges and b - a >= 60:   # A's foot) gives up a share of what they gain
                extra_open.append((a, b, b - a - lose))
        owner = {}
        for si, st in enumerate(strokes):
            for e in st["L"] + st["R"]:
                for q in e:
                    owner.setdefault(q, set()).add(si)
        cap = yk[-1] > 600 and name[:1].isupper()
        for q, (pv, pl_, nx, nl) in adj.items():               # the flat outside a vertex: VERTEX of the class's stem
            # round 3: a flat on a zone line is a vertex's from 8 units (whook's middle apex, 11 at the x-height,
            # turned over at 300); off the zone lines from 12 (w's inner notches, 4, are not flats)
            fl_w = abs(q[0] - nx[0])
            if nl and q[1] == nx[1] and (12 <= fl_w or (8 <= fl_w and q[1] in ZONES)) and fl_w <= 90 and q in owner and nx in owner and not (owner[q] & owner[nx]) \
                    and _outer_flat(q, nx, adj, pl):
                lo, hi = sorted((q[0], nx[0]))
                extra_x.append((lo, hi, (hi - lo) * (1 + ((148 / 86 if cap else 140 / 78) - 1) * v["f"]), "vertex flat"))
                flats |= {q, nx}
        for st, g in zip(strokes, hg):                         # a stroke's two edges where both run into a serif:
            for pick in (max, min):                            # apart by its level gain
                l = pick({q for e in st["L"] for q in e}, key=lambda q: q[1])
                r = pick({q for e in st["R"] for q in e}, key=lambda q: q[1])
                if not (adj[l][1] and adj[l][3]) and not (adj[r][1] and adj[r][3]) and l[0] < r[0]:
                    if v["stem"] < LIGHT_STEM:
                        # 0.82 (axis B): under the Light the end keeps its share of the stroke across (its level
                        # gain, an amount, took more than the end's whole width at the Thin: ð's bar ends 27 > -16,
                        # the arrows' heads, ⌫ ⌦ ×: the solve turned the end over and the glyph fell back)
                        extra_x.append((l[0], r[0], (r[0] - l[0]) * diag_target(st["t"], v) / st["t"], "slanted end"))
                    else:
                        extra_x.append((l[0], r[0], (r[0] - l[0]) + g, "slanted end"))
    cx_, hx, sx = _cons(xk, xs, xg, extra_x, v, x_target, 0, kx, sp[0])
    half_rep = []
    for q, e, t in half:                                       # a node facing a straight slanted edge: its level
        (x0, y0), (x1, y1) = e                                 # distance to the edge grows by the stroke's level gain
        m = (x1 - x0) / (y1 - y0)
        al = (y1 - q[1]) / (y1 - y0)
        h = q[0] - (al * x0 + (1 - al) * x1)
        sign = 1.0 if h > 0 else -1.0
        coefs = {}
        for k, cf in ((q[0], sign), (x0, -sign * al), (x1, -sign * (1 - al))):
            coefs[k] = coefs.get(k, 0.0) + cf
        cx_.append((coefs, abs(h) + (diag_target(t, v) - t) * math.sqrt(1 + m * m), 1e3))
        half_rep.append((q, e, t))
    for a, b, want in extra_open:
        cx_.append((a, b, want, 400.0 / ((b - a) ** 2)))
        sx.append((a, b, b - a, want, "opening"))
    cy_, hy, sy = _cons(yk, ys, yg, extra_y, v, y_target, 1, ky, sp[1])
    sh = [] if plain else shallow(body, pl)
    for lo_e, up_e, t in sh:                                   # each end of each edge: its upright distance to the
        want = t * (1 + (LEVEL_THICK - 1) * v["f"]) if t >= 64 else thin_law(v, lambda ft: t * (1 + (DIAG["thin_lc"] - 1) * ft))
        for edge, other, sign in ((up_e, lo_e, 1.0), (lo_e, up_e, -1.0)):   # other edge grows by the stroke's gain
            (x0, y0), (x1, y1) = other
            sl = (y1 - y0) / (x1 - x0)
            for q in edge:
                al = (x1 - q[0]) / (x1 - x0)
                h = sign * (q[1] - (al * y0 + (1 - al) * y1))
                coefs = {}
                for k, cf in ((q[1], sign), (y0, -sign * al), (y1, -sign * (1 - al))):
                    coefs[k] = coefs.get(k, 0.0) + cf
                cy_.append((coefs, h + (want - t) * math.sqrt(1 + sl * sl), 1e3))
    X = {k: round(x) for k, x in solve(xk, cx_, {xk[0]: xk[0]}).items()}
    if not pins:                                               # nothing pinned: every height prefers its place, so a
        cy_ = cy_ + [({k: 1.0}, float(k), 1e-7) for k in yk]   # lone bar thickens evenly about its middle
    Y = {k: round(y) for k, y in solve(yk, cy_, pins).items()}
    rx = _exact(X, xk, hx, sx, kx, {xk[0]: xk[0]}, sp[0], 0)
    ry = _exact(Y, yk, hy, sy, ky, pins, sp[1], 1)
    for q, e, t in half_rep:
        (x0, y0), (x1, y1) = [(X[p_[0]], Y[p_[1]]) for p_ in e]
        m = (x1 - x0) / (y1 - y0)
        side = 1 if q[0] > e[0][0] + (q[1] - e[0][1]) * (e[1][0] - e[0][0]) / (e[1][1] - e[0][1]) else -1
        X[q[0]] = round(x0 + (Y[q[1]] - y0) * m + side * diag_target(t, v) * math.sqrt(1 + m * m))   # exact, whole units
        got = abs(X[q[0]] - (x0 + (Y[q[1]] - y0) * m)) / math.sqrt(1 + m * m)
        rx.append((0, 0, round(t, 1), round(diag_target(t, v), 1), round(got, 1), "diagonal"))
    for lo_e, up_e, t in sh:
        (x0, y0), (x1, y1) = [(X[p_[0]], Y[p_[1]]) for p_ in lo_e]
        sl = (y1 - y0) / (x1 - x0)
        want = t * (1 + (LEVEL_THICK - 1) * v["f"]) if t >= 64 else thin_law(v, lambda ft: t * (1 + (DIAG["thin_lc"] - 1) * ft))
        for q in up_e:                                         # exact, on whole units
            if q[1] not in pins:
                Y[q[1]] = round(y0 + (X[q[0]] - x0) * sl + want * math.sqrt(1 + sl * sl))
        got = [(Y[q[1]] - (y0 + (X[q[0]] - x0) * sl)) / math.sqrt(1 + sl * sl) for q in up_e]
        ry.append((0, 0, round(t, 1), round(want, 1), round(sum(got) / 2, 1), "diagonal"))
    moved_to, fork_dx = {}, 0.0
    if strokes:
        pos = {q: (X[q[0]], Y[q[1]]) for q in adj}
        for _ in range(3):                                     # a tapering stroke has its thickness where its two
            slant_lines(strokes, pos, adj, flats, v, pins)     # edges face; that place moves as its ends slide
            placed = slant_place(strokes, pos, adj, pins, handles_of(body))
            for st in strokes:
                ends = [[placed.get(q, pos[q])[1] for e in es for q in e] for es in (st["L"], st["R"])]
                lo_, hi_ = max(min(ends[0]), min(ends[1])), min(max(ends[0]), max(ends[1]))
                if hi_ > lo_ and abs(st.get("taper", 0)) > 1e-4:
                    st["ym"] = (lo_ + hi_) / 2
                # A stroke whose lean changes between the masters is not, half way, the mean of its two
                # thicknesses (x's ran 1.8 over). Its Bold thickness gives up half of that, so the worst miss
                # along the axis is least: under a unit at the Bold, under a unit half way.
                at1 = lambda q: placed.get(q, pos[q])          # noqa: E731
                half = lambda q: ((q[0] + at1(q)[0]) / 2, (q[1] + at1(q)[1]) / 2)   # noqa: E731
                was = slant_measure(st, lambda q: q)[0]
                over = slant_measure(st, half)[0] - (was + (slant_measure(st, at1)[0] - was) / 2)
                st["bias"] = st.get("bias", 0.0) - over / 2 if abs(over) > 0.3 else st.get("bias", 0.0)
        inside_flats(strokes, pos, adj, placed, pins)
        fork = fork_stem(strokes, pos, adj, placed)
        fork_dx = fork.pop("dx", 0.0)
        placed.update(fork)
        moved_to = {q: (round(x), round(y)) for q, (x, y) in placed.items()}
        serif_on_slant(strokes, adj, contours, X, Y, moved_to, v)
        if LEAN_KEEP_THICK and any(st.get("cross") for st in strokes):
            derived_ = crossing_openings(strokes, adj, X, Y, moved_to, extra_open, v)
            rx = [r[:3] + (round(derived_[(r[0], r[1])], 1),) + r[4:] if r[-1] == "opening" and (r[0], r[1]) in derived_
                  else r for r in rx]
    lsb, rsb = xk[0], width - xk[-1]
    all_x = [q[0] for P in contours for q in P if q[2] is not None]
    lsb, rsb = min(all_x), width - max(all_x)
    out = []
    for P in contours:
        if is_dot(P):
            px, py = [q[0] for q in P], [q[1] for q in P]
            ratio = 1 + (DOT_ALONE["point"] - 1) * v["f"] if v.get("punct") else v["dot"]   # 0.87 (W2): one punctuation dot
            d = 2 * round((max(px) - min(px)) * ratio / 2)
            c0 = (min(px) + max(px)) / 2
            near = min((k for k in xs if 64 <= k[1] - k[0] <= 130), key=lambda k: abs((k[0] + k[1]) / 2 - c0), default=None)
            cx = round((X[near[0]] + X[near[1]]) / 2 + c0 - (near[0] + near[1]) / 2) if near else round(_interp(X, c0))
            cy = round((min(py) + max(py)) / 2)                # a dot keeps its place over its stem and its height
            if min(py) == OVERSHOOT:                           # 0.87 (W2): ! ? on the period's line, from its bottom
                cy = min(py) + d // 2
            elif v.get("punct") and max(py) == max(q[1] for Q in contours for q in Q):
                cy = max(py) - d // 2                          # ¡ ¿ (! ? turned in their box), ;: from the dot's top
            mx = {x: cx - d // 2 if x == min(px) else cx + d // 2 if x == max(px) else cx for x in px}
            my = {y: cy - d // 2 if y == min(py) else cy + d // 2 if y == max(py) else cy for y in py}
            out.append(carry(P, [(mx[q[0]], my[q[1]]) if q[2] is not None else None for q in P]))
            continue
        N = carry(P, [moved_to.get(q[:2], (X[q[0]], Y[q[1]])) if q[2] is not None else None for q in P])
        out.append(keep_tangents(P, N))
    necks = set_necks(contours, out, v, pins)
    out = [P_ if is_dot(P) else no_turn_back(P, no_inflection(P, straighten(no_turn_back(P, P_), P))) for P, P_ in zip(contours, out)]
    # 0.81 round 2: the last clamp can leave a smooth node off its line (g's link into its curl); its handles back
    # on one line, the curve's other handle sliding along its own direction to keep the two in order
    out = [P_ if is_dot(P) else order_handles(P, straighten(P_, P)) for P, P_ in zip(contours, out)]
    for st in strokes:                                         # each slanted stroke across itself at its middle, on
        at = lambda q: moved_to.get(q, (X[q[0]], Y[q[1]]))     # noqa: E731  the whole-unit nodes it ended on
        got, grow = slant_measure(st, at)
        was, taper = slant_measure(st, lambda q: q)
        rx.append((0, 0, round(st["t"], 1), round(st["want"], 1), round(got, 1), "diagonal"))
        if abs(grow - taper) > 1.5:
            rx.append((0, 0, round(taper, 1), round(taper, 1), round(grow, 1), "diagonal not parallel"))
    left = min(q[0] for P in out for q in P if q[2] is not None)
    right = max(q[0] for P in out for q in P if q[2] is not None)
    if width == 0:                                             # a combining mark: no advance; its middle stays
        dx = round((min(all_x) + max(all_x)) / 2 - (left + right) / 2)
    else:
        dx = round(lsb * v["bearing"]) - left
    out = [[(x + dx, y, t, s) for x, y, t, s in P] for P in out]
    where = {q: moved_to.get(q, (X[q[0]], Y[q[1]])) for q in adj}
    where = {q: (x + dx, y) for q, (x, y) in where.items()}
    new_w = 0 if width == 0 else right + dx + round(rsb * v["bearing"])
    return out, new_w, {"x": rx, "y": ry, "necks": necks, "where": where, "X": {k: x + dx for k, x in X.items()}, "Y": Y}


# 0.79: the last guard, on every outline of the Bold and of the sparse master. audit_axis.py counts, in each curve,
# the extremes and inflections the Regular's curve does not have; until 0.78 the engine's own no_inflection tried
# three shorter handles and gave up (43 glyphs kept a new inflection, W, g and x among them). The same count is
# used here as the test. A curve that fails it is brought back by the smallest of these that passes, in order:
# one handle shorter along its own direction (the tangent at the node stays), both shorter, and only at a corner
# node (which has no tangent to keep) a handle turned towards the curve's chord. Nothing is moved on a curve that
# passes, and no node moves at all.
_TT = None


def curve_turns(c):
    """(x extremes, y extremes, inflections) inside one cubic [(x, y) x 4]; None for a softened corner."""
    import numpy as np
    global _TT
    if _TT is None:
        _TT = np.linspace(0.02, 0.98, 33)[:, None]
    c = np.array(c, dtype=float)
    t = _TT
    d1 = 3 * ((1 - t) ** 2 * (c[1] - c[0]) + 2 * (1 - t) * t * (c[2] - c[1]) + t ** 2 * (c[3] - c[2]))
    d2 = 6 * ((1 - t) * (c[2] - 2 * c[1] + c[0]) + t * (c[3] - 2 * c[2] + c[1]))
    cross = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]

    def changes(v, eps):
        s = np.sign(np.where(np.abs(v) < eps, 0, v))
        s = s[s != 0]
        return int(np.sum(s[1:] != s[:-1]))
    scale = max(1.0, float(np.abs(d1).max()))
    if float(np.abs(c[3] - c[0]).max()) < 12:
        return 0, 0, 0
    return changes(d1[:, 0], 0.01 * scale), changes(d1[:, 1], 0.01 * scale), changes(cross, 0.008 * scale * scale)


def inflection_nodes(R, N, least=0.02):
    """0.81 (integration): an S drawn with its inflection at a node (the curvature changes sign across the node: c_t's
    arc into t's stem), or a curve leaving a straight (the section's lower turn), keeps its start bending the
    Regular's way in every master. The engine moved the curve's ends by
    different rules; the curve after the node began bending the old way, so the inflection slid into it (a new
    inflection in that curve at 431 and 514). Where a curve's start (or end) bends the other way from the Regular's,
    its far handle slides along its own direction towards its node, its tangent kept, until the start bends the
    Regular's way again by the least amount (sin `least`). Returns (N', [(node, handle, share kept)])."""
    def cr(a, c):
        return a[0] * c[1] - a[1] * c[0]

    def sin_(a, c):
        return cr(a, c) / ((math.hypot(*a) * math.hypot(*c)) or 1)
    N = list(N)
    log = []

    class _Q:
        def __init__(s, q):
            s.type = q[2]
    segs = [(i, mid, j) for i, mid, j in segments([_Q(q) for q in R]) if len(mid) == 2]
    for i, (m0, m1), j in segs:
        for side in ("start", "end"):
            if side == "start":
                node, near, far, other = i, m0, m1, j
            else:
                node, near, far, other = j, m1, m0, i
            sR = sin_(_sub(R[near], R[node]), _sub(R[far], R[near])) * (1 if side == "start" else -1)
            sN = sin_(_sub(N[near], N[node]), _sub(N[far], N[near])) * (1 if side == "start" else -1)
            if abs(sR) < 1e-3 or sR * sN >= 0 or not R[node][3]:
                continue
            # the curve on the node's other side must bend the other way in the Regular: an inflection at the node
            prev = [s_ for s_ in segs if (s_[2] == node if side == "start" else s_[0] == node)]
            if not prev:                                       # a straight on the node's other side: the curve's
                n_ = len(R)                                    # end bends the Regular's way out of the straight
                other_side = R[node][2] == "line" if side == "start" else R[(node + 1) % n_][2] == "line"
                if other_side:
                    prev = None
                else:
                    continue
            if prev is None:
                so = -sR
            elif side == "start":
                pi, (pm0, pm1), pj = prev[0]
                so = sin_(_sub(R[pm1], R[pm0]), _sub(R[pj], R[pm1]))       # the curve before: its end
            else:
                pi, (pm0, pm1), pj = prev[0]
                so = sin_(_sub(R[pm0], R[pi]), _sub(R[pm1], R[pm0]))       # the curve after: its start
            if so * sR >= 0:
                continue
            base, h = N[other][:2], N[far][:2]
            best = None
            for k in range(100, 4, -1):
                cand = (round(base[0] + (h[0] - base[0]) * k / 100), round(base[1] + (h[1] - base[1]) * k / 100))
                s2 = sin_(_sub(N[near], N[node]), _sub(cand, N[near])) * (1 if side == "start" else -1)
                if s2 * sR > 0 and abs(s2) >= least:
                    best = (cand, k)
                    break
            if best:
                N[far] = best[0] + tuple(N[far][2:])
                log.append((node, far, best[1] / 100))
    return N, log


def _sub(a, c):
    return (a[0] - c[0], a[1] - c[1])


def fix_turns(R, N, at=((0.0, 1.0),), exact=True):
    """R, N: one contour in the Regular and in another master. `at`: [(u, v)] blends of R and N to test as well as N
    itself (the instances between); `exact` (0.81): every blend between R and N as well, by axis_exact's Bernstein
    test. Returns (N', fixed, left)."""
    class _Q:
        def __init__(s, q):
            s.type = q[2]
    out = list(N)
    fixed = left = 0
    n = len(R)

    def worst(i, m0, m1, j, cand):
        base = curve_turns([R[i][:2], R[m0][:2], R[m1][:2], R[j][:2]])
        if max(abs(R[j][0] - R[i][0]), abs(R[j][1] - R[i][1])) < 12:
            return 0
        over = 0
        for u, v in at:
            pts = [(R[k][0] * u + cand[k][0] * v, R[k][1] * u + cand[k][1] * v) for k in (i, m0, m1, j)]
            got = curve_turns(pts)
            over = max(over, max(g - b_ for g, b_ in zip(got, base)))
        if over <= 0 and exact:                            # 0.81 (integration): over the whole pair, not at blends
            import axis_exact as X                         # (c_t, lira, section turned at 431 to 514, t 0.08 to
            one = lambda P_: [(P_[i][0], P_[i][1], "line", False), (P_[m0][0], P_[m0][1], None, False),   # noqa: E731
                              (P_[m1][0], P_[m1][1], None, False), (P_[j][0], P_[j][1], "curve", False)]
            if [k for k, *_ in X.turns([one(R)], [one(R)], [one(cand)]) if k == 0]:
                over = 1
        return over
    for i, mid, j in segments([_Q(q) for q in R]):
        if len(mid) != 2:
            continue
        m0, m1 = mid
        if worst(i, m0, m1, j, out) <= 0:
            continue
        scales = [1.0, 0.85, 0.7, 0.55, 0.4, 0.3]
        tries = sorted(((2 - a - b_), a, b_) for a in scales for b_ in scales if (a, b_) != (1.0, 1.0))
        done = False

        def put(trial, m, own, k, deg=0.0):
            dx, dy = out[m][0] - out[own][0], out[m][1] - out[own][1]
            if deg:
                ca, sa = math.cos(math.radians(deg)), math.sin(math.radians(deg))
                dx, dy = dx * ca - dy * sa, dx * sa + dy * ca
            x, y = round(out[own][0] + dx * k), round(out[own][1] + dy * k)
            if (x, y) == tuple(out[own][:2]):
                return False
            trial[m] = (x, y, None, False)
            return True
        for _cost, a, b_ in tries:
            trial = list(out)
            if put(trial, m0, i, a) and put(trial, m1, j, b_) and worst(i, m0, m1, j, trial) <= 0:
                out, done = trial, True
                break
        if not done:
            # a corner has no tangent to keep: its handle may turn, and take a length that is a share of the chord
            # (a handle left one unit long cannot be turned). A smooth node between two curves may turn too, both
            # its handles together, if the curve on its other side keeps its own turns.
            chord = math.hypot(out[j][0] - out[i][0], out[j][1] - out[i][1])
            prev_seg = (i - 3) % n if R[i - 1][2] is None and R[(i - 2) % n][2] is None and R[(i - 3) % n][2] is not None else None
            next_seg = j if R[(j + 1) % n][2] is None and R[(j + 2) % n][2] is None and R[(j + 3) % n][2] is not None else None
            kind_i = "corner" if not R[i][3] else ("smooth" if prev_seg is not None else None)
            kind_j = "corner" if not R[j][3] else ("smooth" if next_seg is not None else None)
            angles = [0.0] + [s * d for d in (4, 8, 12, 16, 22, 30, 40) for s in (1, -1)]
            best = None

            def turned(trial, m, own, deg, length=None):
                dx, dy = out[m][0] - out[own][0], out[m][1] - out[own][1]
                L = math.hypot(dx, dy)
                if L < 0.5:
                    return False
                ca, sa = math.cos(math.radians(deg)), math.sin(math.radians(deg))
                dx, dy = dx * ca - dy * sa, dx * sa + dy * ca
                k = (length / L) if length else 1.0
                x, y = round(out[own][0] + dx * k), round(out[own][1] + dy * k)
                if (x, y) == tuple(out[own][:2]):
                    return False
                trial[m] = (x, y, None, False)
                return True
            for da in (angles if kind_i else [0.0]):
                for db in (angles if kind_j else [0.0]):
                    if not da and not db:
                        continue
                    for share in (None, 0.33, 0.2, 0.45):
                        trial = list(out)
                        ok = turned(trial, m0, i, da, share and share * chord if kind_i == "corner" else None) and \
                            turned(trial, m1, j, db, share and share * chord if kind_j == "corner" else None)
                        if ok and da and kind_i == "smooth":
                            ok = turned(trial, (i - 1) % n, i, da) and worst(prev_seg, (prev_seg + 1) % n, (prev_seg + 2) % n, i, trial) <= 0
                        if ok and db and kind_j == "smooth":
                            ok = turned(trial, (j + 1) % n, j, db) and worst(j, (j + 1) % n, (j + 2) % n, (j + 3) % n, trial) <= 0
                        if ok and worst(i, m0, m1, j, trial) <= 0:
                            cost = abs(da) + abs(db) + (8 if share else 0)
                            if best is None or cost < best[0]:
                                best = (cost, trial)
            if best:
                out, done = best[1], True
        fixed += done
        left += not done
    return out, fixed, left


def keep_apart(R, N, ratio, least):
    """Contours standing side by side: per-contour x shifts that keep each neighbouring pair's white at
    max(least, the Regular's x ratio), or None when nothing needs to move."""
    def box(P):
        xs, ys = [q[0] for q in P], [q[1] for q in P]
        return min(xs), min(ys), max(xs), max(ys)
    rb = [box(P) for P in R]
    # islands: a contour inside another's box belongs to it
    owner = list(range(len(R)))
    for i, a in enumerate(rb):
        for j, c in enumerate(rb):
            if i != j and c[0] <= a[0] and c[1] <= a[1] and c[2] >= a[2] and c[3] >= a[3]:
                owner[i] = owner[j]
    isl = sorted(set(owner), key=lambda k: (rb[k][0] + rb[k][2]) / 2)
    if len(isl) < 2:
        return None

    def gap(A, C, dx=0.0):
        pa, pc = np.array(_flat8([A])[0]), np.array(_flat8([C])[0]) + np.array([dx, 0.0])
        d = np.hypot(pa[:, None, 0] - pc[None, :, 0], pa[:, None, 1] - pc[None, :, 1])
        return float(d.min())

    def crosses(A, C, dx):
        pa, pc = np.array(_flat8([A])[0]), np.array(_flat8([C])[0]) + np.array([dx, 0.0])
        return bool(pc[:, 0].min() < pa[:, 0].max() - 0.5 and _poly_hit(pa, pc))
    shifts, total = [0] * len(R), 0
    for a, c in zip(isl, isl[1:]):
        ba, bc_ = rb[a], rb[c]
        if min(ba[3], bc_[3]) - max(ba[1], bc_[1]) <= 0:
            continue                                           # one over the other: not side by side
        if min(ba[2], bc_[2]) - max(ba[0], bc_[0]) > 0 and crosses(R[a], R[c], 0):
            continue                                           # lapped in the Regular: not this rule's
        # 0.81: two inks side by side whose boxes lap (the two wedges of the capital double acute, each leaning
        # over the other's foot) are side by side as much as two whose boxes do not (0.80 skipped them: the
        # wedges ran into each other from 550)
        g0 = gap(R[a], R[c])
        want = least(g0) if callable(least) else min(least, g0)   # round 3: the white law, towards the Bold
        dx = 0
        while (crosses(N[a], N[c], dx) or gap(N[a], N[c], dx) < want - 0.5) and dx < 200:
            dx += 1
        if dx:
            total += dx
        for k in range(len(R)):
            if owner[k] == c or (rb[owner[k]][0] + rb[owner[k]][2]) / 2 > (bc_[0] + bc_[2]) / 2:
                shifts[k] += dx
    return (shifts, total) if total else None


def _poly_hit(pa, pc):
    """Do two closed polylines cross?"""
    S1, S2 = np.hstack([pa, np.roll(pa, -1, axis=0)]), np.hstack([pc, np.roll(pc, -1, axis=0)])
    ax, ay, bx, by = [S1[:, k][:, None] for k in range(4)]
    cx, cy, dx, dy = [S2[:, k][None, :] for k in range(4)]

    def o(px, py, qx, qy, rx, ry):
        return (qx - px) * (ry - py) - (qy - py) * (rx - px)
    return bool(((o(ax, ay, bx, by, cx, cy) * o(ax, ay, bx, by, dx, dy) < 0) & (o(cx, cy, dx, dy, ax, ay) * o(cx, cy, dx, dy, bx, by) < 0)).any())


def glyph_contours(g):
    return [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]


# ---------------------------------------------------------------- is a Bold glyph a sound second master?

def _dir(a, b):
    d = (b[0] - a[0], b[1] - a[1])
    n = math.hypot(*d)
    return (d[0] / n, d[1] / n) if n else None


def sound(reg, new):
    """What must hold between a glyph's two masters, on the points: the same point types; at a smooth node the Bold
    bends no more than the Regular (beyond what whole units force: a handle one unit off its line); no handle on
    its node; no curve turned back where the Regular's runs one way; and the instance half way bends at no smooth
    node by more than 1.5 degrees. Returns [failures]."""
    class _Q:
        def __init__(s, q):
            s.type = q[2]
    errs = []
    if [[q[2] for q in P] for P in reg] != [[q[2] for q in P] for P in new]:
        return ["not the Regular's points"]
    xs = [q[0] for R in reg for q in R]
    shift = min(q[0] for B_ in new for q in B_) - min(xs)      # the side bearing's change is not a move
    for R, B_ in zip(reg, new):
        P, N = [q[:2] for q in R], [q[:2] for q in B_]
        far = max((max(abs(b[0] - shift - a[0]) / 320, abs(b[1] - a[1]) / 140), a, b) for a, b in zip(P, N))
        if far[0] > 1:                                         # no rule moves a point this far: the widest letter gains
            errs.append(f"node {far[1]} went to {far[2]}")     # under 200 across, a slid vertex under 110 in height
        M = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(P, N)]
        m = len(P)
        for i, q in enumerate(R):
            if q[2] is None or not q[3] or min(math.dist(P[i - 1], P[i]), math.dist(P[i], P[(i + 1) % m])) < 5:
                continue
            bend = []
            for A in (P, N, M):
                din, dout = _dir(A[i - 1], A[i]), _dir(A[i], A[(i + 1) % m])
                sn = min(1, abs(din[0] * dout[1] - din[1] * dout[0])) if din and dout else None
                bend.append((sn, min(math.dist(A[i - 1], A[i]), math.dist(A[i], A[(i + 1) % m]))))
            if bend[1][0] is None:
                errs.append(f"node {N[i]}: a handle sits on its node")
                continue
            deg = [math.degrees(math.asin(b[0])) if b[0] is not None else 0 for b in bend]
            if deg[1] > deg[0] + 1.0 and bend[1][0] * bend[1][1] > 0.8:
                errs.append(f"node {N[i]} bends {deg[1]:.1f} deg (regular {deg[0]:.1f})")
            if deg[2] > 1.5 and bend[2][0] * bend[2][1] > 0.8:
                errs.append(f"node {N[i]} bends {deg[2]:.1f} deg half way")
        for i, mid, j in segments([_Q(q) for q in R]):
            for ax in (0, 1):
                back = []
                for A in (P, N):
                    pts = [A[i]] + [A[k] for k in mid] + [A[j]]
                    d = [b - a for a, b in zip([p_[ax] for p_ in pts], [p_[ax] for p_ in pts][1:])]
                    back.append(any(x > 0 for x in d) and any(x < 0 for x in d))
                if back[1] and not back[0]:
                    errs.append(f"curve from {N[i]} turns back on {'xy'[ax]}")
    return errs


# ---------------------------------------------------------------- marks, anchors, composites: the whole master

# A mark whose strokes cannot be read (a wedge: acute, circumflex) grows by what the references' marks grow, Bold
# over Regular, in width and in height (bold_parts.py; Georgia Pro, Serrif, their mean). Its foot keeps its height
# (marks' bottoms: 0.99 in both). Kinds not read in the references take the nearest kind's: breve and the chevrons
# (guillemets, the ASCII circumflex) the circumflex's, hungarumlaut and double grave the acute's.
MARK = {"acute": (1.35, 1.07), "grave": (1.35, 1.07),          # width 1.27, 1.43; height 1.04, 1.10
        "circumflex": (1.15, 1.07), "caron": (1.15, 1.07),     # 1.13, 1.18; 1.04, 1.10
        "tilde": (1.15, 1.23),                                 # 1.16, 1.14; 1.20, 1.27
        "macron": (1.10, 1.40),                                # 1.09, 1.12; 1.19, 1.60
        "ring": (1.13, 1.09),                                  # 1.07, 1.18; 1.03, 1.15
        "cedilla": (1.14, 1.00)}                               # 1.10, 1.18; 0.99, 1.00
MARK_KIN = {"hungarumlaut": "acute", "dblgrave": "acute", "breve": "circumflex", "guil": "circumflex",
            "asciicircum": "circumflex", "ogonek": "cedilla", "hookabove": "ring", "horn": "cedilla"}


def mark_kind(name):
    for k in list(MARK) + list(MARK_KIN):
        if name.startswith(k):
            return MARK_KIN.get(k, k)
    return None


def straighten(P, reg=None):
    """After whole units: at a smooth node, a handle goes back onto the line of what is across the node from it:
    the longer handle, or a straight edge (a stretched or carried curve keeps them on one line; rounding each point
    on its own does not). With `reg`, only where the Regular's are on one line and the Bold's are more than a unit
    off."""
    out = list(P)
    n = len(P)
    for i, q in enumerate(P):
        a, b = P[i - 1], P[(i + 1) % n]
        if q[2] is None or not q[3] or (a[2] is not None and b[2] is not None):
            continue
        da, db = _dir(a[:2], q[:2]), _dir(q[:2], b[:2])
        if not (da and db):
            continue
        la, lb = math.dist(a[:2], q[:2]), math.dist(b[:2], q[:2])
        if min(la, lb) < 5 or abs(da[0] * db[1] - da[1] * db[0]) * min(la, lb) <= 0.8:
            continue
        if reg is not None:
            ra, rb = _dir(reg[i - 1][:2], reg[i][:2]), _dir(reg[i][:2], reg[(i + 1) % n][:2])
            if not (ra and rb) or abs(ra[0] * rb[1] - ra[1] * rb[0]) > 0.05:
                continue
        if a[2] is not None:                                   # a straight edge comes in: the handle out follows it
            fixed, hi, k = a, (i + 1) % n, lb
        elif b[2] is not None:
            fixed, hi, k = b, i - 1, la
        else:
            fixed, hi, k = (a, (i + 1) % n, lb) if la >= lb else (b, i - 1, la)
        L = math.dist(fixed[:2], q[:2])
        u = ((q[0] - fixed[0]) / L, (q[1] - fixed[1]) / L)
        out[hi] = (round(q[0] + u[0] * k), round(q[1] + u[1] * k), None, False)
    return out


# 0.90 (D2): straighten leaves a smooth node whose handle is under 0.8 units off the line (whole units cannot put
# it closer by rounding the handle's own point): a 27-unit handle 0.57 off is 1.2 degrees, and the variable font's
# quadratic curves carry it to a 1.9-degree kink (y at 800). fine_line takes, among the whole-unit points within
# FINE_REACH units of the handle's length along its line, the one nearest the line (the turn at the node least), where
# the Regular's two sides are on one line and the turn there is over FINE_MIN degrees; the node and the other handle stay.
FINE_REACH = 3
FINE_MIN = 0.2


def fine_line(P, reg):
    out = list(P)
    n = len(P)
    for i, q in enumerate(P):
        a, b = out[i - 1], out[(i + 1) % n]
        if q[2] is None or not q[3] or (a[2] is not None and b[2] is not None):
            continue
        if reg is not None:                                    # (reg None: the drawing's own smooth nodes)
            ra, rb = _dir(reg[i - 1][:2], reg[i][:2]), _dir(reg[i][:2], reg[(i + 1) % n][:2])
            if not (ra and rb) or abs(ra[0] * rb[1] - ra[1] * rb[0]) > 0.05:
                continue
        da, db = _dir(a[:2], q[:2]), _dir(q[:2], b[:2])
        if not (da and db):
            continue
        la, lb = math.dist(a[:2], q[:2]), math.dist(b[:2], q[:2])
        if min(la, lb) < 5:
            continue
        turn = math.degrees(math.asin(min(1.0, abs(da[0] * db[1] - da[1] * db[0]))))
        if turn <= FINE_MIN:
            continue
        if a[2] is not None:
            fixed, hi, k = a, (i + 1) % n, lb
        elif b[2] is not None:
            fixed, hi, k = b, i - 1, la
        else:
            fixed, hi, k = (a, (i + 1) % n, lb) if la >= lb else (b, i - 1, la)
        L = math.dist(fixed[:2], q[:2])
        u = ((q[0] - fixed[0]) / L, (q[1] - fixed[1]) / L)
        best = None
        for dk in range(-FINE_REACH, FINE_REACH + 1):
            for ex in (-1, 0, 1):
                for ey in (-1, 0, 1):
                    c = (round(q[0] + u[0] * (k + dk)) + ex, round(q[1] + u[1] * (k + dk)) + ey)
                    w = (c[0] - q[0], c[1] - q[1])
                    lw = math.hypot(*w)
                    if lw < 5 or w[0] * u[0] + w[1] * u[1] <= 0:
                        continue
                    off = abs(u[0] * w[1] - u[1] * w[0]) / lw
                    key = (round(off, 6), abs(lw - k))
                    if best is None or key < best[0]:
                        best = (key, c)
        if best is not None and math.degrees(math.asin(min(1.0, best[0][0]))) < turn - 1e-6:
            out[hi] = (best[1][0], best[1][1], None, False)
    return out


def sym_error(rc, bc):
    """audit_axis's symmetry reading on a master's contours: the largest difference between a point's move and its
    image's (0 for a drawing with no symmetry)."""
    import numpy as _np
    worst = 0.0
    syms = symmetries(rc)
    if not syms:
        return 0.0
    A0 = _np.array([q[:2] for P in rc for q in P], float)
    mv = _np.array([q[:2] for P in bc for q in P], float) - A0
    paired = _np.all([j_ >= 0 for _, _, j_, _ in syms], axis=0)
    mv -= mv[paired].mean(axis=0) if paired.any() else mv.mean(axis=0)
    for M, c_, jj, _n in syms:
        ok = jj >= 0
        if ok.any():
            worst = max(worst, float(_np.abs(mv[jj[ok]] @ M - mv[ok]).max()))
    return worst


# The same marks' mean stroke (2 x area / outline length), Bold over Regular: what the stretch alone does not reach.
MARK_STROKE = {"acute": 1.35, "grave": 1.35,                   # 1.28, 1.41; 1.28, 1.42
               "circumflex": 1.37, "caron": 1.37,              # 1.32, 1.41
               "tilde": 1.42, "macron": 1.34, "ring": 1.28, "cedilla": 1.26}   # 1.32, 1.53; 1.18, 1.50; 1.13, 1.43; 1.18, 1.33


def mean_stroke(contours):
    area = length = 0.0
    for p in polys(contours, 2):
        area += sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2
        length += sum(math.dist(p[i], p[(i + 1) % len(p)]) for i in range(len(p)))
    return 2 * abs(area) / length


def swell(P, d):
    """Every node of one outline moved outward by d along its normal (at a corner, along the bisector, as far as
    keeps both edges d out, at most 2 d); each handle goes with its node, so every tangent keeps its direction."""
    n = len(P)
    area = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n))
    sgn = 1.0 if area > 0 else -1.0
    move = {}
    for i, q in enumerate(P):
        if q[2] is None:
            continue
        a, b = P[i - 1], P[(i + 1) % n]
        din, dout = _dir(a[:2], q[:2]), _dir(q[:2], b[:2])
        if not din or not dout:
            din = dout = din or dout
        nin, nout = (din[1] * sgn, -din[0] * sgn), (dout[1] * sgn, -dout[0] * sgn)
        bis = (nin[0] + nout[0], nin[1] + nout[1])
        L = math.hypot(*bis)
        if L < 1e-6:
            bis, k = nin, 1.0
        else:
            bis = (bis[0] / L, bis[1] / L)
            k = min(2.0, 1.0 / max(1e-6, bis[0] * nin[0] + bis[1] * nin[1]))
        move[i] = (bis[0] * d * k, bis[1] * d * k)
    out = []
    for i, q in enumerate(P):
        if q[2] is not None:
            m = move[i]
        else:                                                  # a handle: with the node it belongs to
            m = move[i - 1] if P[i - 1][2] is not None else move[(i + 1) % n]
        out.append((q[0] + m[0], q[1] + m[1], q[2], q[3]))
    return out


def thinnest(polys, step=4):
    """The thinnest cut that is a stroke: an ink span whose neighbours two scan lines before and two after are
    spans of about the same width over the same place (a sliver at a curve's extreme or a wedge's tip is not one)."""
    best = None
    pts = [q for p in polys for q in p]
    for ax in (0, 1):
        lo, hi = min(q[ax] for q in pts), max(q[ax] for q in pts)
        rows = []
        v = lo + step / 2
        while v < hi:
            rows.append(scan(polys, v, ax))
            v += step
        for k in range(2, len(rows) - 2):
            for a, b in rows[k]:
                w = b - a
                if best is not None and w >= best:
                    continue
                if all(any(min(b, d) - max(a, c) > 0.5 * w and abs((d - c) - w) <= 0.2 * w + 2 for c, d in rows[j])
                       for j in (k - 2, k - 1, k + 1, k + 2)):
                    best = w
    return best


def _flat8(contours, n=8):
    class _Q:
        def __init__(s, q):
            s.type = q[2]
    out = []
    for P in contours:
        pts = []
        for i, mid, j in segments([_Q(q) for q in P]):
            if len(mid) == 2:
                c = [P[i][:2], P[mid[0]][:2], P[mid[1]][:2], P[j][:2]]
                pts += [_bez(c, k / n) for k in range(n)]
            else:
                pts.append(P[i][:2])
        if len(pts) > 2:
            out.append(pts)
    return out


def stretch(contours, width, kind, v, below=False):
    """A mark with no stroke read (a wedge, a wave): it reaches its kind's measured width, height and mean stroke.
    Wider and taller by the measured ratios, about its middle, from its foot (from its top when it hangs below the
    letter); and, since that alone leaves the stroke short (1.1 to 1.2 where the references have 1.35 to 1.42),
    swollen outward evenly until the mean stroke is the measured one, inside the same measured box."""
    rw, rh = (1 + (r - 1) * v["f"] for r in MARK[kind])
    xs = [q[0] for P in contours for q in P]
    ys = [q[1] for P in contours for q in P]
    cx, base = (min(xs) + max(xs)) / 2, (max(ys) if below else min(ys))
    W_, H_ = (max(xs) - min(xs)) * rw, (max(ys) - min(ys)) * rh
    want = mean_stroke(contours) * (1 + (MARK_STROKE[kind] - 1) * v["f"])

    def fit(cs):                                               # into the measured box
        x0, x1 = min(q[0] for P in cs for q in P if q[2]), max(q[0] for P in cs for q in P if q[2])
        y0, y1 = min(q[1] for P in cs for q in P if q[2]), max(q[1] for P in cs for q in P if q[2])
        sx, sy = W_ / (x1 - x0), H_ / (y1 - y0)
        yb = base - H_ if below else base
        out_ = [[(cx - W_ / 2 + (x - x0) * sx, yb + (y - y0) * sy, t, s_) for x, y, t, s_ in P] for P in cs]
        # 0.81: the nodes a mark stands on (its foot: every node on its bottom in the Regular, its top when it hangs
        # below) stay on that line. The swell moves a corner along its bisector, further at an acute corner than an
        # obtuse one, so a level cut at an arm's end tilted and the arm ended in a sliver (acute 27 > 24).
        for ci, idx in foot:
            P = out_[ci]
            for i in idx:
                dy = base - P[i][1]
                for k in (i - 1, i, (i + 1) % len(P)):
                    if k == i or P[k][2] is None:
                        P[k] = (P[k][0], P[k][1] + dy) + P[k][2:]
        return out_
    foot = [(ci, [i for i, q in enumerate(P) if q[2] is not None and q[1] == base]) for ci, P in enumerate(contours)]
    cur = fit([list(P) for P in contours])
    # 0.79: the swell goes in steps of at most 1.5 units. Taken in one step, the capital breves' tips folded over
    # (their box is small for their stroke): mean stroke 55.8 for 64.2, thinner than the Regular at the tips, and
    # lighter at 700 than at 650. In steps they reach 60.3 with nothing under the Regular's thinnest cut.
    # 0.80, towards the Light: taking ink off evenly thins a tapered end by more than its share (a breve's ends
    # 32 > 20 at 300 where a serif's tip goes 30 > 24). A mark stops thinning when its thinnest cut would pass
    # under the Regular's thinnest cut times the tip's ratio.
    floor = None
    if v["f"] < 0:
        th0 = thinnest(_flat8(contours))
        floor = th0 * v["tip"] if th0 is not None else None
    if v["f"] > 0:
        cur = _swell_into_box(contours, W_, H_, want, cx, base, below, foot)
    for _ in range(0 if v["f"] > 0 else 60):
        d = (want - mean_stroke(cur)) / 2
        if abs(d) < 0.05:
            break
        nxt = fit([swell(P, max(-1.5, min(1.5, d))) for P in cur])
        if floor is not None:
            th = thinnest(_flat8(nxt))
            if th is not None and th < floor:
                break
        cur = nxt
    out = [straighten(no_turn_back(R, [(round(x), round(y), t, s_) for x, y, t, s_ in P]), R) for P, R in zip(cur, contours)]
    lsb, rsb = min(xs), width - max(xs)
    left, right = min(q[0] for P in out for q in P if q[2]), max(q[0] for P in out for q in P if q[2])
    dx = 0 if width == 0 else round(lsb * v["bearing"]) - left
    out = [[(x + dx, y, t, s_) for x, y, t, s_ in P] for P in out]
    ny = [q[1] for P in out for q in P if q[2]]
    rep = {"x": [(min(xs), max(xs), max(xs) - min(xs), W_, right - left, "mark width")],
           "y": [(min(ys), max(ys), max(ys) - min(ys), H_, max(ny) - min(ny), "mark height"),
                 (0, 0, round(mean_stroke(contours), 1), want, round(mean_stroke(out), 1), "mark stroke")],
           "necks": [], "where": {}, "X": {min(xs): left + dx, max(xs): right + dx}, "Y": {min(ys): min(ny), max(ys): max(ny)}}
    return out, 0 if width == 0 else right + dx + round(rsb * v["bearing"]), rep


def order_handles(P, N):
    """0.81: where a curve that runs one way on an axis in the Regular has its two handles out of order (one was
    turned back onto its node's line), the other handle slides along its own direction, towards its own node,
    until they are in order: no tangent changes (g's link into its curl, 2 units apart in the Regular)."""
    class _Q:
        def __init__(s, q):
            s.type = q[2]
    out = list(N)
    for i, mid, j in segments([_Q(q) for q in P]):
        if len(mid) != 2:
            continue
        for ax in (0, 1):
            reg = [P[i][ax], P[mid[0]][ax], P[mid[1]][ax], P[j][ax]]
            d = [b - a for a, b in zip(reg, reg[1:])]
            if any(x > 0 for x in d) and any(x < 0 for x in d):
                continue
            run = out[j][ax] - out[i][ax]
            h1, h2 = out[mid[0]], out[mid[1]]
            if run * (h2[ax] - h1[ax]) >= 0:
                continue
            dv = (h2[0] - out[j][0], h2[1] - out[j][1])
            if abs(dv[ax]) < 1e-9:
                continue
            k = (h1[ax] - out[j][ax]) / dv[ax]
            if 0 < k < 1:
                out[mid[1]] = (round(out[j][0] + dv[0] * k), round(out[j][1] + dv[1] * k), None, False)
    return out


def _swell_into_box(contours, W_, H_, want, cx, base, below, foot):
    """0.81, a wedge mark towards the Bold: its outline is carried into a box that, once the outline has swollen
    about it by d, is the measured box; d is what brings the mean stroke to its measured value. The stroke is
    swollen last and never pressed back into the box (0.80 swelled, then fitted the swollen outline into the box,
    which pressed every stroke across itself: an acute's thin end 27 > 24, a circumflex's arm's end to a sliver).
    The foot stays on its line. Returns float contours."""
    xs = [q[0] for P in contours for q in P if q[2]]
    ys = [q[1] for P in contours for q in P if q[2]]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    top = y0 if below else y1
    head = [(ci, [i for i, q in enumerate(P) if q[2] is not None and q[1] == top
                  and any(P[k][2] == "line" and P[k][1] == top for k in ((i + 1) % len(P), i - 1))]) for ci, P in enumerate(contours)]

    def place(Wi, Hi, d):
        sx, sy = Wi / (x1 - x0), Hi / (y1 - y0)
        sc = [[(cx + (x - (x0 + x1) / 2) * sx, (base - (y1 - y) * sy) if below else (base + (y - y0) * sy), t, s_)
               for x, y, t, s_ in P] for P in contours]
        sw = [swell(P, d) for P in sc]
        nx = [q[0] for P in sw for q in P if q[2]]
        ny = [q[1] for P in sw for q in P if q[2]]
        dx, dy = cx - (min(nx) + max(nx)) / 2, (base - max(ny)) if below else (base - min(ny))
        out_ = [[(x + dx, y + dy, t, s_) for x, y, t, s_ in P] for P in sw]
        for ci, idx in foot:                                   # the foot on its line, handles with their node
            P = out_[ci]
            for i in idx:
                e = base - P[i][1]
                for k in (i - 1, i, (i + 1) % len(P)):
                    if k == i or P[k][2] is None:
                        P[k] = (P[k][0], P[k][1] + e) + P[k][2:]
        far = min(q[1] for P in out_ for q in P if q[2]) if below else max(q[1] for P in out_ for q in P if q[2])
        for ci, idx in head:                                   # and the cuts on its far side stay level too
            P = out_[ci]
            for i in idx:
                e = far - P[i][1]
                for k in (i - 1, i, (i + 1) % len(P)):
                    if k == i or P[k][2] is None:
                        P[k] = (P[k][0], P[k][1] + e) + P[k][2:]
        return out_
    Wi, Hi, d = W_, H_, 0.0
    cur = place(Wi, Hi, d)
    for _ in range(40):
        nx = [q[0] for P in cur for q in P if q[2]]
        ny = [q[1] for P in cur for q in P if q[2]]
        ew, eh, em = W_ - (max(nx) - min(nx)), H_ - (max(ny) - min(ny)), want - mean_stroke(cur)
        if abs(ew) < 0.2 and abs(eh) < 0.2 and abs(em) < 0.05:
            break
        Wi, Hi, d = max(10.0, Wi + ew), max(10.0, Hi + eh), d + em / 2
        cur = place(Wi, Hi, d)
    return cur


# 0.89 (W3): one law for the marks' strokes (census items 2, 23). The marks grew by kind (the thick part, 400 to 800:
# acute x1.34, circumflex 1.36, tilde 1.45, macron 1.34, breve 1.34, the case breve 1.46, ring 1.24; their thin parts
# x1.32 to x1.71, past the letters' hairline x1.24; the case breve's cup filled solid at 700 to 800) because each kind
# swelled by one amount everywhere (`stretch`: its mean stroke) or was read as letters' strokes of its own width.
# Now every mark of these kinds is its kind's measured box (MARK, as before: heights and the foot hold) with each of
# its places across the stroke grown by one law of the Regular's thickness there:
#   its thickest place x (stem / 78) ** MARK_E; its thinnest place the hairline's law (HAIR_RATIO, thin_law); between
#   them in proportion to the thickness; a mark of one stroke (thickest and thinnest within MARK_ONE_STROKE: the
#   macron) all at the thick law.
# MARK_E = 0.567: the stem exponent of the references' marks' thick parts (refs: tools in build/axis087/W3/tools/
# refs.py, skeleton reading, numbers only), the mean of four means: Crimson Pro 300 / 800 0.446 / 0.570 (acute,
# grave, circumflex, caron, tilde, macron, breve, ring), Noto Serif JP 0.584 / 0.668 (acute, grave, caron, macron and
# the capital acute, circumflex, tilde, macron, ring). Area: x1.393 at 800, x0.820 at 300.
MARK_E = 0.567
MARK_LAW_KINDS = ("acute", "grave", "circumflex", "caron", "tilde", "macron", "ring", "breve", "hungarumlaut", "dblgrave")
MARK_ONE_STROKE = 8
MARK_SLACK = 6          # units: what the box's stretch may add to or take from a place across a stroke (a slanted arm
#                         stretched 1.15 wide and 1.07 tall gains up to 5)


def mark_ratios(v):
    """(thick, thin) ratios of a mark's strokes in this master (MARK_E, the hairline law)."""
    return (v["stem"] / REG_STEM) ** MARK_E, thin_law(v, lambda ft: 1 + (HAIR_RATIO - 1) * ft)


def _winding(pl, x, y):
    w = 0
    for p in pl:
        n = len(p)
        for i in range(n):
            (x0, y0), (x1, y1) = p[i], p[(i + 1) % n]
            if (y0 <= y < y1) or (y1 <= y < y0):
                if x0 + (y - y0) * (x1 - x0) / (y1 - y0) > x:
                    w += 1 if y1 > y0 else -1
    return w


def _ray_len(pl, p, n):
    best = None
    for poly in pl:
        m = len(poly)
        for i in range(m):
            a, b = poly[i], poly[(i + 1) % m]
            ex, ey = b[0] - a[0], b[1] - a[1]
            den = n[0] * ey - n[1] * ex
            if abs(den) < 1e-9:
                continue
            dx, dy = a[0] - p[0], a[1] - p[1]
            t = (dx * ey - dy * ex) / den
            s = (dx * n[1] - dy * n[0]) / den
            if 0 <= s <= 1 and t > 1.0 and (best is None or t < best):
                best = t
    return best


def _ink_left(contours, pl):
    """Per contour: is the ink on the left of its direction (an outer contour counter-clockwise, a counter clockwise)."""
    out = []
    for k, P in enumerate(contours):
        poly = pl[k]
        area = sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1]
                   for i in range(len(poly)))
        others = [p for j, p in enumerate(pl) if j != k]
        counter = bool(others) and _winding(others, *poly[0]) != 0
        out.append((area > 0) != counter)
    return out


def node_strokes(contours):
    """The stroke across at each smooth or straight-through node (None for a handle and for a corner): the diameter of
    the largest circle inside the ink that touches the outline at the node (its centre on the inward normal)."""
    pl = polys(contours, 2)
    left = _ink_left(contours, pl)
    segs = np.array([(p[i][0], p[i][1], p[(i + 1) % len(p)][0], p[(i + 1) % len(p)][1]) for p in pl for i in range(len(p))], float)
    A, Bq = segs[:, :2], segs[:, 2:]
    E = Bq - A
    LL = np.maximum((E ** 2).sum(1), 1e-12)

    def dist(c):
        t = np.clip(((c - A) * E).sum(1) / LL, 0, 1)
        return float(np.sqrt(((A + E * t[:, None] - c) ** 2).sum(1)).min())
    def circle(p0, d, lf):
        nn = np.array((-d[1], d[0]) if lf else (d[1], -d[0]))
        p0 = np.array(p0, float)
        lo_, hi_ = 0.0, 200.0
        for _ in range(16):
            r = (lo_ + hi_) / 2
            if dist(p0 + nn * r) >= r - 0.3:
                lo_ = r
            else:
                hi_ = r
        return 2 * lo_
    out = []
    for P, lf in zip(contours, left):
        n = len(P)
        row = []
        for i, q in enumerate(P):
            if q[2] is None:
                row.append(None)
                continue
            din, dout = _dir(P[i - 1][:2], q[:2]), _dir(q[:2], P[(i + 1) % n][:2])
            din, dout = din or dout, dout or din
            # a node that ends a straight edge: the stroke across that edge's middle (a node at the end of a straight
            # sits by a corner, where the circle is the corner's); else, at a smooth node, the circle at the node
            got = []
            for a_, b_ in ((P[i - 1], q), (q, P[(i + 1) % n])):
                if b_[2] == "line" and a_[2] is not None and math.dist(a_[:2], b_[:2]) > 4:
                    got.append(circle(((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2), _dir(a_[:2], b_[:2]), lf))
            if got:
                row.append(sum(got) / len(got))
            elif din and din[0] * dout[0] + din[1] * dout[1] >= math.cos(math.radians(12)):
                d = (din[0] + dout[0], din[1] + dout[1])
                L = math.hypot(*d)
                row.append(circle(q[:2], (d[0] / L, d[1] / L), lf))
            else:
                row.append(None)
        out.append(row)
    return out


def _swell_by(P, D, ink_left):
    """swell with a distance per node (D[i] for a node; outward from the ink); handles go with their node."""
    n = len(P)
    move = {}
    for i, q in enumerate(P):
        if q[2] is None:
            continue
        d = D[i] or 0.0
        din, dout = _dir(P[i - 1][:2], q[:2]), _dir(q[:2], P[(i + 1) % n][:2])
        din, dout = din or dout, dout or din
        if not din:
            move[i] = (0.0, 0.0)
            continue
        nin, nout = [((d_[1], -d_[0]) if ink_left else (-d_[1], d_[0])) for d_ in (din, dout)]
        bis = (nin[0] + nout[0], nin[1] + nout[1])
        L = math.hypot(*bis)
        if L < 1e-6:
            bis, k = nin, 1.0
        else:
            bis = (bis[0] / L, bis[1] / L)
            k = min(2.0, 1.0 / max(1e-6, bis[0] * nin[0] + bis[1] * nin[1]))
        move[i] = (bis[0] * d * k, bis[1] * d * k)
    out = []
    for i, q in enumerate(P):
        m = move[i] if q[2] is not None else (move[(i - 1) % n] if P[i - 1][2] is not None else move[(i + 1) % n])
        out.append((q[0] + m[0], q[1] + m[1], q[2], q[3]))
    return out


def _max_circle(contours):
    """The diameter of the largest circle inside the ink (a quarter-unit raster)."""
    from scipy import ndimage
    import white as _W
    ink, _o = _W.raster([[(x * 4, y * 4, t, s_) for x, y, t, s_ in P] for P in contours])
    return 2 * float(ndimage.distance_transform_edt(ink).max()) / 4


def keep_fillets(R, N, small=12, over=None):
    """0.90 (D, C3's marks): a cut's soft corner (a curve under `small` units across in the Regular, derive.SOFT's 7 and
    its 0.55 handles) is built again in the master as the Regular built it: about the corner where the master's two
    edges meet, the Regular's distances from its own corner and its handle shares. The mark law's swell moved each end
    along its own normal and the Bold's fillets grew 11 > 23 and 11 > 28 (audit_axis: a corner's fillet past 20 between
    400 and 800). R, N: one contour, same structure. Returns N'."""
    out = [list(q) for q in N]
    n = len(R)

    def unit(a, b):
        d = (b[0] - a[0], b[1] - a[1])
        L = math.hypot(*d)
        return (d[0] / L, d[1] / L) if L > 1e-6 else None

    def meet(p, u, q, w):
        den = u[0] * w[1] - u[1] * w[0]
        if abs(den) < 0.05:
            return None
        t = ((q[0] - p[0]) * w[1] - (q[1] - p[1]) * w[0]) / den
        return (p[0] + u[0] * t, p[1] + u[1] * t)
    for i in range(n):
        h1, h2, j = (i + 1) % n, (i + 2) % n, (i + 3) % n
        if R[i][2] is None or R[h1][2] is not None or R[h2][2] is not None or R[j][2] != "curve":
            continue
        if max(abs(R[j][0] - R[i][0]), abs(R[j][1] - R[i][1])) >= small:
            continue
        if over is not None and max(abs(N[j][0] - N[i][0]), abs(N[j][1] - N[i][1])) <= over:
            continue                                           # (D2: with `over`, only a fillet grown past it)
        geo = []
        for P in (R, N):
            ui, uo = unit(P[(i - 1) % n][:2], P[i][:2]), unit(P[j][:2], P[(j + 1) % n][:2])
            C = meet(P[i][:2], ui, P[j][:2], uo) if ui and uo else None
            geo.append((ui, uo, C))
        (rui, ruo, RC), (nui, nuo, NC) = geo
        if RC is None or NC is None:
            continue
        ri, rj = math.dist(R[i][:2], RC), math.dist(R[j][:2], RC)
        if ri < 1 or rj < 1 or ri > 3 * small or rj > 3 * small or math.dist(NC, N[i][:2]) > 6 * small:
            continue
        s1, s2 = math.dist(R[h1][:2], R[i][:2]) / ri, math.dist(R[h2][:2], R[j][:2]) / rj
        Ni = (NC[0] - nui[0] * ri, NC[1] - nui[1] * ri)
        Nj = (NC[0] + nuo[0] * rj, NC[1] + nuo[1] * rj)
        prev, nxt = N[(i - 1) % n][:2], N[(j + 1) % n][:2]
        if (Ni[0] - prev[0]) * nui[0] + (Ni[1] - prev[1]) * nui[1] <= 1 or (nxt[0] - Nj[0]) * nuo[0] + (nxt[1] - Nj[1]) * nuo[1] <= 1:
            continue                                           # the corner would pass its neighbours: left
        span = lambda a, b: max(abs(a[0] - b[0]), abs(a[1] - b[1]))   # noqa: E731
        if span(Ni, Nj) >= span(N[i], N[j]):                   # only where it is the smaller (a breve's round end is
            continue                                           # no cut corner: there the engine's is kept)
        H1 = (Ni[0] + nui[0] * s1 * ri, Ni[1] + nui[1] * s1 * ri)
        H2 = (Nj[0] - nuo[0] * s2 * rj, Nj[1] - nuo[1] * s2 * rj)
        for k, p in ((i, Ni), (h1, H1), (h2, H2), (j, Nj)):
            out[k][0], out[k][1] = round(p[0]), round(p[1])
    return [tuple(q) for q in out]


def mark_law(contours, width, kind, v, below=False, box=None, fillets=False):
    """mark_master, its thick law solved on the outline: the places are set at nodes, the thickest place of a wedge or
    a mitred arm lies between them (the acute's head 1.31 for 1.39, the circumflex's apex 1.30), so the law's thick
    ratio given to the nodes is raised (or lowered) until the largest circle inside the mark grows by the law
    (as the references were read: build/axis087/W3/tools/maxcmp.py). At most 4 steps."""
    rT = mark_ratios(v)[0]
    m0 = _max_circle(contours)
    eff = rT
    best = None
    for _ in range(4):
        got = mark_master(contours, width, kind, v, below, eff, box, fillets)
        r = _max_circle(got[0]) / m0
        if best is None or abs(r - rT) < abs(best[1] - rT):
            best = (got, r)
        if abs(r - rT) < 0.005:
            break
        eff = max(rT * 0.8, min(rT * 1.25, eff * rT / r)) if rT >= 1 else max(rT * 0.8, min(1.0, eff * rT / r))
    got, r = best
    got[2]["mark"] += f"; its largest circle x{r:.3f}"
    return got


def mark_master(contours, width, kind, v, below=False, rT_over=None, box=None, fillets=False):
    """0.89 (W3): a mark of MARK_LAW_KINDS in this master (the law above). Its kind's measured box (MARK), from its foot
    (its top when it hangs below), about its middle; each node moved along its normal by half of what its place
    across the stroke must gain (the Regular's thickness there times the law, less what the box's stretch gave it);
    the box solved again so the outline, once grown, is the measured box. Returns (contours, width, report)."""
    rT, rH = mark_ratios(v)
    rT = rT_over or rT
    tR = node_strokes(contours)
    allt = [t for row in tR for t in row if t is not None]
    hi, lo = max(allt), min(allt)

    def law(t):
        if hi - lo < MARK_ONE_STROKE:
            return rT
        k = max(0.0, min(1.0, (t - lo) / (hi - lo)))
        return rH + (rT - rH) * k
    want = [[None if t is None else t * law(t) for t in row] for row in tR]
    rw, rh = (1 + (r - 1) * v["f"] for r in MARK[kind])
    xs = [q[0] for P in contours for q in P if q[2]]
    ys = [q[1] for P in contours for q in P if q[2]]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    cx, base = (x0 + x1) / 2, (y1 if below else y0)
    bar = (y1 - y0) <= 1.25 * hi                               # its height is its stroke (the macron): no height box
    W_, H_ = (x1 - x0) * rw, (y1 - y0) * rh
    if box:                                                    # 0.89 (W4): a box given (Ɫ ɫ's middle tilde: its ends
        W_ = box[0]                                            # ride its letter's map)
    pl0 = polys(contours, 2)
    left = _ink_left(contours, pl0)
    foot = [(ci, [i for i, q in enumerate(P) if q[2] is not None and q[1] == base]) for ci, P in enumerate(contours)]
    top = y0 if below else y1
    head = [(ci, [i for i, q in enumerate(P) if q[2] is not None and q[1] == top
                  and any(P[k][2] == "line" and P[k][1] == top for k in ((i + 1) % len(P), i - 1))]) for ci, P in enumerate(contours)]

    def fill_corners(P, D):
        known = [d for d in D if d is not None]
        fill = sum(known) / len(known) if known else 0.0
        nP = len(P)
        D2 = list(D)
        for i_, q_ in enumerate(P):                            # a node with no reading: the mean of the nearest
            if q_[2] is None or D[i_] is not None:             # read nodes either side
                continue
            side = []
            for st_ in (1, -1):
                k_ = (i_ + st_) % nP
                while k_ != i_ and (P[k_][2] is None or D[k_] is None):
                    k_ = (k_ + st_) % nP
                if k_ != i_:
                    side.append(D[k_])
            D2[i_] = sum(side) / len(side) if side else fill
        return D2

    def place(Wi, Hi):
        sx, sy = Wi / (x1 - x0), Hi / (y1 - y0)
        sc = [[(cx + (x - cx) * sx, (base - (base - y) * sy), t, s_) for x, y, t, s_ in P] for P in contours]
        tS = node_strokes(sc)
        Ds = [[None if (w_ is None or t_ is None) else (w_ - t_) / 2 for w_, t_ in zip(ws, ts)] for ws, ts in zip(want, tS)]
        # a place's move stays within MARK_SLACK of half its law's gain (a reading that jumps to another part of the
        # mark, a round end read across the end, would otherwise send its node off: the acute's head rose 14)
        lim = [[None if w_ is None else ((w_ - t_) / 2 - MARK_SLACK, (w_ - t_) / 2 + MARK_SLACK) for w_, t_ in zip(ws, tr)]
               for ws, tr in zip(want, tR)]

        def clamp(Ds_):
            return [[None if d is None else max(l_[0], min(l_[1], d)) for d, l_ in zip(D, L_)] for D, L_ in zip(Ds_, lim)]
        Ds = clamp(Ds)
        for it_ in range(4):                                   # the swell, then what each place still lacks
            out_ = [_swell_by(P, fill_corners(P, D), lf) for P, D, lf in zip(sc, Ds, left)]
            if it_ == 3:
                break
            tN = node_strokes(out_)
            for D, ws, tn in zip(Ds, want, tN):
                for i_, (w_, t_) in enumerate(zip(ws, tn)):
                    if D[i_] is None or w_ is None or t_ is None or abs(w_ - t_) > 0.5 * w_:
                        continue                               # a reading that jumped to another stroke: left
                    D[i_] += max(-4.0, min(4.0, (w_ - t_) / 2))
            Ds = clamp(Ds)
        nx = [q[0] for P in out_ for q in P if q[2]]
        ny = [q[1] for P in out_ for q in P if q[2]]
        dx, dy = cx - (min(nx) + max(nx)) / 2, (base - max(ny)) if below else (base - min(ny))
        out_ = [[(x + dx, y + dy, t, s_) for x, y, t, s_ in P] for P in out_]
        for idx_set, line in ((foot, base), (head, None)):
            far = line if line is not None else (min(q[1] for P in out_ for q in P if q[2]) if below
                                                 else max(q[1] for P in out_ for q in P if q[2]))
            for ci, idx in idx_set:
                P = out_[ci]
                for i in idx:
                    e = far - P[i][1]
                    for k in (i - 1, i, (i + 1) % len(P)):
                        if k == i or P[k][2] is None:
                            P[k] = (P[k][0], P[k][1] + e) + P[k][2:]
        return out_
    Wi, Hi = W_, (y1 - y0) if bar else H_
    cur = place(Wi, Hi)
    for _ in range(30):
        nx = [q[0] for P in cur for q in P if q[2]]
        ny = [q[1] for P in cur for q in P if q[2]]
        ew = W_ - (max(nx) - min(nx))
        eh = 0.0 if bar else H_ - (max(ny) - min(ny))
        if abs(ew) < 0.3 and abs(eh) < 0.3:
            break
        Wi, Hi = max(10.0, Wi + ew), max(10.0, Hi + eh)
        cur = place(Wi, Hi)
    out = [straighten(no_turn_back(R, [(round(x), round(y), t, s_) for x, y, t, s_ in P]), R) for P, R in zip(cur, contours)]
    # 0.90 (D2): a curve that bends one way in the Regular bends one way here (no_inflection, as the engine's: the case
    # acute's and grave's upper end, where the law's swell moved the lower edge's line and its handle stayed, was an
    # S at the Bold and turned from 465)
    out = [no_inflection(R, P) for P, R in zip(out, contours)]
    if fillets and v["f"] > 0:                                 # 0.90 (D): the cut marks' soft corners, the Regular's
        #                                                          (towards the Bold only: at the Light the fillets held, and
        #                                                          rebuilt there the case circumflex crossed itself at 317)
        out = [keep_fillets(R, P) for R, P in zip(contours, out)]   # (glyph_bold: not a breve's or a ring's ends)
    lsb, rsb = min(q[0] for P in contours for q in P), width - max(q[0] for P in contours for q in P)
    left_, right_ = min(q[0] for P in out for q in P if q[2]), max(q[0] for P in out for q in P if q[2])
    dx = 0 if width == 0 else round(lsb * v["bearing"]) - left_
    out = [[(x + dx, y, t, s_) for x, y, t, s_ in P] for P in out]
    ny = [q[1] for P in out for q in P if q[2]]
    oxs = [q[0] for P in contours for q in P]
    rep = {"x": [(x0, x1, x1 - x0, W_, right_ - left_, "mark width")],
           "y": [(y0, y1, y1 - y0, None if bar else H_, max(ny) - min(ny), "mark height")],
           "necks": [], "where": {}, "X": {min(oxs): left_ + dx, max(oxs): right_ + dx}, "Y": {y0: min(ny), y1: max(ny)},
           "mark": f"thick {hi:.0f} x{rT:.3f}, thin {lo:.0f} x{rH:.3f}{' (one stroke)' if hi - lo < MARK_ONE_STROKE else ''}"}
    return out, 0 if width == 0 else right_ + dx + round(rsb * v["bearing"]), rep


def is_mark(g):
    return any(a.name.startswith("_") for a in g.anchors) or mark_kind(g.name) is not None and not g.name[0].isupper() \
        and g.name.split(".")[0] in ("acute", "grave", "circumflex", "caron", "tilde", "macron", "ring", "cedilla", "breve",
                                      "hungarumlaut", "ogonek", "dieresis", "dotaccent")


def dot_white(R, N, v):
    """0.87 (W2): a punctuation glyph of one stroke and one dot on its line (DOT_WHITE above): the stroke's end facing
    the dot moved so the white between them is the Regular's times the law. R: the Regular's contours, N: the
    master's (same structure). Returns (contours, dy) or (N, 0)."""
    dots = [i for i, P in enumerate(R) if is_dot(P)]
    if len(R) != 2 or len(dots) != 1:
        return N, 0
    di, bi = dots[0], 1 - dots[0]
    ally = [q[1] for P in R for q in P if q[2] is not None]
    dy0, dy1 = min(q[1] for q in R[di]), max(q[1] for q in R[di])
    if dy0 == OVERSHOOT:
        up = True                                              # ! ?: the stroke above the dot
    elif dy1 == max(ally) and min(ally) == OVERSHOOT:
        up = False                                             # ¡ ¿: the stroke below it
    else:
        return N, 0
    f = v["f"]
    ratio = 1 + (DOT_WHITE["bold"] - 1) * f if f >= 0 else \
        1 + (DOT_WHITE["light"] - 1) * f / vector(LIGHT_STEM)["f"]
    near = (lambda P: min(q[1] for q in P if q[2] is not None)) if up else (lambda P: max(q[1] for q in P if q[2] is not None))
    w0 = near(R[bi]) - dy1 if up else dy0 - near(R[bi])
    dN0, dN1 = min(q[1] for q in N[di]), max(q[1] for q in N[di])
    want = w0 * ratio
    d = round(dN1 + want - near(N[bi])) if up else round(dN0 - want - near(N[bi]))
    if not d:
        return N, 0
    e, eN = near(R[bi]), near(N[bi])
    P, Q = R[bi], list(N[bi])
    n = len(P)
    group = {i for i, q in enumerate(P) if q[2] is not None and abs(q[1] - e) <= DOT_WHITE_END}

    def stop(i):                                               # a corner, or a smooth node on its own extreme
        if i in group:
            return False
        if not P[i][3]:
            return True
        hs = [P[k % n] for k in (i - 1, i + 1) if P[k % n][2] is None]
        return any(h[0] == P[i][0] or h[1] == P[i][1] for h in hs)
    # each side of the stroke from its end to its first stop is drawn shorter evenly along the axis: one affine map
    # of y (no curve gains a turn; a smooth node's two handles move with it); the stop and beyond stay
    moved = {}
    for step in (1, -1):
        for g0 in group:
            chain, k = [], g0
            while True:
                k = (k + step) % n
                if P[k][2] is not None and stop(k):
                    break
                if k in group or len(chain) > n:
                    chain = None
                    break
                chain.append(k)
            if chain is None:
                continue
            ys_ = Q[k][1]
            for i in chain + [g0]:
                y = Q[i][1]
                moved[i] = round(y + d * (ys_ - y) / (ys_ - eN)) if ys_ != eN else y + d
    for i in group:                                            # the end's own handles (its rounded corners) with it
        moved.setdefault(i, Q[i][1] + d)
        for k in (i - 1, (i + 1) % n):
            if P[k % n][2] is None and (k % n) not in moved:
                moved[k % n] = Q[k % n][1] + d
    Q = [(x, moved[i], t, s_) if i in moved else (x, y, t, s_) for i, (x, y, t, s_) in enumerate(Q)]
    out = list(N)
    out[bi] = Q
    return out, d


def comma_master(contours, width, v):
    """0.87 (W2): the comma at a master (COMMA_ANCHOR_Y, COMMA_TAIL above). Its head is the period's dot: the head's
    nodes (the right extreme, top, left, foot and the crotch) scale by the period's ratio about (the top node's x,
    COMMA_ANCHOR_Y); the tip's cut, the serif tip's law about its middle, which lies off that anchor by the Regular's
    offset times s ** COMMA_TAIL. The handles are carried by their curves, smooth nodes keep the Regular's tangent.
    None when the outline is not the comma's one contour of 19 points with one cut."""
    if len(contours) != 1:
        return None
    P = contours[0]
    on = [i for i, q in enumerate(P) if q[2] is not None]
    cut = [i for i in on if P[i][2] == "line"]
    if len(P) != 19 or len(on) != 7 or len(cut) != 1:
        return None
    a = cut[0]                                                 # the cut runs from the node before it to this one
    b = max((i for i in on if i < a), default=on[-1])
    if P[a][1] > P[b][1]:
        a, b = b, a
    top = max(on, key=lambda i: P[i][1])
    d = 2 * round(PUNCT_DOT * (1 + (DOT_ALONE["point"] - 1) * v["f"]) / 2)   # the period's diameter in this master
    s = d / PUNCT_DOT
    ax, ay = P[top][0], COMMA_ANCHOR_Y
    tip = v["tip"]
    mx, my = (P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2
    k = s ** COMMA_TAIL
    nx, ny = ax + (mx - ax) * k, ay + (my - ay) * k
    new = {}
    for i in on:
        if i in (a, b):
            new[i] = (round(nx + (P[i][0] - mx) * tip), round(ny + (P[i][1] - my) * tip))
        else:
            new[i] = (round(ax + (P[i][0] - ax) * s), round(ay + (P[i][1] - ay) * s))
    N = keep_tangents(P, carry(P, [new.get(i) for i in range(len(P))]))
    xs, ys = [q[0] for q in P], [q[1] for q in P]
    nxs, nys = [q[0] for q in N], [q[1] for q in N]
    rep = {"x": [(min(xs), max(xs), max(xs) - min(xs), None, max(nxs) - min(nxs), "comma")],
           "y": [(min(ys), max(ys), max(ys) - min(ys), None, max(nys) - min(nys), "comma")], "necks": [], "where": {},
           "X": {min(xs): min(nxs), max(xs): max(nxs)}, "Y": {min(ys): min(nys), max(ys): max(nys)},
           "comma": f"head x {s:.3f} (the period's {d}), tip x {tip:.3f}, tail x {k:.3f}"}
    return [N], width, rep


PUNCT_DOT = 124                                                # hair.PUNCT_DOT: the period's diameter in the Regular


def comma_accent_master(contours, width, v, share):
    """0.91 (H3, T7): the comma below in a master is this master's comma at the Regular's share. The Regular's mark is
    the comma's points times s plus t (ends.comma_accents, written in the glyph's lib): read back as the comma, built
    by comma_master, scaled by s again and placed with its top node where the Regular's is (the head grows down, away
    from the letter, as the comma's grows from its line). None when comma_master does not take it."""
    s, tx, ty = share
    if len(contours) != 1:
        return None
    P = contours[0]
    comma = [((q[0] - tx) / s, (q[1] - ty) / s) + tuple(q[2:]) for q in P]
    cm = comma_master([comma], width, v)
    if cm is None:
        return None
    N = [(s * q[0] + tx, s * q[1] + ty) + tuple(q[2:]) for q in cm[0][0]]
    on = [i for i, q in enumerate(P) if q[2] is not None]
    top = max(on, key=lambda i: P[i][1])
    dx, dy = P[top][0] - N[top][0], P[top][1] - N[top][1]
    N = [(round(q[0] + dx), round(q[1] + dy)) + tuple(q[2:]) for q in N]
    rep = dict(cm[2])
    rep["comma"] = f"the comma's construction at x {s} ({cm[2]['comma']})"
    return [N], width, rep


def apostrophe_caron(contours, width, v):
    """0.89 (W3): the apostrophe caron (caroncomb.alt: ď ľ ť Ľ) by the comma's law. It stayed the Regular's in every
    master (x1.000 at 300 and 800: the engine reads no stroke in it). It is a comma standing on its tail: a round head
    over a straight tail cut level. The head's nodes scale by the period's ratio, as the comma's head (comma_master),
    about its top's height (it stands over the ascender, as the references' do: Crimson Pro's ď top 677 from 300 to
    800) and its left extreme; the cut takes the serif tip's law about its middle, which lies off that point by the
    Regular's offset times s ** COMMA_TAIL. Its size against the comma is the Regular's at every weight (one s). Then
    the outline moves level so its left extreme, the edge facing its letter, holds (the white to ď's stem). None when
    the outline is not one contour with one level cut."""
    if len(contours) != 1:
        return None
    P = contours[0]
    on = [i for i, q in enumerate(P) if q[2] is not None]
    cut = [i for i in on if P[i][2] == "line" and P[on[on.index(i) - 1]][1] == P[i][1]]
    if len(cut) != 1:
        return None
    b = cut[0]
    a = on[on.index(b) - 1]
    d = 2 * round(PUNCT_DOT * (1 + (DOT_ALONE["point"] - 1) * v["f"]) / 2)   # the period's diameter in this master
    s = d / PUNCT_DOT
    head = [i for i in on if i not in (a, b)]
    ax, ay = min(P[i][0] for i in head), max(P[i][1] for i in head)
    mx, my = (P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2
    k = s ** COMMA_TAIL
    new = {i: (ax + (P[i][0] - ax) * s, ay + (P[i][1] - ay) * s) for i in head}
    # the tail: from where each straight side leaves the head to the cut, its length times k (the head's foot is the
    # nodes the two straight sides run up to, which scale with the head); the cut level at the two sides' mean, its
    # middle their mean, its width the tip's law
    ends = []
    for c_ in (a, b):
        j_ = on[(on.index(c_) + 1) % len(on)] if c_ == b else on[on.index(c_) - 1]
        ends.append((new[j_][0] + (P[c_][0] - P[j_][0]) * k, new[j_][1] + (P[c_][1] - P[j_][1]) * k))
    nx, ny = (ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2
    for i in (a, b):
        new[i] = (nx + (P[i][0] - mx) * v["tip"], ny)
    sh = min(q[0] for q in P if q[2] is not None) - min(x for x, _ in new.values())
    new = {i: (round(x + sh), round(y)) for i, (x, y) in new.items()}
    N = keep_tangents(P, carry(P, [new.get(i) for i in range(len(P))]))
    xs, ys = [q[0] for q in P], [q[1] for q in P]
    nxs, nys = [q[0] for q in N], [q[1] for q in N]
    rep = {"x": [(min(xs), max(xs), max(xs) - min(xs), None, max(nxs) - min(nxs), "apostrophe caron")],
           "y": [(min(ys), max(ys), max(ys) - min(ys), None, max(nys) - min(nys), "apostrophe caron")], "necks": [],
           "where": {}, "X": {min(xs): min(nxs), max(xs): max(nxs)}, "Y": {min(ys): min(nys), max(ys): max(nys)},
           "comma": f"head x {s:.3f} (the period's {d}), tip x {v['tip']:.3f}, tail x {k:.3f}"}
    return [N], width, rep


def _ud_cat(u):
    import unicodedata
    return unicodedata.category(chr(u))[:1]


# 0.90 (D2): a straight keeps its direction. Where a diagonal's edge meets an upright or level straight, the engine
# places the corner where the diagonal's moved line crosses that straight's line; a heavier diagonal can carry the
# corner past the straight's other end (Eng: the diagonal's lower edge met the hook's inner edge at y 1, 29 above the
# tail's start; at the Bold at -36, 9 under it: the outline doubled back, audit_axis crossings at 724). Where a
# Regular straight of STRAIGHT_MIN or more comes out turned back (its direction reversed), its end
# that leaves into a curve slides along the Regular's line until the straight has its Regular length; the curve's
# near handle stays where the engine put it (carried with the node, Eng's hook thinned 46 > 44 at 800), so the tangent
# and the curve's other end stay; not where the handle would fall short of the node. A corner at both ends is left.
STRAIGHT_MIN = 10.0
FILLET_GROWN = 20       # audit_axis.FILLET_MAX: a soft corner may grow with the stroke, not past this


def keep_straights(reg, new):
    out = [list(P) for P in new]
    for R, N in zip(reg, out):
        n = len(R)
        for i in range(n):
            j = (i + 1) % n
            if R[i][2] is None or R[j][2] != "line":
                continue
            d = (R[j][0] - R[i][0], R[j][1] - R[i][1])
            L0 = math.hypot(*d)
            if L0 < STRAIGHT_MIN:
                continue
            u = (d[0] / L0, d[1] / L0)
            e = (N[j][0] - N[i][0], N[j][1] - N[i][1])
            if e[0] * u[0] + e[1] * u[1] > 0:
                continue
            # the end that leaves into a curve: j if the point after it is a handle, i if the point before it is
            if R[(j + 1) % n][2] is None and R[j][3]:
                k, h, sgn = j, (j + 1) % n, 1
            elif R[(i - 1) % n][2] is None and R[i][3]:
                k, h, sgn = i, (i - 1) % n, -1
            else:
                continue
            a = N[i] if k == j else N[j]
            want = (a[0] + sgn * u[0] * L0, a[1] + sgn * u[1] * L0)
            mv = (round(want[0] - N[k][0]), round(want[1] - N[k][1]))
            nk = (N[k][0] + mv[0], N[k][1] + mv[1])
            hd = (N[h][0] - nk[0], N[h][1] - nk[1])            # the handle stays where the engine put it, while it
            if hd[0] * sgn * u[0] + hd[1] * sgn * u[1] < 5:     # still lies past the node along the straight
                continue
            N[k] = nk + tuple(N[k][2:])
    return out


def glyph_bold(g, v, own=True):
    """A glyph's own outline in the Bold: (contours, width, report). own: a glyph with a construction of its own in
    the masters takes it (0.87: the comma); False, the engine's reading."""
    c = glyph_contours(g)
    mark = is_mark(g)
    hints = dict(HINTS.get(g.name, {}), mark=True) if mark else None
    import unicodedata
    cat = unicodedata.category(chr(g.unicodes[0])) if g.unicodes else ("L" if g.name.split(".")[0].split("_")[0] in ("f", "c", "s", "t") or g.name[:1].isalpha() and len(g.name.split(".")[0]) == 1 else "")
    v = dict(v, punct=cat[:1] == "P")                         # 0.87 (W2): a punctuation dot is the period's
    if g.name == "comma" and own:                              # 0.87 (W2): the comma's head is the period's dot
        cm = comma_master(c, g.width, v)
        if cm is not None and not sound(c, cm[0]):
            return cm
    if own and g.lib.get("com.areaserif.commaShare"):            # 0.91 (H3, T7): the comma below is the comma at one share
        ca = comma_accent_master(c, g.width, v, g.lib["com.areaserif.commaShare"])
        if ca is not None and not sound(c, ca[0]):
            return ca
    if mark and own and not all(is_dot(P) for P in c) and dotlike(c):   # 0.89 (W78): dots drawn not quite round
        da = dots_apart(c, g.width, v)
        if not sound(c, da[0]):
            return da
    # (ring_acutecomb, Ǻ's ring and acute drawn as one outline joined by short fillets, stays on the engine's reading:
    # the law's moves at its joins gave the instances at 385 and 488 an inflection the masters have not)
    law_kind = mark_kind(g.name) if mark and g.name.startswith(MARK_LAW_KINDS) and not g.name.startswith("caroncomb.alt") \
        and "_" not in g.name else None
    if law_kind and any(q[2] is not None for P in c for q in P):
        ys = [q[1] for P in c for q in P]                     # 0.89 (W3): one law for the marks' strokes
        mo, mw, mrep = mark_law(c, g.width, law_kind, v, below=max(ys) < 100,
                                fillets=g.name.startswith(("acute", "grave", "circumflex", "caron", "tilde", "hungarumlaut",
                                                           "dblgrave")))
        if not sound(c, mo):
            return mo, mw, mrep
        law_fail = sound(c, mo)[0]
    else:
        law_fail = None
    if g.name.startswith("caroncomb.alt") and own:            # 0.89 (W3): the apostrophe caron by the comma's law
        ac = apostrophe_caron(c, g.width, v)
        if ac is not None and not sound(c, ac[0]):
            return ac
    if not mark and cat[:1] in ("P", "S") and g.name not in HINTS:
        hints = {"sub": "small sign" if g.name in SMALL_SIGNS else "sign"}   # punctuation and symbols: a sign's strokes
        if g.name in FENCES:                                   # 0.89 (W4): the fences' strokes on the sign law, their
            ys_ = [q[1] for P in c for q in P]                 # top and bottom held
            hints = dict(hints, fence=True, ypin=[min(ys_), max(ys_)])
    import curvecheck as _CCg                                  # 0.89 (W56): a hook curvecheck.hook_regions reads (its
    if v["f"] < 0 and not mark and g.name not in _CCg.REGIONS and hooked_diagonal(c):   # tails, REGIONS, are not hooks)
        hints = dict(hints if hints is not None else HINTS.get(g.name, {}), hooked=True)
    if g.name == "eight":                                      # 0.89 (W56): 8's spine on the figures' law
        sp_ = eight_spine(c)
        if sp_:
            hints = dict(HINTS.get(g.name, {}), spine=sp_)
    if g.name in GLOTTALS:                                     # 0.89 (W4): the glottal stops' strokes with the letters
        hints = dict(HINTS.get(g.name, {}), stemlike=True)
        hk = glottal_hook(c)
        if hk:                                                 # the hook's lower stroke where it leaves the stem
            hints["y"] = list(hints.get("y", [])) + [(hk[0], hk[1], lambda v_, t_=hk[1] - hk[0]: t_ * v_["neck"], "hook's root")]   # a branch's neck (NECK), as n's
    # 0.92 (H-A, H-A2): a ball terminal's nodes (0) to (6) are rebuilt in the master by ends T8 (ball_terminals_master)
    # after this: what the engine's reading does at them is not what the master keeps, so it is not checked here
    recs_ = g.lib.get("com.areaserif.ballTerminal") or []

    def snd(reg_, new_):
        errs_ = sound(reg_, new_)
        if not recs_ or not errs_ or errs_ == ["not the Regular's points"]:
            return errs_
        skip_ = set()
        for ci_, i1_, st_, _k in recs_:
            if ci_ < len(new_):
                m_ = len(new_[ci_])
                skip_ |= {str(tuple(new_[ci_][(i1_ + st_ * k_) % m_][:2])) for k_ in range(-3, 16)}
        return [e_ for e_ in errs_ if not any(p_ in e_ for p_ in skip_)]
    out, w, rep = bold(c, g.width, v, g.name, hints)
    ks_ = keep_straights(c, out)                               # 0.90 (D2): no straight turned back on itself, where
    if ks_ != out and len(snd(c, ks_)) <= len(snd(c, out)):   # the master stays as sound
        out = ks_
    if v["f"] > 0:                                             # 0.90 (D2): a soft corner the engine grew past
        kf_ = [keep_fillets(R_, P_, over=FILLET_GROWN) for R_, P_ in zip(c, out)]   # audit_axis's 20 is the Regular's
        if kf_ != out and len(snd(c, kf_)) <= len(snd(c, out)):          # again about the master's corner
            out = kf_                                          # (keep_fillets; ^ ŀ's tilde, the l middle tildes)
    folded = lambda r: any(row[5] == "turned over" for row in r.get("x", []) + r.get("y", []))   # noqa: E731
    if folded(rep) and mark and mark_kind(g.name):
        return stretch(c, g.width, mark_kind(g.name), v, below=max(q[1] for P in c for q in P) < 100)
    if snd(c, out) and not folded(rep) and all("bends" in e for e in snd(c, out)):
        # 0.81: a smooth node left off its line by the last whole-unit clamp: its handles back on one line
        out2 = [order_handles(R, straighten(N, R)) for R, N in zip(c, out)]
        if not snd(c, out2):
            out = out2
    if snd(c, out) or folded(rep):                           # not a sound second master: upright and level parts
        first = snd(c, out) or ["a piece of outline turned over"]   # only, and said so; failing that, the Regular's
        out, w, rep = bold(c, g.width, v, g.name, dict(hints or HINTS.get(g.name, {}), upright=True))
        rep["fallback"] = "upright parts only (" + first[0] + ")"
        if snd(c, out) or folded(rep):
            xs_ = [q[0] for P in c for q in P]
            rep = {"x": [], "y": [], "necks": [], "where": {}, "X": {min(xs_): min(xs_), max(xs_): max(xs_)}, "Y": {},
                   "fallback": "left as the Regular (" + (snd(c, out) or ["a piece of outline turned over"])[0] + ")"}
            out, w = c, g.width
    kind = None if g.name.startswith("caroncomb.alt") else mark_kind(g.name)   # the apostrophe caron is a comma, not a wedge
    wedge = kind in ("acute", "circumflex", "tilde") or (kind == "grave")
    if kind and (wedge or (not rep.get("x") and not rep.get("y"))) and any(q[2] is not None for P in c for q in P if not is_dot(P)):
        ys = [q[1] for P in c for q in P]
        so, sw, srep = stretch(c, g.width, kind, v, below=max(ys) < 100)
        if v["f"] > 0 and not sound(c, so):                    # 0.90 (D2): a stretched wedge's soft corners grown
            kf_ = [keep_fillets(R_, P_, over=FILLET_GROWN) for R_, P_ in zip(c, so)]   # past 20 (^): the Regular's
            if not sound(c, kf_):                              # about the master's corner, as the marks' law has them
                so = kf_
        if not sound(c, so):
            return so, sw, srep
        rep["fallback"] = "the engine's reading, not its kind's measured box (" + sound(c, so)[0] + ")"
    if law_fail:
        rep["fallback"] = "not the marks' law (" + law_fail + ")"
    return out, w, rep


# Side bearings (tools/weight/bold_bearings.py > bold_bearings.json). spacing.py sets the Regular's from Georgia
# Pro's, read in each letter's own zone to the outermost ink. The Bold's are the Regular's plus what the two
# references change, Bold less Regular, read the same way (mean of Georgia Pro and Serrif, per letter and side;
# -6.0 a side on average in the lowercase, -5.7 in the capitals, -0.9 in the figures), scaled by how much ink Area
# adds beside them (its stem gains 62 where theirs gain 75). Every other glyph takes the letters' mean.
BEARING_SCALE = 62 / 75
BEARING_REST = -5.9                        # the mean of the lowercase's -6.0 and the capitals' -5.7
# The word space, Bold over Regular. 0.76 took the references' mean, 0.98 (Georgia Pro 1.05, Serrif 0.91: they move
# opposite ways; bold-master-plan.md records the number, no decision that the space should narrow), and ran it to
# every space, the fixed ones too, and backwards to the Light (space 252 / 250 / 245, em space 1007 / 1000 / 980).
# 0.87 (W1): the references disagree, so no law is taken from them (Crimson Pro widens its space 192 > 198 from 400
# to 800, Georgia Pro 1.05, Serrif 0.91); the word space and nbspace stay the Regular's 250 in every master. The
# fixed spaces are set by their definitions (fixed_advances, charset.SPACES).
SPACE = 1.0
_CHARS = {"zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7",
          "eight": "8", "nine": "9", "period": ".", "comma": ",", "hyphen": "-", "quotesingle": "'", "colon": ":",
          "semicolon": ";", "exclam": "!", "question": "?", "endash": "\u2013", "emdash": "\u2014", "quotedbl": '"',
          "quoteleft": "\u2018", "quoteright": "\u2019", "quotedblleft": "\u201c", "quotedblright": "\u201d",
          "parenleft": "(", "parenright": ")", "slash": "/"}


def _zone_edges(contours, name):
    """(leftmost, rightmost) ink: in the letter's zone for a letter or a figure, of the whole glyph otherwise."""
    pl = polys(contours, 3)
    if len(name) == 1 and name.isalpha() or name in _CHARS and _CHARS[name].isdigit():
        top = 520 if name.islower() and len(name) == 1 else 712
        lo = hi = None
        for y in range(10, top - 9, 10):
            sp = scan(pl, y, 1)
            if sp:
                lo = sp[0][0] if lo is None else min(lo, sp[0][0])
                hi = sp[-1][1] if hi is None else max(hi, sp[-1][1])
        if lo is not None:
            return lo, hi
    xs = [x for p in pl for x, y in p]
    return min(xs), max(xs)


_BEARINGS = None


def bearing_change(name, v):
    global _BEARINGS
    if _BEARINGS is None:
        import json
        import os
        _BEARINGS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "bold_bearings.json")))
    ch = name if len(name) == 1 else _CHARS.get(name)
    d = _BEARINGS.get(ch, [BEARING_REST, BEARING_REST])
    if v["f"] < 0:                                             # 0.81: the Light's own change where it is measured
        lb = light_bearings()
        if ch in lb:
            if v["stem"] >= LIGHT_STEM:
                return lb[ch]
            # 0.82 (axis B): under the Light, the Light's change and the references' own from their 300 to their
            # lightest (thin_bearings.json), in proportion to the stem's way from the Light to the Thin; a side it does
            # not name goes on with the Bold's change run backwards from the Light
            share = (LIGHT_STEM - v["stem"]) / (LIGHT_STEM - _WAX_THIN)
            fl = (LIGHT_STEM - REG_STEM) / (STEM_REF - REG_STEM)
            tb = thin_bearings().get(ch, (d[0] * BEARING_SCALE * (v["f"] - fl) / share if share else 0,
                                          d[1] * BEARING_SCALE * (v["f"] - fl) / share if share else 0))
            return lb[ch][0] + share * tb[0], lb[ch][1] + share * tb[1]
    return d[0] * BEARING_SCALE * v["f"], d[1] * BEARING_SCALE * v["f"]


def _measured(name, v):
    """True when bearing_change reads this glyph's own character's measured change (bold_bearings.json towards the
    Bold, light_bearings.json towards the Light), False when it takes the letters' mean (BEARING_REST)."""
    bearing_change(name, v)                                    # loads _BEARINGS
    ch = name if len(name) == 1 else _CHARS.get(name)
    return ch in _BEARINGS or (v["f"] < 0 and ch in light_bearings())


# 0.87 (W1): an advance never runs against the axis. BEARING_REST is the letters' mean change, read on letters whose
# ink grows with their stems (n gains 62 at the Bold); a glyph that takes it without being measured and whose ink box
# its own rule holds (an arrow, a geometric shape, @, the daggers, the macron, the underscore: 0.86 Bold ink = Regular
# ink) lost 2 x 4.9 at the Bold and gained 2 x 1.8 at the Light, so 71 advances ran backwards (arrowright 821 / 817 /
# 807). The references keep such signs at one advance along the axis (Crimson Pro 200 to 900: arrows 512, macron 600,
# en and em dash 500 / 1000; measured with tools/refadv.py) and none runs backwards. So for an unmeasured glyph the two
# sides together change at most by as much as its ink loses (towards the Bold) or gains (towards the Light): where
# the letters' mean would take more, the glyph keeps the Regular's advance, its ink standing by the Regular's sides
# plus half its own ink change each. Measured characters (bold_bearings.json, light_bearings.json) keep their change.
def side_change(name, v, r0, r1, b0, b1, width):
    """(left change, right change, advance or None) for a glyph whose Regular zone edges are r0, r1 (advance `width`)
    and whose master zone edges are b0, b1. The advance is given only where the rule above holds it at the Regular's."""
    dl, dr = bearing_change(name, v)
    if v["f"] == 0:
        return dl, dr, None
    gain = (b1 - b0) - (r1 - r0)
    if _measured(name, v):
        # 0.89 (W56): a proportional figure's advance never runs against the axis either. Its measured sides (the
        # references' own Light and Bold, light_bearings.json / bold_bearings.json) can open more than its ink loses:
        # 2 at the Light, +4.9 / +7.9 against ink -12, came out 584 against the Regular's 583. There both sides
        # take that share of their change which leaves the Regular's advance (the measured proportion between them kept)
        # 0.89 (W78): every measured glyph, not only the figures. N at the Light (thicker thin uprights from W56,
        # its measured sides opening more than its ink lost) came out 816 against the Regular's 813: the same share
        # rule holds it
        if dl + dr and ((v["f"] > 0 and gain + dl + dr < 0) or (v["f"] < 0 and gain + dl + dr > 0)):
            k = -gain / (dl + dr)
            return dl * k, dr * k, None
        return dl, dr, None
    if (v["f"] > 0 and gain + dl + dr < 0) or (v["f"] < 0 and gain + dl + dr > 0):
        return -gain / 2, -gain / 2, width
    return dl, dr, None


# The Light's side bearings (0.81). 0.80 ran the Bold's measured change backwards (bold_bearings.json times
# vector(55)'s f, -0.371): +1.8 a side in the lowercase, +1.7 in the capitals. The references' own Light (Georgia Pro
# Light and Serrif 300 less their Regular, per letter and side, times Area's stem loss over theirs, 0.836:
# tools/weight/bold_bearings.py light) open +2.3 and +2.9, most on the right of the open and diagonal letters (v w y
# K N U W +5 to +10 where the extrapolation gave +1). light_bearings.json holds that change in Area's units, applied
# as is: {"sides": {character: [left, right]}, "scale": 0.836, "note": ...}. A glyph whose character it does not name
# keeps the Bold's change run backwards. One path: bearing_change, for every master (kerning-0.81.md).
LIGHT_BEARINGS = "light_bearings.json"
_LIGHT_BEARINGS = None


THIN_BEARINGS = "thin_bearings.json"          # 0.82 (axis B): tools/weight/bold_bearings.py thin
_THIN_BEARINGS = None
_WAX_THIN = 32                                  # the stem thin_bearings.json's change is measured to


def thin_bearings():
    """{character: (left, right)}: the Thin's change over the Light's, thin_bearings.json's "sides" ({} if absent)."""
    global _THIN_BEARINGS
    if _THIN_BEARINGS is None:
        import json
        import os
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), THIN_BEARINGS)
        sides = json.load(open(path))["sides"] if os.path.exists(path) else {}
        _THIN_BEARINGS = {ch: (float(d[0]), float(d[1])) for ch, d in sides.items()}
    return _THIN_BEARINGS


def light_bearings():
    """{character: (left change, right change)} from light_bearings.json's "sides" ({} when the file is absent)."""
    global _LIGHT_BEARINGS
    if _LIGHT_BEARINGS is None:
        import json
        import os
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), LIGHT_BEARINGS)
        sides = json.load(open(path))["sides"] if os.path.exists(path) else {}
        _LIGHT_BEARINGS = {ch: (float(d[0]), float(d[1])) for ch, d in sides.items()}
    return _LIGHT_BEARINGS


# 0.81 (integration): a mirrored pair is one drawing. In the Regular the right-hand form of a pair is the left-hand
# form turned over, point for point (charset.mirrors: ( [ { « ‹ <; the tab arrow; erase to the right). The engine
# read the two forms each on its own, and its readings differed: ⇥ crossed itself at 300 where ⇤ did not. In every
# master the right-hand form is now the master's left-hand form turned over, by the same correspondence of points
# the Regular has; its sides stay its own (bearing_change: light_bearings.json names ( and ) apart). The pairs are
# charset.MIRRORS (the left-hand form is drawn); a pair whose Regular forms are not each other's mirror within half a
# unit is not one drawing and is left alone (mirror_pairs lists only the ones that are).
def _mirror_map(A, Bc):
    """Contours A turned over (x -> -x, each contour's points in reverse order) matched to Bc point for point up to
    one shift in x: [(contour of A, start offset)] for each contour of Bc, or None."""
    if sorted(len(P) for P in A) != sorted(len(P) for P in Bc):
        return None
    xa = [q[0] for P in A for q in P]
    xb = [q[0] for P in Bc for q in P]
    dx = (min(xb) + max(xb) + min(xa) + max(xa)) / 2       # -x + dx carries A's ink onto B's
    out, used = [], set()
    for P in Bc:
        n, hit = len(P), None
        for ci, Q in enumerate(A):
            if ci in used or len(Q) != n:
                continue
            rev = list(reversed(Q))
            for k in range(n):
                if all(abs(dx - rev[(k + m) % n][0] - P[m][0]) <= 0.5 and abs(rev[(k + m) % n][1] - P[m][1]) <= 0.5
                       for m in range(n)):
                    hit = (ci, k)
                    break
            if hit:
                break
        if hit is None:
            return None
        used.add(hit[0])
        out.append(hit)
    return out


def mirror_pairs(reg):
    """[(left form, right form, map)] for charset.MIRRORS, each pair whose Regular forms are one drawing turned over
    (point for point, within half a unit)."""
    import charset as CHARSET
    out = []
    for a, b in CHARSET.MIRRORS:
        a, b = CHARSET._name(reg, a), CHARSET._name(reg, b)
        if a in reg and b in reg and reg[a].contours and reg[b].contours and not reg[a].components:
            m = _mirror_map(glyph_contours(reg[a]), glyph_contours(reg[b]))
            if m is not None:
                out.append((a, b, m))
    return out


def turn_over(A, width, mapping, types_of):
    """The right-hand form from a master's left-hand form A (its advance `width`): turned over about its ink, set at
    the left form's bearings swapped, each contour started and wound as `mapping` says (types_of: the Regular right
    form's point types and smooth flags)."""
    xa = [x for P in A for x, *_ in P]
    x0, x1 = min(xa), max(xa)
    d = (width - x1) - x0
    out = []
    for (ci, k), T in zip(mapping, types_of):
        Q = A[ci]
        n = len(Q)
        rev = list(reversed(Q))
        out.append([(round(x0 + x1 - rev[(k + m) % n][0] + d), round(rev[(k + m) % n][1])) + tuple(T[m]) for m in range(n)])
    return out


def check_light_bearings(reg, light, stem=LIGHT_STEM):
    """The Light's sides as bearing_change sets them (qa.py): for every glyph light_bearings.json names, the Light's
    zone edges stand from its advance's ends by the Regular's plus that change (half a unit for the rounding).
    Returns the misses [(glyph, side, want, got)]."""
    bad = []
    v = vector(stem)                                           # 0.82: the Thin's too (stem 32)
    fixed = fixed_widths(reg)                                  # 0.87 (W1): the dashes take their fixed advance instead
    for g in reg:
        ch = g.name if len(g.name) == 1 else _CHARS.get(g.name)
        if ch not in light_bearings() or not g.contours or g.components or g.name not in light or g.name in fixed:
            continue
        r0, r1 = _zone_edges(glyph_contours(g), g.name)
        b0, b1 = _zone_edges(glyph_contours(light[g.name]), g.name)
        dl, dr, _held = side_change(g.name, v, r0, r1, b0, b1, g.width)   # 0.89 (W56): as the engine sets them
        for side, want, got in (("left", r0 + dl, b0), ("right", g.width - r1 + dr, light[g.name].width - b1)):
            if abs(want - got) > 0.5 + 1e-6:
                bad.append((g.name, side, round(want, 1), round(got, 1)))
    return bad


# 0.81: a part drawn again in other glyphs moves, in every master, as its own glyph does. The comma's ball and tail
# recur in the quotes, the apostrophe, the comma accent and the turned comma above, each drawn on the comma's 19
# points at its own size and turn (0.69 to 0.92 of it, upright or turned half round; within 7 to 21 units of the
# comma so placed). The engine read each of them afresh, and read them differently: the apostrophe's tail was not
# read at all (42 > 20 at 300), the turned comma above's ball swelled over its tail (crossings from 600), the
# quotes' crotch climbed their tails. Now each such contour takes the comma's own move at every point, turned and
# sized as the contour is. KIN: the glyph whose contour is the part, and the most a drawing may stray from it.
KIN = {"comma": (25, "upright or turned"), "arrowright": (8, "any turn")}   # 0.81: the arrows are one arrow turned
#                                          (charset.arrows; the diagonal ones by 45 and 135 degrees: on the engine's
#                                          own reading their Light turned over and fell back to upright parts only)
_KIN = {}


def _similar(base, P, tol, any_turn=False):
    """(scale, rotation matrix, residual) placing base's points on P's (same order), or None."""
    A, C = np.array(base, float), np.array(P, float)
    Ac, Cc = A - A.mean(0), C - C.mean(0)
    U, S, Vt = np.linalg.svd(Ac.T @ Cc)
    Rm = (U @ Vt).T
    if np.linalg.det(Rm) < 0:
        return None
    sc = S.sum() / (Ac ** 2).sum()
    res = float(np.abs(Cc - sc * (Ac @ Rm.T)).max())
    ang = math.degrees(math.atan2(Rm[1, 0], Rm[0, 0]))
    if res > tol or not 0.6 <= sc <= 1.1 or (not any_turn and min(abs(ang), abs(abs(ang) - 180)) > 6):
        return None
    return sc, Rm, res


# 0.81: the small figures and the ordinals are their letter or figure at charset.SUP_SCALE with charset.SUP_BOLD
# added round them (charset.small_figures). In every master each of their points moves by its figure's point's
# move, at that scale; the added weight stays what it is. 0.80 read them afresh, and a superior's strokes took the
# full-size gains (the Light six superior's upper stroke 24 > 16 at 300). This gives them the heavier relative
# weight small glyphs have in every reference (their stem goes 54 > 88 to the Bold and 54 > 42 to the Light,
# a share of the stem's step of 0.82 and 0.74 in the weight research's exponent; their hairline 0.3 and 0.4).
SMALL = {f + s_: f for f in ("zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine")
         for s_ in ("superior", "inferior")}
SMALL.update(ordfeminine="a", ordmasculine="o")
# 0.89 (W4): a small glyph's strokes grow on one exponent of its base's: part(w) / part(400) = (base part(w) / base
# part(400)) ** SMALL_E. SMALL_E: the references' superior one's stem against their figure one's at 300 and 800 (level
# runs at 0.45 of the height; build/axis087/W4/refsmall.txt): Crimson Pro 0.802 / 0.877, Noto Serif JP 0.695 / 0.768,
# mean 0.786 (Crimson Pro's superior zero's hairline against its zero's, 0.730 / 0.807, within it). Until W4 every
# point moved by its base's move x SUP_SCALE: the stem took 0.54 of the figure's gain on a stem already 1.55 of the
# scaled figure's (charset.SUP_STEM_FIG 72 = 0.54 x 86 + 25.6): exponent 0.62 / 0.65, a weight light at 700 to 800.
SMALL_E = 0.786


def small_gain(base_name, v):
    """The factor on SUP_SCALE x the base's moves that puts a small glyph's stem on SMALL_E: A (r ** SMALL_E - 1) /
    (r - 1), r the base's stem ratio in this master (cap_stem for a figure, the stem for ª º's a and o), A the small
    stem over the scaled base stem, the weight it carries for its size (72 / (0.54 x 86) for the figures, (0.54 x 78 +
    2 SUP_BOLD) / (0.54 x 78) for ª º). The hairline carries the same share (charset.small_box_moves: FIG_HAIR /
    FIG_STEM of the stem), so one factor puts it within 1 % of its own law."""
    import charset as CS
    if base_name in FIGURES:
        A, r = CS.SUP_STEM_FIG / (CS.SUP_SCALE * CS.FIG_STEM), cap_stem(v) / CAP_STEM
    else:
        A, r = (CS.SUP_SCALE * REG_STEM + 2 * CS.SUP_BOLD) / (CS.SUP_SCALE * REG_STEM), v["stem"] / REG_STEM
    if abs(r - 1) < 1e-9:
        return A * SMALL_E
    return A * (r ** SMALL_E - 1) / (r - 1)


def _match(B_, P, scale, far=20.0, skip=20.0, narrow=(1.0, 1.0)):
    """For each point of P, the index of the point of B_ (scaled about its box, narrowed about its middle by
    `narrow` as charset.small_figures narrows it, and set on P's box) it was made from, or None for a point the
    figure no longer has (a node added to one since): the cheapest alignment of the two in order round the contour
    (a point to a point of the same kind within `far`; a point of P left out costs `skip`, a point of B_ left out
    nothing)."""
    bx, by = [q[0] for q in B_], [q[1] for q in B_]
    px, py = [q[0] for q in P], [q[1] for q in P]
    mx, my = (min(bx) + max(bx)) / 2, (min(by) + max(by)) / 2
    kx, ky = narrow
    cx = (min(px) + max(px)) / 2
    cy = (min(py) + max(py)) / 2
    T = [((q[0] - mx) * scale * kx + cx, (q[1] - my) * scale * ky + cy, q[2]) for q in B_]
    n, m = len(T), len(P)
    INF = float("inf")
    best = None
    for k in range(n):
        Tk = T[k:] + T[:k]
        D = [[INF] * (n + 1) for _ in range(m + 1)]
        W = [[None] * (n + 1) for _ in range(m + 1)]
        D[0][0] = 0.0
        for i in range(m + 1):
            for j in range(n + 1):
                c = D[i][j]
                if c == INF:
                    continue
                if j < n and c < D[i][j + 1]:                  # the figure's point left out
                    D[i][j + 1], W[i][j + 1] = c, (i, j, None)
                if i < m and c + skip < D[i + 1][j]:           # the small glyph's point left out
                    D[i + 1][j], W[i + 1][j] = c + skip, (i, j, None)
                if i < m and j < n and (Tk[j][2] is None) == (P[i][2] is None):
                    dd = math.dist(Tk[j][:2], P[i][:2])
                    if dd <= far and c + dd < D[i + 1][j + 1]:
                        D[i + 1][j + 1], W[i + 1][j + 1] = c + dd, (i, j, (k + j) % n)
        if best is None or D[m][n] < best[0]:
            idx = [None] * m
            i, j = m, n
            while (i, j) != (0, 0):
                pi, pj, hit = W[i][j]
                if hit is not None and pi == i - 1 and pj == j - 1:
                    idx[pi] = hit
                i, j = pi, pj
            best = (D[m][n], idx)
    if best is None or best[0] == INF or sum(x is None for x in best[1]) > max(4, m // 6):
        return None
    return best[1]


def _rot_match(B_, P, scale, narrow=(1.0, 1.0)):
    """0.85 (Regular pass 9): P made point for point from B_ (the same number and kinds of points, in order from
    some start): the start whose points lie nearest B_ scaled, narrowed and set on P's box, or None."""
    if len(B_) != len(P):
        return None
    bx, by = [q[0] for q in B_], [q[1] for q in B_]
    px, py = [q[0] for q in P], [q[1] for q in P]
    mx, my = (min(bx) + max(bx)) / 2, (min(by) + max(by)) / 2
    cx, cy = (min(px) + max(px)) / 2, (min(py) + max(py)) / 2
    T = [((q[0] - mx) * scale * narrow[0] + cx, (q[1] - my) * scale * narrow[1] + cy, q[2]) for q in B_]
    n, best = len(B_), None
    for k in range(n):
        if any((T[(k + i) % n][2] is None) != (P[i][2] is None) for i in range(n)):
            continue
        d = sum(math.dist(T[(k + i) % n][:2], P[i][:2]) for i in range(n))
        if best is None or d < best[0]:
            best = (d, [(k + i) % n for i in range(n)])
    return None if best is None else best[1]


def kin_parts(reg, g, out, rep, v):
    """Contours of g that are a KIN part: each point moved by the part's own glyph's move, turned and scaled; or a
    SMALL glyph: each point moved by its figure's point's move, at the small glyphs' scale."""
    if g.name in SMALL and SMALL[g.name] in reg:
        import charset as CHARSET
        base_name = SMALL[g.name]
        key = (base_name, v["stem"], "small")
        if key not in _KIN:
            bR_, bB_ = glyph_contours(reg[base_name]), glyph_bold(reg[base_name], v)[0]
            if base_name in FIGURES and [len(P) for P in bR_] == [len(P) for P in bB_]:
                bB_ = fig_joins(bR_, bB_)[0]                   # item 12: as the figure's join is placed later
            if base_name in ROUND_ENDS and [len(P) for P in bR_] == [len(P) for P in bB_]:
                bB_ = round_ends(bR_, bB_)[0]                  # item 13: the small 3 as the 3
            _KIN[key] = (bR_, bB_)
        bR, bB = _KIN[key]
        mine = glyph_contours(g)
        if len(bR) != len(mine):
            return out, rep
        # 0.85 (Regular pass 9): a small figure is its figure scaled and narrowed both ways (charset.small_box_moves)
        narrow = (1.0, 1.0)
        if base_name in CHARSET.FIGS:
            ax = [q[0] for P in bR for q in P]
            ay = [q[1] for P in bR for q in P]
            w_, h_ = (max(ax) - min(ax)) * CHARSET.SUP_SCALE, (max(ay) - min(ay)) * CHARSET.SUP_SCALE
            sx_, sy_ = CHARSET.small_box_moves(w_, h_)
            narrow = ((w_ - 2 * sx_) / w_, (h_ - 2 * sy_) / h_)
        new = []
        for P, BR, BB in zip(mine, bR, bB):
            idx = _match(BR, P, CHARSET.SUP_SCALE, narrow=narrow)
            if narrow != (1.0, 1.0):                           # the plain reading where it matches more (the 1: its
                for alt in (_match(BR, P, CHARSET.SUP_SCALE),  # held serif ends make its box), and further off for
                            _match(BR, P, CHARSET.SUP_SCALE, far=36.0, narrow=narrow)):  # a counter's corner the
                    if alt is not None and (idx is None or       # heavier strokes moved (the small 4's crotch)
                                            sum(x is None for x in alt) < sum(x is None for x in idx)):
                        idx = alt
                rot = _rot_match(BR, P, CHARSET.SUP_SCALE, narrow)    # made point for point: the nearest start
                if rot is not None and (idx is None or any(x is None for x in idx)):
                    idx = rot
            if idx is None or len(BR) != len(BB):
                return out, rep
            k_ = CHARSET.SUP_SCALE * small_gain(base_name, v)  # 0.89 (W4): on SMALL_E
            mv = [None if j is None else ((BB[j][0] - BR[j][0]) * k_, (BB[j][1] - BR[j][1]) * k_)
                  for j in idx]
            for i in range(len(mv)):                           # a point the figure has not: its neighbours' move
                if mv[i] is None:
                    a_ = next(mv[(i - d) % len(mv)] for d in range(1, len(mv)) if mv[(i - d) % len(mv)] is not None)
                    b_ = next(mv[(i + d) % len(mv)] for d in range(1, len(mv)) if mv[(i + d) % len(mv)] is not None)
                    mv[i] = ((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2)
            new.append([(round(q[0] + dx), round(q[1] + dy), q[2], q[3]) for q, (dx, dy) in zip(P, mv)])
        rep = dict(rep, kin=[f"{base_name}'s move x {CHARSET.SUP_SCALE} x {small_gain(base_name, v):.3f} (SMALL_E)"])
        rep.pop("fallback", None)
        return new, rep
    if not g.contours or g.name in KIN:
        return out, rep
    done = []
    for kname, (tol, turns_) in KIN.items():
        if kname not in reg:
            continue
        # 0.87 (W2): a mark drawn from the comma (the comma accent, the turned comma above) keeps the engine's reading
        # of the comma, as before this pass: the comma's own construction would take the accent below to -320 and the
        # one above to 870 at the Bold (the font's deepest ink, -263, sets the line box); the marks' law is pass W3's
        # 0.89 (W3): a mark drawn from the comma above its letter (the turned comma above, ģ) takes the comma's own
        # construction, its foot (the edge facing its letter) held: at the Bold its top 870, under the font's tallest
        # ink (1090). The comma accents below stay as they were: the comma's law would take them to -320 at the Bold,
        # under the font's deepest ink (-263), with the white to their letter held (held for the owner)
        own = kname != "comma" or not is_mark(g) or min(q[1] for P in glyph_contours(g) for q in P) > 100
        key = (kname, v["stem"], own)
        if key not in _KIN:
            base = glyph_contours(reg[kname])[0]
            bo = glyph_bold(reg[kname], v, own)[0][0]
            _KIN[key] = (base, bo)
        base, bo = _KIN[key]
        mv = np.array([q[:2] for q in bo], float) - np.array([q[:2] for q in base], float)
        mv_whole = mv.copy()
        mv -= mv.mean(0)                                       # the part's change of shape, not its place
        for ci, P0 in enumerate(glyph_contours(g)):
            if len(P0) != len(base):
                continue
            fit_ = None
            for k in range(len(P0)):                           # the start point may differ (a turned path)
                P = P0[k:] + P0[:k]
                if [q[2] for q in P] != [q[2] for q in base]:
                    continue
                f_ = _similar([q[:2] for q in base], [q[:2] for q in P], tol, turns_ == "any turn")
                if f_ and (fit_ is None or f_[2] < fit_[0][2]):
                    fit_ = (f_, k)
            if fit_ is None:
                continue
            fit_, k0 = fit_
            P = P0[k0:] + P0[:k0]
            sc, Rm, res = fit_
            d = sc * (mv @ Rm.T)
            N = [(round(q[0] + dx), round(q[1] + dy), q[2], q[3]) for q, (dx, dy) in zip(P, d)]
            for k, q in enumerate(P):                          # a handle level or upright on its node stays so
                if q[2] is not None:                           # (the drawing's turn is not the comma's exactly)
                    continue
                own = k - 1 if P[k - 1][2] is not None else (k + 1) % len(P)
                for ax in (0, 1):
                    if q[ax] == P[own][ax]:
                        N[k] = tuple(N[own][ax] if a == ax else N[k][a] for a in (0, 1)) + N[k][2:]
            cx = (min(q[0] for q in out[ci]) + max(q[0] for q in out[ci])) / 2   # where the engine put it, across
            nx = (min(q[0] for q in N) + max(q[0] for q in N)) / 2
            N = [(x + round(cx - nx), y, t, s_) for x, y, t, s_ in N]
            if kname == "comma" and own:
                # 0.87 (W2): up and down, the edge the drawing is placed by holds. A comma drawn at the comma's size and
                # place (the semicolon's tail, the low quotes) moves as the comma does, place and all; the high quotes
                # keep their top (hair.quote_head: ’ is the comma scaled, its top kept; ‘ is ’ turned, its top on ’'s:
                # charset._turn_pair; Crimson Pro's ’ ‘ top 698 from 300 to 800); a mark keeps the edge that faces
                # its letter (below a letter its top, above it its bottom: Area holds the mark's gap)
                turned = abs(Rm[0, 0] + 1) < 0.2
                ny0 = [q[1] for q in P if q[2] is not None]
                at_comma = (not turned and abs(sc - 1) < 0.02
                            and abs(min(ny0) - min(q[1] for q in base if q[2] is not None)) <= tol)
                if at_comma:
                    N = [(x, round(q[1] + sc * mv_whole[k_][1]), t, s_) for k_, ((x, y, t, s_), q) in enumerate(zip(N, P))]
                else:
                    hold_top = not is_mark(g) or max(ny0) < 100
                    e0 = max(ny0) if hold_top else min(ny0)
                    ny1 = [q[1] for q in N if q[2] is not None]
                    dy = e0 - (max(ny1) if hold_top else min(ny1))
                    N = [(x, y + dy, t, s_) for x, y, t, s_ in N]
            N = N[len(N) - k0:] + N[:len(N) - k0] if k0 else N        # back to the glyph's own start point
            out[ci] = N
            done.append(f"contour {ci}: {kname}'s move x {sc:.2f}{' turned' if abs(Rm[0, 0] + 1) < 0.2 else ''} (drawn {res:.0f} from it)")
    if done:
        rep = dict(rep, kin=done)
        rep.pop("fallback", None)
    return out, rep


def symmetries(contours, tol=6.0):
    """The symmetries a drawing has, to within tol: [(2x2 matrix, centre, index of each point's image or -1)],
    point indexes running over all contours; kept when at least 0.8 of the points have an image (the dagger's arms
    mirror each other point for point, its top neck does not). Mirrors across the upright and the level through the centre of its
    nodes' box, and turns by a quarter, a fifth, a sixth and an eighth."""
    pts = [(q[0], q[1], q[2] is None) for P in contours for q in P]
    on = [p for p in pts if not p[2]]
    if not on:
        return []
    c = ((min(p[0] for p in on) + max(p[0] for p in on)) / 2, (min(p[1] for p in on) + max(p[1] for p in on)) / 2)
    cands = [((-1.0, 0.0, 0.0, 1.0), "mirror |"), ((1.0, 0.0, 0.0, -1.0), "mirror -")]
    for n in (4, 5, 6, 8):
        a = 2 * math.pi / n
        cands.append(((math.cos(a), -math.sin(a), math.sin(a), math.cos(a)), f"turn 1/{n}"))
    arr = np.array([p[:2] for p in pts], float)
    kind = np.array([p[2] for p in pts])
    out = []
    corners_ = [q[:2] for P in contours for q in P if q[2] is not None and not q[3]]
    c_turn = tuple(np.mean(corners_, axis=0)) if len(corners_) >= 3 else c   # a star turns about its crotches
    for (a, b, c_, d), name in cands:
        cc = c_turn if name.startswith("turn") else c
        q = arr - cc
        img = np.stack([a * q[:, 0] + b * q[:, 1], c_ * q[:, 0] + d * q[:, 1]], axis=1) + cc
        dist = np.hypot(img[:, None, 0] - arr[None, :, 0], img[:, None, 1] - arr[None, :, 1])
        dist[kind[:, None] != kind[None, :]] = 1e9
        j = dist.argmin(axis=1)
        ok = dist[np.arange(len(arr)), j] <= (2.5 * tol if name.startswith("turn") else tol)   # arms drawn apart
        jj = np.where(ok, j, -1)
        back = dist.argmin(axis=0)                             # mutual: i's image is nearest j, j's preimage i
        for i in range(len(arr)):
            if jj[i] >= 0 and dist[:, jj[i]].min() < dist[i, jj[i]] - 1e-9:
                jj[i] = -1
        del back
        n_ = 2 if name.startswith("mirror") else int(name.split("/")[1])
        for i in range(len(arr)):                              # each point's images close on it after n steps
            k_, ok_ = i, True
            for _ in range(n_):
                k_ = jj[k_]
                if k_ < 0:
                    ok_ = False
                    break
            if not ok_ or k_ != i:
                jj[i] = -1
        jj = np.where(jj >= 0, np.where(jj[np.maximum(jj, 0)] >= 0, jj, -1), -1)
        if (jj >= 0).mean() >= 0.8:                            # a part's symmetry (the dagger's arms) is enough
            out.append((np.array([[a, b], [c_, d]]), cc, jj, name))
    # round 3: a symmetry counts only when the drawing's points pair as a group: two products of the symmetries
    # that are the same turn or mirror must send each point to the same point. The multiply sign's quarter turn
    # sends a soft corner's two handles to the far corner's in the other order than its two mirrors do (its corners
    # are not drawn quarter-turn alike), so its moves cannot be both; the mirrors are kept, then turns in order.
    kept = []
    for s_ in out:
        trial = kept + [s_]
        if _consistent(trial, len(arr)):
            kept.append(s_)
    return kept


def _consistent(syms, n):
    elems = [(np.eye(2), np.arange(n))]
    frontier = list(elems)
    while frontier:
        nxt = []
        for M1, j1 in frontier:
            for M, c, j, name in syms:
                M2 = M @ M1
                j2 = np.where(j1 >= 0, j[np.maximum(j1, 0)], -1)
                for Mg, jg in elems:
                    if np.allclose(Mg, M2, atol=1e-6):
                        both = (jg >= 0) & (j2 >= 0)
                        if np.any(jg[both] != j2[both]):
                            return False
                        break
                else:
                    if len(elems) >= 24:
                        return True
                    elems.append((M2, j2))
                    nxt.append((M2, j2))
        frontier = nxt
    return True


def symmetric(g, out, rep):
    """0.81: a sign drawn symmetric (the dagger mirrored, the asterisk turned by a sixth) keeps that symmetry in
    every master: each point's move, less the glyph's whole shift, is the mean over the drawing's symmetries of its
    images' moves turned back. The engine read each arm of the dagger and the asterisk afresh, and the readings
    differed: at 700 the dagger's left arm was a larger lobe than its right."""
    import unicodedata
    if not g.unicodes or unicodedata.category(chr(g.unicodes[0]))[:1] not in ("P", "S"):
        return out, rep
    R = glyph_contours(g)
    if [len(P) for P in R] != [len(P) for P in out]:
        return out, rep
    syms = symmetries(R)
    if not syms:
        return out, rep
    A = np.array([q[:2] for P in R for q in P], float)
    Bm = np.array([q[:2] for P in out for q in P], float)
    mv = Bm - A
    paired = np.all([j >= 0 for _, _, j, _ in syms], axis=0)  # the glyph's shift, read on the points every symmetry
    shift = mv[paired].mean(axis=0) if paired.any() else mv.mean(axis=0)   # pairs (an unpaired part would skew it)
    mv = mv - shift
    group = sym_group(syms, len(A))
    acc = np.zeros_like(mv)
    cnt = np.zeros(len(mv))
    for M, j in group:
        ok = j >= 0
        acc[ok] += mv[j[ok]] @ M                               # M is orthogonal: its inverse is its transpose
        cnt[ok] += 1
    mv = acc / cnt[:, None]
    return _round_orbits(g, R, out, rep, syms, group, A, mv, shift)


def sym_group(syms, n):
    """Every product of the symmetries [(M, index of each point's image or -1)], the identity first."""
    group = [(np.eye(2), np.arange(n))]
    grow = True
    while grow:
        grow = False
        for M1, j1 in list(group):
            for M, c, j, name in syms:
                M2 = M @ M1
                j2 = np.where(j1 >= 0, j[np.maximum(j1, 0)], -1)
                j2 = np.where(j1 >= 0, j2, -1)
                for k_, (Mg, jg) in enumerate(group):
                    if np.allclose(Mg, M2, atol=1e-6):
                        if (j2 >= 0).sum() > (jg >= 0).sum():
                            group[k_] = (Mg, j2)
                        break
                else:
                    if len(group) < 24:
                        group.append((M2, j2))
                        grow = True
    return group


def _round_orbits(g, R, out, rep, syms, group, A, mv, shift):
    # round 3: whole-unit moves, the same for every image: an orbit's first point is rounded and its images take its
    # move turned exactly where the turn keeps whole units (mirrors, quarter and half turns); elsewhere each rounds
    integral = [np.allclose(M, np.round(M), atol=1e-9) for M, _ in group]
    done = np.full(len(mv), False)
    out_mv = np.zeros_like(mv)
    for i in range(len(mv)):
        if done[i]:
            continue
        r = np.sign(mv[i]) * np.floor(np.abs(mv[i]) + 0.5)    # half away from zero: commutes with every mirror,
        out_mv[i], done[i] = r, True                           # so a point a mirror keeps in place stays on it
        for (M, j), whole in zip(group, integral):
            k_ = j[i]
            if k_ < 0 or done[k_]:
                continue
            out_mv[k_] = M @ r if whole else np.sign(mv[k_]) * np.floor(np.abs(mv[k_]) + 0.5)
            done[k_] = True
    sh = np.floor(shift + 0.5)
    flat = [(int(x), int(y)) for x, y in (A + out_mv + sh)]
    new, k = [], 0
    for P in out:
        new.append([flat[k + i] + q[2:] for i, q in enumerate(P)])
        k += len(P)
    new = settle_turns(R, new, group, integral)
    return new, dict(rep, symmetric=[s_[3] for s_ in syms])


def settle_turns(R, N, group, integral):
    """Round 3: whole units can bend a shallow curve the other way (the daggers' necks, 4 units of rise over 60, took
    an inflection from rounding alone). A curve that gains an extreme or an inflection between the Regular and N
    (axis_exact.turns, over every weight between) has its two handles moved by at most a unit each way, the least
    move that clears it, and every image of those handles takes the same move turned (so the symmetry stays exact)."""
    import itertools
    import audit_axis as AA
    import axis_exact as X
    flat_i = []
    for ci, P in enumerate(R):
        for i in range(len(P)):
            flat_i.append((ci, i))
    where = {ci_i: k for k, ci_i in enumerate(flat_i)}
    N = [list(P) for P in N]
    idx = X.cubic_index(R)
    for _ in range(3):
        bad = X.turns(R, R, N, AA.FILLET_SMALL, AA.FILLET_MAX)
        if not bad:
            break
        for kc, _s, _why in bad:
            ci, i0, a, b, j0 = idx[kc]
            best = None
            for da in itertools.product((-1, 0, 1), repeat=4):
                cost = sum(abs(d) for d in da)
                if best is not None and cost >= best[0]:
                    continue
                trial = [list(P) for P in N]
                for (hk, (dx, dy)) in ((a, da[:2]), (b, da[2:])):
                    q = trial[ci][hk]
                    trial[ci][hk] = (q[0] + dx, q[1] + dy) + tuple(q[2:])
                if not [1 for k_, _, _ in X.turns(R, R, trial, AA.FILLET_SMALL, AA.FILLET_MAX) if k_ == kc]:
                    best = (cost, da)
            if best is None or best[0] == 0:
                continue
            da = best[1]
            for hk, d in ((a, np.array(da[:2], float)), (b, np.array(da[2:], float))):
                k0 = where[(ci, hk)]
                for (M, j), whole in zip(group, integral):
                    kk = j[k0]
                    if kk < 0 or not whole:
                        continue
                    cj, ij = flat_i[kk]
                    dd = M @ d
                    q = N[cj][ij]
                    if M is group[0][0] or np.allclose(M, np.eye(2)):
                        N[cj][ij] = (q[0] + int(d[0]), q[1] + int(d[1])) + tuple(q[2:])
                    else:
                        N[cj][ij] = (q[0] + int(round(dd[0])), q[1] + int(round(dd[1]))) + tuple(q[2:])
    return N


def middle_tilde(P, mx, my, v):
    """0.89 (W4): Ɫ ɫ's middle tilde in this master. It is the tilde mark's construction (two cut ends, a wave between;
    tildecomb 322 x 110, ɫ's 311 x 112), so it grows by the marks' law (mark_law: its thickest place (stem / 78) **
    MARK_E, its thinnest the hairline law, the tilde's measured height MARK["tilde"]); its two ends ride the letter's
    node map as a struck stroke's do (overlap.move_stroke), and its middle sits where the map puts the Regular's. It
    went through move_stroke, which reads a stroke's weight across its long straight sides: the wave has none, its
    box height (73 to 116) was read as a stroke over 64 and kept: the tilde stayed the Regular's at every weight."""
    xs = [q[0] for q in P if q[2] is not None]
    ys = [q[1] for q in P if q[2] is not None]
    x0, x1, cy = min(xs), max(xs), (min(ys) + max(ys)) / 2
    W_ = mx(x1) - mx(x0)
    got = mark_law([P], 0, "tilde", v, box=(W_, None))[0][0]
    gx = [q[0] for q in got if q[2] is not None]
    gy = [q[1] for q in got if q[2] is not None]
    dx = round((mx(x0) + mx(x1)) / 2 - (min(gx) + max(gx)) / 2)
    dy = round(my(cy) - (min(gy) + max(gy)) / 2)
    return [(x + dx, y + dy, t, s_) for x, y, t, s_ in got]


def overlap_masters(reg, font, maps, v, reports, notes):
    """0.81: every struck glyph (overlap.py) in this master: the master's own letter, point for point, at the
    Regular's offset, and each stroke moved by overlap.move_stroke on the letter's node map. Writes the default
    layer of `font`; returns the names done."""
    import overlap as OVERLAP
    from ufoLib2.objects import Contour, Point
    if OVERLAP.LAYER not in reg.layers:
        return set()
    layer = reg.layers[OVERLAP.LAYER]
    order = sorted(layer.keys(), key=lambda n: layer[n].lib.get("area.overlap", {}).get("letter") in layer)
    done = set()
    for name in order:
        og = layer[name]
        info = og.lib.get("area.overlap")
        if not info or name not in font:
            continue
        letter, (ox, oy), nl = info["letter"], info["offset"], info["letter_contours"]
        if letter not in font or letter not in maps:
            notes.append(f"{name}: its letter {letter} has no map; left as the engine read it")
            continue
        X, Y = maps[letter]
        rl = [[(q.x, q.y, q.type, q.smooth) for q in c.points] for c in reg[letter].contours] if letter not in layer \
            else [[(q.x, q.y, q.type, q.smooth) for q in c.points] for c in layer[letter].contours]
        bl = [[(q.x, q.y, q.type, q.smooth) for q in c.points] for c in font[letter].contours]
        if len(rl) != nl or [len(P) for P in rl] != [len(c.points) for c in og.contours[:nl]]:
            notes.append(f"{name}: its letter part is not {letter}'s points; left as the engine read it")
            continue
        mx = lambda x: _interp(X, x - ox) + ox if X else x     # noqa: E731
        my = lambda y: _interp(Y, y - oy) + oy if Y else y     # noqa: E731
        strokes = [[(q.x, q.y, q.type, q.smooth) for q in c.points] for c in og.contours[nl:]]
        lt_ = [[(x + ox, y + oy, t, s_) for x, y, t, s_ in P] for P in bl]
        import unicodedata as _ud1                             # 0.89 (W56): a struck sign's or mark's strokes keep
        un_ = next((reg[n_].unicodes for n_ in (name, name.split(".")[0]) if n_ in reg and reg[n_].unicodes), None)
        cat_ = _ud1.category(chr(un_[0]))[:1] if un_ else "L"   # the
        vs_ = v if cat_ in ("L", "N") else dict(v, sub="sign")    # old laws (letter_thin); a letter's bars thin_part
        mover = (lambda P_: middle_tilde(P_, mx, my, v)) if name.endswith("middletilde") else (lambda P_: OVERLAP.move_stroke(P_, mx, my, vs_))
        if name.endswith("middletilde") and v["f"] > 0:       # 0.90 (D2): the tilde's soft corners grown past 20
            mover = (lambda P_, m_=mover: keep_fillets(P_, m_(P_), over=FILLET_GROWN))   # (audit_axis turns at 730 to
            #                                                     751): the Regular's again about the master's corner
        st_, inset_ = OVERLAP.inset_ends(lt_, [mover(P) for P in strokes])   # 0.81: no side on
        if inset_:                                                                                    # the letter's edge
            notes.append(f"{name}: stroke end drawn back off the letter's edge {inset_}")
        new = lt_ + st_
        g = font[name]
        g.clearContours()
        for P in new:
            c = Contour()
            c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            g.contours.append(c)
        g.width = og.width + (font[letter].width - reg[letter].width)
        for a, na in zip(og.anchors, g.anchors):
            na.x, na.y = round(mx(a.x)), round(my(a.y))
        maps[name] = ({k + ox: mx(k + ox) for k in X} if X else {}, {k + oy: my(k + oy) for k in Y} if Y else {})
        reports[name] = {"x": [], "y": [], "necks": [], "overlap": letter}
        done.add(name)
    notes.append(f"overlap: {len(done)} struck glyphs as this master's letter and its strokes")
    return done



def _hair_ratio(reg, font):
    """The master's hairline over the Regular's, read as o's top stroke at its middle."""
    import charset as CS
    out = []
    for f in (reg, font):
        o = CS.glyph_path(f, "o")
        b = CS.bounds(o)
        sp = CS.scan_v(o, (b[0] + b[2]) / 2)
        out.append(sp[-1][1] - sp[-1][0] if sp else 43.0)
    return out[1] / out[0]


def construction_signs(reg, font, v, law, resided=None, reports=None):
    """owner round 8 (0.82): each glyph whose Regular carries a construction (signs.LIB) takes the construction at
    this master's stroke weights. Every point of the Regular's outline (corners, the rounding points soft_ends put
    by a corner, their handles) moves as its nearest corner of the construction moves. Returns notes."""
    import signs as SG
    from ufoLib2.objects import Point
    s = 1 + (SIGN - 1) * v["ft"]
    done = []
    for g in reg:
        info = g.lib.get(SG.LIB)
        if not info or g.name not in font or not g.contours:
            continue
        white = (lambda w0: law.least(w0)) if (law is not None and v["f"] > 0) else None
        # 0.83 (symbols 2): a tapered sign's join is the hairline: it takes the master's own hairline (o's top) over
        # the Regular's; its free ends the plain stroke's law
        sh = _hair_ratio(reg, font) if info.get("build") in SG.TAPERED else None
        C0, Cm = SG.corners(info, 1.0), SG.corners(info, s, white, sh)
        R = glyph_contours(g)
        ons = [q for P in R for q in P if q[2] is not None]
        votes = {}
        for q in ons:                                          # the shift that lays the construction on the outline
            for c in C0:
                k = (round(q[0] - c[0]), round(q[1] - c[1]))
                votes[k] = votes.get(k, 0) + 1
        score = lambda k: (votes[k] + sum(votes.get((k[0] + a, k[1] + b), 0) for a in (-1, 0, 1) for b in (-1, 0, 1)), -abs(k[0]) - abs(k[1]))
        # 0.83 (symbols 2): of the best-voted shifts, the one that lays every point nearest its corner (soft corners
        # put many points 7 from a corner, and a shift of 7 could win the vote: lessequal at 0.83)
        cands = sorted(votes, key=score, reverse=True)[:8]
        dx, dy = min(cands, key=lambda k: max(min(math.hypot(c[0] + k[0] - q[0], c[1] + k[1] - q[1]) for c in C0) for q in ons))
        out, far = [], 0.0
        for P in R:
            Q = []
            for x, y, t_, sm in P:
                k = min(range(len(C0)), key=lambda i: (C0[i][0] + dx - x) ** 2 + (C0[i][1] + dy - y) ** 2)
                far = max(far, math.hypot(C0[k][0] + dx - x, C0[k][1] + dy - y))
                Q.append((round(x + Cm[k][0] - C0[k][0]), round(y + Cm[k][1] - C0[k][1]), t_, sm))
            out.append(Q)
        if far > 14:
            done.append(f"{g.name}: not its construction's points (a point {far:.0f} from every corner), left")
            continue
        if g.width:                                            # sides: the Regular's plus the measured change
            r0, r1 = _zone_edges(R, g.name)
            b0, b1 = _zone_edges(out, g.name)
            dl, dr, held = side_change(g.name, v, r0, r1, b0, b1, g.width)   # 0.87 (W1): never against the axis
            shift = round(r0 + dl - b0)
            out = [[(q[0] + shift,) + tuple(q[1:]) for q in P] for P in out]
            font[g.name].width = held or round(b1 + shift + (g.width - r1) + dr)
        for c, P in zip(font[g.name].contours, out):
            c.points = [Point(x, y, t_, smooth=sm) for x, y, t_, sm in P]
        done.append(f"{g.name} x{s:.3f}")
        if reports is not None and g.name in reports:          # 0.83: the engine's reading is replaced whole, so
            reports[g.name].pop("fallback", None)              # its fallback no longer stands
    return done

def dotlike(cs):
    """0.89 (W78): a mark of two or more dots, each a closed round (no line, 60 to 262 across, width and height within
    20) and no two overlapping: is_dot's dots and the case dieresis below's (its Regular dots 113 x 112, on 9 points,
    and 96 x 112), which is_dot does not read."""
    if len(cs) < 2:
        return False
    boxes = []
    for P in cs:
        xs, ys = [q[0] for q in P], [q[1] for q in P]
        w, h = max(xs) - min(xs), max(ys) - min(ys)
        if not (60 <= w < 262 and abs(w - h) <= 20) or any(q[2] == "line" for q in P):
            return False
        boxes.append((min(xs), min(ys), max(xs), max(ys)))
    return not any(a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
                   for i, a in enumerate(boxes) for b in boxes[i + 1:])


def dots_apart(cs, width, v):
    """0.89 (W78, held by W3): the case dieresis below (Ṳ). is_dot did not read its dots, so the engine took the right
    one for an upright stroke (96 > 160 across at the Bold, 112 high as before) and left the left one as drawn: an oval
    beside a small dot. Each dot now grows about its own centre on i's dot law (DOT, 1 + 0.51 f: the lowercase
    dieresis below's dots 116 > 176 / 94); the white between neighbours is the Regular's times the dots' white law
    (dot_white_ratio, W2: 46 > 33 at the Bold, 49 at the Light), the pair centred where the Regular's white was."""
    s = 1 + (DOT - 1) * v["f"]
    order = sorted(range(len(cs)), key=lambda i: min(q[0] for q in cs[i]))
    box = {i: (min(q[0] for q in cs[i]), max(q[0] for q in cs[i]), min(q[1] for q in cs[i]), max(q[1] for q in cs[i])) for i in order}
    whites = [box[b][0] - box[a][1] for a, b in zip(order, order[1:])]
    k = dot_white_ratio(v)
    widths = [(box[i][1] - box[i][0]) * s for i in order]
    total_r = box[order[-1]][1] - box[order[0]][0]
    total_m = sum(widths) + sum(w_ * k for w_ in whites)
    mid = (box[order[0]][0] + box[order[-1]][1]) / 2
    x = mid - total_m / 2
    out = {}
    for n, i in enumerate(order):
        cx, cy = (box[i][0] + box[i][1]) / 2, (box[i][2] + box[i][3]) / 2
        ncx = x + widths[n] / 2
        out[i] = [(round(ncx + (q[0] - cx) * s), round(cy + (q[1] - cy) * s)) + tuple(q[2:]) for q in cs[i]]
        x += widths[n] + (whites[n] * k if n < len(whites) else 0)
    new = [out[i] for i in range(len(cs))]
    xs, ys = [q[0] for P in cs for q in P], [q[1] for P in cs for q in P]
    nxs, nys = [q[0] for P in new for q in P], [q[1] for P in new for q in P]
    rep = {"x": [], "y": [], "necks": [], "where": {}, "X": {min(xs): min(nxs), max(xs): max(nxs)},
           "Y": {min(ys): min(nys), max(ys): max(nys)},
           "dots": f"x {s:.3f} about each centre, whites {whites} x {k:.3f}, span {total_r} > {round(total_m)}"}
    return new, width, rep


def dot_white_ratio(v):
    """The white between a dot and the stroke it stands by, this master over the Regular (DOT_WHITE: W2's law)."""
    f = v["f"]
    return 1 + (DOT_WHITE["bold"] - 1) * f if f >= 0 else 1 + (DOT_WHITE["light"] - 1) * f / vector(LIGHT_STEM)["f"]


def dots_below(g, ng, v):
    """0.89 (W3, census item 29): a mark of dots under its letter (the dot below, the dieresis below). Placed by its
    anchor, carried by its outline's map, it kept its top (the white to the letter) and grew down: Ạ's bottom -215 >
    -259 at the Bold, and with the dot at i's law (176) it would reach -275, past the font's deepest ink (-263). Its
    white to the baseline is the Regular's times the dot's white law (DOT_WHITE, W2: the ! ? references' white over
    their dot, 0.718 at the heaviest, 1.061 at 300; the references' dot below: Crimson Pro 95 > 55, x0.58, Noto Serif
    JP 93 > 82, x0.88, mean 0.73): the anchor _bottom moves so the dot's top lands there (99 > 71 at the Bold, its
    bottom -247; 105 at the Light)."""
    cs = glyph_contours(g)
    if not cs or not (all(is_dot(P) for P in cs) or dotlike(cs)) or max(q[1] for P in cs for q in P) >= 0:
        return
    a = next((x for x in g.anchors if x.name == "_bottom"), None)
    na = next((x for x in ng.anchors if x.name == "_bottom"), None)
    if a is None or na is None:
        return
    top_r = max(q[1] for P in cs for q in P)
    top_m = max(q.y for c in ng.contours for q in c.points)
    gap_r = -top_r
    na.y = round(a.y + (top_m - top_r) + (gap_r * dot_white_ratio(v) - gap_r))


def marks_on_ink(reg, font, ink_moved=None):
    """0.89 (W3, census item 22): a letter's top and bottom anchors stand off its ink's middle by the Regular's
    amount in every master (charset.MARK_X: the references' offsets, read on the Regular). They were carried by the
    letter's node map, which does not follow the middle of the ink as a letter widens unevenly: at the Bold ŵ ẅ ẘ
    stood 38 right of the Regular's offset, Ŷ Ÿ 30, ǣ Ǣ 41 / 43, Ḍ Ḷ Ṛ 27 to 31 (rule: 254 of 445 symmetric marks
    more than 3 off). Each anchor moves onto the master's ink middle plus the Regular's offset; every mark set on it
    in a composite (and the marks stacked over that one) moves with it, less what a later rule already moved it
    (items 13, 14: ink_moved)."""
    ink_moved = ink_moved or {}

    def cx(f_, n):
        b = f_[n].getBounds(f_)
        return None if b is None else (b.xMin + b.xMax) / 2
    delta = {}
    for g in reg:
        if not g.contours or g.components or is_mark(g) or g.name not in font:
            continue
        for a in g.anchors:
            if a.name not in ("top", "bottom"):
                continue
            na = next((x for x in font[g.name].anchors if x.name == a.name), None)
            c0, c1 = cx(reg, g.name), cx(font, g.name)
            if na is None or c0 is None or c1 is None:
                continue
            d = round(c1 + (a.x - c0) - na.x)
            if d:
                na.x += d
                delta[(g.name, a.name)] = d

    def root(n):
        while n in reg and not reg[n].contours and reg[n].components:
            n = reg[n].components[0].baseGlyph
        return n
    n_comp = 0
    for g in reg:
        if not g.components or g.contours or g.name not in font:
            continue
        ng = font[g.name]
        moved = False
        for k, (c, nc) in enumerate(zip(g.components, ng.components)):
            if k == 0 or c.baseGlyph not in reg or not is_mark(reg[c.baseGlyph]):
                continue
            names = {x.name for x in reg[c.baseGlyph].anchors}
            side = "top" if "_top" in names else "bottom" if "_bottom" in names else None
            if side is None:
                continue
            base = next((g.components[j].baseGlyph for j in range(k - 1, -1, -1)
                         if g.components[j].baseGlyph in reg and not is_mark(reg[g.components[j].baseGlyph])), None)
            if base is None:
                continue
            r = root(base)
            d = delta.get((r, side), 0) - (ink_moved.get(g.name, 0) if base == g.components[0].baseGlyph else 0)
            if d:
                t = tuple(nc.transformation)
                nc.transformation = type(nc.transformation)(*t[:4], t[4] + d, t[5])
                moved = True
        r0 = root(g.components[0].baseGlyph)
        for na in ng.anchors:
            if (r0, na.name) in delta:
                na.x += delta[(r0, na.name)]
        n_comp += moved
    # a symmetric mark set on its letter not by that letter's anchor (no anchor pair: a digraph's second letter, an
    # alternate with no anchors, a mark whose drawing is not the anchor's) is read directly: the first symmetric mark
    # on each side of each spacing part stands off that part's ink middle by the Regular's amount, and the marks
    # stacked over it move with it. A mark stacked on an asymmetric one keeps its place on that mark.
    import charset as _CH
    sym = set()
    for r_ in _CH.SYMMETRIC_MARKS:
        b_ = r_.replace("comb", "")
        sym |= {r_, r_ + ".case", b_, b_ + ".case", r_.replace("comb", "belowcomb"), r_.replace("comb", "belowcomb") + ".case"}
    sym |= {"dotbelow", "dotbelowcomb", "dotbelowcomb.case"}

    def mid(f_, comp):
        return None if cx(f_, comp.baseGlyph) is None else cx(f_, comp.baseGlyph) + comp.transformation[4]
    direct = []
    for g in reg:
        if not g.components or g.contours or g.name not in font:
            continue
        ng = font[g.name]
        cs, ncs = list(g.components), list(ng.components)
        seen = set()
        for k, c in enumerate(cs):
            if k == 0 or c.baseGlyph not in reg or not is_mark(reg[c.baseGlyph]):
                continue
            names = {x.name for x in reg[c.baseGlyph].anchors}
            side = "top" if "_top" in names else "bottom" if "_bottom" in names else None
            js = [j for j in range(k) if cs[j].baseGlyph in reg and not is_mark(reg[cs[j].baseGlyph])]
            if side is None or not js or (js[-1], side) in seen:
                continue
            seen.add((js[-1], side))
            if c.baseGlyph not in sym:
                continue
            b_r, b_m = mid(reg, cs[js[-1]]), mid(font, ncs[js[-1]])
            m_r, m_m = mid(reg, c), mid(font, ncs[k])
            if None in (b_r, b_m, m_r, m_m):
                continue
            e = round((m_m - b_m) - (m_r - b_r))
            if abs(e) <= 1:
                continue
            for kk in range(k, len(cs)):                        # it and the marks after it on the same side
                if kk > k and any(j > k for j in range(k + 1, kk + 1) if not is_mark(reg[cs[j].baseGlyph])):
                    break
                nm = {x.name for x in reg[cs[kk].baseGlyph].anchors} if cs[kk].baseGlyph in reg else set()
                if ("_" + side) not in nm:
                    continue
                t = tuple(ncs[kk].transformation)
                ncs[kk].transformation = type(ncs[kk].transformation)(*t[:4], t[4] - e, t[5])
            direct.append(f"{g.name} {c.baseGlyph} {-e:+d}")
    return (f"marks on their letter's ink: {len(delta)} anchors moved ({sum(abs(d) for d in delta.values())} units in "
            f"all, largest {max((abs(d) for d in delta.values()), default=0)}), {n_comp} composites follow; read "
            f"directly: {len(direct)} ({', '.join(direct)})")


# 0.90 (D): the Regular's 0.90 constructions run again in each master, at the master's own ladder (each step by its law
# here: stems by f, thins by their class's growth, the branch neck by NECK), so the joins are solved per master rather than
# carried by the knot maps from the Regular's: 5's branch and heel (figs.five_join, the figures' neck), 8's waist edges
# (figs.eight_through), 9's join (figs.nine_join at the master's capital hairline; the 6 is the 9 turned, as in the
# Regular), K's and k's arm and leg (throughs.K_k at the master's capital thin diagonal, thin and thick diagonals), f's
# bar (throughs.f_bar), B's and 3's waists (throughs.waists). A glyph whose point structure a rule would change keeps the
# engine's outline and is logged.
def master_ladder(v):
    """The ladder's steps in this master (a letter's laws): {name: units}."""
    vv = dict(v, sub="loop", fig=False, fence=False, mark=False, hooked=False, stemlike=None, thin_level=False, arch=False,
              punct=False)
    return dict(STEM=v["stem"], CAP_STEM=cap_stem(v), THICK_DIAG=diag_target(LD.THICK_DIAG, vv),
                HAIR=y_target(LD.HAIR, False, vv), CAP_HAIR=y_target(LD.CAP_HAIR, False, vv),
                THIN_DIAG=diag_target(LD.THIN_DIAG, vv), CAP_THIN_DIAG=diag_target(LD.CAP_HAIR, vv),
                TIP=LD.TIP * tip_of(vv), NECK=LD.NECK * v["neck"])


EIGHT_ROUNDS, EIGHT_TOL = 3, 1.5     # 0.92 (H-B): the 8's spine set and its waist solved again at most 3 times, to 1.5 units
NINE_GRAY = 3.5                      # 0.92 (H-B2): % over the figures' median gray the 9 (and the 6) may read at most
NINE_LEAST = 0.6                     # the spine is lowered for gray no further than this share of its target
SMALL_FOLLOW = ("two", "six", "eight", "nine")   # 0.92 (H-B2): figures whose small forms follow these rules' moves


def fraction_bars_master(font, thin_diag):
    """0.92 (H-B): the fraction slash family (the fraction slash, % and ‰'s bars, every ready-made fraction's bar) the
    master's thin diagonal across itself, as charset.FRACTION_BAR is the Regular's (ladder THIN_DIAG): each level cut
    keeps its middle, its level width the across over the bar's own slope. The engine carried it by the sign law
    (89 across at the Bold, 0.60 of the stem; the thin diagonal is 61). Returns a log line."""
    import charset as CS
    names = ["fraction", "percent", "perthousand"] + [g.name for g in font if g.components and len(g.contours) == 1
                                                      and any(c.baseGlyph.endswith("inferior") for c in g.components)]
    done = []
    for name in names:
        if name not in font:
            continue
        for c in font[name].contours:
            cut = CS._level_cut(c)
            if not cut:
                continue
            lo, hi = cut
            run = ((hi[0] + hi[1]) - (lo[0] + lo[1])) / 2 / max(hi[2] - lo[2], 1)
            wh = round(thin_diag * math.hypot(1, run))
            if max(abs(lo[1] - lo[0] - wh), abs(hi[1] - hi[0] - wh)) < 0.75:
                continue
            for p in c.points:                                 # each point with its nearest corner (a rounded
                l, r, _ = lo if abs(p.y - lo[2]) < abs(p.y - hi[2]) else hi   # corner's points ride with it)
                left = round((l + r) / 2 - wh / 2)
                p.x = round(p.x + (left - l if abs(p.x - l) <= abs(p.x - r) else left + wh - r))
            done.append(f"{name} {lo[1] - lo[0]:.1f} > {wh}")
    return f"{len(done)} at {thin_diag:.1f} across ({', '.join(done)})"


def master_constructions(reg, font, v):
    """Returns ([log lines], [names changed])."""
    import figs as FIGS
    import parts as PARTS
    import throughs as TH
    from ufoLib2.objects import Point
    L = master_ladder(v)
    log, changed = [f"ladder {', '.join(f'{k} {x:.1f}' for k, x in L.items())}"], []
    saved = {(LD, k): getattr(LD, k) for k in ("STEM", "CAP_STEM", "THICK_DIAG", "HAIR", "CAP_HAIR", "THIN_DIAG", "TIP", "NECK")}
    saved[(PARTS, "NECK_BRANCH")] = PARTS.NECK_BRANCH
    saved[(TH, "K_STEPS")] = TH.K_STEPS

    def sig(name):
        return [[(p.type, p.smooth) for p in c.points] for c in font[name].contours] if name in font else None

    def keep(names, run):
        before = {n: (sig(n), [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in font[n].contours]) for n in names if n in font}
        try:
            out = run()
        except Exception as e:                                 # noqa: BLE001  a rule that cannot read the master
            out = f"failed ({type(e).__name__}: {e})"
        for n, (s0, pts) in before.items():
            if [[t for t, _sm in P] for P in sig(n)] != [[t for t, _sm in P] for P in s0]:
                for c, P in zip(font[n].contours, pts):
                    c.points = [Point(x, y, t, smooth=sm) for x, y, t, sm in P]
                out = f"{out}; {n} kept the engine's (its points would change)"
            elif sig(n) != s0 or [[(p.x, p.y) for p in c.points] for c in font[n].contours] != [[q[:2] for q in P] for P in pts]:
                changed.append(n)
        return out if isinstance(out, str) else "; ".join(map(str, out))
    try:
        for k in ("STEM", "CAP_STEM", "THICK_DIAG", "HAIR", "CAP_HAIR", "THIN_DIAG", "TIP", "NECK"):
            setattr(LD, k, L[k])
        PARTS.NECK_BRANCH = L["NECK"]
        TH.K_STEPS = {"K": (L["CAP_THIN_DIAG"], None), "k": (L["THIN_DIAG"], L["THICK_DIAG"])}
        engine = {n: glyph_contours(font[n]) for n in SMALL_FOLLOW if n in font}   # the figures before these rules
        # 0.92 (H-B): the 5's upright the master's CAP_HAIR across before its join is solved (figs.five_upright)
        log.append("5: " + keep(["five"], lambda: [FIGS.five_upright(font), FIGS.five_join(font)]))
        FIGS.EIGHT_PAD[0] = True

        def eight_at(P8, tgt):
            for c_, P in zip(font["eight"].contours, P8):
                c_.points = [Point(x, y, t, smooth=sm) for x, y, t, sm in P]
            out = []
            for _ in range(EIGHT_ROUNDS):
                out += [FIGS.eight_spine(font, tgt), FIGS.eight_through(font)]
                if abs(FIGS.eight_spine_read(font["eight"])[0] - tgt) <= EIGHT_TOL:
                    break
            return out

        def eight():
            # 0.92 (H-B): the 8's spine at the Regular's share of the capital stem (figs.eight_spine), then the waist
            # edges solved from its corners; again while the solve leaves it more than EIGHT_TOL off. 0.92 (H-B2): the
            # crossing strokes (a counter's corner to the outer contour, figs.eight_cross) kept at the Regular's over its
            # figure hairline, x the master's (the Light's spine 113 > 57 left them 19 where the Regular's are 40.5:
            # a thin fault at 300): the spine's move is bisected back towards the engine's until they are
            P8 = glyph_contours(font["eight"])
            now = FIGS.eight_spine_read(font["eight"])[0]
            tgt = FIGS.eight_spine_read(reg["eight"])[0] / CAP_STEM * L["CAP_STEM"]
            floor = FIGS.eight_cross(reg["eight"]) / CAP_HAIR * L["CAP_HAIR"]
            out = eight_at(P8, tgt)
            note = f"crossing {FIGS.eight_cross(font['eight']):.1f} (floor {floor:.1f})"
            if FIGS.eight_cross(font["eight"]) < floor:
                lo, hi = 0.0, 1.0                              # the share of the move made
                for _ in range(7):
                    mid = (lo + hi) / 2
                    eight_at(P8, now + mid * (tgt - now))
                    if FIGS.eight_cross(font["eight"]) >= floor:
                        lo = mid
                    else:
                        hi = mid
                out = eight_at(P8, now + lo * (tgt - now))
                note = (f"crossing {FIGS.eight_cross(font['eight']):.1f} (floor {floor:.1f}): {lo:.2f} of the spine's "
                        f"move made")
            return out + [f"spine {FIGS.eight_spine_read(font['eight'])[0]:.1f} (target {tgt:.1f})", note]
        try:
            log.append("8: " + keep(["eight"], eight))
        finally:
            FIGS.EIGHT_PAD[0] = False

        def turn_six(nine_name, six_name):
            """The 6 is the 9 turned when it is so in the Regular: the 9's two contours turned onto the 6."""
            rs, rn = reg[six_name], reg[nine_name]
            sx = rs.width + 1
            if six_name in font and rs.width == rn.width and [[(sx - p.x, 712 - p.y) for p in c_.points] for c_ in rn.contours] == \
                    [[(p.x, p.y) for p in c_.points] for c_ in rs.contours]:
                w6 = font[six_name].width + 1
                shift = (font[nine_name].width + 1) - w6
                for c6, c9 in zip(font[six_name].contours, font[nine_name].contours):
                    c6.points = [Point(round(w6 + shift - p.x) - shift, round(712 - p.y), p.type, smooth=p.smooth)
                                 for p in c9.points]
                return f"{six_name[:3]} the 9 turned"
            return f"{six_name}: not the 9 turned in the Regular; left"

        def nine_at(cs, tgt):
            g = font["nine"]
            P0, P1, sl = FIGS.nine_spine(cs[0], cs[1], tgt)
            counter = [(x, y, t, False if t == "line" else sm) for x, y, t, sm in P1]   # the side's foot a corner again
            o, c, jl = FIGS.nine_join(P0, counter, hair=L["CAP_HAIR"])
            jl = [sl] + list(jl)
            if any(m.startswith("nine_join: the") and "held" not in m for m in jl):
                return None, "; ".join(jl)
            c = [(x, y, t, sm0) for (x, y, t, _s), (_x, _y, _t, sm0) in zip(c, cs[1])]
            for cc, P in zip(g.contours, (o, c)):
                cc.points = [Point(round(x), round(y), t, smooth=sm) for x, y, t, sm in P]
            return FIGS.figure_grays(font)["nine"], "; ".join(jl)

        def nine():
            # 0.92 (H-B): the spine at the Regular's share of the capital stem (figs.nine_spine, through the counter:
            # NINE_OUTER), then the join. 0.92 (H-B2): lowered (bisected) while the 9 reads more than NINE_GRAY over
            # the figures' median gray (the Bold at 1.11 of the stem through the counter read +12 %)
            cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in font["nine"].contours]
            rcs = [[(p.x, p.y, p.type, p.smooth) for p in c_.points] for c_ in reg["nine"].contours]
            tgt = FIGS.nine_spine_read(*rcs) / CAP_STEM * L["CAP_STEM"]
            gr, jl = nine_at(cs, tgt)
            if gr is None:
                return jl
            note = f"gray {gr:+.1f} %"
            if gr > NINE_GRAY:
                lo, hi = NINE_LEAST * tgt, tgt
                for _ in range(8):
                    mid = (lo + hi) / 2
                    gm, _jl = nine_at(cs, mid)
                    if gm is not None and gm <= NINE_GRAY:
                        lo = mid
                    else:
                        hi = mid
                gr, jl = nine_at(cs, lo)
                note = f"gray {gr:+.1f} %: spine lowered from {tgt:.1f} to {lo:.1f} ({lo / L['CAP_STEM']:.2f} of the stem)"
            return "; ".join([jl, note, turn_six("nine", "six")])
        if "nine" in font:
            log.append("9: " + keep(["nine", "six"], nine))

        # 0.92 (H-B2): the 2's diagonal as the engine carries the Regular's THICK_DIAG into this master, set by gray
        # (figs.two_by_gray) only where that reads out of the band: raised (the Light: -3.6 %) or lowered. Started
        # from the master's own THICK_DIAG instead, the Bold's foot slid 46 units to reach what it could of 133
        def two():
            now = FIGS.two_read(FIGS._pts(font["two"])[0])
            return FIGS.two_by_gray(font, now[-1], FIGS.TWO_MOST * L["CAP_STEM"], L["CAP_HAIR"] + FIGS.TWO_FLOOR)
        if "two" in font:
            log.append("2: " + keep(["two"], two))

        # 0.92 (H-B2): the small 2 6 8 9 (superior, inferior) follow what these rules did to their figure as they follow
        # the engine's moves (kin_parts): each point moved by its figure's point's move from the engine's to the
        # rules' outline, x SUP_SCALE x small_gain (SMALL_E). They had the engine's moves only (the Light small 9's
        # spine 75 where its figure's is 68; the Bold small 8's 24 where its figure's is 138)
        def small_follow(base):
            key = (base, v["stem"], "small")
            held = _KIN.get(key)
            # matched in the Regular (the small glyph to its figure, as kin_parts matches them), moved by the rules'
            # move: the Regular's figure plus (rules' outline - engine's) stands for the master's figure
            rP = glyph_contours(reg[base])
            moved = [[(q[0] + b_[0] - a_[0], q[1] + b_[1] - a_[1], q[2], q[3]) for q, a_, b_ in zip(P, A, B_)]
                     for P, A, B_ in zip(rP, engine[base], glyph_contours(font[base]))]
            _KIN[key] = (rP, moved)
            out = []
            try:
                for sx in ("superior", "inferior"):
                    nm = base + sx
                    if nm not in font or nm not in reg:
                        continue
                    new, rep = kin_parts(reg, reg[nm], None, {}, v)
                    if new is None:
                        out.append(f"{nm}: not matched; left")
                        continue
                    for c_, P, R_ in zip(font[nm].contours, new, reg[nm].contours):
                        c_.points = [Point(p.x + x - r.x, p.y + y - r.y, p.type, smooth=p.smooth)
                                     for p, (x, y, _t, _sm), r in zip(c_.points, P, R_.points)]
                    out.append(nm)
            finally:
                if held is None:
                    _KIN.pop(key, None)
                else:
                    _KIN[key] = held
            return ", ".join(out)
        for base in SMALL_FOLLOW:
            if base in engine and glyph_contours(font[base]) != engine[base]:
                log.append(f"small {base}: " + keep([base + "superior", base + "inferior"], lambda base=base: small_follow(base)))
        log.append("fraction bars: " + fraction_bars_master(font, L["THIN_DIAG"]))
        log.append("K k: " + keep(["K", "k"], lambda: TH.K_k(font)))
        log.append("f: " + keep(["f"], lambda: TH.f_bar(font)))
        log.append("waists: " + keep(["B", "three"], lambda: TH.waists(font)))
    finally:
        for (mod, k), x in saved.items():
            setattr(mod, k, x)
    return log, sorted(set(changed))


def _fault_keys(faults):
    """curvecheck faults by place and kind (the node or curve, and what): {('node 67', 'curvature'), ...}."""
    import re
    out = set()
    for f_ in faults:
        m_ = re.search(r"(node \d+|curve \d+-\d+)\S*\s*(?:\([^)]*\))?:?\s*([a-z]+(?: [a-z]+)?)", f_)
        out.add((m_.group(1), m_.group(2)) if m_ else (f_,))
    return out


def bold_font(reg, stem=STEM, **over):
    """0.92 (H-A2): the master is built from the Regular's j as it was before ends T8 gave it f's hook (ends.J_BEFORE;
    only (0) to (6) of its terminal differ, and T8 in the master rebuilds those): the masters' g.ss02 takes its 0.80
    tail and ball from that j (owner round 8, held). The Regular's j is put back after."""
    import ends as _E8
    j_ = reg["j"] if "j" in reg else None
    before = j_.lib.get(_E8.J_BEFORE) if j_ is not None else None
    if not before or [len(C) for C in before] != [len(c.points) for c in j_.contours]:
        return _bold_font(reg, stem, **over)
    now = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in j_.contours]
    for c, C in zip(j_.contours, before):
        for p, q in zip(c.points, C):
            p.x, p.y = q[0], q[1]
    try:
        return _bold_font(reg, stem, **over)
    finally:
        for c, C in zip(j_.contours, now):
            for p, q in zip(c.points, C):
                p.x, p.y = q[0], q[1]


def _bold_font(reg, stem=STEM, **over):
    """The Bold master: every outline by rule, every anchor carried by its glyph's own node map, every component
    moved by what its two anchors moved. Returns (font, {glyph: report}, [notes])."""
    import copy
    from ufoLib2.objects import Point
    v = vector(stem, **over)
    font = copy.deepcopy(reg)
    reports, notes, maps = {}, [], {}
    import arms as ARMS
    import white as WHITE
    signs = [g.name for g in reg if ARMS.is_sign(g)]          # 0.81 round 3: signs of arms, after the letters
    open_tail_knots(reg)                                       # 0.84: c's and e's lower stroke as the Regular now has it
    law = None
    for g in [g for g in reg if g.name not in signs] + [reg[n] for n in signs]:
        if not g.contours:
            continue
        out, w, rep = glyph_bold(g, v)
        if g.name in CROSS_ENDS and g.name not in signs and v["f"] > 0:   # owner round 8: x X, the four ends alike
            out, w, rep, ce_ = cross_ends(g, v, out, w, rep)
            notes.append(f"{g.name}: crossing ends {ce_}")
        out, rep = kin_parts(reg, g, out, rep, v)              # 0.81: a comma wherever it recurs
        if g.name in signs:                                    # each arm its centreline and width profile times f
            if law is None:
                law = WHITE.Law(reg, font)
                notes.append(repr(law))
            R_ = glyph_contours(g)
            reach_ = ARMS.reach_of(g.name, v)                 # 0.81: a star's arms reach as the references' do,
            import axis_exact as _X                            # as far as no curve gains a turn the Regular's
            eng_ = out                                         # reach would not give it (halved back towards 1)

            # 0.89 (W4): a white between arms is held by the counters' law only where it is a counter: narrower than
            # twice the letters' least (white.Law.narrow), or between a star's arms (arms.REACH: the asterisk's
            # petals, 66 apart, meet at one junction). A wider white is the sign's layout (the daggers' 116 between
            # ball and crossing): it keeps no less than the letters' least white (law.floor), so the arms take the
            # sign law (the daggers' f 1.26 > 1.569 at the Bold, their white 116 > 84 against a floor of 31)
            def _white(w0, name_=g.name):
                return law.least(w0) if law.narrow(w0) or name_ in ARMS.REACH else min(w0, law.floor)

            def _arms(rc_):
                f0 = ARMS.capped(R_, sign_ratio(v), _white, reach=rc_)
                mp_ = ARMS.master(R_, f0, engine=eng_, reach=rc_)
                o_ = [[(x, y) + q[2:] for (x, y), q in zip(M_, P_)] for M_, P_ in zip(mp_, R_)]
                o_, _r = symmetric(g, o_, {})
                return f0, mp_, len(_X.turns(R_, R_, o_))
            if v["f"] > 0 and g.name in ARMS.INK_GAIN and "n" in reg and "n" in font:
                # 0.81 (close): the least reach (from the references' mean, up to their longest) at which the sign's
                # ink gains the references' least share of n's gain (arms.INK_GAIN); solved by halving
                def _ink(cs_):
                    return float(WHITE.raster(cs_)[0].sum())
                n_gain = _ink(glyph_contours(font["n"])) / _ink(glyph_contours(reg["n"]))

                def _gain(rc_):
                    f0, mp_, _t = _arms(rc_)
                    o_ = [[(x, y) + q[2:] for (x, y), q in zip(M_, P_)] for M_, P_ in zip(mp_, R_)]
                    return _ink(o_) / _ink(R_) / n_gain
                lo_, hi_ = reach_, ARMS.REACH_MAX
                if _gain(lo_) < ARMS.INK_GAIN[g.name]:
                    for _ in range(12):
                        mid_ = (lo_ + hi_) / 2
                        if _gain(mid_) >= ARMS.INK_GAIN[g.name]:
                            hi_ = mid_
                        else:
                            lo_ = mid_
                    reach_ = round(hi_, 4)
            f_, mapped, t_ = _arms(reach_)
            if reach_ != 1.0:
                base_t = _arms(1.0)[2]
                for _ in range(6):
                    if t_ <= base_t:
                        break
                    reach_ = 1 + (reach_ - 1) / 2
                    f_, mapped, t_ = _arms(reach_)
                if t_ > base_t:                                # no reach holds the curves: the Regular's length
                    reach_ = 1.0
                    f_, mapped, t_ = _arms(reach_)
            out = [[(x, y) + q[2:] for (x, y), q in zip(M_, P_)] for M_, P_ in zip(mapped, R_)]
            rep = {"x": [], "y": [], "necks": [], "where": {}, "arms": f"f {f_:.3f} (law {sign_ratio(v):.3f})",
                   "X": {min(q[0] for P_ in R_ for q in P_): min(q[0] for P_ in out for q in P_),
                         max(q[0] for P_ in R_ for q in P_): max(q[0] for P_ in out for q in P_)}, "Y": {}}
            notes.append(f"{g.name}: arms at f {f_:.3f} (the sign law {sign_ratio(v):.3f}), reach {reach_:.3f}")
        out, rep = symmetric(g, out, rep)                      # 0.81: a symmetric sign stays symmetric
        if g.unicodes and _ud_cat(g.unicodes[0]) == "P":         # 0.87 (W2): the white between a dot and its stroke
            out, dw_ = dot_white(glyph_contours(g), out, v)
            if dw_:
                notes.append(f"{g.name}: the stroke's end {dw_:+d} (the white over the dot by its law)")
        if g.width:                                            # side bearings: the Regular's plus the measured change
            rc = glyph_contours(g)
            r0, r1 = _zone_edges(rc, g.name)
            b0, b1 = _zone_edges(out, g.name)
            dl, dr, held = side_change(g.name, v, r0, r1, b0, b1, g.width)   # 0.87 (W1): never against the axis
            shift = round(r0 + dl - b0)
            out = [[(x + shift, y, t, s_) for x, y, t, s_ in P] for P in out]
            w = held or round(b1 + shift + (g.width - r1) + dr)
            for key in ("X",):
                if rep.get(key):
                    rep[key] = {k: x + shift for k, x in rep[key].items()}
            if rep.get("where"):
                rep["where"] = {q: (x + shift, y) for q, (x, y) in rep["where"].items()}
        ng = font[g.name]
        for c, P in zip(ng.contours, out):
            c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
        ng.width = w if not g.components else g.width
        reports[g.name] = rep
        maps[g.name] = (rep.get("X") or {}, rep.get("Y") or {})
        for a, na in zip(g.anchors, ng.anchors):
            if maps[g.name][0]:
                na.x, na.y = round(_interp(maps[g.name][0], a.x)), round(_interp(maps[g.name][1], a.y))
        dots_below(g, ng, v)                                   # 0.89 (W3): the dot below's white to its letter

    struck = overlap_masters(reg, font, maps, v, reports, notes)   # 0.81: letter and strokes, overlapping
    notes.append(struck_whites(reg, font, struck))             # 0.90 (D2): a white a stroke closes off, kept
    # 0.81 (last round): the hook above as a curl and a stem, overlapping (overlap.curl_master: the eye and the slot
    # are whites under the law; the capital form's slot closed at 552 and the outline crossed itself)
    import overlap as _OV
    curled = []
    for name in _OV.curl_names(reg):
        if name not in font:
            continue
        if law is None:
            law = WHITE.Law(reg, font)
        X_, Y_ = maps.get(name, ({}, {}))
        R_, N_ = glyph_contours(reg[name])[0], glyph_contours(font[name])[0]
        if len(R_) != len(N_):
            notes.append(f"{name}: not the Regular's points; left as the engine read it")
            continue
        parts_, log_ = _OV.curl_master(R_, N_, (lambda x, X_=X_: _interp(X_, x)) if X_ else (lambda x: x),
                                       (lambda y, Y_=Y_: _interp(Y_, y)) if Y_ else (lambda y: y), v, law.least)
        from ufoLib2.objects import Contour as _Contour
        g_ = font[name]
        g_.clearContours()
        for P in parts_:
            c = _Contour()
            c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            g_.contours.append(c)
        struck.add(name)
        # owner round 8 (0.82, item 18): the curl's curves meet at one curvature in this master too (the stem is lines)
        import symbols as _SYM0
        ev_ = _SYM0.even_curves(font, name)
        curled.append(f"{name} {log_}; {ev_}")
    notes.append(f"curls on stems: {len(curled)} ({'; '.join(curled)})")

    def anchors(font_, name):
        g = font_[name]
        return {a.name: (a.x, a.y) for a in g.anchors}
    order = [g.name for g in reg if g.components]
    done = set(g.name for g in reg if g.contours and not g.components)
    for _ in range(4):                                         # composites of composites: until all are placed
        for name in order:
            g, ng = reg[name], font[name]
            if name in done or any(c.baseGlyph not in done and reg[c.baseGlyph].components for c in g.components):
                continue
            placed, adv_r, adv_b = [], 0, 0                    # [(glyph, regular offset, bold offset)]
            n_parts, spaced_mark = 0, None                      # 0.87 (W1): spacing parts so far; a lone mark's advance
            for c, nc in zip(g.components, ng.components):
                t = c.transformation
                ox, oy = t[4], t[5]
                m = c.baseGlyph
                nox = noy = None
                if tuple(t)[:4] == (1, 0, 0, 1):
                    mine = anchors(reg, m) or anchors(reg, m + "comb") if (m + "comb") in reg else anchors(reg, m)
                    mine_b = anchors(font, m) if anchors(reg, m) else (anchors(font, m + "comb") if (m + "comb") in reg else {})
                    for pg, pro, pbo in reversed(placed):      # the mark's anchor on an earlier component's anchor
                        pa, pb = anchors(reg, pg), anchors(font, pg)
                        for an, (ax, ay) in pa.items():
                            if "_" + an in mine and abs(pro[0] + ax - mine["_" + an][0] - ox) <= 1.5 and abs(pro[1] + ay - mine["_" + an][1] - oy) <= 1.5 \
                                    and "_" + an in mine_b and an in pb:
                                nox = pbo[0] + pb[an][0] - mine_b["_" + an][0]
                                noy = pbo[1] + pb[an][1] - mine_b["_" + an][1]
                                break
                        if nox is not None:
                            break
                    if nox is None and placed and abs(ox - adv_r) <= 40 and abs(oy) <= 40 and not is_mark(reg[m]):
                        nox, noy = adv_b + round((ox - adv_r) * v["bearing"]), oy   # set after the one before it (a digraph)
                    if nox is None and not placed and g.width and not g.contours and len(g.components) == 1 \
                            and not reg[m].width and is_mark(reg[m]):
                        # 0.87 (W1): a spacing form that is one mark alone (cedilla.case, ogonek.case) is spaced as a
                        # drawn glyph: the Regular's sides plus the change (side_change), the mark placed to stand by
                        # them. Its advance was the Regular's times v["bearing"] (the rule for a remainder after a
                        # spacing part), with no spacing part before it: cedilla.case 229 / 213 / 170 while its ink
                        # grew 195 / 225 / 333 and stood 51 out of its box at the Bold
                        rb, mb_ = reg[m].getBounds(reg), font[m].getBounds(font)
                        if rb and mb_:
                            r0_, r1_ = ox + rb.xMin, ox + rb.xMax
                            dl_, dr_, held_ = side_change(name, v, r0_, r1_, mb_.xMin, mb_.xMax, g.width)
                            nox, noy = round(r0_ + dl_ - mb_.xMin), oy
                            spaced_mark = held_ or round(nox + mb_.xMax + (g.width - r1_) + dr_)
                    if nox is None and not placed:
                        nox, noy = ox, oy                      # the base
                        if ox or oy:
                            notes.append(f"{name}: first component {m} at {ox},{oy} kept")
                    if nox is None and placed and is_mark(reg[m]) and is_mark(reg[placed[-1][0]]):
                        # round 3: a mark stacked beside another mark with no anchor between them (Vietnamese
                        # grave or hook beside a circumflex) keeps its place relative to that mark: the two inks'
                        # centres stand as in the Regular. (It followed the base's node map, and in the Bold the
                        # circumflex rode a's anchor 58 right while the grave stayed: 62 apart, into each other.)
                        pm, pro, pbo = placed[-1]

                        def _c(f_, n_):
                            bb = f_[n_].getBounds(f_)
                            return ((bb.xMin + bb.xMax) / 2, (bb.yMin + bb.yMax) / 2) if bb else (0, 0)
                        dpx, dpy = (_c(font, pm)[k] - _c(reg, pm)[k] for k in (0, 1))
                        dmx, dmy = (_c(font, m)[k] - _c(reg, m)[k] for k in (0, 1))
                        nox = round(pbo[0] + (ox - pro[0]) + dpx - dmx)
                        noy = round(pbo[1] + (oy - pro[1]) + dpy - dmy)
                        notes.append(f"{name}: {m} kept beside {pm} as in the Regular ({ox},{oy} > {nox},{noy})")
                    if nox is None:                            # no anchor says where: it follows the base's node map
                        bx, by = maps.get(placed[0][0], ({}, {}))
                        mb = reg[m].getBounds(reg) if hasattr(reg[m], "getBounds") else None
                        cxm = (mb.xMin + mb.xMax) / 2 if mb else 0
                        mbb = font[m].getBounds(font) if mb else None
                        if bx and mb:
                            nox = round(_interp(bx, ox + cxm) - (mbb.xMin + mbb.xMax) / 2)
                            noy = round(oy + _interp(by, oy + mb.yMin) - (oy + mb.yMin)) if by else oy
                        else:
                            nox, noy = ox, oy
                        notes.append(f"{name}: {m} has no anchor pair; moved with the base's outline ({ox},{oy} > {nox},{noy})")
                else:
                    nox, noy = ox, oy
                    notes.append(f"{name}: {m} is transformed; offset kept")
                nc.transformation = tuple(t)[:4] + (nox, noy)
                placed.append((m, (ox, oy), (nox, noy)))
                if reg[m].width and not is_mark(reg[m]):       # a mark has no advance of its own in a composite
                    adv_r, adv_b = ox + reg[m].width, nox + font[m].width
                    n_parts += 1
            if not g.contours:                                 # advance: the base's, or the run of its parts
                base = g.components[0].baseGlyph
                if spaced_mark is not None:                    # 0.87 (W1): a lone mark spaced as a drawn glyph
                    ng.width = spaced_mark
                elif g.width == reg[base].width:
                    ng.width = font[base].width
                elif abs(g.width - adv_r) <= 40 or n_parts >= 2:
                    # 0.87 (W1): a digraph (two spacing parts or more) is always the run of its parts: lj.ss04 (its j set
                    # 61 inside l.ss04's advance, its advance 61 past the j's) took l.ss04's advance plus 265 x
                    # v["bearing"], 622 / 615 / 597, its j's right side 174 / 138 / 42
                    ng.width = adv_b + round((g.width - adv_r) * v["bearing"])
                else:
                    ng.width = round(font[base].width + (g.width - reg[base].width) * v["bearing"])
                    notes.append(f"{name}: advance {g.width} is not its base's ({reg[base].width}); {ng.width}")
            elif len(g.components) == 1 and tuple(g.components[0].transformation) == (1, 0, 0, 1, 0, 0) \
                    and g.width == reg[g.components[0].baseGlyph].width and g.unicodes \
                    and _ud_cat(g.unicodes[0])[:1] == "L" and maps.get(g.components[0].baseGlyph, ({},))[0]:
                # 0.89 (W78, census 14): a letter drawn as its base letter and a mark of its own outline (ḃ ḋ Ḩ ḩ: the
                # dot or the cedilla as contours) kept the Regular's advance in every master (ḃ 636 against b's 613 /
                # 693) and its mark stood where its own sides put it. It takes its base's advance, as a composite
                # does, and its mark rides the base's node map at the mark's middle (as a mark with no anchor does)
                base = g.components[0].baseGlyph
                bx = maps[base][0]
                rc = glyph_contours(g)
                xs_r = [q[0] for P in rc for q in P if q[2] is not None]
                xs_m = [q.x for c in ng.contours for q in c.points if q.type is not None]
                if xs_r and xs_m:
                    dx_ = round(_interp(bx, (min(xs_r) + max(xs_r)) / 2) - (min(xs_m) + max(xs_m)) / 2)
                    for c in ng.contours:
                        for q in c.points:
                            q.x += dx_
                    notes.append(f"{name}: its own mark rides {base}'s node map ({dx_:+d}); advance {base}'s")
                ng.width = font[base].width
            for a, na in zip(g.anchors, ng.anchors):           # its own anchors: with the component that carries them
                best = None
                for pg, pro, pbo in placed:
                    for an, (ax, ay) in anchors(reg, pg).items():
                        if an == a.name and abs(pro[0] + ax - a.x) <= 1.5 and abs(pro[1] + ay - a.y) <= 1.5 and an in anchors(font, pg):
                            best = (pbo[0] + anchors(font, pg)[an][0], pbo[1] + anchors(font, pg)[an][1])
                if best is None and placed:
                    bx, by = maps.get(placed[0][0], ({}, {}))
                    best = (round(_interp(bx, a.x)) if bx else a.x + placed[0][2][0] - placed[0][1][0], round(_interp(by, a.y)) if by else a.y)
                na.x, na.y = best
            done.add(name)
    for name in order:
        if name not in done:
            notes.append(f"{name}: not placed")
    # round 3: stacked marks keep the white between them (white.py's law towards the Bold, at least min(Regular,
    # MIN_GAP) either way): a later mark that came closer to an earlier one than that moves away from it along the
    # line between their ink centres, as in the Regular. (The Bold's marks grow; placed anchor to anchor, ẩ's
    # hook and Ǘ's acute ran into the circumflex and the dieresis.)
    import spacing as _SP
    if law is None:
        law = WHITE.Law(reg, font)
    stacked = []

    def _mark_ink(f_, comp):
        t_ = comp.transformation
        cs_ = [[(x + t_[4], y + t_[5], ty, s_) for x, y, ty, s_ in P] for P in glyph_contours(f_[comp.baseGlyph])]
        pts_ = [d[:2] for P in cs_ for d in WHITE._dense(P, 2.0)]
        return np.array(pts_) if pts_ else None
    for name in order:
        g, ng = reg[name], font[name]
        if g.contours:
            continue
        mk = [k for k, c in enumerate(g.components) if c.baseGlyph in reg and is_mark(reg[c.baseGlyph])]
        if len(mk) < 2:
            continue
        moved_any = False
        for b_ in mk[1:]:
            for a_ in mk:
                if a_ >= b_:
                    continue
                ra, rb = _mark_ink(reg, g.components[a_]), _mark_ink(reg, g.components[b_])
                if ra is None or rb is None:
                    continue
                g0 = float(np.hypot(ra[:, None, 0] - rb[None, :, 0], ra[:, None, 1] - rb[None, :, 1]).min())
                want = (law.least(g0) if law.narrow(g0) else min(_SP.MIN_GAP, g0)) if v["f"] > 0 else min(_SP.MIN_GAP, g0)
                dvec = rb.mean(axis=0) - ra.mean(axis=0)
                dvec = dvec / (np.linalg.norm(dvec) or 1.0)
                for _ in range(150):
                    na, nb = _mark_ink(font, ng.components[a_]), _mark_ink(font, ng.components[b_])
                    gap_ = float(np.hypot(na[:, None, 0] - nb[None, :, 0], na[:, None, 1] - nb[None, :, 1]).min())
                    if gap_ >= want - 0.5:
                        break
                    tt = list(ng.components[b_].transformation)
                    step = max(1.0, (want - gap_) / 2)
                    dx_, dy_ = round(dvec[0] * step), round(dvec[1] * step)
                    if (dx_, dy_) == (0, 0):
                        k_ = 0 if abs(dvec[0]) >= abs(dvec[1]) else 1
                        dx_, dy_ = (int(np.sign(dvec[0])), 0) if k_ == 0 else (0, int(np.sign(dvec[1])))
                    tt[4] += dx_
                    tt[5] += dy_
                    ng.components[b_].transformation = tuple(tt)
                    moved_any = True
        if moved_any:
            stacked.append(name)
    notes.append(f"stacked marks: {len(stacked)} composites keep the white between their marks ({', '.join(stacked)})")
    for g in reg:                                              # spaces: by the references' word space
        if not g.contours and not g.components and g.width:
            font[g.name].width = round(g.width * (1 + (SPACE - 1) * v["f"]))
    # round 3: a crotch where a thin straight-edged arm leaves a thick stroke lies on the thick stroke's edge at the
    # arm's own width (hairline rule) from the arm's far edge (white.arm_crotches; the ampersand's tail arm, 25 > 13)
    armed = []
    resided = set()                                            # outlines changed after their sides were set
    ratio_ = thin_law(v, lambda ft: 1 + (HAIR_RATIO - 1) * ft)
    for g in reg:
        if not g.contours or g.components or g.name in struck or g.name in signs or g.name not in font:
            continue
        cs = glyph_contours(font[g.name])
        if [len(P) for P in cs] != [len(c.points) for c in g.contours]:
            continue
        new_, log_ = WHITE.arm_crotches(glyph_contours(g), cs, ratio_)
        if log_:
            for c, P in zip(font[g.name].contours, new_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            armed.append(f"{g.name} {log_}")
            resided.add(g.name)
    notes.append(f"arm crotches: {len(armed)} glyphs ({'; '.join(armed)})")
    # round 3: towards the Light, a neck where one curved stroke branches from another never runs under the
    # hairline's share of the Regular's (white.keep_necks; g's loop out of its link thinned 39 > 13 at 300)
    if v["f"] < 0:
        share = thin_law(v, lambda ft: 1 + (HAIR_RATIO - 1) * ft)
        necked = []
        for g in reg:
            if not g.contours or g.components or g.name in struck or g.name in signs or g.name not in font:
                continue
            cs = glyph_contours(font[g.name])
            if [len(P) for P in cs] != [len(c.points) for c in g.contours]:
                continue
            new_, log_ = WHITE.keep_necks(glyph_contours(g), cs, share, 30 * v["tip"])
            if log_:
                for c, P in zip(font[g.name].contours, new_):
                    c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
                necked.append(f"{g.name} {log_}")
                resided.add(g.name)
        notes.append(f"necks between curves: {len(necked)} glyphs ({'; '.join(necked)})")
    # 0.81 (owner, 15 November): a tail into a ball (j's and y's, wherever they recur) is built again in this master:
    # the ball is the round ends' part (the Regular's ball scaled by the ball law about its centre), the tail between
    # the straight edge and the ball solved by the Regular's own rule (loops.master_ball, round_tail). The engine had
    # read the ball's box neck-to-side as a round end's and the Bold's j ball came out 61 by 49, its tail meeting it
    # at 1.80 times its curvature. Before the tapers, so the taper law holds along the rebuilt tail (after them, the
    # Light's j fell to 0.65 of 400 by the stem, 42 against 65); before the splices (g.ss02 takes this master's j).
    import loops as _LOOPS
    tails_ = []
    # Towards the Bold only: towards the Light the engine's tail keeps the Regular's curvature (curvecheck passes on
    # the Light's j, y, g.ss02 as the engine draws them) and the taper law holds it; solved again there, the Light j
    # fell to 0.665 of 400 beside the stem (audit_rays' floor 0.684), and the ball alone left the neck's handles
    # 5.6 degrees off one line.
    # Owner round 3: towards the Light a tail the engine left uneven (curvecheck faults in its tail region: the Light
    # y once its Regular ball was the round ends') is rebuilt too; one it left smooth stays the engine's
    import curvecheck as _CC0
    j_engine = None
    for g in reg:
        if not g.contours or g.components or g.name in struck or g.name in signs or g.name not in font:
            continue
        cs = glyph_contours(font[g.name])
        if [len(P) for P in cs] != [len(c.points) for c in g.contours]:
            continue
        for ci, R_ in enumerate(glyph_contours(g)):
            kind_ = _LOOPS.tail_kind(reg, R_)
            if not kind_ or max(range(len(cs)), key=lambda k: len(cs[k])) != ci:   # round_tail reads the longest
                continue
            if not (v["f"] < 0 and not _CC0.report(kind_, [cs[ci]], tuple(_CC0.REGIONS[kind_][1]))[0]):
                if g.name == "j":                 # owner round 8: g.ss02 takes its ball from j as the engine read it
                    j_engine = cs[ci]
                M_ = _LOOPS.master_ball(R_, cs[ci], 1 + (BALL - 1) * v["f"])
                font[g.name].contours[ci].points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in M_]
                tails_.append(_LOOPS.round_tail(font, g.name, kind_, master=True).replace(": tail rebuilt", f" ({kind_}'s tail)"))
                resided.add(g.name)
            if g.name in Y_THIN:
                # 0.89 (W0): y's thin stroke one width from its crotch to its tail in this master too (loops.y_thin,
                # the Regular's rule since 0.88 T2), at this master's thin diagonal (diag_target of ladder.THIN_DIAG:
                # 32.3 at the Light, 49.5 at the Bold). The engine grew the crotch to it but carried the vertex and
                # the tail's straight by its maps: the Bold's inner straight ran 1.3 off the outer edge's direction
                # (48.3 at the vertex, 48.2 at its end), so the crotch, the vertex and the straight's end, on one
                # line in each master, left it half way (audit_axis drift 3.22 at 628.8). After the tail (here, not
                # before it as in the Regular: solved again on the moved straight the Bold's neck curve fell 37%,
                # a flat place, from a one-unit change of its 6-unit handle); the straight's end moves at most 2.
                tails_.append(_LOOPS.y_thin(font, g.name, target=diag_target(LD.THIN_DIAG, v)))
                resided.add(g.name)
    notes.append(f"tails into a ball: {len(tails_)} ({'; '.join(tails_)})")
    # owner round 5: an S's top bowl keeps its width's share of the bottom bowl's (S_SHAPES). At the Bold the top
    # terminal stayed while the bowls grew: S's top bowl went 0.904 > 0.869 of the bottom's, s's 0.923 > 0.868
    # (Georgia Pro 0.899 > 0.902, Source Serif 4 0.900 > 0.914), its terminal 0.934 > 0.863 of the width across
    # (0.939 > 0.933, 0.930 > 0.939), and the top-right quarter lost ink (S 0.198 > 0.174, s 0.187 > 0.171). The
    # top terminal (its nodes in the top 38% within 60 of the top part's right extreme, with their handles) moves
    # level by what restores the Regular's ratio.
    def ink_x(name):                                           # the ink's middle, x (charset.centre_marks reads it)
        xs = [q.x for c in font[name].contours for q in c.points]
        return (min(xs) + max(xs)) / 2 if xs else None
    ink_before = {n: ink_x(n) for n in ROUND_ENDS + G_LOOPED if n in font}   # items 13, 14: marks follow the ink
    loop_before = {n: sum(g_centres(glyph_contours(font[n]))[1]) / 2 for n in G_LOOPED
                   if n in font and len(font[n].contours) == 3}  # item 14: a struck g's stroke follows its loop
    shaped = []
    for name in S_SHAPES:
        if name not in reg or name not in font or name in struck:
            continue
        R_, N_ = glyph_contours(reg[name]), glyph_contours(font[name])
        if [len(P) for P in R_] != [len(P) for P in N_]:
            continue
        M_, d_ = s_terminal(R_, N_)
        if d_:
            for c, P in zip(font[name].contours, M_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            shaped.append(f"{name} {d_:+d}")
            resided.add(name)
    notes.append(f"S bowls: {', '.join(shaped)}")
    # owner round 8, item 12: a curve off a figure's flat stroke starts where its tangent meets the bar's inner edge
    joined = []
    for name in [n_ for n_ in reg.keys() if n_.split(".")[0] in FIGURES]:
        if name not in font or name in struck or not reg[name].contours:
            continue
        R_, N_ = glyph_contours(reg[name]), glyph_contours(font[name])
        if [len(P) for P in R_] != [len(P) for P in N_]:
            continue
        M_, d_ = fig_joins(R_, N_)
        if d_:
            for c, P in zip(font[name].contours, M_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            joined.append(f"{name} {', '.join(d_)}")
            resided.add(name)
    notes.append(f"figures' joins on their flat strokes: {'; '.join(joined)}")
    # owner round 8, item 13: an open round letter's ends grow alike on each side (round_ends)
    evened = []
    for name in ROUND_ENDS:
        if name not in reg or name not in font or name in struck:
            continue
        R_, N_ = glyph_contours(reg[name]), glyph_contours(font[name])
        if [len(P) for P in R_] != [len(P) for P in N_]:
            continue
        M_, d_ = round_ends(R_, N_)
        if any(abs(x) >= 0.5 for x in d_):
            for c, P in zip(font[name].contours, M_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            evened.append(f"{name} " + " ".join(f"{x:+.1f}" for x in d_))
            resided.add(name)
    # owner round 8 (0.82, item 17): $ and § are open round signs too (their own drawings, not S's points): the same
    # rule; $'s bar keeps the engine's here (dollar.true_crossing centres it last)
    for name in ROUND_SIGNS:
        if name not in reg or name not in font or name in struck:
            continue
        R_, N_ = glyph_contours(reg[name]), glyph_contours(font[name])
        if [len(P) for P in R_] != [len(P) for P in N_]:
            continue
        M_, d_ = round_ends(R_, N_)
        bar_x = {q[0] for P in R_ for i, q in enumerate(P) if q[2] == "line" and P[i - 1][2] and P[i - 1][0] == q[0]
                 and abs(P[i - 1][1] - q[1]) >= 40} if name == "dollar" else set()
        M_ = [[(n_[0],) + tuple(m_[1:]) if r_[0] in bar_x and r_[2] is not None else m_ for r_, n_, m_ in zip(Rp, Np, Mp)]
              for Rp, Np, Mp in zip(R_, N_, M_)]
        if any(abs(x) >= 0.5 for x in d_):
            for c, P in zip(font[name].contours, M_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            evened.append(f"{name} " + " ".join(f"{x:+.1f}" for x in d_))
            resided.add(name)
    notes.append(f"round letters' ends (TL TR BL BR): {', '.join(evened)}")
    # 0.84 (pass 2, spine construction): S and s are one stroke from the top pair of level extremes to the bottom
    # pair, built again here from this master's centreline and the width law at this master's O and o sides
    # (spine.py), after the terminal rules above, so the ends stay theirs
    import spine as _SPINE
    sp_note, sp_names = _SPINE.master(reg, font, struck)
    notes.append(sp_note)
    resided.update(sp_names)
    # 0.84 (pass 2, crossing construction): x and X two straight strokes, each one line through the other, at this
    # master's v and V weights, the serif-end openings as the engine and the crossing rules above left them (cross.py)
    import cross as _CROSS
    cr_note, cr_names = _CROSS.master(reg, font, struck)
    notes.append(cr_note)
    resided.update(cr_names)
    # owner round 8, item 14: g's loop under its bowl as in the Regular, its ear at the ball law's reach
    looped = []
    for name in G_LOOPED:
        if name not in reg or name not in font or name in struck:
            continue
        R_, N_ = glyph_contours(reg[name]), glyph_contours(font[name])
        if [len(P) for P in R_] != [len(P) for P in N_] or len(N_) != 3:
            continue
        M_, D_ = g_loop_place(R_, N_)
        M_, e_ = g_ear(R_, M_, 1 + (BALL - 1) * v["f"])
        # 0.83 (Regular pass, item E): figs.g_oval here (the bowl one curve through the ear's roots, as in the Regular)
        # was tried and withdrawn: at the Bold it slid the ear's lower root 16 units into the ear, which crossed the
        # ear's first handle (audit_axis turns: an inflection in g's curve 7 at 565 and 369; audit_bold lost g's neck).
        # The masters' ear needs its own rule that moves the ear with the bowl, not the roots along it (open)
        for c, P in zip(font[name].contours, M_):
            c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
        looped.append(f"{name} loop {D_:+.1f}, ear {e_:+.1f}")
        resided.add(name)
    notes.append(f"g's loop and ear: {', '.join(looped)}")
    # owner round 8, item 2: a C's two terminals stay on one vertical in every master, as in the Regular
    # (joins.TERMINAL_LINE). The engine grew C's top barb 46 and its lower end 34 at the Bold (c: ball 63, lower end
    # 50; at the Light C -23 / -15, c -24 / -19): the references' stay within a few units of each other. Each terminal
    # moves level by half the difference, so the two meet on the line between the engine's two reaches. Once the
    # Regular's terminals end on one x (0.82) the engine's knot map moves them alike, and this holds only what the
    # later rules shift (the Light c's lower end, 1 unit).
    lined = []
    for name in C_SHAPES:
        if name not in reg or name not in font or name in struck:
            continue
        R_, N_ = glyph_contours(reg[name]), glyph_contours(font[name])
        if [len(P) for P in R_] != [len(P) for P in N_] or len(N_) != 1:
            continue
        M_, d_ = c_terminals(R_, N_)
        if any(d_):
            for c, P in zip(font[name].contours, M_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            lined.append(f"{name} top {d_[0]:+d} bottom {d_[1]:+d}")
            resided.add(name)
    notes.append(f"C terminals on one line: {', '.join(lined)}")
    # owner round 8, item 4: a Z's four ends grow alike (bar_ends)
    barred_ = []
    for name in Z_SHAPES:
        if name not in reg or name not in font or name in struck:
            continue
        R_, N_ = glyph_contours(reg[name]), glyph_contours(font[name])
        if [len(P) for P in R_] != [len(P) for P in N_]:
            continue
        M_, d_, g0_, g1_ = bar_ends(R_, N_)
        if d_:
            for c, P in zip(font[name].contours, M_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            barred_.append(f"{name} {d_:+d} (ends {', '.join(f'{x:+.0f}' for x in g0_)} > {', '.join(f'{x:+.0f}' for x in g1_)})")
            resided.add(name)
    notes.append(f"Z bar ends: {', '.join(barred_)}")
    # 0.81 (integration): along a tapering stroke (a tail, a hook, a flag, a terminal) each place keeps its own
    # law's share of the Regular's thickness there, read off the ladder by what it is: a stem's place the stem's
    # ratio, a hairline's the hairline's, a serif tip's or an end's the tip's, in between interpolated
    # (white.keep_taper; eng's tail at 300 was 0.67 of the Regular where the stem goes 0.705). Towards the Bold
    # the same law holds the places the engine read thinner than the Regular (@'s a running into its ring, the
    # footless 1's flag, the ogonek): a stroke never thins as the weight rises
    tapered = []
    import unicodedata as _ud0
    for g in reg:
        if not g.contours or g.components or g.name in struck or g.name in signs or g.name not in font:
            continue
        if g.name in SMALL and v["f"] > 0:                    # 0.89 (W4): towards the Bold a small glyph is its base's
            continue                                          # move on SMALL_E (kin_parts), not the letters' ladder (78 /
        #                                                       43 is not its 72 / 39): the step moved ⁹ ₉'s crotch node
        #                                                       at the Bold alone, and the instance at 666 read 35.0
        #                                                       where the Bold reads 32.8 (audit_rays, W4a)
        cs = glyph_contours(font[g.name])
        if [len(P) for P in cs] != [len(c.points) for c in g.contours]:
            continue
        cat = _ud0.category(chr(g.unicodes[0])) if g.unicodes else ("Lu" if g.name[:1].isupper() else "Ll")
        big = cat in ("Lu", "Lt", "Nd") or g.name[:1].isupper()
        st_, hr_ = (CAP_STEM, CAP_HAIR) if big else (REG_STEM, LC_HAIR)
        laws = [(st_, stem / REG_STEM), (hr_, thin_law(v, lambda ft: 1 + (HAIR_RATIO - 1) * ft)), (30, v["tip"])]
        # (0.89, W56: the ladder keeps the serif tip's own law as a floor. Its tip on tip_of (x0.861 at the Light)
        # retuned the handles of 6's and 9's terminals (8, 14 units), g.ss02's tail (26), S, q, ghook: shapes, not
        # thin parts; a floor under the engine's thicker thins holds them as before)
        # 0.81 (close): the places move (white._taper_places) towards the Light only; towards the Bold they moved the
        # quotes' nodes on the Bold master alone, and between it and the quotes' mid master the tail dipped
        # (quotedblleft 40.8 > 35.3 at 675)
        new_, log_ = WHITE.keep_taper(glyph_contours(g), cs, laws, only_thinner=v["f"] > 0, nodes=v["f"] < 0,
                                      cuts=v["f"] > 0)
        if log_:
            for c, P in zip(font[g.name].contours, new_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            tapered.append(f"{g.name} {len(log_)}")
            resided.add(g.name)
    notes.append(f"tapering strokes: {len(tapered)} glyphs keep the ladder's law along them ({', '.join(tapered)})")
    # 0.81 (close): a slanted stem with one straight side (its other side a curve's upright extreme across the ink:
    # the a of @) is a stroke: its level width at the extreme takes x_target, the extreme and the nodes its knot
    # carried move by the corrected map (white.keep_slanted_stems; @'s stem stayed 92 > 91 at the Bold while its
    # counter rode the knots 44 right into the bowl's lower stroke, 29 > 17 at 550). After the tapers: their handle
    # lengths, retuned on the engine's counter, would otherwise press the moved counter back into the bowl's stroke.
    # Towards the Bold only: towards the Light the corrected map ran @'s counter into the a's top crotch (contour 0,
    # which the map does not carry) and the stroke between them fell to 10 at 350; the Light keeps the engine's
    # reading (its stem 95 > 92, a debt) until the crotch moves with the map.
    slanted = []
    for g in (reg if v["f"] > 0 else []):
        if not g.contours or g.components or g.name in struck or g.name in signs or g.name not in font:
            continue
        cs = glyph_contours(font[g.name])
        if [len(P) for P in cs] != [len(c.points) for c in g.contours]:
            continue
        new_, log_ = WHITE.keep_slanted_stems(glyph_contours(g), cs, lambda t: x_target(t, True, v))
        if log_:
            for c, P in zip(font[g.name].contours, new_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            slanted.append(f"{g.name} {log_}")
            resided.add(g.name)
    notes.append(f"slanted stems: {len(slanted)} glyphs ({'; '.join(slanted)})")
    # 0.81 (integration): a glyph whose outline a later rule changed (arm crotches, necks, tapers) takes its sides
    # again, as the engine set them: the Regular's plus the measured change (S's left side was 1.1 off in the Light)
    def _reside(name):
        g = reg[name]
        if not g.width or g.components:
            return
        r0, r1 = _zone_edges(glyph_contours(g), name)
        cs = glyph_contours(font[name])
        b0, b1 = _zone_edges(cs, name)
        dl, dr, held = side_change(name, v, r0, r1, b0, b1, g.width)        # 0.87 (W1): never against the axis
        shift = round(r0 + dl - b0)
        if shift:
            for c in font[name].contours:
                for q in c.points:
                    q.x += shift
            for an in font[name].anchors:
                an.x += shift
        font[name].width = held or round(b1 + shift + (g.width - r1) + dr)
    mc_log, mc_names = master_constructions(reg, font, v)     # 0.90 (D): the 0.90 joins solved in this master
    notes.append("master constructions: " + " | ".join(mc_log))
    resided.update(mc_names)
    for name in sorted(resided):
        _reside(name)
    ink_moved = {}
    for g in reg:                                              # owner round 8: a composite on a Z whose bar ends
        if g.components and not g.contours and g.name in font:  # moved takes its letter's advance again, as the
            b_ = g.components[0].baseGlyph                     # composites pass gave it before (Ž on Z)
            if b_ in Z_SHAPES + ROUND_ENDS + G_LOOPED and b_ in resided and b_ in reg and g.width == reg[b_].width:   # item 13: S s 3
                font[g.name].width = font[b_].width
            if b_ in ROUND_ENDS + G_LOOPED and b_ in resided and ink_before.get(b_) is not None:
                d_ = round(ink_x(b_) - ink_before[b_])          # items 13, 14: a mark stays over its letter's ink as
                ink_moved[g.name] = d_                         # (0.89 W3: marks_on_ink counts it)
                for cp in font[g.name].components[1:]:         # the composites pass put it (Ğ over the moved g)
                    t_ = tuple(cp.transformation)
                    cp.transformation = type(cp.transformation)(*t_[:4], t_[4] + d_, t_[5])
    import overlap as _OV
    if _OV.LAYER in reg.layers:                                # item 14: a struck g (ǥ) keeps its stroke over the loop
        for name in [n for n in struck if n in reg.layers[_OV.LAYER]]:
            info = reg.layers[_OV.LAYER][name].lib["area.overlap"]
            letter, nl = info["letter"], info["letter_contours"]
            if letter not in loop_before or letter not in resided:
                continue
            dx = round(sum(g_centres(glyph_contours(font[letter]))[1]) / 2 - loop_before[letter])
            for c in font[name].contours[nl:]:
                for q in c.points:
                    q.x += dx
            font[name].width = reg.layers[_OV.LAYER][name].width + (font[letter].width - reg[letter].width)
            notes.append(f"{name}: its stroke follows {letter}'s loop {dx:+d}")
    from ufoLib2.objects import Contour
    layer = font.layers.newLayer("mid")                        # the sparse master: only the glyphs that need one
    for g in reg:
        if not g.contours:
            continue
        if reports.get(g.name, {}).get("fallback") or not reports.get(g.name, {}).get("necks") or g.name in struck:
            continue
        mc = mid_master(glyph_contours(g), glyph_contours(font[g.name]), v)
        if mc is None:
            continue
        if g.name in mc_names:                                 # 0.90 (D2): constructed in this master
            import audit_axis as _AA
            rc_m, bc_m = glyph_contours(g), glyph_contours(font[g.name])
            lin_ = [[((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + tuple(a[2:]) for a, b in zip(P, Q)] for P, Q in zip(rc_m, bc_m)]
            th_l = _AA.thinnest(_AA.flat(lin_), points=_AA.points_of(lin_))
            th_m = _AA.thinnest(_AA.flat(mc), points=_AA.points_of(mc))
            if th_l is not None and th_m is not None and th_l >= th_m:
                notes.append(f"{g.name}: no master at weight {MID_WEIGHT} (constructed; the blend {th_l:.1f} >= {th_m:.1f})")
                continue
        mg = layer.newGlyph(g.name)
        tm = (dict(axis_map(stem))[MID_WEIGHT] - REG_STEM) / (stem - REG_STEM)
        mg.width = round(g.width + (font[g.name].width - g.width) * tm)
        for P in mc:
            c = Contour()
            c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            mg.contours.append(c)
        notes.append(f"{g.name}: a master at weight {MID_WEIGHT} (its neck sags between the two)")
    import overlap as OVERLAP                                  # 0.81: a struck glyph whose letter has a mid master
    if OVERLAP.LAYER in reg.layers:                            # takes it, with its strokes half way as they go
        tm_s = (dict(axis_map(stem))[MID_WEIGHT] - REG_STEM) / (stem - REG_STEM)
        for name in sorted((n for n in struck if n in reg.layers[OVERLAP.LAYER]), key=lambda n: (reg.layers[OVERLAP.LAYER][n].lib["area.overlap"]["letter"] in struck, n)):
            og = reg.layers[OVERLAP.LAYER][name]
            info = og.lib["area.overlap"]
            letter, (ox, oy), nl = info["letter"], info["offset"], info["letter_contours"]
            if letter not in layer:
                continue
            mg = layer.newGlyph(name)
            mg.width = round(og.width + (font[name].width - og.width) * tm_s)
            parts_ = [[(q.x + ox, q.y + oy, q.type, q.smooth) for q in c.points] for c in layer[letter].contours]
            parts_ += [[(round(a.x + (b_.x - a.x) * tm_s), round(a.y + (b_.y - a.y) * tm_s), a.type, a.smooth)
                        for a, b_ in zip(c.points, cb.points)] for c, cb in zip(og.contours[nl:], font[name].contours[nl:])]
            for P in parts_:
                c = Contour()
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
                mg.contours.append(c)
            notes.append(f"{name}: a master at weight {MID_WEIGHT}, its letter {letter}'s")
    import charset as CHARSET
    # 0.79: no curve of either master gains an extreme or an inflection, here or half way (fix_turns)
    n_fixed = n_left = 0
    tm0 = (dict(axis_map(stem))[MID_WEIGHT] - REG_STEM) / (stem - REG_STEM)
    for g in reg:
        if not g.contours or reports.get(g.name, {}).get("fallback", "").startswith("left as the Regular") or g.name in struck \
                or g.name in signs:                            # round 3: an arm's handles keep their directions
            continue
        for f_, blends in ((layer, ((0.0, 1.0), (0.5, 0.5), (0.75, 0.25), (0.25, 0.75), (0.875, 0.125))),   # round 3: the quarters too
                           (font, ((0.0, 1.0), (0.5, 0.5), (0.75, 0.25), (0.25, 0.75)))):
            if g.name not in f_:
                continue
            for c, rc in zip(f_[g.name].contours, g.contours):
                R_ = [(q.x, q.y, q.type, q.smooth) for q in rc.points]
                N_ = [(q.x, q.y, q.type, q.smooth) for q in c.points]
                if len(R_) != len(N_):
                    continue
                M_, fx, lf = fix_turns(R_, N_, blends)
                n_fixed += fx
                n_left += lf
                if fx:
                    c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in M_]
        if g.name in layer and g.name in font:               # 0.81: and between the mid master and this one
            for c, mc_ in zip(font[g.name].contours, layer[g.name].contours):
                M0 = [(q.x, q.y, q.type, q.smooth) for q in mc_.points]
                N_ = [(q.x, q.y, q.type, q.smooth) for q in c.points]
                if len(M0) != len(N_):
                    continue
                M_, fx, lf = fix_turns(M0, N_)
                n_fixed += fx
                n_left += lf
                if fx:
                    c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in M_]
    infl = []                                                  # 0.81: an inflection drawn at a node stays there
    for g in reg:
        if not g.contours or g.name in struck or g.name in signs:
            continue
        for f_ in (layer, font):
            if g.name not in f_:
                continue
            for c, rc in zip(f_[g.name].contours, g.contours):
                R_ = [(q.x, q.y, q.type, q.smooth) for q in rc.points]
                N_ = [(q.x, q.y, q.type, q.smooth) for q in c.points]
                if len(R_) != len(N_):
                    continue
                M_, lg = inflection_nodes(R_, N_)
                if lg:
                    c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in M_]
                    infl.append(f"{g.name} {lg}")
    notes.append(f"inflections at nodes: {len(infl)} kept there ({'; '.join(infl)})")
    notes.append(f"curves: {n_fixed} brought back to the Regular's turns, {n_left} not")
    # 0.81 (integration): a struck glyph whose letter is itself struck (₫ on đ) after that letter, so it takes the
    # letter as it now is (a set's order changed with the process: ₫'s Light bowl moved up to 26 units build to build)
    struck_order = sorted((n for n in struck if OVERLAP.LAYER in reg.layers and n in reg.layers[OVERLAP.LAYER]),
                          key=lambda n: (reg.layers[OVERLAP.LAYER][n].lib["area.overlap"]["letter"] in struck, n))
    for name in struck_order:                                  # 0.81: the struck glyphs' letters as they now are
        info = reg.layers[OVERLAP.LAYER][name].lib["area.overlap"]
        letter, (ox, oy), nl = info["letter"], info["offset"], info["letter_contours"]
        for f_ in (font, layer):
            if name in f_ and letter in f_:
                for c, lc in zip(f_[name].contours[:nl], f_[letter].contours):
                    c.points = [Point(q.x + ox, q.y + oy, q.type, smooth=q.smooth) for q in lc.points]
    # 0.79: two inks that stand side by side without touching in the Regular (the two marks of a double quote, a
    # dieresis's dots, a bar beside an arrow) never come closer than spacing.MIN_GAP, the face's own least white
    # between two inks. Until 0.78 such glyphs closed up and crossed between 600 and 700. Marks that lap over each
    # other (the double acute and double grave over capitals) are not this rule's.
    import spacing as SPACING
    apart = []
    # round 3: side by side, the white law too (white.py): a narrow white between two inks keeps the letters'
    # counter share of itself towards the Bold, wider ones at least MIN_GAP; towards the Light whites open by
    # themselves (every part thins) and the old floor stays
    if law is None:
        law = WHITE.Law(reg, font)
    if v["f"] > 0:
        def apart_least(g0, _law=law):                       # parts drawn touching are keep_touching's
            return min(SPACING.MIN_GAP, g0) if g0 < 0.5 or not _law.narrow(g0) else _law.least(g0)
    else:
        apart_least = SPACING.MIN_GAP
    for g in reg:
        if len(g.contours) < 2 or g.components or g.name not in font or g.name in struck:
            continue
        moved = keep_apart(glyph_contours(g), glyph_contours(font[g.name]), v["bearing"],
                           SPACING.MIN_GAP if is_mark(g) or mark_kind(g.name) else apart_least)   # marks: their box
        if not moved:
            continue
        shifts, total = moved
        centre = g.width == 0 or is_mark(g)
        for c, dx in zip(font[g.name].contours, shifts):
            for q in c.points:
                q.x += dx - (round(total / 2) if centre else 0)
        if not centre:
            font[g.name].width += total
        if g.name in layer:
            del layer[g.name]
        apart.append(f"{g.name} {total}")
    notes.append(f"side by side: {len(apart)} glyphs opened ({', '.join(apart)})")
    # round 3: a part drawn to touch another (an arrow's bar against its point) stays touching: the edge it touches
    # takes the node's move across itself (white.keep_touching). Signs only: no letter is drawn so.
    import unicodedata as _ud
    touch = []
    for g in reg:
        if not g.contours or g.components or g.name not in font or g.name in struck or not g.unicodes \
                or _ud.category(chr(g.unicodes[0]))[:1] not in ("P", "S"):
            continue
        cs = glyph_contours(font[g.name])
        if [len(P) for P in cs] != [len(c.points) for c in g.contours]:
            continue
        new_, moved_ = WHITE.keep_touching(glyph_contours(g), cs)
        if moved_:
            for c, P in zip(font[g.name].contours, new_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            touch.append(g.name)
    notes.append(f"touching: {len(touch)} glyphs keep their parts touching ({', '.join(touch)})")
    # round 3: white between two parts of a sign is a counter (white.keep_white): never under the white law's least
    law_ = law
    kept = []
    for g in reg:
        if len(g.contours) < 2 or g.components or g.name not in font or g.name in struck or not g.unicodes \
                or _ud.category(chr(g.unicodes[0]))[:1] not in ("P", "S") or g.name in signs or is_mark(g) \
                or v["f"] <= 0:
            continue
        cs = glyph_contours(font[g.name])
        new_, log_ = WHITE.keep_white(glyph_contours(g), cs, law_)
        if new_ != cs:
            for c, P in zip(font[g.name].contours, new_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            kept.append(f"{g.name} {log_}")
    notes.append(f"white between parts: {len(kept)} glyphs ({'; '.join(kept)})")
    # axis round 2: a curve keeps its shape on its own chord. Where the master's thinnest stroke (audit_axis's reading,
    # at the same place on the Regular) falls under its floor, the engine's knot maps have bent a curve that runs
    # between two parts that move apart (ʈ's ear from the stem's corner to its tip: the handle by the stem rode the
    # stem's knot 63 right, the other the tip's 41 left, and the ear thinned 41 > 39 at the Bold). Each curve of the
    # glyph is tried as its Regular shape on the master's chord (both handles turned and scaled with the chord: a
    # similarity), one at a time, and the one that best lifts the thinnest place is kept, when it does and no curve
    # gains a turn
    import audit_axis as _AA
    import axis_exact as _AX
    chorded = []
    tip_ = 30 * v["tip"]
    lighter_ = v["f"] < 0

    def _margin(rc, C):
        ip = _AA.flat(C)
        pl = []
        th = _AA.thinnest(ip, points=_AA.points_of(C), at=pl)
        if th is None:
            return None
        rp = _AA.flat(rc)
        here = _AA.place_reading(rp, pl[0]) if pl else None
        ref = here if here is not None else _AA.thinnest(rp, points=_AA.points_of(rc))
        if ref is None:
            return None
        floor = min(ref, tip_) if not lighter_ else min(ref, 30) * tip_ / 30
        return th - (floor - 1.0)
    for g in reg:
        # (not where a mid master stands between: the curve changed at the master alone dipped between them, @ 30 > 18)
        if not g.contours or g.components or g.name in struck or g.name not in font or g.name in layer:
            continue
        rc = glyph_contours(g)
        cs = glyph_contours(font[g.name])
        if [len(P) for P in rc] != [len(P) for P in cs]:
            continue
        m0 = _margin(rc, cs)
        if m0 is None or m0 >= 0:
            continue
        turns0_ = len(_AX.turns(rc, rc, cs, 12, 20))
        best_ = None
        for ci, P in enumerate(rc):
            n = len(P)
            for i in range(n):
                if P[i][2] is None or P[(i + 1) % n][2] is not None or P[(i + 3) % n][2] != "curve":
                    continue
                a_, b_ = complex(*P[i][:2]), complex(*P[(i + 3) % n][:2])
                ma, mb = complex(*cs[ci][i][:2]), complex(*cs[ci][(i + 3) % n][:2])
                if abs(b_ - a_) < 30:
                    continue
                z = (mb - ma) / (b_ - a_)
                C = [list(Q) for Q in cs]
                Q = [list(q) for q in C[ci]]
                for h in ((i + 1) % n, (i + 2) % n):
                    p = ma + z * (complex(*P[h][:2]) - a_)
                    Q[h][0], Q[h][1] = round(p.real), round(p.imag)
                C[ci] = [tuple(q) for q in Q]
                m1 = _margin(rc, C)
                if m1 is not None and m1 > m0 + 0.5 and (best_ is None or m1 > best_[0]) \
                        and len(_AX.turns(rc, rc, C, 12, 20)) <= turns0_:
                    best_ = (m1, ci, i, C)
        if best_ is None:
            continue
        m1, ci, i, C = best_
        for c_, P in zip(font[g.name].contours, C):
            c_.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
        chorded.append(f"{g.name} curve {ci}:{i} ({m0:+.1f} > {m1:+.1f})")
        resided.add(g.name)
    notes.append(f"curves kept on their chord: {len(chorded)} ({'; '.join(chorded)})")
    # axis round 3: a letter in a ring (®, whose ring is ©'s point for point in the Regular) takes the ring's own part,
    # ©'s in this master, and is placed and sized by the ring's counter: centred in it, scaled about its centre so its
    # white to the counter is the Regular's times the counter's own change across (the way ℗'s P is sized by its
    # ring in the Regular). The engine had grown the R as a letter (414 > 484 wide at the Bold) and keep_white pushed
    # the ring out by it: the ring read 40 > 32 by R's leg
    ringed = []
    if "copyright" in reg and "copyright" in font:
        RC = glyph_contours(reg["copyright"])
        MC = glyph_contours(font["copyright"])
        import audit_axis as _AA3

        def _gap(A, C_):
            a_ = np.array(_AA3.flat([A])[0])
            c_ = np.array(_AA3.flat([C_])[0])
            return float(np.min(np.hypot(a_[:, None, 0] - c_[None, :, 0], a_[:, None, 1] - c_[None, :, 1])))
        import circled as _CIRC0
        for g in reg:
            if g.name == "copyright" or not g.contours or g.components or g.name in struck or g.name not in font \
                    or g.name in layer or _CIRC0.LIB in g.lib:   # item 16: built by circled.py at the end instead
                continue
            R_ = glyph_contours(g)
            if len(R_) < 3 or [q[:2] for q in R_[0]] != [q[:2] for q in RC[0]] or [q[:2] for q in R_[1]] != [q[:2] for q in RC[1]]:
                continue
            N_ = glyph_contours(font[g.name])
            inner = N_[2:]
            w0 = min(_gap(R_[1], P) for P in R_[2:])
            span = lambda P, ax: (min(q[ax] for q in P), max(q[ax] for q in P))   # noqa: E731
            want = w0 * (span(MC[1], 0)[1] - span(MC[1], 0)[0]) / (span(RC[1], 0)[1] - span(RC[1], 0)[0])
            # the letter's centre keeps the Regular's offset from the counter's centre, in the counter's own change
            rx = (min(q[0] for P in R_[2:] for q in P) + max(q[0] for P in R_[2:] for q in P)) / 2 - sum(span(RC[1], 0)) / 2
            ry = (min(q[1] for P in R_[2:] for q in P) + max(q[1] for P in R_[2:] for q in P)) / 2 - sum(span(RC[1], 1)) / 2
            kx = (span(MC[1], 0)[1] - span(MC[1], 0)[0]) / (span(RC[1], 0)[1] - span(RC[1], 0)[0])
            ky = (span(MC[1], 1)[1] - span(MC[1], 1)[0]) / (span(RC[1], 1)[1] - span(RC[1], 1)[0])
            cx = sum(span(MC[1], 0)) / 2 + rx * kx
            cy = sum(span(MC[1], 1)) / 2 + ry * ky
            ix = (min(q[0] for P in inner for q in P) + max(q[0] for P in inner for q in P)) / 2
            iy = (min(q[1] for P in inner for q in P) + max(q[1] for P in inner for q in P)) / 2

            def placed(sc):
                return [[(round(cx + (q[0] - ix) * sc), round(cy + (q[1] - iy) * sc)) + tuple(q[2:]) for q in P] for P in inner]
            lo_, hi_ = 0.7, 1.0
            if min(_gap(MC[1], P) for P in placed(1.0)) < want:
                for _ in range(20):
                    mid_ = (lo_ + hi_) / 2
                    if min(_gap(MC[1], P) for P in placed(mid_)) >= want:
                        lo_ = mid_
                    else:
                        hi_ = mid_
                sc = lo_
            else:
                sc = 1.0
            out_ = [MC[0], MC[1]] + placed(sc)
            for c_, P in zip(font[g.name].contours, out_):
                c_.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            if g.width == reg["copyright"].width:
                font[g.name].width = font["copyright"].width
            ringed.append(f"{g.name} (scale {sc:.3f}, white {min(_gap(MC[1], P) for P in placed(sc)):.0f} for {want:.0f})")
            resided.add(g.name)
    notes.append(f"letters in a ring: {len(ringed)} ({'; '.join(ringed)})")
    # owner round 8 (0.82): a sign built from strokes (signs.py; its recipe in the Regular glyph's lib) is built
    # again here with every stroke times the sign law, the minus's own (1 + (SIGN - 1) ft), and carried onto the
    # Regular's final points corner by corner; its sides as the engine sets them. The engine's reading grew the
    # erase keys' slanted sides 52 > 110 to 129 at the Bold (level 71) and the check 65 > 124, and left the radical's
    # thick stroke unread
    built_ = construction_signs(reg, font, v, law, resided, reports)
    notes.append(f"signs from their construction: {len(built_)} ({'; '.join(built_)})")
    # owner round 8 (0.82, item 9): the ampersand is one construction (amp.py) run again here at this master's
    # letters' weights (v's thick and thin and its serif, o's side and hairline, a's lower stroke), its skeleton
    # stretched level so the loop's counter changes as o's counter does; sides as a sign's. The engine read it as
    # loose parts: the bowl's stroke into the diagonal thinned 48.8 > 30.8 from 400 to 700 and the loop's counter
    # closed to 69 across at the Bold. The mid master (550) takes the construction at the readings half way
    import amp as _AMP

    def _amp_sides(R_c, cs, name_="ampersand"):
        r0, r1 = _zone_edges(R_c, name_)
        b0, b1 = _zone_edges(cs, name_)
        dl, dr, held_ = side_change(name_, v, r0, r1, b0, b1, reg[name_].width)   # 0.87 (W1)
        shift_ = round(r0 + dl - b0)
        return shift_, held_ or round(b1 + shift_ + (reg[name_].width - r1) + dr)
    # owner round 8 (0.82, item 11): the division sign's dots take the sign law (the minus's, 1 + (SIGN - 1) ft, as its
    # bar) about their centres, not the i's dot law (1.51: 178 across at the Bold, 33 from a 72 bar); towards the Bold
    # each dot stands at least the bar's thickness off the bar (the references' gap at 700 is 0.45 to 1.11 of their
    # bar, median 0.99; their dots grow 1.08 to 1.43, median 1.24)
    if "divide" in font and len(font["divide"].contours) == 3 and v["f"] > 0:
        cs_ = font["divide"].contours
        bx_ = [(min(q.x for q in c_.points), max(q.x for q in c_.points), min(q.y for q in c_.points), max(q.y for q in c_.points)) for c_ in cs_]
        rg_ = [(min(q.x for q in c_.points), max(q.x for q in c_.points), min(q.y for q in c_.points), max(q.y for q in c_.points)) for c_ in reg["divide"].contours]
        k_bar = max(range(3), key=lambda k: bx_[k][1] - bx_[k][0])
        bar_ = bx_[k_bar]
        s_ = 1 + (SIGN - 1) * v["ft"]
        for k, c_ in enumerate(cs_):
            if k == k_bar:
                continue
            cx_, cy_ = (bx_[k][0] + bx_[k][1]) / 2, (bx_[k][2] + bx_[k][3]) / 2
            r0 = rg_[k]
            rcx, rcy = (r0[0] + r0[1]) / 2, (r0[2] + r0[3]) / 2
            half = (r0[1] - r0[0]) * s_ / 2
            up = cy_ > (bar_[2] + bar_[3]) / 2
            edge = bar_[3] if up else bar_[2]
            gap0 = (cy_ - half - edge) if up else (edge - (cy_ + half))
            ncy = cy_ + (max(0.0, (bar_[3] - bar_[2]) - gap0) * (1 if up else -1))
            for q, q0 in zip(c_.points, reg["divide"].contours[k].points):
                q.x = round(cx_ + (q0.x - rcx) * s_)
                q.y = round(ncy + (q0.y - rcy) * s_)
        notes.append(f"divide: dots x{s_:.3f}, at least the bar off it")
    tm_a = (dict(axis_map(stem))[MID_WEIGHT] - REG_STEM) / (stem - REG_STEM) if v["f"] > 0 else None
    # 0.85 (Regular pass 8): _AMP.master withdrawn with amp.regular; the ampersand is 0.81's (amp81), grown by this
    # master's laws in the same way (one point structure, the mid master at the readings that far along)
    import amp81 as _AMP81
    amp_ = _AMP81.master(reg, font, _amp_sides, tm_a, layer if v["f"] > 0 else None)
    # 0.84 (pass 2, crossing construction): x and X in the mid master too, built at the readings half way (cross.mid)
    if v["f"] > 0:
        notes += _CROSS.mid(reg, font, layer, tm_a)
    if amp_:
        notes.append(amp_)
    # owner round 8 (0.82, item 10): symbols whose strokes the engine read the wrong way along the axis (symbols.py):
    # Ə's bar takes the capitals' middle-arm law (it went 79 / 67 / 48 at 300 / 400 / 700), ɂ's lower hook stroke ?'s law
    # (its lower stroke 110 / 99 / 80), œ towards the Light o and e joined as in the Regular (its upper join 70 > 58);
    # ɽ's curves meet at one curvature at every node towards the Bold (in the mid master too)
    import symbols as _SYM
    rs_ = [_SYM.schwa_bar(reg, font), _SYM.glottal_small(reg, font, v=v), _SYM.oe_joined(reg, font, v)]
    # owner round 8 (0.82, item 17): ð's upper stroke (the ascender's curve past the crossing to its cut end) takes the
    # hairline's law (51.7 at 300 against 48.4 at 400 at its middle)
    rs_.append(_SYM.eth_bar(reg, font))
    for n_ in _SYM.EVEN if v["f"] > 0 else ():       # towards the Bold only: evened in the Light, ɽ's tail read
        rs_.append(_SYM.even_curves(font, n_))        # 34.4 at 300 where the Regular has 52.4 (audit_rays)
        if n_ in layer:
            rs_.append("mid " + str(_SYM.even_curves(layer, n_)))
    notes += [r_ for r_ in rs_ if r_]
    # 0.83 (Regular pass, item A): the summation and Esh are one construction (sigma.py) run again here at this master's
    # capitals (E's top arm and beak, Z's diagonal, A's thin diagonal), the width changed as E's ink; sides as a sign's.
    # (0.82: Esh's drawing as the engine read it, the summation's point then cut by charset.sum_vertex.)
    import sigma as _SIG
    for n_ in _SIG.NAMES:
        got_ = _SIG.master(reg, font, lambda a_, b_, n__=n_: _amp_sides(a_, b_, n__), n_)
        if got_:
            notes.append(got_)
    for g in reg:                                              # 0.81: last, a symmetric sign made so again
        if g.contours and not g.components and g.name in font and g.name not in struck:
            cs = glyph_contours(font[g.name])
            sym, _ = symmetric(g, cs, {})
            if sym != cs:
                for c, P in zip(font[g.name].contours, sym):
                    c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
    # 0.81 (integration): a mirrored pair is one drawing in every master: the right-hand form is the master's
    # left-hand form turned over (mirror_pairs, turn_over; ⇥ crossed itself at 300 where ⇤ did not)
    turned = []
    for a_, b_, mp in mirror_pairs(reg):
        types_ = [[q[2:] for q in P] for P in glyph_contours(reg[b_])]
        for f_ in (font, layer):
            if a_ in f_:
                if b_ not in f_:
                    f_.newGlyph(b_)
                nb = f_[b_]
                old_ = glyph_contours(nb)                      # its own sides, as bearing_change set them
                keep = (min(q[0] for P in old_ for q in P), nb.width - max(q[0] for P in old_ for q in P)) if old_ else None
                nb.clearContours()
                new_ = turn_over(glyph_contours(f_[a_]), f_[a_].width, mp, types_)
                if keep:
                    dx_ = keep[0] - min(q[0] for P in new_ for q in P)
                    new_ = [[(q0[0] + dx_,) + tuple(q0[1:]) for q0 in P] for P in new_]
                for P in new_:
                    c = Contour()
                    c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
                    nb.contours.append(c)
                nb.width = round(max(q[0] for P in new_ for q in P) + keep[1]) if keep else f_[a_].width
            elif b_ in f_ and f_ is layer:
                del layer[b_]
        turned.append(b_)
    notes.append(f"mirrored pairs: {len(turned)} right-hand forms turned over from their left ({', '.join(turned)})")
    # 0.79: a glyph spliced from two letters is spliced again from this master's letters (and from the mid master's,
    # where either letter has one), so its parts are the letters' own at every weight: the single-storey g's bowl
    # is the Bold q's (the engine's own reading of g.ss02 left the bowl light).
    if "g.ss02" in font and "q" in font and "j" in font:
        # 0.81 (integration): the white between the ball and the bowl, inside the one contour, is a counter too: it
        # keeps the white law's least towards the Bold (charset.ball_white; 62 at 400 fell to 38 at 700, law 52)
        w0_ = CHARSET.ball_white(CHARSET._pts(reg["g.ss02"].contours[0]))
        least_g = law.least(w0_) if v["f"] > 0 else None
        # owner round 8: 0.80's tail (charset form E) takes its ball from this master's j as the engine read it,
        # before the 0.81 tail rebuild above (0.80's path: the Bold j's ball then was the engine's, and so was the g's)
        CHARSET.single_g(font, least_white=least_g, ball_from=j_engine)
        reports["g.ss02"] = {"x": [], "y": [], "necks": [], "spliced": "q and j"}
        if "g.ss02" in layer:
            del layer["g.ss02"]
        if "q" in layer or "j" in layer:
            tm = (dict(axis_map(stem))[MID_WEIGHT] - REG_STEM) / (stem - REG_STEM)

            def at_mid(name):
                if name in layer:
                    return [[(q.x, q.y, q.type, q.smooth) for q in c.points] for c in layer[name].contours]
                return [[(round(a.x + (b_.x - a.x) * tm), round(a.y + (b_.y - a.y) * tm), a.type, a.smooth)
                         for a, b_ in zip(c.points, cb.points)] for c, cb in zip(reg[name].contours, font[name].contours)]
            qm, jm = at_mid("q"), at_mid("j")
            mg = layer.newGlyph("g.ss02")
            mg.width = round(reg["q"].width + (font["q"].width - reg["q"].width) * tm)
            least_m = w0_ * (1 + (law.counter - 1) * tm) if v["f"] > 0 else None    # the law's counter at 550
            for P in CHARSET.single_g_points(max(qm, key=len), min(qm, key=len), max(jm, key=len),
                                                    CHARSET.o_hair(at_mid("o")), least_white=least_m):
                c = Contour()
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
                mg.contours.append(c)
            notes.append(f"g.ss02: a master at weight {MID_WEIGHT}, spliced from q's and j's")
        # owner round 8: a glyph that is g.ss02 alone (ɡ, U+0261) takes the spliced g.ss02's advance. The composites'
        # pass ran before the splice and gave it the engine's reading of g.ss02's ink (Light 606, Bold 689 against
        # g.ss02's 603 and 688), which moved whenever the tail did
        for g in reg:
            if (not g.contours and len(g.components) == 1 and g.components[0].baseGlyph == "g.ss02"
                    and tuple(g.components[0].transformation) == (1, 0, 0, 1, 0, 0) and g.width == reg["g.ss02"].width
                    and g.name in font):
                font[g.name].width = font["g.ss02"].width
    # 0.92 (H-A3): T9 (ends.cut_strokes) again on this master's own a, a.ss03 and t exits, before the evening below
    import ends as _ENDS9
    mid9_ = (layer, dict(axis_map(stem))[MID_WEIGHT]) if v["f"] > 0 and "mid" in font.layers else (None, None)
    for x_ in _ENDS9.cut_strokes_master(font, stem, *mid9_):
        notes.append("T9 " + x_)
    # 0.81 (owner, 15 November), after the splices: the parts curvecheck reads (the descender's loop and tails, the a's and l's
    # alternates, every j or y tail) meet at one curvature at each smooth node in this master as in the Regular
    # (loops.even_nodes: the node's two handle lengths, nodes and tangents kept, no new fault of the part's)
    import curvecheck as _CC
    regions_ = {k: (tuple(r[1]) + (tuple(r[2]) if len(r) > 2 else ())) for k, r in _CC.REGIONS.items()}
    for g in reg:
        if g.name in regions_ or not g.contours or g.components:
            continue
        kinds_ = {_LOOPS.tail_kind(reg, R_) for R_ in glyph_contours(g)} - {None}
        if kinds_:
            regions_[g.name] = regions_[sorted(kinds_)[0]]
    evened = []
    for name, yr_ in regions_.items():
        if name in G_OWNER_SHAPE:                 # owner round 8: 0.80's shape, by the owner's eye over curvecheck
            continue
        for f_ in (font, layer):
            if name not in f_ or name not in reg or name in struck:
                continue
            all0 = [[(q.x, q.y, q.type, q.smooth) for q in c_.points] for c_ in f_[name].contours]
            nb0 = len(_CC.report(name, all0, yr_)[0])
            if not nb0:
                continue
            # the part solved with its other edge (loops.even_part): never at the stroke's cost, no place across
            # the stroke thinner by more than half the weight JND
            new_, nb1, thin_ = _LOOPS.even_part(all0, yr_)
            if thin_ or nb1 >= nb0:
                evened.append(f"{name}{' (mid)' if f_ is layer else ''} kept ({nb0} faults; {nb1} {'thinning' if thin_ else 'left'})")
                continue
            for c_, P in zip(f_[name].contours, new_):
                c_.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            evened.append(f"{name}{' (mid)' if f_ is layer else ''} {nb0} > {nb1} faults")
    notes.append(f"curvature at nodes: {len(evened)} contours ({'; '.join(evened)})")
    # 0.90 (D2): then a flat place left inside one curve of those parts, by that curve's handle lengths
    # (loops.flat_curves; the Bold a.ss03's exit)
    flats_ = []
    for name, yr_ in regions_.items():
        if name in G_OWNER_SHAPE:
            continue
        for f_ in (font, layer):
            if name not in f_ or name not in reg or name in struck:
                continue
            all0 = [[(q.x, q.y, q.type, q.smooth) for q in c_.points] for c_ in f_[name].contours]
            if not any("flat place inside" in b_ for b_ in _CC.report(name, all0, yr_)[0]):
                continue
            new_, nb0_, nb1_, thin_ = _LOOPS.flat_curves(all0, yr_, name)
            if thin_ or nb1_ >= nb0_:
                flats_.append(f"{name}{' (mid)' if f_ is layer else ''} kept")
                continue
            for c_, P in zip(f_[name].contours, new_):
                c_.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
            flats_.append(f"{name}{' (mid)' if f_ is layer else ''} {nb0_} > {nb1_} faults")
    notes.append(f"flat places in a curve: {len(flats_)} contours ({'; '.join(flats_)})")
    # axis round 2: the hooks and tails ending in a tilted ball (curvecheck.hook_regions: the ball and its neck, in
    # this master's own coordinates) by the same rule, kept only where their faults fall and no place thins
    hooked = []
    for key, yr_ in _CC.hook_regions(reg, font).items():
        name = key.split("#")[0]
        if name in struck:
            continue
        all0 = [[(q.x, q.y, q.type, q.smooth) for q in c_.points] for c_ in font[name].contours]
        nb0 = len(_CC.report(name, all0, yr_)[0])
        if not nb0:
            continue
        new_, nb1, thin_ = _LOOPS.even_part(all0, yr_)
        if thin_ or nb1 >= nb0:
            hooked.append(f"{key} kept ({nb0} faults; {nb1} {'thinning' if thin_ else 'left'})")
            continue
        for c_, P in zip(font[name].contours, new_):
            c_.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
        hooked.append(f"{key} {nb0} > {nb1} faults")
    notes.append(f"hooks with a ball, curvature at nodes: {len(hooked)} parts ({'; '.join(hooked)})")
    # 0.90 (D2): a flat place left inside one curve of those hooks, by that curve's handle lengths (loops.flat_curves:
    # Eopen, germandbls, s_p, yhook at the Bold)
    hflat = []
    for key, yr_ in _CC.hook_regions(reg, font).items():
        name = key.split("#")[0]
        if name in struck:
            continue
        all0 = [[(q.x, q.y, q.type, q.smooth) for q in c_.points] for c_ in font[name].contours]
        if not any("flat place inside" in b_ for b_ in _CC.report(name, all0, yr_)[0]):
            continue
        new_, nb0_, nb1_, thin_ = _LOOPS.flat_curves(all0, yr_, name)
        if thin_ or nb1_ >= nb0_:
            hflat.append(f"{key} kept")
            continue
        if name in layer:                                      # no new turn between the mid master and this one
            import axis_exact as _AXh                          # (s_p turned at 625)
            rc_h, mc_h = glyph_contours(reg[name]), glyph_contours(layer[name])
            if len(_AXh.turns(rc_h, mc_h, new_)) > len(_AXh.turns(rc_h, mc_h, all0)):
                hflat.append(f"{key} kept (a turn from the mid master)")
                continue
        for c_, P in zip(font[name].contours, new_):
            c_.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
        hflat.append(f"{key} {nb0_} > {nb1_} faults")
    notes.append(f"hooks, flat places in a curve: {len(hflat)} parts ({'; '.join(hflat)})")
    # owner round 5: g's loop in a master whose loop curvecheck faults (the Light's): built from its centreline
    # (loops.g_loop_master); kept only when its faults fall and no place falls short of its law that the engine's did
    # not
    if "g" in font and "g" in reg and "g" not in struck:
        Rg, Ng = glyph_contours(reg["g"]), glyph_contours(font["g"])
        yr_g = tuple(_CC.REGIONS["g"][1])
        if _CC.report("g", Ng, yr_g)[0]:
            laws_g = [(REG_STEM, stem / REG_STEM), (LC_HAIR, thin_law(v, lambda ft: 1 + (HAIR_RATIO - 1) * ft)), (LD.TIP, v["tip"])]
            got_ = _LOOPS.g_loop_master(Rg, Ng, laws_g, yr_g)
            if got_ is not None:
                Mg, f0, f1, sh_ = got_
                import white as _W2
                t0_, e0_, _w = _W2.taper_readings(Rg)
                want_ = t0_ * _W2.taper_law(t0_, laws_g)
                tn_, en_, _w = _W2.taper_readings(Ng)
                eng_short = int(((tn_ < want_ * 0.97) & ~np.isnan(t0_) & ~np.isnan(tn_) & (e0_ == en_)).sum())
                if f1 < f0 and sh_ <= eng_short:
                    for c, P in zip(font["g"].contours, Mg):
                        c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
                    if "g" in layer:
                        del layer["g"]
                    notes.append(f"g's loop from its centreline: {f0} > {f1} faults, {sh_} places short of their law (the engine's {eng_short})")
                else:
                    notes.append(f"g's loop from its centreline: kept the engine's ({f0} > {f1} faults, {sh_} short, engine {eng_short})")
    # owner round 8 (0.82, item 15): the @ is one construction (at.py) run again here: its ring one stroke at this
    # master's hairline (top and bottom; the sides the references' share, by the hairline's law), Area's a.ss03 of
    # this master in it at the references' size and weights for this stem, joined at the a's foot; sides as a sign's. After
    # the curvature evening below the splices, so the a.ss03 it reads is the master's finished one.
    # The engine read the drawn @ (its a one contour with the ring) as loose parts: the a thinned towards the Bold
    # (41 > 34) and thickened towards the Light
    # 0.92 (H-A): every ball terminal one construction (ends T8) run again here on this master's own strokes, at this
    # master's ball and hairline, in the mid layer at its stem too; after every older rule that touched these parts
    # (BALL's scaling, loops' master balls and round tails, the tapers), which it replaces there
    import ends as _ENDS
    mid_ = (layer, dict(axis_map(stem))[MID_WEIGHT]) if v["f"] > 0 and "mid" in font.layers else (None, None)
    for x_ in _ENDS.ball_terminals_master(reg, font, stem, *mid_):
        notes.append("T8 " + x_)
    import at as _AT
    at_ = _AT.master(reg, font, lambda R_c, cs: _amp_sides(R_c, cs, "at"), tm_a, layer if v["f"] > 0 else None)
    if at_:
        notes.append(at_)
    # 0.84 (Regular pass 4, item A3): §'s necks at its filleted crotches held to the Regular's towards the Bold
    # (section_necks). 0.91 (H2): the § is one construction (symbols.section_construct) run again here at this
    # master's strokes (o's round side and top hairline, the figures' ball, S's width), on the Regular's point
    # structure; sides as a sign's
    import symbols as _SYM
    sec_ = _SYM.section_master(reg, font, lambda R_c, cs: _amp_sides(R_c, cs, "section"))
    if sec_:
        notes.append(sec_)
    for nm_ in ("seven", "seven.ss06", "sevensuperior", "seveninferior"):
        sv_ = _SYM.seven_end(reg, font, nm_)                   # 0.84 (pass 4, item 5): the 7's bar end in the masters
        if sv_:
            notes.append(sv_)
        if sv_ and " > " in sv_ and _measured(nm_, v):
            # 0.89 (W56): the end cut back after the sides were set (the Light's corner at 536 > 522): a glyph whose
            # sides are measured (7: light_bearings.json) takes them again on the cut outline, as every outline a
            # later rule changes does (_reside). The Light 7 was 566 against the Regular's 562 (right side 44 for 27 + 11.6)
            w0_ = font[nm_].width
            _reside(nm_)
            notes.append(f"{nm_}: sides again after its end, advance {w0_} > {font[nm_].width}")
    # owner round 8 (0.82, item 16): (C) (R) (P) take one ring (circled.py): the Regular's outer outline, the counter
    # at this master's side and top (the references' upright stress, side their share of the stem, top 0.87 of it),
    # and this master's C, R or P scaled and weighted as the references' letter in a ring. Their ring had the opposite
    # stress (52 top against 40 sides at 400) and © carried Libre Baskerville's C
    import circled as _CIRC
    notes += _CIRC.master(reg, font, layer if v["f"] > 0 else None, tm_a)
    # 0.84 (Regular pass 6, item 4): the engine's reading of © ® ℗ is replaced here whole by the construction, so a
    # fallback the engine took on them (its own outline, now discarded) is not the glyph's: the report says what built it
    for n_ in _CIRC.GLYPHS:
        if n_ in reports and n_ in font and _CIRC.LIB in reg[n_].lib if n_ in reg else False:
            fb_ = reports[n_].pop("fallback", None)
            reports[n_]["construction"] = "circled.py" + (f" (the engine's reading had fallen back: {fb_})" if fb_ else "")
    # owner round 8 (0.82, item 17): $'s S one outline through its bar in this master (and its mid master): each of
    # the six edges crossing the bar refitted as one curve and cut at the bar's edges, the bar centred on the S, the
    # stubs one length (dollar.py). The engine moved the corners on the bar as its knots: the edges either side of
    # the bar missed each other by up to 24 units at 300 and 41 at 800
    import dollar as _DOL                       # 0.84 (Regular pass 5, item 2): $ is this master's S with round ends
    notes += _DOL.master(reg, font, layer if v["f"] > 0 else None, tm_a)   # and the bar (the mid layer at tm_a)
    # 0.89 (W56): the slashed zero is the Regular's construction (alternates.slashed_zero: the zero and a stroke of its
    # own top hairline from corner to corner of the counter, cut at the oval's outside) run again on this master's zero.
    # The engine read the drawn zero.zero as a slanted stroke between two half counters and pushed its right side out:
    # at 800 its ink 625 wide against the zero's 564 (advance 737 against 677), wider than the tabular 612 it stands in
    # (zero.tf.zero), and the slash (61) against a counter 60 wider than the zero's. Kept only on the Regular's point
    # structure (types point for point); otherwise the engine's reading stays and the note says so
    if "zero.zero" in font and "zero" in font and "zero.zero" in reg:
        import alternates as _ALT
        types_ = [[p.type for p in c.points] for c in reg["zero.zero"].contours]
        was_ = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in font["zero.zero"].contours]
        w_was = font["zero.zero"].width
        msg_ = _ALT.slashed_zero(font)
        if [[p.type for p in c.points] for c in font["zero.zero"].contours] != types_:
            g_ = font["zero.zero"]
            g_.clearContours()
            for P in was_:
                c_ = Contour()
                c_.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
                g_.contours.append(c_)
            g_.width = w_was
            notes.append(f"zero.zero: the construction's points are not the Regular's; the engine's reading kept")
        else:
            notes.append(f"zero.zero: the slashed zero on this master's zero ({msg_}), advance {w_was} > {font['zero.zero'].width}")
    # 0.79: an f ligature's sides are its letters' (0.78: every one 4 wider on the left than f, ff 22 on the right)
    def _sides(f_, n):
        xs = [q.x for c in f_[n].contours for q in c.points]
        return min(xs), f_[n].width - max(xs)
    tm_ = (dict(axis_map(stem))[MID_WEIGHT] - REG_STEM) / (stem - REG_STEM)
    for name, rest in CHARSET.LIGATURES.items():
        last = {"i": "idotless", "j": "jdotless"}.get(rest[0], rest[0]) if rest else "f"
        if name not in font or last not in font or font[name].components:
            continue
        wl, wr = _sides(font, "f")[0], _sides(font, last)[1]
        todo = [(font, wl, wr)]
        if name in layer:                                      # its mid master: the letters' sides at that weight
            ml = _sides(layer, "f")[0] if "f" in layer else _sides(reg, "f")[0] + (wl - _sides(reg, "f")[0]) * tm_
            mr = _sides(layer, last)[1] if last in layer else _sides(reg, last)[1] + (wr - _sides(reg, last)[1]) * tm_
            todo.append((layer, round(ml), round(mr)))
        for f_, sl, sr in todo:
            d = sl - _sides(f_, name)[0]
            for c in f_[name].contours:
                for q in c.points:
                    q.x += d
            for an in f_[name].anchors:
                an.x += d
            f_[name].width = max(q.x for c in f_[name].contours for q in c.points) + sr
    # 0.90 (D): last of the outline rules, a smooth node whose handles the later rules (constructions, tails, tapers,
    # chords) left off one line, where the Regular's are on one, has them on one line again (straighten: the handle
    # onto the straight or the longer handle's line; build 2 left the Bold's g, y, !, ¡, § and the Light's R, s_p
    # 1.1 to 2.0 degrees off, the typeaudit's kinks at 300 / 800)
    # (build 3: on the signs drawn as one arm or turned (* † ‡, the diagonal arrows) it broke their symmetry and gave the
    # curves between the masters an extreme: a glyph keeps the engine's handles where its curves would gain a turn, and
    # the arm signs and the turned pairs are left to their own rules)
    import axis_exact as _AXX
    turned_ = {n for pr in mirror_pairs(reg) for n in pr[:2]} if callable(globals().get("mirror_pairs")) else set()
    lined = []
    for lay in (font.layers.defaultLayer, layer):
        for g in reg:
            if g.name not in lay or not g.contours or g.components or len(lay[g.name].contours) != len(g.contours):
                continue
            if g.name in turned_ or g.name.startswith("uni219") or g.name.startswith("arrow"):
                continue
            rc_ = glyph_contours(g)
            old_ = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in lay[g.name].contours]
            if [len(P_) for P_ in old_] != [len(R_) for R_ in rc_]:
                continue
            import curvecheck as _CCf
            mc_f = glyph_contours(layer[g.name]) if lay is not layer and g.name in layer else None

            def _ok(cand):
                """0.90 (D2): the guards a candidate passes: no new turn against the Regular, nor between the mid
                master and this one (s_p turned at 625); no new curvecheck fault on the glyph; its symmetry no
                worse (audit_axis's reading; the breve's mirror, build 1)."""
                if cand == old_ or len(_AXX.turns(rc_, rc_, cand)) > len(_AXX.turns(rc_, rc_, old_)):
                    return False
                if mc_f is not None and len(_AXX.turns(rc_, mc_f, cand)) > len(_AXX.turns(rc_, mc_f, old_)):
                    return False
                # 0.92 (H-A3): no fault the glyph did not have before, by place and kind (counting let a new fault
                # through where an old one went: the Bold a.ss03's exit took 3.97x at its bottom for an inflection,
                # the Light y's (5) 2.70x)
                if not (_fault_keys(_CCf.report(g.name, cand, (-3000, 3000))[0])
                        <= _fault_keys(_CCf.report(g.name, old_, (-3000, 3000))[0])):
                    return False
                return sym_error(rc_, cand) <= sym_error(rc_, old_) + 1e-6
            st_ = [straighten(P_, R_) for P_, R_ in zip(old_, rc_)]
            cands = []
            if lay is not layer:                               # (D2: fine_line not on the mid master, whose handles
                fl_ = [fine_line(P_, R_) for P_, R_ in zip(st_, rc_)]   # pair with the Bold's)
                ni_ = [no_inflection(R_, P_) for P_, R_ in zip(fl_, rc_)]   # (and one way, as the Regular bends,
                if len(_AXX.turns(rc_, rc_, ni_)) < len(_AXX.turns(rc_, rc_, fl_)):   # where it takes a turn away:
                    cands.append(ni_)                          # yhook's and oneinferior's S)
                cands.append(fl_)
            ni_ = [no_inflection(R_, P_) for P_, R_ in zip(st_, rc_)]
            if len(_AXX.turns(rc_, rc_, ni_)) < len(_AXX.turns(rc_, rc_, st_)):
                cands.append(ni_)
            cands.append(st_)                                  # the first that passes; straighten alone last (g:
            new_ = next((c_ for c_ in cands if _ok(c_)), None)  # fine_line's other node cost it a fault)
            if new_ is None:
                continue
            for c, N_ in zip(lay[g.name].contours, new_):
                c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in N_]
            lined.append(f"{g.name}{' (mid)' if lay is layer else ''} {sum(a != b for P_, Q_ in zip(old_, new_) for a, b in zip(P_, Q_))}")
    notes.append(f"handles back on one line at smooth nodes: {len(lined)} glyphs ({', '.join(lined)})")
    notes.append(marks_on_ink(reg, font, ink_moved))          # 0.89 (W3): marks on their letter's ink
    notes += fixed_advances(reg, font, layer)                 # 0.87 (W1): the fixed-width system, last
    # Kerning: the Regular's pairs and groups, unchanged (a pair keeps its designed fit; both masters share one set
    # of groups), then the Regular's own collision pass on the Bold's ink: no pair closer than spacing.MIN_GAP.
    import spacing as SPACING
    opened = SPACING.open_all(font, CHARSET.COVERAGE)
    notes.append(f"kerning: {len(opened)} pairs opened to {SPACING.MIN_GAP} on the Bold's ink")
    import overlap as OVERLAP
    if OVERLAP.LAYER in font.layers:                           # the master's own default layer holds these now
        del font.layers[OVERLAP.LAYER]
    font.info.styleName = "Bold"
    font.info.openTypeOS2WeightClass = 700
    return font, reports, notes


# 0.87 (W1): the fixed-width system in every master. The Regular sets a family of glyphs at one advance by rule
# (charset.tabular: every figure's tabular form at the widest figure's ink + 2 x TAB_SIDE, 612, its ink centred;
# charset.math_widths / maths / arrows / spaces: the maths signs, the vertical arrows and the figure dash at that
# advance, ink centred; the dashes at their own advance; the fixed spaces by definition). The masters ran each of them
# through the general rules instead (a .tf form took its figure's proportional advance plus the Regular's remainder,
# a sign the letters' bearing change), so tabular columns misaligned at every weight but 400: zero.tf 596 / 612 / 664,
# five.tf 584 / 612 / 683, minus 616 / 612 / 602, plus 602 / 612 / 624, the figure space 617 / 612 / 600. The
# references keep them at one advance at every weight (Crimson Pro 200 to 900: every tabular figure, the figure space,
# + - = x / < 540; en and em dash 500 and 1000). Here, after every outline rule, each master takes the Regular's
# advance for these and centres its own ink in it by the Regular's rule (charset.tabular: d = (advance - ink) / 2 - x0,
# rounded), so the Regular's centring is the rule, not its numbers carried. Only the glyph's place moves, never a point
# against another. Bold zero.tf: ink 564 in 612, sides 24 (Crimson Pro's zero at 800: 23 in 540 of 1024).
TAB_SIGNS = ("arrowup", "arrowdown", "arrowupdn", "figuredash")   # set at the tabular advance by charset (arrows, spaces)
DASHES = ("hyphen", "endash", "emdash")                    # one length at every weight (charset.dashes), so one advance


def fixed_widths(reg):
    """{glyph: advance} for the glyphs the Regular sets at a fixed advance (above), in the order they are set: the
    tabular forms, the signs at the tabular advance, the dashes, then the composites that are one of them alone."""
    import charset as CS
    tab = reg["zero.tf"].width
    out = {}
    for g in reg:
        if "tf" in g.name.split(".")[1:]:
            out[g.name] = tab
    for n in list(CS.MATH) + list(TAB_SIGNS):
        if n in reg and reg[n].width == tab:
            out[n] = tab
    for n in DASHES:
        if n in reg:
            out[n] = reg[n].width
    for g in reg:                                              # ‐ ‑ ― : the hyphen and the em dash alone
        if not g.contours and len(g.components) == 1 and g.components[0].baseGlyph in out and g.name not in out \
                and tuple(g.components[0].transformation) == (1, 0, 0, 1, 0, 0) \
                and g.width == reg[g.components[0].baseGlyph].width:
            out[g.name] = g.width
    return out


def fixed_advances(reg, font, layer=None):
    """Sets every fixed-width glyph (fixed_widths) at its advance with its own ink centred, in the master and in its
    mid layer, and the fixed spaces by definition (charset.SPACES: a number, or the advance of the glyph it names in
    this master). Returns notes."""
    import charset as CS
    moved, notes = [], []
    fixed = fixed_widths(reg)
    shifts = {}                                                # (layer id, glyph): its move here
    for name, adv in fixed.items():
        for f_ in (font, layer):
            if f_ is None or name not in f_:
                continue
            g = f_[name]
            for cp in g.components:                            # a part moved here already (≠'s =, ― 's —) is put back
                k_ = shifts.get((id(f_), cp.baseGlyph), 0)    # first, so the glyph's drawing holds; then all centred
                if k_:
                    t_ = tuple(cp.transformation)
                    cp.transformation = type(cp.transformation)(*t_[:4], t_[4] - k_, t_[5])
            if g.contours and g.components and f_ is font:
                # drawn parts and a component (≠: the slash and =): the component stands from the drawn parts' ink
                # centre as in the Regular. The composites pass kept its Regular offset while the drawn slash took its
                # own sides, so ≠'s slash stood off its bars' centre -6.5 / +1.5 / +14.5 (Light / Regular / Bold)
                def _cx(gl, gs):
                    xs_ = [q.x for c_ in gl.contours for q in c_.points]
                    return (min(xs_) + max(xs_)) / 2
                for cp, rcp in zip(g.components, reg[name].components):
                    rb_, mb_ = reg[rcp.baseGlyph].getBounds(reg), f_[cp.baseGlyph].getBounds(f_)
                    if rb_ is None or mb_ is None:
                        continue
                    off = rcp.transformation[4] + (rb_.xMin + rb_.xMax) / 2 - _cx(reg[name], reg)
                    t_ = tuple(cp.transformation)
                    cp.transformation = type(cp.transformation)(
                        *t_[:4], round(_cx(g, f_) + off - (mb_.xMin + mb_.xMax) / 2), t_[5])
            try:
                b = g.getBounds(f_)
            except Exception:                                  # noqa: BLE001  a component the mid layer lacks
                b = None
            if b is None:
                continue
            d = round((adv - (b.xMax - b.xMin)) / 2 - b.xMin)
            shifts[(id(f_), name)] = d
            for c in g.contours:
                for q in c.points:
                    q.x += d
            for cp in g.components:
                t_ = tuple(cp.transformation)
                cp.transformation = type(cp.transformation)(*t_[:4], t_[4] + d, t_[5])
            for an in g.anchors:
                an.x += d
            if f_ is font and (d or g.width != adv):
                moved.append(f"{name} {g.width}>{adv}{'' if not d else f' ({d:+d})'}")
            g.width = adv
    for f_ in (font, layer):                                   # any other glyph built on one of them stays as drawn
        for g in (f_ if f_ is not None else ()):
            if g.name in fixed:
                continue
            for cp in g.components:
                k_ = shifts.get((id(f_), cp.baseGlyph), 0)
                if k_:
                    t_ = tuple(cp.transformation)
                    cp.transformation = type(cp.transformation)(*t_[:4], t_[4] - k_, t_[5])
    for name, (u, adv) in CS.SPACES.items():                   # the fixed spaces, by their definitions
        if name in font:
            w = font[adv].width if isinstance(adv, str) else adv
            if font[name].width != w:
                moved.append(f"{name} {font[name].width}>{w}")
            font[name].width = w
    notes.append(f"fixed advances: {len(moved)} set ({', '.join(moved)})")
    return notes


# 0.82 (owner round 8, axis): the user axis is 300 to 800 (stage A; 100 to 800 once the Thin is in), the design axis
# the stem as before. weightaxis.py holds the scale and the conversions to and from the 0.81 axis (300 to 700).
import weightaxis as WAX

WEIGHTS = tuple(range(400, WAX.TOP + 1, 50))


LIGHT_WEIGHTS = tuple(w for w in WAX.map_weights() if w < 400)


def axis_map(stem=STEM, weights=WEIGHTS):
    """Weight to stem, an equal ratio a step (the research report: optically even steps lie on a geometric curve;
    the axis's design values are the lowercase stem, as in Libre Baskerville's own source). 0.82: 800 is the Bold
    master (`stem`), 1.157 a step of 100 above 400; under 400 the curve runs to the Light's stem at 300 the same way
    (and on to the Thin's at 100, weightaxis.stem)."""
    return [(w, WAX.stem(w, stem)) for w in weights]


def variable(reg, bold_ufo, stem=STEM, light_ufo=None, thin_ufo=None):
    """The masters as one variable font (0.80: with the Light, 300 to 700; 0.82: 300 to 800, the Bold master at 800,
    and with the Thin 100 to 800). Every named weight is an instance on the designspace map (so the font has avar);
    the masters keep their design places (stems). Fails on any master ufo2ft cannot interpolate."""
    import logging
    import ufo2ft
    from fontTools.designspaceLib import AxisDescriptor, DesignSpaceDocument, InstanceDescriptor, SourceDescriptor
    ds = DesignSpaceDocument()
    ax = AxisDescriptor()
    low = WAX.bottom() if thin_ufo else (300 if light_ufo else 400)
    ax.name, ax.tag, ax.minimum, ax.default, ax.maximum = "Weight", "wght", low, 400, WAX.TOP
    ax.map = (axis_map(stem, [w for w in LIGHT_WEIGHTS if w >= low]) if light_ufo else []) + axis_map(stem)
    ds.addAxis(ax)
    masters = ((reg, REG_STEM, "Regular"), (bold_ufo, stem, "ExtraBold")) + (((light_ufo, LIGHT_STEM, "Light"),) if light_ufo else ()) \
        + (((thin_ufo, WAX.THIN_STEM, WAX.LOW_NAME),) if thin_ufo else ())
    for ufo, loc, style in masters:
        src = SourceDescriptor()
        src.font, src.location, src.familyName, src.styleName = ufo, {"Weight": loc}, reg.info.familyName, style
        ds.addSource(src)
    if "mid" in bold_ufo.layers and len(bold_ufo.layers["mid"]):
        src = SourceDescriptor()
        src.font, src.layerName, src.familyName, src.styleName = bold_ufo, "mid", reg.info.familyName, "Mid"
        src.location = {"Weight": dict(axis_map(stem))[MID_WEIGHT]}
        ds.addSource(src)
    for w, style in WAX.named():
        if w < low:
            continue
        inst = InstanceDescriptor()
        inst.familyName, inst.styleName = reg.info.familyName, style
        inst.location = {"Weight": dict(axis_map(stem, [w]))[w]}
        ds.addInstance(inst)

    class _Catch(logging.Handler):
        def __init__(self):
            super().__init__(logging.WARNING)
            self.lines = []

        def emit(self, r):
            self.lines.append(r.getMessage())
    catch = _Catch()
    logging.getLogger().addHandler(catch)
    try:
        vf = ufo2ft.compileVariableTTF(ds, flattenComponents=True)
    finally:
        logging.getLogger().removeHandler(catch)
    bad = [line for line in catch.lines if "incompatible" in line.lower() or "skipping" in line.lower()]
    if bad:
        raise SystemExit("variable font: " + "; ".join(bad[:10]))
    return vf
