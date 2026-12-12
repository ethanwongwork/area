"""Area Serif 0.90 (C6, Regular): curve economy, last of the outline rules, on every glyph.

Owner, 2026-12: "all bezier curves ... smooth curves and mathematically correct, efficient, and dont place more points
than necessary to achieve a simple and consistent shape."

Four general rules, each guarded so no outline moves more than MOVE_MAX (1 unit for a node taken out, 2 for evening):
  merge     a smooth node between two curves that is neither at an extreme (its tangent within EXT_DEG of level or
            upright), nor an inflection (the curvature changes sign across it), nor a corner, goes when one cubic with
            the two outer nodes' own tangents (whole-unit handles on those tangents) runs within MERGE_TOL of both old
            curves; and a node between two straights on one line goes. Refused where the one curve would pass an
            extreme without a node, or its handles past their meeting point, or where curvecheck reads a fault of any
            kind more on the glyph.
  extremes  `clean.add_nodes` once more on every glyph (rules after it, the signs' soft ends, the arms, @ (C), left
            curves passing an extreme without a node).
  even      `figs.even_glyph` (every smooth node at one curvature, handle lengths only, its own guards) on every glyph
            curvecheck reads a curvature jump on, kept only where no outline point moves over MOVE_EVEN.
  line      a smooth node whose two handles are off one line by G1 to LINE_MAX degrees: the shorter handle turned onto
            the longer's line (`normalize.align_short_handles`'s rule), kept where curvecheck reads no new fault.
The held shapes (the owner's: & ∂ 6 9 and their small forms, the arrows, g.ss02, x; decisions: e g 7 0) are not
touched. The right-hand form of a turned or mirrored pair is not cleaned itself: its source is, then the pair rules
run again (`charset.turned_pairs`, `charset.mirrors`)."""
import math

import numpy as np

EXT_DEG = 3.0          # A1's class: a tangent within 3 degrees of level or upright is an extreme (or one to move there)
MERGE_TOL = 1.0        # the brief: a node goes when one curve keeps the outline within 1 unit
MOVE_EVEN = 2.0        # the brief: a clean-up that moves a letter more than 2 units is withdrawn
LINE_MAX = 9.0         # handles off one line by more than this are a corner drawn smooth: left to its rule
HELD = {"ampersand", "partialdiff", "six", "nine", "sixsuperior", "sixinferior", "ninesuperior", "nineinferior",
        "g.ss02", "uni0261", "x", "e", "g", "seven", "zero",
        "arrowboth", "arrowdown", "arrowleft", "arrowright", "arrowup", "arrowupdn", "uni2196", "uni2197", "uni2198",
        "uni2199", "uni21B5", "uni21E4", "uni21E5", "uni21E7", "uni21EA"}


# ------------------------------------------------------------------------------------------------ cubic helpers
def _bez(p, t):
    t = np.asarray(t)[:, None]
    u = 1 - t
    return u ** 3 * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t ** 3 * p[3]


def _d1(p, t):
    u = 1 - t
    return 3 * u * u * (p[1] - p[0]) + 6 * u * t * (p[2] - p[1]) + 3 * t * t * (p[3] - p[2])


def _d2(p, t):
    return 6 * (1 - t) * (p[2] - 2 * p[1] + p[0]) + 6 * t * (p[3] - 2 * p[2] + p[1])


def _k(p, t):
    a, b = _d1(p, t), _d2(p, t)
    n = math.hypot(*a)
    return 0.0 if n < 1e-9 else (a[0] * b[1] - a[1] * b[0]) / n ** 3


def _dense(curves, n=96):
    return np.vstack([_bez(c, np.linspace(0, 1, n)) for c in curves])


def _dist(A, B):
    """Largest distance from a point of A to the polyline B (both dense)."""
    out = 0.0
    a0, a1 = B[:-1], B[1:]
    v = a1 - a0
    vv = (v * v).sum(1) + 1e-12
    for p in A:
        t = np.clip(((p - a0) * v).sum(1) / vv, 0, 1)
        d = np.hypot(*(a0 + v * t[:, None] - p).T).min()
        out = max(out, d)
    return out


def _fit(samples, p0, p3, d0, d3, iters=8):
    """Least-squares cubic p0 -> p3 leaving along d0 and arriving along d3 (unit vectors): handle lengths (a, b)."""
    L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(samples, axis=0).T))])
    ts = L / (L[-1] or 1)
    a = b = math.dist(p0, p3) / 3
    for _ in range(iters):
        B0, B1, B2, B3 = (1 - ts) ** 3, 3 * (1 - ts) ** 2 * ts, 3 * (1 - ts) * ts ** 2, ts ** 3
        base = np.outer(B0 + B1, p0) + np.outer(B2 + B3, p3)
        M = np.stack([np.outer(B1, d0).ravel(), np.outer(B2, -d3).ravel()], 1)
        (a, b), *_ = np.linalg.lstsq(M, (samples - base).ravel(), rcond=None)
        cur = np.array([p0, p0 + a * d0, p3 - b * d3, p3])
        dt = np.linspace(0, 1, 401)
        dense = _bez(cur, dt)
        ts = np.array([dt[np.argmin(np.hypot(*(dense - s).T))] for s in samples])
    return a, b


def _on_tangent(p, d, length, ref_dev):
    """Whole-unit handle points near p + d * length that leave p along d (within the old handle's own deviation)."""
    out = []
    for dl in np.linspace(-3, 3, 13):
        q = p + d * (length + dl)
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                c = (round(q[0]) + ox, round(q[1]) + oy)
                v = np.array(c) - p
                L = math.hypot(*v)
                if L < 2:
                    continue
                dev = abs(math.degrees(math.atan2(d[0] * v[1] - d[1] * v[0], d[0] * v[0] + d[1] * v[1])))
                if dev <= max(ref_dev, 0.25):
                    out.append((abs(L - length), dev, c))
    out = sorted(set(out))
    return [c for *_x, c in out[:8]]


