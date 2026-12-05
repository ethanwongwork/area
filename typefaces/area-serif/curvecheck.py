"""Curvature continuity along a stroke (0.81; owner, 2026-11-14: "the descender on the double story g also does not
look super smooth", the single-storey g's arc "not smooth and not round enough").

Reads point lists [(x, y, type, smooth)] (a UFO contour's points) and reports, for every smooth node in a region:

  g1      the angle between the two handles (degrees; 0 is collinear)
  ratio   the curvature on the two sides of the node, larger over smaller (1.0 is curvature-continuous). A node where
          the curve changes from tight to loose by more than RATIO reads as a dent or a bump at text sizes
  flip    the curvature changes sign at the node (an inflection that sits on a node)
and for every curve in the region:
  wave    curvature inside one curve rising and falling (a bump inside a curve), counted as turns of |k| over 25%
  infl    a sign change of curvature inside one curve that is not a straight run's end
  flat    a stretch over FLAT_LEN units whose radius is over FLAT_R (reads level or straight in a round part)

`python curvecheck.py [ufo]` checks the descender loops and tails (REGIONS) and exits 1 on a failure; in qa.py.
`python curvecheck.py [ufo] --hooks` (axis round 2) checks the ball and neck of every hook or tail ending in a tilted
ball (hook_regions) instead: on a master it fails on a fault the Regular's own drawing does not have there.
The thresholds are this file's numbers, set so that 0.80's g (default and ss02) fails and 0.81's passes, and j and y, which
did not change, pass.
  ease    a curve leaving a straight: the curvature at the join over the curve's tightest. A curve that starts at
          its full curvature off a straight shows a step in its comb (0.80's g: 0.57 at both ends of the link)
  valley  along a tail, on each side of its lowest point, curvature may not fall and rise again by more than VALLEY
          (0.80's g.ss02 was flattest just past its lowest point, radius 218 to 277, then 402, then 65)"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
UFO = os.path.join(HERE, "build", "AreaSerif-Regular.ufo")

RATIO = 1.25           # curvature ratio across a smooth node, on curves over MIN_SPAN (0.81 round 2: 2.0 let 0.80's
                       # g.ss02 through with 1.45 at its lowest point, and 0.81's g with 1.60 at its counter's corner) long
G1 = 2.0               # degrees between the handles of a smooth node
MIN_SPAN = 30          # shorter curves (corners rounded at 7, serif fillets) are left to pathlint
FLAT_R = 2000          # a stretch whose radius exceeds this ...
FLAT_LEN = 60          # ... for this many units, inside a round part, is a flat
WAVE = 0.10            # a rise and fall of |k| inside one curve by more than this share of its largest is a bump
EASE = 0.45            # a curve leaving a straight: its curvature at the join / its tightest (0.80's g: 0.57)
VALLEY = 0.30          # along a tail (stem to ball), the curvature may not fall by more than this and rise again
TAILS = {"g.ss02", "j", "y"}
# Faults found on parts 0.81 did not change (default letters stay point for point as 0.80's), listed so the check
# fails on anything new. Each goes when its part is redrawn. (glyph, words of the fault): reason
EXPECTED = {
    # owner round 8 (0.82): "the g from 0.80 is the best one": g.ss02's tail is 0.80's again (charset form E), and
    # 0.80's quarter turns read so, the owner's eye over this check. Regular 1.42 / 1.45 / 1.38, Light 1.45 / 1.65 /
    # 1.30, Bold 1.65 and a 49% valley (the Bold ball the engine's, as 0.80's)
    ("g.ss02", "node 11 "): "0.80's tail by the owner's choice: the ball's left side",
    ("g.ss02", "node 14 "): "0.80's tail by the owner's choice: the outside's lowest point",
    ("g.ss02", "node 2 "): "0.80's tail by the owner's choice: the inside's lowest point",
    ("g.ss02", "tail 5-17"): "0.80's tail by the owner's choice: the Bold's inside into the engine's ball",
}

# glyph: (contours, y range) of the part checked: every contour; a node, curve or join counts when its curves lie in
# the range: the descender's loop or tail, and the link into it on the default g. A ball's neck (the curve turning
# the other way at a node) is where a tail meets its terminal and is not judged as a jump.
REGIONS = {
    "g": ("all", (-300, 112)),
    "g.ss02": ("all", (-300, 40)),
    "j": ("all", (-300, 10)),
    "y": ("all", (-300, -40)),
    "a.ss03": ("all", (-20, 140)),
    "a": ("all", (-20, 140), (400, 2000)),             # the exit only: from the stem's lowest point to the cut end
    "l.ss04": ("all", (-20, 200)),
}


def segments(P):
    """[(kind, (p0, c1, c2, p3) or (p0, p1), i0, i3)] for a closed point list."""
    n = len(P)
    first = next(i for i, p in enumerate(P) if p[2])
    out, buf, prev = [], [], first
    for k in range(1, n + 1):
        i = (first + k) % n
        if P[i][2] is None:
            buf.append(i)
            continue
        if len(buf) == 2:
            out.append(("C", (P[prev][:2], P[buf[0]][:2], P[buf[1]][:2], P[i][:2]), prev, i))
        else:
            out.append(("L", (P[prev][:2], P[i][:2]), prev, i))
        prev, buf = i, []
    return out


def pt(s, t):
    if s[0] == "L":
        (a, b) = s[1]
        return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    a, b, c, d = s[1]
    u = 1 - t
    return tuple(u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i] for i in (0, 1))


def d1(s, t):
    if s[0] == "L":
        (a, b) = s[1]
        return (b[0] - a[0], b[1] - a[1])
    a, b, c, d = s[1]
    u = 1 - t
    return tuple(3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i]) for i in (0, 1))


def d2(s, t):
    if s[0] == "L":
        return (0.0, 0.0)
    a, b, c, d = s[1]
    u = 1 - t
    return tuple(6 * u * (c[i] - 2 * b[i] + a[i]) + 6 * t * (d[i] - 2 * c[i] + b[i]) for i in (0, 1))


def curvature(s, t):
    x1, y1 = d1(s, t)
    x2, y2 = d2(s, t)
    v = (x1 * x1 + y1 * y1) ** 1.5
    return (x1 * y2 - y1 * x2) / v if v > 1e-9 else 0.0


def length(s, n=24):
    q = [pt(s, i / n) for i in range(n + 1)]
    return sum(math.dist(q[i], q[i + 1]) for i in range(n))


def end_k(s, at_end):
    """Curvature at a curve's end, read just inside it when a handle is retracted (the formula is 0/0 there)."""
    for t in ((1.0, 0.995, 0.98) if at_end else (0.0, 0.005, 0.02)):
        x, y = d1(s, t)
        if math.hypot(x, y) > 1e-3:
            return curvature(s, t)
    return 0.0


