"""0.90 (Regular pass C3): the marks, one construction per family, on stated numbers.

The owner: "alot of the accents need smoothing/shape consistency pass" and "all bezier curves are smooth curves and
mathematically correct, efficient, and dont place more points than necessary". The diagnosis (build/r090/A3 report,
B; A1 report, 4): the acute's capital form a different drawing (21.6 degrees, thin end 21 against 31.5), the grave's
capital form not the acute's mirror, the circumflex and caron seven-cornered polygons with an 80-unit flat top, four
tilde drawings (a ripple of three nodes in 18 units, 15 units off their own half turn), the ring's stress turned
sideways, every free end cut its own way. Here each family is built from its numbers:

  wedge (acute, grave, double acute, double grave, their case and spacing forms): a straight-edged stroke from a thin
    end cut across the stroke (TIP 30, corners on SOFT 7) to a round head (a circle THICK_DIAG 74 across), its edges
    the lines from the cut's corners tangent to the head; the lowercase and case forms differ by the angle only; the
    grave is the acute turned over point for point; a double mark two of them;
  circumflex and caron: two of that wedge's section (TIP at the free foot, cut across, THICK_DIAG at the axis), at
    the acute's own angle, meeting at a vertex (parts.vertices: the outside a level flat the wedge's thin end, TIP;
    the inside a point); the caron the circumflex turned half round; the case form the same arms, the angle solved
    for the capital form's height;
  tilde: one swung wave, its centreline an odd quintic (crest, rise and the slope at the cut stated, measured on the
    0.89 tildecomb), its stroke the tilde's own 66 between the crests narrowing as a parabola to TIP at each end, cut
    across the stroke on SOFT; each edge a chain of cubics with a node at each of its own extremes and its
    inflection, every span G2 (signs._g2_cubic), so it is its own half turn; the case form the same wave scaled
    (one number), the stroke and ends kept; the below forms the same marks moved;
  ring: two ellipses about one centre, upright stress as o: the sides the thicker (46), top and bottom the thinner
    (36), the ink of 0.89's ring turned a quarter (its sides 36, top and bottom 46).

Every mark keeps the place it had: its lowest point (the white to its letter; for a mark below, its top) and its ink
centre; what the construction changes is said in its log line. Nothing is post-processed: the outline written is the
construction on whole units (signs.whole_units, which keeps each smooth node's curvature)."""
import math

import ladder as LD
import signs as SG

T_END = LD.TIP              # a mark's thin end, cut across the stroke: the serif tip's step (acute 31.5, case 21,
                            # circumflex feet 28 to 33 in 0.89)
D_HEAD = LD.THICK_DIAG      # the wedge's thick end, the acute's round head across (0.89's lowercase acute 74.0)
SOFT = 7                    # derive.SOFT: a free end's two corners
# the acute's angle and length, read on 0.89's lowercase acute: the centreline from the middle of its foot cut
# (37.5, 628) to the centre of the round head (204, 742; its top 779 and right side 241 less the head's radius)
ACUTE_ANGLE = 34.4          # degrees over the level
ACUTE_CASE_ANGLE = 21.6     # 0.89's acutecomb.case, read the same way (A3: 21.6): the capital form's one parameter
ACUTE_LEN = 202.0           # foot middle to head centre
# the tilde, read on 0.89's tildecomb (odd quintic through its medial axis, rms 2.8): the crest 70.4 from the middle,
# 18.8 over it; the centreline at 60.8 degrees where the stroke is cut (149 from the middle)
TILDE_HALF = 149.0
TILDE_CREST = 70.4
TILDE_RISE = 18.8
TILDE_END_SLOPE = 60.8
TILDE_STROKE = 66           # charset.SIGN_STROKE_NAMES (0.75): the nearer reference's tilde; between the crests
# the ring: 0.89's strokes, the same ink, the stress turned upright (charset.concentric_rings read sides 36, top and
# bottom 46; o is 82 at the sides and 43 at the top)
RING_SIDE = 46
RING_TOP = LD.SMALL_HAIR   # 0.90 (C5): 36, the small hairline by name (the marks are drawn small)

BUILT = {}                  # glyph: its contours as written (for `check`, after the rules that run later)


# ----------------------------------------------------------------------------------------------------- geometry

def unit(a, b):
    d = math.hypot(b[0] - a[0], b[1] - a[1])
    return ((b[0] - a[0]) / d, (b[1] - a[1]) / d)


def add(p, v, s=1.0):
    return (p[0] + v[0] * s, p[1] + v[1] * s)


def arc(H, R, a0, a1):
    """Cubics round the circle (H, R) from angle a0 to a1 (radians, a1 > a0), a node at every level and upright
    extreme between; [(p0, h1, h2, p3)]."""
    cuts = [a0]
    k = math.ceil(a0 / (math.pi / 2) + 1e-9)
    while k * math.pi / 2 < a1 - 1e-9:
        cuts.append(k * math.pi / 2)
        k += 1
    cuts.append(a1)
    out = []
    for s, e in zip(cuts, cuts[1:]):
        h = 4 / 3 * math.tan((e - s) / 4) * R
        p0 = (H[0] + R * math.cos(s), H[1] + R * math.sin(s))
        p3 = (H[0] + R * math.cos(e), H[1] + R * math.sin(e))
        t0 = (-math.sin(s), math.cos(s))
        t1 = (-math.sin(e), math.cos(e))
        out.append((p0, add(p0, t0, h), add(p3, t1, -h), p3))
    return out


def corner(p, c, q, r=SOFT, k=0.55):
    """The corner c between p and q (straight edges) on r, as soft_ends rounds a cut's corner: the two points r along
    each edge from c, the handles k of the way to c. Returns (a, ("c", h1, h2, b))."""
    a = add(c, unit(c, p), r)
    b = add(c, unit(c, q), r)
    return a, ("c", add(a, unit(a, c), k * r), add(b, unit(b, c), k * r), b)


def area(steps):
    pts = [s if s[0] != "c" else s[3] for s in steps]
    return sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1]
               for i in range(len(pts))) / 2


def reverse(steps):
    """The same closed contour run the other way; its closing line kept as the closing line."""
    nodes = [s if s[0] != "c" else s[3] for s in steps]
    out = [nodes[-1]]
    for i in range(len(steps) - 1, 0, -1):
        s = steps[i]
        out.append(("c", s[2], s[1], nodes[i - 1]) if s[0] == "c" else nodes[i - 1])
    return out


def xform(steps, f):
    return [("c", f(s[1]), f(s[2]), f(s[3])) if s[0] == "c" else f(s) for s in steps]


def moved(steps, dx, dy):
    return xform(steps, lambda p: (p[0] + dx, p[1] + dy))


