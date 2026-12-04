"""Area Serif 0.90 (C2, Regular): strokes that run through a join, built as one construction each.

The owner (round 0.90): "make sure things like curves that continue through certain points will have their ends met,
so it looks like the curve is consistent through an intersecting stroke" and "all bezier curves are smooth curves and
mathematically correct, efficient, and dont place more points than necessary".

Rules here run on the finished Regular letters (normalize.py, after the last evenings and before spacing, so the
accented and derived glyphs follow). Every node is found by what it is (a straight edge's direction and side, a
serif's level face), never by its number; a glyph whose parts are not found is left as it is and logged.

- `K_k`: K's and k's arm and leg are two straight strokes. Each stroke's two edges are parallel lines at the
  ladder's step (K: arm the capital hairline 58, leg the capital thick diagonal 86 as hair.diagonals sets it; k: arm
  the thin diagonal 48, leg the thick diagonal 74). An edge interrupted by the other stroke is one line on both
  sides of it (K's arm's lower edge across the leg's root). The crotch is where the two edges' lines meet, a corner.
  The curves that leave a moved straight (a serif's bracket) are rebuilt from the new line to the serif's level face:
  one cubic whose handles lie on the line and on the face, at the old bracket's reach and tension (k's arm bracket,
  two curves until 0.90, becomes one).
- `f_bar`: f's crossbar is one bar through the stem: its top edge one level line on both sides (the left end's top
  leaned 16 units down until 0.90), its left end's corners the right end's, mirrored.
- `waists`: B's and 3's bowls as two D's laid over each other (each bowl's outer edge one cubic running on through the
  waist into the other bowl's counter edge; see WAIST_DEV).
- `bars`: ð's bar the thin diagonal, each edge one line through the ascender.
- `flags`: ɖ's flag curve takes d's tension.
- `spots`: the curvecheck faults the ladder left on w v m 8, solved by handle lengths (see SPOTS).
Where each runs: normalize.py (search 'throughs'). The build's record: build/r090/C2/report.txt.
"""
import math

import ladder as LD


# ------------------------------------------------------------------ small geometry
def _pts(c):
    return [[p.x, p.y, p.type, p.smooth] for p in c.points]


def _put(c, P):
    from ufoLib2.objects import Point
    c.points[:] = [Point(round(q[0]), round(q[1]), q[2], q[3]) for q in P]


def _unit(v):
    d = math.hypot(*v)
    return (v[0] / d, v[1] / d)


def _lines(P):
    """Every straight segment of a contour as (i, j): j's type is line and i the on-curve node before it."""
    n = len(P)
    out = []
    for j in range(n):
        if P[j][2] == "line":
            i = (j - 1) % n
            if P[i][2]:
                out.append((i, j))
    return out


def _meet(p, u, q, v):
    """The point where the line through p along u meets the line through q along v."""
    d = u[0] * v[1] - u[1] * v[0]
    t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / d
    return (p[0] + t * u[0], p[1] + t * u[1])


def _fold(a):
    """A direction's angle folded into (-90, 90]."""
    a = math.degrees(a)
    while a <= -90:
        a += 180
    while a > 90:
        a -= 180
    return a


def _ang(P, i, j):
    return _fold(math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0]))


def _cub(p0, p1, p2, p3, t):
    s = 1 - t
    return (s ** 3 * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t ** 3 * p3[0],
            s ** 3 * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t ** 3 * p3[1])


def _samples(P, i, j, n=24):
    """Points along the outline from on-curve node i to on-curve node j (forward, curves and lines)."""
    N = len(P)
    out = [tuple(P[i][:2])]
    k = i
    while k != j:
        a = k
        b = (k + 1) % N
        if P[b][2]:
            out += [(P[a][0] + (P[b][0] - P[a][0]) * t / n, P[a][1] + (P[b][1] - P[a][1]) * t / n) for t in range(1, n + 1)]
            k = b
        else:
            c1, c2, e = P[b], P[(k + 2) % N], P[(k + 3) % N]
            out += [_cub(P[a], c1, c2, e, t / n) for t in range(1, n + 1)]
            k = (k + 3) % N
    return out


def _dist_to_curve(pts, curve, m=200):
    cs = [_cub(*curve, t / m) for t in range(m + 1)]
    return max(min(math.dist(p, q) for q in cs) for p in pts)


def bracket(line_p, u, Q, Qt, reach, old_pts=None, shares=None):
    """A bracket leaving a straight along u (through line_p) and arriving at Q along the face direction Qt (pointing
    from Q back towards the meeting point). The start sits `reach` before the meeting point M on the line; the handles
    lie on the line and on the face. Shares: given, or fitted to the old bracket's points (least largest distance).
    Returns (C, h1, h2, M, (sP, sQ), fit)."""
    M = _meet(line_p, u, Q, Qt)
    C = (M[0] - reach * u[0], M[1] - reach * u[1])
    if shares is None:
        best = None
        for a in range(20, 101, 2):
            for b in range(20, 101, 2):
                sP, sQ = a / 100, b / 100
                h1 = (C[0] + sP * (M[0] - C[0]), C[1] + sP * (M[1] - C[1]))
                h2 = (Q[0] + sQ * (M[0] - Q[0]), Q[1] + sQ * (M[1] - Q[1]))
                d = _dist_to_curve(old_pts[::3], (C, h1, h2, Q), 60)
                if best is None or d < best[0]:
                    best = (d, sP, sQ)
        fit, sP, sQ = best
    else:
        (sP, sQ), fit = shares, None
    h1 = (C[0] + sP * (M[0] - C[0]), C[1] + sP * (M[1] - C[1]))
    h2 = (Q[0] + sQ * (M[0] - Q[0]), Q[1] + sQ * (M[1] - Q[1]))
    return C, h1, h2, M, (sP, sQ), fit


# ------------------------------------------------------------------ K and k
K_STEPS = {"K": (LD.CAP_HAIR, None), "k": (LD.THIN_DIAG, LD.THICK_DIAG)}   # arm, leg (None: the leg as it is)
ARM = (25, 65)       # the arm's straights lean 25 to 65 degrees up to the right
LEG = (-65, -30)     # the leg's lean down to the right


def _face_after(P, j):
    """From on-curve node j (a straight's end), the curve that leaves it, followed to the first level node with a level
    handle (a serif's face). Returns (index of the face node, the face direction from the node back towards the
    curve, the on-curve indices passed)."""
    N = len(P)
    k = j
    passed = [j]
    for _ in range(4):
        b = (k + 1) % N
        if P[b][2]:
            return None
        e = (k + 3) % N
        c2 = P[(k + 2) % N]
        if abs(c2[1] - P[e][1]) < 0.5 and abs(c2[0] - P[e][0]) > 0.5:
            return e, _unit((c2[0] - P[e][0], 0.0)), passed
        passed.append(e)
        k = e
    return None


def _face_before(P, j):
    """As _face_after, walking backwards from j (the curve that arrives at j)."""
    N = len(P)
    R = P[::-1]
    r = _face_after(R, N - 1 - j)
    if r is None:
        return None
    e, d, passed = r
    return N - 1 - e, d, [N - 1 - q for q in passed]


