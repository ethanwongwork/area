"""Area Serif 0.83 (Regular pass, item D): the figure 3's bowls at the Regular.

The owner, on the 3 at 400: "can you verify the top and bottom arcs/curves are smooth": in the large view the top
bowl's upper-left arc flattened toward the ball and the bottom bowl's lower-left arc read longer and flatter than its
right. Measured (build/owner8/reg/d/figcomb.py, curvecheck on the whole figure; ref3x.py and thick.py on Georgia Pro,
Serrif, Source Serif 4, Literata, Merriweather, Crimson Pro, PP Kyoto, numbers only): curvecheck read 8 faults on the
3 (worst ratio 2.00): the top's two arcs met with a 1.25 jump (inner) because the top stood at 0.451 of the upper bowl's
width (from the ball's outer left to the bowl's right extreme; references 0.487 to 0.550, median 0.519), so the left
quarter was 200 wide and the right 243 for one height; the bottom at 0.452 (references' median 0.445); the handles of
each quarter unequal (the top-left 0.64 / 0.48 of their sides, the bottom-left 0.59 / 0.49), so each arc ran flat
then turned tight into the ball; three flat places; the upper ball's neck a second upright node 6 units left of the
ball's right extreme (an S of 21 units), where the lower ball runs straight into its inner curve. The thick sits where
it should: on the right of each bowl at mid-height (thickest at 0 and -5 degrees, as the references' 0 to +5).

The rule (`three`): (1) the upper ball's neck is one curve, as the lower ball's: the node between the ball's right
extreme and the inner top is dropped and the two curves refitted as one quarter (end tangents kept); (2) the top and bottom extremes, outer and inner together (the hairline
stays upright), as near the middle of each bowl's width as Area's 8 and S stand theirs while leaving no flat place
(top 0.51, bottom 0.445; see SHARES), moving level with their handles; (3) every smooth node between two curves
at one curvature (`loops.even_nodes`, handle lengths only, target 1.05). Nodes and the waist corner stay where they are.
"""
import math

NAMES = ("three",)
TARGET = 1.05


def _pts(g):
    return [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]


def _put(g, cs):
    for c, P in zip(g.contours, cs):
        for p, q in zip(c.points, P):
            p.x, p.y = q[0], q[1]


def bowls(P):
    """The 3's places on its one contour: for each bowl (top, bottom) the outer and inner extreme nodes (indices) and
    the bowl's outer left (the ball's outer extreme) and right extreme x."""
    on = [i for i, q in enumerate(P) if q[2]]
    ys = [P[i][1] for i in on]
    mid = (max(ys) + min(ys)) / 2
    out = {}
    for half, sel in (("top", lambda y: y > mid), ("bottom", lambda y: y < mid)):
        idx = [i for i in on if sel(P[i][1]) and P[i][3]]
        if half == "top":
            o = max(idx, key=lambda i: P[i][1])
            inner = [i for i in idx if i != o and abs(P[i][0] - P[o][0]) < 80 and P[i][1] > mid + 150]
            n_ = max(inner, key=lambda i: P[i][1])
        else:
            o = min(idx, key=lambda i: P[i][1])
            inner = [i for i in idx if i != o and abs(P[i][0] - P[o][0]) < 80 and P[i][1] < mid - 150]
            n_ = min(inner, key=lambda i: P[i][1])
        xs = [P[i][0] for i in on if sel(P[i][1])]
        out[half] = (o, n_, min(xs), max(xs))
    return out


def even(P):
    import loops as L
    return [(round(q[0]), round(q[1]), q[2], q[3]) for q in L.even_nodes(P, (-1000, 2000), rounds=12, target=TARGET)[0]]


def shares(P):
    b = bowls(P)
    return {h: ((P[o][0] - lo) / (hi - lo), (P[n_][0] - lo) / (hi - lo)) for h, (o, n_, lo, hi) in b.items()}


def place(P, want):
    """Move each bowl's top / bottom extremes level to the wanted shares, with their handles."""
    P = [list(q) for q in P]
    n = len(P)
    b = bowls(P)
    for h, (o, n_, lo, hi) in b.items():
        for i, s in zip((o, n_), want[h]):
            dx = lo + s * (hi - lo) - P[i][0]
            for j in (i - 1, i, (i + 1) % n):
                P[j][0] += dx
    return [(round(q[0]), round(q[1]), q[2], q[3]) for q in P]


def waist(P):
    """The outer waist: the corner on the right between the two bowls (index), and its notch: how far it stands in from
    the nearer of the two bowls' right extremes, over the ink width."""
    on = [i for i, q in enumerate(P) if q[2]]
    ys = [P[i][1] for i in on]
    lo_, hi_ = min(ys), max(ys)
    xs = [P[i][0] for i in on]
    cand = [i for i in on if not P[i][3] and lo_ + 0.35 * (hi_ - lo_) < P[i][1] < lo_ + 0.65 * (hi_ - lo_)]
    w = max(cand, key=lambda i: P[i][0])
    mid = (hi_ + lo_) / 2
    rt = max(P[i][0] for i in on if P[i][1] > mid)
    rb = max(P[i][0] for i in on if P[i][1] < mid)
    return w, (min(rt, rb) - P[w][0]) / (max(xs) - min(xs)), min(rt, rb), max(xs) - min(xs)


def keep_waist(P, notch):
    """The outer waist corner moved level (with its handles) so its notch is the Regular's share of the width (the
    references keep theirs within 0.02 from 400 to 700; Area's fell 0.268 > 0.250 at 800: the lobes ran together)."""
    P = [list(q) for q in P]
    n = len(P)
    w, cur, rmin, wd = waist(P)
    dx = (rmin - notch * wd) - P[w][0]
    for j in (w - 1, w, (w + 1) % n):
        P[j][0] += dx
    return [(round(q[0]), round(q[1]), q[2], q[3]) for q in P]



# Area's own two-bowl rounds stand their top and bottom at the middle of each bowl (8 0.493 / 0.496, S 0.498 /
# 0.489); the 3 stood at 0.451 / 0.452. Scanned (d/figcomb.py): with the top at 0.49 / 0.50 / 0.505 a flat place stays in
# the inner curve into the waist, and with the bottom at 0.452 / 0.449 one in the lower bowl's inner curve into the
# waist; the nearest places to the bowls' middle at which every node meets at one curvature with no flat place are
# top 0.51 and bottom 0.445, both inside the references' ranges (0.487 to 0.550, 0.38 to 0.49)
SHARES = {"top": 0.51, "bottom": 0.445}
NAMES = ("three",)


def neck(P):
    """Drop the upper ball's second upright node (between the ball's right extreme and the inner top) and refit the two
    curves as one quarter: start tangent upright, end tangent level, handles the lower ball's shares (evened after)."""
    on = [i for i, q in enumerate(P) if q[2]]
    b = bowls(P)
    n_ = b["top"][1]
    k = on.index(n_)
    i24, i21 = on[k - 1], on[k - 2]
    upright = lambda i: abs(P[i - 1][0] - P[i][0]) < 0.5 and abs(P[(i + 1) % len(P)][0] - P[i][0]) < 0.5   # noqa: E731
    if not (upright(i24) and upright(i21) and P[i24][2] == "curve" and P[n_][2] == "curve"):
        return P, False
    a, e = P[i21], P[n_]
    # the handles' shares of their sides are the lower ball's own (its inner bottom into the ball's right extreme: the
    # same quarter turned over), so the two balls run into their bowls alike
    nb = b["bottom"][1]
    kb = on.index(nb)
    lo_b = on[(kb + 1) % len(on)]
    hb1, hb2 = P[(nb + 1) % len(P)], P[(nb + 2) % len(P)]
    s_level = abs(hb1[0] - P[nb][0]) / max(1.0, abs(P[lo_b][0] - P[nb][0]))
    s_up = abs(P[lo_b][1] - hb2[1]) / max(1.0, abs(P[lo_b][1] - P[nb][1]))
    h1 = (a[0], a[1] + s_up * (e[1] - a[1]))
    h2 = (e[0] - s_level * (e[0] - a[0]), e[1])
    Q = list(P[:i21 + 1]) + [(h1[0], h1[1], None, False), (h2[0], h2[1], None, False)] + list(P[n_:])
    return [(round(q[0]), round(q[1]), q[2], q[3]) for q in Q], True


def three(P):
    P, merged = neck(P)
    b = bowls(P)
    sh = shares(P)
    want = {h: ((SHARES[h], sh[h][1] + SHARES[h] - sh[h][0]) if SHARES[h] is not None else sh[h]) for h in b}
    return even(place(P, want)), merged


# 0.83 item D, the other round figures (figcomb.py): 5 six faults (worst 2.95 where the bowl's top runs into its
# right side, a flat place), 6 two (4.56 where the long stroke enters the bowl), 9 one (2.51, the same place turned);
# 2 one (1.43 at the ball's neck, which even_nodes leaves); 8 and 0 pass. The same rule, the smooth nodes at one
# curvature by handle lengths, cures 5; it cures 6 and 9 too but undoes even.py's thickness round their counters
# (strays 2.4 / 2.6 > 4.7 / 3.7, limit 2.75), so they are left until one solve holds both. A handle the whole-unit
# rounding leaves off its node's line is turned back onto it (`collinear`)
EVEN_FIGS = ("five",)


def collinear(P):
    """Each smooth node between two handles: the shorter handle turned onto the longer's line through the node."""
    P = [list(q) for q in P]
    n = len(P)
    for i, q in enumerate(P):
        if not q[2] or not q[3]:
            continue
        a, b = P[i - 1], P[(i + 1) % n]
        if (a[2] is None) != (b[2] is None) and q[2] == "line" and a[2] is not None:
            # a line into a curve: the handle on the line's direction, its length kept
            ln = math.dist(a[:2], q[:2])
            lh = math.dist(b[:2], q[:2])
            if ln > 1 and lh > 1:
                d = ((q[0] - a[0]) / ln, (q[1] - a[1]) / ln)
                b[0], b[1] = round(q[0] + d[0] * lh), round(q[1] + d[1] * lh)
            continue
        if a[2] is not None or b[2] is not None:
            continue
        la, lb = math.dist(a[:2], q[:2]), math.dist(b[:2], q[:2])
        if min(la, lb) < 1:
            continue
        lng, sht, ls = (a, b, lb) if la >= lb else (b, a, la)
        d = ((q[0] - lng[0]) / max(la, lb), (q[1] - lng[1]) / max(la, lb))
        sht[0], sht[1] = round(q[0] + d[0] * ls), round(q[1] + d[1] * ls)
    return [tuple(q) for q in P]


def even_figs(font):
    import curvecheck as K
    notes = []
    for name in EVEN_FIGS:
        if name not in font:
            continue
        cs = _pts(font[name])
        b0, w0 = K.report(name, cs, (-1000, 2000))[:2]
        new = [collinear(even(P)) for P in cs]
        b1, w1 = K.report(name, new, (-1000, 2000))[:2]
        if (len(b1), w1) < (len(b0), w0):
            _put(font[name], new)
            notes.append(f"{name}: worst ratio {w0:.2f} > {w1:.2f}, faults {len(b0)} > {len(b1)}")
        else:
            notes.append(f"{name}: left ({w0:.2f}, {len(b0)})")
    return "; ".join(notes)


def regular(font):
    import curvecheck as K
    notes = []
    for name in NAMES:
        if name not in font:
            continue
        cs = _pts(font[name])
        b0, w0 = K.report(name, cs, (-1000, 2000))[:2]
        new, merged = three(cs[0])
        b1, w1 = K.report(name, [new] + cs[1:], (-1000, 2000))[:2]
        g = font[name]
        from ufoLib2.objects import Contour, Point
        c = Contour(); c.points = [Point(x, y, t, smooth=sm) for x, y, t, sm in new]
        g.contours[0] = c
        notes.append(f"{name}: neck merged {merged}, extremes at {SHARES}; worst ratio {w0:.2f} > {w1:.2f}, faults "
                     f"{len(b0)} > {len(b1)}")
    notes.append(even_figs(font))
    return "; ".join(notes)


# ------------------------------------------------------------------ 0.83 item E: g's bowl one oval through the ear's root
# The owner: "is the ear of the g supposed to have the round part of the top story of the g be misaligned?" It is not.
# Measured (build/owner8/reg/e/gdent.py: the drawn outline either side of the ear against one cubic from the bowl's
# right extreme to its top at the bowl's own upper-left quarter's tensions, + outside): the Regular's upper piece stands
# out 4.9 at the ear's upper root U and the lower piece 2.8 at its lower root D, a 2-unit step across the ear; the Bold
# (snap082i) U +25.3 and D -10.5 (the outline above the ear stands out, the bowl below it resumes inside: the notch the
# owner saw at the heavy weights), the Light D +8.0, U -7.4. The rule
# (`g_oval`): the bowl's outer upper-right quarter is one cubic from the right extreme E (upright) to the top T (level),
# at the bowl's own upper-left quarter's tensions (the oval the ear is laid over); U and D slide onto it (each to the
# nearest place on it) and the two outer pieces E-D and U-T are that cubic's pieces, so the outline either side of the
# ear lies on one curve, tangent-continuous. The ear's own curves keep their shape, their ends moving with U and D.
G_OVAL = ("g",)


def _bez(s, t):
    u = 1 - t
    return (u ** 3 * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t ** 3 * s[3][0],
            u ** 3 * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t ** 3 * s[3][1])


def _sub(s, t0, t1):
    def split(s, t):
        lerp = lambda a, b: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)   # noqa: E731
        a, b, c = lerp(s[0], s[1]), lerp(s[1], s[2]), lerp(s[2], s[3])
        d, e = lerp(a, b), lerp(b, c)
        f = lerp(d, e)
        return (s[0], a, d, f), (f, e, c, s[3])
    if t1 < 1:
        s = split(s, t1)[0]
        t0 = t0 / t1 if t1 > 0 else 0
    if t0 > 0:
        s = split(s, t0)[1]
    return s


def ear_places(P):
    """(E, D, U, T) indices on g's outer contour: the bowl's right extreme, the ear's lower and upper roots (corners),
    the bowl's top; and the next on-curve node after T (the bowl's left extreme)."""
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2]]
    top = max(q[1] for q in P)
    corners = [i for i in on if not P[i][3] and P[i][1] > top - 150 and P[i][0] > 300]
    corners = sorted(corners, key=lambda i: P[i][1])[:2]
    D, U = corners[0], corners[1]
    E = max([i for i in on if i < D], default=None) if D > 0 else None
    k = on.index(D)
    E = on[k - 1]
    T = on[(on.index(U) + 1) % len(on)]
    Lx = on[(on.index(T) + 1) % len(on)]
    return E, D, U, T, Lx


def g_oval(P):
    P = [list(q) for q in P]
    n = len(P)
    E, D, U, T, Lx = ear_places(P)
    pt = lambda i: (P[i % n][0], P[i % n][1])                                  # noqa: E731
    # the upper-left quarter's tensions: T's handle over the width, Lx's handle over the height
    th = abs(pt(T + 1)[0] - pt(T)[0]) / abs(pt(T)[0] - pt(Lx)[0])
    tv = abs(pt(Lx - 1)[1] - pt(Lx)[1]) / abs(pt(T)[1] - pt(Lx)[1])
    e, t = pt(E), pt(T)
    s = (e, (e[0], e[1] + tv * (t[1] - e[1])), (t[0] + th * (e[0] - t[0]), t[1]), t)
    # 0.83 item E: the cubic's two handles are fitted (least squares, end tangents fixed) to the drawn outline either
    # side of the ear, so the complete quarter is the one the two pieces were drawn on (the upper-left quarter's
    # tensions alone made it a different oval: a 1.73 jump at E; matching E's curvature alone bulged it 8 units out)
    import numpy as np
    drawn = []
    for i0, i3 in ((E, D), (U, T)):
        c_ = (pt(i0), pt(i0 + 1), pt(i0 + 2), pt(i3))
        drawn += [_bez(c_, k / 12) for k in range(13)]
    drawn = np.array(drawn)

    def cost(tv_, th_):
        c_ = (e, (e[0], e[1] + tv_ * (t[1] - e[1])), (t[0] + th_ * (e[0] - t[0]), t[1]), t)
        poly = np.array([_bez(c_, k / 160) for k in range(161)])
        d = np.sqrt(((drawn[:, None, :] - poly[None, :, :]) ** 2).sum(-1)).min(1)
        return float((d ** 2).sum())
    best = min(((cost(a_, b_), a_, b_) for a_ in np.arange(0.40, 0.80, 0.02) for b_ in np.arange(0.40, 0.80, 0.02)))
    _, tv, th = best
    for step in (0.005, 0.001):
        best = min(((cost(a_, b_), a_, b_) for a_ in np.arange(tv - 4 * step, tv + 4.5 * step, step)
                    for b_ in np.arange(th - 4 * step, th + 4.5 * step, step)))
        _, tv, th = best
    s = (e, (e[0], e[1] + tv * (t[1] - e[1])), (t[0] + th * (e[0] - t[0]), t[1]), t)

    def nearest(p):
        best = min(range(401), key=lambda k: math.dist(_bez(s, k / 400), p))
        return best / 400
    tD, tU = nearest(pt(D)), nearest(pt(U))
    a, b = _sub(s, 0.0, tD), _sub(s, tU, 1.0)
    moved = {}
    for i, new in ((D, a[3]), (U, b[0])):
        moved[i] = (new[0] - P[i][0], new[1] - P[i][1])
    # E-D: points E+1, E+2 (handles), D; U-T: U, U+1, U+2
    P[(E + 1) % n][:2] = a[1]; P[(E + 2) % n][:2] = a[2]
    P[D][:2] = a[3]
    P[(D + 1) % n][0] += moved[D][0]; P[(D + 1) % n][1] += moved[D][1]      # the ear's curve leaving D
    P[(U - 1) % n][0] += moved[U][0]; P[(U - 1) % n][1] += moved[U][1]      # the ear's curve into U
    P[U][:2] = b[0]
    P[(U + 1) % n][:2] = b[1]; P[(U + 2) % n][:2] = b[2]
    out = [(round(q[0]), round(q[1]), q[2], q[3]) for q in P]
    return out, (round(float(moved[D][0]), 1), round(float(moved[D][1]), 1)), (round(float(moved[U][0]), 1), round(float(moved[U][1]), 1))


def oval_reading(P):
    """The ear's two roots against the bowl's extremes' ellipse (1 = on it)."""
    E, D, U, T, Lx = ear_places(P)
    cx = (P[E][0] + P[Lx][0]) / 2
    a = (P[E][0] - P[Lx][0]) / 2
    b = P[T][1] - P[Lx][1]
    cy = P[Lx][1]
    r = lambda i: math.sqrt(((P[i][0] - cx) / a) ** 2 + ((P[i][1] - cy) / b) ** 2)     # noqa: E731
    return round(r(U), 3), round(r(D), 3)


def g_regular(font):
    notes = []
    for name in G_OVAL:
        if name not in font:
            continue
        cs = _pts(font[name])
        before = oval_reading(cs[0])
        new, dD, dU = g_oval(cs[0])
        _put(font[name], [new] + cs[1:])
        notes.append(f"{name}: ear roots on the bowl's oval (U / D {before} > {oval_reading(new)}; moved D {dD}, U {dU})")
    return "; ".join(notes)


