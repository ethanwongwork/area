"""Area Serif 0.93 (C1): the curve tidy, last of the outline rules, in the Regular and in every master.

Owner, 2026-12-07: "its 90% of the way there ... it needs a sharp eye and careful typographer to fine tune the curves
and adjust the bezier curves to make the set feel more smooth, simple, cohesive and professional ... looking very
closely you can see the small inconsistencies, the unevenness, the wonky curves ... verify the curves and points for
each glyph are correct ... no need to make drastic changes."

The faults are read as r093 A1's independent audit reads them (typeaudit.py: the same tests, here on the UFO's own
cubic points, `faults`), and each is mended by the smallest of the moves the brief allows, in this order:
  kink        a smooth node, or a straight running into a curve, 0.5 to 2 degrees off one line: the shorter handle
              (or the curve's handle, at a straight) turned onto the other's line, its length kept.
  over        a handle past the point where the two handles' lines meet (tension over 1; both: the handles cross):
              both handles slid along their own lines (the long one in to TENSION_MAX or less, the other out to
              keep the curve), so the curve's ends, their directions and the outline within MOVE_MAX stay.
  retracted   a handle of no length on a curve over 15 units: drawn out along its node's tangent.
  axis        a smooth node whose tangent is 0.15 to 3 degrees off level or upright (handle-off-axis), or a straight
              0.05 to 2 degrees off (line-off-axis): put on its axis exactly (a straight by its end that sets no
              extreme, the smooth nodes at its ends turning with it).
  extreme     a curve passing a level or upright extreme more than a unit beyond its nodes, near one of them
              (missing-extremum): that node's handles put on the axis, so the extreme is the node.
  jump        a join where the curvature jumps over JUMP_MAX times (A1's G2 breaks past 100x: a curve run dead
              straight into a soft corner): the curve's end handle shortened along its line so it carries a little
              bend into the corner.
  flat        (the Regular only, `structural`) a curve whose handles lie within half a unit of its chord: a line.
  split       (the Regular only, named glyphs) a node added at an extreme that no handle move can reach.
Every move is whole units; a glyph's candidate is kept only where (a) the fault it mends is gone, (b) no other test
of the audit reads a fault more on that contour (kinds counted one by one), (c) curvecheck and economy's fault counts
read nothing more on the glyph, (d) the outline stays within MOVE_MAX of the drawing before (3 in the Bold), and (e)
the glyph's bounds are unchanged (advances and side bearings follow). The held shapes are not touched (HELD)."""
import math

import numpy as np

TENSION_MAX = 0.97      # under the meeting point, with room for whole-unit rounding
MOVE_MAX = 2.0          # the brief: the silhouette within 2 units of the drawing before
MOVE_MAX_BOLD = 3.0     # (the Bold 3)
JUMP_MAX = 100.0        # A1's G2 breaks past this are a straight run into a corner (the soft corners' own 20-70 stay)
KINK_LO, KINK_HI = 0.5, 2.0       # typeaudit's kink (its soft-corner, 2 to 10, is a corner: left alone)
AXIS_LO, AXIS_HI = 0.15, 3.0      # typeaudit's handle-off-axis
LINE_LO, LINE_HI = 0.05, 2.0      # typeaudit's line-off-axis
EXT_MIN = 0.5           # typeaudit's missing extremum (half a unit past the nodes)
# held (the brief): the owner's forms and the decisions economy.HELD keeps; g.ss02's tail; the arrows; x's serif ends;
# e's bar; 7's diagonal; zero's sides; and @ and § (S1's, tails pass); the ampersand's form; partialdiff
HELD = {"ampersand", "partialdiff", "six", "nine", "sixsuperior", "sixinferior", "ninesuperior", "nineinferior",
        "six.tf", "nine.tf", "g.ss02", "uni0261", "x", "e", "seven", "seven.tf", "zero", "zero.tf", "at", "section",
        "arrowboth", "arrowdown", "arrowleft", "arrowright", "arrowup", "arrowupdn", "uni2196", "uni2197", "uni2198",
        "uni2199", "uni21B5", "uni21E4", "uni21E5", "uni21E7", "uni21EA", "question", "questiondown",
        "astroke", "tdiagonalstroke"}   # their strokes' cut ends: turning the line would turn the cut
# the kinds mended, by typeaudit's names
KINDS = ("kink", "handles-cross", "overextended-handle", "retracted-handle", "handle-off-axis", "line-off-axis",
         "missing-extremum", "curvature-jump", "flat-curve", "tiny-segment")


# ------------------------------------------------------------------------------------------------ geometry
def _bez(p, t):
    u = 1 - t
    return u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3]


def _d1(p, t):
    u = 1 - t
    return 3 * u * u * (p[1] - p[0]) + 6 * u * t * (p[2] - p[1]) + 3 * t * t * (p[3] - p[2])


def _d2(p, t):
    return 6 * (1 - t) * (p[2] - 2 * p[1] + p[0]) + 6 * t * (p[3] - 2 * p[2] + p[1])


def _cross(a, b):
    return a[0] * b[1] - a[1] * b[0]


def _curv(p, t):
    a, b = _d1(p, t), _d2(p, t)
    n = math.hypot(*a)
    return 0.0 if n < 1e-9 else _cross(a, b) / n ** 3


def _ang(a, b):
    na, nb = math.hypot(*a), math.hypot(*b)
    if na < 1e-9 or nb < 1e-9:
        return 0.0
    c = max(-1.0, min(1.0, (a[0] * b[0] + a[1] * b[1]) / (na * nb)))
    return math.degrees(math.acos(c))


def _qroots(a, b, c):
    if abs(a) < 1e-12:
        return [] if abs(b) < 1e-12 else [-c / b]
    D = b * b - 4 * a * c
    if D < 0:
        return []
    r = math.sqrt(D)
    return [(-b + r) / (2 * a), (-b - r) / (2 * a)]


