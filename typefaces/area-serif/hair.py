"""Area Serif 0.84 (Regular pass 2, strokes, sizes and ink): a round stroke's thin place on its ladder step.

The stroke audit (`build/owner9/stroke-084c/`) and the placement census (`place-084b`, list B) read the thin level
strokes of the round letters off the ladder: J's hook bottom 37.5 / 41.4 against the capitals' hairline 47, 5's bowl
top 41.4, f's hook top 38.8 (43), G's bottom 45.3 (and 40.8 to its right), C 48.6, the 6's top and the 9's bottom
46.1 (44.3 off the node), the 8 48.1; c's and e's lower strokes never thin to the hairline (50.8 / 49.4 against 43).

The rule (`hairlines`): a round stroke's thin place is the thinnest place across it near its level extremes (the
largest ink circle touching the edge, read every unit along both edges within `REACH` of the two extreme nodes), and
that place carries the class's hairline exactly (lowercase 43, capitals and figures 47: the ladder). The stroke is
found by what it is: a pair of level extreme nodes facing each other across the ink, the outer on the letter's edge
(its zone line or the bowl's outside), the inner on the counter's. Only the inner node moves, upright, with its two
handles (rigidly: the curve either side keeps its tangent and its handle lengths), by the least whole-unit amount that
brings the thin place to the hairline; the outside, every zone line and every other node stay. Composites, the
ligatures, the figures' small forms and the struck letters follow (the rule runs before spacing and the charset).
"""
import math

import ladder as LD

import numpy as np

SOLVE_REACH = 25    # 0.90 (C5): the inner node's largest upright move in `solve`
REACH = 40          # edge places read within this of either extreme node
STEP = 1.0
HAIR_LC, HAIR_CAP = LD.HAIR, LD.CAP_HAIR   # 0.90 (C5): the ladder's hairlines by name

# glyph -> strokes ("top": the highest pair of level extremes, "bottom": the lowest, "bowl": the highest pair under
# the x-height in a figure, the 5's bowl under its flat stroke)
STROKES = {
    "J": ("bottom",), "f": ("top",), "five": ("bowl",), "G": ("bottom",), "C": ("bottom",),
    "eight": ("top", "bottom"), "c": ("bottom",), "e": ("bottom",),
    # 0.86 (pass B, fixlist 2.14): ẞ's top and bottom read 52.0 / 52.8 (Libre Baskerville's), the capitals' hairline 47
    "Germandbls": ("top", "bottom"),
    # 0.86 (pass C, fixlist 3.3): the 2's top read 48.7 across its outer level extreme and 47.5 across its counter's
    # (the pair 17 apart level, 721 / 673), its thinnest 44.4 within REACH (the stroke runs on thinning into its ball:
    # the 2's own stress, thinnest at 43 by the neck). The 0 and the 3 stand their top pair one hairline apart (721 /
    # 674, 47 across both nodes). "pair": the pair's own distance is the class's hairline (the counter's node moves
    # upright with its handles); the thinnest place is left where the stroke runs into the ball
    "two": ("pair",),
    "U": ("bottom",),
    "g": ("counter_bottom",),  # 0.90 (C5): g's upper bowl's bottom read 41 against the hairline 53 (by no rule since 0.81)     # 0.90 (C5): U's bottom read 62 against the capital hairline 58 (64 in 0.89, by no rule)
}
CAPS = set("JGC") | {"five", "six", "nine", "eight", "two"}