# ------------------------------------------------------------------ 0.83 Regular pass, letters 1: the 9 and the 6
# The audit (build/regaudit/report.md, A2): where the 9's long stroke leaves the bowl, the counter's lowest node met its
# two curves at 2.51 times the curvature (radius 330 into 132), the 6 (the same place turned) 4.56. Evening that node's
# handles alone (loops.even_nodes) cured the ratio but undid even.py's thickness round the counter (strays 2.6 > 3.7,
# 2.4 > 4.7, limit 2.75); even.py's handle lengths alone left the jump. The two rules read the same curves, so they are
# solved together (`nine_even`): the counter's handle lengths (directions kept), the lengths of the outer bowl's
# handles on the two curves either side of its lowest node under the counter, and those two lowest nodes moved level
# with their handles (an extreme stays an extreme). Asked of the solve: every smooth node at one curvature (curvecheck,
# aim NINE_RATIO), no other curvecheck fault, the stroke's thickness round the counter one smooth change (even.py's
# shelf under NINE_SHELF, its rate jump under NINE_JUMP), the stroke's mean thickness round the counter within
# NINE_MEAN of the drawing's (the weight stays), no handle further past its tangents' meeting point than it was;
# among those, the least change. The 6 is then the 9 turned half round, point for point (as `clean.nine_six` builds it:
# the turn about the middle of the 6's box), so the two are one drawing.
NINE_RATIO = 1.15
NINE_SHELF = 2.3
NINE_JUMP = 1.0
NINE_MEAN = 0.6


def _past_meeting(P):
    """How far, summed, the handles of P's curves reach past where the curve's two end tangents meet."""
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2]]
    k = 0.0
    for a, i in enumerate(on):
        j = on[(a + 1) % len(on)]
        if (i + 3) % n != j:
            continue
        p0, h1, h2, p3 = P[i], P[(i + 1) % n], P[(i + 2) % n], P[j]
        d1 = (h1[0] - p0[0], h1[1] - p0[1])
        d2 = (h2[0] - p3[0], h2[1] - p3[1])
        den = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(den) < 1e-9:
            continue
        t = ((p3[0] - p0[0]) * d2[1] - (p3[1] - p0[1]) * d2[0]) / den
        u = ((p3[0] - p0[0]) * d1[1] - (p3[1] - p0[1]) * d1[0]) / den
        if t > 0 and u > 0 and (t > 1.0 or u > 1.0):
            k += max(t, u) - 1
    return k


def _even_reading(cs):
    import even as EVEN
    polys = [EVEN.flatten(c) for c in cs]
    rs = [run for ci in EVEN.counters(polys) for run in EVEN.runs(polys, ci)]
    if not rs:
        return 0.0, 0.0, 0.0
    return (max(EVEN.shelf(r)[0] for r in rs), max(EVEN.rate_jump(r)[0] for r in rs),
            sum(r[3] for run in rs for r in run) / sum(len(run) for run in rs))


def _level_bottom(P, lo, hi):
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2] and lo <= q[1] <= hi and P[i - 1][2] is None and P[(i + 1) % n][2] is None
          and P[i - 1][1] == q[1] == P[(i + 1) % n][1]]
    return min(on, key=lambda i: P[i][1]) if on else None


def nine_solve(cs0, name="nine"):
    """cs0: the 9's contours [(x, y, type, smooth)], outer first, counter second. Returns (new contours, note) or
    (None, note) when the solve does not hold every rule."""
    import curvecheck as K
    from scipy.optimize import minimize
    yr = (-1000, 2000)
    cb = _level_bottom(cs0[1], -1e9, 1e9)
    ob = _level_bottom(cs0[0], cs0[1][cb][1] - 120, cs0[1][cb][1]) if cb is not None else None
    if cb is None or ob is None:
        return None, "no level bottom under the counter"
    n0 = len(cs0[0])
    # the tail's own places: its lowest point and the ball's outer side (the neck's curve keeps its handles: solved,
    # its handle ran under the inside's lowest point and made an extreme inside the curve)
    P0_ = cs0[0]
    on0 = [i for i, q in enumerate(P0_) if q[2]]
    lo0 = min(on0, key=lambda i: (P0_[i][1], P0_[i][0]))
    ball0 = min((i for i in on0 if P0_[i][1] < cs0[1][cb][1] - 120), key=lambda i: P0_[i][0])
    tail_nodes = {lo0, ball0}
    H = []                                               # (contour, handle, its node)
    for ci, P in enumerate(cs0):
        n = len(P)
        for i, q in enumerate(P):
            if q[2] is not None:
                continue
            own = i - 1 if P[i - 1][2] else (i + 1) % n
            # 0.84 (pass 3, owner item 4): with the tail g.ss02's (`nine_tail`), its own handles (the outline under the
            # bowl: the lowest point, the ball) join the solve, so the ball's node keeps one curvature too
            tail = ci == 0 and own in tail_nodes
            if ci == 1 or (ci == 0 and min((i - ob) % n0, (ob - i) % n0) <= 2) or tail:
                H.append((ci, i, own))
    NODES = [(1, cb), (0, ob)]
    bad0, w0 = K.report(name, cs0, yr)[:2]
    sh0, jp0, m0 = _even_reading(cs0)
    past0 = [_past_meeting(P) for P in cs0]

    def build(x):
        cs = [[list(q) for q in P] for P in cs0]
        for (ci, j), dx in zip(NODES, x[len(H):]):
            n = len(cs[ci])
            for k in (j - 1, j, j + 1):
                cs[ci][k % n][0] += dx
        for (ci, i, own), s in zip(H, x[:len(H)]):
            o, P0 = cs[ci][own], cs0[ci]
            cs[ci][i][0] = o[0] + (P0[i][0] - P0[own][0]) * s
            cs[ci][i][1] = o[1] + (P0[i][1] - P0[own][1]) * s
        return [[tuple(q) for q in P] for P in cs]

    def reading(cs):
        bad, worst, N = K.report(name, cs, yr)[:3]
        rs = [r for i, xy, g1, ka, kb, r, flip, kinds in N if kinds == "CC" and r is not None and not flip]
        return bad, worst, rs, _even_reading(cs)

    def cost(x):
        cs = build(x)
        bad, worst, rs, (sh, jp, m) = reading(cs)
        pen = 200 * sum(max(0.0, r - NINE_RATIO) ** 2 for r in rs)
        pen += 20 * max(0.0, sh - NINE_SHELF) ** 2 + 20 * max(0.0, jp - NINE_JUMP) ** 2
        pen += 50 * max(0.0, abs(m - m0) - NINE_MEAN) ** 2
        pen += 10 * len([b for b in bad if "x across it" not in b])
        pen += 10 * sum(max(0.0, _past_meeting(P) - p0) for P, p0 in zip(cs, past0))
        pen += 0.5 * sum((s - 1) ** 2 for s in x[:len(H)]) + 0.002 * sum(d * d for d in x[len(H):])
        return pen

    x = [1.0] * len(H) + [0.0] * len(NODES)
    for meth in ("Nelder-Mead", "Powell", "Nelder-Mead", "Powell"):
        x = minimize(cost, x, method=meth, options={"maxiter": 6000}).x
    cs = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in P] for P in build(x)]
    bad, worst, rs, (sh, jp, m) = reading(cs)
    import even as EVEN
    note = (f"worst ratio {w0:.2f} > {worst:.2f}, faults {len(bad0)} > {len(bad)}; thickness strays {sh0:.2f} > {sh:.2f}, "
            f"rate jump {jp0:.2f} > {jp:.2f}, mean {m0:.1f} > {m:.1f}; bottoms moved {x[-2]:+.1f} (counter), {x[-1]:+.1f} (outer)")
    if bad or worst > K.RATIO or sh > EVEN.SHELF_LIMIT or jp > EVEN.LIMIT or abs(m - m0) > 1.0:
        return None, "left: " + note
    return cs, note


def nine_even(font):
    """The solve on the 9; the 6 the 9 turned half round about the middle of its box."""
    if "nine" not in font or "six" not in font:
        return "no 9 or 6"
    g9, g6 = font["nine"], font["six"]
    cs, note = nine_solve(_pts(g9))
    if cs is None:
        return "9: " + note
    _put(g9, cs)
    sx, sy = g6.width + 1, 712
    turned = [[(sx - q[0], sy - q[1], q[2], q[3]) for q in P] for P in cs]
    six = _pts(g6)
    if [[q[2] for q in P] for P in six] != [[q[2] for q in P] for P in turned]:
        return "9: " + note + "; 6 left (its points are not the 9's turned)"
    _put(g6, turned)
    return "9: " + note + "; 6 the 9 turned"


# ------------------------------------------------------------------ 0.83 Regular pass, letters 2: Q's tail leaves as a stroke
# The audit (A3): Q's tail began in a small curl: the straight upper edge ran into a long flat curve to the end's
# leftmost point and then turned tight round the end (6.89 times the curvature at the leftmost node, radius 338 into
# 49), and the underside rose out of the end through two curves each with an inflection inside it and a flat place: a
# knob under the bowl at display size. No rule covered it. The construction (`q_tail`): the tail's start is a round
# end of the stroke's own width, as a stroke's end is: a circle whose diameter is the stroke across at the end (the
# underside's first node from the straight upper edge's line), tangent to that line, its leftmost point where the
# drawing's was (the tail's reach kept); the edge runs straight into it, the end is three arcs (to the leftmost, to the
# lowest, up to the underside's inflection), each a cubic at the circle's own handle (4/3 tan of a quarter of its
# angle), so the curvature round the end is one; at the inflection node the underside turns concave and runs over its
# level top into the wave, the top's place and the handles solved for one curvature at the top (aim Q_RATIO) and no
# curvecheck fault, nearest the drawn wave. The bowl, the wave beyond the first node down and the tip are not moved.
Q_RATIO = 1.12
# 0.90 (C5b): the end read the drawing's node, and the drawing's node moves with every rule before (clean.thin_floor
# raised it 29 at C5): the end stood 54 across at 0.89 (C4's build) and 42 at C5, a smaller round. The end is now its
# 0.89 share of the capital hairline: 54 / 47 (0.89's CAP_HAIR) of ladder.CAP_HAIR.
import ladder as LD_
Q_END_SHARE = 54 / LD_.OLD["CAP_HAIR"]
Q_END = round(Q_END_SHARE * LD_.CAP_HAIR)


def q_tail(font):
    """0.90 (C5b): the end at Q_END; where the tail cannot take it (a curve off the straight edge too tight, the
    neck under 0.9 of the end), the largest end under it that builds, in steps of 2, never under 0.89's 54."""
    global Q_END
    if "Q" not in font:
        return "no Q"
    keep, cs = Q_END, _pts(font["Q"])
    w = Q_END
    try:
        while w >= 54:
            Q_END = w
            msg = _q_tail(font)
            if not msg.startswith("Q left"):
                return msg + ("" if w == keep else f" (the share's {keep} left: largest that builds)")
            _put(font["Q"], cs)
            w -= 2
        return msg
    finally:
        Q_END = keep


def _q_tail(font):
    import numpy as np
    import curvecheck as K
    from scipy.optimize import minimize
    if "Q" not in font:
        return "no Q"
    g = font["Q"]
    cs = _pts(g)
    P0, rest = cs[0], cs[1:]
    on = [i for i, q in enumerate(P0) if q[2]]
    Ls = [i for i in on if P0[i][2] == "line" and P0[i][1] < -50 and P0[i][0] < 400]
    if not Ls:
        return "Q: no straight edge into the tail"
    L = Ls[0]
    seq = [j for j in on if L <= j <= L + 15]
    if len(seq) != 6 or any(b - a != 3 for a, b in zip(seq, seq[1:])):
        return f"Q: the tail's start is not five curves ({seq}); left"
    i10, i13, i16, i19, i22 = seq[1:]
    yr = (-1000, 2000)
    bad0, w0 = K.report("Q", cs, yr)[:2]
    A = np.array(P0[L - 1][:2], float)
    B = np.array(P0[L][:2], float)
    d = (B - A) / np.linalg.norm(B - A)
    nrm = np.array([-d[1], d[0]])
    if nrm[1] > 0:
        nrm = -nrm
    v = np.array(P0[i16][:2], float) - A
    w = abs(v[0] * d[1] - v[1] * d[0])                 # the stroke across at the end (as drawn)
    if Q_END:                                          # 0.90 (C5b): the end's own share of the capital hairline
        w = Q_END
    r = w / 2
    left = min(P0[i][0] for i in range(L, i16))
    off = A + nrm * r
    C = off + d * (((left + r) - off[0]) / d[0])
    T = C - nrm * r

    def arc(a0, a1):
        p0 = C + r * np.array([math.cos(a0), math.sin(a0)])
        p3 = C + r * np.array([math.cos(a1), math.sin(a1)])
        k = 4 / 3 * math.tan(abs(a1 - a0) / 4) * r
        t0 = np.array([-math.sin(a0), math.cos(a0)])
        t3 = np.array([-math.sin(a1), math.cos(a1)])
        return p0, p0 + t0 * k, p3 - t3 * k, p3

    d22 = np.array(P0[i22 - 1][:2], float) - np.array(P0[i22][:2], float)
    d22 /= np.linalg.norm(d22)

    def build(x):
        phi, x19, y19, a17, a18, a20, a21 = x
        P = [list(q) for q in P0]
        aT = math.atan2(*(T - C)[::-1])
        a10, a13, a16 = math.pi, 1.5 * math.pi, 1.5 * math.pi + phi
        while aT > a10:
            aT -= 2 * math.pi
        while aT < a10 - 2 * math.pi:
            aT += 2 * math.pi
        for s, e, i in ((aT, a10, L), (a10, a13, i10), (a13, a16, i13)):
            for k, p in enumerate(arc(s, e)):
                P[i + k][:2] = list(p)
        tan16 = np.array([-math.sin(a16), math.cos(a16)])
        P[i16 + 1][:2] = list(np.array(P[i16][:2]) + tan16 * a17)
        P[i19][:2] = [x19, y19]
        P[i19 - 1][:2] = [x19 - a18, y19]
        P[i19 + 1][:2] = [x19 + a20, y19]
        P[i22 - 1][:2] = list(np.array(P0[i22][:2]) + d22 * a21)
        return [tuple(q) for q in P]

    def samp(P, a, b, k=30):
        out = []
        for s in range(a, b, 3):
            p = [P[s][:2], P[s + 1][:2], P[s + 2][:2], P[s + 3][:2]]
            for m in range(k):
                t = m / k
                u = 1 - t
                out.append(tuple(u ** 3 * p[0][j] + 3 * u * u * t * p[1][j] + 3 * u * t * t * p[2][j] + t ** 3 * p[3][j]
                                 for j in (0, 1)))
        return np.array(out)

    ref = samp(P0, i19, i22 + 3)

    def mine(b):                                       # a fault on the end, the underside or the top
        return any(f"node {i} " in b or f"curve {i}-" in b for i in range(L, i22 + 1))

    def reading(P):
        bad, worst, N, Cv, E, V = K.report("Q", [P] + rest, yr)
        rs = [r_ for i, xy, g1, ka, kb, r_, fl, kinds in N if kinds == "CC" and r_ is not None and not fl
              and seq[0] <= i <= i22]
        return bad, rs

    def cost(x):
        P = build(x)
        bad, rs = reading(P)
        pen = 10 * len([b for b in bad if mine(b)]) + 200 * sum(max(0, r_ - Q_RATIO) ** 2 for r_ in rs)
        D = np.sqrt(((samp(P, i19, i22 + 3)[:, None, :] - ref[None, :, :]) ** 2).sum(-1))
        pen += 0.01 * (D.min(1) ** 2).mean() + 0.001 * (x[2] - P0[i19][1]) ** 2
        pen += sum((12 - a) ** 2 for a in x[3:] if a < 12)
        pen += neck(P)
        return pen

    def neck(P):                                       # the stroke never under 0.9 of the end: no ball on a neck
        S = samp(P, i16, i19, 20) - A
        across = np.abs(S[:, 0] * d[1] - S[:, 1] * d[0])
        return float((np.maximum(0, 0.9 * w - across) ** 2).sum())

    def whole(x):                                      # on whole units
        P = [[round(q[0]), round(q[1]), q[2], q[3]] for q in build(x)]
        # the straight edge's line runs on into the end, and the inflection's handles are on one line: on whole units the
        # node and handle are the integer points nearest their places that put the handle within half a degree of the line (a short
        # handle rounded alone turns up to 3 degrees)
        for prev, node, hnd in ((L - 1, L, L + 1), (i16 - 1, i16, i16 + 1)):
            best = None
            x0_, y0_ = P[node][:2]
            hx, hy = P[hnd][:2]
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    t_ = (x0_ + dx, y0_ + dy)
                    for ex in range(-2, 3):
                        for ey in range(-2, 3):
                            q = (hx + dx + ex, hy + dy + ey)
                            u1 = math.atan2(t_[1] - P[prev][1], t_[0] - P[prev][0])
                            u2 = math.atan2(q[1] - t_[1], q[0] - t_[0])
                            off = abs((math.degrees(u2 - u1) + 180) % 360 - 180)
                            key = (round(off, 2) > 0.5, abs(dx) + abs(dy) + 0.5 * (abs(ex) + abs(ey)), off)
                            if best is None or key < best[0]:
                                best = (key, t_, q)
            P[node][:2] = list(best[1])
            P[hnd][:2] = list(best[2])
            P[node - 1][:2] = [P[node - 1][0] + best[1][0] - x0_, P[node - 1][1] + best[1][1] - y0_] if P[node - 1][2] is None else P[node - 1][:2]
        return [tuple(q) for q in P]

    cands = []
    for phi0 in (25, 40, 55):                          # the inflection's place: three starts, the best on whole units
        x = [math.radians(phi0), P0[i19][0], P0[i19][1], 20, 30, 36, 40]
        for m in ("Nelder-Mead", "Powell", "Nelder-Mead"):
            x = minimize(cost, x, method=m, options={"maxiter": 8000}).x
        def cost_w(x_):                                # then on whole units (the rounding can leave a flat place)
            Pw_ = whole(x_)
            b_, r_ = reading(Pw_)
            return (10 * len([q for q in b_ if mine(q)]) + 200 * sum(max(0, v - Q_RATIO) ** 2 for v in r_)
                    + neck(Pw_) + 0.01 * cost(x_))
        if cost_w(x) >= 10:
            x = minimize(cost_w, x, method="Nelder-Mead", options={"maxiter": 600, "initial_simplex": [
                list(x)] + [list(np.array(x) + np.eye(len(x))[k] * (0.03 if k == 0 else 2.0)) for k in range(len(x))]}).x
        Pw = whole(x)
        bw, rw = reading(Pw)
        cands.append(((len([b_ for b_ in bw if mine(b_)]) + (neck(Pw) > 4), max(rw or [1.0]), cost(x)), Pw))
    cands.sort(key=lambda c_: c_[0])
    P = [list(q) for q in cands[0][1]]
    P = [tuple(q) for q in P]
    bad = [b for b in reading(P)[0] if mine(b)]
    note = (f"end {w:.0f} across (radius {r:.1f}), worst ratio {w0:.2f} > {K.report('Q', [P] + rest, yr)[1]:.2f}, "
            f"faults {len(bad0)} > {len(reading(P)[0])}")
    if bad:
        return "Q left: " + note + "; " + "; ".join(bad)
    _put(g, [P] + rest)
    return "Q: " + note


# ------------------------------------------------------------------ 0.83 Regular pass, letters 5: B P R, E F
# The audit (B7, B18): F's middle arm stood 17 under E's (centre 355 against 372) and P's bowl closed 13 under R's
# (345.5 against 358); B's upper counter met its right extreme at 2.11 times the curvature, R's outer and inner right
# extremes 1.86 and 2.00. Looked at in "FERN PREP FRESH REPAIR" at 28 to 160 px with both aligned
# (build/owner8/let/5-FERN-PREP*.png): neither alignment hurts; F's arm reads as E's and P's bowl as R's. The rules
# (`cap_bowls`): F's middle arm is E's, its centre on E's (the arm moves whole, level); P's bowl closes where R's does,
# its lower quarters (outside and counter) scaled upright about their right extremes so the hairline under the counter
# keeps its thickness; then every smooth node of B P R at one curvature (`loops.even_nodes`, handle lengths only), kept
# where curvecheck's faults on the glyph do not grow.
X_ZONE = 520


def _band(g, lo, hi, x_min):
    return [p for c in g.contours for p in c.points if lo <= p.y <= hi and p.x > x_min]


