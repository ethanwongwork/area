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
import math, os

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
# 0.92 (H-A, F5 2): the cut leans 15 degrees off square, the references' (Crimson Pro's t 14 to 17; G1 A10): 34 made a
# 56 degree corner on a's exit and read as a beak
CUT_LEAN = 15.0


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
    done = set()
    for name in ("a", "a.ss03", "t"):
        if name not in font or name in done:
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


# ------------------------------------------------------------------------------------------------ T9: the cut end's strokes
# 0.92 (H-A, G1 A9 A10, CE1 to CE4): into the cut the stroke's outside never tightens (a's exit radius 130 > 55 into its
# cut: a beak) and t's foot is one sweep (its outside two curves with the least curvature at the bottom: a flat
# bottom); the inside's turn by the stem at least TURN_SHARE of the stem across (a's 20, t's 43 against the
# references' 0.85 to 0.97 of their stem). Handle lengths only (nodes and tangents stay, so the cut stays T4's):
#   a's exit (bottom node -> the cut's outer corner): one curvature at the bottom with the bowl's curve before it, the
#     curvature never rising toward the cut;
#   t's foot (the stem's straight end -> bottom -> the cut's outer corner): one curvature at the bottom, the bottom the
#     tightest place at FOOT_R stems across its radius (the references' 1.75 to 1.95; G1 CE3), falling toward the stem
#     and toward the cut;
#   the inside's turn node (level, by the stem): both handles for radius TURN_SHARE x stem on each side.
TURN_SHARE = 0.85
FOOT_R = 1.70
EXIT_TURN = 0.2              # radians (11.5 deg)


def _cub_k(c, t):
    return float(K.curvature(("C", c), t))


def _seg_from(P, i0, i1):
    return tuple(tuple(P[(i0 + k) % len(P)][:2]) for k in range((i1 - i0) % len(P) + 1))


def _set_len(P, node, handle, L_):
    d = (P[handle][0] - P[node][0], P[handle][1] - P[node][1])
    n_ = math.hypot(*d)
    P[handle][0], P[handle][1] = P[node][0] + d[0] / n_ * L_, P[node][1] + d[1] / n_ * L_


def turn_radius(P, iT, R, ok=None):
    """The level turn node iT: each handle's length for radius R on its side (k = 2/3 h_far / h^2), inside its
    triangle; where ok(P) says the longer handle makes a new fault, the longest that does not (halving back towards
    the drawn length). -> note"""
    n = len(P)
    out = []
    for side in (-1, +1):
        h = (iT + side) % n
        far = (iT + 2 * side) % n
        end = (iT + 3 * side) % n
        if P[h][2] is not None or P[far][2] is not None:
            continue
        d_far = abs(P[far][1] - P[iT][1])
        L_ = math.sqrt((2 / 3) * d_far * R)
        room = abs(P[end][0] - P[iT][0]) * 0.95
        L0 = math.dist(P[h][:2], P[iT][:2])
        L_ = min(max(L_, L0), room)
        keep = list(P[h])
        for _ in range(6):
            _set_len(P, iT, h, L_)
            if ok is None or ok(P):
                break
            L_ = L0 + (L_ - L0) / 2
        else:
            P[h][:] = keep
            L_ = L0
        out.append(f"{L0:.0f} > {L_:.0f}")
    return ", ".join(out)


def _solve_lengths(P, segs, resid_fn, x0, lo, hi):
    from scipy.optimize import least_squares
    r = least_squares(resid_fn, x0, bounds=(lo, hi), diff_step=1e-3, max_nfev=400)
    return r.x


def exit_shape(P, iB, iO, stem):
    """a's exit: the cubic iB -> iO, its two handle lengths and the tangent's turn at the cut's outer corner (within
    EXIT_TURN: the drawn tangent turned the cut's way made the curvature rise into the cut, 138 > 95, whatever the
    lengths), for a curvature that never rises toward the cut."""
    n = len(P)
    h1, h2 = (iB + 1) % n, (iB + 2) % n
    u1 = np.subtract(P[h1][:2], P[iB][:2]); u1 = u1 / np.hypot(*u1)
    A, D = np.array(P[iB][:2], float), np.array(P[iO][:2], float)
    a0 = math.atan2(P[h2][1] - P[iO][1], P[h2][0] - P[iO][0])
    k_prev = max(abs(_cub_k(_seg_from(P, (iB - 3) % n, iB), 1.0)), 1e-9)
    span = float(np.hypot(*(D - A)))

    def cub(v):
        u2 = np.array([math.cos(a0 + v[2]), math.sin(a0 + v[2])])
        return (tuple(A), tuple(A + v[0] * span * u1), tuple(D + v[1] * span * u2), tuple(D))

    def resid(v):
        c = cub(v)
        ks = np.array([abs(_cub_k(c, t)) for t in np.linspace(0, 1, 25)])
        rise = np.clip(np.diff(ks), 0, None) / max(ks[0], 1e-9)
        jump = abs(math.log(max(ks[0], 1e-9) / k_prev))                 # the bowl's curve before it: one curvature
        return np.r_[10 * max(0.0, jump - math.log(1.15)), 20 * rise, 2 * v[2]]
    x0 = np.array([math.dist(P[h1][:2], A) / span, math.dist(P[h2][:2], D) / span, 0.0])
    v = _solve_lengths(P, None, resid, x0, [0.1, 0.1, -EXIT_TURN], [0.9, 0.9, EXIT_TURN])
    c = cub(v)
    P[h1][0], P[h1][1] = c[1]
    P[h2][0], P[h2][1] = c[2]
    ks = [abs(_cub_k(c, t)) for t in (0, 0.5, 1)]
    return f"exit radius {' > '.join(f'{1 / k:.0f}' for k in ks)}, its end tangent turned {math.degrees(v[2]):+.1f} deg"


def foot_shape(P, i1, iBt, iO, stem):
    """t's foot: the cubics i1 -> iBt -> iO, four handle lengths."""
    n = len(P)
    hs = [(i1 + 1) % n, (iBt - 1) % n, (iBt + 1) % n, (iO - 1) % n]
    nodes = [i1, iBt, iBt, iO]
    us = [np.subtract(P[h][:2], P[q][:2]) for h, q in zip(hs, nodes)]
    Ls = [float(np.hypot(*u)) for u in us]
    us = [u / L_ for u, L_ in zip(us, Ls)]
    R = FOOT_R * stem

    def cubs(v):
        p = [np.array(P[q][:2], float) + v[k] * us[k] for k, q in enumerate(nodes)]
        a = (tuple(P[i1][:2]), tuple(p[0]), tuple(p[1]), tuple(P[iBt][:2]))
        b = (tuple(P[iBt][:2]), tuple(p[2]), tuple(p[3]), tuple(P[iO][:2]))
        return a, b

    def resid(v):
        a, b = cubs(v)
        ka = np.array([abs(_cub_k(a, t)) for t in np.linspace(0, 1, 25)])
        kb = np.array([abs(_cub_k(b, t)) for t in np.linspace(0, 1, 25)])
        out = [10 * math.log(ka[-1] / kb[0]), 5 * math.log(ka[-1] * R)]
        out += list(20 * np.clip(-np.diff(ka), 0, None) / ka[-1])       # rising into the bottom
        out += list(20 * np.clip(np.diff(kb), 0, None) / kb[0])         # falling from it into the cut
        return np.array(out)
    lo = [0.15 * L_ for L_ in Ls]
    hi = [min(2.5 * L_, 0.95 * math.dist(P[q][:2], P[o][:2])) for L_, q, o in zip(Ls, nodes, [iBt, i1, iO, iBt])]
    x0 = [min(max(L_, l_ + 1e-3), h_ - 1e-3) for L_, l_, h_ in zip(Ls, lo, hi)]
    v = _solve_lengths(P, None, resid, x0, lo, hi)
    a, b = cubs(v)
    for h, q in zip(hs, [a[1], a[2], b[1], b[2]]):
        P[h][0], P[h][1] = q
    return (f"foot radius {1 / abs(_cub_k(a, 0.5)):.0f} > {1 / abs(_cub_k(a, 1)):.0f} (bottom) > "
            f"{1 / abs(_cub_k(b, 0.5)):.0f} > {1 / abs(_cub_k(b, 1)):.0f}")


def cut_strokes(font, stem=78, carry=True, turn=True, names=("a", "a.ss03", "t")):
    """T9 on the Regular (after T4's cut): a, a.ss03, t. Each change carried to the glyphs holding the old points.
    H-A3: run again in each master on its own strokes (cut_strokes_master, carry False)."""
    out = []
    done = set()
    for name in names:
        if name not in font or name in done:
            continue
        g = font[name]
        old = _pts(g)
        cs = _pts(g)
        P = cs[0]
        n = len(P)
        on = [i for i in range(n) if P[i][2]]
        f0 = fault_keys(faults(name, P))
        if name.startswith("a"):
            xr = max(q[0] for q in P if q[2] == "line" and q[1] > 200)
            iB = min((i for i in on if P[i][0] > xr - 100 and P[i][1] < 20), key=lambda i: P[i][1])
            iO = (iB + 3) % n
            iI = (iO + 1) % n
            iT = (iI + 3) % n
            if P[iI][2] != "line" or P[(iT - 1) % n][2] is not None or abs(P[(iT + 1) % n][1] - P[iT][1]) > 0.5:
                out.append(f"{name}: exit not found, left")
                continue
            note = exit_shape(P, iB, iO, stem)
        else:
            iBt = min((i for i in on if P[i][3] and P[i][1] < 50), key=lambda i: P[i][1])   # the bottom
            iO = (iBt + 3) % n                                                               # the cut's outer corner
            i1 = (iBt - 3) % n
            iT = min((i for i in on if P[i][1] < 120 and 0 < (i - iO) % n < 14 and P[(i - 1) % n][2] is None
                      and P[(i + 1) % n][2] is None and abs(P[(i + 1) % n][1] - P[i][1]) < 0.5), key=lambda i: P[i][1])
            note = foot_shape(P, i1, iBt, iO, stem)

        def ok(Q):
            R_ = [list(q) for q in Q]
            _round(R_)
            return not (fault_keys(faults(name, R_)) - f0)
        if not ok(P):                                   # the shape makes a new fault: the drawn handles kept
            P[:] = [list(q) for q in old[0]]
            note += " (a new fault: kept as drawn)"
        tn = turn_radius(P, iT, TURN_SHARE * stem, ok) if turn else "held (a master)"
        _round(P)
        f1 = fault_keys(faults(name, P))
        AR.put(g, cs)
        carried = AR.carry(font, name, old, _pts(g)) if carry else []
        done.update(carried)
        out.append(f"{name}: {note}; inside turn handles {tn}; new faults {sorted(f1 - f0)}; carried to {carried}")
    return out


