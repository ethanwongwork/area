"""0.94 (Q1, owner 2026-12-17: "square is simpler and cleaner"): every flat cut's corners square, in every master.

Until 0.93 a flat cut end had both corners rounded on radius 7 (derive.SOFT on the serif tips, normalize.soften_ends
on every other cut of the letters and figures, charset.soft_ends on the plain strokes of the signs, accents.soft_cuts
on the marks, signs.soften, economy.soft_corners, joins.ROUND and normalize.U_head_serifs' literal 7s). Those rules
still draw the corner while the letter is built: about a hundred later rules, the owner's saved edits
(owner_edits.json, matched point for point by shape) and the masters' engine (bold.py, which pairs the Regular's
points with each master's) read the corner's two nodes by their place in the contour. So the corner is made square
here, once, as the last outline step: after normalize (spacing and kerning read the outline before it) and after
every master is built, by one plan read on the Regular and carried to each master point for point.

A rounded corner is read by its shape, not its number: one cubic between two corner nodes, each leg (node to where
the two edges meet) at most LEG_MAX, the turn between the edges arriving and leaving within TURN, convex on the ink
(a crotch's fillet is concave and stays), both handles on their edges (a fillet: the meeting point ahead of the first
node and behind the second). It becomes one corner node where the two edges meet. In a master the meeting point is
read from that master's own edges.

Held (unchanged): the arrows (their 0.94 ends, join 53, free end 75), the ampersand, the partial differential, 6 and 9
(and their small, tabular and old-style forms). Balls, brackets and tails are far larger than LEG_MAX and never read
as a corner."""
import math
import unicodedata

LEG_MAX = 10.0          # the Regular's corners: legs 7 (derive.SOFT), min(7, 0.33 x edge) on short cuts, 3 to 4 scaled
TURN = (40.0, 150.0)    # normalize.END_ANGLE 70 to 125, charset.SOFT_ANGLE 54 to 126; the 2's base under its diagonal
#                         (45), the 5's heel and the stars' points (135 to 138)
HELD_NAMES = ("ampersand", "partialdiff", "six", "nine")
APART_LOG = []          # (master, layer, [(glyph, part, part, white before, after squaring, moved by)])
ARROW_BLOCKS = ((0x2190, 0x21FF), (0x27F0, 0x27FF), (0x2900, 0x297F), (0x2B00, 0x2BFF), (0x1F800, 0x1F8FF))


def _unit(a, b):
    d = (b[0] - a[0], b[1] - a[1])
    L = math.hypot(*d)
    return (d[0] / L, d[1] / L) if L > 1e-9 else None


def _area(P):
    s = 0.0
    for i in range(len(P)):
        x0, y0 = P[i - 1].x, P[i - 1].y
        x1, y1 = P[i].x, P[i].y
        s += x0 * y1 - x1 * y0
    return s / 2


def _meet(p, u, q, w):
    den = u[0] * w[1] - u[1] * w[0]
    if abs(den) < 1e-6:
        return None
    t = ((q[0] - p[0]) * w[1] - (q[1] - p[1]) * w[0]) / den
    return (p[0] + u[0] * t, p[1] + u[1] * t)


def _edges(P, i, span=4):
    """The edge arriving at the corner's first node and the edge leaving its last, as (point, direction)."""
    n = len(P)
    a, h1, h2, b = P[i], P[(i + 1) % n], P[(i + span - 2) % n], P[(i + span - 1) % n]
    prev, nxt = P[(i - 1) % n], P[(i + span) % n]
    u_in = _unit((prev.x, prev.y), (a.x, a.y)) or _unit((a.x, a.y), (h1.x, h1.y))
    u_out = _unit((b.x, b.y), (nxt.x, nxt.y)) or _unit((h2.x, h2.y), (b.x, b.y))
    return (a.x, a.y), u_in, (b.x, b.y), u_out


