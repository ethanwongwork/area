"""Area Serif 0.82 (owner round 8, item 10): symbols whose strokes the engine read the wrong way along the axis.

Each rule here runs in a master (bold.bold_font, after the engine and the signs) on glyphs the engine has already
moved, and puts back one stroke's thickness from a law read on the master's own letters, so that no place is thinner
at a heavier weight. Points are found by what they are (a level line of a given length), never by their numbers.
"""
import math

import amp as A


def _levels(P, least):
    """The level straight lines of a UFO point list at least `least` long: [(y, x0, x1)]."""
    on = [q for q in P if q.type]
    out = []
    n = len(P)
    for i, q in enumerate(P):
        if q.type != "line":
            continue
        a = P[i - 1]
        if a.type and a.y == q.y and abs(a.x - q.x) >= least:
            out.append((q.y, min(a.x, q.x), max(a.x, q.x)))
    return out


def _span_mid(font, name, frac=0.5, k=1):
    """The k-th span (from the bottom) of a glyph's ink on the upright at frac of its width."""
    P = A._flat(font[name])
    xs = [q[0] for Q in P for q in Q]
    x = min(xs) + (max(xs) - min(xs)) * frac
    sp = A._spans(P, x, 0)
    return sp[k][1] - sp[k][0]


def bar_law(reg, font):
    """A capital's level middle stroke: E's middle arm in this master over the Regular's."""
    return _span_mid(font, "E") / _span_mid(reg, "E")


def schwa_bar(reg, font, name="Schwa"):
    """Ə's bar: the Regular's thickness times the capitals' middle-arm law, about the bar's middle as the engine left
    it. The bar's top is the outer contour's long level line, its underside the lower counter's; the points on the
    bar's top (its level line, the left end's corner and the curve into the bowl's right side up to 20 units above)
    and on the counter's top (its level line and the handles beside it) move level by the change."""
    if name not in reg or name not in font:
        return None
    def bar(g):
        top = [(y, x0, x1, ci) for ci, c in enumerate(g.contours) for (y, x0, x1) in _levels(c.points, 200)]
        if len(top) != 2:
            return None
        (b, *_), (t, *_) = sorted(top)[0], sorted(top)[1]
        return t, b, sorted(top)
    r, m = bar(reg[name]), bar(font[name])
    if not r or not m:
        return f"{name}: bar not found, left"
    law = bar_law(reg, font)
    t0, b0, _ = r
    t, b, lines = m
    want = (t0 - b0) * law
    c = (t + b) / 2
    dt, db = round(c + want / 2 - t), round(c - want / 2 - b)
    (yb, bx0, bx1, cb), (yt, tx0, tx1, ct) = lines
    g = font[name]
    for q in g.contours[ct].points:                      # whole on the top line; fading over 30 units below it
        if not tx0 - 45 <= q.x <= tx1 + 20:              # (the left end's corner) and 40 above it (the curve into
            continue                                     # the bowl's right side)
        if abs(q.y - t) <= 1:
            q.y += dt
        elif t - 30 < q.y < t:
            q.y += round(dt * (q.y - (t - 30)) / 30)
        elif t < q.y < t + 40:
            q.y += round(dt * (1 - (q.y - t) / 40))
    for q in g.contours[cb].points:
        if q.y >= b - 10:
            q.y += db
    return f"{name}: bar {t - b} > {t - b + dt - db} (Regular {t0 - b0} x {law:.3f})"


def _rigid(P, delta):
    """Moves each node of a contour upright by delta(node), its handles with it (a smooth node's two handles stay on
    one line); a handle between two nodes goes with the nearer."""
    n = len(P)
    on = [i for i, q in enumerate(P) if q.type]
    d = {i: delta(P[i]) for i in on}
    for i, q in enumerate(P):
        if q.type:
            continue
        a = next(j for j in on[::-1] + [on[-1]] if j < i) if any(j < i for j in on) else on[-1]
        b = next((j for j in on if j > i), on[0])
        near_ = a if (P[(i - 1) % n].type or not P[(i + 1) % n].type) else b
        q.y += d[near_]
    for i in on:
        P[i].y += d[i]


def _v_spans(g, x):
    return A._spans(A._flat(g), x, 0)


def _question_law(reg, font):
    """? in this master over the Regular: its hook's lower and upper strokes, upright across them at 0.6 of its width
    (the place where neither the ball nor the stem is in the cut)."""
    def at(f):
        P = A._flat(f["question"])
        xs = [q[0] for Q in P for q in Q]
        x = min(xs) + 0.6 * (max(xs) - min(xs))
        sp = [s for s in A._spans(P, x, 0) if s[0] > 200]   # above the dot
        return sp[0][1] - sp[0][0], sp[-1][1] - sp[-1][0]
    (b0, t0), (b1, t1) = at(reg), at(font)
    return b1 / b0, t1 / t0


def glottal_small(reg, font, name="glottalstopsmall", v=None):
    """ɂ: its hook's lower stroke (into the stem) keeps the Regular's thickness times ?'s law for the same stroke (? is the same drawing at another size: its strokes grow 1.04 and 1.07 at the Bold,
    0.96 and 0.98 at the Light). Read upright where the counter's floor (a level line on the stem's right edge) and its
    ceiling (the level node under the top) are; the outer edges stay the engine's, the counter's floor and ceiling
    move level (their handles with them, the neighbouring handles fading over 40 units)."""
    if name not in reg or name not in font or "question" not in font:
        return None
    lb, lt = _question_law(reg, font)
    if v is not None and v["f"] > 0:                    # 0.89 (W4): with the letters, as the other glottal stops'
        lb = v["neck"]                                  # roots (bold.GLOTTALS): a branch's neck (bold.NECK), not ?'s.
    else:                                               # Towards the Light ?'s law stays (0.97): the neck law's 0.86
        v = None                                        # drew the floor down and the bowl's side read 0.59 of the
        #                                                 Regular's across itself at 300 (audit_rays, W4a): held

    def read(g):
        P = g.contours[0].points
        xs = [q.x for q in P]
        x = min(xs) + 0.55 * (max(xs) - min(xs))          # right of the stem, left of the bowl's side
        sp = _v_spans(g, x)
        low, up = sp[1], sp[-1]                           # sp[0] is the foot serif
        floor = next((q.y for i, q in enumerate(P) if q.type == "line" and P[i - 1].type and P[i - 1].y == q.y
                      and 5 < abs(P[i - 1].x - q.x) < 60), None)
        ceil_ = [q for i, q in enumerate(P) if q.type == "curve" and abs(q.y - up[0]) < 25 and abs(q.x - x) < 150
                 and (P[i - 1].y == q.y or P[(i + 1) % len(P)].y == q.y)]
        return low, up, floor, (min(ceil_, key=lambda q: abs(q.x - x)).y if ceil_ else None)
    (l0, u0, _f, _c), (l1, u1, yf, yc) = read(reg[name]), read(font[name])
    if yf is None or yc is None:
        return f"{name}: floor or ceiling not found, left"
    tb0, tt0, tb1, tt1 = l0[1] - l0[0], u0[1] - u0[0], l1[1] - l1[0], u1[1] - u1[0]
    db = round(l1[0] + tb0 * lb - l1[1])                # the floor up (or down) to the law
    dc = 0                                              # the ceiling stays: moving it bent the neck from the ball
    # into an S at the Bold (the top stroke grows 1.52 there against ?'s 1.07: heavier, not thinner; left)
    P = font[name].contours[0].points
    ic = max(i for i, q in enumerate(P) if q.type == "curve" and q.y == yc)
    i_f = next(i for i, q in enumerate(P) if q.type == "line" and q.y == yf)
    run = P[min(ic, i_f):max(ic, i_f) + 1]
    xin = max(q.x for q in run)                         # the counter's right side: outer points lie beyond it
    def delta(q):
        if q.x > xin:
            return 0
        if abs(q.y - yf) <= 1:
            return db
        if yf < q.y < yf + 60 and abs(q.y - yc) > 1:
            return round(db * (1 - (q.y - yf) / 60))
        if abs(q.y - yc) <= 1:
            return dc
        if yc - 20 < q.y < yc:
            return round(dc * (1 - (yc - q.y) / 20))
        return 0
    _rigid(P, delta)
    if v is not None:                                   # 0.89 (W4): the floor's curve from the bowl's side keeps its
        RP = reg[name].contours[0].points               # far handle at the Regular's share of its height over the
        n_ = len(P)                                     # floor (the neck law's larger move left it under the floor at
        for i, q in enumerate(P):                       # the Bold: an inflection in the instances near 800)
            if not q.type or q.type == "line" or abs(q.y - (yf + db)) > 1 or P[i - 1].type:
                continue
            h_, a_ = (i - 2) % n_, (i - 3) % n_          # the curve's first handle and its start node
            if P[h_].type or not P[a_].type or RP[a_].y == RP[i].y:
                continue
            share = (RP[h_].y - RP[i].y) / (RP[a_].y - RP[i].y)
            P[h_].y = round(q.y + share * (P[a_].y - q.y))
    # (0.89, W4: the floor's handles fade, so the stroke at the reading's place gains less than the floor, 111 for the
    # neck law's 122 at the Bold; a second pass on what it still lacks turned the curve from (307, 323) back: one pass)
    l2 = read(font[name])[0]
    return (f"{name}: lower stroke {tb1:.0f} > {l2[1] - l2[0]:.0f} (law {tb0 * lb:.0f}), upper {tt1:.0f} kept (law {tt0 * lt:.0f}) "
            f"(Regular {tb0:.0f}, {tt0:.0f}; {'the neck law' if v is not None else '?' + chr(39) + 's law'} {lb:.3f}, ?'s {lt:.3f})")