T9_MASTER = ("a.ss03", "t")   # the glyphs T9 shapes again in each master (H-A3 t7 to t10): on a it thinned the exit from 733 up; without it a.ss03 took a new turn at 681


def cut_strokes_master(font, stem, layer=None, layer_stem=None):
    """H-A3: T9 in a master (bold.bold_font, before the curvature evening): the Regular's T9 shaped a's, a.ss03's and
    t's exit handles for the Regular's strokes only, and the engine's Bold a.ss03 came out of its exit at 5.08x (the
    evening then traded it for an inflection, the straightening back for 3.97x). The same rule on the master's own
    strokes, in the mid layer at its stem too; no carrying (the holders keep the engine's). -> notes"""
    nm = tuple(os.environ.get("AREA_T9M", " ".join(T9_MASTER)).split())
    out = ["%s" % x for x in cut_strokes(font, stem, carry=False, turn=False, names=nm)]
    if layer is not None and layer_stem is not None:
        out += ["(mid) %s" % x for x in cut_strokes(layer, layer_stem, carry=False, turn=False, names=nm)]
    return out


# ------------------------------------------------------------------------------------------------ T8: one ball terminal
# 0.92 (H-A, build/r092/PLAN.md; G1's findings A1 to A8): every ball terminal (c's top, a's top, f's hook, r's arm, j's
# and y's tails, J's hook, and the glyphs holding their points) is one construction, run in every master on that
# master's own strokes. Replaces T1's terminal balls for r and J and bypasses, by running after them, the masters'
# older ball rules on these parts (bold.BALL's scaling, loops.master_ball / round_tail / even_nodes, white.keep_taper
# at the ends, normalize.round_ends' half circles): their outline is read only for the stroke either side.
# A terminal is five nodes in a frame where the ball's far end is down and its outer side right (c's top terminal as
# drawn; a's top turned over, j y J turned half round): (1) the counter's extreme, (2) the flank's inflection, (3) the
# far end, (4) the outer side, (5) the outer extreme; four cubics.
#   The ball (2) (3) (4) is one drawing in units of the ball (BT_*): an egg, its far end's radius 0.36 of the ball
#   (0.72 of its half: Crimson Pro 0.71 to 0.91, Crimson Text 0.59 to 0.90 of theirs, G1 balls.tsv), its far end
#   BT_E past the inscribed circle (along / across 1.2), the flank's inflection leaning BT_PHI with the stroke,
#   handles BT_L3B / BT_L4A of the ball on the cap's quarter, the flank's solved for one curvature at (3) with zero
#   at (2) (build/r092/HA/tools/tmpl.py). Scaled by the master's ball (BT_TS: the template's circle over the ball it
#   reads with the outer quarter beside it).
#   The neck's two curves ((1) -> (2), (4) -> (5)): every handle solved for one curvature at (1), (2) (zero both
#   sides), (4) and (5); free are the ball's height, (1)'s or (5)'s place along its level tangent and the handles
#   beside (1) and (5) in the strokes beyond, solved (least squares) for the neck NECK_SHARE of the master's hairline
#   (G1: the references' median, 0.82), the growth from neck to ball GROWTH (Libertinus' single rate), the ball read
#   as B, a thickness that only falls into the neck and only grows out of it, and the curvature ratio at (0) and (6)
#   no worse than BT_RATIO or than drawn.
from scipy.optimize import fsolve

NECK_SHARE = 0.82
BT_FLIP = 0.025         # (2)'s flip: the far handles off its tangent by this share of the ball
BT_HMIN = 0.20          # (2)'s handles at least this share of the ball (j's 3.6 units rounded 11 deg off its line)
GROWTH = 0.39
BT_PHI = math.radians(26.0)
BT_E = 0.08
BT_T2 = (-0.6039, 0.0002)
BT_T3 = (0.0, -(0.5 + BT_E))
BT_L3B = 0.2339
BT_L4A = 0.352
BT_A4 = 0.0
BT_TS = 0.948
# the ball across, per master stem: 81 at the Regular (TAIL_BALL), x bold.BALL 1.40 at the Bold (113.4), x 0.92 at the
# Light (74.5: Crimson Pro keeps its ball at 300, 80 against 77 at 400; G1 BT1); between, linear in the stem
BALL_AT = ((55, 74.5), (78, 81.0), (140, 113.4))
BALL_LIB = "com.areaserif.ballTerminal"
# per kind: (index of (1) in the base's contour 0 as the engine draws it, step to (5), matrix global -> local,
#   options: slide (1) along its tangent ("s1"), slide (5) up to 0.25 ball ("s5"), the ball's reach free up to 0.25
#   ball ("x"), ball share (r: R_SHARE), neck rule (None: r's neck is its branch, parts.py))
BALL_KINDS = {
    "c": (12, +1, ((1, 0), (0, 1)), "s5", 1.0, True),
    "f": (28, +1, ((1, 0), (0, 1)), "s5", 1.0, True),
    "a": (26, -1, ((-1, 0), (0, 1)), "s5", 1.0, True),
    "r": (3, +1, ((1, 0), (0, 1)), "", R_SHARE, False),
    "j": (19, +1, ((-1, 0), (0, -1)), "s1", 1.0, True),
    "y": (55, +1, ((-1, 0), (0, -1)), "s1", 1.0, True),
    "J": (29, +1, ((-1, 0), (0, -1)), "s1 x", 1.0, True),
}
CARRY_TOL = 1.5        # a glyph holding a base's span within this (after a move) takes the base's new span
J_BEFORE = "com.areaserif.jBeforeHook"   # j's contours before T8 (the masters' g.ss02 keeps its 0.80 tail from them)


def j_reach(stem):
    pts = J_REACH
    if stem <= pts[0][0]:
        (s0, b0), (s1, b1) = pts[0], pts[1]
    elif stem >= pts[-1][0]:
        (s0, b0), (s1, b1) = pts[-2], pts[-1]
    else:
        (s0, b0), (s1, b1) = next((a, b) for a, b in zip(pts, pts[1:]) if a[0] <= stem <= b[0])
    return b0 + (b1 - b0) * (stem - s0) / (s1 - s0)


def ball_at(stem):
    pts = BALL_AT
    if stem <= pts[0][0]:
        (s0, b0), (s1, b1) = pts[0], pts[1]
    elif stem >= pts[-1][0]:
        (s0, b0), (s1, b1) = pts[-2], pts[-1]
    else:
        (s0, b0), (s1, b1) = next((a, b) for a, b in zip(pts, pts[1:]) if a[0] <= stem <= b[0])
    return b0 + (b1 - b0) * (stem - s0) / (s1 - s0)


def hairline_of(glyph):
    """A round letter's top hairline: the ink across at its outer top extreme's x (o, O)."""
    P = _pts(glyph)
    outer = max(P, key=lambda C: max(q[1] for q in C))
    top = max((q for q in outer if q[2]), key=lambda q: q[1])
    x = top[0] + 0.37                                 # off the nodes
    ys = []
    for C in P:
        poly = _flat(C)
        for a, b in zip(poly, poly[1:] + poly[:1]):
            if (a[0] - x) * (b[0] - x) < 0:
                ys.append(a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]))
    ys.sort()
    return ys[-1] - ys[-2]


def _span_ok(P, i1, step):
    n = len(P)
    if n < 25:
        return False
    for k in range(-3, 16):
        on = k % 3 == 0
        if (P[(i1 + step * k) % n][2] is not None) != on:
            return False
    return True


def ball_terminal(P, i1, step, M, kind, B, H, stem, fix6=False, far6=False):
    """P (a contour's points, lists) with the terminal at (1) = i1 rebuilt for ball B and hairline H in place.
    -> (note, measures)"""
    _i, _s, _M, opt, share, necked = BALL_KINDS[kind]
    idx, L, lines = ball_local(P, i1, step, M)
    Bk = B * share
    N = NECK_SHARE * H if necked else None
    x4 = L[15][0]
    res = ball_solve(L, Bk, N=N, x4=x4, S=stem, lines=lines, slide="s1" in opt, slide5=0.25 if "s5" in opt else 0.0,
                     xfree=0.25 if "x" in opt else 0.0, fix6=fix6, far6=far6)
    G = ball_global(res["L"], M)
    for k in range(2, 18 if far6 else 17):   # L[5] .. L[19] (r: L[20]): the handle before (1) to the handle after (5)
        i = idx[k]
        P[i][0], P[i][1] = round(float(G[k + 3][0])), round(float(G[k + 3][1]))
    # (2)'s two handles on one line in whole units: the shorter takes the whole-unit place, within one unit of its
    # own, nearest that line (rounding alone left j's 12-unit handles 4 degrees apart)
    h_a, n2, h_b = idx[5], idx[6], idx[7]
    if math.dist(P[h_a][:2], P[n2][:2]) > math.dist(P[h_b][:2], P[n2][:2]):
        h_a, h_b = h_b, h_a
    far = np.subtract(P[n2][:2], P[h_b][:2]); far = far / np.hypot(*far)
    x0, y0 = P[h_a][0], P[h_a][1]
    best = min(((x0 + dx, y0 + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)),
               key=lambda q: abs(far[0] * (q[1] - P[n2][1]) - far[1] * (q[0] - P[n2][0])) / max(math.dist(q, P[n2][:2]), 1e-9))
    P[h_a][0], P[h_a][1] = best
    m = res["m"]
    return (f"ball {m['Bm']:.1f}/{Bk:.1f}, neck {m['N']:.1f}/{(N or 0):.1f}, growth {(Bk - m['N']) / max(m['arc'], 1):.2f}, "
            f"cost {res['cost']:.2f}"), m


def _span_pts(P, i1, step):
    """(0) .. (6): 19 points from the node before (1) to the node after (5)."""
    n = len(P)
    return [P[(i1 + step * k) % n] for k in range(-3, 16)]


def _find_span(Q, span, types, tol=CARRY_TOL):
    """(start, step, dx, dy) where contour Q holds `span` (points (1)'s handle .. (5)'s handle) moved, within tol."""
    m = len(Q)
    L_ = len(span)
    if m < L_:
        return None
    A = np.array(span, float)
    for s in range(m):
        for st in (1, -1):
            ix = [(s + st * k) % m for k in range(L_)]
            if [Q[i][2] is None for i in ix] != types:
                continue
            R = np.array([Q[i][:2] for i in ix], float)
            d = R - A
            off = d.mean(0)
            if np.abs(d - off).max() <= tol:
                return s, st, off
    return None