def corner_at(P, i, ink_sign, span=4, leg_max=LEG_MAX, turn=TURN):
    """(the meeting point, leg in, leg out) when P[i:i+span] is a rounded convex corner of the ink, else None.
    span 4: one cubic; span 7: two cubics through a smooth node (the signs' corners: soften's middle node)."""
    n = len(P)
    if n < span + 2:
        return None
    pts = [P[(i + k) % n] for k in range(span)]
    kinds = [bool(p.type) for p in pts]
    if span == 4 and kinds != [True, False, False, True]:
        return None
    if span == 7 and (kinds != [True, False, False, True, False, False, True] or not pts[3].smooth):
        return None
    if pts[-1].type != "curve" or (span == 7 and pts[3].type != "curve"):
        return None
    pa, u_in, pb, u_out = _edges(P, i, span)
    if u_in is None or u_out is None:
        return None
    cross = u_in[0] * u_out[1] - u_in[1] * u_out[0]
    t = math.degrees(math.atan2(cross, u_in[0] * u_out[0] + u_in[1] * u_out[1]))
    if not turn[0] <= abs(t) <= turn[1] or (t > 0) != (ink_sign > 0):
        return None
    X = _meet(pa, u_in, pb, u_out)
    if X is None:
        return None
    da, db = math.hypot(X[0] - pa[0], X[1] - pa[1]), math.hypot(X[0] - pb[0], X[1] - pb[1])
    if da > leg_max or db > leg_max or max(da, db) < 0.3:
        return None
    if (X[0] - pa[0]) * u_in[0] + (X[1] - pa[1]) * u_in[1] < -0.5 or \
            (pb[0] - X[0]) * u_out[0] + (pb[1] - X[1]) * u_out[1] < -0.5:
        return None                     # the meeting point is not between the two nodes: not a rounded corner
    for p in pts:                       # the whole corner lies close about its meeting point
        if math.hypot(p.x - X[0], p.y - X[1]) > 1.2 * leg_max:
            return None
    return X, da, db


def held(font, name):
    """The glyphs this rule leaves: arrows, and the held shapes (ampersand, partial differential, 6 and 9)."""
    g = font[name]
    base = name.split(".")[0]
    cps = list(g.unicodes) or (list(font[base].unicodes) if base in font else [])
    if "arrow" in name.lower() or any(lo <= u <= hi for u in cps for lo, hi in ARROW_BLOCKS):
        return True
    if any(name == h or name.startswith(h + ".") or name.startswith(h + "superior") or name.startswith(h + "inferior")
           for h in HELD_NAMES):
        return True
    for u in cps:                       # ⁶ ₆ ⁹ ₉ and the like carry the figure's drawing
        try:
            nm = unicodedata.name(chr(u))
        except ValueError:
            continue
        if nm.startswith(("SUPERSCRIPT SIX", "SUBSCRIPT SIX", "SUPERSCRIPT NINE", "SUBSCRIPT NINE")):
            return True
        if u in (0x0026, 0x2202, 0x214B, 0xFE60, 0xFF06):  # & ∂ ⅋ and the small and full-width ampersands
            return True
    return False


def glyph_plan(g):
    """{contour index: [(first index, span)]} for every rounded corner of the glyph's outline."""
    if not g.contours:
        return {}
    areas = [_area(c.points) for c in g.contours]
    outer = 1 if max(areas, key=abs) > 0 else -1
    plan = {}
    for ci, (c, ar) in enumerate(zip(g.contours, areas)):
        P = c.points
        if (ar > 0) != (outer > 0):
            continue                    # a counter: its corners are the ink's hollows, never a cut's end
        sign = 1 if ar > 0 else -1      # a convex corner of the ink turns the contour's own way
        used, found = set(), []
        for span in (7, 4):
            for i in range(len(P)):
                if corner_at(P, i, sign, span) is None:
                    continue
                idx = {(i + k) % len(P) for k in range(span)}
                if idx & used:
                    continue
                used |= idx
                found.append((i, span))
        if found:
            plan[ci] = found
    return plan


def apply(g, plan, ref=None):
    """Each planned corner of g one node where g's own two edges meet. ref: the glyph the plan was read on (its
    contours' point counts must be g's). Returns the number of corners made square, or a string when g differs."""
    if ref is not None:
        if [len(c.points) for c in ref.contours] != [len(c.points) for c in g.contours]:
            return "points differ from the Regular's"
        for ci, idx in plan.items():
            for i, span in idx:
                R, P = ref.contours[ci].points, g.contours[ci].points
                if [p.type for p in (R[(i + k) % len(R)] for k in range(span))] != \
                        [p.type for p in (P[(i + k) % len(P)] for k in range(span))]:
                    return "a corner's point types differ from the Regular's"
    from ufoLib2.objects import Point
    k_ = 0
    for ci, idx in plan.items():
        P = list(g.contours[ci].points)
        n = len(P)
        rep, skip = {}, set()
        for i, span in idx:
            pa, u_in, pb, u_out = _edges(P, i, span)
            X = _meet(pa, u_in, pb, u_out) if u_in and u_out else None
            if X is None:
                continue
            if math.hypot(X[0] - pa[0], X[1] - pa[1]) > 4 * LEG_MAX or math.hypot(X[0] - pb[0], X[1] - pb[1]) > 4 * LEG_MAX:
                continue                # a master whose edges run nearly level: leave the corner (never a spike)
            rep[i] = Point(round(X[0]), round(X[1]), P[i].type, smooth=False, name=P[i].name,
                           identifier=P[i].identifier)
            skip |= {(i + k) % n for k in range(span)}
            k_ += 1
        out = []
        for j in range(n):
            if j in rep:
                out.append(rep[j])
            elif j not in skip:
                out.append(P[j])
        g.contours[ci].points[:] = out
    return k_


