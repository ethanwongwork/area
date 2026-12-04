"""0.91 (H3): the tails and stroke ends, one family each, by rule (build/r091/PLAN.md, decision E6; the owner: "there
are some inconsistencies with the tails").

Measured on 0.91 H1c (build/r091/G2/meas/tails.tsv, re-read by build/r091/H3/tools/tails.py): four hanging-ball
sizes (descender tails 81 / round ends 88 / top hooks 89 to 91 / 97 to 104), two hook curls, two exit cuts, two
below-mark ends, a comma accent that does not grow with the comma.

The rules (each part read by its geometry, set from named shares; a part's change is carried to every glyph holding
its old points, `arcs.carry`):
  T1  one hanging ball: every descender tail (j y and their forms, g.ss02's ball) and J's ball the round end
      (`joins.round_ends2`, BALL 88 across, read as the largest inscribed circle); r's ball and g's ear at the
      references' share of their c's ball (R_SHARE, EAR_SHARE: build/r091/H3/meas/ref-balls.txt).
  ...
Runs in normalize after the arcs (arcs.py) and before the section sign and the @ (which read a.ss03): Regular only;
the masters take the Regular's points through bold.py (the ball law `bold.BALL`, `loops.master_ball`, `round_tail`).
"""
import math

import numpy as np

import arcs as AR
import curvecheck as K
import ladder as LD
import loops as LOOPS

BALL = 88.0          # the round end (joins.round_ends2: a c f 2 3 5 6 9 read 88.0 across)
# T1's fallback, taken (E6): the descender tails' ball stays j's 81 and J joins it. Built at 88 (j x1.082, y x1.060,
# both clean in the Regular) the Bold y's tail took a 100% flat place (the inside's lowest point 3 units under the
# neck, curvecheck tail 52-70) at every scale from 1.055 to 1.080 (build/r091/H3/logs/ty1.0*.txt), as 0.84's try
# did; at 1.050 (86.5) it passed. y could not be brought to 81 either: re-solved (x0.975 to 0.985) the Light or the
# Bold y took the same flat place, scaled alone the masters' evening divided by zero (logs/ty0.9*, tyn*). y keeps its
# 82.5 (the masters' y is the one part of this family the engine cannot yet carry: listed).
TAIL_BALL = 81.0
# The references' ball over their own c's top ball (Crimson Pro, Crimson Text, Libertinus, Hedvig, Radley, Noto Serif
# JP, Serrif; build/r091/H3/tools/refballs.py): r 1.08 0.99 1.02 1.07 1.07 1.16 0.98, median 1.07; g's ear 0.95 0.94
# 0.91 0.97 0.99 0.90 0.97, median 0.95; J 0.96 1.19 0.96 0.98 1.01 1.00 1.16, median 0.99 (J takes the round end).
R_SHARE = 1.07
EAR_SHARE = 0.95


# ------------------------------------------------------------------------------------------------ helpers

def _flat(P, steps=24):
    """A closed point list [(x, y, type, smooth)] as a polyline."""
    out = []
    for kind, idx in AR.segs(P):
        if kind == "L":
            out.append(tuple(P[idx[0]][:2]))
        else:
            c = [P[i][:2] for i in idx]
            for k in range(steps):
                t = k / steps
                u = 1 - t
                out.append(tuple(u ** 3 * c[0][a] + 3 * u * u * t * c[1][a] + 3 * u * t * t * c[2][a] + t ** 3 * c[3][a]
                                 for a in (0, 1)))
    return out


def inscribed(P, box, fine=True):
    """The largest circle inside contour P with its centre in box (charset._ball_across's reading): (D, centre)."""
    import charset as CH
    poly = _flat(P)
    return (CH._ball_across if fine else CH._inscribed)(poly, box)


def _pts(g):
    return [[[p.x, p.y, p.type, p.smooth] for p in c.points] for c in g.contours]


def scale_run(P, run, about, k):
    """Points `run` (indices) scaled by k about `about` (x, y), in place, unrounded."""
    for i in run:
        P[i][0] = about[0] + k * (P[i][0] - about[0])
        P[i][1] = about[1] + k * (P[i][1] - about[1])


def ball_to(P, run, about, box, target, rounds=4):
    """Scale `run` about `about` until the ball read in `box` is `target` across; box moves with the scale. Whole
    units at the end. -> (before, after)."""
    P0 = [list(q) for q in P]
    d0, _c = inscribed(P, box)
    k = target / d0
    for _ in range(rounds):
        Q = [list(q) for q in P0]
        scale_run(Q, run, about, k)
        bx = (about[0] + k * (box[0] - about[0]), about[1] + k * (box[1] - about[1]),
              about[0] + k * (box[2] - about[0]), about[1] + k * (box[3] - about[1]))
        bx = (min(bx[0], bx[2]), min(bx[1], bx[3]), max(bx[0], bx[2]), max(bx[1], bx[3]))
        d, _c = inscribed(Q, bx)
        if abs(d - target) < 0.2:
            break
        k *= target / d
    for i in run:
        Q[i][0], Q[i][1] = round(Q[i][0]), round(Q[i][1])
    d, _c = inscribed(Q, bx)
    P[:] = Q
    return d0, d


def even(P, yr=(-2000, 3000), xr=None):
    """Every smooth node in the region at one curvature (loops.even_nodes: handle lengths along their lines)."""
    reg = tuple(yr) + (tuple(xr) if xr else ())
    Q, log = LOOPS.even_nodes([tuple(q) for q in P], reg)
    P[:] = [list(q) for q in Q]
    return log