def _arm(g):
    """The middle arm's two level edges (bottom y, top y), and the stem's edge they leave: the level straights
    between 250 and 450 that start at the stem."""
    ys, xs = set(), set()
    for c in g.contours:
        P, n = c.points, len(c.points)
        for i in range(n):
            a, b = P[i - 1], P[i]
            if a.type and b.type == "line" and a.y == b.y and 250 < a.y < 450 and min(a.x, b.x) < 260:
                ys.add(a.y)
                xs.add(min(a.x, b.x))
    return ((min(ys), max(ys)), min(xs)) if len(ys) >= 2 else (None, None)


def _closure(g):
    """(outer contour, counter, outer closure y, counter closure y, outer right extreme y, counter right extreme y):
    the closure is where the bowl's lower stroke meets the stem's right edge (its on-curve point there)."""
    out = max(g.contours, key=lambda c: len(c.points))
    inn = min(g.contours, key=lambda c: len(c.points))
    edge = min(p.x for p in inn.points if p.type)
    ro = max((q for q in out.points if q.type and q.y > 400), key=lambda q: q.x)
    ri = max((q for q in inn.points if q.type), key=lambda q: q.x)
    ob = min(p.y for p in out.points if p.type and abs(p.x - edge) <= 1 and 250 < p.y < 450)
    ib = min(p.y for p in inn.points if p.type and abs(p.x - edge) <= 1 and 250 < p.y < 450)
    return out, inn, ob, ib, ro.y, ri.y


def cap_bowls(font):
    import curvecheck as K
    import loops as LOOPS
    notes = []
    e_arm, _x = _arm(font["E"])
    f_arm, f_stem_r = _arm(font["F"])
    if e_arm and f_arm:
        d = round((e_arm[0] + e_arm[1]) / 2 - (f_arm[0] + f_arm[1]) / 2)
        if d:
            # the whole arm moves: its two level edges and the upright beak at its end (243 to 466 on F, E's 260 to
            # 484), not the top arm's beak (over the x-height)
            for p in _band(font["F"], 150, X_ZONE, f_stem_r + 1):
                p.y += d
            for p in _band(font["F"], f_arm[0] - 1, f_arm[1] + 1, f_stem_r - 1):
                if abs(p.x - f_stem_r) <= 1:
                    p.y += d
            notes.append(f"F's arm {d:+d} (centre {(f_arm[0] + f_arm[1]) / 2:.1f} > E's {(e_arm[0] + e_arm[1]) / 2:.1f})")
    *_, rob, rib, _a, _b = _closure(font["R"])
    out, inn, ob, ib, oy, iy = _closure(font["P"])
    for c, bot, yx, want in ((out, ob, oy, rob), (inn, ib, iy, rib)):
        if bot == want:
            continue
        k = (yx - want) / (yx - bot)
        for p in c.points:
            if bot - 1 <= p.y < yx and p.x > 200:
                p.y = round(yx - (yx - p.y) * k)
        notes.append(f"P's bowl closes {bot} > {want}")
    for name in ("B", "P", "R"):
        notes.append(even_glyph(font, name))
    return "; ".join(notes)


EVEN_TARGETS = (1.25, 1.5, 1.8)


def even_glyph(font, name):
    """Every smooth node of the glyph at one curvature (`loops.even_nodes`, handle lengths only), at the first target
    (1.25 = curvecheck's ratio, then 1.5, 1.8) whose result lowers the worst ratio without adding a curvecheck fault
    and keeps even.py's two readings (the stroke's thickness round each counter) under its limits, or under what they
    were where the drawing already passed them, and parts.check's branch rules (a crotch's neck and leave) where the
    letter has a branch."""
    import curvecheck as K
    import loops as LOOPS
    import even as EVEN
    from ufoLib2.objects import Glyph
    g = font[name]
    yr = (-1000, 2000)
    cs = _pts(g)
    b0, w0 = K.report(name, cs, yr)[:2]
    e0 = EVEN.worst(g)
    lim = (max(EVEN.SHELF_LIMIT, e0[0]), max(EVEN.LIMIT, e0[1]))
    import parts as PARTS

    def joins_bad():                                   # the branch rules (neck 32, leave (53, 64)) on this letter
        return len([b_ for b_ in PARTS.check(font)[1] if b_.startswith(name + " ") or b_.startswith(name + ":")])
    j0 = joins_bad() if name in PARTS.EXPECT else 0
    def keep_corners(P, Q):
        # a curve that ends on a corner (a crotch, a bracket's foot) keeps its shape: its handles go back
        n = len(P)
        Q = list(Q)
        on = [i for i, q in enumerate(P) if q[2]]
        for a, i in enumerate(on):
            j = on[(a + 1) % len(on)]
            if (i + 3) % n == j and (not P[i][3] or not P[j][3]):
                Q[(i + 1) % n], Q[(i + 2) % n] = P[(i + 1) % n], P[(i + 2) % n]
        return Q

    # 0.90 (C5b): evening trades curvature ratios only: a fault of another kind (a flat place or an inflection inside a
    # curve, a curve leaving a straight too tight, handles off one line) that the drawing did not have is refused, even
    # where the count falls (a's counter at C5b: four ratios gone and a flat place in its lower left quarter made)
    def kinds(bad):
        out = set()
        for b_ in bad:
            if "x across it" in b_:
                continue
            where = b_.split(":")[0]
            out.add((where, next((k_ for k_ in ("flat place", "inflection", "leaves the straight", "off one line")
                                  if k_ in b_), b_)))
        return out
    k0 = kinds(b0)

    # 0.90 (C5b): an evening that thins a branch's neck (r: the arch's handle at the ear sets it) is followed by the
    # branch's slide along its stem's edge to the neck (parts.slide_necks, as a first drawing's crotch is); the result
    # is judged as evened and slid. None where the slide breaks the curves' faults.
    def slide(new_):
        if name not in PARTS.EXPECT or joins_bad() <= j0:
            return new_, *K.report(name, new_, yr)[:2]
        PARTS.slide_necks(font, [name])
        Q_ = _pts(g)
        bq, wq = K.report(name, Q_, yr)[:2]
        if len(bq) > len(b0) or wq >= w0 - 0.01 or not kinds(bq) <= k0:
            return None
        return Q_, bq, wq
    tries = [(t, False) for t in EVEN_TARGETS] + [(t, True) for t in EVEN_TARGETS]
    for t, frozen in tries:
        new = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in LOOPS.even_nodes(P, yr, target=t)[0]] for P in cs]
        if frozen:
            new = [keep_corners(P, Q) for P, Q in zip(cs, new)]
        b1, w1 = K.report(name, new, yr)[:2]
        if len(b1) > len(b0) or w1 >= w0 - 0.01 or not kinds(b1) <= k0:
            continue
        _put(g, new)
        slid = slide(new)
        if slid is None:
            _put(g, cs)
            continue
        new, b1, w1 = slid
        e1 = EVEN.worst(g)
        if e1[0] <= lim[0] + 1e-6 and e1[1] <= lim[1] + 1e-6 and (name not in PARTS.EXPECT or joins_bad() <= j0):
            whole = ((len(b1), w1), [list(P) for P in _pts(g)],
                     f"{name} worst ratio {w0:.2f} > {w1:.2f} (aim {t}{', curves on corners kept' if frozen else ''}), faults {len(b0)} > {len(b1)}, "
                     f"thickness {e0[0]:.1f}/{e0[1]:.1f} > {e1[0]:.1f}/{e1[1]:.1f}")
            _put(g, cs)
            break
        _put(g, cs)
    else:
        whole = None
    # 0.90 (C5b): the whole letter's first evening and the contour-by-contour one (below) are both made; the one with
    # fewer faults, then the lower worst ratio, is kept (e: whole 1.62 with 2 faults, by contour 1.46 with 1)
    # 0.90 (C5b): one contour at a time. d's bowl-side foot bracket (3.92 at C5, the tip 37 lengthened it) evens on its
    # own, but evening the whole letter also moved the counter's handles at the stem, and with them the branch neck
    # (37.9 against NECK 39): refused whole. Each contour is evened alone, the others as drawn, under the same guards.
    if len(cs) > 1:
        cur = [list(P) for P in cs]
        notes = []
        for ci in range(len(cs)):
            b_c, w_c = K.report(name, cur, yr)[:2]
            for t, frozen in tries:
                Q = [(round(q[0]), round(q[1]), q[2], q[3]) for q in LOOPS.even_nodes(cur[ci], yr, target=t)[0]]
                if frozen:
                    Q = keep_corners(cur[ci], Q)
                trial = [list(P) for P in cur]
                trial[ci] = Q
                b1, w1 = K.report(name, trial, yr)[:2]
                if len(b1) > len(b_c) or (w1 >= w_c - 0.01 and len(b1) == len(b_c)) or not kinds(b1) <= k0:
                    continue
                _put(g, trial)
                slid = slide(trial)
                if slid is None:
                    _put(g, cur)
                    continue
                trial = slid[0]
                e1 = EVEN.worst(g)
                if e1[0] <= lim[0] + 1e-6 and e1[1] <= lim[1] + 1e-6 and (name not in PARTS.EXPECT or joins_bad() <= j0):
                    cur = trial
                    notes.append(f"contour {ci} (aim {t})")
                    break
                _put(g, cur)
        if notes:
            b1, w1 = K.report(name, cur, yr)[:2]
            if whole is None or (len(b1), w1) < whole[0]:
                _put(g, cur)
                return f"{name} worst ratio {w0:.2f} > {w1:.2f}, faults {len(b0)} > {len(b1)}, by contour: {', '.join(notes)}"
        _put(g, cs)
    if whole is not None:
        _put(g, whole[1])
        return whole[2]
    return f"{name} left ({w0:.2f}, faults {len(b0)})"


# ------------------------------------------------------------------ 0.90 (C5b): r's ear into its arch
# At C5 the branch neck rose 32 > 39 (ladder.NECK) and parts.arches solved r's crotch for it; the arch's level handle
# at the ear's top (the outer curve from the ear's top node towards the crotch) kept its length, and the ear's top
# node read 3.97 times the curvature across it (C4 2.64: radius 87 into 344). even_glyph cannot reach it: that handle
# is what holds the neck. The rule (`r_ear`): the arch's handle at the ear's top shortens along its own line, the
# least that brings the curvature across the node to R_EAR (curvecheck's 1.25) or, failing that, its least, with no
# new curvecheck fault; after each trial the crotch slides along the stem's edge to the neck (parts.slide_necks); kept
# only where parts.check reads r's branch on its step.
R_EAR = 1.25


def r_ear(font):
    import curvecheck as K
    import parts as PARTS
    if "r" not in font:
        return "no r"
    g = font["r"]
    yr = (-1000, 2000)
    cs = _pts(g)
    P = cs[0]
    b0, w0 = K.report("r", cs, yr)[:2]
    # the ear's top: the highest smooth curve node right of the stem's crotch whose arch-side handle is level
    top = max((i for i, q in enumerate(P) if q[2] == "curve" and q[3]), key=lambda i: (P[i][1], -P[i][0]))
    n = len(P)
    h = next((k for k in ((top + 1) % n, (top - 1) % n) if P[k][2] is None and P[k][1] == P[top][1] and P[k][0] < P[top][0]), None)
    if h is None:
        return "r: no level arch handle at the ear's top"
    L0 = P[top][0] - P[h][0]

    def ratio_at(Q):
        r_ = [r for i, xy, g1, ka, kb, r, fl, kinds in K.nodes(Q[0], yr) if i == top and r is not None]
        return r_[0] if r_ else 1.0
    best = None
    for L in range(int(L0), int(0.3 * L0), -1):
        Q = [list(P)]
        Q[0][h] = (P[top][0] - L, P[h][1]) + tuple(P[h][2:])
        _put(g, Q)
        PARTS.slide_necks(font, ["r"])
        Q = _pts(g)
        b1, w1 = K.report("r", Q, yr)[:2]
        bad = [b_ for b_ in PARTS.check(font)[1] if b_.startswith("r ") or b_.startswith("r:")]
        ok = len(b1) <= len(b0) and not bad
        rr = ratio_at(Q)
        if ok and (best is None or rr < best[0] - 1e-6):
            best = (rr, L, Q, w1, len(b1))
        _put(g, cs)
        if ok and rr <= R_EAR:
            break
    if best is None:
        return f"r: ear left ({w0:.2f})"
    _put(g, best[2])
    return f"r ear's top: arch handle {L0:g} > {best[1]}, curvature across it {ratio_at(cs):.2f} > {best[0]:.2f}, worst {w0:.2f} > {best[3]:.2f}, faults {len(b0)} > {best[4]}"


# ------------------------------------------------------------------ 0.83 Regular pass, letters 6: curves
# The audit (B3, B4, B6, B8, B9, B16): a's counter 3.74 times the curvature at its lowest right node, e's eye 2.66
# where its arc runs into the bar's fillet, d's right foot bracket two curves meeting at 4.70, G 1.61 by its spur, J's
# ball seam 2.66, r's shoulder 2.18 at the ball's top, the 2's ball neck 1.43. Each is a smooth node whose two curves
# were drawn apart; `even_glyph` (handles only, guarded by curvecheck and even.py) is the one rule. Not here: U (its
# evening raises the worst ratio, 1.01 > 1.20), g (the ear: its Regular handles feed the masters' g_ear), R (even.py),
# the 3 and 5 (already at one curvature by item D: 1.09, 1.05).
EVEN_LETTERS = ("a", "e", "d", "G", "J", "r", "two")


def even_letters(font):
    return "; ".join(even_glyph(font, n) for n in EVEN_LETTERS if n in font)


# ------------------------------------------------------------------ 0.83 Regular pass, letters 7: f's foot
# The audit (B17): f's right foot reached 85 from the stem (every f ligature and ſ with it) against n's 70, Libre
# Baskerville's. Looked at in "fir rift refer offer" at 28 to 160 px with f's and r's right feet at n's
# (build/owner8/let/7-feet-trial.png): f's reads as i's foot and nothing is lost; r's long foot (131) carries the
# arm's weight over it and, shortened, leaves the r standing on a stub with a hole after it: kept, by eye. The rule
# (`f_foot`): f's right foot reaches as far as n's (read on n, the stem's right edge to the slab's end at the
# baseline), its end moving in level.
def _foot_right(g):
    from normalize import flatten, spans_at
    fl = flatten(g)
    a, b = spans_at(fl, 150)[0]
    slab = [sp for sp in spans_at(fl, 8) if sp[0] <= a + 1 and sp[1] >= b - 1]
    return b, (slab[0][1] - b) if slab else None


def f_foot(font):
    _b, want = _foot_right(font["n"])
    b, proj = _foot_right(font["f"])
    if want is None or proj is None or proj - want < 3:
        return f"f left ({proj} against {want})"
    pts = [p for c in font["f"].contours for p in c.points]
    for p in pts:
        if abs(p.y) <= _LD.TIP and p.x > b + proj - 8:          # 0.90 (C5): the tip by name (was 30)
            p.x -= round(proj - want)
    return f"f's right foot {proj:.0f} > {want:.0f}"


# ------------------------------------------------------------------ 0.84 Regular pass 3 (the owner's visual notes, item 4)
# The owner: "the 9 bottom right part is slanted too much, the bottom part should be more like the single storey g";
# earlier "the 6 and the 9 ... the bottom right part suddenly became more steep of a curve". The 9's tail was one long
# quarter from the bowl's right extreme (400 up) to a lowest point far left (0.27 of the way from the ball's outer
# side to the right side): its middle ran as a slanted line (`clean.nine_six`'s 0.90 quarter and 23.5-degree lean). It
# now takes g.ss02's tail, read on the same font (`g_tail_shape`): the lowest point (outside and inside on one upright)
# at g's share of the way from the ball's outer side to the stem's outer edge; each edge leaves the right side upright
# and turns round into the lowest point as g's runs down its stem and turns its quarter, in one cubic (its upright
# handle reaches down past the right side to where g's quarter would start, for that quarter's width at g's height over
# width, plus g's quarter handle share of that height; its level handle g's share of the width); the ball and the
# bowl stay; then every smooth node of the tail at one curvature (loops.even_nodes, handle lengths only). The 6 is the 9
# turned half round, point for point, as before.
G_TAIL = (0.460, 0.92, 0.95, 0.55)


def g_tail_shape(font):
    """g.ss02's tail read on the font: (lowest point's share from the ball's outer side to the stem's outer edge,
    outside quarter height over width, inside quarter height over width, quarter handle share)."""
    P = _pts(font["g.ss02"])[0]
    on = [q for q in P if q[2]]
    lo = min(on, key=lambda q: (q[1], q[0]))
    lows = [q for q in on if q[1] < 0]
    ball_x = min(q[0] for q in lows)
    stem_x = max(q[0] for q in on if q[1] < 10)
    # the outside quarter: from the stem's last node (upright tangent) to the lowest point
    n = len(P)
    i_lo = P.index(lo)
    # the stem's lowest node on the outside: the on-curve node at stem_x nearest the baseline
    qo = min((q for q in on if q[0] == stem_x), key=lambda q: abs(q[1]))
    # the inside lowest: the level node right above the outside's lowest point
    inner = [q for q in on if q[1] < 0 and abs(q[0] - lo[0]) < 3 and q[1] > lo[1] + 10]
    li = min(inner, key=lambda q: q[1])
    si = min((q for q in on if q[1] < 0.5 and q[0] < stem_x and q[0] > li[0] + 50), key=lambda q: -q[0])
    share = (lo[0] - ball_x) / (stem_x - ball_x)
    ho = (qo[1] - lo[1]) / (qo[0] - lo[0])
    hi = (si[1] - li[1]) / (si[0] - li[0])
    # the handle share at the lowest point (outside)
    nb = [P[(i_lo + 1) % n], P[(i_lo - 1) % n]]
    h = max(abs(q[0] - lo[0]) for q in nb if q[2] is None)
    return share, ho, hi, h / (qo[0] - lo[0])


def _in_triangle(P, share=0.95):
    """Every cubic's handles kept short of where its two end tangents meet (share of the way): a handle past it puts
    an extreme inside the curve (pathlint)."""
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2]]
    for a, i in enumerate(on):
        j = on[(a + 1) % len(on)]
        if (i + 3) % n != j:
            continue
        p0, h1, h2, p3 = P[i], P[(i + 1) % n], P[(i + 2) % n], P[j]
        d1 = (h1[0] - p0[0], h1[1] - p0[1])
        d2 = (h2[0] - p3[0], h2[1] - p3[1])
        den = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(den) < 1e-9:
            continue
        t = ((p3[0] - p0[0]) * d2[1] - (p3[1] - p0[1]) * d2[0]) / den
        u = ((p3[0] - p0[0]) * d1[1] - (p3[1] - p0[1]) * d1[0]) / den
        if t > 0 and u > 0:                                  # the meeting point t (u) handle lengths away
            if t * share < 1:
                h1[0], h1[1] = p0[0] + d1[0] * share * t, p0[1] + d1[1] * share * t
            if u * share < 1:
                h2[0], h2[1] = p3[0] + d2[0] * share * u, p3[1] + d2[1] * share * u
    return P


def in_triangle(font, names):
    """`_in_triangle` on finished glyphs (after hair.hairlines moved the 9's inner lowest node up with its own
    handles, the neck's far handle stood under it: an extreme inside the curve, and the heavier small 9s crossed
    themselves)."""
    out = []
    for n in names:
        if n not in font:
            continue
        cs = _pts(font[n])
        new = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in _in_triangle([list(q) for q in P])] for P in cs]
        moved = sum(a != b for P, Q in zip(cs, new) for a, b in zip(P, Q))
        _put(font[n], new)
        out.append(f"{n}: {moved} handles")
    return out


