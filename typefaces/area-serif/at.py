"""Area Serif 0.82 (owner round 8, item 15): the at sign, one construction run in every master.

The owner, on the symbols: "uneven thicks and thins, non smooth curves, and visual/optical imbalance". The @ was
Libre Baskerville's drawing: an italic two-storey-like a drawn into its ring as one contour, so no rule could place or
weight the a. Measured on snap082h (build/owner8/item15/area-before.txt): the ring's top 49 and bottom 51 against
sides 74 (left) and 39 (right) at 400; towards the Bold the a's thinnest place thinned (41 > 35 > 34 at old 675 to
700); towards the Light a place was 0.667 of the Regular where the stem's law is 0.705 and another thicker at 300 than
at 400 (510, 170); the a looked italic and pasted in and the ring's weight changed where it turned into the a.

What the references do (`build/owner8/item15/refo.py`, `refo2.txt`; Georgia Pro, Source Serif 4, Serrif, Literata,
Newsreader, Merriweather, Crimson Pro at 300 / 400 / 700, numbers only). Medians:

- The ring has the letters' vertical stress: thin at top and bottom, at their o's top (ring top / o's top 1.05,
  bottom 1.02 at 400; 1.05 / 1.03 at 300; 0.96 / 1.09 at 700); the left side 0.86 of the stem at 400 (0.69 to 1.09),
  the right side 0.883 of the left (0.55 to 0.98; 0.866 at 300, 0.874 at 700). Every reference; none is even all
  round, none has Area's © ring's horizontal stress. The ring keeps its contrast along the axis (left / top 1.74,
  1.85, 1.74 at 300, 400, 700) and grows as the hairline does (left 0.83 / 1.27, top 0.88 / 1.25 of the 400 at 300 /
  700; Area's hairline 0.86 / 1.23).
- Its box: top 0.985 of the cap height, bottom -0.231 (the same at 300 and 700), width over height 0.941 / 0.968 /
  1.012 at 300 / 400 / 700.
- The inner letter is upright or italic by face; its height 0.545 / 0.558 / 0.597 of the ring's counter, its centre
  0.011 of the ring's height over the ring's; its stem 0.984 / 0.841 / 0.778 of the stem; its top and bottom strokes
  1.18 / 1.21 / 1.26 of the ring's thin; the white right of its stem 1.24 times the white left of its bowl.

The construction. The ring is one stroke from the a's foot: out of the foot (the a's own foot and exit lowest point),
up the right side, over the top, down the left, along the bottom and out to the tail's cut. Its two edges are each
one chain of curves (amp.Chain: handle lengths solved for one curvature at every smooth node, a curve leaving the
stem's straight eases off it). Thickness at its four extremes: top and bottom the master's hairline (o's top); the
left 0.86 of the Regular's stem, the right 0.883 of the left, both carried by the hairline's law into each master; the
tail's cut 0.853 of the hairline (the drawn 36.7 over 43). The a is Area's a.ss03 (upright, single-storey) in this
master, scaled so its height is the references' share of the ring's counter, then its strokes made the references'
weight: level by the stem's share, upright by the inner letter's share of the ring's thin (each node moves along its
own normal, its handles with it). It stands with the white right of its stem 1.24 times the white left of its bowl,
its centre 0.011 of the ring's height over the ring's. One contour: the a's outline from its stem's top round the
bowl to the crotch under it, the ring's outer edge from there, the tail's cut, the ring's inner edge back to the a's
stem, up the stem; the a's counter its own.

In a master the same construction at that master's letters (o's top, the stem, the master's a.ss03) and at the
references' shares for its weight (interpolated on the stem's logarithm between their 300, 400 and 700, which stand at
Area's 55, 78 and 140). The mid master (600) is the construction at the readings that far along.

0.90 (pass C4; the owner: "the @ is not very good"; build/r090/A3/report.md, C): the a rebuilt from Area's own parts.
The a.ss03 scaled and made heavier gives the bowl and its counter only; everything the a joins by is constructed here:
its stem's top a level free end the stem wide, corners on the letters' 7 (it was q's spur scaled down, a 20-unit chip
over a slanted notch); as d's bowl (a.ss03's own) and the two-storey a, its bowl's top a run-in, the crotch a corner
on the stem's edge solved by `parts.solve` for the run-in's share of the stem, its handles `parts.RUN_IN`; its bowl's
bottom a branch, the crotch solved by `parts.solve_true` for the branch neck's share, the curve leaving by
`parts.LEAVE` (no fillets: they were curvature jumps of 2.2 to 8.2). Each join's handle at the bowl's extreme is solved
for the bowl's own curvature there (`parts.bowl`'s `BOWL_EXTREME_ONE`). The a 0.95 of the x-height, centred on the
ring. Under the bottom crotch the stem turns into the ring's foot as two quarters on one centre (no spiral, no hook),
from the stem's width to the ring's right side at the lowest point; the ring from the foot to its right extreme one
quarter (the dive's middle node gone: nodes at extremes only).
The ring's sides on the ladder (left `SMALL_STEM`, right `SIGN`, top and bottom `HAIR`); the tail's cut across the
stroke at the hairline, its end placed where the white to the a's foot is the mean white between the a and the ring.
"""
import math

import amp as A
import ladder as LD
import parts as PARTS

LIB = "area.at"
CAP = 712.0
TOP = round(0.985 * CAP)            # 701: the references' ring top over the cap height
BOTTOM = round(-0.231 * CAP)        # -164
REG_STEM, REG_H = float(LD.STEM), float(LD.HAIR)
# 0.84 (Regular pass 6, item 1): the left 0.86 stems (67), the right 60, each a share of the hairline carried into each
# master by the hairline's law. 0.90 (C4): the ring's sides on the stroke ladder by name: the left the small-figure stem
# (72; 67 stood between steps; references 48.5 to 86), the right the sign stroke (58; it was 60), top and bottom the
# hairline (43). Still shares of the hairline, so the masters carry them as before
LEFT = LD.SMALL_STEM / REG_H
RIGHT = LD.CAP_HAIR / REG_H         # 0.91 (H2): the capital hairline (was SIGN)
CUT = LD.THIN_DIAG / LD.HAIR        # 0.91 (H2): the tail thins to the thin diagonal at its cut; 0.90:
CUT_090 = 1.0                       # 0.90 (C4): the tail's cut across the stroke at the ring's thin, the hairline (was the
                                    # drawn 36.7 / 43)
# 0.84 (Regular pass 6, item 1c): the tail's outer end on the ring's own oval, TAIL_ANGLE degrees round from its
# centre (0 right, counter-clockwise), at TAIL_R of the radius, leaving along the oval's tangent turned TAIL_TURN
# degrees outward. 0.90 (C4): 289 (was 305), solved at the Regular: the white from the tail's end to the a's foot (149.5)
# the mean white between the a and the ring (149.9; 288 gives 153.9 and 290 145.2); 305 left 81 against 174.
# 0.90 (C5b): 288, solved again at C5's ladder (ring 66 / 64 / 53): tail white 139.8 against the mean 139.9 (289 left
# 135.7 against 139.7; 287.5 141.9 / 139.9; 288.5 137.8 / 139.8). The mean itself fell 149.9 > 139.9: the ring and the
# a's strokes are heavier at the new steps, so the white between them is narrower all round.
TAIL_ANGLE, TAIL_R, TAIL_TURN = 303.0, 1.02, 3.0     # 0.91 (H2): 303, the opening to the foot about 25 degrees
CENTRE = 0.0                        # 0.91 (H2): the a's shift off the counter's middle, as a share of the sides' difference
LIFT = 0.0                          # 0.90 (C4): the a centred on the ring (was 0.011 of its height over it; A3: references
                                    # -1.5 to +4.0 off the ring's centre, Crimson Pro +31)
# 0.84 (Regular pass 2): the ring's dive into the a's foot was a spiral (`DIVE`, `_dive`, `_spiral`) in two G2 cubics;
# 0.90 (C4): one quarter from the foot to the right extreme (the middle node was redundant: merge error 2 to 5 units).
# 0.84: the white between the a and the ring one width over and under the a (`EVEN_WHITE`), kept in `construct`
# 0.84 (Regular pass 3, the owner's visual notes, item 5: "the @ looks weird still"; before, "the a can be more centred
# horizontally and the line around it can be a bit more circular overall"). With the white one width all round the
# ring's width followed from the a: 0.943 of its height at the Regular, an upright oval. The ring is now a circle (its
# width ROUND of its height, every master: the references' ring runs 0.941 to 1.012); the a stays centred across the
# counter (the white left of its bowl the white right of its stem), the side whites taking the extra width
ROUND = 1.0
RISE = 0.02                         # the ring's right extremes over its centre, of its height (0.84 pass 2; it was the
                                    # drawn 0.107, 90 over 843: the owner read the right side as protruding)
# the references' medians at their 300 / 400 / 700, placed at Area's stems 55 / 78 / 140
SHARES = {55.0: {"ah": 0.545, "athin": 1.18, "astem": 0.984, "wh": 0.941},
          78.0: {"ah": 0.558, "athin": 1.21, "astem": 0.841, "wh": 0.968},
          140.0: {"ah": 0.597, "athin": 1.26, "astem": 0.778, "wh": 1.012}}


# 0.84 (Regular pass 6, item 1b, the owner: the inner a "reads grey and monoline", stem 66, thins 53): at the Regular
# the a takes its own contrast, the letters' ladder: stem the thick diagonal / figure flat (74), top and bottom the
# lowercase hairline (43, the ring's own thin: share 1.0). Its height stays the references' share ("ah"), so its size
# holds and the counter opens by what the strokes lose. Light and Bold keep the references' shares; the mid master
# reads them on the stem's logarithm as before
# The Light's thin takes the same share (1.0: the Light's a 37 against the references' 43.7), so the a's thin does
# not stand heavier in the Light than in the Regular (audit_rays)
A_OWN = {55.0: {"athin": 1.0}, 140.0: {}, 78.0: {"athin": LD.HAIR / REG_H, "astem": LD.THICK_DIAG / REG_STEM}}
# 0.93 (S1, G7): the Bold's a stem 0.83 of the stem (the references' 0.778 thinned a.ss03's 142 by 27 level against 13
# upright at its 0.97: the counter 0.57 wide over high against a.ss03's 0.52)
A_OWN[140.0]["astem"] = 0.83
# 0.90 (C4): the a's height 0.95 of the x-height at the Regular (A3's reading of the references 0.94 to 1.04; Area's
# was 0.90 with the foot's dive counted, the bowl alone 0.835): as a share of the ring's counter (779)
AH_X, X_HEIGHT = 0.95, 520.0
A_OWN[78.0]["ah"] = AH_X * X_HEIGHT / (TOP - BOTTOM - 2 * REG_H)
# 0.90 (D): the Light and the Bold keep the references' growth of the a's height from the Regular (C4 set only the
# Regular's, so the a stood 0.636 / 0.651 / 0.697 of the counter against the references' 0.545 / 0.558 / 0.597, and
# jumped in size between the masters): each master's share is the Regular's times its reference share over theirs
for _s in (55.0, 140.0):
    A_OWN[_s]["ah"] = A_OWN[78.0]["ah"] * SHARES[_s]["ah"] / SHARES[78.0]["ah"]