def _flat(P):
    """Closed point list -> dense polyline (N, 2) and, per sample, the node index it belongs near."""
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2]]
    out = []
    for k, i0 in enumerate(on):
        i1 = on[(k + 1) % len(on)]
        offs = []
        j = (i0 + 1) % n
        while j != i1:
            offs.append(P[j][:2]); j = (j + 1) % n
        a, b = np.array(P[i0][:2], float), np.array(P[i1][:2], float)
        if len(offs) == 2:
            c1, c2 = np.array(offs[0], float), np.array(offs[1], float)
            L = np.hypot(*(b - a)) + np.hypot(*(c1 - a)) + np.hypot(*(c2 - b))
            t = np.linspace(0, 1, max(8, int(L / 0.5)), endpoint=False)[:, None]
            out.append((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t ** 2 * c2 + t ** 3 * b)
        else:
            L = np.hypot(*(b - a))
            t = np.linspace(0, 1, max(2, int(L / 0.5)), endpoint=False)[:, None]
            out.append(a + t * (b - a))
    return np.concatenate(out)


def _inside(pt, polys):
    x, y = pt
    c = False
    for Pl in polys:
        xs, ys = Pl[:, 0], Pl[:, 1]
        xs2, ys2 = np.roll(xs, -1), np.roll(ys, -1)
        m = (ys > y) != (ys2 > y)
        xi = xs[m] + (y - ys[m]) * (xs2[m] - xs[m]) / (ys2[m] - ys[m])
        c ^= bool(np.sum(xi > x) % 2)
    return c


def balls(cs, centres, reach=REACH):
    """Width (the medial ball's diameter) at every edge place within `reach` of any centre, every unit."""
    polys = [_flat(P) for P in cs]
    allp = np.concatenate(polys)
    res = []
    for Pl in polys:
        d = np.roll(Pl, -1, 0) - np.roll(Pl, 1, 0)
        L = np.hypot(d[:, 0], d[:, 1]) + 1e-9
        nrm = np.stack([-d[:, 1], d[:, 0]], 1) / L[:, None]
        near = np.zeros(len(Pl), bool)
        for c in centres:
            near |= np.hypot(Pl[:, 0] - c[0], Pl[:, 1] - c[1]) < reach
        idx = np.nonzero(near)[0][::2]
        for i in idx:
            p, nv = Pl[i], nrm[i]
            if not _inside(p + nv * 0.8, polys):
                nv = -nv
            q = allp - p
            dn = q @ nv
            dd = (q ** 2).sum(1)
            ok = (dn > 1e-3) & (dd > 4.0)
            if not ok.any():
                continue
            r = np.min(dd[ok] / (2 * dn[ok]))
            res.append((2 * r, p))
    return res


def pairs(P_all):
    """Level extreme nodes (smooth, level handles, between curves) facing each other across the ink: [(outer, inner)]
    as (contour, index), outer the one on the letter's outside edge (further from the counter)."""
    nodes = []
    for ci, P in enumerate(P_all):
        n = len(P)
        for i, q in enumerate(P):
            if not q[2] or not q[3] or P[(i - 1) % n][2] or P[(i + 1) % n][2]:
                continue
            if abs(P[(i - 1) % n][1] - q[1]) > 0.6 or abs(P[(i + 1) % n][1] - q[1]) > 0.6:
                continue
            nodes.append((ci, i, q[0], q[1]))
    polys = [_flat(P) for P in P_all]
    out = []
    for a in nodes:
        up = _inside((a[2], a[3] + 2), polys)            # ink above a: a is a bottom edge
        best = None
        for b in nodes:
            if b is a:
                continue
            dy = b[3] - a[3]
            if (up and not 15 < dy < 90) or (not up and not -90 < dy < -15) or abs(b[2] - a[2]) > 80:
                continue
            if _inside((b[2], b[3] + (2 if up else -2)), polys):   # b must face a across the ink
                continue
            if best is None or abs(dy) < abs(best[3] - a[3]):
                best = b
        if best is not None:
            out.append((a, best, "bottom" if up else "top"))
    return out


RIGID = [False]     # 0.90 (C5b, build 4): set while a held shape is built (figs' 9 / 6 / ∂): rigid moves as at C5


def _move(P, i, dy):
    n = len(P)
    P0 = P
    P = list(P)
    for j in ((i - 1) % n, i, (i + 1) % n):
        x, y, t, s = P[j]
        P[j] = (x, y + dy, t, s)
    return P if RIGID[0] else carry(P0, P)


# 0.90 (C5b): a node a rule moves carries its curves' tension. Until C5 the moved node took its two handles rigidly
# and the curves either side kept their handle lengths: right for the 0.84 moves of 2 to 6 units, wrong for the ladder's
# 10 to 25 (a's counter bottom +11 left the quarter beside it with a handle 0.93 of the way to the handles' meeting
# point (0.75 before): its lower left went flat; the hooked capitals' handles ran past their meeting point; d's foot
# bracket and U's head bracket the same). The rule: on every curve with one end moved (with its handle, rigidly) and the
# other end where it was, each handle keeps its tension, its length over its own distance to the meeting point of the
# two handle lines (the Bezier rule the bowls are built by: SKILL, Bowl); the handles' directions stay, so every smooth
# node stays smooth. A curve whose handle lines do not meet ahead of both ends (an S, a straight) is left as moved.
CARRY_PARALLEL = 0.12      # |sin| of the angle between the handle lines under which they are taken as parallel


def _meet(p0, d0, p3, d3):
    """s, u with p0 + s d0 = p3 + u d3 (d0, d3 unit), or None."""
    den = d0[0] * d3[1] - d0[1] * d3[0]
    if abs(den) < CARRY_PARALLEL:
        return None
    rx, ry = p3[0] - p0[0], p3[1] - p0[1]
    s = (rx * d3[1] - ry * d3[0]) / den
    u = (rx * d0[1] - ry * d0[0]) / den
    return s, u


def carry(before, after, whole=None):
    """`after` (a contour as (x, y, type, smooth) tuples, a rule's moves applied to `before`) with every curve whose
    one end moved rigidly with its handle and whose other end stayed put given back its two tensions. Whole units
    where the handles were whole (whole=None), or as told."""
    n = len(after)
    if n != len(before):
        return after
    out = list(after)
    on = [k for k, q in enumerate(after) if q[2]]
    for a_, i in enumerate(on):
        j = on[(a_ + 1) % len(on)]
        h1, h2 = (i + 1) % n, (i + 2) % n
        if (i + 3) % n != j or after[j][2] != "curve" or after[h1][2] or after[h2][2]:
            continue
        b0, b1, b2, b3 = (before[k][:2] for k in (i, h1, h2, j))
        a0, a1, a2, a3 = (after[k][:2] for k in (i, h1, h2, j))
        if (b0, b1, b2, b3) == (a0, a1, a2, a3):
            continue
        v0 = (a0[0] - b0[0], a0[1] - b0[1])
        v3 = (a3[0] - b3[0], a3[1] - b3[1])
        if v0 == v3:
            continue                                   # the whole curve moved: nothing to carry
        rigid0 = (a1[0] - a0[0], a1[1] - a0[1]) == (b1[0] - b0[0], b1[1] - b0[1])
        rigid3 = (a2[0] - a3[0], a2[1] - a3[1]) == (b2[0] - b3[0], b2[1] - b3[1])
        if not (rigid0 and rigid3):
            continue
        L0, L3 = math.dist(b0, b1), math.dist(b2, b3)
        if L0 < 1 or L3 < 1:
            continue
        d0 = ((b1[0] - b0[0]) / L0, (b1[1] - b0[1]) / L0)
        d3 = ((b2[0] - b3[0]) / L3, (b2[1] - b3[1]) / L3)
        mb, ma = _meet(b0, d0, b3, d3), _meet(a0, d0, a3, d3)
        if not mb or not ma or min(mb + ma) <= 1:
            continue
        t0, t3 = L0 / mb[0], L3 / mb[1]
        n1 = (a0[0] + d0[0] * t0 * ma[0], a0[1] + d0[1] * t0 * ma[0])
        n2 = (a3[0] + d3[0] * t3 * ma[1], a3[1] + d3[1] * t3 * ma[1])
        if whole or (whole is None and all(float(v).is_integer() for v in a1 + a2)):
            n1, n2 = (round(n1[0]), round(n1[1])), (round(n2[0]), round(n2[1]))
        out[h1] = (n1[0], n1[1]) + tuple(after[h1][2:])
        out[h2] = (n2[0], n2[1]) + tuple(after[h2][2:])
    return out


def carry_points(contour, before_xy, whole=None):
    """carry() on a ufoLib2 contour in place; before_xy the [(x, y)] its points had before the rule moved them."""
    P = contour.points
    b = [(x, y, p.type, p.smooth) for (x, y), p in zip(before_xy, P)]
    a = [(p.x, p.y, p.type, p.smooth) for p in P]
    for p, q in zip(P, carry(b, a, whole)):
        p.x, p.y = q[0], q[1]


def carry_glyph(g, before):
    """carry_points on every contour of g; before = [[(x, y)] per contour] taken before the rule."""
    for c, b in zip(g.contours, before):
        if len(b) == len(c.points):
            carry_points(c, b)


def xy(g):
    return [[(p.x, p.y) for p in c.points] for c in g.contours]


def thinnest(cs, a, b, reach=REACH):
    w = balls(cs, [(a[2], a[3]), (b[2], b[3])], reach)
    return min(w, key=lambda t: t[0]) if w else (None, None)


def solve(cs, outer, inner, side, target, reach=REACH):
    """The least whole-unit upright move of the inner node bringing the thinnest place to target."""
    ci, i = inner[0], inner[1]
    sgn = 1 if side == "bottom" else -1     # bottom stroke: the inner node is above; moving it up thickens
    def at(dy):
        c2 = [list(P) for P in cs]
        c2[ci] = _move(cs[ci], i, sgn * dy)
        inn = (ci, i, inner[2], inner[3] + sgn * dy)
        return thinnest(c2, outer, inn, reach)[0], c2
    w0, _ = at(0)
    best = (abs(w0 - target), 0)
    for dy in range(-SOLVE_REACH, SOLVE_REACH + 1):   # 0.90 (C5): was 14 (J's bottom needed 23 to the new step)
        w, _ = at(dy)
        if w is not None and abs(w - target) < best[0] - 1e-6:
            best = (abs(w - target), dy)
    return best[1] * sgn, w0, at(best[1])[0]


# ------------------------------------------------------------------------- a figure's hairline along its turn (0.88)
# 0.88 (pass T3, item 1 and 2): the thickness study (build/thick088) read the 2's top stroke 41.9 / 42.3 where it
# turns down into its ball (the pair at the extremes 47, the counter's node 17 left of the outer one, so the stroke is
# 46 already beside the extreme), ² ₂ 34.3 against the small figures' 39, ⁸ ₈ 36.6 / 37.2 at their bowls' lower turn
# (the full 8 holds 47.4 there: the small figures' level and upright moves leave the counter's handles long, its
# quarter at 0.74 of its reach against the 8's 0.60, so the counter runs close to the outside off the extreme). 0.86's
# pass C left the 2's turn as its stress; the 0.88 brief sets it at the hairline. The rule (`turn`), after a stroke's
# extremes are placed: the stroke nowhere under the class's hairline from its extreme along both counter curves that
# leave the inner extreme node (the least edge-to-edge distance from the counter curve to the two outer curves at the
# outer extreme node). Where it is, the inner node moves away from the outer by the least whole unit that, with that
# curve's two handles shortened together (directions and nodes kept, by one share s, solved), brings the least to the
# hairline; a handle no shorter than the outer curves' own least share of reach (so the counter's quarter is never
# flatter than the outside's). Then whole units. Only the figures named in TURNS (and the small forms, charset).
# The 2 is not among them (tried in T3's first build, withdrawn): its turn reaches 47 only with the counter's
# top-left quarter at 0.42 of its reach (and the node 1 down, the pair 48), where `figs.figure_family` (0.84, the
# owner's "curves ... mathematically precise / even") holds every figure's inside quarter at 0.60 and put it back
# (42.65 at the turn after the build, the node's unit for nothing); the small 2 follows its 2. Held for the owner.
# The small 8's quarters, shortened from 0.74, move towards that same 0.60 (the full 8 stands 47.3 / 46.7: kept).
TURNS = {"eight": ("top", "bottom")}
TURN_DY = 3                  # at most this many units off the pair (a larger need is held and reported)
TURN_TOL = 0.5


def _cubic(a, b, c, d, n=240):
    t = np.linspace(0, 1, n)[:, None]
    a, b, c, d = (np.asarray(v, float) for v in (a, b, c, d))
    return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d


def _seg(P, i, fwd):
    """The segment of closed list P leaving on-curve node i forward (fwd) or backward: (indices of its 4 points) or
    None when it is not a curve."""
    n = len(P)
    s = 1 if fwd else -1
    idx = [(i + s * k) % n for k in range(4)]
    if P[idx[1]][2] is not None or P[idx[2]][2] is not None or P[idx[3]][2] is None:
        return None
    return idx


def _share(P, idx):
    """Each handle's length over its curve's reach along the handle's direction (the 0.82 circled ring's tension)."""
    a, h1, h2, b = (np.asarray(P[k][:2], float) for k in idx)
    out = []
    for p0, h in ((a, h1), (b, h2)):
        u = h - p0
        L = np.hypot(*u)
        if L < 1e-9:
            out.append(0.0)
            continue
        reach = abs(b[0] - a[0]) if abs(u[0]) > abs(u[1]) else abs(b[1] - a[1])
        out.append(L / max(reach, 1e-9))
    return out


def turn(cs, outer, inner, target, side):
    """The stroke from (outer, inner) extremes nowhere under target along the counter's two curves at the inner node.
    Returns (new cs, log text)."""
    oc, oi = outer[0], outer[1]
    ic, ii = inner[0], inner[1]
    Po = cs[oc]
    Os = [s for s in (_seg(Po, oi, True), _seg(Po, oi, False)) if s]
    if not Os:
        return cs, "no outer curve"
    O = np.vstack([_cubic(*(Po[k][:2] for k in s), n=400) for s in Os])
    floor = min(min(_share(Po, s)) for s in Os)
    away = -1 if side == "top" else 1                 # a top stroke's counter node moves down, a bottom one's up

    def curves(P):
        return [s for s in (_seg(P, ii, False), _seg(P, ii, True)) if s]

    def least(P, s_idx=None):
        segs = [s_idx] if s_idx else curves(P)
        if not segs:
            return None
        I = np.vstack([_cubic(*(P[k][:2] for k in s)) for s in segs])
        return float(np.sqrt(((I[:, None, :] - O[None, :, :]) ** 2).sum(-1)).min())

    def scaled(P, s_idx, s):
        P = list(P)
        a, b = s_idx[0], s_idx[3]
        for h, e in ((s_idx[1], a), (s_idx[2], b)):
            x, y, t, sm = P[h]
            P[h] = (P[e][0] + (x - P[e][0]) * s, P[e][1] + (y - P[e][1]) * s, t, sm)
        return P

    P0 = cs[ic]
    w0 = least(P0)
    if w0 is None or w0 >= target - TURN_TOL:
        return cs, f"{w0:.1f} kept" if w0 is not None else "no counter curve"
    for dy in range(0, TURN_DY + 1):
        P = _move(P0, ii, away * dy) if dy else list(P0)
        ok = True
        for s_idx in curves(P):
            if least(P, s_idx) >= target - TURN_TOL:
                continue
            sh = _share(P, s_idx)
            s_min = max(floor / max(sh), 0.0) if max(sh) > 0 else 1.0
            if least(scaled(P, s_idx, s_min), s_idx) < target - TURN_TOL:
                ok = False
                break
            lo, hi = s_min, 1.0                     # least rises as s falls: the s that brings it to target
            for _ in range(30):
                mid = (lo + hi) / 2
                if least(scaled(P, s_idx, mid), s_idx) >= target:
                    lo = mid
                else:
                    hi = mid
            P = scaled(P, s_idx, lo)
        if not ok:
            continue
        P = [(round(q[0]), round(q[1]), q[2], q[3]) for q in P]
        cs = list(cs)
        cs[ic] = P
        return cs, f"{w0:.1f}>{least(P):.1f} (node {away * dy:+d}, handles shortened)"
    return cs, f"{w0:.1f} held (needs more than {TURN_DY} units off the pair)"


def hairlines(font, names=None, strokes=None, target=None, reach=REACH, bowl_below=500, turns=None):
    log = []
    for name, sides in (strokes or STROKES).items():   # strokes: a glyph built later (charset's Ω, 0.86 pass B)
        if names and name not in names or name not in font:
            continue
        g = font[name]
        cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]
        # target: a class of its own (0.86 pass C: the small figures' hairline, ladder.SMALL_HAIR)
        tgt = target or (HAIR_CAP if (name in CAPS or name[0].isupper()) else HAIR_LC)
        prs = pairs(cs)
        for side in sides:
            if side == "pair":                        # the top pair one hairline apart (0.86 pass C, the 2)
                cand = [p for p in prs if p[2] == "top"]
                if not cand:
                    log.append(f"{name} {side}: no pair")
                    continue
                outer, inner, _k = max(cand, key=lambda p: p[0][3])
                dy = round((outer[3] - tgt) - inner[3])
                if dy:
                    cs[inner[0]] = _move(cs[inner[0]], inner[1], dy)
                log.append(f"{name} top pair {outer[3] - inner[3]:g}>{outer[3] - inner[3] - dy:g} ({dy:+d} at "
                           f"{inner[2]:g},{inner[3]:g})")
                if side in (TURNS.get(name, ()) if turns is None else turns):     # 0.88 T3: along its turn
                    cs, t_log = turn(cs, outer, inner, tgt, "top")
                    log.append(f"{name} top turn {t_log}")
                continue
            if side == "bowl":
                cand = [p for p in prs if p[2] == "top" and p[0][3] < bowl_below]
                cand = [max(cand, key=lambda p: p[0][3])] if cand else []
            elif side == "counter_bottom":
                # 0.90 (C5): g's upper bowl, whose outside runs into the link with no level extreme under its counter:
                # the counter's lowest level extreme (over the baseline, under 300) is the inner node; the stroke is read
                # from it down to the outside (`thinnest` reads balls round both places)
                lows = [(ci, i, q[0], q[1]) for ci, P in enumerate(cs) if ci for i, q in enumerate(P)
                        if q[2] and q[3] and P[i - 1][2] is None and P[(i + 1) % len(P)][2] is None
                        and abs(P[i - 1][1] - q[1]) < 0.6 and abs(P[(i + 1) % len(P)][1] - q[1]) < 0.6 and 100 < q[1] < 300]
                cand = []
                if lows:
                    inn = min(lows, key=lambda q: q[3])
                    cand = [((0, -1, inn[2], inn[3] - 40), inn, "bottom")]
            elif side == "top":
                cand = [p for p in prs if p[2] == "top"]
                cand = [max(cand, key=lambda p: p[0][3])] if cand else []
            else:
                cand = [p for p in prs if p[2] == "bottom"]
                cand = [min(cand, key=lambda p: p[0][3])] if cand else []
            if not cand:
                log.append(f"{name} {side}: no pair")
                continue
            outer, inner, kind = cand[0]
            dy, w0, w1 = solve(cs, outer, inner, kind, tgt, reach)
            if dy:
                cs[inner[0]] = _move(cs[inner[0]], inner[1], dy)
            log.append(f"{name} {side} {w0:.1f}>{w1:.1f} ({dy:+d} at {inner[2]:g},{inner[3]:g})")
            if side in (TURNS.get(name, ()) if turns is None else turns):         # 0.88 T3: along its turn
                cs, t_log = turn(cs, outer, inner, tgt, "bottom" if side == "bottom" else "top")
                log.append(f"{name} {side} turn {t_log}")
        for c, P in zip(g.contours, cs):
            for p, q in zip(c.points, P):
                p.x, p.y = q[0], q[1]
    return log