def oe_joined(reg, font, v, name="oe"):
    """œ towards the Light: o and e joined as the Regular joins them (charset.diphthongs: o cut 20 past its counter's
    right side at 260, e's left extreme on that side; the union) from this master's o and e, so the join can be no
    heavier than its parts. The engine read the Light's joins as their own strokes and filled the upper one: 70 at 300
    where the Regular has 58 (audit_rays, (555, 464)). Towards the Bold the same union does not keep the Regular's
    structure (the e's 119-unit left stroke meets the o's counter in three more nodes), so the Bold keeps the engine's."""
    if v["f"] >= 0 or name not in font:
        return None
    import charset as C
    import pathops
    e, o = C.gp(font, "e"), C.gp(font, "o")
    o_r = C.scan_h(o, 260)[-1]
    dx = o_r[0] - C.bounds(e)[0]
    o_cut = C.op(o, C.rect(o_r[0] + 20, -100, 2000, 2000), pathops.PathOp.DIFFERENCE)
    tmp = "_oe_joined"
    t = C.put(font, tmp, C.union(o_cut, C.moved(e, dx)), dx + font["e"].width)
    C.REBUILT.discard(tmp)
    g = font[name]
    same = [[p.type for p in c.points] for c in t.contours] == [[p.type for p in c.points] for c in g.contours]
    if same:
        before = g.width
        for c, c2 in zip(g.contours, t.contours):
            for p, p2 in zip(c.points, c2.points):
                p.x, p.y, p.smooth = p2.x, p2.y, p2.smooth
        g.width = t.width
    del font[tmp]
    return f"{name}: o and e joined ({'advance ' + str(before) + ' > ' + str(g.width) if same else 'structure differs, left'})"


EVEN = ("rtail",)
HOOKS = ("hookabovecomb", "hookabovecomb.case")   # owner round 8, item 18: the Regular, and each master's curl


def even_curves(font, name):
    """ɽ: every smooth node between two curves meets at one curvature (loops.even_nodes: the node's two handles change
    length along their own lines, inside the curve's triangle, no new fault). The tail's drawing jumped 1.81 and 2.14
    across two nodes in the Regular, 2.31 and 2.66 in the Bold. Handle lengths only, so every master keeps the
    Regular's structure and its nodes."""
    import loops as L
    import curvecheck as K
    if name not in font:
        return None
    g = font[name]
    cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]
    b0, w0 = K.report(name, cs, (-1000, 2000))[:2]
    new = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in L.even_nodes(P, (-1000, 2000))[0]] for P in cs]
    b1, w1 = K.report(name, new, (-1000, 2000))[:2]
    if (len(b1), w1) >= (len(b0), w0):                   # fewer faults, or as many and a smaller worst
        return f"{name}: curvature {w0:.2f} ({len(b0)} faults), left"
    for c, P in zip(g.contours, new):
        for p, q in zip(c.points, P):
            p.x, p.y = q[0], q[1]
    return f"{name}: worst curvature ratio {w0:.2f} > {w1:.2f}, faults {len(b0)} > {len(b1)}"


# ------------------------------------------------------------------ owner round 8, item 17: ð's upper stroke
# (called "the bar" in item 10's notes and the brief: the ascender's curve from where it crosses the bar up to its cut
# end at the top left, the stroke audit_rays read at (279, 697))
def eth_bar_edges(g):
    """ð's bar: the short straight cut (30 to 60 long between two corners) at the glyph's top left, the curve into
    it (the bar's upper edge) and the curve out of it (its lower edge). Returns (contour, [upper indices from the
    junction to the cut], [lower indices from the cut to the junction]) or None."""
    for ci, c in enumerate(g.contours):
        P = c.points
        n = len(P)
        best = None
        for i, q in enumerate(P):
            a = P[i - 1]
            if q.type == "line" and a.type and 30 <= ((a.x - q.x) ** 2 + (a.y - q.y) ** 2) ** 0.5 <= 60:
                key = -(a.y + q.y) + (a.x + q.x)       # top left
                if P[i - 2].type is None and P[(i + 1) % n].type is None and (best is None or key < best[0]):
                    best = (key, i)
        if best:
            i = best[1]
            up = [(i - 4) % n, (i - 3) % n, (i - 2) % n, (i - 1) % n]
            lo = [i, (i + 1) % n, (i + 2) % n, (i + 3) % n]
            if P[up[0]].type and P[lo[3]].type:
                return ci, up, lo
    return None


def eth_bar(reg, font, name="eth"):
    """ð's upper stroke (the ascender's curve past the crossing, up to its cut end) keeps the Regular's thickness times
    the hairline's law in this master (o's top, as amp reads it): its
    centreline as the engine left it, each pair of points across it (the cut's corners, the handles, the junction's
    corners) set apart by the Regular's offset times the law; the junction's corners slide along the ascender's edges.
    The engine read it as a part of the ascender's thick: 51.7 at 300 against 48.4 at 400 at its middle (audit_rays 53.1
    against 50.4, (279, 697)), 53.0 at the Bold (1.10)."""
    if name not in reg or name not in font:
        return None
    e0, e1 = eth_bar_edges(reg[name]), eth_bar_edges(font[name])
    if not e0 or not e1 or e0[1:] != e1[1:]:
        return f"{name}: bar not found, left"
    law = A.readings(font)["h"] / A.readings(reg)["h"]
    ci, up, lo = e1
    R = reg[name].contours[ci].points
    P = font[name].contours[ci].points
    pairs = list(zip(up, reversed(lo)))                # junction-upper with junction-lower ... cut corners
    before = []
    for k, (u, l_) in enumerate(pairs):
        dR = (R[u].x - R[l_].x, R[u].y - R[l_].y)
        c = ((P[u].x + P[l_].x) / 2, (P[u].y + P[l_].y) / 2)
        before.append(round(((P[u].x - P[l_].x) ** 2 + (P[u].y - P[l_].y) ** 2) ** 0.5))
        tu = (c[0] + dR[0] * law / 2, c[1] + dR[1] * law / 2)
        tl = (c[0] - dR[0] * law / 2, c[1] - dR[1] * law / 2)
        for idx, t in ((u, tu), (l_, tl)):
            if k == 0:                                 # a junction corner slides along its other edge (a line)
                n = len(P)
                nb = P[(idx - 1) % n] if idx == up[0] else P[(idx + 1) % n]
                d = A.unit((P[idx].x - nb.x, P[idx].y - nb.y))
                s = (t[0] - P[idx].x) * d[0] + (t[1] - P[idx].y) * d[1]
                t = (P[idx].x + d[0] * s, P[idx].y + d[1] * s)
            P[idx].x, P[idx].y = round(t[0]), round(t[1])
    after = [round(((P[u].x - P[l_].x) ** 2 + (P[u].y - P[l_].y) ** 2) ** 0.5) for u, l_ in pairs]
    return f"{name}: bar x{law:.3f} (pairs across {before} > {after})"


# 0.84 (Regular pass 3, the owner's visual notes, item 2: "§ has some rough parts that need smoothing"). The section
# sign is Libre Baskerville's drawing: two S strokes whose middle loop is the upper stroke's spine and right side over
# the lower stroke's spine and left side. Where each side runs into the other stroke the outline turned at a point:
# the two crotches outside (left at the upper stroke's side, right at the lower's), a notch, and the counter's two ends
# (top left, bottom right), a point between a curve and the spine's straight edge. Each is now a join, not a point:
#   a crotch outside   a concave fillet of SECTION_CROTCH (the @'s a and the ampersand's arm: 0.30 of the stem; the
#                      capitals' 86, figures and signs at cap size), as a branch leaves a stem;
#   a counter's end    the counter is one smooth loop: its end is rounded where the two edges meet, cut back
#                      SECTION_END along each (the turn there is some 60 degrees: a quarter of the loop's own side
#                      radius, 0.5 of the counter's side's width across, so the end turns as the loop's sides do).
# Both by `at.fillet` (both pieces cut back by arc length, one cubic along their tangents, handles 0.55 of the chord).
# In the Regular only (normalize, before spacing): the masters' engine carries the Regular's points, as every other
# point of this drawing.
SECTION_CROTCH = 0.30 * 86
SECTION_END = 0.5