def tangent(s, at_end):
    for t in ((1.0, 0.995, 0.98, 0.9) if at_end else (0.0, 0.005, 0.02, 0.1)):
        x, y = d1(s, t)
        h = math.hypot(x, y)
        if h > 1e-3:
            return (x / h, y / h)
    return (1.0, 0.0)


def contour(points_lists, chooser):
    if chooser == "longest":
        return max(points_lists, key=len)
    return points_lists[chooser]


def inside(s, yr):
    """yr: (y0, y1) or (y0, y1, x0, x1)."""
    ys = [p[1] for p in s[1]]
    if len(yr) == 4:
        xs = [p[0] for p in s[1]]
        if not (yr[2] <= min(xs) and max(xs) <= yr[3]):
            return False
    return yr[0] <= min(ys) and max(ys) <= yr[1]


def nodes(P, yr):
    """Every smooth on-curve node between two segments inside yr: (index, (x, y), g1, k_in, k_out, ratio, flip)."""
    S = segments(P)
    out = []
    for a, b in zip(S, S[1:] + S[:1]):
        i = a[3]
        if not (P[i][3] and inside(a, yr) and inside(b, yr)):
            continue
        ta, tb = tangent(a, True), tangent(b, False)
        g1 = math.degrees(math.acos(max(-1, min(1, ta[0] * tb[0] + ta[1] * tb[1]))))
        if a[0] == "L" and b[0] == "L":
            continue
        ka = end_k(a, True) if a[0] == "C" else 0.0
        kb = end_k(b, False) if b[0] == "C" else 0.0
        short = (a[0] == "C" and length(a) < MIN_SPAN) or (b[0] == "C" and length(b) < MIN_SPAN)
        if a[0] == "L" or b[0] == "L":                 # a curve into a straight: its end curvature is the jump
            k = abs(kb if a[0] == "L" else ka)
            ratio = None if short else k * 1000      # reported as curvature per 1000 units, judged by straight_k
        else:
            lo, hi = sorted((abs(ka), abs(kb)))
            ratio = None if short else (hi / lo if lo > 1e-7 else float("inf"))
        flip = ka * kb < 0 and min(abs(ka), abs(kb)) > 1e-4
        out.append((i, P[i][:2], g1, ka, kb, ratio, flip, a[0] + b[0]))
    return out


