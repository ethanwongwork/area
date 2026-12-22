"""0.94 (F1): tails and descenders, one family each, at every weight (build/r094/A1/audit.md §4; the owner, 2026-12-15:
"i see alot of inconsistency in the tails, the smoothness of the arc of the descenders, and consistency in the shape
of the ends"; j's hooks "like y"; "the t also has the same tail visual issue as the J").

The rules (each a construction run once per master on that master's own points; a copy takes its family's part point
for point; masters keep one point structure):

  H1  The hanging tail (j's): one construction for every hook that hangs a ball from a stem. j's tail keeps its ball
      (the engine's ball law), its depth, reach and curl; its stroke at the lowest point (the neck) is the ball over
      TAIL_RATIO 1.45 at 400 (y's 1.44, J's 1.45: the owner's "like y"), and in a master that neck times the ball
      ends' median neck law (A1: x0.85 at 300, x1.25 at 800; `neck_law`). The inside's lowest node rises (its handles
      with it) until the neck reads the target, then every smooth node of the tail at one curvature (handle lengths).
      Every hook on j's rule takes j's finished tail point for point (inner straight end to outer straight end, 19
      points), moved onto its own outer stem edge and depth; a capital stem (86) keeps its own inner edge, the
      inner straight end and its handle moved by the stems' difference, the handle into the lowest point by half of
      it. Right-curling tails take it turned over. Members: ȷ ɉ ŋ ɲ fj ffj (and every composite: ĵ ǰ ij Lj Nj lj nj),
      Ƒ Ɲ Ŋ (capitals), ɋ ɽ ɖ ʈ Ɋ Ɽ Ʈ (turned over). A capital on a stem narrower than j's keeps its own outer
      turn's handle shares (the Bold Ŋ). ɏ takes y's contour in the Light (struck_copy).
  H2  g's ear in a master: the Regular's ear underside (its node and handles) scaled by the master's ball over the
      Regular's about the ball's lowest node, unturned (its 400 shape); the root slides down the bowl (on the bowl's
      own curve) and the node moves across, the least change that brings the neck to the Regular's neck times the neck
      law (0.85 / 1.25; the Light no thinner than NECK_STEM_MIN of its stem) with no curvature jump over 1.25 and no
      flat place over 8. The mid layer (600) at its own share of the law.
  H3  J's hook in the Light: each node over 1.25 brought to J_AIM by handle lengths only (solve_node).
  H4  Cut ends on the tip's law: t's tail cut and a's exit cut are the Regular's length times the master's tip over
      the Regular's (ladder TIP: x0.859 at 300, x1.368 at 800); t's outer corner holds and the inner corner (with its
      soft corner and its curve's handle) slides along the cut's own line; a's cut grows about its middle. c's and e's
      12-unit lower flats are not on the law yet (open).
  H5  g's ear ball on its share (ends.TERMINALS g, 83.6) in every master, carried to its composites. r's ball keeps
      98.2 (scaling it to 94.2 thinned the arm's neck 38.8 > 31.1, so SHARE_NAMES is g's only); r's ball joins each
      brought under 1.25 by handle lengths (solve_node, R_REGION).
"""
import itertools
import math

import numpy as np

import arcs as AR
import curvecheck as K
import ends as EN
import loops as LOOPS

TAIL = "j"
TAIL_RATIO = 1.45            # ball / neck at 400 (the owner's pick: "like y"; y 1.44, J 1.45)
NECK_UP = 0.25               # the ball ends' median neck law (A1 audit.md): x1.25 at the Bold (f = 1)
NECK_DOWN = 0.15 / 0.371     # x0.85 at the Light (f = -0.371)
NECK_STEM_MIN = 0.70         # g's ear: never under this share of the master's stem
READ_OFFSET = 1.4            # this module's neck reading (least distance across) less A1's ridge reading on j (45.1 / 43.7)
LEFT = ("jdotless", "jstroke", "eng", "f_j", "f_f_j", "nhookleft", "esh")
CAPS = ("Nhookleft", "Eng")   # F5: Ƒ takes J's hook (H7, J_HOOKS), not j's tail
RIGHT = ("qhooktail", "rtail", "dtail", "tretroflexhook", "Qhooktail", "Rtail", "Tretroflexhook")
J_AIM = 1.20                 # H3: under the check (1.25); handles alone cannot even it without thinning the Light J's bottom (48 > 42)
J_EVEN = ((-20, 330), (-300, 900))   # H3: J's hook; only the nodes over 1.25, by solve_node
TIP_LAW = None               # set per master by bold.py (master TIP / Regular TIP)

DELTA = {}                   # name -> (points before this module's Regular pass, after): the masters' engine reads before
LOG = []


def neck_law(f):
    return 1 + (NECK_UP * f if f >= 0 else NECK_DOWN * f)


# ------------------------------------------------------------------------------------------------ readings
def _pts(g):
    return [[[p.x, p.y, p.type, p.smooth] for p in c.points] for c in g.contours]


def _bez(c, t):
    u = 1 - t
    return tuple(u ** 3 * c[0][a] + 3 * u * u * t * c[1][a] + 3 * u * t * t * c[2][a] + t ** 3 * c[3][a] for a in (0, 1))


def _samples(T, a, b, n=40):
    out, k = [], a
    while k < b:
        if T[k + 1][2] is None:
            c = [T[k][:2], T[k + 1][:2], T[k + 2][:2], T[k + 3][:2]]
            out += [_bez(c, s / n) for s in range(n)]
            k += 3
        else:
            p, q = np.array(T[k][:2], float), np.array(T[k + 1][:2], float)
            out += [tuple(p + (q - p) * s / n) for s in range(n)]
            k += 1
    out.append(tuple(T[b][:2]))
    return np.array(out, float)


def _least(A, B):
    d = np.hypot(A[:, None, 0] - B[None, :, 0], A[:, None, 1] - B[None, :, 1]).min(1)
    return float(d.min())


def tail_span(P, right=False):
    """j's 19 points (inner straight end ... outer straight end) of contour P: (i0, [indices])."""
    n = len(P)
    on = [i for i in range(n) if P[i][2]]
    iB = min(on, key=lambda i: (P[i][1], P[i][0] if not right else -P[i][0]))
    if not right:
        return [(iB + k) % n for k in range(-15, 4)]
    return [(iB + k) % n for k in range(-3, 16)]


def tail_neck(T):
    """The stroke at the tail's lowest place: least distance from the inside (lowest node to the ball's neck node)
    to the outside (ball side to the outer straight end). T: the 19 points in j's order."""
    return _least(_samples(T, 3, 6), _samples(T, 12, 18))


def tail_ball(P, idx):
    T = [P[i] for i in idx]
    return EN.inscribed(P, (T[12][0], T[15][1], T[6][0] + 10, T[9][1]))[0]


# ------------------------------------------------------------------------------------------------ H1: the hanging tail
def _raise(P, idx, dy):
    for k in (2, 3, 4):
        P[idx[k]][1] += dy


def j_tail(P, target, tail_yr=(-300, 10)):
    """j's contour P with its inside lowest node raised until the neck reads `target` (this module's reading), the
    tail's smooth nodes evened. Returns (P, neck before, neck after)."""
    idx = tail_span(P)
    n0 = tail_neck([P[i] for i in idx])

    def trial(dy):
        Q = [list(q) for q in P]
        _raise(Q, idx, dy)
        for i in idx:
            Q[i][0], Q[i][1] = round(Q[i][0]), round(Q[i][1])
        Q = [list(q) for q in LOOPS.even_nodes([tuple(q) for q in Q], tail_yr)[0]]
        # F2: the raised inside lowest node at one curvature by its handles and the far ones (even_nodes left the
        # Bold's at 2.42 once its neck reached the ball over 1.45)
        Q, _a, _b = solve_node(Q, idx[3], tail_yr, aim=NODE_AIM, free=(-1, 1, -2, 2))
        return [list(q) for q in Q], tail_neck([Q[i] for i in idx])
    lo, hi = 0.0, max(0.0, (target - n0) * 1.6 + 2)
    best = (P, n0)
    for _ in range(14):
        mid = (lo + hi) / 2
        Q, nk = trial(mid)
        best = (Q, nk) if abs(nk - target) < abs(best[1] - target) else best
        if nk < target:
            lo = mid
        else:
            hi = mid
    return best[0], n0, best[1]


def _left_ends(P):
    """A left-curling hanging tail's span in P: (inner straight end, outer straight end) indices. The outer end is the
    third point past the outside's lowest node; the inner end the first node before it whose curve leaves a straight."""
    n = len(P)
    on = [i for i in range(n) if P[i][2]]
    iB = min(on, key=lambda i: (P[i][1], P[i][0]))
    i1 = (iB + 3) % n
    i0 = (iB - 15) % n
    k = (iB - 1) % n
    while k != iB:
        if P[k][2] == "line":
            i0 = k
            break
        k = (k - 1) % n
    return i0, i1, iB


def _carry_left(P, src, cap_off=0.0):
    """P (a copy) with its tail span (inner straight end to outer straight end) replaced by src (j's 19 points), moved
    onto P's outer straight end and lowest point; cap_off: the copy's stem less j's (the inner straight end and its
    handle by it, the next handle by half). A span of another length (ʃ's extra node) is replaced whole."""
    n = len(P)
    i0, i1, iB = _left_ends(P)
    dx = P[i1][0] - src[18][0]
    dy = P[iB][1] - src[15][1]
    new = []
    for k, q in enumerate(src):
        x, y = q[0] + dx, q[1] + dy
        if k in (0, 1):
            x -= cap_off
        elif k == 2:
            x -= cap_off / 2
        if k == 0:
            x = P[i0][0]
            # the inner straight end never rises past the point before it on its straight (the Bold Eng's short
            # straight: the end above it turned the straight round and the handle with it)
            pv = P[(i0 - 1) % n]
            if pv[1] - 4 < y and abs(pv[0] - x) < 1:
                y = min(P[i0][1], pv[1] - 4)
        new.append([round(x), round(y)] + list(q[2:]))
    new[0][2] = P[i0][2]
    L = (i1 - i0) % n + 1
    if L == len(new):
        for k in range(L):
            P[(i0 + k) % n][0], P[(i0 + k) % n][1] = new[k][0], new[k][1]
        return P
    if i0 < i1:
        return [list(q) for q in P[:i0]] + new + [list(q) for q in P[i1 + 1:]]
    return new + [list(q) for q in P[i1 + 1:i0]]


def _carry_right(P, src, cap_off=0.0):
    """The same, turned over: the copy's span runs outer straight end (first) to inner straight end (last)."""
    idx = tail_span(P, right=True)
    # j's tail turned over about x = 0, read in reverse so it runs outer end first
    M = [[-q[0], q[1]] for q in reversed(src)]
    dx = P[idx[0]][0] - M[0][0]
    dy = P[idx[3]][1] - M[3][1]
    for k, i in enumerate(idx):
        x, y = M[k][0] + dx, M[k][1] + dy
        if k in (17, 18):
            x += cap_off
        elif k == 16:
            x += cap_off / 2
        if k == 18:
            x = P[i][0]
        P[i][0], P[i][1] = round(x), round(y)
    return P


def _stem_width(P, idx, right=False):
    """The copy's stem across at its straight end: outer straight end x less inner straight end x."""
    a, b = (P[idx[18]][0], P[idx[0]][0]) if not right else (P[idx[18]][0], P[idx[0]][0])
    return abs(a - b)


def _contour_with_tail(g, kind_pts=None):
    cs = _pts(g)
    return cs, max(range(len(cs)), key=lambda k: len(cs[k]))


def hanging_tails(lay, f, names_left=LEFT, caps=CAPS, right=RIGHT, src=None, notes=None, ref_ball=None):
    """H1 on one layer: j first (unless src, j's 19 tail points, is given: the mid layer), then its copies.
    ref_ball: the Regular's j ball (this module's reading); the neck is the master's own ball over TAIL_RATIO (F2)."""
    notes = notes if notes is not None else []
    if src is None:
        g = lay[TAIL]
        cs = _pts(g)
        P = cs[0]
        idx = tail_span(P)
        ball = tail_ball(P, idx)
        # F2: the neck is the master's own ball over 1.45 (the owner's "like y"; J's 1.43 to 1.45 at every weight).
        # F1 took the ball ends' median neck law (x1.25 at 800) while the ball grows x1.40: the Bold j read 1.62
        target = 81.0 / TAIL_RATIO * (ball / (ref_ball or ball)) + READ_OFFSET
        Q, n0, n1 = j_tail(P, target)
        cs[0] = Q
        AR.put(g, cs)
        src = [list(Q[i]) for i in tail_span(Q)]
        notes.append(f"H1 j: neck {n0:.1f} > {n1:.1f} (target {target:.1f}, ball {ball:.1f})")
    jw = abs(src[18][0] - src[0][0])
    for name in list(names_left) + list(caps) + list(right):
        if name not in lay or not lay[name].contours:
            continue
        g = lay[name]
        cs = _pts(g)
        ci = max(range(len(cs)), key=lambda k: len(cs[k]))
        P = cs[ci]
        r = name in right
        if r:
            idx = tail_span(P, right=True)
            own = abs(P[idx[0]][0] - P[idx[18]][0])
        else:
            i0, i1, _iB = _left_ends(P)
            own = abs(P[i1][0] - P[i0][0])
        off = own - jw if name in caps or name[0].isupper() else 0.0
        before = [list(q) for q in P]
        outer = name in CAP_OUTER              # F5 (H7): the wider stem on the outer straight's run, the curl j's
        P = (_carry_right_outer if outer else _carry_right)(P, src, off) if r else _carry_left(P, src, off)
        if off < 0 and len(before) == len(P) and not outer:   # a stem narrower than j's
            # a capital on another stem keeps its own outer turn's fullness: the two handles of the outer turn (the
            # lowest point's and the outer straight end's) no shorter than its own were (j's, on the Bold j's 140
            # stem, pinched the Bold Ŋ's turn on its 68 stem to 30, under the tip's 51)
            if r:
                ix = tail_span(P, right=True)
                pairs = ((ix[1], ix[0]), (ix[2], ix[3]))
            else:
                a0 = _left_ends(P)[0]
                pairs = (((a0 + 16) % len(P), (a0 + 15) % len(P)), ((a0 + 17) % len(P), (a0 + 18) % len(P)))
            # (as a share of the turn's own run: lowest point to outer straight end, across for the one, upright for
            # the other)
            lo_, end_ = pairs[0][1], pairs[1][1]
            for (h, o), ax in zip(pairs, (0, 1)):
                run0 = abs(before[end_][ax] - before[lo_][ax])
                run1 = abs(P[end_][ax] - P[lo_][ax])
                L0, L1 = abs(before[h][ax] - before[o][ax]), abs(P[h][ax] - P[o][ax])
                if run0 > 1e-6 and L1 > 1e-6 and L0 / run0 > L1 / run1:
                    k_ = (L0 / run0) * run1 / L1
                    P[h][0] = round(P[o][0] + (P[h][0] - P[o][0]) * k_)
                    P[h][1] = round(P[o][1] + (P[h][1] - P[o][1]) * k_)
        cs[ci] = P
        AR.put(g, cs)
        fixed = []
        if off and len(before) == len(P) and not outer:
            # F2: a copy on a wider or narrower stem than j's moves its stem-side points, so the node j's pass evened
            # (the inside lowest) can step again: a smooth node that now steps past 1.25 and past the glyph's own
            # reading takes its handles once more, as on j (Bold Ƒ 3.11, Ɋ 1.62 without)
            def _r(Q):
                return {j: r for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in Q], (-300, 10))
                        if k_ == "CC" and r is not None and not f_}
            r0_, r1_ = _r(before), _r(P)
            for j in [j for j, r in r1_.items() if r > max(1.25, r0_.get(j, 0))]:
                P, a, b = solve_node(P, j, (-300, 10))
                if a:
                    fixed.append((j, round(a, 2), round(b, 2)))
            P = [list(q) for q in P]
            cs[ci] = P
            AR.put(g, cs)
        mv = max(math.dist(a[:2], b[:2]) for a, b in zip(before, P)) if len(before) == len(P) else float("nan")
        notes.append(f"H1 {name}: j's tail{' turned over' if r else ''} (largest move {mv:.0f}{f', stem {own:.0f}' if off else ''}"
                     f"{'' if len(before) == len(P) else f', {len(before)} > {len(P)} points'}"
                     f"{f'; nodes {fixed}' if fixed else ''})")
    return src, notes


# ------------------------------------------------------------------------------------------------ H2: g's ear
_EAR_ROOTS = {58: (22, 37), 64: (22, 43)}   # len(contour) -> (lower root, upper root); the 64-point ear is ear_stroke's


def ear_nodes(P):
    """g's ear in contour 0: (lower root, underside node, ball bottom, ball right, ball top, upper root). The roots are
    the ear's two corners on the bowl; once F2 has made them smooth (ear_stroke) they are read by their numbers (every
    master and layer of g has one point structure)."""
    n = len(P)
    corners = [i for i in range(n) if P[i][2] and not P[i][3] and P[i][1] > 380 and P[i][0] > 330]
    if len(corners) == 2 and n not in _EAR_ROOTS:
        _EAR_ROOTS[n] = (min(corners), max(corners))
    r0, r1 = _EAR_ROOTS.get(n, (min(corners or [22]), max(corners or [37])))
    on = [i for i in range(r0 + 1, r1) if P[i][2]]
    return r0, on, r1




# 0.94 (F3, task D; owner 2026-12-17: "something that sticks out and is attached to the bowl shape of the top part of
# the g, not a smooth extension of the shape"): the ear is planted on the bowl again, F1's construction (two crisp
# crotches at its root, the bowl's round whole); F2's one-stroke ear (ear_stroke, g_ear_regular) is kept but off.
# The masters' necks keep F2's law (the master's ball over the Regular's ball / neck, EAR_MARGIN), the Light no
# thinner than NECK_STEM_MIN of its stem.
EAR_ONE_STROKE = False
EAR_YR = (330, 620)    # the ear's region (g's top) for its curvature
EAR_AIM = 1.1
EAR_MARGIN = {"light": 1.02, "mid": 0.96, "bold": 0.96}
# the masters' ear neck over the Regular's ball / neck, as A1's ridge reads the built font: the one-stroke ear's ball
# reads larger than the inscribed one at 300 (79 for 75: 1.76 at the bare ratio), and the 700 instance, between the
# mid layer and the Bold, read 1.58 at the bare ratio (its ball interpolates smaller than either end's)
EAR_LAM = (0.5, 0.8, 0.05)     # the ear's top: its handle at the root as a share of the chord, least first
EAR_S = (0.0, 0.7, 0.02)       # the upper root's slide up the bowl's oval (its own cubic's parameter)
EAR_GAP = 20                   # the new nodes at least this far apart


def _bz(c, t):
    c = np.asarray(c, float)
    u = 1 - t
    return u ** 3 * c[0] + 3 * u * u * t * c[1] + 3 * u * t * t * c[2] + t ** 3 * c[3]


def _split(c, t):
    p = [np.asarray(q, float) for q in c]
    a, b, d = p[0] + t * (p[1] - p[0]), p[1] + t * (p[2] - p[1]), p[2] + t * (p[3] - p[2])
    e, f_ = a + t * (b - a), b + t * (d - b)
    m = e + t * (f_ - e)
    return [p[0], a, e, m], [m, f_, d, p[3]]


def _infl_ts(c):
    p = np.asarray(c, float)
    a, b, d = p[1] - p[0], p[2] - p[1], p[3] - p[2]
    A, Bv = a - 2 * b + d, 2 * (b - a)
    ts = np.linspace(0, 1, 2001)
    D1 = np.outer(ts ** 2, A) + np.outer(ts, Bv) + a
    D2 = np.outer(2 * ts, A) + Bv
    x = D1[:, 0] * D2[:, 1] - D1[:, 1] * D2[:, 0]
    return [ts[i - 1] + (ts[i] - ts[i - 1]) * abs(x[i - 1]) / (abs(x[i - 1]) + abs(x[i]))
            for i in range(1, len(ts)) if x[i - 1] * x[i] < 0]


def _ymin_t(c):
    ts = np.linspace(0, 1, 4001)
    ys = [_bz(c, t)[1] for t in ts]
    k = int(np.argmin(ys))
    return ts[k] if 0 < k < len(ts) - 1 else None


def _stroke_trial(P, r0, r1, i34, s, lam):
    """One trial of ear_stroke: the contour with the new top (64 points) or None."""
    B = [P[r1][:2], P[r1 + 1][:2], P[r1 + 2][:2], P[r1 + 3][:2]]
    right = _split(B, s)[1] if s > 0 else [np.asarray(q, float) for q in B]
    U = right[0]
    tO = (right[1] - U) / np.hypot(*(right[1] - U))
    p34 = np.asarray(P[i34][:2], float)
    seg = ("C", tuple(tuple(map(float, P[k][:2])) for k in (i34 - 3, i34 - 2, i34 - 1, i34)), 0, 0)
    k34 = abs(K.end_k(seg, True))
    chord = float(np.hypot(*(U - p34)))
    S2 = U - lam * chord * tO
    l34 = math.sqrt((2 / 3) * abs(S2[1] - p34[1]) / k34) if k34 > 1e-9 else chord / 3
    S = [p34, p34 + np.array([-l34, 0.0]), S2, U]
    ti, tm = _infl_ts(S), _ymin_t(S)
    if len(ti) != 1 or tm is None or not ti[0] < tm:
        return None
    a, rest = _split(S, ti[0])
    b, c = _split(rest, (tm - ti[0]) / (1 - ti[0]))
    ins = [[a[1], None], [a[2], None], [a[3], "curve"], [b[1], None], [b[2], None], [b[3], "curve"], [c[1], None],
           [c[2], None], [U, "curve"], [right[1], None], [right[2], None]]
    Q = [list(q) for q in P[:i34 + 1]] + [[float(q[0][0]), float(q[0][1]), q[1], q[1] is not None] for q in ins] \
        + [list(q) for q in P[r1 + 3:]]
    _onto(Q, r0 + 1, r0, r0 - 1)
    Q[r0][3] = True
    for q in Q:
        q[0], q[1] = round(float(q[0])), round(float(q[1]))
    return Q


def ear_stroke(P, target):
    """F2 (the owner: "the round part of the g top looking like a continuous terminal"): the ear leaves the bowl as one
    stroke. The upper root slides up the bowl's oval (the oval's own cubic cut there, so the bowl is unchanged and its
    tangent runs on into the ear: no notch); the ear's top is one cubic from the ball's top (its level handle at the
    ball's own curvature there) to the root (its handle on the oval's tangent, EAR_LAM of the chord), cut at its
    inflection and at its lowest point (a node at each); the lower root a smooth crotch, the ear's handle turned onto
    the bowl's tangent. The least slide (and the least handle share) whose neck reads `target`, with no flat place or
    inflection inside a curve of the ear's top and the ball's top node under 1.2. P: the 58-point drawing (corners);
    returns (64-point contour, neck, slide, share) or None."""
    r0, on, r1 = ear_nodes(P)
    i34 = on[-1]
    best = None
    for s in np.arange(*EAR_S):
        for lam in np.arange(*EAR_LAM):
            Q = _stroke_trial(P, r0, r1, i34, float(s), float(lam))
            if Q is None:
                continue
            T = [tuple(q) for q in Q]
            bad = sum(cc[3] + cc[4] for cc in K.curves(T, (330, 700)) if i34 <= cc[0] <= i34 + 9)
            rat = {i: r for i, *_x, r, fl, k in K.nodes(T, (330, 700)) if k == "CC" and r is not None}
            gap = min(math.dist(Q[a][:2], Q[b][:2]) for a, b in ((i34, i34 + 3), (i34 + 3, i34 + 6), (i34 + 6, i34 + 9)))
            nk = _ear_neck_at(Q, r0, i34 + 9)
            cost = (20 * max(0.0, EAR_GAP - gap) + 100 * bad + 50 * max(0, rat.get(i34, 1.0) - 1.2)
                    + 50 * max(0, rat.get(i34 + 6, 1.0) - 1.25) + 5 * max(0.0, target - nk)
                    + max(0.0, nk - target - 1) + 2 * s
                    # an inflection node whose rounded handles both lie on its tangent reads no curvature either side
                    # (curvecheck: 0 / 0, a fault); the next trial keeps a reading
                    + 30 * sum(1 for j in range(i34, i34 + 10) if math.isinf(rat.get(j, 1.0))))
            if best is None or cost < best[0]:
                best = (cost, Q, nk, float(s), float(lam))
    if best is None:
        return None
    _EAR_ROOTS[len(best[1])] = (r0, i34 + 9)
    return best[1:]


def _ear_neck_at(Q, r0, rU):
    on = [i for i in range(r0 + 1, rU) if Q[i][2]]
    return _least(_samples(Q, r0, on[1]), _samples(Q, on[3], rU))


def ear_neck(P):
    r0, on, r1 = ear_nodes(P)
    if len(P) == 64:
        return _ear_neck_at(P, r0, r1)
    under = _samples(P, r0, on[1])                # root to the ball's bottom
    top = _samples(P, on[-1], r1)                 # the ball's top to the upper root
    return _least(under, top)


def _on_line(Q, i):
    """Node i's two handles turned onto one line (the mean of their directions), lengths kept."""
    a, b = np.array(Q[i - 1][:2], float) - Q[i][:2], np.array(Q[i + 1][:2], float) - Q[i][:2]
    la, lb = np.hypot(*a), np.hypot(*b)
    if la < 1 or lb < 1:
        return
    d = b / lb - a / la
    d /= np.hypot(*d)
    Q[i - 1][0], Q[i - 1][1] = Q[i][0] - la * d[0], Q[i][1] - la * d[1]
    Q[i + 1][0], Q[i + 1][1] = Q[i][0] + lb * d[0], Q[i][1] + lb * d[1]