def faults(name, P, yr=(-2000, 3000), xr=None):
    reg = tuple(yr) + (tuple(xr) if xr else ())
    return K.report(name, [[tuple(q) for q in P]], reg)[0]


def fault_keys(fl):
    """A fault's place and kind ("node 15" / "curve 0-3", and what): new faults are told from old ones by these."""
    import re
    out = set()
    for b in fl:
        m = re.search(r"(node \d+|curve \d+-\d+|tail \d+-\d+)", b)
        kind = next((k for k in ("handles", "flat", "inflection", "leaves", "falls", "curvature") if k in b), "?")
        out.add((m.group(1) if m else b, kind))
    return out


def with_neighbours(P, nodes):
    """The run's nodes and the on-curve node either side of it (the curves that meet the scaled part)."""
    n = len(P)
    on = [i for i in range(n) if P[i][2]]
    k0, k1 = on.index(nodes[0]), on.index(nodes[-1])
    return list(nodes) + [on[(k0 - 1) % len(on)], on[(k1 + 1) % len(on)]]


def touching_box(P, nodes, pad=1):
    """The box of every segment that has one of `nodes` as an end: an evening region that reaches the curves either
    side of each node."""
    xs, ys = [], []
    for kind, idx in AR.segs(P):
        if idx[0] in nodes or idx[-1] in nodes:
            xs += [P[i][0] for i in idx]
            ys += [P[i][1] for i in idx]
    return (min(ys) - pad, max(ys) + pad), (min(xs) - pad, max(xs) + pad)


# ------------------------------------------------------------------------------------------------ T1: the hanging ball
# j's and y's tails (loops.round_tail's kinds): the ball (neck, top, outer side: seven points) scaled about its neck
# (loops.tail_law's anchor: the tail's join to the ball stays), then the tail between the straight edge and the ball
# solved again by round_tail. The scale is the one, on a 0.005 step, whose ball reads nearest BALL with no curvecheck
# fault in the tail's region (0.84's withdrawn try took one scale and gave y an inflection at its neck at 1.10: the
# scale is searched, not taken). Every glyph holding the tail's old points takes the new ones (arcs.carry).
TAIL_REGION = {"j": (-300, 10), "y": (-300, -40)}
SCALE_STEP = 0.005


def _tail_nodes(P):
    n = len(P)
    on = [i for i in range(n) if P[i][2]]
    iB = min(on, key=lambda i: (P[i][1], P[i][0]))
    return iB, (iB - 9) % n, (iB - 6) % n, (iB - 3) % n


def hang_ball(font, name, target=BALL):
    g = font[name]
    old = _pts(g)
    P0 = [list(q) for q in old[0]]
    n = len(P0)
    iB, iN, iT, iC = _tail_nodes(P0)
    run = [(iN + q) % n for q in range(7)]
    yr = TAIL_REGION[name]

    def read(P):
        return inscribed(P, (P[iC][0], P[iB][1], P[iN][0] + 10, P[iT][1]))[0]
    d0 = read(P0)
    best = None
    k0 = target / d0
    for s in range(-6, 9):
        k = round(k0 + s * SCALE_STEP, 4)
        P = [list(q) for q in P0]
        scale_run(P, run, P0[iN][:2], k)
        for i in run:
            P[i][0], P[i][1] = round(P[i][0]), round(P[i][1])
        cs = [list(map(list, C)) for C in old]
        cs[0] = P
        AR.put(g, cs)
        LOOPS.round_tail(font, name)
        Q = _pts(g)[0]
        fl = faults(name, Q, yr)
        d = read(Q)
        key = (len(fl) > 0, abs(d - target))
        if best is None or key < best[0]:
            best = (key, k, d, Q, fl)
    _key, k, d, Q, fl = best
    cs = [list(map(list, C)) for C in old]
    cs[0] = Q
    AR.put(g, cs)
    carried = carry_tail(font, name, old[0], Q)
    return f"{name}: ball {d0:.1f} > {d:.1f} (x{k:.3f} about the neck; {len(fl)} faults); carried to {carried}"


def carry_tail(font, kind, old, new, skip=()):
    """Every other glyph whose contour carries `kind`'s tail (loops.tail_kind, read before the change: its ball and
    lowest point the letter's within a unit, up to a move) takes the new tail, from the inside's straight end to the
    outside's (iB - 15 to iB + 3), moved by the outside straight's end (iB + 3)."""
    n0 = len(old)
    iB0 = _tail_nodes(old)[0]
    span = [(iB0 + k) % n0 for k in range(-15, 4)]
    ref = font[kind]
    done = []
    for g in font:
        if g.name == kind or g.name in skip or not g.contours:
            continue
        cs = _pts(g)
        hit = False
        for P in cs:
            if len(P) < 20:
                continue
            # tail_kind against the old points
            Pt = [tuple(q) for q in P]
            saved = [(p.x, p.y) for p in ref.contours[0].points]
            for p, q in zip(ref.contours[0].points, old):
                p.x, p.y = q[0], q[1]
            k = LOOPS.tail_kind(font, Pt)
            for p, q in zip(ref.contours[0].points, saved):
                p.x, p.y = q
            if k != kind:
                continue
            n = len(P)
            iB = _tail_nodes(P)[0]
            iD = (iB + 3) % n
            dx, dy = P[iD][0] - old[(iB0 + 3) % n0][0], P[iD][1] - old[(iB0 + 3) % n0][1]
            for kk, i0 in zip(range(-15, 4), span):
                i = (iB + kk) % n
                P[i][0], P[i][1] = new[i0][0] + dx, new[i0][1] + dy
            hit = True
        if hit:
            AR.put(g, cs)
            done.append(g.name)
    return done