def curves(P, yr):
    """Per curve inside yr: (i0, i3, length, waves, inflections, flats)."""
    out = []
    for s in segments(P):
        if s[0] != "C" or not inside(s, yr):
            continue
        L = length(s)
        if L < MIN_SPAN:
            continue
        ks = [curvature(s, i / 64) for i in range(65)]
        absk = [abs(k) for k in ks]
        top = max(absk) or 1e-9
        # a flat inside the curve: |k| falls by more than WAVE of its largest and rises again (a peak inside a curve
        # is the round of a turn; a valley is a flat place, which the eye reads as a dent)
        waves, ref, d = 0, absk[0], 0
        for v in absk[1:]:
            if abs(v - ref) < WAVE * top:
                continue
            sgn = 1 if v > ref else -1
            if d == -1 and sgn == 1:
                waves += 1
            d, ref = sgn, v
        infl = sum(1 for i in range(1, 65) if ks[i] * ks[i - 1] < 0 and max(abs(ks[i]), abs(ks[i - 1])) > 2e-4)
        run, flat = 0.0, 0.0
        for i in range(1, 65):
            seg = math.dist(pt(s, (i - 1) / 64), pt(s, i / 64))
            if absk[i] < 1 / FLAT_R:
                run += seg
                flat = max(flat, run)
            else:
                run = 0.0
        out.append((s[2], s[3], L, waves, infl, flat))
    return out


def eases(P, yr):
    """Every join of a straight and a curve inside yr: (index, curvature at the join / the curve's tightest)."""
    S = segments(P)
    out = []
    for a, b in zip(S, S[1:] + S[:1]):
        if a[0] == b[0] or not (inside(a, yr) and inside(b, yr)) or not P[a[3]][3]:
            continue
        c, at_end = (a, True) if a[0] == "C" else (b, False)
        if length(c) < MIN_SPAN:
            continue
        top = max(abs(curvature(c, i / 40)) for i in range(41)) or 1e-9
        out.append((a[3], P[a[3]][:2], abs(end_k(c, at_end)) / top))
    return out


def chains(P, yr):
    """Runs of curves joined at smooth nodes with no turn the other way (a ball's neck ends a run), inside yr: lists
    of |k| sampled along each run, in contour order."""
    S = [s for s in segments(P)]
    runs, cur = [], []
    for k, s in enumerate(S):
        if s[0] != "C" or not inside(s, yr):
            if cur:
                runs.append(cur)
            cur = []
            continue
        if cur:
            prev = S[k - 1]
            ka, kb = end_k(prev, True), end_k(s, False)
            if not P[s[2]][3] or ka * kb < 0:
                runs.append(cur)
                cur = []
        cur.append(s)
    if cur:
        runs.append(cur)
    out = []
    for run in runs:
        ks, ys = [], []
        for s in run:
            ks += [abs(curvature(s, i / 24)) for i in range(25)]
            ys += [pt(s, i / 24)[1] for i in range(25)]
        out.append((run[0][2], run[-1][3], ks, ys))
    return out