def _dev(d, v):
    L = math.hypot(*v)
    if L < 1e-9:
        return 0.0
    return abs(math.degrees(math.atan2(d[0] * v[1] - d[1] * v[0], d[0] * v[0] + d[1] * v[1])))


def _passes_extreme(p):
    """The curve passes a level or upright extreme more than a unit away from its ends."""
    for ax in (0, 1):
        f = [(_d1(p, t))[ax] for t in np.linspace(0.02, 0.98, 97)]
        for i in range(1, len(f)):
            if f[i] * f[i - 1] < 0:
                t = 0.02 + 0.96 * i / 96
                v = _bez(p, [t])[0][ax]
                if min(abs(v - p[0][ax]), abs(v - p[3][ax])) >= 1.0:
                    return True
    return False


def _tension_ok(p):
    """Each handle short of the point where the two handles' lines meet (tension at most 1)."""
    d0, d3 = p[1] - p[0], p[2] - p[3]
    den = d0[0] * d3[1] - d0[1] * d3[0]
    if abs(den) < 1e-9:
        return True
    w = p[3] - p[0]
    s = (w[0] * d3[1] - w[1] * d3[0]) / den
    r = (w[0] * d0[1] - w[1] * d0[0]) / den
    if s <= 0 or r <= 0:
        return True                                   # an S or a wide turn: no meeting point ahead
    return s >= 1.0 - 1e-6 and r >= 1.0 - 1e-6        # s, r: the meeting point in handle lengths


# ------------------------------------------------------------------------------------------------ glyph helpers
def _pts(g):
    return [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]


def _put(g, cs):
    from ufoLib2.objects import Point
    for c, P in zip(g.contours, cs):
        if [(p.type) for p in c.points] == [q[2] for q in P]:
            for p, q in zip(c.points, P):
                p.x, p.y = q[0], q[1]
        else:
            c.points[:] = [Point(q[0], q[1], q[2], q[3]) for q in P]


def _g2(P):
    """A1's G2 breaks (make_fixes.py): two curves both 40 long or more meeting within a degree, curvature 4 times
    across the node (one sign or the other: an inflection's jump counts too)."""
    import curvecheck as K
    n = 0
    S = K.segments(P)
    for a, b in zip(S, S[1:] + S[:1]):
        if a[0] != "C" or b[0] != "C":
            continue
        ta, tb = K.tangent(a, True), K.tangent(b, False)
        if math.degrees(math.acos(max(-1, min(1, ta[0] * tb[0] + ta[1] * tb[1])))) > 1:
            continue
        if K.length(a) < 40 or K.length(b) < 40:
            continue
        k1, k2 = abs(K.end_k(a, True)), abs(K.end_k(b, False))
        hi, lo = max(k1, k2), min(k1, k2) + 1 / 5000
        if hi > 1 / 1000 and hi / lo >= 4:
            n += 1
    return n


def _faults(name, cs):
    import curvecheck as K
    from collections import Counter
    bad = K.report(name, cs, (-1000, 2000))[0]
    c = Counter(next((k for k in ("x across", "off one line", "leaves the straight", "flat place", "inflection", "falls")
                      if k in b), "other") for b in bad)
    g2 = sum(_g2(P) for P in cs if any(q[2] for q in P))
    if g2:
        c["g2"] = g2
    # A1's typeaudit kinds a clean-up must not add: handles past their meeting point, a curve bending both ways,
    # a curve whose handles lie on its chord (a straight drawn as a curve)
    for P in cs:
        if not any(q[2] for q in P):
            continue
        for sg in K.segments(P):
            if sg[0] != "C":
                continue
            p = np.array(sg[1], float)
            if not _tension_ok(p):
                c["over"] += 1
            ks = [_k(p, t) for t in np.linspace(0.005, 0.995, 100)]
            if any(ks[i] * ks[i - 1] < 0 and min(abs(ks[i]), abs(ks[i - 1])) > 0 for i in range(1, len(ks))) and \
                    max(abs(x) for x in ks) > 1e-4:
                c["s"] += 1
            ch = p[3] - p[0]
            L = math.hypot(*ch)
            if L > 4 and all(abs((q[0] - p[0][0]) * ch[1] - (q[1] - p[0][1]) * ch[0]) / L < 0.5 for q in p[1:3]):
                c["flat"] += 1
        m = len(P)
        for i, q in enumerate(P):                     # typeaudit's kink: a node 0.5 to 10 degrees from smooth
            if not q[2]:
                continue
            a, b = P[(i - 1) % m], P[(i + 1) % m]
            if (a[0], a[1]) == (q[0], q[1]) or (b[0], b[1]) == (q[0], q[1]):
                continue
            if 0.5 <= _dev((q[0] - a[0], q[1] - a[1]), (b[0] - q[0], b[1] - q[1])) <= 10:
                c["kink"] += 1
    c = +c
    return c, bad


def _worse(c0, c1):
    return any(c1[k] > c0.get(k, 0) for k in c1)


def _outline(P):
    """Dense samples of one closed contour [(x, y, type, smooth)]."""
    n = len(P)
    first = next(i for i, q in enumerate(P) if q[2])
    out, buf, prev = [], [], first
    for k in range(1, n + 1):
        i = (first + k) % n
        if P[i][2] is None:
            buf.append(i)
            continue
        a = np.array(P[prev][:2], float)
        if len(buf) == 2:
            out.append(_bez(np.array([a, P[buf[0]][:2], P[buf[1]][:2], P[i][:2]], float), np.linspace(0, 1, 48)[:-1]))
        else:
            out.append(np.array([a + (np.array(P[i][:2]) - a) * t for t in np.linspace(0, 1, 12)[:-1]]))
        buf, prev = [], i
    o = np.vstack(out)
    return np.vstack([o, o[:1]])