def _onto(Q, h, i, far):
    """Handle h of node i turned onto the line of i's other handle `far` (opposite it), its length kept."""
    a = np.array(Q[h][:2], float) - Q[i][:2]
    b = np.array(Q[far][:2], float) - Q[i][:2]
    la, lb = np.hypot(*a), np.hypot(*b)
    if la < 1 or lb < 1:
        return
    Q[h][0], Q[h][1] = Q[i][0] - la * b[0] / lb, Q[i][1] - la * b[1] / lb


def _frame(a, b):
    u = np.array(b, float) - np.array(a, float)
    L = float(np.hypot(*u))
    u /= L
    return u, np.array([-u[1], u[0]]), L


def _sub(c, t):
    """The cubic c cut at t: its first piece's four points (de Casteljau)."""
    p = [np.array(q, float) for q in c]
    a, b, d = p[0] + t * (p[1] - p[0]), p[1] + t * (p[2] - p[1]), p[2] + t * (p[3] - p[2])
    e, f_ = a + t * (b - a), b + t * (d - b)
    return [p[0], a, e, e + t * (f_ - e)]


def g_ear(P, R, target, yr=(330, 600)):
    """P: a master's g contour 0; R: the Regular's. The underside (the node, its handles and the ball's lowest node's
    underside handle) is the Regular's scaled by the ball's change about the ball's lowest node, unturned (so its level
    tangents stay level: 400's shape); the root's handle the Regular's, scaled, from the root. The neck: the root slides
    down the bowl's own curve (the bowl cut there, so it keeps its shape) and the node with its handles moves upright,
    the least of both, until the neck reads `target`; the ear's smooth nodes evened."""
    r0, on, r1 = ear_nodes(P)
    s0, son, s1 = ear_nodes(R)
    kb = EN.inscribed(P, EN.TERMINALS["g"][0])[0] / EN.inscribed(R, EN.TERMINALS["g"][0])[0]
    bowl = [P[r0 - 3][:2], P[r0 - 2][:2], P[r0 - 1][:2], P[r0][:2]]
    b28, rb28 = np.array(P[on[1]][:2], float), np.array(R[son[1]][:2], float)

    def trial(t, dz=0.0):
        Q = [list(q) for q in P]
        c = _sub(bowl, t)
        for k in range(1, 4):
            Q[r0 - 3 + k][0], Q[r0 - 3 + k][1] = float(c[k][0]), float(c[k][1])
        for i in range(r0 + 2, on[1]):       # node's handles, node, the ball's underside handle
            p = b28 + kb * (np.array(R[i - r0 + s0][:2], float) - rb28)
            Q[i][0], Q[i][1] = float(p[0]), float(p[1]) + (dz if i in (on[0] - 1, on[0], on[0] + 1) else 0.0)
        h = kb * (np.array(R[s0 + 1][:2], float) - np.array(R[s0][:2], float))
        Q[r0 + 1][0], Q[r0 + 1][1] = Q[r0][0] + h[0], Q[r0][1] + h[1]
        for q in Q:
            q[0], q[1] = round(q[0]), round(q[1])
        Q = [list(q) for q in LOOPS.even_nodes([tuple(q) for q in Q], yr)[0]]
        return Q, ear_neck(Q)
    best, cost = None, None
    for t in (1.0, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65):
        for dz in range(-27, 7, 3):
            Q, nk = trial(t, float(dz))
            f = _ear_faults(Q, yr)
            jr = max([r_ for i_, _xy, _g, _a, _b, r_, fl_, kd in K.nodes([tuple(q) for q in Q], yr)
                      if i_ in (on[0], on[1]) and kd == "CC" and r_ is not None] or [1.0])
            fl_ = max([c_[5] for c_ in K.curves([tuple(q) for q in Q], yr)] or [0.0])
            # the root's curve (bowl into the ear) keeps the Regular's one turn: an inflection there turns along the axis
            f += _inflections([Q[r0 + k][:2] for k in range(4)])
            c_ = 10 * f + 10 * max(0.0, jr - 1.25) + 2 * max(0.0, fl_ - 8.0) + 2 * max(0.0, target - nk) + 2 * max(0.0, nk - target - 2) + 0.1 * abs(dz) + 20 * (1 - t)
            if cost is None or c_ < cost:
                best, cost = (Q, nk), c_
    return best


def _inflections(c, n=48):
    """Sign changes of the cubic's turning (cross of the first and second derivatives) inside it."""
    c = np.array(c, float)
    sg = []
    for k in range(1, n):
        t = k / n
        d1 = 3 * ((1 - t) ** 2 * (c[1] - c[0]) + 2 * (1 - t) * t * (c[2] - c[1]) + t * t * (c[3] - c[2]))
        d2 = 6 * ((1 - t) * (c[2] - 2 * c[1] + c[0]) + t * (c[3] - 2 * c[2] + c[1]))
        x = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(x) > 1e-6:
            sg.append(x > 0)
    return sum(1 for a, b in zip(sg, sg[1:]) if a != b)


def _ear_faults(Q, yr):
    return len(K.report("g", [[tuple(q) for q in Q]], yr)[0])


# ------------------------------------------------------------------------------------------------ H2 (F4): the ear's law
# 0.94 (F4; owner 2026-12-18: "yes raise it"; "the weights outside of 400, the continuation of the arc that the ear
# pokes out of is inconsistent, and the shape of the ear is wrong and different"; R1's recipe, build/r094/R1/report.md).
# ONE construction, run on each master's (and the mid layer's) own bowl, nothing searched per master:
#   the bowl's top-right quarter is one cubic, right extreme (upright, moved to the upper counter's centre height,
#     `_extreme_at`) to top (level), at the tension of that master's top-left quarter; the ear's two roots are cut on
#     it (de Casteljau), so the arc under the ear is that one quarter at every weight;
#   where: the roots' middle lies EAR_ANGLE round the upper counter's centre (three rounds of the angle law);
#   the end (a ball) is EAR_END of the master's r ball (the mid layer at its share), its centre EAR_DX right of the
#     bowl's right extreme and EAR_DY over the bowl's top, in units, in every master; the neck is the end over
#     EAR_END_NECK;
#   the shape: a centreline (one cubic) leaving the quarter at EAR_THETA and arriving at the end's centre at
#     EAR_LINE's phi; a width along it (top half-width neck/2 rising to the end's radius, underside to EAR_WIDTH);
#     the end a circle; their union refitted as five cubics between its own extremes (`_fit_piece`), crisp crotches at
#     both roots; g keeps 58 points with the same node roles and tangent directions everywhere (`ear_law`).
EAR_LAW = True
EAR_ANGLE = 53.0            # degrees: the roots' middle round the upper counter's centre (its box), every master
EAR_DX, EAR_DY = 66.0, 10.0  # the end's centre from the bowl's right extreme (x) and top (y), units
EAR_END = 0.90              # the end's diameter, of the master's r ball
EAR_END_NECK = 1.67         # end / neck (the Regular's 400 ratio)
EAR_THETA = 50.0            # degrees: the ear's centreline where it leaves the bowl
EAR_LINE = dict(            # the centreline, root to the end's centre
    phi=-45.0,              # its direction at the end's centre (degrees)
    a0n=1.1,                # its handle at the root, of the neck (the rise reads alike at every weight)
    a1=0.45,                # its handle at the end, of the chord root to end
)
EAR_WIDTH = (1.40, 0.8)     # the underside's half-width at the end, of the neck's half; the power on its rise (the top
                            # side's half-width rises to the end's radius, so the top runs into the end tangent and the
                            # end hangs below the stroke)
EAR_FIT = 240               # samples per fitted piece


def _quarter(P, i19, i40, i43):
    """The bowl's top-right quarter as one cubic (right extreme i19 to top i40), at the tension of the top-left
    quarter (top i40 to left extreme i43)."""
    p19, p40, p43 = (np.array(P[i][:2], float) for i in (i19, i40, i43))
    th = abs(P[i40 + 1][0] - p40[0]) / abs(p40[0] - p43[0])
    tv = abs(P[i43 - 1][1] - p43[1]) / abs(p40[1] - p43[1])
    return [p19, p19 + [0.0, tv * (p40[1] - p19[1])], p40 + [th * (p19[0] - p40[0]), 0.0], p40], (th, tv)


def _bz_d(c, t):
    c = np.asarray(c, float)
    u = 1 - t
    return 3 * (u * u * (c[1] - c[0]) + 2 * u * t * (c[2] - c[1]) + t * t * (c[3] - c[2]))


def _cross_t(Q4, poly):
    """The quarter's parameter where the polyline poly crosses it (first crossing along poly), and poly's direction
    there."""
    ts = np.linspace(0, 1, 2001)
    Qs = np.array([_bz(Q4, t) for t in ts])
    for k in range(len(poly) - 1):
        a, b = poly[k], poly[k + 1]
        d = b - a
        e = Qs[1:] - Qs[:-1]
        den = d[0] * e[:, 1] - d[1] * e[:, 0]
        ok = np.abs(den) > 1e-12
        w = Qs[:-1] - a
        s = (w[:, 0] * e[:, 1] - w[:, 1] * e[:, 0]) / np.where(ok, den, 1)
        u = (w[:, 0] * d[1] - w[:, 1] * d[0]) / np.where(ok, den, 1)
        hit = np.nonzero(ok & (s >= 0) & (s < 1) & (u >= 0) & (u < 1))[0]
        if len(hit):
            j = hit[0]
            return float(ts[j] + u[j] * (ts[j + 1] - ts[j])), d / np.hypot(*d)
    return None, None


def _fit_piece(S, p0, d0, p3, d3, x0=None, one_turn=False):
    """One cubic from p0 (leaving along d0) to p3 (arriving along d3), its two handle lengths fitted to the samples S
    (least squared distance from each sample to the curve)."""
    from scipy.optimize import minimize
    S = np.asarray(S, float)
    S = S[np.linspace(0, len(S) - 1, min(len(S), 150)).round().astype(int)]
    L = float(np.hypot(*(p3 - p0)))
    ts = np.linspace(0, 1, 160)

    def curve(x):
        c = [p0, p0 + x[0] * L * d0, p3 - x[1] * L * d3, p3]
        return np.array([_bz(c, t) for t in ts]), c

    def cost(x):
        if min(x) < 0.05 or max(x) > 1.5:
            return 1e9
        B, c = curve(x)
        e = float((np.hypot(S[:, None, 0] - B[None, :, 0], S[:, None, 1] - B[None, :, 1]).min(1) ** 2).mean())
        return e + (100.0 * _inflections(c) if one_turn else 0.0)     # a piece that turns one way stays so
    starts = [x0] if x0 is not None else []
    best = None
    for s in starts + [[0.4, 0.4], [0.6, 0.6]]:
        res = minimize(cost, s, method="Nelder-Mead", options=dict(xatol=1e-4, fatol=1e-7, maxiter=800))
        if best is None or res.fun < best.fun:
            best = res
    return curve(best.x)[1], float(math.sqrt(best.fun))


def counter_centre(cs):
    """The upper counter's box centre (the hole highest up), read on the curves."""
    def area(P):
        return sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))
    sg = np.sign(area(cs[0]))
    holes = [P for P in cs[1:] if np.sign(area(P)) != sg]
    up = max(holes, key=lambda P: np.mean([q[1] for q in P]))
    n = len(up)
    k = next(i for i in range(n) if up[i][2])
    T = [up[(k + j) % n] for j in range(n + 1)]
    S = _samples(T, 0, n)
    return np.array([(S[:, 0].min() + S[:, 0].max()) / 2, (S[:, 1].min() + S[:, 1].max()) / 2])


def ear_shape(P, end, t_mid):
    """The ear's ink by law (polygons: the stroke, the end) and the quarter, for ear_law and the sheets."""
    r0, on, r1 = ear_nodes(P)
    i19, i40 = r0 - 3, r1 + 3
    Q4, tens = _quarter(P, i19, i40, i40 + 3)
    neck = end / EAR_END_NECK
    r = end / 2
    C = np.array([P[i19][0] + EAR_DX, P[i40][1] + EAR_DY])
    M0 = np.array(_bz(Q4, t_mid))
    u0 = np.array([math.cos(math.radians(EAR_THETA)), math.sin(math.radians(EAR_THETA))])
    E = C
    u1 = np.array([math.cos(math.radians(EAR_LINE["phi"])), math.sin(math.radians(EAR_LINE["phi"]))])
    S0 = M0 - 0.8 * neck * u0                 # the line starts inside the bowl, straight through the quarter
    D = float(np.hypot(*(E - M0)))
    h0 = EAR_LINE["a0n"] * neck if "a0n" in EAR_LINE else EAR_LINE["a0"] * D
    line = [S0, M0 + h0 * u0, E - EAR_LINE["a1"] * D * u1, E]
    tt = np.linspace(0, 1, 400)
    c = np.array([_bz(line, t) for t in tt])
    d = np.array([_bz_d(line, t) for t in tt])
    nrm = np.c_[-d[:, 1], d[:, 0]] / np.hypot(d[:, 0], d[:, 1])[:, None]
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    s0 = 0.8 * neck
    f = np.clip((s - s0) / (s[-1] - s0), 0, 1)
    g = (3 * f ** 2 - 2 * f ** 3) ** EAR_WIDTH[1]          # rises from 0 to 1, level at both ends
    top = c + nrm * (neck / 2 + (r - neck / 2) * g)[:, None]
    under = c - nrm * (neck / 2 * (1 + (EAR_WIDTH[0] - 1) * g))[:, None]
    ang = np.linspace(0, 2 * math.pi, 361)[:-1]
    ball = C + r * np.c_[np.cos(ang), np.sin(ang)]
    return dict(Q4=Q4, tens=tens, neck=neck, r=r, C=C, top=top, under=under, ball=ball, line=line, idx=(r0, on, r1))


def _union(polys):
    import pathops
    path = pathops.Path()
    for poly in polys:
        pen = path.getPen()
        pen.moveTo(tuple(poly[0]))
        for q in poly[1:]:
            pen.lineTo(tuple(q))
        pen.closePath()
    path.simplify(fix_winding=True)
    out = []
    for verb, pts in path:
        if verb == pathops.PathVerb.MOVE:
            out.append([pts[0]])
        elif verb == pathops.PathVerb.LINE:
            out[-1].append(pts[0])
    return [np.array(o, float) for o in out]


def _resample(poly, step=1.0):
    poly = np.vstack([poly, poly[:1]])
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(poly, axis=0).T))]
    S = np.arange(0, s[-1], step)
    return np.c_[np.interp(S, s, poly[:, 0]), np.interp(S, s, poly[:, 1])]


def _t_at_angle(Q4, ctr, ang):
    lo, hi = 0.05, 0.95
    for _ in range(50):
        t = (lo + hi) / 2
        p = _bz(Q4, t)
        if math.degrees(math.atan2(p[1] - ctr[1], p[0] - ctr[0])) < ang:
            lo = t
        else:
            hi = t
    return (lo + hi) / 2


def _extreme_at(P, i, y):
    """The bowl's right extreme node i moved along its upright tangent to height y (the upper counter's centre, so the
    quarter starts where the bowl's right side is at its middle in every master); the curve into it (i-3 .. i) keeps
    its two tangent directions, its handles refitted to the curve it was (cut at y, or run on upright to y).
    Returns (P, the move)."""
    P = [list(q) for q in P]
    dy = round(y) - P[i][1]
    if abs(dy) < 1:
        return P, 0
    c = [np.array(P[k][:2], float) for k in range(i - 3, i + 1)]
    S = np.array([_bz(c, t) for t in np.linspace(0, 1, 400)])
    if dy < 0:
        S = S[S[:, 1] <= P[i][1] + dy]
    else:
        S = np.vstack([S, np.c_[np.full(40, c[3][0]), np.linspace(c[3][1], c[3][1] + dy, 40)]])
    p3 = c[3] + [0.0, dy]
    d0 = (c[1] - c[0]) / np.hypot(*(c[1] - c[0]))
    L_ = float(np.hypot(*(p3 - c[0])))
    cb, _m = _fit_piece(S, c[0], d0, p3, np.array([0.0, 1.0]),
                        [float(np.hypot(*(c[1] - c[0]))) / L_, float(np.hypot(*(c[3] - c[2]))) / L_])
    for k, p in zip((i - 2, i - 1, i), cb[1:]):
        P[k][0], P[k][1] = round(float(p[0])), round(float(p[1]))
    P[i][0] = round(float(c[3][0]))
    return P, dy


def ear_law(P, end, ctr):
    """g's contour 0 (58 points) with the ear by the law above. end: the end's diameter (EAR_END of the master's r
    ball). The ink is the stroke (its centreline leaves the quarter at EAR_THETA, its width rises from the neck) and
    the end (a circle), unioned; the roots are where the stroke's edges cross the quarter (the quarter cut there by de
    Casteljau, so the arc under the ear is one quarter at every weight); the ear's nodes sit at its extremes (the
    underside's crest, the end's bottom, right and top), each piece a cubic with its node tangents fixed, its handles
    fitted to the ink. The centreline's crossing is set so the roots' middle sits at EAR_ANGLE round the upper
    counter's centre ctr (two rounds). Returns (new contour, info)."""
    r0, on, r1 = ear_nodes(P)
    P, moved = _extreme_at(P, r0 - 3, ctr[1])
    Q4 = _quarter(P, r0 - 3, r1 + 3, r1 + 6)[0]
    ang = EAR_ANGLE
    for _ in range(3):
        sh = ear_shape(P, end, _t_at_angle(Q4, ctr, ang))
        t_lo, dL = _cross_t(Q4, sh["under"])
        t_hi, dU = _cross_t(Q4, sh["top"])
        m = (np.array(_bz(Q4, t_lo)) + np.array(_bz(Q4, t_hi))) / 2
        ang += EAR_ANGLE - math.degrees(math.atan2(m[1] - ctr[1], m[0] - ctr[0]))
    Q4, (r0, on, r1) = sh["Q4"], sh["idx"]
    i19, i40 = r0 - 3, r1 + 3
    lowp, upp = _split(Q4, t_lo)[0], _split(Q4, t_hi)[1]
    L, U = lowp[3], upp[0]
    stroke = np.vstack([sh["under"], sh["top"][::-1]])
    ink = max(_union([stroke, sh["ball"]]), key=lambda p: len(p))
    B = _resample(ink, 0.5)
    iL = int(np.argmin(np.hypot(*(B - L).T)))
    iU = int(np.argmin(np.hypot(*(B - U).T)))
    n = len(B)
    iR = int(np.argmax(B[:, 0]))
    fwd = [(iL + k) % n for k in range((iU - iL) % n + 1)]
    run = fwd if iR in fwd else [(iL - k) % n for k in range((iL - iU) % n + 1)]
    A = B[run]
    kR = int(np.argmax(A[:, 0]))
    kT = int(np.argmax(A[:, 1]))
    onball = [k for k in range(kR + 1) if math.dist(A[k], sh["C"]) <= sh["r"] + 0.75]
    kB = min(onball, key=lambda k: A[k, 1])               # the end's lowest point (on its circle)
    # the underside's crest: its highest point before the end's bottom, past the root's rise
    seg = A[:kB + 1, 1]
    kC = int(np.argmax(seg))
    pts = dict(L=L, C_=A[kC], B_=A[kB], R=A[kR], T=A[kT], U=U)
    X, Y = np.array([1.0, 0.0]), np.array([0.0, 1.0])
    pieces = [(0, kC, L, dL, A[kC], X), (kC, kB, A[kC], X, A[kB], X), (kB, kR, A[kB], X, A[kR], Y),
              (kR, kT, A[kR], Y, A[kT], -X), (kT, len(A) - 1, A[kT], -X, U, -dU)]
    cubics, miss = [], []
    for k, (a, b, p0, d0, p3, d3) in enumerate(pieces):
        cb, m = _fit_piece(A[a:b + 1], np.asarray(p0, float), d0, np.asarray(p3, float), d3, one_turn=k != 1)
        cubics.append(cb)
        miss.append(round(m, 2))
    Q = [list(q) for q in P]
    seq = {i19 + 1: lowp[1], i19 + 2: lowp[2], r0: L}
    for k, cb in enumerate(cubics):
        base = r0 + 3 * k
        seq[base + 1], seq[base + 2], seq[base + 3] = cb[1], cb[2], cb[3]
    seq[r1] = U
    seq[r1 + 1], seq[r1 + 2] = upp[1], upp[2]
    for i, p in seq.items():
        Q[i][0], Q[i][1] = round(float(p[0])), round(float(p[1]))
    Q[r0][3] = Q[r1][3] = False
    for i in on:
        Q[i][3] = True
    info = dict(t=(round(t_lo, 3), round(t_hi, 3)), tension=tuple(round(float(x), 3) for x in sh["tens"]),
                neck=round(sh["neck"], 1), end=round(end, 1), centre=tuple(round(float(x), 1) for x in sh["C"]),
                extreme_moved=moved,
                fit=miss)
    return Q, info


def ear_end(lay, mid_share=None, reg_lay=None, bold_lay=None):
    """The end's diameter for a layer: EAR_END of its r ball; a layer without r (the Bold's mid layer) at its share
    of the way from the Regular's r ball to the Bold's."""
    box = EN.TERMINALS["r"][0]
    if "r" in lay and mid_share is None:
        return EAR_END * EN.inscribed(_pts(lay["r"])[0], box)[0]
    a = EN.inscribed(_pts(reg_lay["r"])[0], box)[0]
    b = EN.inscribed(_pts(bold_lay["r"])[0], box)[0]
    return EAR_END * (a + mid_share * (b - a))


def carry_run(lay, name, old, new, a, b):
    """F4: a glyph whose contour holds a run from `name`'s old point a to its old point b, in place, with the same
    point types (a struck copy merged with its stroke: the static Regular's gstroke, whose ear the earlier passes left
    behind g's) takes the new run. -> [names]"""
    run_o = [(q[0], q[1], q[2]) for q in old[a:b + 1]]
    run_n = new[a:b + 1]
    k = len(run_o)
    done = []
    for g in lay:
        if g.name == name or not g.contours:
            continue
        cs = _pts(g)
        hit = False
        for P in cs:
            n = len(P)
            if n < k or len(P) == len(old):
                continue
            for s in range(n):
                dx, dy = P[s][0] - run_o[0][0], P[s][1] - run_o[0][1]
                e = P[(s + k - 1) % n]
                if all(P[(s + j) % n][2] == run_o[j][2] for j in range(k)) and abs(dx) < 1 and abs(dy) < 1 \
                        and abs(e[0] - run_o[-1][0] - dx) < 0.01 and abs(e[1] - run_o[-1][1] - dy) < 0.01:
                    for j in range(k):
                        q = P[(s + j) % n]
                        q[0], q[1] = run_n[j][0] + dx, run_n[j][1] + dy
                    hit = True
                    break
        if hit:
            _put(g, cs)
            done.append(g.name)
    return done


def g_ear_by_law(lay, end, tag="", carry=True):
    """The ear by law on this layer's g, its smooth nodes then evened by handle lengths (even_nodes, solve_node),
    carried to its holders."""
    if "g" not in lay:
        return []
    g = lay["g"]
    cs = _pts(g)
    og = [list(map(list, P)) for P in cs]
    Q, info = ear_law([list(q) for q in cs[0]], end, counter_centre(cs))
    tail = ""                              # the ear's own nodes evened (handle lengths); the bowl's quarter untouched
    for i in ear_nodes(Q)[1]:
        Q, rb, ra = solve_node(Q, i, EAR_YR, aim=EAR_AIM)
        if rb is not None and ra is not None and ra < rb - 0.01:
            tail += f"; node {i} {rb:.2f} > {ra:.2f}"
    cs[0] = Q
    _put(g, cs)
    held = carry_holders(lay, "g", og, _pts(g)) if carry else "(by the caller)"
    r0, _on, r1 = ear_nodes(og[0])
    runs = carry_run(lay, "g", og[0], cs[0], r0 - 6, r1 + 3)   # from the bowl's lower right (its extreme moved)
    if runs:
        held = f"{held}; the ear's run in {runs}"
    return [f"H2{tag} g ear by law: {info}; neck read {ear_neck(Q):.1f}{tail}; carried to {held}"]


# ------------------------------------------------------------------------------------------------ H4: cut ends
def t_cut(P):
    """t's tail: (outer corner, its soft run, inner corner, its soft run): the two corners either side of the one
    straight under 60 units low on the right."""
    n = len(P)
    for i in range(n):
        j = (i + 1) % n
        if P[i][2] and P[j][2] == "line" and P[i][1] < 200 and 15 < math.dist(P[i][:2], P[j][:2]) < 60 \
                and P[i][0] > 250 and abs(P[j][0] - P[i][0]) > 5 and abs(P[j][1] - P[i][1]) > 5:
            return i, j
    return None


def scale_cut(P, co, ci, mv, k):
    """The cut from its outer corner co to its inner corner ci: the inner corner's points mv slide along the cut so
    the corner-to-corner length is k times as long; returns the length before and after."""
    L0 = math.dist(P[co][:2], P[ci][:2])
    d = (np.array(P[ci][:2], float) - np.array(P[co][:2], float)) / L0
    m = L0 * (k - 1)
    for i in mv:
        P[i][0] = round(P[i][0] + m * d[0])
        P[i][1] = round(P[i][1] + m * d[1])
    return L0, math.dist(P[co][:2], P[ci][:2])


# ------------------------------------------------------------------------------------------------ holders
LOOSE_HOLDERS = {"g": ("gstroke",)}   # F2: a struck copy the masters' engine drew from the Regular's new drawing