# Glyphs placed by their ink keep it where the placement put it (audit_charset: the lowercase accents 89 over the
# x-height, the capital circumflex and caron one height over their anchor, the lozenge on O's lines): a square corner
# reaches up to 3 units past its rounded one, so a mark's edge toward its base moves back by what the squaring moved
# it (the whole mark, anchors kept), and the lozenge is scaled upright about its middle onto its old top and bottom.
INK_SCALED = ("lozenge",)


def _ink(g):
    from fontTools.pens.boundsPen import BoundsPen
    pen = BoundsPen(None)
    for c in g.contours:
        c.draw(pen)
    return pen.bounds


def ink_rule(g):
    """'bottom' (a mark above its base), 'top' (a mark below), 'both' (scaled), or None."""
    if g.name in INK_SCALED:
        return "both"
    names = {a.name for a in g.anchors}
    if "_top" in names:
        return "bottom"
    if "_bottom" in names:
        return "top"
    return None


def keep_ink(g, before):
    """g's ink back on the edge (or edges) its placement used, after its corners were made square."""
    rule, after = ink_rule(g), _ink(g)
    if rule is None or before is None or after is None:
        return 0.0
    if rule == "both":
        (b0, b1), (a0, a1) = (before[1], before[3]), (after[1], after[3])
        if (a0, a1) == (b0, b1) or a1 - a0 <= 0:
            return 0.0
        k = (b1 - b0) / (a1 - a0)
        for c in g.contours:
            for p in c.points:
                p.y = round(b0 + (p.y - a0) * k)
        return max(abs(a0 - b0), abs(a1 - b1))
    dy = (before[1] - after[1]) if rule == "bottom" else (before[3] - after[3])
    dy = round(dy)
    if dy:
        for c in g.contours:
            for p in c.points:
                p.y += dy
    return dy


def restack(layer, grown):
    """Stacked marks (charset: the upper mark STACK_GAP over the lower's ink): each mark above another rises by what
    squaring added to the top of the marks under it. grown: {mark: its top's growth}. Returns the composites moved."""
    moved = []
    for g in layer:
        if len(g.components) < 3:
            continue
        rise, last = 0, None
        for c in g.components:
            b = c.baseGlyph
            if b not in layer or ink_rule(layer[b]) != "bottom":
                continue
            if last is not None:
                rise += grown.get(last, 0)
                if rise:
                    t = list(c.transformation)
                    t[5] += rise
                    c.transformation = tuple(t)
                    moved.append(g.name)
            last = b
    return moved


# 0.94 (F4; Q1's qa): a square corner reaches a little past the rounded one it replaces. Where two inks of one glyph
# stood apart by about a unit in a master (the Bold's hungarumlaut.case strokes 0.9, registered's R and ring 1.7), the
# squared corner made them meet. Each glyph keeps the white it had between its separate inks: if squaring joins two
# parts, or brings them nearer than they were, they move apart again by the least amount: side by side, each part
# half of it along the line between their centres (the glyph's middle and advance kept); one inside the other's
# counter (the R in the ring), the inner part drawn in about its own centre. In every layer the plan reaches.
APART_MIN = 0.9          # the white the squared parts keep at least (the Bold's hungarumlaut before squaring)
APART_WATCH = 3.0        # parts further apart than this before squaring are left as they are


def _flat(c, n=40):
    P = [(p.x, p.y, p.type) for p in c.points]
    m = len(P)
    k0 = next((i for i in range(m) if P[i][2]), None)
    if k0 is None:
        return []
    out, k = [], k0
    for _ in range(m + 1):
        a, b = P[k], P[(k + 1) % m]
        if b[2] is None:
            c1, c2, d = P[(k + 1) % m], P[(k + 2) % m], P[(k + 3) % m]
            for j in range(n):
                t = j / n
                u = 1 - t
                out.append((u ** 3 * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * d[0],
                            u ** 3 * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * d[1]))
            k = (k + 3) % m
        else:
            out.append(a[:2])
            k = (k + 1) % m
        if k == k0:
            break
    return out