# ------------------------------------------------------------------------------- an open round letter's pairs (0.86)
# The 0.86 study (build/study086/fixlist.md rows 1.1, 1.2, 1.4) read the stroke of c and e from the top down to the
# left side against o's, the round control: o's top pair (outer and counter level extremes) stands on one upright
# (295 / 295) and its side pair on one level (264 / 263), so its stroke is thinnest at the top extreme (43) and widest
# at the side extreme (82), each running monotonically between. c's top pair stood 7 apart (outer 307, counter 300:
# thinnest 42.5, 28 to 34 left of the extreme) and its side pair 14 apart (outer 256, counter 270: widest 82.8, 35 to
# 38 below the extreme); e's top pair 19 apart (309 / 290: thinnest 41.2, 46 to 75 left) and its side's outer extreme
# 25 under the counter's leftmost place, the corner under the bar (254 / 279: widest 84.0 below). The rule
# (`round_pairs`): each pair moves towards o's arrangement, its two nodes towards each other along their own tangent,
# each half the offset (the outer the odd unit less), at most PAIR_MAX; a corner never moves (the other node takes the
# move, up to PAIR_MAX). The outer node slides between its two handles (they stay: the outline's tangent and both
# handle points are kept, so neither quarter's far curvature changes); the counter's node moves with its handles
# (rigidly: its own curvature is kept). Tried and left: the outer node rigid put a 1.33 jump on e's right side (node
# 13, 501, 313); the counter's node sliding alone a 1.33 to 1.64 jump at its own place. Handle lengths alone (e's
# quarters on o's shares, a grid over the four handles) moved neither the thinnest nor the widest to its extreme.
PAIR_MAX = 5          # the owner's fine-tune limit (0.86 round, "points move a few units", about 6), one less: at 6
                      # the Bold engine's taper rule (white.keep_taper, a cut end grown along itself) put a spike on
                      # the Bold e's terminal (its cut 12 > 27 long, the corner's handle folded back); 5 leaves it as
                      # it was (bold.glyph_bold + keep_taper read on c and e at 1 to 6: 2 and 6 trip it, 5 does not).
                      # e keeps 9 (top) and 20 (side) of its offsets, c 4 (side): held for the owner
ROUND_PAIRS = ("c", "e")


def _extremes(P, axis):
    """[(index, x, y, corner)] of a contour's on-curve nodes whose two handles lie level (axis 1) or upright (axis 0)
    with them, plus its corners (a node that is not smooth) for the corner case."""
    n = len(P)
    out = []
    for i, q in enumerate(P):
        if not q[2]:
            continue
        a, b = P[(i - 1) % n], P[(i + 1) % n]
        if q[3] and a[2] is None and b[2] is None and abs(a[axis] - q[axis]) <= 0.6 and abs(b[axis] - q[axis]) <= 0.6:
            out.append((i, q[0], q[1], False))
        elif not q[3]:
            out.append((i, q[0], q[1], True))
    return out