def carry_holders(lay, name, old, new, skip=()):
    """Every other glyph in the layer with a contour that is `name`'s old contour moved as a whole (one offset, every
    point within 0.5) takes the new contour at that offset (whole, where the new one has other points: g's ear, F2).
    A LOOSE_HOLDERS glyph's contour with the new contour's point types (the engine drew it from the Regular's new
    drawing) takes it too, at the offset most of its points stand at. -> [names]"""
    import collections
    done = []
    for ci, (O, N) in enumerate(zip(old, new)):
        if O == N:
            continue
        n = len(O)
        for g in lay:
            if g.name == name or g.name in skip or not g.contours:
                continue
            cs = _pts(g)
            hit = False
            for k, P in enumerate(cs):
                exact = False
                if len(P) == n and [q[2] for q in P] == [q[2] for q in O]:
                    dx, dy = P[0][0] - O[0][0], P[0][1] - O[0][1]
                    exact = all(abs(p[0] - o[0] - dx) <= 0.5 and abs(p[1] - o[1] - dy) <= 0.5 for p, o in zip(P, O))
                if exact:
                    pass
                elif g.name in LOOSE_HOLDERS.get(name, ()) and any(
                        len(P) == len(R_) and [q[2] for q in P] == [q[2] for q in R_] for R_ in (O, N)):
                    R_ = O if len(P) == len(O) and [q[2] for q in P] == [q[2] for q in O] else N
                    (dx, dy), _c = collections.Counter((p[0] - q[0], p[1] - q[1]) for p, q in zip(P, R_)).most_common(1)[0]
                    if max(abs(p[0] - q[0] - dx) + abs(p[1] - q[1] - dy) for p, q in zip(P, R_)) > 120:
                        continue
                else:
                    continue
                cs[k] = [[q[0] + dx, q[1] + dy, q[2], q[3]] for q in N]
                hit = True
            if hit:
                _put(g, cs)
                done.append(g.name)
    return done


def _even_glyph(g, yr, xr=None):
    cs = _pts(g)
    reg = tuple(yr) + (tuple(xr) if xr else ())
    for ci, P in enumerate(cs):
        cs[ci] = [list(q) for q in LOOPS.even_nodes([tuple(q) for q in P], reg)[0]]
    AR.put(g, cs)


def _faults(g, yr):
    return len(K.report(g.name, [[tuple(q) for q in P] for P in _pts(g)], yr)[0])


# ------------------------------------------------------------------------------------------------ the passes
def regular(font):
    """The Regular's pass (normalize, after the tidy): H1. Records each changed glyph's points before and after
    (DELTA), so the masters' engine draws from the drawing before and the master pass builds the part itself."""
    lay = font.layers.defaultLayer
    b0 = {g.name: _pts(g) for g in lay if g.contours}
    notes = []
    hanging_tails(lay, 0.0, notes=notes)
    for nm in CAPS + RIGHT:
        if nm in lay and nm not in CAP_OUTER:
            _even_glyph(lay[nm], (-300, 10))
    notes += r_ball(lay, 0.0)
    notes += r_neck(lay)
    notes += profiles(lay, 1.0)            # H6 (F3): J's hook and t's tail, one thick to thin
    notes += glottal_even(lay)             # H13 (F8): the glottal stops' hook at one curvature
    notes += j_even(lay, "regular")        # H11 (F7): J's hook at one curvature at its nodes
    notes += hook_from_J(lay)              # H7 (F5): Ƒ takes J's finished hook
    notes += hook_from_J_right(lay)        # H11 (F7): Ʈ and Ɋ take it turned over
    notes += struck_J(lay)                 # H11 (F7): Ɉ is J with a bar
    notes += branch_from_h(lay)            # H12 (F7): ɦ's arch is h's
    notes += family_tails(lay, names=FAMILY_NAMES)   # H7 (F5): ƒ's lower tail on j's
    notes += tops_from_f(lay)              # H9 (F6): the top hooks and ƒ's top on f's hook
    og = _pts(lay["g"]) if "g" in lay else None
    if EAR_ONE_STROKE:                     # F2's ear as one stroke out of the bowl's top: withdrawn by the owner (F3, D)
        notes += g_ear_regular(lay)
    elif EAR_LAW and "g" in lay and "r" in lay:   # F4: the ear by its law (the Regular's own r ball)
        c0 = _ink_mid(lay["g"])
        notes += g_ear_by_law(lay, ear_end(lay), carry=False)
        notes += marks_follow(lay, "g", c0)
        notes += marks_clear(lay)          # H8 (F5): the marks over g clear of its raised ear
    if og is not None and _pts(lay["g"]) != og:
        notes.append(f"holders of g: {', '.join(carry_holders(lay, 'g', og, _pts(lay['g']))) or 'none'}")
    for g in lay:
        if g.name in b0 and _pts(g) != b0[g.name]:
            DELTA[g.name] = (b0[g.name], _pts(g))
    notes.append(f"changed: {', '.join(sorted(DELTA))}")
    return notes


def r_neck(lay):
    """0.94 (F3, A2 regression): r's arm neck at its true narrowest no thinner than parts' join law (the joins solve
    left it 38.4 under 39): parts.slide_necks, the join's own construction, on r; its holders follow."""
    import parts as PARTS
    if "r" not in lay:
        return []
    old = _pts(lay["r"])
    log = PARTS.slide_necks(lay, ["r"])
    new = _pts(lay["r"])
    held = carry_holders(lay, "r", old, new) if new != old else []   # r's own copies (n m h share the join, not the fault)
    return [f"H6 r neck: {'; '.join(map(str, log)) if log else 'held'}; carried to {held or 'none'}"]


def undo_regular(reg):
    """The masters' engine reads the Regular before this module's pass (bold.bold_font): each changed glyph less
    the pass's move, point by point (structure unchanged by H1)."""
    for name, (b, a) in DELTA.items():
        if name not in reg:
            continue
        now = _pts(reg[name])
        if [len(P) for P in now] != [len(P) for P in a]:
            _undo_struck(reg, name)                         # the letter already the drawing before (ends.before_font)
            continue
        if [len(P) for P in b] != [len(P) for P in a]:      # a span of another length (ʃ): the drawing before whole
            g = reg[name]
            for c, P in zip(g.contours, b):
                from ufoLib2.objects import Point
                c.points[:] = [Point(q[0], q[1], q[2], smooth=q[3]) for q in P]
            _undo_struck(reg, name)
            continue
        AR.put(reg[name], [[[n[0] - x[0] + y[0], n[1] - x[1] + y[1]] + list(n[2:]) for n, x, y in zip(N, A, B)]
                           for N, A, B in zip(now, a, b)])
        for c, B_ in zip(reg[name].contours, b):          # F2: the drawing before's smooth flags too (g's ear roots)
            for p_, q_ in zip(c.points, B_):
                p_.smooth = q_[3]
    return reg


def undo_structural(reg_new):
    """F3: a copy of the Regular with every glyph whose points this module's pass changed in number back at the
    drawing before the pass, moved by what later steps moved the glyph as a whole (the offset most of its unchanged
    contours' points stand at). Every other glyph as it is."""
    import collections
    import copy
    from ufoLib2.objects import Point
    names = [n for n, (b, a) in DELTA.items() if [len(P) for P in b] != [len(P) for P in a] and n in reg_new]
    if not names:
        return reg_new
    reg = copy.deepcopy(reg_new)
    for name in names:
        b, a = DELTA[name]
        now = _pts(reg[name])
        if [len(P) for P in now] != [len(P) for P in a]:
            continue
        off = collections.Counter((n_[0] - a_[0], n_[1] - a_[1]) for N, A_ in zip(now, a) for n_, a_ in zip(N, A_))
        dx, dy = off.most_common(1)[0][0] if off else (0, 0)
        for c, P in zip(reg[name].contours, b):
            c.points[:] = [Point(q[0] + dx, q[1] + dy, q[2], smooth=q[3]) for q in P]
        _undo_struck(reg, name)
    return reg


def _undo_struck(reg, letter):
    """F2: a struck glyph's letter part in the overlap layer (normalize built it from the letter after this pass) back
    to the letter the engine reads, at the layer's offset, where the pass changed the letter's structure (g's ear
    58 > 64: ǥ). bold.overlap_masters reads the master's ǥ from the letter only when the two have one structure."""
    import overlap as OV
    from ufoLib2.objects import Point
    if OV.LAYER not in reg.layers or letter not in reg:
        return
    L = reg[letter].contours
    for og in reg.layers[OV.LAYER]:
        info = og.lib.get("area.overlap")
        if not info or info["letter"] != letter or info["letter_contours"] != len(L):
            continue
        ox, oy = info["offset"]
        if [len(c.points) for c in og.contours[:len(L)]] == [len(c.points) for c in L]:
            continue
        for c, lc in zip(og.contours[:len(L)], L):
            c.points[:] = [Point(q.x + ox, q.y + oy, q.type, smooth=q.smooth) for q in lc.points]


def _put(g, cs):
    """arcs.put, and each point's smooth flag from cs (arcs.put keeps the old flags when the types match)."""
    AR.put(g, cs)
    for c, P in zip(g.contours, cs):
        for p_, q_ in zip(c.points, P):
            p_.smooth = bool(q_[3])


def _tm(lay_mid, lay_reg, lay_bold, name="nhookleft"):
    """The mid layer's share of the way from the Regular to the Bold, read on a stem the three share."""
    def w(lay):
        P = _pts(lay[name])[0]
        idx = tail_span(P)
        return abs(P[idx[18]][0] - P[idx[0]][0])
    a, b, m = w(lay_reg), w(lay_bold), w(lay_mid)
    return (m - a) / (b - a) if abs(b - a) > 1e-6 else 0.5


def master(font, reg, f, tip_k, stem):
    """A master's pass (bold.bold_font, last of the outline rules, before kerning): H1, H2, H3, H4, H5 on the
    default layer, H1 and H2 on the mid layer. f: the master's share of the way to the Bold (vector's f)."""
    notes = []
    lay = font.layers.defaultLayer
    rl = reg.layers.defaultLayer
    before_all = {g.name: _pts(g) for g in lay if g.contours}
    old = {n: _pts(lay[n]) for n in ("j", "g", "J", "t", "a", "c", "e", "r") if n in lay}
    src, _n = hanging_tails(lay, f, notes=notes, ref_ball=tail_ball(_pts(rl[TAIL])[0], tail_span(_pts(rl[TAIL])[0])))
    for nm in CAPS + RIGHT:
        if nm in lay and nm not in CAP_OUTER:
            _even_glyph(lay[nm], (-300, 10))
    notes += r_ball(lay, f)
    notes += struck_copy(lay, "y", "ystroke")
    # H2: g's ear. F2: its neck is the master's own ball over the Regular's ball / neck (1.68 at 400, A1's reading), in
    # every master and the mid layer: F1's neck law (x0.85 / x1.25 of the Regular's neck, the Light no thinner than
    # 0.70 of its stem) left the Light at 1.86 where the ball falls x0.91
    nreg = ear_neck(_pts(rl["g"])[0])
    breg = _ear_ball(_pts(rl["g"])[0])
    target = EAR_MARGIN["light" if f < 0 else "bold"] * nreg * _ear_ball(_pts(lay["g"])[0]) / breg
    if f < 0 and not EAR_ONE_STROKE:       # F3 (D): F1's floor kept with the planted ear (neck >= 0.70 stem at 300)
        target = max(target, NECK_STEM_MIN * stem + READ_OFFSET)
    if EAR_LAW:                            # F4: the ear by its law on this master's bowl and r ball (no search)
        notes += g_ear_by_law(lay, ear_end(lay))
    else:
        notes += g_ear_layer(lay, rl, target, "")
    # H3: J's hook (Light)
    if f < 0 and "J" in lay:                 # the kink is at the hook's lowest node: evened there (the bowl's bottom),
        b = _faults(lay["J"], (-20, 330))    # not in the ball (evening the whole hook thinned its neck 48 > 38)
        notes.append(f"H3 J: {j_bottom(lay['J'])}; faults {b} > {_faults(lay['J'], (-20, 330))}")
    # H4: cut ends
    notes += cut_ends(lay, tip_k)
    notes += profiles(lay, tip_k)          # H6 (F3): J's hook and t's tail, one thick to thin
    notes += glottal_even(lay, rl=rl)      # H13 (F8): the glottal stops' hook at one curvature (the Regular's S)
    notes += j_turns(lay, f)               # H10 (F6): J's (and Ɉ's) outer turn at one curvature in the Bold
    if f != 0:                             # H11 (F7): J's hook even at the instances on the way from the Regular
        notes += j_even(lay, "bold" if f > 0 else "light", rl)
    notes += hook_from_J(lay)              # H7 (F5): Ƒ takes this master's J's hook
    notes += hook_from_J_right(lay)        # H11 (F7): Ʈ and Ɋ take it turned over
    notes += struck_J(lay, rl=reg.layers["overlap"] if "overlap" in reg.layers else None)   # H11 (F7): Ɉ is J
                                           # with a bar (its bar starting where the variable font's Regular's does)
    notes += branch_from_h(lay)            # H12 (F7): ɦ's arch is this master's h's
    notes += family_tails(lay, names=FAMILY_NAMES)   # H7 (F5): ƒ's lower tail on this master's j
    notes += tops_from_f(lay)              # H9 (F6): the top hooks and ƒ's top on this master's f's hook
    notes += l_hooks_master(lay)           # F4: l.ss04's family takes this master's t's hook
    notes += marks_master(lay, rl)         # F4: the acute family's joins on their straights
    for n, O in old.items():
        N = _pts(lay[n])
        if N != O:
            notes.append(f"holders of {n}: {', '.join(carry_holders(lay, n, O, N, skip=LEFT + CAPS + RIGHT + J_STRUCK + J_HOOKS)) or 'none'}")
    notes += held_sides(lay, before_all, rl, stem)
    notes += marks_clear(lay)              # H8 (F5): the marks over g clear of its raised ear (on its final ink)
    if f > 0 and "mid" in font.layers and len(font.layers["mid"]):
        mid = font.layers["mid"]
        tm = _tm(mid, rl, lay) if "nhookleft" in mid else 0.5
        rj = tail_span(_pts(rl["j"])[0])
        RJ = [list(_pts(rl["j"])[0][i]) for i in rj]
        msrc = [[a[0] + tm * (b[0] - a[0]), a[1] + tm * (b[1] - a[1])] + list(a[2:]) for a, b in zip(RJ, src)]
        hanging_tails(mid, tm * f, names_left=("nhookleft",), caps=(), right=("qhooktail", "rtail"), src=msrc,
                      notes=notes)
        for nm in ("qhooktail", "rtail", "nhookleft"):
            if nm in mid:
                _even_glyph(mid[nm], (-300, 10))
        notes += branch_from_h(mid, H_src=h_at_share(rl, lay, tm))   # H12 (F7): ɦ's arch on h's at its share
        notes += mid_tops(mid, rl, lay, tm)  # H9 (F6): the mid layer's top hooks on f's at its share
        notes += glottal_even(mid, rl=rl)    # H13 (F8): (the mid layer draws none today)
        mt = EAR_MARGIN["mid"] * nreg * _ear_ball(_pts(mid["g"])[0]) / breg if "g" in mid else target
        if "g" in mid:
            og = _pts(mid["g"])
            if EAR_LAW:                    # F4: the mid layer's end at its share of the r ball (it has no r)
                notes += g_ear_by_law(mid, ear_end(mid, tm, rl, lay), " mid", carry=False)
            else:
                notes += g_ear_layer(mid, rl, mt, " mid")
            ng = _pts(mid["g"])
            notes.append(f"mid holders of g: {', '.join(carry_holders(mid, 'g', og, ng)) or 'none'} (share {tm:.2f})")
    return notes


def _ear_ball(P):
    return EN.inscribed(P, EN.TERMINALS["g"][0])[0]


def g_ear_regular(lay):
    """F2: the Regular's ear on the same construction (ear_stroke), at its own neck as drawn."""
    if "g" not in lay:
        return []
    g = lay["g"]
    cs = _pts(g)
    P = [list(q) for q in cs[0]]
    n0 = ear_neck(P)
    b = _ear_ball(P)
    r = ear_stroke(P, n0)
    if r is None:
        return ["H2 g ear: no stroke found"]
    Q, nk, sl, lam = r
    cs[0] = Q
    _put(g, cs)
    return [f"H2 g ear: one stroke (root slid {sl:.2f} up the oval, share {lam:.2f}); neck {n0:.1f} > {nk:.1f}, "
            f"ball {b:.1f} (ball / neck {b / nk:.2f}), {len(P)} > {len(Q)} points"]


def held_sides(lay, before, rl, stem):
    """F2: a letter this pass reshapes keeps the sides the engine gives it (bold.side_change on the Regular's zone edges
    and this master's: bold_bearings.json, light_bearings.json), read again on its new ink: its outline moves by the
    left side's miss and its advance takes the right's; its composites (a component of it first, at its advance) take
    the same advance. Only where the pass moved a zone edge. F1's ear ball and a's cut left the Light's a and g 0.7 and
    0.9 off their measured sides."""
    import bold as B
    v = B.vector(stem)
    out = []
    for name, b in before.items():
        if name not in lay or name not in rl or len(name) != 1 or not name.isalpha():
            continue
        g = lay[name]
        now = _pts(g)
        if now == b:
            continue
        l0, r0_ = B._zone_edges([[tuple(q) for q in P] for P in b], name)
        b0, b1 = B._zone_edges([[tuple(q) for q in P] for P in now], name)
        if abs(b0 - l0) < 1e-6 and abs(b1 - r0_) < 1e-6:
            continue
        g0, g1 = B._zone_edges(B.glyph_contours(rl[name]), name)
        dl, dr, held = B.side_change(name, v, g0, g1, b0, b1, rl[name].width)
        shift = round(g0 + dl - b0)
        w0 = g.width
        w1 = held if held is not None else round(b1 + shift + rl[name].width - g1 + dr)
        if not shift and w1 == w0:
            continue
        if shift:
            _put(g, [[[q[0] + shift, q[1]] + list(q[2:]) for q in P] for P in now])
        g.width = w1
        comps = [h.name for h in lay if h.components and h.components[0].baseGlyph == name and h.width == w0]
        for nm in comps:
            lay[nm].width = w1
        out.append(f"sides of {name}: ink moved {shift:+d}, advance {w0} > {w1} (and {len(comps)} composites)")
    return out


def g_ear_layer(lay, rl, target, tag):
    if "g" not in lay:
        return []
    g = lay["g"]
    cs = _pts(g)
    n0 = ear_neck(cs[0])
    Q, n1 = g_ear([list(q) for q in cs[0]], [list(q) for q in _pts(rl["g"])[0]], target)
    r = ear_stroke(Q, target) if EAR_ONE_STROKE else None
    tail = ""
    if r is not None:
        Q, n1, sl, lam = r
        tail = f"; one stroke (root slid {sl:.2f}, share {lam:.2f})"
    if not EAR_ONE_STROKE:                 # F3 (D): the planted ear's underside nodes at one curvature (the Bold's
        for i in ear_nodes(Q)[1]:          # underside node read 1.54, its mid layer 1.41): handle lengths only
            Q, rb, ra = solve_node(Q, i, EAR_YR, aim=EAR_AIM)
            if rb is not None and ra is not None and ra < rb - 0.01:
                tail += f"; underside node {i} {rb:.2f} > {ra:.2f}"
    og = _pts(g)
    cs[0] = Q
    _put(g, cs)
    held = carry_holders(lay, "g", og, _pts(g))        # F2: ǥ's letter takes the ear too (F1's left it behind)
    return [f"H2{tag} g ear: neck {n0:.1f} > {n1:.1f} (target {target:.1f}){tail}; carried to {held}"]


def _j_least(P, iB):
    """J's stroke through the hook: the least distance from the inside (the bowl's inner bottom to the ball's inner
    node) to the outside (the ball's outer node to the bowl's outer straight end), iB the outer lowest node."""
    n = len(P)
    inner = _samples([P[(iB + k) % n] for k in range(26, 33)], 0, 6, 80)
    outer = _samples([P[(iB + k) % n] for k in range(-3, 4)], 0, 6, 80)
    return float(np.hypot(inner[:, None, 0] - outer[None, :, 0], inner[:, None, 1] - outer[None, :, 1]).min())


def j_bottom(g):
    """H3 (F2): J's Light hook evened at its outer lowest node by sliding that node along its level (its two handles
    held: the handle towards the ball grows, the one towards the bowl shortens) and the bowl side's handle along its own
    line, the least move that brings the node under J_AIM and keeps the stroke's least thickness through the hook as
    the engine drew it (F1's handle-only evening, the bowl side's far handle raised 44 > 62, thinned it 48 > 42)."""
    cs = _pts(g)
    P = cs[0]
    n = len(P)
    on = [i for i in range(n) if P[i][2]]
    iB = min(on, key=lambda i: (P[i][1], P[i][0]))
    reg = J_EVEN[0] + J_EVEN[1]

    def ratio(Q):
        return {i: r for i, *_x, r, fl, k in K.nodes([tuple(q) for q in Q], reg) if k == "CC" and r is not None}
    r0 = ratio(P)
    if r0.get(iB, 1.0) <= 1.25:
        return f"bottom {r0.get(iB, 1.0):.2f}, kept"
    L0 = _j_least(P, iB)
    rep0 = len(K.report("J", [[tuple(q) for q in P]], reg)[0])
    best = None
    for dx in range(0, 41):
        for d1 in range(-30, 11):
            Q = [list(q) for q in P]
            Q[iB][0] += dx
            Q[(iB + 1) % n][0] += d1
            r = ratio(Q)
            if r.get(iB, 9) > J_AIM or any(r[j] > max(r0.get(j, 0), 1.25) for j in r if j != iB):
                continue
            c = abs(_j_least(Q, iB) - L0) + 0.02 * (abs(dx) + abs(d1))
            if best is None or c < best[0]:
                best = (c, dx, d1, Q)
    if best is None:
        return f"bottom {r0[iB]:.2f}, no slide found"
    _c, dx, d1, Q = best
    if len(K.report("J", [[tuple(q) for q in Q]], reg)[0]) > rep0:
        return f"bottom {r0[iB]:.2f}, slide adds a fault"
    cs[0] = Q
    AR.put(g, cs)
    return (f"bottom {r0[iB]:.2f} > {ratio(Q)[iB]:.2f} (node +{dx}, its bowl-side handle {d1:+d}); least "
            f"{L0:.1f} > {_j_least(Q, iB):.1f}")


CUT_NAMES = ("t", "a", "c", "e")     # F2: c's and e's lower ends' level flat (12 at every weight) on the same law


def cut_ends(lay, k):
    notes = []
    if abs(k - 1) < 1e-6:
        return notes
    for nm in CUT_NAMES:
        if nm not in lay:
            continue
        g = lay[nm]
        cs = _pts(g)
        P = cs[0]
        c = t_cut(P) if nm == "t" else (a_cut(P) if nm == "a" else level_flat(P))
        if not c:
            notes.append(f"H4 {nm}: no cut found")
            continue
        n = len(P)
        if nm == "t":        # soft corners: the inner corner three points past the straight, its run and its handle
            co, ci, mv = (c[0] - 3) % n, (c[1] + 3) % n, [(c[1] + q) % n for q in range(5)]
        else:                # sharp corners: the straight itself grows about its middle, each end with its handle
            co, ci = c[0], c[1]
            L0 = math.dist(P[co][:2], P[ci][:2])
            d = (np.array(P[ci][:2], float) - np.array(P[co][:2], float)) / L0
            m = L0 * (k - 1) / 2
            for i, sg in ((ci, 1), ((ci + 1) % n, 1), (co, -1), ((co - 1) % n, -1)):
                P[i][0] = round(P[i][0] + sg * m * d[0])
                P[i][1] = round(P[i][1] + sg * m * d[1])
            L1 = math.dist(P[co][:2], P[ci][:2])
            mv = None
        if mv is not None:                   # t: the cut's straight (between the soft corners) on the tip's law
            ls = math.dist(P[c[0]][:2], P[c[1]][:2])
            L0c = math.dist(P[co][:2], P[ci][:2])
            u_ = (np.array(P[c[1]][:2], float) - P[c[0]][:2]) / ls
            d_ = (np.array(P[ci][:2], float) - P[co][:2]) / L0c
            kk = 1 + ls * (k - 1) / (L0c * float(u_ @ d_))
            scale_cut(P, co, ci, mv, kk)
            L0, L1 = ls, math.dist(P[c[0]][:2], P[c[1]][:2])
        cs[0] = P
        AR.put(g, cs)
        yr = (-20, 220) if nm in ("t", "c", "e") else (-20, 200)
        b = _faults(g, yr)
        if nm in ("t", "a"):                 # c's and e's flat runs corner to corner: no curve of theirs is touched
            _even_glyph(g, yr)
        notes.append(f"H4 {nm}: cut {L0:.1f} > {L1:.1f} (x{k:.3f}); faults {b} > {_faults(g, yr)}")
    return notes


def level_flat(P):
    """c's and e's lower end: the one level straight under 30 units, low on the right, between two corners (its ends'
    soft corners either side): (start, end) indices."""
    n = len(P)
    for i in range(n):
        j = (i + 1) % n
        if P[i][2] and P[j][2] == "line" and not P[i][3] and not P[j][3] and P[i][1] == P[j][1] \
                and 4 < abs(P[j][0] - P[i][0]) < 30 and P[i][1] < 260 and P[i][0] > 300:
            return i, j
    return None


def a_cut(P):
    n = len(P)
    best = None
    for i in range(n):
        j = (i + 1) % n
        if P[i][2] == "curve" and not P[i][3] and P[j][2] == "line" and not P[j][3] and P[i][1] < 150 \
                and P[i][0] > 300 and 30 < math.dist(P[i][:2], P[j][:2]) < 60 and P[i][1] < P[j][1]:
            best = (i, j)
    return best


# F1 left r's ball at 98.2: scaled to its share (94.2) about its top node the arm's neck read 38.8 > 31.1 (A1's
# ridge). F2 scales it about its first node (SHARE_ANCHOR)
SHARE_NAMES = ("g", "r")
# F2: r's ball scaled about its first node (where it leaves the arm's underside), not its top: the arm's neck holds
# (38.4 > 37.6 at 400, 48.1 > 48.1 at 800; about the top it read 30.0 and 38.2)
SHARE_ANCHOR = {"r": "first"}
R_REGION = (300, 620, 150, 600)      # r's ball and its joins
SHARE_FIX = {}               # name -> the Regular's ball scale onto its share (H5), applied in each master too


