"""0.91 (H1): the arcs, rounder and smoother, by rule (build/r091/H1/brief.md, R1 to R8).

Every rule here reads a part by its geometry (a level extreme, an upright join into a stem's straight, a counter's
lowest level node), never by point number, and sets it from stated shares; where a share depends on a thickness the
value was solved against the brief's targets by build/r091/H1/tools (the solve is named beside the constant).
A part's change is carried to every glyph that holds the part's old points (moved, or turned half round): the
letter's derived forms follow (eng, hbar, f_h, mu, ae ...).

Runs in normalize after the C6 economy (economy's last word on the outlines it does not touch), Regular only; the
masters take the Regular's points through bold.py as every other letter does.
"""
import math

from ufoLib2.objects import Point

# ------------------------------------------------------------------------------------------------ point helpers

def pts(g):
    return [[[p.x, p.y, p.type, p.smooth] for p in c.points] for c in g.contours]


def put(g, cs):
    for c, P in zip(g.contours, cs):
        if [p.type for p in c.points] == [q[2] for q in P]:
            for p, q in zip(c.points, P):
                p.x, p.y = q[0], q[1]
        else:
            c.points[:] = [Point(q[0], q[1], q[2], smooth=q[3]) for q in P]


def segs(P):
    """[(kind, [i0, (h1, h2,) i3])] in contour order (curvecheck's reading, as index lists)."""
    n = len(P)
    first = next(i for i, p in enumerate(P) if p[2])
    out, buf, prev = [], [], first
    for k in range(1, n + 1):
        i = (first + k) % n
        if P[i][2] is None:
            buf.append(i)
            continue
        out.append(("C", [prev] + buf + [i]) if len(buf) == 2 else ("L", [prev, i]))
        prev, buf = i, []
    return out


def bez(p, t):
    u = 1 - t
    return (u ** 3 * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t ** 3 * p[3][0],
            u ** 3 * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t ** 3 * p[3][1])


def kappa(p, t):
    u = 1 - t
    dx = 3 * (u * u * (p[1][0] - p[0][0]) + 2 * u * t * (p[2][0] - p[1][0]) + t * t * (p[3][0] - p[2][0]))
    dy = 3 * (u * u * (p[1][1] - p[0][1]) + 2 * u * t * (p[2][1] - p[1][1]) + t * t * (p[3][1] - p[2][1]))
    ex = 6 * (u * (p[2][0] - 2 * p[1][0] + p[0][0]) + t * (p[3][0] - 2 * p[2][0] + p[1][0]))
    ey = 6 * (u * (p[2][1] - 2 * p[1][1] + p[0][1]) + t * (p[3][1] - 2 * p[2][1] + p[1][1]))
    v = (dx * dx + dy * dy) ** 1.5
    return (dx * ey - dy * ex) / v if v > 1e-12 else 0.0


def end_k(p, at_end):
    for t in ((1.0, 0.995, 0.98) if at_end else (0.0, 0.005, 0.02)):
        k = kappa(p, t)
        if k != 0.0:
            return k
    return 0.0


def peak(p, n=64):
    return max(abs(kappa(p, i / n)) for i in range(n + 1)) or 1e-12


def xy(P, idx):
    return [tuple(P[i][:2]) for i in idx]


def level(P, i, j):
    return abs(P[i][1] - P[j][1]) < 0.5


def upright(P, i, j):
    return abs(P[i][0] - P[j][0]) < 0.5


def area(P):
    q = [r for r in P if r[2]]
    return sum(q[i][0] * q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0] * q[i][1] for i in range(len(q))) / 2


# ------------------------------------------------------------------------------------------------ the parts

def quarters(P):
    """Every cubic from a level tangent to an upright one (or back): (seg index, idx, level end 0/3)."""
    S = segs(P)
    out = []
    for k, (kind, idx) in enumerate(S):
        if kind != "C":
            continue
        i0, h1, h2, i3 = idx
        if level(P, i0, h1) and upright(P, i3, h2) and not upright(P, i0, h1):
            out.append((k, idx, 0))
        elif upright(P, i0, h1) and level(P, i3, h2) and not level(P, i0, h1):
            out.append((k, idx, 3))
    return out


def neighbours(P, k):
    S = segs(P)
    return S[(k - 1) % len(S)], S[(k + 1) % len(S)]


def set_shares(P, idx, lev_end, s_lev, s_up):
    """The quarter's handles as shares of its box: the level end's handle s_lev of the box's width, the upright end's
    s_up of its height."""
    i0, h1, h2, i3 = idx
    L, U = (i0, i3) if lev_end == 0 else (i3, i0)
    hL, hU = (h1, h2) if lev_end == 0 else (h2, h1)
    cx, cy = P[U][0], P[L][1]
    P[hL][0], P[hL][1] = P[L][0] + s_lev * (cx - P[L][0]), cy
    P[hU][0], P[hU][1] = cx, P[U][1] + s_up * (cy - P[U][1])


def shares(P, idx, lev_end):
    i0, h1, h2, i3 = idx
    L, U = (i0, i3) if lev_end == 0 else (i3, i0)
    hL, hU = (h1, h2) if lev_end == 0 else (h2, h1)
    w, h = P[U][0] - P[L][0], P[L][1] - P[U][1]
    return (P[hL][0] - P[L][0]) / w if w else 0, (P[hU][1] - P[U][1]) / h if h else 0


def g2_handle(P, node, near, other):
    """Set the length of handle `near` (on node's tangent line) so the curve near..other's curvature at `node` equals
    the curvature on node's other side (already set): k = 2/3 d / a^2 for a cubic's end."""
    return node, near, other


def solve_g2(P, node, seg_fixed, seg_free):
    """seg_fixed / seg_free: index lists of the two cubics meeting at `node`. The free cubic's handle at `node` slides
    along its own line until both curvatures at the node are equal (closed form), at most 0.95 of the way to its
    meeting point and at least 0.25 of its chord."""
    f = [tuple(P[i][:2]) for i in seg_fixed]
    kf = abs(end_k(f, seg_fixed[-1] == node))
    g = seg_free
    near = g[1] if g[0] == node else g[2]
    far = g[2] if g[0] == node else g[1]
    nx, ny = P[node][0], P[node][1]
    ux, uy = P[near][0] - nx, P[near][1] - ny
    a0 = math.hypot(ux, uy)
    if a0 < 1e-6 or kf < 1e-9:
        return False
    ux, uy = ux / a0, uy / a0
    d = abs((P[far][0] - nx) * uy - (P[far][1] - ny) * ux)      # the other handle's distance from the tangent line
    a = math.sqrt((2 / 3) * d / kf)
    end = g[3] if g[0] == node else g[0]
    chord = math.hypot(P[end][0] - nx, P[end][1] - ny)
    a = max(0.25 * chord, min(a, 0.95 * chord))
    P[near][0], P[near][1] = nx + a * ux, ny + a * uy
    return True


def ratio_at(P, node):
    S = segs(P)
    for k, (kind, idx) in enumerate(S):
        if idx[-1] == node:
            a, b = S[k], S[(k + 1) % len(S)]
            if a[0] == "C" and b[0] == "C":
                k1 = abs(end_k(xy(P, a[1]), True))
                k2 = abs(end_k(xy(P, b[1]), False))
                return max(k1, k2) / max(min(k1, k2), 1e-12)
    return None


def ease_at(P, idx, end):
    """The curvature at a cubic's `end` (0 or 3) over its tightest."""
    p = xy(P, idx)
    return abs(end_k(p, end == 3)) / peak(p)


def round_all(cs):
    for P in cs:
        for q in P:
            q[0], q[1] = round(q[0]), round(q[1])


# ------------------------------------------------------------------------------------------------ R1 R2: the arches

def _straight_after(P, idx, end):
    """True when the quarter's upright end runs on into a straight on the same upright (a stem's edge)."""
    S = segs(P)
    node = idx[end]
    for kind, j in S:
        if kind == "L" and node in (j[0], j[1]):
            other = j[1] if j[0] == node else j[0]
            if upright(P, node, other):
                return True
    return False


def turn(P, idx):
    a, b, c, d = xy(P, idx)
    return (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])


def shoulders(P, xh, inner, orient, side=1):
    """The arch's quarters into a stem: level end a top (over 0.55 x-height), upright end on a stem's straight; inner
    (a counter's edge: turning against the glyph's outer contour, `orient` its area's sign) or outer.
    -> [(seg index, idx, level end)]"""
    out = []
    for k, idx, le in quarters(P):
        if (turn(P, idx) * orient < 0) != inner:
            continue
        L = idx[le]
        U = idx[3 - le]
        if P[L][1] < 0.55 * xh or P[U][1] > P[L][1]:
            continue
        if not _straight_after(P, idx, 3 - le):
            continue
        if (P[U][0] - P[L][0]) * side <= 0:
            continue                                   # the arch's far side only (the stem it comes down to)
        if abs(P[L][0] - P[U][0]) < 0.15 * xh or abs(P[L][1] - P[U][1]) < 40 or not P[L][3]:
            continue                                   # a serif's or flag's underside, a corner: not an arch
        if other_side(P, idx, le) is None:
            continue
        out.append((k, idx, le))
    return out


def other_side(P, idx, le):
    """The cubic on the top node's other side (its handle at the node is level)."""
    S = segs(P)
    node = idx[le]
    for kind, j in S:
        if kind == "C" and j != idx and node in (j[0], j[3]):
            return j
    return None


def arch(P, xh, inner, orient, s_lev, s_up, y_join=None, dx_top=0, dy_top=0):
    """One arch quarter rule on every shoulder of the contour: the stem join at y_join (share of the x-height, None
    keeps it), the top moved level by dx_top, the handles at s_lev / s_up of the box, the other side's handle at the
    top solved for one curvature across it."""
    done = []
    for k, idx, le in shoulders(P, xh, inner, orient):
        L, U = idx[le], idx[3 - le]
        other = other_side(P, idx, le)
        if dx_top or dy_top:
            hL = idx[1] if le == 0 else idx[2]
            onear = None
            if other is not None:
                onear = other[1] if other[0] == L else other[2]
            for i in (L, hL) + ((onear,) if onear is not None else ()):
                P[i][0] += dx_top
                P[i][1] += dy_top
        if y_join is not None:
            P[U][1] = y_join * xh
        set_shares(P, idx, le, 0.55 if s_lev is None else s_lev, s_up)
        if other is not None:
            if s_lev is None:                          # the shoulder's level handle meets the other side's curvature
                solve_g2(P, L, other, idx)
            else:                                      # the other side's handle meets the shoulder's
                solve_g2(P, L, idx, other)
        done.append((L, U))
    return done


# ------------------------------------------------------------------------------------------------ R3: a bowl's foot

def floor_corner(P):
    """A counter's floor and its corner into the stem: the lowest level smooth node with a cubic either side, one of
    which ends upright on a straight (the stem's edge). -> (floor index, corner idx [floor, h, h, stem node], the
    other cubic at the floor) or None."""
    S = segs(P)
    best = None
    for k, (kind, idx) in enumerate(S):
        if kind != "C":
            continue
        for end in (0, 3):
            f, h = idx[end], idx[1 if end == 0 else 2]
            st = idx[3 - end]
            hs = idx[2 if end == 0 else 1]
            if not (level(P, f, h) and upright(P, st, hs) and P[st][1] > P[f][1] + 10):
                continue
            if not _straight_after(P, idx, 3 - end):
                continue
            if best is None or P[f][1] < P[best[0]][1]:
                prev, nxt = S[(k - 1) % len(S)], S[(k + 1) % len(S)]
                other = nxt if end == 3 else prev
                best = (f, idx if end == 0 else idx[::-1], other)
    return best


def bowl_foot(P, r, c_floor, c_stem):
    """R3: the counter's corner one quarter r wide and r tall (handles c_floor / c_stem of r), the floor a straight
    from the quarter to the floor node (level from the stem's edge + r). Inserts one on-curve node. Returns the
    corner's (stem node, new floor node) or None."""
    fc = floor_corner(P)
    if fc is None:
        return None
    f, (f_, h1, h2, s), other = fc
    sgn = 1 if P[f][0] > P[s][0] else -1
    sx, fy = P[s][0], P[f][1]
    if abs(P[f][0] - sx) < r + 8:
        return None
    # the new run, in contour order between f and s (or s and f)
    nf = [sx + sgn * r, fy, "line", True]
    a = [sx + sgn * r * (1 - c_floor), fy, None, False]
    b = [sx, fy + r * (1 - c_stem), None, False]
    n = len(P)
    fwd = (f + 1) % n == h1                       # contour runs floor -> stem
    P[s][1] = fy + r
    if fwd:
        P[s][2] = "curve"
        new = [nf, a, b]
        lo = f
    else:
        # stem -> floor: [s, b, a, nf(curve), f(line)]
        new = [b, a, [nf[0], nf[1], "curve", True]]
        P[f][2] = "line"
        lo = s
    i1, i2 = (lo + 1) % n, (lo + 2) % n
    keep = [q for j, q in enumerate(P) if j not in (i1, i2)]
    pos = keep.index(P[lo]) + 1
    P[:] = keep[:pos] + new + keep[pos:]
    return (sx, fy + r), (nf[0], fy)