# ------------------------------------------------------------------------------------------------ T1: terminal balls
# A ball at a stroke's free end (r's ear, g's ear, J's hook): its nodes are the on-curve nodes within BALL_REACH radii
# of the largest inscribed circle's centre (a contiguous run); the run (with its inner handles and the outer handles of
# its two end nodes, which ride with them) is scaled about the run's end node that lies on the stroke's outer edge
# (J: its left node, charset.j_ball's anchor; r and g: the ear's top, where the ball's outside joins the stroke's top
# edge: the reach and the top stay), the scale searched on SCALE_STEP for the ball nearest the target with no new
# curvecheck fault in the glyph; then the glyph's smooth nodes in the ball's box evened (handle lengths only).
BALL_REACH = 1.30
TERMINALS = {            # name: (search box for the ball's centre, anchor: which end of the run, target)
    "r": ((300, 400, 480, 560), "top", BALL * R_SHARE),
    "g": ((440, 400, 600, 560), "top", BALL * EAR_SHARE),
    "J": ((0, 100, 140, 260), "left", TAIL_BALL),
}
# g.ss02's ball (held: its tail is 0.80's, the owner's choice) is left at 81: scaled alone about its neck to 88 (x1.087),
# the tail's curves could not meet it at one curvature without the evening moving the held tail's handles (seven
# points) and a 61% flat place in the tail (build/r091/H3/report.txt). Listed for the owner.


def _ball_run(P, centre, r):
    n = len(P)
    on = [i for i in range(n) if P[i][2]]
    inn = [i for i in on if math.dist(P[i][:2], centre) <= BALL_REACH * r]
    if not inn:
        return None
    # the contiguous run (in contour order) holding them
    first = next(i for i in inn if on[(on.index(i) - 1) % len(on)] not in inn)
    k = on.index(first)
    nodes = []
    while on[k % len(on)] in inn:
        nodes.append(on[k % len(on)])
        k += 1
    pts = []
    for a, b in zip(nodes, nodes[1:]):
        m = (b - a) % n
        pts += [(a + q) % n for q in range(m)]
    pts.append(nodes[-1])
    pts = [(nodes[0] - 1) % n] + pts + [(nodes[-1] + 1) % n]
    pts = [i for i in pts if P[i][2] is None or i in nodes]
    return nodes, pts


def scale_ball(P, run, nodes, a, k):
    """The ball's run scaled by k about its anchor node a: the anchor and its outward handle stay; the far end node's
    outward handle rides with its node (moved as it is, so the curve beyond keeps its tangent there)."""
    n = len(P)
    about = tuple(P[a][:2])
    far = nodes[-1] if a == nodes[0] else nodes[0]
    out_a = run[0] if a == nodes[0] else run[-1]
    out_f = run[-1] if a == nodes[0] else run[0]
    fx, fy = P[far][0], P[far][1]
    scale_run(P, [i for i in run if i not in (a, out_a, out_f)], about, k)
    if P[out_f][2] is None:
        P[out_f][0] += P[far][0] - fx
        P[out_f][1] += P[far][1] - fy


def terminal_ball(font, name):
    box, anchor, target = TERMINALS[name]
    g = font[name]
    old = _pts(g)
    ci = 0
    P0 = [list(q) for q in old[ci]]
    d0, c0 = inscribed(P0, box)
    nodes, run = _ball_run(P0, c0, d0 / 2)
    if anchor == "top":
        a = max(nodes, key=lambda i: P0[i][1])
    elif anchor == "first":
        a = nodes[0]
    else:
        a = min(nodes, key=lambda i: P0[i][0])
    about = tuple(P0[a][:2])
    yr = (-2000, 3000)
    k_0 = fault_keys(faults(name, P0))
    f0 = len(k_0)
    best = None
    k0 = target / d0
    for s in range(-8, 9):
        k = round(k0 + s * SCALE_STEP, 4)
        P = [list(q) for q in P0]
        scale_ball(P, run, nodes, a, k)
        for i in run:
            P[i][0], P[i][1] = round(P[i][0]), round(P[i][1])
        nb = with_neighbours(P, nodes)
        yb, xb = touching_box(P, nb)
        joins = [i for i in nb[len(nodes):] if P[i][2] == "line" or P[(i - 1) % len(P)][2] or P[(i + 1) % len(P)][2]]
        held = {j: list(P[j]) for i in joins for j in ((i - 1) % len(P), (i + 1) % len(P)) if P[j][2] is None}
        even(P, yb, xb)
        for j, q in held.items():            # the joins either side keep their handles (r's arm leaves the stem as
            P[j] = q                         # joins builds it: the evening moved it 32 units and thinned r's neck)
        d, _c = inscribed(P, (c0[0] - 30, c0[1] - 30, c0[0] + 30, c0[1] + 30))
        fl = faults(name, P)
        key = (len(fault_keys(fl) - k_0), abs(d - target))
        if best is None or key < best[0]:
            best = (key, k, d, P, fl)
    _key, k, d, P, fl = best
    cs = [list(map(list, C)) for C in old]
    cs[ci] = P
    AR.put(g, cs)
    carried = AR.carry(font, name, old, _pts(g))
    return (f"{name}: ball {d0:.1f} > {d:.1f} (target {target:.1f}, x{k:.3f} about its {anchor} node; faults {f0} > "
            f"{len(fl)}); carried to {carried}")