def r_ball(lay, f):
    """H5: r's ball and g's ear on their stated shares of the round end (ends.TERMINALS: 94.2, 83.6): in the Regular
    the ball scaled about its anchor to the share (ends.terminal_ball), in a master by the same factor (the master's
    ball law kept); then r's joins at one curvature (handle lengths), the ball's box."""
    out = []
    for nm in SHARE_NAMES:
        if nm not in lay:
            continue
        box, anchor, target = EN.TERMINALS[nm]
        P = _pts(lay[nm])[0]
        d0, _c = EN.inscribed(P, box)
        if f == 0.0:
            SHARE_FIX[nm] = target / d0
        k = SHARE_FIX.get(nm)
        if not k or abs(k - 1) < 0.004:
            continue
        saved = EN.TERMINALS[nm]
        EN.TERMINALS[nm] = (box, SHARE_ANCHOR.get(nm, anchor), d0 * k)
        try:
            out.append("H5 " + EN.terminal_ball(lay, nm))
        finally:
            EN.TERMINALS[nm] = saved
    g = lay["r"]
    b = _faults(g, (250, 620))
    lg = solve_nodes(g, R_REGION)
    out.append(f"H5 r: faults {b} > {_faults(g, (250, 620))} ({lg})")
    return out


def struck_copy(lay, base, name):
    """ɏ in a master (letter and stroke overlapping): its letter contour is y's, point for point, at the offset most
    of its points already stand at."""
    if base not in lay or name not in lay:
        return []
    Y = _pts(lay[base])[0]
    cs = _pts(lay[name])
    for ci, P in enumerate(cs):
        if len(P) != len(Y) or [q[2] for q in P] != [q[2] for q in Y]:
            continue
        import collections
        (dx, dy), _c = collections.Counter((p[0] - y[0], p[1] - y[1]) for p, y in zip(P, Y)).most_common(1)[0]
        mv = max(abs(p[0] - y[0] - dx) + abs(p[1] - y[1] - dy) for p, y in zip(P, Y))
        cs[ci] = [[y[0] + dx, y[1] + dy] + list(p[2:]) for p, y in zip(P, Y)]
        AR.put(lay[name], cs)
        return [f"H1y {name}: {base}'s contour (largest move {mv:.0f})"]
    return [f"H1y {name}: no contour of {base}'s structure"]


# ------------------------------------------------------------------------------------------------ one node at one curvature
NODE_AIM = 1.15


def solve_node(P, i, reg, aim=NODE_AIM, free=(-1, 1, -2, 2), grow=False):
    """Node i of contour P at one curvature by handle lengths only: its two handles along their own lines and the two
    far handles along theirs (from their own nodes), the least change that brings the node's ratio to `aim`, no other
    node in the region past its ratio before (or 1.25) and no other fault more. Returns (P, ratio before, after)."""
    from scipy.optimize import minimize
    n = len(P)
    T = [tuple(q) for q in P]
    hs = [(i + d) % n for d in free]
    base = [i if abs(d) == 1 else (i + (3 if d > 0 else -3)) % n for d in free]
    if any(T[h][2] is not None for h in hs):
        return P, None, None

    def ratios(Q):
        return {j: r for j, *_x, r, f_, k_ in K.nodes(Q, reg) if k_ == "CC" and r is not None}
    r0 = ratios(T)
    if i not in r0:
        return P, None, None
    rep0 = len(K.report("", [T], reg)[0])

    def build(s):
        Q = list(T)
        for h, b, sc in zip(hs, base, s):
            Q[h] = (T[b][0] + (T[h][0] - T[b][0]) * sc, T[b][1] + (T[h][1] - T[b][1]) * sc) + tuple(T[h][2:])
        return Q

    def cost(s):
        if min(s) < 0.3 or max(s) > 2.5:
            return 1e6
        if grow and any(x < 1.0 for x in s):                                  # every handle only lengthens: the
            return 1e6                                                       # outline moves out (the stroke never thins)
        Q = build(s)
        r = ratios(Q)
        c = 100 * max(0.0, r.get(i, 9.0) - aim) ** 2
        c += sum(100 * max(0.0, r[j] - max(r0.get(j, 0), 1.25)) ** 2 for j in r if j != i)
        return c + 0.05 * sum((x - 1) ** 2 for x in s)
    res = minimize(cost, [1.0] * len(hs), method="Nelder-Mead", options=dict(maxiter=600, xatol=1e-3, fatol=1e-6))
    Q = [list(q) for q in build(res.x)]
    for h in hs:
        Q[h][0], Q[h][1] = round(Q[h][0]), round(Q[h][1])
    r1 = ratios([tuple(q) for q in Q])
    if len(K.report("", [[tuple(q) for q in Q]], reg)[0]) > rep0 or r1.get(i, 9) >= r0[i]:
        return P, r0[i], r0[i]
    return Q, r0[i], r1.get(i)


def solve_nodes(g, reg, ci=0, names=None, rounds=2, free=(-1, 1, -2, 2), grow=False, aim=NODE_AIM):
    """Every node of contour ci in the region over 1.25 through solve_node; returns [(node, before, after)]."""
    cs = _pts(g)
    P = cs[ci]
    log = []
    for _ in range(rounds):
        bad = [j for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in P], reg) if k_ == "CC" and r is not None and r > 1.25]
        if not bad:
            break
        for j in bad:
            P, a, b = solve_node(P, j, reg, aim=aim, free=free, grow=grow)
            if a:
                log.append((j, round(a, 2), round(b, 2)))
    cs[ci] = P
    AR.put(g, cs)
    return log


# ------------------------------------------------------------------------------------------------ H6 (F3): thick to thin
# 0.94 third pass (A2's audit, build/r094/A2/audit.md; the owner, 2026-12-17: "look ... closely and examine how
# typically it smoothly goes from thick to thin in a subtle transition and smooth round arc"). One rule per stroke
# family, read on the stroke itself: its thickness (the least distance from its one edge to its other) along its arc,
# solved by the least move of the points the rule names (found by geometry, not by number) so the profile has one thick
# place and one thin place, monotone between them, with no node over 1.2 and no curvature fault more than the drawing
# had. The families:
#   hook into a ball (J and its copies): thickest at the stem, falling monotonically (a cosine) to its neck AT the bottom
#     of the turn (90 degrees turned), then rising no more than PROFILE_REGROW of the stem before the ball's entry
#     (one ball diameter and a half from its end); the neck is the drawing's own (the owner's "like y" ball / 1.45).
#   cut tail (t's): no swell at the bend (at most the stem), then one even taper (linear in arc length, eased in) to
#     a cut of CUT_END of the stem at 400, the cut's length then on the tip's law in each master (H4).
PROFILE_REGROW = 0.08        # a hook's rise from its neck to its ball's entry, of the stem (A2: at most 0.10)
TAPER_BAND = 0.12            # how far under the even taper a cut tail may run (of the stem)
CUT_END = 0.32               # t's cut, of the Regular's stem (A2: 0.30 to 0.35; c's 0.33)
REG_STEM = 78                # the Regular's lowercase stem (bold.REG_STEM)
PROFILE_AIM = 1.2            # every node in a fitted stroke at or under this curvature ratio (or its own before)
FIT_LOG = {}
FIT_LEN = (0.5, 2.0)          # a handle's length, of its own (no handle shrunk to a corner or run past its curve)
FIT_BEND = 2.0               # the cost of an edge turning less evenly than it did (its _bend over its own before)
FIT_MOVE = 40                # a node moves at most this far each way (a fit, not a redrawing)


def _edge(P, a, b, step=2.0):
    """Contour P from on-curve a to on-curve b (forward, wrapping), sampled about every `step` units."""
    n = len(P)
    pts, k = [], a
    while k != b:
        if P[(k + 1) % n][2] is None:
            c = np.array([P[k][:2], P[(k + 1) % n][:2], P[(k + 2) % n][:2], P[(k + 3) % n][:2]], float)
            L = sum(np.hypot(*(c[i + 1] - c[i])) for i in range(3))
            t = np.linspace(0, 1, max(8, int(L / step)), endpoint=False)[:, None]
            u = 1 - t
            pts.append(u ** 3 * c[0] + 3 * u * u * t * c[1] + 3 * u * t * t * c[2] + t ** 3 * c[3])
            k = (k + 3) % n
        else:
            p, q = np.array(P[k][:2], float), np.array(P[(k + 1) % n][:2], float)
            t = np.linspace(0, 1, max(2, int(np.hypot(*(q - p)) / step)), endpoint=False)[:, None]
            pts.append(p + (q - p) * t)
            k = (k + 1) % n
    pts.append(np.array([P[b][:2]], float))
    E = np.vstack(pts)
    d = np.diff(E, axis=0)
    return E[np.r_[True, np.hypot(d[:, 0], d[:, 1]) > 1e-6]]


def stroke_profile(P, A, B):
    """The stroke between edge A (a, b) and edge B of contour P: (arc length along A, thickness, degrees turned from
    A's start, A's samples). Thickness: each sample's least distance to B."""
    EA, EB = _edge(P, *A), _edge(P, *B)
    th = np.hypot(EA[:, None, 0] - EB[None, :, 0], EA[:, None, 1] - EB[None, :, 1]).min(1)
    d = np.diff(EA, axis=0)
    s = np.r_[0, np.cumsum(np.hypot(d[:, 0], d[:, 1]))]
    a = np.unwrap(np.arctan2(d[:, 1], d[:, 0]))
    a = np.r_[a, a[-1]]
    return s, th, np.abs(np.degrees(a - a[0])), EA


def _apply(P, free, x):
    """free: ("node", i, (its handles), "xy" / "x" / "y"): the node and its handles moved (10 units a step);
    ("len", h, node): handle h's length from its node, scaled along its own line; ("slide", (points), (a, b)): the
    points moved along the line a > b (10 units a step)."""
    Q = [list(q) for q in P]
    k = 0
    for f in free:
        if f[0] == "node":
            dx = 10 * x[k] if "x" in f[3] else 0.0
            k += "x" in f[3]
            dy = 10 * x[k] if "y" in f[3] else 0.0
            k += "y" in f[3]
            for i in (f[1],) + tuple(f[2]):
                Q[i][0] += dx
                Q[i][1] += dy
        elif f[0] == "slide":
            a, b = (np.array(P[j][:2], float) for j in f[2])
            u = (b - a) / np.hypot(*(b - a))
            for i in f[1]:
                Q[i][0] += 10 * x[k] * u[0]
                Q[i][1] += 10 * x[k] * u[1]
            k += 1
    for f in free:
        if f[0] == "len":
            h, b = f[1], f[2]
            Q[h][0] = Q[b][0] + (P[h][0] - P[b][0]) * x[k]
            Q[h][1] = Q[b][1] + (P[h][1] - P[b][1]) * x[k]
            k += 1
    return Q


def _bend(P, a, b, m=16):
    """How unevenly edge a > b of P turns: the curvature's change along it, squared, per unit of length (a round
    arc 0; a tight corner beside a flat run large)."""
    n = len(P)
    ks, k, s0 = [], a, 0.0
    while k != b:
        if P[(k + 1) % n][2] is None:
            c = np.array([P[k][:2], P[(k + 1) % n][:2], P[(k + 2) % n][:2], P[(k + 3) % n][:2]], float)
            t = np.linspace(0, 1, m)
            u = 1 - t
            d1 = (3 * (u * u)[:, None] * (c[1] - c[0]) + 6 * (u * t)[:, None] * (c[2] - c[1])
                  + 3 * (t * t)[:, None] * (c[3] - c[2]))
            d2 = 6 * u[:, None] * (c[2] - 2 * c[1] + c[0]) + 6 * t[:, None] * (c[3] - 2 * c[2] + c[1])
            v = np.hypot(d1[:, 0], d1[:, 1])
            kk = (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.maximum(v ** 3, 1e-9)
            ds = v / (m - 1)
            sl = s0 + np.r_[0, np.cumsum((ds[1:] + ds[:-1]) / 2)]
            ks.append(float(np.sum(np.diff(kk) ** 2 / np.maximum(np.diff(sl), 1e-3))))   # inside each curve (the
            s0 = sl[-1]                                                                   # nodes: their ratios)
            k = (k + 3) % n
        else:
            k = (k + 1) % n
    return sum(ks) * 1e4


def fit_stroke(P, A, B, free, target, reg, use=None, mono=(), aim=PROFILE_AIM, w_rate=0.0, w_bend=FIT_BEND):
    """The least move of `free` (above) that brings the stroke's thickness (stroke_profile) to target(s, turned, P),
    monotone over each (lo, hi, sign) of turned degrees in `mono`, no node in `reg` over max(aim, its own ratio) and
    no more curvature faults there. use(s, turned) -> mask of the samples the rule reads. Returns (contour, cost
    before, cost after)."""
    from scipy.optimize import minimize
    T0 = [tuple(q) for q in P]
    r0 = {j: r for j, *_x, r, f_, k_ in K.nodes(T0, reg) if k_ == "CC" and r is not None}
    rep0 = len(K.report("", [T0], reg)[0])
    bend0 = [_bend(P, *E_) for E_ in (A, B)]
    nlen = sum(1 for f in free if f[0] == "len")
    npar = sum(len(f[3]) if f[0] == "node" else 1 for f in free)
    x0 = np.array([0.0] * (npar - nlen) + [1.0] * nlen)

    def cost(x, rounded=False):
        if nlen and (min(x[npar - nlen:]) < FIT_LEN[0] or max(x[npar - nlen:]) > FIT_LEN[1]):
            return 1e6
        if npar > nlen and max(abs(x[:npar - nlen])) > FIT_MOVE / 10:
            return 1e6
        Q = _apply(P, free, x)
        if rounded:
            for q in Q:
                q[0], q[1] = round(q[0]), round(q[1])
        s, th, tu, _E = stroke_profile(Q, A, B)
        m = use(s, tu) if use else np.ones(len(s), bool)
        T = target(s, tu)
        if isinstance(T, tuple):                     # a band (lo, hi): only what falls outside it costs
            lo_, hi_ = T
            stem = max(hi_.max(), 1.0)
            c = 400 * float(np.mean((np.clip(lo_ - th, 0, None)[m] / stem) ** 2 + (np.clip(th - hi_, 0, None)[m] / stem) ** 2))
        else:
            stem = max(T.max(), 1.0)
            c = 400 * float(np.mean(((th - T)[m] / stem) ** 2))
        o = np.argsort(tu[m])
        tt, hh = tu[m][o], th[m][o]
        for lo, hi, sg in mono:                      # sg -1: falling as it turns, +1 rising
            k_ = (tt[1:] >= lo) & (tt[1:] <= hi)
            c += 50 * float(np.sum(np.clip(-sg * np.diff(hh)[k_], 0, None)) / stem)
        if w_rate:                                   # the rate of change per 10 units, no step over w_rate of the stem
            ss = s[m]
            rate = np.abs(np.diff(th[m])) / np.maximum(np.diff(ss), 1e-6) * 10 / stem
            c += 200 * float(np.sum(np.clip(rate - w_rate, 0, None)))
        TQ = [tuple(q) for q in Q]
        r = {j: rr for j, *_x, rr, f_, k_ in K.nodes(TQ, reg) if k_ == "CC" and rr is not None}
        c += sum(20 * max(0.0, rr - max(aim, r0.get(j, 0))) for j, rr in r.items())
        c += 100 * max(0, len(K.report("", [TQ], reg)[0]) - rep0)
        if w_bend:                                   # each edge's arc no less even than it was
            c += w_bend * sum(max(0.0, _bend(Q, *E_) / max(b0_, 1e-6) - 1) for E_, b0_ in zip((A, B), bend0))
        return c + 0.002 * float(np.sum((x - x0) ** 2))
    c0 = cost(x0)
    sim = [x0] + [x0 + 0.3 * np.eye(len(x0))[i] for i in range(len(x0))]
    res = minimize(cost, x0, method="Nelder-Mead",
                   options=dict(maxiter=3000, xatol=1e-3, fatol=1e-5, initial_simplex=np.array(sim)))
    x1 = res.x
    if cost(x1, True) > res.fun + 0.5:                   # whole units cost a fault: solved again on whole units
        for st in (0.05, 0.15, 0.3):
            sim = [x1] + [x1 + st * np.eye(len(x1))[i] for i in range(len(x1))]
            r2 = minimize(lambda x: cost(x, True), x1, method="Nelder-Mead",
                          options=dict(maxiter=1500, xatol=1e-3, fatol=1e-5, initial_simplex=np.array(sim)))
            x1 = r2.x
            if r2.fun < res.fun + 0.5:
                break
    Q = _apply(P, free, x1)
    for q in Q:
        q[0], q[1] = round(q[0]), round(q[1])
    c1 = cost(x1, True)
    if c1 >= c0:
        return [list(q) for q in P], c0, c0
    return Q, c0, c1


def _ons(P):
    return [i for i in range(len(P)) if P[i][2]]


def _next_on(P, i, d=1):
    n = len(P)
    k = (i + d) % n
    while not P[k][2]:
        k = (k + d) % n
    return k


def j_hook_parts(P):
    """J's hook by geometry: outer lowest node iB; the outer stem's end (the next node on from it); the ball's leftmost
    node; the inner lowest node (the lowest node above iB's level on the far side); the inner straight's end before it
    and the ball's inner node after it. -> dict of indices."""
    n = len(P)
    on = _ons(P)
    iB = min(on, key=lambda i: (P[i][1], P[i][0]))
    stem_o = _next_on(P, iB, 1)
    lo = [i for i in on if P[i][1] > P[iB][1] + 15 and P[i][1] < P[iB][1] + 120 and P[i][0] > P[iB][0] - 60]
    iI = min(lo, key=lambda i: P[i][1])
    stem_i = _next_on(P, iI, -1)
    ball_i = _next_on(P, iI, 1)
    ball_l = min([i for i in on if P[i][1] < P[ball_i][1] + 100], key=lambda i: P[i][0])
    return dict(iB=iB, stem_o=stem_o, iI=iI, stem_i=stem_i, ball_i=ball_i, ball_l=ball_l, ball_t=_next_on(P, ball_i, 1))


def j_hook(P, reg=(-20, 330)):
    """H6 on J's hook (contour P): -> (P, note)."""
    n = len(P)
    q = j_hook_parts(P)
    A, B = (q["ball_l"], q["stem_o"]), (q["stem_i"], q["ball_i"])
    s0, th0, tu0, _E = stroke_profile(P, A, B)
    total = tu0[-1]
    stem = abs(P[q["stem_o"]][0] - P[q["stem_i"]][0])
    ball = 2 * min(math.dist(P[q["ball_l"]][:2], P[q["ball_i"]][:2]), 9e9) / 2
    hook = s0 > 1.6 * ball
    neck = float(th0[hook].min())
    iI, bi = q["iI"], q["ball_i"]

    def target(s, tu):
        tau = tu[-1] - tu                                   # turned from the stem
        fall = neck + (stem - neck) * (1 + np.cos(np.pi * np.clip(tau, 0, 90) / 90)) / 2
        rise = neck + PROFILE_REGROW * stem * np.clip((tau - 90) / 60, 0, 1) ** 1.5
        return np.where(tau <= 90, fall, rise)

    def use(s, tu):
        return (s > 1.6 * ball) & (tu[-1] - tu > 8)
    free = [("node", iI, ((iI - 1) % n, (iI + 1) % n), "xy"), ("len", (q["stem_i"] + 1) % n, q["stem_i"]),
            ("len", (iI - 1) % n, iI), ("len", (iI + 1) % n, iI), ("len", (bi - 1) % n, bi), ("len", (bi + 1) % n, bi)]
    # monotone in the stem's own turning: falling to the bottom, rising after it (tu counts from the ball's end)
    mono = ((total - 88, total, +1), (0, total - 95, -1))
    Q, c0, c1 = fit_stroke(P, A, B, free, target, reg, use=use, mono=mono)
    return Q, f"neck {neck:.1f} of stem {stem:.0f}, profile cost {c0:.2f} > {c1:.2f}"


def t_tail_parts(P):
    """t's tail by geometry: the cut (t_cut: its outer and inner straight ends) and its soft corners' outer corner co
    (three points before) and inner corner ci (three after); the outer lowest node; the inner lowest node (the lowest
    on-curve past the cut); the outer stem's straight end (the node before the outer lowest) and the stem's top on the
    outside (the node before that); the inner stem's straight end (the node after the inner lowest) and its top."""
    n = len(P)
    c0, c1 = t_cut(P)
    co, ci = (c0 - 3) % n, (c1 + 3) % n
    oB = _next_on(P, co, -1)
    o_st = _next_on(P, oB, -1)
    iI = _next_on(P, ci, 1)
    i_st = _next_on(P, iI, 1)
    return dict(c0=c0, c1=c1, co=co, ci=ci, oB=oB, o_st=o_st, o_top=_next_on(P, o_st, -1), iI=iI, i_st=i_st,
                i_top=_next_on(P, i_st, 1))


def t_tail(P, end, reg=(-20, 220)):
    """H6 on t's tail (contour P), its cut end `end` units across: -> (P, note)."""
    n = len(P)
    q = t_tail_parts(P)
    A, B = (q["o_top"], q["co"]), (q["ci"], q["i_top"])
    stem = abs(P[q["i_st"]][0] - P[q["o_st"]][0])
    s0, th0, tu0, _E = stroke_profile(P, A, B)
    sb = float(np.interp(12, tu0, s0))                       # the bend begins 12 degrees round
    sE = float(s0[-1])

    def target(s, tu):
        u = np.clip((s - sb) / max(sE - sb, 1), 0, 1)
        u = np.where(u < 0.12, u * u / 0.24, u - 0.06) / 0.94   # eased in over its first eighth, then even
        line = stem + (end - stem) * u
        # a band under the even taper: never over it (no swell at the bend, no plateau), at most TAPER_BAND of the
        # stem under it before its last fifth (a heavy master's counter needs its bottom thinner), on it at the cut
        band = TAPER_BAND * stem * np.clip((1 - u) / 0.2, 0, 1)
        return line - band, line + 0.01 * stem

    def use(s, tu):
        return s > float(np.interp(1, tu0, s0))
    ci, iI = q["ci"], q["iI"]
    soft = [(q["c1"] + k) % n for k in range(0, 5)]          # the inner straight end, its soft corner, its handle
    o1, i1 = q["o_st"], q["i_st"]
    free = [("slide", tuple(soft), (q["c1"], q["c0"])), ("node", iI, ((iI - 1) % n, (iI + 1) % n), "xy"),
            ("node", o1, ((o1 + 1) % n,), "y"), ("node", i1, ((i1 - 1) % n,), "y"),
            ("len", (ci + 1) % n, ci), ("len", (iI - 1) % n, iI), ("len", (iI + 1) % n, iI),
            ("len", (q["i_st"] - 1) % n, q["i_st"]), ("len", (q["o_st"] + 1) % n, q["o_st"]),
            ("len", (q["oB"] - 1) % n, q["oB"])]
    Q, c0, c1 = fit_stroke(P, A, B, free, target, reg, use=use, mono=((20, 400, -1),), w_rate=0.05, w_bend=6.0)
    L0, L1 = math.dist(P[q["c0"]][:2], P[q["c1"]][:2]), math.dist(Q[q["c0"]][:2], Q[q["c1"]][:2])
    return Q, f"cut {L0:.1f} > {L1:.1f} (end {end:.1f} of stem {stem:.0f}), profile cost {c0:.2f} > {c1:.2f}"


# H6 (F3; A2's audit section 5): the glottal stops (ʔ ʕ Ɂ ɂ): the bowl's lower arm, 1.2 stems thick to the join, fell
# 0.6 of a stem in 20 units into the thin stem (a plateau then a drop). The arm now rises evenly from the join (where
# the outer curve leaves the stem, its node slid up the stem's edge) to its drawn thickness, one thick place, so the
# drop into the stem is the stem's own step only.
GLOT_JOIN = 1.15         # the arm's thickness where it meets the stem, in the stem's own width
GLOT_RUN = 0.55          # over this share of the arm from the join it rises evenly to the drawn thickness


def glottal_parts(P):
    """By geometry (bowl on the right; glottal() mirrors the reversed form): o_r the bowl's rightmost on-curve node,
    o_j the on-curve node before it (the outer curve leaves the stem there), i_j the nearest node above o_j (the
    inner curve's end at the stem), i_r the on-curve node before i_j (the counter's widest), the stem's width o_j to
    the node after i_j (the stem's left edge)."""
    n = len(P)
    ons = _ons(P)
    o_r = max(ons, key=lambda i: (P[i][0], P[i][1]))
    o_j = _next_on(P, o_r, -1)
    near = [i for i in ons if P[i][1] > P[o_j][1] + 5 and i not in (o_j, o_r)]
    i_j = min(near, key=lambda i: math.dist(P[i][:2], P[o_j][:2]))
    i_r = _next_on(P, i_j, -1)
    stem = abs(P[o_j][0] - P[_next_on(P, i_j)][0])
    return dict(o_j=o_j, i_j=i_j, o_r=o_r, i_r=i_r, stem=stem, A=(o_j, o_r), B=(i_r, i_j))


def _mirror(P):
    """Turned over about x = 0 and run the other way (each on-curve node's type from what now comes before it)."""
    R = [[-q[0]] + list(q[1:]) for q in reversed(P)]
    n = len(R)
    for i, q in enumerate(R):
        if q[2]:
            q[2] = "curve" if R[i - 1][2] is None else "line"
    # the first point of the original stays first: rotate so the list starts where it did
    return R[-1:] + R[:-1]


def glottal(P, reg=None):
    Q = [list(q) for q in P]
    # the reversed form (bowl left of the stem, its rightmost node the foot serif's): solved mirrored
    o_r = max(_ons(P), key=lambda i: P[i][0])
    flip = P[o_r][1] < 100
    if flip:
        Q = _mirror(Q)
    q = glottal_parts(Q)
    A, B = q["A"], q["B"]
    stem = q["stem"]
    reg = reg or (min(Q[q["o_j"]][1], Q[q["i_j"]][1]) - 40, max(Q[q["o_r"]][1], Q[q["i_r"]][1]) + 10)
    s0, th0, tu0, _E = stroke_profile(Q, A, B)
    sE = float(s0[-1])
    sm = GLOT_RUN * sE
    tm = float(np.interp(sm, s0, th0))
    j0 = GLOT_JOIN * stem

    def target(s, tu):
        u = np.clip(s / sm, 0, 1)
        e = u * u * (3 - 2 * u)
        line = j0 + (tm - j0) * e
        line = np.where(s > sm, np.interp(s, s0, th0), line)
        return line - 0.05 * stem, line + 0.05 * stem

    n = len(Q)
    oj, ij = q["o_j"], q["i_j"]
    free = [("node", oj, ((oj + 1) % n,), "y"), ("len", (oj + 1) % n, oj), ("len", (q["o_r"] - 1) % n, q["o_r"]),
            ("len", (ij - 1) % n, ij), ("len", (q["i_r"] + 1) % n, q["i_r"])]
    R, c0, c1 = fit_stroke(Q, A, B, free, target, reg, mono=((0, 60, +1),), w_rate=0.0, w_bend=4.0)
    th1 = stroke_profile(R, A, B)[1][0]
    if flip:
        R = _mirror(R)
    return R, f"join {th0[0]:.1f} > {th1:.1f} (stem {stem:.0f}), cost {c0:.2f} > {c1:.2f}"


GLOTTALS = ("glottalstop", "glottalstopreversed", "Glottalstopsmall", "glottalstopsmall")


LOOSE_SPAN = {"t": ("f_t", "f_f_t")}   # F3: ligatures whose t the masters' engine draws a few units off t's own (Light
                                        # 3 to 4, Bold 15): they take t's tail at the offset of its first point
LOOSE_TOL = 25


def carry_span(layers, name, old, new, pad=0):
    """F3: every other glyph (in each layer of `layers`) with a run of points that is the changed run of `name`'s
    contour (the points this pass moved, `pad` more each side) at one offset, types alike, takes the new run at that
    offset: the part found by its own points, wherever it stands (a struck glyph's merged outline, a copy). -> [names]"""
    done = []
    for ci, (O, N) in enumerate(zip(old, new)):
        if O == N or len(O) != len(N):
            continue
        n = len(O)
        ch = [i for i in range(n) if O[i][:2] != N[i][:2]]
        # the shortest circular window holding every changed point
        best = None
        for s in ch:
            span = max((i - s) % n for i in ch)
            if best is None or span < best[1]:
                best = (s, span)
        s0, span = best[0] - pad, best[1] + 2 * pad
        idx = [(s0 + k) % n for k in range(span + 1)]
        wo, wn = [O[i] for i in idx], [N[i] for i in idx]
        for lay in layers:
            for g in lay:
                if (lay is layers[0] and g.name == name) or not g.contours:
                    continue
                cs = _pts(g)
                hit = False
                for k, P in enumerate(cs):
                    m = len(P)
                    if m < len(wo):
                        continue
                    for st in range(m):
                        dx, dy = P[st][0] - wo[0][0], P[st][1] - wo[0][1]
                        tol = LOOSE_TOL if g.name in LOOSE_SPAN.get(name, ()) else 0.5
                        if all(P[(st + j) % m][2] == w[2] and abs(P[(st + j) % m][0] - w[0] - dx) <= tol
                               and abs(P[(st + j) % m][1] - w[1] - dy) <= tol for j, w in enumerate(wo)):
                            for j, w in enumerate(wn):
                                P[(st + j) % m][0], P[(st + j) % m][1] = w[0] + dx, w[1] + dy
                            hit = True
                            break
                if hit:
                    _put(g, cs)
                    done.append(g.name if lay is layers[0] else f"{g.name} ({lay.name})")
    return done


def profiles(lay, tip_k=1.0, rl=None, more=()):
    """H6 on one layer (the Regular's, a master's or its mid layer): J's hook and t's tail; their copies follow
    (carry_holders). tip_k: the master's tip over the Regular's (t's cut on the tip's law)."""
    notes = []
    import alternates as AL
    l_old = AL._t_hook(lay, AL.L_HOOK_REACH)[0] if "l.ss04" in lay and "t" in lay else None
    for name, fn in (("J", lambda P: j_hook(P)), ("t", lambda P: t_tail(P, CUT_END * REG_STEM * tip_k))):
        if name not in lay or not lay[name].contours:
            continue
        g = lay[name]
        cs = _pts(g)
        old = [[list(q) for q in P] for P in cs]
        cs[0], note = fn([list(q) for q in cs[0]])
        _put(g, cs)
        held = carry_span([lay] + list(more), name, old, _pts(g)) if _pts(g) != old else []
        notes.append(f"H6 {name}: {note}; carried to {held or 'none'}")
    if l_old is not None:                  # l.ss04's family is t's hook at L_HOOK_REACH (ends.l_hooks)
        notes.append("H6 " + EN.l_hooks(lay, l_old))
    for name in GLOTTALS:
        if name not in lay or not lay[name].contours:
            continue
        cs = _pts(lay[name])
        try:
            cs[0], note = glottal([list(q) for q in cs[0]])
        except (ValueError, IndexError) as e:
            notes.append(f"H6 {name}: not solved ({e})")
            continue
        _put(lay[name], cs)
        notes.append(f"H6 {name}: {note}")
    return notes


# ------------------------------------------------------------------------------------------------ F4: the marks
# 0.94 (F4, Part B 4): the acute family in the Light and the Bold (and the mid layer). The Regular's acutes are on
# whole-unit true joins (accents.true_joins, F3), the engine moves each master's points afresh and rounds them: the
# Light's capital acute's head runs into its straight at 15.3 degrees (a kink at 180, 897), the Bold's acute at 3.8,
# the graves likewise (true_joins on the Regular's grave alone failed the Light's stretch: a fallback, so the graves
# were left). Here, after the engine, in each master: (1) accents.true_joins (extremes level, handles on their
# straight's line within 4 units); (2) where a curve's handle still leaves its straight by more than MARK_JOIN_DEG
# (a short handle on whole units cannot), the node and its handle move together, the node at most MARK_NODE_MOVE
# units, the handle MARK_HANDLE_MOVE, to the nearest whole-unit pair on the line, the curve kept free of inflections.
MARK_JOIN_DEG, MARK_NODE_MOVE, MARK_HANDLE_MOVE = 1.0, 2, 8


def _infl4(a, b, c, d):
    cr = lambda u, v: u[0] * v[1] - u[1] * v[0]   # noqa: E731
    e = [(b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1]), (d[0] - c[0], d[1] - c[1])]
    return cr(e[0], e[1]) * cr(e[1], e[2]) < 0