def _droots(p, ax):
    p0, c1, c2, p3 = (q[ax] for q in p)
    return _qroots(-p0 + 3 * c1 - 3 * c2 + p3, 2 * (p0 - 2 * c1 + c2), c1 - p0)


def _seglen(s):
    if s[0] == "L":
        return math.dist(s[1][0], s[1][1])
    p = s[1]
    pts = [_bez(p, t) for t in np.linspace(0, 1, 17)]
    return float(sum(np.hypot(*(pts[i + 1] - pts[i])) for i in range(16)))


def _dline(p, a, b):
    ab = b - a
    n = math.hypot(*ab)
    return math.hypot(*(p - a)) if n < 1e-9 else abs(_cross(ab, p - a)) / n


def _meet(p0, d, p3, e):
    den = _cross(d, e)
    if abs(den) < 1e-9:
        return None
    return p0 + d * (_cross(p3 - p0, e) / den)


# ------------------------------------------------------------------------------------------------ a contour's segments
def segments(P):
    """[(kind 'L' | 'C', np points, [point indices])] in drawing order; lines of no length dropped (as a pen does)."""
    n = len(P)
    first = next(i for i, q in enumerate(P) if q[2])
    out, buf, prev = [], [], first
    for k in range(1, n + 1):
        i = (first + k) % n
        if P[i][2] is None:
            buf.append(i)
            continue
        if len(buf) == 2:
            out.append(("C", np.array([P[prev][:2], P[buf[0]][:2], P[buf[1]][:2], P[i][:2]], float), [prev] + buf + [i]))
        elif (P[prev][0], P[prev][1]) != (P[i][0], P[i][1]):
            out.append(("L", np.array([P[prev][:2], P[i][:2]], float), [prev, i]))
        prev, buf = i, []
    return out


def _tan_start(s):
    pts = s[1]
    for q in pts[1:]:
        v = q - pts[0]
        if math.hypot(*v) > 1e-6:
            return v
    return np.zeros(2)


def _tan_end(s):
    pts = s[1]
    for q in pts[-2::-1]:
        v = pts[-1] - q
        if math.hypot(*v) > 1e-6:
            return v
    return np.zeros(2)


def faults(P, zones=(), upm=1000):
    """typeaudit's tests (A1, audit_glyph) on one closed cubic contour: [(kind, key, value, where)]. key names the
    place by point indices, so a fault can be followed through a move; where is (x, y) as typeaudit prints it."""
    out = []
    S = segments(P)
    n = len(S)
    for k, s in enumerate(S):
        L = _seglen(s)
        idx = tuple(s[2])
        if L < 2:
            out.append(("tiny-segment", idx, L, tuple(s[1][0])))
        if s[0] == "L":
            d = s[1][1] - s[1][0]
            a = math.degrees(math.atan2(abs(d[1]), abs(d[0])))
            off = min(a, 90 - a)
            if LINE_LO < off < LINE_HI and L > 20:
                out.append(("line-off-axis", idx, off, tuple((s[1][0] + s[1][1]) / 2)))
        else:
            p = s[1]
            p0, c1, c2, p3 = p
            dev = max(_dline(c1, p0, p3), _dline(c2, p0, p3))
            if dev < 0.5 and L > 4:
                out.append(("flat-curve", idx, dev, tuple(_bez(p, .5))))
            h1, h2 = math.hypot(*(c1 - p0)), math.hypot(*(p3 - c2))
            if (h1 < 0.5) != (h2 < 0.5) and L > 15:
                out.append(("retracted-handle", idx, 0.0, tuple(p0 if h1 < 0.5 else p3)))
            I = _meet(p0, c1 - p0, p3, c2 - p3)
            if I is not None and h1 > 0.5 and h2 > 0.5:
                dI1, dI2 = math.hypot(*(I - p0)), math.hypot(*(I - p3))
                if np.dot(I - p0, c1 - p0) > 0 and np.dot(I - p3, c2 - p3) > 0 and dI1 > 0 and dI2 > 0:
                    ta, tb = h1 / dI1, h2 / dI2
                    if ta > 1.0 and tb > 1.0:
                        out.append(("handles-cross", idx, max(ta, tb), tuple(_bez(p, .5))))
                    elif ta > 1.0 or tb > 1.0:
                        out.append(("overextended-handle", idx, max(ta, tb), tuple(p0 if ta > 1 else p3)))
                    elif abs(ta - tb) > 0.3:
                        out.append(("unbalanced-tension", idx, abs(ta - tb), tuple(_bez(p, .5))))
            for ax in (0, 1):
                for t in _droots(p, ax):
                    if .02 < t < .98:
                        v = _bez(p, t)[ax]
                        e0, e1 = sorted((p0[ax], p3[ax]))
                        over = max(e0 - v, v - e1)
                        if over > EXT_MIN:
                            out.append(("missing-extremum", idx + (ax,), over, tuple(_bez(p, t))))
            ch = p3 - p0
            s1, s2 = _cross(ch, c1 - p0), _cross(ch, c2 - p0)
            nc = max(math.hypot(*ch), 1e-9)
            if s1 * s2 < 0 and min(abs(s1), abs(s2)) / nc > 1.0:
                out.append(("inflection", idx, 0.0, tuple(_bez(p, .5))))
        nx = S[(k + 1) % n]
        tin, tout = _tan_end(s), _tan_start(nx)
        ang = _ang(tin, tout)
        hmin = min(math.hypot(*tin), math.hypot(*tout))
        tol = max(KINK_LO, math.degrees(math.atan2(0.75, hmin)) if hmin > 0 else 90)
        node = s[2][-1]
        Pn = s[1][-1]
        if s[0] == "L" and nx[0] == "L":
            pass
        elif tol < ang < 10:
            out.append(("kink" if ang <= 2 else "soft-corner", (node,), ang, tuple(Pn)))
        elif ang <= tol:
            d = tout if math.hypot(*tout) > 0 else tin
            da = math.degrees(math.atan2(abs(d[1]), abs(d[0])))
            off = min(da, 90 - da)
            if AXIS_LO < off < AXIS_HI and hmin > 15:
                out.append(("handle-off-axis", (node,), off, tuple(Pn)))
            if s[0] == "C" and nx[0] == "C":
                k1, k2 = abs(_curv(s[1], 1.0)), abs(_curv(nx[1], 0.0))
                hi, lo = max(k1, k2), min(k1, k2) + 1 / (5 * upm)
                if hi > 1 / upm and hi / lo > 4:
                    out.append(("curvature-jump", (node,), hi / lo, tuple(Pn)))
        horiz = any(abs(v[1]) < 0.05 * max(1e-9, math.hypot(*v)) for v in (tin, tout) if math.hypot(*v) > 0)
        for z in (zones if horiz else ()):
            if 0.5 < abs(Pn[1] - z) <= 2.5:
                out.append(("near-zone", (node,), abs(Pn[1] - z), tuple(Pn)))
                break
    return out