def ball_terminals(font):
    """T8 on the Regular (H-A2): the records first (each base kind, and every glyph holding its (1) .. (5) within
    CARRY_TOL before anything moves: ligatures, jdotless, ŋ, the struck letters), then f's hook solved once and every
    record rebuilt on its own contour (Terminals.apply); each holder records (contour, (1), step, kind) in its lib for
    the masters (ball_terminals_master). j's drawing before is kept in its lib (J_BEFORE) for the masters' g.ss02."""
    out = []
    recs = {}
    for kind, (i1, step, M, opt, share, necked) in BALL_KINDS.items():
        if kind not in font:
            continue
        P = _pts(font[kind])[0]
        if not _span_ok(P, i1, step):
            out.append(f"{kind}: not the terminal's points, left")
            continue
        recs.setdefault(kind, []).append([0, i1, step, kind])
        span_old = [q[:2] for q in _span_pts(P, i1, step)][3:16]
        types = [q[2] is None for q in _span_pts(P, i1, step)][3:16]
        for h in font:
            if h.name == kind or not h.contours or h.name in BALL_KINDS:
                continue
            for ci, Q in enumerate(_pts(h)):
                f_ = _find_span(Q, span_old, types)
                if f_ is not None and _span_ok(Q, f_[0], f_[1]):
                    recs.setdefault(h.name, []).append([ci, f_[0], f_[1], kind])
    if "j" in font:
        font["j"].lib[J_BEFORE] = [[[q[0], q[1], q[2] or "", bool(q[3])] for q in C] for C in _pts(font["j"])]
    T = Terminals(font, 78)
    out.append(T.note())
    for name in [k for k in BALL_KINDS if k in recs] + sorted(k for k in recs if k not in BALL_KINDS):
        g = font[name]
        cs = _pts(g)
        notes = []
        sides = _sides(g) if any(r_[3] == "J" for r_ in recs[name]) else None
        for ci, i1, step, kind in recs[name]:
            notes.append(f"{kind} {T.apply(cs[ci], i1, step, kind, rest=_rest_poly(cs[ci], i1, step))}")
        AR.put(g, cs)
        g.lib[BALL_LIB] = recs[name]
        if sides is not None:
            notes.append(keep_whites(font, name, sides))
        out.append(f"{name}: {'; '.join(notes)}")
    return out


def _sides(g):
    """(left, right) whites of a glyph's contours: the ink's least x, the advance less its greatest."""
    from fontTools.pens.boundsPen import BoundsPen
    pen = BoundsPen(None)
    for c in g.contours:
        c.draw(pen)
    return pen.bounds[0], g.width - pen.bounds[2]


def keep_whites(layer, name, sides):
    """H-A3 (F11): a glyph T8 gave J's widened hook keeps the whites it had before T8 (0.91's in the Regular; in a
    master the engine's from the Regular's): its outline and anchors move by the left white's change, its advance
    takes the right's; the composites holding it follow (accents set on it move with it; every holder's advance
    takes the change). -> note"""
    g = layer[name]
    l0, r0 = sides
    l1, r1 = _sides(g)
    dx = round(l0 - l1)
    dw = dx + round(r0 - r1)
    if not dx and not dw:
        return "whites kept"
    for c in g.contours:
        for q in c.points:
            q.x += dx
    for a in g.anchors:
        a.x += dx
    g.width += dw
    held = []
    for h in layer:
        comps = [c for c in h.components]
        if not any(c.baseGlyph == name for c in comps):
            continue
        if comps[0].baseGlyph == name:
            for c in comps[1:]:
                from fontTools.misc.transform import Transform
                t = tuple(c.transformation)
                c.transformation = Transform(t[0], t[1], t[2], t[3], t[4] + dx, t[5])
        h.width += dw
        held.append(h.name)
    return f"whites kept: outline {dx:+d}, advance {dw:+d}, holders {held}"


def record_holder(font, name, kind):
    """H-A3: a glyph given a base's T8 span after T8 (T2's ɲ takes j's tail) recorded as its holder, so each master
    rebuilds that span on its own stem as it does the base's (the Light's ɲ, read by the engine from the Regular's,
    gained a turn at 305.6 against the Light's j). -> note"""
    if name not in font or kind not in font or not font[kind].lib.get(BALL_LIB):
        return f"{name}: not recorded"
    P = _pts(font[kind])[0]
    i1, step = g_rec(font[kind])
    span = [q[:2] for q in _span_pts(P, i1, step)][3:16]
    types = [q[2] is None for q in _span_pts(P, i1, step)][3:16]
    for ci, Q in enumerate(_pts(font[name])):
        f_ = _find_span(Q, span, types)
        if f_ is not None and _span_ok(Q, f_[0], f_[1]):
            font[name].lib[BALL_LIB] = [[ci, f_[0], f_[1], kind]]
            return f"{name}: holds {kind}'s span (contour {ci}, (1) = {f_[0]}), rebuilt in the masters"
    return f"{name}: {kind}'s span not found, not recorded"


def g_rec(g):
    """(1)'s index and step of a base glyph's own terminal (its lib record)."""
    r = g.lib[BALL_LIB][0]
    return r[1], r[2]


def ball_terminals_master(reg, font, stem, layer=None, layer_stem=None):
    """T8 in a master (bold.bold_font, before the @): f's hook solved on this master's f, and every glyph whose
    Regular lib records a terminal rebuilt on this master's own outline (Terminals.apply); the mid layer the same at
    its stem where it holds f. -> notes"""
    out = []
    todo = [(font.layers.defaultLayer, stem)]
    if layer is not None and layer_stem is not None:
        todo.append((layer, layer_stem))
    ov = reg.layers["overlap"] if "overlap" in reg.layers else None
    for lay, st_ in todo:
        need = ("f", "o", "l", "H")
        if any(n_ not in lay for n_ in need):
            if lay is not font.layers.defaultLayer:
                continue
        T = Terminals(lay, st_)
        out.append(f"{'' if lay is font.layers.defaultLayer else '(mid) '}{T.note()}")
        for g in [reg[k] for k in BALL_KINDS if k in reg] + [g_ for g_ in reg if g_.name not in BALL_KINDS]:
            recs = g.lib.get(BALL_LIB)
            if not recs or g.name not in lay:
                continue
            mg = lay[g.name]
            cs = _pts(mg)
            ref = [len(c_.points) for c_ in g.contours]
            if ov is not None and g.name in ov \
                    and ov[g.name].lib.get("area.overlap", {}).get("letter") in BALL_KINDS:
                # a struck letter (cbar, jstroke ...) is built in the masters from its overlap layer (the letter's
                # contours and the stroke's apart): its terminal found there as the letter's
                kind_ = ov[g.name].lib["area.overlap"]["letter"]
                L_ = reg[kind_]
                sp_ = [q[:2] for q in _span_pts(_pts(L_)[0], *g_rec(L_))][3:16] if L_.lib.get(BALL_LIB) else None
                ty_ = [q[2] is None for q in _span_pts(_pts(L_)[0], *g_rec(L_))][3:16] if sp_ else None
                recs = []
                ref = [len(c_.points) for c_ in ov[g.name].contours]
                for ci_, Q_ in enumerate(_pts(ov[g.name])):
                    f_ = _find_span(Q_, sp_, ty_) if sp_ else None
                    if f_ is not None:
                        recs.append([ci_, f_[0], f_[1], kind_])
            changed = False
            sides = _sides(mg) if any(r_[3] == "J" for r_ in recs) else None
            for ci, i1, step, kind in recs:
                if ci >= len(cs) or len(cs[ci]) != ref[ci] or not _span_ok(cs[ci], i1, step):
                    out.append(f"{g.name}: the master's points are not the Regular's, left")
                    continue
                note = T.apply(cs[ci], i1, step, kind, rest=_rest_poly(cs[ci], i1, step))
                changed = True
                out.append(f"{g.name}{'' if lay is font.layers.defaultLayer else ' (mid)'} {kind}: {note}")
            if changed:
                AR.put(mg, cs)
                if sides is not None:
                    out.append(f"{g.name}{'' if lay is font.layers.defaultLayer else ' (mid)'}: {keep_whites(lay, g.name, sides)}")
    return out


def _bz(P, t):
    t = np.asarray(t, float)[:, None]
    P = np.asarray(P, float)
    return (1 - t) ** 3 * P[0] + 3 * (1 - t) ** 2 * t * P[1] + 3 * (1 - t) * t * t * P[2] + t ** 3 * P[3]


