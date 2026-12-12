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
import os
import re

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


# ------------------------------------------------------------------------------------------------ T8 (0.93): ball joins
# 0.93 (T1; the owner, 2026-12-07: "the tails and ends need a smooth, rounded, curved, even thick and thin, consistent
# shape pass ... no need to make drastic changes"). Audit A1 (build/r093/A1/ends): every half-round ball (a c f 2 3 5
# 6 9 $ ? and the tails' balls) met its stroke at a curvature ratio of 2.5 to 2.8 (c 2.71: the ball 23.2 against the
# stroke's 8.6 per 1000), G1 but not G2, so the ball read as stuck on; at f's inner side the stroke came in at 65 (a
# pinch 2.9 times the ball's own turn). One construction for every ball's join, read by geometry in every glyph and
# master: at each side node of a half round (side, tip, side: the two sides' tangents opposed, the tip half the chord
# out), the ball's handle at the side, the stroke's handle at the side and the stroke's far handle slide along their
# own lines (no node moves: the ball's diameter and place are held) so that the curvature across the side node is
# within BALL_JOIN_RATIO and the stroke's turn ramps into the ball's; the tip handle is solved so the curvature at
# the tip is the circle's (the ball's top stays round). Each handle moves at most BALL_JOIN_MOVE (the round's small
# moves), the curve at most BALL_JOIN_DEV from where it was; a join already within the ratio is left as it is.
BALL_JOIN_RATIO = 1.40        # aim (the check is 1.5): the references' joins read 1.1 to 1.5 (Crimson Pro, Libertinus)
BALL_JOIN_FLIP = 1.00         # where the turn changes at the side (the inner side's neck): the curvature's jump across
#                               the node at most the ball's own turn (c's inner side 1.42, j's 0.83, f's 3.9)
BALL_JOIN_MOVE = 8.0          # per handle, in units (x the master's stem / 78 above the Regular)
BALL_JOIN_DEV = 4.0           # the outline's largest move, in units (same scaling)
BALL_JOIN_PINCH_MET = 1.50    # a join whose pinch is already within the target is left as drawn
BALL_JOIN_PINCH = 1.30       # no place on the ball or the joined stroke turns tighter than this x the ball's own turn
BALL_JOIN_SKIP = ("section", "at", "ampersand", "partialdiff",   # @ and § are the next pass; & and ∂ held
                  "twoinferior", "twosuperior")   # T1c: their join (4 units) thinned the Light's ball neck past audit_axis's floor (thin: 7 > 9 glyphs)
# the holders: the letters and figures that end in a ball, and every glyph drawn from them (accented and struck
# letters, ligatures, alternates, the small figures and fractions, cent, ordfeminine); a sign's round top (! " ' *)
# or a horn is not a ball on a stroke
BALL_JOIN_HOLDERS = r"^(a|c|f|j|r|y|g|eng|longs|ordfeminine|cent|dollar|florin|question|questiondown|cedilla|ccedilla|" \
    r"nhookleft|qhooktail|J|Jstroke)([._].*|stroke|bar|dotless|acute|grave|circumflex|dieresis|caron|breve|dotaccent|" \
    r"macron|ogonek|ring|tilde|cedilla|hook|commaaccent|dotbelow|curl|crossedtail)*$|^f_|^f[il]$|^f[il]\.|" \
    r"(two|three|five|six|nine|half|third)"


def _cb(p, t):
    u = 1 - t
    return (u ** 3 * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t ** 3 * p[3][0],
            u ** 3 * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t ** 3 * p[3][1])


def _ck(p, t):
    """Signed curvature of cubic p at t."""
    u = 1 - t
    d1 = [3 * u * u * (p[1][k] - p[0][k]) + 6 * u * t * (p[2][k] - p[1][k]) + 3 * t * t * (p[3][k] - p[2][k]) for k in (0, 1)]
    d2 = [6 * u * (p[2][k] - 2 * p[1][k] + p[0][k]) + 6 * t * (p[3][k] - 2 * p[2][k] + p[1][k]) for k in (0, 1)]
    n = math.hypot(*d1)
    return (d1[0] * d2[1] - d1[1] * d2[0]) / max(n ** 3, 1e-12)


def _segs_of(P):
    """[(i, [handles], j)] for a closed point list of objects with .type."""
    n = len(P)
    on = [i for i, p in enumerate(P) if p.type]
    out = []
    for k, i in enumerate(on):
        j = on[(k + 1) % len(on)]
        out.append((i, [(i + d) % n for d in range(1, (j - i) % n)], j))
    return out


def _unit(v):
    d = math.hypot(*v)
    return (v[0] / d, v[1] / d) if d > 1e-9 else (0.0, 0.0)


def half_rounds(P, dmin=55, dmax=150):
    """Balls drawn as half rounds in contour P: [(seg index before T, seg index after T)], where the two segments
    around an on-curve node T are curves from side S1 to T and T to side S2, the chord S1 S2 dmin..dmax, T within
    0.38..0.66 chord of the chord's middle and within 0.18 chord of its bisector, the sides leaving parallel (within
    20 degrees) toward T and across the chord within 25."""
    S = _segs_of(P)
    out = []
    for k in range(len(S)):
        a, b = S[k], S[(k + 1) % len(S)]
        if len(a[1]) != 2 or len(b[1]) != 2:
            continue
        s1, t, s2 = P[a[0]], P[a[2]], P[b[2]]
        cx, cy = s2.x - s1.x, s2.y - s1.y
        d = math.hypot(cx, cy)
        if not (dmin <= d <= dmax):
            continue
        mx, my = (s1.x + s2.x) / 2, (s1.y + s2.y) / 2
        ux, uy = cx / d, cy / d
        along = (t.x - mx) * ux + (t.y - my) * uy
        out_ = abs((t.x - mx) * -uy + (t.y - my) * ux)
        if not (0.38 * d <= out_ <= 0.66 * d) or abs(along) > 0.18 * d:
            continue
        h1, h2 = P[a[1][0]], P[b[1][1]]
        t1, t2 = _unit((h1.x - s1.x, h1.y - s1.y)), _unit((h2.x - s2.x, h2.y - s2.y))
        if t1 == (0.0, 0.0) or t2 == (0.0, 0.0):
            continue
        if t1[0] * t2[0] + t1[1] * t2[1] < math.cos(math.radians(20)) or abs(t1[0] * ux + t1[1] * uy) > math.sin(math.radians(25)):
            continue
        if (t.x - mx) * t1[0] + (t.y - my) * t1[1] <= 0:
            continue
        out.append((k, (k + 1) % len(S), d))
    return out


def _samples(P, skip=(), step=2.0):
    """Points every ~step units along contour P, leaving out the segments whose start index is in skip."""
    out = []
    for i, hs, j in _segs_of(P):
        if i in skip:
            continue
        if len(hs) == 2:
            q = [(P[k].x, P[k].y) for k in (i, hs[0], hs[1], j)]
            L = sum(math.hypot(q[k + 1][0] - q[k][0], q[k + 1][1] - q[k][1]) for k in range(3))
            m = max(2, int(L / step))
            out += [_cb(q, t / m) for t in range(m)]
        else:
            a, b = (P[i].x, P[i].y), (P[j].x, P[j].y)
            m = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / step))
            out += [(a[0] + (b[0] - a[0]) * t / m, a[1] + (b[1] - a[1]) * t / m) for t in range(m)]
    return out


def _thick(curve, ts, ink, Bd):
    """The stroke's thickness at curve(t) for t in ts: the largest circle touching the outline there and lying in the
    ink (ends.py's reading, A1). ink: +1 if the ink lies left of the curve's direction, -1 right."""
    out = []
    for t in ts:
        a = _cb(curve, t)
        u = 1 - t
        dx = [3 * u * u * (curve[1][k] - curve[0][k]) + 6 * u * t * (curve[2][k] - curve[1][k]) + 3 * t * t * (curve[3][k] - curve[2][k]) for k in (0, 1)]
        n_ = math.hypot(*dx)
        if n_ < 1e-9:
            out.append(None)
            continue
        nx, ny = -dx[1] / n_ * ink, dx[0] / n_ * ink
        d = Bd - np.array(a)
        dn = d[:, 0] * nx + d[:, 1] * ny
        dd = d[:, 0] ** 2 + d[:, 1] ** 2
        ok = (dn > 1e-6) & (dd > 0.25)
        out.append(float(np.min(dd[ok] / (2 * dn[ok]))) * 2 if ok.any() else None)
    return out


def _neck(th):
    """th: thicknesses on the ball's near half (S toward the tip) then on the stroke (S outward). Read from the ball's
    end out along the stroke: the least (the neck) and the rebound, A1's: between the ball and the neck the largest
    rise after a fall."""
    nb = 4
    seq = [x for x in list(reversed(th[:nb])) + th[nb:] if x is not None]
    if not seq:
        return 0.0, 0.0
    k = min(range(len(seq)), key=lambda i: seq[i])
    reb = 0.0
    for i in range(1, k + 1):
        reb = max(reb, seq[i] - min(seq[:i]))
    return seq[k], reb