def _rebuild_bracket(P, end, other, new_p, u, forward):
    """The straight (other > end) moves onto the line through new_p along u; `end` is the straight's node where its
    bracket leaves (forward: the bracket follows end in contour order). The bracket's curve(s) up to the serif's face
    become one cubic at the old reach, its shares fitted to the old curve. Returns (new P, log) or None."""
    face = _face_after(P, end) if forward else _face_before(P, end)
    if face is None:
        return None
    q, qt, passed = face
    Q = tuple(P[q][:2])
    old_u = _unit((P[end][0] - P[other][0], P[end][1] - P[other][1]))
    M0 = _meet(P[end][:2], old_u, Q, qt)
    reach = math.dist(P[end][:2], M0)
    if forward:
        old = _samples(P, end, q)
    else:
        old = _samples(P, q, end)[::-1]
    if u[0] * old_u[0] + u[1] * old_u[1] < 0:
        u = (-u[0], -u[1])
    shares = None
    if len(passed) == 1:                 # one curve: its own tension kept (each handle's share of the way to M)
        N_ = len(P)
        h1o = P[(end + 1) % N_] if forward else P[(end - 1) % N_]
        h2o = P[(q - 1) % N_] if forward else P[(q + 1) % N_]
        shares = (min(0.97, math.dist(h1o[:2], P[end][:2]) / reach), min(0.97, math.dist(h2o[:2], Q) / math.dist(M0, Q)))
        #          (inside the triangle: a share over 1 would put the handle past the meeting point)
    C, h1, h2, M, sh, fit = bracket(new_p, u, Q, qt, reach, old_pts=old, shares=shares)
    if fit is None:
        fit = _dist_to_curve(old[::3], (C, h1, h2, Q), 60)
    N = len(P)
    if forward:            # end, [c1, c2, mid, ...], q  ->  end, h1, h2, q
        span = list(range(end + 1, q)) if q > end else list(range(end + 1, N)) + list(range(0, q))
        newP = [list(x) for x in P]
        newP[end][:2] = C
        keep = set(range(N)) - set(span)
        out = []
        for i in range(N):
            if i in keep:
                out.append(newP[i])
            if i == end:
                out += [[h1[0], h1[1], None, False], [h2[0], h2[1], None, False]]
    else:                  # q, [c1, c2, mid, ...], end  ->  q, h2, h1, end
        span = list(range(q + 1, end)) if end > q else list(range(q + 1, N)) + list(range(0, end))
        newP = [list(x) for x in P]
        newP[end][:2] = C
        keep = set(range(N)) - set(span)
        out = []
        for i in range(N):
            if i in keep:
                out.append(newP[i])
            if i == q:
                out += [[h2[0], h2[1], None, False], [h1[0], h1[1], None, False]]
    return out, f"bracket reach {reach:.0f}, shares {sh[0]:.2f}/{sh[1]:.2f}, fit {fit:.1f}, {len(passed) - 1} node(s) dropped"


def _off(P, i, n_, c):
    return n_[0] * P[i][0] + n_[1] * P[i][1] - c


def K_k(font, names=("K", "k")):
    """K's and k's arm and leg as two straight strokes at the ladder's steps (see the module's notes)."""
    log = []
    for name in names:
        if name not in font or len(font[name].contours) != 1:
            log.append(f"{name}: not one contour, left")
            continue
        c = font[name].contours[0]
        P = _pts(c)
        L = _lines(P)
        arm = [(i, j) for i, j in L if ARM[0] < _ang(P, i, j) < ARM[1] and math.dist(P[i][:2], P[j][:2]) > 15]
        leg = [(i, j) for i, j in L if LEG[0] < _ang(P, i, j) < LEG[1] and math.dist(P[i][:2], P[j][:2]) > 15]
        if len(arm) < 2 or len(leg) < 2:
            log.append(f"{name}: arm {len(arm)} / leg {len(leg)} straights, left")
            continue
        w_arm, w_leg = K_STEPS[name]
        # the arm: its upper edge (the longest straight on its upper-left side) stays, the lower edge is the parallel
        lng = max(arm, key=lambda e: math.dist(P[e[0]][:2], P[e[1]][:2]))
        u = _unit((P[lng[1]][0] - P[lng[0]][0], P[lng[1]][1] - P[lng[0]][1]))
        if u[0] < 0:
            u = (-u[0], -u[1])
        n_ = (-u[1], u[0])                                   # up and to the left
        top = max(arm, key=lambda e: n_[0] * (P[e[0]][0] + P[e[1]][0]) + n_[1] * (P[e[0]][1] + P[e[1]][1]))
        u = _unit((P[top[1]][0] - P[top[0]][0], P[top[1]][1] - P[top[0]][1]))
        if u[0] < 0:
            u = (-u[0], -u[1])
        n_ = (-u[1], u[0])
        c_top = n_[0] * P[top[0]][0] + n_[1] * P[top[0]][1]
        lows = [e for e in arm if e != top and _off(P, e[0], n_, c_top) < -20]
        if not lows:
            log.append(f"{name}: no lower arm edge, left")
            continue
        before = [round(-_off(P, q, n_, c_top), 1) for e in lows for q in e]
        c_low = c_top - w_arm
        # the leg: its edges, left (lower-left side) and right
        v = _unit((P[leg[0][1]][0] - P[leg[0][0]][0], P[leg[0][1]][1] - P[leg[0][0]][1]))
        if v[1] > 0:
            v = (-v[0], -v[1])                               # down to the right
        m_ = (-v[1], v[0])                                   # normal: up and to the right
        side = lambda e: m_[0] * (P[e[0]][0] + P[e[1]][0]) / 2 + m_[1] * (P[e[0]][1] + P[e[1]][1]) / 2
        cs = sorted({round(side(e)) for e in leg})
        lefts = [e for e in leg if side(e) < (cs[0] + cs[-1]) / 2]
        rights = [e for e in leg if side(e) >= (cs[0] + cs[-1]) / 2]
        if not lefts or not rights:
            log.append(f"{name}: leg edges not found, left")
            continue
        right = max(rights, key=lambda e: math.dist(P[e[0]][:2], P[e[1]][:2]))
        msg = []
        new = [list(q) for q in P]
        drop = set()
        if w_leg is not None:
            # the left edge one line from its top (on the stem) to its foot (on the baseline): the nodes between go
            ends = sorted({q for e in lefts for q in e}, key=lambda q: -P[q][1])
            a, b = ends[0], ends[-1]
            vl = _unit((P[b][0] - P[a][0], P[b][1] - P[a][1]))
            mid = [q for q in ends[1:-1]]
            drop |= set(mid)
            ml = (vl[1], -vl[0])
            if ml[0] < 0:
                ml = (-ml[0], -ml[1])
            c_l = ml[0] * P[a][0] + ml[1] * P[a][1]
            was = [round(ml[0] * P[q][0] + ml[1] * P[q][1] - c_l, 1) for q in right]
            c_r = c_l + w_leg
            leg_r = ((ml[0] * c_r, ml[1] * c_r), vl)          # a point on the new right line, its direction
            msg.append(f"leg left one line ({len(mid)} node(s) dropped), right edge {was} > {w_leg}")
        else:
            vr = _unit((P[right[1]][0] - P[right[0]][0], P[right[1]][1] - P[right[0]][1]))
            leg_r = (tuple(P[right[0]][:2]), vr)
            vl_e = lefts[0]
            vl = _unit((P[vl_e[1]][0] - P[vl_e[0]][0], P[vl_e[1]][1] - P[vl_e[0]][1]))
            leg_l = (tuple(P[vl_e[0]][:2]), vl)
        low_p = (n_[0] * c_low, n_[1] * c_low)
        # the crotch: the arm's lower line meets the leg's right line
        lowq = {q for e in lows for q in e}
        crotch = min(lowq, key=lambda q: min(math.dist(P[q][:2], P[r][:2]) for r in right))
        x = _meet(low_p, u, *leg_r)
        new[crotch][:2] = x
        # the arm's lower edge's other nodes: on the stem (an upright: its x kept), on the leg's left edge (K), and the
        # node its bracket leaves (the arm's top end)
        for q in lowq - {crotch}:
            prev, nxt = P[q - 1], P[(q + 1) % len(P)]
            if any(e[0] == q or e[1] == q for e in lefts) and w_leg is None:     # K: on the leg's left edge
                new[q][:2] = _meet(low_p, u, *leg_l)
            elif (prev[2] == "line" and abs(prev[0] - P[q][0]) < 0.5) or (nxt[2] == "line" and abs(nxt[0] - P[q][0]) < 0.5) \
                    or abs(P[q - 1][0] - P[q][0]) < 0.5:
                new[q][:2] = _meet(low_p, u, (P[q][0], P[q][1]), (0.0, 1.0))   # on the stem
        # the leg's right edge's lower node (its bracket's start) onto the new right line
        rq = [q for q in right if q != crotch]
        # bracket of the arm's lower edge: the lower straight whose far end is not on the stem nor the crotch
        arm_end = max(lowq, key=lambda q: P[q][1])
        P2 = [list(q) for q in new]
        r = _rebuild_bracket(P2, arm_end, crotch, low_p, u, forward=(P[(arm_end + 1) % len(P)][2] is None))
        if r is None:
            log.append(f"{name}: arm bracket not found, left")
            continue
        P2, m1 = r
        msg.append(f"arm lower edge {before} > {w_arm}; arm {m1}")
        # indices moved: find the leg's right bracket node again by position
        if w_leg is not None:
            rlo = [q for q in rq][0]
            target = tuple(P[rlo][:2])
            idx = min(range(len(P2)), key=lambda i: math.dist(P2[i][:2], target) if P2[i][2] else 1e9)
            cro = min(range(len(P2)), key=lambda i: math.dist(P2[i][:2], x) if P2[i][2] else 1e9)
            r2 = _rebuild_bracket(P2, idx, cro, leg_r[0], leg_r[1], forward=(P2[(idx + 1) % len(P2)][2] is None))
            if r2 is None:
                log.append(f"{name}: leg bracket not found, left")
                continue
            P2, m2 = r2
            msg.append(f"leg {m2}")
            for q in sorted(drop, reverse=True):         # the left edge's middle nodes, by position
                tq = tuple(P[q][:2])
                i_ = min(range(len(P2)), key=lambda i: math.dist(P2[i][:2], tq) if P2[i][2] else 1e9)
                del P2[i_]
        _put(c, P2)
        log.append(f"{name}: " + "; ".join(msg))
    return log