def _count(F):
    from collections import Counter
    c = Counter(f[0] for f in F)
    c["missing-extremum-1u"] = sum(1 for f in F if f[0] == "missing-extremum" and f[2] > 1.0)
    return c


# ------------------------------------------------------------------------------------------------ point helpers
def _xy(P, i):
    return np.array(P[i][:2], float)


def _set(Q, i, xy):
    q = Q[i]
    Q[i] = (int(round(xy[0])), int(round(xy[1]))) + tuple(q[2:])


def _lattice(origin, target, d=None, r=1):
    """Whole-unit points within r of target; leaving origin along d (unit) first, then nearest."""
    out = []
    for ox in range(-r, r + 1):
        for oy in range(-r, r + 1):
            c = (round(target[0]) + ox, round(target[1]) + oy)
            v = np.array(c, float) - origin
            if math.hypot(*v) < 1:
                continue
            dev = _ang(d, v) if d is not None else 0.0
            out.append((round(dev, 3), math.dist(c, target), c))
    out.sort()
    return [c for *_x, c in out]


def _on_line(origin, u, L, slack=0.25, tol=0.3, k=3):
    """Whole-unit points that leave origin along the unit direction u within tol degrees, their length within slack
    (a share) of L, nearest L first: a handle slid along its own line without turning it."""
    out = []
    lo, hi = max(1.0, L * (1 - slack)), L * (1 + slack)
    steps = int(math.ceil(hi - lo)) * 2 + 2
    seen = set()
    for t in np.linspace(lo, hi, max(steps, 3)):
        q = origin + u * t
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                c = (int(round(q[0])) + ox, int(round(q[1])) + oy)
                if c in seen:
                    continue
                seen.add(c)
                v = np.array(c, float) - origin
                lv = math.hypot(*v)
                if lv < 1 or not lo - 1 <= lv <= hi + 1:
                    continue
                dv = _ang(u, v)
                if dv <= tol:
                    out.append((abs(lv - L), dv, c))
    out.sort()
    return [c for *_x, c in out[:k]]


def _rot_to(origin, q, d):
    """q turned about origin onto the unit direction d, its length kept."""
    L = math.hypot(*(np.array(q, float) - origin))
    return origin + d * L


def _neighbours(P, i):
    m = len(P)
    return (i - 1) % m, (i + 1) % m


def _other_handle(P, node, handle):
    """The handle on node's other side, if that side is a curve (an off-curve point next to the node)."""
    a, b = _neighbours(P, node)
    o = b if handle == a else a
    return o if P[o][2] is None else None


def _line_dir_at(P, node, handle):
    """Where the node's other side is a straight: the unit direction from the node away from it (the tangent a
    handle at the node must keep); None if that side is a curve."""
    a, b = _neighbours(P, node)
    o = b if handle == a else a
    if P[o][2] is None:
        return None
    if o == b and P[o][2] != "line":       # the next segment is a curve whose first handle is ... (no handle: none)
        return None
    if o == a and P[node][2] != "line":
        return None
    v = _xy(P, node) - _xy(P, o)
    L = math.hypot(*v)
    return None if L < 1e-9 else v / L


# ------------------------------------------------------------------------------------------------ candidates
def _turn_pair(P, node, d, keep_line=True):
    """Both of node's handles turned onto the unit tangent d (the out-handle along d, the in-handle against it),
    lengths kept. Returns [Q] (several whole-unit roundings)."""
    a, b = _neighbours(P, node)
    p = _xy(P, node)
    hs = [(h, s) for h, s in ((a, -1), (b, 1)) if P[h][2] is None]
    if not hs:
        return []
    opts = []
    for h, s in hs:
        tgt = _rot_to(p, _xy(P, h), d * s)
        opts.append((h, _lattice(p, tgt, d * s)[:3]))
    out = []
    for c0 in opts[0][1]:
        if len(opts) == 1:
            Q = list(P)
            _set(Q, opts[0][0], c0)
            out.append(Q)
            continue
        for c1 in opts[1][1]:
            Q = list(P)
            _set(Q, opts[0][0], c0)
            _set(Q, opts[1][0], c1)
            out.append(Q)
    return out


def cand_kink(P, node):
    """The handles at node on one line: onto a straight's line, else the shorter onto the longer's."""
    a, b = _neighbours(P, node)
    p = _xy(P, node)
    out = []
    for h in (a, b):
        if P[h][2] is not None:
            continue
        d = _line_dir_at(P, node, h)
        s = 1 if h == b else -1
        if d is not None:                                   # a straight on the other side
            for c in _lattice(p, _rot_to(p, _xy(P, h), d * s), d * s)[:4]:
                Q = list(P)
                _set(Q, h, c)
                out.append(Q)
    if P[a][2] is None and P[b][2] is None:
        va, vb = p - _xy(P, a), _xy(P, b) - p
        la, lb = math.hypot(*va), math.hypot(*vb)
        if la > 1e-9 and lb > 1e-9:
            for d in (va / la, vb / lb, (va / la + vb / lb) / np.linalg.norm(va / la + vb / lb)):
                out += _turn_pair(P, node, d)
    return out