def moved(cs0, cs1):
    """The largest distance between two drawings of a glyph, contour by contour, both ways."""
    if len(cs0) != len(cs1):
        return float("inf")
    m = 0.0
    for P, Q in zip(cs0, cs1):
        if P == Q:
            continue
        A, B = _outline(P), _outline(Q)
        m = max(m, _dist(A[::2], B), _dist(B[::2], A))
    return m


# ------------------------------------------------------------------------------------------------ the rules
def _candidates(P):
    """Indices of on-curve smooth nodes between two curves, with (h-2, h-1, h+1, h+2, p0, p3) indices."""
    n = len(P)
    for i, q in enumerate(P):
        if q[2] != "curve" or n < 8:
            continue
        ia, ib, i0 = (i - 1) % n, (i - 2) % n, (i - 3) % n
        ic, id_, i3 = (i + 1) % n, (i + 2) % n, (i + 3) % n
        if P[ia][2] is not None or P[ib][2] is not None or P[i0][2] is None:
            continue
        if P[ic][2] is not None or P[id_][2] is not None or P[i3][2] != "curve":
            continue
        if len({i0, ib, ia, i, ic, id_, i3}) < 7:
            continue
        yield i, (i0, ib, ia, ic, id_, i3)


def _merge_one(P, i, idx):
    """The contour without node i, or None (with the reason)."""
    i0, ib, ia, ic, id_, i3 = idx
    A = np.array([P[i0][:2], P[ib][:2], P[ia][:2], P[i][:2]], float)
    B = np.array([P[i][:2], P[ic][:2], P[id_][:2], P[i3][:2]], float)
    tin, tout = A[3] - A[2], B[1] - B[0]
    if math.hypot(*tin) < 1 or math.hypot(*tout) < 1:
        return None
    if _dev(tin, tout) > 1.0:
        return None                                   # a corner
    d = tout / math.hypot(*tout)
    off = math.degrees(math.atan2(abs(d[1]), abs(d[0])))
    if min(off, 90 - off) <= EXT_DEG:
        return None                                   # an extreme: its node stays
    k1, k2 = _k(A, 1.0), _k(B, 0.0)
    if k1 * k2 < 0:
        return None                                   # an inflection
    d0, d3 = A[1] - A[0], B[3] - B[2]
    if math.hypot(*d0) < 1 or math.hypot(*d3) < 1:
        return None
    u0, u3 = d0 / math.hypot(*d0), d3 / math.hypot(*d3)
    # an outer node where a straight runs in: the curve leaves along the straight (within 3 degrees: a kink mended)
    n_ = len(P)
    pa, pb = P[(i0 - 1) % n_], P[(i3 + 1) % n_]
    if pa[2] is not None and P[i0][2] == "line":
        v = A[0] - np.array(pa[:2], float)
        if math.hypot(*v) > 1 and _dev(v, u0) <= 3:
            u0 = v / math.hypot(*v)
    if pb[2] == "line":
        v = np.array(pb[:2], float) - B[3]
        if math.hypot(*v) > 1 and _dev(v, u3) <= 3:
            u3 = v / math.hypot(*v)
    old = np.vstack([_bez(A, np.linspace(0, 1, 60)[:-1]), _bez(B, np.linspace(0, 1, 60))])
    a, b = _fit(old[::2], A[0], B[3], u0, u3)
    if a <= 1 or b <= 1:
        return None
    best = None
    for h1 in _on_tangent(A[0], u0, a, 0.0):
        for h2 in _on_tangent(B[3], -u3, b, 0.0):
            p = np.array([A[0], h1, h2, B[3]], float)
            new = _bez(p, np.linspace(0, 1, 120))
            e = max(_dist(old[::3], new), _dist(new[::3], old))
            if best is None or e < best[0]:
                best = (e, h1, h2, p)
    if best is None or best[0] > MERGE_TOL:
        return None
    e, h1, h2, p = best
    if _passes_extreme(p) or not _tension_ok(p):
        return None
    ks = [_k(p, t) for t in np.linspace(0.0, 1.0, 101)]
    if any(ks[i] * ks[i - 1] < 0 for i in range(1, len(ks))):
        return None                                   # the one curve would bend both ways
    Q = list(P)
    Q[ib] = (h1[0], h1[1], None, False)
    Q[id_] = (h2[0], h2[1], None, False)
    Q[i3] = P[i3]
    drop = {ia, i, ic}
    # the first handle of the merged curve is at ib, the second at id_
    Q = [q for j, q in enumerate(Q) if j not in drop]
    return Q, e


def _collinear(P):
    """Contour without on-curve nodes between two straights on one line (within 0.5 unit of the line)."""
    n = len(P)
    for i, q in enumerate(P):
        if q[2] != "line":
            continue
        a, b = P[(i - 1) % n], P[(i + 1) % n]
        if a[2] is None or b[2] != "line":
            continue
        v, w = np.array(b[:2]) - a[:2], np.array(q[:2]) - a[:2]
        L = math.hypot(*v)
        if L < 1 or _dev(w, v) > 1.0 or abs(v[0] * w[1] - v[1] * w[0]) / L > 0.5:
            continue
        if not (0 < np.dot(w, v) < L * L):
            continue
        return [r for j, r in enumerate(P) if j != i], (q[0], q[1])
    return None