def ease_quarter(P, idx, end, aim, lo=0.45, hi=0.95):
    """Lengthen the handle at a quarter's `end` (along its line, as a share of its box side) until the curvature there
    is at most `aim` of the quarter's tightest. Returns the share."""
    i0, h1, h2, i3 = idx
    node, h = (i0, h1) if end == 0 else (i3, h2)
    far = i3 if end == 0 else i0
    dx, dy = P[h][0] - P[node][0], P[h][1] - P[node][1]
    L = abs(P[far][0] - P[node][0]) if abs(dy) < 0.5 else abs(P[far][1] - P[node][1])
    ux, uy = (math.copysign(1, dx), 0) if abs(dy) < 0.5 else (0, math.copysign(1, dy))
    share = math.hypot(dx, dy) / L
    best = share
    for t in range(int(share * 100), int(hi * 100) + 1):
        s_ = t / 100
        P[h][0], P[h][1] = P[node][0] + ux * s_ * L, P[node][1] + uy * s_ * L
        best = s_
        if ease_at(P, idx, end) <= aim:
            break
    return best


def after_straight(P, node):
    """The cubic that leaves the straight at `node` -> (idx, end) or None."""
    S = segs(P)
    for k, (kind, idx) in enumerate(S):
        if kind == "C" and node in (idx[0], idx[3]):
            return idx, (0 if idx[0] == node else 3)
    return None


def neighbour_at(P, idx, end):
    """The cubic on the far side of a quarter's `end` node (None if a straight or a corner)."""
    node = idx[end]
    if not P[node][3]:
        return None
    for kind, j in segs(P):
        if kind == "C" and j != idx and node in (j[0], j[3]):
            return j
    return None


def ease_and_join(P, node, aim):
    """The cubic leaving the straight at `node` eases (its handle there lengthened to `aim` of its tightest); its other
    end meets its neighbour at one curvature (its own handle there solved). Twice, as each move touches the other."""
    a = after_straight(P, node)
    if a is None:
        return None
    idx, end = a
    for _ in range(3):
        s = ease_quarter(P, idx, end, aim)
        nb = neighbour_at(P, idx, 3 - end)
        if nb is not None:
            solve_g2(P, idx[3 - end], nb, idx)
    return s, ease_at(P, idx, end), ratio_at(P, idx[3 - end])


# ------------------------------------------------------------------------------------------------ R5: relaxed sides

def _handle_at(idx, node):
    return idx[1] if idx[0] == node else idx[2]


def _set_len(P, node, h, share, box):
    dx, dy = P[h][0] - P[node][0], P[h][1] - P[node][1]
    d = math.hypot(dx, dy)
    if d < 1e-9:
        return
    P[h][0], P[h][1] = P[node][0] + dx / d * share * box, P[node][1] + dy / d * share * box


def _box(P, idx, node):
    """The quarter's box side along the handle at `node`."""
    other = idx[3] if idx[0] == node else idx[0]
    h = _handle_at(idx, node)
    if abs(P[h][0] - P[node][0]) < 0.5:
        return abs(P[other][1] - P[node][1])
    return abs(P[other][0] - P[node][0])


def side_extreme_ratio(P, idx, node):
    p = xy(P, idx)
    return abs(end_k(p, idx[3] == node)) / peak(p)


def relax_side(P, node, aim=0.70, band=(0.65, 0.75), ease_aim=0.43, lo=0.35, hi=0.92):
    """R5: at a bowl's side extreme (an upright smooth node between two quarters) both quarters' handles at the node
    lengthen until the curvature there is `aim` of each quarter's tightest, the two curvatures equal across the node;
    a quarter whose other end leaves a straight keeps that end's ease (its handle there a variable too). Least change
    from the drawing. -> readings or None."""
    from scipy.optimize import minimize
    qs = [j for kind, j in segs(P) if kind == "C" and node in (j[0], j[3])]
    if len(qs) != 2:
        return None
    vars_ = []                                     # (node, handle, box, kind)
    for q in qs:
        vars_.append((node, _handle_at(q, node), _box(P, q, node), "side", q))
    for q in qs:
        far = q[3] if q[0] == node else q[0]
        if after_straight(P, far) is not None and any(kind == "L" and far in j for kind, j in segs(P)):
            vars_.append((far, _handle_at(q, far), _box(P, q, far), "ease", q))
    x0 = [math.hypot(P[h][0] - P[nd][0], P[h][1] - P[nd][1]) / b for nd, h, b, _k, _q in vars_]
    start = [side_extreme_ratio(P, q, node) for q in qs]
    if all(r <= band[1] for r in start):
        return None                                # in the band or rounder: left
    e0 = {(nd, h): ease_at(P, q, 0 if q[0] == nd else 3) for nd, h, b, kind, q in vars_ if kind == "ease"}
    save = [list(map(float, P[h][:2])) for _n, h, _b, _k, _q in vars_]

    def apply(x):
        for (nd, h, b, _k, _q), s in zip(vars_, x):
            _set_len(P, nd, h, s, b)

    def cost(x):
        if any(s < lo or s > hi for s in x):
            return 1e6
        apply(x)
        c = 0.0
        k1 = abs(end_k(xy(P, qs[0]), qs[0][3] == node))
        k2 = abs(end_k(xy(P, qs[1]), qs[1][3] == node))
        c += 400 * math.log(k1 / k2) ** 2 if k1 > 0 and k2 > 0 else 1e3
        for q, r0 in zip(qs, start):
            r = side_extreme_ratio(P, q, node)
            top = band[1] if r0 > band[1] else max(r0, band[1])  # a side in the band may move within it
            low = band[0] if r0 > band[0] else 0.50              # a side already relaxed may relax to 0.50
            c += 2000 * (max(0.0, r - top) ** 2 + max(0.0, low - r) ** 2) + 10 * (r - aim) ** 2
        for nd, h, b, kind, q in vars_:
            if kind == "ease":
                e = ease_at(P, q, 0 if q[0] == nd else 3)
                c += 400 * max(0.0, e - max(ease_aim, e0[(nd, h)])) ** 2
        c += 0.5 * sum((a - b) ** 2 for a, b in zip(x, x0))
        return c
    res = minimize(cost, x0, method="Nelder-Mead", options=dict(xatol=1e-4, fatol=1e-7, maxiter=4000))
    apply(res.x)
    out = dict(shares=[round(s, 3) for s in res.x], was=[round(s, 3) for s in x0],
               side=[round(side_extreme_ratio(P, q, node), 3) for q in qs], g2=round(ratio_at(P, node) or 0, 3))
    return out


# ------------------------------------------------------------------------------------------------ R4: the waist

def square(P, idx, corner, n=400):
    """Where the cubic crosses its box's diagonal (from the corner opposite `corner` to `corner`), as a share."""
    p = xy(P, idx)
    A, Z = p[0], p[3]
    O = (A[0] + Z[0] - corner[0], A[1] + Z[1] - corner[1])
    ux, uy = corner[0] - O[0], corner[1] - O[1]
    L = math.hypot(ux, uy)
    ux, uy = ux / L, uy / L
    prev = None
    for i in range(n + 1):
        q = bez(p, i / n)
        d = (q[0] - O[0]) * uy - (q[1] - O[1]) * ux
        if prev is not None and (d == 0 or d * prev[0] < 0):
            f = prev[0] / (prev[0] - d)
            Q = (prev[1][0] + f * (q[0] - prev[1][0]), prev[1][1] + f * (q[1] - prev[1][1]))
            return ((Q[0] - O[0]) * ux + (Q[1] - O[1]) * uy) / L
        prev = (d, q)
    return float("nan")


def waist(P, aims):
    """R4: at a two-bowl waist (a corner node on the bowls' side, a cubic either side ending upright at each bowl's
    side extreme), each bowl's outer quarter keeps its squareness into the waist: the waist-end handle slides along its
    own line (the curves' direction through the waist kept) to `aims` (lower, upper). -> readings"""
    S = segs(P)
    out = []
    for k, (kind, idx) in enumerate(S):
        if kind != "C":
            continue
        nxt = S[(k + 1) % len(S)]
        w = idx[3]
        if P[w][3] or nxt[0] != "C":
            continue
        lo_q, up_q = idx, nxt[1]
        if not (upright(P, lo_q[0], lo_q[1]) and upright(P, up_q[3], up_q[2])):
            continue
        if not (P[lo_q[0]][1] < P[w][1] < P[up_q[3]][1] and P[lo_q[0]][0] > P[w][0] and P[up_q[3]][0] > P[w][0]):
            continue
        for q, wend, aim in ((lo_q, 3, aims[0]), (up_q, 0, aims[1])):
            ext = q[0] if wend == 3 else q[3]
            corner = (P[ext][0], P[w][1])
            h = q[2] if wend == 3 else q[1]
            d0 = (P[h][0] - P[w][0], P[h][1] - P[w][1])
            L0 = math.hypot(*d0)
            s0 = square(P, q, corner)
            if s0 >= aim:
                out.append((round(s0, 3), round(s0, 3)))
                continue
            lo_, hi_ = L0, L0 * 2.2
            for _ in range(40):
                m = (lo_ + hi_) / 2
                P[h][0], P[h][1] = P[w][0] + d0[0] / L0 * m, P[w][1] + d0[1] / L0 * m
                if square(P, q, corner) < aim:
                    lo_ = m
                else:
                    hi_ = m
            out.append((round(s0, 3), round(square(P, q, corner), 3)))
    return out


def _meet(P, q):
    """Where a cubic's two handle lines meet: the bound past which a handle may not go. None if parallel."""
    p0, p1, p2, p3 = xy(P, q)
    d1 = (p1[0] - p0[0], p1[1] - p0[1])
    d2 = (p2[0] - p3[0], p2[1] - p3[1])
    den = d1[0] * d2[1] - d1[1] * d2[0]
    if abs(den) < 1e-9:
        return None
    t = ((p3[0] - p0[0]) * d2[1] - (p3[1] - p0[1]) * d2[0]) / den
    return (p0[0] + t * d1[0], p0[1] + t * d1[1])