def _segs_of(P):
    """A closed UFO point list [(x, y, type, smooth)] as [(kind, seg)] from its first on-curve point; seg the cubic
    (lines as their thirds)."""
    n = len(P)
    s0 = next(i for i, q in enumerate(P) if q[2])
    Q = P[s0:] + P[:s0]
    out, offs, prev = [], [], Q[0]
    for q in Q[1:] + [Q[0]]:
        if q[2] is None:
            offs.append(q)
            continue
        a, b = (prev[0], prev[1]), (q[0], q[1])
        if len(offs) == 2:
            out.append(("C", (a, (offs[0][0], offs[0][1]), (offs[1][0], offs[1][1]), b), prev[3]))
        else:
            out.append(("L", (a, (a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3),
                              (a[0] + 2 * (b[0] - a[0]) / 3, a[1] + 2 * (b[1] - a[1]) / 3), b), prev[3]))
        prev, offs = q, []
    return out


def _fillet(segs, k, r, share=0.55):
    """at.fillet with its handles on the tangents' meeting point: the corner between segs[k] and segs[k + 1] cut back
    by r along each, joined by one cubic whose handles run share of the way to where the two tangents meet (a sharp
    notch would carry handles of a share of the chord past that point, a loop)."""
    import at as AT
    (ka, sa), (kb, sb) = segs[k], segs[k + 1]
    a_kept, pa, ta = AT._cut(sa, r, True)
    b_kept, pb, tb = AT._cut(sb, r, False)
    t1 = A.meet(pa, ta, pb, (-tb[0], -tb[1]))
    t2 = A.meet(pb, (-tb[0], -tb[1]), pa, ta)
    ch = A.math.dist(pa, pb) if hasattr(A, "math") else 0
    if t1 is None or t2 is None or t1 <= 0 or t2 <= 0:
        t1 = t2 = 0.4 * ch
    f = (pa, (pa[0] + ta[0] * share * t1, pa[1] + ta[1] * share * t1),
         (pb[0] - tb[0] * share * t2, pb[1] - tb[1] * share * t2), pb)
    if ka == "L":
        a_kept = (sa[0], sa[0], pa, pa)
    if kb == "L":
        b_kept = (pb, pb, sb[3], sb[3])
    return segs[:k] + [(ka, a_kept), ("C", f), (kb, b_kept)] + segs[k + 2:]


def _round_end(segs, k, r):
    """A counter's end where a curve meets the spine's straight edge: no new node. The corner slides r along the
    straight and becomes smooth; the curve's handle there turns onto the straight's line, its length 0.55 of the way
    to where the curve's other tangent meets that line (a fillet with new nodes left the Bold's counter ends bending
    2.5 degrees half way, and the § fell back to its upright parts)."""
    (ka, sa), (kb, sb) = segs[k], segs[(k + 1) % len(segs)]
    if (ka == "L") == (kb == "L"):
        return segs
    if ka == "C":                                       # curve in, line out
        c, ln = sa, sb
        d = A.unit((ln[3][0] - ln[0][0], ln[3][1] - ln[0][1]))
        p = (ln[0][0] + d[0] * r, ln[0][1] + d[1] * r)
        t0 = A.unit((c[1][0] - c[0][0], c[1][1] - c[0][1]))
        m = A.meet(c[0], t0, p, (-d[0], -d[1]))
        L = 0.55 * (A.math.dist(p, (c[0][0] + t0[0] * m, c[0][1] + t0[1] * m)) if m and m > 0 else A.math.dist(c[0], p) / 3)
        c2 = (c[0], c[1], (p[0] - d[0] * L, p[1] - d[1] * L), p)
        ln2 = (p, ln[1], ln[2], ln[3])
        out = list(segs); out[k] = (ka, c2); out[(k + 1) % len(segs)] = (kb, ln2)
        return out
    c, ln = sb, sa                                      # line in, curve out
    d = A.unit((ln[0][0] - ln[3][0], ln[0][1] - ln[3][1]))   # from the corner back along the line
    p = (ln[3][0] + d[0] * r, ln[3][1] + d[1] * r)
    t3 = A.unit((c[2][0] - c[3][0], c[2][1] - c[3][1]))
    m = A.meet(c[3], t3, p, (-d[0], -d[1]))
    L = 0.55 * (A.math.dist(p, (c[3][0] + t3[0] * m, c[3][1] + t3[1] * m)) if m and m > 0 else A.math.dist(c[3], p) / 3)
    c2 = (p, (p[0] - d[0] * L, p[1] - d[1] * L), c[2], c[3])
    ln2 = (ln[0], ln[1], ln[2], p)
    out = list(segs); out[k] = (ka, ln2); out[(k + 1) % len(segs)] = (kb, c2)
    return out


def _joins(cs, parts, name="section", evening=True):
    """The joins on §'s contours cs: (new contours, log)."""
    import math
    outer_i = max(range(2), key=lambda k: abs(A.signed_area(cs[k])))
    log = []
    new = []
    for ci, P in enumerate(cs):
        segs = _segs_of(P)
        sgn = 1 if A.signed_area(P) > 0 else -1
        # the corner at the end of segs[k] (between segs[k] and segs[k + 1])
        ks = []
        for k in range(len(segs)):
            (ka, sa, _), (kb, sb, _) = segs[k], segs[(k + 1) % len(segs)]
            d_in = A.unit((sa[3][0] - sa[2][0], sa[3][1] - sa[2][1]))
            d_out = A.unit((sb[1][0] - sb[0][0], sb[1][1] - sb[0][1]))
            turn = math.degrees(math.asin(max(-1, min(1, d_in[0] * d_out[1] - d_in[1] * d_out[0]))))
            ang = math.degrees(math.acos(max(-1, min(1, d_in[0] * d_out[0] + d_in[1] * d_out[1]))))
            if ang < 20:
                continue
            if ci == outer_i and ka == kb == "C" and turn * sgn < 0:
                if "crotch" in parts:
                    ks.append((k, SECTION_CROTCH, "crotch"))
            elif ci != outer_i and "end" in parts:
                ks.append((k, None, "end"))
        segs2 = [(k_, s_) for k_, s_, _ in segs]
        # start the list after a smooth node, so no corner sits at the wrap
        if ks:
            first = next(k for k in range(len(segs)) if k not in {kk for kk, _r, _n in ks})
            rot = (first + 1) % len(segs)
            segs2 = segs2[rot:] + segs2[:rot]
            ks = [((k - rot) % len(segs), r, kind) for k, r, kind in ks]
        for k, r, kind in sorted(ks, reverse=True):
            if r is None:
                # the counter's side across at its widest (the loop's stroke): half of it
                xs = [q[0] for q in P if q[2]]
                r = SECTION_END * (max(xs) - min(xs)) / 4
            segs2 = _fillet(segs2, k, r) if kind == "crotch" else _round_end(segs2, k, r)
            log.append(f"{kind} {r:.0f}")
        Pn = A.to_points(segs2)
        if (A.signed_area(Pn) > 0) != (A.signed_area(P) > 0):
            Pn = A._reverse(Pn)
        new.append(Pn)
    # then every smooth node at one curvature (loops.even_nodes, handle lengths only), kept where curvecheck's faults
    # on the glyph fall (the fillets meet their curves tangent only)
    import curvecheck as K
    import loops as LP
    yr = (-1000, 2000)
    b0, w0 = K.report(name, new, yr)[:2]
    ev = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in LP.even_nodes(P, yr)[0]] for P in new]
    b1, w1 = K.report(name, ev, yr)[:2]
    if evening and (len(b1), w1) < (len(b0), w0):
        new = ev
        log.append(f"evened ({len(b0)} > {len(b1)} faults, worst {w0:.2f} > {w1:.2f})")
    # 0.90 (D2): the fillets' ends on whole units left their handles up to 1.7 degrees off one line (short handles,
    # 16 to 17): each smooth node's handle onto the line of what is across it (bold.straighten, then fine_line: the
    # whole-unit point nearest that line)
    import bold as _BL
    # (a node at the fillet's x-extreme, which pathlint asks for, was tried: with it every form fell back at the Bold;
    # the extreme is left, one pathlint warning)
    lined = [_BL.fine_line(_BL.straighten(P), None) for P in new]
    if lined != new:
        new = lined
        log.append("handles on one line")
    return new, log