def merge(font, names):
    """Take out every node one curve (or one straight) can do without; returns {glyph: [(x, y, error)]}."""
    done = {}
    for name in names:
        g = font[name]
        cs = _pts(g)
        f0, _ = _faults(name, cs)
        notes = []
        changed = True
        while changed:
            changed = False
            for ci, P in enumerate(cs):
                r = _collinear(P)
                if r:
                    cs[ci] = r[0]
                    notes.append((r[1][0], r[1][1], 0.0))
                    changed = True
                    break
                for i, idx in _candidates(P):
                    r = _merge_one(P, i, idx)
                    if r is None:
                        continue
                    trial = [list(Q) for Q in cs]
                    trial[ci] = r[0]
                    f1, _ = _faults(name, trial)
                    if _worse(f0, f1):
                        continue
                    cs, f0 = trial, f1
                    notes.append((P[i][0], P[i][1], round(r[1], 2)))
                    changed = True
                    break
                if changed:
                    break
        if notes:
            _put(g, cs)
            done[name] = notes
    return done


def extremes(font, names):
    import clean as CLEAN
    before = {n: _pts(font[n]) for n in names}
    added = CLEAN.add_nodes(font, names)
    # an added node is checked: within a unit of the drawing and no new curvecheck fault, or the glyph goes back
    out, back = [], []
    for n in sorted({a.split(" ")[0] for a in added}):
        cs = _pts(font[n])
        m = _moved_split(before[n], cs)
        if m > 1.0 or _worse(_faults(n, before[n])[0], _faults(n, cs)[0]):
            _put_whole(font[n], before[n])
            back.append(f"{n} ({m:.2f})")
            continue
        out += [a for a in added if a.split(" ")[0] == n]
    return out, back


def _moved_split(cs0, cs1):
    return moved(cs0, cs1)


def _put_whole(g, cs):
    from ufoLib2.objects import Point
    for c, P in zip(g.contours, cs):
        c.points[:] = [Point(q[0], q[1], q[2], q[3]) for q in P]


def even(font, names):
    import figs as FIGS
    out = []
    for n in names:
        cs = _pts(font[n])
        f0, bad = _faults(n, cs)
        if not f0.get("x across"):
            continue
        try:
            r = FIGS.even_glyph(font, n)
        except Exception as e:                        # a glyph the evening cannot read: as drawn
            _put_whole(font[n], cs)
            continue
        new = _pts(font[n])
        if new == cs:
            continue
        m = moved(cs, new)
        if m > MOVE_EVEN:
            _put_whole(font[n], cs)
            out.append(f"{n}: withdrawn, moves {m:.1f}")
            continue
        out.append(f"{n}: {r} (moves {m:.2f})")
    return out


RATIO_AIM = 1.22       # under curvecheck's 1.25 with room for whole-unit rounding


def _ratio_at(P, i):
    """(k_in, k_out, ratio) at on-curve i between two curves of P, or None."""
    import curvecheck as K
    for a, b in _cc_pairs(P):
        if a[3] == i:
            ka, kb = K.end_k(a, True), K.end_k(b, False)
            lo, hi = sorted((abs(ka), abs(kb)))
            return ka, kb, (hi / lo if lo > 1e-9 else float("inf"))
    return None


def _cc_pairs(P):
    import curvecheck as K
    S = K.segments(P)
    for a, b in zip(S, S[1:] + S[:1]):
        if a[0] == "C" and b[0] == "C":
            yield a, b


def _ease_node(P, i):
    """Trials for one smooth node: the node's own handle lengths (directions kept, whole units) moved so the
    curvature either side meets within RATIO_AIM: the tighter side's handle lengthened, the looser side's shortened,
    or both by half the way (curvature at a curve's end is 2/3 of the far handle's distance from the tangent over the
    near handle's length squared)."""
    n = len(P)
    r = _ratio_at(P, i)
    if r is None:
        return []
    ka, kb, ratio = r
    if ka * kb < 0 or ratio <= 1.25 or min(abs(ka), abs(kb)) < 1e-6:
        return []
    ha, hb = (i - 1) % n, (i + 1) % n
    N = np.array(P[i][:2], float)
    va, vb = np.array(P[ha][:2], float) - N, np.array(P[hb][:2], float) - N
    la, lb = math.hypot(*va), math.hypot(*vb)
    if la < 2 or lb < 2:
        return []
    ua, ub = va / la, vb / lb
    out = []
    A, B = abs(ka), abs(kb)
    # k ~ 1 / l^2: lengths that bring the ratio to RATIO_AIM
    tight_a = A > B
    for share in (0.0, 0.5, 1.0):                     # share of the change taken by the tighter side
        # the curvatures sought: the tighter k_t falls by f^share, the looser k_l rises by f^(1-share), f = ratio/aim
        f = ratio / RATIO_AIM
        kt = (A if tight_a else B) / f ** share
        kl = (B if tight_a else A) * f ** (1 - share)
        ka2, kb2 = (kt, kl) if tight_a else (kl, kt)
        la2, lb2 = la * math.sqrt(A / ka2), lb * math.sqrt(B / kb2)
        Q = list(P)
        ca = _on_tangent(N, ua, la2, _dev(ua, va))
        cb = _on_tangent(N, ub, lb2, _dev(ub, vb))
        if not ca or not cb:
            continue
        Q[ha] = (ca[0][0], ca[0][1], None, False)
        Q[hb] = (cb[0][0], cb[0][1], None, False)
        out.append(Q)
    return out


