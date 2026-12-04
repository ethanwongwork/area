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
        for kind, O, N in jobs:
            for P in cs:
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
        notes.append(f"a's bowl carried to {carry(font, 'a', old, pts(font['a']), skip={'a'})}")
    for name in BOWLS:
        if name not in font:
            continue
        g = font[name]
        old = pts(g)
        cs = pts(g)
        if name in FOOT_NAMES:
            notes.append(f"{name}: foot {foot_glyph(cs)}")
        notes.append(f"{name}: bowls {bowls_glyph(cs, name)}")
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