def _parts(g):
    """The glyph's separate inks: [[contour index, ...]] (each outer contour with the holes inside it)."""
    from matplotlib.path import Path as MP
    F = [_flat(c) for c in g.contours]
    A = [sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P))) / 2 for P in F]
    outer = [i for i in range(len(F)) if F[i] and A[i] > 0]
    parts = {i: [i] for i in outer}
    for j in range(len(F)):
        if j in outer or not F[j]:
            continue
        hosts = [i for i in outer if MP(F[i]).contains_point(F[j][0])]
        if hosts:
            parts[min(hosts, key=lambda i: abs(A[i]))].append(j)
    return list(parts.values()), F


def _seg_dist(P, Q):
    import numpy as np
    P, Q = np.array(P, float), np.array(Q, float)
    best = 1e9
    for X, Y in ((P, Q), (Q, P)):
        a, b = Y, np.roll(Y, -1, axis=0)
        ab = b - a
        L2 = np.maximum((ab ** 2).sum(1), 1e-12)
        for p in X:
            t = np.clip(((p - a) * ab).sum(1) / L2, 0, 1)
            d = np.hypot(*(a + t[:, None] * ab - p).T).min()
            best = min(best, d)
    return float(best)


def _cross(P, Q):
    """Whether polygons P and Q cross or one holds a point of the other inside its edge (they touch)."""
    from matplotlib.path import Path as MP
    return MP(P).contains_points(Q).any() or MP(Q).contains_points(P).any()


def _apart(F, a, b):
    """(white between parts a and b of flattened contours F, -1 where they touch; (inner, outer) where one part lies
    in the other's counter, else None)."""
    from matplotlib.path import Path as MP
    oa, ob = F[a[0]], F[b[0]]
    if MP(oa).contains_point(ob[0]) or MP(ob).contains_point(oa[0]):
        inner, outer = (b, a) if MP(oa).contains_point(ob[0]) else (a, b)
        holes = [h for h in outer[1:] if MP(F[h]).contains_point(F[inner[0]][0])]
        if not holes:
            return 1e9, (inner, outer)
        h = holes[0]
        if not MP(F[h]).contains_points(F[inner[0]]).all():
            return -1.0, (inner, outer)
        return _seg_dist(F[inner[0]], F[h]), (inner, outer)
    return (-1.0 if _cross(oa, ob) else _seg_dist(oa, ob)), None


def keep_apart(g, before):
    """g's separate inks at least the white they had before squaring (`before`: g's contours before, flattened), up
    to APART_MIN. Returns [(glyph, part, part, white before, after squaring, moved by)]."""
    if g is None or len(g.contours) < 2 or before is None:
        return []
    parts, F = _parts(g)
    out = []
    for i in range(len(parts)):
        for j in range(i + 1, len(parts)):
            a, b = parts[i], parts[j]
            w0, _io = _apart(before, a, b)
            w1, io = _apart(F, a, b)
            if w0 < 0 or w0 > APART_WATCH or w1 >= w0 - 0.05:
                continue
            want = max(APART_MIN, w0)
            idx = [ci for ci in a + b]
            orig = {ci: [(p.x, p.y) for p in g.contours[ci].points] for ci in idx}
            moved = None
            for step in range(1, 41):
                k = 0.25 * step
                for ci in idx:
                    for p, (x, y) in zip(g.contours[ci].points, orig[ci]):
                        p.x, p.y = x, y
                _move(g, a, b, io, k)
                for ci in idx:
                    for p in g.contours[ci].points:
                        p.x, p.y = round(p.x), round(p.y)
                F = [_flat(c) for c in g.contours]
                w, _x = _apart(F, a, b)
                if w >= want - 1e-6:
                    moved = k
                    break
            out.append((g.name, tuple(a), tuple(b), round(w0, 2), round(w1, 2), moved))
            parts, F = _parts(g)
    return out