def ease(font, names, parts_guard=()):
    """Every smooth node between two curves whose curvature jumps over curvecheck's 1.25: its two handle lengths
    moved the least way that brings it under (`_ease_node`), kept where the glyph reads no fault more of any kind,
    its worst ratio no higher, no outline point over MOVE_EVEN from the drawing, and (letters with a branch) no
    parts.check failure more."""
    import parts as PARTS
    import curvecheck as K
    out = []
    for n in names:
        g = font[n]
        cs0 = _pts(g)
        f0, bad0 = _faults(n, cs0)
        if not f0.get("x across"):
            continue
        cs = [list(P) for P in cs0]
        fixed = 0
        for _round in range(3):
            moved_any = False
            for ci in range(len(cs)):
                for a, b in list(_cc_pairs(cs[ci])):
                    i = a[3]
                    if not cs[ci][i][3] or min(K.length(a), K.length(b)) < K.MIN_SPAN:
                        continue
                    best = None
                    for Q in _ease_node(cs[ci], i):
                        trial = [list(P) for P in cs]
                        trial[ci] = Q
                        f1, _ = _faults(n, trial)
                        if _worse(f0, f1) or sum(f1.values()) >= sum(f0.values()):
                            continue
                        m = moved(cs0, trial)
                        if m > MOVE_EVEN:
                            continue
                        if best is None or (sum(f1.values()), m) < best[0]:
                            best = ((sum(f1.values()), m), trial, f1)
                    if best:
                        cs, f0 = best[1], best[2]
                        fixed += 1
                        moved_any = True
            if not moved_any:
                break
        if not fixed:
            continue
        if n in parts_guard:
            b0 = len([x for x in PARTS.check(font)[1] if x.startswith((n + " ", n + ":"))])
            _put(g, cs)
            b1 = len([x for x in PARTS.check(font)[1] if x.startswith((n + " ", n + ":"))])
            if b1 > b0:
                _put(g, cs0)
                out.append(f"{n}: withdrawn (parts.check {b0} > {b1})")
                continue
        else:
            _put(g, cs)
        fa, _ = _faults(n, cs0)
        out.append(f"{n}: ratios {fa.get('x across', 0)} > {f0.get('x across', 0)}, faults {sum(fa.values())} > "
                   f"{sum(f0.values())}, moves {moved(cs0, cs):.2f}")
    return out


def line_up(font, names):
    """Handles on one line at a smooth node (shorter turned onto the longer's line), where curvecheck reads it."""
    done = []
    for n in names:
        g = font[n]
        cs = _pts(g)
        f0, _ = _faults(n, cs)
        if not f0.get("off one line"):
            continue
        new = [list(P) for P in cs]
        for P in new:
            m = len(P)
            for k, q in enumerate(P):
                a, b = P[(k - 1) % m], P[(k + 1) % m]
                if not (q[2] and q[3] and a[2] is None and b[2] is None):
                    continue
                v1, v2 = (q[0] - a[0], q[1] - a[1]), (b[0] - q[0], b[1] - q[1])
                la, lb = math.hypot(*v1), math.hypot(*v2)
                if la < 1 or lb < 1:
                    continue
                bend = _dev(v1, v2)
                if not 2.0 < bend <= LINE_MAX:
                    continue
                if la >= lb:
                    u = (v1[0] / la, v1[1] / la)
                    best = min(((abs(_dev(u, (c[0] - q[0], c[1] - q[1]))), c) for c in
                                [(round(q[0] + u[0] * lb) + ox, round(q[1] + u[1] * lb) + oy) for ox in (-1, 0, 1) for oy in (-1, 0, 1)]
                                if math.hypot(c[0] - q[0], c[1] - q[1]) >= 1))
                    P[(k + 1) % m] = (best[1][0], best[1][1], None, False)
                else:
                    u = (v2[0] / lb, v2[1] / lb)
                    best = min(((abs(_dev(u, (q[0] - c[0], q[1] - c[1]))), c) for c in
                                [(round(q[0] - u[0] * la) + ox, round(q[1] - u[1] * la) + oy) for ox in (-1, 0, 1) for oy in (-1, 0, 1)]
                                if math.hypot(c[0] - q[0], c[1] - q[1]) >= 1))
                    P[(k - 1) % m] = (best[1][0], best[1][1], None, False)
        f1, _ = _faults(n, new)
        if new != cs and not _worse(f0, f1) and f1.get("off one line", 0) < f0["off one line"] and moved(cs, new) <= MOVE_EVEN:
            _put(g, new)
            done.append(f"{n} {f0['off one line']} > {f1.get('off one line', 0)}")
    return done


def _to_extreme(P, i, level):
    """The node moved along its two curves to their joint extreme (the level or upright point of the path they
    draw), each curve refitted with its far end's tangent kept and the axis at the node; whole units."""
    m = len(P)
    idx = [(i + d) % m for d in (-3, -2, -1, 0, 1, 2, 3)]
    if any(P[j][2] is not None for j in (idx[1], idx[2], idx[4], idx[5])) or P[idx[0]][2] is None or P[idx[6]][2] is None:
        return None
    A = np.array([P[j][:2] for j in idx[:4]], float)
    B = np.array([P[j][:2] for j in idx[3:]], float)
    path = np.vstack([_bez(A, np.linspace(0, 1, 200)[:-1]), _bez(B, np.linspace(0, 1, 200))])
    ax = 1 if level else 0                              # level tangent: the extreme in y; upright: in x
    side = 1 if (path[:, ax].max() - P[i][ax]) > (P[i][ax] - path[:, ax].min()) else -1
    k = int(np.argmax(path[:, ax] * side))
    if k in (0, len(path) - 1):
        return None
    E = np.round(path[k])
    tan = path[min(k + 1, len(path) - 1)] - path[max(k - 1, 0)]
    u = np.array([1.0, 0.0]) if level else np.array([0.0, 1.0])
    u = u if np.dot(u, tan) > 0 else -u
    d0 = A[1] - A[0]
    d3 = B[3] - B[2]
    if math.hypot(*d0) < 1 or math.hypot(*d3) < 1:
        return None
    d0, d3 = d0 / math.hypot(*d0), d3 / math.hypot(*d3)
    a1, b1 = _fit(path[:k + 1][::4], A[0], E, d0, u)
    a2, b2 = _fit(path[k:][::4], E, B[3], u, d3)
    if min(a1, b1, a2, b2) <= 1:
        return None
    Q = list(P)
    r = lambda v: (int(round(v[0])), int(round(v[1])))     # noqa: E731
    Q[idx[1]] = r(A[0] + d0 * a1) + (None, False)
    Q[idx[2]] = r(E - u * b1) + (None, False)
    Q[idx[3]] = (int(E[0]), int(E[1]), P[i][2], True)
    Q[idx[4]] = r(E + u * a2) + (None, False)
    Q[idx[5]] = r(B[3] - d3 * b2) + (None, False)
    return Q