# ------------------------------------------------------------------ f's bar
def f_bar(font):
    """f's crossbar's top one level line through the stem: the left end's top corner set as the right end's mirrored
    (the right end's corner nodes read from the finished outline)."""
    if "f" not in font:
        return "f: none"
    c = font["f"].contours[0]
    P = _pts(c)
    N = len(P)
    # the bar's level top edges: lines at one y, the longest to the right of the stem, its partner left of it
    tops = [(i, j) for i, j in _lines(P) if P[i][1] == P[j][1] and 480 < P[i][1] < 560]
    if not tops:
        return "f: no bar top"
    yb = max(P[i][1] for i, _ in tops)
    right = max((e for e in tops if P[e[0]][1] == yb), key=lambda e: max(P[e[0]][0], P[e[1]][0]))
    xr = max(P[right[0]][0], P[right[1]][0])
    # the right end's corner: from the top edge's right node, the curve down to the end's upright face
    ri = right[0] if P[right[0]][0] == xr else right[1]
    # walk backwards (the right end's top corner arrives at ri from the face): find the corner curve next to ri
    nb = [((ri - 1) % N, (ri - 2) % N, (ri - 3) % N), ((ri + 1) % N, (ri + 2) % N, (ri + 3) % N)]
    corner = None
    for a, b, e in nb:
        if P[a][2] is None and P[b][2] is None and P[e][2] and abs(P[e][1] - yb) < 12 and abs(P[e][0] - xr) < 12:
            corner = (P[a], P[b], P[e])
    if corner is None:
        return "f: right end's corner not found"
    dx = [q[0] - xr for q in corner]
    dy = [q[1] - yb for q in corner]
    # the left end: the top edge left of the stem (a straight from the stem's left edge running left), leaning
    xs = min(P[i][0] for i, j in tops)
    lefts = [(i, j) for i, j in _lines(P) if min(P[i][0], P[j][0]) < xs - 40 and max(P[i][1], P[j][1]) == yb
             and P[i][1] != P[j][1]]
    if not lefts:
        return f"f: bar's left top already level ({yb})"
    i, j = lefts[0]
    end = i if P[i][0] < P[j][0] else j            # the left end's corner node on the top edge
    xl = P[end][0]
    seq = ((end + 1) % N, (end + 2) % N, (end + 3) % N) if P[(end + 1) % N][2] is None else \
        ((end - 1) % N, (end - 2) % N, (end - 3) % N)
    was = P[end][1]
    P[end][1] = yb
    for k, q in enumerate(seq):                      # the mirrored corner: handles then the face's node
        P[q][0] = xl - dx[k] + (xr - xr)
        P[q][1] = yb + dy[k]
    # the left corner's last node is on the end's upright face: keep the face's x (the mirror gives it)
    _put(c, P)
    return f"f: bar's left top {was} > {yb} (one line with the right's), its corner the right end's mirrored"


def regular(font):
    return K_k(font) + [f_bar(font)]


# ------------------------------------------------------------------ curvature spots left by the ladder
# 0.90 (C2): after C5's ladder moved the thin strokes, four letters kept curvecheck faults that their evenings
# (figs.even_glyph, handle lengths at one target for the whole letter) could not clear: w's and v's right serif
# brackets into the thicker thin diagonal (a curve leaving the straight too tight, a jump at the bracket's extreme),
# v's left bracket's handle 4.6 degrees off its straight, the 8's counter top, m's arches. The rule, on the nodes the
# check names (found by the check, never by number): a smooth line-to-curve node's handle turns onto its straight;
# then the handles of the curves at the named nodes take lengths only (directions kept, each inside its triangle), solved
# for curvecheck's limits with the least change of shape. Kept only where the letter's fault count falls, no fault of
# a new kind appears and no curve moves more than SPOT_DEV units.
SPOT_DEV = 3.0
SPOTS = ("w", "v", "m", "eight")


def _faults(name, cs):
    import curvecheck as K
    return K.report(name, cs, (-1000, 2000))[0]


def _where(b):
    return b.split(":")[0].split(" ", 1)[1]


def _kind(b):
    for k in ("x across", "leaves the straight", "off one line", "flat place", "inflection"):
        if k in b:
            return k
    return b


def _g1_turn(P, i):
    """A line-to-curve smooth node: its handle turned onto the straight's line, the whole-unit end nearest it."""
    n = len(P)
    a, b = P[(i - 1) % n], P[(i + 1) % n]
    if P[i][2] == "line" and b[2] is None:
        L, h, j = P[(i - 1) % n], b, (i + 1) % n
    elif P[(i + 1) % n][2] == "line" and a[2] is None:
        L, h, j = P[(i + 1) % n], a, (i - 1) % n
    else:
        return False
    d = _unit((P[i][0] - L[0], P[i][1] - L[1]))
    r = math.dist(P[i][:2], h[:2])
    best = None
    for rr in (r - 1, r, r + 1, r + 2):
        x, y = P[i][0] + rr * d[0], P[i][1] + rr * d[1]
        for cx in (math.floor(x), math.ceil(x)):
            for cy in (math.floor(y), math.ceil(y)):
                e = _unit((cx - P[i][0], cy - P[i][1]))
                off = math.degrees(math.acos(max(-1, min(1, e[0] * d[0] + e[1] * d[1]))))
                if best is None or off < best[0]:
                    best = (off, cx, cy)
    P[j][0], P[j][1] = best[1], best[2]
    return True