def mark_joins(g):
    """g's curve-into-straight joins within MARK_JOIN_DEG on whole units. Returns [(node before, after, deg before,
    after)]."""
    import accents as AC
    AC.true_joins(g)
    out = []
    for c in g.contours:
        P = c.points
        n = len(P)
        for i, p in enumerate(P):
            if not p.type:
                continue
            for q, h, side in ((P[i - 1], P[(i + 1) % n], 1), (P[(i + 1) % n], P[i - 1], -1)):
                if not (q.type and h.type is None):
                    continue
                h2, e = (P[(i + 2) % n], P[(i + 3) % n]) if side > 0 else (P[i - 2], P[i - 3])

                def ang(px, py, hx, hy):
                    d, v = (px - q.x, py - q.y), (hx - px, hy - py)
                    if math.hypot(*v) < 0.5:
                        return 99.0
                    return abs(math.degrees(math.atan2(d[0] * v[1] - d[1] * v[0], d[0] * v[0] + d[1] * v[1])))
                a0 = ang(p.x, p.y, h.x, h.y)
                if a0 > AC.JOIN_TURN or a0 <= MARK_JOIN_DEG:
                    continue
                L0 = math.hypot(h.x - p.x, h.y - p.y)
                best = None
                for nx in range(-MARK_NODE_MOVE, MARK_NODE_MOVE + 1):
                    for ny in range(-MARK_NODE_MOVE, MARK_NODE_MOVE + 1):
                        px, py = p.x + nx, p.y + ny
                        for hx_ in range(-MARK_HANDLE_MOVE, MARK_HANDLE_MOVE + 1):
                            for hy_ in range(-MARK_HANDLE_MOVE, MARK_HANDLE_MOVE + 1):
                                hx, hy = h.x + nx + hx_, h.y + ny + hy_
                                aa = ang(px, py, hx, hy)
                                if aa > MARK_JOIN_DEG or _infl4((px, py), (hx, hy), (h2.x, h2.y), (e.x, e.y)):
                                    continue
                                key = (math.hypot(nx, ny) + 0.5 * abs(math.hypot(hx - px, hy - py) - L0) + aa, aa)
                                if best is None or key < best[0]:
                                    best = (key, px, py, hx, hy)
                if best:
                    out.append(((p.x, p.y), (best[1], best[2]), round(a0, 1), round(best[0][1], 2)))
                    p.x, p.y, h.x, h.y = best[1], best[2], best[3], best[4]
                    p.smooth = True
    return out


def _n_infl(c):
    """Inflections strictly inside one cubic (the roots of B' x B'' in (0, 1))."""
    p0, p1, p2, p3 = (np.array(q, float) for q in c)
    a, b, cc = p1 - p0, p2 - p1 - (p1 - p0), p3 - 3 * p2 + 3 * p1 - p0
    cr = lambda u, v: u[0] * v[1] - u[1] * v[0]   # noqa: E731
    A, B_, C_ = cr(b, cc), cr(a, cc), cr(a, b)
    if abs(A) < 1e-9:
        roots = [-C_ / B_] if abs(B_) > 1e-9 else []
    else:
        D = B_ * B_ - 4 * A * C_
        roots = [] if D < 0 else [(-B_ + sq) / (2 * A) for sq in (math.sqrt(D), -math.sqrt(D))]
    return sum(1 for t in roots if 1e-3 < t < 1 - 1e-3)


def _turns_between(R, M):
    """The most inflections any cubic reads between the Regular's drawing R and a master's M (same structure), on
    the way from one to the other, less the Regular's own (as audit_axis' turns reads)."""
    worst = 0
    for P, Q in zip(R, M):
        n = len(P)
        for i in range(n):
            if not P[i][2] or P[(i + 1) % n][2] is not None:
                continue
            idx = [i, (i + 1) % n, (i + 2) % n, (i + 3) % n]
            base = _n_infl([P[k][:2] for k in idx])
            for u in np.linspace(0.05, 1.0, 20):
                c = [[P[k][0] + u * (Q[k][0] - P[k][0]), P[k][1] + u * (Q[k][1] - P[k][1])] for k in idx]
                worst = max(worst, _n_infl(c) - base)
    return worst


def marks_master(lay, rl=None, tag=""):
    """F4: the acute family's joins (mark_joins) in a master; a glyph whose mended curves would turn on the way from
    the Regular (an inflection the Regular's curve has not, audit_axis' turns) keeps the engine's drawing."""
    import accents as AC
    done, kept = [], []
    for name in AC.ACUTE_NAMES:
        if name in lay and lay[name].contours:
            before = _pts(lay[name])
            r = mark_joins(lay[name])
            if r and rl is not None and name in rl:
                R = _pts(rl[name])
                if [[q[2] for q in P] for P in R] == [[q[2] for q in P] for P in before] and \
                        _turns_between(R, _pts(lay[name])) > _turns_between(R, before):
                    _put(lay[name], before)
                    kept.append(name)
                    continue
            if r:
                done.append(f"{name} {r[0][2]}>{r[0][3]}" + (f" (+{len(r) - 1})" if len(r) > 1 else ""))
    return [f"F4 marks{tag}: joins on the line in {', '.join(done) or 'none'}; kept as drawn (a turn on the way "
            f"from the Regular): {', '.join(kept) or 'none'}"]


# 0.94 (F4, Part B 5): l.ss04's family takes t's hook in every master. In the Regular ends.l_hooks finds the old hook
# point for point and moves it as t's moved; in the Light and the Bold the engine had drawn l.ss04's hook apart from
# t's (up to 39 units off), so it was never found and the variable font interpolated t's new hook at 400 to the old
# one at 300 and 800. Here the run is found by its point types (17 points from the stem's left edge's lower end, the
# edge upright above it), and set to the master's own t's hook at L_HOOK_REACH (alternates._t_hook), moved along x to
# the run's start.
def l_hooks_master(lay):
    import alternates as AL
    if "t" not in lay or not lay["t"].contours:
        return []
    hk = AL._t_hook(lay, AL.L_HOOK_REACH)[0]
    k = len(hk)
    types = [q[2] for q in hk]
    done = []
    for name in EN.L_FAMILY:
        if name not in lay:
            continue
        cs = _pts(lay[name])
        hit = None
        for ci, P in enumerate(cs):
            m = len(P)
            for s in range(m):
                if [P[(s + j) % m][2] for j in range(k)] != types:
                    continue
                if not (P[s - 1][2] and P[s - 1][0] == P[s][0] and P[s - 1][1] > P[s][1]):
                    continue
                dx = P[s][0] - hk[0][0]
                dev = max(math.hypot(P[(s + j) % m][0] - q[0] - dx, P[(s + j) % m][1] - q[1]) for j, q in enumerate(hk))
                if dev < 60 and (hit is None or dev < hit[3]):
                    hit = (ci, s, dx, dev)
        if hit is None:
            continue
        ci, s, dx, dev = hit
        P = cs[ci]
        for j, q in enumerate(hk):
            i = (s + j) % len(P)
            P[i][0], P[i][1] = q[0] + dx, q[1]
            if P[i][2]:
                P[i][3] = q[3]
        mend = _unturn(P, [(s + j) % len(P) for j in range(k)])
        _put(lay[name], cs)
        done.append(f"{name} ({dev:.0f}{'; ' + mend if mend else ''})")
    return [f"F4 l.ss04 family: t's hook in {', '.join(done) or 'none'}"]


def _ink_mid(g):
    xs = [p.x for c in g.contours for p in c.points]
    return (min(xs) + max(xs)) / 2 if xs else 0.0


def marks_follow(lay, base, c0):
    """F4: the marks above `base` (charset.centre_marks placed them on its ink's middle, before this pass) move level
    with that middle when a rule here changes the ink (g's ear: its ball 7 units further in at 400). The base's top
    anchor with them."""
    d = round(_ink_mid(lay[base]) - c0)
    if not d:
        return []
    moved = []
    for g in lay:
        cs = list(g.components)
        if len(cs) < 2 or cs[0].baseGlyph != base:
            continue
        for c in cs[1:]:
            m = c.baseGlyph
            if m in lay and any(a.name == "_top" for a in lay[m].anchors):
                t = list(c.transformation)
                t[4] += d
                c.transformation = tuple(t)
                moved.append(g.name)
    for a in lay[base].anchors:
        if a.name == "top":
            a.x += d
    return [f"F4 marks over {base} moved {d:+d}: {', '.join(sorted(set(moved))) or 'none'}"]


def _unturn(P, run):
    """A cubic of the run whose handles all but line up and so turn twice (an inflection the curve does not mean: the
    Bold t's hook, handle (323, 125) under its node (326, 139)) takes the least whole-unit move of one handle, at most
    2 units, that leaves it one turn. Returns a note or ''."""
    n = len(P)
    notes = []
    for i in run:
        if not P[i][2] or P[(i + 1) % n][2] is not None:
            continue
        idx = [i, (i + 1) % n, (i + 2) % n, (i + 3) % n]
        if _n_infl([P[k][:2] for k in idx]) == 0:
            continue
        best = None
        for h in idx[1:3]:
            for dx in range(-2, 3):
                for dy in range(-2, 3):
                    if not dx and not dy:
                        continue
                    c = [list(P[k][:2]) for k in idx]
                    c[idx.index(h)] = [P[h][0] + dx, P[h][1] + dy]
                    if _n_infl(c) == 0 and not _infl4(*c) and (best is None or abs(dx) + abs(dy) < best[0]):
                        best = (abs(dx) + abs(dy), h, dx, dy)
        if best:
            _, h, dx, dy = best
            P[h][0] += dx
            P[h][1] += dy
            notes.append(f"curve at {P[i][0]:.0f},{P[i][1]:.0f} one turn (handle {dx:+d},{dy:+d})")
    return "; ".join(notes)


# ------------------------------------------------------------------------------------------------ H7 (F5): the hook family
# 0.94 fifth pass (owner 2026-12-18, Ƒ and Ɋ at 400: "still off against J and j"; A2's audit: ƒ's tails, the top hooks).
# Every hook that ends in a ball is one of two constructions, taken point for point from the master's own finished
# letter (never searched or tuned per master, so every weight between two masters is the same construction):
#   J's hook (a capital stem): Ƒ takes J's 19 hook points (inner straight end ... outer straight end), moved onto its
#     own outer straight end and lowest point. Ƒ's stem is J's in every master (86 / 148 / the Light's), so nothing
#     else moves: Ƒ's hook IS J's at every weight.
#   j's tail: as H1. A capital on j's tail turned over (Ɋ) takes the stem's extra width on the outer straight's run
#     (CAP_OUTER: the outer straight end at its own stem edge, its handle by the difference, the next by half), so its
#     curl, neck, thin point and ball are j's point for point; H1's rule (the inner straight end moved by the
#     difference) bent the inside and needed a handle solve in the Bold only, which read 1.33 / 1.37 at 600 / 700.
#   ƒ's lower tail and the top hooks (ƭ ƙ ɦ ɓ ƥ, ƒ's top): their own drawing kept (reach, depth, curl), the ball
#     scaled about its far node to the family's ball in that master and the neck brought to the family's neck by the
#     inside's turning node (j_tail's raise, turned over for a top hook), then the turn at one curvature: ƒ's lower
#     tail on j's (ball and neck), ƒ's top on f's, the top hooks on j's turned over.
J_HOOKS = ("Fhook",)
CAP_OUTER = ("Qhooktail", "Tretroflexhook")   # F6: Ʈ too (H1's rule read 1.29 / 1.31 at 600 / 700)
TOP_HOOKS = ("thook", "khook", "hhook", "bhook", "phook")
TOP_YR = (480, 900)
FAMILY_NAMES = ("florin",)   # F5: ƒ's lower tail. F6: the top hooks and ƒ's top are H9's (tops_from_f, f's hook): j's
                             # neck on their arch's top pushed the Bold's inside into a lump (build/r094/F5/before-after.md)
FLORIN_NECK = 0.88           # ƒ's lower neck in this module's reading, of j's: the least distance across reads ƒ's
                             # tail (its stem narrows into the turn) 0.895 of what the ridge reads, j's 1.0 (F5, at 400)


def j_span(P):
    """J's hook points, inner straight end to outer straight end (j_hook_parts)."""
    q = j_hook_parts(P)
    n = len(P)
    return [(q["stem_i"] + k) % n for k in range((q["stem_o"] - q["stem_i"]) % n + 1)]


def hook_from_J(lay, names=J_HOOKS):
    """Ƒ (and any name given) takes the layer's J's hook, point for point, at its own outer straight end and lowest."""
    if "J" not in lay:
        return []
    PJ = _pts(lay["J"])[0]
    S = [list(PJ[i]) for i in j_span(PJ)]
    out = []
    for name in names:
        if name not in lay or not lay[name].contours:
            continue
        g = lay[name]
        cs = _pts(g)
        ci = max(range(len(cs)), key=lambda k: len(cs[k]))
        P = cs[ci]
        i0, i1, iB = _left_ends(P)
        n = len(P)
        if (i1 - i0) % n + 1 != len(S):
            out.append(f"H7 {name}: J's hook not carried ({(i1 - i0) % n + 1} points against {len(S)})")
            continue
        dx, dy = P[i1][0] - S[18][0], P[iB][1] - S[15][1]
        own, jw = abs(P[i1][0] - P[i0][0]), abs(S[18][0] - S[0][0])
        before = [list(q) for q in P]
        for k in range(len(S)):
            i = (i0 + k) % n
            P[i][0], P[i][1] = S[k][0] + dx, S[k][1] + dy
        cs[ci] = P
        _put(g, cs)
        mv = max(math.dist(a[:2], b[:2]) for a, b in zip(before, P))
        out.append(f"H7 {name}: J's hook (moved {dx:+.0f}, {dy:+.0f}; stem {own:.0f}, J's {jw:.0f}; largest move {mv:.0f})")
    return out


def _carry_right_outer(P, src, cap_off=0.0):
    """j's tail turned over, its inside on the copy's inner stem edge; a wider stem taken up by the outer turn's first
    cubic (outer straight end to the lowest point): its end and upright handle at the copy's own outer edge, every
    other point j's (the lowest point's handle j's length, so the curvature there is j's): the curl, neck and ball
    are j's point for point."""
    idx = tail_span(P, right=True)
    M = [[-q[0], q[1]] for q in reversed(src)]
    dx = P[idx[18]][0] - M[18][0]
    dy = P[idx[3]][1] - M[3][1]
    x0 = P[idx[0]][0]
    for k, i in enumerate(idx):
        x, y = M[k][0] + dx, M[k][1] + dy
        if k in (0, 1):                    # the outer straight's end and its (upright) handle at the copy's own edge;
            x = x0 + (M[k][0] - M[0][0])   # the lowest point's handle keeps j's length (its curvature there j's)
        P[i][0], P[i][1] = round(x), round(y)
    return P


def _box(T):
    xs, ys = (T[12][0], T[6][0]), (T[15][1], T[9][1])
    return (min(xs) - 10, min(ys) - 10, max(xs) + 10, max(ys) + 10)


def span_ball(P, idx):
    T = [P[i] for i in idx]
    return EN.inscribed(P, _box(T))


def _ball_to(P, idx, target):
    """The ball of the span idx (19 points, j's layout: ball inner k 6, its turn k 9, its far node k 12) scaled about
    the far node to `target` (its diameter): ends.scale_ball on the run k 5 ... k 13 (the far node's outward handle
    stays, the inner node's rides with it)."""
    d0, c0 = span_ball(P, idx)
    if abs(target - d0) < 0.5:
        return P, d0, d0
    nodes = [idx[6], idx[9], idx[12]]
    pts = [idx[k] for k in range(5, 14)]
    best = (P, d0)
    k = target / d0
    for _ in range(4):                       # the reading is not exactly linear in the scale: three corrections
        Q = [list(q) for q in P]
        EN.scale_ball(Q, pts, nodes, idx[12], k)
        for i in pts:
            Q[i][0], Q[i][1] = round(Q[i][0]), round(Q[i][1])
        d1 = span_ball(Q, idx)[0]
        if abs(d1 - target) < abs(best[1] - target):
            best = (Q, d1)
        k *= target / d1 if d1 else 1
    return best[0], d0, best[1]


def _neck_to(P, idx, target, yr, sign=+1):
    """The inside's turning node (k 3) and its handles moved upright (sign +1: up, a hanging tail; -1: down, a top hook)
    until the neck (tail_neck) reads target; the turn's smooth nodes then at one curvature (even_nodes, solve_node)."""
    n0 = tail_neck([P[i] for i in idx])

    def trial(dy):
        Q = [list(q) for q in P]
        # a hanging tail: j_tail's raise (the node and its handles); a top hook: the far handles by half too, so the
        # arch's top does not run level into its next curve (a flat start: ƒ's top read an infinite ratio)
        for k, sh in (((2, 1.0), (3, 1.0), (4, 1.0)) if sign > 0 else ((2, 1.0), (3, 1.0), (4, 1.0), (5, 0.5), (6, 0.5), (7, 0.5))):
            Q[idx[k]][1] += sign * dy * sh
        for i in idx:
            Q[i][0], Q[i][1] = round(Q[i][0]), round(Q[i][1])
        Q = [list(q) for q in LOOPS.even_nodes([tuple(q) for q in Q], yr)[0]]
        Q, _a, _b = solve_node(Q, idx[3], yr, aim=NODE_AIM, free=(-1, 1, -2, 2))
        return [list(q) for q in Q], tail_neck([Q[i] for i in idx])
    if abs(target - n0) < 0.5:
        return P, n0, n0
    lo, hi = (0.0, max(0.0, (target - n0) * 1.6 + 2)) if target > n0 else (min(0.0, (target - n0) * 1.6 - 2), 0.0)
    best = (P, n0)
    for _ in range(14):
        mid = (lo + hi) / 2
        Q, nk = trial(mid)
        best = (Q, nk) if abs(nk - target) < abs(best[1] - target) else best
        if nk < target:
            lo = mid
        else:
            hi = mid
    return best[0], n0, best[1]


def top_span(P, yr=TOP_YR):
    """A top hook's 19 points in j's layout turned over (inner straight end, inner top, ball inner, ball bottom, ball's
    far node, top, outer end): the top's highest node iT, inner end 15 points before it."""
    n = len(P)
    on = [i for i in range(n) if P[i][2] and yr[0] <= P[i][1] <= yr[1]]
    iT = max(on, key=lambda i: (P[i][1], -P[i][0]))
    return [(iT + k) % n for k in range(-15, 4)]


def family_reading(lay, name, top=False):
    """(ball, neck) of the family letter's span in this layer: j (its tail) or f (its top hook)."""
    P = _pts(lay[name])[0]
    idx = top_span(P) if top else tail_span(P)
    return span_ball(P, idx)[0], tail_neck([P[i] for i in idx])