def cand_axis(P, node):
    """The smooth node's tangent put level or upright exactly."""
    a, b = _neighbours(P, node)
    p = _xy(P, node)
    vs = [p - _xy(P, a), _xy(P, b) - p]
    v = next((x for x in vs[::-1] if math.hypot(*x) > 1e-9), None)
    if v is None:
        return []
    d = np.array([0.0, math.copysign(1, v[1])]) if abs(v[1]) > abs(v[0]) else np.array([math.copysign(1, v[0]), 0.0])
    out = []
    if P[a][2] is None or P[b][2] is None:
        out += _turn_pair(P, node, d)
    return out


def _move_node(P, i, dxy):
    """A node moved with its own handles."""
    Q = list(P)
    for j in (i,) + _neighbours(P, i):
        if j == i or P[j][2] is None:
            q = Q[j]
            Q[j] = (q[0] + dxy[0], q[1] + dxy[1]) + tuple(q[2:])
    return Q


def cand_line(P, idx):
    """A straight 0.05 to 2 degrees off its axis put on it, by either end (the end's handles moving with it), the
    smooth nodes at its two ends turned onto the axis."""
    i0, i3 = idx
    A, B = _xy(P, i0), _xy(P, i3)
    d = B - A
    vert = abs(d[1]) > abs(d[0])
    out = []
    for mv, fix in ((i3, A), (i0, B)):
        cur = _xy(P, mv)
        tgt = np.array([fix[0], cur[1]]) if vert else np.array([cur[0], fix[1]])
        dxy = (int(round(tgt[0] - cur[0])), int(round(tgt[1] - cur[1])))
        if dxy == (0, 0):
            continue
        Q = _move_node(P, mv, dxy)
        ax = np.array([0.0, math.copysign(1, d[1])]) if vert else np.array([math.copysign(1, d[0]), 0.0])
        alts = [Q]
        for nd in (i0, i3):                                  # the smooth curve at either end leaves along the axis
            nxt = []
            for R in alts:
                a, b = _neighbours(R, nd)
                h = b if nd == i3 else a                     # the handle on the far side of the straight
                if R[h][2] is None:
                    s = 1 if h == b else -1
                    for c in _lattice(_xy(R, nd), _rot_to(_xy(R, nd), _xy(R, h), ax * s), ax * s)[:2]:
                        R2 = list(R)
                        _set(R2, h, c)
                        nxt.append(R2)
                nxt.append(R)
            alts = nxt
        out += alts
    return out


def cand_over(P, idx):
    """Both handles slid along their own lines (lengths only): the long one in to TENSION_MAX or less, the other free,
    the pair that keeps the curve nearest its old path first."""
    i0, h1, h2, i3 = idx
    p0, c1, c2, p3 = (_xy(P, i) for i in idx)
    d0, d3 = c1 - p0, c2 - p3
    l0, l3 = math.hypot(*d0), math.hypot(*d3)
    I = _meet(p0, d0, p3, d3)
    if I is None or l0 < 1e-9 or l3 < 1e-9:
        return []
    D0, D3 = math.dist(I, p0), math.dist(I, p3)
    u0, u3 = d0 / l0, d3 / l3
    ts = np.linspace(0, 1, 33)
    B = np.stack([(1 - ts) ** 3, 3 * (1 - ts) ** 2 * ts, 3 * (1 - ts) * ts ** 2, ts ** 3], 1)
    ref = B @ np.array([p0, c1, c2, p3])
    A = np.linspace(0.15, TENSION_MAX, 42)
    scored = []
    for na in A:
        for nb in A:
            q = np.array([p0, p0 + u0 * na * D0, p3 + u3 * nb * D3, p3])
            pts = B @ q
            # the distance from each old sample to the new polyline (both ways, on the dense samples)
            dmat = np.hypot(pts[:, None, 0] - ref[None, :, 0], pts[:, None, 1] - ref[None, :, 1])
            dev = max(dmat.min(0).max(), dmat.min(1).max())
            scored.append((dev, na, nb))
    scored.sort()
    out = []
    for dev, na, nb in scored[:10]:
        A0 = _on_line(p0, u0, na * D0, 0.12) or _lattice(p0, p0 + u0 * na * D0, u0)[:1]
        A3 = _on_line(p3, u3, nb * D3, 0.12) or _lattice(p3, p3 + u3 * nb * D3, u3)[:1]
        for ca in A0[:2]:
            for cb in A3[:2]:
                Q = list(P)
                _set(Q, h1, ca)
                _set(Q, h2, cb)
                out.append(Q)
    return out


def cand_extreme(P, idx, ax):
    """The extreme brought to the near node: its handles on the axis (both, where it is smooth)."""
    i0, h1, h2, i3 = idx
    p = np.array([_xy(P, i) for i in idx])
    ts = [t for t in _droots(p, ax) if .02 < t < .98]
    if not ts:
        return []
    t = ts[0]
    out = []
    for node, h, near in ((i0, h1, t < 0.6), (i3, h2, t > 0.4)):
        if not near:
            continue
        v = _xy(P, h) - _xy(P, node)
        if math.hypot(*v) < 1e-9:
            continue
        # the extreme in x: the tangent there is upright; in y: level
        d = np.array([0.0, math.copysign(1, v[1])]) if ax == 0 else np.array([math.copysign(1, v[0]), 0.0])
        if _ang(v, d) > 25:
            continue
        s = 1 if h == _neighbours(P, node)[1] else -1
        if P[node][3]:
            out += _turn_pair(P, node, d * s)
        else:
            for c in _lattice(_xy(P, node), _rot_to(_xy(P, node), _xy(P, h), d), d)[:3]:
                Q = list(P)
                _set(Q, h, c)
                out.append(Q)
        # the extreme itself, a unit or two out: the node slid onto it with its handles (the bounds guard decides)
        ext = _bez(p, t)[ax]
        dd = ext - P[node][ax]
        if 0.5 < abs(dd) <= 2.5:
            step = (int(round(dd)), 0) if ax == 0 else (0, int(round(dd)))
            for Q in list(out[-4:]):
                out.append(_move_node(Q, node, step))
    return out