def solve_bowl(P, sides, waist_node=None, waist_aims=(0.70, 0.69), band=(0.65, 0.75), aim=0.70, ease_aim=0.43,
               square_aims=(), ease_max=0.45):
    """R4 + R5 together on one contour: at each side extreme in `sides` both quarters' handles at the node, at the
    waist corner both handles, and the far handle of a quarter that leaves a straight are free (lengths only, along
    their own lines, inside their triangle). Aims: each side's curvature in `band` of its quarter's tightest (a side
    already rounder may relax to 0.50, never tighten), one curvature across each side node, the waist quarters at
    their squareness, no straight-join ease past max(ease_aim, its own), least change. -> readings"""
    from scipy.optimize import minimize
    S = [j for kind, j in segs(P) if kind == "C"]
    vars_, seen = [], set()

    def add(node, q, kind):
        h = _handle_at(q, node)
        if h in seen:
            return
        seen.add(h)
        vars_.append([node, h, q, kind])
    for nd in sides:
        for q in S:
            if nd in (q[0], q[3]):
                add(nd, q, "side")
    wq = []
    if waist_node is not None:
        wq = [q for q in S if waist_node in (q[0], q[3])]
        for q in wq:
            add(waist_node, q, "waist")
    for kind_, nd, h, q in [(v[3], v[0], v[1], v[2]) for v in list(vars_)]:
        far = q[3] if q[0] == nd else q[0]
        if any(k == "L" and far in j for k, j in segs(P)) and P[far][3]:
            add(far, q, "ease")
    if not vars_:
        return None
    L0 = [math.hypot(P[h][0] - P[nd][0], P[h][1] - P[nd][1]) for nd, h, q, k in vars_]
    U = [((P[h][0] - P[nd][0]) / l, (P[h][1] - P[nd][1]) / l) for (nd, h, q, k), l in zip(vars_, L0)]
    side_q = [(nd, [q for q in S if nd in (q[0], q[3])]) for nd in sides]
    r0 = {(nd, tuple(q)): side_extreme_ratio(P, q, nd) for nd, qs in side_q for q in qs}
    e0 = {(nd, h): ease_at(P, q, 0 if q[0] == nd else 3) for nd, h, q, k in vars_ if k == "ease"}

    def apply(x):
        for (nd, h, q, k), u, l, s in zip(vars_, U, L0, x):
            P[h][0], P[h][1] = P[nd][0] + u[0] * l * s, P[nd][1] + u[1] * l * s

    def cost(x):
        if any(s < 0.4 or s > 2.5 for s in x):
            return 1e6
        apply(x)
        c = 0.0
        for (nd, h, q, k) in vars_:
            m = _meet(P, q)
            if m is not None:
                dm = math.hypot(m[0] - P[nd][0], m[1] - P[nd][1])
                dh = math.hypot(P[h][0] - P[nd][0], P[h][1] - P[nd][1])
                c += 1000 * max(0.0, dh - 0.95 * dm) ** 2 / max(dm, 1) ** 2 * 100
        for nd, qs in side_q:
            ks = [abs(end_k(xy(P, q), q[3] == nd)) for q in qs]
            if min(ks) <= 0:
                return 1e5
            c += 400 * math.log(ks[0] / ks[1]) ** 2
            for q in qs:
                r = side_extreme_ratio(P, q, nd)
                a = r0[(nd, tuple(q))]
                top = band[1] if a > band[0] else a + 0.02       # a side already rounder is not tightened
                low = band[0] if a > band[0] else 0.50
                c += 2000 * (max(0.0, r - top) ** 2 + max(0.0, low - r) ** 2) + 10 * (r - aim) ** 2
        for q in wq:
            wend = 3 if q[3] == waist_node else 0
            ext = q[0] if wend == 3 else q[3]
            lowq = P[ext][1] < P[waist_node][1]
            s_ = square(P, q, (P[ext][0], P[waist_node][1]), n=160)
            c += 3000 * (s_ - (waist_aims[0] if lowq else waist_aims[1])) ** 2
        for (nd, h, q, k) in vars_:
            if k == "ease":
                e = ease_at(P, q, 0 if q[0] == nd else 3)
                lim = ease_aim if e0[(nd, h)] <= ease_max + 0.15 else e0[(nd, h)]
                c += 4000 * max(0.0, e - lim) ** 2
        for q, corner, a_ in square_aims:
            c += 3000 * (square(P, q, corner, n=160) - a_) ** 2
        c += 0.3 * sum((s - 1) ** 2 for s in x)
        return c
    x0 = [1.0] * len(vars_)
    res = minimize(cost, x0, method="Nelder-Mead", options=dict(xatol=1e-4, fatol=1e-8, maxiter=20000, maxfev=20000))
    res = minimize(cost, res.x, method="Nelder-Mead", options=dict(xatol=1e-5, fatol=1e-9, maxiter=20000, maxfev=20000))
    apply(res.x)
    out = dict(scale=[round(s, 3) for s in res.x],
               sides={nd: [round(side_extreme_ratio(P, q, nd), 3) for q in qs] for nd, qs in side_q},
               g2={nd: round(ratio_at(P, nd) or 0, 3) for nd in sides})
    if wq:
        out["waist"] = [round(square(P, q, (P[q[0] if q[3] == waist_node else q[3]][0], P[waist_node][1])), 3) for q in wq]
    return out


def side_nodes(P, xmin):
    """Smooth on-curve nodes between two cubics with upright handles, right of xmin: a bowl's side extremes."""
    out = []
    S = [j for kind, j in segs(P) if kind == "C"]
    for i, q in enumerate(P):
        if not q[2] or not q[3] or q[0] < xmin:
            continue
        qs = [j for j in S if i in (j[0], j[3])]
        if len(qs) == 2 and all(upright(P, i, _handle_at(j, i)) for j in qs):
            out.append(i)
    return out


def waist_node(P):
    S = segs(P)
    for k, (kind, idx) in enumerate(S):
        nxt = S[(k + 1) % len(S)]
        w = idx[-1]
        if kind == "C" and nxt[0] == "C" and not P[w][3] and upright(P, idx[0], idx[1]) and upright(P, nxt[1][3], nxt[1][2]) \
                and P[idx[0]][1] < P[w][1] < P[nxt[1][3]][1]:
            return w
    return None


# ------------------------------------------------------------------------------------------------ the constants
import ladder as LD

# R1 R2: an arch's stem-side quarters. Shares of each quarter's box (level end / upright end), the join heights as
# shares of the x-height (None: kept), the counter top's level move (units, as a share of the x-height below). Each
# set solved by build/r091/H1/tools (proto_a.py, proto_n.py, meas/proto_*.tsv) against the brief's targets: widest
# before the stem <= 1.00 stems, squareness 0.72-0.73 outside and 0.73-0.74 inside, the counter's curve into the stem
# at <= 0.45 of its tightest, one curvature across each top (the other side's handle solved), the thinnest kept.
# Outer: (level share or None = solved for one curvature with the other side, upright share, join y / xh)
# Inner: (level share, upright share, join y / xh, top's level move / xh, top's rise / xh)
ARCH = {
    # a: the ball's side solved to the shoulder (a_trial3's numbers, refined, meas/proto_a2.tsv): widest 0.997 stems,
    # m 0.5 at 0.44 of the quarter, squareness 0.728 / 0.736, counter top 0.008 xh left of the outer top, thinnest
    # 0.688 stems (the hairline). The outer curve meets the stem at 0.58 of its tightest (0.41 before): an outer
    # quarter easing to 0.45 needs squareness 0.74 here (one cubic), and R1's squareness was taken
    "a": ((0.50, 0.72, 0.715), (0.55, 0.72, 0.715, 18 / 520, 2 / 520)),
    # n: the branch's outer side kept: the counter top 0.019 xh right so the shoulder's curve meets the branch's at one
    # curvature without thinning the branch (meas/proto_n2.tsv: widest 1.003 stems, squareness 0.723 / 0.736, the
    # counter into the stem at 0.43 of its tightest, thinnest 0.549 > 0.540 stems); the neck kept by keep_necks
    "n": ((0.50, 0.70, None), (0.50, 0.76, None, 10 / 520, 0)),
}
ARCH_FROM = {"a": "a", "n": "n", "h": "n", "m": "n", "u": "n"}     # h m u take n's arch; u turned half round
TURNED = {"u"}

# R3: a capital bowl's foot inside. The corner one quarter FOOT_R each way (0.65 of the lowercase stem: the references'
# 0.5 to 0.7 stems each way, G1), its handles FOOT_SHARE of it (the least share that eases into both straights: 0.66
# reads 0.38 of the quarter's tightest at each end), the floor a straight from there to the floor node.
FOOT_R = 0.65 * LD.STEM
FOOT_SHARE = 0.66
FOOT_NAMES = ("B", "D")
EASE = 0.45                   # curvecheck.EASE
EASE_AIM = 0.43               # with room for whole units

# R4 R5: B P R D's bowls: each side extreme's curvature 0.65 to 0.75 of its quarter's tightest (references 0.55 to
# 0.77), the waist quarters of B at the references' squareness (lower 0.70, upper 0.69; G1: 0.695 / 0.678).
SIDE_BAND = (0.65, 0.75)
WAIST_AIMS = (0.70, 0.69)
BOWLS = ("B", "D", "P", "R")
BOWL_STEM_X = 300             # side extremes right of the stem's counter edge (B D P R: 215 to 218)


def _orient(cs):
    big = max(cs, key=lambda Q: abs(area(Q)))
    return 1 if area(big) > 0 else -1


def _turn(cs, xh):
    for P in cs:
        for q in P:
            q[0], q[1] = -q[0], xh - q[1]


def arch_glyph(cs, name, xh):
    o, i = ARCH[ARCH_FROM[name]]
    turned = name in TURNED
    if turned:
        _turn(cs, xh)
    ori = _orient(cs)
    done = []
    for P in cs:
        done += [("out",) + d for d in arch(P, xh, False, ori, o[0], o[1], o[2])]
        dx = (i[3] or 0) * xh
        dy = (i[4] or 0) * xh
        done += [("in",) + d for d in arch(P, xh, True, ori, i[0], i[1], i[2], dx, dy)]
    if turned:
        _turn(cs, xh)
    return done


def foot_glyph(cs):
    out = []
    for P in cs[1:]:
        res = bowl_foot(P, FOOT_R, FOOT_SHARE, FOOT_SHARE)
        if res is None:
            continue
        fl = [i for i, q in enumerate(P) if q[2] and abs(q[1] - res[1][1]) < 0.5 and abs(q[0] - res[1][0]) > 0.5]
        if fl:
            ease_and_join(P, fl[0], EASE_AIM)
        out.append(res)
    return out


def bowls_glyph(cs, name):
    out = []
    for ci, P in enumerate(cs):
        w = waist_node(P) if ci == 0 and name == "B" else None
        sd = [i for i in side_nodes(P, BOWL_STEM_X)
              if any(side_extreme_ratio(P, q, i) > SIDE_BAND[1] for kind, q in segs(P) if kind == "C" and i in (q[0], q[3]))
              or any(ease_at(P, q, 0 if q[0] == f else 3) > EASE for kind, q in segs(P) if kind == "C" and i in (q[0], q[3])
                     for f in [q[3] if q[0] == i else q[0]] if any(k == "L" and f in j for k, j in segs(P)))]
        if not sd and w is None:
            continue
        out.append((ci, solve_bowl(P, sd, w, WAIST_AIMS, SIDE_BAND, ease_aim=EASE_AIM)))
    return out


# ------------------------------------------------------------------------------------------------ carrying a part

def _spans(O, N):
    """Contiguous runs of changed points (same structure): [(i0, i1)] inclusive, circular."""
    n = len(O)
    ch = [O[i][:2] != N[i][:2] for i in range(n)]
    if not any(ch):
        return []
    start = next(i for i in range(n) if not ch[i])
    out, cur = [], None
    for k in range(1, n + 1):
        i = (start + k) % n
        if ch[i]:
            cur = [i, i] if cur is None else [cur[0], i]
        elif cur is not None:
            out.append(tuple(cur))
            cur = None
    merged = []
    for a, b in out:                               # a run with one or two unchanged points inside is one run
        if merged and (a - merged[-1][1]) % n <= 3:
            merged[-1] = (merged[-1][0], b)
        else:
            merged.append((a, b))
    return merged


def _find_run(Q, run):
    """Positions j where Q holds `run` (points, with types) moved by one (dx, dy), or turned half round. -> [(j, dx,
    dy, turned)]"""
    m, L = len(Q), len(run)
    out = []
    if m < L:
        return out
    rel = [(q[0] - run[0][0], q[1] - run[0][1], q[2]) for q in run]
    for j in range(m):
        dx0, dy0 = Q[j][0], Q[j][1]
        for tn in (False, True):
            ok = True
            for k in range(L):
                q = Q[(j + k) % m]
                rx, ry, t = rel[k]
                if tn:
                    rx, ry = -rx, -ry
                if q[0] - dx0 != rx or q[1] - dy0 != ry or (q[2] is None) != (t is None):
                    ok = False
                    break
            if ok:
                out.append((j, dx0 - (run[0][0] if not tn else -run[0][0]), dy0 - (run[0][1] if not tn else -run[0][1]), tn))
    return out


def carry(font, base, old, new, skip=()):
    """Every other glyph holding a changed run of `base`'s points (with one unchanged point each side as the anchor)
    takes the run's new points, moved as it is (or turned half round). Same structure only; a contour whose whole
    old drawing another glyph holds is replaced whole (a foot's new node). -> [glyph names changed]"""
    changed = set()
    jobs = []
    for O, N in zip(old, new):
        if O == N:
            continue
        if [q[2] for q in O] != [q[2] for q in N]:
            jobs.append(("whole", O, N))
            # 0.91 (H1b): a part whose nodes changed in number (a's bowl lost its straight's end) is spliced into a
            # glyph that holds the part's old run between the two unchanged points either side (ae)
            p = 0
            while p < min(len(O), len(N)) and O[p] == N[p]:
                p += 1
            q = 0
            while q < min(len(O), len(N)) - p and O[-1 - q] == N[-1 - q]:
                q += 1
            if p > 0 and q > 0:
                jobs.append(("splice", O[p - 1:len(O) - q + 1], N[p - 1:len(N) - q + 1]))
            continue
        n = len(O)
        for i0, i1 in _spans(O, N):
            L = (i1 - i0) % n + 1
            idx = [(i0 - 1 + k) % n for k in range(L + 2)]
            jobs.append(("run", [O[i] for i in idx], [N[i] for i in idx]))
    for g in font:
        if g.name == base or g.name in skip or not g.contours:
            continue
        cs = pts(g)
        hit = False
        whole_hit = set()
        for kind, O, N in jobs:
            for ci_, P in enumerate(cs):
                if kind == "splice":
                    if ci_ in whole_hit:
                        continue
                    f = [r for r in _find_run(P, O) if not r[3]]
                    if len(f) != 1:
                        continue
                    j, dx, dy, _t = f[0]
                    m = len(P)
                    R = P[j:] + P[:j]
                    R = [[q[0] + dx, q[1] + dy, q[2], q[3]] for q in N] + R[len(O):]
                    P[:] = R[-j:] + R[:-j] if 0 < j <= len(R) else R
                    hit = True
                    continue
                if kind == "whole":
                    if len(P) != len(O):
                        continue
                    for r in range(len(P)):
                        R = P[r:] + P[:r]
                        f = _find_run(R, O)
                        if f and f[0][0] == 0 and not f[0][3]:
                            dx, dy = f[0][1], f[0][2]
                            P[:] = [[q[0] + dx, q[1] + dy, q[2], q[3]] for q in N]
                            hit = True
                            whole_hit.add(ci_)
                            break
                    continue
                for j, dx, dy, tn in _find_run(P, O):
                    m = len(P)
                    for k, q in enumerate(N):
                        x, y = (q[0] - O[0][0], q[1] - O[0][1])
                        if tn:
                            x, y = -x, -y
                        P[(j + k) % m][0], P[(j + k) % m][1] = P[j][0] + x if k else P[j][0], P[j][1] + y if k else P[j][1]
                    hit = True
        if hit:
            put(g, cs)
            changed.add(g.name)
    return sorted(changed)


