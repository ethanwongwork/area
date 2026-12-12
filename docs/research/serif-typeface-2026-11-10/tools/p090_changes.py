"""'What changed in 0.90' for the review page: one HTML <section> (page_082.py --intro), set right under the type tester.

Every figure is drawn from the project's own builds, read here: glyph outlines from the variable fonts (AreaSerif[wght].ttf)
of the snapshot folders, nodes and handles from their Regular UFOs, and live text in the page's embedded fonts ("Area Serif
now" is --after, "Area Serif before" is --before). No reference typeface is read. Writes only OUT.

    typefaces/area-serif/.venv/bin/python docs/research/serif-typeface-2026-11-10/tools/p090_changes.py \\
        --after typefaces/area-serif/build/r090/E/snap --before typefaces/area-serif/build/axis087/W78/snap \\
        --mid typefaces/area-serif/build/r090/D/snap --out typefaces/area-serif/build/r090/E/page/intro-090.html

Groups (the round's record: docs/research/serif-typeface-2026-11-10/axis-0.81.md, "Refinement round (0.90)"):
contrast, small figures, curves through joins, the @, accents, curve clean-up, weights, and "for your eye" (items the
owner accepts or rejects; the answers stay in this browser and can be copied).
"""
import argparse
import html
import os

from fontTools.pens.basePen import BasePen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

esc = lambda s: html.escape(str(s), quote=True)


# ---------- reading the builds ----------
class Build:
    """One snapshot folder: its variable font (outlines at any weight) and, on demand, its Regular UFO (nodes)."""

    def __init__(self, folder, label):
        self.folder, self.label = folder, label
        self.tt = TTFont(os.path.join(folder, "AreaSerif[wght].ttf"))
        self.cmap = self.tt.getBestCmap()
        self.order = set(self.tt.getGlyphOrder())
        self._gs, self._ufo = {}, None
        self.version = self.tt["name"].getDebugName(5)

    def gs(self, w):
        if w not in self._gs:
            self._gs[w] = self.tt.getGlyphSet(location={"wght": w})
        return self._gs[w]

    def name(self, ch):
        return self.cmap.get(ord(ch)) if len(ch) == 1 else ch

    def rec(self, g, w):
        """The glyph at weight w, components decomposed: (recording, advance)."""
        gs = self.gs(w)
        p = DecomposingRecordingPen(gs)
        gs[g].draw(p)
        return p, gs[g].width

    def ufo(self):
        if self._ufo is None:
            import ufoLib2
            self._ufo = ufoLib2.Font.open(os.path.join(self.folder, "AreaSerif-Regular.ufo"), lazy=True)
        return self._ufo