def _curve_at(P, i):
    """Indices (p0, c1, c2, p3) of the curves either side of on-curve node i."""
    n = len(P)
    out = []
    if P[(i - 1) % n][2] is None:
        out.append(((i - 3) % n, (i - 2) % n, (i - 1) % n, i))
    if P[(i + 1) % n][2] is None:
        out.append((i, (i + 1) % n, (i + 2) % n, (i + 3) % n))
    return out


def _bez_pts(P, cv, m=40):
    a, b, c, d = (P[k][:2] for k in cv)
    return [_cub(a, b, c, d, t / m) for t in range(m + 1)]


def spot(font, name):
    """See SPOTS: each named node alone, then the nodes left that share a curve, together."""
    g = font[name]
    cs = [[[p.x, p.y, p.type, p.smooth] for p in c.points] for c in g.contours]
    tup = lambda: [[tuple(q) for q in P] for P in cs]
    b0 = _faults(name, tup())
    if not b0:
        return f"{name}: no faults"
    k0 = {(_where(b), _kind(b)) for b in b0}
    done = []
    j0 = _parts_bad(font, name, cs)
    for together in (False, True):
        for ci, P in enumerate(cs):
            names_here = []
            for b in b0:
                w = _where(b)
                if not w.startswith("node "):
                    continue
                i = int(w.split()[1])
                if i >= len(P) or (P[i][0], P[i][1]) != tuple(int(v) for v in b.split("(")[1].split(")")[0].split(", ")):
                    continue
                names_here.append((i, _kind(b)))
            if not names_here:
                continue
            if not together:
                for i, kind in names_here:
                    if kind == "off one line" and _g1_turn(P, i):
                        b1 = _faults(name, tup())
                        done.append(f"c{ci} node {i}: handle onto its straight, faults {len(b0)}>{len(b1)}")
                        b0, k0 = b1, {(_where(b), _kind(b)) for b in b1}
                groups = [[(i, k)] for i, k in names_here if k != "off one line"]
            else:
                groups = []                               # nodes that share a curve are solved together
                for i, k in names_here:
                    mine = set(_curve_at(P, i))
                    hit = [gr for gr in groups if any(set(_curve_at(P, j)) & mine for j, _k in gr)]
                    for gr in hit:
                        groups.remove(gr)
                    groups.append(sum(hit, []) + [(i, k)])
                n_ = len(P)                               # with the smooth nodes at their curves' far ends
                for gr in groups:
                    for i, _k in list(gr):
                        for cv in _curve_at(P, i):
                            j = cv[3] if cv[0] == i else cv[0]
                            if P[j][3] and P[(j - 1) % n_][2] is None and P[(j + 1) % n_][2] is None \
                                    and all(j != q for q, _x in gr):
                                gr.append((j, "x across"))
            for grp in groups:
                keep_ = [list(q) for q in P]
                r_ = _solve(name, cs, ci, P, grp, b0, k0)
                if P != keep_ and _parts_bad(font, name, cs) > j0:   # a branch's leave or neck broken: refused
                    P[:] = keep_
                    done.append(r_[0].split(":")[0] + ": refused (parts.check: a branch's join)")
                    continue
                done.append(r_[0])
                b0, k0 = r_[1], r_[2]
    for c, P in zip(g.contours, cs):
        for p, q in zip(c.points, P):
            p.x, p.y = round(q[0]), round(q[1])
    return f"{name}: " + "; ".join(done)


def _parts_bad(font, name, cs):
    """parts.check's errors on this glyph with the points cs written in (the glyph put back after)."""
    import parts as PARTS
    if name not in PARTS.EXPECT:
        return 0
    g = font[name]
    was = [[(p.x, p.y) for p in c.points] for c in g.contours]
    for c, P in zip(g.contours, cs):
        for p, q in zip(c.points, P):
            p.x, p.y = round(q[0]), round(q[1])
    try:
        return len([b for b in PARTS.check(font)[1] if b.startswith(name + " ") or b.startswith(name + ":")])
    finally:
        for c, W in zip(g.contours, was):
            for p, (x, y) in zip(c.points, W):
                p.x, p.y = x, y


def _solve(name, cs, ci, P, names_here, b0, k0):
    import numpy as np
    from scipy.optimize import minimize
    import curvecheck as K
    if True:
        orig = [list(q) for q in P]
        cvs = sorted({cv for i, _k in names_here for cv in _curve_at(P, i)})
        hs = []                                       # (handle index, its node index)
        for p0, c1, c2, p3 in cvs:
            hs += [(c1, p0), (c2, p3)]
        hs = sorted({(h, o) for h, o in hs if P[o][3]})   # a corner's handle (a crotch's, a join's) stays
        base = {h: (P[h][0] - P[o][0], P[h][1] - P[o][1]) for h, o in hs}
        old = {cv: _bez_pts(orig, cv) for cv in cvs}

        n_ = len(P)
        slides = [i for i, k in names_here if k == "x across" and P[(i - 1) % n_][2] is None and P[(i + 1) % n_][2] is None]
        tdir = {i: _unit((orig[(i + 1) % n_][0] - orig[(i - 1) % n_][0], orig[(i + 1) % n_][1] - orig[(i - 1) % n_][1]))
                for i in slides}
        for i, k in names_here:                       # a curve leaving a straight: its node slides along the straight
            if k == "leaves the straight":
                L_ = P[(i - 1) % n_] if P[i][2] == "line" else P[(i + 1) % n_] if P[(i + 1) % n_][2] == "line" else None
                if L_ is not None and abs(P[i][0] - L_[0]) > 0.5 and abs(P[i][1] - L_[1]) > 0.5:   # not a stem or a bar
                    slides.append(i)
                    tdir[i] = _unit((P[i][0] - L_[0], P[i][1] - L_[1]))
        home = {i: (orig[i][0], orig[i][1]) for i in slides}

        def apply(x):
            for k_, i in enumerate(slides):           # a node at a jump slides along its own tangent (an extreme stays one)
                s_ = x[len(hs) + k_]
                P[i][0], P[i][1] = home[i][0] + s_ * tdir[i][0], home[i][1] + s_ * tdir[i][1]
            for (h, o), s in zip(hs, x):
                P[h][0] = P[o][0] + s * base[h][0]
                P[h][1] = P[o][1] + s * base[h][1]

        def dev():
            m = 0.0
            for cv in cvs:
                new = _bez_pts(P, cv)
                m = max(m, max(min(math.dist(p, q) for q in new) for p in old[cv][::4]))
            return m

        def tri_bad():
            bad = 0.0
            for p0, c1, c2, p3 in cvs:
                try:
                    M = _meet(P[p0][:2], _unit((P[c1][0] - P[p0][0], P[c1][1] - P[p0][1])),
                              P[p3][:2], _unit((P[c2][0] - P[p3][0], P[c2][1] - P[p3][1])))
                except ZeroDivisionError:
                    continue
                for h, o in ((c1, p0), (c2, p3)):
                    r, R = math.dist(P[h][:2], P[o][:2]), math.dist(M, P[o][:2])
                    if (M[0] - P[o][0]) * (P[h][0] - P[o][0]) + (M[1] - P[o][1]) * (P[h][1] - P[o][1]) > 0:
                        bad += max(0.0, r - R) ** 2
            return bad

        idx = {i for i, _k in names_here}

        def cost(x):
            apply(x)
            Q = [tuple(q) for q in P]
            c = 0.0
            for i, xy, g1, ka, kb, ratio, flip, kinds in K.nodes(Q, (-1000, 2000)):
                if kinds == "CC" and ratio is not None and not flip and (i in idx or any(i in cv for cv in cvs)):
                    c += 50 * max(0.0, ratio - 1.12) ** 2
            for i, xy, e in K.eases(Q, (-1000, 2000)):
                if i in idx or any(i in cv for cv in cvs):
                    c += 50 * max(0.0, e - 0.40) ** 2
            for i0, i3, L_, waves, infl, flat in K.curves(Q, (-1000, 2000)):
                if any(i0 == cv[0] and i3 == cv[3] for cv in cvs):
                    c += 5.0 * (waves + infl)
            c += 0.02 * dev() ** 2 + 0.05 * tri_bad() + 0.01 * sum((s - 1) ** 2 for s in x[:len(hs)])
            c += 0.002 * sum(s ** 2 for s in x[len(hs):])
            return c

        x0 = np.concatenate([np.ones(len(hs)), np.zeros(len(slides))])
        r = minimize(cost, x0, method="Nelder-Mead", options=dict(maxiter=3000, xatol=1e-3, fatol=1e-6))
        apply(r.x)
        for i in slides:
            P[i][0], P[i][1] = round(P[i][0]), round(P[i][1])
        for h, o in hs:                               # whole units, the direction kept as nearly as they allow
            x, y = P[h][0], P[h][1]
            d0 = _unit(base[h])
            best = None
            for cx in (math.floor(x), math.ceil(x)):
                for cy in (math.floor(y), math.ceil(y)):
                    if (cx, cy) == (P[o][0], P[o][1]):
                        continue
                    e = _unit((cx - P[o][0], cy - P[o][1]))
                    off = 1 - (e[0] * d0[0] + e[1] * d0[1])
                    if best is None or off < best[0] - 1e-12:
                        best = (off, cx, cy)
            P[h][0], P[h][1] = best[1], best[2]
        d = dev()
        b1 = _faults(name, [[tuple(q) for q in Q] for Q in cs])
        k1 = {(_where(b), _kind(b)) for b in b1}
        if len(b1) < len(b0) and k1 <= k0 and d <= SPOT_DEV and tri_bad() == 0:
            return f"c{ci} node {sorted(idx)}: faults {len(b0)}>{len(b1)}, moved {d:.1f}", b1, k1
        P[:] = orig
        return f"c{ci} node {sorted(idx)}: refused (faults {len(b0)}>{len(b1)}, new {sorted(k1 - k0)}, moved {d:.1f})", b0, k0