def snap_extremes(font, names, lo=0.15, hi=5.0, limit={"Ohorn": 2.0}):
    """A smooth node between two curves whose tangent is within `hi` degrees of level or upright (but not on it) is
    the curve's extreme drawn a little off: both its handles turned onto the axis (lengths kept, whole units), so
    the curve passes its extreme at the node (Ǝ's horn: the extreme 0.03 along the next curve). Kept where the outline
    moves under a unit and curvecheck reads no fault more."""
    done = []
    for n in names:
        g = font[n]
        cs0 = _pts(g)
        cs = [list(P) for P in cs0]
        hits = 0
        for ci, P in enumerate(cs):
            m = len(P)
            for i, q in enumerate(P):
                if not (q[2] in ("curve", "qcurve") and q[3]):
                    continue
                a, b = P[(i - 1) % m], P[(i + 1) % m]
                if a[2] is not None or b[2] is not None:
                    continue
                v = (b[0] - a[0], b[1] - a[1])
                if math.hypot(*v) < 2:
                    continue
                ang = math.degrees(math.atan2(abs(v[1]), abs(v[0])))
                off = min(ang, 90 - ang)
                if not lo < off <= hi:
                    continue
                level = ang < 45
                la, lb = math.dist(a[:2], q[:2]), math.dist(b[:2], q[:2])
                sa = -1 if (a[0] - q[0] if level else a[1] - q[1]) < 0 else 1
                if level:
                    na, nb = (q[0] + sa * round(la), q[1]), (q[0] - sa * round(lb), q[1])
                else:
                    na, nb = (q[0], q[1] + sa * round(la)), (q[0], q[1] - sa * round(lb))
                Q = list(P)
                Q[(i - 1) % m] = (na[0], na[1], None, False)
                Q[(i + 1) % m] = (nb[0], nb[1], None, False)
                best = None
                for cand in (Q, _to_extreme(P, i, level)):
                    if cand is None:
                        continue
                    trial = [list(R) for R in cs]
                    trial[ci] = cand
                    mv = moved(cs0, trial)
                    if mv > limit.get(n, 1.0) or _worse(_faults(n, cs)[0], _faults(n, trial)[0]):
                        continue
                    if best is None or mv < best[0]:
                        best = (mv, cand)
                if best is None:
                    continue
                cs[ci] = P = best[1]
                hits += 1
        if hits:
            _put(g, cs)
            done.append(f"{n} {hits}")
    return done


SOFT_R = 7             # derive.SOFT: a cut end's two corners


def soft_corners(font, names, r=SOFT_R, k=0.55):
    """A soft corner (one short curve between a straight in and a straight out, turning 60 to 120 degrees) whose
    curve runs past the corner (the straight in ends beyond the straight out's line: f's foot at (305, 0), its handle
    14 out past the foot's side): rebuilt on the two lines, the straight in ending r before the lines' corner, the
    curve r along the straight out, handles k r (accents.corner's), the straight in level or upright again where it
    was within a degree of it."""
    done = []
    for n in names:
        g = font[n]
        cs = _pts(g)
        hit = 0
        for ci, P in enumerate(cs):
            m = len(P)
            for i, q in enumerate(P):
                if q[2] != "line":
                    continue
                h1, h2, e = P[(i + 1) % m], P[(i + 2) % m], P[(i + 3) % m]
                o = P[(i + 4) % m]
                s = P[(i - 1) % m]
                if h1[2] is not None or h2[2] is not None or e[2] != "curve" or o[2] != "line" or s[2] is None:
                    continue
                if math.dist(q[:2], e[:2]) > 3 * r:
                    continue
                uin = np.array(q[:2], float) - s[:2]
                uout = np.array(o[:2], float) - e[:2]
                if math.hypot(*uin) < 2 * r or math.hypot(*uout) < r:
                    continue
                uin, uout = uin / math.hypot(*uin), uout / math.hypot(*uout)
                turn = _dev(uin, uout)
                if not 80 <= turn <= 100:
                    continue
                # the corner: the straight in's line meets the straight out's line
                den = uin[0] * uout[1] - uin[1] * uout[0]
                w = np.array(e[:2], float) - s[:2]
                t = (w[0] * uout[1] - w[1] * uout[0]) / den
                X = np.array(s[:2], float) + uin * t
                # past the corner: the straight in reaches beyond X, or a handle lies beyond the straight out's line
                past = np.dot(np.array(q[:2], float) - X, uin) > 2 or \
                    any(np.dot(np.array(h[:2], float) - X, uin) > 2 for h in (h1, h2))   # more than rounding
                if not past:
                    continue
                d0 = abs(math.degrees(math.atan2(uin[1], uin[0]))) % 90
                if min(d0, 90 - d0) <= 1.0:                    # level or upright within a degree: on it
                    ax = 1 if abs(uin[0]) > abs(uin[1]) else 0
                    X[ax] = s[ax]
                    uin = np.array([round(uin[0]), round(uin[1])], float)
                A, B = X - uin * r, X + uout * r
                Q = list(P)
                Q[i] = (round(A[0]), round(A[1]), "line", q[3])
                Q[(i + 1) % m] = (round(A[0] + uin[0] * k * r), round(A[1] + uin[1] * k * r), None, False)
                Q[(i + 2) % m] = (round(B[0] - uout[0] * k * r), round(B[1] - uout[1] * k * r), None, False)
                Q[(i + 3) % m] = (round(B[0]), round(B[1]), "curve", e[3])
                cs[ci] = P = Q
                hit += 1
        if hit:
            _put(g, cs)
            done.append(f"{n} {hit}")
    return done


