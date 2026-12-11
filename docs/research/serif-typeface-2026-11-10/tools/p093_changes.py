"""'What changed in 0.93' for the review page: one HTML <section> (page_082.py --intro), set right under the type tester,
with the 0.92 section (p092_changes.py's output, itself holding 0.91's) kept below it, marked withdrawn.

0.93 compares 0.91 with 0.93: the owner withdrew every 0.92 change but the 5, so 0.91 is the drawing 0.93 starts from.
0.92 is shown only beside the @ and the section sign, the two glyphs it rebuilt.

Every figure is drawn from the project's own builds, read here (p090_changes.py's readers): glyph outlines from the
variable fonts (AreaSerif[wght].ttf) of the snapshot folders, nodes and handles from their Regular UFOs, the curve
clean-up's places from the type audit's findings (findings.json of two runs, before and after), and live text in the
page's embedded fonts ("Area Serif now" is --after, "Area Serif before" is --before, "Area Serif t092" the tester's
0.92). No reference typeface is read. Writes only OUT.

    typefaces/area-serif/.venv/bin/python docs/research/serif-typeface-2026-11-10/tools/p093_changes.py \\
        --after <0.93 snap> --before <0.91 snap> --mid <0.92 snap> --ta-before <0.91 typeaudit run> \\
        --ta-after <0.93 typeaudit run> --keep <intro-092.html> --extra-family "Area Serif t090=<0.90 snap>" \\
        --out <intro-093.html>

--keep: the 0.92 section as p092_changes.py wrote it (now = 0.92, before = 0.91, its own kept 0.91 section on
"Area Serif before" and "Area Serif t090"). Here "before" is 0.91 again, so only its "now" moves to the tester's 0.92
family; its answer buttons are hidden and a line says it was withdrawn. --extra-family embeds a family the kept
sections set text in but the tester does not carry (0.90 for the 0.91 section).

Groups (the round's record: docs/research/serif-typeface-2026-11-10/axis-0.81.md, "Refinement round (0.93)"): tails and
ends, the @, the section sign, ? and ¿, the curve clean-up, the fraction bar, and what did not change; each with keep /
go back / change buttons and a note (the answers stay in this browser and can be copied).
"""
import argparse
import base64
import json
import os
import re

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen

import p090_changes as P
from p090_changes import esc

SID = "changed-093"
CSS = P.CSS.replace("#changed-090", "#" + SID) + f"""<style>
#{SID} .c9-tx .t.frac{{font-feature-settings:'frac' 1}}
#{SID} .c9-tx .t92{{font-family:"Area Serif t092",serif}}
#{SID} svg .g91{{fill:var(--ink3);opacity:.45}}
#{SID} svg .g92{{fill:var(--ink3);opacity:.7}}
#{SID} svg .b93{{fill:var(--ink)}}
#{SID} svg .o93{{fill:none;stroke:var(--ink);stroke-width:1.3;vector-effect:non-scaling-stroke}}
#{SID} svg .rd{{fill:none;stroke:var(--ref);stroke-width:1.6;vector-effect:non-scaling-stroke}}
#{SID} svg .ring{{fill:none;stroke:var(--ref);stroke-width:2.5;vector-effect:non-scaling-stroke}}
#{SID} .c93-w{{display:grid;grid-template-columns:40px minmax(0,1fr);gap:8px;align-items:center;margin:6px 0}}
#{SID} .c93-w>b{{font:600 12px var(--mono);color:var(--ink3)}}
#{SID} .c93-row{{display:grid;gap:8px}}
#{SID} .c93-sub{{margin:16px 0 4px;font:600 13px var(--ui);color:var(--ink)}}
#{SID} .c93-top{{border-left:3px solid var(--ref);padding:6px 12px;margin:0 0 14px;max-width:96ch;color:var(--ink2);font-size:14px}}
#{SID} .c93-note{{display:block;width:min(100%,640px);margin-top:6px;font:13px var(--ui);padding:6px 8px;border:1px solid var(--line);border-radius:7px;background:var(--surface);color:var(--ink)}}
#{SID} .c93-list{{margin:0;padding-left:20px;color:var(--ink2);max-width:96ch;font-size:14px;line-height:1.55}}
#{SID} .c93-list b{{color:var(--ink);font-weight:600}}
#changed-092 .c9-pick{{display:none}}
#changed-092 .c92-withdrawn{{border-left:3px solid var(--ref);padding:6px 12px;margin:0 0 12px;color:var(--ink2);font-size:14px;max-width:96ch}}
</style>
"""
WEIGHTS = (300, 400, 800)