def spots(font, names=SPOTS):
    return [spot(font, n) for n in names if n in font]


# ------------------------------------------------------------------ through-curves at a waist
def sub(cv, t0, t1):
    """The control points of the same cubic over [t0, t1] (t outside 0..1 extends it, exactly)."""
    import numpy as np
    p = np.array(cv, float)
    # power basis
    a = -p[0] + 3 * p[1] - 3 * p[2] + p[3]
    b = 3 * p[0] - 6 * p[1] + 3 * p[2]
    c = -3 * p[0] + 3 * p[1]
    d = p[0]
    def at(t):
        return ((a * t + b) * t + c) * t + d
    def der(t):
        return (3 * a * t + 2 * b) * t + c
    h = t1 - t0
    q0, q3 = at(t0), at(t1)
    q1 = q0 + der(t0) * h / 3
    q2 = q3 - der(t1) * h / 3
    return [tuple(q0), tuple(q1), tuple(q2), tuple(q3)]


def cross_cubics(c1, c2, n=1500):
    """(t1, t2, point) where two cubics cross (nearest approach, refined)."""
    import numpy as np
    t = np.linspace(0, 1, n + 1)
    def pts(cv):
        p = np.array(cv, float)
        s = 1 - t
        return (s ** 3)[:, None] * p[0] + (3 * s * s * t)[:, None] * p[1] + (3 * s * t * t)[:, None] * p[2] + (t ** 3)[:, None] * p[3]
    A, B = pts(c1), pts(c2)
    d = np.hypot(A[:, None, 0] - B[None, :, 0], A[:, None, 1] - B[None, :, 1])
    i, j = np.unravel_index(np.argmin(d), d.shape)
    return t[i], t[j], tuple((A[i] + B[j]) / 2), float(d[i, j])


# The waist of B and 3: two bowls meet at a corner on the right. Each bowl's outer edge is drawn as one curve that,
# continued past the corner through the waist, becomes the other bowl's counter edge there: the lower bowl's outer
# edge runs on into the upper counter's level bottom, the upper bowl's outer edge into the lower counter's level top
# (two bowls laid over each other, as two D's). Each edge is one cubic from its bowl's right extreme (upright there) to
# its point of contact on the counter's level line (level there); the drawn corner is where the two cubics cross, and
# each visible piece is that cubic cut at the corner (the same polynomial: no node added). Solved for: the curve's own
# continuation (its osculating circle at the corner, A3's first reading) touching the counter's line, the contact
# point on that line's drawn extent, the visible pieces as near the drawing as they allow (WAIST_DEV).
WAIST_DEV = 9.0
WAIST_TOUCH = 0.8               # the continuation's circle within this of the counter's line (A3's limit 2)


def _cub_d(cv, t):
    import numpy as np
    p = np.array(cv, float)
    s = 1 - t
    d1 = 3 * s * s * (p[1] - p[0]) + 6 * s * t * (p[2] - p[1]) + 3 * t * t * (p[3] - p[2])
    d2 = 6 * s * (p[2] - 2 * p[1] + p[0]) + 6 * t * (p[3] - 2 * p[2] + p[1])
    return d1, d2


def osc_centre(cv, t):
    import numpy as np
    d1, d2 = _cub_d(cv, t)
    v2 = float(d1 @ d1)
    kv = (d2 - (d2 @ d1) / v2 * d1) / v2          # curvature vector
    k = float(np.hypot(*kv))
    X = np.array(_cub(*cv, t))
    return X + kv / (k * k), 1 / k


def _level_lines(P):
    return [(min(P[i][0], P[j][0]), max(P[i][0], P[j][0]), P[i][1]) for i, j in _lines(P) if P[i][1] == P[j][1]]