def hooked_k(font, pairs=(("khook", "k"),)):
    """ƙ's arm and leg are k's (throughs.K_k's two straight strokes at THIN_DIAG and THICK_DIAG, its brackets): k's
    outline moved onto ƙ's stem, its stem top (from the stem's right edge above the arm to the left edge's top)
    replaced by ƙ's hook. Advance kept."""
    out = []
    for name, base in pairs:
        if name not in font or base not in font or len(font[name].contours) != 1 or len(font[base].contours) != 1:
            continue
        H, Kp = _pts(font[name])[0], _pts(font[base])[0]

        def stem(P):
            # the left upright edge (longest upright straight at the left) and the right edge's node above the arm
            on = [i for i, q in enumerate(P) if q[2]]
            best = None
            for a, b in zip(on, on[1:] + on[:1]):
                if P[b][2] == "line" and abs(P[a][0] - P[b][0]) < 0.5 and abs(P[a][1] - P[b][1]) > 300:
                    L = abs(P[a][1] - P[b][1])
                    if best is None or (P[a][0], -L) < (best[2], -best[3]):
                        best = (a, b, P[a][0], L)
            return best
        sh, sk = stem(H), stem(Kp)
        if not sh or not sk:
            continue
        dx = sh[2] - sk[2]
        K2 = [(q[0] + dx, q[1], q[2], q[3]) for q in Kp]
        # the stem's left edge top (the edge's upper end) in each
        top_h = sh[0] if H[sh[0]][1] > H[sh[1]][1] else sh[1]
        top_k = sk[0] if K2[sk[0]][1] > K2[sk[1]][1] else sk[1]
        # the right edge's node above the arm: the on-curve with the stem's right x (left x + 78) whose y is highest
        # under the hook (ƙ: its line's top at 588; k: the ascender's 780)
        rx = sh[2] + 78
        rk = [i for i, q in enumerate(K2) if q[2] == "line" and abs(q[0] - rx) < 0.5 and q[1] > 500]
        rh = [i for i, q in enumerate(H) if q[2] == "line" and abs(q[0] - rx) < 0.5 and q[1] > 500]
        if len(rk) != 1 or len(rh) != 1:
            out.append(f"{name}: stem edges not found, left")
            continue

        def span(P, a, b):                                 # a .. b inclusive, forward round the contour
            m, j, s = len(P), a, []
            while True:
                s.append(P[j])
                if j == b:
                    return s
                j = (j + 1) % m
        hook = span(H, rh[0], top_h)
        rest = span(K2, top_k, rk[0])[1:-1]
        new = hook + rest
        # start the contour where ƙ's started (an on-curve), for bold.py's readings by position
        cs0 = [list(H)]
        out.append(f"{name}: arm and leg {base}'s (moved {dx:+g}), hook kept; nodes {sum(1 for q in H if q[2])} > "
                   f"{sum(1 for q in new if q[2])}; moved {moved(cs0, [new]):.1f}")
        from ufoLib2.objects import Point
        font[name].contours[0].points[:] = [Point(q[0], q[1], q[2], q[3]) for q in new]
    return out


def kinks(font, names, lo=0.3, hi=2.0):
    """A straight running into a curve with the curve's handle lo to hi degrees off the straight's line (A1's kinks:
    the f hook's level run across the stem in fl fb fh fk, 0.60 degrees): the handle turned onto the line (its
    length kept, whole units). Kept where the outline moves under a unit and curvecheck reads no
    fault more. A smooth node whose handles bend more than LINE_MAX is a corner: its flag says so (no point moves)."""
    done = []
    for n in names:
        g = font[n]
        cs0 = _pts(g)
        cs = [list(P) for P in cs0]
        hits = 0
        for ci, P in enumerate(cs):
            m = len(P)
            for i, q in enumerate(P):
                if not q[2]:
                    continue
                a, b = P[(i - 1) % m], P[(i + 1) % m]
                if q[3] and a[2] is None and b[2] is None:
                    if _dev((q[0] - a[0], q[1] - a[1]), (b[0] - q[0], b[1] - q[1])) > LINE_MAX:
                        P[i] = (q[0], q[1], q[2], False)
                        hits += 1
                    continue
                for line_end, h in ((a, b), (b, a)):
                    # the straight: q is a line's end (q is "line" with a on-curve before it, or the next is a line)
                    straight = (line_end is a and q[2] == "line" and a[2] is not None) or \
                               (line_end is b and b[2] == "line")
                    if not straight or h[2] is not None:
                        continue
                    u = (q[0] - line_end[0], q[1] - line_end[1]) if line_end is a else (q[0] - b[0], q[1] - b[1])
                    L = math.hypot(*u)
                    v = (h[0] - q[0], h[1] - q[1])
                    lh = math.hypot(*v)
                    if L < 10 or lh < 10:
                        continue
                    d = _dev(u, v)
                    if not lo < d <= (LINE_MAX if q[3] else hi):   # a node drawn smooth: up to LINE_MAX
                        continue
                    u = (u[0] / L, u[1] / L)
                    nh = (round(q[0] + u[0] * lh), round(q[1] + u[1] * lh))
                    if _dev(u, (nh[0] - q[0], nh[1] - q[1])) > lo:
                        continue
                    Q = list(P)
                    j = (i + 1) % m if h is b else (i - 1) % m
                    Q[j] = (nh[0], nh[1], None, False)      # the node's flag as it was: a line-to-curve corner
                    #                                         the drawing kept (curvecheck's ease reads smooth ones)
                    trial = [list(R) for R in cs]
                    trial[ci] = Q
                    if moved(cs0, trial) > 1.0 or _worse(_faults(n, cs)[0], _faults(n, trial)[0]):
                        continue
                    cs[ci] = P = Q
                    hits += 1
                    break
        if hits:
            for c, P in zip(g.contours, cs):
                for p, q in zip(c.points, P):
                    p.x, p.y, p.smooth = q[0], q[1], q[3]
            done.append(f"{n} {hits}")
    return done