def section_joins(font, name="section"):
    """The rule above on the Regular's §. Corners found by geometry: on the outline every corner between two curves
    that turns into the ink (a crotch), on the counter every corner (its ends). Guarded by the masters: of the forms
    below, the first the Bold's and the Light's engine carry soundly (`bold.glyph_bold` with no fallback) is kept: the
    counter's ends moved the engine's reading of the spine's straight edges (a node bending 1.8 to 2.5 degrees half
    way, the § fell back to its upright parts at the Bold)."""
    import bold as BOLD
    from ufoLib2.objects import Point
    if name not in font:
        return f"{name}: none"
    g = font[name]
    cs = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]
    if len(cs) != 2 or g.lib.get("area.section_joins"):
        return f"{name}: {len(cs)} contours; left"
    tried = []
    for parts, ev in ((("crotch", "end"), True), (("crotch", "end"), False), (("crotch",), True), (("crotch",), False)):
        new, log = _joins(cs, parts, name, ev)
        for c, Pn in zip(g.contours, new):
            c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in Pn]
        bad = [st for st in (BOLD.STEM, 55.0) if BOLD.glyph_bold(g, BOLD.vector(st))[2].get("fallback")]
        if not bad:
            g.lib["area.section_joins"] = 1
            return f"{name}: " + ", ".join(log) + (f" (masters refused: {'; '.join(tried)})" if tried else "")
        tried.append("+".join(parts) + (" evened" if ev else "") + f" at {bad}")
    for c, P in zip(g.contours, cs):
        c.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in P]
    return f"{name}: left ({'; '.join(tried)})"


# 0.84 (Regular pass 4, item A3). With its crotches filleted (section_joins) the § has a neck at each: from the
# counter's end (its pointed corner) across the ink to the fillet. Towards the Bold the engine carries the fillet in
# with the stroke and the counter's end hardly moves: the neck thinned 50.7 > 48.4 > 45.5 at 400 / 666 / 800 (the
# sharp crotch before was a corner, read as one and skipped). In a master heavier than the Regular the neck is held
# to the Regular's (SECTION_NECK): the fillet's two ends slide back along their neighbouring curves' own tangents
# (each with its fillet-side handle; the curves' near handles stay), a wider, shallower fillet. Every other point
# stays as the engine drew it. Tried and withdrawn (build/owner11/a3, tools/secturns.py): the fillet moved out whole
# (an inflection in the stroke above it between the masters, audit_axis turns at 622.7, even at a 6-unit move), the
# fillet with the curves either side (the left side bulged past the lower bowl), the counter's end slid back along
# the spine (an inflection in the counter), the branch neck's law 1.22 (a 34-unit move).
SECTION_NECK = 1.0


def section_necks(reg, font, v, name="section"):
    import ladder as _LDS
    import white as WHITE
    from ufoLib2.objects import Point
    if name not in reg or name not in font or v["f"] == 0:
        return None
    R = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in reg[name].contours]
    N = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in font[name].contours]
    if len(R) != 2 or [len(P) for P in R] != [len(P) for P in N]:
        return f"{name}: necks left (structure)"
    oi = max(range(2), key=lambda k: abs(A.signed_area(R[k])))
    ci = 1 - oi
    import math

    def corners(P):
        n = len(P)
        out = []
        for i, q in enumerate(P):
            if q[2] is None:
                continue
            a, b = P[(i - 1) % n], P[(i + 1) % n]
            u = A.unit((q[0] - a[0], q[1] - a[1]))
            w = A.unit((b[0] - q[0], b[1] - q[1]))
            out.append((math.degrees(math.acos(max(-1, min(1, u[0] * w[0] + u[1] * w[1])))), i))
        return [i for _a, i in sorted(out, reverse=True)[:2]]

    def neck(cs, k):
        c = cs[ci][k][:2]
        D = WHITE._dense(cs[oi], 1.0)
        best = min(D, key=lambda d: math.dist(d[:2], c))
        return math.dist(best[:2], c), best

    share = SECTION_NECK
    P = [list(q) for q in N[oi]]
    n = len(P)
    on = [i for i, q in enumerate(P) if q[2]]
    log = []
    # 0.90 (D2): each crotch fillet (the outer curve the neck lands on, in the Regular) keeps its drawing: its handles
    # the Regular's offsets from their nodes, carried with the nodes (the engine's map pulled the lower fillet's far
    # handle 15 units further than its node, to a unit from it: the crotch filled and the node kinked 3.6 degrees)
    Ro = R[oi]
    for k in corners(R[ci]):
        s0_ = neck(R, k)[1][2]
        s1_ = on[(on.index(s0_) + 1) % len(on)]
        if (s1_ - s0_) % n == 3 and Ro[(s0_ + 1) % n][2] is None:
            for m_, o_ in (((s0_ + 1) % n, s0_), ((s1_ - 1) % n, s1_)):
                P[m_][0] = P[o_][0] + Ro[m_][0] - Ro[o_][0]
                P[m_][1] = P[o_][1] + Ro[m_][1] - Ro[o_][1]
            log.append(f"fillet at {Ro[s0_][:2]} carried whole")
    N[oi] = [tuple(q) for q in P]
    for k in corners(R[ci]):
        n0, b0 = neck(R, k)
        n1, b1 = neck(N, k)
        # 0.90 (D2): towards the Light the neck is held to the serif tip's share at that weight (audit_axis's floor
        # there, the Regular's neck or the tip, whichever is less, times the tip's law), not the Regular's: the Light's
        # neck read 23 at 300 against 28
        # (both ways, D2): the neck is held to the least audit_axis allows there, the Regular's or the serif tip's at
        # that weight, whichever is less, and a unit: holding the Regular's whole 63.9 at the Bold slid the lower
        # fillet 42 units, filled the crotch and left its neighbour's handle a unit long (a 3.6-degree kink at 600)
        want = min(n0 * share, _LDS.TIP * v["tip"]) + 1.0 if v["f"] > 0 else min(n0, _LDS.TIP) * v["tip"] + 1.0
        if n1 >= want - 0.5:
            log.append(f"neck {n0:.1f} > {n1:.1f} (law {want:.1f}) kept")
            continue
        s0 = b1[2]                                   # the fillet: the outer segment the neck lands on
        s1 = on[(on.index(s0) + 1) % len(on)]
        # each of the fillet's two nodes slides back along its neighbouring curve's own tangent (towards that curve's
        # near handle, which stays), its fillet-side handle with it: no curve changes its direction at a node, so
        # none gains a turn between the masters (moving the fillet out whole put an inflection into the stroke above
        # it, audit_axis turns at 622.7)
        P0 = [list(q) for q in P]
        moves = []
        for m, o, h in ((s0, (s0 - 1) % n, (s0 + 1) % n), (s1, (s1 + 1) % n, (s1 - 1) % n)):
            L_ = math.dist(P0[m][:2], P0[o][:2])
            moves.append((m, h, A.unit((P0[o][0] - P0[m][0], P0[o][1] - P0[m][1])), L_))

        def apply(t):
            Q_ = [list(q) for q in P0]
            for m, h, e, L_ in moves:
                tt = min(t, 0.8 * L_)
                for j_ in (m, h):
                    Q_[j_][0] += e[0] * tt
                    Q_[j_][1] += e[1] * tt
            cs_ = [list(N[0]), list(N[1])]
            cs_[oi] = [tuple(q) for q in Q_]
            return Q_, neck(cs_, k)[0]
        lo_, hi_ = 0.0, 60.0
        for _ in range(30):
            mid_ = (lo_ + hi_) / 2
            if apply(mid_)[1] < want:
                lo_ = mid_
            else:
                hi_ = mid_
        P, got = apply(hi_)
        log.append(f"neck {n0:.1f} > {n1:.1f} > {got:.1f} (the fillet's ends {hi_:.1f} back along their curves)")
    N[oi] = [(round(q[0]), round(q[1]), q[2], q[3]) for q in P]
    for c_, Pn in zip(font[name].contours, N):
        c_.points = [Point(x, y, t, smooth=s_) for x, y, t, s_ in Pn]
    return f"{name}: " + "; ".join(log)