def cand_retracted(P, idx):
    i0, h1, h2, i3 = idx
    p0, c1, c2, p3 = (_xy(P, i) for i in idx)
    out = []
    for node, h, other in ((i0, h1, c2), (i3, h2, c1)):
        if math.dist(_xy(P, h), _xy(P, node)) >= 0.5:
            continue
        p = _xy(P, node)
        o = _other_handle(P, node, h)
        if o is not None and P[node][3]:
            d = p - _xy(P, o)
        else:
            d = (other - p)
        L = math.hypot(*d)
        if L < 1e-9:
            continue
        d = d / L
        chord = math.dist(p0, p3)
        for k in (0.12, 0.2, 0.28, 0.36):
            for c in _lattice(p, p + d * chord * k, d)[:2]:
                Q = list(P)
                _set(Q, h, c)
                out.append(Q)
    return out


def cand_jump(P, node, S):
    """At a join past JUMP_MAX: the flatter side's curve given a little bend into the join: its handle at the node
    shortened along its line, its far handle eased a unit or two off the near handle's line (toward the bend)."""
    a, b = _neighbours(P, node)
    p = _xy(P, node)
    sa = next(s for s in S if s[2][-1] == node)
    sb = next(s for s in S if s[2][0] == node)
    ka, kb = abs(_curv(sa[1], 1.0)), abs(_curv(sb[1], 0.0))
    if ka < kb:
        h, far = sa[2][2], sa[2][1]
    else:
        h, far = sb[2][1], sb[2][2]
    v = _xy(P, h) - p
    L = math.hypot(*v)
    if L < 3:
        return []
    u = v / L
    nrm = np.array([-u[1], u[0]])
    fq = _xy(P, far)
    side = 1 if np.dot(fq - p, nrm) >= 0 else -1           # the far handle's side of the near handle's line
    out = []
    for k in (1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.42, 0.35):
        for off in (0, 1, 2, 3):
            cs_ = (_on_line(p, u, L * k, 0.1)[:1] or _lattice(p, p + u * L * k, u)[:1]) if k != 1.0 else [tuple(int(v_) for v_ in P[h][:2])]
            for c in cs_:
                Q = list(P)
                _set(Q, h, c)
                f2 = fq + nrm * side * off
                Q[far] = (int(round(f2[0])), int(round(f2[1]))) + tuple(P[far][2:])
                if Q != P:
                    out.append(Q)
    return out


def flat_to_line(P, idx):
    """A flat curve as a straight: its two handles go, its end becomes a line node; a node stays smooth only where
    the other side leaves along the new straight."""
    i0, h1, h2, i3 = idx
    Q = [q for k, q in enumerate(P) if k not in (h1, h2)]
    j3 = Q.index(P[i3]) if P[i3] in Q else None
    if j3 is None:
        return None
    Q[j3] = (P[i3][0], P[i3][1], "line", P[i3][3])
    for j in range(len(Q)):                                 # a smooth flag where the two sides do not meet in line
        q = Q[j]
        if q[2] and q[3]:
            a, b = Q[(j - 1) % len(Q)], Q[(j + 1) % len(Q)]
            if _ang((q[0] - a[0], q[1] - a[1]), (b[0] - q[0], b[1] - q[1])) > 3:
                Q[j] = (q[0], q[1], q[2], False)
    return Q


def split_extreme(P, idx, ax):
    """A node at the curve's extreme (de Casteljau), its handles level or upright, whole units."""
    i0, h1, h2, i3 = idx
    p = np.array([_xy(P, i) for i in idx])
    ts = [t for t in _droots(p, ax) if .02 < t < .98]
    if not ts:
        return None
    t = ts[0]
    lerp = lambda a, b: a + (b - a) * t      # noqa: E731
    ab, bc, cd = lerp(p[0], p[1]), lerp(p[1], p[2]), lerp(p[2], p[3])
    abc, bcd = lerp(ab, bc), lerp(bc, cd)
    m = lerp(abc, bcd)
    m = np.round(m)
    if ax == 0:
        abc, bcd = np.array([m[0], abc[1]]), np.array([m[0], bcd[1]])
    else:
        abc, bcd = np.array([abc[0], m[1]]), np.array([bcd[0], m[1]])
    rd = lambda v: (int(round(v[0])), int(round(v[1])))   # noqa: E731
    if min(math.dist(m, p[0]), math.dist(m, p[3])) < 2:
        return None
    new = [rd(ab) + (None, False), rd(abc) + (None, False), rd(m) + ("curve", True), rd(bcd) + (None, False),
           rd(cd) + (None, False)]
    Q = list(P)
    # h1, h2 replaced by the five points (h1 and h2 are consecutive, wrapping allowed)
    if h2 == (h1 + 1) % len(P) and h1 < len(P) - 1:
        return Q[:h1] + new + Q[h1 + 2:]
    return None


# ------------------------------------------------------------------------------------------------ the pass
def _dense(P):
    import economy as E
    return E._outline(P)


def _pdist(A, B):
    """Largest distance from a point of A to the polyline B (numpy, in blocks)."""
    a0, v = B[:-1], B[1:] - B[:-1]
    vv = (v * v).sum(1) + 1e-12
    out = 0.0
    for k in range(0, len(A), 256):
        p = A[k:k + 256][:, None, :]
        t = np.clip(((p - a0[None]) * v[None]).sum(2) / vv[None], 0, 1)
        d = np.hypot(*(a0[None] + v[None] * t[:, :, None] - p).transpose(2, 0, 1)).min(1)
        out = max(out, float(d.max()))
    return out