def _side_join(P, S, kb, side, d, scale, others=(), cache=None, probe=False):
    """Solve one side of a ball. kb: the ball segment's index in S; side 0: the side node is the segment's start
    (segment runs S->T), 1: its end (T->S). Moves handles of P in place (and the stroke's far node, along its own
    tangent, where the stroke turns tighter than the ball: the pinch). Returns a note or None."""
    import scipy.optimize as _opt
    n_s = len(S)
    n = len(P)
    bi, bh, bj = S[kb]
    if side == 0:
        iS, iT, hS, hT = bi, bj, bh[0], bh[1]
        ks = (kb - 1) % n_s
        si, sh, sj = S[ks]
        if len(sh) != 2 or sj != iS:
            return None
        hs, hf, iE = sh[1], sh[0], si
        kp = (ks - 1) % n_s                      # the segment before the stroke's, beyond its far node
        pi_, ph, pj = S[kp]
        hp = ph[1] if len(ph) == 2 else None     # its handle at E
    else:
        iS, iT, hS, hT = bj, bi, bh[1], bh[0]
        ks = (kb + 1) % n_s
        si, sh, sj = S[ks]
        if len(sh) != 2 or si != iS:
            return None
        hs, hf, iE = sh[0], sh[1], sj
        kp = (ks + 1) % n_s
        pi_, ph, pj = S[kp]
        hp = ph[0] if len(ph) == 2 else None
    pt = lambda i: (float(P[i].x), float(P[i].y))   # noqa: E731
    Sx, T, E0 = pt(iS), pt(iT), pt(iE)
    if not P[iS].smooth:
        return None
    r = d / 2
    tS, tT = _unit((P[hS].x - Sx[0], P[hS].y - Sx[1])), _unit((P[hT].x - T[0], P[hT].y - T[1]))
    uS, uE = _unit((P[hs].x - Sx[0], P[hs].y - Sx[1])), _unit((P[hf].x - E0[0], P[hf].y - E0[1]))
    if (tS[0] * uS[0] + tS[1] * uS[1]) > -0.995:      # not smooth enough to be a join
        return None
    lb0 = math.hypot(P[hS].x - Sx[0], P[hS].y - Sx[1])
    lt0 = math.hypot(P[hT].x - T[0], P[hT].y - T[1])
    ls0 = math.hypot(P[hs].x - Sx[0], P[hs].y - Sx[1])
    lf0 = math.hypot(P[hf].x - E0[0], P[hf].y - E0[1])
    if min(lb0, lt0, ls0, lf0) < 1:
        return None
    # the far node may slide along its tangent when it is a smooth node between two curves (its prior handle with it)
    slide = hp is not None and P[iE].smooth
    if slide:
        vp = (P[hp].x - E0[0], P[hp].y - E0[1])
        lp0 = math.hypot(*vp)
        uP = _unit(vp)
        if lp0 < 1 or (uP[0] * uE[0] + uP[1] * uE[1]) > -0.99:
            slide = False
    Pf = pt(pj) if side == 0 else None                # the prior segment's own far end and handle (fixed)
    if slide:
        if side == 0:
            prior0 = [pt(pi_), pt(ph[0]), pt(hp), E0]
        else:
            prior0 = [E0, pt(hp), pt(ph[1]), pt(pj)]

    # a side node whose tangent is off both axes (no extreme: y's inner side) may turn its tangent a little
    turn = min(abs(tS[0]), abs(tS[1])) > math.sin(math.radians(3))

    def rot(u, a):
        c_, s_ = math.cos(a), math.sin(a)
        return (u[0] * c_ - u[1] * s_, u[0] * s_ + u[1] * c_)

    def ball(lb, lt, a=0.0):
        t_ = rot(tS, a)
        return [Sx, (Sx[0] + lb * t_[0], Sx[1] + lb * t_[1]), (T[0] + lt * tT[0], T[1] + lt * tT[1]), T]

    def stroke(ls, lf, e=0.0, q=0.0, a=0.0):
        E = (E0[0] + e * uE[0] - q * uE[1], E0[1] + e * uE[1] + q * uE[0])
        u_ = rot(uS, a)
        return [Sx, (Sx[0] + ls * u_[0], Sx[1] + ls * u_[1]), (E[0] + lf * uE[0], E[1] + lf * uE[1]), E]

    def prior(e, lp, q=0.0):
        if not slide:
            return None
        E = (E0[0] + e * uE[0] - q * uE[1], E0[1] + e * uE[1] + q * uE[0])
        h = (E[0] + lp * uP[0], E[1] + lp * uP[1])
        return [prior0[0], prior0[1], h, E] if side == 0 else [E, h, prior0[2], prior0[3]]

    kT = abs(_ck(ball(lb0, lt0), 1.0))               # the tip's curvature, held

    def lt_for(lb, a=0.0):
        t_ = rot(tS, a)
        a1 = (Sx[0] + lb * t_[0] - T[0], Sx[1] + lb * t_[1] - T[1])
        h = abs(tT[0] * a1[1] - tT[1] * a1[0])
        return math.sqrt(2 * h / (3 * kT)) if kT > 1e-9 else lt0

    ts = [i / 40 for i in range(41)]
    old_b = [_cb(ball(lb0, lt0), t) for t in ts]
    old_s = [_cb(stroke(ls0, lf0), t) for t in ts]
    old_p = [_cb(prior0, t) for t in ts] if slide else None
    k_ball = 1 / r

    def measure(B, St):
        """The join's fault in the ball's own turns: same turn (the stroke curls on into the ball), the ratio of the
        two curvatures; the turn changing at the node (an inflection, the ball's inner side), the jump between them
        over the ball's curvature. B and St both run away from S, so a same turn reads opposite signs."""
        kb_, ks_ = _ck(B, 0.0), _ck(St, 0.0)
        if abs(ks_) < 0.4e-3 and abs(kb_) < 0.4e-3:
            return "same", 1.0
        if kb_ * ks_ < 0:
            return "same", max(abs(kb_), abs(ks_)) / max(min(abs(kb_), abs(ks_)), 1e-9)
        return "flip", (abs(kb_) + abs(ks_)) / k_ball

    def pinch(B, St, Pr):
        """The tightest turn on the ball's quarter, the stroke and the segment beyond it, over the ball's turn."""
        k = max(abs(_ck(c_, t)) for c_ in (B, St) + ((Pr,) if Pr else ()) for t in ts)
        return k / k_ball

    rest = np.array(_samples(P, skip={S[kb][0], S[ks][0]} | ({S[kp][0]} if slide else set())) + list(others))
    ink_b = 1 if side == 0 else -1
    tb_s, ts_s = [0.05, 0.15, 0.3, 0.45], [0.03, 0.1, 0.2, 0.3, 0.45, 0.6, 0.8]

    def thick(B, St, Pr):
        extra = [_cb(Pr, t) for t in ts] if Pr else []
        Bd = np.concatenate([rest, np.array([_cb(B, t) for t in ts] + [_cb(St, t) for t in ts] + extra)])
        return _thick(B, tb_s, ink_b, Bd) + _thick(St, ts_s, -ink_b, Bd)

    # the far node's own join: the stroke's curvature there against the segment beyond (moving or fixed) is kept
    # within BALL_JOIN_RATIO or no worse than it was (A1 read the joins' fixes as new jumps at the far node: 0.93 T1 b1)
    nb_fixed = None
    if not slide and len(ph) == 2 and P[iE].smooth:
        nb_fixed = [pt(pi_), pt(ph[0]), pt(ph[1]), pt(pj)]

    def e_ratio(St, Pr):
        nb = Pr if slide else nb_fixed
        if nb is None:
            return 1.0
        k1 = abs(_ck(St, 1.0))
        k2 = abs(_ck(nb, 1.0 if side == 0 else 0.0))
        if k1 < 0.4e-3 and k2 < 0.4e-3:
            return 1.0
        return max(k1, k2) / max(min(k1, k2), 1e-9)

    B0, St0, Pr0 = ball(lb0, lt0), stroke(ls0, lf0), prior(0.0, lp0) if slide else None
    eR0 = e_ratio(St0, Pr0)
    eAim = max(eR0, BALL_JOIN_RATIO)
    th0 = thick(B0, St0, Pr0)
    neck0, reb0 = _neck(th0)
    kind0, m0 = measure(B0, St0)
    pin0 = pinch(B0, St0, Pr0)
    if probe:
        return pin0
    aim = BALL_JOIN_RATIO if kind0 == "same" else BALL_JOIN_FLIP
    if m0 <= aim + 0.1 and pin0 <= BALL_JOIN_PINCH + 0.1:
        return None
    cap, dev_cap = BALL_JOIN_MOVE * scale, BALL_JOIN_DEV * scale

    old_b, old_s = np.array(old_b), np.array(old_s)
    old_p = np.array(old_p) if slide else None

    def dev(new, old):
        nw = np.array(new)
        return float(np.sqrt(((nw[:, None, :] - old[None, :, :]) ** 2).sum(-1)).min(1).max())

    def unpack(v):
        lb, ls, lf = v[:3]
        e, lp, q = (v[3], v[4], v[5]) if slide else (0.0, None, 0.0)
        a = v[-1] if turn else 0.0
        return lb, ls, lf, e, lp, q, a

    def cost(v):
        lb, ls, lf, e, lp, q, a = unpack(v)
        lt = lt_for(lb, a)
        B, St, Pr = ball(lb, lt, a), stroke(ls, lf, e, q, a), prior(e, lp, q) if slide else None
        kind, m = measure(B, St)
        f = 40 * max(0.0, m - aim) ** 2 + (40 if kind != kind0 else 0)
        f += 40 * max(0.0, pinch(B, St, Pr) - max(BALL_JOIN_PINCH, 0.0)) ** 2
        f += 200 * max(0.0, e_ratio(St, Pr) - eAim) ** 2
        f += 0.002 * ((lb - lb0) ** 2 + (ls - ls0) ** 2 + (lf - lf0) ** 2 + e * e + q * q + ((lp - lp0) ** 2 if slide else 0)) / scale ** 2
        f += 50 * max(0.0, abs(lt - lt0) - cap) ** 2
        # a handle's point moves with its node: the far handle's move is e + (lf - lf0) along one line
        f += 50 * max(0.0, math.hypot(e + lf - lf0, q) - cap) ** 2 + (50 * max(0.0, math.hypot(e + lp - lp0, q) - cap) ** 2 if slide else 0)
        f += 50 * max(0.0, math.hypot(e, q) - cap) ** 2
        f += 50 * max(0.0, (lb + ls) * abs(math.sin(a)) - cap) ** 2
        dv = max(dev([_cb(B, t) for t in ts[::4]], old_b), dev([_cb(St, t) for t in ts[::4]], old_s),
                 dev([_cb(Pr, t) for t in ts[::4]], old_p) if slide else 0)
        f += 50 * max(0.0, dv - dev_cap) ** 2
        th = thick(B, St, Pr)
        neck, reb = _neck(th)
        f += 400 * max(0.0, neck0 - neck - 0.2) ** 2 + 400 * max(0.0, reb - reb0 - 0.2) ** 2
        for a_, b_ in zip(th, th0):
            if a_ is not None and b_ is not None:
                f += 5 * max(0.0, a_ - b_ - dev_cap) ** 2
        return f

    bounds = [(max(1.0, lb0 - cap), min(lb0 + cap, 0.95 * r * 2)), (max(1.0, ls0 - cap), ls0 + cap),
              (max(1.0, lf0 - 2 * cap), lf0 + 2 * cap)]
    x0s = [[lb0, ls0, lf0], [min(lb0 + cap, bounds[0][1]), ls0, lf0], [min(lb0 + cap / 2, bounds[0][1]), max(ls0 - cap / 2, 1), lf0],
           [lb0, min(ls0 + cap / 2, bounds[1][1]), lf0]]
    if slide:
        bounds += [(-cap, cap), (max(1.0, lp0 - 2 * cap), lp0 + 2 * cap), (-cap, cap)]
        x0s = [x + [0.0, lp0, 0.0] for x in x0s] + [[lb0, ls0, lf0 - cap / 2, cap / 2, lp0 - cap / 2, 0.0],
                                                   [lb0, ls0, lf0 + cap / 2, -cap / 2, lp0 + cap / 2, 0.0],
                                                   [lb0, ls0, lf0, 0.0, lp0, cap / 2], [lb0, ls0, lf0, 0.0, lp0, -cap / 2]]
    if turn:
        bounds += [(-math.radians(12), math.radians(12))]
        x0s = [x + [0.0] for x in x0s] + [x0s[0] + [math.radians(6)], x0s[0] + [-math.radians(6)]]
    best = None
    key = None
    if cache is not None:
        key = (side, tuple(round(c_, 1) for q_ in (B0, St0) + ((Pr0,) if slide else ()) for p_ in q_ for c_ in (p_[0] - Sx[0], p_[1] - Sx[1])), round(scale, 2))
        if key in cache:
            x0s = [list(cache[key])] + x0s[:1]
    for x0 in x0s:
        x0 = [min(max(v_, lo_), hi_) for v_, (lo_, hi_) in zip(x0, bounds)]
        if cache is not None and key in cache and x0 == list(cache[key]):
            res = type("R", (), {"x": np.array(x0), "fun": cost(x0)})()
            if best is None or res.fun < best.fun:
                best = res
            continue
        res = _opt.minimize(cost, x0, method="Powell", bounds=bounds, options={"xtol": 0.05, "ftol": 1e-7})
        if best is None or res.fun < best.fun:
            best = res
    lb, ls, lf, e, lp, q, a = unpack(best.x)
    lt = lt_for(lb, a)
    if abs(lt - lt0) > cap + 0.5:
        return None
    B, St, Pr = ball(lb, lt, a), stroke(ls, lf, e, q, a), prior(e, lp, q) if slide else None
    moved = [iS, hS, hT, hs, hf, iE] + ([hp] if slide else [])
    keep = [(i, P[i].x, P[i].y) for i in moved]
    for i, (x, y) in ((hS, B[1]), (hT, B[2]), (hs, St[1]), (hf, St[2]), (iE, St[3])) + (((hp, Pr[2] if side == 0 else Pr[1]),) if slide else ()):
        P[i].x, P[i].y = round(x), round(y)
    # whole units: read the join again on the rounded points; kept only where it is better (the join by a tenth, or
    # the pinch by a tenth with the join no worse), the neck not thinner, no rebound, no move over the cap
    Br = [pt(iS), pt(hS), pt(hT), pt(iT)]
    Sr = [pt(iS), pt(hs), pt(hf), pt(iE)]
    Prr = ([pt(pi_), pt(ph[0]), pt(hp), pt(iE)] if side == 0 else [pt(iE), pt(hp), pt(ph[1]), pt(pj)]) if slide else None
    kind, m = measure(Br, Sr)
    pin = pinch(Br, Sr, Prr)
    neck, reb = _neck(thick(Br, Sr, Prr))
    far = max(math.hypot(P[i].x - x, P[i].y - y) for i, x, y in keep) > cap + 0.75
    better = (m <= m0 - 0.1 and pin <= max(pin0, BALL_JOIN_PINCH) + 0.02) or (pin <= pin0 - 0.1 and m <= max(m0, aim) + 0.02)
    if os.environ.get("AREA_JOIN_DEBUG"):
        print("   dbg", (P[iS].x, P[iS].y), kind0, kind, f"m {m0:.2f}>{m:.2f} pin {pin0:.2f}>{pin:.2f} neck {neck0:.1f}>{neck:.1f} reb {reb0:.1f}>{reb:.1f} far {far} slide {slide}",
              [round(x, 1) for x in best.x], "x0", [round(lb0, 1), round(ls0, 1), round(lf0, 1)] + ([0, round(lp0, 1)] if slide else []))
    if e_ratio(Sr, Prr) > eAim + 0.1:
        better = False
    if kind != kind0 or not better or neck < neck0 - 0.8 or reb > reb0 + 0.8 or far:
        for i, x, y in keep:
            P[i].x, P[i].y = x, y
        return None
    if cache is not None and key is not None:
        cache[key] = tuple(best.x)
    return f"({P[iS].x},{P[iS].y}) {kind} {m0:.2f}>{m:.2f} pinch {pin0:.2f}>{pin:.2f}"