def family_tails(lay, notes=None, fam=None, names=None):
    """H7 on one layer: ƒ's lower tail on j's ball and neck, ƒ's top on f's, the top hooks on j's (turned over).
    fam: {"j": (ball, neck), "f": (ball, neck)} for a layer without the family letters (the mid layer: at its share)."""
    notes = notes if notes is not None else []
    fam = fam or {}
    jb, jn = fam.get("j") or (family_reading(lay, "j") if "j" in lay else (None, None))
    fb, fn = fam.get("f") or (family_reading(lay, "f", top=True) if "f" in lay else (None, None))
    jobs = [("florin", False, jb, jn * FLORIN_NECK if jn else jn, (-300, 10))]
    # F6: ƒ's top and the top hooks are H9's (tops_from_f: f's hook itself, not j's law turned over)
    for name, top, b, nk, yr in jobs:
        if names is not None and name not in names:
            continue
        if name not in lay or not lay[name].contours or b is None:
            continue
        g = lay[name]
        cs = _pts(g)
        ci = max(range(len(cs)), key=lambda k: len(cs[k]))
        P = [list(q) for q in cs[ci]]
        idx = top_span(P) if top else tail_span(P)
        P, b0, b1 = _ball_to(P, idx, b)
        P, n0, n1 = _neck_to(P, idx, nk, yr, -1 if top else +1)
        P, fix = _tidy_span(P, idx, yr)
        cs[ci] = P
        _put(g, cs)
        notes.append(f"H7 {name} {'top' if top else 'tail'}: ball {b0:.1f} > {b1:.1f} (family {b:.1f}), neck {n0:.1f} > "
                     f"{n1:.1f} (family {nk:.1f}){'; ' + fix if fix else ''}")
    return notes


# ------------------------------------------------------------------------------------------------ H8 (F5): marks over g
# 0.94 (F4 raised g's ear: its top 530 > 599 at 400, 622 at 800; the circumflex's nearest approach to it fell 93 > 45
# at 400 and 85 > 24 at 800). The ear is kept; the marks over g rise by g's own top anchor, in each master, the least
# whole number of units that leaves every mark at least EAR_MARK_GAP from g's ink (their x as centre_marks set them).
EAR_MARK_GAP = 62            # at the masters: 60 at every weight between (the marks' offsets interpolate straight)


class _FlatPen:
    def __init__(self, layer, n=24):
        from fontTools.pens.basePen import BasePen

        class P(BasePen):
            def __init__(s, gs):
                super().__init__(gs)
                s.pts, s.cur = [], None

            def _moveTo(s, p):
                s.cur = p
                s.pts.append(p)

            def _lineTo(s, p):
                a, b = np.array(s.cur, float), np.array(p, float)
                s.pts += [tuple(a + (b - a) * t) for t in np.linspace(0, 1, 12)[1:]]
                s.cur = p

            def _curveToOne(s, a, b, c):
                p0 = s.cur
                for k in range(1, n + 1):
                    t = k / n
                    u = 1 - t
                    s.pts.append(tuple(u ** 3 * p0[i] + 3 * u * u * t * a[i] + 3 * u * t * t * b[i] + t ** 3 * c[i] for i in (0, 1)))
                s.cur = c
        self.pen = P(layer)


def _ink(lay, name, dx=0.0, dy=0.0):
    p = _FlatPen(lay).pen
    lay[name].draw(p)
    return np.array(p.pts, float) + np.array([dx, dy])


def marks_clear(lay, base="g", gap=EAR_MARK_GAP):
    """H8: every composite on `base` with marks: the least raise (whole units, at least 0) of the marks and the base's
    top anchor that leaves each mark `gap` or more from the base's ink. -> notes."""
    if base not in lay:
        return []
    B = _ink(lay, base)
    comps = [g for g in lay if len(g.components) > 1 and g.components[0].baseGlyph == base]
    need, worst = 0, {}
    for g in comps:
        for c in g.components[1:]:
            t = c.transformation
            M = _ink(lay, c.baseGlyph, t[4], t[5])
            d0 = float(np.hypot(B[:, None, 0] - M[None, :, 0], B[:, None, 1] - M[None, :, 1]).min())
            worst[g.name] = round(d0, 1)
            if d0 >= gap:
                continue
            lo, hi = 0, int(gap * 2)
            while lo < hi:                                # the least whole raise
                mid = (lo + hi) // 2
                Mm = M + np.array([0.0, mid])
                d = float(np.hypot(B[:, None, 0] - Mm[None, :, 0], B[:, None, 1] - Mm[None, :, 1]).min())
                lo, hi = (mid + 1, hi) if d < gap else (lo, mid)
            need = max(need, lo)
    if not need:
        return [f"H8 marks over {base}: clear ({min(worst.values()) if worst else '-'})"]
    for g in comps:
        for c in g.components[1:]:
            t = list(c.transformation)
            t[5] += need
            c.transformation = tuple(t)
    for a in lay[base].anchors:
        if a.name == "top":
            a.y += need
    return [f"H8 marks over {base} up {need} (nearest before: {', '.join(f'{k} {v}' for k, v in sorted(worst.items()))})"]


def _tidy_span(P, idx, yr):
    """After the ball and neck moves: a cubic of the span bent into an inflection takes the least change of its two
    handle lengths (along their own lines, 0.6 to 1.4) that leaves it one turn; then each smooth node over 1.25 (not an
    inflection node) at one curvature (solve_node). -> (P, note)."""
    n = len(P)
    notes = []
    sp = set(idx)
    for i in idx[:-1]:
        if not P[i][2] or P[(i + 1) % n][2] is not None or (i + 3) % n not in sp:
            continue
        c = [i, (i + 1) % n, (i + 2) % n, (i + 3) % n]
        if _n_infl([P[k][:2] for k in c]) == 0:
            continue
        best = None
        for s1 in np.linspace(0.6, 1.4, 17):
            for s2 in np.linspace(0.6, 1.4, 17):
                q = [list(P[k][:2]) for k in c]
                q[1] = [q[0][0] + (q[1][0] - q[0][0]) * s1, q[0][1] + (q[1][1] - q[0][1]) * s1]
                q[2] = [q[3][0] + (q[2][0] - q[3][0]) * s2, q[3][1] + (q[2][1] - q[3][1]) * s2]
                q = [[round(v) for v in w] for w in q]
                if _n_infl(q) == 0:
                    cost = abs(s1 - 1) + abs(s2 - 1)
                    if best is None or cost < best[0]:
                        best = (cost, q)
        if best:
            P[c[1]][0], P[c[1]][1] = best[1][1]
            P[c[2]][0], P[c[2]][1] = best[1][2]
            notes.append(f"curve at {P[i][0]:.0f},{P[i][1]:.0f} one turn")
    for _ in range(2):
        bad = [j for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in P], yr)
               if k_ == "CC" and r is not None and r > 1.25 and not f_ and j in sp]
        for j in bad:
            P, a, b = solve_node(P, j, yr)
            P = [list(q) for q in P]
            if a and b and b < a:
                notes.append(f"node {j} {a:.2f} > {b:.2f}")
    return P, "; ".join(notes)


# ------------------------------------------------------------------------------------------------ H9 (F6): top hooks on f's
# 0.94 sixth pass (the owner, 2026-12-19: "hooks and tails still need a bit more smoothing and polishing"). The top
# hooks (ƭ ƙ ɦ ɓ ƥ) and ƒ's top are f's hook: one construction, read on f in each master (and the mid layer at its
# share), so their ball / neck and their thick-to-thin run are f's at every weight. F5 put j's tail law on them (the
# neck raised by the inside's top node): j's Bold neck (80) sits 20 units over the arch's own top (60), so the inside
# top was pushed down into a lump and the stroke ran thin > thick > thin. Here, on each letter's own reach and top:
#   1. the arch's top: the inside's top node (with its handles) at f's top thickness under the letter's own top, so
#      the arch is never thinner than the neck it runs into (f: top 54 / neck 53 at 400);
#   2. the ball: f's ball points (its inner node and its handles through its far node and its handle, span k 5 ... 13)
#      placed with its far node on the letter's own far node's x and at f's depth under the letter's top;
#   3. the two curves joining them (the inside's top > the ball's inner node, the ball's far node > the top): their
#      four handle lengths only (along their own lines), solved so the neck reads f's neck, the stroke falls from the
#      arch to the neck in one monotone run, and no node of the hook is over TOP_AIM (or its own before).
TOP_FROM_F = ("thook", "khook", "hhook", "bhook", "phook", "florin")
TOP_AIM = 1.20
TOP_LEN = (0.45, 2.2)
TOP_SHELF = True             # F7
TOP_NECK_AIM = 2.15          # F7: the ball's inner node (where the neck meets the ball) no tighter a step than this, or f's


def f_top(lay, name="f"):
    """f's top hook: its 19 points (top_span)."""
    P = _pts(lay[name])[0]
    return [list(P[i]) for i in top_span(P)]


def _top_profile(P, idx, top=False):
    """The hook's stroke along its outside, the ball's far node to the outer straight's end: thickness to the inside
    (the inner straight's end to the ball's inner node). top: also the sample at the outside's top node."""
    s, th, tu, E = stroke_profile(P, (idx[12], idx[18]), (idx[0], idx[6]))
    if top:
        return s, th, int(np.argmin(np.hypot(E[:, 0] - P[idx[15]][0], E[:, 1] - P[idx[15]][1])))
    return s, th


def _mono_cost(th, skip=6):
    """One dip: falling to its least, rising after (a rise before or a fall after costs its size)."""
    th = np.convolve(th, np.ones(3) / 3, "same")[1:-1]
    i = int(np.argmin(th[skip:])) + skip
    up = np.clip(np.diff(th[:i]), 0, None).sum()
    down = np.clip(-np.diff(th[i:]), 0, None).sum()
    return float(up + down)


TOP_SHELF_R = 195            # F7: the inside from the stem into the neck one round arc: no stretch flatter than this
TOP_SHELF_FROM = 0.3         # radius (2.5 Regular stems; the hook's size is fixed across weight) past this share of the
                             # arch from the stem (its ease out of the straight)
TOP_SHELF_W = (15.0, 4.0, 10.0, 3000.0)   # a stem of shelf, the valley past f's, the dip, a node past the aim
TOP_SLIDE_LEFT = 0.35        # the inner top node may slide toward the stem by this share of its reach from it


def top_shelf(P, idx, stem, m=32):
    """F7: the inside of a top hook from the stem's straight end (k 0) over the inner top (k 3) to the ball's inner
    node (k 6): the length (in stems) of the stretches flatter than TOP_SHELF_R stems of radius, the arch's first
    TOP_SHELF_FROM left out (the ease out of the stem), and the curvature's fall before it rises into the neck
    (a valley, as curvecheck reads one: 0 for one rising arc)."""
    n = len(P)
    ks, ds = [], []
    for a, skip in ((idx[0], TOP_SHELF_FROM), (idx[3], 0.0)):
        c = np.array([P[(a + k) % n][:2] for k in range(4)], float)
        for t in np.linspace(0, 1, m + 1)[:-1] + 0.5 / m:
            u = 1 - t
            d1 = 3 * u * u * (c[1] - c[0]) + 6 * u * t * (c[2] - c[1]) + 3 * t * t * (c[3] - c[2])
            d2 = 6 * u * (c[2] - 2 * c[1] + c[0]) + 6 * t * (c[3] - 2 * c[2] + c[1])
            v = math.hypot(*d1)
            if t < skip:
                continue
            ks.append(abs(d1[0] * d2[1] - d1[1] * d2[0]) / max(v ** 3, 1e-9))
            ds.append(v / m)
    ks, ds = np.array(ks), np.array(ds)
    flat = float(ds[ks < 1 / TOP_SHELF_R].sum()) / stem
    top = int(np.argmax(ks))
    pk = np.maximum.accumulate(ks[:top + 1])
    valley = float(((pk - ks[:top + 1]) / np.maximum(pk, 1e-9)).max()) if top > 0 else 0.0
    return flat, valley


# F8 (the owner, 2026-12-20: "keep refining and smoothening out the curves of the top hooks"): F7's shelf term read only
# the stretches flatter than one radius; the inside still flattened over its top (the flattest place of the whole arc
# sat at the inner top node, its radius 5 to 8 stems at 300, between a tighter shoulder and the neck). The inside from
# the stem's straight end into the neck is now one arc that only tightens: its curvature never slackens along the way
# (a round arc's is even; f's leaves the stem wide and curls into the ball). TOP_ROUND_W: the cost of the curvature's
# total slackening, in stems (a top 0.25 / stem flatter than its shoulder costs 25).
TOP_ROUND = True
TOP_ROUND_W = 100.0


def top_round(P, idx, stem, m=24):
    """F8: the inside k0 > k3 > k6: (its curvature's total slackening, times the stem; the longest run with curvature
    under 1 / (8 stems), in stems; the curvature's sign flips)."""
    n = len(P)
    ks, ds = [], []
    for a in (idx[0], idx[3]):
        c = np.array([P[(a + k) % n][:2] for k in range(4)], float)
        t = np.linspace(0, 1, m + 1)[:-1] + 0.5 / m
        u = 1 - t
        d1 = 3 * (u * u)[:, None] * (c[1] - c[0]) + 6 * (u * t)[:, None] * (c[2] - c[1]) + 3 * (t * t)[:, None] * (c[3] - c[2])
        d2 = 6 * u[:, None] * (c[2] - 2 * c[1] + c[0]) + 6 * t[:, None] * (c[3] - 2 * c[2] + c[1])
        v = np.hypot(d1[:, 0], d1[:, 1])
        ks.append((d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.maximum(v ** 3, 1e-9))
        ds.append(v / m)
    ks, ds = np.concatenate(ks), np.concatenate(ds)
    ks = ks * (1 if np.median(ks) >= 0 else -1)
    pk = m + int(np.argmax(ks[m:]))        # the neck: the inside's tightest place; past it the ball's own entry
    slack = float(np.clip(-np.diff(ks[:pk + 1]), 0, None).sum()) * stem
    ks, ds = ks[:pk + 1], ds[:pk + 1]
    run = best = 0.0
    for k, d in zip(ks, ds):
        run = run + d if k < 1 / (8 * stem) else 0.0
        best = max(best, run)
    return slack, best / stem, int(np.sum(np.diff(np.sign(ks)) != 0))


TOP_TENS = (0.45, 0.72)      # F8: the inside arch's handle tensions (of its rise, of its width), least and most
TOP_GRID = dict(drop=(0.0, 0.06, 0.12, 0.18), dy3=(0.0, 0.06, 0.12, 0.18, 0.24), x3=(-0.2, 0.2, 9), ta=6, tb=6,
                b=(0.4, 0.6, 0.8, 1.0))
TOP_MONO_W = 50.0            # F8: the stroke's one fall from the stem into the neck outranks the inside's roundness


def _cross(a, b):
    return float(a[0] * b[1] - a[1] * b[0])


def _unit(a, b):
    v = np.subtract(b[:2], a[:2])
    return v / max(np.hypot(*v), 1e-9)


def _meet(p, u, q, v):
    """Where the line p + s u meets q + t v: (s, t)."""
    M = np.array([u, -np.asarray(v)]).T
    if abs(np.linalg.det(M)) < 1e-9:
        return None
    return np.linalg.solve(M, np.subtract(q[:2], p[:2]))


def _inside(R, idx, x0, y0, y3, x6, y6, b0, d, dy3, x3, ta, tb, bs):
    """F8: the inside k0 .. k5 rebuilt, every handle on its own drawn direction (an upright or a slanted stem, a level
    top): k0 slid d down the stem's straight, k3 at (x3, y3 - dy3), the arch's handles ta and tb of the reach to where
    their tangents meet; k5 bs of its drawn length from k6; k4's length the one that gives the top > ball curve the
    arch's curvature at k3 (one curvature across the top). None if impossible."""
    n = len(R)
    us = _unit(R[idx[0]], R[(idx[0] - 1) % n])            # down the stem's straight
    u1 = _unit(R[idx[0]], R[idx[1]])
    u2 = _unit(R[idx[3]], R[idx[2]])
    u4 = _unit(R[idx[3]], R[idx[4]])
    u5 = _unit(R[idx[6]], R[idx[5]])
    p0 = np.array(R[idx[0]][:2], float) + us * d
    p3 = np.array([x3, y3 - dy3], float)
    m = _meet(p0, u1, p3, u2)
    if m is None or m[0] <= 0 or m[1] <= 0:
        return None
    p1, p2 = p0 + u1 * ta * m[0], p3 + u2 * tb * m[1]
    c = p3 - p2
    k3 = (2 / 3) * abs(_cross(p3 - p2, p2 - p1)) / max(np.hypot(*c), 1e-9) ** 3
    p6 = np.array(R[idx[6]][:2], float)
    p5 = p6 + u5 * bs * b0
    h = abs(_cross(u4, p5 - p3))                         # k5's distance off the top's tangent
    if h <= 0 or k3 <= 0:
        return None
    a = math.sqrt((2 / 3) * h / k3)
    p4 = p3 + u4 * a
    if np.dot(p6 - p4, u4) <= 2:
        return None
    Q = [list(q) for q in R]
    for k, p in enumerate((p0, p1, p2, p3, p4, p5)):
        Q[idx[k]][0], Q[idx[k]][1] = float(p[0]), float(p[1])
    return Q


TOP_OUT_MOVE = 0.15          # F8: the outside's handles rebalanced, its curve moving at most this share of the stem
TOP_OUT_COST = 0.15          # and only where it pays: a move of 0.1 stem must buy 0.1 of slackening
TOP_OUT_GRID = (0.6, 1.4, 17)


def _kprof(P, starts, m=24):
    """Curvature (signed so the run's median is positive) and arc steps along the cubics starting at `starts`."""
    n = len(P)
    ks, ds = [], []
    for a in starts:
        c = np.array([P[(a + k) % n][:2] for k in range(4)], float)
        t = np.linspace(0, 1, m + 1)[:-1] + 0.5 / m
        u = 1 - t
        d1 = 3 * (u * u)[:, None] * (c[1] - c[0]) + 6 * (u * t)[:, None] * (c[2] - c[1]) + 3 * (t * t)[:, None] * (c[3] - c[2])
        d2 = 6 * u[:, None] * (c[2] - 2 * c[1] + c[0]) + 6 * t[:, None] * (c[3] - 2 * c[2] + c[1])
        v = np.hypot(d1[:, 0], d1[:, 1])
        ks.append((d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.maximum(v ** 3, 1e-9))
        ds.append(v / m)
    ks, ds = np.concatenate(ks), np.concatenate(ds)
    return ks * (1 if np.median(ks) >= 0 else -1), ds


def round_outside(R, idx, stem, yr=TOP_YR):
    """F8: the outside from the ball's far node over the top into the stem (k 12 > 15 > 18) loosening all the way (no
    top flatter than the shoulder after it): the top's two handles (k 14, k 16) and the stem end's (k 17) rescaled
    along their own lines, the nodes kept, the curve moving at most TOP_OUT_MOVE of the stem. -> (R, note)."""
    E0 = np.vstack([_samples([R[i] for i in idx], 12, 18, 30)])

    def slack(Q):
        ks, _d = _kprof(Q, (idx[12], idx[15]))
        return float(np.clip(np.diff(ks), 0, None).sum()) * stem

    def build(s):
        Q = [list(q) for q in R]
        for (h, b), sc in zip(((14, 15), (16, 15), (17, 18)), s):
            Q[idx[h]][0] = R[idx[b]][0] + (R[idx[h]][0] - R[idx[b]][0]) * sc
            Q[idx[h]][1] = R[idx[b]][1] + (R[idx[h]][1] - R[idx[b]][1]) * sc
            Q[idx[h]][0], Q[idx[h]][1] = round(Q[idx[h]][0]), round(Q[idx[h]][1])
        return Q

    def dev(Q):
        E = _samples([Q[i] for i in idx], 12, 18, 30)
        return float(np.hypot(E[:, None, 0] - E0[None, :, 0], E[:, None, 1] - E0[None, :, 1]).min(1).max())
    def ratios(Q):
        return {j: r for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in Q], yr)
                if k_ == "CC" and r is not None and j in (idx[12], idx[15])}
    r0 = ratios(R)
    lim = {j: max(TOP_AIM, r) for j, r in r0.items()}
    s0 = slack(R)
    best = (s0, (1.0, 1.0, 1.0), R, 0.0)
    bc = s0
    g = np.linspace(*TOP_OUT_GRID)
    for a in g:
        for b in g:
            for c in g:
                Q = build((a, b, c))
                sl = slack(Q)
                if sl >= bc - 1e-3:
                    continue
                dv = dev(Q)
                if dv <= TOP_OUT_MOVE * stem and sl + TOP_OUT_COST * dv / stem < bc \
                        and all(r <= lim.get(j, TOP_AIM) for j, r in ratios(Q).items()):
                    best = (sl, (a, b, c), Q, dv)
                    bc = sl + TOP_OUT_COST * dv / stem
    return best[2], f"outside slack {s0:.2f} > {best[0]:.2f} (handles {', '.join(f'{v:.2f}' for v in best[1])}, moved {best[3]:.1f})"


def round_inside(R, idx, fn, stem, yr, r6max):
    """F8: the inside of a top hook, stem to ball, as one arc that only tightens: a grid over the inside's stem end
    (TOP_DROP), its top node's place, the arch's two tensions and the ball's inner handle (_inside), each read for
    slackening (top_round), F7's shelf, the neck (f's, fn), the stroke falling from the arch into the neck, and the
    ball's inner node no sharper a step than r6max; then the best on whole units. -> (R, note)."""
    n = len(R)
    x0, y0 = R[idx[0]][:2]
    y3, x3c = R[idx[3]][1], R[idx[3]][0]
    x6, y6 = R[idx[6]][:2]
    b0 = math.dist(R[idx[5]][:2], R[idx[6]][:2])
    span = x3c - x0
    T0 = [tuple(q) for q in R]

    def score(Q, full=True):
        sl, run, fl = top_round(Q, idx, stem)
        c = TOP_ROUND_W * sl + 15.0 * top_shelf(Q, idx, stem)[0] + 30.0 * max(0.0, run - 0.25)
        if not full:
            return c
        nk = tail_neck([Q[i] for i in idx])
        c += 4 * ((nk - fn) / fn * 10) ** 2
        _s, th, top = _top_profile(Q, idx, True)
        c += TOP_MONO_W * _mono_cost(th) + 2 * float(np.clip(min(th[:top + 1].min(), fn) - th[top:], 0, None).sum())
        for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in Q], yr):
            if k_ == "CC" and r is not None and j in (idx[3], idx[6], idx[0]):
                c += 20 * max(0.0, r - (r6max if j == idx[6] else TOP_AIM))
        c += 0.3 * sum(math.dist(Q[idx[k]][:2], T0[idx[k]][:2]) for k in range(6)) / stem
        return c
    G = TOP_GRID
    cands = []
    for d, dy3 in [(a, b) for a in G["drop"] for b in G["dy3"]]:
        for x3 in x3c + span * np.linspace(*G["x3"]):
            for ta in np.linspace(*TOP_TENS, G["ta"]):
                for tb in np.linspace(*TOP_TENS, G["tb"]):
                    for bs in G["b"]:
                        Q = _inside(R, idx, x0, y0, y3, x6, y6, b0, d * stem, dy3 * stem, x3, ta, tb, bs)
                        if Q is not None:
                            cands.append((score(Q, False), (d * stem, dy3 * stem, x3, ta, tb, bs)))
    cands.sort(key=lambda c: c[0])
    best = (score(R), None, R)
    for _c, p in cands[:120]:
        Q = _inside(R, idx, x0, y0, y3, x6, y6, b0, *p)
        for q in Q:
            q[0], q[1] = round(q[0]), round(q[1])
        s = score(Q)
        if s < best[0]:
            best = (s, p, Q)
    if best[1] is None:
        return R, "inside kept"
    d, dy3, x3, ta, tb, bs = best[1]
    return best[2], (f"inside: drop {d:.0f}, top {x3 - x3c:+.0f},{-dy3:+.0f}, tensions {ta:.2f} / {tb:.2f}, "
                     f"ball handle x{bs:.2f}")