def _move(g, a, b, io, k):
    """Parts a and b moved apart by k units (side by side, half each), or the inner part drawn in about its centre
    by k units on its shorter half-side (one in the other's counter)."""
    pts = lambda idx: [p for ci in idx for p in g.contours[ci].points]   # noqa: E731
    box = lambda P: (min(p.x for p in P), min(p.y for p in P), max(p.x for p in P), max(p.y for p in P))   # noqa: E731
    if io is None:
        A, B = box(pts(a)), box(pts(b))
        u = _unit(((A[0] + A[2]) / 2, (A[1] + A[3]) / 2), ((B[0] + B[2]) / 2, (B[1] + B[3]) / 2)) or (1.0, 0.0)
        for p in pts(a):
            p.x, p.y = p.x - u[0] * k / 2, p.y - u[1] * k / 2
        for p in pts(b):
            p.x, p.y = p.x + u[0] * k / 2, p.y + u[1] * k / 2
    else:
        I = box(pts(io[0]))
        c = ((I[0] + I[2]) / 2, (I[1] + I[3]) / 2)
        s = 1 - k / (min(I[2] - I[0], I[3] - I[1]) / 2)
        for p in pts(io[0]):
            p.x, p.y = c[0] + (p.x - c[0]) * s, c[1] + (p.y - c[1]) * s


def _round_all(g):
    for c in g.contours:
        for p in c.points:
            p.x, p.y = round(p.x), round(p.y)


def _square_layer(L, plan, ref=None, problems=None, label=""):
    """Squares the planned glyphs of one layer, keeps the placed inks, the white between a glyph's inks and the
    stacks. Returns the corner count."""
    total, grown = 0, {}
    for n, p in plan.items():
        if n not in L:
            continue
        before = _ink(L[n])
        flat0 = [_flat(c) for c in L[n].contours] if len(L[n].contours) > 1 else None
        r = apply(L[n], p, ref[n] if ref else None)
        if isinstance(r, str):
            if problems is not None:
                problems.append(f"{label} [{L.name}] {n}: {r}")
            continue
        total += r
        kept = keep_apart(L[n], flat0)
        if kept:
            APART_LOG.append((label, L.name, kept))
        keep_ink(L[n], before)
        after = _ink(L[n])
        if before and after and ink_rule(L[n]) == "bottom":
            grown[n] = round(after[3] - before[3])
    restack(L, grown)
    return total


def font_plan(font, layer=None):
    """{glyph name: plan} over one layer of the font (default: its default layer), the held glyphs left out."""
    L = font.layers.defaultLayer if layer is None else font.layers[layer]
    out = {}
    for g in L:
        if g.name in font and held(font, g.name):
            continue
        p = glyph_plan(g)
        if p:
            out[g.name] = p
    return out


def square_font(font):
    """Every layer of one font (the static Regular): its corners read on itself. Returns {layer: corners}."""
    done = {}
    for L in font.layers:
        done[L.name] = _square_layer(L, font_plan(font, L.name))
    return done


def square_masters(reg, masters):
    """The variable font's sources: the default master reg and the other masters (every layer), each glyph squared
    on the plan read on reg's default layer, point for point. Returns (corners, [problems])."""
    plan = font_plan(reg)
    ref = {n: _copy(reg[n]) for n in plan}
    problems = []
    total = _square_layer(reg.layers.defaultLayer, plan)
    for name, u in masters:
        for L in u.layers:
            _square_layer(L, plan, ref, problems, name)
    return total, problems


def _copy(g):
    import copy
    return copy.deepcopy(g)


# 0.94 (F4, Part B 6): the Light's sides after squaring. The engine sets each named Light side (light_bearings.json)
# from the Regular's zone edges before squaring; a square corner reaches its edge by up to 2 units more or less in
# the Light than in the Regular (E's arm 1.0, F 1.4, t 1.7, z 0.8), so the Light's right side no longer stood where
# bold.check_light_bearings reads it. Each such side is set again from the square outlines: the advance moves by the
# whole units that bring the side nearest its want (and every composite drawn on the glyph at its advance with it).
# Only misses up to SIDE_SQUARE units (the most a square corner reaches); a larger miss is not squaring's.
SIDE_SQUARE = 2.5


def light_sides(reg, light, stem):
    import bold as B
    done = []
    for name, side, want, got in B.check_light_bearings(reg, light, stem):
        if side != "right" or abs(want - got) > SIDE_SQUARE or name not in light:
            continue
        g = light[name]
        d = round(want - got)
        if not d:
            continue
        old = g.width
        g.width = old + d
        for c in light:
            if c.components and c.components[0].baseGlyph == name and c.width == old:
                c.width = old + d
        done.append((name, d))
    return done