def _kv(P, t):
    P = np.asarray(P, float)
    t = np.asarray(t, float)[:, None]
    d1 = 3 * (1 - t) ** 2 * (P[1] - P[0]) + 6 * (1 - t) * t * (P[2] - P[1]) + 3 * t * t * (P[3] - P[2])
    d2 = 6 * (1 - t) * (P[2] - 2 * P[1] + P[0]) + 6 * t * (P[3] - 2 * P[2] + P[1])
    return (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.hypot(d1[:, 0], d1[:, 1]) ** 3


def _k_end(P, start):
    return float(_kv(P, [0.0 if start else 1.0])[0])


BT_NW = 4.0
BW = 10.0
BT_YW = 0.25
BT_RATIO = 1.18     # a smooth node's curvature ratio allowed in the construction (the rule's 1.20, rounding's room)
R_BALL_TOL = 0.01        # H-A3: r's held solve kept while its ball reads within this share of B x R_SHARE
QUARTER_RMAX = 2000.0   # H-A3: a quarter's end read no flatter than this radius (a straight's zero curvature)
BT_OFF = 6          # local list: [seg before (0)] [(0) -> (1)] [the span (1) .. (5)] [(5) -> (6)] [seg after (6)]


def ball_local(P, i1, step, M):
    """The span with two segments either side, in the local frame, in (1) -> (5) order: 25 points, (1) = L[6],
    (5) = L[18]; (0) -> (1) and (5) -> (6) are cubics in every glyph here; the segment beyond (0) or (6) may be a
    line, read as a cubic with its handles at its thirds. -> (indices of L[3..21] in P, L, beyond-is-line flags)"""
    n = len(P)
    idx = [(i1 + step * k) % n for k in range(-3, 16)]          # (0) .. (6)
    m = np.array(M, float)
    mid = np.array([P[i][:2] for i in idx], float)

    def beyond(i_node, d):
        j1 = (i_node + d) % n
        if P[j1][2] is None:                                     # a cubic: two handles then a node
            q = [P[(i_node + d * k) % n][:2] for k in (1, 2, 3)]
            return np.array(q, float), False
        far = np.array(P[j1][:2], float)
        near = np.array(P[i_node][:2], float)
        return np.array([near + (far - near) * 1 / 3, near + (far - near) * 2 / 3, far]), True
    i0, i6 = idx[0], idx[-1]
    b0, line0 = beyond(i0, -step)
    b6, line6 = beyond(i6, step)
    pts = np.vstack([b0[::-1], mid, b6]) @ m.T
    return idx, pts, (line0, line6)
def ball_global(pts, M):
    m = np.array(M, float)
    return pts @ np.linalg.inv(m).T


def _ball_quarter(p4, p5, k4, k5):
    """(4) -> (5): upright tangent at (4), level at (5), one curvature at both ends: handle lengths (a, b)."""
    W, H = abs(p4[0] - p5[0]), abs(p5[1] - p4[1])
    # H-A3: a stroke beyond (4) or (5) drawn straight at its node (the Bold r's arm top: its handles level with (5))
    # reads zero curvature there, which no quarter meets and whose ratio is infinite (T8's solve found no start): read
    # as the flattest a quarter holds, radius QUARTER_RMAX
    k4 = k4 if abs(k4) >= 1 / QUARTER_RMAX else math.copysign(1 / QUARTER_RMAX, k4 or 1.0)
    k5 = k5 if abs(k5) >= 1 / QUARTER_RMAX else math.copysign(1 / QUARTER_RMAX, k5 or 1.0)

    def eqs(v):
        a, b = v
        return [(2 / 3) * (W - b) / a ** 2 - abs(k4), (2 / 3) * (H - a) / b ** 2 - abs(k5)]
    best = None
    for a0, b0 in ((0.55 * H, 0.55 * W), (0.3 * H, 0.75 * W), (0.75 * H, 0.3 * W)):
        sol, info, ier, msg = fsolve(eqs, [a0, b0], full_output=True)
        err = float(np.abs(eqs(sol)).sum())
        if 0.2 * H <= sol[0] <= 0.85 * H and 0.2 * W <= sol[1] <= 0.85 * W and (best is None or err < best[0]):
            best = (err, sol)
    if best is not None and best[0] < 1e-6:
        return best[1][0], best[1][1], True
    # no handles give both curvatures (r's outer side rises to its arm's top, past the ball's height): the handles
    # whose two end curvatures miss theirs least, in ratio, inside the quarter (never a handle on its node: a cusp)
    from scipy.optimize import least_squares

    def miss(v):
        a, b = v
        return [math.log(max((2 / 3) * (W - b) / a ** 2, 1e-9) / abs(k4)),
                math.log(max((2 / 3) * (H - a) / b ** 2, 1e-9) / abs(k5))]
    r = least_squares(miss, [0.5 * H, 0.5 * W], bounds=([0.2 * H, 0.2 * W], [0.85 * H, 0.85 * W]))
    return r.x[0], r.x[1], False


def ball_build(L, B, O, f0, f6, dx1=0.0, dx5=0.0, ts=1.0, g6=1.0):
    """The span for ball centre O (the ball and its flank node (2) the template's, scaled by B), (1) moved dx1 along
    its level tangent (hanging tails), the handles beside (1) and (5) in the segments beyond scaled by f0, f6; every
    other handle solved for one curvature at (1), (2) (an inflection), (3), (4) and (5). -> dict ("L": 25 points)"""
    L = np.array(L, float).copy()
    L[5:8] += [dx1, 0]                                 # (1) and both its handles
    L[17:20] += [dx5, 0]                               # (5) and both its handles
    p1, p5 = L[6], L[18]
    L[5] = p1 + f0 * (L[5] - p1)
    L[19] = p5 + f6 * (L[19] - p5)
    L[20] = L[21] + g6 * (L[20] - L[21])              # H-A3 (r): the handle beside (6) along its own tangent
    k1 = _k_end(L[3:7], start=False)
    k5 = _k_end(L[18:22], start=True)
    phi = BT_PHI
    u = np.array([math.sin(phi), -math.cos(phi)])
    Bt = B * BT_TS * ts
    p2 = O + Bt * np.array(BT_T2)
    p3 = O + Bt * np.array(BT_T3)
    p4 = O + Bt * np.array([0.5, BT_A4])
    Bq = [p3, p3 + [Bt * BT_L3B, 0], p4 - [0, Bt * BT_L4A], p4]
    k3 = _k_end(Bq, start=True)
    k4 = _k_end(Bq, start=False)
    t = (p2[1] - p3[1]) / math.cos(phi)
    c32 = p2 + t * u                                  # k(2) = 0: (3)'s handle on (2)'s tangent
    L3a = p3[0] - c32[0]
    P1y = p3[1] + 1.5 * k3 * L3a * L3a                # (2)'s handle for one curvature at (3)
    L2_ = (p2[1] - P1y) / math.cos(phi)
    A = [p2, p2 + L2_ * u, c32, p3]
    s = (p1[1] - p2[1]) / math.cos(phi)
    c11 = p2 - s * u                                  # k(2) = 0: (1)'s handle on (2)'s tangent
    h1 = c11[0] - p1[0]
    Lh = s + 1.5 * k1 * h1 * h1 / math.cos(phi)       # (2)'s back handle for one curvature at (1)
    # (2) a flip, not a flat: each side's curvature a small share of its own sign (the handle beyond (2) off its
    # tangent, along its own node's level tangent, by BT_FLIP of the ball), so the inflection sits on the node however the points round (k = 0 on both
    # sides rounded to either sign: a 33x jump and a flat run through the node in j's tail)
    nrm = np.array([1.0, 0.0])                       # along (1)'s and (3)'s own level tangents
    d = BT_FLIP * B
    sA = 1.0 if (k3 >= 0) == (_k_end([p2, p2 + L2_ * u, c32 + d * nrm, p3], start=True) >= 0) else -1.0
    A = [p2, p2 + L2_ * u, c32 + sA * d * nrm, p3]
    sC = 1.0 if (k1 >= 0) == (_k_end([p1, c11 + d * nrm, p2 - Lh * u, p2], start=False) >= 0) else -1.0
    C1 = [p1, c11 + sC * d * nrm, p2 - Lh * u, p2]
    a, b, ok = _ball_quarter(p4, p5, k4, k5)
    C4 = [p4, p4 + [0, a], p5 + [b, 0], p5]
    segs = [np.array(C1), np.array(A), np.array(Bq), np.array(C4)]
    pts = [segs[0][0]] + [q for S in segs for q in S[1:]]
    L[6:19] = np.array(pts)
    return dict(O=O, segs=segs, h1=h1, s=s, Lh=Lh, L2=L2_, L3a=L3a, a=a, b=b, ok=ok, L=L, p=(O[0], O[1], f0, f6, dx1, dx5, ts))


def ball_node_ratios(L):
    """Curvature either side of each on-curve node from (0) to (6) (local list): [(index, k_in, k_out)]."""
    out = []
    for i in range(3, 22, 3):
        out.append((i, _k_end(L[i - 3:i + 1], start=False), _k_end(L[i:i + 4], start=True)))
    return out


def _ball_samples(S, n):
    T = np.linspace(0, 1, n, endpoint=False)
    S = np.asarray(S, float)
    t = T[:, None]
    d1 = 3 * (1 - t) ** 2 * (S[1] - S[0]) + 6 * (1 - t) * t * (S[2] - S[1]) + 3 * t * t * (S[3] - S[2])
    return _bz(S, T), d1 / (np.hypot(d1[:, 0], d1[:, 1])[:, None] + 1e-12)


def ball_profile(L, res, n=120):
    """Thickness along the tail read as the largest circle in the ink touching each inner-edge sample (the medial
    axis from the inside): samples of the segment before (1), (1) -> (2) and (2) -> (3); the blockers every sample of
    the six segments. -> (thickness, medial centres, inner points, segment index of each sample)"""
    C1, A, Bq, C4 = res["segs"]
    inner, tang, which = [], [], []
    for k, S in enumerate((L[3:7], C1, A)):
        p, t = _ball_samples(S, n)
        inner.append(p); tang.append(t); which += [k] * n
    inner, tang = np.vstack(inner), np.vstack(tang)
    nrm = np.stack([-tang[:, 1], tang[:, 0]], 1)               # the ink lies left of the inside's direction
    block = np.vstack([inner] + [_ball_samples(S, n)[0] for S in (Bq, C4, L[18:22])])
    dx = block[None, :, 0] - inner[:, None, 0]
    dy = block[None, :, 1] - inner[:, None, 1]
    dn = dx * nrm[:, None, 0] + dy * nrm[:, None, 1]
    d2 = dx * dx + dy * dy
    with np.errstate(divide="ignore", invalid="ignore"):
        r = np.where((dn > 1e-6) & (d2 > 0.25), d2 / (2 * dn), np.inf)
    r = r.min(1)
    mids = inner + nrm * r[:, None]
    return 2 * r, mids, inner, np.array(which)


def ball_measures(L, res, B):
    d, mids, inner, which = ball_profile(L, res)
    n = len(d) // 3
    # ball: the widest circle on the flank; neck: the least from (1) to it
    ib = int(np.argmax(np.where(which == 2, d, -1)))
    i1 = n
    i_n = i1 + int(np.argmin(d[i1:ib + 1]))
    run = d[i1:i_n + 1]                                         # from (1) to the neck: falling only
    climb = float(np.max(run - np.minimum.accumulate(run))) if len(run) > 1 else 0.0
    g = d[i_n:ib + 1]                                           # from the neck to the ball: growing only
    dip = float(np.max(np.maximum.accumulate(g) - g)) if len(g) > 1 else 0.0
    arc = float(np.sum(np.hypot(*np.diff(mids[i_n:ib + 1], axis=0).T)))
    return dict(N=float(d[i_n]), Bm=float(d[ib]), arc=arc, climb=climb, dip=dip, i_n=i_n, ib=ib, d=d, mids=mids,
                inner=inner, which=which, dmin=float(d[ib]) / 2)


def _root(L, n=40):
    """r's arm at its root: the least distance from its top (5) -> (6) to its underside (0) -> (1) (local points)."""
    a = _bz(L[18:22], np.linspace(0, 1, n))
    b = _bz(L[3:7], np.linspace(0, 1, n))
    return float(np.min(np.hypot(a[:, None, 0] - b[None, :, 0], a[:, None, 1] - b[None, :, 1])))


def ball_solve(L, B, N=None, xc=None, yc=None, growth=0.39, S=78.0, lines=(False, False), slide=False, slide5=0.0, xfree=0.0, x4=None,
               fix6=False, far6=False):
    """L: 25 local points (to_local). Solves the ball's height (unless yc is given), the handles beside (1) and (5)
    and (slide) (1)'s place along its tangent, for the neck N and the growth; the ball is the template's; every
    handle in the span from one curvature at each node. -> result dict (res["L"] the new points)"""
    from scipy.optimize import least_squares
    L = np.array(L, float)
    T = np.linspace(0, 1, 40)
    base = ball_node_ratios(L)
    O0y = yc if yc is not None else L[15][1]
    root0 = _root(L) if far6 else None

    def unpack(v):
        v = list(v)
        y_ = yc if yc is not None else v.pop(0)
        ts = v.pop(0)
        x_ = x4 - 0.5 * B * BT_TS * ts + (v.pop(0) if xfree else 0.0)    # the ball's outer side stays (its reach)
        f0, f6 = v.pop(0), v.pop(0)
        dx1 = v.pop(0) if slide else 0.0
        dx5 = v.pop(0) if slide5 else 0.0
        g6 = v.pop(0) if far6 else 1.0
        return np.array([x_, y_]), f0, f6, dx1, dx5, ts, g6

    def resid(v):
        O, f0, f6, dx1, dx5, ts, g6 = unpack(v)
        r = ball_build(L, B, O, f0, f6, dx1, dx5, ts, g6)
        Lr = r["L"]
        C1, A, Bq, C4 = r["segs"]
        out = []
        bad = 0.0
        for key, lo_ in (("h1", 2), ("L2", 2), ("L3a", 2), ("s", 4)):
            bad += max(0.0, lo_ - r[key])
        bad += max(0.0, 0.1 * r["s"] - r["Lh"]) + max(0.0, r["Lh"] - r["s"])
        bad += max(0.0, BT_HMIN * B - r["Lh"])                 # (2)'s back handle: never a stub
        out.append(5 * bad + (0 if r["ok"] else 5))
        for (i, ka, kb), (_i, ka0, kb0) in zip(ball_node_ratios(Lr), base):
            if i in (6, 12, 15, 18):                   # (1) (3) (4) (5): one curvature (the quarter may not reach it)
                q = math.log(max(abs(ka), abs(kb), 1e-9) / max(min(abs(ka), abs(kb)), 1e-9))
                out.append(40 * max(0.0, q - math.log(1.2)))
                continue
            if i not in (3, 21):
                continue
            if (i == 3 and lines[0]) or (i == 21 and lines[1]):  # a curve leaving a straight: no tighter there
                kc, kc0 = (kb, kb0) if i == 3 else (ka, ka0)
                out.append(20 * S * max(0.0, abs(kc) - abs(kc0) - 0.02 / S))
                continue
            q = math.log(max(abs(ka), abs(kb), 1e-9) / max(min(abs(ka), abs(kb)), 1e-9))
            q0 = math.log(max(abs(ka0), abs(kb0), 1e-9) / max(min(abs(ka0), abs(kb0)), 1e-9))
            out.append(40 * max(0.0, q - max(q0, math.log(BT_RATIO))))
        kC, kO = _kv(C1, T), _kv(C4, T)
        out.append(S * 3 * float(np.sqrt(np.sum(np.clip(kC, 0, None) ** 2))))      # one turn into the neck
        out.append(S * 3 * float(np.sqrt(np.sum(np.clip(-kO, 0, None) ** 2))))
        if far6:                                   # r: the arm's top (5) -> (6) turns one way (no rise past (5)),
            out.append(S * 3 * float(np.sqrt(np.sum(np.clip(-_kv(Lr[18:22], T), 0, None) ** 2))))
            out.append(BT_NW * max(0.0, root0 - _root(Lr)))     # and the arm's root no thinner than drawn
        m = ball_measures(Lr, r, B)
        out.append(BW * (m["Bm"] - B))                                          # the ball read as B
        out.append(m["climb"])
        out.append(m["dip"])
        out.append(BT_YW * (O[1] - O0y))                                           # the ball stays near its place
        out.append(2 * math.log(f0))                                    # the strokes beyond as drawn
        out.append(2 * math.log(f6))
        if far6:
            out.append(2 * math.log(g6))
        if N is not None:
            out.append(BT_NW * (m["N"] - N))
            out.append(((B - m["N"]) / max(m["arc"], 1) - growth) * 100)
        return np.array(out)

    lo, hi = [0.4, 0.4], [2.5, 2.5]
    if fix6:                     # r: the handles beside (1) and (5) as drawn (f0 grown to 2.3 put the arm's underside
        lo[0], hi[0] = 0.999, 1.001       # on the stem: the root 23 across against parts' 39)
        lo[1], hi[1] = 0.999, 1.001
    if slide:
        lo, hi = lo + [-0.6 * B], hi + [0.6 * B]
    if slide5:
        lo, hi = lo + [-slide5 * B], hi + [slide5 * B]
    if far6:
        lo, hi = lo + [0.3], hi + [2.0]
    if xfree:
        lo, hi = [-xfree * B] + lo, [xfree * B] + hi
    lo, hi = [0.92] + lo, [1.06] + hi
    O0y = yc if yc is not None else L[15][1]
    if yc is None:
        lo, hi = [O0y - 1.5 * B] + lo, [O0y + 1.5 * B] + hi
    best = None
    for dy in ((0.0,) if yc is not None else (-0.5, -0.2, 0.1, 0.4)):
        for f in (0.8, 1.0, 1.3):
            v0 = [1.0] + ([0.0] if xfree else []) + [1.0 if fix6 else f, 1.0 if fix6 else f] + ([0.0] if slide else []) + ([0.0] if slide5 else []) + ([1.0] if far6 else [])
            if yc is None:
                v0 = [O0y + dy * B] + v0
            try:
                r = least_squares(resid, v0, bounds=(lo, hi), diff_step=1e-3, max_nfev=300)
            except Exception as e_:
                if os.environ.get("AREA_T8_DEBUG"):
                    print("ball_solve start failed:", repr(e_))
                continue
            if best is None or r.cost < best.cost:
                best = r
    if best is None and fix6:
        # no start solved with the handles held as drawn (a master's mid layer): free them
        return ball_solve(L, B, N=N, xc=xc, yc=yc, growth=growth, S=S, lines=lines, slide=slide, slide5=slide5,
                          xfree=xfree, x4=x4, fix6=False, far6=far6)
    O, f0, f6, dx1, dx5, ts, g6 = unpack(best.x)
    res = ball_build(L, B, O, f0, f6, dx1, dx5, ts, g6)
    res["cost"] = best.cost
    res["resid"] = best.fun
    res["m"] = ball_measures(res["L"], res, B)
    return res



# ------------------------------------------------------------------------------------------------ T8 (0.92 H-A2): one hook
# H-A2 (build/r092/PLAN.md F8; H-A's renders: j and y ended in a nub with a tight notch, J kinked at its stem's foot,
# the seven terminals overlaid at the neck were different shapes, f's shoulder thinned to 27 at 400 where H-A's own
# neck reading did not look (it started at (1))). The terminal is one piece, drawn once in each master:
#   f's hook (the stem's straight ends (0) (6) -> the counter's top (1) -> the flank's inflection (2) -> the ball's far
#     end (3) -> its outer side (4) -> the top (5)) solved whole (hook_solve): the ball T8's egg (BT_*), every handle
#     length, the straight ends' heights, (1)'s place and height, (5)'s place and the ball's height free, for one
#     curvature at (1) (3) (4) (5) (ratio HOOK_RATIO), an inflection at (2), gentle curves out of the straights
#     (HOOK_K0), the counter's top no tighter than HOOK_K1MAX, and a thickness (read as the largest circle touching the
#     inside) that only falls from the stem to the neck, over HOOK_TAPER stems at least, NECK_SHARE of the hairline
#     there, then only grows into the ball at GROWTH, read as the master's ball: the law's profile (HOOK_PW).
#   j's tail is f's hook turned half round (S2), on j's stem, its outer extreme at j's depth; J's is j's at cap stem
#     over small stem (S4); every glyph holding them (ligatures, jdotless, ŋ, the struck letters) the same on its own
#     stem.
#   c's top, a's top, r's arm (x R_SHARE) and y's tail take the hook's unit ((1) .. (5), thirteen points) pinned at
#     their ball's reach ((4)'s x) and their outer extreme's height ((5)'s y; y's at j's depth: F5 3), and two
#     connectors (0) -> (1), (5) -> (6) solved (four handle lengths; y's straight ends slide along their lines) for one
#     curvature at (1) and (5), a gentle or continuous one at (0) and (6), one turn each, no turn tighter than
#     UNIT_KMAX stems (y's notch: S3) and a thickness that only falls from (0) into the neck (r's arm root: parts).
HOOK_TAPER = 1.6        # stems of arc from the full stroke to the neck, at least (S5)
HOOK_TAPER_T = 1.7      # the law's profile thins from the stem to the neck over this many stems
HOOK_RATIO = 1.18       # a smooth node's curvature ratio in the construction (the rule's 1.20, rounding's room)
HOOK_K1MAX = 1.1 / 78   # the counter's top: radius at least 71 units (0.91's 79 at 400), in every master
HOOK_K0 = (0.30, 0.0058)  # out of a straight: |k| at most 0.30 / stem or 0.0058 (radius 172), the larger
HOOK_PW = 0.2           # weight of the law's profile against the curvature terms
HOOK_KW = 40.0
HOOK_REFIT = 30.0       # a hook solve costing more is solved again from the same starts at HOOK_REFIT_STEP (H-A3)
HOOK_REFIT_STEP = 3e-3
HOOK_NEAR = (("yi", 0.05), ("yo", 0.3), ("x5", 0.05), ("a5", 0.3), ("b6", 0.3))   # f's shoulder as drawn where free
GROWTH_EXP = 0.25       # growth GROWTH x (stem / 78) ^ this: 0.36 / 0.39 / 0.45 (Crimson Pro 0.32 to 0.52; G1 A3)
UNIT_KMAX = 1 / 0.35    # a connector's turn no tighter than 0.35 stem across its radius (S3: y's notch)
Y_DEPTH = -233          # y's tail at j's depth (F5 3; 0.91: -209): off unless AREA_Y_DEPTH, see Terminals.apply
UNIT_COST_MAX = 150.0
UNIT_REACH = 0.4        # H-A3: a refused unit is solved again with its ball free to move out by up to this share of B
UNIT_REACH_KINDS = ("y",)   # the hanging tails: their reach is no letter's width (c's and a's balls set theirs)
UNIT_RW = 0.1           # (the least that fits: this cost a unit) and no place before the neck thinner than the neck
UNIT_RATIO_MAX = 1.25   # H-A3: a unit is kept only if, written in whole units, (1) and (5) read no worse than this   # a unit whose connectors cost more (a fold, a reversed turn) falls back to T8's solve
Y_SLIDE = (0.25, 1.0)   # y: (0), (6) may slide along their straights, in stems (more and Bold's diagonal folds)
HOOK_NAMES = ["yi", "yo", "x1", "y1", "Oy", "x5", "ts", "a0", "b0", "a1", "c1", "a4", "b5", "a5", "b6"]
HOOK_KINDS = ("f", "j", "J")       # the whole hook (J: the unit at cap scale, its arc widened, H-A3)
J_ARC = 0.75            # H-A3 (F11): J's ball's outer extreme at this share of 0.91's reach from the stem's inside
# 0.91's J reach (its stem's inside at half the cap height to the ink's least x below 0.3 cap: build/r091/I/snap,
# HA3/tools/jmeas.py), per master stem; between, linear in the stem
J_REACH = ((55, 322.0), (78, 325.0), (140, 332.0))
UNIT_KINDS = ("c", "a", "r", "y")  # the unit and two connectors


def _ratio(ka, kb):
    return math.log(max(abs(ka), abs(kb), 1e-12) / max(min(abs(ka), abs(kb)), 1e-12))


def _template(O, B, ts):
    """T8's egg (2) (3) (4) for centre O, ball B, size ts: (A = (2) -> (3), Bq = (3) -> (4), (2)'s tangent)."""
    phi = BT_PHI
    u = np.array([math.sin(phi), -math.cos(phi)])
    Bt = B * BT_TS * ts
    p2 = O + Bt * np.array(BT_T2)
    p3 = O + Bt * np.array(BT_T3)
    p4 = O + Bt * np.array([0.5, BT_A4])
    Bq = np.array([p3, p3 + [Bt * BT_L3B, 0], p4 - [0, Bt * BT_L4A], p4])
    k3 = _k_end(Bq, True)
    t = (p2[1] - p3[1]) / math.cos(phi)
    c32 = p2 + t * u
    L3a = p3[0] - c32[0]
    P1y = p3[1] + 1.5 * k3 * L3a * L3a
    L2_ = (p2[1] - P1y) / math.cos(phi)
    return np.array([p2, p2 + L2_ * u, c32, p3]), Bq, u


def _hook_build(v, G):
    d = dict(zip(HOOK_NAMES, v))
    A, Bq, u = _template(np.array([G["x4"] - 0.5 * G["B"] * BT_TS * d["ts"], d["Oy"]]), G["B"], d["ts"])
    p2, p4 = A[0], Bq[3]
    p0 = np.array([G["xi"], d["yi"]]); p1 = np.array([d["x1"], d["y1"]])
    p5 = np.array([d["x5"], G["Ytop"]]); p6 = np.array([G["xo"], d["yo"]])
    return [np.array([p0, p0 + [0, d["a0"]], p1 - [d["b0"], 0], p1]),
            np.array([p1, p1 + [d["a1"], 0], p2 - d["c1"] * u, p2]), A, Bq,
            np.array([p4, p4 + [0, d["a4"]], p5 + [d["b5"], 0], p5]),
            np.array([p5, p5 - [d["a5"], 0], p6 + [0, d["b6"]], p6])]


def _thickness(inner, tang, outer):
    """The largest circle in the ink touching each inside sample (the ink left of the inside's direction): (d, centres)."""
    nrm = np.stack([-tang[:, 1], tang[:, 0]], 1)
    block = np.vstack([inner, outer])
    dx = block[None, :, 0] - inner[:, None, 0]
    dy = block[None, :, 1] - inner[:, None, 1]
    dn = dx * nrm[:, None, 0] + dy * nrm[:, None, 1]
    d2 = dx * dx + dy * dy
    with np.errstate(divide="ignore", invalid="ignore"):
        r = np.where((dn > 1e-6) & (d2 > 0.25), d2 / (2 * dn), np.inf)
    r = r.min(1)
    return 2 * r, inner + nrm * r[:, None]


def _profile_measures(d, mids, which, ball_seg):
    ib = int(np.argmax(np.where(which == ball_seg, d, -1)))
    i_n = int(np.argmin(d[:ib + 1]))
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(mids, axis=0).T))]
    run = d[:i_n + 1]
    g = d[i_n:ib + 1]
    full = float(d[0])
    i_t = int(np.argmax(d <= full - 0.03 * (full - d[i_n])))
    return dict(d=d, mids=mids, which=which, s=s, ib=ib, i_n=i_n, N=float(d[i_n]), Bm=float(d[ib]),
                rise=float(np.max(run - np.minimum.accumulate(run))) if len(run) > 1 else 0.0,
                dip=float(np.max(np.maximum.accumulate(g) - g)) if len(g) > 1 else 0.0,
                taper=float(s[i_n] - s[i_t]), arc=float(s[ib] - s[i_n]))