def waist(font, name):
    import numpy as np
    from scipy.optimize import minimize
    g = font[name]
    allP = [_pts(c) for c in g.contours]
    # the corner: a concave corner (not smooth) with curves on both sides, on the outer contour, right of the middle
    ci = max(range(len(allP)), key=lambda i: len(allP[i]))
    P = allP[ci]
    N = len(P)
    xs = [q[0] for q in P]
    def turn(i):                                  # the angle between the curves arriving and leaving
        a_, b_ = P[(i - 1) % N], P[(i + 1) % N]
        u1 = _unit((P[i][0] - a_[0], P[i][1] - a_[1])) if (a_[0], a_[1]) != (P[i][0], P[i][1]) else (0, 0)
        u2 = _unit((b_[0] - P[i][0], b_[1] - P[i][1])) if (b_[0], b_[1]) != (P[i][0], P[i][1]) else (0, 0)
        return math.degrees(math.acos(max(-1, min(1, u1[0] * u2[0] + u1[1] * u2[1]))))
    cands = [i for i, q in enumerate(P) if q[2] == "curve" and P[(i + 1) % N][2] is None and P[(i - 1) % N][2] is None
             and q[0] > (min(xs) + max(xs)) / 2 and turn(i) > 30]
    if len(cands) != 1:
        return f"{name}: waist corner not found ({len(cands)})"
    c = cands[0]
    lo_i, up_i = (c - 3) % N, (c + 3) % N
    if not (P[lo_i][2] and P[up_i][2]):
        return f"{name}: the waist's curves are not single"
    A_lo, A_up = tuple(P[lo_i][:2]), tuple(P[up_i][:2])
    if P[lo_i][1] > P[c][1]:                      # contour runs the other way: swap
        A_lo, A_up = A_up, A_lo
        lo_i, up_i = up_i, lo_i
    tan_lo = _unit((P[(lo_i + (1 if lo_i == (c - 3) % N else -1)) % N][0] - A_lo[0],
                    P[(lo_i + (1 if lo_i == (c - 3) % N else -1)) % N][1] - A_lo[1]))
    tan_up = _unit((P[(up_i + (-1 if up_i == (c + 3) % N else 1)) % N][0] - A_up[0],
                    P[(up_i + (-1 if up_i == (c + 3) % N else 1)) % N][1] - A_up[1]))
    lines = [L for Q in allP for L in _level_lines(Q)]
    yc, xc = P[c][1], P[c][0]
    above = [L for L in lines if yc < L[2] < yc + 60 and L[1] < xc]
    below = [L for L in lines if yc - 60 < L[2] < yc and L[1] < xc]
    if not above or not below:
        return f"{name}: the counters' level edges not found"
    hi = min(above, key=lambda L: L[2])
    lo = max(below, key=lambda L: L[2])
    vis_lo = _samples(P, (c - 3) % N, c) if lo_i == (c - 3) % N else _samples(P, c, (c + 3) % N)[::-1]
    vis_up = _samples(P, c, (c + 3) % N) if up_i == (c + 3) % N else _samples(P, (c - 3) % N, c)[::-1]
    vis_lo, vis_up = vis_lo[::2], vis_up[::2]
    if math.dist(vis_up[0], A_up) < math.dist(vis_up[-1], A_up):
        vis_up = vis_up[::-1]
    if math.dist(vis_lo[0], A_lo) > math.dist(vis_lo[-1], A_lo):
        vis_lo = vis_lo[::-1]

    def k_end(cv, t):
        d1, d2 = _cub_d(cv, t)
        return abs(d1[0] * d2[1] - d1[1] * d2[0]) / (d1[0] ** 2 + d1[1] ** 2) ** 1.5

    def far_curve(i, toward):                     # the curve on the extreme's other side, as drawn (kept)
        if toward > 0:
            return [tuple(P[(i + k) % N][:2]) for k in (0, 1, 2, 3)]
        return [tuple(P[(i - k) % N][:2]) for k in (0, 1, 2, 3)]
    away_lo = -1 if lo_i == (c - 3) % N else 1
    away_up = 1 if up_i == (c + 3) % N else -1
    k_far_lo = k_end(far_curve(lo_i, away_lo), 0.0)
    k_far_up = k_end(far_curve(up_i, away_up), 0.0)

    def quarter(A, At, T_, a, b):
        M = _meet(A, At, T_, (1.0, 0.0))
        return [A, (A[0] + a * (M[0] - A[0]), A[1] + a * (M[1] - A[1])),
                (T_[0] + b * (M[0] - T_[0]), T_[1] + b * (M[1] - T_[1])), T_]

    def curves(x):
        ql = quarter(A_lo, tan_lo, (x[0], hi[2]), x[1], x[2])
        qu = quarter(A_up, tan_up, (x[3], lo[2]), x[4], x[5])
        return ql, qu

    def readings(x):
        ql, qu = curves(x)
        t1, t2, X, d = cross_cubics(ql, qu, 300)
        cl, rl = osc_centre(ql, t1)
        cu, ru = osc_centre(qu, t2)
        return ql, qu, t1, t2, X, (cl[1] + rl - hi[2], cl[0]), (cu[1] - ru - lo[2], cu[0])

    def dev(cv, vis, t_end):
        piece = sub(cv, 0, t_end)
        return _dist_to_curve(vis, piece, 60)

    def cost(x):
        ql, qu, t1, t2, X, (eh, xh), (el, xl) = readings(x)
        c_ = dev(ql, vis_lo, t1) ** 2 + dev(qu, vis_up, t2) ** 2
        c_ += 40 * (max(0.0, abs(eh) - WAIST_TOUCH) ** 2 + max(0.0, abs(el) - WAIST_TOUCH) ** 2)
        for kf, cv in ((k_far_lo, ql), (k_far_up, qu)):     # one curvature at the bowl's extreme (curvecheck 1.25)
            r_ = max(kf, k_end(cv, 0.0)) / max(1e-9, min(kf, k_end(cv, 0.0)))
            c_ += 400 * max(0.0, r_ - 1.15) ** 2
        for xT, L in ((xh, hi), (xl, lo), (x[0], hi), (x[3], lo)):
            c_ += 10 * max(0.0, L[0] + 3 - xT) ** 2 + 10 * max(0.0, xT - (L[1] - 3)) ** 2
        for s in (x[1], x[2], x[4], x[5]):
            c_ += 100 * max(0.0, s - 1.0) ** 2 + 100 * max(0.0, 0.2 - s) ** 2
        return c_

    best = None
    for x0 in ([(hi[0] + hi[1]) / 2, 0.6, 0.5, (lo[0] + lo[1]) / 2, 0.6, 0.5], [hi[0] + 20, 0.8, 0.36, lo[0] + 20, 0.76, 0.32]):
        r = minimize(cost, np.array(x0, float), method="Nelder-Mead", options=dict(maxiter=6000, xatol=1e-4, fatol=1e-8))
        if best is None or r.fun < best.fun:
            best = r
    ql, qu, t1, t2, X, (eh, xh), (el, xl) = readings(best.x)
    d_lo, d_up = dev(ql, vis_lo, t1), dev(qu, vis_up, t2)
    note = (f"{name}: corner {tuple(P[c][:2])} > ({X[0]:.0f}, {X[1]:.0f}); lower edge into y {hi[2]} at x {best.x[0]:.0f} "
            f"(circle {eh:+.1f} at x {xh:.0f}), upper into y {lo[2]} at x {best.x[3]:.0f} (circle {el:+.1f} at x {xl:.0f}); "
            f"shares {best.x[1]:.2f}/{best.x[2]:.2f}, {best.x[4]:.2f}/{best.x[5]:.2f}; drawing moved {d_lo:.1f} / {d_up:.1f}")
    if max(d_lo, d_up) > WAIST_DEV or abs(eh) > 2 or abs(el) > 2:
        return note + ": refused"
    a = sub(ql, 0, t1)                            # A_lo -> corner
    b = sub(qu, 0, t2)                            # A_up -> corner
    new = [list(q) for q in P]
    lo_fw = lo_i == (c - 3) % N
    if lo_fw:
        new[(c - 2) % N][:2], new[(c - 1) % N][:2] = a[1], a[2]
        new[(c + 1) % N][:2], new[(c + 2) % N][:2] = b[2], b[1]
    else:
        new[(c + 1) % N][:2], new[(c + 2) % N][:2] = a[2], a[1]
        new[(c - 2) % N][:2], new[(c - 1) % N][:2] = b[1], b[2]
    new[c][:2] = X
    # each bowl's extreme at one curvature: the curve on its far side (as drawn) takes the new curvature there by its
    # handle's length at the extreme (direction kept; the corner's curves untouched)
    for A_i, cv, away in ((lo_i, a, away_lo), (up_i, b, away_up)):
        k_new = k_end(cv, 0.0)
        h = (A_i + away) % N
        base = (new[h][0] - new[A_i][0], new[h][1] - new[A_i][1])
        lo_s, hi_s = 0.4, 1.6
        def k_far(s_):
            far = [tuple(new[A_i][:2]), (new[A_i][0] + s_ * base[0], new[A_i][1] + s_ * base[1]),
                   tuple(new[(A_i + 2 * away) % N][:2]), tuple(new[(A_i + 3 * away) % N][:2])]
            return k_end(far, 0.0)
        # curvature at the start falls as the handle grows: bisect for k_far = k_new
        if (k_far(lo_s) - k_new) * (k_far(hi_s) - k_new) < 0:
            for _ in range(40):
                m_ = (lo_s + hi_s) / 2
                if (k_far(lo_s) - k_new) * (k_far(m_) - k_new) <= 0:
                    hi_s = m_
                else:
                    lo_s = m_
            s_ = (lo_s + hi_s) / 2
            new[h][0], new[h][1] = new[A_i][0] + s_ * base[0], new[A_i][1] + s_ * base[1]
            note += f"; far handle at {tuple(P[A_i][:2])} x{s_:.2f}"
    # whole units: of the roundings of each visible piece's two handles (floor or ceil each way), the one whose circle
    # at the corner stays nearest the counter's line (the pieces are short near the corner: a unit there moves it 3)
    import itertools
    def circ(Q, which):
        if which == "lo":
            cv = [tuple(Q[(c - k) % N][:2]) for k in (3, 2, 1, 0)] if lo_fw else [tuple(Q[(c + k) % N][:2]) for k in (3, 2, 1, 0)]
            o, r = osc_centre(cv, 1.0)
            return o[1] + r - hi[2]
        cv = [tuple(Q[(c + k) % N][:2]) for k in (3, 2, 1, 0)] if lo_fw else [tuple(Q[(c - k) % N][:2]) for k in (3, 2, 1, 0)]
        o, r = osc_centre(cv, 1.0)
        return o[1] - r - lo[2]
    new[c][0], new[c][1] = round(new[c][0]), round(new[c][1])
    for which, hs_ in (("lo", ((c - 2) % N, (c - 1) % N) if lo_fw else ((c + 2) % N, (c + 1) % N)),
                       ("up", ((c + 2) % N, (c + 1) % N) if lo_fw else ((c - 2) % N, (c - 1) % N))):
        exact = {h: (new[h][0], new[h][1]) for h in hs_}
        best = None
        for combo in itertools.product((math.floor, math.ceil), repeat=4):
            Q = [list(q) for q in new]
            for k, h in enumerate(hs_):
                Q[h][0], Q[h][1] = combo[2 * k](exact[h][0]), combo[2 * k + 1](exact[h][1])
            e = abs(circ(Q, which))
            if best is None or e < best[0]:
                best = (e, [(Q[h][0], Q[h][1]) for h in hs_])
        for h, xy in zip(hs_, best[1]):
            new[h][0], new[h][1] = xy
        note += f"; {which} edge's circle {best[0]:.1f} off its line in whole units"
    _put(g.contours[ci], new)
    return note