def nine_tail(font):
    import loops as LOOPS
    if "nine" not in font:
        return "no 9"
    # g.ss02 is finished later (the charset, single_g_points and the tail rule); here, before it is, its finished tail
    # as `g_tail_shape` reads it on the build (snap084f: 0.460, 0.92 / 0.95, 0.55). At this point in normalize the
    # source's own g.ss02 reads 0.505, 0.69 / 0.58, 0.64: not the drawing the owner compares with
    share, ho, hi, hk = G_TAIL
    out = [f"g.ss02: lowest at {share:.3f}, quarters {ho:.2f} / {hi:.2f} high over wide, handles {hk:.2f}"]
    for name, turned in (("nine", False), ("six", True)):
        g = font[name]
        cs = _pts(g)
        sx, sy = g.width + 1, 712
        if turned:
            cs = [[(sx - q[0], sy - q[1], q[2], q[3]) for q in P] for P in cs]
        P = [list(q) for q in cs[0]]
        n = len(P)
        on = [i for i, q in enumerate(P) if q[2]]
        lo = min(on, key=lambda i: (P[i][1], P[i][0]))
        rt = max(on, key=lambda i: P[i][0])
        level = [i for i in on if P[(i - 1) % n][2] is None and P[(i + 1) % n][2] is None
                 and P[(i - 1) % n][1] == P[i][1] == P[(i + 1) % n][1]]
        ilo = min((i for i in level if P[lo][1] + 10 < P[i][1] < P[rt][1] - 100), key=lambda i: P[i][1])
        # the cubic lo -> rt (outside), and the inside's cubic into ilo from the tail's top (the bowl's crotch)
        if (lo + 3) % n != rt or P[(ilo - 3) % n][2] is None:
            out.append(f"{name}: the tail is not one cubic each side; left")
            continue
        top_i = (ilo - 3) % n
        ball_x = min(P[i][0] for i in on if P[i][1] < P[ilo][1] + 60)
        xr, yr_ = P[rt][0], P[rt][1]
        xl = round(ball_x + share * (xr - ball_x))
        dx = xl - P[lo][0]
        for i in (lo, ilo):                                  # the lowest points (outside, inside) move level with their
            for k in (-1, 0, 1):                             # handles
                P[(i + k) % n][0] += dx
        # outside: rt's downward handle and lo's level handle
        w = xr - xl
        yq = P[lo][1] + ho * w
        P[(rt - 1) % n][0], P[(rt - 1) % n][1] = xr, round(yr_ - ((yr_ - yq) + hk * (yq - P[lo][1])))
        P[(lo + 1) % n][0], P[(lo + 1) % n][1] = round(xl + hk * w), P[lo][1]
        # inside: from the tail's top (upright) down to ilo
        xt, yt = P[top_i][0], P[top_i][1]
        wi = xt - xl
        yqi = P[ilo][1] + hi * wi
        P[(top_i + 1) % n][0], P[(top_i + 1) % n][1] = xt, round(yt - ((yt - yqi) + hk * (yqi - P[ilo][1])))
        P[(ilo - 1) % n][0], P[(ilo - 1) % n][1] = round(xl + hk * wi), P[ilo][1]
        Q, log = LOOPS.even_nodes([tuple(q) for q in P], (-1000, 2000))
        Q = _in_triangle([list(q) for q in Q])
        new = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in Q]] + cs[1:]
        if turned:
            new = [[(sx - q[0], sy - q[1], q[2], q[3]) for q in Pc] for Pc in new]
        _put(g, new)
        out.append(f"{name}: lowest {xl - dx} > {xl}, right side down to {yq:.0f} (inside {yqi:.0f})")
    return "; ".join(out)


# ------------------------------------------------------------------ 0.84 (Regular pass 5, item 1): the 9 and 6 of 0.80
# The owner (21 November): "The 0.80 9 and 6 were much better from a shape and curve perspective... can you take those
# exact curves and tails and just make any updates on thickness and bezier curve points/measurements just to bring it up
# to date with the latest build?" Every later reshaping is withdrawn: 0.81 owner round 2's lower quarter and lean
# (`clean.nine_six`), 0.83's one solve (`nine_even`), 0.84's hairline node move (`hair.hairlines`) and pass 3's g.ss02
# tail (`nine_tail`, `G_TAIL`, `nine_solve`). The 9 is 0.80's Regular outline point for point (build/snap080, our own
# drawing, as it shipped): heights 721 / -9 (the figures' lines), sides 92 at the extremes (the capital round), top
# 47; brought up to date by (1) the tail's bottom pair on the figures' hairline 47 (hair.py's reading: 42.5 at the
# tail's inside above the lowest point; the inner lowest node up 5 with its handles), (2) the crotch one corner: the
# 7-unit step between the bowl's underside and the tail's inner edge dropped, the edge leaving from the curve's end (the
# small forms crossed themselves on that step: `charset.fold_steps` is no longer needed), (3) the left extreme and the
# counter's upright run marked smooth (their handles were on one line already), (4) one curvature at every smooth node
# by handle lengths (the counter's lowest 2.51 > 1.17: `loops.even_nodes`; nodes kept). The 6 is the 9 turned half
# round, point for point (0.80's own 6 differed from the turned 9 by 2 to 4 units at its nodes and 18 at one handle).
# Advance and sides by spacing; the small, tabular and ∂ forms follow from these.
NINE_080 = [
    [(57, 471, 'curve', False), (57, 342, None, False), (151, 240, None, False), (279, 240, 'curve', True),
     (346, 240, None, False), (399, 268, None, False), (457, 327, 'curve', False), (464, 325, 'line', False),
     (464, 165, None, False), (386, 39, None, False), (279, 39, 'curve', True), (235, 39, None, False),
     (177, 60, None, False), (177, 87, 'curve', True), (177, 114, None, False), (159, 136, None, False),
     (133, 136, 'curve', True), (107, 136, None, False), (89, 115, None, False), (89, 87, 'curve', True),
     (89, 33, None, False), (158, -9, None, False), (249, -9, 'curve', True), (428, -9, None, False),
     (559, 171, None, False), (559, 400, 'curve', True), (559, 586, None, False), (455, 721, None, False),
     (308, 721, 'curve', True), (171, 721, None, False), (57, 611, None, False)],
    [(467, 369, 'line', False), (407, 313, None, False), (361, 292, None, False), (293, 292, 'curve', True),
     (213, 292, None, False), (149, 365, None, False), (149, 475, 'curve', True), (149, 580, None, False),
     (212, 674, None, False), (304, 674, 'curve', True), (398, 674, None, False), (467, 575, None, False),
     (467, 450, 'curve', False)],
]
import ladder as _LD
# 0.90 (C5): the tail's bottom (the 6's top) stays on 0.89's capital hairline, 47: the 0.80 hook (the owner's) cannot
# take more: its inner node rises with the stroke and at 52 and over the hook's inner edge runs into the outside (at 58
# the stroke pinched to 8 at the 6's shoulder; build/r090/C5/scratch/nine-test.png). Held, 11 under the step
NINE_TAIL_HAIR = _LD.OLD["CAP_HAIR"]
NINE_HAIR = _LD.CAP_HAIR   # 0.90 (C5): by name; the figures' hairline (hair.HAIR_CAP)


def _fold_crotch(P):
    """The crotch's short straight between two corners (the bowl's underside curve, then a 7-unit step onto the tail's
    upright inner edge) made one corner: the step's second corner is dropped and the tail's inner edge leaves from the
    curve's end (its first handle kept, so it leans 2.5 degrees from upright over its first third). The underside
    keeps 0.80's curve: sliding its end up the tangent onto the edge (the first build of this pass) thinned the bowl's
    lower stroke by the crotch, and the Bold's ₉ read thinner than the mid master's there (audit_rays, ⅑)."""
    n = len(P)
    for i, q in enumerate(P):
        nx = P[(i + 1) % n]
        if (q[2] == "curve" and not q[3] and nx[2] == "line" and not nx[3] and math.dist(q[:2], nx[:2]) < 12
                and P[(i + 2) % n][2] is None and abs(P[(i + 2) % n][0] - nx[0]) < 0.5):
            Q = [list(p) for p in P]
            del Q[(i + 1) % n]
            return [tuple(p) for p in Q], (q[:2], nx[:2])
    return P, None


def nine_construct(join=None, hair=None):
    """0.80's 9 brought up to date (see NINE_080); returns (contours, log). With the join (0.90 C1, `nine_join`, on by
    NINE_JOIN) the bowl's join is rebuilt last; without it, 0.89's 9 (∂ keeps that drawing)."""
    import loops as LOOPS
    out, log = [], []
    outer, counter = [list(q) for q in NINE_080[0]], [list(q) for q in NINE_080[1]]
    # (3) smooth where the handles already lie on one line
    for P in (outer, counter):
        n = len(P)
        for i, q in enumerate(P):
            if not q[2] or q[3]:
                continue
            a, b = P[i - 1], P[(i + 1) % n]
            va, vb = (q[0] - a[0], q[1] - a[1]), (b[0] - q[0], b[1] - q[1])
            if math.hypot(*va) < 1 or math.hypot(*vb) < 1:
                continue
            cross = (va[0] * vb[1] - va[1] * vb[0]) / (math.hypot(*va) * math.hypot(*vb))
            dot = va[0] * vb[0] + va[1] * vb[1]
            if abs(cross) < 1e-3 and dot > 0:
                q[3] = True
    # (2) the crotch one corner
    outer, folded = _fold_crotch([tuple(q) for q in outer])
    log.append(f"crotch {folded}")
    # (1) the tail's bottom pair (the lowest pair of level extremes) on the figures' hairline, read and moved as
    # hair.hairlines reads and moves it (its thinnest place within reach of the pair; only the inner node moves, upright)
    import hair as HAIR
    cs = [[tuple(q) for q in outer], [tuple(q) for q in counter]]
    bottom = min([p for p in HAIR.pairs(cs) if p[2] == "bottom"], key=lambda p: p[0][3])
    HAIR.RIGID[0] = True                               # 0.90 (C5b, build 4): the 6 9 ∂ are held: C5's rigid move
    try:
        dy, w0, w1 = HAIR.solve(cs, bottom[0], bottom[1], bottom[2], hair or NINE_TAIL_HAIR)
        if dy:
            cs[bottom[1][0]] = HAIR._move(cs[bottom[1][0]], bottom[1][1], dy)
    finally:
        HAIR.RIGID[0] = False
    outer, counter = [list(q) for q in cs[0]], [list(q) for q in cs[1]]
    log.append(f"tail bottom {w0:.1f} > {w1:.1f} ({dy:+d})")
    # (4) one curvature at the counter's smooth nodes, handle lengths only
    import curvecheck as K
    cs = [[tuple(q) for q in outer], [tuple(q) for q in counter]]
    r0 = K.report("nine", cs, (-1000, 2000))[1]
    new = []
    for P in cs:
        Q = [(round(q[0]), round(q[1]), q[2], q[3]) for q in LOOPS.even_nodes(P, (-1000, 2000))[0]]
        Q = _in_triangle([list(q) for q in Q])
        new.append([(round(q[0]), round(q[1]), q[2], q[3]) for q in Q])
    r1 = K.report("nine", new, (-1000, 2000))[1]
    log.append(f"curvature {r0:.2f} > {r1:.2f}")
    if NINE_JOIN if join is None else join:
        o, c, jl = nine_join(new[0], new[1])
        new = [list(o), list(c)]
        log += jl
    return new, log


SIX_PARTIAL = []          # 0.89's 6 (no join rebuild), turned as the 6 is: charset builds ∂ from it (∂ is not changed)


def nine_080(font):
    """Put the 9 (and the 6, the 9 turned half round) of NINE_080 in the font, before spacing."""
    from ufoLib2.objects import Contour, Point
    cs, log = nine_construct()
    old, _ = nine_construct(join=False, hair=_LD.OLD["CAP_HAIR"])   # 0.90 (C5): ∂ held: its 0.89 drawing (hairline 47)
    if "six" in font:
        sx = font["six"].width + 1
        SIX_PARTIAL[:] = [[(sx - q[0], 712 - q[1], q[2], q[3]) for q in P] for P in old]
    for name, turned in (("nine", False), ("six", True)):
        if name not in font:
            continue
        g = font[name]
        sx, sy = g.width + 1, 712
        new = [[(sx - q[0], sy - q[1], q[2], q[3]) for q in P] if turned else P for P in cs]
        g.clearContours()
        for P in new:
            c = Contour()
            c.points = [Point(x, y, t, smooth=sm) for x, y, t, sm in P]
            g.contours.append(c)
    return "; ".join(log)


# ------------------------------------------------------------------ 0.84 (Regular pass 5, item 3): the figures as one family
# The owner (21 November): "The number set overall looks very inconsistent and the curves don't look very smooth or
# mathematically precise/even. The 5 and 3 look a bit off especially." Read on build/snap084i (build/owner12/item3,
# the quarters' handle shares and the extremes' strokes): 0 and 8 are even (every bowl quarter's two handles within
# 0.03 of each other, outside 0.56 to 0.58, inside 0.58 to 0.62); the 3's and the 5's bowl quarters were lopsided, one
# handle long and the other short on what is one arc (the 3's inside 0.44 / 0.58, 0.48 / 0.67, 0.62 / 0.46; the 5's
# 0.66 / 0.52, 0.64 / 0.57, 0.50 / 0.58, 0.44 / 0.57, 0.51 / 0.64), so each arc ran flat and then turned tight: the
# lumps. The 2's inside 0.55 / 0.64. Balls: 2 3 6 9 88 across, their far point 49 over the sides; the 5's 88 by 44.
# Strokes at the extremes 92 except the 5's bowl side 91.
# The rule (`figure_family`): (1) the 5's ball the others' (88 across, far point FIG_BALL_RISE over its sides, quarter
# handles FIG_BALL_SIDE / FIG_BALL_APEX); (2) each bowl quarter of the listed edges (FAMILY_EDGES) takes one share on
# both handles, near the family's tension (outside 0.57, inside 0.60, the o's and the 0's and 8's), solved together
# with one curvature at every smooth node (curvecheck's ratio) and the least change, the quarters' shared extremes free
# to slide along their own tangent a few units; quarters that run into a ball on the outside keep theirs (one cubic
# cannot both be even and meet the ball's curvature: that is where they are lopsided by construction); (3) every
# smooth node then at one curvature by handle lengths (`loops.even_nodes`, target 1.1); (4) the 5's bowl side on the
# capital round (92: the counter's extreme moves level). Kept only where curvecheck's faults do not grow.
FAMILY = {"outer": 0.57, "inner": 0.60}
FAMILY_EDGES = {"three": ("inner",), "five": ("inner", "outer"), "two": ("inner",)}
FIG_BALL_RISE, FIG_BALL_SIDE, FIG_BALL_APEX = 49 / 88, 0.55, 0.59
FIG_ROUND = 92


def _quarters(P, minsize=70):
    m = len(P)
    on = [i for i, q in enumerate(P) if q[2]]
    out = []
    for k, i in enumerate(on):
        j = on[(k + 1) % len(on)]
        if (j - i) % m != 3:
            continue
        a, h1, h2, b = P[i], P[(i + 1) % m], P[(i + 2) % m], P[j]
        lev = lambda p, h: abs(h[1] - p[1]) < 0.6 and abs(h[0] - p[0]) > 0.6   # noqa: E731
        up = lambda p, h: abs(h[0] - p[0]) < 0.6 and abs(h[1] - p[1]) > 0.6    # noqa: E731
        w, hg = abs(b[0] - a[0]), abs(b[1] - a[1])
        if max(w, hg) < minsize or min(w, hg) < 20:
            continue
        if (lev(a, h1) and up(b, h2)) or (up(a, h1) and lev(b, h2)):
            out.append((i, j, lev(a, h1)))
    return out


def _shares(P, q):
    i, j, la = q
    m = len(P)
    a, h1, h2, b = P[i], P[(i + 1) % m], P[(i + 2) % m], P[j]
    w, hg = abs(b[0] - a[0]), abs(b[1] - a[1])
    return math.dist(a[:2], h1[:2]) / (w if la else hg), math.dist(b[:2], h2[:2]) / (hg if la else w)


def _set_shares(P, q, s1, s2):
    i, j, la = q
    m = len(P)
    a, b = P[i], P[j]
    w, hg = abs(b[0] - a[0]), abs(b[1] - a[1])
    sx, sy = (1 if b[0] > a[0] else -1), (1 if b[1] > a[1] else -1)
    if la:
        P[(i + 1) % m] = (a[0] + sx * s1 * w, a[1], None, False)
        P[(i + 2) % m] = (b[0], b[1] - sy * s2 * hg, None, False)
    else:
        P[(i + 1) % m] = (a[0], a[1] + sy * s1 * hg, None, False)
        P[(i + 2) % m] = (b[0] - sx * s2 * w, b[1], None, False)


def _edge_side(cs, P, q):
    """'outer' when the quarter bulges away from the ink, 'inner' (a counter's edge) when into it."""
    import hair as H
    i, j, la = q
    m = len(P)
    a, h1, h2, b = P[i], P[(i + 1) % m], P[(i + 2) % m], P[j]
    M = ((a[0] + 3 * h1[0] + 3 * h2[0] + b[0]) / 8, (a[1] + 3 * h1[1] + 3 * h2[1] + b[1]) / 8)
    C = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    d = (M[0] - C[0], M[1] - C[1])
    L = math.hypot(*d)
    polys = [H._flat(Pc) for Pc in cs]
    return "inner" if H._inside((M[0] + 4 * d[0] / L, M[1] + 4 * d[1] / L), polys) else "outer"


def _fig_balls(P):
    """(side, far point, side) index triples: two upright smooth nodes 60 to 120 apart at one height, a level node
    between them under 70 off."""
    n = len(P)
    out = []
    def kind(m, ax):
        return (P[m - 1][2] is None and P[(m + 1) % n][2] is None and abs(P[m - 1][ax] - P[m][ax]) < 0.6
                and abs(P[(m + 1) % n][ax] - P[m][ax]) < 0.6)
    for i, q in enumerate(P):
        j, k = (i + 3) % n, (i + 6) % n
        if not (q[2] and P[j][2] and P[k][2]):
            continue
        if (kind(i, 0) and kind(k, 0) and kind(j, 1) and 60 < abs(P[k][0] - q[0]) < 120
                and abs(P[k][1] - q[1]) < 2 and abs(P[j][1] - q[1]) < 70):
            out.append((i, j, k))
    return out


def one_ball(P, d=88):
    """Each ball the figures' ball: d across, its far point FIG_BALL_RISE x d over the sides, centred between them."""
    P = [list(q) for q in P]
    n = len(P)
    log = []
    for i, j, k in _fig_balls(P):
        y = (P[i][1] + P[k][1]) / 2
        cx = (P[i][0] + P[k][0]) / 2
        sg = 1 if P[j][1] > y else -1
        dirx = 1 if P[k][0] > P[i][0] else -1
        rise = FIG_BALL_RISE * d
        was = (abs(P[k][0] - P[i][0]), abs(P[j][1] - y))
        for m, x in ((i, cx - dirx * d / 2), (k, cx + dirx * d / 2)):
            dx = x - P[m][0]
            for t in (-1, 0, 1):
                P[(m + t) % n][0] += dx
        ay = y + sg * rise
        P[j][0], P[j][1] = cx, ay
        P[(i + 1) % n][:2] = [P[i][0], y + sg * FIG_BALL_SIDE * rise]
        P[(k - 1) % n][:2] = [P[k][0], y + sg * FIG_BALL_SIDE * rise]
        P[(j - 1) % n][:2] = [cx - dirx * FIG_BALL_APEX * d / 2, ay]
        P[(j + 1) % n][:2] = [cx + dirx * FIG_BALL_APEX * d / 2, ay]
        if was != (d, round(rise)):
            log.append(f"ball {was[0]:.0f}x{was[1]:.0f} > {d}x{rise:.0f}")
    return [tuple(q) for q in P], log