def _hook_measures(segs, G, n=90):
    C01, C12, A, Bq, C45, C56 = segs
    T = np.linspace(0, 1, n, endpoint=False)
    y0 = C01[0][1]
    ys = np.linspace(y0 - 1.2 * G["S"], y0, 30, endpoint=False)
    inner = [np.stack([np.full_like(ys, G["xi"]), ys], 1)]
    tang = [np.tile([0.0, 1.0], (30, 1))]
    which = [-1] * 30
    for k, S_ in enumerate((C01, C12, A)):
        p, t = _ball_samples(S_, n)
        inner.append(p); tang.append(t); which += [k] * n
    ys2 = np.linspace(C56[3][1] - 3 * G["S"], C56[3][1], 60)
    outer = np.vstack([_bz(S_, T) for S_ in (Bq, C45, C56)] + [np.stack([np.full_like(ys2, G["xo"]), ys2], 1)])
    inner = np.vstack(inner)
    d, mids = _thickness(inner, np.vstack(tang), np.vstack([inner, outer]))
    return _profile_measures(d, mids, np.array(which), 2)


def _law_profile(m, B, N, growth, thin, start):
    sb = m["s"][m["ib"]]
    sn = sb - (B - N) / growth
    s_ = np.linspace(m["s"][start], sb, 40)
    dd = np.interp(s_, m["s"][:m["ib"] + 1], m["d"][:m["ib"] + 1])
    tgt = np.where(s_ >= sn, N + growth * (s_ - sn), np.minimum(N + thin * (sn - s_), m["d"][0]))
    return dd - tgt