# 0.84 pass 6, item 1a: the ring left the a's foot at the a's thin (44: the a's exit stroke, 65, was heavier than the
# ring's right extreme, 59: a lump at 325 to 345 degrees), and swelled from there to the right extreme.
# 0.90 (C4): the stem turns into the ring at its own width and is the ring's right side at the foot's lowest point (the
# a.ss03's own foot thins 78 > 60 there, 0.77 of its stem: 57 on the @'s 74, the sign stroke), so from the foot to the
# right extreme the ring is one weight, no lump and no pinch
FOOT = LD.SIGN / LD.HAIR
# 0.90 (C4): the a's joins on the letters' shares of the stem, as d's bowl (whose a.ss03 this is) and the two-storey a:
# the bowl's top a run-in (`parts.NECK_RUN` 54 / 78, the crotch point's neck), its bottom a branch
# (`parts.NECK_BRANCH` 32 / 78, its true neck). The other way round (A3's proposal) the run-in's crotch stood 48 over
# the foot, under the stem's width, and left no room for the stem to turn into the ring (trial t1)
NECK_TOP = PARTS.NECK_RUN / PARTS.S
NECK_BOT = PARTS.NECK_BRANCH / PARTS.S


def shares(stem):
    ks = sorted(SHARES)
    s = min(max(stem, ks[0]), ks[-1])
    for a, b in zip(ks, ks[1:]):
        if a <= s <= b:
            t = math.log(s / a) / math.log(b / a)
            S0, S1 = dict(SHARES[a], **A_OWN.get(a, {})), dict(SHARES[b], **A_OWN.get(b, {}))
            return {k: S0[k] + (S1[k] - S0[k]) * t for k in S0}
    return dict(SHARES[ks[-1]], **A_OWN.get(ks[-1], {}))


# ------------------------------------------------------------------ readings
def _pts(g):
    return [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]


def readings(font):
    """o's top (the hairline) and this master's a.ss03 (its points, stem, height and hairline)."""
    R = A.readings(font)
    a = _pts(font["a.ss03"])
    c0, c1 = a
    stem = c0[0][0] - c1[9][0]                    # the stem's right edge (node 0) less its left (the counter's 9)
    height = c0[5][1] - c0[11][1]                 # the bowl's outer top less its outer bottom
    hair = (c0[5][1] - c1[6][1] + c1[0][1] - c0[11][1]) / 2      # the bowl's top and bottom strokes
    return {"h": R["h"], "stem": stem, "height": height, "hair": hair, "a": a}


def _mix(R0, R1, t):
    out = {k: R0[k] + (R1[k] - R0[k]) * t for k in ("h", "stem", "height", "hair")}
    out["a"] = [[(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2], p[3]) for p, q in zip(P, Q)]
                for P, Q in zip(R0["a"], R1["a"])]
    return out


# ------------------------------------------------------------------ the a: scaled, its strokes made heavier
MITRE = 1.0


def _mitre(ti, to):
    ni, no = (ti[1], -ti[0]), (to[1], -to[0])
    dot = ni[0] * no[0] + ni[1] * no[1]
    m = ((ni[0] + no[0]) / (1 + dot), (ni[1] + no[1]) / (1 + dot)) if dot > -0.9 else ni
    lm = math.hypot(*m)
    convex = ti[0] * to[1] - ti[1] * to[0] > 0       # a left turn with the ink on the left
    if not convex and lm > MITRE:                   # a crotch's cusp: the mitre held to MITRE (uncapped it ran the
        m = (m[0] * MITRE / lm, m[1] * MITRE / lm)  # Bold crotch 40 units down into a bump); a convex corner keeps
    return m                                        # its true mitre, so a straight edge moves parallel


SHORT = 20.0           # a segment shorter than this (a soft corner's curve, a serif's step, a crotch's short line) is
                       # part of one corner: its nodes move together on that corner's mitre, so the corner keeps its
                       # radius (the C's barb corners grew 7 > 20 between masters otherwise) and nothing crosses (R's
                       # leg crotch in (R) crossed itself)


def embolden(cs, dx, dy):
    """Each on-curve node moves along its outward normal (a corner along its mitre) by dx / 2 level and dy / 2 upright
    shares; its handles move with it. UFO winding (ink on the left of travel). Runs of segments under SHORT move
    as one corner."""
    out = []
    for P in cs:
        n = len(P)
        Q = [list(q) for q in P]
        on = [i for i, q in enumerate(P) if q[2]]
        m_ = len(on)

        def tang_in(i):
            a = P[i - 1]
            q = P[i]
            if math.dist(q[:2], a[:2]) < 1e-6:
                a = P[i - 2]
            return A.unit((q[0] - a[0], q[1] - a[1]))

        def tang_out(i):
            b = P[(i + 1) % n]
            q = P[i]
            if math.dist(q[:2], b[:2]) < 1e-6:
                b = P[(i + 2) % n]
            return A.unit((b[0] - q[0], b[1] - q[1]))
        # groups of nodes joined by short segments
        short = [math.dist(P[on[k]][:2], P[on[(k + 1) % m_]][:2]) < SHORT for k in range(m_)]
        group = list(range(m_))
        for k in range(m_):
            if short[k]:
                g0, g1 = group[k], group[(k + 1) % m_]
                if g0 != g1:
                    group = [g0 if g == g1 else g for g in group]
        delta = {}
        for gid in set(group):
            ks = [k for k in range(m_) if group[k] == gid]
            if len(ks) == m_:
                ks = ks[:1]
            # the run's first node is the one whose previous segment is not short
            first = next((k for k in ks if not short[(k - 1) % m_]), ks[0])
            last = next((k for k in ks if not short[k]), ks[-1])
            ti_, to_ = tang_in(on[first]), tang_out(on[last])
            # the run's turning, summed along its points (two opposite edges, as a serif's end, cross to 0)
            order_ = [first]
            while order_[-1] != last and len(order_) <= m_:
                order_.append((order_[-1] + 1) % m_)
            i_a, i_b = on[order_[0]], on[order_[-1]]
            idx_ = list(range(i_a - 1, i_a + ((i_b - i_a) % n) + 2))
            pl_ = [P[j % n][:2] for j in idx_]
            turn_ = 0.0
            for j in range(1, len(pl_) - 1):
                a_ = (pl_[j][0] - pl_[j - 1][0], pl_[j][1] - pl_[j - 1][1])
                b_ = (pl_[j + 1][0] - pl_[j][0], pl_[j + 1][1] - pl_[j][1])
                if math.hypot(*a_) > 1e-6 and math.hypot(*b_) > 1e-6:
                    turn_ += math.atan2(a_[0] * b_[1] - a_[1] * b_[0], a_[0] * b_[0] + a_[1] * b_[1])
            convex_u = turn_ > math.radians(120)
            if len(ks) == 1:
                m = _mitre(tang_in(on[ks[0]]), tang_out(on[ks[0]]))
                delta[on[ks[0]]] = (m[0] * dx / 2, m[1] * dy / 2)
                continue
            if convex_u:                                # a stroke's end (a serif's end, turning back outward): two
                order = [first]                         # corners, split at the run's longest segment (the end's cut),
                while order[-1] != last:                # each on its own mitre
                    order.append((order[-1] + 1) % m_)
                segl = [math.dist(P[on[order[j]]][:2], P[on[order[j + 1]]][:2]) for j in range(len(order) - 1)]
                cut = max(range(len(segl)), key=lambda j: segl[j]) if segl else 0
                for part in (order[:cut + 1], order[cut + 1:]):
                    if not part:
                        continue
                    m = _mitre(tang_in(on[part[0]]), tang_out(on[part[-1]]))
                    for k in part:
                        delta[on[k]] = (m[0] * dx / 2, m[1] * dy / 2)
                continue
            m = _mitre(ti_, to_)
            for k in ks:
                delta[on[k]] = (m[0] * dx / 2, m[1] * dy / 2)
        for i in on:
            d = delta[i]
            Q[i][0] += d[0]
            Q[i][1] += d[1]
            for j in (i - 1, (i + 1) % n):          # its handles (an off-curve point next to it)
                if not P[j][2]:
                    Q[j][0] += d[0]
                    Q[j][1] += d[1]
        # each curve's handles keep their share of the curve's run (level and upright apart), as a part made longer
        # keeps its pieces (charset.restretch_x): moved with their nodes alone, the a's foot turned boxy (0.74 > 0.87)
        for i, q in enumerate(P):
            if q[2] != "curve" or P[(i - 1) % n][2] is not None or P[(i - 2) % n][2] is not None:
                continue
            a0, b0 = P[(i - 3) % n], q
            a1, b1 = Q[(i - 3) % n], Q[i]
            for j in ((i - 2) % n, (i - 1) % n):
                for k in (0, 1):
                    run0, run1 = b0[k] - a0[k], b1[k] - a1[k]
                    if abs(run0) > 1:
                        Q[j][k] = a1[k] + (P[j][k] - a0[k]) * run1 / run0
        out.append([tuple(q) for q in Q])
    return out


# ------------------------------------------------------------------ the ring's handles
OUT_T, IN_T = 0.57, 0.61            # the bowl's tensions (SKILL: Bowl), the ring's outside and inside