def family_solve(P0, sides, free, movew=0.05, maxmove=30):
    """The free quarters' shares (one share both ends, near the family's) and their shared extremes' slides, solved
    with one curvature at every smooth node and the least change (L-BFGS-B)."""
    import numpy as np
    from scipy.optimize import minimize
    import curvecheck as K
    Qall = _quarters(P0)
    m = len(P0)
    Q = [q for q in Qall if q[:2] in free]
    s0 = np.array([s for q in Q for s in _shares(P0, q)])
    ends = {}
    for q in Qall:
        for e in q[:2]:
            ends.setdefault(e, []).append(q[:2] in free)
    movable = [e for e, fl in ends.items() if len(fl) == 2 and all(fl)]
    level = lambda e: abs(P0[(e + 1) % m][1] - P0[e][1]) < 0.6 and abs(P0[e - 1][1] - P0[e][1]) < 0.6  # noqa: E731
    nv = len(s0)

    def build(x):
        P = list(P0)
        for k, e in enumerate(movable):
            P[e] = ((P0[e][0] + x[nv + k], P0[e][1]) if level(e) else (P0[e][0], P0[e][1] + x[nv + k])) + P0[e][2:]
        for k, q in enumerate(Q):
            _set_shares(P, q, x[2 * k], x[2 * k + 1])
        return P

    def cost(x):
        P = build(x)
        c = 0.0
        for i, xy, g1, ka, kb, r, flip, kinds in K.nodes(P, (-1000, 2000)):
            if kinds == "CC" and r is not None and not flip and math.isfinite(r):
                c += 30 * math.log(r) ** 2
        for k, q in enumerate(Q):
            c += 40 * (x[2 * k] - x[2 * k + 1]) ** 2 + 10 * ((x[2 * k] + x[2 * k + 1]) / 2 - FAMILY[sides[q[:2]]]) ** 2
        return c + np.sum((x[:nv] - s0) ** 2) + movew * np.sum(x[nv:] ** 2)
    x0 = np.concatenate([s0, np.zeros(len(movable))])
    r = minimize(cost, x0, method="L-BFGS-B", bounds=[(0.42, 0.75)] * nv + [(-maxmove, maxmove)] * len(movable))
    return [(round(q[0]), round(q[1]), q[2], q[3]) for q in build(r.x)], [(q[:2], tuple(s0[2*k:2*k+2]), tuple(r.x[2*k:2*k+2])) for k, q in enumerate(Q)]


def _round_side(cs, name):
    """The 5's bowl side on the capital round: the counter's right extreme moves level (with its handles) until the
    stroke across the outer right extreme is FIG_ROUND."""
    P = [list(q) for q in cs[0]]
    n = len(P)
    up = [i for i, q in enumerate(P) if q[2] and q[3] and P[i - 1][2] is None and P[(i + 1) % n][2] is None
          and abs(P[i - 1][0] - q[0]) < 0.6 and abs(P[(i + 1) % n][0] - q[0]) < 0.6]
    o = max(up, key=lambda i: P[i][0])
    inner = [i for i in up if i != o and abs(P[i][1] - P[o][1]) < 40 and P[i][0] < P[o][0]]
    if not inner:
        return cs, None
    c = max(inner, key=lambda i: P[i][0])
    w = P[o][0] - P[c][0]
    dx = w - FIG_ROUND
    for t in (-1, 0, 1):
        P[(c + t) % n][0] += dx
    return [[tuple(q) for q in P]] + cs[1:], (w, FIG_ROUND)


def figure_family(font):
    import curvecheck as K
    import loops as L
    out = []
    for name, edges in FAMILY_EDGES.items():
        if name not in font:
            continue
        cs = _pts(font[name])
        bad0, w0 = K.report(name, cs, (-1000, 2000))[:2]
        P0, blog = one_ball(cs[0]) if name == "five" else (cs[0], [])
        sides = {q[:2]: _edge_side(cs, cs[0], q) for q in _quarters(P0)}
        free = {k for k, s in sides.items() if s in edges}
        P, shares_ = family_solve(P0, sides, free)
        P = [(round(q[0]), round(q[1]), q[2], q[3]) for q in L.even_nodes(P, (-1000, 2000), target=1.1)[0]]
        new = [P] + cs[1:]
        side = None
        if name == "five":
            new, side = _round_side(new, name)
        new = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in _in_triangle([list(q) for q in Pc])] for Pc in new]
        bad1, w1 = K.report(name, new, (-1000, 2000))[:2]
        if len(bad1) > len(bad0):
            out.append(f"{name}: left (faults {len(bad0)} > {len(bad1)})")
            continue
        _put(font[name], new)
        sh = ", ".join(f"{a:.2f}/{b:.2f}>{c:.2f}/{d:.2f}" for _k, (a, b), (c, d) in shares_)
        out.append(f"{name}: {'; '.join(blog)} quarters {sh}; side {side}; worst {w0:.2f} > {w1:.2f}, faults "
                   f"{len(bad0)} > {len(bad1)}")
    return "; ".join(out)


# ------------------------------------------------------------------ 0.86 pass C: the figures' feet, inflections, the 1's flag
# Fixlist 3.7: the 1's and the 4's foot serif reached 116.7 left and 118.7 right of the stem (read at y 1; at the cut
# 120 / 122: the 1's foot 53..381 under its stem 173..259, the 4's the same foot, four_foot, under 364..450), the foot
# one unit right of the stem's middle (figure_stems moved the right half with the stem's right edge). Every upright
# stem's foot reaches one value either side (the letters' 70, the capitals' 77). The rule (`fig_feet`): the shorter
# side's cut end (its nodes and soft corners) moves out level until it reaches as far as the longer side's (122). Not
# the two ends to their mean (121): the 4's right foot end is the widest figure's ink edge, which sets the tabular
# advance and with it every operator's (charset.tabular, 612; tried, it made them 611).
FIG_FEET = ("one", "four")


def _foot(g):
    """(stem left x, stem right x, foot's left end nodes, right end nodes) for a figure standing on a slab foot."""
    P = g.contours[0].points
    n = len(P)
    ups = []
    for i in range(n):
        a, b = P[i - 1], P[i]
        if b.type == "line" and a.type and a.x == b.x and abs(b.y - a.y) >= 100 and 60 <= min(a.y, b.y) <= 120:
            ups.append(a.x)
    slab = [p for p in P if p.type and p.y <= _LD.TIP]          # 0.90 (C5): the tip by name (was 30)
    if len(set(ups)) < 2 or not slab:
        return None
    lo, hi = min(p.x for p in slab), max(p.x for p in slab)
    left = [p for p in P if p.y <= _LD.TIP + 1 and p.x <= lo + 8]
    right = [p for p in P if p.y <= _LD.TIP + 1 and p.x >= hi - 8]
    return min(ups), max(ups), lo, hi, left, right


def fig_feet(font, names=FIG_FEET):
    log = []
    for name in names:
        if name not in font:
            continue
        r = _foot(font[name])
        if r is None:
            log.append(f"{name}: foot not read")
            continue
        sl, sr, lo, hi, left, right = r
        rl, rr = sl - lo, hi - sr
        if rl == rr:
            log.append(f"{name}: foot reach {rl:g} / {rr:g}")
            continue
        for p in (left if rl < rr else right):
            p.x += -(rr - rl) if rl < rr else (rl - rr)
        log.append(f"{name}: foot reach {rl:g} / {rr:g} > {max(rl, rr):g} / {max(rl, rr):g}")
    return "; ".join(log)


# Fixlist 6.10, 6.11: a smooth node where the curve changes direction (an inflection on the node, curvecheck's "flip")
# is not evened by loops.even_nodes or figure_family (they leave a ball's neck as it is drawn). Two of the figures' are
# not necks: the 5's heel running up into its bowl's top (146, 318), 2.23 times the curvature across it (radius 283 to
# 629), and the 1's flag top at its inflection (175, 689), 2.14 (945 to 2018). The rule (`even_flip`): the node keeps
# its place and its tangent; the far handles of its two curves (along their own lines, whole units within 0.6 of them,
# inside their triangles) and, when they alone cannot, its own two handles too, solved in whole units for one size of
# curvature either side with the inflection kept on the node (the Bezier rule: under 1.8; aimed at curvecheck's 1.25),
# no neighbouring smooth node worse than it was or than 1.25, no new curvecheck fault, least move.
FLIP_MAX = 1.8          # the construction skill's Bezier rule (a smooth node's two curvatures under 1.8 times)
FLIPS = ()             # the 1's is evened in one_flag, after its tip; 0.90 (C1): the 5's heel is one corner (five_join),
#                        its inflection gone


def _whole_on_line(o, h, lo=0.5, hi=1.6, tol=0.6):
    """Whole-unit points within tol of the line from node o through handle h, at lo..hi of the handle's length."""
    L = math.dist(o[:2], h[:2])
    ux, uy = (h[0] - o[0]) / L, (h[1] - o[1]) / L
    out = set()
    for k in range(int(lo * L), int(hi * L) + 2):
        x, y = o[0] + ux * k, o[1] + uy * k
        for X in (math.floor(x), math.ceil(x)):
            for Y in (math.floor(y), math.ceil(y)):
                if abs((X - o[0]) * uy - (Y - o[1]) * ux) <= tol and lo * L <= math.dist((X, Y), o[:2]) <= hi * L:
                    out.add((X, Y))
    return sorted(out)


def _k_end(a, b, c, d, at_end):
    """Signed curvature of the cubic a b c d at its start (at_end False) or its end."""
    if at_end:
        a, b, c, d = d, c, b, a
        s = -1
    else:
        s = 1
    v1 = (b[0] - a[0], b[1] - a[1])
    v2 = (c[0] - b[0], c[1] - b[1])
    L = math.hypot(*v1)
    if L < 1e-9:
        return 0.0
    return s * 2 / 3 * (v1[0] * v2[1] - v1[1] * v2[0]) / L ** 3


def even_flip(P, i, want_flip=True, near=None):
    """P a closed contour [(x, y, type, smooth)], i the inflection node. Returns (new P, note); P unchanged with the
    reason when no whole-unit handles do it."""
    import itertools
    import curvecheck as K
    P = [tuple(q) for q in P]
    n = len(P)
    yr = (-1000, 2000)
    idx = lambda k: (i + k) % n                       # noqa: E731
    if not (P[i][2] == "curve" and P[idx(-1)][2] is None and P[idx(-2)][2] is None and P[idx(1)][2] is None
            and P[idx(2)][2] is None and P[idx(3)][2] == "curve"):
        return P, "not a node between two curves"

    def ks(Q):
        """(curvature at i on the incoming curve, on the outgoing), and each neighbour's two sides"""
        A = [Q[idx(k)][:2] for k in (-3, -2, -1, 0)]
        B = [Q[idx(k)][:2] for k in (0, 1, 2, 3)]
        out = {"i": (_k_end(*A, True), _k_end(*B, False))}
        for k, curve, at_start in ((-3, A, True), (3, B, False)):
            j = idx(k)
            if not Q[j][3]:
                continue
            m = -1 if k < 0 else 1
            other = [Q[(j + m * t) % n] for t in range(4)]
            if other[1][2] is not None or other[2][2] is not None or other[3][2] is None:
                continue
            o = [q[:2] for q in other]
            k_other = _k_end(*o, False) if m > 0 else _k_end(*o[::-1], True)
            k_this = _k_end(*curve, False) if at_start else _k_end(*curve, True)
            out[j] = (k_other, k_this)
        return out

    def ratio(v):
        a, b = abs(v[0]), abs(v[1])
        return max(a, b) / max(min(a, b), 1e-12)
    k0 = ks(P)
    faults0 = len(K.report("", [P], yr)[0])
    best = None
    for use_near in ((False, True) if near is None else (near,)):
        hs = [idx(-2), idx(2)] + ([idx(-1), idx(1)] if use_near else [])
        own = {idx(-2): idx(-3), idx(2): idx(3), idx(-1): i, idx(1): i}
        cands = [_whole_on_line(P[own[h]], P[h]) for h in hs]
        for combo in itertools.product(*cands):
            Q = list(P)
            for h, xy in zip(hs, combo):
                Q[h] = xy + P[h][2:]
            if use_near:                              # the node's two handles on one line
                a, b = Q[idx(-1)], Q[idx(1)]
                cr = (a[0] - P[i][0]) * (b[1] - P[i][1]) - (a[1] - P[i][1]) * (b[0] - P[i][0])
                if abs(cr) / (math.dist(a[:2], P[i][:2]) * math.dist(b[:2], P[i][:2])) > math.sin(math.radians(0.2)):
                    continue
            k = ks(Q)
            v = k["i"]
            if want_flip and v[0] * v[1] >= 0:
                continue
            ri = ratio(v)
            if ri >= FLIP_MAX:
                continue
            if any(ratio(k[j]) > max(ratio(k0[j]), 1.25) + 1e-6 for j in k if j != "i" and j in k0):
                continue
            move = sum(math.dist(Q[h][:2], P[h][:2]) for h in hs)
            key = (round(max(ri, 1.25), 3), move)
            if best is None or key < best[0]:
                best = (key, Q, ri)
        if best is not None:
            break
    if best is None:
        return P, f"{ratio(k0['i']):.2f}: no whole-unit handles bring it under {FLIP_MAX}, left"
    if len(K.report("", [best[1]], yr)[0]) > faults0:
        return P, f"{ratio(k0['i']):.2f}: a new curvecheck fault, left"
    moved = [(P[h][:2], best[1][h][:2]) for h in range(n) if best[1][h][:2] != P[h][:2]]
    return best[1], f"{ratio(k0['i']):.2f} > {best[2]:.2f}, handles {moved}"


def even_flips(font, names=FLIPS):
    """Every inflection node over FLIP_MAX in the named figures (a ball's neck reads under it: the 5's 1.27)."""
    import curvecheck as K
    log = []
    for name in names:
        if name not in font:
            continue
        for c in font[name].contours:
            P = [(p.x, p.y, p.type, p.smooth) for p in c.points]
            for j, xy, g1, ka, kb, r, fl, kd in K.nodes(P, (-1000, 2000)):
                if kd != "CC" or not fl or r is None or r < FLIP_MAX:
                    continue
                Q, note = even_flip(P, j)
                for p, q in zip(c.points, Q):
                    p.x, p.y = q[0], q[1]
                P = Q
                log.append(f"{name} {xy}: {note}")
    return "; ".join(log) or "none over the rule"


# Fixlist 6.11: the 1's flag (Libre Baskerville's drawing, no rule): its top left the tip's soft corner 1.88 degrees
# off level ((35, 649), the handle at (96, 651)), its underside 1.1 degrees off (a curve-to-curve corner at (35, 613),
# the handle at (87, 614)), and the tip's top soft corner ran 8 up and 7 across (the bottom's 7 and 7). Every other cut
# end (the foot's, the serifs') leaves its soft corners level. The rule (`one_flag`): the tip's top soft corner the
# bottom's mirrored about the end's middle (the two edges' heights, 649 and 613, kept: the corner 7 and 7, its upright
# end one unit up); both edges leave the tip level (each first handle onto its corner's height, x kept; the corners then
# smooth, one curve with the soft corner, as the foot's); then the top's inflection evened (`even_flip`, far handles
# first).
def one_flag(font, name="one"):
    if name not in font:
        return f"{name}: none"
    c = font[name].contours[0]
    P = c.points
    n = len(P)
    on = [i for i in range(n) if P[i].type]
    lx = min(P[i].x for i in on)
    tip = [i for i in on if P[i].x == lx]                     # the tip's upright cut: two corners on one x
    if len(tip) != 2 or P[(tip[0] + 1) % n].type != "line" and P[(tip[1] + 1) % n].type != "line":
        return f"{name}: the flag's tip not read"
    lo_i, hi_i = sorted(tip, key=lambda i: P[i].y)
    # the soft corners: hi_i's curve up to the top edge's first node, lo_i's down to the underside's
    def corner(i, step):
        j = (i + 3 * step) % n
        return j if P[j].type == "curve" and P[(i + step) % n].type is None else None
    tc, bc = corner(hi_i, -1), corner(lo_i, 1)
    if tc is None or bc is None:
        # the contour may run the other way round the tip
        tc, bc = corner(hi_i, 1), corner(lo_i, -1)
        step_t, step_b = 1, -1
    else:
        step_t, step_b = -1, 1
    if tc is None or bc is None:
        return f"{name}: the tip's soft corners not read"
    notes = []
    mid = (P[tc].y + P[bc].y) / 2                      # the flag's end between its two edges (36 at the Regular)
    # the top corner the bottom's mirrored about the end's middle (bottom: lo_i, its handles, bc); the edges' heights kept
    bh1, bh2 = P[(lo_i + step_b) % n], P[(lo_i + 2 * step_b) % n]
    th1, th2 = P[(hi_i + step_t) % n], P[(hi_i + 2 * step_t) % n]
    was = [(P[k].x, P[k].y) for k in (hi_i, (hi_i + step_t) % n, (hi_i + 2 * step_t) % n, tc)]
    for src, dst in ((P[lo_i], P[hi_i]), (bh1, th1), (bh2, th2), (P[bc], P[tc])):
        dst.x, dst.y = src.x, round(2 * mid - src.y)
    now = [(P[k].x, P[k].y) for k in (hi_i, (hi_i + step_t) % n, (hi_i + 2 * step_t) % n, tc)]
    if was != now:
        notes.append(f"tip's top corner {was} > {now}")
    # each edge leaves its soft corner level: the first handle onto the corner's height (its x kept)
    for k, step, nm in ((tc, step_t, "top"), (bc, step_b, "underside")):
        h = P[(k + step) % n]
        if h.type is None and h.y != P[k].y:
            notes.append(f"{nm} handle ({h.x},{h.y}) > ({h.x},{P[k].y})")
            h.y = P[k].y
        P[k].smooth = True
    # the top's inflection: the node between the tip and the stem's top, a smooth node between two curves
    Pl = [(p.x, p.y, p.type, p.smooth) for p in P]
    import curvecheck as K
    flips = [j for j, xy, g1, ka, kb, r, fl, kd in K.nodes(Pl, (-1000, 2000)) if kd == "CC" and Pl[j][1] > P[tc].y + 20
             and Pl[j][0] > lx + 60]
    if flips:
        Q, note = even_flip(Pl, flips[0])
        for p, q in zip(P, Q):
            p.x, p.y = q[0], q[1]
        notes.append(f"top's inflection at {Pl[flips[0]][:2]}: {note}")
    return f"{name}: " + "; ".join(notes)


# ------------------------------------------------------------------ 0.90 (C1): curves through a crossing or a join
# The owner (2 December): "make sure things like curves that continue through certain points will have their ends
# met, so it looks like the curve is consistent through an intersecting stroke", with the 6, 9, 8 and 5 named
# (build/r090/owner-1..4.png). Read in build/r090/A3/report.md ("The owner's four figures"): the 6's and 9's bowl edge
# turned into the hook 34.6 degrees off where its own oval would run, the hook's inner edge stood 10.9 units off the
# counter's straight side, and the bowl's stroke reached the hook at 26 (0.55 of the figures' hairline); the 8's spine
# edges jogged 16 units across the waist; the 5's bowl met its upright at 85 degrees and the upright ended in a knob
# (two radii of 12.7, an inflection). Each is now one construction (below); the outline elsewhere is the drawing's.

def _cubic_pts(s, n=400):
    import numpy as np
    t = np.linspace(0, 1, n + 1)[:, None]
    P = np.array(s, float)
    return (1 - t) ** 3 * P[0] + 3 * (1 - t) ** 2 * t * P[1] + 3 * (1 - t) * t ** 2 * P[2] + t ** 3 * P[3]


def _k_at(s, t):
    """Signed curvature of cubic s at t."""
    u = 1 - t
    d1 = [3 * (u * u * (s[1][k] - s[0][k]) + 2 * u * t * (s[2][k] - s[1][k]) + t * t * (s[3][k] - s[2][k])) for k in (0, 1)]
    d2 = [6 * (u * (s[2][k] - 2 * s[1][k] + s[0][k]) + t * (s[3][k] - 2 * s[2][k] + s[1][k])) for k in (0, 1)]
    return (d1[0] * d2[1] - d1[1] * d2[0]) / (math.hypot(*d1) ** 3 + 1e-12)