# ------------------------------------------------------------------ 0.91 (H2): the § from Area's own parts
# The owner (0.91): the § was Libre Baskerville's drawing with joins added (section_joins, section_necks: 0.84 to
# 0.90); its crotches filled at the Bold and it read darker than the letters. It is now one construction from Area's
# parts, run in the Regular (normalize, after the C6 economy) and again in each master (bold.bold_font) at that
# master's strokes, so no engine reading of it is left:
#   - one S stroke, the upper half: the ball the $'s round end (dollar.ball_width: the 3's ball, 88 at the Regular;
#     its rise, sides and apex dollar's BALL_RISE, BALL_SIDE, BALL_APEX); the arch and the neck into the ball the
#     hairline (o's top: HAIR 53 at the Regular); the outer side and the spine the round stroke (o's side: ROUND 82);
#     the far side round, thinning to the hairline at the crotch;
#   - the lower half the upper turned 180 degrees about the box's middle (point symmetric: one half drawn);
#   - the counter between the spines a superellipse (SEC_CNT_P) along an axis SEC_TILT under level, SEC_CNT_LEN of the
#     width long and SEC_CNT_MINOR across, its ends round; on it six nodes (its right, top and left extremes and its
#     long edges' middles, each turned), its handles solved as one closed curve at one curvature;
#   - the two outer crotches sharp corners, each where the far side's outer edge and the next half's outer side meet,
#     placed along SEC_CROTCH_DIR from the counter's end so the neck there (counter to outline) is the hairline;
#   - the box: top SEC_TOP and bottom SEC_BOT of the cap height (the references' 1.015 / -0.200); width SEC_W of the
#     master's S ink (0.87: the references' w/h 0.47 against S's 0.89 asked the same thing two ways; 0.87 of S gives
#     w/h 0.487, the middle of the two);
#   - the tensions S's and s's: the arch's quarters 0.47 at the top extreme and 0.70 at the side's (S's top), the
#     spine 0.60, the bowl's outer and inner 0.57 / 0.60 (at.py's Bowl), the ball's as $'s; every smooth node at one
#     curvature (at most 1.15 apart), the spine's middle node an inflection on the node as S's are.
SEC_TOP, SEC_BOT = 1.015, -0.200
SEC_W = 0.87
SEC_TILT = 48.0                       # 0.92 (H-C): 45 (was 35): the counter opens taller (0.37 of the sign, references
                                      # 0.37 / 0.38 for the oval counters) and its ends reach the crotches
SEC_CNT_LEN, SEC_CNT_MINOR, SEC_CNT_P = 0.84, 0.54, 2.6   # 0.92 (H-C): 0.84 x 0.54 (was 0.78 x 0.44: a slit at 24-48 px)
SEC_SPINE_OUT = 0.50                  # the spines' outer edges off the middle, of the width, every master: the counter's
                                      # half minor at most this less the round stroke (0.92 H-C: 0.50, was 0.415; the
                                      # counter gives way only where the strokes would close the bowls)
SEC_YL, SEC_YLI = 0.36, 0.32          # the top bowl's outer and inner left extremes: share of the way top to middle
SEC_XT, SEC_XTI = 0.486, 0.53         # the arch's outer and inner top extremes across the width (S's 0.486)
SEC_BALL_X, SEC_BALL_DROP = 0.944, 0.512   # the ball's outer side across the width ($ 0.944); its inner side under
                                           # the arch's inner edge, of the ball (0.512: at the Regular the lowest point
                                           # 0.34 of the way from the top to the middle, as drawn)
SEC_CROTCH_DIR = 95.0                 # the crotch's direction off the counter's upper-left end (degrees); 0.92 (H-C): 100
                                      # (was 125: the notch pointed below the merge, which read 1.49 stems across)
SEC_YR_UP = 0.25                      # the far side's outer extreme: share of the way from the counter's right extreme
                                      # up to the spine's middle
SEC_SPINE_TILT = 10.0                 # 0.92 (H-C2): the spine's inflection, where the inner edge leaves the hook's turn
                                      # and starts to follow the counter: the counter's edge point with this direction
                                      # (degrees under level), a round stroke off it, at that direction
SEC_CNT_H = 0.37                      # 0.92 (H-C2): the counter's height, of the sign's (0: from the width)
SEC_YLI_SHARE = 0.30                  # 0.92 (H-C2): the hook's inner left between the inflection and the arch's inside
SEC_UNIT = True                       # 0.92 (H-C2): the terminals span c's unit only ((5) and (1) as c has them)
SEC_SPINE_FOLLOW = True               # 0.92 (H-C2): the spine's edge runs a round stroke off the counter from the
                                      # inflection through the counter's minor-axis end (at the counter's tilt) to the far
                                      # side (one more node: the spine no longer crosses the counter at 21 degrees)
SEC_T_ARCH, SEC_T_SPINE = (0.47, 0.70), 0.60
SEC_OUTER, SEC_INNER = 0.57, 0.60
SEC_LIB = "area.section"
# 0.92 (H-C, build/r092/PLAN.md F7; G2 A9: the § read 1.35 of S's gray, a dark S-band with a slit counter, its balls
# 1.02 of the stem and its crotches merging 1.49 stems across): its strokes S's, lighter, and its balls the letters'.
SEC_SPINE = 0.78                      # the round stroke (spines and sides): this share of S's spine (its inscribed circle
                                      # at its middle; references 0.65 to 0.91, Crimson Pro 0.85); was o's side
SEC_BALL = 0.82                       # the ball terminals: T8's ball (ends.ball_solve: the egg, its neck NECK_SHARE of the
                                      # hairline, its growth) at this share of the capital stem (references 0.75 to 0.89)
SEC_SPINE_READ = 1.0                  # the spine's largest circle at its middle over the round stroke as built (the stroke is
                                      # set off the counter across its 45-degree axis; the spine leans 32): r = SEC_SPINE x
                                      # S's spine / this, so the spine reads SEC_SPINE of S's
SEC_SPINE_BOX = 0.06                  # S's spine read with the circle's centre within this share of S's box of its middle


def _sec_rot(p, c):
    return (2 * c[0] - p[0], 2 * c[1] - p[1])


def _superellipse(a, b, p, n=720):
    import numpy as np
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)
    c, s = np.cos(t), np.sin(t)
    return np.c_[a * np.sign(c) * np.abs(c) ** (2 / p), b * np.sign(s) * np.abs(s) ** (2 / p)]


class SecChain(A.Chain):
    """Handles solved: each segment's two handles near target shares of their reach; one curvature across every smooth
    node (within `tight`), the inflection nodes (`flips`) equal and opposite (radius about 2000, as S's spine); no flat
    place and no inflection inside a curve."""

    def __init__(self, nodes, smooth, targets, flips=(), tight=1.15):
        super().__init__(nodes, ["C"] * (len(nodes) - 1), smooth)
        self.targets, self.flips, self.tight_ = targets, set(flips), tight
        self.closed = False

    def solve(self):
        import numpy as np
        from scipy.optimize import least_squares
        idx = list(range(len(self.kinds)))
        fixed = getattr(self, "fixed", {})                 # 0.92 (H-C): segments whose handles are held (T8's terminal)
        free = sorted(getattr(self, "free", {}))          # nodes that may slide along their own tangent (within
        base = {n: self.nodes[n] for n in free}            # self.free[n] units), the least slide that evens them
        nf = 2 * len(idx)

        def put(x):
            for j, n in enumerate(free):
                (p, d_) = base[n]
                self.nodes[n] = ((p[0] + d_[0] * x[nf + j], p[1] + d_[1] * x[nf + j]), d_)
            for i in idx:
                a, b = self._reach(i)
                self.lens[i] = [a * math.exp(x[2 * i]), b * math.exp(x[2 * i + 1])]

        def res(x):
            put(x)
            S = self.segs()
            out = [0.01 * x[nf + j] for j in range(len(free))]
            for i in idx:
                if i in fixed and None not in fixed[i]:
                    continue
                ta, tb = self.targets[i]
                out += [0.4 * (x[2 * i] - math.log(ta)), 0.4 * (x[2 * i + 1] - math.log(tb))]
                ks = [A.curvature(S[i], t / 12) for t in range(13)]
                pos, neg = max(ks), min(ks)
                top_ = max(abs(pos), abs(neg)) or 1e-9
                out.append(30 * min(max(pos, 0), max(-neg, 0)) / top_)
                ak = [abs(k) for k in ks]
                dip = max(min(max(ak[:m + 1]), max(ak[m:])) - ak[m] for m in range(13)) / top_
                out.append(20 * max(0.0, dip - 0.03))
            rng = list(range(1, len(self.nodes) - 1)) + ([len(self.nodes) - 1] if self.closed else [])
            for n in rng:
                if not self.smooth[n % len(self.smooth)]:
                    continue
                k1, k2 = A.curvature(S[n - 1], 1.0), A.curvature(S[n % len(S)], 0.0)
                if n in self.flips:
                    out.append(3000 * (k1 + k2))
                    out.append(3000 * max(0.0, 4e-4 - abs(k1)) + 3000 * max(0.0, 4e-4 - abs(k2)))
                    out.append(3000 * max(0.0, k1 * k2 * 1e3))
                    continue
                out.append(100 * max(0.0, abs(math.log((abs(k1) + 1e-7) / (abs(k2) + 1e-7))) - math.log(self.tight_)))
            return np.array(out)
        x0 = np.array([math.log(t) for i in idx for t in self.targets[i]] + [0.0] * len(free))
        lo = [math.log(0.2)] * nf + [-self.free[n] for n in free]
        hi = [math.log(1.0)] * nf + [self.free[n] for n in free]
        for i, (la, lb) in fixed.items():
            a, b = self._reach(i)
            for j, l_, rr in ((2 * i, la, a), (2 * i + 1, lb, b)):
                if l_ is None:
                    continue
                v = math.log(l_ / rr)
                x0[j], lo[j], hi[j] = v, v - 1e-9, v + 1e-9
        r = least_squares(res, x0, bounds=(lo, hi), method="trf", diff_step=1e-4,
                          xtol=1e-10, ftol=1e-10, max_nfev=3000)
        put(r.x)
        self.cost = float(np.sum(r.fun ** 2))
        return self.cost