# ------------------------------------------------------------------------------------------------ transplanting a part
def _retype(seq):
    """Point types for a point sequence read in a new order: an on-curve point is "curve" when off-curve points come
    before it, else "line" (the first point's type is fixed by the caller's context)."""
    out = []
    for k, q in enumerate(seq):
        if q[2] is None:
            out.append(list(q))
            continue
        prev_off = k > 0 and seq[k - 1][2] is None
        out.append([q[0], q[1], "curve" if prev_off else ("line" if k > 0 else q[2]), q[3]])
    return out


def part_points(P, i0, i1):
    """Points i0..i1 of closed contour P in contour order (inclusive, wrapping)."""
    n = len(P)
    return [list(P[(i0 + k) % n]) for k in range((i1 - i0) % n + 1)]


def transform(seq, dx=0.0, dy=0.0, mirror_x=None, rot=None, shear=None):
    """Seq moved by (dx, dy); mirror_x: turned over about x = mirror_x first (order reversed and types re-read);
    rot: (angle in radians, (cx, cy)) turned about a point first."""
    out = [list(q) for q in seq]
    if rot:
        a, (cx, cy) = rot
        ca, sa = math.cos(a), math.sin(a)
        for q in out:
            x, y = q[0] - cx, q[1] - cy
            q[0], q[1] = cx + ca * x - sa * y, cy + sa * x + ca * y
    if shear:
        s_, y0 = shear
        up = {}                       # an upright handle stays upright over its node (an extreme keeps its node)
        for k, q in enumerate(out):
            if q[2] is None:
                for j in (k - 1, k + 1):
                    if 0 <= j < len(out) and out[j][2] is not None and abs(out[j][0] - q[0]) < 1e-6:
                        up[k] = j
        for q in out:
            q[0] += s_ * (q[1] - y0)
        for k, j in up.items():
            out[k][0] = out[j][0]
    if mirror_x is not None:
        for q in out:
            q[0] = 2 * mirror_x - q[0]
        first_type = out[0][2]
        out = out[::-1]
        out = _retype(out)
        out[0][2] = first_type          # the span's first point arrives as the original's did
    for q in out:
        q[0], q[1] = q[0] + dx, q[1] + dy
    return out


def replace_span(P, i0, i1, seq):
    """P with points i0..i1 (inclusive, contour order) replaced by seq; returns the new list, starting where P did
    when the span does not wrap, else at the span's start."""
    n = len(P)
    L = (i1 - i0) % n + 1
    R = P[i0:] + P[:i0]
    R = [list(q) for q in seq] + [list(q) for q in R[L:]]
    return R


def _round(P):
    for q in P:
        q[0], q[1] = round(q[0]), round(q[1])
    return P


# ------------------------------------------------------------------------------------------------ T2: j's tail on others
# ɲ (n with a left hook) and ɋ (q with a hook tail) hang their tails from an upright stem 78 across, as j does: each
# takes j's finished tail (inside's straight end to the outside's, iB - 15 to iB + 3) moved so j's outer stem edge lies
# on its own (ɋ's is j's turned over: its ball hangs to the right), on the descender's -233 (j's depth). ƴ hangs y's
# tail from its thin stroke: y's finished tail turned by the difference of the two outer edges' angles about y's
# outside straight end, and moved there onto ƴ's outer edge at y's depth.
def _j_tail(font, kind="j"):
    P = _pts(font[kind])[0]
    iB = _tail_nodes(P)[0]
    n = len(P)
    seq = part_points(P, (iB - 15) % n, (iB + 3) % n)
    return seq


def stem_tail(font, name, mirror=False):
    g = font[name]
    cs = _pts(g)
    ci = max(range(len(cs)), key=lambda k: len(cs[k]))
    P = cs[ci]
    n = len(P)
    seq = _j_tail(font)                      # j: inner straight end (left edge) ... outer straight end (right edge)
    j_in, j_out = seq[0][0], seq[-1][0]
    on = [i for i in range(n) if P[i][2]]
    iB = min(on, key=lambda i: (P[i][1], P[i][0] if not mirror else -P[i][0]))
    if not mirror:
        i0, i1 = (iB - 15) % n, (iB + 3) % n
        if not (P[i0][2] == "line" and P[(i1 + 1) % n][2] == "line"):
            return f"{name}: the tail is not drawn as j's, left"
        dx = P[i1][0] - j_out
        new = transform(seq, dx=dx)
        old_n = n
    else:
        # the ball hangs right: in contour order the outer straight end comes first, the inner's last
        i0 = (iB - 3) % n
        i1 = next((i for i in on if P[i][1] < 0 and P[(i + 1) % n][2] == "line" and P[(i + 1) % n][1] > P[i][1] + 300
                   and abs(P[(i + 1) % n][0] - P[i][0]) < 1), None)
        if i1 is None or P[i0][2] != "line":
            return f"{name}: the tail is not drawn as j's turned over, left"
        out_x = P[i0][0]
        new = transform(seq, mirror_x=0.0)
        new = transform(new, dx=out_x + j_out)
        old_n = n
    R = replace_span(P, i0, i1, new)
    _round(R)
    cs[ci] = R
    before = (i1 - i0) % n + 1
    AR.put(g, cs)
    return f"{name}: j's tail{' turned over' if mirror else ''} ({before} points > {len(new)}; contour {old_n} > {len(R)})"