def svg_d(rec, dx=0.0):
    """SVG path data in screen coordinates (y down), the glyph's origin at (dx, 0)."""
    pen = SVGPathPen(None, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
    rec.replay(TransformPen(pen, (1, 0, 0, -1, dx, 0)))
    return pen.getCommands()


class Flat(BasePen):
    """Polylines of a glyph (curves sampled), for reading stroke widths."""

    def __init__(self):
        super().__init__(None)
        self.polys, self.cur = [], None

    def _moveTo(self, p):
        self.cur = [p]
        self.polys.append(self.cur)

    def _lineTo(self, p):
        self.cur.append(p)

    def _curveToOne(self, a, b, c):
        p0 = self.cur[-1]
        for i in range(1, 25):
            t = i / 24
            u = 1 - t
            self.cur.append((u ** 3 * p0[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t ** 3 * c[0],
                             u ** 3 * p0[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t ** 3 * c[1]))

    def _qCurveToOne(self, a, b):
        p0 = self.cur[-1]
        for i in range(1, 17):
            t = i / 16
            u = 1 - t
            self.cur.append((u * u * p0[0] + 2 * u * t * a[0] + t * t * b[0], u * u * p0[1] + 2 * u * t * a[1] + t * t * b[1]))

    def _closePath(self):
        if self.cur and self.cur[0] != self.cur[-1]:
            self.cur.append(self.cur[0])


def flat(rec):
    f = Flat()
    rec.replay(f)
    return f.polys


def runs_v(polys, x):
    """Ink runs (y0, y1) on the upright line at x, even-odd."""
    ys = []
    for P in polys:
        for (x0, y0), (x1, y1) in zip(P, P[1:]):
            if (x0 <= x < x1) or (x1 <= x < x0):
                ys.append(y0 + (y1 - y0) * (x - x0) / (x1 - x0))
    ys.sort()
    return [(ys[i], ys[i + 1]) for i in range(0, len(ys) - 1, 2)]


def bbox(polys):
    xs = [p[0] for P in polys for p in P]
    ys = [p[1] for P in polys for p in P]
    return min(xs), min(ys), max(xs), max(ys)


def thin_marks(b, ch, w=400):
    """The thin places named in the contrast group, read upright across the outline: [(label, x, y0, y1)]."""
    g = b.name(ch)
    polys = flat(b.rec(g, w)[0])
    x0, y0, x1, y1 = bbox(polys)
    mid = (x0 + x1) / 2
    out = []
    if ch in "oe":
        r = runs_v(polys, mid)
        out.append(("top", mid, *r[-1]))
        if ch == "e" and len(r) >= 3:
            out.append(("bar", mid, *r[1]))
    elif ch == "H":
        r = runs_v(polys, mid)
        out.append(("bar", mid, *r[0]))
    elif ch == "n":
        best = None
        x = x0 + 1
        while x < x1:
            r = runs_v(polys, x)
            top = [q for q in r if q[0] > 300]
            if top and len(r) == 1:                          # over the counter: only the arch is crossed
                if best is None or top[-1][1] > best[0]:     # the arch at its highest
                    best = (top[-1][1], x, *top[-1])
            x += 1
        if best:
            out.append(("arch", best[1], best[2], best[3]))
    return out


# ---------- figures ----------
def frame(b, w):
    hh = b.tt["hhea"]
    return hh.ascent, hh.descent


def glyph_svg(layers, adv, top=None, bottom=None, lines=(), marks=(), pad=40, crop=None, h=None, nodes=None):
    """One glyph panel. layers: [(class, path d)]. lines: font-unit heights drawn as thin rules. marks: [(x, y0, y1,
    text)] in font units, a measured width. crop: (x0, y0, x1, y1) font units, a zoom. nodes: SVG fragments drawn last."""
    if crop:
        cx0, cy0, cx1, cy1 = crop
        vb = (cx0, -cy1, cx1 - cx0, cy1 - cy0)
    else:
        vb = (-pad, -top, adv + 2 * pad, top - bottom)
    sw = max(vb[2], vb[3]) / 260
    s = [f'<svg viewBox="{vb[0]:.0f} {vb[1]:.0f} {vb[2]:.0f} {vb[3]:.0f}" role="img"'
         + (f' style="height:{h}px;width:auto;max-width:100%"' if h else "") + ">"]
    for y in lines:
        s.append(f'<line class="c9z" x1="{vb[0]}" x2="{vb[0] + vb[2]}" y1="{-y}" y2="{-y}"/>')
    for cls, d in layers:
        s.append(f'<path class="{cls}" d="{d}"/>')
    for x, y0, y1, t in marks:
        s.append(f'<line class="c9m" x1="{x:.1f}" x2="{x:.1f}" y1="{-y0:.1f}" y2="{-y1:.1f}"/>'
                 f'<line class="c9m" x1="{x - 18:.1f}" x2="{x + 18:.1f}" y1="{-y0:.1f}" y2="{-y0:.1f}"/>'
                 f'<line class="c9m" x1="{x - 18:.1f}" x2="{x + 18:.1f}" y1="{-y1:.1f}" y2="{-y1:.1f}"/>'
                 f'<text class="c9t" x="{x + 24:.1f}" y="{-(y0 + y1) / 2 + 14:.1f}" font-size="{42 if not crop else sw * 14:.0f}">{esc(t)}</text>')
    if nodes:
        s.extend(nodes)
    s.append("</svg>")
    return "".join(s)


def zones(b):
    os2 = b.tt["OS/2"]
    return (0, os2.sxHeight, os2.sCapHeight)


def panel(svg, cap, right="", cls=""):
    return (f'<figure class="c9-pan{(" " + cls) if cls else ""}">{svg}<figcaption><span>{esc(cap)}</span>'
            f'<span>{esc(right)}</span></figcaption></figure>')


def three(A, B, ch, w=400, marks=False, crop=None, labels=None, extra=None):
    """Before | after | after over before (before as a red line), one glyph at weight w."""
    g = B.name(ch)
    ga = A.name(ch)
    ra, wa = A.rec(ga, w)
    rb, wb = B.rec(g, w)
    top, bottom = frame(B, w)
    adv = max(wa, wb)
    ln = zones(B)
    la, lb = labels or (A.label, B.label)
    ma = [(x, y0, y1, f"{y1 - y0:.0f}") for _, x, y0, y1 in thin_marks(A, ch, w)] if marks else []
    mb = [(x, y0, y1, f"{y1 - y0:.0f}") for _, x, y0, y1 in thin_marks(B, ch, w)] if marks else []
    da, db = svg_d(ra), svg_d(rb)
    out = [panel(glyph_svg([("c9f", da), ("c9e", da)], adv, top, bottom, ln, ma, crop=crop), f"{ch} {la}", f"{w}"),
           panel(glyph_svg([("c9f", db), ("c9e", db)], adv, top, bottom, ln, mb, crop=crop), f"{ch} {lb}", f"{w}")]
    if not marks:
        out.append(panel(glyph_svg([("c9f", db), ("c9r", da)], adv, top, bottom, ln, crop=crop),
                         f"{lb} over {la}", "red: " + la, "ov"))
    return out


def line_svg(builds, text, w, overlay=False, h=64, size=None):
    """A row of glyphs by their advances (no kerning). builds: [B] or [A, B] for an overlay at B's places."""
    B = builds[-1]
    x, parts = 0, []
    top, bottom = frame(B, w)
    lo, hi = 0, 0
    for ch in text:
        g = B.name(ch)
        if g is None:
            continue
        rb, wb = B.rec(g, w)
        polys = flat(rb)
        if polys:
            _, y0, _, y1 = bbox(polys)
            lo, hi = min(lo, y0), max(hi, y1)
        db = svg_d(rb, x)
        if overlay:
            A = builds[0]
            ra, _ = A.rec(A.name(ch), w)
            parts.append(f'<path class="c9f" d="{db}"/><path class="c9r" d="{svg_d(ra, x)}"/>')
        else:
            parts.append(f'<path class="c9f" d="{db}"/><path class="c9e" d="{db}"/>')
        x += wb
    pad = 20
    vb = (-pad, -(hi + pad), x + 2 * pad, hi - lo + 2 * pad)
    return (f'<svg viewBox="{vb[0]:.0f} {vb[1]:.0f} {vb[2]:.0f} {vb[3]:.0f}" role="img" width="{vb[2] * h / vb[3]:.0f}" height="{h}">'
            f'<line class="c9z" x1="{vb[0]}" x2="{vb[0] + vb[2]}" y1="0" y2="0"/>' + "".join(parts) + "</svg>")


def line_rows(A, B, text, w=400, h=64):
    return ('<div class="c9-lines">'
            f'<div class="c9-ln"><i>{esc(A.label)}</i><div class="sc">{line_svg([A], text, w, h=h)}</div></div>'
            f'<div class="c9-ln"><i>{esc(B.label)}</i><div class="sc">{line_svg([B], text, w, h=h)}</div></div>'
            f'<div class="c9-ln"><i>over</i><div class="sc">{line_svg([A, B], text, w, overlay=True, h=h)}</div></div>'
            "</div>")


def nodes_panel(b, g, label):
    """A Regular UFO glyph with its nodes (squares on curve, circles off curve, handles as lines). Returns (html, nodes)."""
    font = b.ufo()
    G = font[g]
    rp = DecomposingRecordingPen(font)
    G.draw(rp)
    d = svg_d(rp)
    marks, n_on = [], 0
    xs = [p.x for c in G.contours for p in c.points] or [0, G.width]
    ys = [p.y for c in G.contours for p in c.points] or [0, 700]
    k = max(max(xs) - min(xs), max(ys) - min(ys), 300) / 800          # marks the same size on screen for every glyph
    for c in G.contours:
        P = list(c.points)
        n = len(P)
        for i, p in enumerate(P):
            if p.type is None:
                for j in ((i - 1) % n, (i + 1) % n):
                    q = P[j]
                    if q.type is not None:
                        marks.append(f'<line class="c9h" x1="{p.x}" y1="{-p.y}" x2="{q.x}" y2="{-q.y}"/>')
        for p in P:
            if p.type is None:
                marks.append(f'<circle class="c9o" cx="{p.x}" cy="{-p.y}" r="{5 * k:.1f}"/>')
            else:
                n_on += 1
                marks.append(f'<rect class="c9n{"" if p.smooth else " k"}" x="{p.x - 6 * k:.1f}" y="{-p.y - 6 * k:.1f}" width="{12 * k:.1f}" height="{12 * k:.1f}"/>')
    pad = 30
    crop = (min(min(xs), 0) - pad, min(ys) - pad, max(max(xs), G.width) + pad, max(ys) + pad)
    svg = glyph_svg([("c9f", d)], G.width, crop=crop, nodes=marks)
    return panel(svg, f"{label}", f"{n_on} nodes"), n_on


def diff_box(A, B, g, w, pad=50):
    """Where two builds' outlines of g differ at weight w: the points of each outline (curves sampled) further than 2
    units from the other outline, boxed and padded (a square); None when they do not differ."""
    import math
    pa, pb = [p for P in flat(A.rec(g, w)[0]) for p in P], [p for P in flat(B.rec(g, w)[0]) for p in P]

    def far(P, Q):
        return [p for p in P if min(math.hypot(p[0] - q[0], p[1] - q[1]) for q in Q) > 2]
    moved = far(pa, pb) + far(pb, pa)
    if not moved:
        return None
    xs, ys = [p[0] for p in moved], [p[1] for p in moved]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    half = max(max(xs) - min(xs), max(ys) - min(ys)) / 2 + pad
    return (cx - half, cy - half, cx + half, cy + half)


# ---------- the section ----------
CSS = """
<style>
#changed-090 .c9grid{display:grid;gap:14px}
#changed-090 .card.pad{padding:16px 18px}
#changed-090 h3{margin:0 0 6px;font:400 24px/1.2 var(--serif)}
#changed-090 .c9wy{display:grid;grid-template-columns:86px minmax(0,1fr);gap:3px 10px;margin:0 0 10px;max-width:96ch;font-size:14px;color:var(--ink2)}
#changed-090 .c9wy dt{font:600 12px var(--ui);color:var(--ink);padding-top:2px}
#changed-090 .c9wy dd{margin:0}
#changed-090 .c9wy dd.num{font-variant-numeric:tabular-nums}
#changed-090 .c9-pans{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:8px;margin:8px 0}
#changed-090 .c9-pans.big{grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr))}
#changed-090 .c9-set{display:grid;gap:6px;margin:10px 0}
#changed-090 .c9-set>h4{margin:6px 0 0;font:600 13px var(--ui);color:var(--ink)}
#changed-090 .c9-trios{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:8px 14px}
#changed-090 .c9-trio{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#changed-090 .c9-four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
#changed-090 .c9-pan{margin:0;border:1px solid var(--line);border-radius:8px;background:var(--surface);overflow:hidden;min-width:0}
#changed-090 .c9-pan.ov{background:var(--bg)}
#changed-090 .c9-pan svg{display:block;width:100%;height:auto;max-height:340px}
#changed-090 .c9-pan figcaption{display:flex;justify-content:space-between;gap:6px;padding:2px 6px;border-top:1px solid var(--line);font:500 11px/1.4 var(--mono);color:var(--ink3)}
#changed-090 svg .c9f{fill:var(--glyph)}
#changed-090 svg .c9e{fill:none;stroke:var(--ink);stroke-width:1;vector-effect:non-scaling-stroke}
#changed-090 svg .c9r{fill:none;stroke:var(--ref);stroke-width:1.5;vector-effect:non-scaling-stroke}
#changed-090 svg .c9z{stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke}
#changed-090 svg .c9m{stroke:var(--ok);stroke-width:2;vector-effect:non-scaling-stroke}
#changed-090 svg .c9t{fill:var(--ink);font-family:var(--mono)}
#changed-090 svg .c9h{stroke:var(--ink3);stroke-width:1;vector-effect:non-scaling-stroke}
#changed-090 svg .c9o{fill:var(--surface);stroke:var(--ink2);stroke-width:1;vector-effect:non-scaling-stroke}
#changed-090 svg .c9n{fill:var(--ink);stroke:none}
#changed-090 svg .c9n.k{fill:var(--ref)}
#changed-090 .c9-lines{display:grid;gap:2px;margin:8px 0;border:1px solid var(--line);border-radius:8px;background:var(--surface);padding:6px 8px}
#changed-090 .c9-ln{display:grid;grid-template-columns:42px minmax(0,1fr);gap:8px;align-items:center}
#changed-090 .c9-ln i{font:500 11px var(--mono);font-style:normal;color:var(--ink3)}
#changed-090 .c9-ln .sc{overflow-x:auto;min-width:0}
#changed-090 .c9-ln svg{display:block;max-width:100%;height:auto}
#changed-090 .c9-tx{display:grid;grid-template-columns:42px 42px minmax(0,1fr);gap:4px 10px;align-items:baseline;border-top:1px solid var(--line);padding:5px 0}
#changed-090 .c9-tx i{font:500 11px var(--mono);font-style:normal;color:var(--ink3)}
#changed-090 .c9-tx .t{white-space:nowrap;overflow:hidden;color:var(--ink);line-height:1.3;min-width:0}
#changed-090 .c9-tx .bef{font-family:"Area Serif before",serif}
#changed-090 .c9-tx .now{font-family:"Area Serif now",serif}
#changed-090 .c9-key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;color:var(--ink3);margin:4px 0 12px}
#changed-090 .c9-key i{display:inline-block;width:18px;height:0;border-top:2px solid;vertical-align:middle;margin-right:6px}
#changed-090 .c9-eye{display:grid;gap:8px;border-top:1px solid var(--line);padding-top:10px;margin-top:10px}
#changed-090 .c9-eye h4{margin:0;font:600 14px var(--ui);color:var(--ink)}
#changed-090 .c9-eye p{margin:0;color:var(--ink2);font-size:14px;max-width:90ch}
#changed-090 .c9-pick{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#changed-090 .c9-pick button,#changed-090 .c9-copy{font:500 13px var(--ui);padding:5px 12px;border-radius:7px;border:1px solid var(--line);background:var(--surface);color:var(--ink2);cursor:pointer}
#changed-090 .c9-pick button[aria-pressed="true"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#changed-090 .c9-pick small{color:var(--ink3);font-size:12px}
@media (max-width:860px){
  #changed-090 .c9wy{grid-template-columns:minmax(0,1fr)}
  #changed-090 .c9-four{grid-template-columns:repeat(2,minmax(0,1fr))}
  #changed-090 .c9-tx{grid-template-columns:34px 34px minmax(0,1fr)}
}
</style>
"""


def why(changed, reason, number):
    return ('<dl class="c9wy">'
            f"<dt>What changed</dt><dd>{changed}</dd><dt>Why</dt><dd>{reason}</dd>"
            f'<dt>Measured</dt><dd class="num">{number}</dd></dl>')


def card(cid, title, body):
    return f'<article class="card pad" id="{cid}"><h3>{esc(title)}</h3>{body}</article>'


TEXT = "Handgloves Hamburgefonstiv 2580"


def text_rows(A, B, sizes=(16, 40), weights=(300, 400, 600, 800), text=TEXT, both=True):
    h = ""
    for size in sizes:
        h += f'<div class="eyebrow" style="margin-top:10px">{size} px</div>'
        for w in weights:
            if both:
                h += (f'<div class="c9-tx"><i>{w}</i><i>{esc(A.label)}</i><div class="t bef" style="font-size:{size}px;'
                      f'font-weight:{w}">{esc(text)}</div></div>')
            h += (f'<div class="c9-tx"><i>{w}</i><i>{esc(B.label)}</i><div class="t now" style="font-size:{size}px;'
                  f'font-weight:{w}">{esc(text)}</div></div>')
    return h


EYE = [  # (key, glyph, weight, what to look at)
    ("five", "5", 400, "The 5's heel is now one pointed corner, and the bowl leaves the upright lower and thinner (a branch, as b and p)."),
    ("waists", "B", 400, "B's two bowls run through the waist as one curve; the shoulders moved in about 7 units."),
    ("three", "3", 400, "The 3's waist the same way as B's."),
    ("k", "k", 400, "k's leg is one even width (74) from the arm to the foot; its arm is the thin diagonal (48)."),
    ("ringacute", "ǻ", 400, "The ring on ǻ and Ǻ is the ring mark's own size, larger than before (165 across, was 150)."),
    ("capacute", "Á", 400, "The capital acute is the lowercase acute at a lower angle: taller by 17 units and a little heavier."),
    ("at", "@", 400, "The @ rebuilt from Area's a and ring (the top join a run-in, the bottom a branch); a little darker than before."),
    ("section", "§", 800, "§ at 800: its crotches are shallow and the joins read dense."),
]


def build_section(A, B, M):
    """A = 0.89 (before), B = 0.90 (after), M = the round's pass D (the crossings), or None."""
    out = [CSS, '<section id="changed-090">', '<div class="sec-head"><h2>What changed in 0.90</h2>'
           '<p class="lede">The refinement round. You asked for lower contrast, lighter small figures, curves that run '
           'through their joins, smoother accents, a better @, and no more points than a shape needs. Each group below '
           f'says what changed, why, and the measured number, then shows {esc(A.label)} beside {esc(B.label)}. Every '
           'drawing is the glyph\'s own outline from the built fonts; in the third column the '
           f'{esc(B.label)} glyph is filled and {esc(A.label)} is a red line, so red shows where it moved.</p></div>',
           f'<p class="c9-key"><span><i style="border-color:var(--ink)"></i>{esc(B.label)} (or {esc(A.label)} in its own '
           f'column), grey with a dark edge</span><span><i style="border-color:var(--ref)"></i>{esc(A.label)} under '
           f'{esc(B.label)} (red line)</span><span><i style="border-color:var(--ok)"></i>a measured width, in units</span>'
           '<span><i style="border-color:var(--line)"></i>baseline, x-height, cap height</span></p>', '<div class="c9grid">']

    # 1 contrast
    body = why("Every thin stroke is thicker: the hairlines, serif tips, thin diagonals, bars, sign strokes and branch "
               "necks all rose by about a quarter (one factor, 53 / 43). The stems and round sides did not change.",
               "You asked for less contrast between the thinnest and thickest parts, with every stroke on one set of "
               "values. You picked trial C2.",
               "o's top 43 &gt; 53, O's top 47 &gt; 58, v's thin 39 &gt; 48, H's bar 52 &gt; 59, tip 30 &gt; 37, "
               "branch neck 32 &gt; 39, sign stroke 58 &gt; 64. Thin over thick, mean of ten letters 0.47 &gt; 0.54. "
               "At 800, n's stem over o's top 2.64 &gt; 2.15.")
    pans = []
    for ch in "onHe":
        pans += three(A, B, ch, 400, marks=True)
    body += '<div class="c9-four">' + "".join(pans) + "</div>"
    body += text_rows(A, B)
    out.append(card("c90-contrast", "1. Contrast", body))

    # 2 small figures
    body = why("The small figures are lighter: their stem 72 &gt; 66 and their hairline 39 &gt; 36. Their round sides "
               "take a step of their own (71).",
               "You said the fractions, superiors and inferiors looked too thick. You picked trial S1.",
               "¹ weight over size 1.54 &gt; 1.42, ² and ³ 1.46 &gt; 1.34; ½'s thick 72 &gt; 66.")
    for t in ("½¼¾⅓⅔⅛⅜⅝⅞", "⁰¹²³⁴⁵⁶⁷⁸⁹", "₀₁₂₃₄₅₆₇₈₉"):
        body += line_rows(A, B, t, 400, h=70)
    body += ('<div class="c9-tx"><i>16</i><i>' + esc(A.label) + '</i><div class="t bef" style="font-size:16px">'
             'Add ½ cup, then ¼ more; x² + y³ = z⁴; H₂O and CO₂; 1st 2nd ⅞</div></div>'
             '<div class="c9-tx"><i>16</i><i>' + esc(B.label) + '</i><div class="t now" style="font-size:16px">'
             'Add ½ cup, then ¼ more; x² + y³ = z⁴; H₂O and CO₂; 1st 2nd ⅞</div></div>')
    out.append(card("c90-small", "2. Small figures", body))

    # 3 curves through joins
    body = why("Where a curve meets a stroke and goes on past it, the two ends now line up as one curve: 6 and 9 where "
               "the bowl meets the stem, the 8's crossing, the 5's join, K's arm across the leg, k's arm and leg, f's "
               "bar through the stem, and B's and 3's waists.",
               "You asked that a curve which continues through an intersecting stroke has its ends met, so it reads as "
               "one curve (your screenshots of 6, 9, 8 and 5).",
               "6 / 9 jog 10.9 &gt; 0 and neck 26 &gt; 51; 8's crossing jog 16.5 &gt; 0.6; K's jog 17.8 &gt; 0.4; f's "
               "bar 5.8 &gt; 0; B and 3 waists within 0.1 to 0.8 of one line; the 5's heel one corner (19 &gt; 18 nodes).")
    body += '<div class="c9-trios">' + "".join('<div class="c9-trio">' + "".join(three(A, B, ch, 400)) + "</div>"
                                             for ch in "6985KkfB3") + "</div>"
    out.append(card("c90-through", "3. Curves through joins", body))

    # 4 the @
    body = why("The @ is rebuilt from Area's own a and a ring on the ladder's steps: a plain level top on the a's stem, "
               "the top join a run-in and the bottom a branch, the foot one turn, and the tail's opening as wide as the "
               "white between the a and the ring.",
               "You said the @ was not very good.",
               "Worst curvature jump at a node 8.2 &gt; 1.11; tail opening 81 &gt; 139 (the white round the a 140); "
               "26 &gt; 24 nodes.")
    body += '<div class="c9-trio">' + "".join(three(A, B, "@", 400)) + "</div>"
    body += '<div class="c9-trio">' + "".join(three(A, B, "@", 800)) + "</div>"
    out.append(card("c90-at", "4. The @", body))

    # 5 accents
    body = why("Each family of marks is one construction: the acute a straight wedge to a round head (the grave its "
               "mirror, the capital form the same wedge at a lower angle), the circumflex and caron two of its arms "
               "meeting at a point, one tilde wave for every tilde, the ring stressed like o, and one end cut for "
               "every free end.",
               "You said many accents needed a smoothing and shape-consistency pass.",
               "Smooth nodes jumping over 1.25 in the marks 28 &gt; 3; acute and grave mirror 1.0 &gt; 0 units; tilde "
               "half-turn 4.3 &gt; 0.6 (capital 15 &gt; 0); circumflex flat 80 &gt; 30; dieresis gap 41 &gt; 67.")
    body += line_rows(A, B, "áàâǎãäåāăő", 400, h=74)
    body += line_rows(A, B, "ÁÀÂǍÃÄÅĀĂŐ", 400, h=84)
    out.append(card("c90-accents", "5. Accents", body))

    # 6 curve clean-up
    body = why("Points one curve can replace are gone, every curve has a node at its extremes, the curvature at each "
               "smooth node is evened, and soft corners sit on their two lines.",
               "You asked for smooth, mathematically correct curves with no more points than the shape needs.",
               "Curvature jumps 329 &gt; 157, kinks 13 &gt; 0 (the Regular, every glyph); nodes 10,662 &gt; 10,650. "
               "Node counts below are each glyph's own.")
    body += ('<p class="note" style="margin:0 0 6px">Nodes on the curve are dark squares (red where a corner), handles '
             'are circles on thin lines. The Regular masters.</p>')
    sets = []
    for g, note in (("asterisk", "*"), ("khook", "ƙ"), ("five", "5"), ("eight", "8")):
        pa, na = nodes_panel(A, g, f"{note} {A.label}")
        pb, nb = nodes_panel(B, g, f"{note} {B.label}")
        sets.append(f'<div class="c9-set"><h4>{esc(note)} &#160;{na} &gt; {nb} nodes</h4><div class="c9-trio" style="grid-template-columns:repeat(2,minmax(0,1fr))">{pa}{pb}</div></div>')
    body += '<div class="c9-trios">' + "".join(sets) + "</div>"
    out.append(card("c90-economy", "6. Curve clean-up", body))

    # 7 weights
    body = why("The Light and Bold follow the 0.90 Regular: each join solved in the Regular is solved again in each "
               "master, the thin strokes grow by their laws, and no outline may cross itself anywhere along the axis.",
               "So every weight from 300 to 800 carries the same drawing and the lower contrast.",
               "Bold n stem over o top 2.64 &gt; 2.15; o at 300 / 400 / 800: 1.57 / 1.91 / 2.75 &gt; 1.29 / 1.55 / 2.25. "
               "Crossings along the axis found during the round 4 &gt; 0.")
    body += text_rows(A, B, sizes=(24,), both=False, text="Handgloves Hamburgefonstiv @ Ŋ 2580 ½ áÁ")
    if M is not None:
        body += ('<p class="note" style="margin:10px 0 4px">The crossings this round made in the Bold and then fixed, at '
                 f'800, close up: {esc(A.label)}, the round\'s pass D (before the fix), {esc(B.label)}.</p>')
        for ch in "@Ŋ":
            g = B.name(ch)
            crop = diff_box(M, B, g, 800)
            if crop is None:
                continue
            row = []
            for b, lab in ((A, A.label), (M, "pass D"), (B, B.label)):
                r, adv = b.rec(b.name(ch), 800)
                d = svg_d(r)
                row.append(panel(glyph_svg([("c9f", d), ("c9e", d)], adv, crop=crop), f"{ch} {lab}", "800"))
            body += '<div class="c9-trio">' + "".join(row) + "</div>"
    out.append(card("c90-weights", "7. Weights", body))

    # 8 for your eye
    body = ('<p style="margin:0 0 6px;color:var(--ink2);max-width:90ch">These changes follow the rules, but they are '
            'visible, so they are yours to accept or reject. Your answers stay in this browser; Copy my answers puts '
            'them on the clipboard to paste back.</p>')
    for key, ch, w, text in EYE:
        if B.name(ch) is None:
            continue
        body += (f'<div class="c9-eye" data-k="{key}"><h4>{esc(ch)} <small style="color:var(--ink3);font-weight:500">'
                 f'at {w}</small></h4><p>{esc(text)}</p><div class="c9-trio">' + "".join(three(A, B, ch, w)) + "</div>"
                 '<div class="c9-pick" role="group" aria-label="Your answer">'
                 f'<button type="button" data-v="keep" aria-pressed="false">Keep {esc(B.label)}</button>'
                 f'<button type="button" data-v="back" aria-pressed="false">Go back to {esc(A.label)}</button>'
                 '<button type="button" data-v="change" aria-pressed="false">Change it</button><small></small></div></div>')
    body += '<p style="margin:12px 0 0"><button type="button" class="c9-copy" id="c90-copy">Copy my answers</button></p>'
    out.append(card("c90-eye", "8. For your eye", body))
    out.append("</div>")
    out.append("""<script>
(function(){
  var root=document.getElementById('c90-eye'); if(!root) return;
  var get=function(k){try{return localStorage.getItem('p90.eye.'+k);}catch(e){return null;}};
  var set=function(k,v){try{localStorage.setItem('p90.eye.'+k,v);}catch(e){}};
  var words={keep:'keep """ + esc(B.label) + """',back:'go back to """ + esc(A.label) + """',change:'change it'};
  var mem={};
  root.querySelectorAll('.c9-eye').forEach(function(box){
    var k=box.getAttribute('data-k'); mem[k]=get(k);
    var paint=function(){ box.querySelectorAll('.c9-pick button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v')===mem[k])); }); };
    box.querySelectorAll('.c9-pick button').forEach(function(b){ b.addEventListener('click',function(){ var v=b.getAttribute('data-v'); mem[k]=(mem[k]===v?null:v); set(k,mem[k]||''); paint(); }); });
    paint();
  });
  var copy=document.getElementById('c90-copy');
  copy.addEventListener('click',function(){
    var lines=['Area Serif """ + esc(B.label) + """, for your eye:'];
    root.querySelectorAll('.c9-eye').forEach(function(box){ var k=box.getAttribute('data-k'); var h=box.querySelector('h4').firstChild.textContent.trim();
      lines.push('- '+h+' ('+k+'): '+(mem[k]?words[mem[k]]:'no answer')); });
    var t=lines.join('\\n');
    var done=function(){ copy.textContent='Copied'; setTimeout(function(){copy.textContent='Copy my answers';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(done,function(){ window.prompt('Copy:',t); }); } else { window.prompt('Copy:',t); }
  });
})();
</script>""")
    out.append("</section>")
    return "\n".join(out)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--after", required=True)
    a.add_argument("--after-label", default="0.90")
    a.add_argument("--before", required=True)
    a.add_argument("--before-label", default="0.89")
    a.add_argument("--mid", default=None, help="the round's pass D snapshot: the Bold crossings, before their fix")
    a.add_argument("--out", required=True)
    a.add_argument("--preview", default=None,
                   help="also write a standalone page (the section, both fonts embedded, light and dark side by side) "
                        "for checking the figures")
    o = a.parse_args()
    A, B = Build(o.before, o.before_label), Build(o.after, o.after_label)
    M = Build(o.mid, "pass D") if o.mid and os.path.exists(os.path.join(o.mid, "AreaSerif[wght].ttf")) else None
    print(f"before {A.label}: {A.version}; after {B.label}: {B.version}" + (f"; mid {M.version}" if M else ""))
    sec = build_section(A, B, M)
    os.makedirs(os.path.dirname(os.path.abspath(o.out)), exist_ok=True)
    with open(o.out, "w", encoding="utf-8") as fh:
        fh.write(sec)
    print(o.out, f"{len(sec.encode()) / 1024:.0f} KB")
    if o.preview:
        import base64
        ff = ""
        for fam, b in (("Area Serif now", B), ("Area Serif before", A)):
            data = base64.b64encode(open(os.path.join(b.folder, "AreaSerif[wght].woff2"), "rb").read()).decode()
            ff += f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{data}) format("woff2");font-weight:300 800}}'
        theme = (":root{--bg:#fbfbfa;--surface:#fff;--sunk:#f2f2f0;--ink:#1a1a1a;--ink2:#4a4a4a;--ink3:#8a8a8a;--line:#e3e3e0;"
                 "--glyph:#c9c9c6;--ref:#d23c3c;--ok:#1f8a5b;--serif:Georgia,serif;--ui:system-ui,sans-serif;--mono:ui-monospace,monospace}"
                 "@media (prefers-color-scheme:dark){:root{--bg:#0b0b0b;--surface:#141414;--sunk:#1c1c1c;--ink:#ededed;"
                 "--ink2:#bdbdbd;--ink3:#8a8a8a;--line:#2a2a2a;--glyph:#4a4a4a;--ref:#ff6b6b;--ok:#4cc38a}}"
                 "body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--ui)}.card{background:var(--surface);"
                 "border:1px solid var(--line);border-radius:12px}.eyebrow{font:600 11px var(--ui);color:var(--ink3);"
                 "text-transform:uppercase;letter-spacing:.06em}.note{font-size:13px;color:var(--ink3)}"
                 ".lede{color:var(--ink2);max-width:80ch}.wrap{max-width:1180px;margin:0 auto;padding:16px}")
        page = (f'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,'
                f'initial-scale=1"><title>0.90 changes preview</title><style>{ff}{theme}</style></head><body>'
                f'<div class="wrap" id="wrap">{sec}</div></body></html>')
        with open(o.preview, "w", encoding="utf-8") as fh:
            fh.write(page)
        print("preview", o.preview)


if __name__ == "__main__":
    main()