def box(contours):
    xs, ys = [], []
    for steps in contours:
        prev = steps[-1] if steps[-1][0] != "c" else steps[-1][3]
        for s in steps:
            if s[0] == "c":
                for i in range(21):
                    t = i / 20
                    u = 1 - t
                    xs.append(u ** 3 * prev[0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t ** 3 * s[3][0])
                    ys.append(u ** 3 * prev[1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t ** 3 * s[3][1])
                prev = s[3]
            else:
                xs.append(s[0])
                ys.append(s[1])
                prev = s
    return min(xs), min(ys), max(xs), max(ys)


def whole(steps):
    """On whole units, each smooth node's curvature kept (signs.whole_units); outer contours counter-clockwise."""
    return SG.whole_units(steps)


def ccw(steps, outer=True):
    a = area(steps)
    return steps if (a > 0) == outer else reverse(steps)


def write(g, contours):
    """The contours into glyph g (its components and anchors kept), smooth where the two tangents run on."""
    from ufoLib2.objects import Contour, Point
    g.clearContours()
    for steps in contours:
        pts = []
        for s in steps:
            if s[0] == "c":
                pts += [Point(round(s[1][0]), round(s[1][1])), Point(round(s[2][0]), round(s[2][1])),
                        Point(round(s[3][0]), round(s[3][1]), "curve")]
            else:
                pts.append(Point(round(s[0]), round(s[1]), "line"))
        n = len(pts)
        _true_handles(pts)
        for i, p in enumerate(pts):
            if not p.type:
                continue
            a, b = pts[i - 1], pts[(i + 1) % n]
            if (a.x, a.y) == (p.x, p.y) or (b.x, b.y) == (p.x, p.y):
                continue
            if p.type == "line" and a.type and b.type:
                continue
            u, v = unit((a.x, a.y), (p.x, p.y)), unit((p.x, p.y), (b.x, b.y))
            p.smooth = u[0] * v[0] + u[1] * v[1] > math.cos(math.radians(2.5))
        g.appendContour(Contour(points=pts))
    BUILT[g.name] = [[(p.x, p.y, p.type) for p in c.points] for c in g.contours]


def _true_handles(pts):
    """Where a straight edge runs into a curve (a soft corner, the head's tangent points), the curve's handle on the
    edge's line: of the whole-unit places within 2 of it, the one nearest the line (its length kept within a unit)."""
    n = len(pts)
    for i, p in enumerate(pts):
        if not p.type:
            continue
        for side in (-1, 1):
            q, h = pts[(i - side) % n], pts[(i + side) % n]
            if not q.type or h.type:                       # a line on the one side, a handle on the other
                continue
            if (q.x, q.y) == (p.x, p.y) or (h.x, h.y) == (p.x, p.y):
                continue
            d = unit((q.x, q.y), (p.x, p.y))
            L = math.hypot(h.x - p.x, h.y - p.y)
            if (h.x - p.x) * d[0] + (h.y - p.y) * d[1] < math.cos(math.radians(8)) * L:
                continue                                    # a corner, not a join
            best = None
            for dx in (-2, -1, 0, 1, 2):
                for dy in (-2, -1, 0, 1, 2):
                    x, y = h.x + dx, h.y + dy
                    v = (x - p.x, y - p.y)
                    lv = math.hypot(*v)
                    if lv < 1 or abs(lv - L) > 1.5:
                        continue
                    off = abs(v[0] * d[1] - v[1] * d[0])
                    if v[0] * d[0] + v[1] * d[1] <= 0:
                        continue
                    key = (round(off, 3), abs(lv - L))
                    if best is None or key < best[0]:
                        best = (key, x, y)
            if best:
                h.x, h.y = best[1], best[2]


def contours_of(g):
    """A glyph's own contours as steps (for turning and moving finished marks)."""
    out = []
    for c in g.contours:
        P = c.points
        n = len(P)
        on = [i for i in range(n) if P[i].type]
        steps = []
        for k, i in enumerate(on):
            j = on[(k + 1) % len(on)]
            offs = [P[(i + m) % n] for m in range(1, (j - i) % n)]
            q = P[j]
            if offs:
                steps.append(("c", (offs[0].x, offs[0].y), (offs[1].x, offs[1].y), (q.x, q.y)))
            else:
                steps.append((q.x, q.y))
        # steps[k] runs from node k to node k+1; start where a line arrives, so the closing step is that line
        lines = [k for k, s in enumerate(steps) if s[0] != "c"]
        if lines:
            k = lines[0]
            steps = [steps[k]] + steps[k + 1:] + steps[:k]
        else:                                                       # all curves: the first step is a curve
            steps = steps[-1:] + steps[:-1]
        out.append(steps)
    return out


def ink(font, name):
    import charset as CH
    return CH.bounds(CH.gp(font, name))


# ----------------------------------------------------------------------------------------------------- the wedge

def wedge(angle, L=ACUTE_LEN, D=D_HEAD, T=T_END, r=SOFT):
    """The acute's stroke, its thin end's middle at the origin, leaning `angle` degrees: the cut across the stroke
    T wide, its two corners on r; the head a circle D across, L from the cut along the stroke; the edges the lines
    from the cut's corners tangent to the head. A closed contour (the closing step the cut), counter-clockwise."""
    a = math.radians(angle)
    u, n = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
    H, R = add((0, 0), u, L), D / 2
    A, B = add((0, 0), n, -T / 2), add((0, 0), n, T / 2)            # the cut's lower and upper corners

    def tangent(Q, side):
        d = math.dist(Q, H)
        th = math.asin(R / d) * side
        v = unit(Q, H)
        t = (v[0] * math.cos(th) - v[1] * math.sin(th), v[0] * math.sin(th) + v[1] * math.cos(th))
        return add(Q, t, math.sqrt(d * d - R * R))
    P1, P2 = tangent(A, -1), tangent(B, 1)                          # the lower edge leaves the head, the upper meets it
    a1 = math.atan2(P1[1] - H[1], P1[0] - H[0])
    a2 = math.atan2(P2[1] - H[1], P2[0] - H[0])
    while a2 <= a1:
        a2 += 2 * math.pi
    head = arc(H, R, a1, a2)
    s0, c0 = corner(B, A, P1, r)                                    # the cut's lower corner, into the lower edge
    s1, c1 = corner(P2, B, A, r)                                    # the upper edge's end, round into the cut
    steps = [add(A, unit(A, B), r), c0, P1] + [("c", h[1], h[2], h[3]) for h in head] + [s1, c1]
    return ccw(steps)


def mirror(steps):
    """Turned over about x = 0, run the other way (point for point: charset.mirrors)."""
    return reverse(xform(steps, lambda p: (-p[0], p[1])))


def turn(steps):
    """Turned half round about the origin."""
    return xform(steps, lambda p: (-p[0], -p[1]))


def place(contours, x_mid, y_low=None, y_top=None):
    """Moved by whole units so the ink's middle is x_mid and its lowest point y_low (or its top y_top)."""
    b = box(contours)
    dx = round(x_mid - (b[0] + b[2]) / 2)
    dy = round((y_low - b[1]) if y_low is not None else (y_top - b[3]))
    return [moved(s, dx, dy) for s in contours]


def held(font, name):
    b = ink(font, name)
    return (b[0] + b[2]) / 2, b[1], b[3], b


# ------------------------------------------------------------------------------------------------- the families

def acutes(font, log):
    """acute, grave, double acute, double grave: lowercase, case, spacing (their places kept)."""
    lc = whole(wedge(ACUTE_ANGLE))
    uc = whole(wedge(ACUTE_CASE_ANGLE))
    forms = {False: lc, True: uc}
    # the double acute's second stroke: 0.89's offset between its two strokes (lowercase 185 right, case 167; read on
    # the 0.89 Regular, heads' right extremes)
    pair = {False: 185, True: 167}
    for name in ("acutecomb", "acute", "acutecomb.case", "acute.case", "gravecomb", "grave", "gravecomb.case",
                 "grave.case", "hungarumlautcomb", "hungarumlaut", "hungarumlautcomb.case", "hungarumlaut.case",
                 "dblgravecomb", "dblgravecomb.case"):
        if name not in font or not font[name].contours:
            continue
        case = name.endswith(".case")
        x_mid, y_low, y_top, was = held(font, name)
        one = forms[case]
        if name.startswith(("hungarumlaut", "dblgrave")):
            cs = [one, moved(one, pair.get(case, 185), 0)]
        else:
            cs = [one]
        if name.startswith(("grave", "dblgrave")):
            cs = [mirror(s) for s in cs]
        cs = place(cs, x_mid, y_low=y_low)
        write(font[name], cs)
        if not name.startswith(("grave", "dblgrave")):     # the graves as drawn: their acute's mirror, rounded
            true_joins(font[name])                         # either way, fails the Light's stretch (a node bent 12.7
                                                           # degrees: the engine's grave law), a fallback
        BUILT[name] = [[(p.x, p.y, p.type) for p in c.points] for c in font[name].contours]
        now = ink(font, name)
        log.append(f"{name} {was[2] - was[0]:.0f} x {was[3] - was[1]:.0f} > {now[2] - now[0]:.0f} x {now[3] - now[1]:.0f}"
                   f" (top {was[3]:.0f} > {now[3]:.0f})")


ACUTE_NAMES = ("acutecomb", "acute", "acutecomb.case", "acute.case", "gravecomb", "grave", "gravecomb.case",
               "grave.case", "hungarumlautcomb", "hungarumlaut", "hungarumlautcomb.case", "hungarumlaut.case",
               "dblgravecomb", "dblgravecomb.case")
JOIN_TURN = 20.0             # a handle within this of its straight's line is a join, not a corner


def mirror_of(font, name, partner, x_mid, y_low):
    """0.94 (F3): the glyph `name` as `partner` turned over about the upright (run the other way, each node's type from
    what now comes before it), on whole units with its ink's middle at x_mid (to the half unit) and its lowest point at
    y_low: a grave is its acute's mirror image to the unit (true_joins' rounding on the grave alone left one node 12.7
    degrees off in the Light's stretch, a fallback)."""
    from ufoLib2.objects import Contour, Point
    pb = ink(font, partner)
    K = round(x_mid + (pb[0] + pb[2]) / 2)
    dy = round(y_low - pb[1])
    g = font[name]
    g.clearContours()
    for c in font[partner].contours:
        P = [Point(K - p.x, p.y + dy, p.type, smooth=p.smooth) for p in reversed(c.points)]
        for i, p in enumerate(P):
            if p.type:
                p.type = "curve" if P[i - 1].type is None else "line"
        g.appendContour(Contour(points=P[-1:] + P[:-1]))


def true_joins(g):
    """0.94 (F3; A2's audit item 4.6: every capital acute carried a 2.9 degree corner at its head's top, a handle 1
    over the node (off the extreme), and an 8.4 degree kink where the upper edge runs into the cut's soft corner, 15.5
    at 300): on whole units, (1) a node whose two handles both lie within 4 degrees of level (or upright) is an extreme:
    both handles level (upright) with it; (2) a curve's handle at a straight's end lies on the straight's line: the
    whole-unit place nearest the line from its own length to 4 longer (a 3-unit handle rounded turns up to 15 degrees);
    the node smooth where its two sides then run on. The wedge's own geometry is exact: this is its rounding."""
    out = 0
    for c in g.contours:
        P = c.points
        n = len(P)
        for i, p in enumerate(P):
            if not p.type:
                continue
            a, b = P[i - 1], P[(i + 1) % n]
            if a.type is None and b.type is None:
                for ax in (1, 0):                          # level (y kept), then upright (x kept)
                    da = (a.x - p.x, a.y - p.y)
                    db = (b.x - p.x, b.y - p.y)
                    if all(abs(d[1 - ax]) > 0 and math.degrees(math.atan2(abs(d[ax]), abs(d[1 - ax]))) < 4
                           for d in (da, db)) and da[1 - ax] * db[1 - ax] < 0:
                        for h in (a, b):
                            if ax == 1 and h.y != p.y:
                                h.y = p.y
                                out += 1
                            elif ax == 0 and h.x != p.x:
                                h.x = p.x
                                out += 1
                        p.smooth = True
                continue
            for q, h in ((a, b), (b, a)):
                if not (q.type and h.type is None) or (q.x, q.y) == (p.x, p.y):
                    continue
                d = unit((q.x, q.y), (p.x, p.y))          # along the straight, on past p
                L = math.hypot(h.x - p.x, h.y - p.y)
                if L < 0.5:
                    continue
                ang = lambda x, y: abs(math.degrees(math.atan2((x - p.x) * d[1] - (y - p.y) * d[0],   # noqa: E731
                                                                (x - p.x) * d[0] + (y - p.y) * d[1])))
                if ang(h.x, h.y) > JOIN_TURN or ang(h.x, h.y) < 0.75:
                    continue
                best = None
                for dx in range(-6, 7):
                    for dy in range(-6, 7):
                        x, y = h.x + dx, h.y + dy
                        lv = math.hypot(x - p.x, y - p.y)
                        if lv < L - 0.5 or lv > L + 4:
                            continue
                        key = (round(ang(x, y), 1), abs(lv - L))
                        if best is None or key < best[0]:
                            best = (key, x, y)
                if best and best[0][0] < ang(h.x, h.y):
                    h.x, h.y = best[1], best[2]
                    p.smooth = best[0][0] < 2.5
                    out += 1
    return out


def arm_vertex(beta, L, D=D_HEAD, T=T_END, r=SOFT):
    """The circumflex: two arms of the wedge's section (T at the free foot, cut across on r; D at the axis), each L
    from its foot's middle to the axis, leaning beta degrees, meeting at a vertex: outside a level flat T wide (sharp
    corners), inside a point where the inner edges meet. The axis at x = 0. One closed contour."""
    b = math.radians(beta)
    u = (math.cos(b), math.sin(b))
    n = (-u[1], u[0])
    E = (0.0, 0.0)
    F = add(E, u, -L)                                               # the left arm's foot middle
    fo, fi = add(F, n, T / 2), add(F, n, -T / 2)                    # the foot cut's outer (upper) and inner corners
    eo, ei = add(E, n, D / 2), add(E, n, -D / 2)
    do = unit(fo, eo)
    top = fo[1] + do[1] * ((-T / 2 - fo[0]) / do[0])                 # the outer edge where it is T / 2 off the axis
    fl = (-T / 2, top)
    di = unit(fi, ei)
    inner = (0.0, fi[1] + di[1] * ((0 - fi[0]) / di[0]))
    mx = lambda p: (-p[0], p[1])                                    # noqa: E731
    # counter-clockwise from the left foot's inner corner: inner edge up to the point, down the right arm's inner
    # edge, the right foot, its outer edge up to the flat, the flat, the left outer edge down, the left foot
    a0, ca = corner(fo, fi, inner, r)                               # left foot, inner corner
    a1, cb = corner(inner, mx(fi), mx(fo), r)                       # right foot, inner corner
    a2, cc = corner(mx(fi), mx(fo), mx(fl), r)                      # right foot, outer corner
    a3, cd = corner(fl, fo, fi, r)                                  # left foot, outer corner
    steps = [a0, ca, inner, a1, cb, a2, cc, mx(fl), fl, a3, cd]
    return ccw(steps), dict(top=top, inner=inner[1], foot=F, flat=T)


def circumflexes(font, log):
    """circumflex, caron (lowercase, case, spacing, below): the arms at the acute's angle, their length solved for
    the lowercase circumflex's height (0.89's 128); the case form the same arms at the angle solved for its height
    (0.89's 105); the caron the circumflex turned half round; the below forms the marks above, moved."""
    def height(beta, L):
        return box([arm_vertex(beta, L)[0]])

    def solve(f, lo, hi, want):
        for _ in range(60):
            mid = (lo + hi) / 2
            if (f(mid) - want) * (f(lo) - want) <= 0:
                hi = mid
            else:
                lo = mid
        return (lo + hi) / 2
    h_lc = ink(font, "circumflexcomb")
    h_uc = ink(font, "circumflexcomb.case")
    want_lc, want_uc = h_lc[3] - h_lc[1], h_uc[3] - h_uc[1]
    L = solve(lambda l: (lambda b: b[3] - b[1])(height(ACUTE_ANGLE, l)), 60, 260, want_lc)
    b_uc = solve(lambda a: (lambda b: b[3] - b[1])(height(a, L)), 10, ACUTE_ANGLE, want_uc)
    # the axis on a half unit where 0.89's ink was odd wide, so the ink keeps its parity and the spacing forms their
    # advance (spacing.symmetric_sides gives an odd total a unit: circumflex.case and caron.case 337 > 338)
    odd = lambda b: (round(b[2] - b[0]) % 2) / 2                    # noqa: E731
    lc = whole(moved(arm_vertex(ACUTE_ANGLE, L)[0], odd(h_lc), 0))
    uc = whole(moved(arm_vertex(b_uc, L)[0], odd(h_uc), 0))
    log.append(f"circumflex arms: {ACUTE_ANGLE} degrees, {L:.1f} long (lowercase); case {b_uc:.1f} degrees")
    for name in ("circumflexcomb", "circumflex", "circumflexcomb.case", "circumflex.case", "caroncomb", "caron",
                 "caroncomb.case", "caron.case", "circumflexbelowcomb", "circumflexbelowcomb.case"):
        if name not in font or not font[name].contours:
            continue
        case = name.endswith(".case")
        x_mid, y_low, y_top, was = held(font, name)
        s = uc if case else lc
        if name.startswith("caron"):
            s = turn(s)
        if "below" in name:
            cs = place([s], x_mid, y_top=y_top)                     # a mark below keeps its white to the letter
        else:
            cs = place([s], x_mid, y_low=y_low)
        write(font[name], cs)
        now = ink(font, name)
        log.append(f"{name} {was[2] - was[0]:.0f} x {was[3] - was[1]:.0f} > {now[2] - now[0]:.0f} x {now[3] - now[1]:.0f}")
    return L, b_uc


# ----------------------------------------------------------------------------------------------------- the tilde

def _quintic(U, uc, h, slope):
    """y = c1 u + c3 u^3 + c5 u^5 with y'(-uc) = 0, y(-uc) = h, y'(U) = tan(slope): the swung tilde's centreline,
    falling through the middle (crest left, trough right)."""
    import numpy as np
    A = np.array([[1, 3 * uc ** 2, 5 * uc ** 4],
                  [-uc, -uc ** 3, -uc ** 5],
                  [1, 3 * U ** 2, 5 * U ** 4]], float)
    return np.linalg.solve(A, np.array([0.0, h, math.tan(math.radians(slope))]))


def tilde_wave(k=1.0, half=TILDE_HALF, crest=TILDE_CREST, rise=TILDE_RISE, slope=TILDE_END_SLOPE,
               W=TILDE_STROKE, T=T_END, r=SOFT):
    """The tilde, its middle at the origin; k scales the centreline (the case form), the stroke and the ends stay."""
    U, uc, h = half * k, crest * k, rise * k
    c1, c3, c5 = _quintic(U, uc, h, slope)

    def C(t):
        u = -U + 2 * U * t
        return (u, c1 * u + c3 * u ** 3 + c5 * u ** 5)

    def width(t):
        u = abs(-U + 2 * U * t)
        if u <= uc:
            return W
        return W - (W - T) * ((u - uc) / (U - uc)) ** 2

    def edge(t, sg, e=1e-6):
        (x, y), (xa, ya), (xb, yb) = C(t), C(t - e), C(t + e)
        m = math.hypot(xb - xa, yb - ya)
        w = width(t) / 2 * sg
        return (x - (yb - ya) / m * w, y + (xb - xa) / m * w)

    def d1(t, sg, e=1e-5):
        a, b = edge(t - e, sg), edge(t + e, sg)
        return ((b[0] - a[0]) / (2 * e), (b[1] - a[1]) / (2 * e))

    def kappa(t, sg, e=1e-4):
        a, b, c = edge(t - e, sg), edge(t, sg), edge(t + e, sg)
        v = ((c[0] - a[0]) / 2, (c[1] - a[1]) / 2)
        acc = (c[0] - 2 * b[0] + a[0], c[1] - 2 * b[1] + a[1])
        return (v[0] * acc[1] - v[1] * acc[0]) / math.hypot(*v) ** 3

    def nodes(sg):
        """the edge's own level and upright extremes and inflections"""
        N = 1500
        ts = [i / N for i in range(1, N)]
        out = [0.0]
        dv = [d1(t, sg) for t in ts]
        ks = [kappa(t, sg) for t in ts]
        for i in range(1, len(ts)):
            for ax in (0, 1):
                if dv[i - 1][ax] * dv[i][ax] < 0:
                    out.append(_root(lambda t: d1(t, sg)[ax], ts[i - 1], ts[i]))
            if ks[i - 1] * ks[i] < 0:
                out.append(_root(lambda t: kappa(t, sg), ts[i - 1], ts[i]))
        return sorted(out) + [1.0]

    sides = []
    for sg in (1, -1):
        ns = nodes(sg)
        segs = []
        for t0, t1 in zip(ns, ns[1:]):
            p0, p3 = edge(t0, sg), edge(t1, sg)
            T0, T1 = unit((0, 0), d1(t0, sg)), unit((0, 0), d1(t1, sg))
            k0, k1 = kappa(t0, sg), kappa(t1, sg)
            # an inflection's curvature: the near-flat radius the signs' waves take there (WAVE_INFL_R)
            k0 = k0 if abs(k0) > 1 / SG.WAVE_INFL_R else math.copysign(1 / SG.WAVE_INFL_R, k1)
            k1 = k1 if abs(k1) > 1 / SG.WAVE_INFL_R else math.copysign(1 / SG.WAVE_INFL_R, k0)
            s3 = SG._g2_cubic(p0, T0, k0, p3, T1, k1, balanced=True)
            if s3 is None:
                S = [edge(t0 + (t1 - t0) * i / 40, sg) for i in range(41)]
                s3 = tuple(SG.fit_cubic(S, T0, T1))
            segs.append(s3)
        sides.append(segs)
    out = SG._soft_wave(sides[0], sides[1], r)
    return ccw(out)


def _root(f, a, b):
    fa = f(a)
    for _ in range(60):
        m = (a + b) / 2
        if fa * f(m) <= 0:
            b = m
        else:
            a, fa = m, f(m)
    return (a + b) / 2


def tildes(font, log):
    """tilde (lowercase, case, spacing), the tilde below (both cases): one wave. The lowercase wave's half-length
    solved so its ink keeps 0.89's width (its height falls 6: the cut across the stroke ends nearer the middle than
    the level cut's tip did); the case form the lowercase's centreline scaled to its 0.89 length, its stroke and ends
    unchanged; the below forms these, moved."""
    w_lc = ink(font, "tildecomb")
    w_uc = ink(font, "tildecomb.case")
    W0, H0 = w_lc[2] - w_lc[0], w_lc[3] - w_lc[1]

    def size(v, k=1.0):
        b = box([tilde_wave(k=k, half=v[0], slope=v[1])])
        return b[2] - b[0], b[3] - b[1]
    slope = TILDE_END_SLOPE          # the height is not reachable by the cut across the stroke (its tip stood 6 out)
    half = _root(lambda h: size((h, slope))[0] - W0, TILDE_HALF - 15, TILDE_HALF + 15)
    k = _root(lambda k: size((half, slope), k)[0] - (w_uc[2] - w_uc[0]), 0.8, 1.05)
    lc = whole(tilde_wave(half=half, slope=slope))
    uc = whole(tilde_wave(k=k, half=half, slope=slope))
    WAVE.update(half=half, slope=slope)
    log.append(f"tilde: half-length {half:.1f}, slope at the cut {slope:.1f} degrees; case form the wave x {k:.3f}")
    for name in ("tildecomb", "tilde", "tildecomb.case", "tilde.case", "tildebelowcomb", "tildebelowcomb.case"):
        if name not in font or not font[name].contours:
            continue
        x_mid, y_low, y_top, was = held(font, name)
        s = uc if name.endswith(".case") else lc
        if "below" in name:
            cs = place([s], x_mid, y_top=y_top)
        else:
            cs = place([s], x_mid, y_low=y_low)
        write(font[name], cs)
        now = ink(font, name)
        log.append(f"{name} {was[2] - was[0]:.0f} x {was[3] - was[1]:.0f} > {now[2] - now[0]:.0f} x {now[3] - now[1]:.0f}")


# ------------------------------------------------------------------------------------------------------ the ring

def ellipse(x0, y0, x1, y1, kappa=0.5523, outer=True):
    """An ellipse in the box (whole units), a node at each extreme, four curves; where the box is odd wide the top
    node stands half a unit left of the middle and the bottom node half a unit right (the ring is its own half
    turn), each quarter its own quarter-ellipse. Counter-clockwise (outer) or clockwise."""
    cy = (y0 + y1) / 2
    xt, xb = math.floor((x0 + x1) / 2), math.ceil((x0 + x1) / 2)   # the top node, the bottom node
    ry = (y1 - y0) / 2
    R, T, L, B = (x1, cy), (xt, y1), (x0, cy), (xb, y0)
    h = lambda v: round(kappa * v)                                  # noqa: E731
    if outer:
        steps = [("c", (x1, cy + h(ry)), (xt + h(x1 - xt), y1), T),
                 ("c", (xt - h(xt - x0), y1), (x0, cy + h(ry)), L),
                 ("c", (x0, cy - h(ry)), (xb - h(xb - x0), y0), B),
                 ("c", (xb + h(x1 - xb), y0), (x1, cy - h(ry)), R)]
    else:
        steps = [("c", (x1, cy - h(ry)), (xb + h(x1 - xb), y0), B),
                 ("c", (xb - h(xb - x0), y0), (x0, cy - h(ry)), L),
                 ("c", (x0, cy + h(ry)), (xt - h(xt - x0), y1), T),
                 ("c", (xt + h(x1 - xt), y1), (x1, cy + h(ry)), R)]
    return steps


RINGS = ("ringcomb", "ring", "ringbelowcomb", "ringbelowcomb.case")


def rings(font, log):
    """The ring (ringcomb, ring, ringbelowcomb): the outer ellipse 0.89's, the counter the outer moved in RING_SIDE at
    the sides and RING_TOP at top and bottom. One ring for both cases (ring.case and ringcomb.case are the ring,
    charset.case_marks, after this): the case ring below is the ring below, its top and middle where its own stood."""
    size = None
    for name in RINGS:
        if name not in font or len(font[name].contours) != 2:
            continue
        b = ink(font, name)
        x0, y0, x1, y1 = (round(v) for v in b)
        if name == "ringbelowcomb.case" and size:
            xm = (x0 + x1) / 2
            x0 = round(xm - size[0] / 2)
            x0, x1, y0 = x0, x0 + size[0], y1 - size[1]
        if name == "ringbelowcomb":
            size = (x1 - x0, y1 - y0)
        outer = ellipse(x0, y0, x1, y1)
        inner = ellipse(x0 + RING_SIDE, y0 + RING_TOP, x1 - RING_SIDE, y1 - RING_TOP, outer=False)
        write(font[name], [outer, inner])
        log.append(f"{name} {b[2] - b[0]:.0f} x {b[3] - b[1]:.0f} > {x1 - x0} x {y1 - y0}, sides {RING_SIDE}, "
                   f"top and bottom {RING_TOP}")


# -------------------------------------------------------------------------------------------------------- run

def settle(font, names):
    """The whole-unit outline's smooth nodes made exact (clean.true_curves: the two handles on one line through the
    node, an extreme's level or upright), here, so no later rule has to; then recorded for `check`."""
    import clean as CLEAN
    CLEAN.true_curves(font, list(names), max_deg=9)
    CLEAN.true_curves(font, list(names), max_deg=9, short=True)
    for n in names:
        BUILT[n] = [[(p.x, p.y, p.type) for p in c.points] for c in font[n].contours]


WAVE = {}                   # the tilde's solved half-length and end slope (tildes), for the middle tilde


def _smooth_flags(g):
    for c in g.contours:
        P, n = c.points, len(c.points)
        for i, p in enumerate(P):
            if not p.type:
                continue
            a, b = P[i - 1], P[(i + 1) % n]
            if (a.x, a.y) == (p.x, p.y) or (b.x, b.y) == (p.x, p.y) or (p.type == "line" and a.type and b.type):
                p.smooth = False
                continue
            u, v = unit((a.x, a.y), (p.x, p.y)), unit((p.x, p.y), (b.x, b.y))
            p.smooth = u[0] * v[0] + u[1] * v[1] > math.cos(math.radians(2.5))


def _path(font, contours):
    import charset as CH
    tmp = font.newGlyph("_c6_tmp") if "_c6_tmp" not in font else font["_c6_tmp"]
    write(tmp, contours)
    BUILT.pop("_c6_tmp", None)
    path = CH.glyph_path(font, "_c6_tmp")
    del font["_c6_tmp"]
    return path


def _union_write(font, name, contours, holes=()):
    """The contours (steps) united into glyph name through charset.put (overlaps resolved, whole units), less the
    holes (counter-clockwise steps cut out after the union), its advance kept; smooth where the tangents run on."""
    import charset as CH
    path = _path(font, contours)
    CH.put(font, name, path, font[name].width)
    if holes:                                         # each hole whole (its own four extremes, no cut nodes):
        from ufoLib2.objects import Contour, Point    # it lies inside the united ink, wound the other way
        for steps in holes:
            pts = []
            for st in steps:                          # an ellipse(..., outer=False): clockwise
                pts += [Point(round(st[1][0]), round(st[1][1])), Point(round(st[2][0]), round(st[2][1])),
                        Point(round(st[3][0]), round(st[3][1]), "curve", True)]
            font[name].appendContour(Contour(points=pts))
    _smooth_flags(font[name])
    BUILT[name] = [[(p.x, p.y, p.type) for p in c.points] for c in font[name].contours]


RING_ACUTES = ("ring_acutecomb", "ring_acutecomb.case")


def ring_acutes(font, log):
    """0.90 (C6): the ring with its acute (ǻ Ǻ) from the marks' own parts, as the two marks are: the ring the
    lowercase ring's (rings: one ring for both cases), its middle and foot where the drawn ring's stood; the acute
    the wedge (wedge, the lowercase angle: the drawn mark leans 36 degrees in both cases, as the lowercase acute's
    34.4 does, not the capital's 21.6) laid through the ring's centre, its thin end on the drawn foot's line and its
    head's centre the drawn head's distance from the ring's centre along the stroke; the two united, the ring's
    counter cut out after (the stroke passes behind the ring, as drawn)."""
    ring = ink(font, "ringcomb")
    rw, rh = round(ring[2] - ring[0]), round(ring[3] - ring[1])
    for name in RING_ACUTES:
        if name not in font or len(font[name].contours) != 2:
            continue
        g = font[name]
        cs = sorted(g.contours, key=lambda c: len(c.points))
        inner, outer = cs[0], cs[1]
        ib = (min(p.x for p in inner.points), min(p.y for p in inner.points), max(p.x for p in inner.points),
              max(p.y for p in inner.points))
        cx, cy = (ib[0] + ib[2]) / 2, (ib[1] + ib[3]) / 2        # the drawn ring's centre (its counter's)
        lines = [p for p in outer.points if p.type == "line"]
        foot_y = min(p.y for p in lines)
        foot = [p for p in lines if p.y == foot_y]
        fx = sum(p.x for p in foot) / len(foot)
        head = max(outer.points, key=lambda p: p.x + p.y)        # the head's far side (up and right)
        a = math.radians(ACUTE_ANGLE)
        u = (math.cos(a), math.sin(a))
        # the head's centre: the drawn head's reach past the ring's centre along the stroke, less the head's radius
        reach = (head.x - cx) * u[0] + (head.y - cy) * u[1] - D_HEAD / 2
        F = (cx - (cy - foot_y) / math.tan(a), foot_y)           # the thin end's middle on the foot's line
        L = math.dist(F, (cx, cy)) + reach
        w = moved(wedge(ACUTE_ANGLE, L=L), round(F[0]), round(F[1]))
        x0 = round(cx - rw / 2)
        y0 = round(cy - rh / 2)
        o = ellipse(x0, y0, x0 + rw, y0 + rh)
        i_ = ellipse(x0 + RING_SIDE, y0 + RING_TOP, x0 + rw - RING_SIDE, y0 + rh - RING_TOP, outer=False)
        was = ink(font, name)
        _union_write(font, name, [o, whole(w)], holes=[i_])     # the stroke runs behind the ring: the counter open
        now = ink(font, name)
        log.append(f"{name}: ring {rw} x {rh} at ({cx:.0f}, {cy:.0f}) (drawn {ib[2] - ib[0]:.0f} x {ib[3] - ib[1]:.0f} "
                   f"counter), wedge {ACUTE_ANGLE} degrees, {L:.0f} long from ({F[0]:.0f}, {F[1]:.0f}); ink "
                   f"{was[2] - was[0]:.0f} x {was[3] - was[1]:.0f} > {now[2] - now[0]:.0f} x {now[3] - now[1]:.0f}")


MIDDLE_TILDES = {"lmiddletilde": None, "Lmiddletilde": None}


def middle_tildes(font):
    """0.90 (C6): ɫ Ɫ's struck tilde (the contour beside the letter's component, before normalize's struck merge)
    is the tilde mark's wave (tilde_wave at the lowercase's solved half-length and slope; its stroke and cut ends the
    mark's), its centreline scaled so its ink is the drawn stroke's width (ɫ 1.0 of the mark's, Ɫ wider), placed on
    the drawn stroke's ink centre."""
    out = []
    if not WAVE:
        return ["tilde not solved: left"]
    lc = tilde_wave(half=WAVE["half"], slope=WAVE["slope"])
    for name in MIDDLE_TILDES:
        if name not in font or not font[name].components or len(font[name].contours) != 1:
            out.append(f"{name}: not a letter and one stroke, left")
            continue
        c = font[name].contours[0]
        xs, ys = [p.x for p in c.points], [p.y for p in c.points]
        W0 = max(xs) - min(xs)
        cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2

        def width(k):
            b = box([tilde_wave(k=k, half=WAVE["half"], slope=WAVE["slope"])])
            return b[2] - b[0]
        k = _root(lambda k_: width(k_) - W0, 0.6, 1.6)
        s = whole(tilde_wave(k=k, half=WAVE["half"], slope=WAVE["slope"]))
        b = box([s])
        s = moved(s, round(cx - (b[0] + b[2]) / 2), round(cy - (b[1] + b[3]) / 2))
        comps = list(font[name].components)
        write(font[name], [s])
        BUILT.pop(name, None)
        import clean as CLEAN                          # the cut ends' soft corners trued, as settle trues the mark's
        CLEAN.true_curves(font, [name], max_deg=9)
        CLEAN.true_curves(font, [name], max_deg=9, short=True)
        out.append(f"{name}: the tilde's wave x {k:.3f} ({W0:.0f} wide), centre ({cx:.0f}, {cy:.0f})")
    return out


def regular(font):
    """Every family, in the charset's run before the marks are placed (case_marks, centre_marks, drop_marks read
    these outlines)."""
    BUILT.clear()
    log = []
    acutes(font, log)
    circumflexes(font, log)
    tildes(font, log)
    rings(font, log)
    ring_acutes(font, log)                          # 0.90 (C6): ǻ Ǻ's mark from the ring and the wedge
    settle(font, list(BUILT))
    return log


def check(font):
    """After every later rule: each mark this module wrote, moved whole or not at all (case_marks moves the capital
    circumflex and caron; nothing may change a point within)."""
    bad = []
    for name, was in BUILT.items():
        if name not in font:
            continue
        now = [[(p.x, p.y, p.type) for p in c.points] for c in font[name].contours]
        if [len(c) for c in now] != [len(c) for c in was]:
            bad.append(f"{name}: structure {[len(c) for c in was]} > {[len(c) for c in now]}")
            continue
        d = {(q[0] - p[0], q[1] - p[1]) for c0, c1 in zip(was, now) for p, q in zip(c0, c1)}
        if len(d) > 1:
            bad.append(f"{name}: points moved within ({len(d)} different moves)")
    return bad


# ------------------------------------------------------------------------------- the marks kept as drawn (item 7)
# The cedilla, the ogonek, the comma below and the capital hook above keep their drawings (their nodes are at
# extremes and joins already); their smooth nodes between two curves meet at one curvature by handle lengths only
# (the skill's limit 1.25; loops.even_nodes' rule, on the handle's own line), each handle inside its triangle.
EVEN = ("cedillacomb", "cedillacomb.case", "cedilla", "ogonekcomb", "ogonekcomb.case", "ogonek", "commaaccentcomb",
        "commaaccentcomb.case", "hookabovecomb.case")
EVEN_AIM = 1.10


def _seg_k(p0, p1, p2, p3, t):
    u = 1 - t
    d = [3 * (u * u * (p1[i] - p0[i]) + 2 * u * t * (p2[i] - p1[i]) + t * t * (p3[i] - p2[i])) for i in (0, 1)]
    dd = [6 * (u * (p2[i] - 2 * p1[i] + p0[i]) + t * (p3[i] - 2 * p2[i] + p1[i])) for i in (0, 1)]
    v = math.hypot(*d)
    return (d[0] * dd[1] - d[1] * dd[0]) / v ** 3 if v > 1e-9 else 0.0


def _cc_nodes(P):
    """smooth on-curve nodes with a curve on both sides: (i, ka, kb)"""
    n = len(P)
    out = []
    for i, p in enumerate(P):
        if not p.type or not p.smooth or P[(i - 1) % n].type or P[(i + 1) % n].type:
            continue
        a = [P[(i - 3 + m) % n] for m in range(4)]
        b = [P[(i + m) % n] for m in range(4)]
        if not a[0].type or not b[3].type:
            continue
        if math.hypot(a[0].x - a[3].x, a[0].y - a[3].y) < 14 or math.hypot(b[0].x - b[3].x, b[0].y - b[3].y) < 14:
            continue                                         # a soft corner's round, not a span
        ka = _seg_k(*[(q.x, q.y) for q in a], 1.0)
        kb = _seg_k(*[(q.x, q.y) for q in b], 0.0)
        out.append((i, ka, kb))
    return out


def _ratio(ka, kb):
    lo, hi = sorted((abs(ka), abs(kb)))
    return 1.0 if ka * kb < 0 or hi < 1 / 3000 else hi / max(lo, 1e-9)


def _merge_redundant(c, tol=1.0):
    """A smooth node between two curves that is neither an extreme (handles level or upright) nor an inflection,
    where one cubic through both (its ends' tangents kept) stays within tol of them: gone."""
    from ufoLib2.objects import Point
    done = 0
    while True:
        P = c.points
        n = len(P)
        hit = None
        for i, ka, kb in _cc_nodes(P):
            h0, h1 = P[(i - 1) % n], P[(i + 1) % n]
            if h0.x == P[i].x == h1.x or h0.y == P[i].y == h1.y or ka * kb < 0:
                continue
            a = [(P[(i - 3 + m) % n].x, P[(i - 3 + m) % n].y) for m in range(4)]
            b = [(P[(i + m) % n].x, P[(i + m) % n].y) for m in range(4)]
            bez = lambda s, t: tuple((1 - t) ** 3 * s[0][k] + 3 * (1 - t) ** 2 * t * s[1][k] + 3 * (1 - t) * t * t * s[2][k] + t ** 3 * s[3][k] for k in (0, 1))   # noqa: E731
            S = [bez(a, j / 20) for j in range(20)] + [bez(b, j / 20) for j in range(21)]
            fit = SG.fit_cubic(S, unit(a[0], a[1]), unit(b[2], b[3]))
            dev = max(min(math.dist(bez(fit, j / 200), q) for j in range(201)) for q in S)
            if dev < tol:
                hit = (i, fit)
                break
        if not hit:
            return done
        i, fit = hit
        idx = [(i - 2) % n, (i - 1) % n, i, (i + 1) % n, (i + 2) % n]
        keep = [q for k, q in enumerate(P) if k not in idx]
        ins = (i - 3) % n                                    # after the first curve's start node
        new = []
        for k, q in enumerate(P):
            if k in idx:
                if k == idx[0]:
                    new += [Point(round(fit[1][0]), round(fit[1][1])), Point(round(fit[2][0]), round(fit[2][1]))]
                continue
            new.append(q)
        del keep, ins
        c.points[:] = new
        done += 1


def even_marks(font, names=EVEN):
    log = []
    for name in names:
        if name not in font:
            continue
        for c in font[name].contours:
            m = _merge_redundant(c)
            if m:
                log.append(f"{name}: {m} node(s) neither extreme nor inflection merged")
            P = c.points
            n = len(P)
            before = max([_ratio(ka, kb) for _i, ka, kb in _cc_nodes(P)] or [1.0])
            if before <= 1.25:
                continue
            keep = [(q.x, q.y) for q in P]
            for _round in range(8):
                for i, ka, kb in _cc_nodes(P):
                    if _ratio(ka, kb) <= EVEN_AIM or abs(ka) * abs(kb) < 1e-12:
                        continue
                    want = math.sqrt(abs(ka) * abs(kb))
                    node = (P[i].x, P[i].y)
                    for side in (-1, 1):
                        h, far, end = P[(i + side) % n], P[(i + 2 * side) % n], P[(i + 3 * side) % n]
                        L = math.hypot(h.x - node[0], h.y - node[1])
                        u = ((h.x - node[0]) / L, (h.y - node[1]) / L)
                        dist = abs((far.x - node[0]) * u[1] - (far.y - node[1]) * u[0])
                        L2 = min(max(math.sqrt(2 / 3 * dist / want), 0.6 * L), 1.8 * L)
                        w_ = (far.x - end.x, far.y - end.y)
                        den = u[0] * w_[1] - u[1] * w_[0]
                        if abs(den) > 1e-9:
                            tmax = ((end.x - node[0]) * w_[1] - (end.y - node[1]) * w_[0]) / den
                            if tmax > 0:
                                L2 = min(L2, 0.95 * tmax)
                        h.x, h.y = round(node[0] + u[0] * L2), round(node[1] + u[1] * L2)
            after = max([_ratio(ka, kb) for _i, ka, kb in _cc_nodes(P)] or [1.0])
            moved = max(math.hypot(q.x - k[0], q.y - k[1]) for q, k in zip(P, keep))
            if after >= before or moved > 30:
                for q, k in zip(P, keep):
                    q.x, q.y = k
                log.append(f"{name}: left ({before:.2f}; evening reached {after:.2f}, handles {moved:.0f})")
            else:
                log.append(f"{name}: {before:.2f} > {after:.2f} (handles at most {moved:.0f})")
    return log


# The free ends drawn as cuts (the breves' horns, the ogonek's tail): one end rule for every mark, the corners of a
# cut on SOFT as the letters' and the constructed marks' are (a point SOFT along the cut, the curve beside it cut back
# SOFT along itself, the handles 0.55 of the way to the corner). A cut is a straight under END_CUT long between two
# corners whose ink turns under 125 degrees; a join (the ogonek's stub into its letter) is not a free end.
SOFT_MARKS = ("brevecomb", "brevecomb.case", "breve", "breve.case", "breveinvertedcomb", "breveinvertedcomb.case",
              "brevebelowcomb", "brevebelowcomb.case", "ogonekcomb", "ogonekcomb.case", "ogonek")
END_CUT = (20, 62)


def _segments(steps):
    """[(start, step)] for a steps contour, the closing line included"""
    pts = [s if s[0] != "c" else s[3] for s in steps]
    out = []
    for k in range(1, len(steps)):
        out.append((pts[k - 1], steps[k]))
    out.append((pts[-1], pts[0]))
    return out


def soft_cuts(font, names=SOFT_MARKS, r=SOFT, k=0.55):
    log = []
    for name in names:
        if name not in font:
            continue
        g = font[name]
        out, nends = [], 0
        for steps in contours_of(g):
            segs = _segments(steps)
            m = len(segs)
            cuts = set()
            for j, (a, s) in enumerate(segs):
                if s[0] == "c":
                    continue
                if not END_CUT[0] <= math.dist(a, s) <= END_CUT[1]:
                    continue
                if a[1] > -2 and name.startswith("ogonek") and s[1] > -2:
                    continue                                 # the stub into the letter, on the baseline
                pa, ps = segs[j - 1], segs[(j + 1) % m]
                if pa[1][0] != "c" or ps[1][0] != "c":
                    continue
                cuts.add(j)
            if not cuts:
                out.append(steps)
                continue
            new = []
            for j, (a, s) in enumerate(segs):
                end = s if s[0] != "c" else s[3]
                if j in cuts:
                    nends += 1
                    continue
                if s[0] == "c" and (j - 1) % m in cuts:      # a curve leaving a cut: cut back at its start
                    c3 = SG._cut_back((a, s[1], s[2], s[3]), r, False)
                    p0 = c3[0]
                    cut_a, cut_b = segs[(j - 1) % m]
                    q = add(cut_b, unit(cut_b, cut_a), r)
                    new.append(q)
                    new.append(("c", add(q, unit(q, cut_b), k * r), add(p0, unit(c3[1], p0), k * r), p0))
                    s = ("c", c3[1], c3[2], c3[3])
                    if (j + 1) % m in cuts:
                        c3b = SG._cut_back((p0, s[1], s[2], s[3]), r, True)
                        s = ("c", c3b[1], c3b[2], c3b[3])
                    new.append(s)
                    end = s[3]
                elif s[0] == "c" and (j + 1) % m in cuts:    # a curve arriving at a cut: cut back at its end
                    c3 = SG._cut_back((a, s[1], s[2], s[3]), r, True)
                    new.append(("c", c3[1], c3[2], c3[3]))
                else:
                    new.append(s)
                if (j + 1) % m in cuts:
                    p3 = new[-1][3] if new[-1][0] == "c" else new[-1]
                    tan = unit(new[-1][2], p3) if new[-1][0] == "c" else unit(a, p3)
                    ca, cb = segs[(j + 1) % m]
                    q = add(ca, unit(ca, cb), r)
                    new.append(("c", add(p3, tan, k * r), add(q, unit(q, ca), k * r), q))
            # the contour's first element must be a point: start at a cut's far point
            pts_first = [i for i, s in enumerate(new) if s[0] != "c"]
            i0 = pts_first[0]
            new = new[i0:] + new[:i0]
            out.append(new)
        if nends:
            write(g, [whole(s) if s[-1][0] != "c" else s for s in out])
            log.append(f"{name}: {nends} cut(s) on {r}")
    return log