def _dev(P0, P1):
    """The largest distance between two drawings of one contour, both ways (economy.moved's reading)."""
    import economy as E
    if P0 == P1:
        return 0.0
    A, B = E._outline(P0), E._outline(P1)
    return max(_pdist(A[::2], B), _pdist(B[::2], A))


def _bounds(cs):
    from fontTools.pens.boundsPen import BoundsPen
    pen = BoundsPen(None)
    for P in cs:
        if not any(q[2] for q in P):
            continue
        S = segments(P)
        pen.moveTo(tuple(S[0][1][0]))
        for s in S:
            if s[0] == "L":
                pen.lineTo(tuple(s[1][1]))
            else:
                pen.curveTo(tuple(s[1][1]), tuple(s[1][2]), tuple(s[1][3]))
        pen.closePath()
    return tuple(round(v, 3) for v in pen.bounds) if pen.bounds else None


BOUNDS_TOL = 0.5      # a node put on an extreme rounds it to whole units: the ink's bounds move less than half a unit


def _same_bounds(a, b):
    if a is None or b is None:
        return a == b
    return all(abs(x - y) <= BOUNDS_TOL for x, y in zip(a, b))


def _split_variants(Q, k):
    """The split's whole-unit handles tried a unit either way along their own lines (k: the new node's index), so the
    two halves meet without a jump in curvature or a handle past its meeting."""
    n = len(Q)
    m = np.array(Q[k][:2], float)
    idx = [(k - 2) % n, (k - 1) % n, (k + 1) % n, (k + 2) % n]
    base = [(k - 3) % n, k, k, (k + 3) % n]
    opts = []
    for h, o in zip(idx, base):
        v = np.array(Q[h][:2], float) - np.array(Q[o][:2], float)
        L = math.hypot(*v)
        if L < 1e-9:
            opts.append([Q[h][:2]])
            continue
        u = v / L
        c = [Q[h][:2]]
        for dl in (-1, 1, -2, 2):
            if L + dl >= 1:
                p = np.array(Q[o][:2], float) + u * (L + dl)
                c.append((int(round(p[0])), int(round(p[1]))))
        opts.append(c)
    import itertools
    for combo in itertools.product(*opts):
        R = list(Q)
        for h, c in zip(idx, combo):
            R[h] = (int(c[0]), int(c[1])) + tuple(Q[h][2:])
        yield R


def _better(F0, F1, kind, key):
    """F1 mends the fault (kind, key) and reads no fault of any kind more than F0 (the A1 kinds and the corners).
    A handle brought back inside its meeting point may leave that one curve's tensions unequal (A1's info)."""
    if kind in ("overextended-handle", "handles-cross"):
        F1 = [f for f in F1 if not (f[0] == "unbalanced-tension" and f[1] == key)]
    if kind == "curvature-jump":
        F1 = [f for f in F1 if not (f[0] == "unbalanced-tension" and key[0] in f[1])]
    c0, c1 = _count(F0), _count(F1)
    for k in set(c0) | set(c1):
        if c1[k] > c0[k]:
            return False
    if kind == "curvature-jump":
        v0 = next((f[2] for f in F0 if f[0] == kind and f[1] == key), None)
        v1 = next((f[2] for f in F1 if f[0] == kind and f[1] == key), 0.0)
        return v0 is not None and v1 <= max(JUMP_MAX, v0 / 2) and v1 < 0.9 * v0
    if kind == "missing-extremum":
        return c1["missing-extremum"] < c0["missing-extremum"] or c1["missing-extremum-1u"] < c0["missing-extremum-1u"]
    return c1[kind] < c0[kind]


def _with_ease(cands, f):
    """Each candidate, and the same with its end nodes' curvature evened (economy._ease_node: the node's two handle
    lengths, directions kept), where a move left a smooth node's two sides unequal."""
    import economy as E
    ends = []
    key = f[1]
    if f[0] in ("overextended-handle", "handles-cross", "retracted-handle", "missing-extremum", "curvature-jump"):
        ends = [key[0], key[3]] if len(key) >= 4 else [key[0]]
    elif f[0] in ("kink", "handle-off-axis"):
        ends = [key[0]]
    for Q in cands:
        yield Q
        for i in ends:
            try:
                for R in E._ease_node(Q, i):
                    yield R
                    for j in ends:
                        if j != i:
                            for R2 in E._ease_node(R, j):
                                yield R2
            except Exception:           # noqa: BLE001
                continue


def _cands(P, f, S):
    kind, key = f[0], f[1]
    if kind == "kink":
        return cand_kink(P, key[0])
    if kind == "handle-off-axis":
        return cand_axis(P, key[0])
    if kind == "line-off-axis":
        return cand_line(P, key)
    if kind in ("overextended-handle", "handles-cross"):
        return cand_over(P, key)
    if kind == "retracted-handle":
        return cand_retracted(P, key)
    if kind == "missing-extremum":
        return cand_extreme(P, key[:4], key[4])
    if kind == "curvature-jump":
        return cand_jump(P, key[0], S)
    return []


ORDER = ("kink", "handles-cross", "overextended-handle", "retracted-handle", "line-off-axis", "handle-off-axis",
         "missing-extremum", "curvature-jump")