def _hook_resid(v, G, full=False):
    segs = _hook_build(v, G)
    C01, C12, A, Bq, C45, C56 = segs
    S = G["S"]
    T = np.linspace(0, 1, 30)
    kw = HOOK_KW
    out = [kw * max(0.0, _ratio(_k_end(a, False), _k_end(b, True)) - math.log(HOOK_RATIO))
           for a, b in ((C01, C12), (Bq, C45), (C45, C56))]
    k2a, k2b = _k_end(C12, False), _k_end(A, True)
    out += [kw * S * max(0.0, abs(k2a) - 0.25 / S), kw * S * 50 * max(0.0, k2a * k2b)]
    out += [kw * S * max(0.0, abs(_k_end(C12, True)) - HOOK_K1MAX), kw * S * max(0.0, abs(_k_end(C01, False)) - HOOK_K1MAX)]
    out += [kw * S * max(0.0, abs(_k_end(C01, True)) - G["k0"]), kw * S * max(0.0, abs(_k_end(C56, False)) - G["k0"])]
    for Sg, sgn in ((C01, -1), (C12, -1), (C45, 1), (C56, 1)):
        out.append(kw * S * float(np.sqrt(np.sum(np.clip(-sgn * _kv(Sg, T), 0, None) ** 2))))
    out.append(5 * S * float(np.sqrt(np.sum(np.clip(np.diff(np.abs(_kv(C01, T))), None, 0) ** 2))))
    out.append(5 * S * float(np.sqrt(np.sum(np.clip(np.diff(np.abs(_kv(C56, T))), 0, None) ** 2))))
    m = _hook_measures(segs, G)
    out += [BW * (m["Bm"] - G["B"]), 2 * m["rise"], 2 * m["dip"], BT_NW * (m["N"] - G["N"]),
            100 * ((G["B"] - m["N"]) / max(m["arc"], 1) - G["growth"]), 2 * max(0.0, HOOK_TAPER * S - m["taper"])]
    out += list(HOOK_PW * _law_profile(m, G["B"], G["N"], G["growth"], G["thin"], 30))
    out += [w * (v[HOOK_NAMES.index(k)] - G["v0"][HOOK_NAMES.index(k)]) for k, w in HOOK_NEAR]
    out = np.array(out)
    return (out, segs, m) if full else out


def hook_solve(P, B, H, S):
    """f's hook on f's contour P (f's points: (0) = 25 .. (6) = 43, f's frame). -> (segs, measures, cost)"""
    from scipy.optimize import least_squares
    i1 = BALL_KINDS["f"][0]
    q = lambda k: np.array(P[i1 + k][:2], float)
    seg = lambda k: np.array([P[i1 + k + j][:2] for j in range(4)], float)
    xi, xo, Ytop, x4 = q(-3)[0], q(15)[0], q(12)[1], q(9)[0]
    C01, C12, C45, C56 = seg(-3), seg(0), seg(9), seg(12)
    Oy = q(6)[1] + B * BT_TS * (0.5 + BT_E)
    N = NECK_SHARE * H
    v0 = [q(-3)[1], q(15)[1], q(0)[0], q(0)[1], Oy, q(12)[0], 1.0, C01[1][1] - C01[0][1], C01[3][0] - C01[2][0],
          C12[1][0] - C12[0][0], 0.3 * B, C45[1][1] - C45[0][1], C45[2][0] - C45[3][0], C56[0][0] - C56[1][0],
          C56[2][1] - C56[3][1]]
    ylo = P[i1 - 4][1] + 10                                       # above the crossbar's top
    G = dict(xi=xi, xo=xo, Ytop=Ytop, x4=x4, S=S, B=B, H=H, N=N, growth=GROWTH * (S / 78.0) ** GROWTH_EXP,
             k0=max(HOOK_K0[0] / S, HOOK_K0[1]), thin=(S - N) / (HOOK_TAPER_T * S), v0=v0)
    lo = np.array([ylo, ylo, xi + 0.2 * S, Ytop - 1.6 * H, ylo + 30, xo + 0.5 * S, 0.92] + [5] * 8)
    hi = np.array([Ytop - S, Ytop - S, x4 - 0.6 * B, Ytop - 0.8 * H, Ytop - 0.5 * B, x4 - 0.3 * B, 1.06] + [3 * S] * 8)
    v0 = np.clip(np.array(v0, float), lo + 1e-6, hi - 1e-6)
    best = None
    for dO in (0.0, -0.15, -0.3):
        for dy1 in (0.0, -0.1, 0.1):
            x0 = v0.copy()
            x0[4] += dO * B
            x0[3] += dy1 * H
            r = least_squares(_hook_resid, np.clip(x0, lo + 1e-6, hi - 1e-6), args=(G,), bounds=(lo, hi),
                              diff_step=1e-3, max_nfev=600)
            if best is None or r.cost < best.cost:
                best = r
    if best.cost > HOOK_REFIT:
        # H-A3: the Bold's f stopped in a poor place (cost 211, taper 1.54 stems, j's (1) 1.28x after rounding): the
        # same starts again with a coarser difference step (the thickness is read from samples, so the finest step
        # follows their noise), then polished at the fine step; kept only where lower. The Regular and the Light
        # (cost 8 and 3) never reach this
        for dO in (0.0, -0.15, -0.3):
            for dy1 in (0.0, -0.1, 0.1):
                x0 = v0.copy()
                x0[4] += dO * B
                x0[3] += dy1 * H
                r = least_squares(_hook_resid, np.clip(x0, lo + 1e-6, hi - 1e-6), args=(G,), bounds=(lo, hi),
                                  diff_step=HOOK_REFIT_STEP, max_nfev=600)
                r = least_squares(_hook_resid, r.x, args=(G,), bounds=(lo, hi), diff_step=1e-3, max_nfev=600)
                if r.cost < best.cost:
                    best = r
    out, segs, m = _hook_resid(best.x, G, full=True)
    m["G"] = G
    m["v"] = best.x
    return segs, m, float(best.cost)