# ------------------------------------------------------------------------------------------------ the pass

def regular(font, xh=520):
    """R1 to R5 on the Regular, after the C6 economy. Returns notes."""
    notes = []
    for name in ("a", "n", "h", "m", "u"):
        if name not in font:
            continue
        g = font[name]
        old = pts(g)
        cs = pts(g)
        runs = [[old[ci][j] for j in idx] for ci, P in enumerate(old) for inner in (False, True)
                for _k, idx, _le in (shoulders(P, xh, inner, _orient(old)) if name not in TURNED else [])]
        if name in TURNED:
            t = [[list(q) for q in P] for P in old]
            _turn(t, xh)
            runs = [[old[ci][j] for j in idx] for ci, P in enumerate(t) for inner in (False, True)
                    for _k, idx, _le in shoulders(P, xh, inner, _orient(t))]
        for gname in [name] + [h.name for h in font if h.name not in ARCH_FROM and h.contours and h.name != name]:
            h = font[gname]
            cs = pts(h)
            if gname != name and not any(_find_run(P, r) for P in cs for r in runs):
                continue
            nk = necks(cs)
            done = arch_glyph(cs, name, xh)
            round_all(cs)
            kn = keep_necks(cs, nk, xh)
            put(h, cs)
            notes.append(f"{gname} ({name}'s arch): {len(done)} quarters; {kn}")
    if "a" in font:
        old = pts(font["a"])
        notes.append(bowl_a(font["a"], xh))
        notes.append(bowl_a_round(font["a"], xh))                      # R6b (H1b)
        notes.append(bowl_a_shape(font["a"], xh))                      # R6c (H1c)
        notes.append(f"a's bowl carried to {carry(font, 'a', old, pts(font['a']), skip={'a'})}")
        notes.append(carry_scaled(font, "a", old, pts(font["a"]), "ordfeminine"))
    for name in BOWLS:
        if name not in font:
            continue
        g = font[name]
        old = pts(g)
        cs = pts(g)
        if name in FOOT_NAMES:
            notes.append(f"{name}: foot {foot_glyph(cs)}")
        notes.append(f"{name}: bowls {bowls_glyph(cs, name)}")
        if name == "B":                                                # R4b (H1b)
            lb = lower_bowl(cs)
            if lb:
                notes.append("B: lower bowl " + "; ".join(f"{k} {lb[0][k]} > {lb[1][k]}" for k in lb[0] if k != "run"))
        round_all(cs)
        put(g, cs)
        notes.append(f"{name} carried to {carry(font, name, old, cs, skip=set(BOWLS))}")
    # R7: one part, one squareness (a member quarter takes its control's)
    for (m, _mi, _mq), _c in FAMILIES:
        if m not in font:
            continue
        old = pts(font[m])
        notes.extend(families_one(font, m))
        notes.append(f"{m} carried to {carry(font, m, old, pts(font[m]), skip={m})}")
    notes.extend(jumps(font))
    return notes


# ------------------------------------------------------------------------------------------------ the branch's neck

def _glyph(cs):
    from ufoLib2.objects import Glyph, Contour
    g = Glyph("tmp")
    for P in cs:
        g.contours.append(Contour(points=[Point(q[0], q[1], q[2], smooth=q[3]) for q in P]))
    return g


def necks(cs):
    import parts as PARTS
    g = _glyph(cs)
    out = []
    for x, y, d, leave, flat in PARTS.joins_of(g):
        tn = PARTS.true_neck_at(g, x, y)
        if tn is not None:
            out.append(((x, y), tn))
    return out


def keep_necks(cs, before, xh, turned=False):
    """The arch's other side (the counter's quarter from its top into the branch's stem) keeps the branch's true neck:
    the quarter's handle at the stem slides along the stem's edge (whole units) until each neck reads as `before` did
    (parts.NECK_BRANCH within its tolerance). -> notes"""
    import parts as PARTS
    notes = []
    target = {xy_: tn for xy_, tn in before}
    for (x, y), tn in necks(cs):
        if (x, y) not in target or abs(tn - PARTS.NECK_BRANCH) <= PARTS.NECK_TOL * 0.5:
            continue
        # the counter's curve nearest the crotch that ends upright on the crotch's stem, below or above it
        best = None
        for P in cs:
            for kind, q in segs(P):
                if kind != "C":
                    continue
                for e in (0, 3):
                    nd, h = q[e], q[1 if e == 0 else 2]
                    if P[nd][0] == x and upright(P, nd, h) and _straight_after(P, q, e) and abs(P[nd][1] - y) < 0.5 * xh:
                        d = abs(P[nd][1] - y)
                        if best is None or d < best[0]:
                            best = (d, P, nd, h)
        if best is None:
            continue
        _d, P, nd, h = best
        y0 = P[h][1]
        sgn = 1 if P[h][1] > P[nd][1] else -1
        cand = []
        for dy in range(-30, 31):
            P[h][1] = y0 + dy
            if (P[h][1] - P[nd][1]) * sgn <= 4:
                continue
            m = dict(necks(cs)).get((x, y))
            if m is not None:
                cand.append((abs(m - PARTS.NECK_BRANCH), abs(dy), dy, m))
        if not cand:
            P[h][1] = y0
            continue
        cand.sort()
        P[h][1] = y0 + cand[0][2]
        notes.append(f"neck at ({x},{y}) {tn:.2f} > {cand[0][3]:.2f} (handle {cand[0][2]:+d})")
    return notes


# ------------------------------------------------------------------------------------------------ R7: one part, one squareness

def quarter_square(P, idx):
    """A quarter's squareness on its nodes' box (the corner where its level and upright tangents meet)."""
    i0, h1, h2, i3 = idx
    if level(P, i0, h1):
        corner = (P[i3][0], P[i0][1])
    else:
        corner = (P[i0][0], P[i3][1])
    return square(P, idx, corner)


def to_square(P, idx, aim, tol=0.002, frees=(True, True)):
    """Both handles of the quarter scaled by one factor (their shares kept in proportion) until its squareness is
    `aim`; then each end meets its neighbour at one curvature (the neighbour's handle at the node solved)."""
    i0, h1, h2, i3 = idx
    a = (P[h1][0] - P[i0][0], P[h1][1] - P[i0][1])
    b = (P[h2][0] - P[i3][0], P[h2][1] - P[i3][1])
    lo, hi = 0.6, 1.6
    for _ in range(40):
        k = (lo + hi) / 2
        P[h1][0], P[h1][1] = P[i0][0] + k * a[0], P[i0][1] + k * a[1]
        P[h2][0], P[h2][1] = P[i3][0] + k * b[0], P[i3][1] + k * b[1]
        if quarter_square(P, idx) < aim:
            lo = k
        else:
            hi = k
    for end, nb_free in zip((0, 3), frees):
        nb = neighbour_at(P, idx, end)
        if nb is not None:
            if nb_free:
                solve_g2(P, idx[end], idx, nb)
            else:
                solve_g2(P, idx[end], nb, idx)
    return quarter_square(P, idx)


def find_quarter(P, orient, inner, quad, xh, ymin=None):
    """The longest quarter of a kind: inner or outer, quad 'TL' 'TR' 'BL' 'BR' (level end on top or bottom, upright
    end left or right of it)."""
    best = None
    for k, idx, le in quarters(P):
        if (turn(P, idx) * orient < 0) != inner:
            continue
        L, U = idx[le], idx[3 - le]
        q = ("T" if P[L][1] > P[U][1] else "B") + ("L" if P[U][0] < P[L][0] else "R")
        if q != quad or (ymin is not None and P[L][1] < ymin):
            continue
        size = abs(P[L][0] - P[U][0]) + abs(P[L][1] - P[U][1])
        if best is None or size > best[0]:
            best = (size, idx)
    return best[1] if best else None


# R7 families: (member glyph, inner, quad) takes (control glyph, inner, quad)'s squareness
FAMILIES = [
    # B P R upper bowl, outside TR: R takes P's (R 0.745, B 0.725, P 0.723 after R5)
    (("R", False, "TR"), ("P", False, "TR")),
    # not built: s's counter TL taking S's (0.756 to 0.725) leaves either a flat place in the spine's curve or a
    # curvature jump of 1.21 where the counter meets the spine (H1/meas/r7.txt)
]


def families_one(font, name, xh=520):
    return families(font, xh, only=name)


def families(font, xh=520, only=None):
    out = []
    for (m, mi, mq), (c, ci_, cq) in FAMILIES:
        if m not in font or c not in font or (only and m != only):
            continue
        cc = pts(font[c])
        oc = _orient(cc)
        ctl = [(P, find_quarter(P, oc, ci_, cq, xh)) for P in cc]
        ctl = [(P, q) for P, q in ctl if q is not None]
        if not ctl:
            continue
        P0, q0 = max(ctl, key=lambda t: abs(t[0][t[1][0]][0] - t[0][t[1][3]][0]))
        aim = quarter_square(P0, q0)
        cs = pts(font[m])
        om = _orient(cs)
        for P in cs:
            q = find_quarter(P, om, mi, mq, xh)
            if q is None:
                continue
            s0 = quarter_square(P, q)
            # each end meets its neighbour at one curvature: the neighbour's handle solved, or, where that leaves a
            # flat place or a kink the glyph did not have (economy's faults), the quarter's own handle at that end
            import economy as _E
            base = sum(_E._faults(m, [list(R) for R in cs])[0].values())
            keep = [list(map(list, R)) for R in cs]
            best = None
            for fr in ((True, True), (True, False), (False, True), (False, False)):
                trial = [list(map(list, R)) for R in keep]
                Pt = trial[cs.index(P)]
                s1 = to_square(Pt, q, aim, frees=fr)
                nf = sum(_E._faults(m, [[tuple(p) for p in R] for R in trial])[0].values())
                if nf > base:
                    # a flat place left in the neighbour: its handle lengths evened (loops.flat_curves), nodes and
                    # tangents kept
                    import loops as _L
                    new_, _n0, _n1, thin_ = _L.flat_curves([[tuple(p) for p in R] for R in trial], (-1000, 2000), m)
                    nf2 = sum(_E._faults(m, new_)[0].values())
                    if not thin_ and nf2 <= base:
                        trial = [list(map(list, R)) for R in new_]
                        s1, nf = quarter_square(trial[cs.index(P)], q), nf2
                key = (nf > base, abs(s1 - aim))
                if best is None or key < best[0]:
                    best = (key, trial, s1, fr)
            for R, Rn in zip(cs, best[1]):
                R[:] = [list(p) for p in Rn]
            s1 = best[2]
            out.append(f"{m} {'inside' if mi else 'outside'} {mq} {s0:.3f} > {s1:.3f} ({c}'s {aim:.3f})")
            break
        round_all(cs)
        put(font[m], cs)
    return out


# ------------------------------------------------------------------------------------------------ R6: a's bowl

# The bowl's top: the straight leaving the stem shortened and the outer curve eased off it, the bowl's left side kept
# at ladder.ROUND, one curvature at the outer and the counter's left extremes. Aims (H1/brief.md R6): the straight at
# most BOWL_STRAIGHT of the x-height, its join's ease at most EASE_AIM.
BOWL_STRAIGHT = 0.17
BOWL_START = (0.446, 1.972, 1.252, 1.031, 0.989, 1.103, -0.004)   # the solve's start (H1/meas/r6.txt); solved again


def _bowl_a_parts(cs):
    P, C = cs[0], cs[1]
    S = segs(P)
    line = [j for k, j in S if k == "L" and P[j[0]][0] > 300 and P[j[1]][0] < 250 and 200 < P[j[1]][1] < 340]
    if len(line) != 1:
        return None
    a30, a31 = line[0]
    q1 = [j for k, j in S if k == "C" and j[0] == a31][0]
    lx = q1[3]
    q2 = [j for k, j in S if k == "C" and j[0] == lx][0]
    cl = min((i for i, q in enumerate(C) if q[2]), key=lambda i: C[i][0])
    cq = [j for k, j in segs(C) if k == "C" and cl in (j[0], j[3])]
    return a30, a31, q1, q2, lx, cl, cq