def _t_at_x(s, x, lo=0.0, hi=1.0):
    """The parameter where cubic s (x monotonic between lo and hi) reaches x."""
    a, b = lo, hi
    fa = _bez(s, a)[0] - x
    for _ in range(80):
        m = (a + b) / 2
        fm = _bez(s, m)[0] - x
        if (fm < 0) == (fa < 0):
            a, fa = m, fm
        else:
            b = m
    return (a + b) / 2


def _share_for_k(k, w, h):
    """The one share s on both handles of a quarter (level handle s*w at its level end, upright s*h at the other) whose
    curvature at its level end is k: (2/3)(1 - s) h / (s w)^2 = k."""
    a, b, c = abs(k) * w * w, (2 / 3) * abs(h), -(2 / 3) * abs(h)
    return (-b + math.sqrt(b * b - 4 * a * c)) / (2 * a)


# The 6 and the 9 (the 9 built, the 6 turned from it, as nine_080). In the 9's frame: the bowl is the oval whose
# extremes are the drawing's own, the left side (57, 471), the lowest point B (279, 240), the right side R (559, 400:
# the tail's outer extreme, which the bowl shares) and the top (308, 721). Its lower right quarter B > R is hidden in
# the tail from the crotch on; it is one cubic with one share on both handles (the figures' family rule, FAMILY), the
# share solved so the quarter's curvature at B is the lower left quarter's (one curvature at the node, curvecheck):
# 0.432. The crotch C is where that quarter crosses the hook's inner edge, which runs on the counter's straight side's
# line (x 467): the hook's edge and the counter's side are one line broken by the bowl's stroke, and the bowl's outer
# edge goes on inside the hook as its own oval to R. The counter's lower right quarter, from its lowest point (293, 292)
# to its straight side, is one cubic with one share on both handles, solved for one curvature at the lowest point and
# the stroke's narrowest place at the join equal to the figures' hairline (ladder.CAP_HAIR): it runs into the straight
# side upright (the 0.80 corner at (467, 369) goes), so the counter's top and side are one edge. The hook's inner edge
# leaves C upright (on the line) and keeps its lower handle; its upright handle's length is the one nearest the 0.89
# edge (least squares). Point count and order unchanged.
NINE_JOIN = True
NINE_EDGE_R = 600       # the hook's inner edge at the crotch: 85^2 / (8 x 600) = 1.5 units off the side's line


def _nine_neck(outer_piece, tail_piece, counter_piece, side_top):
    """The stroke's narrowest place at the join: the least distance from the bowl's outer edge near the crotch and the
    hook's edge just under it to the counter's lower right quarter and its straight side."""
    import numpy as np
    a = np.vstack([_cubic_pts(outer_piece)[-160:], _cubic_pts(tail_piece)[:60]])
    b = np.vstack([_cubic_pts(counter_piece), np.c_[np.full(80, counter_piece[0][0]),
                                                    np.linspace(counter_piece[0][1], side_top, 80)]])
    d = np.hypot(a[:, None, 0] - b[None, :, 0], a[:, None, 1] - b[None, :, 1])
    return float(d.min())


def nine_join(outer, counter, hair=None):
    """outer, counter: the 9's two contours [(x, y, type, smooth)] (nine_construct's, the 9's frame). Returns
    (outer, counter, log): the bowl's join rebuilt as above."""
    import numpy as np
    import ladder as LD
    hair = LD.CAP_HAIR if hair is None else hair
    O, Cn = [list(q) for q in outer], [list(q) for q in counter]
    n, m = len(O), len(Cn)
    ys = [q[1] for q in O]
    # the crotch: the outer's corner part way up; B the node before it, R the rightmost upright node
    ci = [i for i, q in enumerate(O) if q[2] and not q[3] and min(ys) + 150 < q[1] < max(ys) - 150]
    if len(ci) != 1:
        return outer, counter, ["nine_join: crotch not found"]
    ci = ci[0]
    bi = (ci - 3) % n
    if O[(ci - 1) % n][2] or O[(ci - 2) % n][2] or not O[bi][2]:
        return outer, counter, ["nine_join: the bowl's curve into the crotch not read"]
    ri = max((i for i, q in enumerate(O) if q[2] and q[3] and O[(i - 1) % n][0] == q[0] == O[(i + 1) % n][0]),
             key=lambda i: O[i][0])
    # the counter's corner K0 (a line arrives at it from the straight side's top) and its lowest node after it
    ki = [i for i, q in enumerate(Cn) if q[2] == "line" and not q[3]]
    if len(ki) != 1:
        return outer, counter, ["nine_join: the counter's corner not found"]
    ki = ki[0]
    cbi = (ki + 3) % m
    top_i = (ki - 1) % m                                        # the straight side's top
    X = Cn[ki][0]
    if Cn[top_i][0] != X:
        return outer, counter, ["nine_join: the counter's side is not upright"]
    B, R, Cb = O[bi][:2], O[ri][:2], Cn[cbi][:2]
    log = []
    # (1) the bowl's outer lower right quarter: from B (level) to M, the point of the figure's right outline at the
    # height of the bowl's left extreme (the bowl's two sides level, as o's), arriving along the outline's tangent there
    # (so the oval, hidden in the hook from the crotch on, becomes the outline at M without a corner or a bulge); one
    # share on both handles, solved for one curvature at B with the lower left quarter
    li = (bi - 3) % n
    left = (O[li][:2], O[(bi - 2) % n][:2], O[(bi - 1) % n][:2], B)
    kB = _k_end(*left, at_end=True)
    y_side = O[li][1]                                          # the bowl's left extreme's height
    up = (R, O[(ri + 1) % n][:2], O[(ri + 2) % n][:2], O[(ri + 3) % n][:2])     # the right side above R
    a_, b_ = 0.0, 1.0
    for _ in range(80):
        mm = (a_ + b_) / 2
        if _bez(up, mm)[1] < y_side:
            a_ = mm
        else:
            b_ = mm
    tm = (a_ + b_) / 2
    M = _bez(up, tm)
    d = [3 * ((1 - tm) ** 2 * (up[1][k] - up[0][k]) + 2 * (1 - tm) * tm * (up[2][k] - up[1][k]) + tm * tm * (up[3][k] - up[2][k])) for k in (0, 1)]
    T = (d[0] / math.hypot(*d), d[1] / math.hypot(*d))                         # up the outline at M

    def oval(s):
        w, h = M[0] - B[0], M[1] - B[1]
        return (B, (B[0] + s * w, B[1]), (M[0] - T[0] * s * h / T[1], M[1] - s * h), M)
    lo_s, hi_s = 0.2, 0.9                                       # curvature at B falls as the share grows
    for _ in range(60):
        ms = (lo_s + hi_s) / 2
        if abs(_k_at(oval(ms), 0)) > abs(kB):
            lo_s = ms
        else:
            hi_s = ms
    s = (lo_s + hi_s) / 2
    Q = oval(s)
    tc = _t_at_x(Q, X)
    piece = _sub(Q, 0, tc)
    C = piece[3]
    log.append(f"bowl quarter to ({M[0]:.1f}, {M[1]:.0f}) share {s:.3f} (curvature at B {1 / abs(kB):.0f}); crotch "
               f"{tuple(O[ci][:2])} > ({C[0]:.1f}, {C[1]:.1f})")
    # (2) the hook's inner edge: C upright on x = X (the counter side's line), its lowest node kept. Its upright handle
    # is long enough that the edge leaves C no rounder than NINE_EDGE_R (so across the bowl's stroke, about 85 units,
    # it stays within 1.5 of the side's line, the side and the edge reading as one line); its level handle at the
    # lowest node is solved for the curvature that node had (one curvature with the ball's side, as before)
    old_tail = (O[ci][:2], O[(ci + 1) % n][:2], O[(ci + 2) % n][:2], O[(ci + 3) % n][:2])
    E = old_tail[3]
    kE = abs(_k_end(*old_tail, at_end=True))
    old_pts = _cubic_pts(old_tail, 300)
    old_pts = old_pts[old_pts[:, 1] < C[1] - 20]

    def tail(L):
        h = math.sqrt((2 / 3) * abs(C[1] - L - E[1]) / kE)
        return ((X, C[1]), (X, C[1] - L), (E[0] + math.copysign(h, old_tail[2][0] - E[0]), E[1]), E)

    def err(L):
        p = _cubic_pts(tail(L), 300)
        return float(np.mean(np.min(np.hypot(old_pts[:, None, 0] - p[None, :, 0], old_pts[:, None, 1] - p[None, :, 1]), axis=1) ** 2))
    L = next((v for v in range(60, int(C[1] - E[1]) - 5) if 1 / max(abs(_k_at(tail(v), 0)), 1e-9) >= NINE_EDGE_R), None)
    if L is None:                       # 0.90 (D): a master's hook (the Bold's) reaches no handle that flat: the flattest
        L = max(range(60, max(61, int(C[1] - E[1]) - 5)), key=lambda v: 1 / max(abs(_k_at(tail(v), 0)), 1e-9))
        log.append(f"hook edge: no handle gives radius {NINE_EDGE_R} at C; the flattest, {L}")
    log.append(f"hook edge handles {math.dist(old_tail[0], old_tail[1]):.0f} / {math.dist(old_tail[2], old_tail[3]):.0f} > "
               f"{L} / {math.dist(tail(L)[2], E):.0f} (rms {math.sqrt(err(L)):.1f} off the 0.89 edge)")
    # (3) the counter's lower right quarter K > Cb: one share, one curvature at Cb, narrowest place = hair
    right = (Cb, Cn[(cbi + 1) % m][:2], Cn[(cbi + 2) % m][:2], Cn[(cbi + 3) % m][:2])
    kC = _k_end(*right, at_end=False)
    side_top = Cn[top_i][1]

    def quarter(yk):
        si = _share_for_k(kC, X - Cb[0], yk - Cb[1])
        return ((X, yk), (X, yk - si * (yk - Cb[1])), (Cb[0] + si * (X - Cb[0]), Cb[1]), Cb), si
    lo_, hi_ = Cb[1] + 10, side_top - 10
    f = lambda yk: _nine_neck(piece, tail(L), quarter(yk)[0], side_top) - hair   # noqa: E731
    if f(lo_) > 0:
        return outer, counter, log + [f"nine_join: the neck {hair} is out of reach ({f(lo_) + hair:.1f} to {f(hi_) + hair:.1f})"]
    if f(hi_) < 0:
        # 0.90 (C5): the 0.80 bowl (its outside kept, owner) holds the neck under the capital hairline 58: the corner
        # goes as high up the side as the construction allows (side_top - 10), the most the outline gives, held and
        # logged (returning the outline unbuilt left the 0.80 corner's 26)
        log.append(f"nine_join: the neck {hair} is out of reach ({f(lo_) + hair:.1f} to {f(hi_) + hair:.1f}); held at the most")
        lo_ = hi_
    for _ in range(60 if lo_ < hi_ else 0):
        mid = (lo_ + hi_) / 2
        if f(mid) < 0:
            lo_ = mid
        else:
            hi_ = mid
    yk = (lo_ + hi_) / 2
    cq, si = quarter(yk)
    log.append(f"counter quarter share {si:.3f}; corner {tuple(Cn[ki][:2])} > the side's foot ({X}, {yk:.1f}), "
               f"neck {_nine_neck(piece, tail(L), cq, side_top):.1f}")
    # write, whole units
    r = lambda p: (round(p[0]), round(p[1]))   # noqa: E731
    for j, p in zip(((bi + 1) % n, (bi + 2) % n, ci), piece[1:]):
        O[j][0], O[j][1] = r(p)
    for j, p in zip(((ci + 1) % n, (ci + 2) % n), tail(L)[1:3]):
        O[j][0], O[j][1] = r(p)
    for j, p in zip((ki, (ki + 1) % m, (ki + 2) % m), cq[:3]):
        Cn[j][0], Cn[j][1] = r(p)
    Cn[ki][3] = True                                            # the quarter runs on into the straight side
    return [tuple(q) for q in O], [tuple(q) for q in Cn], log


# The 8's waist. Four edges cross there: the spine's (stroke A, upper left to lower right) two and the thin stroke's
# (B) two. Each is one curve broken by the other stroke. The 0.47 thinning (clean.eight_spine: each counter's spine side
# EIGHT_SPINE = 11 units into the spine, the outline's corners left) broke the spine's edges by 16 units across the
# crossing (A3), and B's lower right edge by 8.5 (the fitted halves). Tried and withdrawn in this pass (build/r090/C1):
# carrying the thinning to the outline's corners (spine 74 throughout) slid them 36 units into the waist along B and
# pinched the thin stroke through the crossing to about 20; dropping it (EIGHT_SPINE 0, spine about 90) left B's
# pieces 6 to 17 units apart, the drawing before 0.47 already having them so. The rule (`eight_through`):
#   Spine edges: each is its outline piece and its counter piece, each built from its corner to its side (leaving the
#   corner at an angle and handle length of its own, reaching the side upright with the curvature the side's other
#   curve has there: one curvature), each corner sliding along B's piece it lies on (B's curves, and so B's width,
#   kept), solved together (least squares) for A3's two readings through the crossing (offset and kink; the fitted
#   halves' offset and slope) at 0, near the drawn pieces: the two pieces meet half way, so the spine is one width,
#   between its 74 between the counters and 90 at its ends.
#   B's edges: their four corners where the spine's solves put them; both pieces built the same way and solved for
#   the kink and the fitted halves (an S through the crossing: the chord reading's offset is its tilt, A3).
#   Every piece: no inflection or flat place inside it, handles short of where its end tangents meet.
# The counters' straights go (one node fewer each); the corners stay corners.
EIGHT_THROUGH = True
EIGHT_PAD = [False]       # 0.90 (D): set while bold.master_constructions runs eight_through on a master


def _sub_ext(s, t0, t1):
    """The cubic s's piece from t0 to t1, either outside 0..1 too (a cubic carried on is the same polynomial)."""
    def d(t):
        u = 1 - t
        return [3 * (u * u * (s[1][k] - s[0][k]) + 2 * u * t * (s[2][k] - s[1][k]) + t * t * (s[3][k] - s[2][k])) for k in (0, 1)]
    A, B = _bez(s, t0), _bez(s, t1)
    dA, dB = d(t0), d(t1)
    h = (t1 - t0) / 3
    return (A, (A[0] + h * dA[0], A[1] + h * dA[1]), (B[0] - h * dB[0], B[1] - h * dB[1]), B)


def _tan_k(s, t):
    u = 1 - t
    d = [3 * (u * u * (s[1][k] - s[0][k]) + 2 * u * t * (s[2][k] - s[1][k]) + t * t * (s[3][k] - s[2][k])) for k in (0, 1)]
    L = math.hypot(*d)
    return (d[0] / L, d[1] / L), _k_at(s, t)


def _g2_cubic(P0, T0, k0, P3, T3, k3, w0=1.0):
    """The cubic from P0 leaving along T0 with signed curvature k0 to P3 arriving along T3 with signed curvature k3
    (handle lengths solved by least squares; w0 weighs the start's curvature against the end's)."""
    from scipy.optimize import least_squares

    def cub(v):
        a, b = v
        return (P0, (P0[0] + a * T0[0], P0[1] + a * T0[1]), (P3[0] - b * T3[0], P3[1] - b * T3[1]), P3)

    def res(v):
        s = cub(v)
        return [(_k_at(s, 0) - k0) * 1e4 * w0, (_k_at(s, 1) - k3) * 1e4]
    ch = math.dist(P0, P3)
    best = None
    for a0 in (0.2, 0.35, 0.5):
        for b0 in (0.2, 0.35, 0.5):
            r = least_squares(res, [a0 * ch, b0 * ch], bounds=([0.2 * ch, 0.2 * ch], [ch, ch]))
            if best is None or r.cost < best.cost:
                best = r
    return cub(best.x), float(best.cost)


def _a3_pair(s_in, s_out, L=45.0):
    """A3's reading of an edge broken by a stroke (build/r090/A3/tools/special.py `pair`), on two cubics: s_in arrives
    at the first corner (its end), s_out leaves the second (its start). Returns (offset, kink in degrees, the fitted
    halves' offset, their slope difference in degrees)."""
    import numpy as np
    wrap = lambda x: (x + math.pi) % (2 * math.pi) - math.pi   # noqa: E731
    P1, P2 = np.array(s_in[3], float), np.array(s_out[0], float)
    T1, k1 = _tan_k(s_in, 1.0)
    T2, k2 = _tan_k(s_out, 0.0)
    c = P2 - P1
    Lch = float(np.hypot(*c))
    th1, th2, thc = math.atan2(T1[1], T1[0]), math.atan2(T2[1], T2[0]), math.atan2(c[1], c[0])
    e = (wrap(th1 - thc) + wrap(th2 - thc)) / 2
    kink = wrap(th2 - th1) - (k1 + k2) / 2 * Lch
    pa, pb = _cubic_pts(s_in, 600)[::-1], _cubic_pts(s_out, 600)
    arc = lambda p: np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])   # noqa: E731
    A, B = pa[arc(pa) <= L], pb[arc(pb) <= L]
    ux = c / Lch
    uy = np.array([-ux[1], ux[0]])
    fr = lambda q: np.c_[(q - P1) @ ux, (q - P1) @ uy]   # noqa: E731
    qa, qb = fr(A), fr(B)
    fa, fb = np.polyfit(qa[:, 0], qa[:, 1], 2), np.polyfit(qb[:, 0], qb[:, 1], 2)
    xm = Lch / 2
    q_off = float(np.polyval(fb, xm) - np.polyval(fa, xm))
    q_ang = math.degrees(math.atan(np.polyval(np.polyder(fb), xm)) - math.atan(np.polyval(np.polyder(fa), xm)))
    return Lch * math.sin(e), math.degrees(kink), q_off, q_ang


def _through_piece(anchor_in, corner, E, T3, k3, a0):
    """The outline's piece from `corner` to the side E (arriving along T3 at signed curvature k3, one curvature with the
    side's other curve): its leaving direction and first handle solved so the edge reads as one curve through the
    crossing by both of A3's readings (offset, kink; the fitted halves' offset and slope), against `anchor_in`, the
    counter's piece walked to its corner."""
    from scipy.optimize import minimize

    def build(v):
        th, a = v
        T0 = (math.cos(th), math.sin(th))
        P1 = (corner[0] + a * T0[0], corner[1] + a * T0[1])
        # the far handle: one curvature at E (upright E: (2/3) |P1.x - E.x| / b^2 = |k3|)
        b = math.sqrt((2 / 3) * abs(P1[0] - E[0]) / abs(k3))
        return (corner, P1, (E[0] - b * T3[0], E[1] - b * T3[1]), E)

    def f(v):
        s = build(v)
        if v[1] < 8:
            return 1e6
        ks = [_k_at(s, t) for t in [i / 30 for i in range(31)]]
        if any(x * y < 0 for x, y in zip(ks, ks[1:])):
            return 1e5
        o, k, qo, qa = _a3_pair(anchor_in, s)
        return o * o + k * k + qo * qo + qa * qa
    best = None
    for dth in (-0.1, 0.0, 0.1):
        for fa in (0.6, 1.0, 1.4):
            r = minimize(f, [a0[0] + dth, a0[1] * fa], method="Nelder-Mead", options=dict(xatol=1e-5, fatol=1e-6, maxiter=3000))
            if best is None or r.fun < best.fun:
                best = r
    return build(best.x), best.fun