# ---------- drawing ----------
def svg_t(rec, m):
    """SVG path data of a recording through the affine m (font units), then y flipped for the screen."""
    pen = SVGPathPen(None, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
    a, b, c, d, e, f = m
    rec.replay(TransformPen(pen, (a, -b, c, -d, e, -f)))
    return pen.getCommands()


def side_by_side(builds, ch, w, classes, overlay=True):
    """One glyph at weight w in each build (0.91 grey, 0.92 lighter grey, 0.93 black), then 0.93's outline over 0.91."""
    recs = []
    for b in builds:
        g = b.name(ch)
        recs.append(b.rec(g, w) if g in b.order else (None, 0))
    top, bottom = P.frame(builds[-1], w)
    adv = max(wd for _, wd in recs)
    ln = P.zones(builds[-1])
    out = []
    for b, (r, _), cls in zip(builds, recs, classes):
        if r is None:
            continue
        out.append(P.panel(P.glyph_svg([(cls, P.svg_d(r))], adv, top, bottom, ln), f"{ch} {b.label}", f"{w}"))
    if overlay and recs[0][0] is not None:
        out.append(P.panel(P.glyph_svg([("g91", P.svg_d(recs[0][0])), ("o93", P.svg_d(recs[-1][0]))], adv, top, bottom,
                                       ln), f"{builds[-1].label} line over {builds[0].label}", "grey: " + builds[0].label,
                           "ov"))
    return out


def weight_rows(builds, chars, classes, weights=WEIGHTS, overlay=True):
    h = ""
    n = len(builds) + (1 if overlay else 0)
    one = ' style="grid-template-columns:minmax(0,1fr)"' if len(chars) == 1 else ""
    for w in weights:
        groups = "".join(f'<div class="c9-trio" style="grid-template-columns:repeat({n},minmax(0,1fr))">'
                         + "".join(side_by_side(builds, ch, w, classes, overlay)) + "</div>" for ch in chars)
        h += f'<div class="c93-w"><b>{w}</b><div class="c9-trios"{one}>{groups}</div></div>'
    return h


def text_lines(rows, text, size=48, weights=WEIGHTS, frac=False):
    """rows: [(label, css class)] (bef = 0.91, t92 = 0.92, now = 0.93), each at every weight."""
    h = f'<div class="eyebrow" style="margin-top:10px">{size} px{", fractions on" if frac else ""}</div>'
    cls = " frac" if frac else ""
    for w in weights:
        for lab, c in rows:
            h += (f'<div class="c9-tx"><i>{w}</i><i>{esc(lab)}</i><div class="t {c}{cls}" style="font-size:{size}px;'
                  f'font-weight:{w};line-height:1.25">{esc(text)}</div></div>')
    return h


def nodes_crop(b, g, crop, label, rings=()):
    """The Regular UFO's glyph with its nodes (squares on curve, a red square a corner, circles off curve), cropped to
    crop (font units); rings: [(x, y)] places circled in red."""
    font = b.ufo()
    G = font[g]
    rp = DecomposingRecordingPen(font)
    G.draw(rp)
    d = P.svg_d(rp)
    k = max(crop[2] - crop[0], crop[3] - crop[1]) / 260
    marks = []
    for c in G.contours:
        Q = list(c.points)
        n = len(Q)
        for i, p in enumerate(Q):
            if p.type is None:
                for j in ((i - 1) % n, (i + 1) % n):
                    q = Q[j]
                    if q.type is not None:
                        marks.append(f'<line class="c9h" x1="{p.x}" y1="{-p.y}" x2="{q.x}" y2="{-q.y}"/>')
        for p in Q:
            if p.type is None:
                marks.append(f'<circle class="c9o" cx="{p.x}" cy="{-p.y}" r="{2.6 * k:.1f}"/>')
            else:
                marks.append(f'<rect class="c9n{"" if p.smooth else " k"}" x="{p.x - 3 * k:.1f}" y="{-p.y - 3 * k:.1f}" '
                             f'width="{6 * k:.1f}" height="{6 * k:.1f}"/>')
    for x, y in rings:
        marks.append(f'<circle class="ring" cx="{x}" cy="{-y}" r="{14 * k:.1f}"/>')
    return P.panel(P.glyph_svg([("c9f", d), ("c9e", d)], G.width, crop=crop, nodes=marks), label, "400, nodes")


def closeups(A, B, items):
    """items: [(glyph, crop or None, caption)]: 0.91 | 0.93 with nodes, the crop where they differ unless given."""
    h = '<div class="c9-trios">'
    for g, crop, cap in items:
        if crop is None:
            box = P.diff_box(A, B, g, 400, pad=40)
            if box is None:
                continue
            crop = box
        h += ('<div class="c9-trio" style="grid-template-columns:repeat(2,minmax(0,1fr))">'
              + nodes_crop(A, g, crop, f"{cap} {A.label}") + nodes_crop(B, g, crop, f"{cap} {B.label}") + "</div>")
    return h + "</div>"


def at_inner(B, w):
    """The @ at weight w filled, with the alternate a (a.ss03) drawn as a red line over its inner a. The inner a joins
    the ring, so it is placed by its counter: a.ss03 scaled by the two counters' heights and centred on the @'s (the
    counter is each outline's contour with the smallest box)."""
    rec, adv = B.rec(B.name("@"), w)
    r3, _ = B.rec("a.ss03", w)
    area = lambda b: (b[2] - b[0]) * (b[3] - b[1])
    ca = min((P.bbox([p]) for p in P.flat(rec)), key=area)
    c3 = min((P.bbox([p]) for p in P.flat(r3)), key=area)
    s = (ca[3] - ca[1]) / (c3[3] - c3[1])
    dx = (ca[0] + ca[2]) / 2 - s * (c3[0] + c3[2]) / 2
    dy = (ca[1] + ca[3]) / 2 - s * (c3[1] + c3[3]) / 2
    top, bottom = P.frame(B, w)
    svg = P.glyph_svg([("c9f", P.svg_d(rec)), ("rd", svg_t(r3, (s, 0, 0, s, dx, dy)))], adv, top, bottom, P.zones(B))
    return P.panel(svg, f"@ {B.label} with the alternate a", f"{w}, red: a")


# ---------- the type audit's findings ----------
TARGET = ("kink", "handles-cross", "overextended-handle", "retracted-handle", "flat-curve", "missing-extremum",
          "line-off-axis", "handle-off-axis", "tiny-segment")


def findings(run):
    with open(os.path.join(run, "findings.json"), encoding="utf-8") as fh:
        return [f for f in json.load(fh) if f["kind"] in TARGET]


def ta_counts(before, after):
    """{master run: (fixed, new)} over the target kinds (matched by glyph, kind, location, place to 2 units), and the
    fixed places of the 400 run by glyph."""
    key = lambda f: (f["glyph"], f["kind"], f.get("loc", ""), round(f["x"] / 2), round(f["y"] / 2))
    out, fixed400 = {}, {}
    for run in ("ufo-300", "ufo-400", "ufo-800"):
        a, b = findings(os.path.join(before, run)), findings(os.path.join(after, run))
        ka, kb = {key(f) for f in a}, {key(f) for f in b}
        fx = [f for f in a if key(f) not in kb]
        out[run] = (len({key(f) for f in fx}), len(kb - ka))
        if run == "ufo-400":
            for f in fx:
                fixed400.setdefault(f["glyph"], []).append(f)
    return out, fixed400


# ---------- the groups ----------
def pick(key, labels):
    keep, back = labels
    return ('<div class="c9-pick" role="group" aria-label="Your answer" data-k="' + key + '">'
            f'<button type="button" data-v="keep" aria-pressed="false">{esc(keep)}</button>'
            f'<button type="button" data-v="back" aria-pressed="false">{esc(back)}</button>'
            '<button type="button" data-v="change" aria-pressed="false">Change it</button><small></small></div>'
            f'<input class="c93-note" type="text" data-n="{key}" placeholder="A note on this (optional)" '
            f'aria-label="Note on this group">')


def wy(changed, reason, number=None):
    h = f'<dl class="c9wy"><dt>What changed</dt><dd>{changed}</dd><dt>Why</dt><dd>{reason}</dd>'
    if number:
        h += f'<dt>Measured</dt><dd class="num">{number}</dd>'
    return h + "</dl>"


def build_section(A, M, B, tb, ta):
    AB = [A, B]
    cls2 = ("g91", "b93")
    two = [(A.label, "bef"), (B.label, "now")]
    three = [(A.label, "bef"), (M.label, "t92"), (B.label, "now")]
    counts, fixed400 = ta_counts(tb, ta)
    cards = []

    # a. tails and ends
    body = wy("The turn from the tail into the ball is now one smooth curve in y and 2, and in g's ear. The y's tail "
              "and the 2's neck are a little fuller where they meet the ball; f's ball joins its stroke more gently.",
              "You asked for smooth, rounded, even ends with one consistent shape, done by measurement and without "
              "drastic changes. The audit found the tails turning much tighter just before the ball than the ball "
              "itself turns, which reads as a ball stuck on.",
              "The turn beside the ball, as a multiple of the ball's own curve (target 1.5 or less), at 400: "
              "y 4.5 &gt; 1.4; f 2.9 &gt; 2.2; g's ear 1.5 &gt; 1.2. The neck, as a share of the hairline (target 0.95 to "
              "1.08): g's ear 0.71 &gt; 0.95, 2 0.84 &gt; 0.97, y 0.91 &gt; 0.97. Light y 5.7 &gt; 1.4, Bold g's ear 3.9 "
              "&gt; 2.4, Bold f 4.1 &gt; 3.3. Ball sizes held. The Bold y and Bold 2 are 0.91's (see g).")
    body += '<p class="c93-sub">Close-up of each end at 400, with its points (squares on the curve, circles the handles)</p>'
    body += closeups(A, B, [("y", None, "y tail"), ("g", None, "g ear"), ("two", None, "2 neck"), ("f", None, "f ball")])
    body += '<p class="c93-sub">At three weights: 0.91 grey, 0.93 black, then 0.93\'s outline over 0.91</p>'
    body += weight_rows(AB, "yg2f", cls2)
    body += text_lines(two, "a gray yak, a frog, 22 figs, a jolly fjord", 48)
    body += pick("tails", ("Keep 0.93", "Go back to 0.91"))
    cards.append(("c93-tails", "a. Tails and ends: y, g, 2, f", body))

    # b. the @
    body = wy("The a inside the @ is now the alternate a itself, standing upright, with the same strokes; the ring is "
              "an O-like ring around it (thinner top and bottom). 0.92's ring and slant are gone.",
              "You said the @ did not look like the alternate a and was slanted too much.",
              "The inner a differs from the alternate a by 0.8 / 0.5 / 2.0% of its bowl height at 300 / 400 / 800 (0.91: "
              "13 / 11 / 8%); its slant 10 &gt; 0 degrees; size, advance and the ring's outside unchanged.")
    body += '<p class="c93-sub">0.91, 0.92 and 0.93 at three weights</p>'
    body += weight_rows([A, M, B], "@", ("g91", "g92", "b93"))
    body += '<p class="c93-sub">The 0.93 @ with the alternate a drawn over its inner a (red line)</p>'
    body += '<div class="c93-row" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + "".join(
        at_inner(B, w) for w in WEIGHTS) + "</div>"
    body += text_lines(three, "write to hello@example.com", 48)
    body += pick("at", ("Keep 0.93", "Go back to 0.91"))
    cards.append(("c93-at", "b. The @", body))

    # c. the section sign
    body = wy("The section sign keeps 0.91's form, now lighter: its strokes follow the S's weight, and its "
              "joins no longer swell. 0.92's rebuilt chain is gone.",
              "You said 0.92's section sign looked terrible; 0.91's read too dark beside the text.",
              "Darkness over the S 1.18 / 1.22 / 1.31 &gt; 1.03 / 1.04 / 1.09 at 300 / 400 / 800; tightest inner turn "
              "1.4 / 2.1 / 4.7 &gt; 1.4 / 1.4 / 1.3 times the ball's; form, balls and width unchanged.")
    body += weight_rows([A, M, B], "§", ("g91", "g92", "b93"))
    body += text_lines(three, "See § 4.2", 48)
    body += pick("section", ("Keep 0.93", "Go back to 0.91"))
    cards.append(("c93-section", "c. The section sign", body))

    # d. ? and ¿
    body = wy("The ball of ? and ¿ now grows and shrinks with the weight, as every other ball does.",
              "It was one size at every weight, so it looked large in the Light and small in the Bold.",
              "Ball 97.7 at every weight &gt; 83 / 97.7 / 134 at 300 / 400 / 800; the hook and width unchanged.")
    body += weight_rows(AB, "?¿", cls2)
    body += text_lines(two, "Why? ¿Qué? Really?", 48)
    body += pick("question", ("Keep 0.93", "Go back to 0.91"))
    cards.append(("c93-question", "d. ? and ¿", body))

    # e. curve clean-up
    f3, f4, f8 = counts["ufo-300"], counts["ufo-400"], counts["ufo-800"]
    body = wy("A final pass over every glyph's points: handles that ran past where they should meet, curves that "
              "missed a point at their widest place, small kinks where a curve should be smooth, lines a hair off "
              "level. Each fix moves the outline by 2 units at most (3 in the Bold), and no glyph's width or spacing "
              "changes.",
              "You asked for each glyph's curves and points to be checked and the small wobbles taken out.",
              f"Curve and point faults fixed: {f3[0]} / {f4[0]} / {f8[0]} at 300 / 400 / 800. New: {f3[1]} / {f4[1]} / "
              f"{f8[1]}, none from the clean-up: a missed extreme of 1 to 2 units on the @'s tail and on the 5, which "
              "come with their own redraws (b above, and 0.92's 5). 29 glyphs could not be touched (their Light and Bold would move too far); they are "
              "listed under g.")
    prefer = ["Q", "g", "u", "d", "two", "fraction", "R", "integral", "Eng", "currency", "esh", "lira", "florin"]
    show = [g for g in prefer if g in fixed400][:8]
    if len(show) < 6:
        show += [g for g in sorted(fixed400, key=lambda g: -len(fixed400[g])) if g not in show][:8 - len(show)]
    items = ""
    for g in show:
        rings = sorted({(round(f["x"]), round(f["y"])) for f in fixed400[g]})
        fa = A.ufo()[g]
        xs = [p.x for c in fa.contours for p in c.points] or [0, fa.width]
        ys = [p.y for c in fa.contours for p in c.points] or [0, 700]
        crop = (min(min(xs), 0) - 30, min(ys) - 30, max(max(xs), fa.width) + 30, max(ys) + 30)
        kinds = ", ".join(sorted({f["kind"].replace("-", " ") for f in fixed400[g]}))
        items += ('<div class="c9-trio" style="grid-template-columns:repeat(2,minmax(0,1fr))">'
                  + nodes_crop(A, g, crop, f"{g} {A.label} ({kinds})", rings) + nodes_crop(B, g, crop, f"{g} {B.label}", rings)
                  + "</div>")
    body += ('<p class="c93-sub">Examples at 400: the fixed places ringed in red, 0.91 beside 0.93</p>'
             f'<div class="c9-trios">{items}</div>')
    body += text_lines(two, "Quiet dogs gulp 2 quarts", 48)
    body += pick("tidy", ("Keep 0.93", "Go back to 0.91"))
    cards.append(("c93-tidy", "e. Curve clean-up", body))

    # f. the fraction bar
    body = wy("The fraction bar (in ½ ¾ and in typed fractions, and in % and ‰) is now the thin diagonal stroke, "
              "lighter than before. Fractions with it are a few units narrower. Typing 12/34 with fractions on now gives 12 over 34 (0.91 set it wrongly; this fix came with the 5).",
              "You noted on 4 December that the fraction line looked dark and thick. It is the one 0.92 change brought "
              "back on its own, so you can keep it or not.",
              "Bar across itself 49.7 / 64.3 / 88.7 &gt; 41.3 / 48 / 61.0 at 300 / 400 / 800 (other fonts' bars 0.61 to "
              "0.76 of the small 1's stem, 0.91's 0.97); ¼ 645 &gt; 641, ¾ 663 &gt; 659, ‰ 1002 &gt; 992 wide.")
    body += weight_rows(AB, "½¾⁄", cls2)
    body += text_lines(two, "1/2 3/4 12/34", 48, frac=True)
    body += pick("fraction", ("Keep the lighter bar", "Revert to 0.91's bar"))
    cards.append(("c93-fraction", "f. The fraction bar", body))

    # g. not changed
    items = [
        ("r's neck", "it is the same part as the branch neck of n, which is held at 39 units; thickening r alone would "
                     "break that shared part."),
        ("f's ball", "at 2.2 times the ball's curve, not 1.5: getting further tips the ball, which the Light and Bold "
                     "then read as an upright stroke."),
        ("6, 9, ŋ, the cedilla and ƒ", "their Regular fixes moved the Bold far more than the Regular, so all weights "
                                        "stay as in 0.91."),
        ("Bold y, Bold 2 and the Bold fi-type ligatures", "no Bold fix passed every check, so they keep 0.91's Bold."),
        ("The shape of ?", "only its ball follows weight; its hook is 0.91's."),
        ("Figure darkness", "the Light 6, 9 and 8 read darker and the Bold 2 and 0 a little dark against the other "
                            "figures; 0.92's figure weights were rejected, so they are listed, not changed."),
        ("b and p's left spacing", "27 and 30 units against n's 41, for a later spacing pass."),
        ("The section sign", "its thickest place is 0.98 / 1.00 of the S's at 300 / 400 (aim 0.95: its balls are as "
                             "wide as the S's thickest), and its joins still swell 1.2 to 1.6 times the spine."),
        ("The @", "four of its curves are a little tight or loose in their handles."),
        ("29 glyphs the clean-up could not touch", "second, minute, s_p, s_t, oe, uni2326, uni232B, Qhooktail, eth, AE, "
                                                   "d, dcroat, dong, germandbls, Khook, rtail, Rtail, Nhookleft, thook, "
                                                   "tretroflexhook, Tretroflexhook, zero.zero, one.ss01, t, tbar, Esh, "
                                                   "l.ss04, lslash.ss04, fl.ss04: fixing their Regular makes the Light "
                                                   "and Bold move more than 2 to 3 units."),
    ]
    body = ('<ul class="c93-list">' + "".join(f"<li><b>{esc(a)}</b>: {esc(b)}</li>" for a, b in items) + "</ul>")
    body += pick("notchanged", ("Fine as listed", "Do these next"))
    body += ('<p style="margin:12px 0 0"><button type="button" class="c9-copy" id="c93-copy">Copy my answers</button> '
             '<small style="color:var(--ink3)">Your answers and notes stay in this browser; this puts them on the '
             'clipboard to paste back.</small></p>')
    cards.append(("c93-open", "g. Not changed, and why", body))

    out = [CSS, f'<section id="{SID}">', '<div class="sec-head"><h2>What changed in 0.93</h2>'
           '<p class="lede">A fine-tuning round from your notes: the tails and ends, the @, the section sign, ? and ¿, '
           'a clean-up of every glyph\'s curves, and the fraction bar. Each group says what changed and why, then '
           f'shows {esc(A.label)} in grey beside {esc(B.label)} in black at 300, 400 and 800, and a line of text at '
           '48 px in both. Every drawing is the glyph\'s own outline from the built fonts.</p></div>',
           f'<p class="c93-top">0.92\'s changes were withdrawn, except the 5. So this round starts again from '
           f'{esc(A.label)} and compares {esc(A.label)} with {esc(B.label)}; 0.92 appears only beside the @ and the '
           'section sign. The 0.92 section stays below, marked withdrawn.</p>', '<div class="c9grid">']
    for cid, title, b in cards:
        out.append(P.card(cid, title, b))
    out.append("</div>")
    out.append("""<script>
(function(){
  var root=document.getElementById('""" + SID + """'); if(!root) return;
  var get=function(k){try{return localStorage.getItem('p93.'+k);}catch(e){return null;}};
  var set=function(k,v){try{localStorage.setItem('p93.'+k,v);}catch(e){}};
  var mem={}, notes={};
  root.querySelectorAll('.c9-pick').forEach(function(box){
    var k=box.getAttribute('data-k'); mem[k]=get('card.'+k);
    var paint=function(){ box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v')===mem[k])); }); };
    box.querySelectorAll('button').forEach(function(b){ b.addEventListener('click',function(){ var v=b.getAttribute('data-v'); mem[k]=(mem[k]===v?null:v); set('card.'+k,mem[k]||''); paint(); }); });
    paint();
  });
  root.querySelectorAll('.c93-note').forEach(function(n){
    var k=n.getAttribute('data-n'); n.value=get('note.'+k)||''; notes[k]=n.value;
    n.addEventListener('input',function(){ notes[k]=n.value; set('note.'+k,n.value); });
  });
  var copy=document.getElementById('c93-copy');
  copy.addEventListener('click',function(){
    var lines=['Area Serif """ + esc(B.label) + """, what changed:'];
    root.querySelectorAll('.c9-pick').forEach(function(box){ var k=box.getAttribute('data-k'); var h=box.closest('article').querySelector('h3').textContent.trim();
      var lab=mem[k]?box.querySelector('[data-v="'+mem[k]+'"]').textContent:'no answer';
      lines.push('- '+h+': '+lab+(notes[k]?' ('+notes[k]+')':'')); });
    var t=lines.join('\\n');
    var done=function(){ copy.textContent='Copied'; setTimeout(function(){copy.textContent='Copy my answers';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(done,function(){ window.prompt('Copy:',t); }); } else { window.prompt('Copy:',t); }
  });
})();
</script>""")
    out.append("</section>")
    return "\n".join(out)