def bowl_a(g, xh=520):
    import copy
    import numpy as np
    import even as EV
    from scipy.optimize import minimize
    base = pts(g)
    if len(base) < 2:
        return "a: no bowl"
    fp = _bowl_a_parts(base)
    if fp is None:
        return "a: bowl's straight not found"
    a30, a31, q1, q2, lx, cl, cq = fp
    L1 = math.hypot(base[0][q1[1]][0] - base[0][a31][0], base[0][q1[1]][1] - base[0][a31][1])

    def setx(x):
        t, h31, h34u, h34d, hc1, hc2, dyc = x
        cs = copy.deepcopy(base)
        P, C = cs
        p30, p31 = np.array(P[a30][:2], float), np.array(base[0][a31][:2], float)
        n31 = p30 + t * (p31 - p30)
        u = (p31 - p30) / np.linalg.norm(p31 - p30)
        P[a31][0], P[a31][1] = n31
        P[q1[1]][0], P[q1[1]][1] = n31 + u * h31 * L1
        P[q1[2]][1] = P[lx][1] + h34u * (base[0][q1[2]][1] - base[0][lx][1])
        P[q2[1]][1] = P[lx][1] + h34d * (base[0][q2[1]][1] - base[0][lx][1])
        for j in cq:
            hh = j[1] if j[0] == cl else j[2]
            C[hh][1] = C[cl][1] + (hc1 if C[hh][1] > C[cl][1] else hc2) * (base[1][hh][1] - base[1][cl][1])
        for j in [cl] + [jj[1] if jj[0] == cl else jj[2] for jj in cq]:
            C[j][1] += dyc
        return cs

    def read(x):
        cs = setx(x)
        P, C = cs
        put(g, cs)
        st = math.hypot(P[a31][0] - P[a30][0], P[a31][1] - P[a30][1]) / xh
        e31 = ease_at(P, q1, 0)
        side = EV.side_widest(g)[0]
        g34 = ratio_at(P, lx) or 1
        g3 = ratio_at(C, cl) or 1
        return st, e31, side, g34, g3

    # the curves' far ends (the counter's and the outer curve's other nodes): no curvature jump grown there
    far = [(0, q2[3])] + [(1, j[3] if j[0] == cl else j[0]) for j in cq]
    far0 = {(k, n): (ratio_at(base[k], n) or 1) for k, n in far}

    def cost(x):
        st, e31, side, g34, g3 = read(x)
        cs = setx(x)
        grown = sum(max(0, math.log(ratio_at(cs[k], n) or 1) - math.log(max(far0[(k, n)], 1.05))) for k, n in far)
        return (20 * max(0, st - BOWL_STRAIGHT - 0.005) + 20 * max(0, e31 - EASE_AIM) + 0.5 * abs(side - LD.ROUND)
                + 100 * math.log(g34) ** 2 + 100 * math.log(g3) ** 2 + 200 * grown
                + 0.2 * sum(abs(v - s) for v, s in zip(x, BOWL_START)))
    r0 = read((1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.0))
    res = minimize(cost, list(BOWL_START), method="Nelder-Mead", options=dict(maxfev=120, xatol=1e-3, fatol=1e-3))
    cs = setx(res.x)
    round_all(cs)
    put(g, cs)
    r1 = read_after = (math.hypot(cs[0][a31][0] - cs[0][a30][0], cs[0][a31][1] - cs[0][a30][1]) / xh,
                       ease_at(cs[0], q1, 0), EV.side_widest(g)[0], ratio_at(cs[0], lx) or 1, ratio_at(cs[1], cl) or 1)
    f = lambda r: "straight %.2f xh, ease %.2f, side %.1f, G2 %.2f %.2f" % r
    return f"a's bowl: {f(r0)} > {f(r1)} (x {[round(v, 3) for v in res.x]})"


# ------------------------------------------------------------------------------------------------ R8: node jumps

# The hook letters and the arches' last jumps: a smooth node between two curves whose curvatures differ by more than
# JUMP_MIN (and less than JUMP_MAX: above it the node is a bracket's fillet meeting a serif, a corner by design) meets
# at one curvature, one side's handle solved (arcs.solve_g2), the side that adds no fault of economy's and leaves the
# lower ratio. A node either side cannot even without a new fault is kept and listed.
JUMP_GLYPHS = ("Bhook", "hhook", "Vhook", "hturned", "m", "u", "B")
JUMP_MIN, JUMP_MAX = 1.25, 6.0


def even_jumps(g, name):
    import economy as _E
    cs = pts(g)
    out = []
    for ci in range(len(cs)):
        P = cs[ci]
        S = segs(P)
        for k, (kind, idx) in enumerate(S):
            node = idx[-1]
            nxt = S[(k + 1) % len(S)]
            if kind != "C" or nxt[0] != "C" or not P[node][3]:
                continue
            r0 = ratio_at(P, node)
            if r0 is None or not (JUMP_MIN < r0 < JUMP_MAX):
                continue
            base = sum(_E._faults(name, [[tuple(q) for q in R] for R in cs])[0].values())
            best = None
            for fixed, free in ((idx, nxt[1]), (nxt[1], idx)):
                T = [list(map(list, R)) for R in cs]
                if not solve_g2(T[ci], node, fixed, free):
                    continue
                round_all(T)
                r1 = ratio_at(T[ci], node) or r0
                nf = sum(_E._faults(name, [[tuple(q) for q in R] for R in T])[0].values())
                if nf <= base and r1 < r0 and (best is None or r1 < best[0]):
                    best = (r1, T)
            xy0 = tuple(round(v) for v in P[node][:2])
            if best is None:
                out.append(f"{xy0} {r0:.2f} kept")
                continue
            for R, Rn in zip(cs, best[1]):
                R[:] = Rn
            out.append(f"{xy0} {r0:.2f} > {best[0]:.2f}")
    put(g, cs)
    return out


def jumps(font):
    notes = []
    for name in JUMP_GLYPHS:
        if name in font and font[name].contours:
            old = pts(font[name])
            r = even_jumps(font[name], name)
            if r:
                notes.append(f"{name} jumps: {r}; carried to {carry(font, name, old, pts(font[name]), skip={name})}")
    return notes


# ------------------------------------------------------------------------------------------------ R6b: a's bowl, round

# 0.91 (H1b, E9; owner: "the lowercase a curve doesnt look super smooth with the thick to thin transition, it should
# look more round"). R6 shortened the top's straight but the bowl kept its weight low (widest at 0.09 of the bowl's
# height, 0.62 of the edge) and rising in one long ramp from the top join. Here the bowl is one construction: the
# outer edge from the stem's top join one curve to the left extreme (the straight gone: the top is an arc), on to the
# bottom extreme and up into the bottom join; the counter likewise from its corner at the stem to its left and bottom
# extremes and up the stem. The joins (outer and counter, top and bottom), the outer's left extreme's x and the
# bottom's overshoot are the frame and stay. Every other node place and handle is solved so the stroke's thickness
# along the outer edge (the inscribed disc, as build/r091/G1/tools/bowl_a.py reads it) follows BOWL_M, the
# references' mean profile read as a share of the way from each one's thinnest to its widest (Serrif, Crimson Pro,
# Libertinus: build/r091/H1b/meas/ref_profiles.json, numbers only), between Area's own hairline and widest
# (ladder.HAIR, ladder.ROUND: Area's contrast, not theirs), with one curvature across each smooth node.
BOWL_S = [i / 40 for i in range(1, 40)]
BOWL_M = [0.307, 0.082, 0.037, 0.031, 0.029, 0.028, 0.031, 0.041, 0.062, 0.106, 0.182, 0.288, 0.419, 0.564, 0.697,
          0.800, 0.874, 0.925, 0.960, 0.981, 0.994, 0.995, 0.982, 0.954, 0.912, 0.848, 0.762, 0.670, 0.579, 0.493,
          0.414, 0.345, 0.283, 0.223, 0.165, 0.105, 0.046, -0.008, -0.058]
BOWL_FIT = (0.10, 0.92)          # the shares fitted; nearer the joins the frame (the join heights) decides
BOWL_WIDEST_AT = 0.26           # the widest place's height in the bowl (references 0.23 0.26 0.35; brief 0.22-0.30)
BOTTOM_MAX = LD.SIGN + 1        # the bowl's bottom stroke at its extremes, at most (bold.DIAG_THICK = LD.SIGN + 2)
TOP_R = 1.5                     # the top's radius at the stem join, at most (x-heights): an arc from the join
JOIN_TURN = 5.0                  # the joins' directions at the stem: a turn of 0.1 rad weighs as 0.5 of the widest off the profile


def _flatten_run(P, run, n=24):
    """Points along the on-curve run of P (index list of nodes and handles in order) -> (xy array, cumulative s)."""
    out = []
    k = 0
    while k < len(run) - 1:
        if P[run[k + 1]][2] is None:
            p = xy(P, run[k:k + 4])
            out += [bez(p, t / n) for t in range(0 if not out else 1, n + 1)]
            k += 3
        else:
            a, b = P[run[k]][:2], P[run[k + 1]][:2]
            out += [(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n) for t in range(0 if not out else 1, n + 1)]
            k += 1
    return out


def _poly(P, step=3.0):
    """The whole closed contour flattened (a point every `step` units or so)."""
    out = []
    for kind, idx in segs(P):
        if kind == "C":
            p = xy(P, idx)
            n = max(4, int(sum(math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) for i in range(3)) / step))
            out += [bez(p, t / n) for t in range(n)]
        else:
            a, b = P[idx[0]][:2], P[idx[1]][:2]
            m = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / step))
            out += [(a[0] + (b[0] - a[0]) * t / m, a[1] + (b[1] - a[1]) * t / m) for t in range(m)]
    return out


def bowl_profile(cs, run, M=80):
    """Thickness along the outer run (inscribed disc tangent at each edge point, the other ink as the obstacle) ->
    (shares s, thickness, heights as a share of the run's)."""
    import numpy as np
    from matplotlib.path import Path as MP
    P = cs[0]
    E = np.array(_flatten_run(P, run, 30), float)
    L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(E, axis=0).T))])
    s = (np.arange(M) + 0.5) / M
    pts_ = np.stack([np.interp(s * L[-1], L, E[:, 0]), np.interp(s * L[-1], L, E[:, 1])], 1)
    d = np.stack([np.interp(s * L[-1] + 0.5, L, E[:, 0]) - np.interp(s * L[-1] - 0.5, L, E[:, 0]),
                  np.interp(s * L[-1] + 0.5, L, E[:, 1]) - np.interp(s * L[-1] - 0.5, L, E[:, 1])], 1)
    d /= np.linalg.norm(d, axis=1)[:, None]
    nrm = np.stack([-d[:, 1], d[:, 0]], 1)
    polys = [np.array(_poly(Q), float) for Q in cs]
    verts = np.concatenate([np.vstack([p, p[:1]]) for p in polys])
    codes = np.concatenate([[MP.MOVETO] + [MP.LINETO] * (len(p) - 1) + [MP.CLOSEPOLY] for p in polys])
    ink = MP(verts, codes)
    mid = M // 2
    inside = ink.contains_points([pts_[mid] + 3 * nrm[mid]])[0] != ink.contains_points([pts_[mid] - 3 * nrm[mid]])[0]
    if not ink.contains_points([pts_[mid] + 3 * nrm[mid]])[0]:
        nrm = -nrm
    O = np.concatenate(polys)
    lo, hi = np.zeros(M), np.full(M, 200.0)
    near = np.linalg.norm(O[None, :, :] - pts_[:, None, :], axis=2) < 3.0
    for _ in range(22):
        r = (lo + hi) / 2
        c = pts_ + nrm * r[:, None]
        dist = np.linalg.norm(O[None, :, :] - c[:, None, :], axis=2)
        dist[near] = 1e9
        ok = dist.min(1) >= r
        lo, hi = np.where(ok, r, lo), np.where(ok, hi, r)
    y = pts_[:, 1]
    return s, 2 * lo, (y - E[:, 1].min()) / (E[:, 1].max() - E[:, 1].min())