def hook_points(segs):
    """(0) .. (6): 19 points, f's frame."""
    return np.vstack([segs[0]] + [s_[1:] for s_ in segs[1:]])


def unit_points(segs):
    """(1) .. (5): the unit, 13 points, f's frame."""
    return np.vstack([segs[1]] + [s_[1:] for s_ in segs[2:5]])


def hook_on(L, hook, sc):
    """A glyph's local points (ball_local's 25) with (0) .. (6) the hook scaled by sc, its stem's inside edge on the
    glyph's ((0)'s x) and its outer extreme at the glyph's ((5)'s y)."""
    Ln = np.array(L, float).copy()
    h = (hook - [hook[0][0], hook[15][1]]) * sc + [Ln[3][0], Ln[18][1]]
    Ln[3:22] = h
    return Ln


def unit_on(L, U, sc, x4, y5, S, lines, poly_rest=None, slide=(0.0, 0.0), reach=0.0, nfloor=None, on_line=False):
    """A glyph's local points with (1) .. (5) the unit (scaled by sc, (4) at x4, (5) at y5) and the connectors solved.
    slide: how far (0) and (6) may move along their straights (in stems). H-A3: reach: how far the unit may move out
    past x4 (units; the least that fits, UNIT_RW a unit); nfloor: no place from (0) to the neck thinner than it.
    -> (L, note)"""
    from scipy.optimize import least_squares
    L = np.array(L, float)
    Us = U * sc
    Up = Us + [x4 - Us[9][0], y5 - Us[12][1]]
    p0, p6 = L[3].copy(), L[21].copy()
    t0 = (L[4] - p0) / np.hypot(*(L[4] - p0))
    t6 = (L[20] - p6) / np.hypot(*(L[20] - p6))
    e0 = (p0 - L[0]) / np.hypot(*(p0 - L[0]))         # along the straight before (0), toward (0)
    e6 = (p6 - L[24]) / np.hypot(*(p6 - L[24]))
    if on_line:
        # H-A3: the connector leaves a straight along it (the drawn handle may sit a degree off: the Light y's 1.5 deg,
        # which the masters' straightening later put back, turning (5) 2.70x)
        if lines[0]:
            t0 = e0
        if lines[1]:
            t6 = e6
    k_before = 0.0 if lines[0] else _k_end(L[0:4], False)
    k_after = 0.0 if lines[1] else _k_end(L[21:25], True)
    d0 = [math.dist(L[3], L[4]), math.dist(L[5], L[6]), math.dist(L[18], L[19]), math.dist(L[20], L[21])]
    k0lim = max(HOOK_K0[0] / S, HOOK_K0[1])
    k0lim0 = max(k0lim, abs(_k_end(L[3:7], True)))       # out of a straight: the rule's or the drawing's
    k0lim6 = max(k0lim, abs(_k_end(L[18:22], False)))
    kmax = UNIT_KMAX / S
    T = np.linspace(0, 1, 30)
    s1 = np.sign(_k_end(Up[0:4], True)); s5 = np.sign(_k_end(Up[9:13], False))
    nsl = int(slide[0] > 0) + int(slide[1] > 0)
    nr = int(reach > 0)
    Up0 = Up

    def shifted(v):
        return Up0 + [v[4 + nsl], 0.0] if nr else Up0

    def build(v):
        a, b, a2, b2 = v[:4]
        Uv = shifted(v)
        q0 = p0 + (v[4] * e0 if slide[0] > 0 else 0)
        q6 = p6 + (v[4 + int(slide[0] > 0)] * e6 if slide[1] > 0 else 0)
        C01 = np.array([q0, q0 + a * t0, Uv[0] - [b, 0], Uv[0]])
        C56 = np.array([Uv[12], Uv[12] - [a2, 0], q6 + b2 * t6, q6])
        return C01, C56

    def measures(C01, C56, n=70, Up=Up0):
        Tn = np.linspace(0, 1, n, endpoint=False)
        inner, tang, which = [], [], []
        for k, S_ in enumerate((C01, Up[0:4], Up[3:7])):
            p, t = _ball_samples(S_, n)
            inner.append(p); tang.append(t); which += [k] * n
        inner, tang = np.vstack(inner), np.vstack(tang)
        w_ = np.mean(_bz(C56, Tn), 0) - inner[n // 2]
        if tang[n // 2][0] * w_[1] - tang[n // 2][1] * w_[0] < 0:    # the ink on the right: turn
            tang = -tang
        outer = [_bz(S_, Tn) for S_ in (Up[6:10], Up[9:13], C56)]
        if poly_rest is not None:
            outer.append(poly_rest)
        d, mids = _thickness(inner, tang, np.vstack([inner] + outer))
        return _profile_measures(d, mids, np.array(which), 2)

    def resid(v, full=False):
        C01, C56 = build(v)
        Up = shifted(v)
        out = [HOOK_KW * _ratio(_k_end(C01, False), _k_end(Up[0:4], True)),
               HOOK_KW * _ratio(_k_end(Up[9:13], False), _k_end(C56, True))]
        k0, k6 = _k_end(C01, True), _k_end(C56, False)
        out.append(5 * HOOK_KW * S * max(0.0, abs(k0) - k0lim0) if lines[0] else
                   HOOK_KW * max(0.0, _ratio(k_before, k0) - math.log(1.2)))
        out.append(5 * HOOK_KW * S * max(0.0, abs(k6) - k0lim6) if lines[1] else
                   HOOK_KW * max(0.0, _ratio(k6, k_after) - math.log(1.2)))
        k01, k56 = _kv(C01, T), _kv(C56, T)
        out.append(HOOK_KW * S * float(np.sqrt(np.sum(np.clip(-s1 * k01, 0, None) ** 2))))
        out.append(HOOK_KW * S * float(np.sqrt(np.sum(np.clip(-s5 * k56, 0, None) ** 2))))
        out.append(HOOK_KW * S * float(np.max(np.clip(np.abs(k01) - kmax, 0, None))))
        out.append(HOOK_KW * S * float(np.max(np.clip(np.abs(k56) - kmax, 0, None))))
        m = measures(C01, C56, Up=Up)
        out.append(2 * m["rise"])
        out += [0.05 * (x - y) for x, y in zip(v[:4], d0)] + [0.05 * x for x in v[4:4 + nsl]]
        if nr:
            out.append(UNIT_RW * v[4 + nsl])
        if nfloor is not None:
            out.append(5 * BT_NW * max(0.0, nfloor - m["N"]))
        return (np.array(out), m) if full else np.array(out)
    reach_hi = reach if nr else 0.0
    ch01 = math.dist(p0, Up[0] + [reach_hi, 0]); ch56 = math.dist(p6, Up[12] + [reach_hi, 0])
    lo = [3.0] * 4 + [-slide[0] * S] * (slide[0] > 0) + [-slide[1] * S] * (slide[1] > 0) + [0.0] * nr
    hi = [0.95 * ch01, 0.95 * ch01, 0.95 * ch56, 0.95 * ch56] + [slide[0] * S] * (slide[0] > 0) + [slide[1] * S] * (slide[1] > 0) + [reach] * nr
    best = None
    for f in (1.0, 0.7, 1.3):
        for r0 in ((0.25 * reach, 0.6 * reach) if nr else (None,)):
            x0 = [min(max(x * f, l + 0.5), h - 0.5) for x, l, h in zip(d0, lo, hi)] + [0.0] * nsl + ([r0] if nr else [])
            r = least_squares(resid, x0, bounds=(lo, hi), diff_step=1e-3, max_nfev=500)
            if best is None or r.cost < best.cost:
                best = r
    C01, C56 = build(best.x)
    res, m = resid(best.x, full=True)
    Up = shifted(best.x)
    Ln = L.copy()
    Ln[3:7] = C01
    Ln[6:19] = Up
    Ln[18:22] = C56
    import os as _os
    dbg = f" resid {np.round(res, 1).tolist()} v {np.round(best.x, 1).tolist()}" if _os.environ.get("AREA_T8_DEBUG") else ""
    rch = f", reach +{best.x[4 + nsl]:.1f}" if nr else ""
    return Ln, f"cost {best.cost:.2f}, neck {m['N']:.1f}, rise {m['rise']:.1f}{rch}{dbg}"


def _stems(font):
    """(small stem: l's across at half the x-height, cap stem: H's at 0.3 cap height)."""
    def across(g, y):
        xs = []
        for C in _pts(g):
            poly = _flat(C)
            for a, b in zip(poly, poly[1:] + poly[:1]):
                if (a[1] - y) * (b[1] - y) < 0:
                    xs.append(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]))
        xs.sort()
        return xs[1] - xs[0]
    return across(font["l"], 260.37), across(font["H"], 0.3 * 712 + 0.37)