def eight_through(font, name="eight"):
    """The 8's waist edges each one curve (above). Returns a log line."""
    import numpy as np
    from scipy.optimize import least_squares
    if name not in font or len(font[name].contours) != 3:
        return f"{name}: contours not read"
    g = font[name]
    cs = [[list(q) for q in P] for P in _pts(g)]
    areas = [abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) for P in cs]
    oi = int(np.argmax(areas))
    ui, li = sorted([i for i in range(3) if i != oi], key=lambda i: -max(q[1] for q in cs[i]))
    O, U, Lw = cs[oi], cs[ui], cs[li]
    corner = lambda P: [i for i, q in enumerate(P) if q[2] and not q[3]]   # noqa: E731
    oc = sorted(corner(O), key=lambda i: O[i][0])
    if len(oc) != 2 or len(corner(U)) != 1 or len(corner(Lw)) != 1:
        return f"{name}: waist corners not read"
    Lc, Rc, Tc, Bc = oc[0], oc[1], corner(U)[0], corner(Lw)[0]

    def upright(P, j):
        n = len(P)
        return P[j][2] and P[(j - 1) % n][2] is None and P[(j + 1) % n][2] is None and P[(j - 1) % n][0] == P[j][0] == P[(j + 1) % n][0]

    def walk(P, i, step):
        """Indices stepping round the contour from i (excluded) to the first upright extreme (included)."""
        n, out, j = len(P), [], i
        while True:
            j = (j + step) % n
            out.append(j)
            if upright(P, j):
                return out

    def piece(P, c, idx):
        pts = [P[c][:2]] + [P[j][:2] for j in idx]
        if len(pts) == 5:                                     # a straight, then a curve: as one sampled run
            return tuple(tuple(map(float, q)) for q in pts)
        return tuple(tuple(map(float, q)) for q in pts)

    def samples(pc):
        if len(pc) == 5:
            return np.vstack([np.linspace(pc[0], pc[1], 40), _cubic_pts(pc[1:], 160)])
        return _cubic_pts(pc, 160)

    def far_k(P, ex, step):
        """Signed curvature at upright extreme ex of its other curve, walking on by step (the same travel)."""
        n = len(P)
        return _k_at([P[(ex + step * m) % n][:2] for m in range(4)], 0.0)
    pieces = {}
    for key, P, c, step in (("A1o", O, Lc, -1), ("A2o", O, Rc, -1), ("A1c", Lw, Bc, 1), ("A2c", U, Tc, 1),
                            ("B1o", O, Lc, 1), ("B2o", O, Rc, 1), ("B1c", U, Tc, -1), ("B2c", Lw, Bc, -1)):
        idx = walk(P, c, step)
        pc = piece(P, c, idx)
        E = pc[-1]
        T3 = (0.0, 1.0 if P[idx[-2]][1] < E[1] else -1.0)
        pieces[key] = dict(drawn=pc, P=P, c=c, idx=idx, step=step, E=E, T3=T3, k3=far_k(P, idx[-1], step),
                           samp=samples(pc), cur=pc if len(pc) == 4 else None)
    for k in ("B1c", "B2c", "A1o", "A2o", "B1o", "B2o"):
        if len(pieces[k]["drawn"]) != 4:
            return f"{name}: {k} is not one curve; unchanged"

    def built(X, th, a, key):
        d = pieces[key]
        E, T3, k3 = d["E"], d["T3"], d["k3"]
        P1 = (X[0] + a * math.cos(th), X[1] + a * math.sin(th))
        bb = math.sqrt((2 / 3) * abs(P1[0] - E[0]) / abs(k3))
        return (tuple(X), P1, (E[0] - bb * T3[0], E[1] - bb * T3[1]), E)

    def penalties(s, key):
        d = pieces[key]
        out = []
        ks = [_k_at(s, t) for t in [i / 48 for i in range(49)]]
        kmax = max(abs(x) for x in ks)
        out.append(200.0 * sum(1 for x, y in zip(ks, ks[1:]) if x * y < 0 and max(abs(x), abs(y)) > 0.02 * kmax))
        ak = [abs(x) for x in ks]
        wave = max((min(max(ak[:i + 1]), max(ak[i:])) - ak[i]) / kmax for i in range(len(ak)))
        out.append(400.0 * max(0.0, wave - 0.06))
        p = _cubic_pts(s, 120)
        out.append(0.05 * float(np.sqrt(np.mean(np.min(np.hypot(d["samp"][:, None, 0] - p[None, :, 0], d["samp"][:, None, 1] - p[None, :, 1]), axis=1) ** 2))))
        d1, d2 = (s[1][0] - s[0][0], s[1][1] - s[0][1]), (s[2][0] - s[3][0], s[2][1] - s[3][1])
        den = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(den) > 1e-9:
            tt = ((s[3][0] - s[0][0]) * d2[1] - (s[3][1] - s[0][1]) * d2[0]) / den
            uu = ((s[3][0] - s[0][0]) * d1[1] - (s[3][1] - s[0][1]) * d1[0]) / den
            if tt > 0 and uu > 0:
                out.append(50.0 * (max(0.0, 1.0 - 0.98 * tt) + max(0.0, 1.0 - 0.98 * uu)))
            elif EIGHT_PAD[0]:
                out.append(0.0)
        elif EIGHT_PAD[0]:                                     # 0.90 (D): in a master the residual keeps one length
            out.append(0.0)                                    # (least_squares refuses a residual that changes size)
        xs = [q[0] for q in d["drawn"]]
        ys = [q[1] for q in d["drawn"]]
        for h in (s[1], s[2]):                                 # handles within the drawn piece's box (30 units round)
            out.append(10.0 * (max(0.0, min(xs) - 30 - h[0]) + max(0.0, h[0] - max(xs) - 30) + max(0.0, min(ys) - 30 - h[1]) + max(0.0, h[1] - max(ys) - 30)))
        return out

    def start(pc):
        return [math.atan2(pc[1][1] - pc[0][1], pc[1][0] - pc[0][0]), math.dist(pc[0], pc[1])]
    log = []

    def solve2(op, cp, slide_o=None, slide_c=None, s_curve=False):
        """One edge: its outline piece and its counter piece, each built from its corner to its side (one curvature
        there), each corner sliding along the crossing stroke's piece (its curve carried on) or staying put, solved
        together for A3's readings through the crossing, near the drawn pieces."""
        def cur(k):
            d = pieces[k]
            return d["cur"] if d["cur"] is not None else (d["drawn"][0], d["drawn"][1], d["drawn"][3], d["drawn"][4])
        Ro, Rc = (pieces[slide_o]["cur"] if slide_o else None), (pieces[slide_c]["cur"] if slide_c else None)
        Xo0, Xc0 = cur(op)[0], cur(cp)[0]
        before = _a3_pair(tuple(reversed(cur(op))), cur(cp))

        def unpack(v):
            Xo = _bez(Ro, v[0]) if Ro else Xo0
            Xc = _bez(Rc, v[1]) if Rc else Xc0
            return built(Xo, v[2], v[3], op), built(Xc, v[4], v[5], cp)

        def resid(v):
            So, Sc = unpack(v)
            out = list(_a3_pair(tuple(reversed(So)), Sc))
            if s_curve:                                       # an S through the crossing: the chord reading's offset is
                out = out[1:]                                 # its tilt, not a jog (A3); the fitted halves read the jog
            out.append(0.05 * math.dist(So[0], Xo0) + 0.05 * math.dist(Sc[0], Xc0))
            return out + penalties(So, op) + penalties(Sc, cp)
        v0 = [0.0, 0.0] + start(cur(op)) + start(cur(cp))
        lo = [-0.4 if Ro else -1e-9, -0.4 if Rc else -1e-9, -10, 5, -10, 5]
        hi = [0.4 if Ro else 1e-9, 0.4 if Rc else 1e-9, 10, 400, 10, 400]
        sol = None
        for d0 in ((-0.06, 0.0, 0.06) if Ro else (0.0,)):
            for d1 in ((-0.06, 0.0, 0.06) if Rc else (0.0,)):
                r_ = least_squares(resid, [d0, d1] + v0[2:], bounds=(lo, hi), x_scale=[0.02, 0.02, 0.05, 5, 0.05, 5])
                if sol is None or r_.cost < sol.cost:
                    sol = r_
        So, Sc = unpack(sol.x)
        pieces[op]["cur"], pieces[cp]["cur"] = So, Sc
        if Ro:
            pieces[slide_o]["cur"] = _sub_ext(Ro, sol.x[0], 1.0)
        if Rc:
            pieces[slide_c]["cur"] = _sub_ext(Rc, sol.x[1], 1.0)
        after = _a3_pair(tuple(reversed(So)), Sc)
        log.append(f"{op[:2]}: offset, kink, halves {tuple(round(x, 1) for x in before)} > {tuple(round(x, 1) for x in after)}; "
                   f"corners {tuple(round(x) for x in Xo0)} > {tuple(round(x) for x in So[0])}, "
                   f"{tuple(round(x) for x in Xc0)} > {tuple(round(x) for x in Sc[0])}")
    # the spine's edges: both corners slide along B's pieces (B keeps its curves and so its width)
    solve2("A1o", "A1c", "B1o", "B2c")
    solve2("A2o", "A2c", "B2o", "B1c")
    # B's edges: both corners where the spine's solves put them, both pieces solved
    solve2("B1o", "B1c", s_curve=True)
    solve2("B2o", "B2c", s_curve=True)
    # the counter corner pieces the B solves moved as anchors keep their new corner; the spine solves read again
    for an, so in (("A1o", "A1c"), ("A2o", "A2c")):
        o_ = _a3_pair(tuple(reversed(pieces[an]["cur"])), pieces[so]["cur"])
        log.append(f"{an[:2]} again: {tuple(round(x, 1) for x in o_)}")
    # write, whole units; each piece in its contour order from its corner (step), the counters' straights dropped
    r = lambda p: [round(float(p[0])), round(float(p[1]))]   # noqa: E731
    for key, d in pieces.items():
        s, P, c, idx = d["cur"], d["P"], d["c"], d["idx"]
        P[c][:2] = r(s[0])
        if len(idx) == 4:                                      # a straight then a curve > one cubic
            P[idx[1]][:2] = r(s[1]); P[idx[2]][:2] = r(s[2])
            P[idx[0]] = None
        else:
            P[idx[0]][:2] = r(s[1]); P[idx[1]][:2] = r(s[2])
    from ufoLib2.objects import Contour, Point
    for ci, P in enumerate(cs):
        c_ = Contour()
        c_.points = [Point(q[0], q[1], q[2], smooth=q[3]) for q in P if q is not None]
        g.contours[ci] = c_
    return "; ".join(log)


# The 5. Its bowl met the upright at 85 degrees, nearly level (radius 1285 at the crotch), and the upright ended in a
# knob: from the outer edge's foot the outline turned 180 degrees in 60 units (two radii of 12.7, 42 to 48 under the
# foot, then an inflection into the counter's top), the same in every master (A3). The rule (`five_join`):
#   Branch. The bowl's outer top leaves the upright's inner edge at a point on it (never a flat cut) as every Area
#   branch does: leaving 40 degrees off the upright (parts.LEAVE's angle, measured from the upright's own lean), its
#   handle there parts.BRANCH[1] (0.33) of the run to the bowl's top or the largest share under it with no flat place,
#   its handle at the top solved for one curvature there (parts.BOWL_EXTREME_ONE, as the bowls' branch);
#   the crotch's height solved for the figures' branch neck, parts.NECK_BRANCH x CAP_STEM / STEM (32 x 86 / 78 = 35.3:
#   capitals and figures take the lowercase's ratios on their own stem), read at the true narrowest place (the least
#   distance from the outer curve's first TRUE_T to the counter's top, parts.true_neck).
#   Heel. The upright's outer edge runs on, straight, to where it meets the counter's top: one corner, rounded as
#   every cut corner is (normalize.soften_ends: derive.SOFT 7, handles 0.55). The counter's top is one cubic from the
#   heel to its level top (kept): it leaves the heel at the branch's angle (its two edges start parallel), one share on
#   both handles of the corner its tangents make, solved for one curvature at the top. The heel's height keeps the foot where it was (its lowest ink on the
#   knob's lowest, 294). The knob's three curves and its inflection go: three nodes fewer.
FIVE_JOIN = True


# 0.92 (H-B, the owner: "the 5 looks a bit thin on the left side"): the 5's upright, from under the flag to the crotch,
# is the figures' hairline across itself (ladder CAP_HAIR) in every master. It read 37 / 32 / 47 at 400 / 300 / 800
# (0.64 of the hairline, the thinnest stroke of the set but the 3's waist); every reference makes it at least its
# hairline (Crimson Pro 1.1, Crimson Text 1.0, Libertinus 1.37 of it; build/r092/G2/findings.txt A3). The inner edge
# moves level (the outer edge, the flag and the heel stay), so the bowl's crotch and heel are solved afresh by
# five_join, which runs after it (the Regular, and each master at its own CAP_HAIR in bold.master_constructions).
def five_upright(font, name="five"):
    """The 5's upright CAP_HAIR across (above). Returns a log line."""
    import ladder as LD
    if name not in font:
        return f"{name}: none"
    g = font[name]
    P = [list(q) for q in _pts(g)[0]]
    n = len(P)
    lines = [(i, (i + 1) % n) for i in range(n) if P[i][2] and P[(i + 1) % n][2] == "line"
             and abs(P[(i + 1) % n][1] - P[i][1]) > 150 and abs(P[(i + 1) % n][0] - P[i][0]) > 10]
    if len(lines) != 2:
        return f"{name}: {len(lines)} slanted edges; unchanged"
    outer = min(lines, key=lambda e: P[e[0]][0] + P[e[1]][0])
    inner = max(lines, key=lambda e: P[e[0]][0] + P[e[1]][0])
    (ax, ay), (bx, by) = sorted((P[outer[0]][:2], P[outer[1]][:2]), key=lambda q: q[1])
    ux = (bx - ax) / (by - ay)                                              # the outer edge's lean, x per unit up
    lo_, hi_ = sorted((P[inner[0]][:2], P[inner[1]][:2]), key=lambda q: q[1])
    ym = (lo_[1] + hi_[1]) / 2
    xi = lo_[0] + (hi_[0] - lo_[0]) * (ym - lo_[1]) / (hi_[1] - lo_[1])
    across = (xi - (ax + ux * (ym - ay))) / math.hypot(1, ux)
    dx = round((LD.CAP_HAIR - across) * math.hypot(1, ux))
    if dx == 0:
        return f"{name}: upright {across:.1f} across (CAP_HAIR {LD.CAP_HAIR:.1f}); unchanged"
    for i in inner:
        g.contours[0].points[i].x += dx
    return f"{name}: upright {across:.1f} > {across + dx / math.hypot(1, ux):.1f} across (CAP_HAIR {LD.CAP_HAIR:.1f}), inner edge {dx:+d}"


# 0.92 (H-B, the owner: "some of the characters look thicker/darker than other characters"): the 6's and 9's spine (the
# 9's right side at its outer extreme, the 6's left: the 9 turned) and the 8's spine (the least distance between its two
# counters) hold one share of the capital stem in every master, the Regular's as drawn (9: the least distance from the
# outer extreme's node to the counter, 96 / 86 = 1.12, 1.13 by rays; 8: 81 / 86 = 0.94). The engine left both near constant
# in units, so they thinned as the weight rose: 9 1.70 / 1.13 / 0.53, 8 1.44 / 0.95 / 0.57 of the stem at 300 / 400 /
# 800, where Crimson Pro holds 1.10 / 1.08 / 1.02 and 0.92 / 0.94 / 0.92 (G2 A1, A2). The forms are held: the 9's
# counter side (and the tail's inner edge, the same straight) and its outer extreme (with its two upright handles) move
# level, half each, so the counter and the advance share the change; the 8's two counter corners move apart along
# the line between the counters' nearest points, and eight_through solves the waist edges from them.
def _contour_samples(P):
    import numpy as np
    on = [i for i, q in enumerate(P) if q[2]]
    out = []
    for a, b in zip(on, on[1:] + [on[0] + len(P)]):
        seg = [P[k % len(P)][:2] for k in range(a, b + 1)]
        out.append(_cubic_pts(seg, 80) if len(seg) == 4 else np.linspace(seg[0], seg[-1], 20))
    return np.vstack(out)


def nine_spine_read(P0, P1):
    """The 9's spine in units: the least distance from the outer contour's right extreme (its node) to the counter."""
    import numpy as np
    ext = max((q for q in P0 if q[2]), key=lambda q: q[0])
    C = _contour_samples(P1)
    return float(np.min(np.hypot(C[:, 0] - ext[0], C[:, 1] - ext[1])))


# 0.92 (H-B2): the spine is met through the counter alone (NINE_OUTER 0; H-B split it half to the outer side, and the
# Bold 9 and 6 widened 638 > 683): the 9's advance and its outer shape are the engine's.
NINE_OUTER = 0.0


def nine_spine(P0, P1, target, outer=None):
    """P0 the 9's outer contour, P1 its counter ([x, y, type, smooth] lists): every point on the counter's straight side
    (its line node's x, and the tail's inner edge on that line) moves level, and the outer right extreme (node and its
    two upright handles) takes `outer` of the move (NINE_OUTER), until the spine reads `target` (to 0.75 unit, at most
    4 rounds). Returns (P0, P1, line)."""
    outer_share = NINE_OUTER if outer is None else outer
    P0 = [list(q) for q in P0]
    P1 = [list(q) for q in P1]
    xs = next(q[0] for q in P1 if q[2] == "line")
    xo = max(q[0] for q in P0)
    side = [(P, i) for P in (P0, P1) for i, q in enumerate(P) if q[0] == xs]
    outer = [i for i, q in enumerate(P0) if q[0] == xo]
    now0 = now = nine_spine_read(P0, P1)
    for _ in range(4):
        if abs(now - target) < 0.75:
            break
        d_out = round((target - now) * outer_share)
        d_in = d_out - round(target - now)
        for P, i in side:
            P[i][0] += d_in
        for i in outer:
            P0[i][0] += d_out
        now = nine_spine_read(P0, P1)
    return P0, P1, f"spine {now0:.1f} > {now:.1f} (target {target:.1f})"


def eight_spine_read(g):
    """The 8's spine: the least distance between its two counters, and the nearest points ((x, y) upper, lower)."""
    import numpy as np
    cs = _pts(g)
    areas = [abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) for P in cs]
    oi = int(np.argmax(areas))
    ui, li = sorted([i for i in range(len(cs)) if i != oi], key=lambda i: -max(q[1] for q in cs[i]))

    def samples(P):
        on = [i for i, q in enumerate(P) if q[2]]
        out = []
        for a, b in zip(on, on[1:] + [on[0] + len(P)]):
            seg = [P[k % len(P)][:2] for k in range(a, b + 1)]
            out.append(_cubic_pts(seg, 80) if len(seg) == 4 else np.linspace(seg[0], seg[-1], 20))
        return np.vstack(out)
    U, Lw = samples(cs[ui]), samples(cs[li])
    d = np.hypot(U[:, None, 0] - Lw[None, :, 0], U[:, None, 1] - Lw[None, :, 1])
    i, j = np.unravel_index(int(np.argmin(d)), d.shape)
    return float(d[i, j]), tuple(U[i]), tuple(Lw[j]), ui, li


def eight_cross(g):
    """The 8's crossing strokes at their thinnest: the least distance from a counter's corner to the outer contour."""
    import numpy as np
    cs = _pts(g)
    areas = [abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) for P in cs]
    oi = int(np.argmax(areas))
    O = cs[oi]
    on = [i for i, q in enumerate(O) if q[2]]
    pts = []
    for a, b in zip(on, on[1:] + [on[0] + len(O)]):
        seg = [O[k % len(O)][:2] for k in range(a, b + 1)]
        pts.append(_cubic_pts(seg, 80) if len(seg) == 4 else np.linspace(seg[0], seg[-1], 20))
    S = np.vstack(pts)
    best = None
    for ci, P in enumerate(cs):
        if ci == oi:
            continue
        for q in P:
            if q[2] and not q[3]:
                d = float(np.min(np.hypot(S[:, 0] - q[0], S[:, 1] - q[1])))
                best = d if best is None else min(best, d)
    return best