def _bowl_frame(cs):
    """The bowl's nodes, by geometry: (outer: top join, [straight's end], left, bottom, bottom join; counter: bottom,
    left, corner at the stem, the stem's lower node)."""
    P, C = cs[0], cs[1]
    S = segs(P)
    lx = min((i for i, q in enumerate(P) if q[2] and 0 < q[1] < 300), key=lambda i: P[i][0])
    into = [j for k, j in S if k == "C" and j[-1] == lx][0]
    k0 = [j for k, j in S if j[-1] == into[0]][0]
    if len(k0) == 2 and P[k0[0]][0] > P[k0[1]][0] + 30:
        top, mid_ = k0[0], into[0]                     # the straight from the stem (0.90, H1)
    else:
        top, mid_ = into[0], None
    q2 = [j for k, j in S if k == "C" and j[0] == lx][0]
    bot = q2[3]
    q3 = [j for k, j in S if k == "C" and j[0] == bot][0]
    join = q3[3]
    cl = min((i for i, q in enumerate(C) if q[2]), key=lambda i: C[i][0])
    cS = segs(C)
    c_up = [j for k, j in cS if k == "C" and cl in (j[0], j[3]) and C[j[3] if j[0] == cl else j[0]][1] > C[cl][1]][0]
    c_dn = [j for k, j in cS if k == "C" and cl in (j[0], j[3]) and j is not c_up and j != c_up][0]
    corner = c_up[3] if c_up[0] == cl else c_up[0]
    cb = c_dn[3] if c_dn[0] == cl else c_dn[0]
    c_st = [j for k, j in cS if k == "C" and cb in (j[0], j[3]) and j != c_dn][0]
    stem_node = c_st[3] if c_st[0] == cb else c_st[0]
    return dict(top=top, mid=mid_, left=lx, bot=bot, join=join, cl=cl, corner=corner, cb=cb, cst=stem_node,
                q_bot=q3, c_up=c_up, c_dn=c_dn, c_st=c_st)


def _bowl_vars(cs, F):
    """The solve's variables read off the drawing (top's handle angle and length, the left node's height and handles,
    the bottom node's x and handles, the bottom join's handle; the counter's corner handle angle and length, its left
    and bottom nodes and their handles, the stem node's handle)."""
    P, C = cs
    t, q1 = F["top"], [j for k, j in segs(P) if k == "C" and j[3] == F["left"]][0]
    h = P[q1[1]]
    th = math.atan2(P[t][1] - h[1], P[t][0] - h[0])
    lT = math.hypot(h[0] - P[t][0], h[1] - P[t][1])
    L, B = P[F["left"]], P[F["bot"]]
    q2 = [j for k, j in segs(P) if k == "C" and j[0] == F["left"]][0]
    qb = F["q_bot"]
    J = P[F["join"]]
    cu, cd, cst = F["c_up"], F["c_dn"], F["c_st"]
    c_h = C[cu[2]]
    ph = math.atan2(C[F["corner"]][1] - c_h[1], C[F["corner"]][0] - c_h[0])
    lc = math.hypot(c_h[0] - C[F["corner"]][0], c_h[1] - C[F["corner"]][1])
    CL, CB = C[F["cl"]], C[F["cb"]]
    return [th, lT, L[1], P[q1[2]][1] - L[1], L[1] - P[q2[1]][1], B[0], B[0] - P[q2[2]][0], P[qb[1]][0] - B[0],
            math.hypot(P[qb[2]][0] - J[0], P[qb[2]][1] - J[1]),
            ph, lc, CL[0], CL[1], C[cu[1]][1] - CL[1], CL[1] - C[cd[2]][1], CB[0], CB[1], CB[0] - C[cd[1]][0],
            C[cst[2]][0] - CB[0], C[cst[0]][1] - C[cst[1]][1]]


def _bowl_set(cs, F, x, uJ):
    P, C = cs
    th, lT, yL, a1, a2, xB, b1, b2, lJ, ph, lc, xcl, ycl, c1, c2, xcb, ycb, d1, d2, e = x
    t = F["top"]
    q1 = [j for k, j in segs(P) if k == "C" and j[3] == F["left"]][0]
    q2 = [j for k, j in segs(P) if k == "C" and j[0] == F["left"]][0]
    qb = F["q_bot"]
    xL = P[F["left"]][0]
    P[q1[1]][0], P[q1[1]][1] = P[t][0] - lT * math.cos(th), P[t][1] - lT * math.sin(th)
    P[F["left"]][1] = yL
    P[q1[2]][0], P[q1[2]][1] = xL, yL + a1
    P[q2[1]][0], P[q2[1]][1] = xL, yL - a2
    yB = P[F["bot"]][1]
    P[F["bot"]][0] = xB
    P[q2[2]][0], P[q2[2]][1] = xB - b1, yB
    P[qb[1]][0], P[qb[1]][1] = xB + b2, yB
    J = P[F["join"]]
    P[qb[2]][0], P[qb[2]][1] = J[0] + uJ[0] * lJ, J[1] + uJ[1] * lJ
    cu, cd, cst = F["c_up"], F["c_dn"], F["c_st"]
    K = C[F["corner"]]
    C[cu[2]][0], C[cu[2]][1] = K[0] - lc * math.cos(ph), K[1] - lc * math.sin(ph)
    C[F["cl"]][0], C[F["cl"]][1] = xcl, ycl
    C[cu[1]][0], C[cu[1]][1] = xcl, ycl + c1
    C[cd[2]][0], C[cd[2]][1] = xcl, ycl - c2
    C[F["cb"]][0], C[F["cb"]][1] = xcb, ycb
    C[cd[1]][0], C[cd[1]][1] = xcb - d1, ycb
    C[cst[2]][0], C[cst[2]][1] = xcb + d2, ycb
    C[cst[1]][1] = C[cst[0]][1] - e


def _valley(p, n=48):
    """How deep a flat place inside a cubic is: log of the lesser of the tightest curvature either side of the
    flattest interior place over that place's (0: none)."""
    k = [abs(kappa(p, i / n)) for i in range(n + 1)]
    worst = 0.0
    for i in range(2, n - 1):
        a, b = max(k[:i]), max(k[i + 1:])
        if k[i] <= k[i - 1] and k[i] <= k[i + 1] and min(a, b) > k[i] * 1.02:
            worst = max(worst, math.log(min(a, b) / max(k[i], 1e-12)))
    return worst


# ROUND_START: the solve's second start, as shares of the frame (W the bowl's width from the outer left to the stem's
# counter edge, H its height from the bottom overshoot to the top join): the left node's height, its handles up and
# down; the bottom node's place, its handles left and right; the bottom join's handle; the counter corner's handle;
# the counter's left node (x, y), its handles; its bottom node (x, y), its handles; the stem node's handle. Read off
# the best of build/r091/H1b/tools/starts2.py (cost 0.745)
ROUND_START = dict(lT=0.909, yL=0.389, a1=0.185, a2=0.232, xB=0.475, b1=0.300, b2=0.244, lJ=0.223, lc=0.537,
                  xcl=0.266, ycl=0.405, c1=0.213, c2=0.167, xcb=0.520, ycb=0.186, d1=0.111, d2=0.185, e=0.324)


def _bowl_start(cs, F, x_in):
    P = cs[0]
    xL, yB = P[F["left"]][0], P[F["bot"]][1]
    W, H = P[F["top"]][0] - xL, P[F["top"]][1] - yB
    b = ROUND_START
    return [x_in[0], b["lT"] * W, yB + b["yL"] * H, b["a1"] * H, b["a2"] * H, xL + b["xB"] * W, b["b1"] * W,
            b["b2"] * W, b["lJ"] * H, x_in[9], b["lc"] * W, xL + b["xcl"] * W, yB + b["ycl"] * H, b["c1"] * H,
            b["c2"] * H, xL + b["xcb"] * W, yB + b["ycb"] * H, b["d1"] * W, b["d2"] * W, b["e"] * H]


def bowl_run(P, F):
    """The outer run's point indices from the top join to the bottom join."""
    n = len(P)
    i, out = F["top"], [F["top"]]
    while i != F["join"]:
        i = (i + 1) % n
        out.append(i)
    return out


def bowl_readings(cs, F):
    import numpy as np
    s, th, hy = bowl_profile(cs, bowl_run(cs[0], F))
    i = int(np.argmax(np.where((s > 0.15) & (s < 0.85), th, -1)))
    seg = th / th[i]
    up = all(seg[k] <= seg[k + 1] + 0.01 for k in range(int(0.15 * len(s)), i))
    dn = all(seg[k] >= seg[k + 1] - 0.01 for k in range(i, int(0.92 * len(s))))
    P, C = cs
    jumps_ = {k: round(ratio_at(P, F[k]) or 1, 3) for k in ("left", "bot")}
    jumps_.update({"c" + k: round(ratio_at(C, F[k]) or 1, 3) for k in ("cl", "cb")})
    return dict(widest=round(float(th[i]), 1), at_edge=round(float(s[i]), 3), at_height=round(float(hy[i]), 3),
                mono_up=up, mono_down=dn, jumps=jumps_, profile=[round(float(v), 3) for v in np.interp(
                    [k / 10 for k in range(1, 10)], s, seg)])


def bowl_a_round(g, xh=520, verbose=False, nudge=None):
    """R6b: the a's bowl solved to the references' profile. -> note"""
    import numpy as np
    from scipy.optimize import least_squares
    import economy as _E
    cs = pts(g)
    if len(cs) < 2:
        return "a: no bowl"
    F = _bowl_frame(cs)
    before = bowl_readings(cs, F)
    base_faults = _E._faults("a", [[tuple(q) for q in R] for R in cs])[0]
    if F["mid"] is not None:                       # the straight's end node goes: the top is one arc
        del cs[0][F["mid"]]
        F = _bowl_frame(cs)
    P = cs[0]
    J = P[F["join"]]
    hq = P[F["q_bot"][2]]
    d = math.hypot(hq[0] - J[0], hq[1] - J[1])
    uJ = ((hq[0] - J[0]) / d, (hq[1] - J[1]) / d)
    x0 = np.array(_bowl_vars(cs, F), float)
    if nudge:                                      # exploration only (build/r091/H1b/tools): a different start
        for k, v in nudge.items():
            x0[k] += v
    scale = np.array([0.2, 30, 20, 30, 30, 20, 30, 30, 20, 0.2, 30, 20, 20, 30, 30, 20, 10, 30, 30, 20], float)
    run = bowl_run(P, F)
    target = np.array(BOWL_M)
    S = np.array(BOWL_S)
    work = [[list(q) for q in R] for R in cs]

    import parts as _PARTS
    jn = tuple(P[F["join"]][:2])

    def res(x):
        x = np.array(x, float)
        x[8] = x0[8]                                # the bottom join is a branch's crotch: parts.LEAVE, kept
        _bowl_set(work, F, x, uJ)
        s, th, hy = bowl_profile(work, run, M=60)
        top = th >= 0.98 * th.max()
        tg = LD.HAIR + np.interp(s, S, target) * (LD.ROUND - LD.HAIR)
        m = (s >= BOWL_FIT[0]) & (s <= BOWL_FIT[1])
        r = list((th[m] - tg[m]) / LD.ROUND * 6)
        r.append((th.max() - LD.ROUND) / LD.ROUND * 10)
        w_ = np.exp((th - th.max()) / 0.3)            # the widest place's height, smooth (a soft arg-max)
        r.append(20 * (float((hy * w_).sum() / w_.sum()) - BOWL_WIDEST_AT))
        Pw, Cw = work
        for Q, nd in ((Pw, F["left"]), (Pw, F["bot"]), (Cw, F["cl"]), (Cw, F["cb"])):
            k = ratio_at(Q, nd) or 1
            r.append(math.log(k) * 3)
        # handles inside their boxes: a share of the quarter's reach over 0.92 or under 0.30 is penalised
        for Q in (Pw, Cw):
            for kind, idx in segs(Q):
                if kind != "C":
                    continue
                m_ = _meet(Q, idx)
                for nd, h in ((idx[0], idx[1]), (idx[3], idx[2])):
                    if m_ is None:
                        r.append(0.0)
                        continue
                    dm = math.hypot(m_[0] - Q[nd][0], m_[1] - Q[nd][1])
                    dh = math.hypot(Q[h][0] - Q[nd][0], Q[h][1] - Q[nd][1])
                    sh = dh / max(dm, 1e-6)
                    r.append(10 * max(0.0, sh - 0.92) + 10 * max(0.0, 0.30 - sh))
        # the top an arc from the join: the outer curve's and the counter's radius at the stem at most TOP_R x-heights
        for Q, nd in ((Pw, F["top"]), (Cw, F["corner"])):
            q_ = [j for k, j in segs(Q) if k == "C" and nd in (j[0], j[3])][0]
            k0 = abs(end_k(xy(Q, q_), q_[3] == nd))
            r.append(10 * max(0.0, math.log(1 / (TOP_R * xh) / max(k0, 1e-9))))
        # the counter leaves the stem eased (R2), and no curve of the bowl has a flat place inside it
        r.append(20 * max(0.0, ease_at(Cw, F["c_st"], 0) - EASE_AIM))
        for Q, idx in [(Pw, j) for k, j in segs(Pw) if k == "C" and j[0] in run and j[3] in run] + \
                      [(Cw, j) for k, j in segs(Cw) if k == "C"]:
            r.append(5 * _valley(xy(Q, idx)))
        r += list(0.03 * (x - x0) / scale)
        # the bottom stroke at the two bottom extremes stays a stroke in the masters' reading: under bold.DIAG_THICK
        # (a level pair that thick, found by the scan, is taken for a blob and dropped; H1b full-2: Bold a's bowl
        # bottom lost its law, the join fell 21 units and a 8.9 curvature jump grew at the bottom node)
        r.append(10 * max(0.0, (x[16] - Pw[F["bot"]][1]) - BOTTOM_MAX))
        tn = _PARTS.true_neck_at(_glyph(work), jn[0], jn[1])   # and its true neck parts.NECK_BRANCH
        r.append(1.0 * ((tn if tn is not None else 0) - _PARTS.NECK_BRANCH))
        r += [JOIN_TURN * (x[0] - x0[0]), JOIN_TURN * (x[9] - x0[9])]   # the joins' directions at the stem: near the frame's
        return np.array(r)
    # the solve from the drawing and from ROUND_START's shares of the frame (the landscape has more than one
    # valley: build/r091/H1b/tools/starts*.py); the lower cost is kept
    sols = []
    lens = (1, 3, 4, 6, 7, 8, 10, 13, 14, 17, 18, 19)          # handle lengths: at least 8 units
    lb_ = np.array([8.0 if i in lens else -np.inf for i in range(len(x0))])
    for st in (x0, _bowl_start(cs, F, x0)):
        st = np.maximum(np.array(st, float), lb_ + 1e-6)
        sols.append(least_squares(res, st, x_scale=scale, diff_step=1e-3, max_nfev=600, ftol=1e-10, xtol=1e-10,
                                  gtol=1e-10, bounds=(lb_, np.full(len(x0), np.inf))))
    sol = min(sols, key=lambda r: r.cost)
    sol.x[8] = x0[8]
    _bowl_set(cs, F, sol.x, uJ)
    round_all(cs)
    # one curvature across each smooth node after rounding: the free side's handle at the node solved again
    for Q, nd in ((cs[0], F["left"]), (cs[0], F["bot"]), (cs[1], F["cl"]), (cs[1], F["cb"])):
        qs = [j for k, j in segs(Q) if k == "C" and nd in (j[0], j[3])]
        if len(qs) == 2 and (ratio_at(Q, nd) or 1) > 1.05:
            T1 = [list(q) for q in Q]
            solve_g2(T1, nd, qs[0], qs[1])
            for q in T1:
                q[0], q[1] = round(q[0]), round(q[1])
            if (ratio_at(T1, nd) or 9) < (ratio_at(Q, nd) or 1):
                Q[:] = T1
    after = bowl_readings(cs, F)
    faults = _E._faults("a", [[tuple(q) for q in R] for R in cs])[0]
    put(g, cs)
    if verbose:
        return before, after, dict(base_faults), dict(faults), sol
    return (f"a's bowl round: widest {before['widest']} at {before['at_height']} of the height > {after['widest']} at "
            f"{after['at_height']}; jumps {after['jumps']}; faults {dict(base_faults)} > {dict(faults)}")