class Ring(A.Chain):
    """A chain whose handles keep the bowl's tension where nothing asks otherwise: least squares on each handle's
    share of its reach, near `tension`; across a smooth node the curvature differs by at most 1.2 (curvecheck's 1.25,
    less a margin); a curve leaving a straight eases off it (at most 0.30 of its mean); no flat place, no inflection."""

    def __init__(self, nodes, kinds, smooth, tension):
        super().__init__(nodes, kinds, smooth)
        self.tension = tension

    def solve(self):
        import numpy as np
        from scipy.optimize import least_squares
        idx = [i for i, k in enumerate(self.kinds) if k == "C"]
        reach = {i: self._reach(i) for i in idx}
        lt = math.log(self.tension)

        def put(x):
            for j, i in enumerate(idx):
                a, b = reach[i]
                self.lens[i] = [a * math.exp(x[2 * j]), b * math.exp(x[2 * j + 1])]

        def res(x):
            put(x)
            S = self.segs()
            out = []
            for j, i in enumerate(idx):
                out += [0.5 * (x[2 * j] - lt), 0.5 * (x[2 * j + 1] - lt)]
                s = S[i]
                dx_, dy_ = s[3][0] - s[0][0], s[3][1] - s[0][1]          # a quarter: evaluate.py's limits on
                if abs(dx_) > 30 and abs(dy_) > 30:                     # each handle's share of its run
                    r0 = abs(s[1][0] - s[0][0]) / abs(dx_) if abs(s[1][1] - s[0][1]) < 1e-6 else abs(s[1][1] - s[0][1]) / abs(dy_)
                    r3 = abs(s[2][0] - s[3][0]) / abs(dx_) if abs(s[2][1] - s[3][1]) < 1e-6 else abs(s[2][1] - s[3][1]) / abs(dy_)
                    out += [10 * max(0.0, 0.33 - min(r0, r3)), 10 * max(0.0, max(r0, r3) - 0.77),
                            30 * max(0.0, max(r0, r3) / max(min(r0, r3), 1e-6) - 1.5)]
                ks = [A.curvature(s, t / 16) for t in range(17)]
                pos, neg = max(ks), min(ks)
                top_ = max(abs(pos), abs(neg)) or 1e-9
                out.append(30 * min(max(pos, 0), max(-neg, 0)) / top_)
                ak = [abs(k) for k in ks]
                dip = max(min(max(ak[:m + 1]), max(ak[m:])) - ak[m] for m in range(17)) / top_
                out.append(20 * max(0.0, dip - 0.04))
            for i, sg in getattr(self, "mono", {}).items():
                # 0.84 pass 2: |k| only rising (sg 1) or only falling (sg -1) along this curve
                ak = [abs(A.curvature(S[i], t / 16)) for t in range(17)]
                top_ = max(ak) or 1e-9
                out.append(getattr(self, "mono_w", 40) * sum(max(0.0, -sg * (b_ - a_)) for a_, b_ in zip(ak, ak[1:])) / top_)
            for n in range(1, len(self.nodes) - 1):
                if not self.smooth[n]:
                    continue
                ka, kb = self.kinds[n - 1], self.kinds[n]
                ka, kb = ("C" if ka == "F" else ka), ("C" if kb == "F" else kb)     # a fixed curve is a curve
                if ka == "C" and kb == "C":
                    k1, k2 = A.curvature(S[n - 1], 1.0), A.curvature(S[n], 0.0)
                    tol = getattr(self, "tight", {}).get(n, 1.2)
                    out.append((30 if n in getattr(self, "tight", {}) else 8) * max(0.0, abs(math.log((abs(k1) + 1e-6) / (abs(k2) + 1e-6))) - math.log(tol)))
                elif ka != kb and (self.kinds[n - 1] != "F" and self.kinds[n] != "F"):
                    s, at = (S[n], 0.0) if kb == "C" else (S[n - 1], 1.0)
                    u0 = A.unit((s[1][0] - s[0][0], s[1][1] - s[0][1]))
                    u1 = A.unit((s[3][0] - s[2][0], s[3][1] - s[2][1]))
                    turn = math.acos(max(-1, min(1, u0[0] * u1[0] + u0[1] * u1[1])))
                    L = sum(math.dist(A.bez(s, t / 24), A.bez(s, (t + 1) / 24)) for t in range(24))
                    out.append(10 * max(0.0, abs(A.curvature(s, at)) / (turn / L + 1e-9) - 0.30))
            return np.array(out)
        x0 = np.array([lt] * (2 * len(idx)))
        r = least_squares(res, x0, bounds=(math.log(0.22), math.log(0.95)), method="trf", diff_step=1e-4,
                          xtol=1e-10, ftol=1e-10, max_nfev=4000)
        put(r.x)
        self.cost = float(np.sum(r.fun ** 2))
        return self.cost


# ------------------------------------------------------------------ 0.91 (H2): the slanted a and its parts
# The owner (0.91): "the @ looks better but maybe it can be redesigned to be more like other open source @'s"; five of
# the seven open-source references (G2, build/r091/G2/meas/at_more.txt) slant their inner a (8 to 16 degrees) and keep
# its spur. The a is Area's a.ss03 with its own spur (q's head: its base SPUR_IN of the stem in from the stem's left
# edge and SPUR_UP of the stem under the top, its tip SPUR_TIP of the stem in from the right edge, read on the master's
# a.ss03), made upright as before, then slanted SLANT degrees about its middle height. A slant is not a shear alone:
#   - the stem is built SLANT's cosine wider level, so across itself it stays the a's stem (THICK_DIAG at the Regular);
#   - a shear keeps level tangents level and every curvature-continuous node so (G2 is kept by any affine map), but a
#     node that was an upright extreme is not one after it: each slides to the slanted bowl's true extreme (the curve
#     beside it cut there, the two pieces either side one curve again, fitted on the sheared curve), and a curve whose
#     tangent now passes upright (the counter running into the stem, the foot leaving it) takes a node there.
SLANT = 0.0                         # 0.93 (S1, G7; the owner: "the @ doesnt look anything like the actual alternate a. i
                                    # dont like how its slanted so much"): upright (0.91 to 0.92: 10). At 0 the slant's
                                    # steps (slide, split_x, ease, ease_off) are not run: the a is a.ss03 node for node
FOOT_IN = 3 * A.SOFT               # 0.91 (H2): the foot's inner turn at most three soft corners (its 100 degree turn under
                                    # pathlint's 40-unit curve, so its upright extreme needs no node in any master)
WHITE_LR = 1.15                     # the whites beside the a over those above and below it (references 0.91 to 1.45)
WIDEN = False                       # 0.93 (S1, G7): the a is not drawn wider to meet WHITE_LR (0.91: x1.10 at the Regular,
                                    # its counter 0.77 wide over high against a.ss03's 0.65: "a leaning o with a stem");
                                    # it keeps a.ss03's proportions and the side whites take the ring's width
SPUR = None                         # read per master (spur_shares)
# 0.93 (S1, G7): the strokes from the a, not from the ring's steps. The a's stem the references' share of the stem as
# before (THICK_DIAG at the Regular); its thins at a.ss03's own contrast in this master (a.ss03's stem over its
# hairline: 1.22 / 1.47 / 2.18 at 300 / 400 / 800; 0.91's thins were the ring's hairline, the Bold's a 1.38); the
# ring's left side STEM_RING under the a's stem, so the a and the ring are one weight; the ring's top and bottom its
# left over RING_C (an O's upright stress, gentle: 0.91's 66 / 53 = 1.25 read nearly monoline); its right side and the
# foot 0.91's shares of the left; the tail's cut 0.91's share of the top. The a's size stays 0.91's (its height a share
# of the counter at the master's hairline)
STEM_RING = 1.07
BRANCH_OWN = True                   # the bottom crotch a.ss03's own (construct)
FOOT_OWN = True                     # the foot's inner turn a.ss03's own (construct)
RING_C = {55.0: 1.35, 78.0: 1.5, 140.0: 1.5}    # the Light's 1.35: its letters' contrast is 1.22, its ring top 37 (1.5
                                                # put it at 34, under every Light hairline)
RIGHT_LEFT = LD.CAP_HAIR / LD.SMALL_STEM        # 58 / 66, 0.91's right over left
FOOT_RIGHT = LD.SIGN / LD.CAP_HAIR              # 64 / 58, 0.91's foot over the right side
CUT_TOP = LD.THIN_DIAG / LD.HAIR                # 48 / 53, 0.91's cut over the top
# 0.94 (F3; A2's audit, build/r094/A2/audit.md item 1: "the ring's right side into the a never thins", 0.80 to 0.88 of
# the stem round the foot and 1.20 where it meets the a's stem; the reference thins to 0.37 at the bottom of the turn):
# the foot's stroke at its lowest point is FOOT_THIN of the master's a stem (was FOOT_RIGHT of the right side, 1.10),
# so the ring falls from its right side to one thin place where it turns into the a and the stem meets it at its own
# width. None: 0.93's foot
FOOT_THIN = 0.42


def ring_c(stem):
    ks = sorted(RING_C)
    s = min(max(stem, ks[0]), ks[-1])
    for a, b in zip(ks, ks[1:]):
        if a <= s <= b:
            t = math.log(s / a) / math.log(b / a)
            return RING_C[a] + (RING_C[b] - RING_C[a]) * t
    return RING_C[ks[-1]]


def spur_shares(a):
    """a.ss03's spur in units of its stem: (base in from the stem's left edge, base under the top, tip in from the
    right edge, the bowl's top curve's tangent at the base, its handle over the curve's chord)."""
    c0, c1 = a
    xr, yt, xl = c0[0][0], c0[0][1], c1[9][0]
    st = xr - xl
    tip, base, h1, top = c0[1], c0[2], c0[3], c0[5]
    d = A.unit((h1[0] - base[0], h1[1] - base[1]))
    return ((base[0] - xl) / st, (yt - base[1]) / st, (xr - tip[0]) / st, d,
            math.dist(base[:2], h1[:2]) / math.dist(base[:2], top[:2]))


def _xt(seg, lo=0.01, hi=0.99):
    """Parameters inside seg where its tangent is upright (x' = 0)."""
    p0, p1, p2, p3 = [q[0] for q in seg]
    a = -p0 + 3 * p1 - 3 * p2 + p3
    b = 2 * (p0 - 2 * p1 + p2)
    c = p1 - p0
    if abs(a) < 1e-9:
        rs = [-c / b] if abs(b) > 1e-9 else []
    else:
        d = b * b - 4 * a * c
        rs = [(-b + math.sqrt(d)) / (2 * a), (-b - math.sqrt(d)) / (2 * a)] if d >= 0 else []
    return sorted(t for t in rs if lo < t < hi)


def _arc(seg, n=24):
    return sum(math.dist(A.bez(seg, k / n), A.bez(seg, (k + 1) / n)) for k in range(n))


def _fit_one(segs, p0, p3, d0, d3):
    import economy as ECO
    import numpy as np
    smp = np.vstack([[A.bez(s, t / 40) for t in range(41)] for s in segs])
    a, b = ECO._fit(smp, np.array(p0, float), np.array(p3, float), np.array(d0, float), np.array(d3, float))
    return (tuple(p0), (p0[0] + d0[0] * a, p0[1] + d0[1] * a), (p3[0] - d3[0] * b, p3[1] - d3[1] * b), tuple(p3))


def _tan(seg, at_end):
    if at_end:
        v = (seg[3][0] - seg[2][0], seg[3][1] - seg[2][1])
        if math.hypot(*v) < 1e-6:
            v = (seg[3][0] - seg[1][0], seg[3][1] - seg[1][1])
    else:
        v = (seg[1][0] - seg[0][0], seg[1][1] - seg[0][1])
        if math.hypot(*v) < 1e-6:
            v = (seg[2][0] - seg[0][0], seg[2][1] - seg[0][1])
    return A.unit(v)