def eight_spine(font, target, name="eight"):
    """The 8's two counter corners (and their handles) apart along the nearest points' line by what the spine lacks of
    `target`, half each; eight_through is then run by the caller. Returns a log line."""
    g = font[name]
    now, pu, pl, ui, li = eight_spine_read(g)
    L = math.dist(pu, pl)
    nx, ny = (pu[0] - pl[0]) / L, (pu[1] - pl[1]) / L
    half = (target - now) / 2
    for ci, s in ((ui, 1), (li, -1)):
        pts = g.contours[ci].points
        m = len(pts)
        for k, p in enumerate(pts):
            if p.type and not p.smooth:                         # the counter's one corner and its two handles
                for j in (k - 1, k, (k + 1) % m):
                    pts[j].x = round(pts[j].x + s * half * nx)
                    pts[j].y = round(pts[j].y + s * half * ny)
    return f"spine {now:.1f} (target {target:.1f}), corners {half:+.1f} each"


# 0.92 (H-B2): a figure's gray, ink over advance, against the median of the ten figures' (the measure the owner's
# "some look darker" is read on: build/r092/HB/meas/b-table.txt, within 1 % of the rendered gray).
FIG_NAMES = ("zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine")


def figure_grays(font):
    """{figure: % off the figures' median gray (ink area / advance)}."""
    import statistics
    from fontTools.pens.areaPen import AreaPen
    g = {}
    for n in FIG_NAMES:
        if n in font and font[n].width:
            pen = AreaPen(font)
            font[n].draw(pen)
            g[n] = abs(pen.value) / font[n].width
    med = statistics.median(g.values())
    return {n: (x / med - 1) * 100 for n, x in g.items()}


# 0.92 (H-B, H-B2): the 2's diagonal is set by gray, not by the references' share. H-B gave it CAP_HAIR (58, 0.67 of the
# capital stem, the references' median 0.64): the 2 then read 13 % (300) and 8 % (400) under the figures' median gray
# where the references' 2 is +1 to +3 (their bowls and bases carry more ink). Now: the Regular's is the ladder's
# THICK_DIAG (74: -2 %), never under the figure hairline + TWO_FLOOR; a master's is the engine's carrying of it; in
# each, raised where the 2 would still read more than TWO_GRAY under the median or lighter than the lighter of 3 and 5
# (the Light: -3.6 %), lowered (not under the floor) where it reads more than TWO_GRAY over it (two_by_gray). The
# stroke's lower edge (from the bowl's right extreme down to the base) moves towards the upper or away: its foot level
# along the base's top and its first handle upright, solved so the stroke is `across` at its middle and the taper
# along it is the drawing's. The extreme and its tangent stay; the second handle (upright) is shortened only where the
# first handle's line would meet that tangent less than TWO_MEET under it (no handle past the handles' meeting point:
# pathlint).
TWO_STEP = "THICK_DIAG"                  # the ladder step (ladder.py; bold.master_ladder in a master)
TWO_FLOOR = 4                            # never under the figure hairline (CAP_HAIR) + this
TWO_GRAY = 3.0                           # % under the figures' median gray the 2 may read at most (inside the 4 % band)
TWO_MOST = 1.25                          # the raise stops at this share of the capital stem
TWO_READ = (0.30, 0.42)                  # where the diagonal is read across: shares of the cap height
TWO_MEET = 4                             # the handle lines meet at least this far below the second handle


def two_read(P):
    """The 2's diagonal across at TWO_READ's heights: the upper edge's point there to the lower edge (least distance).
    P the 2's contour; the lower edge is the curve from the base's top corner (the first node) up to the bowl's right
    extreme, the upper the curve from the bowl's inner extreme down to the base's left end."""
    import numpy as np
    on = [i for i, q in enumerate(P) if q[2]]
    a = 0
    b = next(i for i in on if i > a and P[i - 1][2] is None)            # the lower edge's end (the right extreme)
    lower = _cubic_pts([P[k][:2] for k in range(a, b + 1)], 400) if b - a == 3 else None
    up_end = min((i for i in on if i > b + 3 and P[i][1] < 120 and P[i][0] < 120), default=None)   # the base's left end
    if lower is None or up_end is None:
        return None
    s_up = [P[k][:2] for k in range(up_end - 3, up_end + 1)]
    upper = _cubic_pts(s_up, 400)
    out = []
    for f in TWO_READ:
        y = f * 712
        k = int(np.argmin(np.abs(upper[:, 1] - y)))
        out.append(float(np.min(np.hypot(lower[:, 0] - upper[k, 0], lower[:, 1] - upper[k, 1]))))
    return out


def two_diagonal(font, across, name="two"):
    """The 2's diagonal `across` at its middle (above). Returns a log line."""
    import numpy as np
    from scipy.optimize import least_squares
    if name not in font:
        return f"{name}: none"
    g = font[name]
    P = [list(q) for q in _pts(g)[0]]
    if not (P[0][2] == "line" and P[1][2] is None and P[2][2] is None and P[3][2] == "curve" and P[-1][2] == "line"
            and P[-1][0] == P[0][0] and P[0][1] - 3 <= P[-1][1] <= P[0][1]):
        return f"{name}: the diagonal's foot not read; unchanged"
    r0 = two_read(P)
    if r0 is None:
        return f"{name}: the diagonal not read; unchanged"
    want = [across + (x - r0[-1]) for x in r0]                       # the drawing's taper, its middle at `across`
    corner = [len(P) - 1]                                            # the base's top corner under the foot

    def moved(v):
        Q = [list(q) for q in P]
        Q[0][0] = P[0][0] + v[0]
        for i in corner:
            Q[i][0] = P[i][0] + v[0]
        Q[1][1] = P[1][1] + v[1]
        Q[2][1] = max(P[2][1], math.ceil(meet_y(Q) + TWO_MEET))         # the second handle shortened only
        return Q

    def meet_y(Q):
        """Where the first handle's line meets the extreme's upright tangent."""
        (x0, y0), (x1, y1), x3 = Q[0][:2], Q[1][:2], Q[3][0]
        return y0 + (x3 - x0) * (y1 - y0) / (x1 - x0)

    def res(v):
        return [x - w for x, w in zip(two_read(moved(v)), want)]
    # the foot goes the way the stroke does (right to thicken it, left to thin it): never the other way, which drew a
    # long thin wedge along the base (the Light at 0.92 H-B2's first trial: foot -20, handle -45); thickened, the
    # handle is not lowered either (lowered, the edge leaves the foot flatter and the stroke thins there: the Light
    # small 2's foot 24 at 300 where the Regular's is 42)
    grow = across > r0[-1]
    sol = least_squares(res, [0.5 if grow else -0.5, 0.0], diff_step=0.05,
                        bounds=([0, 0], [np.inf, np.inf]) if grow else ([-np.inf, -np.inf], [0, np.inf]))
    v = [round(x) for x in sol.x]
    Q = moved(v)
    for p, q in zip(g.contours[0].points, Q):
        p.x, p.y = q[0], q[1]
    r1 = two_read(Q)
    return (f"{name}: diagonal {' / '.join(f'{x:.1f}' for x in r0)} > {' / '.join(f'{x:.1f}' for x in r1)} "
            f"(target {across:.1f} at {TWO_READ[-1]}); foot {v[0]:+d}, handle {v[1]:+d}, "
            f"second handle {Q[2][1] - P[2][1]:+d} ({Q[2][1] - meet_y(Q):.0f} above the handles' meeting)")


def two_by_gray(font, across, most, least, name="two"):
    """The 2's diagonal `across` (two_diagonal), raised towards `most` (bisected, 8 rounds) while the 2 reads more than
    TWO_GRAY under the figures' median gray or lighter than the lighter of 3 and 5, or lowered towards `least` while it
    reads more than TWO_GRAY over it. Returns a log line."""
    from ufoLib2.objects import Point
    if name not in font:
        return f"{name}: none"
    P0 = [[(p.x, p.y, p.type, p.smooth) for p in c_.points] for c_ in font[name].contours]

    def put(a):
        for c_, P in zip(font[name].contours, P0):
            c_.points = [Point(x, y, t, smooth=sm) for x, y, t, sm in P]
        line = two_diagonal(font, a, name)
        g = figure_grays(font)
        return line, g[name], max(-TWO_GRAY, min(g.get("three", 0), g.get("five", 0)))
    line, gr, aim = put(across)
    if gr > TWO_GRAY:                                   # over the band: lowered towards the floor
        lo, hi = least, across
        for _ in range(8):
            mid = (lo + hi) / 2
            if put(mid)[1] > TWO_GRAY:
                hi = mid
            else:
                lo = mid
        line, gr, aim = put(lo)
        return f"{line}; gray {gr:+.1f} % (at most {TWO_GRAY:+.1f}): lowered from {across:.1f} to {lo:.1f}"
    if gr >= aim:
        return f"{line}; gray {gr:+.1f} % (aim {aim:+.1f})"
    lo, hi = across, most
    if put(hi)[1] < aim:
        line, gr, aim = put(hi)
        return f"{line}; gray {gr:+.1f} % (aim {aim:+.1f}): raised to the most, {most:.1f}"
    for _ in range(8):
        mid = (lo + hi) / 2
        if put(mid)[1] >= aim:
            hi = mid
        else:
            lo = mid
    line, gr, aim = put(hi)
    return f"{line}; gray {gr:+.1f} % (aim {aim:+.1f}): raised from {across:.1f} to {hi:.1f}"

def five_join(font, name="five"):
    import numpy as np
    import derive as D
    import ladder as LD
    import parts as PARTS
    if name not in font:
        return f"{name}: none"
    g = font[name]
    P = [list(q) for q in _pts(g)[0]]
    n = len(P)
    lines = [(i, (i + 1) % n) for i in range(n) if P[i][2] and P[(i + 1) % n][2] == "line"
             and abs(P[(i + 1) % n][1] - P[i][1]) > 150 and abs(P[(i + 1) % n][0] - P[i][0]) > 10]
    if len(lines) != 2:
        return f"{name}: {len(lines)} slanted edges; unchanged"
    outer = min(lines, key=lambda e: P[e[0]][0] + P[e[1]][0])
    inner = max(lines, key=lambda e: P[e[0]][0] + P[e[1]][0])
    # outer edge: top end (flag) > foot end (going down); inner edge: crotch > top end (going up)
    o_top, o_foot = (outer[0], outer[1]) if P[outer[0]][1] > P[outer[1]][1] else (outer[1], outer[0])
    i_cr, i_top = (inner[0], inner[1]) if P[inner[0]][1] < P[inner[1]][1] else (inner[1], inner[0])
    if (o_foot - o_top) % n != 1 or (i_top - i_cr) % n != 1:
        return f"{name}: the upright's edges run the other way; unchanged"
    ux = (P[o_top][0] - P[o_foot][0]) / (P[o_top][1] - P[o_foot][1])        # x per unit of height (the lean)
    xo = lambda y: P[o_foot][0] + ux * (y - P[o_foot][1])                   # noqa: E731
    xi = lambda y: P[i_cr][0] + ux * (y - P[i_cr][1])                       # noqa: E731
    up = (ux / math.hypot(ux, 1), 1 / math.hypot(ux, 1))                    # up the upright
    # the counter's top: the first level extreme after the foot
    j = o_foot
    on_after = []
    while True:
        j = (j + 1) % n
        if P[j][2]:
            on_after.append(j)
            if P[(j - 1) % n][1] == P[j][1] == P[(j + 1) % n][1] and P[(j - 1) % n][2] is None and P[j][1] > P[o_foot][1] + 30:
                break
    tc = on_after[-1]
    knob = on_after[:-1]                                                    # the knob's nodes (and the inflection)
    Tc = P[tc][:2]
    right = (Tc, P[(tc + 1) % n][:2], P[(tc + 2) % n][:2], P[(tc + 3) % n][:2])
    kT = abs(_k_end(*right, at_end=False))
    drawn = [P[o_foot][:2]] + [P[(o_foot + m) % n][:2] for m in range(1, (tc - o_foot) % n + 1)]
    seg_pts = []
    for a in range(0, len(drawn) - 1, 3):
        seg_pts.append(_cubic_pts(drawn[a:a + 4], 120))
    infl = knob[-1]                                                         # the drawn counter top from the inflection
    top_drawn = _cubic_pts((P[infl][:2], P[(infl + 1) % n][:2], P[(infl + 2) % n][:2], Tc), 200)
    foot_y = min(q[1] for q in drawn)

    def counter_top(Hy, phi, b):
        H = (xo(Hy), Hy)
        P1 = (H[0] + b * math.cos(phi), H[1] + b * math.sin(phi))
        a = math.sqrt((2 / 3) * abs(P1[1] - Tc[1]) / kT)
        return (H, P1, (Tc[0] - a, Tc[1]), Tc)

    def soft(H, prev_dir_point, cub):
        """The heel's corner rounded as soften_ends rounds a corner: SOFT along each side, handles 0.55 in."""
        r = D.SOFT
        da = (prev_dir_point[0] - H[0], prev_dir_point[1] - H[1])
        la = math.hypot(*da)
        A = (H[0] + da[0] / la * r, H[1] + da[1] / la * r)
        db = (cub[1][0] - H[0], cub[1][1] - H[1])
        lb = math.hypot(*db)
        Bp = (H[0] + db[0] / lb * r, H[1] + db[1] / lb * r)
        return [A, (A[0] + (H[0] - A[0]) * 0.55, A[1] + (H[1] - A[1]) * 0.55),
                (Bp[0] + (H[0] - Bp[0]) * 0.55, Bp[1] + (H[1] - Bp[1]) * 0.55), Bp]

    lv0 = math.atan2(PARTS.LEAVE[0], PARTS.LEAVE[1])
    up0 = (ux / math.hypot(ux, 1), 1 / math.hypot(ux, 1))
    phi = math.atan2(-up0[0] * math.sin(lv0) + up0[1] * math.cos(lv0), up0[0] * math.cos(lv0) + up0[1] * math.sin(lv0))

    def fit(Hy):
        """The counter's top leaves the heel as the bowl's outer edge leaves the crotch (the branch's 40 degrees off the
        upright: the stroke's two edges start parallel) and reaches its level top: one share on both handles of the
        corner its two tangents make, solved for one curvature at the top with its far side."""
        H = (xo(Hy), Hy)
        t = (Tc[1] - H[1]) / math.sin(phi)
        M = (H[0] + t * math.cos(phi), Tc[1])
        s = _share_for_k(kT, Tc[0] - M[0], Tc[1] - H[1])
        s_ = (H, (H[0] + s * (M[0] - H[0]), H[1] + s * (M[1] - H[1])), (Tc[0] + s * (M[0] - Tc[0]), Tc[1]), Tc)
        p = _cubic_pts(s_, 300)
        d = np.min(np.hypot(top_drawn[:, None, 0] - p[None, :, 0], top_drawn[:, None, 1] - p[None, :, 1]), axis=1)
        return s_, float(np.sqrt(np.mean(d ** 2)))
    # the heel's height: its rounded corner's lowest ink on the foot's old lowest
    lo_, hi_ = foot_y - 30, foot_y + 10
    for _ in range(30):
        Hy = (lo_ + hi_) / 2
        ct, rms = fit(Hy)
        sp = soft(ct[0], P[o_top][:2], ct)
        low = min(float(np.min(_cubic_pts(sp, 40)[:, 1])), float(np.min(_cubic_pts((sp[3],) + ct[1:], 200)[:, 1])))
        if low < foot_y:
            lo_ = Hy
        else:
            hi_ = Hy
    Hy = (lo_ + hi_) / 2
    ct, rms = fit(Hy)
    sp = soft(ct[0], P[o_top][:2], ct)
    ct_s = (sp[3],) + tuple(ct[1:])
    # the branch: crotch on the inner edge, solved for the figures' branch neck
    To = None
    k = i_cr
    seg_in = []
    while True:                                                             # walking back from the crotch to the bowl's top
        k = (k - 1) % n
        if P[k][2]:
            To = k
            break
    Tob = P[To][:2]
    neck_t = PARTS.NECK_BRANCH * LD.CAP_STEM / LD.STEM
    lv = math.radians(math.degrees(math.atan2(PARTS.LEAVE[0], PARTS.LEAVE[1])))   # 39.6 degrees off the upright
    leave = (up[0] * math.cos(lv) + up[1] * math.sin(lv), -up[0] * math.sin(lv) + up[1] * math.cos(lv))

    other = (Tob, P[(To - 1) % n][:2], P[(To - 2) % n][:2], P[(To - 3) % n][:2])
    kTo = abs(_k_end(*other, at_end=False))

    def branch(yc):
        Cr = (xi(yc), yc)
        run = Tob[0] - Cr[0]
        # the crotch handle: BRANCH[1]'s 0.33 of the run, or the largest share under it that leaves no flat place in the
        # curve (curvecheck's WAVE; the 5's bowl top is lower and longer than b's, 0.33 left one); the handle at the top
        # solved for one curvature there (parts.BOWL_EXTREME_ONE)
        for sh in np.arange(PARTS.BRANCH[1], 0.099, -0.01):
            h1 = sh * run / leave[0]
            P1 = (Cr[0] + h1 * leave[0], Cr[1] + h1 * leave[1])
            a = math.sqrt((2 / 3) * abs(Tob[1] - P1[1]) / kTo)
            s = (Cr, P1, (Tob[0] - a, Tob[1]), Tob)
            ks = [abs(_k_at(s, t)) for t in np.linspace(0, 1, 80)]
            if max((min(max(ks[:i + 1]), max(ks[i:])) - ks[i]) / max(ks) for i in range(len(ks))) < 0.08:
                break
        return s

    def neck(yc):
        s = branch(yc)
        o = _cubic_pts(s, 300)
        o = o[: int(300 * PARTS.TRUE_T) + 1]
        c = np.vstack([_cubic_pts(ct_s, 400), _cubic_pts(sp, 40)])
        return float(np.min(np.hypot(o[:, None, 0] - c[None, :, 0], o[:, None, 1] - c[None, :, 1])))
    a_, b_ = Hy + 20, Tob[1] - 10
    if not (neck(a_) < neck_t < neck(b_)):
        return f"{name}: the branch neck {neck_t:.1f} out of reach ({neck(a_):.1f} to {neck(b_):.1f}); unchanged"
    for _ in range(60):
        m = (a_ + b_) / 2
        if neck(m) < neck_t:
            a_ = m
        else:
            b_ = m
    yc = (a_ + b_) / 2
    br = branch(yc)
    # write: [.. o_top, A(line), h, h, Bp(curve), h, h, Tc ..] and [.., To, h, h, Cr(curve), (line) i_top ..]
    r = lambda p: (round(float(p[0])), round(float(p[1])))   # noqa: E731
    Q = []
    i = 0
    old_cr = tuple(P[i_cr][:2])
    while i < n:
        q = P[i]
        if i == o_foot:
            Q.append([*r(sp[0]), "line", False])
            Q.append([*r(sp[1]), None, False])
            Q.append([*r(sp[2]), None, False])
            Q.append([*r(sp[3]), "curve", False])
            Q.append([*r(ct_s[1]), None, False])
            Q.append([*r(ct_s[2]), None, False])
            i = tc
            continue
        if i == (i_cr - 2) % n:
            Q.append([*r(br[2]), None, False])
            Q.append([*r(br[1]), None, False])
            Q.append([*r(br[0]), "curve", False])
            i += 3
            continue
        Q.append(list(q))
        i += 1
    from ufoLib2.objects import Contour, Point
    c_ = Contour()
    c_.points = [Point(x, y, t, smooth=sm) for x, y, t, sm in Q]
    g.contours[0] = c_
    lean = math.degrees(math.atan2(*leave))
    return (f"{name}: heel ({xo(Hy):.1f}, {Hy:.1f}) one corner rounded at {D.SOFT} (knob's {len(knob)} nodes > 1, counter top rms "
            f"{rms:.1f} off the drawn); crotch {old_cr} > ({br[0][0]:.1f}, {br[0][1]:.1f}), neck {neck(yc):.1f} "
            f"(target {neck_t:.1f}), leaving {lean:.1f} degrees from level; points {n} > {len(Q)}")