def top_hook(P, F, yr=TOP_YR, aims=None):
    """One top hook (contour P) built on f's span F (19 points, this layer's). aims: {k: f's own ratio at its node k}
    (a node of the hook is held to max(TOP_AIM, f's)). -> (P, note)."""
    from scipy.optimize import minimize
    aims = aims or {}
    idx = top_span(P, yr)
    L = [list(P[i]) for i in idx]
    Q = [list(q) for q in P]
    d3 = (L[15][1] - (F[15][1] - F[3][1])) - L[3][1]
    for k in (2, 3, 4):
        Q[idx[k]][1] += d3
    ox, oy = L[12][0] - F[12][0], L[15][1] - F[15][1]
    for k in range(5, 14):
        Q[idx[k]][0], Q[idx[k]][1] = F[k][0] + ox, F[k][1] + oy
    fn = tail_neck(F)
    T0 = [tuple(q) for q in Q]
    # free: the inside's top node slid along its level (with its handle into the ball; the handle into the stem
    # keeps its place, so it lengthens), then handle lengths: the inside top's into the ball and the top's into the
    # ball. The outside arch (stem to top) stays the letter's.
    room = max(0.0, (Q[idx[6]][0] - Q[idx[3]][0]) - (F[6][0] - F[3][0]))
    room_l = TOP_SLIDE_LEFT * max(0.0, Q[idx[3]][0] - Q[idx[0]][0])       # F7: toward the stem too (the shelf)
    stem = abs(Q[idx[18]][0] - Q[idx[0]][0])
    # and the outside's top node (with its handle into the ball) slid back along its level where the letter's top
    # sits nearer its ball than f's does (ƒ's slanted top: the stroke over the ball ran thick and the ball read large)
    back = max(0.0, (F[12][0] - F[15][0]) - (Q[idx[12]][0] - Q[idx[15]][0]))
    # F6: and the inside arch's two handles (out of the stem, into the top): a long reach's inside shoulder ran
    # thinner than the neck (thook at 400: 45 against 54), so the stroke fell to the shoulder, rose over the top and
    # fell again into the ball
    # (F6, dev 6: the ball's own two outward handles stay f's: lengthened, they filled the ball's inside and the ball
    # read 2 to 3% over f's)
    # Each handle's length is solved as a multiple of f's own share of its curve's chord (its tension), from f's
    # (1.0), along the letter's own handle direction: the result does not depend on the handles the letter came with.
    HK = ((4, 3, 6), (14, 15, 12), (1, 0, 3), (2, 3, 0))      # (handle, its node, the curve's other node), span k
    hs = [(idx[h], idx[b]) for h, b, _o in HK]
    fsh = [math.dist(F[h][:2], F[b][:2]) / max(math.dist(F[b][:2], F[o][:2]), 1e-6) for h, b, o in HK]
    dirs = []
    for h, b, _o in HK:
        v = np.subtract(T0[idx[h]][:2], T0[idx[b]][:2])
        dirs.append(v / max(np.hypot(*v), 1e-9))
    hook = {idx[k]: k for k in (3, 6, 9, 12, 15)}
    bend0 = [max(_bend(T0, idx[0], idx[9]), 1e-6), max(_bend(T0, idx[9], idx[18]), 1e-6)]
    shelf0 = top_shelf(F, list(range(19)), abs(F[18][0] - F[0][0]))     # f's own (its valley is the model's)

    def build(x, rnd=False):
        R = [list(q) for q in T0]
        sl = x[0] * room if x[0] >= 0 else x[0] * room_l
        R[idx[3]][0] += sl
        R[idx[4]][0] += sl
        R[idx[15]][0] -= x[-1] * back
        R[idx[14]][0] -= x[-1] * back
        for (h, b, o), u, fs, sc in zip(HK, dirs, fsh, x[1:-1]):
            L_ = sc * fs * math.dist(R[idx[b]][:2], R[idx[o]][:2])
            R[idx[h]][0] = R[idx[b]][0] + u[0] * L_
            R[idx[h]][1] = R[idx[b]][1] + u[1] * L_
        if rnd:
            for q in R:
                q[0], q[1] = round(q[0]), round(q[1])
        return R

    def cost(x, rnd=False):
        if not -1 <= x[0] <= 1 or not 0 <= x[-1] <= 1 or min(x[1:-1]) < TOP_LEN[0] or max(x[1:-1]) > TOP_LEN[1]:
            return 1e6
        R = build(x, rnd)
        nk = tail_neck([R[i] for i in idx])
        c = 4 * ((nk - fn) / fn * 10) ** 2
        _s, th, top = _top_profile(R, idx, True)
        c += 2 * _mono_cost(th)
        c += 2 * float(np.clip(min(th[:top + 1].min(), fn) - th[top:], 0, None).sum())   # the arch never under the neck
        for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in R], yr):
            if k_ == "CC" and r is not None and j in hook:
                lim_ = max(TOP_AIM, aims.get(hook[j], 0) if hook[j] == 6 else min(aims.get(hook[j], 0), 1.25))
                c += 20 * max(0.0, r - lim_)   # the check's 1.25 but at the neck
                if TOP_SHELF:                  # F7: held to the aim (the neck to f's own) while the shelf is solved
                    c += TOP_SHELF_W[3] * max(0.0, r - (TOP_AIM + 0.02 if hook[j] != 6 else max(TOP_NECK_AIM, aims.get(6, 0)) + 0.05))
        c += 0.5 * (_bend(R, idx[0], idx[9]) / bend0[0] + _bend(R, idx[9], idx[18]) / bend0[1])
        if TOP_SHELF:                      # F7: one round arc from the stem into the neck (no flat shelf)
            fl, va = top_shelf(R, idx, stem)
            c += TOP_SHELF_W[0] * fl + TOP_SHELF_W[1] * max(0.0, va - shelf0[1]) + TOP_SHELF_W[2] * _mono_cost(th)
        return c + 0.01 * float(np.sum((np.array(x[1:-1]) - 1) ** 2))
    best = None
    for x3 in ((0.0, 0.3, 0.6, -0.3, -0.6) if TOP_SHELF else (0.0, 0.3, 0.6)):
        start = np.array([x3] + [1.0] * len(hs) + [0.5 if back else 0.0])
        sim = [start] + [start + 0.15 * np.eye(len(start))[i] for i in range(len(start))]
        res = minimize(cost, start, method="Nelder-Mead",
                       options=dict(maxiter=4000, xatol=1e-4, fatol=1e-6, initial_simplex=np.array(sim)))
        if best is None or res.fun < best.fun:
            best = res
    R = build(best.x, True)
    rnote = ""
    if TOP_ROUND:                          # F8: the inside rebuilt as one arc that only tightens into the neck
        r6 = max(TOP_NECK_AIM, aims.get(6, 0)) + 0.05
        R, onote = round_outside(R, idx, stem)
        R, rnote = round_inside(R, idx, fn, stem, yr, r6)
        rnote = onote + "; " + rnote
    nk = tail_neck([R[i] for i in idx])
    _s, th = _top_profile(R, idx)
    rs = {hook[j]: round(r, 2) for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in R], yr)
          if k_ == "CC" and r is not None and j in hook}
    sh = top_shelf(R, idx, stem)
    rd = top_round(R, idx, stem)
    return R, (f"top {d3:+.0f}, ball at {ox:+.0f},{oy:+.0f}; neck {tail_neck(L):.1f} > {nk:.1f} (f {fn:.1f}); "
               f"shelf {sh[0]:.2f} stems, valley {sh[1]:.2f} (f {shelf0[1]:.2f}); slack {rd[0]:.2f}, run {rd[1]:.2f}; {rnote}; "
               f"slide {(best.x[0] * room if best.x[0] >= 0 else best.x[0] * room_l):.0f} of {room:.0f} / -{room_l:.0f}, top back {best.x[-1] * back:.0f} of {back:.0f}; "
               f"handles {', '.join(f'{v:.2f}' for v in best.x[1:-1])}; "
               f"dip {_mono_cost(th):.1f}; nodes {rs}")


def f_aims(lay, name="f", yr=TOP_YR):
    """f's own curvature ratio at each node of its top hook (k 3, 6, 9, 12, 15)."""
    P = _pts(lay[name])[0]
    pos = {i: k for k, i in enumerate(top_span(P, yr))}
    return {pos[j]: r for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in P], yr)
            if k_ == "CC" and r is not None and j in pos}


def tops_from_f(lay, F=None, names=TOP_FROM_F, aims=None):
    """H9 on one layer: every top hook in `names` on f's hook (F: f's span for a layer without f, at its share)."""
    if F is None:
        if "f" not in lay:
            return []
        F = f_top(lay)
        aims = f_aims(lay)
    notes = []
    for name in names:
        if name not in lay or not lay[name].contours:
            continue
        g = lay[name]
        cs = _pts(g)
        ci = max(range(len(cs)), key=lambda k: len(cs[k]))
        cs[ci], note = top_hook(cs[ci], F, aims=aims)
        _put(g, cs)
        notes.append(f"H9 {name}: {note}")
    return notes


def mid_tops(mid, reg, bold, tm, names=TOP_FROM_F):
    """H9 on the mid layer (no f of its own): f's span at the layer's share of the way from the Regular to the Bold."""
    a, b = f_top(reg), f_top(bold)
    F = [[p[0] + tm * (q[0] - p[0]), p[1] + tm * (q[1] - p[1])] + list(p[2:]) for p, q in zip(a, b)]
    ra, rb = f_aims(reg), f_aims(bold)
    return tops_from_f(mid, F, names, {k: max(ra.get(k, 0), rb.get(k, 0)) for k in set(ra) | set(rb)})


# ------------------------------------------------------------------------------------------------ H10 (F6): J's outer turn
# 0.94 sixth pass: J's (and Ƒ's, its copy) outside, from the ball's leftmost node round to the hook's lowest node, is
# one cubic. In the Bold its two handles left the ball's side at radius 57 into the turn at 80 (1.41 across the ball's
# leftmost node) and the turn at 292 into the bottom at 394 (1.35 at the lowest node); the instances between the Regular
# (1.15) and the Bold read 1.30 / 1.36 at 600 / 700. The two handle lengths of that one cubic (along their own lines:
# the ball's side upright, the bottom level), solved together so both its end nodes sit at J_AIM or under, with no
# other node of the hook over max(1.25, its own) and no fault more. Run in the Bold only (the Regular's J is held and
# reads 1.15, the Light's 1.19).
J_TURN_AIM = 1.15


def even_cubic(P, i0, reg, aim=J_TURN_AIM, lo=0.5, hi=1.8):
    """The cubic from on-curve i0 (its handles i0+1, i0+2, its end i0+3) with its two handle lengths scaled together so
    both end nodes read `aim` or under. -> (P, (before at i0, at end), (after ...))."""
    from scipy.optimize import minimize
    n = len(P)
    a, h1, h2, b = i0, (i0 + 1) % n, (i0 + 2) % n, (i0 + 3) % n
    if P[h1][2] is not None or P[h2][2] is not None:
        return P, None, None
    T = [tuple(q) for q in P]

    def rat(Q):
        return {j: r for j, *_x, r, f_, k_ in K.nodes(Q, reg) if k_ == "CC" and r is not None}
    r0 = rat(T)
    rep0 = len(K.report("", [T], reg)[0])

    def build(s):
        Q = list(T)
        Q[h1] = (T[a][0] + (T[h1][0] - T[a][0]) * s[0], T[a][1] + (T[h1][1] - T[a][1]) * s[0]) + T[h1][2:]
        Q[h2] = (T[b][0] + (T[h2][0] - T[b][0]) * s[1], T[b][1] + (T[h2][1] - T[b][1]) * s[1]) + T[h2][2:]
        return Q

    def cost(s):
        if min(s) < lo or max(s) > hi:
            return 1e6
        r = rat(build(s))
        c = sum(100 * max(0.0, r.get(j, 9.0) - aim) ** 2 for j in (a, b) if j in r0)
        c += sum(100 * max(0.0, r[j] - max(r0.get(j, 0), 1.25)) ** 2 for j in r if j not in (a, b))
        return c + 0.05 * sum((x - 1) ** 2 for x in s)
    best = None
    for s0 in ((1, 1), (0.7, 1.2), (1.2, 0.8), (0.8, 1.1)):
        res = minimize(cost, s0, method="Nelder-Mead", options=dict(maxiter=800, xatol=1e-4, fatol=1e-7))
        best = res if best is None or res.fun < best.fun else best
    Q = [list(q) for q in build(best.x)]
    for h in (h1, h2):
        Q[h][0], Q[h][1] = round(Q[h][0]), round(Q[h][1])
    r1 = rat([tuple(q) for q in Q])
    ends = [j for j in (a, b) if j in r0]
    if len(K.report("", [[tuple(q) for q in Q]], reg)[0]) > rep0 or not ends or \
            max(r1.get(j, 9) for j in ends) >= max(r0[j] for j in ends):
        return P, (r0.get(a), r0.get(b)), (r0.get(a), r0.get(b))
    return Q, (r0.get(a), r0.get(b)), (r1.get(a), r1.get(b))


def j_outer_turn(lay, name="J", reg=(-20, 330)):
    """H10 on a layer's J: the cubic from the ball's leftmost node to the hook's lowest node, at one curvature at both
    ends (even_cubic). -> notes."""
    if name not in lay:
        return []
    g = lay[name]
    cs = _pts(g)
    ci = max(range(len(cs)), key=lambda k: len(cs[k]))
    P = cs[ci]
    q = j_hook_parts(P)
    i0 = q["ball_l"]
    if _next_on(P, i0, 1) != q["iB"]:
        return [f"H10 {name}: the ball's leftmost node does not run straight to the lowest ({i0}, {q['iB']})"]
    Q, r0, r1 = even_cubic(P, i0, reg)
    f = lambda r: "-" if r is None else " / ".join("-" if v is None else f"{v:.2f}" for v in r)
    out = [f"H10 {name}: outer turn {f(r0)} > {f(r1)}"]
    cs[ci] = Q
    _put(g, cs)
    return out


J_TURN_NAMES = {"bold": ("J", "Jstroke"), "light": ()}   # Ɉ: its own drawing (not an exact holder of J). Its
                        # Light's 2.14 at the lowest node is the bottom cubic's: evening that thinned its neck 48 > 45


def j_turns(lay, f):
    """H10 in a master (f: its share of the way to the Bold): J and Ɉ in the Bold. Ƒ takes J's hook after it
    (hook_from_J, in master)."""
    notes = []
    for nm in J_TURN_NAMES["bold" if f > 0 else "light"] if f != 0 else ():
        notes += j_outer_turn(lay, nm)
    return notes


# ------------------------------------------------------------------------------------------------ H11 (F7): J's family
# 0.94 seventh pass (the owner, 2026-12-20: "the T with a descender tail looks way different and off from the Ƒ which
# looks good"; "is the end of the tail descender here supposed to look like that?" on Ɋ). Survey of the installed
# serifs that draw them (build/r094/F7/survey.md): in every face the capital descending hooks Ƒ Ʈ Ɋ are ONE part, the
# right-curling two the left-curling one turned over (the same depth, ball, neck and reach within 2 units), and the
# lowercase ɋ ʈ are the face's j turned over. So here:
#   1. J's hook (the model: Ƒ takes it point for point, H7) is evened once in each master so that every weight between
#      reads one curvature at its nodes: in the Regular by its handle lengths alone, the outline within J_EVEN_MOVE of
#      the drawing (the owner's J at 400 kept); in the Bold by its handle lengths solved against the instances between
#      the Regular and the Bold (the variable font interpolates them; their node ratios at 500, 600, 700 rose to 1.19 /
#      1.20 / 1.19 where each master read 1.15); in the Light against itself and the instance half way to the Regular.
#   2. Ʈ and Ɋ take the master's J hook turned over (_carry_right, as ɋ takes j's), on their own outer straight end and
#      lowest point (their depth is J's and Ƒ's, -238, in every master); a stem other than J's moves the inner straight
#      end and its handle by the difference.
#   3. Ɉ (Jstroke) is J with a bar: its contour is the master's J contour point for point (start point included), so its
#      masters agree and its Light has no node of its own drawing (2.14 at the lowest node).
J_RIGHT = ("Tretroflexhook", "Qhooktail")
J_STRUCK = ("Jstroke",)
J_EVEN_AIM = 1.04            # the node ratio aimed at (in the Bold: at every instance on the way from the Regular)
J_EVEN_MOVE = {"regular": 2.0, "light": 2.5, "bold": 3.5}   # the outline's largest move (units)
J_EVEN_LEN = (0.6, 1.6)      # a handle's length, of its own
J_EVEN_TS = (0.0985, 0.2, 0.3085, 0.427, 0.555, 0.693, 0.841)   # avar t of 450 .. 750 (the Bold's instances)


def _seg_samples(P, nodes, n=24):
    out = []
    for a in nodes:
        b, c, d = (a + 1) % len(P), (a + 2) % len(P), (a + 3) % len(P)
        cc = [P[a][:2], P[b][:2], P[c][:2], P[d][:2]]
        out += [_bez(cc, s / n) for s in range(n + 1)]
    return np.array(out)


def _j_runs(P):
    """J's hook: the cubics whose handles the evening may change (inner lowest > ball inner > ball top > ball's far
    node > outer lowest > outer straight end) and the smooth nodes read."""
    q = j_hook_parts(P)
    cub = [q["iI"], q["ball_i"], q["ball_t"], q["ball_l"], q["iB"]]
    for a in cub:
        if P[(a + 1) % len(P)][2] is not None or P[(a + 2) % len(P)][2] is not None:
            return None, None, q
    return cub, [q["iI"], q["ball_i"], q["ball_t"], q["ball_l"], q["iB"]], q


def _tensions(P, a):
    """The cubic from on-curve a: each handle's length over its node's distance to the tangents' meeting point (1 at
    the meeting point; () when the tangents do not meet ahead)."""
    n = len(P)
    p0, p1, p2, p3 = (np.array(P[(a + k) % n][:2], float) for k in range(4))
    u, v = p1 - p0, p2 - p3
    M = np.array([u, -v]).T
    if abs(np.linalg.det(M)) < 1e-9:
        return ()
    k = np.linalg.solve(M, p3 - p0)
    if k[0] <= 0 or k[1] <= 0:
        return ()
    return (1 / k[0], 1 / k[1])


def _round_best(Q, hs, cost, rounds=2):
    """Q's handles hs on whole units: each rounded, then each tried one unit either way (x and y), the least cost kept."""
    Q = [list(q) for q in Q]
    raw = {h: tuple(Q[h][:2]) for h in hs}
    for h in hs:
        Q[h][0], Q[h][1] = round(Q[h][0]), round(Q[h][1])
    best = cost(Q)
    for _ in range(rounds):
        for h in hs:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                x, y = Q[h][0] + dx, Q[h][1] + dy
                if abs(x - raw[h][0]) > 1.2 or abs(y - raw[h][1]) > 1.2:
                    continue
                old = Q[h][0], Q[h][1]
                Q[h][0], Q[h][1] = x, y
                c = cost(Q)
                if c < best - 1e-9:
                    best = c
                else:
                    Q[h][0], Q[h][1] = old
    return Q


def _ratios(P, yr, nodes):
    r = {j: rr for j, *_x, rr, f_, k_ in K.nodes([tuple(p) for p in P], yr) if k_ == "CC" and rr is not None and not f_}
    return [r.get(j, 1.0) for j in nodes]


def j_even(lay, kind, rl=None, name="J", yr=(-20, 330)):
    """H11 (1) on a layer's J. kind: 'regular', 'light' or 'bold' (rl: the Regular's layer, the Bold solved against
    the instances between). -> notes."""
    from scipy.optimize import minimize
    if name not in lay or not lay[name].contours:
        return []
    g = lay[name]
    cs = _pts(g)
    P0 = [list(q) for q in cs[0]]
    cub, nodes, q = _j_runs(P0)
    if cub is None:
        return [f"H11 {name}: hook not in cubics"]
    R = None
    if kind != "regular" and rl is not None and name in rl:
        R = [list(q_) for q_ in _pts(rl[name])[0]]
        if len(R) != len(P0) or [a[2] for a in R] != [a[2] for a in P0]:
            R = None
    n = len(P0)
    base = _seg_samples(P0, cub)
    s_ref, th_ref = stroke_profile(P0, (q["ball_l"], q["stem_o"]), (q["stem_i"], q["ball_i"]))[:2]
    dip0 = _mono_cost(th_ref)
    neck0 = float(th_ref.min())
    lim = J_EVEN_MOVE[kind]

    def build(x, rnd=False):
        Q = [list(p) for p in P0]
        for k, a in enumerate(cub):
            for h, b, s in (((a + 1) % n, a, x[2 * k]), ((a + 2) % n, (a + 3) % n, x[2 * k + 1])):
                Q[h][0] = P0[b][0] + (P0[h][0] - P0[b][0]) * s
                Q[h][1] = P0[b][1] + (P0[h][1] - P0[b][1]) * s
                if rnd:
                    Q[h][0], Q[h][1] = round(Q[h][0]), round(Q[h][1])
        return Q

    def inst(Q):
        if R is None:
            return [Q]
        if kind == "bold":
            return [[[r[0] + t * (b[0] - r[0]), r[1] + t * (b[1] - r[1])] + list(b[2:]) for r, b in zip(R, Q)]
                    for t in J_EVEN_TS] + [Q]
        return [Q, [[(r[0] + b[0]) / 2, (r[1] + b[1]) / 2] + list(b[2:]) for r, b in zip(R, Q)]]

    def dev(Q):
        S = _seg_samples(Q, cub)
        d = np.hypot(S[:, None, 0] - base[None, :, 0], S[:, None, 1] - base[None, :, 1]).min(1)
        return float(d.max())

    faults = lambda Z: len(K.report("", [[tuple(p) for p in Z]], yr)[0])
    f0 = faults(P0)

    def cost(x, rnd=False):
        if min(x) < J_EVEN_LEN[0] or max(x) > J_EVEN_LEN[1]:
            return 1e6
        Q = build(x, rnd)
        c = 0.0
        for I in inst(Q):
            c += sum(max(0.0, r - J_EVEN_AIM) ** 2 for r in _ratios(I, yr, nodes)) * 100
        dv = dev(Q)
        c += 50 * max(0.0, dv - lim) ** 2
        for a in cub:                      # every handle inside its triangle (short of the tangents' meeting point)
            ts = _tensions(Q, a)
            c += 400 * sum(max(0.0, t - 0.92) ** 2 for t in ts)
        c += 3 * max(0, faults(Q) - f0)
        th = stroke_profile(Q, (q["ball_l"], q["stem_o"]), (q["stem_i"], q["ball_i"]))[1]
        c += 2 * max(0.0, _mono_cost(th) - dip0) + 5 * max(0.0, abs(float(th.min()) - neck0) - 0.5) ** 2
        return c + 0.002 * float(np.sum((np.asarray(x) - 1) ** 2))
    def cost_q(Q):
        c = sum(sum(max(0.0, r - J_EVEN_AIM) ** 2 for r in _ratios(I, yr, nodes)) * 100 for I in inst(Q))
        c += 50 * max(0.0, dev(Q) - lim) ** 2 + 3 * max(0, faults(Q) - f0)
        return c + 400 * sum(max(0.0, t - 0.92) ** 2 for a in cub for t in _tensions(Q, a))
    x0 = np.ones(2 * len(cub))
    best = None
    for st in (x0, x0 * 0.95, x0 * 1.05):
        sim = [st] + [st + 0.08 * np.eye(len(st))[i] for i in range(len(st))]
        res = minimize(cost, st, method="Nelder-Mead",
                       options=dict(maxiter=6000, xatol=1e-4, fatol=1e-8, initial_simplex=np.array(sim)))
        best = res if best is None or res.fun < best.fun else best
    Q = _round_best(build(best.x), [(a + d) % n for a in cub for d in (1, 2)], lambda Z: cost_q(Z))
    before = [max(_ratios(I, yr, nodes)) for I in inst(P0)]
    after = [max(_ratios(I, yr, nodes)) for I in inst(Q)]
    if max(after) >= max(before) or faults(Q) > faults(P0) or dev(Q) > lim + 0.6:
        return [f"H11 {name} ({kind}): held (instances {max(before):.2f} > {max(after):.2f}, move {dev(Q):.1f})"]
    cs[0] = Q
    _put(g, cs)
    return [f"H11 {name} ({kind}): node ratios {' '.join(f'{v:.2f}' for v in before)} > "
            f"{' '.join(f'{v:.2f}' for v in after)}; outline moved {dev(Q):.1f}"]


def hook_from_J_right(lay, names=J_RIGHT):
    """H11 (2): Ʈ and Ɋ take the layer's J hook turned over, on their own outer straight end and lowest point."""
    if "J" not in lay:
        return []
    PJ = _pts(lay["J"])[0]
    S = [list(PJ[i]) for i in j_span(PJ)]
    jw = abs(S[18][0] - S[0][0])
    out = []
    for name in names:
        if name not in lay or not lay[name].contours:
            continue
        g = lay[name]
        cs = _pts(g)
        ci = max(range(len(cs)), key=lambda k: len(cs[k]))
        P = [list(q) for q in cs[ci]]
        idx = tail_span(P, right=True)
        if [P[i][2] is not None for i in idx] != [k % 3 == 0 for k in range(19)]:
            out.append(f"H11 {name}: span not in j's layout, held")
            continue
        own = abs(P[idx[18]][0] - P[idx[0]][0])
        before = [list(q) for q in P]
        P = _carry_right(P, S, own - jw)
        cs[ci] = P
        _put(g, cs)
        mv = max(math.dist(a[:2], b[:2]) for a, b in zip(before, P))
        out.append(f"H11 {name}: J's hook turned over (stem {own:.0f}, J's {jw:.0f}; largest move {mv:.0f})")
    return out


def struck_J(lay, names=J_STRUCK, rl=None):
    """H11 (3): Ɉ's letter contour is the layer's J contour, point for point (start point included); in a master
    (rl: the Regular's overlap layer, the variable font's Regular) its other contours (the bar) start where the
    Regular's do. (The Regular's own overlap form is built after this pass from its J: overlap.build_layer.)"""
    if "J" not in lay:
        return []
    PJ = _pts(lay["J"])[0]
    out = []
    for name in names:
        if name not in lay or not lay[name].contours:
            continue
        g = lay[name]
        cs = _pts(g)
        ci = max(range(len(cs)), key=lambda k: len(cs[k]))
        P = cs[ci]
        if len(P) != len(PJ):
            out.append(f"H11 {name}: {len(P)} points against J's {len(PJ)}, held")
            continue
        # the rotation that lays it on J's points (start point found, not assumed)
        rot = min(range(len(P)), key=lambda r: sum(abs(P[(i + r) % len(P)][0] - PJ[i][0]) + abs(P[(i + r) % len(P)][1] - PJ[i][1])
                                                   for i in range(len(P))))
        Pr = P[rot:] + P[:rot]
        if [q[2] for q in Pr] != [q[2] for q in PJ]:
            out.append(f"H11 {name}: point types differ from J's, held")
            continue
        mv = max(math.dist(a[:2], b[:2]) for a, b in zip(Pr, PJ))
        cs[ci] = [list(q) for q in PJ]
        rots = []
        if rl is not None and name in rl:
            RC = _pts(rl[name])
            for k, C in enumerate(cs):
                if k == ci or k >= len(RC) or len(RC[k]) != len(C):
                    continue
                m = len(C)
                r = min(range(m), key=lambda r: sum(math.dist(C[(i + r) % m][:2], RC[k][i][:2]) for i in range(m)))
                if r and [q[2] for q in C[r:] + C[:r]] == [q[2] for q in RC[k]]:
                    cs[k] = [list(q) for q in C[r:] + C[:r]]
                    rots.append(f"contour {k} start {r}")
        _put(g, cs)
        out.append(f"H11 {name}: J's contour (start rotated {rot}, largest move {mv:.0f}){'; ' + ', '.join(rots) if rots else ''}")
    return out


# ------------------------------------------------------------------------------------------------ H12 (F7): ɦ's branch
# ɦ's arch was its own first drawing: its counter rose from the stem in two cubics that met at a node 3.65 / 3.4 / 2.51
# / 2.32 / 2.04 times tighter on one side (300 ... 800), its outer arch's shoulder node 1.51 / 1.56 at 300 / 800.
# The skill's rule for arches (n's, point for point on h; scaled across the counter on m) is applied: ɦ's counter and
# outer arch are the master's h's, scaled level across ɦ's own counter (left stem's inner edge to right stem's inner
# edge; outside: the crotch to the right stem's outer edge), heights h's; ɦ's extra node on each is h's cubic cut at
# BRANCH_SPLIT, so the curve is h's whole and the node reads one curvature. The straight ends slide along their stems.
BRANCH_FROM_H = ("hhook",)
BRANCH_SPLIT = 0.5