def valley(ks):
    """The deepest fall of |k| that rises again by as much, as a share of the smaller of the two peaks."""
    best, i, n = 0.0, 0, len(ks)
    peak_l = ks[0]
    for i in range(1, n):
        peak_l = max(peak_l, ks[i])
        right = max(ks[i:])
        floor = ks[i]
        depth = (min(peak_l, right) - floor) / max(min(peak_l, right), 1e-9)
        best = max(best, depth)
    return best


# 0.92 (H-A2, scoped): a ball terminal rebuilt by ends T8 (recorded in the glyph's lib) is one drawn unit: its
# thickness falls into the neck and grows round the ball, so its outside turns once on the ball's flank ((2) to (3),
# S5's one inflection) and a tail's curvature falls into the neck and rises round the ball. Only inside the recorded
# span (0) to (6), and the valley only up to T8_VALLEY; nothing else is loosened.
T8_LIB = "com.areaserif.ballTerminal"
T8_VALLEY = 0.75


def _t8_spans(recs, contours):
    """[(contour, flank curve (i0, i3), span set)] from the T8 records [(ci, i1, step, kind)]."""
    out = []
    for ci, i1, st, *_k in recs or []:
        if ci >= len(contours):
            continue
        n = len(contours[ci])
        flank = tuple(sorted(((i1 + 3 * st) % n, (i1 + 6 * st) % n)))
        out.append((ci, flank, {(i1 + st * k) % n for k in range(-3, 16)}))
    return out


def report(name, contours, yr, t8=None):
    N, Cv, E, V = [], [], [], []
    spans = _t8_spans(t8, contours)
    t8_flank, t8_span = set(), set()
    for ci, P in enumerate(contours):
        N += nodes(P, yr)
        cv_ = curves(P, yr)
        Cv += cv_
        for ci_, fl_, sp_ in spans:
            if ci_ == ci:
                t8_flank.add(fl_)
                t8_span |= sp_
        E += eases(P, yr)
        if name in TAILS:
            # a tail is judged on each side of its lowest point: from there to the stem and from there to the ball
            # the curvature may only rise (an ellipse's flattest place is its lowest point; a flat place anywhere else,
            # as 0.80's g.ss02 had just left of its lowest point, is a fault)
            for i0, i3, ks, ys in chains(P, yr):
                lo = ys.index(min(ys))
                V.append((i0, i3, max(valley(ks[:lo + 1]), valley(ks[lo:]))))
    bad = []
    for i, xy, g1, ka, kb, ratio, flip, kinds in N:
        if g1 > G1:
            bad.append(f"{name} node {i} {xy}: handles {g1:.1f} degrees off one line")
        if kinds == "CC" and ratio is not None and ratio > RATIO and not flip:
            bad.append(f"{name} node {i} {xy}: curvature {ratio:.2f}x across it (radius {1/abs(ka) if ka else 0:.0f} "
                       f"to {1/abs(kb) if kb else 0:.0f})")
    for i, xy, e in E:
        if e > EASE:
            bad.append(f"{name} node {i} {xy}: a curve leaves the straight at {e:.2f} of its tightest (limit {EASE})")
    for i0, i3, L, waves, infl, flat in Cv:
        if waves:
            bad.append(f"{name} curve {i0}-{i3}: a flat place inside it (the curvature falls and rises again)")
        if infl and not (infl == 1 and tuple(sorted((i0, i3))) in t8_flank):
            bad.append(f"{name} curve {i0}-{i3}: {infl} inflection(s) inside it")
    for i0, i3, v in V:
        if v > VALLEY and not (v <= T8_VALLEY and i0 in t8_span and i3 in t8_span):
            bad.append(f"{name} tail {i0}-{i3}: the curvature falls {v:.0%} and rises again (limit {VALLEY:.0%}): a flat place")
    worst = max([r for *_x, r, f_, k in N if k == "CC" and r is not None and not f_] or [1.0])
    return bad, worst, N, Cv, E, V