def slide(s1, s2):
    """The node between s1 and s2 (an upright extreme before the slant) slid to the true extreme: the curve holding it
    cut there, the other piece and s2 (or s1) fitted as one curve. Returns (s1', s2')."""
    t2, t1 = _xt(s2), _xt(s1)
    if t2:
        a, b = A.sub(s2, 0, t2[0]), A.sub(s2, t2[0], 1)
        return _fit_one([s1, a], s1[0], a[3], _tan(s1, False), (0.0, math.copysign(1.0, b[1][1] - b[0][1] if abs(b[1][1] - b[0][1]) > 1e-9 else b[3][1] - b[0][1]))), b
    if t1:
        a, b = A.sub(s1, 0, t1[-1]), A.sub(s1, t1[-1], 1)
        return a, _fit_one([b, s2], b[0], s2[3], (0.0, math.copysign(1.0, b[1][1] - b[0][1] if abs(b[1][1] - b[0][1]) > 1e-9 else b[3][1] - b[0][1])), _tan(s2, True))
    return s1, s2


def split_x(seg, least=40.0):
    """seg cut at its upright tangent (one more node), or [seg]. A curve shorter than `least` (pathlint's reach for an
    extreme inside a curve) keeps its extreme: the soft turns at the foot are too short to carry two pieces whole."""
    t = _xt(seg)
    if not t or _arc(seg) < least:
        return [seg]
    a, b = A.sub(seg, 0, t[0]), A.sub(seg, t[0], 1)
    up = (0.0, 1.0 if b[3][1] > a[0][1] else -1.0)
    a = (a[0], a[1], (a[3][0], a[2][1]), a[3])                 # the extreme's handles upright exactly
    b = (b[0], (b[0][0], b[1][1]), b[2], b[3])
    return [a, b]


def ease_off(line_end, seg, nxt):
    """0.91 (H2): a curve leaving a straight at seg[0] (the slanted stem's edge into the counter's bottom): its first
    handle lengthened, its last handle trimmed, the least that leaves its curvature at the join at most EASE_AT of its
    tightest (curvecheck's 0.45, less a margin) and its end's curvature within 1.15 of nxt's start. Returns seg."""
    import numpy as np
    p0, p1, p2, p3 = seg
    u0, u3 = A.unit((p1[0] - p0[0], p1[1] - p0[1])), A.unit((p3[0] - p2[0], p3[1] - p2[1]))
    a0, b0 = math.dist(p0, p1), math.dist(p2, p3)
    kn = abs(A.curvature(nxt, 0.0))
    best = None
    for sa in np.linspace(1.0, 2.0, 41):
        for sb in np.linspace(0.8, 1.2, 33):
            q = (p0, (p0[0] + u0[0] * a0 * sa, p0[1] + u0[1] * a0 * sa), (p3[0] - u3[0] * b0 * sb, p3[1] - u3[1] * b0 * sb), p3)
            sk = [A.curvature(q, t / 40) for t in range(41)]
            ks = [abs(k_) for k_ in sk]
            e = ks[0] / (max(ks) or 1e-9)
            r = max(ks[-1], kn) / max(min(ks[-1], kn), 1e-9)
            turn = min(max(sk), -min(sk)) > 1e-7                 # an inflection (or a flat place) is never taken
            dip = max(min(max(ks[:m + 1]), max(ks[m:])) - ks[m] for m in range(41)) / (max(ks) or 1e-9)
            key = (turn or dip > 0.02, max(0.0, e - EASE_AT) + max(0.0, r - 1.15), abs(sa - 1) + abs(sb - 1))
            if best is None or key < best[0]:
                best = (key, q)
    return best[1]


EASE_AT = 0.30


def ease(line, piece, nxt):
    """A straight running into a curve that turns through an upright extreme (the slanted stem's edge into the
    counter's top): `piece` (from the straight's end to the extreme) built again so it leaves the straight with no
    curvature (curvecheck's eases) and reaches the extreme at `nxt`'s own curvature (no jump): its second handle where
    the straight's line meets the extreme's upright tangent, its first handle on the straight at the distance that gives
    the extreme nxt's curvature, the straight shortened to a handle twice that before it. Returns (line, piece)."""
    L0, L1 = line[0], line[3]
    X = piece[3]
    u = A.unit((L1[0] - L0[0], L1[1] - L0[1]))
    dX = _tan(piece, True)
    kX = abs(A.curvature(nxt, 0.0))
    s_ = A.meet(L1, u, X, (-dX[0], -dX[1]))           # along the straight from its end to the meeting point
    p2 = (L1[0] + u[0] * s_, L1[1] + u[1] * s_)
    b = math.dist(p2, X)
    sn = abs(u[0] * dX[1] - u[1] * dX[0])
    d = 1.5 * kX * b * b / sn
    p1 = (p2[0] - u[0] * d, p2[1] - u[1] * d)
    Ln = (p1[0] - u[0] * 2 * d, p1[1] - u[1] * 2 * d)  # the first handle twice the second's run: whole units keep the
                                                        # join's curvature near none in every master (Light: 0.67 at d)
    if (Ln[0] - L0[0]) * u[0] + (Ln[1] - L0[1]) * u[1] < 10:
        return line, piece
    return (L0, L0, Ln, Ln), (Ln, p1, p2, X)


def fair_join(seg, kE):
    """0.93 (S1): the spur's base round to the bowl's top extreme (seg ends at the extreme, level): its two handle
    lengths, near their drawn ones, the least change that leaves no flat place inside it (|k| falling and rising
    again: the Bold's dipped to 0.39 of its ends) and the extreme within 1.15 of the bowl's own curvature kE."""
    import numpy as np
    p0, p1, p2, p3 = seg
    u1 = A.unit((p1[0] - p0[0], p1[1] - p0[1]))
    u2 = A.unit((p2[0] - p3[0], p2[1] - p3[1]))
    l1, l2 = math.dist(p0, p1), math.dist(p3, p2)
    best = None
    for s1 in np.linspace(0.6, 1.4, 33):
        for s2 in np.linspace(0.8, 2.0, 49):
            q = (p0, (p0[0] + u1[0] * l1 * s1, p0[1] + u1[1] * l1 * s1), (p3[0] + u2[0] * l2 * s2, p3[1] + u2[1] * l2 * s2), p3)
            if (q[2][0] - q[1][0]) * (p3[0] - p0[0]) < 0:          # handles crossed
                continue
            sk = [A.curvature(q, t / 40) for t in range(41)]
            ks = [abs(x) for x in sk]
            top_ = max(ks) or 1e-9
            dip = max(min(max(ks[:m + 1]), max(ks[m:])) - ks[m] for m in range(41)) / top_
            infl = min(max(sk), -min(sk)) > 1e-7
            r = max(ks[-1], kE) / max(min(ks[-1], kE), 1e-9)
            key = (infl or dip > 0.02, max(0.0, r - 1.15), abs(s1 - 1) + abs(s2 - 1))
            if best is None or key < best[0]:
                best = (key, q)
    return best[1]


# 0.94 (A3; the owner: "thick-to-thin transitions subtle, smooth round arcs, the join thin where strokes meet"). After
# F3's foot the widest ink at the junction (the a's stem, its bowl's bottom and the ring's foot) still stood 1.27 / 1.17 /
# 1.07 / 1.02 of the stem at 300 / 400 / 600 / 800 (build/r094/A3/before-after.md): a.ss03's counter turned into the stem
# tangent over 161 units, so the white beside the stem's foot opened far above the crotch and the largest circle there
# reached left of the stem's edge, and the foot's inner turn (a.ss03's 93 units up) opened the right side at the same
# height. At a join of a stem (width w) and a stroke with a neck n, sharp corners leave w + n^2 / 4w: the junction keeps
# its stem's width only where both sides of the stem stay straight to the neck. So, each a share of this master's a
# stem, the same at every master:
#   - CORNER_UP, CORNER_MEET: the counter's lower right turns into the stem as one round quarter that meets the stem's
#     edge at a corner (the inner crotch), CORNER_UP of the a stem over the counter's bottom; its two tangents meet
#     CORNER_MEET of the way in from the bottom extreme, its handles at the inside tension IN_T. Solved (dev trials,
#     A3/tools/jx.py, with the two below): the roundest turn whose junction stays within the stem at 300 with a margin
#     (0.9 / 0.7 left the Bold's turn a straight diagonal; 0.9 / 0.85 rounds it but leaves 0.991 at 300; 0.75, or a
#     run on the counter's level run or on the bowl's thin, left the Bold's turn a flat place and cramped its foot's
#     inner turn).
#   - CROTCH_NECK: the crotch under it solved for the ladder's branch neck (NECK_BOT, parts.NECK_BRANCH 39 / 78), the
#     nearest distance from the crotch to the counter, as every branch (0.93: a.ss03's height, its neck 0.58 / 0.47 /
#     0.38 / 0.32 of the master's stem from 300 to 800, now 0.50 of the a stem at each).
#   - CROTCH_IN: the crotch, where the bowl's outer edge meets the foot's, stands CROTCH_IN of the a stem in from the
#     stem's left edge: below the bowl the stem is already the foot, thinning as it turns into the ring (the stem's
#     left edge does not run on below the crotch as d's does). Solved with the two above: 0.2 left 0.995 of the stem at
#     300; 0.25 leaves 0.987 / 0.936 / 0.885 / 0.861 / 0.845 at 300 / 400 / 600 / 700 / 800 (A3/before-after.md).
#   - FOOT_UP: the foot's inner turn's upright run FOOT_UP of the crotch's height over the foot's inside, so the stem's
#     right edge stays straight past the neck: 1.3, the least that lets the turn leave the straight gently (curvecheck's
#     ease: at 1.0, level with the crotch, the Regular's left at 0.56 of its tightest against 0.45; 1.6 reaches the
#     junction's circle).
# None / 0: 0.93's a (a.ss03's counter, crotch and foot turn)
CORNER_UP = 0.9
CORNER_MEET = 0.8
CROTCH_NECK = NECK_BOT
NECK_HAIR = LD.NECK / LD.HAIR       # and never over the ladder's neck over its hairline (39 / 53) of the a's bowl's bottom,
                                    # so the bowl thins into the join at every weight (the Bold's bowl bottom is 54, 0.46 of
                                    # its a stem: 0.50 put its neck at 59, a swell into the crotch; at the Regular both give 37)