def _level_node(P, ylo, yhi, xlo=-1e9, xhi=1e9):
    on = [i for i in range(len(P)) if P[i][2] and ylo < P[i][1] < yhi and xlo < P[i][0] < xhi
          and P[i - 1][2] is None and P[(i + 1) % len(P)][2] is None
          and abs(P[i - 1][1] - P[i][1]) < 0.6 and abs(P[(i + 1) % len(P)][1] - P[i][1]) < 0.6]
    return on


def _split(c, t):
    a, b, cc, d = (np.array(p, float) for p in c)
    ab, bc, cd = a + (b - a) * t, b + (cc - b) * t, cc + (d - cc) * t
    abc, bcd = ab + (bc - ab) * t, bc + (cd - bc) * t
    m = abc + (bcd - abc) * t
    return [a, ab, abc, m], [m, bcd, cd, d]


def _end_k(p0, p1, p2, p3, start=False):
    """A cubic's curvature at its end (start=True: at its start)."""
    if start:
        a, b, c = np.subtract(p1, p0), np.subtract(p2, p1), None
        return (2 / 3) * abs(a[0] * b[1] - a[1] * b[0]) / max(np.hypot(*a) ** 3, 1e-9)
    a, b = np.subtract(p3, p2), np.subtract(p2, p1)
    return (2 / 3) * abs(a[0] * b[1] - a[1] * b[0]) / max(np.hypot(*a) ** 3, 1e-9)


def h_at_share(reg, bold, tm, name="h"):
    """h's contour at the share tm of the way from the Regular to the Bold (the mid layer has no h)."""
    a, b = _pts(reg[name])[0], _pts(bold[name])[0]
    return [[p[0] + tm * (q[0] - p[0]), p[1] + tm * (q[1] - p[1])] + list(p[2:]) for p, q in zip(a, b)]


def branch_from_h(lay, names=BRANCH_FROM_H, H_src=None):
    """H12 on one layer: ɦ's counter and outer arch from h's (H_src: h's contour for a layer without h)."""
    if H_src is None:
        if "h" not in lay:
            return []
        H_src = _pts(lay["h"])[0]
    Hh = [list(q) for q in H_src]
    out = []
    for name in names:
        if name not in lay or not lay[name].contours:
            continue
        g = lay[name]
        cs = _pts(g)
        P = [list(q) for q in cs[0]]
        n, m = len(P), len(Hh)
        try:
            tc_h = _level_node(Hh, 380, 505)[0]            # the counter's top (level handles)
            ta_h = _level_node(Hh, 505, 600)[0]            # the arch's top
            tc = _level_node(P, 380, 505)[0]
            ta = _level_node(P, 505, 600)[0]
        except IndexError:
            out.append(f"H12 {name}: arch not read, held")
            continue
        before = [list(q) for q in P]
        # the counter: h's two cubics (stem's line end > top > right side's end); ɦ's three (its line end, a node, top, end)
        hl, hr = (tc_h - 3) % m, (tc_h + 3) % m
        pl, pr = (tc - 6) % n, (tc + 3) % n
        if Hh[hl][2] != "line" or P[pl][2] != "line" or P[(tc - 3) % n][2] is None:
            out.append(f"H12 {name}: counter not in h's layout, held")
            continue
        sx = (P[pr][0] - P[pl][0]) / (Hh[hr][0] - Hh[hl][0])
        X = lambda x, x0=Hh[hl][0], p0=P[pl][0], k=sx: p0 + (x - x0) * k
        c1 = [[X(Hh[(hl + k) % m][0]), Hh[(hl + k) % m][1]] for k in range(4)]
        c2 = [[X(Hh[(tc_h + k) % m][0]), Hh[(tc_h + k) % m][1]] for k in range(4)]
        a_, b_ = _split(c1, BRANCH_SPLIT)
        new = {pl: a_[0], (pl + 1) % n: a_[1], (pl + 2) % n: a_[2], (pl + 3) % n: a_[3], (pl + 4) % n: b_[1],
               (pl + 5) % n: b_[2], tc: b_[3], (tc + 1) % n: c2[1], (tc + 2) % n: c2[2], pr: c2[3]}
        new[pl][0], new[pr][0] = P[pl][0], P[pr][0]       # on their stems' edges
        # the outer arch: h's right outer line end > top > crotch corner; ɦ's line end, a node, top, crotch corner
        al_h, ac_h = (ta_h - 3) % m, (ta_h + 3) % m
        ar, ac = (ta - 6) % n, (ta + 3) % n
        if Hh[al_h][2] != "line" or P[ar][2] != "line" or P[(ta - 3) % n][2] is None:
            out.append(f"H12 {name}: arch not in h's layout, held")
            continue
        nx = (ac + 1) % n
        step = (P[nx][2] == "line" and abs(P[nx][1] - P[ac][1]) < 4 and 0 < P[ac][0] - P[nx][0] < 20
                and P[(nx + 1) % n][2] == "line" and abs(P[(nx + 1) % n][0] - P[nx][0]) < 0.6)
        x_c = P[nx][0] if step else P[ac][0]   # the crotch on the stem's edge, as h's (its 11-unit level step gone)
        sa = (P[ar][0] - x_c) / (Hh[al_h][0] - Hh[ac_h][0])
        Xa = lambda x, x0=Hh[ac_h][0], p0=x_c, k=sa: p0 + (x - x0) * k
        d1 = [[Xa(Hh[(al_h + k) % m][0]), Hh[(al_h + k) % m][1]] for k in range(4)]
        d2 = [[Xa(Hh[(ta_h + k) % m][0]), Hh[(ta_h + k) % m][1]] for k in range(4)]
        e_, f_ = _split(d1, BRANCH_SPLIT)
        new.update({ar: e_[0], (ar + 1) % n: e_[1], (ar + 2) % n: e_[2], (ar + 3) % n: e_[3], (ar + 4) % n: f_[1],
                    (ar + 5) % n: f_[2], ta: f_[3], (ta + 1) % n: d2[1], (ta + 2) % n: d2[2], ac: d2[3]})
        new[ar][0] = P[ar][0]
        new[ac][0] = x_c
        dyc = d2[3][1] - P[ac][1]                         # the crotch's level step moves with it (along the stem)
        raw = {i: (float(q[0]), float(q[1])) for i, q in new.items()}   # the exact cut, before whole units
        for i, q in new.items():
            P[i][0], P[i][1] = round(float(q[0])), round(float(q[1]))
        if step:                                # the step's far node stays a node on the stem's edge, above the crotch
            P[nx][1] = round((P[ac][1] + P[(nx + 1) % n][1]) / 2)
        elif P[nx][2] == "line" and abs(before[nx][1] - before[ac][1]) < 0.6:
            P[nx][1] = P[ac][1]
        for k in ((pl + 3) % n, (ar + 3) % n):  # the cut's node smooth on whole units: its shorter handle on the
            a_, b_ = (k - 1) % n, (k + 1) % n    # longer one's line
            la, lb = math.dist(P[a_][:2], P[k][:2]), math.dist(P[b_][:2], P[k][:2])
            la, lb = math.dist(raw[a_], raw[k]), math.dist(raw[b_], raw[k])
            u = (np.subtract(raw[b_], raw[k]) / max(lb, 1e-9) - np.subtract(raw[a_], raw[k]) / max(la, 1e-9))
            u = u / max(np.hypot(*u), 1e-9)       # the two handles' mean direction, each keeping its length
            best_ = None
            for da in itertools.product((-2, -1, 0, 1, 2), repeat=4):   # the whole-unit pair nearest that line
                A_ = (round(P[k][0] - u[0] * la) + da[0], round(P[k][1] - u[1] * la) + da[1])
                B_ = (round(P[k][0] + u[0] * lb) + da[2], round(P[k][1] + u[1] * lb) + da[3])
                va, vb = np.subtract(P[k][:2], A_), np.subtract(B_, P[k][:2])
                ang = abs(math.degrees(math.atan2(va[0] * vb[1] - va[1] * vb[0], va @ vb)))
                ka = _end_k(P[(k - 3) % n][:2], P[(k - 2) % n][:2], A_, P[k][:2])
                kb = _end_k(P[k][:2], B_, P[(k + 2) % n][:2], P[(k + 3) % n][:2], start=True)
                e = (100 if ang >= 1.5 else 0) + max(ka, kb) / max(min(ka, kb), 1e-12) + 0.01 * ang
                if best_ is None or e < best_[0]:
                    best_ = (e, A_, B_)
            (P[a_][0], P[a_][1]), (P[b_][0], P[b_][1]) = best_[1], best_[2]
            P[k][3] = True
        cs[0] = P
        _put(g, cs)
        mv = max(math.dist(a[:2], b[:2]) for a, b in zip(before, P))
        out.append(f"H12 {name}: h's counter (x {sx:.3f}) and arch (x {sa:.3f}), cut at {BRANCH_SPLIT}; "
                   f"crotch {dyc:+.0f}; largest move {mv:.0f}")
    return out


# ------------------------------------------------------------------------------------------------ H13 (F8): the glottal stops' hook
# 0.94 (F8; the owner, 2026-12-20: "keep refining and smoothening out the curves of the top hooks, and bottom tails").
# The glottal stops (ʔ ʕ ɂ Ɂ, ? drawn as a letter) kept steps in curvature at their hook's nodes after H6 moved their
# arm: the head's underside (where the ball's bottom turns into the counter's ceiling) read 2.25 to 2.66 at 300 / 400,
# the counter's widest node 1.97 to 2.17, ʕ's head 8.5 at 800, ɂ's ceiling an infinite step at 800. Every smooth node
# of the hook (the curves above the foot) at one curvature (solve_node: handle lengths only, along their own lines),
# in each master and the mid layer, so every weight between reads the same construction.
GLOTTAL_YR = (60, 2000)


def _share_from(P, R, j):
    """The two cubics either side of node j take R's handle shares (each handle's length over its cubic's chord),
    along their own handle directions. R: the same contour in the Regular (same points)."""
    n = len(P)
    Q = [list(q) for q in P]
    for a, h, b in ((j, (j + 1) % n, (j + 3) % n), ((j + 3) % n, (j + 2) % n, j),
                    (j, (j - 1) % n, (j - 3) % n), ((j - 3) % n, (j - 2) % n, j)):
        if P[h][2] is not None or P[a][2] is None or P[b][2] is None:
            continue
        sh = math.dist(R[h][:2], R[a][:2]) / max(math.dist(R[a][:2], R[b][:2]), 1e-6)
        v = np.subtract(P[h][:2], P[a][:2])
        L = np.hypot(*v)
        if L < 1e-6:
            continue
        k = sh * math.dist(P[a][:2], P[b][:2]) / L
        Q[h][0], Q[h][1] = round(P[a][0] + v[0] * k), round(P[a][1] + v[1] * k)
    return Q


def glottal_even(lay, names=GLOTTALS, rounds=3, rl=None):
    """H13 on one layer. rl: the Regular's layer: a node still over 1.25 where the Regular's is not takes the
    Regular's handle shares either side (the same construction at every weight; the Regular's own faults allowed)."""
    notes = []
    for name in names:
        if name not in lay or not lay[name].contours:
            continue
        cs = _pts(lay[name])                   # F9: the head's S on a node (ʕ drew it in one cubic)
        cs[0], cut = glottal_split(cs[0])
        if cut:
            _put(lay[name], cs)
            notes.append(f"H13 {name}: {cut}")
        log = solve_nodes(lay[name], GLOTTAL_YR, rounds=rounds)
        if rl is not None and name in rl and rl is not lay:
            cs, R = _pts(lay[name]), _pts(rl[name])[0]
            P = cs[0]
            if len(P) == len(R):
                rr = {j: r for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in R], GLOTTAL_YR) if k_ == "CC" and r is not None}
                lim = len(K.report("", [[tuple(q) for q in R]], GLOTTAL_YR)[0])
                for _ in range(2):
                    rp = {j: r for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in P], GLOTTAL_YR) if k_ == "CC" and r is not None}
                    for j, r in sorted(rp.items()):
                        if r <= 1.25 or rr.get(j, 9) > 1.25:
                            continue
                        Q = _share_from(P, R, j)
                        for _r in range(2):          # its neighbours then at one curvature again
                            for i, *_x, x, f_, k_ in K.nodes([tuple(q) for q in Q], GLOTTAL_YR):
                                if k_ == "CC" and x is not None and x > 1.25 and i != j:
                                    Q = [list(q) for q in solve_node(Q, i, GLOTTAL_YR)[0]]
                        rq = {i: x for i, *_x, x, f_, k_ in K.nodes([tuple(q) for q in Q], GLOTTAL_YR) if k_ == "CC" and x is not None}
                        # (a step over 2 brought to one curvature may show the S the Regular draws there: the head's
                        # underside between two level nodes at different heights, one inflection, allowed)
                        allow = max(lim, len(K.report("", [[tuple(q) for q in P]], GLOTTAL_YR)[0])) + (r > 2 and max(rq.values()) <= 1.25)
                        if rq.get(j, 9) < r and max(rq.values()) < max(rp.values()) \
                                and len(K.report("", [[tuple(q) for q in Q]], GLOTTAL_YR)[0]) <= allow:
                            P = Q
                            log.append((j, round(r, 2), round(rq.get(j), 2)))
                # a node the Regular turns through (an S: its flip) that this master draws one way (or straight on one
                # side) takes the Regular's shares too, so the weights between do not pass through a straight
                fr = {j for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in R], GLOTTAL_YR) if k_ == "CC" and f_}
                for j, *_x, r, f_, k_ in K.nodes([tuple(q) for q in P], GLOTTAL_YR):
                    if k_ == "CC" and j in fr and not f_:
                        Q = _share_from(P, R, j)
                        if any(f2 for i, *_y, r2, f2, k2 in K.nodes([tuple(q) for q in Q], GLOTTAL_YR) if i == j):
                            P = Q
                            log.append((j, "straight" if r is None or r > 50 else round(r, 2), "S"))
                cs[0] = P
                AR.put(lay[name], cs)
        notes.append(f"H13 {name}: " + (", ".join(f"node {j} {a} > {b}" for j, a, b in log if b == "S" or (b is not None and b < a)) or "even"))
        cs = _pts(lay[name])                   # F9: the head's underside, one turn each side of its inflection
        R = _pts(rl[name])[0] if rl is not None and name in rl and rl is not lay else None
        cs[0], note = glottal_head(cs[0], R, name=name)
        _put(lay[name], cs)
        notes.append(f"H13 {name} head: {note}")
    return notes


# ------------------------------------------------------------------------------------------------ H13 (F9): the head's underside
# 0.94 (F9). After F8's H13 the glottal stops' head still read: ʔ Ɂ the ball's bottom node 2.2 to 2.7 (the ball's round
# ran at radius 70 to 80 into an underside drawn at one radius 180); the Light's underside past the inflection fell and
# rose again (a flat place); ɂ's inflection node turned in the Regular and not in the Bold, so the instances between
# (700) ran straight through it (3.39); ʕ drew its underside's S (the ball's bottom 8 under the ceiling) in one cubic,
# its inflection inside the curve (a flat place, at 800 an inflection). The construction, every glottal, every master:
# the head's underside is three nodes, the ball's bottom (level), the inflection (a node, skill: "node at every extreme
# and inflection"; ʕ's cubic, its two handles at one length, cut there) and the counter's ceiling (level). From the ball the
# curvature falls without a step (the ball's bottom node at one curvature, GLOTTAL_HEAD_AIM) to the inflection, turns
# there with at least GLOTTAL_FLIP_K either side (so every instance between two masters turns on the node), and rises
# to the ceiling, each curve's curvature monotone (no flat place). Solved by whole-unit moves of the handles either side
# of the three nodes (the level ones along their level), of the inflection node with its handles and of the ball's top
# and side and the counter's widest handles (lengths), least move, read
# in the master and at GLOTTAL_TS of the way from the Regular to it (the variable font's instances).
GLOTTAL_HEAD_AIM = 1.15
GLOTTAL_FLIP_K = 4e-4        # the inflection node's curvature either side, at least (radius 2500)
GLOTTAL_TS = (0.25, 0.43, 0.69, 0.85)   # shares from the Regular to the master read with it (600 0.43, 700 0.69)
GLOTTAL_HEAD_MOVE = 6        # a point moves at most this far (a fit, not a redrawing; the inflection's three and the
                             # counter's widest handles twice)


def _glottal_frame(P):
    """P as ʔ stands (bowl right, the head's ball on the left): ʕ turned over. -> (Q, turned)"""
    o_r = max(_ons(P), key=lambda i: P[i][0])
    flip = P[o_r][1] < 100
    return ([list(q) for q in _mirror(P)] if flip else [list(q) for q in P]), flip


def _glottal_head(Q):
    """In ʔ's frame: the ball's leftmost node, the ball's bottom, the next node on (the inflection, or ʕ's ceiling
    before the cut) and the one after."""
    q = glottal_parts(Q)
    ons = _ons(Q)
    hl = min([i for i in ons if Q[i][1] > Q[q["i_r"]][1] + 60], key=lambda i: (Q[i][0], -Q[i][1]))
    hb = _next_on(Q, hl)
    m = _next_on(Q, hb)
    return hl, hb, m, _next_on(Q, m)


def _is_level(Q, i):
    n = len(Q)
    a, b = Q[(i - 1) % n], Q[(i + 1) % n]
    return a[2] is None and b[2] is None and a[1] == Q[i][1] == b[1]


def glottal_split(P):
    """The head's underside drawn as one cubic from the ball's bottom to a level ceiling: its two level handles at one
    length, then cut at its inflection (whole units). -> (P, note or None)"""
    Q, flip = _glottal_frame(P)
    hl, hb, m, c = _glottal_head(Q)
    n = len(Q)
    if not _is_level(Q, m) or (hb + 3) % n != m:
        return P, None
    A, B_, C, D = (np.array(Q[i][:2], float) for i in (hb, (hb + 1) % n, (hb + 2) % n, m))
    # its two (level) handles at one length, their mean, so the S turns at its middle at every weight (the Bold drew
    # 5 and 17, its turn 0.65 of the way, a 14-unit curve into the ceiling)
    h = (abs(B_[0] - A[0]) + abs(D[0] - C[0])) / 2
    B_[0], C[0] = round(A[0] + math.copysign(h, B_[0] - A[0])), round(D[0] - math.copysign(h, D[0] - C[0]))
    p1, p2, p3 = B_ - A, C - 2 * B_ + A, D - 3 * C + 3 * B_ - A
    cr = lambda u, v: u[0] * v[1] - u[1] * v[0]
    roots = [t.real for t in np.roots([cr(p2, p3), cr(p1, p3), cr(p1, p2)]) if abs(t.imag) < 1e-9 and 0.05 < t.real < 0.95]
    if roots:
        t = min(roots, key=lambda t: abs(t - 0.5))
    else:                                  # no turn inside: cut where it is straightest
        seg = ("C", [tuple(A), tuple(B_), tuple(C), tuple(D)], 0, 0)
        t = min((k / 64 for k in range(6, 59)), key=lambda u: abs(K.curvature(seg, u)))
    ab, bc, cd = A + t * (B_ - A), B_ + t * (C - B_), C + t * (D - C)
    abc, bcd = ab + t * (bc - ab), bc + t * (cd - bc)
    M = abc + t * (bcd - abc)
    r = lambda v: [round(float(v[0])), round(float(v[1]))]
    i1, i2 = (hb + 1) % n, (hb + 2) % n
    Q[i1][:2], Q[i2][:2] = r(ab), r(abc)
    new = [r(M) + ["curve", True], r(bcd) + [None, False], r(cd) + [None, False]]
    Q[i2 + 1:i2 + 1] = new
    if flip:
        Q = _mirror(Q)
    return Q, f"the underside's S cut at its inflection (t {t:.2f}, node {r(M)} in ʔ's frame)"


def glottal_head(P, R=None, name="", ts=GLOTTAL_TS):
    """The head's underside of one glottal (see above). R: the Regular's contour (same points) or None. -> (P, note)"""
    Q, flip = _glottal_frame(P)
    Rq = _glottal_frame(R)[0] if R is not None and len(R) == len(P) else None
    hl, hb, m, c = _glottal_head(Q)
    n = len(Q)
    if _is_level(Q, m):
        return P, "no inflection node, left"
    lev = [(hb - 1) % n, (hb + 1) % n, (c - 1) % n, (c + 1) % n]
    Q0 = [list(q) for q in Q]
    ball = ((hl - 3) % n, hl, hb)

    def insts(Z):
        out = [(Z, 1.0)]
        if Rq is not None:
            out += [([[r[0] + t * (z[0] - r[0]), r[1] + t * (z[1] - r[1])] + list(z[2:]) for r, z in zip(Rq, Z)], 0.5)
                    for t in ts]
        return out

    def read(Z):
        """-> (cost, box faults, worst node, flip margin) over the master and its instances."""
        tot, nb, worst, lo_m = 0.0, 0, 1.0, 1.0
        for I, w in insts(Z):
            T = [tuple(q) for q in I]
            pts = [T[i][:2] for i in ball]
            d = K.HOOK_GROW * math.dist(pts[0], pts[2])
            box = (min(p[1] for p in pts) - d, max(p[1] for p in pts) + d,
                   min(p[0] for p in pts) - d, max(p[0] for p in pts) + d)
            b = len(K.report(name, [T], box)[0])
            nb += b
            tot += w * 100 * b
            for j, xy, g1, ka, kb, r, f_, kk in K.nodes(T, GLOTTAL_YR):
                if kk != "CC":
                    continue
                if j in (hb, m, c):
                    tot += w * 5 * max(0.0, g1 - 0.5)
                if j == m:
                    lo = min(abs(ka), abs(kb))
                    lo_m = min(lo_m, lo if ka * kb < 0 else -lo)
                    tot += w * (200 if ka * kb >= 0 else 0) + w * 50 * max(0.0, (GLOTTAL_FLIP_K - lo) / GLOTTAL_FLIP_K)
                elif r is not None and not f_:
                    worst = max(worst, r)
                    tot += w * (100 * max(0.0, r - GLOTTAL_HEAD_AIM) ** 2 + (30 if r > 1.25 else 0))
            S = {s[2]: s for s in K.segments(T)}
            E = {s[3]: s for s in K.segments(T)}
            for j in (hb, c):                     # the two level nodes at one curvature, however short their curves
                if E[j][0] == "C" and S[j][0] == "C":
                    ka, kb = K.end_k(E[j], True), K.end_k(S[j], False)
                    if ka * kb >= 0:
                        r = max(abs(ka), abs(kb)) / max(min(abs(ka), abs(kb)), 1e-9)
                        tot += w * (100 * max(0.0, r - GLOTTAL_HEAD_AIM) ** 2 + (30 if r > 1.25 else 0))
            for i0, sgn in ((hb, -1), (m, 1)):    # |k| falls from the ball to the inflection, rises to the ceiling
                ks = [K.curvature(S[i0], u / 32) for u in range(33)]
                ak = [abs(k) for k in ks]
                top = max(ak) or 1e-9
                tot += w * 50 * sum(max(0.0, sgn * (ak[i] - ak[i + 1])) for i in range(32)) / top
                tot += w * 100 * sum(1 for i in range(32) if ks[i] * ks[i + 1] < 0)
        tot += 0.003 * sum((Z[i][0] - Q0[i][0]) ** 2 + (Z[i][1] - Q0[i][1]) ** 2 for i in range(n))
        return tot, nb, worst, lo_m

    moves = []
    for i in lev:
        moves += [{i: (s, 0)} for s in (-2, -1, 1, 2)]
    for i in ((m - 1) % n, (m + 1) % n):
        moves += [{i: (dx, dy)} for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
    moves += [{(m - 1) % n: (dx, dy), (m + 1) % n: (-dx, -dy)} for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
    moves += [{(m - 1) % n: (dx * s, dy * s), m: (dx * s, dy * s), (m + 1) % n: (dx * s, dy * s)}
              for dx in (-1, 0, 1) for dy in (-1, 0, 1) for s in (1, 2) if dx or dy]
    for j in ((hl - 3) % n, hl, (c + 3) % n):    # the ball's top and side and the counter's widest: their handles'
        for h in ((j - 1) % n, (j + 1) % n):      # lengths (level or upright, along their line)
            if Q[h][2] is None and (Q[h][0] == Q[j][0] or Q[h][1] == Q[j][1]):
                ax = 1 if Q[h][0] == Q[j][0] else 0
                moves += [{h: (0, s) if ax else (s, 0)} for s in (-2, -1, 1, 2)]
    far = {(m - 1) % n, m, (m + 1) % n, (c + 2) % n, (c + 4) % n}   # the inflection slides along the underside;
    c0 = read(Q)                                                    # the counter's widest handles reach further
    cur, best = Q, c0[0]
    for _ in range(80):
        step = None
        for mv in moves:
            Z = [list(q) for q in cur]
            for i, (dx, dy) in mv.items():
                Z[i][0] += dx
                Z[i][1] += dy
            if any(math.dist(Z[i][:2], Q0[i][:2]) > GLOTTAL_HEAD_MOVE * (2 if i in far else 1) for i in mv):
                continue
            v = read(Z)[0]
            if v < best - 1e-6 and (step is None or v < step[0]):
                step = (v, Z)
        if step is None:
            break
        best, cur = step
    c1 = read(cur)
    mv = max(math.dist(a[:2], b[:2]) for a, b in zip(cur, Q0))
    note = (f"box faults {c0[1]} > {c1[1]}, worst node {c0[2]:.2f} > {c1[2]:.2f}, inflection margin "
            f"{c0[3] * 1e4:.1f} > {c1[3] * 1e4:.1f} (e-4), cost {c0[0]:.1f} > {c1[0]:.1f}, largest move {mv:.0f}")
    if c1[0] >= c0[0]:
        return P, note + " (held)"
    return (_mirror(cur) if flip else cur), note