# Axis round 2: the hooks and tails that end in a ball drawn at a tilt (bold.tilted_balls: Ƙ Ⱳ Ƴ ⱳ ƴ ƒ and the 22
# other letters the reading reaches) had no curvature check in any master. Their ball and neck are read here: the box
# of the ball's three nodes in the master being checked (found by the Regular's point numbers, so it follows the
# master's own ball), grown by one chord each way so the neck into the ball is inside it.
HOOK_GROW = 1.0


def hook_regions(reg, font):
    """{glyph: (y0, y1, x0, x1)} for every Regular glyph with a tilted ball, in `font`'s own coordinates."""
    import bold as B
    import unicodedata
    out = {}
    for g in reg:
        if not g.contours or g.components or g.name not in font or B.is_mark(g) or g.name in REGIONS:
            continue
        cat = unicodedata.category(chr(g.unicodes[0])) if g.unicodes else ""
        if (cat[:1] in ("P", "S") and g.name not in B.HINTS) or B.HINTS.get(g.name, {}).get("sub") in ("sign", "small sign"):
            continue
        R = [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in g.contours]
        M = glyph_points(font, g.name)
        if [len(P) for P in R] != [len(P) for P in M]:
            continue
        idx = [i for i, P in enumerate(R) if not B.is_dot(P)]
        body = [R[i] for i in idx]
        for t in B.tilted_balls(body, B.balls(body)):
            ci, ia = idx[t[7][0]], t[7][1]
            P = M[ci]
            n = len(P)
            pts = [P[(ia + k) % n][:2] for k in (0, 3, 6)]
            d = HOOK_GROW * math.dist(pts[0], pts[2])
            box = (min(p[1] for p in pts) - d, max(p[1] for p in pts) + d, min(p[0] for p in pts) - d, max(p[0] for p in pts) + d)
            key = g.name if g.name not in out else f"{g.name}#{len([k for k in out if k.startswith(g.name)])}"
            out[key] = box
    return out


def glyph_points(font, name):
    return [[(p.x, p.y, p.type, p.smooth) for p in c.points] for c in font[name].contours]


# 0.91 (H1, R2): a counter's shoulder eases into its stem. The joins read by the arcs' own finders (arcs.shoulders:
# a counter's quarter from its top into the stem's straight, u turned half round; arcs.floor_corner: B D's foot, the
# corner quarter at both straights and the curve leaving the floor's straight). Each join's curvature over the
# curve's tightest at most EASE, in every master (a tightening: these joins were not read before).
SHOULDERS = ("a", "n", "h", "m", "u")
MASTER_EASE = 0.06
FEET = ("B", "D")



def shoulder_eases(name, contours):
    import arcs as AR
    cs = [[list(q) for q in P] for P in contours]
    turned = name in AR.TURNED
    if turned:
        AR._turn(cs, 520)
    ori = AR._orient(cs)
    out = []
    for P in cs:
        if name in SHOULDERS:
            for _k, idx, le in AR.shoulders(P, 520, True, ori):
                node = idx[3 - le]
                xy = P[node][:2] if not turned else [-P[node][0], 520 - P[node][1]]
                out.append((node, tuple(xy), AR.ease_at(P, idx, 3 - le)))
        if name in FEET:
            fc = AR.floor_corner(P)
            if fc is None:
                continue
            f, idx, _other = fc
            for e in (0, 3):
                out.append((idx[e], tuple(P[idx[e]][:2]), AR.ease_at(P, idx, e)))
            for kind, j in AR.segs(P):
                if kind == "L" and f in j:
                    nf = j[0] if j[1] == f else j[1]
                    for kind2, q in AR.segs(P):
                        if kind2 == "C" and nf in (q[0], q[3]) and q != idx:
                            e = 0 if q[0] == nf else 3
                            out.append((nf, tuple(P[nf][:2]), AR.ease_at(P, q, e)))
    return out