def _section1(r, h, d, W, neck_w, stem=78.0, ball=False, unit=None):
    """One § at round stroke r, hairline h, ball d, ink width W, the crotch placed for a neck of neck_w: (outer
    segments, counter segments, info); the ink's left edge at x 0."""
    import numpy as np
    from scipy.optimize import minimize
    import dollar as DOL
    T, B = round(SEC_TOP * CAP_SIGN), round(SEC_BOT * CAP_SIGN)
    c = (W / 2, (T + B) / 2)
    # ---- the counter
    # the counter gives way as the spines grow (towards the Bold); towards the Light it keeps the Regular's shape and
    # the spines come in (the bowls open). As it narrows its long sides take an ellipse's curvature (a superellipse
    # over 2 has none at its minor axis's ends: the Bold's narrow counter met 1.27 there)
    a, b = SEC_CNT_LEN * W / 2, min(SEC_SPINE_OUT * W - r, SEC_CNT_MINOR * W / 2)
    p_ = 2 + (SEC_CNT_P - 2) * min(1.0, b / (SEC_CNT_MINOR * W / 2))
    th = math.radians(-SEC_TILT)
    u, v = (math.cos(th), math.sin(th)), (-math.sin(th), math.cos(th))
    if SEC_CNT_H:                                   # 0.92 (H-C2): the long axis set for the counter's height, every
        def _ht(a_):                                # master (its width followed the master's and read 0.35 to 0.39)
            E_ = _superellipse(a_, b, p_)
            ys_ = E_[:, 0] * u[1] + E_[:, 1] * v[1]
            return float(ys_.max() - ys_.min())
        lo_a, hi_a = b, 3 * W
        for _ in range(40):
            mid = (lo_a + hi_a) / 2
            lo_a, hi_a = (mid, hi_a) if _ht(mid) < SEC_CNT_H * (T - B) else (lo_a, mid)
        a = (lo_a + hi_a) / 2
    E = _superellipse(a, b, p_)
    Cp = np.c_[c[0] + E[:, 0] * u[0] + E[:, 1] * v[0], c[1] + E[:, 0] * u[1] + E[:, 1] * v[1]]
    iT, iR, iL = int(np.argmax(Cp[:, 1])), int(np.argmax(Cp[:, 0])), int(np.argmin(Cp[:, 0]))
    cright = tuple(Cp[iR])

    def fit(i0, i1, d0, d1):
        idx = [(i0 + k) % len(Cp) for k in range((i1 - i0) % len(Cp) + 1)]
        pts = Cp[idx]
        p0, p3 = tuple(pts[0]), tuple(pts[-1])

        def cost(L):
            s = (p0, (p0[0] + d0[0] * L[0], p0[1] + d0[1] * L[0]), (p3[0] - d1[0] * L[1], p3[1] - d1[1] * L[1]), p3)
            q = np.array([A.bez(s, t) for t in np.linspace(0, 1, 60)])
            dd = np.min(np.hypot(pts[:, None, 0] - q[None, :, 0], pts[:, None, 1] - q[None, :, 1]), axis=1)
            return float(np.sum(dd ** 2))
        ch = math.dist(p0, p3)
        Lr = minimize(cost, [0.4 * ch, 0.4 * ch], method="Nelder-Mead").x
        return (p0, (p0[0] + d0[0] * Lr[0], p0[1] + d0[1] * Lr[0]), (p3[0] - d1[0] * Lr[1], p3[1] - d1[1] * Lr[1]), p3)
    iM = int(np.argmax(E[:, 1]))                   # the long edge's middle (the minor axis's end), its flattest place
    vd = (-u[0], -u[1])
    full = [fit(iR, iM, (0, 1), vd), fit(iM, iT, vd, (-1, 0)), fit(iT, iL, (-1, 0), (0, -1))]
    full += [tuple(_sec_rot(p, c) for p in sg) for sg in full]

    def shares(sg):
        p0, p1, p2, p3 = sg
        u0 = A.unit((p1[0] - p0[0], p1[1] - p0[1]))
        u3 = A.unit((p3[0] - p2[0], p3[1] - p2[1]))
        return (math.dist(p0, p1) / A.meet(p0, u0, p3, (-u3[0], -u3[1])),
                math.dist(p3, p2) / A.meet(p3, (-u3[0], -u3[1]), p0, u0))
    cn = [(sg[0], A.unit((sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]))) for sg in full]
    cn.append(cn[0])
    cc = SecChain(cn, [True] * 7, [shares(sg) for sg in full], tight=1.05)
    cc.closed = True
    cc.solve()
    half_c = cc.segs()[:3]
    counter = half_c + [tuple(_sec_rot(p, c) for p in sg) for sg in half_c]
    # ---- the crotch: off the counter's upper-left end along SEC_CROTCH_DIR, where the counter is neck_w away
    L_end = (c[0] - a * u[0], c[1] - a * u[1])
    cr = math.radians(SEC_CROTCH_DIR)
    bis = (math.cos(cr), math.sin(cr))

    def nearest(p):
        return float(np.min(np.hypot(Cp[:, 0] - p[0], Cp[:, 1] - p[1])))
    lo_, hi_ = 0.0, 300.0
    for _ in range(50):
        m = (lo_ + hi_) / 2
        if nearest((L_end[0] + bis[0] * m, L_end[1] + bis[1] * m)) < neck_w:
            lo_ = m
        else:
            hi_ = m
    Lc = (L_end[0] + bis[0] * hi_, L_end[1] + bis[1] * hi_)
    Rc = _sec_rot(Lc, c)
    yL = T - SEC_YL * (T - c[1])
    xT = SEC_XT * W
    xbo = SEC_BALL_X * W
    rise = DOL.BALL_RISE * d
    yb = T - h - rise - SEC_BALL_DROP * d                   # the ball's inner side SEC_BALL_DROP of the ball under the
                                                            # arch's inner edge (a fixed share of the height let the
                                                            # Bold's 123 ball touch the arch: its inner top went flat)
    O9 = (c[0] + v[0] * (b + r), c[1] + v[1] * (b + r))       # the spine's upper edge: a round stroke off the counter
    yR = cright[1] + SEC_YR_UP * (O9[1] - cright[1])

    def arc_dir(p0, t0, p1):
        """The direction at p1 of the circle through p0 (tangent t0 there) and p1, travelling from p0."""
        ch = A.unit((p1[0] - p0[0], p1[1] - p0[1]))
        a0, ac = math.atan2(t0[1], t0[0]), math.atan2(ch[1], ch[0])
        dd = (ac - a0 + math.pi) % (2 * math.pi) - math.pi
        return (math.cos(a0 + 2 * dd), math.sin(a0 + 2 * dd))
    e_up = arc_dir((0.0, yL), (0.0, -1.0), Lc)                # the outer side run on past its extreme to the crotch
    e_up = (-e_up[0], -e_up[1])
    e_dn = arc_dir(_sec_rot((W, yR), c), (0.0, 1.0), Lc)      # the far side's outer edge on to the crotch
    e_dn = (-e_dn[0], -e_dn[1])
    D, U, Lf, Rt = (0.0, -1.0), (0.0, 1.0), (-1.0, 0.0), (1.0, 0.0)
    st_ = math.radians(-SEC_SPINE_TILT)
    nst = (math.sin(-st_), math.cos(st_))                  # the outward normal where the counter runs at SPINE_TILT
    k_ = int(np.argmax(Cp[:, 0] * nst[0] + Cp[:, 1] * nst[1]))
    I9 = (Cp[k_][0] + nst[0] * r, Cp[k_][1] + nst[1] * r)   # the inflection: a round stroke off the counter there
    y7 = (T - SEC_YLI * (T - c[1]) if not SEC_YLI_SHARE else      # the hook's inner left: a share of the way
          I9[1] + SEC_YLI_SHARE * (T - h - I9[1]))                    # from the inflection up to the arch's inside
    P4 = (xbo, yb + rise)
    ta = SEC_T_ARCH
    if unit:                                    # 0.92 (H-C2): the terminal joins the chain at c's unit's own neck
        (o5, _t5), (o1, t1), th1 = unit         # node (1), c's inner top: as far in from the ball's outer side (4)
        P1 = (P4[0] + o1[0], T - th1)           # and under the arch's top as c's T8 has it; (5) the arch's top
        x5 = P4[0] + o5[0] if SEC_UNIT > 1 else xT                         # (SEC_UNIT 2: as far in as c's (5))
        nodes = [(Lc, e_up), ((0.0, yL), U), ((x5, T), Rt), (P4, D), ((xbo - d / 2, yb), Lf),
                 ((xbo - d, yb + rise), U), (P1, t1), ((r, y7), D),
                 (I9, (math.cos(st_), math.sin(st_))), (O9, u), ((W, yR), D), (Rc, e_dn)]
        targets = [(0.55, 0.55), (ta[1], ta[0]), (SEC_OUTER, SEC_OUTER), (DOL.BALL_SIDE, DOL.BALL_APEX),
                   (DOL.BALL_APEX, DOL.BALL_SIDE), (SEC_INNER, SEC_INNER), (ta[0], ta[1]), (0.55, 0.55),
                   (SEC_T_SPINE, SEC_T_SPINE), (0.55, 0.55), (0.55, 0.55)]
        fl, i1n, uni, slid = 8, 6, (2, 3, 4, 5), None
    else:
        nodes = [(Lc, e_up), ((0.0, yL), U), ((xT, T), Rt), (P4, D), ((xbo - d / 2, yb), Lf),
                 ((xbo - d, yb + rise), U), ((SEC_XTI * W, T - h), Lf), ((r, y7), D),
                 (I9, (math.cos(st_), math.sin(st_))), (O9, u), ((W, yR), D), (Rc, e_dn)]
        targets = [(0.55, 0.55), (ta[1], ta[0]), (SEC_OUTER, SEC_OUTER), (DOL.BALL_SIDE, DOL.BALL_APEX),
                   (DOL.BALL_APEX, DOL.BALL_SIDE), (SEC_INNER, SEC_INNER), (ta[0], ta[1]), (0.55, 0.55),
                   (SEC_T_SPINE, SEC_T_SPINE), (0.55, 0.55), (0.55, 0.55)]
        fl, i1n, uni, slid = 8, 6, (2, 3, 4, 5), 6
    nn = len(nodes)
    ch = SecChain(nodes, [False] + [True] * (nn - 2) + [False], targets, flips=(fl,))
    ch.free = {slid: 0.10 * W} if slid is not None else {}                                # the arch's inner top may slide level (the ball and the
                                                            # left side's inner edge move it with the master's strokes)
    cost = ch.solve()
    half = ch.segs()
    tnote = None
    if ball:
        half, tnote = _sec_ball(half, d, h, stem, i1n)
        # the chain's other handles solved again with the terminal ((5) to (1), segments 2 to 5) held, so the arch and
        # the inner side meet T8's curves at one curvature (T8 alone moves only the handles beside (1) and (5))
        nodes2 = [(half[0][0], A.unit((half[0][1][0] - half[0][0][0], half[0][1][1] - half[0][0][1])))]
        for sg in half:
            dv = (sg[3][0] - sg[2][0], sg[3][1] - sg[2][1])
            nodes2.append((sg[3], A.unit(dv)))
        ch2 = SecChain(nodes2, [False] + [True] * (nn - 2) + [False], targets, flips=(fl,))
        ch2.fixed = {i: (math.dist(half[i][0], half[i][1]), math.dist(half[i][3], half[i][2])) for i in uni}
        if unit:                                # the unit's own handles beside (5) and (1) kept
            a_, b_ = uni[0] - 1, uni[-1] + 1
            ch2.fixed[a_] = (None, math.dist(half[a_][3], half[a_][2]))
            ch2.fixed[b_] = (math.dist(half[b_][0], half[b_][1]), None)
        for i in (0, 9):                                     # the crotch ends' handles keep their directions
            pass
        cost = ch2.solve()
        half = ch2.segs()
    outer = half + [tuple(_sec_rot(p, c) for p in s) for s in half]
    return [("C", s) for s in outer], [("C", s) for s in counter], dict(W=W, T=T, B=B, c=c, cost=cost, ball=tnote)