def thin_tail(font, name, kind="y"):
    """ƴ: y's finished tail on its thin stroke (see above)."""
    g = font[name]
    cs = _pts(g)
    ci = max(range(len(cs)), key=lambda k: len(cs[k]))
    P = cs[ci]
    n = len(P)
    Y = _pts(font[kind])[0]
    m = len(Y)
    iBy = _tail_nodes(Y)[0]
    seq = part_points(Y, (iBy - 15) % m, (iBy + 3) % m)
    yD, yD1 = Y[(iBy + 3) % m], Y[(iBy + 4) % m]
    on = [i for i in range(n) if P[i][2]]
    iB = min(on, key=lambda i: (P[i][1], P[i][0]))
    i1 = next(i for i in on if (i - iB) % n <= 6 and P[(i + 1) % n][2] == "line")           # outer straight's end
    i0 = next(i for i in sorted(on, key=lambda i: (iB - i) % n) if (iB - i) % n > 0 and P[i][2] == "line")
    D, D1 = P[i1], P[(i1 + 1) % n]
    # slanted to ƴ's edge by a shear along x about y's outer end (levels stay level: the lowest points keep their
    # level handles, which a turn would tilt)
    s_y = (yD1[0] - yD[0]) / (yD1[1] - yD[1])
    s_g = (D1[0] - D[0]) / (D1[1] - D[1])
    # y's tail as it is (not sheared: a shear moved the ball's points off y's by 2 units and loops.tail_kind no longer
    # read it as y's, so the masters' engine bent its neck 12.7 degrees, a fallback); only the outside's last handle
    # turns onto ƴ's edge (its length kept)
    new = [list(q) for q in seq]
    # onto the outer edge at the turned y's outer end's height
    ex, ey = new[-1][0], new[-1][1]
    t = (ey - D[1]) / (D1[1] - D[1])
    x_on = D[0] + t * (D1[0] - D[0])
    new = transform(new, dx=x_on - ex)
    Lh = math.dist(new[-2][:2], new[-1][:2])
    ue = (D1[0] - D[0], D1[1] - D[1])
    ul = math.hypot(*ue)
    new[-2][0], new[-2][1] = new[-1][0] - Lh * ue[0] / ul, new[-1][1] - Lh * ue[1] / ul
    new[0][2] = P[i0][2]
    # the inside's straight runs from the vertex (the node before) to the tail: its end's handle stays on that line
    vx = P[(i0 - 1) % n]
    L_ = math.dist(new[0][:2], new[1][:2])
    u = (new[0][0] - vx[0], new[0][1] - vx[1])
    un = math.hypot(*u)
    new[1][0], new[1][1] = new[0][0] + L_ * u[0] / un, new[0][1] + L_ * u[1] / un
    R = replace_span(P, i0, i1, new)
    _round(R)
    cs[ci] = R
    AR.put(g, cs)
    return (f"{name}: {kind}'s tail onto its outer edge (slopes {s_y:.4f} / {s_g:.4f}) "
            f"({(i1 - i0) % n + 1} points > {len(new)})")


# ------------------------------------------------------------------------------------------------ T3: one top-hook curl
# The hooked lowercase's top hooks (ɓ ɦ ƙ: radius 108; ɗ ƭ ƈ ɠ: 82 to 85, the curl 20 to 40 units narrower) take ɓ's
# curl: its points between the stem's inner straight end and the outer straight end (inner top, neck, ball, outer
# top and the handles), moved by the inner straight ends' difference; each letter keeps its own two straight ends,
# the last handle upright over its own outer end (the stem's tangent there).
HOOK_FROM = "bhook"
HOOK_TO = ("dhook", "thook", "chook", "hhook", "khook")
# ɠ is held: with ɓ's curl its Bold and Light descender (the hook below, read as a tilted ball) took 3 and 6 new
# curvecheck faults (--hooks) that the H1c masters do not have (build/r091/H3/logs/trial-all2.txt, trial-base.txt);
# ɗ, its top's twin, passed. Listed.


def _hook_span(P):
    """(inner straight end, outer straight end) of the top hook: the highest level node is the outer top; walking
    back from it the first node above 560 that a line arrives at is the inner end; forward, the first node a line
    leaves from downward is the outer end."""
    n = len(P)
    on = [i for i in range(n) if P[i][2]]
    top = max(on, key=lambda i: (P[i][1], P[i][0]))
    k = on.index(top)
    i0 = next(on[(k - s) % len(on)] for s in range(1, len(on)) if P[on[(k - s) % len(on)]][2] == "line")
    i1 = next(on[(k + s) % len(on)] for s in range(1, len(on)) if P[on[(k + s + 1) % len(on)]][2] == "line"
              or P[(on[(k + s) % len(on)] + 1) % n][2] == "line")
    return i0, i1