WAISTS = ("B", "three")


def waists(font):
    return [waist(font, n) for n in WAISTS if n in font]


# ------------------------------------------------------------------ ɖ's flag
# 0.90 (C2): ɖ's flag underside moved 7 units down with the tip (C5) and the curve from it into the stem kept its far
# handle: past the handles' meeting point (pathlint), an extreme without a node. ɖ is d with a tail: its flag's curve
# (from the level underside into the stem's upright edge) takes d's, the same share of the way to the meeting point
# on each handle. Run after the charset builds ɖ.
FLAG_FROM = {"dtail": "d"}


def _flag_curve(g):
    for ci, c in enumerate(g.contours):
        P = _pts(c)
        N = len(P)
        for i in range(N):
            p0, c1, c2, p3 = P[i], P[(i + 1) % N], P[(i + 2) % N], P[(i + 3) % N]
            if p0[2] and c1[2] is None and c2[2] is None and p3[2] == "curve" and p0[1] > 600 and p0[1] == c1[1] \
                    and c2[0] == p3[0] and p3[1] < p0[1] and p3[0] > p0[0]:
                return ci, i
    return None


def flags(font):
    out = []
    for name, src in FLAG_FROM.items():
        if name not in font or src not in font:
            continue
        a, b = _flag_curve(font[src]), _flag_curve(font[name])
        if a is None or b is None:
            out.append(f"{name}: flag curve not found")
            continue
        S = _pts(font[src].contours[a[0]])
        i = a[1]
        p0, c1, c2, p3 = S[i], S[i + 1], S[i + 2], S[(i + 3) % len(S)]
        M = (p3[0], p0[1])
        s1 = (c1[0] - p0[0]) / (M[0] - p0[0])
        s2 = (c2[1] - p3[1]) / (M[1] - p3[1])
        c = font[name].contours[b[0]]
        P = _pts(c)
        j = b[1]
        N = len(P)
        q0, q3 = P[j], P[(j + 3) % N]
        M2 = (q3[0], q0[1])
        was = (P[j + 1][:2], P[j + 2][:2])
        P[j + 1][0], P[j + 1][1] = q0[0] + s1 * (M2[0] - q0[0]), q0[1]
        P[j + 2][0], P[j + 2][1] = q3[0], q3[1] + s2 * (M2[1] - q3[1])
        _put(c, P)
        out.append(f"{name}: flag curve {was} > {(round(P[j + 1][0]), P[j + 1][1])}, {(P[j + 2][0], round(P[j + 2][1]))} "
                   f"({src}'s shares {s1:.2f} / {s2:.2f})")
    return out


# ------------------------------------------------------------------ ð's bar
# 0.90 (C2): ð's bar read 39.7 to 42.9 (a taper, on no step: Libre Baskerville's drawing). A straight stroke crossing a
# lowercase stroke at a slant is the thin diagonal (ladder.THIN_DIAG, v w x y k): the bar's two edges parallel, 48
# apart, about the bar's own centre line; each edge stays one line through the ascender (both halves on it, as they
# were within 2 units); where an edge meets the ascender's curve the corner slides along that curve (the same cubic,
# cut or run on), and the bar's cut ends keep their rounded corners, moved across with their edge.
BARS = {"eth": LD.THIN_DIAG}


def _line_t(cv, n_, c, lo=-0.4, hi=1.4):
    """The parameter where a cubic (run on either way) meets the line n.p = c, nearest the curve's own span."""
    import numpy as np
    ts = np.linspace(lo, hi, 721)
    p = np.array(cv, float)
    a = -p[0] + 3 * p[1] - 3 * p[2] + p[3]
    b = 3 * p[0] - 6 * p[1] + 3 * p[2]
    cc = -3 * p[0] + 3 * p[1]
    pts = ((a[None] * ts[:, None] + b[None]) * ts[:, None] + cc[None]) * ts[:, None] + p[0][None]
    f = pts @ np.array(n_) - c
    roots = [ts[k] - f[k] * (ts[k + 1] - ts[k]) / (f[k + 1] - f[k]) for k in range(len(ts) - 1) if f[k] * f[k + 1] <= 0]
    if not roots:
        return None
    return min(roots, key=lambda t: 0 if 0 <= t <= 1 else min(abs(t), abs(t - 1)))