CAP_SIGN = 712.0


def _sec_ball(half, d, h, stem, i1n=6):
    """0.92 (H-C): the upper half's terminal ((1) the arch's inner top, node 6, to (5) its outer top, node 2: c's top
    terminal, in c's frame) rebuilt by T8's ball solve (ends.ball_terminal, kind "c"): the egg at ball d, its neck
    NECK_SHARE of the hairline h, the ball's reach (its outer side) kept; the handles either side of (1) and (5) in the
    chain solved with it for one curvature. -> (segments, note)"""
    import ends as EN
    P = [[half[0][0][0], half[0][0][1], "curve", True]]
    for sg in half:
        P += [[sg[1][0], sg[1][1], None, False], [sg[2][0], sg[2][1], None, False], [sg[3][0], sg[3][1], "curve", True]]
    i1 = 3 * i1n                                     # (1); step -1 runs (2) (3) (4) (5) at the nodes before it
    note, _m = EN.ball_terminal(P, i1, -1, ((1, 0), (0, 1)), "c", d, h, stem)
    out = []
    for k in range(len(half)):
        q = P[3 * k: 3 * k + 4]
        out.append(tuple((float(x[0]), float(x[1])) for x in q))
    return out, note


def _true_neck(outer, counter):
    import numpy as np
    O = np.array([A.bez(sg, t / 40) for _k, sg in outer for t in range(40)])
    Cn = np.array([A.bez(sg, t / 40) for _k, sg in counter for t in range(40)])
    return float(np.hypot(Cn[:, None, 0] - O[None, :, 0], Cn[:, None, 1] - O[None, :, 1]).min())


def section_construct(r, h, d, W, stem=78.0, unit=None):
    """The § at round stroke r, hairline h, ball d, ink width W (T8's ball solve at small stem `stem`): UFO point
    contours [outer, counter] and info. The crotch is placed so the true neck (counter to outline) is the hairline
    (secant steps)."""
    import loops as LP
    import curvecheck as K
    nw = h
    for _ in range(4):
        outer, counter, info = _section1(r, h, d, W, nw, stem, unit=unit)
        got = _true_neck(outer, counter)
        if abs(got - h) < 0.3:
            break
        nw += h - got
    outer, counter, info = _section1(r, h, d, W, nw, stem, ball=True, unit=unit)     # the terminals (T8) once, on the last
    got = _true_neck(outer, counter)
    info["neck"] = got
    P = A.to_points(outer)
    if A.signed_area(P) < 0:
        P = A._reverse(P)
    Q = A.to_points(counter)
    if A.signed_area(Q) > 0:
        Q = A._reverse(Q)
    cs = []                                                 # 0.92 (H-C2): judged in whole units, as the glyph keeps
    for P_ in (P, Q):                                       # them: handles on the whole-unit points that keep one line
        L_ = [list(q) for q in P_]                          # and one curvature across each node (amp._round_handles)
        A._round_handles(L_)
        cs.append([tuple(q) for q in L_])
    yr = (-1000, 2000)
    b0, w0 = K.report("section", cs, yr)[:2]
    ev = [[(round(q[0]), round(q[1]), q[2], q[3]) for q in LP.even_nodes(P_, yr, target=1.15)[0]] for P_ in cs]
    for k_, P_ in enumerate(ev):                            # the evened handles back on one line through each node
        L_ = [list(q) for q in P_]                          # (pathlint: 1.8 units off at the spine's inflections)
        A._round_handles(L_)
        ev[k_] = [tuple(q) for q in L_]
    b1, w1 = K.report("section", ev, yr)[:2]
    out = ev if (len(b1), w1) < (len(b0), w0) else cs
    return [_unit_fix(P_, yr) for P_ in out], info