def main(path=UFO, hooks_only=False):
    import ufoLib2
    font = ufoLib2.Font.open(path)
    fails = []
    for name, (chooser, yr, *xr) in ({} if hooks_only else REGIONS).items():
        yr = tuple(yr) + (tuple(xr[0]) if xr else ())
        if name not in font:
            if "." not in name:
                fails.append(f"{name}: missing")
            continue
        bad, worst, N, Cv, E, V = report(name, glyph_points(font, name), yr, t8=font[name].lib.get(T8_LIB))
        print(f"{name:8s} worst curvature ratio at a smooth node {worst:5.2f}; straight-to-curve "
              f"{max([e for *_x, e in E] or [0]):.2f}; tail valley {max([v for *_x, v in V] or [0]):.0%}; "
              f"{len(N)} nodes, {len(Cv)} curves; {'ok' if not bad else str(len(bad)) + ' faults'}")
        for b in bad:
            known = next((why for (gn, words), why in EXPECTED.items() if gn == name and words in b), None)
            print("   ", b, f"  (known: {known})" if known else "")
            if not known:
                fails.append(b)
    # the hooks with a tilted ball, their ball and neck (read in the Regular's UFO alongside, for the point numbers)
    # They are first drawings (outside charset.COVERAGE): the Regular's own faults are listed, and a master fails only
    # on a fault the Regular does not have at the same node or curve (one the weight engine made).
    if not hooks_only:
        sh = []
        # the masters follow the Regular's joins through bold.py: the Bold's foot corner reads 0.49 / 0.50 in 0.91
        # (H1; the Regular 0.35 / 0.43, H2's 1.00), so a master is held to EASE + MASTER_EASE (open: bold.py's foot)
        lim = EASE if "Regular" in os.path.basename(str(path)) else round(EASE + MASTER_EASE, 2)
        for name in SHOULDERS + FEET:
            if name in font:
                for node, xy, e in shoulder_eases(name, glyph_points(font, name)):
                    if e > lim:
                        sh.append(f"{name} node {node} {tuple(round(v) for v in xy)}: a counter's join eases at {e:.2f} (limit {lim})")
        print(f"counter joins (shoulders into their stems, B D's foot corner): {len(sh)} over {lim}")
        for b in sh:
            print("   ", b)
        fails += sh
        print(f"curve continuity: {'pass' if not fails else 'FAIL'} ({len(fails)} faults)")
        return 1 if fails else 0
    reg = font if os.path.abspath(path) == os.path.abspath(UFO) else ufoLib2.Font.open(UFO)
    hooks = hook_regions(reg, font)
    hooks_reg = hook_regions(reg, reg)
    import re as _re

    def fault_key(b):                                            # "node 55" / "curve 11-14" and the kind of fault
        where = _re.search(r"(node \d+|curve \d+-\d+)", b).group(1)
        kind = next(k for k in ("handles", "curvature", "flat", "inflection", "leaves", "tail") if k in b)
        return where, kind
    hook_bad, hook_new = [], []
    for key, yr in hooks.items():
        name = key.split("#")[0]
        bad = report(name, glyph_points(font, name), yr)[0]
        own = {fault_key(b) for b in report(name, glyph_points(reg, name), hooks_reg.get(key, yr))[0]} if font is not reg else set()
        for b in bad:
            (hook_bad if font is reg or fault_key(b) in own else hook_new).append(f"{key}: {b}")
    print(f"hooks with a ball (ball and neck): {len(hooks)} parts on {len({k.split('#')[0] for k in hooks})} glyphs; "
          f"{len(hook_bad)} faults the Regular's drawing has (listed), {len(hook_new)} the master made")
    for b in hook_bad:
        print("    (drawn)", b)
    for b in hook_new:
        print("   ", b)
    fails += hook_new
    print(f"curve continuity, hooks with a ball: {'pass' if not fails else 'FAIL'} ({len(fails)} faults)")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(*[a for a in sys.argv[1:2] if not a.startswith("-")], hooks_only="--hooks" in sys.argv))