def top_hook(font, name):
    src = _pts(font[HOOK_FROM])
    S = max(src, key=len)
    s0, s1 = _hook_span(S)
    g = font[name]
    cs = _pts(g)
    ci = max(range(len(cs)), key=lambda k: max(q[1] for q in cs[k]))
    P = cs[ci]
    i0, i1 = _hook_span(P)
    seq = part_points(S, s0, s1)
    dx, dy = P[i0][0] - S[s0][0], P[i0][1] - S[s0][1]
    new = transform(seq, dx=dx, dy=0)
    new[0] = list(P[i0])
    new[-1] = list(P[i1])
    new[-2][0] = P[i1][0]                                  # the last handle upright over the outer straight's end
    new[1][0] = P[i0][0] + (new[1][0] - (S[s0][0] + dx))   # the first handle upright over the inner end
    before = part_points(P, i0, i1)
    R = replace_span(P, i0, i1, new)
    _round(R)
    cs[ci] = R
    AR.put(g, cs)
    moved = max(math.dist(a[:2], b[:2]) for a, b in zip(before, new)) if len(before) == len(new) else None
    return f"{name}: {HOOK_FROM}'s curl ({len(before)} > {len(new)} points; moved at most {moved})"


def hook_curls(font):
    """ɓ's curl at one curvature first (its ball's foot met at 1.45; handle lengths only, the curl above the stem's
    straight), then every top hook takes it."""
    g = font[HOOK_FROM]
    cs = _pts(g)
    ci = max(range(len(cs)), key=lambda k: max(q[1] for q in cs[k]))
    P = cs[ci]
    i0, _i1 = _hook_span(P)
    f0 = faults(HOOK_FROM, P)
    log = even(P, (P[i0][1] - 30, 2000))
    cs[ci] = P
    AR.put(g, cs)
    out = [f"{HOOK_FROM}: curl evened {[(a, b, c) for a, b, c in log]}, faults {len(f0)} > {len(faults(HOOK_FROM, P))}"]
    out += [top_hook(font, n) for n in HOOK_TO if n in font]
    return out


# ------------------------------------------------------------------------------------------------ T7: the comma accent
# The comma below (commaaccentcomb, its .case) was drawn on its own: the comma at sx 0.82 / sy 0.69 with 17 units off
# a scaling, and in the masters it took the marks' law (its neck 38 at 300, 400 and 800 while the comma's grew 31 >
# 40 > 55). It is the comma at one share: the comma's points times COMMA_SHARE (the least-squares share of the drawn
# mark on the comma: 0.721, .case 0.683), placed by the same fit, its top node where it lands. The share and the
# placement are written in the glyph's lib (AREA_COMMA_LIB) so every master builds it from that master's comma
# (bold.comma_accent_master): one construction, the neck growing with the comma's.
COMMA_ACCENTS = ("commaaccentcomb", "commaaccentcomb.case")
AREA_COMMA_LIB = "com.areaserif.commaShare"


def comma_accents(font):
    out = []
    C = np.array([q[:2] for q in _pts(font["comma"])[0]], float)
    for name in COMMA_ACCENTS:
        if name not in font:
            continue
        g = font[name]
        P = _pts(g)[0]
        if len(P) != len(C) or [q[2] for q in P] != [q[2] for q in _pts(font["comma"])[0]]:
            out.append(f"{name}: not the comma's points, left")
            continue
        A = np.array([q[:2] for q in P], float)
        Cc, Ac = C - C.mean(0), A - A.mean(0)
        s = float((Cc * Ac).sum() / (Cc * Cc).sum())
        s = round(s, 3)
        t = A.mean(0) - s * C.mean(0)
        t = (round(float(t[0])), round(float(t[1])))
        new = [[round(s * c[0] + t[0]), round(s * c[1] + t[1]), q[2], q[3]] for c, q in zip(C, P)]
        moved = max(math.dist(a[:2], b[:2]) for a, b in zip(P, new))
        AR.put(g, [new])
        g.lib[AREA_COMMA_LIB] = [s, t[0], t[1]]
        out.append(f"{name}: the comma x {s} + {t} (moved at most {moved:.1f})")
    return out


# ------------------------------------------------------------------------------------------------ T4: one cut end
# a's exit ended in a straight cut 27 long, 22.6 across the stroke, leaning 34 degrees forward off square; t's hook in
# a level cut with radius-7 corners, 27 between its corner nodes, leaning 13 back (build/r091/G2/meas/ends-400.txt:
# a's 26-31 wide, t's 13.5 at the tip). One end for both: the cut CUT_LEAN off square to the outside edge's end
# tangent, TIP 37 across it (ladder.TIP, every serif's end, read square to the edge), from the outside's end node,
# which stays; the inside's end node (with the soft
# corner nodes between, each kept in the cut's own frame) moves to it and its handle rides with it. Each keeps its own
# corner (a's sharp, t's on radius 7: normalize.soften_ends). c's and e's ends are another part (the open tail's
# point, 13.8 at the tip: recorded, not changed).
CUT = LD.TIP
# The cut leans forward off square by a's drawn lean (its inside edge the longer, the end facing out of the turn):
# a's 34 degrees kept, t's -13 (leaning back) turned to it. Square, a's exit had no room: 37 across put the inside's
# end 14 units from the inside's lowest point and its curve took an inflection (build/r091/H3/report.txt).
CUT_LEAN = 34.0


def _frame(o, u):
    v = (-u[1], u[0])
    return lambda p: ((p[0] - o[0]) * u[0] + (p[1] - o[1]) * u[1], (p[0] - o[0]) * v[0] + (p[1] - o[1]) * v[1])


def _unframe(o, u):
    v = (-u[1], u[0])
    return lambda a, b: (o[0] + a * u[0] + b * v[0], o[1] + a * u[1] + b * v[1])