CROTCH_IN = 0.25                    # A3's; A4 (ROUND_JOIN) uses ROUND_CROTCH_IN
FOOT_UP = 1.3
# 0.94 (A4; the owner: "keep refining and smoothening out the curves"; A3's join ended in a sharp corner, the counter's
# 28 / 20 / 12 degree corner on the stem at 300 / 400 / 800 with a radius of 11 to 36 beside it, and at 700 to 800 the
# bowl rose as a diagonal into a crotch 22 to 27 degrees wide). The letter a's own join, measured on B6 (A4/before-after.md):
# its counter runs into the stem tangent, one round turn (rise 1.0 to 3.2 of the stem, its tightest radius 84 to 101);
# its crotch a corner on the stem's edge, the bowl's outer edge arriving 50 degrees over level (opening 39 to 42 degrees
# against the stem's edge at every weight). The @'s a does the same, each a share of this master's a stem or an angle,
# the same at every master:
#   - ROUND_JOIN: the counter's turn into the stem is smooth (round_turn), not A3's corner (`corner`, CORNER_UP).
#   - CROTCH_ANGLE: the bowl's outer edge arrives at the crotch 50 degrees over level (the letter a's), and the bowl's
#     lower right is one round arc from its bottom extreme: the crotch stands where that arc's two tangents are equally
#     long (a circle's), tan(25) of its run over the bottom; its handle at the crotch a circle's share (0.634) of its
#     tangent, the bottom's at the bowl's own curvature (`extreme_handle`), then `fair_join`. (A3's crotch was solved for
#     the neck: at the Bold it stood 0.86 of the stem over the bottom, reached by a diagonal.)
#   - ROUND_CROTCH_IN: the crotch 0.35 of the a stem in from the stem's left edge (0.25 left the Light's junction at
#     1.018 of the stem; 0.4 to 0.6 squeezed the foot's stroke between the crotch and the foot's inner turn into a second
#     thin place at 600 to 800, A2's profile: 3 maxima).
#   - TURN_MIN: the counter's turn rises 1.1 of the a stem over the counter's bottom, more where the branch neck
#     (CROTCH_NECK, NECK_HAIR) asks (the Light: 1.17): the roundest turn whose junction stays inside the stem at 300
#     (1.3 left the Light at 1.002).
#   - TURN_B, TURN_AT: the turn is two curves (round_turn): the counter's bottom extreme moves TURN_B of the turn's run
#     towards the stem (the turn's box 1.9 wide over high at the Light, too flat for one curve to leave the bottom at the
#     bottom's own curvature and still ease off the straight), the bowl's lower left quarter solved again to it, and a
#     node where the turn is TURN_AT of the way round the ellipse that fills its box.
#   - FOOT_ROUND: the foot's inner turn rises at least 1.3 of its own run (with the crotch lower, FOOT_UP alone left the
#     Bold's inner turn a box: 26 up against 46 across).
ROUND_JOIN = True
CROTCH_ANGLE = 50.0
ROUND_CROTCH_IN = 0.35
TURN_MIN = 1.1
TURN_B = 0.2
TURN_AT = 0.65
FOOT_ROUND = 1.3

def neck_height(c1, x, y_lo, want):
    """0.94 (A3): the crotch's height at x whose nearest distance to the counter is `want` (its neck), between the
    bowl's bottom and where the counter meets the stem's edge."""
    pts = []
    n = len(c1)
    on = [i for i, q in enumerate(c1) if q[2]]
    for j, i in enumerate(on):
        e = on[(j + 1) % len(on)]
        sg = [c1[(i + t) % n][:2] for t in range(((e - i) % n) + 1)]
        if len(sg) == 4:
            pts += [A.bez(sg, t / 60) for t in range(61)]
        else:
            pts += [sg[0], sg[-1]]
    d = lambda y: min(math.dist((x, y), q) for q in pts)     # noqa: E731
    a, b = y_lo, c1[10][1]                       # from the bowl's bottom to where the counter leaves the stem's edge
    for _ in range(40):
        m = (a + b) / 2
        if d(m) > want:
            a = m
        else:
            b = m
    return (a + b) / 2


def round_turn(c1, up):
    """0.94 (A4): the counter's turn from its bottom into the stem's edge, `up` over the bottom, smooth on the stem's
    straight (node 10 smooth, as the letter a's counter meets its stem). The bottom extreme moves TURN_B of the turn's
    run towards the stem; the turn is two curves through a node TURN_AT of the way round the ellipse that fills the
    turn's box; the bowl's lower left quarter is solved again to the moved extreme. Handles by the ring's solver (Ring,
    the inside tension IN_T): one curvature across the new node, the bottom extreme and the left extreme (the upper left
    quarter kept), the turn easing off the straight, no flat place, no inflection. Returns the counter's 16 points."""
    c1 = [list(q) for q in c1]
    b0, e = c1[0], c1[10]
    b = (b0[0] + TURN_B * (e[0] - b0[0]), b0[1])
    T = (e[0], b[1] + up)
    W, H = T[0] - b[0], T[1] - b[1]
    ph = math.radians(TURN_AT * 90)
    M = (b[0] + W * math.cos(ph), T[1] - H * math.sin(ph))
    dM = A.unit((-W * math.sin(ph), -H * math.cos(ph)))
    q3, q4, q5, q6 = c1[3], c1[4], c1[5], c1[6]
    top = (c1[9][0], c1[9][1])
    ch = Ring([(top, (0.0, -1.0)), (T, (0.0, -1.0)), (M, dM), (b, (-1.0, 0.0)), ((q3[0], q3[1]), (0.0, 1.0)),
               ((q6[0], q6[1]), (1.0, 0.0))],
              ["L", "C", "C", "C", "F"], [False, True, True, True, True, False], IN_T)
    ch.lens[4] = [math.dist(q3[:2], q4[:2]), math.dist(q6[:2], q5[:2])]
    ch.tight = {2: 1.1, 3: 1.1, 4: 1.15}
    ch.solve()
    S = ch.segs()
    s1, s2, s3 = S[1], S[2], S[3]
    out = [[b[0], b[1], "curve", True], list(s3[1]) + [None, False], list(s3[2]) + [None, False]] + c1[3:10] + \
          [[T[0], T[1], "line", True], list(s1[1]) + [None, False], list(s1[2]) + [None, False],
           [M[0], M[1], "curve", True], list(s2[1]) + [None, False], list(s2[2]) + [None, False]]
    return [tuple(q) for q in out]


def counter_dist(c1, K):
    """0.94 (A4): the nearest distance from K to the counter (points as construct's c1)."""
    pts = []
    n = len(c1)
    on = [i for i, q in enumerate(c1) if q[2]]
    for j, i in enumerate(on):
        e = on[(j + 1) % len(on)]
        sg = [c1[(i + t) % n][:2] for t in range(((e - i) % n) + 1)]
        if len(sg) == 4:
            pts += [A.bez(sg, t / 80) for t in range(81)]
        else:
            pts += [(sg[0][0] + (sg[-1][0] - sg[0][0]) * t / 20, sg[0][1] + (sg[-1][1] - sg[0][1]) * t / 20) for t in range(21)]
    return min(math.dist(K, q) for q in pts)


def corner(c1, up):
    """0.94 (A3): the counter's turn from its bottom extreme (node 0) into the stem's edge (node 10), `up` over the
    bottom, one quarter whose tangents meet CORNER_MEET of its level run in from the extreme; node 10 a corner (the
    inner crotch); the straight from the counter's right extreme (node 9) down to it grows by what the turn gives up."""
    c1 = [list(q) for q in c1]
    b, e, h1, h2 = c1[0], c1[10], c1[11], c1[12]
    e[1] = b[1] + up
    M = (b[0] + CORNER_MEET * (e[0] - b[0]), b[1])
    # the handle at the bottom extreme solved for the counter's own curvature there (the quarter before it), as
    # parts.bowl's BOWL_EXTREME_ONE, never past the tangents' meeting point; the corner's handle the share of its reach
    # nearest the inside tension IN_T that leaves no flat place inside the turn (its curvature only falling from the
    # corner to the extreme: at IN_T the Light's fell to a radius of 272 and rose to 146 again)
    p1, p2 = c1[1], c1[2]
    kb = (2 / 3) * abs(p2[1] - b[1]) / max(abs(p1[0] - b[0]), 1e-6) ** 2
    best = None
    for j in range(0, 66):
        s_ = 0.30 + 0.01 * j
        q1 = (e[0] + s_ * (M[0] - e[0]), e[1] + s_ * (M[1] - e[1]))
        for f_ in (1.0, 0.97, 1.03, 0.94, 1.06, 0.91, 1.09):    # the extreme's curvature within 1.2x of the counter's
            L_ = min(f_ * math.sqrt((2 / 3) * abs(q1[1] - b[1]) / kb), M[0] - b[0])
            sg = ((e[0], e[1]), q1, (b[0] + L_, b[1]), (b[0], b[1]))
            ks = [abs(A.curvature(sg, t / 40)) for t in range(41)]
            rise = max(max(0.0, ks[i + 1] - ks[i]) for i in range(40)) / (max(ks) or 1e-9)
            key = (round(rise, 3), abs(f_ - 1), abs(s_ - IN_T))
            if best is None or key < best[0]:
                best = (key, q1, L_)
    _, q1, L_ = best
    h1[0], h1[1] = q1
    h2[0], h2[1] = b[0] + L_, b[1]
    e[3] = False
    return [tuple(q) for q in c1]