BALL_JOIN_BASES = ("c", "a", "a.ss03", "f", "longs", "r", "g", "g.ss02", "j", "y", "eng", "J", "two", "three", "five",
                   "six", "nine", "dollar", "question", "questiondown", "florin", "cedilla", "ordfeminine")


def _join_glyph(g, scale, cache):
    notes = []
    # 0.93: a glyph whose every ball join is already inside the pinch target keeps its drawing (c, a and eng at 400
    # got worse at their far node when moved)
    worst = 0.0
    for c in g.contours:
        for kb0, kb1, d in half_rounds(c.points):
            for kb, side in ((kb0, 0), (kb1, 1)):
                v = _side_join(c.points, _segs_of(c.points), kb, side, d, scale, (), cache, probe=True)
                if isinstance(v, float):
                    worst = max(worst, v)
    if worst <= BALL_JOIN_PINCH_MET:
        return notes
    for c in g.contours:
        P = c.points
        others = [q for c2 in g.contours if c2 is not c for q in _samples(c2.points)]
        for kb0, kb1, d in half_rounds(P):
            for kb, side in ((kb0, 0), (kb1, 1)):
                S = _segs_of(P)
                r_ = _side_join(P, S, kb, side, d, scale, others, cache)
                if r_:
                    notes.append(r_)
    return notes


def ball_joins(font, layer=None, stem=78.0, names=None):
    """T8 on font's default layer (or `layer`): the bases first, each change carried to the glyphs holding the base's
    points (arcs.carry: ligatures, struck and accented letters drawn whole); then every other holder not reached so
    (the small figures, scaled). Returns notes."""
    lay = font.layers[layer] if layer else font.layers.defaultLayer
    scale = max(1.0, stem / 78.0)
    out = []
    cache = {}
    carried = set()
    for name in BALL_JOIN_BASES:
        if name not in lay or not lay[name].contours or (names is not None and name not in names):
            continue
        g = lay[name]
        old = AR.pts(g)
        notes = _join_glyph(g, scale, cache)
        if notes:
            got = AR.carry(font, name, old, AR.pts(g)) if layer is None else []
            carried |= set(got)
            CARRIED.setdefault(name, set()).update(got)
            out.append(f"{name}: " + ", ".join(notes) + (f"; carried to {', '.join(sorted(got))}" if got else ""))
    for g in lay:
        if g.name in BALL_JOIN_BASES or g.name in carried or (names is not None and g.name not in names):
            continue
        if g.name in BALL_JOIN_SKIP or not g.contours or not re.search(BALL_JOIN_HOLDERS, g.name):
            continue
        notes = _join_glyph(g, scale, cache)
        if notes:
            out.append(f"{g.name}: " + ", ".join(notes))
    return out


# ------------------------------------------------------------------------------------------------ the masters (0.93)
# T1b: a master keeps a glyph's T8 / T10 change only where it adds no fault the audits read: curvecheck (its regions,
# hooks with a ball, counter joins), pathlint (short segments, handles past their meeting, extremes off a node, smooth
# nodes off one line), the weight axis's turns (a curve gaining an extreme or inflection between the Regular and the
# master, through the sparse master), and the f ligatures' sides against the letters set apart. Each glyph is judged
# on its own (a ligature can keep its old drawing while f takes the new one).
def _tpts(g):
    return [[(q.x, q.y, q.type, q.smooth) for q in c.points] for c in g.contours]


def _set_pts(g, P_all):
    from fontTools.pens.pointPen import PointToSegmentPen  # noqa: F401  (ufoLib2 points are set directly)
    for c, P in zip(g.contours, P_all):
        for q, (x, y, t, sm) in zip(c.points, P):
            q.x, q.y = x, y


def _lint_count(g):
    import pathlint as PL
    n = 0
    for segs, closed in PL.contours(g):
        for seg in segs:
            pts = seg[1:]
            if PL.seg_len(seg) < PL.SHORT:
                n += 1
            if seg[0] != "C":
                continue
            p0, c1, c2, p3 = pts
            if PL.handle_past_corner(p0, c1, c2, p3):
                n += 1
            if PL.seg_len(seg) >= PL.EXTREME_MIN:
                n += len(PL.interior_extremes(p0, c1, c2, p3))
    n += sum(1 for f in PL.joint_angles({g.name: g}, [g.name]) if f[0] == "WARNING")
    return n


def _parts_count(g, name, soft=False):
    """T1c: parts.check's rows for this glyph (a branch's true neck, a join's neck, the crotch's leave): the Regular's
    shared joins stay as they are; with soft, plus how far each true neck stands past half its tolerance."""
    import parts as PT
    if name not in PT.EXPECT:
        return 0
    want = PT.EXPECT[name]
    got = sorted(PT.joins_of(g), key=lambda r: r[1])
    if len(got) != len(want):
        return 1 + (5.0 if soft else 0)
    n = 0.0
    for (x, y, d, leave, flat), w in zip(got, sorted(want, reverse=name == "p") if name in "pd" else want):
        if w is None:
            continue
        n += bool(flat)
        if w == PT.NECK_BRANCH:
            tn = PT.true_neck_at(g, x, y, leave)
            if tn is None:
                n += 1 + (5.0 if soft else 0)
                continue
            n += abs(tn - w) > PT.NECK_TOL
            if soft:
                n += max(0.0, abs(tn - w) - 0.5 * PT.NECK_TOL)
            n += leave != PT.LEAVE
        else:
            n += abs(d - w) > 1.2
            if soft:
                n += max(0.0, abs(d - w) - 0.6)
    return n


def _balls_count(g):
    """T1c: the balls the weight engine reads as half rounds on an axis (bold.balls): a terminal redrawn so that its
    ball's ends stand off one upright or level (f: 689 against 700) is read as a stroke instead (audit_bold 55: f's
    ball an upright stroke 88 > 75) or turns the engine to its fallback (y in the Bold)."""
    import bold as _B
    return len(_B.balls(_B.glyph_contours(g)))


def _cc_count(lay, reg, name, hooks):
    P = _tpts(lay[name])
    n = 0
    if name in K.REGIONS:
        _ch, yr, *xr = K.REGIONS[name]
        n += len(K.report(name, P, tuple(yr) + (tuple(xr[0]) if xr else ()))[0])
    for key, yr in hooks.items():
        if key.split("#")[0] == name:
            n += len(K.report(name, P, yr)[0])
    if name in K.SHOULDERS + K.FEET:
        n += sum(1 for _nd, _xy, e in K.shoulder_eases(name, P) if e > K.EASE + K.MASTER_EASE)
    return n


def _turn_count(reg, font, name, layer_pts=None):
    import axis_exact as X
    if name not in reg or not reg[name].contours:
        return 0
    rc = _tpts(reg[name])
    bc = layer_pts if layer_pts is not None else _tpts(font[name])
    if [len(P) for P in rc] != [len(P) for P in bc]:
        return 0
    mid = font.layers["mid"] if "mid" in font.layers else None
    if mid is not None and name in mid and mid[name].contours:
        mc = _tpts(mid[name])
        pairs = [(rc, mc), (mc, bc)]
    else:
        pairs = [(rc, bc)]
    try:
        return sum(len(X.turns(rc, A, C, 12, 20)) for A, C in pairs)
    except Exception:
        return 0


F_LIG = re.compile(r"^(f_.*|fi|fl)$")


def _lig_bad(lay, name):
    """The f ligature's sides against f's left and its last letter's right (audit_charset's test), as a count."""
    try:
        import charset as CH
    except Exception:
        return 0
    if not F_LIG.match(name) or name not in CH.LIGATURES or "f" not in lay:
        return 0
    rest = CH.LIGATURES[name]
    last = rest[0] if rest else "f"
    last = {"i": "idotless", "j": "jdotless"}.get(last, last)

    def side(n):
        g = lay[n]
        xs = [q.x for c in g.contours for q in c.points]
        if not xs:
            return None
        return min(xs), g.width - max(xs)
    a, b, c = side(name), side("f"), side(last) if last in lay else None
    if a is None or b is None or c is None:
        return 0
    return int(abs(a[0] - b[0]) > 1) + int(abs(a[1] - c[1]) > 1)


def guard_master(font, reg, before, layer=None, stem=None):
    """Glyphs in `before` ({name: points}) whose change adds any fault keep their old points. Returns notes.
    C1 (G20): in a master (stem given, default layer) the faults also count the weight axis's thin and monotone
    readings between the Regular and this master (audit_axis.sweep, as the axis audit reads them), a rebound between a
    named terminal's neck and its ball grown over REBOUND_MAX (term_read), and the interpolation kinks the
    interpolatable check reads between the Regular and this master (fontTools)."""
    lay = font.layers[layer] if layer else font.layers.defaultLayer
    hooks = K.hook_regions(reg, font) if layer is None else {}
    kept, held = [], []
    for name, old in before.items():
        if name not in lay:
            continue
        new = _tpts(lay[name])
        if new == old:
            continue
        def counts():
            g = lay[name]
            c = (_cc_count(lay, reg, name, hooks), _lint_count(g),
                 _turn_count(reg, font, name),
                 _lig_bad(lay, name))
            if stem is not None and layer is None:
                c += (_thin_count(reg, font, name, stem), _interp_kinks(reg, lay, name))
            return c
        c1 = counts()
        r1 = _rebound(lay, name) if stem is not None and layer is None else None
        _set_pts(lay[name], old)
        c0 = counts()
        r0 = _rebound(lay, name) if stem is not None and layer is None else None
        grew = r0 is not None and r1 is not None and r1 > max(r0, 0.5) + REBOUND_MAX
        if all(x1 <= x0 for x0, x1 in zip(c0, c1)) and not grew:
            _set_pts(lay[name], new)
            kept.append(name)
            continue
        # C1 (G20): a master solve refused whole is tried at a share of its move (3/4, 1/2, 1/4 of every point's
        # way, whole units); the largest share that reads no fault more than the drawing before (and fewer, if any
        # share does) is kept
        part = None
        if stem is not None and layer is None and name in PARTIAL_OK:
            for k_ in (0.75, 0.5, 0.25):
                mix = [[(int(round(a[0] + (b[0] - a[0]) * k_)), int(round(a[1] + (b[1] - a[1]) * k_))) + tuple(a[2:])
                        for a, b in zip(A, Bp)] for A, Bp in zip(old, new)]
                _set_pts(lay[name], mix)
                ck = counts()
                rk = _rebound(lay, name)
                gk = r0 is not None and rk is not None and rk > max(r0, 0.5) + REBOUND_MAX
                if all(x1 <= x0 for x0, x1 in zip(c0, ck)) and not gk and (part is None or sum(ck) < part[1]):
                    part = (k_, sum(ck), mix, ck, rk)
                    if sum(ck) < sum(c0):
                        break
            _set_pts(lay[name], old)
        if part is not None:
            _set_pts(lay[name], part[2])
            PARTIAL[name] = part[0]
            kept.append(f"{name} at {part[0]:.2f} of its move {c0}>{part[3]}" + (f" rebound {r0:.1f}>{part[4]:.1f}" if r0 is not None else ""))
            continue
        held.append(f"{name} {c0}>{c1}" + (f" rebound {r0:.1f}>{r1:.1f}" if grew else ""))
        LAST_HELD.append(name)
    part_ = [k for k in kept if " of its move" in k]
    return [f"guard{' ' + layer if layer else ''}: kept {len(kept)}{' (' + '; '.join(part_) + ')' if part_ else ''}; "
            f"held {', '.join(held) or 'none'}"]