def cut_end(P, iO, iI, inward_sign):
    """P's cut from the outer end node iO to the inner end node iI (contour order iO..iI, the corner nodes between);
    returns notes. inward_sign: +1 when the inner node lies to the left of the outer edge's direction of travel."""
    n = len(P)
    h = P[(iO - 1) % n]
    t = (P[iO][0] - h[0], P[iO][1] - h[1])
    L_ = math.hypot(*t)
    t = (t[0] / L_, t[1] / L_)
    nrm = (-t[1] * inward_sign, t[0] * inward_sign)              # square to the edge, toward the inside
    lean = math.radians(CUT_LEAN)                                 # leaning forward: the inside edge the longer
    c_new = (math.cos(lean) * nrm[0] + math.sin(lean) * t[0], math.cos(lean) * nrm[1] + math.sin(lean) * t[1])
    cut_len = CUT / math.cos(lean)
    o = tuple(P[iO][:2])
    c_old = (P[iI][0] - o[0], P[iI][1] - o[1])
    w_old = math.hypot(*c_old)
    c_old = (c_old[0] / w_old, c_old[1] / w_old)
    across_old = abs(c_old[0] * nrm[0] + c_old[1] * nrm[1]) * w_old
    ang_old = math.degrees(math.atan2(c_old[0] * t[0] + c_old[1] * t[1], c_old[0] * nrm[0] + c_old[1] * nrm[1]))
    fo, uo = _frame(o, c_old), _unframe(o, c_new)
    span = [(iO + k) % n for k in range(1, (iI - iO) % n + 1)]
    I0 = tuple(P[iI][:2])
    for i in span:
        a, b = fo(P[i][:2])
        if a > w_old / 2:                    # the far corner moves with the inner node
            a += cut_len - w_old
        x, y = uo(a, b)
        P[i][0], P[i][1] = x, y
    hi = (iI + 1) % n                         # the inner node's handle runs back along the outside's end tangent
    if P[hi][2] is None:                      # (the cut square to both edges), its length kept
        Lh = math.dist(P[hi][:2], I0)
        P[hi][0], P[hi][1] = P[iI][0] - Lh * t[0], P[iI][1] - Lh * t[1]
    return (f"cut {w_old:.1f} long, {across_old:.1f} across, leaning {ang_old:+.0f} deg > {cut_len:.1f} long, {CUT} across, "
            f"leaning {CUT_LEAN:+.0f}")


def a_t_ends(font):
    out = []
    for name in ("a", "a.ss03", "t"):
        if name not in font:
            continue
        g = font[name]
        old = _pts(g)
        cs = _pts(g)
        P = cs[0]
        n = len(P)
        if name.startswith("a"):
            xr = max(q[0] for q in P if q[2] == "line" and q[1] > 200)
            on = [i for i in range(n) if P[i][2]]
            iB = min((i for i in on if P[i][0] > xr - 100 and P[i][1] < 20), key=lambda i: P[i][1])
            iO = (iB + 3) % n
            iI = (iO + 1) % n
            if not (P[iI][2] == "line"):
                out.append(f"{name}: exit not found, left")
                continue
        else:
            # t's hook: the outer curve from the bottom ends at the first corner right of the stem, up to the cut
            on = [i for i in range(n) if P[i][2]]
            iO = max((i for i in on if P[i][1] < 200 and not P[i][3] and P[(i - 1) % n][2] is None),
                     key=lambda i: P[i][0])
            iI = next((iO + k) % n for k in range(1, 12) if P[(iO + k + 1) % n][2] is None
                      and P[(iO + k) % n][2] is not None and math.dist(P[(iO + k) % n][:2], P[iO][:2]) > 20)
        f0 = fault_keys(faults(name, P))
        note = cut_end(P, iO, iI, +1)
        _round(P)
        on = [i for i in range(n) if P[i][2]]
        nxt = on[(on.index(iI) + 1) % len(on)]        # the inside's curve from the cut and the node it runs into
        yb, xb = touching_box(P, [iI, nxt])
        even(P, yb, xb)
        f1 = fault_keys(faults(name, P))
        AR.put(g, cs)
        carried = AR.carry(font, name, old, _pts(g))
        span = [(iO + k) % n for k in range(-1, (iI - iO) % n + 2)]
        flags = [carry_flags(font[c], [P[i] for i in span]) for c in carried]
        out.append(f"{name}: {note}; new faults {sorted(f1 - f0)}; carried to {carried}"
                   + (f" (corner flags {sum(flags)})" if any(flags) else ""))
    return out


def find_run(Q, run, tol=0.5):
    """(index, dx) where Q holds `run`'s points moved by dx along x, or None."""
    m = len(Q)
    for s in range(m):
        if Q[s][2] != run[0][2] or abs(Q[s][1] - run[0][1]) > tol:
            continue
        dx = Q[s][0] - run[0][0]
        if all(abs(Q[(s + k) % m][0] - run[k][0] - dx) <= tol and abs(Q[(s + k) % m][1] - run[k][1]) <= tol
               for k in range(len(run))):
            return s, dx
    return None


def carry_flags(g, run):
    """A glyph that took the cut (arcs.carry moves points, not flags): its run's nodes take the cut's corner flags
    (the ligatures' soft corner at the cut's outer end was flagged smooth; the cut turned its handle). -> changed"""
    cs = _pts(g)
    k = 0
    for P in cs:
        f = find_run(P, run)
        if f is None:
            continue
        s, _dx = f
        for j, q in enumerate(run):
            i = (s + j) % len(P)
            if P[i][2] and P[i][3] != q[3]:
                P[i][3] = q[3]
                k += 1
    if k:
        AR.put(g, cs)
    return k