# ------------------------------------------------------------------ the construction
def construct(R, nudge=0.0):
    """R: readings (this master's, or mixed). Returns ([outer segments, counter points], info).
    0.90 (C4): the a's joins, top and foot constructed from Area's parts (module docstring, last paragraph).
    0.91 (H2): the a slanted with its spur; the ring's right side the capital hairline; the tail to TAIL_ANGLE, thinning
    to the thin diagonal at its cut."""
    sh = shares(R["stem"])
    h = R["h"]
    H = TOP - BOTTOM
    upright = abs(SLANT) < 1e-9
    kx = math.tan(math.radians(SLANT))
    ah = sh["ah"] * (H - 2 * h)                   # 0.93 (S1): the a's size 0.91's (on the hairline, not the new top)
    astem = sh["astem"] * R["stem"] / math.cos(math.radians(SLANT))   # level: across the slanted stem it is the step
    athin = astem * R["hair"] / R["stem"]         # 0.93 (S1): a.ss03's contrast (0.91: sh["athin"] * h)
    tl = astem * math.cos(math.radians(SLANT)) / STEM_RING
    tt = tb = tl / ring_c(R["stem"])
    tr = RIGHT_LEFT * tl
    k = (ah - athin) / (R["height"] - R["hair"])
    dy = athin - k * R["hair"]
    # 0.91 (H2): the a's width solved so the whites beside it are WHITE_LR of those over and under it (0.90's stood
    # 1.26: 166 against 132): its bowl and stem drawn that much wider level (a_w = s k (w0 - stem) + the @'s stem)
    w0 = R["a"][0][0][0] - R["a"][0][8][0]
    white_tb = ((H - tt - tb) - ah) / 2
    Wd0 = ROUND * H
    s_w = max(1.0, (Wd0 - tl - tr - 2 * WHITE_LR * white_tb - astem) / (k * (w0 - R["stem"]))) if WIDEN else 1.0
    dx = astem - k * s_w * R["stem"]
    a = [[(q[0] * k * s_w, q[1] * k) + tuple(q[2:]) for q in P] for P in R["a"]]
    a = embolden(a, dx, dy)
    c0 = a[0]
    a_w = c0[0][0] - c0[8][0]                    # bowl's left extreme to the stem's right edge (at the a's middle: the
    white = ((H - tt - tb) - ah) / 2              # slant turns about it, so the a's ink there stays centred)
    Wd = max(tl + white + a_w + white + tr, ROUND * H) if not upright else ROUND * H    # 0.93 (S1): the ring's size
                                                                                     # fixed (the Bold's a, 4 over)
    white = (Wd - tl - tr - a_w) / 2
    cx, cy = Wd / 2, (TOP + BOTTOM) / 2
    ox = tl + white - c0[8][0] + CENTRE * (tr - tl) / 2 + nudge
    oy = cy + LIFT * H - (c0[5][1] + c0[11][1]) / 2
    a = [[(q[0] + ox, q[1] + oy) + tuple(q[2:]) for q in P] for P in a]
    c0, c1 = a
    y_kj = None
    crotch_in = ROUND_CROTCH_IN if ROUND_JOIN else CROTCH_IN
    if ROUND_JOIN:
        # 0.94 (A4): the crotch where the bowl's lower right, one round arc arriving CROTCH_ANGLE over level, meets
        # the stem; the counter's turn TURN_MIN of the a stem up, higher where the branch neck asks
        xk_ = c1[10][0] + crotch_in * astem
        Eb_ = (c0[11][0], c0[11][1])
        y_kj = Eb_[1] + (xk_ - Eb_[0]) * math.tan(math.radians(CROTCH_ANGLE) / 2)
        want = min(CROTCH_NECK * astem, NECK_HAIR * athin)
        lo, hi = TURN_MIN * astem, (c1[9][1] - c1[0][1]) * 0.9
        if counter_dist(round_turn(c1, lo), (xk_, y_kj)) < want:
            for _ in range(16):
                m_ = (lo + hi) / 2
                if counter_dist(round_turn(c1, m_), (xk_, y_kj)) < want:
                    lo = m_
                else:
                    hi = m_
            lo = hi
        c1 = round_turn(c1, lo)
        a = [c0, c1]
    elif CORNER_UP is not None:
        c1 = corner(c1, CORNER_UP * astem)
        a = [c0, c1]
    ym = (c0[5][1] + c0[11][1]) / 2               # the slant turns about the a's middle height
    S = lambda p: (p[0] + (p[1] - ym) * kx, p[1])                          # noqa: E731
    Sd = lambda d: A.unit((d[0] + d[1] * kx, d[1]))                        # noqa: E731
    pt = lambda i: (c0[i][0], c0[i][1])                                    # noqa: E731
    qt = lambda i: (c1[i][0], c1[i][1])                                    # noqa: E731
    D, U, L, Rt = (0.0, -1.0), (0.0, 1.0), (-1.0, 0.0), (1.0, 0.0)
    xr, xl = c0[27][0], c1[10][0]
    yt = c0[0][1]
    Et, Eb = pt(5), pt(11)
    bowl_l = ((pt(5), pt(6), pt(7), pt(8)), (pt(8), pt(9), pt(10), pt(11)))
    lv = (PARTS.LEAVE[0] * k, PARTS.LEAVE[1] * k)

    def extreme_handle(E, h2, kE, K):
        L_ = math.sqrt((2 / 3) * abs(h2[1] - E[1]) / kE)
        x_meet = K[0] + (E[1] - K[1]) * (h2[0] - K[0]) / (h2[1] - K[1]) if abs(h2[1] - K[1]) > 1e-9 else E[0] + L_
        return (min(E[0] + L_, x_meet), E[1])

    # ---- the stem's top: a.ss03's own spur (q's head), on this stem
    sp_in, sp_up, sp_tip, sp_d, sp_l = spur_shares(R["a"])
    stw = xr - xl
    Sb = (xl + sp_in * stw, yt - sp_up * stw)
    Tl = (xr - sp_tip * stw, yt)
    k_top = abs(A.curvature(bowl_l[0], 0.0))
    h2t = (Sb[0] + sp_d[0] * sp_l * math.dist(Sb, Et), Sb[1] + sp_d[1] * sp_l * math.dist(Sb, Et))
    seg_top = (Sb, h2t, extreme_handle(Et, h2t, k_top, Sb), Et)
    if upright:
        seg_top = fair_join(seg_top, k_top)
    # ---- the bottom crotch: a branch (C4)
    near_bot = (qt(10), qt(11), qt(12), qt(0))
    k_bot = abs(A.curvature(bowl_l[1], 1.0))

    def branch(y):
        K = (xl, y)
        h2 = (xl - lv[0], y - lv[1])
        return [K, h2, extreme_handle(Eb, h2, k_bot, K), Eb]
    xk = xl + crotch_in * astem
    if BRANCH_OWN:
        # 0.93 (S1, G7): the bottom crotch a.ss03's own: its height over the bowl's outer bottom, its handle and the
        # bottom's handle, scaled with the a (the solved branch put the Bold's handle 16 under the bowl: an inflection)
        a0_ = R["a"][0]
        y_kb = Eb[1] + k * (a0_[14][1] - a0_[11][1])
        Kb0 = (xl, y_kb)
        if y_kj is not None:
            y_kb = y_kj
        elif CROTCH_NECK is not None:
            y_kb = neck_height(c1, xk, Eb[1], min(CROTCH_NECK * astem, NECK_HAIR * athin))
        # 0.94 (A3): a.ss03's crotch handle stretched with the branch's run, level and upright apart (a part made
        # longer keeps its pieces): moved to the new crotch unstretched, its line met the bottom's level 70 units short
        # and pinched the Bold's bottom extreme (curvature 1.71x across it)
        sx_, sy_ = (xk - Eb[0]) / (xl - Eb[0]), (y_kb - Eb[1]) / (Kb0[1] - Eb[1])
        h2_ = (xk + k * (a0_[13][0] - a0_[14][0]) * sx_, y_kb + k * (a0_[13][1] - a0_[14][1]) * sy_)
        sb_ = [(xk, y_kb), h2_, extreme_handle(Eb, h2_, k_bot, (xk, y_kb)), Eb]   # the extreme's handle at the bowl's
                                                                                    # curvature (parts.bowl)
        if y_kj is not None:                     # 0.94 (A4): the bowl's lower right one round arc into the crotch
            th_k = math.radians(CROTCH_ANGLE)
            K_ = (xk, y_kb)
            mk = (y_kb - Eb[1]) / math.sin(th_k)                       # the crotch to the tangents' meeting point
            h2_ = (xk - math.cos(th_k) * 0.634 * mk, y_kb - math.sin(th_k) * 0.634 * mk)
            sb_ = list(fair_join((K_, h2_, extreme_handle(Eb, h2_, k_bot, K_), Eb), k_bot))
    else:
        y_kb = PARTS.solve_true(branch, near_bot, NECK_BOT * (astem * math.cos(math.radians(SLANT))), Eb[1] + 20, qt(10)[1] - 20)
        sb_ = branch(y_kb)
        Kb0 = (xl, y_kb)
    Kb = (xk, y_kb)
    seg_bot = (sb_[3], sb_[2], sb_[1], sb_[0])
    # ---- the foot (C4): two quarters on one centre, from the stem to the foot's lowest point level with the bowl's
    wf_ = FOOT_RIGHT * tr                          # bottom; built upright, slanted with the a (0.93: 0.91's share of the
                                                   # right side, FOOT * h before)
    if FOOT_THIN:                                  # 0.94 (F3): the ring's one thin place at the turn into the a
        wf_ = FOOT_THIN * R["stem"]
    r_in = min(max((y_kb - Eb[1]) - wf_, A.SOFT), FOOT_IN)
    r_up = r_in
    if FOOT_OWN:
        # 0.93 (S1, G7): the foot's inner turn a.ss03's own (from the stem's edge at its node 27 round to the foot's
        # inner bottom at 24, scaled with the a: 49 across and 102 up at the Regular), not a soft corner (0.91: 7 to 21,
        # the white between the stem and the ring pinched to a point at its bottom)
        a0_ = R["a"][0]
        r_in, r_up = k * (a0_[24][0] - a0_[27][0]), k * (a0_[27][1] - a0_[24][1])
    ys0 = Eb[1] + wf_ + r_up                        # 0.93's foot turn
    if FOOT_UP is not None:                       # 0.94 (A3): the inner turn starts FOOT_UP of the way from the
        r_up = max(FOOT_UP * (y_kb - (Eb[1] + wf_)), A.SOFT)     # foot's inside up to the crotch
        if FOOT_ROUND and ROUND_JOIN:
            r_up = max(r_up, FOOT_ROUND * r_in)
    foot = (xr + r_in, Eb[1])
    fi = (foot[0], foot[1] + wf_)
    ys = fi[1] + r_up
    # ---- the slant: every part of the a
    shs = lambda sg: tuple(S(p) for p in sg)                               # noqa: E731
    seg_top, seg_bot = shs(seg_top), shs(seg_bot)
    b0, b1 = slide(shs(bowl_l[0]), shs(bowl_l[1])) if not upright else bowl_l
    Kb_, foot_, fi_, Sb_, Tl_ = S(Kb), S(foot), S(fi), S(Sb), S(Tl)
    top_r, ys_ = S((xr, yt)), S((xr, ys))
    Kb0_, ys0_ = S(Kb0), S((xr, ys0))
    sD = Sd(D)
    # the counter: its point list as segments, slanted, its left extreme slid, the curve into the stem cut upright
    import symbols as _SY
    cseg = [(kd, shs(sg)) for kd, sg, _sm in _SY._segs_of(list(c1))]
    ci = [i for i, (kd, _s) in enumerate(cseg) if kd == "C"]
    # the counter's left extreme: the node whose two curves meet with an upright tangent before the slant
    def upright_at(i):
        kd, sg = cseg[i]
        return kd == "C" and cseg[(i + 1) % len(cseg)][0] == "C" and abs(_tan(sg, True)[0] - Sd(U)[0] * math.copysign(1, _tan(sg, True)[1])) < 0.02
    for i in range(len(cseg)):
        if upright_at(i) and not upright:
            j = (i + 1) % len(cseg)
            s1, s2 = slide(cseg[i][1], cseg[j][1])
            cseg[i], cseg[j] = ("C", s1), ("C", s2)
    out_c = []
    for kd, sg in cseg:
        if kd == "C" and not upright:
            for p_ in split_x(sg):
                out_c.append(("C", p_))
        else:
            out_c.append((kd, sg))
    # the straight (the stem's edge) into the curve that turns through the counter's right extreme: eased
    rv = lambda sg: (sg[3], sg[2], sg[1], sg[0])                           # noqa: E731
    n_ = len(out_c) if not upright else 0         # 0.93 (S1): upright, the counter is a.ss03's (no eases)
    for i in range(n_):
        kd, sg = out_c[i]
        if kd != "L":
            continue
        a_, b_ = out_c[(i - 1) % n_], out_c[(i - 2) % n_]
        if a_[0] == "C" and b_[0] == "C" and abs(_tan(a_[1], False)[0]) < 1e-6:
            ln, pc = ease(rv(sg), rv(a_[1]), rv(b_[1]))
            out_c[i], out_c[(i - 1) % n_] = ("L", rv(ln)), ("C", rv(pc))
        a_, b_ = out_c[(i + 1) % n_], out_c[(i + 2) % n_]
        if a_[0] == "C" and b_[0] == "C" and abs(_tan(a_[1], True)[0]) < 1e-6:
            ln, pc = ease(sg, a_[1], b_[1])
            out_c[i], out_c[(i + 1) % n_] = ("L", ln), ("C", pc)
    for i in range(n_):
        kd, sg = out_c[i]
        if kd != "L":
            continue
        a_, b_ = out_c[(i + 1) % n_], out_c[(i + 2) % n_]
        if a_[0] == "C" and b_[0] == "C" and abs(_tan(a_[1], True)[0]) > 1e-6:
            out_c[(i + 1) % n_] = ("C", ease_off(sg[3], a_[1], b_[1]))
        a_, b_ = out_c[(i - 1) % n_], out_c[(i - 2) % n_]
        if a_[0] == "C" and b_[0] == "C" and abs(_tan(a_[1], False)[0]) > 1e-6:
            out_c[(i - 1) % n_] = ("C", rv(ease_off(sg[0], rv(a_[1]), rv(b_[1]))))
    counter = A.to_points(out_c)
    # ---- the ring
    ry = cy + RISE * H
    Po = {"r": (Wd, ry), "t": (cx, TOP), "l": (0.0, cy), "b": (cx, BOTTOM)}
    Pi = {"r": (Wd - tr, ry), "t": (cx, TOP - tt), "l": (tl, cy), "b": (cx, BOTTOM + tb)}
    th_ = math.radians(TAIL_ANGLE)
    rx_, ry_ = Wd / 2, H / 2
    T1 = (cx + TAIL_R * rx_ * math.cos(th_), cy + TAIL_R * ry_ * math.sin(th_))
    tg = A.unit((-rx_ * math.sin(th_), ry_ * math.cos(th_)))
    tt_ = math.radians(-TAIL_TURN)
    td = (tg[0] * math.cos(tt_) - tg[1] * math.sin(tt_), tg[0] * math.sin(tt_) + tg[1] * math.cos(tt_))
    nt = (-td[1], td[0])
    T2 = (T1[0] + nt[0] * CUT_TOP * tt, T1[1] + nt[1] * CUT_TOP * tt)     # 0.93 (S1): on the ring's top (CUT * h)
    def rings(kb, y_s, fixed=None):
        P = Ring([(kb, sD), (foot_, Rt), (Po["r"], U), (Po["t"], L), (Po["l"], D), (Po["b"], Rt), (T1, td)],
                 ["C"] * 6, [False, True, True, True, True, True, False], OUT_T)
        P.tight = {2: 1.05}
        Q = Ring([(top_r, sD), (y_s, sD), (fi_, Rt), (Pi["r"], U), (Pi["t"], L), (Pi["l"], D), (Pi["b"], Rt), (T2, td)],
                 ["L"] + ["C"] * 6, [False, True, True, True, True, True, True, False], IN_T)
        Q.tight = {3: 1.1, 6: 1.05}
        if upright:
            Q.mono = {6: 1}                       # 0.93 (S1): the inner edge into the tail only tightens (no flat between the masters)
        if fixed:                                 # 0.94 (A3): the ring past the foot as solved from 0.93's joins
            for i in range(1, 6):
                P.kinds[i], P.lens[i] = "F", list(fixed[0][i])
            for i in range(2, 7):
                Q.kinds[i], Q.lens[i] = "F", list(fixed[1][i])
        P.solve()
        if not fixed:
            for qi, pi in ((3, 2), (4, 3), (5, 4)):
                ra, rb = P._reach(pi)
                qa, qb = Q._reach(qi)
                Q.kinds[qi] = "F"
                Q.lens[qi] = [P.lens[pi][0] / ra * qa, P.lens[pi][1] / rb * qb]
        Q.solve()
        return P, Q
    P, Q = rings(Kb0_, ys0_)
    if (Kb_, ys_) != (Kb0_, ys0_):
        # 0.94 (A3): the ring is solved at 0.93's crotch and foot turn, then only its two segments at the junction (the
        # outer edge from the crotch to the foot, the inner from the stem's edge to the foot's inside) are solved again
        # at the new ones, so the ring itself (and the a's clearance from it) is 0.93's
        P, Q = rings(Kb_, ys_, ([list(l_) if l_ else None for l_ in P.lens], [list(l_) if l_ else None for l_ in Q.lens]))
    sP, sQ = P.segs(), Q.segs()
    if not upright:
        sP = split_x(sP[0]) + list(sP[1:])        # the foot's outside leaves the slanted stem: a node where it is upright
    qkinds = list(Q.kinds)
    sQ2, qk2 = [], []
    for kd, sg in zip(qkinds, sQ):
        sQ2.append(sg); qk2.append(kd)            # the foot's inside keeps its turn one soft curve (r_in, FOOT_IN)
    # ---- one contour: the spur's base round the bowl's top, the bowl, the branch to the bottom crotch, the ring's outer
    # edge to the tail's cut, its inner edge back to the stem, up the stem, the spur's tip, its edge down to the base
    outer = [("C", seg_top), ("C", b0), ("C", b1), ("C", seg_bot)]
    outer += [("C", s_) for s_ in sP]
    k_cut = len(outer)
    outer.append(("L", (T1, T1, T2, T2)))
    for kind, s_ in reversed(list(zip(qk2, sQ2))):
        outer.append(("L" if kind == "L" else "C", (s_[3], s_[2], s_[1], s_[0])))
    outer.append(("L", (top_r, top_r, Tl_, Tl_)))
    outer.append(("L", (Tl_, Tl_, Sb_, Sb_)))
    outer = A.soft_cut(outer, k_cut, A.SOFT)
    info = {"k": k, "dx": dx, "dy": dy, "width": Wd, "ring": (tl, tr, tt, tb), "a_stem": astem,
            "a_thin": athin, "a_h": ah, "a_wide": s_w, "white": (white, white), "shares": sh,
            "crotches": (Sb[1], y_kb), "crotch_x": xk, "foot": foot, "stem": (xl, xr, yt)}
    ring_in = [A.bez(sg, t / 40) for sg in sQ2[2:] for t in range(41)]      # the ring's inside, past the foot
    info["clear"] = min(math.dist(p, q) for p in (top_r, Tl_) for q in ring_in)
    info["nudge"] = nudge
    return outer, counter, info