PARTIAL_OK = {"g", "gstroke", "J", "Jstroke"}   # C1 build 1: a share only for G20's g and the Jstroke kink (others held whole, as T1d)
PARTIAL = {}        # C1: name -> the share of its master solve the guard kept (its holders take the same share)
REBOUND_MAX = 2.0   # C1 (G20): a master's neck-to-ball rebound may not grow more than this (solve_named's own rule)
_REG_VF = {}


def _reg_vf(reg):
    """The Regular as the variable font (and the axis audit) has it: struck glyphs as letter and strokes."""
    if _REG_VF.get("id") != id(reg):
        import overlap as OV
        _REG_VF.clear()
        _REG_VF["id"], _REG_VF["f"] = id(reg), OV.vf_source(reg)
    return _REG_VF["f"]


def _thin_count(reg, font, name, stem):
    """C1 (G20): audit_axis's thin and monotone failures for one glyph between the Regular and this master."""
    import audit_axis as AX
    import bold as B
    import weightaxis as W
    rv = _reg_vf(reg)
    if name not in rv or not rv[name].contours or name not in font:
        return 0
    fails = {k: [] for k in ("moved", "turns", "crossings", "counter", "drift", "symmetry", "mirror", "seam", "thin",
                             "monotone", "composite")}
    try:
        if stem > B.REG_STEM:
            v = B.vector(stem)
            mids = font.layers["mid"] if "mid" in font.layers else {}
            tm = (dict(B.axis_map(stem))[B.MID_WEIGHT] - B.REG_STEM) / (stem - B.REG_STEM)
            ts = [(W.short(w), (st - B.REG_STEM) / (stem - B.REG_STEM)) for w, st in B.axis_map(stem, AX.STOPS)]
            w_of = lambda t: W.short(round(W.weight(B.REG_STEM + t * (stem - B.REG_STEM), stem), 1))   # noqa: E731
            AX.sweep([rv[name]], {name: font[name]}, {name: mids[name]} if name in mids else {}, ts, tm,
                     lambda t: LD.TIP * (1 + (v["tip"] - 1) * t), fails, w_of=w_of)
        else:
            lv = B.vector(B.LIGHT_STEM)
            lts = [(w, (B.REG_STEM - st) / (B.REG_STEM - B.LIGHT_STEM)) for w, st in B.axis_map(B.STEM, AX.LIGHT_STOPS)]
            w_of = lambda t: W.short(round(W.weight(B.REG_STEM - t * (B.REG_STEM - B.LIGHT_STEM)), 1))   # noqa: E731
            AX.sweep([rv[name]], {name: font[name]}, {}, lts, 1, lambda t: LD.TIP * (1 + (lv["tip"] - 1) * t), fails,
                     lighter=True, w_of=w_of)
    except Exception:       # noqa: BLE001
        return 0
    return len(fails["thin"]) + len(fails["monotone"])


def _interp_kinks(reg, lay, name):
    """C1: the kinks fontTools' interpolatable check reads for one glyph between the Regular and this master (the
    standing audit's interp.txt compares the UFOs so)."""
    from fontTools.varLib import interpolatable as I
    if name not in reg or name not in lay:
        return 0
    try:
        return sum(1 for p in I.test_gen([reg.layers.defaultLayer, lay], glyphs=[name], names=["r", "m"],
                                         ignore_missing=True) if p[1].get("type") == "kink")
    except Exception:       # noqa: BLE001
        return 0


def _rebound(lay, name):
    """C1 (G20): a named terminal's neck-to-ball rebound (term_read), or None."""
    spec = TERM_SPECS.get(name)
    if spec is None or name not in lay:
        return None
    G = _gl_pts(lay[name])
    ci, tip = spec["ci"], spec["tip"]
    if ci >= len(G) or tip >= len(G[ci]) or not G[ci][tip][2]:
        return None
    try:
        stem, hair = class_metrics(lay, spec.get("klass", "lc"))
        r = term_read(G, ci, tip, stem, hair, spec.get("walk", 3.5))
    except Exception:       # noqa: BLE001
        return None
    return None if r is None else r["rebound"]


CARRIED = {}       # T1d: base -> the glyphs a solve was carried to (arcs.carry), this master's pass
LAST_HELD = []     # T1d: the glyphs guard_master held, this call


def master_pass(font, weight, stem, reg=None):
    """T8 (and T10) on a finished master (bold.bold_font, before its kerning): weight 300 or 800; every changed
    glyph then passes guard_master or keeps its drawing. T1d: MASTER_SKIP glyphs take no solve, and a base the guard
    holds takes its holders back with it (a holder follows its base)."""
    notes = []
    refused = set()
    for layer in (None, "mid"):
        if layer and not ("mid" in font.layers and len(font.layers["mid"])):
            continue
        lay = font.layers[layer] if layer else font.layers.defaultLayer
        before = {g.name: _tpts(g) for g in lay if g.contours}
        st = stem if layer is None else (stem + 78) / 2
        mt = None
        if layer:                            # T1c: the mid layer holds no n or o; its stem and hairline are halfway
            dl = font.layers.defaultLayer     # between the master's and the Regular's (as its stem is)
            mt = lambda k, _d=dl: tuple((a + b) / 2 for a, b in zip(class_metrics(_d, k),
                                                                     class_metrics(reg.layers.defaultLayer, k)))
        CARRIED.clear()
        del LAST_HELD[:]
        notes += [f"T10{' mid' if layer else ''} " + x for x in named_terminals(font, layer=layer, stem=st, weight=weight,
                                                                                metrics=mt, regfont=reg)]
        notes += [f"T8{' mid' if layer else ''} " + x for x in
                  ball_joins(font, layer=layer, stem=st, names={g.name for g in lay if not MASTER_SKIP.match(g.name)})]
        if reg is not None:
            PARTIAL.clear()
            after_ = {n: _tpts(lay[n]) for n, P in before.items() if _tpts(lay[n]) != P}
            notes += guard_master(font, reg, {n: P for n, P in before.items() if _tpts(lay[n]) != P}, layer,
                                  stem=stem if layer is None else None)
            for b_, k_ in PARTIAL.items():          # C1: the holders of a base kept at a share take that share too
                mixed = []
                for h_ in sorted(CARRIED.get(b_, ())):
                    if h_ in after_ and h_ in before and h_ in lay:
                        mix = [[(int(round(a[0] + (c[0] - a[0]) * k_)), int(round(a[1] + (c[1] - a[1]) * k_))) + tuple(a[2:])
                                for a, c in zip(A, C)] for A, C in zip(before[h_], after_[h_])]
                        _set_pts(lay[h_], mix)
                        if h_ in LAST_HELD:
                            LAST_HELD.remove(h_)
                        mixed.append(h_)
                notes.append(f"holders at {b_}'s share {k_:.2f}: {', '.join(mixed) or 'none'}")
            # C1: a holder the guard refuses takes its base (and the base's other holders) back with it, so a holder
            # never stands on a different drawing of its part than its base (Bold Jstroke's interpolation kink: J)
            for b_, hs_ in list(CARRIED.items()):
                if b_ not in LAST_HELD and any(h_ in LAST_HELD for h_ in hs_):
                    LAST_HELD.append(b_)
                    if b_ in before and b_ in lay and _tpts(lay[b_]) != before[b_]:
                        _set_pts(lay[b_], before[b_])
                    notes.append(f"base back with its held holder: {b_} ({', '.join(sorted(h_ for h_ in hs_ if h_ in LAST_HELD))})")
            back = []
            for b_ in list(LAST_HELD):
                for h_ in sorted(CARRIED.get(b_, ())):
                    if h_ in before and h_ in lay and _tpts(lay[h_]) != before[h_]:
                        _set_pts(lay[h_], before[h_])
                        back.append(f"{h_} (with {b_})")
            notes.append(f"holders back with their held base{' mid' if layer else ''}: {', '.join(back) or 'none'}")
            if layer is None:                  # T1d: a glyph whose master solve is refused keeps the drawing before in
                refused = set(LAST_HELD) | {b.split(" (with")[0] for b in back}   # the mid layer too
            else:
                mb_ = []
                for n_ in sorted(refused):
                    if n_ in before and n_ in lay and _tpts(lay[n_]) != before[n_]:
                        _set_pts(lay[n_], before[n_])
                        mb_.append(n_)
                notes.append(f"mid: back with the master's refused solve: {', '.join(mb_) or 'none'}")
    return notes


# ------------------------------------------------------------------------------------------------ T10 (0.93): named terminals
# T1b (owner via the conductor, 2026-12-08): the terminals the join ramp (T8) could not reach within 8 units are
# redrawn inside their terminal REGION (from about 1.5 stems before the neck to the tip): every point there may move
# up to TERM_MOVE, the tip TERM_TIP, an extreme that sets a sidebearing TERM_SIDE; the ball's diameter is held to
# TERM_BALL. The shape is solved against the terminal's reading (as r093 A1 reads it: the thickness profile along
# the stroke's axis from the tip, the ball, the neck, a rebound between them, and the tightest turn on the walked
# outline over the ball's own turn), with each glyph's targets in TERM_SPECS. Smooth nodes keep their handles on
# one line (a node's two handles turn together); no node is added.
TERM_MOVE = 25.0
TERM_TIP = 10.0
TERM_SIDE = 4.0
TERM_BALL = 2.0


def _mseg(P):
    """Segments of a closed contour of (x, y, type, smooth): [(i, (h1, h2) or (), j)] with point indices."""
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2]]
    out = []
    for k, i in enumerate(on):
        j = on[(k + 1) % len(on)]
        hs = tuple((i + d) % n for d in range(1, (j - i) % n))
        out.append((i, hs, j))
    return out


def _ctrl(P, sg):
    i, hs, j = sg
    a, b = np.array(P[i][:2], float), np.array(P[j][:2], float)
    if len(hs) == 2:
        return np.array([a, P[hs[0]][:2], P[hs[1]][:2], b], float)
    return np.array([a, a + (b - a) / 3, a + 2 * (b - a) / 3, b], float)


def _bz(C, t):
    t = np.asarray(t)[:, None]
    u = 1 - t
    return u ** 3 * C[0] + 3 * u * u * t * C[1] + 3 * u * t * t * C[2] + t ** 3 * C[3]


def _bd1(C, t):
    t = np.asarray(t)[:, None]
    u = 1 - t
    return 3 * u * u * (C[1] - C[0]) + 6 * u * t * (C[2] - C[1]) + 3 * t * t * (C[3] - C[2])


def _bd2(C, t):
    t = np.asarray(t)[:, None]
    return 6 * (1 - t) * (C[2] - 2 * C[1] + C[0]) + 6 * t * (C[3] - 2 * C[2] + C[1])