def tidy_contours(name, cs, maxdev=MOVE_MAX, kinds=ORDER, structural=False, split=False, guard=True, jumps=None,
                  zones=()):
    """The pass on one glyph's contours ([(x, y, type, smooth)] lists). Returns (new contours, [notes])."""
    import economy as E
    cs0 = [list(P) for P in cs]
    cur = [list(P) for P in cs]
    b0 = _bounds(cs0)
    notes = []
    f0 = None                                   # economy's fault counts on the drawing before, when first needed
    for ci in range(len(cur)):
        if not any(q[2] for q in cur[ci]):
            continue
        for _round in range(3):
            changed = False
            F = faults(cur[ci], zones)
            todo = [f for k in kinds for f in F if f[0] == k and
                    not (k == "missing-extremum" and f[2] <= 1.0) and
                    not (k == "curvature-jump" and (jumps is None or f[1][0] not in jumps.get(ci, ())))]
            for f in todo:
                F = faults(cur[ci], zones)
                if not any(g[0] == f[0] and g[1] == f[1] for g in F):
                    continue
                S = segments(cur[ci])
                best = None
                for phase in (0, 1):
                    C = _cands(cur[ci], f, S)
                    C = C if phase == 0 else [R for R in _with_ease(C, f) if R not in C]
                    ok = []
                    for Q in C:
                        if Q == cur[ci]:
                            continue
                        try:
                            F1 = faults(Q, zones)
                        except Exception:       # noqa: BLE001
                            continue
                        if not _better(F, F1, f[0], f[1]):
                            continue
                        trial = [list(R) for R in cur]
                        trial[ci] = Q
                        if not _same_bounds(_bounds(trial), b0):
                            continue
                        dv = _dev(cs0[ci], Q)
                        if dv > maxdev:
                            continue
                        ok.append((dv, len(ok), Q))
                    ok.sort()
                    for dv, _k, Q in ok[:6]:
                        trial = [list(R) for R in cur]
                        trial[ci] = Q
                        if guard:
                            if f0 is None:
                                f0 = E._faults(name, cs0)[0]
                            if E._worse(f0, E._faults(name, trial)[0]):
                                continue
                        best = (dv, Q)
                        break
                    if best is not None:
                        break
                if best is None:
                    continue
                cur[ci] = best[1]
                changed = True
                notes.append(f"{f[0]} c{ci} {tuple(int(round(v)) for v in f[3])} {best[0]:.2f}")
            if not changed:
                break
        if structural:
            for _ in range(6):                              # flat curves as straights (point structure changes)
                F = faults(cur[ci], zones)
                fl = [f for f in F if f[0] == "flat-curve"]
                done = False
                for f in fl:
                    Q = flat_to_line(cur[ci], f[1])
                    if Q is None:
                        continue
                    F1 = faults(Q, zones)
                    c0, c1 = _count(F), _count(F1)
                    if c1["flat-curve"] >= c0["flat-curve"] or any(c1[k] > c0[k] for k in c1 if k not in ("near-zone", "flat-curve")):
                        continue
                    trial = [list(R) for R in cur]
                    trial[ci] = Q
                    if not _same_bounds(_bounds(trial), b0) or _dev(cs0[ci], Q) > min(maxdev, 1.0):
                        continue
                    if guard:
                        f0 = f0 if f0 is not None else E._faults(name, cs0)[0]
                        if E._worse(f0, E._faults(name, trial)[0]):
                            continue
                    cur[ci] = Q
                    notes.append(f"flat-curve c{ci} {tuple(int(round(v)) for v in f[3])} line")
                    done = True
                    break
                if not done:
                    break
        if split:
            for _ in range(8):
                F = faults(cur[ci], zones)
                me = [f for f in F if f[0] == "missing-extremum" and f[2] > 1.0]
                done = False
                for f in me:
                    Q0 = split_extreme(cur[ci], f[1][:4], f[1][4])
                    if Q0 is None:
                        continue
                    k_new = f[1][1] + 2
                    c0 = _count(F)
                    found = []
                    for Q in _split_variants(Q0, k_new):
                        F1 = faults(Q, zones)
                        c1 = _count(F1)
                        if c1["missing-extremum-1u"] >= c0["missing-extremum-1u"] or any(
                                c1[k] > c0[k] for k in c1 if k not in ("missing-extremum", "missing-extremum-1u")):
                            continue
                        trial = [list(R) for R in cur]
                        trial[ci] = Q
                        if not _same_bounds(_bounds(trial), b0):
                            continue
                        dv = _dev(cs0[ci], Q)
                        if dv > min(maxdev, 1.0):
                            continue
                        found.append((dv, len(found), Q))
                    found.sort()
                    Q = None
                    for dv, _k, R in found[:6]:
                        trial = [list(X) for X in cur]
                        trial[ci] = R
                        if guard:
                            f0 = f0 if f0 is not None else E._faults(name, cs0)[0]
                            if E._worse(f0, E._faults(name, trial)[0]):
                                continue
                        Q = R
                        break
                    if Q is None:
                        continue
                    cur[ci] = Q
                    notes.append(f"split c{ci} {tuple(int(round(v)) for v in f[3])}")
                    done = True
                    break
                if not done:
                    break
    return cur, notes


def _pts(g):
    return [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]


# The G2 breaks the brief names (A1, on every master; point numbers as the Regular's): a straight run into a soft
# corner far past its family's (u's foot 498x against n's 50 to 70; d's head 115x; 2's foot 466x; the Bold's v A Q;
# c's cut tip in the Bold). A glyph holding one of these nodes (the same place in the same layer: mu, ubar, dcroat ...)
# takes the same move. The other soft corners' jumps (20 to 100x) are the corner rule's, left.
JUMP_SITES = {"u": [(0, 34)], "d": [(0, 27)], "two": [(0, 30)], "v": [(0, 23)], "Q": [(0, 13)], "A": [(0, 23)],
              "c": [(0, 3), (0, 33)]}