# ------------------------------------------------------------------------------------------------ R6c: a's bowl, shape

# 0.91 (H1c, E10; owner: "the lowercase a curve doesnt look super smooth with the thick to thin transition, it should
# look more round like serrrif typeface"). R6b fitted the stroke's thickness along the bowl and left its SHAPE a
# teardrop: the top left the stem nearly level (9 degrees) and turned all along one long sweep to an outer left
# extreme low in the bowl (0.34 of its height), the counter a wedge pointed at its top right with its left extreme at
# 0.26 of its height. The references' bowls (Serrif 400, Crimson Pro, Libertinus; numbers only,
# build/r091/H1c/meas/shape.txt) leave the stem at 18 to 31 degrees, run near their tangent and turn in a shoulder
# into a real left side (the upper quarter's squareness on the box of its two tangents 0.83 to 0.99), the outer
# left extreme at 0.39 to 0.43 of the bowl's height, the counter's at 0.35 to 0.45 of its own, the lower quarters at
# 0.70 to 0.75. R6c solves R6b's same twenty variables (the frame, the joins on the stem, the left x, the overshoot and
# the bottom join's branch handle kept) for SHAPE: the medians below, with R6b's thickness profile kept as a weak
# term (Area's own widths: HAIR to ROUND, the widest near BOWL_WIDEST_AT, rising once and falling once), G2 at the
# four smooth nodes, no flat place, handles inside their boxes (the two upper quarters to BOWL_UP_CAP: a shoulder is
# a long-handled quarter), the counter eased into the stem, the bottom stroke under BOTTOM_MAX, the true neck.
BOWL_SHAPE = dict(left=0.39, c_left=0.37, sq=0.84, c_sq=0.82, leave=17.0, c_leave=14.0, sq_lo=0.72, c_sq_lo=0.715)
BOWL_SHAPE_W = dict(left=25, c_left=25, sq=25, c_sq=25, leave=0.5, c_leave=0.5, sq_lo=60, c_sq_lo=60)
BOWL_PROFILE_W = 1.0              # R6b's profile, kept as a weak term (R6b: 6)
BOWL_AT_W = 30                    # the widest place's height (R6b: 20)
# the curve into the bottom join turns by at least this (sine of the angle between its handle line and its last leg):
# the Light's branch neck lifts the crotch's handle 5 units and bold.no_inflection then cut the bottom's handle 10
# units short (a 1.59 curvature jump at the Light's bottom extreme) where the margin was 0.045 (H1b: 0.094)
BOTTOM_TURN = 0.10
BOWL_UP_CAP = 0.95                # the upper quarters' handles, at most this share of the way to their meeting point


def _tsq(Q, idx):
    m = _meet(Q, idx)
    return square(Q, idx, m) if m else float("nan")


def bowl_shape(cs, F):
    """The bowl's shape readings: the outer and counter left extremes' heights (shares of the bowl's and the counter's
    height), the upper quarters' squareness on the box of their tangents, the lower quarters' on their box, the
    angles (degrees under level) at which the outer edge and the counter leave the stem."""
    P, C = cs
    q1 = [j for k, j in segs(P) if k == "C" and j[3] == F["left"]][0]
    q2 = [j for k, j in segs(P) if k == "C" and j[0] == F["left"]][0]
    cu, cd = F["c_up"], F["c_dn"]
    ymin = min(bez(xy(P, j), t / 40)[1] for k, j in segs(P) if k == "C" and F["bot"] in (j[0], j[3]) for t in range(41))
    cyb = min(bez(xy(C, j), t / 40)[1] for k, j in segs(C) if k == "C" and F["cb"] in (j[0], j[3]) for t in range(41))
    K = C[F["corner"]]
    return dict(left=(P[F["left"]][1] - ymin) / (P[F["top"]][1] - ymin), c_left=(C[F["cl"]][1] - cyb) / (K[1] - cyb),
                sq=_tsq(P, q1), c_sq=_tsq(C, cu), sq_lo=quarter_square(P, q2), c_sq_lo=quarter_square(C, cd),
                leave=math.degrees(math.atan2(P[F["top"]][1] - P[q1[1]][1], P[F["top"]][0] - P[q1[1]][0])),
                c_leave=math.degrees(math.atan2(K[1] - C[cu[2]][1], K[0] - C[cu[2]][0])))


def bowl_a_shape(g, xh=520, verbose=False):
    """R6c: the a's bowl solved to the references' shape (after R6b). -> note"""
    import numpy as np
    from scipy.optimize import least_squares
    import parts as _PARTS
    cs = pts(g)
    if len(cs) < 2:
        return "a: no bowl"
    F = _bowl_frame(cs)
    if F["mid"] is not None:
        return "a: R6b first"
    P = cs[0]
    J = P[F["join"]]
    hq = P[F["q_bot"][2]]
    d = math.hypot(hq[0] - J[0], hq[1] - J[1])
    uJ = ((hq[0] - J[0]) / d, (hq[1] - J[1]) / d)
    x0 = np.array(_bowl_vars(cs, F), float)
    scale = np.array([0.2, 30, 20, 30, 30, 20, 30, 30, 20, 0.2, 30, 20, 20, 30, 30, 20, 10, 30, 30, 20], float)
    run = bowl_run(P, F)
    S, target = np.array(BOWL_S), np.array(BOWL_M)
    work = [[list(q) for q in R] for R in cs]
    jn = tuple(P[F["join"]][:2])
    q1 = [j for k, j in segs(P) if k == "C" and j[3] == F["left"]][0]
    before = bowl_shape(cs, F)

    def res(x):
        x = np.array(x, float)
        x[8] = x0[8]                                # the bottom join is a branch's crotch: parts.LEAVE, kept
        _bowl_set(work, F, x, uJ)
        Pw, Cw = work
        R = bowl_shape(work, F)
        r = [BOWL_SHAPE_W[k] * (R[k] - BOWL_SHAPE[k]) for k in BOWL_SHAPE]
        s, th, hy = bowl_profile(work, run, M=48)
        tg = LD.HAIR + np.interp(s, S, target) * (LD.ROUND - LD.HAIR)
        m = (s >= BOWL_FIT[0]) & (s <= BOWL_FIT[1])
        r += list((th[m] - tg[m]) / LD.ROUND * BOWL_PROFILE_W)
        r.append((th.max() - LD.ROUND) / LD.ROUND * 10)
        w_ = np.exp((th - th.max()) / 0.3)
        r.append(BOWL_AT_W * (float((hy * w_).sum() / w_.sum()) - BOWL_WIDEST_AT))
        i = int(np.argmax(np.where(m, th, -1)))       # the thickness rises once and falls once
        dth = np.diff(th)
        a0, b0 = int(0.12 * len(th)), int(0.92 * len(th))
        r.append(float(np.clip(-dth[a0:i], 0, None).sum()) / 4)
        r.append(float(np.clip(dth[i:b0], 0, None).sum()) / 4)
        for Q, nd in ((Pw, F["left"]), (Pw, F["bot"]), (Cw, F["cl"]), (Cw, F["cb"])):
            r.append(math.log(ratio_at(Q, nd) or 1) * 3)
        for Q in (Pw, Cw):
            for kind, idx in segs(Q):
                if kind != "C":
                    continue
                m_ = _meet(Q, idx)
                cap = BOWL_UP_CAP if idx in (q1, F["c_up"]) else 0.92
                for nd, h in ((idx[0], idx[1]), (idx[3], idx[2])):
                    if m_ is None:
                        r.append(0.0)
                        continue
                    sh = math.hypot(Q[h][0] - Q[nd][0], Q[h][1] - Q[nd][1]) / max(
                        math.hypot(m_[0] - Q[nd][0], m_[1] - Q[nd][1]), 1e-6)
                    r.append(10 * max(0.0, sh - cap) + 10 * max(0.0, 0.30 - sh))
        r.append(20 * max(0.0, ease_at(Cw, F["c_st"], 0) - EASE_AIM))
        for Q, idx in [(Pw, j) for k, j in segs(Pw) if k == "C" and j[0] in run and j[3] in run] + \
                      [(Cw, j) for k, j in segs(Cw) if k == "C"]:
            r.append(5 * _valley(xy(Q, idx)))
        r += list(0.01 * (x - x0) / scale)
        r.append(10 * max(0.0, (x[16] - Pw[F["bot"]][1]) - BOTTOM_MAX))
        tn = _PARTS.true_neck_at(_glyph(work), jn[0], jn[1])
        r.append(1.0 * ((tn if tn is not None else 0) - _PARTS.NECK_BRANCH))
        b0_, b1_, b2_, b3_ = xy(Pw, F["q_bot"])          # the curve into the bottom join keeps turning one way
        u_, w_ = (b2_[0] - b1_[0], b2_[1] - b1_[1]), (b3_[0] - b2_[0], b3_[1] - b2_[1])
        sn = (u_[0] * w_[1] - u_[1] * w_[0]) / max(math.hypot(*u_) * math.hypot(*w_), 1e-9)
        r.append(200 * max(0.0, BOTTOM_TURN - sn))
        return np.array(r)
    lens = (1, 3, 4, 6, 7, 8, 10, 13, 14, 17, 18, 19)          # handle lengths: at least 8 units
    lb_ = np.array([8.0 if i in lens else -np.inf for i in range(len(x0))])
    sol = least_squares(res, np.maximum(x0, lb_ + 1e-6), x_scale=scale, diff_step=1e-3, max_nfev=800, ftol=1e-10,
                        xtol=1e-10, gtol=1e-10, bounds=(lb_, np.full(len(x0), np.inf)))
    sol.x[8] = x0[8]
    _bowl_set(cs, F, sol.x, uJ)
    round_all(cs)
    for Q, nd in ((cs[0], F["left"]), (cs[0], F["bot"]), (cs[1], F["cl"]), (cs[1], F["cb"])):
        qs = [j for k, j in segs(Q) if k == "C" and nd in (j[0], j[3])]
        if len(qs) == 2 and (ratio_at(Q, nd) or 1) > 1.05:
            T1 = [list(q) for q in Q]
            solve_g2(T1, nd, qs[0], qs[1])
            for q in T1:
                q[0], q[1] = round(q[0]), round(q[1])
            if (ratio_at(T1, nd) or 9) < (ratio_at(Q, nd) or 1):
                Q[:] = T1
    after = bowl_shape(cs, F)
    R = bowl_readings(cs, F)
    put(g, cs)
    if verbose:
        return before, after, R, sol
    return ("a's bowl shape: " + ", ".join(f"{k} {before[k]:.3f} > {after[k]:.3f}" for k in BOWL_SHAPE) +
            f"; widest {R['widest']} at {R['at_height']}; jumps {R['jumps']}")