def _pair_targets():
    import charset as CHARSET
    dst = {"exclamdown", "questiondown", "quoteleft"} | {d for _s, d in CHARSET.DOUBLES}
    return dst


def carriers(pre, names, share=0.75):
    """{base: [(glyph drawn on it, dx)]}: a glyph carries a base when at least `share` of the base's on-curve points
    stand in it at the same places, moved level by one dx (c in ¢ ȼ ꞓ, u in ʉ ư µ, a in æ ⱥ)."""
    from collections import Counter
    pts = {n: [(q[0], q[1]) for P in pre[n] for q in P if q[2]] for n in names}
    sets = {n: set(v) for n, v in pts.items()}
    ys = {n: {p[1] for p in v} for n, v in pts.items()}
    out = {}
    for b in names:
        sb = sets[b]
        if len(sb) < 6:
            continue
        for d in names:
            if d == b or len(sets[d]) <= len(sb) or len(ys[b] & ys[d]) < share * len(ys[b]):
                continue
            byy = {}
            for x, y in sets[d]:
                byy.setdefault(y, []).append(x)
            dxs = Counter(xd - x for x, y in sb for xd in byy.get(y, ()))
            if not dxs:
                continue
            dx = dxs.most_common(1)[0][0]
            if sum(1 for x, y in sb if (x + dx, y) in sets[d]) >= share * len(sb):
                out.setdefault(b, []).append((d, dx))
    return out


def follow(font, pre, fam, parts_guard=()):
    """A glyph drawn on a base takes the base's evening point for point (each moved point of the base, where the
    carrier has a point at its old place, moved by the base's dx, moves as it did), then its own evening for what is
    left; kept where the carrier reads no fault more than it had and moves no more than MOVE_EVEN."""
    out = []
    for b, ds in fam.items():
        now = _pts(font[b])
        if now == pre[b] or [len(P) for P in now] != [len(P) for P in pre[b]]:
            continue
        old_xy = {}
        for P, Q in zip(pre[b], now):
            for p, q in zip(P, Q):
                if p[:2] != q[:2]:
                    old_xy.setdefault(p[:2], set()).add(q[:2])
        mp = {k: next(iter(v)) for k, v in old_xy.items() if len(v) == 1}
        for d, dx in ds:
            cur = _pts(font[d])
            if [len(P) for P in cur] != [len(P) for P in pre[d]]:
                continue
            m2 = {(k[0] + dx, k[1]): (v[0] + dx, v[1]) for k, v in mp.items()}
            cand = [[(m2[q[:2]][0], m2[q[:2]][1], q[2], q[3]) if q[:2] in m2 else q for q in P] for P in pre[d]]
            if cand == pre[d]:
                continue
            f0, _ = _faults(d, pre[d])
            f1, _ = _faults(d, cand)
            if _worse(f0, f1) or moved(pre[d], cand) > MOVE_EVEN:
                out.append(f"{d}: {b}'s evening refused")
                continue
            _put(font[d], cand)
            more = ease(font, [d], parts_guard)
            out.append(f"{d}: {b}'s evening" + (f"; {more[0]}" if more else ""))
    return out


def regular(font, held=HELD):
    """Every rule on every outlined glyph but the held ones, in this order: ƙ's arm and leg (k's), soft corners run
    past their corner, nodes one curve can do without, extremes without a node, nodes just off their extreme, the
    curvature jumps, handles off one line; then the turned and mirrored pairs again. Returns the notes."""
    import charset as CHARSET
    import parts as PARTS
    skip = set(held) | _pair_targets()
    for a, b in CHARSET.MIRRORS:
        skip.add(CHARSET._name(font, b))
    names = [g.name for g in font if g.contours and g.name not in skip]
    before = {n: _pts(font[n]) for n in names}
    nodes0 = sum(1 for n in names for P in before[n] for q in P if q[2])
    hk = hooked_k(font)
    sc = soft_corners(font, names)
    m = merge(font, names)
    ext, back = extremes(font, names)
    se = snap_extremes(font, names)
    guard = set(PARTS.EXPECT) | set(CHARSET.EXT_LOWER)
    pre = {n: _pts(font[n]) for n in names}
    fam = carriers(pre, names)
    carried = {d for ds in fam.values() for d, _dx in ds}
    ev = ease(font, [n for n in names if n not in carried], parts_guard=guard)
    ev += follow(font, pre, fam, guard)
    ev += ease(font, [n for n in carried if _pts(font[n]) == pre[n]], parts_guard=guard)
    ln = line_up(font, names)
    kk = kinks(font, names)
    CHARSET.turned_pairs(font)
    CHARSET.mirrors(font)
    nodes1 = sum(1 for n in names for c in font[n].contours for q in c.points if q.type)
    worst = sorted(((moved(before[n], _pts(font[n])), n) for n in names if _pts(font[n]) != before[n]), reverse=True)
    return dict(hooked=hk, corners=sc, merged=m, extremes=ext, extremes_back=back, snapped=se, even=ev, lined=ln, kinks=kk,
                nodes=(nodes0, nodes1), moved=worst)