def jump_sites(lay, name):
    """{contour: {node}} of the named G2 breaks in this glyph: its own (JUMP_SITES) or a base's at the same place."""
    out = {}
    for ci, i in JUMP_SITES.get(name, ()):
        out.setdefault(ci, set()).add(i)
    if name in JUMP_SITES or not name or name not in lay:
        return out
    here = {}
    for b, sites in JUMP_SITES.items():
        if b not in lay or not lay[b].contours:
            continue
        for ci, i in sites:
            if ci < len(lay[b].contours) and i < len(lay[b].contours[ci].points):
                p = lay[b].contours[ci].points[i]
                here[(p.x, p.y)] = b
    for ci, c in enumerate(lay[name].contours):
        for i, p in enumerate(c.points):
            if p.type and (p.x, p.y) in here:
                out.setdefault(ci, set()).add(i)
    return out


def _put(g, cs):
    from ufoLib2.objects import Point
    for c, P in zip(g.contours, cs):
        if [p.type for p in c.points] == [q[2] for q in P]:
            for p, q in zip(c.points, P):
                p.x, p.y, p.smooth = q[0], q[1], q[3]
        else:
            c.points[:] = [Point(q[0], q[1], q[2], q[3]) for q in P]


def _held(name):
    base = name.split(".")[0]
    return name in HELD or (base in ("six", "nine") and name not in ("sixteen",)) or name.startswith(("g.ss02",))


# a node may be added at an extreme (the Regular, before the masters are drawn from it, so every master has it) in every
# glyph but those whose point structure must stay (the ends pass's, NO_SPLIT)
SPLIT_ALL = True
NO_SPLIT = set()
# the Regular's flat curves taken as straights: every glyph but those whose masters come from the drawing before
STRUCTURAL = True
# Yhook: its Light master fell back to the Regular when the hook's flat curve became a line (C1 trial); Thook: a tiny
# quadratic segment in the variable font (C1 build 1); the stars: their corner splits read as 0.7-unit segments once the variable font is quadratic
NO_STRUCT = {"Yhook", "Thook", "uni2605", "uni2606"}
# C1 build 1: glyphs whose masters the engine redrew past the brief's limit (Light 2, Bold 3) or whose master advance
# moved when their Regular took the tidy: the masters are drawn from the Regular, so these keep the Regular before
MASTER_MOVES = {"second", "minute", "s_p", "oe", "uni2326", "Qhooktail", "eth", "AE", "d", "dcroat", "dong",
                "germandbls", "Khook", "rtail", "s_t", "thook", "tretroflexhook", "Tretroflexhook", "zero.zero",
                "one.ss01", "t", "tbar", "Esh", "Nhookleft", "Rtail"}   # Esh: its line set on the axis in the Regular
# only reads off at 600; Nhookleft, Rtail: the Light's hook audit read a new fault at the ball
# C1 build 2: a glyph built as another's construction keeps its source's drawing (audit_charset): uni232B with uni2326
# (one turned over), l.ss04 and its ligatures with t (L_HOOK_REACH)
MASTER_MOVES |= {"uni232B", "l.ss04", "lslash.ss04", "fl.ss04"}
# glyphs the masters' tidy leaves: their master changes read new faults the guard does not count (C1 build 1: Bold
# tilde's corrected handle leaves a 2-unit extreme; one's leaves oneinferior's turn)
MASTER_SKIP = {"tilde", "tildecomb", "tildebelowcomb", "one"}


def zones_of(lay):
    """typeaudit's zones: 0, the x-height (x's top), cap (H), ascender (h), descender (p), o's and O's overshoots."""
    from fontTools.pens.boundsPen import BoundsPen
    def b(n):
        if n not in lay:
            return None
        p = BoundsPen(lay)
        lay[n].draw(p)
        return p.bounds
    z = {0}
    for n, k in (("x", 3), ("H", 3), ("h", 3), ("p", 1), ("o", 1), ("o", 3), ("O", 1), ("O", 3)):
        bb = b(n)
        if bb:
            z.add(round(bb[k]))
    return sorted(z)


def regular(font, skip=()):
    """The Regular: every outlined glyph but the held ones; glyphs in `skip` (the ends pass's, whose masters are drawn
    from the drawing before) take no change of point structure. Returns notes."""
    names = [g.name for g in font if g.contours and not _held(g.name) and g.name not in MASTER_MOVES]
    zones = zones_of(font.layers.defaultLayer)
    done = []
    for n in names:
        g = font[n]
        cs = _pts(g)
        new, notes = tidy_contours(n, cs, structural=STRUCTURAL and n not in skip and n not in NO_STRUCT, split=(SPLIT_ALL and n not in NO_SPLIT and n not in NO_STRUCT and n not in skip),
                                   zones=zones, jumps=jump_sites(font.layers.defaultLayer, n))
        if new != cs:
            _put(g, new)
            done.append(f"{n}: {'; '.join(notes)}")
    return done


def master(font, reg, maxdev=MOVE_MAX, layer=None, stem=None):
    """A master (or its mid layer): the same pass, no change of point structure; every glyph's change then passes
    ends.guard_master (curvecheck, pathlint, the axis's turns, the ligatures) or is withdrawn. Returns notes."""
    import ends as ENDS
    lay = font.layers[layer] if layer else font.layers.defaultLayer
    before = {}
    done = []
    zones = zones_of(font.layers.defaultLayer)
    for g in lay:
        if not g.contours or _held(g.name) or g.name in MASTER_SKIP or g.name in MASTER_MOVES:
            continue
        cs = _pts(g)
        new, notes = tidy_contours(g.name, cs, maxdev=maxdev, zones=zones, jumps=jump_sites(lay, g.name))
        if new != cs:
            before[g.name] = [[(x, y, t, s) for x, y, t, s in P] for P in cs]
            _put(g, new)
            done.append(f"{g.name}: {'; '.join(notes)}")
    out = [f"tidy{' ' + layer if layer else ''}: {len(done)} glyphs"] + done
    if reg is not None and before:
        del ENDS.LAST_HELD[:]
        out += ENDS.guard_master(font, reg, before, layer, stem=stem if layer is None else None)
    return out