def round_pairs(font, names=ROUND_PAIRS):
    log = []
    for name in names:
        if name not in font:
            continue
        g = font[name]
        cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]
        # the outer contour: the one reaching the x-height overshoot and the left side
        oc = max(range(len(cs)), key=lambda k: max(q[1] for q in cs[k]) - min(q[0] for q in cs[k]))
        O = cs[oc]
        top = [e for e in _extremes(O, 1) if not e[3]]
        top_o = max(top, key=lambda e: e[2])
        side = [e for e in _extremes(O, 0) if not e[3]]
        side_o = min(side, key=lambda e: e[1])
        moves = []
        # the counter's node facing the top extreme across the ink: the highest level extreme of any contour lying
        # 15 to 90 under it (hair.pairs' reach); the side's: the leftmost node within 130 right of the side extreme,
        # between the side extreme and the top, an upright extreme or a corner
        cand_t, cand_s = [], []
        for ci, P in enumerate(cs):
            for e in _extremes(P, 1):
                if not e[3] and (ci, e[0]) != (oc, top_o[0]) and 15 < top_o[2] - e[2] < 90 and abs(e[1] - top_o[1]) < 80:
                    cand_t.append((ci, e))
            for e in _extremes(P, 0):
                if (ci, e[0]) != (oc, side_o[0]) and 40 < e[1] - side_o[1] < 130 and side_o[2] - 30 <= e[2] < top_o[2] - 90:
                    cand_s.append((ci, e))
        if cand_t:
            ci, e = max(cand_t, key=lambda t: t[1][2])
            moves.append(("top", 0, (oc, top_o), (ci, e)))
        if cand_s:
            ci, e = min(cand_s, key=lambda t: (t[1][1], abs(t[1][2] - side_o[2])))
            moves.append(("side", 1, (oc, side_o), (ci, e)))
        for kind, axis, (co, eo), (cc, ec) in moves:
            off = ec[1 + axis] - eo[1 + axis]                # counter's place minus the outer's, along the tangent
            if not off:
                continue
            sg = 1 if off > 0 else -1
            if ec[3]:                                        # a corner never moves: the outer takes the move
                mo, mc = sg * min(abs(off), PAIR_MAX), 0
            else:
                mc = -sg * min((abs(off) + 1) // 2, PAIR_MAX)   # the counter's node the odd unit more
                mo = sg * min(abs(off) // 2, PAIR_MAX)
            po = g.contours[co].points[eo[0]]                # the outer node slides between its handles
            if axis == 0:
                po.x += mo
            else:
                po.y += mo
            if mc:
                Pc = g.contours[cc].points
                n = len(Pc)
                for j in ((ec[0] - 1) % n, ec[0], (ec[0] + 1) % n):   # the counter's node with its handles
                    if axis == 0:
                        Pc[j].x += mc
                    else:
                        Pc[j].y += mc
            left = abs(off) - abs(mo) - abs(mc)
            log.append(f"{name} {kind} pair {abs(off)} apart: outer {mo:+d}, counter {mc:+d}"
                       + (f" ({left} left, held)" if left else ""))
    return log


# --------------------------------------------------------------------------------- o, its own mirror (0.86, pass A)
# The 0.86 study (fixlist 1.5, 6.21) read o 1.7 units off its own mirror image: the top and bottom extremes at x 295
# where the sides' middle is 297 (outer 45 / 549, counter 127 / 467), the left half 250 wide and the right 254, the
# quarter-arc handle shares 0.562 to 0.579 (left top 0.568 / 0.579, right top 0.563 / 0.579). o is the control for the
# round strokes (construction skill, hard rule 4); it is upright and symmetric. The rule (`o_mirror`): each contour's
# middle is its two side extremes' middle; every point and its mirror counterpart (the point the reflection lands
# nearest, of the same kind) take the mean of the two halves: x the mean distance from the middle either side, y the
# mean height; points on the middle stay on it. A half unit goes outward (the fuller handle of the two), so each
# mirrored pair of quarters carries one tension. Composites and every glyph built later from o follow.
MIRRORS = ("o",)


# 0.86 (pass B, fixlist 2.7): T's stem centre stood at 321.0 where its bar's ends' middle is 319.5 (the outline 3.0 off
# its own mirror: the left beak 32 wide, the right 30; the left arm 309 from the stem's centre, the right 306), so
# `spacing.symmetric_sides` (within 1 unit of the mirror) did not take it. T is symmetric: o's rule about one upright
# axis for the whole glyph, the whole unit nearest the mean of the stem's centre and the outline's middle (320.25 >
# 320: the stem moves 1, each beak and arm end at most 1, so neither the stem nor the bar is the one that moves).
STEM_MIRRORS = ("T",)


def stem_mirror(font, names=STEM_MIRRORS):
    log = []
    for name in names:
        if name not in font:
            continue
        g = font[name]
        on = [p for c in g.contours for p in c.points if p.type]
        mid = (min(p.x for p in on) + max(p.x for p in on)) / 2
        segs = []
        for c in g.contours:
            P = c.points
            for i in range(len(P)):
                a, b = P[i - 1], P[i]
                if b.type == "line" and a.type and a.x == b.x and abs(b.y - a.y) >= 300:
                    segs.append(a.x)
        pair = [(x1, x2) for x1 in segs for x2 in segs if 60 < x2 - x1 < 120]
        if len(pair) != 1:
            log.append(f"{name}: {len(pair)} stems, left")
            continue
        sc = sum(pair[0]) / 2
        axis = round((sc + mid) / 2)
        log.append(f"{name} (stem {sc:g}, outline {mid:g}, axis {axis}): " + _mirror(g, lambda c: 2 * axis))
    return log


def _mirror(g, cx2_of):
    import math as _m
    was = []
    for c in g.contours:
        P = c.points
        n = len(P)
        cx2 = cx2_of(c)
        pts = [(p.x, p.y, p.type is not None) for p in P]
        new = list(pts)
        used = set()
        for i, (x, y, oncurve) in enumerate(pts):
            if i in used:
                continue
            rx = cx2 - x
            j = min((k for k in range(n) if pts[k][2] == oncurve),
                    key=lambda k: (pts[k][0] - rx) ** 2 + (pts[k][1] - y) ** 2)
            if j == i:
                new[i] = (cx2 / 2, y, oncurve)
                used.add(i)
                continue
            d = (abs(2 * x - cx2) + abs(2 * pts[j][0] - cx2)) / 4
            d = _m.ceil(d) if (cx2 % 2 == 0) else d
            ym = (y + pts[j][1]) / 2
            s = 1 if 2 * x > cx2 else -1
            new[i] = (cx2 / 2 + s * d, ym, oncurve)
            new[j] = (cx2 / 2 - s * d, ym, oncurve)
            used |= {i, j}
        mv = 0.0
        for p, q in zip(P, new):
            nx, ny = round(q[0]), round(q[1])
            mv = max(mv, _m.hypot(nx - p.x, ny - p.y))
            p.x, p.y = nx, ny
        was.append(f"{mv:.1f}")
    return f"one with its mirror (largest move {'/'.join(was)})"


def o_mirror(font, names=MIRRORS):
    import math as _m
    log = []
    for name in names:
        if name not in font:
            continue
        g = font[name]
        was = []
        for c in g.contours:
            P = c.points
            n = len(P)
            on = [p for p in P if p.type]
            cx2 = min(p.x for p in on) + max(p.x for p in on)        # twice the middle (whole units)
            pts = [(p.x, p.y, p.type is not None) for p in P]
            new = list(pts)
            used = set()
            for i, (x, y, oncurve) in enumerate(pts):
                if i in used:
                    continue
                rx = cx2 - x                                         # the reflection, doubled middle minus x
                j = min((k for k in range(n) if pts[k][2] == oncurve),
                        key=lambda k: (pts[k][0] - rx) ** 2 + (pts[k][1] - y) ** 2)
                if j == i:                                           # on the middle
                    new[i] = (cx2 / 2, y, oncurve)
                    used.add(i)
                    continue
                d = (abs(2 * x - cx2) + abs(2 * pts[j][0] - cx2)) / 4   # the mean distance from the middle
                d = _m.ceil(d) if (cx2 % 2 == 0) else d                 # a half unit goes outward
                ym = (y + pts[j][1]) / 2
                s = 1 if 2 * x > cx2 else -1
                new[i] = (cx2 / 2 + s * d, ym, oncurve)
                new[j] = (cx2 / 2 - s * d, ym, oncurve)
                used |= {i, j}
            mv = 0.0
            for p, q in zip(P, new):
                nx, ny = round(q[0]), round(q[1])
                mv = max(mv, _m.hypot(nx - p.x, ny - p.y))
                p.x, p.y = nx, ny
            was.append(f"{mv:.1f}")
        log.append(f"{name}: one with its mirror (largest move {'/'.join(was)})")
    return log


# ------------------------------------------------------------------------------------------------- spines (item 3)
# The stroke audit read S's spine 99.4 > 95.0 > 101.5 along its length (thick at both ends, thin at the middle) and
# s's 81 > 84 > 89 > 84 > 81; the census S 16% dark with its density +28%. A spine is a round stroke: one swell, its
# widest at the middle (the spine's two nodes, one on each edge), there the class's round widest (O's side for S, o's
# for s, read on the build), falling steadily towards both bowls. The rule (`spines`): the two spine nodes move along
# their own normals and their four handles change length (tangents kept), least change, until the width along the
# spine's middle (medial balls on the upper edge, within SPINE_SPAN of each adjacent curve's length from the node)
# has one maximum, at the node, equal to the class's round widest.
SPINE_SPAN = 0.55
HANDLE_W = 30        # least change: a handle length factor weighs as this many square units of width
SPINES = {"S": ("O", 712), "s": ("o", 520)}


def _bez(c, t):
    t = np.asarray(t)[:, None]
    return (1 - t) ** 3 * c[0] + 3 * (1 - t) ** 2 * t * c[1] + 3 * (1 - t) * t ** 2 * c[2] + t ** 3 * c[3]


def _dbez(c, t):
    t = np.asarray(t)[:, None]
    return 3 * (1 - t) ** 2 * (c[1] - c[0]) + 6 * (1 - t) * t * (c[2] - c[1]) + 3 * t ** 2 * (c[3] - c[2])


def _seg_at(P, i):
    """The curve ending at node i and the curve starting at it (control arrays), for a smooth node between curves."""
    n = len(P)
    a = np.array([P[(i - 3) % n][:2], P[(i - 2) % n][:2], P[(i - 1) % n][:2], P[i][:2]], float)
    b = np.array([P[i][:2], P[(i + 1) % n][:2], P[(i + 2) % n][:2], P[(i + 3) % n][:2]], float)
    return a, b


def widest_side(font, name):
    """The class's round widest: the largest ball on the letter's left side (o, O)."""
    cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in font[name].contours]
    xs = [q[0] for P in cs for q in P]
    ys = [q[1] for P in cs for q in P]
    q = min((q for P in cs for q in P if q[2]), key=lambda q: q[0])
    w = balls(cs, [(q[0], q[1])], reach=30)
    return max(t[0] for t in w)


def spine_profile(cs, ci, iu):
    """Width along the spine (balls on the upper edge, the node's two curves within SPINE_SPAN), as (s, w)."""
    P = cs[ci]
    polys = [_flat(Q) for Q in cs]
    allp = np.concatenate(polys)
    a, b = _seg_at(P, iu)
    out = []
    for c, sign, ts in ((a, -1, np.linspace(1 - SPINE_SPAN, 1, 24)), (b, 1, np.linspace(0, SPINE_SPAN, 24))):
        pts, der = _bez(c, ts), _dbez(c, ts)
        L = np.hypot(*(c[3] - c[0]))
        for p, d, t in zip(pts, der, ts):
            nv = np.array([-d[1], d[0]]) / (np.hypot(*d) + 1e-9)
            if not _inside(p + nv * 0.8, polys):
                nv = -nv
            q = allp - p
            dn = q @ nv
            dd = (q ** 2).sum(1)
            ok = (dn > 1e-3) & (dd > 4.0)
            s = sign * (abs(t - (1 if sign < 0 else 0))) * L
            r = np.min(dd[ok] / (2 * dn[ok]))
            out.append((s, 2 * r, p + nv * r))
    out.sort(key=lambda t: t[0])
    return out


def _spine_nodes(P, height):
    on = [i for i, q in enumerate(P) if q[2] == "curve" and q[3]]
    xs = [q[0] for q in P]
    mid = (min(xs) + max(xs)) / 2
    sp = [i for i in on if abs(P[i][0] - mid) < 60 and 0.3 * height < P[i][1] < 0.75 * height]
    sp.sort(key=lambda i: -P[i][1])
    return sp[:2] if len(sp) >= 2 else None


def _apply(P0, iu, il, v):
    """v: (du, dl, hu_in, hu_out, hl_in, hl_out): node moves along their normals, handle length factors."""
    P = [list(q) for q in P0]
    n = len(P)
    for i, d, hin, hout in ((iu, v[0], v[2], v[3]), (il, v[1], v[4], v[5])):
        x, y = P0[i][0], P0[i][1]
        hx, hy = P0[(i + 1) % n][0] - x, P0[(i + 1) % n][1] - y
        L = np.hypot(hx, hy)
        nx, ny = -hy / L, hx / L
        nx_, ny_ = x + d * nx, y + d * ny
        for j, f in (((i - 1) % n, hin), ((i + 1) % n, hout)):
            P[j][0] = nx_ + f * (P0[j][0] - x)
            P[j][1] = ny_ + f * (P0[j][1] - y)
        P[i][0], P[i][1] = nx_, ny_
    return [tuple(q) for q in P]


def spine_score(prof, T, mid):
    """mid: the middle of the spine (half way between its two nodes); the profile's place whose ball is centred
    nearest it is the middle."""
    s = np.array([p[0] for p in prof]); w = np.array([p[1] for p in prof])
    k0 = int(np.argmin([np.hypot(*(p[2] - mid)) for p in prof]))
    w0 = w[k0]
    bad = 0.0
    for k in range(k0, len(w) - 1):
        bad += max(0.0, w[k + 1] - w[k]) ** 2
    for k in range(k0, 0, -1):
        bad += max(0.0, w[k - 1] - w[k]) ** 2
    return (w0 - T) ** 2 + 40 * bad, w0, float(w.max()), float(s[int(np.argmax(w))])


def spines(font, names=None, verbose=False):
    from scipy.optimize import minimize
    log = []
    for name, (ref, height) in SPINES.items():
        if names and name not in names or name not in font:
            continue
        T = widest_side(font, ref)
        g = font[name]
        cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]
        sp = _spine_nodes(cs[0], height)
        if not sp:
            log.append(f"{name}: spine not found"); continue
        iu, il = sp
        mid = lambda P: np.array([(P[iu][0] + P[il][0]) / 2, (P[iu][1] + P[il][1]) / 2])   # noqa: E731
        before = spine_score(spine_profile(cs, 0, iu), T, mid(cs[0]))

        def f(v):
            c2 = list(cs); c2[0] = _apply(cs[0], iu, il, v)
            sc = spine_score(spine_profile(c2, 0, iu), T, mid(c2[0]))[0]
            return sc + 0.02 * (v[0] ** 2 + v[1] ** 2) + HANDLE_W * sum((x - 1) ** 2 for x in v[2:])
        v0 = np.array([0, 0, 1, 1, 1, 1.0])
        simplex = [v0] + [v0 + np.eye(6)[k] * (4.0 if k < 2 else 0.1) for k in range(6)]
        r = minimize(f, v0, method="Nelder-Mead", options=dict(maxiter=1500, xatol=0.02, fatol=0.005,
                                                                 initial_simplex=np.array(simplex)))
        v = r.x
        new = _apply(cs[0], iu, il, v)
        new = [(round(q[0]), round(q[1]), q[2], q[3]) for q in new]
        c2 = list(cs); c2[0] = new
        after = spine_score(spine_profile(c2, 0, iu), T, mid(new))
        for p, q in zip(g.contours[0].points, new):
            p.x, p.y = q[0], q[1]
        log.append(f"{name}: spine middle {before[1]:.1f} > {after[1]:.1f} (target {T:.1f}), widest {before[2]:.1f} at "
                   f"{before[3]:+.0f} > {after[2]:.1f} at {after[3]:+.0f}")
        if verbose:
            log.append(str([round(x, 2) for x in v]))
    return log


# ------------------------------------------------------------------------------------------- bowls' sides (item 4)
# The stroke audit read B's upper bowl 94.1 at its side against P's 92.5 and R's 92.2, the census 97.8 across it at
# 500 (over the capital rounds' 95 at most; B 30% darker than the median capital). The B P R bowl is one part (P the
# control: it closes as R does, `figs.cap_bowls`): the widest across a bowl's side, within SIDE_REACH of its right
# extremes, is P's. The rule (`bowl_sides`): the counter's right extreme node moves level with its handles, the least
# whole-unit move bringing the widest there to P's; the outside stays.
SIDE_REACH = 60
SIDES = {"B": "upper"}


def _upright_pairs(cs):
    nodes = []
    for ci, P in enumerate(cs):
        n = len(P)
        for i, q in enumerate(P):
            if not q[2] or not q[3] or P[(i - 1) % n][2] or P[(i + 1) % n][2]:
                continue
            if abs(P[(i - 1) % n][0] - q[0]) > 0.6 or abs(P[(i + 1) % n][0] - q[0]) > 0.6:
                continue
            nodes.append((ci, i, q[0], q[1]))
    out = []
    for a in nodes:
        for b in nodes:
            if a[0] != b[0] and 40 < a[2] - b[2] < 130 and abs(a[3] - b[3]) < 40:
                out.append((a, b))          # a the outside's right extreme, b the counter's
    return out


def widest_near(cs, a, b, reach=SIDE_REACH):
    w = balls(cs, [(a[2], a[3]), (b[2], b[3])], reach=reach)
    return max(t[0] for t in w)


def bowl_sides(font, control="P"):
    log = []
    cp = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in font[control].contours]
    pp = _upright_pairs(cp)
    if not pp:
        return [f"{control}: no bowl side"]
    T = widest_near(cp, *max(pp, key=lambda t: t[0][3]))
    for name, which in SIDES.items():
        g = font[name]
        cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]
        prs = _upright_pairs(cs)
        if not prs:
            log.append(f"{name}: no bowl side"); continue
        a, b = (max if which == "upper" else min)(prs, key=lambda t: t[0][3])
        w0 = widest_near(cs, a, b)
        best = (abs(w0 - T), 0, w0)
        for dx in range(-12, 13):
            c2 = [list(P) for P in cs]
            P = list(c2[b[0]]); n = len(P)
            for j in ((b[1] - 1) % n, b[1], (b[1] + 1) % n):
                x, y, t, s = P[j]; P[j] = (x + dx, y, t, s)
            c2[b[0]] = P
            w = widest_near(c2, a, (b[0], b[1], b[2] + dx, b[3]))
            if abs(w - T) < best[0] - 1e-6:
                best = (abs(w - T), dx, w)
        dx = best[1]
        for c_i, c in enumerate(g.contours):
            if c_i == b[0]:
                n = len(c.points)
                for j in ((b[1] - 1) % n, b[1], (b[1] + 1) % n):
                    c.points[j].x += dx
        log.append(f"{name} {which} bowl's side {w0:.1f} > {best[2]:.1f} ({control}'s {T:.1f}; counter's extreme {dx:+d})")
    return log