class Terminals:
    """One master's (or the Regular's) hook and unit, read once: f's hook solved on this font's f."""

    def __init__(self, font, stem):
        self.stem = stem
        self.B = ball_at(stem)
        self.H = hairline_of(font["o"])
        self.small, self.cap = _stems(font)
        Pf = _pts(font["f"])[0]
        self.segs, self.m, self.cost = hook_solve(Pf, self.B, self.H, stem)
        self.hook = hook_points(self.segs)
        self.unit = unit_points(self.segs)
        self.depth = None
        if "j" in font:
            Pj = _pts(font["j"])[0]
            i1, step = BALL_KINDS["j"][:2]
            if font["j"].lib.get(BALL_LIB):
                i1, step = g_rec(font["j"])
            if _span_ok(Pj, i1, step):
                self.depth = Pj[(i1 + 12 * step) % len(Pj)][1]

    def note(self):
        m = self.m
        return (f"f's hook: neck {m['N']:.1f}/{m['G']['N']:.1f}, ball {m['Bm']:.1f}/{self.B:.1f}, taper "
                f"{m['taper'] / self.stem:.2f} stems, growth {(self.B - m['N']) / max(m['arc'], 1):.2f}, cost {self.cost:.1f}")

    def apply(self, P, i1, step, kind, rest=None):
        """Contour P (lists) with the terminal at (1) = i1 rebuilt, in place. -> note"""
        M = BALL_KINDS[kind][2]
        idx, L, lines = ball_local(P, i1, step, M)
        poly = None
        if rest is not None:
            poly = np.array(rest, float) @ np.array(M, float).T
        if kind == "J":
            # H-A3 (F11): J's neck and ball the unit at the cap's scale, its arc widened: the ball's outer extreme (4)
            # at J_ARC of 0.91's reach from the stem's inside (J_REACH), the connectors solved (0.92 H-A2's whole hook
            # at cap scale left J's ball 92 units in: cramped for a capital)
            sc = self.cap / self.small
            x4 = L[3][0] + J_ARC * j_reach(self.stem)
            Ln, note = unit_on(L, self.unit, sc, x4, L[18][1], self.stem, lines, poly)
            ok, why = self.unit_ok(Ln, note, M, sc)
            if not ok:
                Ln = self.hook_on_checked(L, sc)
                note = f"unit refused ({why}); the hook x{sc:.3f}"
            else:
                note = f"the unit x{sc:.3f}, arc {J_ARC} of 0.91's reach: {note}"
        elif kind in HOOK_KINDS:
            sc = 1.0
            Ln = self.hook_on_checked(L, sc)
            note = f"the hook x{sc:.3f}"
        elif kind == "r":
            # r's arm: its top extreme (5) lies over the ball, not over an arch as f's does (the unit's (5) would put
            # it 146 units off the ball, by the stem, and its root at 9 to 22 units across): T8's own solve, the
            # handle beyond (5) as drawn (free, H-A's thinned the root to 33 against parts' 39)
            P0 = [list(q) for q in P]
            try:
                note, _m = ball_terminal(P, i1, step, M, kind, self.B, self.H, self.stem, fix6=True)
            except AttributeError as e_:                  # no start solved at all
                note, _m = f"no start ({e_})", None
            Bk = self.B * R_SHARE
            if _m is None or abs(_m["Bm"] - Bk) > R_BALL_TOL * Bk:
                # H-A3: the Bold's arm top is drawn level into (5) (its handles on (5)'s line: zero curvature, no
                # quarter meets it; the held handles then grew the ball to 125 against 121): solved again with the
                # handles beside (1) and (5) free and the handle beside (6) along its own tangent (far6), the arm's
                # top turning one way and its root no thinner than drawn. The Regular's and the Light's balls read
                # within R_BALL_TOL and keep the held solve
                P[:] = [list(q) for q in P0]
                note0 = note
                note, _m = ball_terminal(P, i1, step, M, kind, self.B, self.H, self.stem, fix6=False, far6=True)
                note = f"refit ({note0.split(',')[0]}): {note}"
            _short_on(P, i1, step)
            return note
        else:
            x4, y5 = L[15][0], L[18][1]
            if kind == "y" and os.environ.get("AREA_Y_DEPTH"):
                # y's tail at j's depth (F5 3), its ball moved along the diagonal by as much: tried, the tail thins to
                # 6 to 21 units and crosses at Bold (r092 HA2 proto2); y keeps its own depth
                y5 = -(self.depth if self.depth is not None else Y_DEPTH)
                e = L[3] - L[0]
                x4 += (y5 - L[18][1]) * e[0] / e[1]
            sl = Y_SLIDE if kind == "y" else (0.0, 0.0)
            Ln, note = unit_on(L, self.unit, 1.0, x4, y5, self.stem, lines, poly, slide=sl)
            ok, why = self.unit_ok(Ln, note, M)
            if not ok and kind not in UNIT_REACH_KINDS:
                note3, _m = ball_terminal(P, i1, step, M, kind, self.B, self.H, self.stem)
                _short_on(P, i1, step)
                return f"unit refused ({why}); T8: {note3}"
            if not ok:
                # H-A3: refused as the Regular refuses (cost, a neck thinner than the unit's, or (1) (5) off one
                # curvature once written in whole units): solved again with the ball free to move out by up to
                # UNIT_REACH of the ball (the least that fits) and the neck held (the Light y's (0) -> (1) dipped to
                # 19 against 37 and turned 4.30x at (1); the Bold y's folded where its inner stroke is 8 units long)
                Ln2, note2 = unit_on(L, self.unit, 1.0, x4, y5, self.stem, lines, poly, slide=sl,
                                     reach=UNIT_REACH * self.B, nfloor=self.m["N"] - 1.0, on_line=True)
                ok2, why2 = self.unit_ok(Ln2, note2, M)
                if not ok2:
                    # the unit's connectors cannot meet the rules here (the turn folds): T8's own solve, as drawn before
                    note3, _m = ball_terminal(P, i1, step, M, kind, self.B, self.H, self.stem)
                    _short_on(P, i1, step)
                    return f"unit refused ({why}; moved out: {why2}); T8: {note3}"
                Ln, note = Ln2, f"moved out ({why}): {note2}"
        G = _short_handles(ball_global(Ln, M))
        for k, i in enumerate(idx):
            P[i][0], P[i][1] = round(float(G[k + 3][0])), round(float(G[k + 3][1]))
        return note

    def unit_ok(self, Ln, note, M, sc=1.0):
        """H-A3: a placed unit kept only if its connectors cost at most UNIT_COST_MAX, no place from (0) to the neck is
        thinner than the unit's own neck (one unit's room), and, written as the engine writes it (short handles,
        whole units), (1) and (5) keep one curvature within UNIT_RATIO_MAX. -> (ok, why)"""
        cost = float(note.split("cost ")[1].split(",")[0])
        neck = float(note.split("neck ")[1].split(",")[0])
        G = np.round(_short_handles(ball_global(Ln, M)))
        Lw = G @ np.array(M, float).T
        r1 = math.exp(_ratio(_k_end(Lw[3:7], False), _k_end(Lw[6:10], True)))
        r5 = math.exp(_ratio(_k_end(Lw[15:19], False), _k_end(Lw[18:22], True)))
        why = []
        if cost > UNIT_COST_MAX:
            why.append(f"cost {cost:.0f}")
        if neck < self.m["N"] * sc - 1.0:
            why.append(f"neck {neck:.1f} < {self.m['N'] * sc:.1f}")
        if r1 > UNIT_RATIO_MAX or r5 > UNIT_RATIO_MAX:
            why.append(f"(1) {r1:.2f}x (5) {r5:.2f}x")
        return not why, ", ".join(why) or "ok"

    def hook_on_checked(self, L, sc):
        return hook_on(L, self.hook, sc)


HANDLE_SHORT = 1.5      # units: a handle stops this short of the handles' meeting point (the egg's (2)->(3) reached it
                        # exactly, and the grid pushed it past: pathlint's warning)


def _short_handles(G):
    """The six curves (0) .. (6) of a terminal's 25 points: a handle reaching within HANDLE_SHORT of (or past) the
    point where the two handle lines meet is cut back to it, along its own direction (so the tangents stay)."""
    G = np.array(G, float)
    for k in range(6):
        p0, c1, c2, p3 = (G[3 + 3 * k + j] for j in range(4))
        d1, d2 = c1 - p0, c2 - p3
        den = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(den) < 1e-9 or not d1.any() or not d2.any():
            continue
        w = p3 - p0
        s_ = (w[0] * d2[1] - w[1] * d2[0]) / den
        t_ = (w[0] * d1[1] - w[1] * d1[0]) / den
        if s_ <= 0 or t_ <= 0:
            continue
        for i, p, d, f in ((3 + 3 * k + 1, p0, d1, s_), (3 + 3 * k + 2, p3, d2, t_)):
            L_ = np.hypot(*d)
            lim = f * L_ - HANDLE_SHORT
            if L_ > lim and lim > 0:
                G[i] = p + d / L_ * lim
    return G


def _short_on(P, i1, step):
    """_short_handles on a contour's own (0) .. (6) (after ball_terminal, which writes P itself)."""
    n = len(P)
    idx = [(i1 + step * k) % n for k in range(-3, 16)]
    G = np.vstack([np.zeros((3, 2)), np.array([P[i][:2] for i in idx], float), np.zeros((3, 2))])
    G = _short_handles(G)
    for k, i in enumerate(idx):
        P[i][0], P[i][1] = round(float(G[k + 3][0])), round(float(G[k + 3][1]))


def _rest_poly(P, i1, step):
    """The contour's outline away from the terminal's (0) .. (6): a polyline (blockers for the thickness)."""
    n = len(P)
    span = {(i1 + step * k) % n for k in range(-2, 15)}
    poly = []
    for kind, idx in AR.segs(P):
        if any(i in span for i in idx[1:-1]) or (idx[0] in span and idx[-1] in span):
            continue
        c = [P[i][:2] for i in idx]
        if kind == "L":
            for t in np.linspace(0, 1, 12):
                poly.append((c[0][0] + t * (c[1][0] - c[0][0]), c[0][1] + t * (c[1][1] - c[0][1])))
        else:
            poly += [tuple(q) for q in _bz(c, np.linspace(0, 1, 16))]
    return poly


# ------------------------------------------------------------------------------------------------ the pass
def regular(font):
    """T1 to T7 on the Regular, after the arcs and before the section sign and the @. Returns notes."""
    out = []
    out += ["T8 " + x for x in ball_terminals(font)]          # T8 (0.92): one ball terminal, before T2 carries j's tail
    import charset as _CH8
    out.append("T8 " + _CH8.cent_on_c(font))                  # H-A2: the cent was struck on c before T8 moved c's end
    for name in TERMINALS:                                   # T1: g's ear (r's and J's balls are T8's now)
        if name in font and name not in BALL_KINDS:
            out.append("T1 " + terminal_ball(font, name))
    out.append("T2 " + stem_tail(font, "nhookleft"))         # T2
    out.append("T2 " + record_holder(font, "nhookleft", "j"))   # H-A3: the masters rebuild its tail as j's
    out.append("T2 " + stem_tail(font, "qhooktail", mirror=True))
    # ƴ (thin_tail, y's tail on its thin stroke) is held: built, the Regular took it clean, but the Bold fell back
    # ("upright parts only": a node by the tail bent 76 degrees): the masters build y's thin stroke by loops.y_thin,
    # which reads y's own drawing, not ƴ's (build/r091/H3/logs/trial-all2.txt). Listed.
    out += ["T3 " + x for x in hook_curls(font)]            # T3
    import alternates as AL
    old_hook = AL._t_hook(font, AL.L_HOOK_REACH)[0] if "l.ss04" in font else None
    out += ["T4 " + x for x in a_t_ends(font)]              # T4
    out += ["T9 " + x for x in cut_strokes(font)]           # T9 (0.92): the cut ends' strokes
    if old_hook is not None:
        out.append("T4 " + l_hooks(font, old_hook))
    out.append("T5 " + s_end(font))                          # T5
    out += ["T7 " + x for x in comma_accents(font)]         # T7
    return out