# ------------------------------------------------------------------------------------------------ R4b: B's lower bowl

# 0.91 (H1b, E9; owner on B: "not a big fan of this bottom part"). After R4/R5 the lower bowl's thickest place stood
# at 0.45 of the bowl's height (to the waist): the side quarters' weight sat low, so the bowl sagged. The side nodes
# (outer and counter together) rise and the four side quarters are solved so the thickest place stands at
# B_LOWER_AT of the height (references 0.52 0.61 0.63; brief 0.50-0.55), the bottom stroke leaves its level run in
# one even arc (outer quarter's squareness B_LOWER_SQUARE: the references' 0.72-0.73, the brief's ~0.70: lower, the
# side extreme leaves R5's band on this wide box; its two handles one share of their box sides), the stroke
# thinning monotonely from the side into the bottom hairline and into the waist, the widest kept at its drawing's
# (CAP_ROUND), one curvature across each side node, each side's curvature in R5's band, each curve leaving its
# straight at no more than EASE_AIM of its tightest, the waist quarter at R4's squareness.
B_LOWER_AT = 0.53
B_LOWER_SQUARE = 0.72
B_INNER_BAND = (0.70, 0.76)     # the counter's side quarters (references 0.71-0.75)


def _lower_bowl(cs):
    """B's lower bowl: (outer contour index, its side node, the quarter below, the quarter above; counter contour
    index, its side node, the quarter below, the quarter above)."""
    P = cs[0]
    sd = sorted(side_nodes(P, BOWL_STEM_X), key=lambda i: P[i][1])
    if not sd:
        return None
    o = sd[0]
    S = [j for k, j in segs(P) if k == "C"]
    qo = [j for j in S if o in (j[0], j[3])]
    o_dn = [j for j in qo if P[j[0] if j[3] == o else j[3]][1] < P[o][1]][0]
    o_up = [j for j in qo if j != o_dn][0]
    ci = min(range(1, len(cs)), key=lambda c: min(q[1] for q in cs[c]))
    C = cs[ci]
    sc = side_nodes(C, BOWL_STEM_X)
    if len(sc) != 1:
        return None
    c = sc[0]
    SC = [j for k, j in segs(C) if k == "C"]
    qc = [j for j in SC if c in (j[0], j[3])]
    c_dn = [j for j in qc if C[j[0] if j[3] == c else j[3]][1] < C[c][1]][0]
    c_up = [j for j in qc if j != c_dn][0]
    return dict(o=o, o_dn=o_dn, o_up=o_up, ci=ci, c=c, c_dn=c_dn, c_up=c_up)


def _far(q, node):
    return q[3] if q[0] == node else q[0]


def _corner_of(P, q):
    """A quarter's box corner (where its level and upright tangents meet)."""
    i0, h1, h2, i3 = q
    if level(P, i0, h1):
        return (P[i3][0], P[i0][1])
    return (P[i0][0], P[i3][1])


def lower_readings(cs, Lb, exact=True):
    import numpy as np
    P, C = cs[0], cs[Lb["ci"]]
    lo, wa = _far(Lb["o_dn"], Lb["o"]), _far(Lb["o_up"], Lb["o"])
    n = len(P)
    run = [lo]
    while run[-1] != wa:
        run.append((run[-1] + (1 if Lb["o_dn"][0] == lo else -1)) % n)
    s, th, _hy = bowl_profile(cs, run, M=80)
    E = np.array(_flatten_run(P, run, 30), float)
    L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(E, axis=0).T))])
    y = np.interp(s * L[-1], L, E[:, 1])
    w_ = np.exp((th - th.max()) / 1.0)              # the widest place, smooth (a soft arg-max)
    i = int(np.argmax(th))
    up = all(th[k] <= th[k + 1] + 0.3 for k in range(0, i))
    dn = all(th[k] >= th[k + 1] - 0.3 for k in range(i, len(th) - 1))
    rd = (lambda v, n: round(v, n)) if exact else (lambda v, n: v)
    return dict(widest=rd(float(th.max()), 1), at=rd(float((y * w_).sum() / w_.sum() / P[wa][1]), 3),
                at_peak=round(float(y[i] / P[wa][1]), 3), mono=(up, dn),
                sq_out=(round(quarter_square(P, Lb["o_dn"]), 3), round(square(P, Lb["o_up"], _corner_of(P, Lb["o_up"])), 3)),
                sq_in=(round(quarter_square(C, Lb["c_dn"]), 3), round(quarter_square(C, Lb["c_up"]), 3)),
                g2=(round(ratio_at(P, Lb["o"]) or 1, 3), round(ratio_at(C, Lb["c"]) or 1, 3)),
                side=[rd(side_extreme_ratio(P, q, Lb["o"]), 3) for q in (Lb["o_dn"], Lb["o_up"])] +
                     [rd(side_extreme_ratio(C, q, Lb["c"]), 3) for q in (Lb["c_dn"], Lb["c_up"])],
                ease=(rd(ease_at(P, Lb["o_dn"], 0 if Lb["o_dn"][0] == lo else 3), 3),
                      rd(ease_at(C, Lb["c_dn"], 0 if Lb["c_dn"][0] != Lb["c"] else 3), 3)),
                nodes=(tuple(P[Lb["o"]][:2]), tuple(C[Lb["c"]][:2])), run=run)


def _hvec(P, node, h):
    d = (P[h][0] - P[node][0], P[h][1] - P[node][1])
    L = math.hypot(*d)
    return (d[0] / L, d[1] / L), L


def lower_bowl(cs, verbose=False):
    """R4b on B's drawing (cs changed in place). -> (before, after) readings, or None."""
    import numpy as np
    from scipy.optimize import least_squares
    Lb = _lower_bowl(cs)
    if Lb is None:
        return None
    before = lower_readings(cs, Lb)
    P, C = cs[0], cs[Lb["ci"]]
    o, c = Lb["o"], Lb["c"]
    # the free handles: (contour, node, handle) with the node's own move (the side nodes rise and fall with theirs)
    hs = []
    for Q, q, node in ((P, Lb["o_dn"], o), (P, Lb["o_up"], o), (C, Lb["c_dn"], c), (C, Lb["c_up"], c)):
        for nd in (q[0], q[3]):
            h = q[1] if nd == q[0] else q[2]
            u, L = _hvec(Q, nd, h)
            hs.append((Q, nd, h, u, L))
    x0 = np.array([P[o][1], C[c][1]] + [1.0] * len(hs))
    scale = np.array([10, 10] + [0.1] * len(hs))
    sq_up0 = (square(P, Lb["o_up"], _corner_of(P, Lb["o_up"])), quarter_square(C, Lb["c_up"]))
    sq_in_dn0 = quarter_square(C, Lb["c_dn"])
    wide0 = before["widest"]
    lo = _far(Lb["o_dn"], o)
    lo_c = _far(Lb["c_dn"], c)

    def apply(x):
        P[o][1], C[c][1] = x[0], x[1]
        for (Q, nd, h, u, L), f in zip(hs, x[2:]):
            Q[h][0], Q[h][1] = Q[nd][0] + u[0] * L * f, Q[nd][1] + u[1] * L * f

    def res(x):
        apply(x)
        r = []
        R = lower_readings(cs, Lb, exact=False)
        r.append(20 * (R["at"] - B_LOWER_AT))
        r.append(10 * (R["widest"] - wide0) / wide0)
        r.append(30 * (quarter_square(P, Lb["o_dn"]) - B_LOWER_SQUARE))
        sl, su = shares(P, Lb["o_dn"], 0 if level(P, Lb["o_dn"][0], Lb["o_dn"][1]) else 3)
        r.append(5 * math.log(max(sl, 1e-3) / max(su, 1e-3)))     # one even arc: its two handles one share
        r.append(10 * (square(P, Lb["o_up"], _corner_of(P, Lb["o_up"])) - max(sq_up0[0], WAIST_AIMS[0])))
        for v in (quarter_square(C, Lb["c_dn"]), quarter_square(C, Lb["c_up"])):
            r.append(10 * (max(0.0, v - B_INNER_BAND[1]) + max(0.0, B_INNER_BAND[0] - v)))
        r.append(3 * math.log(ratio_at(P, o) or 1))
        r.append(3 * math.log(ratio_at(C, c) or 1))
        for v in R["side"]:
            r.append(30 * (max(0.0, v - SIDE_BAND[1]) + max(0.0, SIDE_BAND[0] - v)))
        for Q, nd, h, u, L in hs:                   # no handle past 0.95 of the way to its meeting point
            q = [j for k, j in segs(Q) if k == "C" and h in j][0]
            m_ = _meet(Q, q)
            if m_ is not None:
                dm = math.hypot(m_[0] - Q[nd][0], m_[1] - Q[nd][1])
                dh = math.hypot(Q[h][0] - Q[nd][0], Q[h][1] - Q[nd][1])
                r.append(30 * max(0.0, dh / max(dm, 1e-6) - 0.95))
        r.append(20 * max(0.0, R["ease"][0] - EASE_AIM))
        r.append(20 * max(0.0, R["ease"][1] - EASE_AIM))
        for Q, q in ((P, Lb["o_dn"]), (P, Lb["o_up"]), (C, Lb["c_dn"]), (C, Lb["c_up"])):
            r.append(5 * _valley(xy(Q, q)))
        r += list(0.03 * (x - x0) / scale)
        return np.array(r)
    sol = least_squares(res, x0, x_scale=scale, diff_step=1e-3, max_nfev=400, ftol=1e-10, xtol=1e-10, gtol=1e-10)
    apply(sol.x)
    round_all(cs)
    for Q, nd in ((P, o), (C, c)):                  # one curvature across the side node after rounding
        qs = [j for k, j in segs(Q) if k == "C" and nd in (j[0], j[3])]
        if (ratio_at(Q, nd) or 1) > 1.05:
            T1 = [list(q) for q in Q]
            solve_g2(T1, nd, qs[0], qs[1])
            for q in T1:
                q[0], q[1] = round(q[0]), round(q[1])
            if (ratio_at(T1, nd) or 9) < (ratio_at(Q, nd) or 1):
                Q[:] = T1
    after = lower_readings(cs, Lb)
    return (before, after, sol) if verbose else (before, after)


# ------------------------------------------------------------------------------------------------ a part at another scale

def carry_scaled(font, base, old, new, name, tol=8.0):
    """`name` holds `base`'s contours scaled (and lightened: ª is a at charset.SUP_SCALE, CLEAN.lighten after): each
    of its contours that is `base`'s old contour at one scale and offset (the median point within `tol` units, a
    rotated start allowed)
    takes the change at that scale: a moved point moves by the scaled move, a run of new points (a part whose nodes
    changed in number) is the new run scaled, offset as the unchanged points either side were. -> note"""
    import numpy as np
    if name not in font:
        return f"{name}: none"
    G = pts(font[name])
    done = []
    for O, N in zip(old, new):
        if O == N:
            continue
        for gi, Q in enumerate(G):
            if len(Q) != len(O):
                continue
            for r in range(len(Q)):
                R = Q[r:] + Q[:r]
                if [q[2] for q in R] != [q[2] for q in O]:
                    continue
                A = np.array([q[:2] for q in O], float)
                B = np.array([q[:2] for q in R], float)
                Am, Bm = A.mean(0), B.mean(0)
                sc = float(((A - Am) * (B - Bm)).sum() / ((A - Am) ** 2).sum())
                off = Bm - sc * Am
                if float(np.median(np.sqrt(((sc * A + off - B) ** 2).sum(1)))) > tol:
                    continue
                if [q[2] for q in O] == [q[2] for q in N]:
                    R2 = [[q[0] + sc * (n[0] - o[0]), q[1] + sc * (n[1] - o[1]), q[2], q[3]] for q, o, n in zip(R, O, N)]
                else:
                    p = 0
                    while O[p] == N[p]:
                        p += 1
                    k = 0
                    while O[-1 - k] == N[-1 - k]:
                        k += 1
                    res_ = [np.array(R[i][:2]) - (sc * A[i] + off) for i in (p - 1, len(O) - k)]
                    d = (res_[0] + res_[1]) / 2
                    win = [[sc * n[0] + off[0] + d[0], sc * n[1] + off[1] + d[1], n[2], n[3]] for n in N[p:len(N) - k]]
                    R2 = [list(q) for q in R[:p]] + win + [list(q) for q in R[len(O) - k:]]
                G[gi] = R2[-r:] + R2[:-r] if r else R2       # the contour's own start again
                done.append((gi, round(sc, 3)))
                break
            else:
                continue
            break
    round_all(G)
    put(font[name], G)
    return f"{name}: {base}'s change at scale {done}"