# 0.91 (H2): the slant carries the stem's top right by its height over the a's middle times tan(SLANT); at the Bold the
# spur's tip reached the ring (trial t1: the white between the a and the ring cut in two from 730). Where the stem's
# top stands nearer the ring's inside than CLEAR of the ring's hairline (the Regular's own 0.43: 23 units) the a moves
# left the difference (`nudge`): the Bold's a 45 left of the middle (the references with a slanted a stand theirs left
# too: white left / right 118 / 159, 111 / 139, 137 / 168). Widening the ring instead took 106 units at the Bold (its
# width 1.12 of its height). The Regular and the Light are clear and stay centred
CLEAR = 0.43


def construct_clear(R):
    out = construct(R)
    for _ in range(4):
        want = CLEAR * R["h"]
        if out[2]["clear"] >= want - 0.5:
            break
        out = construct(R, out[2]["nudge"] - (want - out[2]["clear"]))
    return out


# 0.82 to 0.89: the a's two crotches were filleted (`FILLET` 0.30 of its stem, one cubic at 0.55 of the chord): the
# fillets made curvature jumps of 8.2, 3.8 and 2.2 (A3). 0.90 (C4): each crotch a corner on the stem's edge, solved
# (construct); `_cut` stays for symbols.py


def _cut(seg, r, at_end):
    """A cubic cut back by arc length r from its end (at_end) or start: (the kept part, the cut point, the unit tangent
    at the cut, pointing along the curve's direction)."""
    N = 400
    pts = [A.bez(seg, k / N) for k in range(N + 1)]
    run = 0.0
    rng = range(N, 0, -1) if at_end else range(N)
    for k in rng:
        a, b = (pts[k], pts[k - 1]) if at_end else (pts[k], pts[k + 1])
        run += math.dist(a, b)
        if run >= r:
            t = (k - 1) / N if at_end else (k + 1) / N
            break
    else:
        t = 0.0 if at_end else 1.0
    kept = A.sub(seg, 0.0, t) if at_end else A.sub(seg, t, 1.0)
    e = 1e-4
    p0, p1 = A.bez(seg, max(0.0, t - e)), A.bez(seg, min(1.0, t + e))
    return kept, A.bez(seg, t), A.unit((p1[0] - p0[0], p1[1] - p0[1]))


def outline(R):
    outer, counter, info = construct_clear(R)
    P = A.to_points(outer)
    if A.signed_area(P) < 0:
        P = A._reverse(P)
    C = [[round(q[0]), round(q[1]), q[2], q[3]] for q in counter]
    if A.signed_area(C) > 0:
        C = A._reverse(C)
    cs = [line_handles(P), line_handles([list(q) for q in C])]
    cs = even(cs)
    if RING_KEEP and ROUND_JOIN:
        cs = keep_ring(R, cs)
    if ROUND_JOIN:
        C_ = cs[1]
        for i_ in (12, 15, 12, 15, 12):          # the new node and the bottom extreme share a curve: by turns
            C_ = even_node(C_, i_)
        cs = [cs[0], C_]
    return cs, info