def kept092(path, label92):
    """The 0.92 section: its now (0.92) on the tester's 0.92 family, its before (0.91) as it is; marked withdrawn."""
    s = open(path, encoding="utf-8").read()
    s = s.replace('"Area Serif now"', '"Area Serif t' + re.sub(r"\W", "", label92) + '"')
    s = s.replace("<h2>What changed in 0.92</h2>", "<h2>What changed in 0.92 (withdrawn)</h2>"
                  '<p class="c92-withdrawn">You withdrew every change in this section except the 5. It is kept as a '
                  'record; 0.93 starts again from 0.91.</p>', 1)
    return s


def extra_fonts(pairs):
    css = ""
    for fam, folder in pairs:
        with open(os.path.join(folder, "AreaSerif[wght].woff2"), "rb") as fh:
            data = base64.b64encode(fh.read()).decode()
        css += (f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{data}) format("woff2");'
                f'font-weight:300 800;font-display:block}}')
    return f"<style>{css}</style>" if css else ""


def outlines(path):
    """The points-and-handles view (p093_outlines.py's fragment) as its own section, or the marker that holds its place.
    The section gets an <h2> "Points and handles" when it has none, so page_082.py gives it a nav link of its own."""
    if not path or not os.path.exists(path):
        return "<!-- OUTLINES -->"
    frag = open(path, encoding="utf-8").read()
    m = re.search(r"<section\b[^>]*>", frag)
    if not m:
        frag = '<section id="outlines">' + frag + "</section>"
        m = re.search(r"<section\b[^>]*>", frag)
    end = frag.find("</section>", m.end())
    if not re.search(r"<h2\b", frag[m.end():end if end > 0 else None]):
        frag = (frag[:m.end()] + '<div class="sec-head"><h2>Points and handles</h2></div>' + frag[m.end():])
    print(f"outlines: {path} ({len(frag) // 1024} KB)")
    return frag


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--after", required=True)
    a.add_argument("--after-label", default="0.93")
    a.add_argument("--before", required=True)
    a.add_argument("--before-label", default="0.91")
    a.add_argument("--mid", required=True, help="the withdrawn 0.92 snapshot, shown beside the @ and the section sign")
    a.add_argument("--mid-label", default="0.92")
    a.add_argument("--ta-before", required=True, help="the type audit's run folder for --before (ufo-300/400/800)")
    a.add_argument("--ta-after", required=True, help="the type audit's run folder for --after")
    a.add_argument("--keep", default=None, help="the 0.92 section (p092_changes.py's output), set after this one")
    a.add_argument("--extra-family", action="append", default=[], metavar="FAMILY=FOLDER")
    a.add_argument("--outlines", default=None, help="p093_outlines.py's <section id=\"outlines\"> fragment, set right after "
                   "this section as \"Points and handles\"; without it the marker <!-- OUTLINES --> holds the place")
    a.add_argument("--out", required=True)
    o = a.parse_args()
    A, M, B = P.Build(o.before, o.before_label), P.Build(o.mid, o.mid_label), P.Build(o.after, o.after_label)
    print(f"before {A.label}: {A.version}; mid {M.label}: {M.version}; after {B.label}: {B.version}")
    sec = build_section(A, M, B, o.ta_before, o.ta_after)
    sec = extra_fonts([tuple(x.split("=", 1)) for x in o.extra_family]) + sec
    sec += "\n" + outlines(o.outlines)
    if o.keep:
        sec += "\n" + kept092(o.keep, M.label)
    os.makedirs(os.path.dirname(os.path.abspath(o.out)), exist_ok=True)
    with open(o.out, "w", encoding="utf-8") as fh:
        fh.write(sec)
    print(o.out, f"{len(sec.encode()) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