def _bk(C, t):
    d1, d2 = _bd1(C, t), _bd2(C, t)
    n = np.hypot(d1[:, 0], d1[:, 1])
    return (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / np.maximum(n ** 3, 1e-12)


def _poly_all(G, step=2.0):
    polys = []
    for P in G:
        pts = []
        for sg in _mseg(P):
            C = _ctrl(P, sg)
            L = float(np.sum(np.hypot(*np.diff(_bz(C, np.linspace(0, 1, 9)), axis=0).T)))
            m = max(2, int(math.ceil(L / step)))
            pts.append(_bz(C, np.linspace(0, 1, m + 1)[:-1]))
        polys.append(np.vstack(pts))
    return polys


def _winding(polys, Q):
    """Winding numbers of points Q (k x 2) in the polygons."""
    w = np.zeros(len(Q), int)
    for Pp in polys:
        x, y = Pp[:, 0][None], Pp[:, 1][None]
        x2, y2 = np.roll(Pp[:, 0], -1)[None], np.roll(Pp[:, 1], -1)[None]
        qx, qy = Q[:, 0][:, None], Q[:, 1][:, None]
        up = (y <= qy) & (y2 > qy)
        dn = (y > qy) & (y2 <= qy)
        cr = (x2 - x) * (qy - y) - (qx - x) * (y2 - y)
        w += np.sum(up & (cr > 0), axis=1) - np.sum(dn & (cr < 0), axis=1)
    return w


def _walk(P, segs, k_tip, direction, length, step=1.0):
    """Samples (point, tangent, seg k) along the contour from the end of segs[k_tip], forward or backward."""
    n = len(segs)
    pts, tans, ks = [], [], []
    acc, k = 0.0, 0
    prev = np.array(P[segs[k_tip][2]][:2], float)
    while acc < length and k < 2 * n:
        kk = (k_tip + 1 + k) % n if direction > 0 else (k_tip - k) % n
        C = _ctrl(P, segs[kk])
        L = float(np.sum(np.hypot(*np.diff(_bz(C, np.linspace(0, 1, 17)), axis=0).T)))
        m = max(2, int(math.ceil(L / step)))
        ts = np.linspace(0, 1, m + 1)[1:] if direction > 0 else np.linspace(1, 0, m + 1)[1:]
        Bp, Dp = _bz(C, ts), _bd1(C, ts)
        for p, d in zip(Bp, Dp):
            acc += float(np.hypot(*(p - prev)))
            prev = p
            pts.append(p)
            tans.append(d / max(np.hypot(*d), 1e-12))
            ks.append(kk)
            if acc >= length:
                break
        k += 1
    return np.array(pts), np.array(tans), ks


def term_read(G, ci, tip, stem, hair, walk_st=3.5, step=1.0, want=None):
    """The terminal's reading (A1's): G all contours [(x, y, type, smooth)], ci the contour, tip its tip node's point
    index. Returns a dict: ball, neck_hair, rebound, pinch (kmax over the ball's turn), g2, aspect, profile."""
    P = G[ci]
    segs = _mseg(P)
    k_tip = next(k for k, sg in enumerate(segs) if sg[2] == tip)
    polys = _poly_all(G, 2.0)
    Bs = np.vstack(_poly_all(G, step))
    L = walk_st * stem
    profs, used = [], set()
    tipp = np.array(P[tip][:2], float)
    for dr in (+1, -1):
        pts, tans, ks = _walk(P, segs, k_tip, dr, L, step)
        used |= set(ks)
        if not len(pts):
            profs.append(None)
            continue
        nrm = np.stack([-tans[:, 1], tans[:, 0]], axis=1)
        flip = _winding(polys, pts + nrm * 1.5) == 0
        nrm[flip] *= -1
        d = Bs[None, :, :] - pts[:, None, :]
        dn = np.einsum("kij,kj->ki", d, nrm)
        dd = np.einsum("kij,kij->ki", d, d)
        ok = (dn > 1e-6) & (dd > 0.25)
        r = np.where(ok, dd / np.where(ok, 2 * dn, 1.0), np.inf).min(axis=1)
        good = np.isfinite(r)
        ctr = pts + nrm * r[:, None]
        profs.append((pts[good], 2 * r[good], ctr[good]))
    grids = []
    for pr in profs:
        if pr is None or len(pr[0]) < 3:
            continue
        c = pr[2]
        s = np.concatenate([[np.hypot(*(c[0] - tipp))], np.hypot(*np.diff(c, axis=0).T)]).cumsum()
        o = np.argsort(s, kind="stable")
        s_, th_ = s[o], pr[1][o]
        grid = np.arange(0, s_[-1] + 1e-9, 5.0)
        grids.append((grid, np.interp(grid, s_, th_)))
    if not grids:
        return None
    smax = min(g[0][-1] for g in grids)
    grid = np.arange(0, smax + 1e-9, 5.0)
    th = np.mean([np.interp(grid, g[0], g[1]) for g in grids], axis=0)
    if len(th) < 4:
        return None
    k_ball = int(np.argmax(th[: max(3, len(th) // 2)]))
    after = th[k_ball:]
    k_neck = k_ball + int(np.argmin(after[: max(2, int(len(after) * 0.85))]))
    neck = float(th[k_neck])
    cands = [(t_, c_) for pr in profs if pr is not None for t_, c_ in list(zip(pr[1], pr[2]))[: max(5, int(len(pr[1]) * 0.4))]]
    bth, bctr = max(cands, key=lambda z: z[0])
    seg2 = th[k_ball:k_neck + 1]
    reb = max([float(seg2[i] - np.min(seg2[:i])) for i in range(1, len(seg2))] or [0.0])
    mid = (bth + neck) / 2
    ax = tipp - bctr
    ax = ax / max(np.hypot(*ax), 1e-9)
    pp = np.array([-ax[1], ax[0]])
    bp = np.array([q for pr in profs if pr is not None for q, t_ in zip(pr[0], pr[1]) if t_ >= mid and np.hypot(*(q - bctr)) < bth])
    asp = float(np.ptp(bp @ ax) / max(np.ptp(bp @ pp), 1e-6)) if len(bp) > 3 else None
    kmax = 0.0
    ts = np.linspace(0, 1, 41)
    for kk in used:
        if len(segs[kk][1]) == 2:
            kmax = max(kmax, float(np.max(np.abs(_bk(_ctrl(P, segs[kk]), ts)))))
    g2 = 1.0
    n = len(segs)
    for kk in used:
        a_, b_ = segs[kk], segs[(kk + 1) % n]
        if (kk + 1) % n not in used and (kk - 1) % n not in used:
            continue
        if len(a_[1]) == 2 and len(b_[1]) == 2:
            Ca, Cb = _ctrl(P, a_), _ctrl(P, b_)
            ta, tb = Ca[3] - Ca[2], Cb[1] - Cb[0]
            if np.hypot(*ta) < 1e-9 or np.hypot(*tb) < 1e-9:
                continue
            cosang = float(np.dot(ta, tb) / (np.hypot(*ta) * np.hypot(*tb)))
            if cosang > math.cos(math.radians(2)):
                k1, k2 = abs(float(_bk(Ca, [1.0])[0])), abs(float(_bk(Cb, [0.0])[0]))
                g2 = max(g2, max(k1, k2) / max(min(k1, k2), 1e-6))
    return {"ball": float(bth), "neck": neck, "neck_hair": neck / hair, "rebound": reb,
            "pinch": kmax / (2 / bth), "g2": g2, "aspect": asp, "th": th}


def _gl_pts(g):
    return [[(q.x, q.y, q.type, bool(q.smooth)) for q in c.points] for c in g.contours]


def class_metrics(lay, klass="lc"):
    """(stem, hair) as A1 reads them: lc / punct n's stem and o's top; fig H's stem and zero's top."""
    stem, hair = lc_metrics(lay)
    if klass != "fig":
        return stem, hair
    return lc_metrics(lay, "H", "zero", 0.3)


def lc_metrics(lay, sname="n", oname="o", at=None):
    """(stem, hair) of the lower case as A1 reads them: n's stem at half the x-height, o's top."""
    def runs(name, v, axis):
        G = _gl_pts(lay[name])
        polys = _poly_all(G, 1.0)
        xs = []
        for Pp in polys:
            a, b = (Pp[:, 1], Pp[:, 0]) if axis == "h" else (Pp[:, 0], Pp[:, 1])
            a2, b2 = np.roll(a, -1), np.roll(b, -1)
            m = (a <= v) != (a2 <= v)
            xs += list(b[m] + (v - a[m]) * (b2[m] - b[m]) / (a2[m] - a[m]))
        xs = sorted(xs)
        return [(xs[i], xs[i + 1]) for i in range(0, len(xs) - 1, 2)]
    if at is None:
        y_ = 0.5 * max(q[1] for P in _gl_pts(lay["x"]) for q in P)
    else:
        y_ = at * max(q[1] for P in _gl_pts(lay["H"]) for q in P)
    r = runs(sname, y_, "h")
    stem = r[0][1] - r[0][0]
    G = _gl_pts(lay[oname])
    xs = [q[0] for P in G for q in P]
    r2 = runs(oname, (min(xs) + max(xs)) / 2, "v")
    return stem, r2[-1][1] - r2[-1][0]


def _region_vars(P, nodes):
    """Per region node: (index, prev handle or None, next handle or None, kind) with kind 'smooth2' (both handles,
    turn together), 'lineL' / 'lineR' (a smooth node at a line: the handle stays on the line), 'corner'."""
    n = len(P)
    out = []
    for i in nodes:
        hp = (i - 1) % n if P[(i - 1) % n][2] is None else None
        hn = (i + 1) % n if P[(i + 1) % n][2] is None else None
        if P[i][3] and hp is not None and hn is not None:
            kind = "smooth2"
        elif P[i][3] and hp is None and hn is not None:
            kind = "lineL"
        elif P[i][3] and hn is None and hp is not None:
            kind = "lineR"
        else:
            kind = "corner"
        out.append((i, hp, hn, kind))
    return out


def _rot(v, a):
    c, s_ = math.cos(a), math.sin(a)
    return np.array([v[0] * c - v[1] * s_, v[0] * s_ + v[1] * c])


def _apply_region(P, rv, x, tip):
    """New contour points from the variable vector x (see _nvars)."""
    Q = [list(q) for q in P]
    k = 0
    n = len(P)
    for i, hp, hn, kind in rv:
        dx, dy = x[k], x[k + 1]
        k += 2
        a = x[k]
        sp, sn = x[k + 1], x[k + 2]
        k += 3
        node0 = np.array(P[i][:2], float)
        node = node0 + (dx, dy)
        Q[i][0], Q[i][1] = node
        if kind == "lineL":                  # the handle after the node on the line from the point before
            prev = np.array(Q[(i - 1) % n][:2], float)
            u = node - prev
            u = u / max(np.hypot(*u), 1e-9)
            L = np.hypot(*(np.array(P[hn][:2]) - node0)) * sn
            Q[hn][0], Q[hn][1] = node + u * L
            continue
        if kind == "lineR":
            nxt = np.array(Q[(i + 1) % n][:2], float)
            u = node - nxt
            u = u / max(np.hypot(*u), 1e-9)
            L = np.hypot(*(np.array(P[hp][:2]) - node0)) * sp
            Q[hp][0], Q[hp][1] = node + u * L
            continue
        for h, sc in ((hp, sp), (hn, sn)):
            if h is None:
                continue
            v = (np.array(P[h][:2], float) - node0) * sc
            Q[h][0], Q[h][1] = node + _rot(v, a)
    return [tuple(q) for q in Q]


def _nvars(rv):
    return 5 * len(rv)


def _seg_quality(P, segs_idx):
    """Interior extremes on curves of 40 units or more, and inflections, over the given segments."""
    segs = _mseg(P)
    ext = inf = 0
    for k in segs_idx:
        sg = segs[k]
        if len(sg[1]) != 2:
            continue
        C = _ctrl(P, sg)
        ts = np.linspace(0.03, 0.97, 60)
        D = _bd1(C, ts)
        L = float(np.sum(np.hypot(*np.diff(_bz(C, np.linspace(0, 1, 17)), axis=0).T)))
        if L >= 40:
            for ax in (0, 1):
                ext += int(np.sum(np.sign(D[:-1, ax]) * np.sign(D[1:, ax]) < 0))
        kk = _bk(C, ts)
        kk = kk[np.abs(kk) > 2e-4]
        inf += int(np.sum(np.sign(kk[:-1]) * np.sign(kk[1:]) < 0))
    return ext, inf


def redraw_terminal(G, ci, tip, nodes, stem, hair, spec, move=TERM_MOVE, maxfev=2500, faults=None, faults0=None):
    """Solve the terminal REGION `nodes` of contour ci (tip node `tip`) against spec's targets. Returns
    (new G with integer points or None, reading before, reading after)."""
    from scipy.optimize import minimize
    P0 = G[ci]
    P = [tuple(q) if i not in spec.get("init", {}) else (float(spec["init"][i][0]), float(spec["init"][i][1])) + tuple(q[2:])
         for i, q in enumerate(P0)]
    ws = spec.get("walk", 3.5)
    r0 = term_read(G, ci, tip, stem, hair, ws)
    G = [P if j == ci else G[j] for j in range(len(G))]
    if r0 is None:
        return None, None, None
    rv = _region_vars(P, nodes)
    segs = _mseg(P)
    touched = [k for k, sg in enumerate(segs) if sg[0] in nodes or sg[2] in nodes]
    ext0, inf0 = _seg_quality(P0, touched)
    xs0 = [q[0] for Q in G for q in Q]
    xmin0, xmax0 = min(xs0), max(xs0)
    ball_t = spec.get("ball", r0["ball"])
    p_aim = spec.get("pinch", 1.5)
    nlo, nhi = spec.get("neck", (None, None))
    alo, ahi = spec.get("aspect", (None, None))
    mv = {i: (TERM_TIP if i == tip else move) for i in nodes}
    for i in spec.get("lock", ()):
        mv[i] = 0.0                          # the node stays; its handles may turn and scale
    for i, r_ in spec.get("room", {}).items():
        mv[i] = min(mv[i], r_)
    lo = []
    hi = []
    for i, hp, hn, kind in rv:
        m_ = mv[i]
        # an extreme (handles level or upright) keeps its handles' direction
        hs_ = [h for h in (hp, hn) if h is not None]
        ax_ = any(min(abs(P[h][0] - P[i][0]), abs(P[h][1] - P[i][1])) < 0.02 * max(1.0, math.hypot(P[h][0] - P[i][0], P[h][1] - P[i][1])) for h in hs_)
        r_ = 0.0 if ax_ else 0.35
        if m_ == 0.0 and P[i][3] and kind != "smooth2":
            r_ = 0.0
        lo += [-m_, -m_, -r_, 0.4, 0.4]
        hi += [m_, m_, r_, 1.8, 1.8]
    x0 = np.zeros(_nvars(rv))
    for k in range(len(rv)):
        x0[5 * k + 3] = x0[5 * k + 4] = 1.0

    def cost(x, final=False):
        Q = _apply_region(P, rv, x, tip)
        G2 = [Q if j == ci else G[j] for j in range(len(G))]
        r = term_read(G2, ci, tip, stem, hair, ws)
        if r is None:
            return 1e6, None
        c = 0.0
        c += 60 * max(0.0, r["pinch"] - p_aim) ** 2
        if nlo is not None:
            nw_ = spec.get("neckw", 400)
            c += nw_ * max(0.0, nlo - r["neck_hair"]) ** 2 + nw_ * max(0.0, r["neck_hair"] - nhi) ** 2
        else:
            c += 400 * max(0.0, r0["neck_hair"] - 0.01 - r["neck_hair"]) ** 2
        c += 2 * max(0.0, r["rebound"] - 0.5) ** 2
        c += 4 * max(0.0, abs(r["ball"] - ball_t) - 1.5) ** 2
        if alo is not None and r["aspect"] is not None:
            c += 200 * max(0.0, alo - r["aspect"]) ** 2 + 200 * max(0.0, r["aspect"] - ahi) ** 2
        c += spec.get("g2w", 0.5) * max(0.0, min(r["g2"], 10.0) - 1.5) ** 2
        ext, inf = _seg_quality(Q, touched)
        for i_, j_ in spec.get("align", ()):    # a half round: its two ends on one upright
            c += 20 * max(0.0, abs(Q[i_][0] - Q[j_][0]) - 3.0) ** 2
        for i_ in spec.get("hold_y", ()):       # a height that stays (a top extreme)
            c += 20 * max(0.0, abs(Q[i_][1] - P0[i_][1]) - 1.0) ** 2
        if spec.get("convex"):                 # these curves turn one way only
            c += 30 * _seg_quality(Q, [k for k, sg in enumerate(segs) if sg[0] in spec["convex"]])[1]
        c += 20 * max(0, ext - ext0) + 20 * max(0, inf - inf0)
        if faults is not None:                 # T1c: the audits' faults (curvecheck, pathlint) this drawing adds
            c += 50 * max(0, faults(G2) - f0)
        if spec.get("keep_balls"):             # T1c: every ball the weight engine reads stays a ball it reads
            import bold as _B
            c += 50 * max(0, nb0 - len(_B.balls(G2)))
        for i in range(len(P)):
            d = math.hypot(Q[i][0] - P0[i][0], Q[i][1] - P0[i][1])
            lim = mv.get(i, move)
            c += 5 * max(0.0, d - lim) ** 2 + 2e-4 * d * d
        xs = [q[0] for j, Qj in enumerate(G2) for q in Qj]
        c += 20 * max(0.0, abs(min(xs) - xmin0) - TERM_SIDE + 0.5) ** 2 + 20 * max(0.0, abs(max(xs) - xmax0) - TERM_SIDE + 0.5) ** 2
        return c, r
    f0 = (faults(G) if faults0 is None else faults0) if faults is not None else 0
    bnds = list(zip(lo, hi))
    if spec.get("keep_balls"):
        import bold as _B
        nb0 = spec.get("balls0", len(_B.balls(G)))
    f_ = lambda x: cost(x)[0]                                                   # noqa: E731
    if spec.get("de"):
        from scipy.optimize import differential_evolution
        res = differential_evolution(f_, bnds, seed=1, maxiter=spec["de"], popsize=12, tol=1e-6, polish=False,
                                     x0=x0, init="sobol")
        xb = res.x
    else:
        xb = x0
    best = minimize(f_, xb, method="Powell", bounds=bnds, options={"maxfev": maxfev, "xtol": 0.05, "ftol": 1e-5})
    rng = np.random.default_rng(7)
    for _k in range(spec.get("restarts", 0)):              # a few restarts about the best, deterministic
        span = (np.array(hi) - np.array(lo)) * 0.15
        xs_ = np.clip(best.x + rng.uniform(-1, 1, len(x0)) * span, lo, hi)
        b2 = minimize(f_, xs_, method="Powell", bounds=bnds, options={"maxfev": maxfev, "xtol": 0.05, "ftol": 1e-5})
        if b2.fun < best.fun:
            best = b2
    Q = _apply_region(P, rv, best.x, tip)
    Q = [(float(round(q[0])), float(round(q[1])), q[2], q[3]) for q in Q]
    Q = _snap_smooth(Q, nodes)
    G2 = [Q if j == ci else G[j] for j in range(len(G))]
    r1 = term_read(G2, ci, tip, stem, hair, ws)
    return G2, r0, r1


def _snap_smooth(Q, nodes):
    """T1c: rounding to whole units turns a smooth node's short handle off its long one's line (y's node 58: 3.6
    degrees, curvecheck allows 2). The shorter handle takes the whole-unit point within 2 units of it that lies most
    nearly on the longer one's line."""
    Q = list(Q)
    n = len(Q)
    for i in nodes:
        if not (Q[i][2] and Q[i][3]):
            continue
        a, b = (i - 1) % n, (i + 1) % n
        if Q[a][2] or Q[b][2]:
            continue
        la = math.hypot(Q[a][0] - Q[i][0], Q[a][1] - Q[i][1])
        lb = math.hypot(Q[b][0] - Q[i][0], Q[b][1] - Q[i][1])
        if min(la, lb) < 1:
            continue
        lng, sh = (a, b) if la >= lb else (b, a)
        ux, uy = Q[i][0] - Q[lng][0], Q[i][1] - Q[lng][1]
        L = math.hypot(ux, uy)
        ux, uy = ux / L, uy / L

        def off(x, y):
            vx, vy = x - Q[i][0], y - Q[i][1]
            return abs(math.degrees(math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)))
        x0, y0 = Q[sh][0], Q[sh][1]
        best = min(((off(x0 + dx, y0 + dy), abs(dx) + abs(dy), x0 + dx, y0 + dy)
                    for dx in range(-2, 3) for dy in range(-2, 3)
                    if math.hypot(x0 + dx - Q[i][0], y0 + dy - Q[i][1]) >= 1))
        if best[0] < off(x0, y0) - 1e-9:
            Q[sh] = (float(best[2]), float(best[3])) + tuple(Q[sh][2:])
    return Q


# The named terminals (Regular point numbers; the masters keep the Regular's structure). nodes: the REGION's nodes;
# tip: the tip node (A1's probe); walk: the reading's walk in stems; klass: the stem and hairline read (lc, fig);
# move: the region's bound (25; 8 where only the join is solved); pinch / neck / aspect: the targets; ball: the
# diameter (held when absent); lock: nodes that stay (their handles may turn); convex: curves that turn one way;
# follow: the start drawn from another glyph's part; de: a global search's generations before the local solve.
TERM_SPECS = {
    "y": dict(ci=0, tip=61, nodes=[55, 58, 61, 64, 67], walk=6.0, pinch=1.4, follow="j", de=30, audit=True,
              audit_nodes=[55, 58, 61, 64, 67, 70], audit_move=12.0, audit_restarts=3,
              # T1d (G19): the Light's region starts where the engine draws the redrawn Regular's (build 1's 1.45,
              # clean), on the master drawn from the y before, aimed at 1.3 (trials, A1: 5.65 > 1.31, ball 69.4 > 67.2,
              # curvecheck clean; at the default 1.4 it read 1.62)
              m_300=dict(init_new=list(range(54, 69)), pinch=1.3)),
              # the Bold y (G19) stays the drawing before (baseline): no master solve met pinch <= 2.0 with its ball no
              # wider than tall and within 2 of its diameter, curvecheck clean, from a start the build can make: from
              # the drawing before alone the solve grew a rebound (3.9) or read 19; from the engine's drawing of the
              # redrawn y (init_new, aspect >= 1.05, 3 restarts) it read 2.34 with 3 curvecheck faults (guard held).
              # A start from T1c build 1's finished Bold tail met all (A1 1.93, ball 115.7, aspect 1.29; T1d trial yB4).
    # r: not redrawn (T1c). Its neck (0.73 of the hairline, 39 units) is the branch's true neck at the crotch (189, 446),
    # which parts.py holds at ladder.NECK 39 +- 0.6 (NECK_BRANCH). Every solve that reached 0.95-0.99 moved the arm's
    # underside and read 50 there (parts: 1 error); with the branch held, the best reached 0.78. Open for the owner.
    # g's ear (T1c): the far side (34) moves with the neck's corner (37), the outer curves (25, 34) turn one way only,
    # the neck weighted 3000 (trial: neck 0.71 > 0.95, pinch 1.51 > 1.58, G2 2.24 > 1.48, no rebound). T1b's solve over
    # 22, 25, 28, 37 alone reached 0.93 with a rebound of 8.8.
    "g": dict(ci=0, tip=31, nodes=[22, 25, 28, 34, 37], walk=3.0, pinch=1.4, neck=(0.95, 1.08), neckw=3000,
              convex=[25, 34], de=40,
              # T1d: in the masters (drawn from the g before, G16) the solve counts the audits' faults (the audit pass);
              # the Bold's region moves 12 at most. Without these both masters' solves added a handle past its meeting
              # and an axis turn, the guard held them, and the Bold g then thinned from the Regular's thicker ear
              # (audit_axis thin: g, gstroke at 733-800). Trials: Light neck 0.81 > 1.00, Bold 0.76 > 0.94, clean.
              audit="masters", m_800=dict(move=12.0)),
    # 2: the neck from the arch's two nodes and the outer curve's handle at the top (6 stays, its handle shortens:
    # the far side of the stroke), the neck weighted over the pinch (T1b: neck 0.84 > 0.97, pinch 1.31 held; the
    # inner nodes alone gave 0.98 at pinch 1.62, the DE search over 15-24 thinned it to 0.75)
    "two": dict(ci=0, tip=12, nodes=[6, 21, 24], lock=[6], walk=3.5, klass="fig", pinch=1.4, neck=(0.97, 1.08),
                neckw=3000, restarts=3),
    # f: not redrawn (T1c). Its solve (pinch 2.93 > 1.47) lowers the ball's left end (31: 700 > 689) off the level of
    # its right (37: 700), so the weight engine reads the ball as an upright stroke (audit_bold 55: 88 > 75 against
    # 62.1) and as a hook with a ball in every f ligature (f_f_t's Bold node 32 1.44x). Held level (keep_balls), the
    # best reached 3.00 (28, 31, 34) or 2.00 still off level (with 37). Open for the owner.
    # the join only (8 units): j's tail (met in the Regular and the Light; the Bold's inner turn). T1c: six, nine,
    # eng, the cedilla and ƒ's top left out: their Regular solves (2.08 > 1.39, 1.44 > 1.30, 1.98 > 1.40,
    # 1.62 > 1.46) moved the Bold engine's drawing far more than the Regular (6 and 9: a rebound of 19 and a kink
    # at 800; ŋ: ball 113 > 128; the cedilla's ball 112 > 102; ƒ: advance 718 > 686, ball 111 > 93)
    "j": dict(ci=0, tip=25, nodes=[19, 22], walk=6.0, pinch=1.4, move=8.0, restarts=2),
}
# y's tail follows j's: j's inner curve (from its tail's lowest inner point to the ball's top) mapped onto y by the
# affine map that takes j's ball (its top, outer side and the tail's lowest point) onto y's; the lowest inner point
# and the ball's top keep level handles (extremes). Point numbers: j 18-24 (j's 25 the ball top, 28 its side, 0 the
# bottom), y 54-60 (61, 64, 67).
FOLLOW = {"y": ("j", (25, 28, 0), (61, 64, 67), dict(zip(range(54, 61), range(18, 25))), (54, 55, 56), (60,))}


def _follow_init(lay, name, P):
    src, (a, b, c), (A, B, C), mp, level, tip_in = FOLLOW[name]
    if src not in lay or not lay[src].contours:
        return {}
    S = _gl_pts(lay[src])[0]
    if len(S) <= max(mp.values()) or len(P) <= max(mp):
        return {}
    X = np.array([S[a][:2], S[b][:2], S[c][:2]], float)
    Y = np.array([P[A][:2], P[B][:2], P[C][:2]], float)
    M = np.linalg.solve(np.c_[X, np.ones(3)], Y)
    init = {i: tuple(np.r_[S[j][:2], 1.0] @ M) for i, j in mp.items()}
    yl = float(np.mean([init[i][1] for i in level]))
    for i in level:
        init[i] = (init[i][0], yl)
    for i in tip_in:                        # the ball top's handle level, as long as j's
        L = abs(S[mp[i]][0] - S[a][0]) * abs(P[B][0] - P[A][0]) / max(abs(S[b][0] - S[a][0]), 1e-6)
        init[i] = (P[A][0] + math.copysign(L, init[i][0] - P[A][0]), P[A][1])
    return {i: (int(round(x)), int(round(y))) for i, (x, y) in init.items()}


_T10_CACHE = None
_T10_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ends_t10_cache.json")


def _t10_cache():
    global _T10_CACHE
    if _T10_CACHE is None:
        import json
        try:
            _T10_CACHE = json.load(open(_T10_FILE))
        except Exception:
            _T10_CACHE = {}
    return _T10_CACHE


def _t10_save():
    import json
    json.dump(_T10_CACHE, open(_T10_FILE, "w"), indent=0, sort_keys=True)


def _fmt(r):
    if r is None:
        return "none"
    return (f"pinch {r['pinch']:.2f} neck {r['neck_hair']:.2f} reb {r['rebound']:.1f} ball {r['ball']:.1f}"
            + (f" asp {r['aspect']:.2f}" if r.get("aspect") else ""))


def solve_named(lay, name, spec, weight=400, master=False, metrics=None, ctx=None):
    """One named terminal on layer `lay`: solved (or the cached solve of this very drawing). Returns (note, old, new)
    with old / new the glyph's points (None when nothing changed)."""
    import json
    g = lay[name]
    G = _gl_pts(g)
    ci, tip = spec["ci"], spec["tip"]
    if ci >= len(G) or tip >= len(G[ci]) or not G[ci][tip][2] or \
            any(i >= len(G[ci]) or not G[ci][i][2] for i in spec["nodes"]):
        return f"{name}: structure differs, left", None, None
    stem, hair = (metrics or (lambda k: class_metrics(lay, k)))(spec.get("klass", "lc"))
    sp = {k: v for k, v in spec.items() if not k.startswith("m_")}   # T1d: m_* keys are the masters' only
    if master:                               # a master: the solve from the engine's drawing, its own ball held
        if not spec.get("m_follow"):         # T1d (G19): y's tail may follow the master's own j, as the Regular's does
            sp.pop("follow", None)
        if spec.get("m_de"):
            sp["de"] = spec["m_de"]
        else:
            sp.pop("de", None)
        sp["restarts"] = spec.get("m_restarts", 1)
        if weight >= 800:
            sp["pinch"] = max(sp.get("pinch", 1.5), 1.8)
        sp.update(spec.get("m_800" if weight >= 800 else "m_300", {}))   # T1d: a master's own targets (Bold y's ball)
    ws = sp.get("walk", 3.5)
    r0 = term_read(G, ci, tip, stem, hair, ws)
    if r0 is None:
        return f"{name}: not read", None, None
    nlo, nhi = sp.get("neck", (0.0, 9.0))
    aim = sp.get("pinch", 1.5)

    def score(r):
        s_ = max(0.0, r["pinch"] - aim) + 3 * max(0.0, nlo - r["neck_hair"]) + 3 * max(0.0, r["neck_hair"] - nhi) \
            + 0.1 * max(0.0, r["rebound"] - 0.5)
        if "ball" in sp:
            s_ += 0.2 * max(0.0, abs(r["ball"] - sp["ball"]) - TERM_BALL)
        if sp.get("g2"):
            s_ += 0.1 * max(0.0, min(r["g2"], 30.0) - sp["g2"])
        if sp.get("aspect") and r.get("aspect"):
            s_ += 3 * max(0.0, sp["aspect"][0] - r["aspect"]) + 3 * max(0.0, r["aspect"] - sp["aspect"][1])
        return s_
    if score(r0) < 0.02:
        return f"{name}: {_fmt(r0)} (met)", None, None
    if sp.get("follow"):
        sp["init"] = _follow_init(lay, name, G[ci])
    key = json.dumps([name, [list(map(lambda v: v if not isinstance(v, float) else round(v, 2), q)) for q in G[ci]],
                      {k: v for k, v in sorted(sp.items()) if k != "init" and not k.startswith("audit")}, sorted(sp.get("init", {}).items())], default=str)
    cache = _t10_cache()
    if key in cache:
        Q = [tuple(q) for q in cache[key]]
        G2 = [Q if j == ci else G[j] for j in range(len(G))]
    else:
        G2, _r0, _r1 = redraw_terminal(G, ci, tip, sp["nodes"], stem, hair, sp, move=sp.get("move", TERM_MOVE))
        if G2 is None:
            return f"{name}: no solve", None, None
        cache[key] = [list(q) for q in G2[ci]]
        _t10_save()
    if (sp.get("audit") is True or (sp.get("audit") == "masters" and master)) and (ctx is not None or not master):   # T1c: a second solve from this one, the audits' faults counted
        G2 = _audit_pass(lay, name, G, G2, ci, tip, stem, hair, sp, cache, key, ctx)
    r1 = term_read(G2, ci, tip, stem, hair, ws)
    if master and r1 is not None and r1["rebound"] > max(r0["rebound"], 0.5) + 2.0:
        # T1c: a master takes no solve that grows a rebound between neck and ball (Light y: 0 > 15.4)
        return f"{name}: {_fmt(r0)}; solve grows a rebound ({_fmt(r1)}), left", None, None
    if r1 is None or score(r1) >= score(r0) - 0.02:
        return f"{name}: {_fmt(r0)}; solve no better ({_fmt(r1)}), left", None, None
    old = AR.pts(g)
    for c, Q in zip(g.contours, G2):
        for q, (x, y, _t, _s) in zip(c.points, Q):
            q.x, q.y = int(round(x)), int(round(y))
    mv = max(math.hypot(a[0] - b[0], a[1] - b[1]) for a, b in zip(G[ci], G2[ci]))
    return f"{name}: {_fmt(r0)} > {_fmt(r1)} (max move {mv:.0f})", old, AR.pts(g)


# T1c (2026-12-08): the Regular's named solve may add faults the audits read (y: curvature ratios and flat places in
# its tail's curvecheck region; r: a handle past its meeting). A spec with audit=True takes a second local solve from
# the first, every region node within AUDIT_MOVE of it (and TERM_MOVE of the drawing), with those faults in the cost.
AUDIT_MOVE = 8.0


def _audit_pass(lay, name, G0, G1, ci, tip, stem, hair, sp, cache, key, ctx=None):
    import json
    akey = json.dumps(["audit", key, {k: v for k, v in sorted(sp.items()) if k.startswith("audit")}])
    if akey in cache:
        Q = [tuple(q) for q in cache[akey]]
        return [Q if j == ci else G1[j] for j in range(len(G1))]
    g = lay[name]
    keep = AR.pts(g)
    ctx = ctx or {}

    def faults(G, hard=False):
        """The faults' count; unless hard, plus how far each curvecheck reading stands past a margin inside its
        limit (ratios past 1.20, tail valleys past 25%, handles past 1 degree), so the solve has a slope to follow."""
        for c, Q in zip(g.contours, G):
            for q, (x, y, _t, _s) in zip(c.points, Q):
                q.x, q.y = x, y
        P = _tpts(g)
        n = 0.0
        if name in K.REGIONS:
            _ch, yr, *xr = K.REGIONS[name]
            bad, _w, N, _Cv, _E, V = K.report(name, P, tuple(yr) + (tuple(xr[0]) if xr else ()))
            n += len(bad)
            if not hard and sp.get("audit_soft", True):
                for _i, _xy, g1, _ka, _kb, ratio, flip, kinds in N:
                    if kinds == "CC" and ratio is not None and not flip:
                        n += 2.0 * max(0.0, min(ratio, 5.0) - 1.20)
                    n += 0.1 * max(0.0, g1 - 1.0)
                for _a, _b, v in V:
                    n += 2.0 * max(0.0, v - 0.25)
        n += _lint_count(g)
        if not ctx.get("master"):              # the Regular's shared joins (parts.py)
            n += _parts_count(g, name, soft=not hard)
        if ctx.get("reg") is not None:         # as guard_master counts: hooks with a ball, shoulders, the axis's turns
            n += _cc_count(lay, ctx["reg"], name, ctx.get("hooks") or {}) - (len(bad) if name in K.REGIONS else 0)
            if hard and ctx.get("master") and ctx.get("font") is not None:   # (slow: the acceptance only)
                n += _turn_count(ctx["reg"], ctx["font"], name)
        return n
    sp2 = {k: v for k, v in sp.items() if k not in ("de", "init", "follow")}
    sp2["restarts"] = sp.get("audit_restarts", 1)
    if sp.get("keep_balls"):
        import bold as _B
        sp2["balls0"] = len(_B.balls(G0))
    sp2["nodes"] = sp.get("audit_nodes", sp["nodes"])
    lock = set(sp2.get("lock", ()))
    lim = sp.get("move", TERM_MOVE)
    # each node's room: what the first solve left of the region's bound (the tip's of TERM_TIP)
    if sp.get("audit_room", True):
        sp2["room"] = {i: max(0.0, (TERM_TIP if i == tip else lim) - 0.5
                              - math.hypot(G1[ci][i][0] - G0[ci][i][0], G1[ci][i][1] - G0[ci][i][1])) for i in sp2["nodes"]}
    base = faults(G0, hard=True)               # the drawing's own count: the solve may add none
    G2, _a, _b = redraw_terminal(G1, ci, tip, sp2["nodes"], stem, hair, sp2, move=sp.get("audit_move", AUDIT_MOVE),
                                 faults=faults, faults0=base)
    n2 = faults(G2, hard=True) if G2 is not None else None
    AR.put(g, keep)
    if G2 is None or n2 > base:
        return G1
    mv = max(math.hypot(a[0] - b[0], a[1] - b[1]) for a, b in zip(G0[ci], G2[ci]))
    if mv > sp.get("move", TERM_MOVE) + 0.5 or any(G2[ci][i][:2] != G0[ci][i][:2] for i in lock):
        return G1
    cache[akey] = [list(q) for q in G2[ci]]
    _t10_save()
    return G2


# T1c: a master whose glyph (drawn by the engine from the redrawn Regular, or by the solve above) carries a
# curvature fault in its curvecheck region (g in the Light: the bowl's node 3 1.28x, limit 1.25) has the faulting
# nodes eased by the audit solve: those nodes only, within 8 units, its terminal's reading held.
tn_old_ = [None]


def tidy_master(lay, name, spec, ctx, metrics=None):
    """Each faulting smooth node's two handles scaled along their own line (0.70 to 1.30 of their length, whole
    units), the pair that clears the most faults kept, with the glyph's other faults (pathlint, hooks, the axis's
    turns) none more. Returns a note."""
    if name not in K.REGIONS or name not in lay:
        return ""
    g = lay[name]
    _ch, yr, *xr = K.REGIONS[name]
    box = tuple(yr) + (tuple(xr[0]) if xr else ())

    def count():
        P = _tpts(g)
        bad, _w, N, *_r = K.report(name, P, box)
        return bad, N
    bad, N = count()
    idx = sorted({int(m) for m in re.findall(r"node (\d+) \(", " ".join(bad))})
    region_ = set(spec.get("nodes", ())) | set(spec.get("audit_nodes", ()))     # T1d (G16): the terminal region only
    idx = [i for i in idx if i in region_]
    if not idx:
        return ""
    tn_old_[0] = AR.pts(g)
    hooks = ctx.get("hooks") or {}
    reg = ctx["reg"]

    def hard():
        return (len(count()[0]), _lint_count(g), _cc_count(lay, reg, name, hooks) - len(count()[0]),
                _turn_count(reg, ctx["font"], name))
    h0 = hard()
    done = []
    for ci, c in enumerate(g.contours):
        P = c.points
        n = len(P)
        for i in idx:
            if i >= n or not P[i].type or not P[i].smooth:
                continue
            a, b = P[(i - 1) % n], P[(i + 1) % n]
            if a.type or b.type:
                continue
            a0, b0 = (a.x, a.y), (b.x, b.y)
            best = None
            for sa in [k / 20 for k in range(14, 27)]:
                for sb in [k / 20 for k in range(14, 27)]:
                    a.x, a.y = round(P[i].x + (a0[0] - P[i].x) * sa), round(P[i].y + (a0[1] - P[i].y) * sa)
                    b.x, b.y = round(P[i].x + (b0[0] - P[i].x) * sb), round(P[i].y + (b0[1] - P[i].y) * sb)
                    bd, N2 = count()
                    r_ = max([r for j, _xy, _g1, _ka, _kb, r, fl, k in N2 if j == i and k == "CC" and r and not fl] or [1.0])
                    key = (len(bd), r_, abs(sa - 1) + abs(sb - 1))
                    if best is None or key < best[0]:
                        best = (key, (a.x, a.y), (b.x, b.y))
            a.x, a.y = best[1]
            b.x, b.y = best[2]
            h1 = hard()
            if any(y > x for x, y in zip(h0, h1)) or h1 == h0:
                a.x, a.y = a0
                b.x, b.y = b0
            else:
                h0 = h1
                done.append(f"{ci}:{i}")
    if not done:
        return f"tidy: {len(bad)} faults, none eased"
    return f"tidy: node {', '.join(done)} handles scaled, faults {len(bad)} > {len(count()[0])}"


# ?'s ball as a half round the weight engine reads (bold.balls: the ball's two ends on one upright within 6 units).
# As drawn its top (121, 721) and bottom (114, 623) stood 7 apart, so the engine found no ball and every master kept
# the Regular's 97.7 (A1). The bottom node and its handles move under the top, to QUESTION_ALIGN of it; the
# outline is otherwise the Regular's (its length over width and the 88 of the round end stay open, T1b).
QUESTION_ALIGN = 3


def question_align(font):
    lay = font.layers.defaultLayer
    if "question" not in lay:
        return "?: none", None, None
    g = lay["question"]
    c = max(g.contours, key=lambda c_: len(c_.points))
    P, n = c.points, len(c.points)
    top = max((i for i, p in enumerate(P) if p.type), key=lambda i: (P[i].y, -P[i].x))
    for d in (1, -1):
        on = [(top + d * k) % n for k in range(1, n) if P[(top + d * k) % n].type]
        side, bottom = on[0], on[1]
        if P[bottom].y < P[side].y < P[top].y and P[top].y - P[bottom].y < 160:
            gap = P[top].x - P[bottom].x
            if abs(gap) <= QUESTION_ALIGN:
                return f"?: ball ends {gap} apart (kept)", None, None
            dx = int(gap - math.copysign(QUESTION_ALIGN, gap))
            old = AR.pts(g)
            for j in (bottom - 1, bottom, bottom + 1):
                P[j % n].x += dx
            return f"?: the ball's bottom {dx:+d} under its top ({gap} > {gap - dx} apart)", old, AR.pts(g)
    return "?: ball not found", None, None


# 0.93 (T1c): each Regular glyph's points before its named terminal was redrawn (and before a carry), by name, for
# bold.bold_font: a master whose engine falls back on the new drawing is drawn from this one (y in the Bold).
T10_BEFORE = {}


def named_terminals(font, layer=None, stem=78.0, weight=400, metrics=None, regfont=None):
    """T10 on the Regular (layer None, weight 400) or a master: each named terminal solved; in the Regular the change
    is carried to every glyph holding the part (arcs.carry). Returns notes."""
    lay = font.layers[layer] if layer else font.layers.defaultLayer
    out = []
    hooks = mhooks = None
    if weight == 400 and layer is None:
        note, old, new = question_align(font)
        if old is not None:
            got = AR.carry(font, "question", old, new)
            if "questiondown" in lay:
                import charset as CH            # ¿ is ? turned (charset.one_drawing), its advance held
                w = lay["questiondown"].width
                CH._turn_pair(font, "question", "questiondown")
                lay["questiondown"].width = w
                note += "; ¿ turned"
            note += f"; carried to {', '.join(sorted(got))}" if got else ""
        out.append(note)
    for name, spec in TERM_SPECS.items():
        if name not in lay or not lay[name].contours:
            continue
        reg = weight == 400 and layer is None
        if reg and hooks is None:
            hooks = K.hook_regions(font, font)
        c0 = (_cc_count(lay, font, name, hooks), _lint_count(lay[name]), _parts_count(lay[name], name)) if reg else None
        if reg:
            ctx = dict(reg=font, font=font, hooks=hooks, master=False)
        elif regfont is not None:
            if layer is None and mhooks is None:
                mhooks = K.hook_regions(regfont, font)
            ctx = dict(reg=regfont, font=font, hooks=mhooks if layer is None else {}, master=True)
        else:
            ctx = None
        mk_ = "m_800" if weight >= 800 else "m_300"
        if not reg and spec.get(mk_, {}).get("init_new"):   # T1d (G19): the region starts where the engine draws it
            spec = dict(spec)                                # from the redrawn Regular (MASTER_INIT: that drawing
            m_ = dict(spec[mk_])                             # less the drawing before's, point by point)
            idx_ = m_.pop("init_new")
            d_ = MASTER_INIT.get(name) if layer is None else None
            if d_ is not None:
                P_ = _gl_pts(lay[name])[spec["ci"]]
                m_["init"] = {i: (int(round(P_[i][0] + d_[spec["ci"]][i][0])), int(round(P_[i][1] + d_[spec["ci"]][i][1])))
                              for i in idx_}
            spec[mk_] = m_
        note, old, new = solve_named(lay, name, spec, weight, master=not reg, metrics=metrics, ctx=ctx)
        if not reg and layer is None and ctx is not None:
            tn_ = tidy_master(lay, name, spec, ctx, metrics)
            if tn_:
                note += "; " + tn_
                if old is None:
                    old, new = tn_old_[0], AR.pts(lay[name])
        if old is not None and reg:             # the Regular's drawing takes no new fault either
            c1 = (_cc_count(lay, font, name, hooks), _lint_count(lay[name]), _parts_count(lay[name], name))
            if any(b_ > a_ for a_, b_ in zip(c0, c1)):
                AR.put(lay[name], old)
                out.append(f"{name}: held, the solve adds faults {c0}>{c1} ({note})")
                continue
        if old is not None and reg:             # the drawing before, for a master the engine cannot draw from this one
            pre_ = {g_.name: AR.pts(g_) for g_ in lay if g_.contours and g_.name not in T10_BEFORE}
            T10_BEFORE.setdefault(name, old)
        if old is not None and layer is None:
            got = AR.carry(font, name, old, new)
            CARRIED.setdefault(name, set()).update(got)
            if reg:
                for n_ in got:
                    if n_ in pre_:
                        T10_BEFORE.setdefault(n_, pre_[n_])
            note += f"; carried to {', '.join(sorted(got))}" if got else ""
        if old is not None and name == "question" and "questiondown" in lay:
            import charset as CH                # ¿ is ? turned (charset.one_drawing), its advance held
            w = lay["questiondown"].width
            CH._turn_pair(font if layer is None else lay, "question", "questiondown")
            lay["questiondown"].width = w
            note += "; ¿ turned"
        out.append(note)
    return out


def regular_pass(font):
    """The Regular's 0.93 ends: T10 (the named terminals), then T8 (every ball's join). T1d (G16): every glyph the
    pass redraws is recorded in PASS_BEFORE (its points before and after), so the masters are drawn from the drawing
    before (before_font) and only their terminal region is solved."""
    lay = font.layers.defaultLayer
    b0 = {g.name: _tpts(g) for g in lay if g.contours}
    out = ["T10 " + x for x in named_terminals(font)] + ["T8 " + x for x in ball_joins(font)]
    for g in lay:
        if g.name in b0 and _tpts(g) != b0[g.name]:
            (PASS_ADV if g.name in PASS_EXCEPT else PASS_BEFORE)[g.name] = (b0[g.name], _tpts(g))
    out.append(f"G16: masters from the drawing before for {len(PASS_BEFORE)} glyphs ({', '.join(sorted(PASS_BEFORE))});"
               f" from the new drawing, advance held: {', '.join(sorted(PASS_ADV)) or 'none'}")
    return out


# T1d (G16, conductor 2026-12-08): for every glyph the Regular's pass redraws (T8, T10, and every holder they carry to),
# each master is drawn by the engine from the Regular's drawing before the pass; master_pass then solves the terminal
# region alone in that master (and a refused solve leaves the drawing before). Outside the terminal region, and in
# advances, side bearings and the mid layer, every master is the baseline's. ? and ¿ are the one exception: their
# masters come from the aligned Regular (the ball follows the weight) with the advance held (PASS_ADV).
PASS_BEFORE = {}
PASS_ADV = {}
MASTER_INIT = {}   # name -> per contour, per point: the engine's drawing of the redrawn Regular less the drawing before's
PASS_EXCEPT = ("question", "questiondown")
# G17 / G18: r (parts.py's branch neck wins), six, nine, eng, the cedilla and ƒ stay as the engine draws them in the
# masters (no master solve on them or on the glyphs holding them)
MASTER_SKIP = re.compile(r"^(r|rstroke|six|nine|eng|Eng|cedilla|cedillacomb|florin)(superior|inferior|\..*)?$")


def _before_pts(name, now):
    """The drawing before the pass as the Regular now stands: now - after + before, point by point (a later step's
    move, such as a shift to the glyph's sides, carried); the drawing before itself where the structure differs."""
    b0, a0 = PASS_BEFORE[name] if name in PASS_BEFORE else PASS_ADV[name]
    if [len(P) for P in now] != [len(P) for P in a0] or [len(P) for P in b0] != [len(P) for P in a0]:
        return b0
    return [[(n[0] - a[0] + b[0], n[1] - a[1] + b[1]) + tuple(n[2:]) for n, a, b in zip(N, A, B)]
            for N, A, B in zip(now, a0, b0)]


def before_font(reg, names=None):
    """A copy of the Regular with every PASS_BEFORE glyph (or `names`) back at its drawing before the pass."""
    import copy
    f = copy.deepcopy(reg)
    for name in (PASS_BEFORE if names is None else names):
        if name in f and f[name].contours:
            _set_pts(f[name], _before_pts(name, _tpts(f[name])))
    return f