def even_node(P, i, reach=4):
    """0.94 (A4): one curvature across the smooth node i between two curves on whole units: of the whole-unit places
    within `reach` of its two handles (along its axis at an extreme) that keep them on one line through the node (under 1 degree), the pair with the
    nearest curvatures and no inflection (the counter's new node: rounding and `even` left it at 1.3 to 1.9x)."""
    n = len(P)
    q = P[i]
    if not (q[2] and q[3]) or P[i - 1][2] is not None or P[(i + 1) % n][2] is not None:
        return P
    sa = lambda h: ((q[0], q[1]), h, P[i - 2][:2], P[i - 3][:2])                       # noqa: E731
    sb = lambda h: ((q[0], q[1]), h, P[(i + 2) % n][:2], P[(i + 3) % n][:2])          # noqa: E731
    infl = lambda s_: (lambda ks: min(max(ks), -min(ks)) > 1e-7)([A.curvature(s_, t / 20) for t in range(21)])  # noqa: E731
    best = None
    ha, hb = P[i - 1], P[(i + 1) % n]
    level = abs(ha[1] - q[1]) < 0.5 and abs(hb[1] - q[1]) < 0.5         # an extreme keeps its handles on its axis
    upright = abs(ha[0] - q[0]) < 0.5 and abs(hb[0] - q[0]) < 0.5
    rx = range(0, 1) if upright else range(-reach, reach + 1)
    ry = range(0, 1) if level else range(-reach, reach + 1)
    for dx in rx:
        for dy in ry:
            ca = (ha[0] + dx, ha[1] + dy)
            ua = (ca[0] - q[0], ca[1] - q[1])
            la = math.hypot(*ua)
            if la < 2:
                continue
            for ex in rx:
                for ey in ry:
                    cb = (hb[0] + ex, hb[1] + ey)
                    ub = (cb[0] - q[0], cb[1] - q[1])
                    lb = math.hypot(*ub)
                    if lb < 2:
                        continue
                    g1 = math.degrees(math.acos(max(-1, min(1, -(ua[0] * ub[0] + ua[1] * ub[1]) / (la * lb)))))
                    if g1 > 1.0:
                        continue
                    s1, s2 = sa(ca), sb(cb)
                    k1, k2 = abs(A.curvature(s1, 0.0)), abs(A.curvature(s2, 0.0))
                    r = max(k1, k2) / max(min(k1, k2), 1e-9)
                    key = (infl(s1) or infl(s2), round(r, 2) > 1.15, r + 0.05 * (abs(dx) + abs(dy) + abs(ex) + abs(ey)))
                    if best is None or key < best[0]:
                        best = (key, ca, cb)
    if best is None:
        return P
    P = [list(x) for x in P]
    P[i - 1][0], P[i - 1][1] = best[1]
    P[(i + 1) % n][0], P[(i + 1) % n][1] = best[2]
    return [tuple(x) for x in P]


# 0.94 (A4): the ring is 0.93's. `construct` solves it at 0.93's joins and re-solves only its two junction segments, but
# `even` (loops.even_nodes, rounds over every smooth node of the contour) carried the new joins' curvatures round the
# ring: its inner edge moved up to 3.0 units at the mid master and 2.1 at the Bold (A3/before-after.md). So the ring's
# nodes and handles from its right extreme round to its inner right extreme (outer contour points RING_PTS) are taken
# from the same construction run at 0.93's joins and evened, where that leaves no more curvecheck faults.
RING_KEEP = True
RING_PTS = range(17, 49)
_JOINS_093 = {"ROUND_JOIN": False, "CORNER_UP": None, "CROTCH_NECK": None, "FOOT_UP": None, "CROTCH_IN": 0.0}


def keep_ring(R, cs):
    import curvecheck as K
    g = globals()
    old = {k: g[k] for k in _JOINS_093}
    try:
        g.update(_JOINS_093)
        outer, counter, _ = construct_clear(R)
        P = A.to_points(outer)
        if A.signed_area(P) < 0:
            P = A._reverse(P)
        C = [[round(q[0]), round(q[1]), q[2], q[3]] for q in counter]
        if A.signed_area(C) > 0:
            C = A._reverse(C)
        ref = even([line_handles(P), line_handles([list(q) for q in C])])
    finally:
        g.update(old)
    if len(ref[0]) != len(cs[0]) or [q[2] for q in ref[0]] != [q[2] for q in cs[0]]:
        return cs
    new = [list(cs[0]), cs[1]]
    for i in RING_PTS:
        new[0][i] = ref[0][i]
    yr = (-1000, 2000)
    if len(K.report("at", new, yr)[0]) <= len(K.report("at", cs, yr)[0]):
        return new
    return cs


def line_handles(P):
    """0.91 (H2): a curve's handle at a smooth node into a slanted straight on the whole-unit point nearest its ideal
    length that lies on the straight's line (to_points rounds it, and a short handle rounded leaves the line by 2 deg)."""
    P = [list(q) for q in P]
    n = len(P)
    for i, q in enumerate(P):
        if not (q[2] and q[3]):
            continue
        a, b = P[i - 1], P[(i + 1) % n]
        if (a[2] is None) == (b[2] is None):
            continue
        h, o = (a, b) if a[2] is None else (b, a)
        if o[2] != "line" and not (o is b and b[2] == "line"):
            continue
        d = A.unit((q[0] - o[0], q[1] - o[1]))
        L = math.dist(h[:2], q[:2])
        best = None
        for dx in range(-3, 4):
            for dy in range(-3, 4):
                c = (round(h[0]) + dx, round(h[1]) + dy)
                v = (c[0] - q[0], c[1] - q[1])
                lv = math.hypot(*v)
                if lv < 1:
                    continue
                off = abs(math.degrees(math.asin(max(-1, min(1, (v[0] * d[1] - v[1] * d[0]) / lv)))))
                if v[0] * d[0] + v[1] * d[1] <= 0:
                    continue
                import pathlint as _PL                    # a handle past the handles' meeting point is never taken
                sg = ((P[i - 3][0], P[i - 3][1]), (P[i - 2][0], P[i - 2][1]), c, (q[0], q[1])) if h is a else \
                     ((q[0], q[1]), c, (P[(i + 2) % n][0], P[(i + 2) % n][1]), (P[(i + 3) % n][0], P[(i + 3) % n][1]))
                if _PL.handle_past_corner(*sg):
                    continue
                key = (off > 0.5, abs(lv - L) + off)
                if best is None or key < best[0]:
                    best = (key, c)
        if best:
            h[0], h[1] = best[1]
    return [tuple(q) for q in P]


def even(cs):
    """Every smooth node at one curvature (loops.even_nodes: handle lengths only, nodes and tangents kept), where it
    leaves fewer curvecheck faults on the whole glyph: the a's bowl carries a.ss03's own jumps (1.65 at the Light's
    counter top), and the made-heavier a moves its handles with their nodes."""
    import curvecheck as K
    import loops as L
    yr = (-1000, 2000)
    b0, w0 = K.report("at", cs, yr)[:2]
    new = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in L.even_nodes(P, yr)[0]] for P in cs]
    b1, w1 = K.report("at", new, yr)[:2]
    if (len(b1), w1) < (len(b0), w0) and len(arc_flags(new)) <= len(arc_flags(cs)):
        return new
    return cs


def arc_flags(cs):
    """evaluate.py's quarter-arc reading: a quarter (one handle level, the other upright, over 30 units each way) with a
    handle under 0.30 or over 0.80 of its run (pinched or boxy), or one handle over 1.6 times the other's share."""
    out = []
    for ci, P in enumerate(cs):
        n = len(P)
        for i, q in enumerate(P):
            if q[2] != "curve":
                continue
            p0, p1, p2, p3 = P[(i - 3) % n], P[(i - 2) % n], P[(i - 1) % n], q
            dx, dy = p3[0] - p0[0], p3[1] - p0[1]
            up0, lv0 = abs(p1[0] - p0[0]) < 1, abs(p1[1] - p0[1]) < 1
            up3, lv3 = abs(p2[0] - p3[0]) < 1, abs(p2[1] - p3[1]) < 1
            if abs(dx) > 30 and abs(dy) > 30 and ((up0 and lv3) or (lv0 and up3)):
                r0 = abs(p1[1] - p0[1]) / abs(dy) if up0 else abs(p1[0] - p0[0]) / abs(dx)
                r3 = abs(p2[0] - p3[0]) / abs(dx) if lv3 else abs(p2[1] - p3[1]) / abs(dy)
                if min(r0, r3) < 0.30 or max(r0, r3) > 0.80 or max(r0, r3) / max(min(r0, r3), 1e-6) > 1.6:
                    out.append((ci, i, round(r0, 2), round(r3, 2)))
    return out


def regular(font, name="at"):
    """The Regular's @ from the construction at the Regular's letters; its side bearings kept."""
    if name not in font or "a.ss03" not in font:
        return f"{name}: not built"
    g = font[name]
    xs = [p.x for c in g.contours for p in c.points]
    lsb, rsb = min(xs), g.width - max(xs)
    cs, info = outline(readings(font))
    nx = [q[0] for P in cs for q in P]
    dx = round(lsb - min(nx))
    cs = [[(x + dx, y, t, sm) for x, y, t, sm in P] for P in cs]
    A._put(g, cs)
    g.width = round(max(nx) + dx + rsb)
    g.lib[LIB] = {"version": 1}
    return f"{name}: built (advance {g.width}; " + note(info) + ")"


def note(info):
    tl, tr, tt, tb = info["ring"]
    return (f"ring left {tl:.0f} right {tr:.0f} top {tt:.0f} bottom {tb:.0f}, width {info['width']:.0f}; a x{info['k']:.3f}"
            f" stem {info['a_stem']:.0f} thin {info['a_thin']:.0f} height {info['a_h']:.0f} (+{info['dx']:.1f} level,"
            f" +{info['dy']:.1f} upright, x{info['a_wide']:.3f} wide, top {info['clear']:.0f} off the ring, moved {info['nudge']:.0f}), white {info['white'][0]:.0f} / {info['white'][1]:.0f}")


def master(reg, font, sides, tm=None, layer=None, name="at"):
    """A master's @: the construction at this master's readings; sides(reg_contours, new_contours) -> (shift, width).
    With a mid layer and tm, the mid master's @ is the construction at the readings that far along."""
    if name not in reg or LIB not in reg[name].lib or name not in font or "a.ss03" not in font:
        return None
    R0, R = readings(reg), readings(font)
    cs, info = outline(R)
    R_c = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in reg[name].contours]
    if [[q[2] for q in P] for P in cs] != [[q[2] for q in P] for P in R_c]:
        raise ValueError(f"{name}: the master's construction does not match the Regular's points: "
                         f"{[len(P) for P in cs]} against {[len(P) for P in R_c]}")
    shift, width = sides(R_c, cs)
    cs = [[(x + shift, y, t, sm) for x, y, t, sm in P] for P in cs]
    A._put(font[name], cs)
    font[name].width = width
    out = f"{name}: construction, " + note(info)
    if layer is not None and tm is not None:
        cm, _ = outline(_mix(R0, R, tm))
        if [[q[2] for q in P] for P in cm] != [[q[2] for q in P] for P in cs]:
            raise ValueError(f"{name}: the mid master's construction does not match")
        x0 = min(q[0] for P in R_c for q in P)
        x1 = min(q[0] for P in cs for q in P)
        dxm = round(x0 + (x1 - x0) * tm - min(q[0] for P in cm for q in P))
        cm = [[(x + dxm, y, t, sm) for x, y, t, sm in P] for P in cm]
        if name not in layer:
            layer.newGlyph(name)
        A._put(layer[name], cm)
        layer[name].width = round(reg[name].width + (width - reg[name].width) * tm)
        out += f"; mid master at {tm:.3f}"
    return out