# --------------------------------------------------------------------------------------------- diagonals (item 5)
# The stroke audit reads a diagonal as each pair of parallel straight edges: X's thin diagonal 42.2 / 43.1 (its two
# halves, offset across the crossing) against A V W M Y's 48, x's 36.1 / 38.0 thin and 72.6 / 72.3 thick against v's
# 39.2 / 74.3, the capitals' thick diagonals 84.7 (K) to 88.8 (N). balance.diag set X and x at one height, where the
# two halves' edges were read as one stroke. The rule (`diagonals`): each half of a crossing stroke is its own stroke
# (only the straight edges whose middle lies in the half's band are read), set by balance.diag to the ladder: the thin
# diagonals 39 lowercase and 48 capitals (balance.THIN_LOW, THIN_CAP_DIAG), the lowercase thick v's 74 (DIAGS: w's 73,
# 0.94 stems), every capital thick diagonal the capital stem, 86 (the median of A V W M N K Y Z was 86.5; Y's
# comment: both references 1.01 of H). Z's arms the capitals' arm, 46 (balance.CAP_ARM): the arm's inner edge moves,
# its corner on the diagonal sliding along the diagonal.
CAP_THICK_DIAG = LD.CAP_STEM
DIAG_HALVES = [   # glyph, direction, target, (band low, band high): only edges with their middle inside
    # x and X withdrawn (0.84): their halves set to 39 / 74 and 48 put an inflection into X's curve 21 between the
    # masters (audit_axis turns at 551.7 and 372.3), x's nodes off their lines by 1.34 half way (drift), and the Bold x's
    # slanted stroke widening -0.2 per 100 against the Regular's -2.2 (audit_bold); the crossing's own rules
    # (bold.cross_ends, crossing_openings) read the Regular's halves as they were
    ("A", -1, CAP_THICK_DIAG, (0, 712)), ("V", -1, CAP_THICK_DIAG, (0, 712)), ("W", -1, CAP_THICK_DIAG, (0, 712)),
    ("M", -1, CAP_THICK_DIAG, (0, 712)), ("N", -1, CAP_THICK_DIAG, (0, 712)), ("K", -1, CAP_THICK_DIAG, (0, 712)),
    ("Y", -1, CAP_THICK_DIAG, (356, 712)), ("Z", 1, CAP_THICK_DIAG, (0, 712)),
    # 0.86 (pass A, fixlist 1.7): w's thick strokes read 72.5 and 73.5 and its thin 38.0 once the vertices, serifs and
    # joins had moved them (balance.DIAGS set 73 / 39 early); v's read 74.0 / 39.4. Both w's pairs again here, on the
    # ladder: the thick diagonal 74 (v's), the thin 39
    # (the thin read to 0.25: at 0.6 it stopped at 38.6 with its first reading. The thick at 0.6, as the capitals:
    # read to 0.25 it reached 74.0 and the Bold's w then grew its upright stroke at 704..744 to 54, over audit_bold's
    # 52.8 target; at 0.6 it stops at 73.6 and the Bold reads 53, as before)
    ("w", -1, LD.THICK_DIAG, (0, 520), 0.6), ("w", 1, LD.THIN_DIAG, (0, 520), 0.25),
    # 0.86 (pass B, fixlist 2.14): ẞ's diagonal read 90.3 (Libre Baskerville's), a capital thick diagonal: 86. Its
    # whole-unit nodes read 85.0 or 86.7 only (the loop at 0.6 alternates and stops on 85.0): read to 0.75
    ("Germandbls", 1, CAP_THICK_DIAG, (300, 712), 0.75),
    # 0.90 (C5): K's arm (read 44, by no rule; 0.86 held it at 48 for its ends' moves) the capital hairline. k's arm (44)
    # and leg: tried at 48 / 74, withdrawn: the arm's straight runs into its serif's curve and the leg's into its
    # foot's, and the moved edges left a kink at both (build/r090/C5 renders); held for a k construction
    ("K", 1, LD.CAP_HAIR, (420, 712)),
    ("M", 1, LD.CAP_HAIR, (0, 712)),     # 0.90 (C5): M's thin diagonal (read 48, by no rule) the capital hairline
    # 0.90 (C5b): the hooked Latin's thin diagonals on their core letters' steps (they read 40 to 50, Libre
    # Baskerville's first drawings, by no rule): Ⱳ W's thin, ⱳ w's thin, Ƙ K's arm. Tried and withdrawn: Ƴ's thin arm
    # (39.5 > 58.4, a 19-unit move: two handles past their meeting points, pathlint) and ƴ's (37.0 > 48.1: its tail's
    # start left the straight at 0.50 of its tightest, a new curvecheck fault; ƴ has no round_tail as y has)
    ("Whook", 1, LD.CAP_HAIR, (0, 712)), ("whook", 1, LD.THIN_DIAG, (0, 520), 0.25),
    ("Khook", 1, LD.CAP_HAIR, (420, 712)),
    # ("Nhookleft", -1, CAP_THICK_DIAG, (0, 712)): 0.84 pass 6, item 4, withdrawn: Ɲ's diagonal at 86 (it reads 99.8)
    # put a new curvature fault in the Bold's hook (node 53, 1.44x; curvecheck --hooks 16 > 17)
]


def diagonals(font):
    import balance as BAL
    import normalize as NORM
    log = []
    orig = BAL._diag_edges
    for name, sign, target, (lo, hi), *tol in DIAG_HALVES:
        tol = tol[0] if tol else 0.6
        if name not in font:
            continue
        def edges(g, min_len=60, lo=lo, hi=hi):
            L = NORM._diag_edges(g, min_len)
            out = []
            for l_ in L:
                P = g.contours[l_[0]].points
                ym = (P[l_[1]].y + P[l_[2]].y) / 2
                if lo <= ym < hi:
                    out.append(l_)
            return out
        BAL._diag_edges = edges
        try:
            was = across(font[name], sign, lo, hi)
            r = BAL.diag(font[name], sign, target, (lo + hi) / 2)
            aim = target
            for _ in range(6):           # diag reads at one height; the stroke is read across its parallel edges
                now = across(font[name], sign, lo, hi)
                if now is None or abs(now - target) < tol:
                    break
                aim += target - now
                BAL.diag(font[name], sign, aim, (lo + hi) / 2)
            r = ([was], [across(font[name], sign, lo, hi)]) if was is not None else r
        finally:
            BAL._diag_edges = orig
        log.append(f"{name}{'+' if sign > 0 else '-'}[{lo},{hi}] {r[0]}>{r[1]}" if r else f"{name}{sign:+d}[{lo},{hi}]: none")
    log.append(z_arms(font))
    log.append(z_arms(font, "z", LD.BAR, 520))   # 0.90 (C5): z's arms the lowercase bar
    import clean as CLEAN                 # 0.86 (pass E, fixlist 6.15): a moved diagonal's brackets back on its line
    log.append(CLEAN.true_joins(font, sorted({d[0] for d in DIAG_HALVES if d[0] in font}), least_bend=True))   # (K's leg 1.2 degrees)
    import parts as PARTS                 # 0.86 (pass A): w's strokes moved again, its vertices' flats with them (the
    keep = PARTS.VERTICES                 # bottom right read 35 against 33 in parts.check): w's vertices once more
    try:
        PARTS.VERTICES = {k_: keep[k_] for k_ in ("w", "M")}   # 0.90 (C5b): M's thin diagonal moved here at C5 (48 > 58)
        #                                                and widened its bottom vertex's flat 36 > 44 (parts.check error)
        log.append(PARTS.vertices(font))
    finally:
        PARTS.VERTICES = keep
    log.append(parallel_diagonal(font, "z", 1, LD.THICK_DIAG))
    # 0.86 (pass B, fixlist 2.9, 2.8): Z's diagonal read 84.7 to 86.8 along its length and K's leg 85.5 to 87.2 (each
    # pair of edges 0.2 / 0.4 degrees apart) where a straight stroke is one width: z's rule at the capitals' thick
    # diagonal, the capital stem (86). K's leg ends at its arm (a crotch, not a level arm): that end slides along the
    # arm's straight edge (the arm keeps its line), the foot's end level on the baseline. The record's "Y Z K, tapered"
    # (0.84 pass 2, item 5) names how the audit read these strokes, not a decision to taper them. K's arm (45.9 to
    # 51.3, its edges 1.9 degrees apart) is not here: parallel at 48 it moves its ends 5 to 7 units (held, the report)
    log.append(parallel_diagonal(font, "Z", 1, CAP_THICK_DIAG))
    log.append(parallel_diagonal(font, "K", -1, CAP_THICK_DIAG, slide=True))
    log.append(parallel_inner(font, "four", 1, FOUR_DIAG))
    return log


# 0.86 (pass C, fixlist 3.6): the 4's thin diagonal read 42.7 to 45.1 along its length (its edges 0.5 degrees apart,
# 41.5 at the counter's foot, 46.3 at the crotch on the stem). The step the code gives it: balance.DIAGS sets the 4's
# diagonal at 43, half the figures' stem (86 / 2, as the lowercase thin diagonal 39 is half n's 78): the ladder's 43
# (HAIR). The capitals' thin diagonal (48) would add 4 to 5 units across the stroke: a change of weight, not of
# evenness (held for the owner). Unlike z's, Z's and K's strokes, the 4's two edges are not both on its outline: the
# outer edge (the bar's left end to the apex) is the figure's silhouette, the inner one the counter's side. The rule
# (`parallel_inner`): the outer edge stays whole, the counter's edge is set parallel to it, `target` across, its two
# ends sliding along the straights they meet (the bar's top level, the stem's side upright), as hairlines moves only
# a stroke's inner node. Tried first: parallel_diagonal (both edges turned about one end each), which moved the apex
# 4 units along the cap line and narrowed the 4's flat top from 82 to 78.
FOUR_DIAG = LD.HAIR
ARM_REACH = 16      # 0.90 (C5): z_arms' window (was 6; the ladder moved the arms 12 to 13)