def _unit_fix(P, yr, tol=1.2, reach=6):
    """0.92 (H-C2): a smooth node over `tol` in whole units (a long, nearly level curve's handles rounded) gets the two
    whole-unit handle lengths, each on its own direction and both on one line (under 0.5 degrees), that leave the
    least ratio there and no node beside it worse than `tol` or than it was."""
    import curvecheck as K
    P = [list(q) for q in P]
    n = len(P)
    for _round in range(2):
        for i, _xy, _g, ka, kb, ratio, flip, kinds in K.nodes([tuple(q) for q in P], yr):
            if kinds != "CC" or ratio is None or flip or ratio <= tol:
                continue
            ia, ib = (i - 1) % n, (i + 1) % n
            q = P[i]
            da = A.unit((P[ia][0] - q[0], P[ia][1] - q[1]))
            db = A.unit((P[ib][0] - q[0], P[ib][1] - q[1]))
            la, lb = math.dist(P[ia][:2], q[:2]), math.dist(P[ib][:2], q[:2])
            before = {j: r for j, *_x, r, f_, k_ in K.nodes([tuple(x) for x in P], yr) if k_ == "CC" and r is not None and not f_}
            best = (ratio, None)
            others0 = {b_ for b_ in K.report("", [[tuple(x) for x in P]], yr)[0] if "x across it" not in b_}
            for ea in range(-reach, reach + 1):
                ca = (round(q[0] + da[0] * (la + ea)), round(q[1] + da[1] * (la + ea)))
                for eb in range(-reach, reach + 1):
                    cb = (round(q[0] + db[0] * (lb + eb)), round(q[1] + db[1] * (lb + eb)))
                    ua, ub = A.unit((ca[0] - q[0], ca[1] - q[1])), A.unit((cb[0] - q[0], cb[1] - q[1]))
                    if math.degrees(math.acos(max(-1, min(1, -(ua[0] * ub[0] + ua[1] * ub[1]))))) > 0.5:
                        continue
                    Q = [list(x) for x in P]
                    Q[ia][0], Q[ia][1], Q[ib][0], Q[ib][1] = ca[0], ca[1], cb[0], cb[1]
                    now = {j: r for j, *_x, r, f_, k_ in K.nodes([tuple(x) for x in Q], yr) if k_ == "CC" and r is not None and not f_}
                    if any(now.get(j, 0) > max(before.get(j, 0), tol) + 1e-6 for j in now if j != i):
                        continue
                    r_i = now.get(i, 1.0)                    # a flip now: curvecheck's inflection on a node
                    if r_i < best[0]:
                        oth = {b_ for b_ in K.report("", [[tuple(x) for x in Q]], yr)[0] if "x across it" not in b_}
                        if oth <= others0:
                            best = (r_i, Q)
            if best[1] is not None:
                P = best[1]
    return [tuple(q) for q in P]


def s_spine(font):
    """S's spine: the largest circle in S with its centre within SEC_SPINE_BOX of S's box of the box's middle."""
    import ends as EN
    P = [[p.x, p.y, p.type, p.smooth] for p in font["S"].contours[0].points]
    xs, ys = [q[0] for q in P], [q[1] for q in P]
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    dx, dy = SEC_SPINE_BOX * (max(xs) - min(xs)), SEC_SPINE_BOX * (max(ys) - min(ys))
    return EN.inscribed(P, (cx - dx, cy - dy, cx + dx, cy + dy))[0]


def section_readings(font):
    """This master's strokes for the §: (round stroke SEC_SPINE of S's spine, o's top hairline, the ball SEC_BALL of the
    capital stem, S's ink width x SEC_W, the small stem T8 reads its ball solve at)."""
    import ends as EN
    R = A.readings(font)
    xs = [p.x for c in font["S"].contours for p in c.points]
    small, cap = EN._stems(font)
    return (SEC_SPINE * s_spine(font) / SEC_SPINE_READ, R["h"], SEC_BALL * cap, SEC_W * (max(xs) - min(xs)), small,
            c_unit(font) if SEC_UNIT else None)


def c_unit(font):
    """0.92 (H-C2): c's terminal unit as built by T8 in this master: (5) and (1) off its ball's outer side (4), with
    their directions along the §'s run (arch to ball to inner arch): ((offset 5, direction), (offset 1, direction))."""
    import ends as EN
    i1, step = EN.BALL_KINDS["c"][:2]
    P = [(p.x, p.y) for p in font["c"].contours[0].points]
    n = len(P)
    at = lambda k: P[(i1 + step * k) % n]                                  # noqa: E731
    p1, p4, p5 = at(0), at(9), at(12)
    t5 = A.unit((at(11)[0] - p5[0], at(11)[1] - p5[1]))                   # towards (4)
    t1 = A.unit((at(-1)[0] - p1[0], at(-1)[1] - p1[1]))                   # towards (0)
    top = max(q[1] for q in P)
    return (((p5[0] - p4[0], p5[1] - p4[1]), t5), ((p1[0] - p4[0], p1[1] - p4[1]), t1), top - p1[1])


def section_regular(font, name="section"):
    """The Regular's § from the construction; its side bearings kept (the advance follows the new width)."""
    if name not in font or "S" not in font:
        return f"{name}: not built"
    g = font[name]
    xs = [p.x for c in g.contours for p in c.points]
    lsb, rsb = min(xs), g.width - max(xs)
    r, h, d, W, st, un = section_readings(font)
    cs, info = section_construct(r, h, d, W, st, un)
    nx = [q[0] for P in cs for q in P]
    dx = round(lsb - min(nx))
    A._put(g, [[(round(x) + dx, round(y), t, s_) for x, y, t, s_ in P] for P in cs])
    g.width = round(max(nx) + dx + rsb)
    g.lib[SEC_LIB] = {"version": 1}
    g.lib.pop("area.section_joins", None)
    return (f"{name}: built (advance {g.width}; round {r:.0f} hair {h:.0f} ball {d:.0f} width {W:.0f}, "
            f"neck {info['neck']:.1f}, points {[len(P) for P in cs]})")


def section_master(reg, font, sides, name="section"):
    """A master's §: the construction at this master's strokes; sides(reg_contours, new_contours) -> (shift, width).
    Only on the Regular's point structure (types point for point); otherwise the engine's reading stays."""
    if name not in reg or SEC_LIB not in reg[name].lib or name not in font or "S" not in font:
        return None
    r, h, d, W, st, un = section_readings(font)
    cs, info = section_construct(r, h, d, W, st, un)
    R_c = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in reg[name].contours]
    if [[q[2] for q in P] for P in cs] != [[q[2] for q in P] for P in R_c]:
        return f"{name}: the construction does not match the Regular's points {[len(P) for P in cs]}; engine kept"
    shift, width = sides(R_c, cs)
    g = font[name]
    A._put(g, [[(round(x) + shift, round(y), t, s_) for x, y, t, s_ in P] for P in cs])
    g.width = width
    return (f"{name}: construction (round {r:.0f} hair {h:.0f} ball {d:.0f} width {W:.0f}, neck {info['neck']:.1f})")


# 0.84 (Regular pass 4, item 5, in the masters). With the 7's diagonal the capitals' thick (balance.seven_diagonal),
# the Light's thinner diagonal brought its outer edge's top corner over the bar's top (718 against 712): the bar's
# right end, a straight cut, turned back on itself (audit_axis crossings at 317). In a master where the cut is
# shorter than the Regular's share of the bar (33 of 73), the corner slides down the diagonal's outer edge to that
# share of the master's bar, and the cut's top corner comes level with it (the cut stays upright; the bar is that much
# shorter).
def seven_end(reg, font, name="seven"):
    if name not in reg or name not in font:
        return None
    R, P = reg[name].contours[0].points, font[name].contours[0].points
    if len(R) != len(P):
        return f"{name}: end left (structure)"
    n = len(P)
    top_r = max(q.y for q in R)
    i19 = max((i for i, q in enumerate(R) if q.type and q.y == top_r), key=lambda i: R[i].x)
    i18, i17 = (i19 - 1) % n, (i19 - 2) % n
    under = [i for i, q in enumerate(R) if q.type and top_r - 120 < q.y < top_r - 20 and q.x > R[i19].x - 200]
    if not under or R[i18].type != "line" or R[i17].type != "line":
        return f"{name}: end not found, left"
    iu = min(under, key=lambda i: R[i].y)                      # the bar's underside where the diagonal leaves it
    bar_r = top_r - R[iu].y
    share = (top_r - R[i18].y) / bar_r
    top_m = P[i19].y
    under_m = P[iu].y
    want = top_m - share * (top_m - under_m)
    if P[i18].y <= want:
        return f"{name}: end kept ({top_m - P[i18].y:.0f} of {top_m - under_m:.0f})"
    a, b = P[i17], P[i18]
    x = a.x + (want - a.y) * (b.x - a.x) / (b.y - a.y)
    was = (b.x, b.y)
    b.x, b.y = round(x), round(want)
    P[i19].x = b.x
    return f"{name}: end corner {was} > ({b.x}, {b.y})"