def bar(font, name, width):
    g = font[name]
    c = g.contours[0]
    P = _pts(c)
    N = len(P)
    L = [(i, j) for i, j in _lines(P) if 15 < _ang(P, i, j) < 50 and math.dist(P[i][:2], P[j][:2]) > 40]
    if len(L) != 4:
        return f"{name}: bar's four straights not found ({len(L)})"
    u = _unit((P[L[0][1]][0] - P[L[0][0]][0], P[L[0][1]][1] - P[L[0][0]][1]))
    if u[0] < 0:
        u = (-u[0], -u[1])
    n_ = (-u[1], u[0])
    off = {e: n_[0] * (P[e[0]][0] + P[e[1]][0]) / 2 + n_[1] * (P[e[0]][1] + P[e[1]][1]) / 2 for e in L}
    mid = (max(off.values()) + min(off.values())) / 2
    was = sorted(round(2 * abs(v - mid), 1) for v in off.values())
    new = [list(q) for q in P]
    curve_moves = []
    for e in L:
        side = 1 if off[e] > mid else -1
        cnew = mid + side * width / 2
        # this straight's own line was at n.p = (its ends' own offsets): each end moves to the new line
        for q in e:
            other = e[1] if q == e[0] else e[0]
            prev_h = P[(q - 1) % N][2] is None
            next_h = P[(q + 1) % N][2] is None
            # the neighbour that is not the straight's other end: a curve (a crossing corner) or a rounded end
            if (q + 1) % N == other:
                cv_idx = ((q - 3) % N, (q - 2) % N, (q - 1) % N, q) if prev_h else None
                at_end = True
            else:
                cv_idx = (q, (q + 1) % N, (q + 2) % N, (q + 3) % N) if next_h else None
                at_end = False
            cv = [tuple(P[k][:2]) for k in cv_idx] if cv_idx else None
            short = cv is not None and math.dist(cv[0], cv[3]) < 12        # a rounded end's corner
            d = cnew - (n_[0] * P[q][0] + n_[1] * P[q][1])
            if cv is None or short:
                # a cut end: the end node and its rounded corner move across with the edge
                grp = [q] + ([cv_idx[0], cv_idx[1], cv_idx[2]] if at_end else [cv_idx[1], cv_idx[2], cv_idx[3]]) if cv else [q]
                for k in grp:
                    new[k][0] = P[k][0] + d * n_[0]
                    new[k][1] = P[k][1] + d * n_[1]
            else:
                t = _line_t(cv, n_, cnew)
                if t is None:
                    return f"{name}: an edge does not meet the ascender's curve"
                piece = sub(cv, 0, t) if at_end else sub(cv, t, 1)
                for k, pnt in zip(cv_idx, piece):
                    new[k][0], new[k][1] = pnt
                curve_moves.append(round(t, 3))
    _put(c, new)
    P2 = _pts(c)
    L2 = [(i, j) for i, j in _lines(P2) if 15 < _ang(P2, i, j) < 50 and math.dist(P2[i][:2], P2[j][:2]) > 40]
    off2 = sorted(round(n_[0] * (P2[e[0]][0] + P2[e[1]][0]) / 2 + n_[1] * (P2[e[0]][1] + P2[e[1]][1]) / 2 - mid, 1) for e in L2)
    return f"{name}: bar {was} > {width} (edges at {off2} from its centre line), corners on the ascender's curves at t {curve_moves}"


def bars(font):
    return [bar(font, n, w) for n, w in BARS.items() if n in font]


# ------------------------------------------------------------------ the hooked y's thin stroke
# 0.90 (C2): Ƴ's and ƴ's thin strokes read 39.6 and 37 to 41.6 (Libre Baskerville's first drawings, by no rule) where
# Y's and y's stand at the capitals' and the lowercase thin diagonal (58, 48). The stroke's inner edge (the counter's
# side, from the crotch) stays; the outer edge is set parallel to it at the step, and the curves that leave the moved
# straight at either end (the tail or the stem below, the hook above) are rebuilt from the new line to their level
# face at their own tension (`_rebuild_bracket`); an end on an upright stem slides along the stem.
HOOKED_THIN = {}   # 0.90 (C2): withdrawn. yhook (37 > 48): its inner edge runs on below the crotch as the descender's
# left edge, so the outer edge set parallel at 48 widened the tail's start 40 > 61 (two new curvecheck faults); a first
# try read the width on the outer edge's normal and thinned it 2. Needs y's own construction (loops.y_thin: bracket,
# crotch, vertex and tail straight together). Yhook (41 > 58): the hook reshaped (a 2.74 jump, drawing off by 22)


def hooked_thin(font, name, width):
    g = font[name]
    c = g.contours[0]
    P = _pts(c)
    N = len(P)
    L = [(i, j) for i, j in _lines(P) if 55 < _ang(P, i, j) < 75 and math.dist(P[i][:2], P[j][:2]) > 150]
    if len(L) != 2:
        return f"{name}: the thin stroke's two straights not found ({len(L)})"
    mx = lambda e: (P[e[0]][0] + P[e[1]][0]) / 2 - (P[e[0]][1] + P[e[1]][1]) / 2 * 0.4
    inner, outer = min(L, key=mx), max(L, key=mx)        # the counter's side is left of the outer edge
    u = _unit((P[inner[1]][0] - P[inner[0]][0], P[inner[1]][1] - P[inner[0]][1]))   # the inner edge's own line
    if u[1] < 0:
        u = (-u[0], -u[1])
    n_ = (u[1], -u[0])                                    # to the right (outward)
    off = {e: n_[0] * P[e[0]][0] + n_[1] * P[e[0]][1] for e in L}
    was = [round(n_[0] * P[q][0] + n_[1] * P[q][1] - off[inner], 1) for q in outer]
    cnew = off[inner] + width
    new_p = (n_[0] * cnew, n_[1] * cnew)
    lo_q = min(outer, key=lambda q: P[q][1])
    hi_q = max(outer, key=lambda q: P[q][1])
    P2 = [list(q) for q in P]
    msg = []
    # the lower end: on an upright stem (slides along it) or a curve to a level face (rebuilt)
    nb = [P[(lo_q - 1) % N], P[(lo_q + 1) % N]]
    stem = next((q for q in nb if q[2] == "line" or (q[2] and abs(q[0] - P[lo_q][0]) < 0.5)), None)
    if stem is not None and abs(stem[0] - P[lo_q][0]) < 0.5:
        P2[lo_q][:2] = _meet(new_p, u, (P[lo_q][0], P[lo_q][1]), (0.0, 1.0))
        msg.append(f"foot on the stem {tuple(P[lo_q][:2])} > ({P2[lo_q][0]:.0f}, {P2[lo_q][1]:.0f})")
    else:
        r = _rebuild_bracket(P2, lo_q, hi_q, new_p, u, forward=P[(lo_q + 1) % N][2] is None and (lo_q + 1) % N != hi_q)
        if r is None:
            return f"{name}: the lower curve not found"
        P2, m = r
        msg.append("tail " + m)
    # the upper end: the hook's curve to its level face
    hq = min(range(len(P2)), key=lambda i: math.dist(P2[i][:2], P[hi_q][:2]) if P2[i][2] else 1e9)
    lq = min(range(len(P2)), key=lambda i: math.dist(P2[i][:2], P2[lo_q][:2]) if P2[i][2] else 1e9)
    fw = P2[(hq + 1) % len(P2)][2] is None
    r = _rebuild_bracket(P2, hq, lq, new_p, u, forward=fw)
    if r is None:
        return f"{name}: the hook's curve not found"
    P2, m = r
    msg.append("hook " + m)
    _put(c, P2)
    return f"{name}: thin stroke {was} > {width}; " + "; ".join(msg)


def hooked_thins(font):
    return [hooked_thin(font, n, w) for n, w in HOOKED_THIN.items() if n in font]