def parallel_inner(font, name, sign, target, min_len=150):
    import itertools
    if name not in font:
        return f"{name}: none"
    g = font[name]
    area = lambda c: sum(c.points[i].x * c.points[(i + 1) % len(c.points)].y - c.points[(i + 1) % len(c.points)].x
                         * c.points[i].y for i in range(len(c.points))) / 2
    outer_ci = max(range(len(g.contours)), key=lambda k: abs(area(g.contours[k])))
    edges = []
    for ci, c in enumerate(g.contours):
        P, n = c.points, len(c.points)
        for i in range(n):
            a_, b_ = P[(i - 1) % n], P[i]
            if b_.type != "line" or a_.type is None:
                continue
            dx, dy = b_.x - a_.x, b_.y - a_.y
            if abs(dx) < min_len or abs(dy) < min_len or (dx / dy > 0) != (sign > 0):
                continue
            edges.append((ci, (i - 1) % n, i))
    out = [e for e in edges if e[0] == outer_ci]
    inn = [e for e in edges if e[0] != outer_ci]
    if len(out) != 1 or len(inn) != 1:
        return f"{name}: {len(out)} outer / {len(inn)} inner diagonal edges, left"
    (oc, o1, o2), (ic, i1, i2) = out[0], inn[0]
    O = g.contours[oc].points
    A, B = O[o1], O[o2]
    th = math.atan2(B.y - A.y, B.x - A.x)
    ux, uy = math.cos(th), math.sin(th)
    nx, ny = -uy, ux                                   # the outer line's normal
    I = g.contours[ic].points
    n = len(I)
    side = 1 if ((I[i1].x - A.x) * nx + (I[i1].y - A.y) * ny) > 0 else -1
    dist = lambda p: ((p.x - A.x) * nx + (p.y - A.y) * ny) * side
    before = (dist(I[i1]), dist(I[i2]))
    moves = []
    for k, other in ((i1, (i1 - 1) % n), (i2, (i2 + 1) % n)):
        p, q = I[k], I[other]
        seg_end = I[k] if k == i1 else I[other]        # a segment is a line when the point that ends it is one
        if q.type is None or seg_end.type != "line":
            return f"{name}: an end of the counter's edge does not meet a straight, left"
        vx, vy = q.x - p.x, q.y - p.y                 # slide along the straight the end meets
        den = vx * nx + vy * ny
        if abs(den) < 1e-9:
            return f"{name}: an end's straight runs along the diagonal, left"
        s = (target - dist(p)) * side / den
        moves.append((p, s * vx, s * vy))
    cands = []
    for p, dx, dy in moves:
        xs = [p.x] if abs(dx) < 1e-9 else [math.floor(p.x + dx), math.ceil(p.x + dx)]
        ys = [p.y] if abs(dy) < 1e-9 else [math.floor(p.y + dy), math.ceil(p.y + dy)]
        cands.append([(x, y) for x in xs for y in ys])
    x0 = [(p.x, p.y) for p, _dx, _dy in moves]
    best = None
    for fl in itertools.product(*cands):
        for (p, _dx, _dy), (x, y) in zip(moves, fl):
            p.x, p.y = x, y
        d = (dist(I[i1]), dist(I[i2]))
        key = (abs((d[0] + d[1]) / 2 - target), abs(d[0] - d[1]))
        if best is None or key < best[0]:
            best = (key, list(fl), d)
    for (p, _dx, _dy), (x, y) in zip(moves, best[1]):
        p.x, p.y = x, y
    return (f"{name}: counter's edge {before[0]:.1f}..{before[1]:.1f} > {best[2][0]:.1f}..{best[2][1]:.1f} from the "
            f"outer edge; ends {', '.join(f'({a:g},{b:g})>({c:g},{d:g})' for (a, b), (c, d) in zip(x0, best[1]))}")


def z_arms(font, name="Z", target=None, cap=712):
    # 0.90 (C5): the capitals' arm is the capital hairline (balance.CAP_ARM); z's arms the lowercase bar. The
    # window (an arm within ARM_REACH of its target) is wide enough for the ladder's move (46 > 58: 12)
    target = target or LD.CAP_HAIR
    g = font[name]
    P = g.contours[0].points
    n = len(P)
    done = []
    for i, p in enumerate(P):
        q = P[(i + 1) % n]
        if not (p.type and q.type == "line"):
            continue
        # a long diagonal leaving a corner p on a level edge near a zone line
        if abs(q.y - p.y) < 300:
            continue
        for edge_y, zone, sgn in ((p.y, 0, 1), (p.y, cap, -1)):
            if abs(abs(edge_y - zone) - target) > ARM_REACH or abs(edge_y - zone) == target:
                continue
            d = (zone + sgn * target) - edge_y
            row = [k for k, r in enumerate(P) if r.y == edge_y and k != i]
            for k in row:
                P[k].y += d
            P[i].x = round(p.x + d * (q.x - p.x) / (q.y - p.y))
            P[i].y += d
            done.append(f"{name} arm at {edge_y} {abs(edge_y - zone)}>{target}")
    for i, p in enumerate(P):     # the other direction: a diagonal arriving at the corner
        q = P[(i - 1) % n]
        if not (p.type == "line" and q.type and abs(q.y - p.y) >= 300):
            continue
        for zone, sgn in ((0, 1), (cap, -1)):
            if abs(abs(p.y - zone) - target) > ARM_REACH or abs(p.y - zone) == target:
                continue
            edge_y = p.y
            d = (zone + sgn * target) - edge_y
            for k, r in enumerate(P):
                if r.y == edge_y and k != i:
                    r.y += d
            P[i].x = round(p.x + d * (q.x - p.x) / (q.y - p.y))
            P[i].y += d
            done.append(f"{name} arm at {edge_y} {abs(edge_y - zone)}>{target}")
    return done


# 0.86 (pass A, fixlist 1.8): z's diagonal read 74.3 to 77.2 along its length (77.5 at its foot, 73.3 at its head
# across its edge lines: the two edges 0.44 degrees apart), where v's thick reads 74.0 and a straight stroke is one
# width. The rule (`parallel_diagonal`): the stroke's two outer corners stay (the foot of its left edge, the head of
# its right edge, for a stroke leaning right: they are the letter's outline at the arms' ends, so its ink box and sides
# keep), and the two edges turn about them, one direction, until they stand the ladder's thick diagonal apart (the
# direction solved, within 0.2 degrees of the edges' mean); the other two ends slide level along the arms they meet
# (the arms keep their thickness). Tried first: the edges about the stroke's middle line, which moved the foot's outer
# corner 2 units and with it the left side. Z (row 2.9) is left for its own pass.
def parallel_diagonal(font, name, sign, target, min_len=150, slide=False):
    import math
    if name not in font:
        return f"{name}: none"
    g = font[name]
    edges = []
    for ci, c in enumerate(g.contours):
        P, n = c.points, len(c.points)
        for i in range(n):
            a_, b_ = P[(i - 1) % n], P[i]
            if b_.type != "line" or a_.type is None:
                continue
            dx, dy = b_.x - a_.x, b_.y - a_.y
            if abs(dx) < min_len or abs(dy) < min_len or (dx / dy > 0) != (sign > 0):
                continue
            lo, hi = ((i - 1) % n, i) if a_.y < b_.y else (i, (i - 1) % n)
            edges.append((ci, lo, hi))
    if len(edges) != 2:
        return f"{name}: {len(edges)} diagonal edges, left"
    pt = lambda e, k: g.contours[e[0]].points[k]
    mx = lambda e: (pt(e, e[1]).x + pt(e, e[2]).x) / 2
    left, right = sorted(edges, key=mx)
    A, B = pt(left, left[1]), pt(right, right[2])        # the fixed outer corners (sign +1)
    if sign < 0:
        A, B = pt(left, left[2]), pt(right, right[1])
    def dirn(e):
        a_, b_ = pt(e, e[1]), pt(e, e[2])
        return math.atan2(b_.y - a_.y, b_.x - a_.x)
    def width_at(e, other_line):
        (ox, oy), th = other_line
        return [abs((pt(e, k).x - ox) * math.sin(th) - (pt(e, k).y - oy) * math.cos(th)) for k in (e[1], e[2])]
    before = width_at(left, ((pt(right, right[1]).x, pt(right, right[1]).y), dirn(right))) + \
        width_at(right, ((pt(left, left[1]).x, pt(left, left[1]).y), dirn(left)))
    th0 = (dirn(left) + dirn(right)) / 2
    f_ = lambda th: abs((B.x - A.x) * math.sin(th) - (B.y - A.y) * math.cos(th)) - target
    lo_, hi_ = th0 - math.radians(3), th0 + math.radians(3)
    if f_(lo_) * f_(hi_) > 0:
        return f"{name}: no direction within 3 degrees gives {target}, left"
    for _ in range(60):
        md = (lo_ + hi_) / 2
        if f_(lo_) * f_(md) <= 0:
            hi_ = md
        else:
            lo_ = md
    th = (lo_ + hi_) / 2
    if abs(math.degrees(th - th0)) > 0.5:
        return f"{name}: the direction would turn {math.degrees(th - th0):.2f} degrees off the edges' mean, left"
    moves = []
    for e, (fx, fy), k in ((left, (A.x, A.y), left[2] if sign > 0 else left[1]),
                           (right, (B.x, B.y), right[1] if sign > 0 else right[2])):
        P, n = g.contours[e[0]].points, len(g.contours[e[0]].points)
        p = P[k]
        nb = [P[(k - 1) % n], P[(k + 1) % n]]
        q = next(q for q in nb if q is not pt(e, e[1]) and q is not pt(e, e[2]))
        if abs(q.y - p.y) <= 0.5:
            x_new = fx + (p.y - fy) / math.tan(th)       # on the turned edge, at the end's own height
            moves.append((p, x_new - p.x, 0.0))
        elif slide and q.type == "line" and nb.index(q) == 1 or slide and q.type and p.type == "line" and nb.index(q) == 0:
            # 0.86 (pass B, fixlist 2.8): an end at a crotch (K's leg meeting its arm) slides along the straight it
            # meets: the turned edge's line cut with that straight's line (the arm keeps its edge line)
            ux, uy = math.cos(th), math.sin(th)
            vx, vy = q.x - p.x, q.y - p.y
            den = ux * vy - uy * vx
            if abs(den) < 1e-9:
                return f"{name}: an end's straight runs along the diagonal, left"
            s = ((p.x - fx) * vy - (p.y - fy) * vx) / den
            moves.append((p, fx + s * ux - p.x, fy + s * uy - p.y))
        else:
            return f"{name}: an end does not meet a level arm, left"
    import itertools
    x0 = [(p.x, p.y) for p, _dx, _dy in moves]
    cands = []
    for (p, dx, dy), (x, y) in zip(moves, x0):          # whole units: a level slide takes the x either side, a
        xs = [r(x + dx) for r in (math.floor, math.ceil)]   # slide along a straight the whole point either side
        ys = [y] if not dy else sorted({math.floor(y + dy), math.ceil(y + dy)})
        cands.append([(xx, yy) for xx in xs for yy in ys])
    best = None
    for fl in itertools.product(*cands):                 # the pair nearest the target across, then parallel
        for (p, _dx, _dy), (xx, yy) in zip(moves, fl):
            p.x, p.y = xx, yy
        a = across(g, sign, 0, 2000, min_len)
        par = abs(math.atan2(pt(left, left[2]).y - pt(left, left[1]).y, pt(left, left[2]).x - pt(left, left[1]).x)
                  - math.atan2(pt(right, right[2]).y - pt(right, right[1]).y, pt(right, right[2]).x - pt(right, right[1]).x))
        key = (abs((a or 0) - target), par)
        if best is None or key < best[0]:
            best = (key, list(fl))
    for (p, _dx, _dy), (xx, yy) in zip(moves, best[1]):
        p.x, p.y = xx, yy
    return (f"{name}: diagonal {min(before):.1f}..{max(before):.1f} > {across(g, sign, 0, 2000, min_len)} parallel "
            f"(turned {math.degrees(th - th0):+.2f} from the mean), inner ends "
            f"{', '.join(f'{dx:+.1f}' + (f'/{dy:+.1f}' if dy else '') for _p, dx, dy in moves)}")