# l.ss04 (and its family, built from it earlier by alternates.l_family) is t's hook at L_HOOK_REACH (alternates.
# tailed_l, checked by audit_charset): t's hook is read again after T4 at that reach and each glyph holding the old
# one (moved along x) takes the new one point for point, flags with it (the cut moves points, never their number).
L_FAMILY = ("l.ss04", "lslash.ss04", "fl.ss04", "f_f_l.ss04")


def l_hooks(font, old_hook):
    import alternates as AL
    new_hook = AL._t_hook(font, AL.L_HOOK_REACH)[0]
    if len(new_hook) != len(old_hook):
        return "l.ss04: t's hook changed in number, left"
    done = []
    for name in L_FAMILY:
        if name not in font:
            continue
        g = font[name]
        cs = _pts(g)
        for P in cs:
            f = find_run(P, old_hook[:-3])
            if f is None:
                continue
            s, dx = f
            for j, (o, q) in enumerate(zip(old_hook, new_hook)):
                i = (s + j) % len(P)
                P[i][0] += q[0] - o[0]
                P[i][1] += q[1] - o[1]
                if P[i][2]:
                    P[i][3] = q[3]
            _round(P)
            done.append(name)
            break
        AR.put(g, cs)
    return f"t's hook at L_HOOK_REACH carried to {done}"


# ------------------------------------------------------------------------------------------------ T5: ß's lower end
# ß's lower stroke ended in a blunt round end (83 across, its neck 77: no ball and no barb) where s's lower stroke,
# the same S-turn, ends in s's barb (joins.s_spurs: the spur down to the baseline, soft corners). ß takes s's end:
# s's points from the inside's lowest node round the barb to the outside's lowest node, scaled by ß's lower bowl width
# over s's (the end's left extreme to the bowl's right extreme) about s's outside lowest node, placed on ß's; the
# inside's lowest node's level handle follows it.
def s_end(font, name="germandbls", src="s"):
    S = _pts(font[src])[0]
    m = len(S)
    on = [i for i in range(m) if S[i][2]]
    lows = sorted((i for i in on if S[i][1] < 60 and S[(i - 1) % m][2] is None and S[(i + 1) % m][2] is None
                   and S[(i + 1) % m][1] == S[i][1]), key=lambda i: S[i][1])
    so = lows[0]                                     # the outside's lowest node (-10)
    si = next(i for i in lows if S[i][1] > 0)         # the inside's lowest node
    run = part_points(S, si, so)
    s_w = max(q[0] for q in S) - min(q[0] for q in S)
    g = font[name]
    cs = _pts(g)
    P = cs[0]
    n = len(P)
    on = [i for i in range(n) if P[i][2]]
    # ß's lower bowl: its lowest outside node and the inside's lowest node before it in contour order
    go = min((i for i in on if P[i][0] > 300), key=lambda i: (P[i][1], -P[i][0]))
    gi = max((i for i in on if (go - i) % n < 16 and 0 < P[i][1] < 60 and P[i][0] > 400), key=lambda i: (go - i) % n)
    left = min(P[(gi + k) % n][0] for k in range((go - gi) % n))
    right = max(q[0] for q in P if q[1] < 250)
    k = (right - left) / s_w
    new = transform([[S[so][0] + k * (q[0] - S[so][0]), S[so][1] + k * (q[1] - S[so][1]), q[2], q[3]] for q in run],
                    dx=P[go][0] - S[so][0], dy=P[go][1] - S[so][1])
    new[0][2] = P[gi][2]
    hb = (gi - 1) % n                                  # the inside's lowest node's level handle
    before = (go - gi) % n + 1
    R = replace_span(P, gi, go, new)
    # R starts at the old gi: its handle before is the list's last
    R[-1][1] = R[0][1] if abs(P[hb][1] - P[gi][1]) < 1 else R[-1][1]
    _round(R)
    f0 = len(faults(name, P))
    yb = (-30, 140)
    even(R, yb)
    cs[0] = R
    AR.put(g, cs)
    return (f"{name}: {src}'s lower end x {k:.3f} ({before} points > {len(new)}), curvecheck faults {f0} > "
            f"{len(faults(name, R))}")


# ------------------------------------------------------------------------------------------------ the pass
def regular(font):
    """T1 to T7 on the Regular, after the arcs and before the section sign and the @. Returns notes."""
    out = []
    for name in TERMINALS:                                   # T1
        if name in font:
            out.append("T1 " + terminal_ball(font, name))
    out.append("T2 " + stem_tail(font, "nhookleft"))         # T2
    out.append("T2 " + stem_tail(font, "qhooktail", mirror=True))
    # ƴ (thin_tail, y's tail on its thin stroke) is held: built, the Regular took it clean, but the Bold fell back
    # ("upright parts only": a node by the tail bent 76 degrees): the masters build y's thin stroke by loops.y_thin,
    # which reads y's own drawing, not ƴ's (build/r091/H3/logs/trial-all2.txt). Listed.
    out += ["T3 " + x for x in hook_curls(font)]            # T3
    import alternates as AL
    old_hook = AL._t_hook(font, AL.L_HOOK_REACH)[0] if "l.ss04" in font else None
    out += ["T4 " + x for x in a_t_ends(font)]              # T4
    if old_hook is not None:
        out.append("T4 " + l_hooks(font, old_hook))
    out.append("T5 " + s_end(font))                          # T5
    out += ["T7 " + x for x in comma_accents(font)]         # T7
    return out