def across(g, sign, lo, hi, min_len=60):
    """A diagonal stroke's width as the stroke audit reads it: the two longest parallel straight edges leaning one way
    with their middles in the band, the distance between their lines (the mean, if they are not quite parallel)."""
    import math
    L = []
    for c in g.contours:
        P, n = c.points, len(c.points)
        for i in range(n):
            a_, b_ = P[i], P[(i + 1) % n]
            if b_.type != "line" or a_.type is None:
                continue
            dx, dy = b_.x - a_.x, b_.y - a_.y
            ln = math.hypot(dx, dy)
            if ln < min_len or abs(dy) < 1 or not 0.2 < abs(dx / dy) < 5 or (dx / dy > 0) != (sign > 0):
                continue
            if not lo <= (a_.y + b_.y) / 2 < hi:
                continue
            L.append((ln, (a_.x, a_.y), (b_.x, b_.y)))
    best = None
    for i in range(len(L)):
        for j in range(i + 1, len(L)):
            (l1, a1, b1), (l2, a2, b2) = L[i], L[j]
            d1 = ((b1[0] - a1[0]) / l1, (b1[1] - a1[1]) / l1)
            d2 = ((b2[0] - a2[0]) / l2, (b2[1] - a2[1]) / l2)
            if abs(abs(d1[0] * d2[0] + d1[1] * d2[1]) - 1) > 1e-3:
                continue
            w1 = abs((a2[0] - a1[0]) * d1[1] - (a2[1] - a1[1]) * d1[0])
            w2 = abs((a1[0] - a2[0]) * d2[1] - (a1[1] - a2[1]) * d2[0])
            w = (w1 + w2) / 2
            if 25 < w < 120 and (best is None or l1 + l2 > best[0]):
                best = (l1 + l2, w)
    return round(best[1], 1) if best else None


# ------------------------------------------------------------------------------------------ dots and commas (item 6)
# The census and the stroke audit read seven dot sizes where the construction has three: i 116 and j 118; the
# lowercase marks' dots 110 (dieresis), 112 (dot accent), 114 (dot below), the dieresis below 110 by 118; ḃ ḋ an oval
# 113 by 121; the capital forms 90 (dieresis), 94 (dot accent), 110 (dot below); and the high quotes' heads 116.4
# against the comma's 123.7. The family (`dots`):
#   the text dot, i's (the control, 116): j's dot, and every lowercase mark's dot (a dot accent on dotless i is i; the
#     dot below and the dieresis below are the same dot turned under), ḃ ḋ's dot, exactly round;
#   the capital marks' dot, the dot accent's case form (94): the dieresis's case form takes it; the dot below keeps
#     one form under both cases (0.84 placement), so its case form is the text dot;
#   the punctuation dot, the period's 124 (already: . : ; ! ? and the comma's head);
#   the comma head: , ‚ „ the comma; ’ (and ‘ “ ” ʼ, which are ’ turned or doubled) the comma scaled so its head is the
#     text dot: QUOTE_SCALE = 116 / 124 = 0.935 (the high quotes sit with the letters' dots, the low ones with the
#     period), its top and its sides kept.
# Each dot keeps its centre; a dot below keeps its bottom (charset.BELOW, -215).
TEXT_DOT_SRC = "i"
LC_MARK_DOTS = ("j", "dieresiscomb", "dieresis", "dotaccentcomb", "dotaccent", "dotbelowcomb", "dotbelow",
                "dieresisbelowcomb", "uni1E03", "uni1E0B", "dotbelowcomb.case", "dieresisbelowcomb.case")
# 0.90 (pass C3): the dieresis below's case form joins the dot below's rule (one dot under both cases, the text dot):
# it was two ovals of its own, 98 x 112 (a three-node dot) and 96 x 112, beside the case dots' 94.
# The two dots of a dieresis stand a share of the dot apart (the white between them): DIERESIS_GAP of the dot's
# width, the lowest of the references measured (Crimson Pro 0.57, Hedvig 0.76, Crimson Text 0.88; A3 report B), so
# it is a fine-tune: the lowercase's 41 (0.35, the same 41 at every weight while the dots grew) > 66, the case's
# 68 (0.72) > 54. Each pair keeps its middle (on whole units).
DIERESIS_GAP = 0.57
CASE_DOT_SRC = "dotaccentcomb.case"
CASE_MARK_DOTS = ("dieresiscomb.case", "dieresis.case", "dotaccent.case")
PUNCT_DOT = 124
# 0.86 (pass D, fixlist 4.1, the owner on ŀ: "the middle dot is large and crowds the next l"): the Catalan dot between
# two l's (periodcentered.loclCAT, Libre Baskerville's upright oval, 123 x 130) is the text dot, a true circle the
# i's size (116) about its centre (its height, 336, kept): a dot standing between letters takes the letters' dot,
# not the punctuation's; its advance kept, the white either side of it in l·l then 91 / 91 (it was 87 / 88)
FOLLOW_DOTS = ("periodcentered.loclCAT",)


def _dots_of(g):
    import charset as CH
    return [c for c in g.contours if CH._is_dot(c)]


def _dot_d(g):
    c = max(_dots_of(g), key=lambda c: min(p.y for p in c.points))
    xs = [p.x for p in c.points]
    return max(xs) - min(xs)


def dots(font, which="all"):
    import charset as CH
    log = []
    d_text = _dot_d(font[TEXT_DOT_SRC])
    i_dot = max(_dots_of(font[TEXT_DOT_SRC]), key=lambda c: min(p.y for p in c.points))
    i_cy = round((min(p.y for p in i_dot.points) + max(p.y for p in i_dot.points)) / 2)   # i's dot's centre
    d_case = _dot_d(font[CASE_DOT_SRC]) if CASE_DOT_SRC in font else None
    groups = []
    if which in ("all", "letters"):
        groups.append((("j",), d_text))
    if which in ("all", "marks"):
        groups += [(tuple(n for n in LC_MARK_DOTS if n != "j"), d_text), (CASE_MARK_DOTS, d_case)]
        groups.append((FOLLOW_DOTS, d_text))
    for names, d in groups:
        if d is None:
            continue
        r = d // 2
        for name in names:
            if name not in font:
                continue
            g = font[name]
            ds = _dots_of(g)
            if not ds:
                # an oval too tall for _is_dot (ḃ ḋ): the small closed contour above the letter
                ds = [c for c in g.contours if len(c.points) == 12 and all(p.type != "line" for p in c.points)
                      and max(p.y for p in c.points) - min(p.y for p in c.points) < 140
                      and min(p.y for p in c.points) > 520]
            was = []
            for c in ds:
                xs, ys = [p.x for p in c.points], [p.y for p in c.points]
                was.append(f"{max(xs) - min(xs)}x{max(ys) - min(ys)}")
                cy = min(ys) + r if "below" in name else round((min(ys) + max(ys)) / 2)   # the dot below holds its
                if name == "j":                       # 0.86 (pass A, fixlist 1.10): j's dot stood 1 under i's (631 to
                    cy = i_cy                         # 747 against 632 to 748): it takes i's height as well as its size
                cx = round((min(xs) + max(xs)) / 2)
                if name in FOLLOW_DOTS and "l" in font:   # 0.86 (pass D): where the white either side of it in l·l
                    lb = CH.bounds(CH.gp(font, "l"))     # is equal: l's right side and the dot's left, the dot's
                    cx = round((g.width + lb[0] - (font["l"].width - lb[2])) / 2)   # right side and l's left
                CH._circle_into(c, cx, cy, r)                                               # depth (charset.BELOW)
            if len(ds) == 2 and name != "j":
                (a, b) = sorted(ds, key=lambda c: min(p.x for p in c.points))
                ya = sum(p.y for p in a.points) / len(a.points)
                yb = sum(p.y for p in b.points) / len(b.points)
                if abs(ya - yb) < 2:
                    gap = round(DIERESIS_GAP * 2 * r)
                    w0 = max(p.x for p in b.points) - min(p.x for p in a.points)
                    if (4 * r + gap - w0) % 2:               # the pair's ink keeps its parity (a spacing form's
                        gap += 1                             # advance: symmetric_sides gives an odd total a unit)
                    ca = (min(p.x for p in a.points) + max(p.x for p in a.points)) / 2
                    cb = (min(p.x for p in b.points) + max(p.x for p in b.points)) / 2
                    mid = round((ca + cb) / 2)
                    half = (2 * r + gap) / 2
                    for c, cx in ((a, mid - half), (b, mid + half)):
                        dx = round(cx - (min(p.x for p in c.points) + max(p.x for p in c.points)) / 2)
                        for p in c.points:
                            p.x += dx
                    was.append(f"gap {round(cb - ca) - 2 * r}>{gap}")
            if ds:
                log.append(f"{name} {'/'.join(sorted(set(was)))}>{2 * r}")
    if which in ("all", "marks"):
        log.append(case_follow(font))
    return log


# 0.86 (pass F, in context): the capital Catalan dot (periodcentered.loclCAT.case, the · of L·L, by locl, and of Ŀ, by
# ccmp) was the period raised (124 x 124, centre 444) beside the text form's 116. It is the text form raised: a
# component of periodcentered.loclCAT, so in every master the two dots are one size (the Light's were 96 / 102, the
# Bold's 170 / 182); its centre's height kept (444, the form's own); its advance kept. Equal whites in L·L: the white
# level across the dot's height between the dot and each L's stem (the L before it: its stem's right edge, the arm
# runs under the dot; the L after it: its stem's left edge), with the kerning the text sets (L to the dot); the box
# sides cannot be equal, the first L's arm reaching under the dot. Ŀ (Ldot, unshaped) is what ccmp shapes it to,
# as ŀ is (pass D): L and this dot where the kerning puts it, advance L's + the kerning + the dot's.
CASE_FOLLOW = ("periodcentered.loclCAT.case", "periodcentered.loclCAT", "L", "Ldot")


def case_follow(font):
    import charset as CH
    name, src, base, pre = CASE_FOLLOW
    if not all(n in font for n in (name, src, base)):
        return "case dot: missing"
    g = font[name]
    was = CH.bounds(CH.gp(font, name))
    sb = CH.bounds(CH.gp(font, src))
    dy = round((was[1] + was[3]) / 2 - (sb[1] + sb[3]) / 2)     # the form's centre height kept
    cy = (was[1] + was[3]) / 2
    spans = CH.scan_h(CH.gp(font, base), cy)
    l_left, l_right = spans[0][0], spans[-1][1]                   # L's stem edges at the dot's height
    k1, k2 = CH._kern(font, base, name), CH._kern(font, name, base)
    # white before: L.width + k1 + (cx - r) - l_right; white after: g.width + k2 + l_left - (cx + r); equal when
    cx = round((g.width + k2 + l_left - font[base].width - k1 + l_right) / 2)
    dx = cx - round((sb[0] + sb[2]) / 2)
    CH.compose(font, name, [(src, dx, dy)], g.width)
    r = (sb[2] - sb[0]) / 2
    w1, w2 = font[base].width + k1 + cx - r - l_right, g.width + k2 + l_left - cx - r
    out = (f"{name} {was[2] - was[0]:.0f}x{was[3] - was[1]:.0f} > {src} {sb[2] - sb[0]:.0f} at ({dx}, {dy}); whites in "
           f"{base}·{base} at the dot's height {w1:.0f} / {w2:.0f} (kern {k1})")
    if pre in font:
        o = font[base].width + k1
        CH.compose(font, pre, [(base, 0, 0), (name, o, 0)], o + g.width, list(font[pre].unicodes))
        out += f"; {pre} {base} + the dot at {o}, advance {o + g.width}"
    return out


def quote_head(font):
    """’ is the comma scaled about nothing in particular by text dot / punctuation dot, its top and sides kept."""
    import charset as CH
    from fontTools.pens.transformPen import TransformPen
    from fontTools.misc.transform import Transform
    if "comma" not in font or "quoteright" not in font:
        return "no comma or quote"
    k = _dot_d(font[TEXT_DOT_SRC]) / PUNCT_DOT
    g = font["quoteright"]
    b = CH.bounds(CH.gp(font, "quoteright"))
    lsb, rsb, top = b[0], g.width - b[2], b[3]
    g.clearContours()
    font["comma"].draw(TransformPen(g.getPen(), Transform(k, 0, 0, k, 0, 0)))
    nb = CH.bounds(CH.gp(font, "quoteright"))
    dx, dy = lsb - nb[0], top - nb[3]
    for c in g.contours:
        for p in c.points:
            p.x, p.y = round(p.x + dx), round(p.y + dy)
    nb = CH.bounds(CH.gp(font, "quoteright"))
    g.width = round(nb[2] + rsb)
    return f"quoteright the comma x {k:.3f} ({b[3] - b[1]:.0f} > {nb[3] - nb[1]:.0f} tall), top {top:.0f}"



# ------------------------------------------------------------------------------------------ curve breaks (item 7)
# The stroke audit's curvature jumps on drawings outside the core: ß 17.6 times at (411, 250), ə 11.0 and Ə 9.4 where
# the bar meets the bowl, ɔ 8.1 at (113, 102); © ® ℗ their letters' tangent breaks. The one rule for a smooth node
# whose curves were drawn apart (0.83, letters 6): every smooth node at one curvature by handle lengths only
# (`figs.even_glyph`: aims 1.25, 1.5, 1.8, kept only where curvecheck's faults do not grow, even.py stays in its
# limits and a branch keeps its neck). Run on the finished glyphs, after the charset and the rings.
EVEN_MORE = ("germandbls", "schwa", "Schwa", "oopen", "Oopen", "s_p", "copyright", "registered",
             "uni2117")


def even_more(font):
    import figs as FIGS
    return [FIGS.even_glyph(font, n) for n in EVEN_MORE if n in font and font[n].contours]


# ------------------------------------------------------------------------------------------------ a seam (item 8)
# Ƭ (Thook, U+01AC) is T's arm and a hook drawn as two contours meeting along one upright cut, each cut end with its
# two corners on 7: the outline runs the same 40-unit segment twice (pathlint, the stroke audit), and the two rounded
# corners leave a notch above and below the seam. The rule (`seams`): where two contours of a glyph each end in an
# upright cut on the same line over the same span, the cuts' corners are made square there and the two are one
# outline (the union); the outer corners elsewhere keep their 7.
SEAM_GLYPHS = ("Thook",)


def seams(font):
    import charset as CH
    log = []
    for name in SEAM_GLYPHS:
        if name not in font or len(font[name].contours) < 2:
            continue
        g = font[name]
        cuts = []
        for ci, c in enumerate(g.contours):
            P, n = c.points, len(c.points)
            for i in range(n):
                a_, b_ = P[i], P[(i + 1) % n]
                if b_.type == "line" and a_.type and a_.x == b_.x and abs(a_.y - b_.y) >= 20:
                    cuts.append((ci, a_.x, min(a_.y, b_.y), max(a_.y, b_.y)))
        pair = next(((a, b) for a in cuts for b in cuts if a[0] < b[0] and a[1] == b[1]
                     and abs(a[2] - b[2]) <= 1 and abs(a[3] - b[3]) <= 1), None)
        if not pair:
            log.append(f"{name}: no seam"); continue
        x0 = pair[0][1]
        c_lo, c_hi = min(pair[0][2], pair[1][2]), max(pair[0][3], pair[1][3])
        near = [p for ci in (pair[0][0], pair[1][0]) for p in g.contours[ci].points if abs(p.x - x0) <= 8]
        lo = min(p.y for p in near if p.y <= c_lo)        # the corners' far ends (on 7 if soft, the cut's own if not)
        hi = max(p.y for p in near if p.y >= c_hi)
        for ci in (pair[0][0], pair[1][0]):
            for p in g.contours[ci].points:
                for yc in (lo, hi):
                    if abs(p.x - x0) <= 8 and abs(p.y - yc) <= 8:
                        p.x, p.y = x0, yc
        w = g.width
        path = CH.gp(font, name)
        CH.put(font, name, path, w)
        log.append(f"{name}: one outline across the seam at x {x0} ({lo} to {hi}), {len(font[name].contours)} contour(s)")
    return log


# ------------------------------------------------------------------------------------------ ↔ ↕ shafts (item 8)
# A shaft between two heads is one width, the hairline (43; charset.SHAFT_BOTH): built about the maths axis, the two
# edges at 291.5 and 334.5 rounded apart to 42 (↔) and 44 (↕). The rule (`shafts`): the whole-unit width is the
# hairline exactly; the edge moved is the one that keeps the shaft's middle nearer the axis; its two corners slide
# along the head's inner edges they end on.
SHAFTS = {"arrowboth": LD.SIGN, "arrowupdn": LD.SIGN}   # 0.84 pass 6: the sign stroke (charset.SHAFT_BOTH)


def shafts(font):
    log = []
    for name, want in SHAFTS.items():
        if name not in font:
            continue
        P = font[name].contours[0].points
        n = len(P)
        long_ = [(i, (i + 1) % n) for i in range(n) if P[i].type and P[(i + 1) % n].type == "line"
                 and math.hypot(P[i].x - P[(i + 1) % n].x, P[i].y - P[(i + 1) % n].y) > 200
                 and (P[i].x == P[(i + 1) % n].x or P[i].y == P[(i + 1) % n].y)]
        if len(long_) != 2:
            log.append(f"{name}: shaft not found"); continue
        lev = P[long_[0][0]].y == P[long_[0][1]].y
        k = (lambda p: p.y) if lev else (lambda p: p.x)
        e = sorted(long_, key=lambda ij: k(P[ij[0]]))
        w = k(P[e[1][0]]) - k(P[e[0][0]])
        d = want - w
        if not d:
            continue
        mid = (k(P[e[0][0]]) + k(P[e[1][0]])) / 2
        axis = 313 if lev else mid
        # move the lower (left) edge out by d, or the upper (right) one: whichever leaves the middle nearer the axis
        lowmove = abs((mid - d / 2) - axis) <= abs((mid + d / 2) - axis)
        edge, sgn = (e[0], -1) if lowmove else (e[1], 1)
        for i in edge:
            p = P[i]
            nb = P[(i - 1) % n] if (i - 1) % n not in edge else P[(i + 1) % n]   # the head's inner edge it ends on
            if lev:
                dy = sgn * d
                p.x = round(p.x + dy * (nb.x - p.x) / (nb.y - p.y)); p.y += dy
            else:
                dx = sgn * d
                p.y = round(p.y + dx * (nb.y - p.y) / (nb.x - p.x)); p.x += dx
        log.append(f"{name} shaft {w} > {want}")
    return log


# 0.84 (Regular pass 3, the owner's visual notes, item 7: "not sure if I like the bottom part of this opening on the B
# and D, it's too steep of a curve and makes that part of the typeface extremely thick"). Where the bowl's bottom
# runs into the stem inside, the counter left the stem's straight edge 98 to 104 units over the counter's floor (D:
# from (215, 151) to the floor at (357, 47)), while the same counter's top corner turns in 11: a large lump of ink in
# the bottom inside corner, the bowl's 47 hairline swelling to some 85 there. The rule (`bowl_foot`): that corner turns
# on the stroke that runs into it, the bowl's bottom (the capitals' hairline, read as the counter floor's height over
# the baseline): the node on the stem's edge stands FOOT_RISE such strokes over the floor; the floor node and
# everything else stay; the turn a quarter (upright handle 0.55 of the radius), its level handle meeting the floor's
# other curve at one curvature. B's
# lower bowl and D; unchanged since 0.83 (snap083d and snap084f agree).
FOOT_NAMES = ("B", "D")
FOOT_RISE = 1.0     # the stem node over the floor, in bowl-bottom strokes (1.5, 70, tried: it kept most of the lump);
                    # the turn off the stem is then a bracket's (radius 16), the floor's run into it one curvature
# 0.91 (H1, R3): the rise is a fixed share of the lowercase stem, not a count of bowl-bottom strokes (the 0.90 ladder
# raised the bottom stroke 47 > 58 and the corner with it: 1.33 stems along the floor by 0.64 up). arcs.FOOT_R builds
# the corner itself (a quarter 0.65 stems each way and a level floor) after the economy; this keeps the two agreeing
FOOT_STEM = 0.65


def bowl_foot(font, names=FOOT_NAMES):
    out = []
    for name in names:
        if name not in font:
            continue
        g = font[name]
        cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]
        # the counter whose floor is lowest: its level floor node and the node before it on the stem's edge
        best = None
        for ci, P in enumerate(cs[1:], 1):
            n = len(P)
            for i, q in enumerate(P):
                if not q[2] or P[(i - 1) % n][2] is not None or P[(i + 1) % n][2] is not None:
                    continue
                if P[(i - 1) % n][1] == q[1] == P[(i + 1) % n][1] and (best is None or q[1] < best[2][1]):
                    best = (ci, i, q)
        if best is None:
            out.append(f"{name}: no floor; left")
            continue
        ci, i, fl = best
        P = [list(q) for q in cs[ci]]
        n = len(P)
        # the stem node: the on-curve node at the cubic's other end whose handle is upright (on the stem's edge)
        for side in (1, -1):
            j = (i + 3 * side) % n
            h_j, h_i = (j - side) % n, (i + side) % n
            if P[j][2] and P[(j - side) % n][2] is None and abs(P[h_j][0] - P[j][0]) < 0.5 and P[j][1] > fl[1] + 20:
                break
        else:
            out.append(f"{name}: no stem node; left")
            continue
        r = fl[1] - min(q[1] for q in cs[0] if q[2])           # the bowl's bottom stroke (floor over the baseline)
        y_new = round(fl[1] + FOOT_STEM * LD.STEM)
        was = P[j][1]
        if y_new >= was:
            out.append(f"{name}: already {was - fl[1]} over the floor")
            continue
        # the stem's straight edge runs on down to the new node; the turn is a quarter: its upright handle 0.55 of the
        # radius (the quarter's tension), its level handle the length that meets the floor's other curve at one
        # curvature (k = 2/3 (r - a) / b^2 for this cubic; the floor node and that curve stay)
        P[j][1] = y_new
        a_ = 0.55 * (y_new - fl[1])
        P[h_j][0], P[h_j][1] = P[j][0], round(y_new - a_)
        k_ = (i - side) % n                                     # the floor's other curve: its first handle
        o_ = (i - 2 * side) % n
        h1 = (P[k_][0] - fl[0], P[k_][1] - fl[1])
        h2 = (P[o_][0] - P[k_][0], P[o_][1] - P[k_][1])
        kf = (2 / 3) * abs(h1[0] * h2[1] - h1[1] * h2[0]) / max(math.hypot(*h1) ** 3, 1e-9)
        dx = abs(fl[0] - P[j][0])
        b_ = math.sqrt((2 / 3) * ((y_new - fl[1]) - (y_new - P[h_j][1])) / kf) if kf > 0 else 0.6 * dx
        b_ = min(max(b_, 0.3 * dx), 0.9 * dx)
        sg = 1 if fl[0] > P[j][0] else -1
        P[h_i][0], P[h_i][1] = round(fl[0] - sg * b_), fl[1]
        cs[ci] = [(round(q[0]), round(q[1]), q[2], q[3]) for q in P]
        from ufoLib2.objects import Point
        g.contours[ci].points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in cs[ci]]
        out.append(f"{name}: the stem node {was - fl[1]} > {y_new - fl[1]} over the floor (bottom stroke {r})")
    return out
