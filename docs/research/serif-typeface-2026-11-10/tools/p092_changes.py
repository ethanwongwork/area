"""'What changed in 0.92' for the review page: one HTML <section> (page_082.py --intro), set right under the type tester,
with the 0.91 section (p091_changes.py's output) kept below it.

Every figure is drawn from the project's own builds, read here (p090_changes.py's readers and panels): glyph outlines from
the variable fonts (AreaSerif[wght].ttf) of the snapshot folders, and live text in the page's embedded fonts ("Area Serif
now" is --after, "Area Serif before" is --before). No reference typeface is read. Writes only OUT.

    typefaces/area-serif/.venv/bin/python docs/research/serif-typeface-2026-11-10/tools/p092_changes.py \\
        --after <0.92 snap> --before <0.91 snap> --keep <intro-091.html> --out <intro-092.html>

--keep: the 0.91 section, written for 0.90 > 0.91. On this page "Area Serif now" is 0.92 and "Area Serif before" 0.91, so
its live text is moved to the families that hold its own builds: now > before (0.91), before > --keep-before-family (the
tester's 0.90, "Area Serif t090").

Cards (the round's record: docs/research/serif-typeface-2026-11-10/axis-0.81.md, "Refinement round (0.92)"): tails and
ends, the figures and the fraction bar, the § and the @; each with keep / go back / change buttons (the answers stay in
this browser and can be copied), then what is still open.
"""
import argparse
import os

import p090_changes as P
from p090_changes import esc
from p091_changes import kept

SID = "changed-092"
CSS = P.CSS.replace("#changed-090", "#" + SID) + (
    f"#{SID} .c9-tx .t.frac{{font-feature-settings:'frac' 1}}\n"
    f"#{SID} .c9-sub{{margin:14px 0 4px;font-size:13px;color:var(--ink2)}}\n")


def text_rows(A, B, text, weights=(400, 800), size=16, frac=False):
    h = ""
    cls = " frac" if frac else ""
    for w in weights:
        for b, c in ((A, "bef"), (B, "now")):
            h += (f'<div class="c9-tx"><i>{w}</i><i>{esc(b.label)}</i><div class="t {c}{cls}" style="font-size:{size}px;'
                  f'font-weight:{w};line-height:1.25">{esc(text)}</div></div>')
    return f'<div class="eyebrow" style="margin-top:10px">{size} px{", fractions on" if frac else ""}</div>' + h


def trios(A, B, items):
    """items: [(character, weight)], each as before | after | after over before."""
    return ('<div class="c9-trios">' + "".join('<div class="c9-trio">' + "".join(P.three(A, B, ch, w)) + "</div>"
                                               for ch, w in items if B.name(ch) and A.name(ch)) + "</div>")


def lines(A, B, text, weights, h):
    out = ""
    for w in weights:
        out += f'<p class="c9-sub">{esc(text)} at {w}</p>' + P.line_rows(A, B, text, w, h=h)
    return out


def pick(key, A, B):
    return ('<div class="c9-pick" role="group" aria-label="Your answer" data-k="' + key + '">'
            f'<button type="button" data-v="keep" aria-pressed="false">Keep {esc(B.label)}</button>'
            f'<button type="button" data-v="back" aria-pressed="false">Go back to {esc(A.label)}</button>'
            '<button type="button" data-v="change" aria-pressed="false">Change it</button><small></small></div>')


CARDS = [
    dict(key="tails", title="1. Tails and ends",
         changed="f's hook is now drawn once in each weight: a thin neck, then one egg-shaped ball. j is that hook turned "
                 "half round, J is the same hook made larger for a capital, and c and y end in the same neck and ball. "
                 "The ball's inner side now runs smoothly into the stroke instead of meeting it at a step. a and t end "
                 "in one cut, leaning 15 degrees instead of 34.",
         why="You said the tails and ends of j, y, f, J, t and a were not smooth or consistent, and that their thick to "
             "thin changes did not look even. Before, c, a and f ended in half circles and j, y, J and r in knobs, "
             "with necks of different thickness.",
         num="Ball sizes within 1.2% of one size in each weight (74.5 / 81 / 113.4 at 300 / 400 / 800); necks 0.82 of the "
             "hairline (were 0.52 to 0.66 of the stem); j, y, f, J and c on one curve from the neck round the ball; "
             "the Bold y's notch 0.35 of the stem across; J's hook reaches 0.75 as far left as before, its side space "
             "kept, so it is narrower (533 &gt; 452 at 400); J's spacing with its neighbors measured again.",
         glyphs=[("j", 400), ("y", 400), ("f", 400), ("J", 400), ("j", 800), ("y", 800)],
         rows=("jyfJcrat", (300, 400, 800), 120),
         text=("Jasper jogged by the fjord; a jay, a fly and a cat sat at the gate.", 48, (300, 400, 800), False)),
    dict(key="figures", title="2. Figures and the fraction bar",
         changed="The 5's upright is now as thick as the other figures' hairlines. The spines of 6, 8 and 9 hold the "
                 "same share of the stem in every weight, so they no longer thin out at the Bold or swell at the "
                 "Light. The 2's diagonal is set by how dark the 2 reads beside the other figures. The fraction bar "
                 "is the thin diagonal stroke, and typing 12/34 with fractions on now gives 12 over 34.",
         why="You said the 5 looked thin on its left side, some figures looked darker than others, and the fraction "
             "line looked dark and thick. The figures were checked against open-source serif references.",
         num="5's upright 0.64 &gt; 1.0 of the hairline (37 &gt; 58 at 400); 6 and 9 spine 1.70 / 1.13 / 0.53 &gt; 1.11 / "
             "1.13 / 0.83 of the stem at 300 / 400 / 800, the Bold 6 and 9 kept at their width; 8's spine 0.94 to 0.97; "
             "the 2 within 2% of the figures' middle darkness in every weight; fraction bar 64 &gt; 48 across (41.5 / "
             "61 in the Light and Bold); ½ now 0.86 of the figures' darkness.",
         glyphs=[("5", 400), ("2", 400), ("6", 400), ("8", 400), ("9", 400), ("5", 800), ("9", 800), ("½", 400)],
         rows=("0123456789", (300, 400, 800), 96),
         extra_rows=("½¼¾⅓⅔⅛", (400,), 96),
         text=("Add 1/2 cup, then 3/4 cup; 12/34 of 1956.", 48, (300, 400, 800), True)),
    dict(key="signs", title="3. The section sign and the @",
         changed="The section sign's chain is rebuilt: its spine follows the counter's tilt, its counter is taller and "
                 "open, and its two ends are the same neck and ball as the tails. The @'s ring now has thick sides and "
                 "thin top and bottom, and its opening is wider.",
         why="You said the section sign and the @ looked a bit off.",
         num="§: counter 0.37 of its height (was 0.30), balls 0.81 of the stem, joins 0.81 to 1.11 of the stem (were up to 1.49), darkness "
             "1.06 / 1.19 / 1.30 of the S at 300 / 400 / 800 (was 1.30 / 1.35 / 1.46). @: ring sides 0.80 of the stem "
             "with thin top and bottom, opening 42.8 / 36.0 / 18.8 degrees (was 22.8 / 17.8 at 400 / 800).",
         glyphs=[("§", 400), ("§", 800), ("@", 400), ("@", 800)],
         rows=("§S@a", (300, 400, 800), 120),
         text=("See § 4.2 and §§ 12 to 15, or write to hello@example.com.", 48, (300, 400, 800), False)),
]

STILL_OPEN = [
    "a's top end and r's ball are the right size but not yet the same drawing as the other balls.",
    "a's exit and t's foot thin a little differently over their last stretch (7% apart).",
    "A few letters built from the new hook thin slightly in the heaviest weights: a's alternate, the f-f-t joining, "
    "ª and one hooked q.",
    "The Bold f's taper is 1.58 stems against 1.6; the Light J has one node a little sharp.",
    "Only J's spacing with its neighbors was measured again; the rest of the spacing check waits for its own pass.",
    "The Light 8 reads 29% darker than the other Light figures (the references 16 to 26%); the 2 is still a little "
    "lighter than the 5 in the Light and Regular.",
    "¼ and ¾ read 0.91 and 0.97 of the figures' darkness: their small figures carry the weight.",
    "The @ gains a small bend in its ring between the weights; the Bold @'s a is narrower (0.51 of the width), its "
    "foot has a small bump, and its opening is 18.8 degrees.",
    "The section sign is a little thin in the lightest weights, its spine is 0.74 to 0.78 of the S's, and the Bold "
    "one has two small pockets at its hooks.",
]


def build_section(A, B):
    out = [CSS, f'<section id="{SID}">', '<div class="sec-head"><h2>What changed in 0.92</h2>'
           '<p class="lede">A small, focused round from your notes: the tails and ends, the figures and the fraction '
           'bar, the section sign and the @. Each card says what changed, why, and the measured number, then shows '
           f'{esc(A.label)} beside {esc(B.label)}: every drawing is the glyph\'s own outline from the built fonts, and '
           f'in the third column {esc(B.label)} is filled with {esc(A.label)} as a red line, so red shows where it '
           'moved. Rows of the set follow at three weights, then a line of text at 48 px and your answer.</p></div>',
           f'<p class="c9-key"><span><i style="border-color:var(--ink)"></i>{esc(B.label)} (or {esc(A.label)} in its own '
           f'column), grey with a dark edge</span><span><i style="border-color:var(--ref)"></i>{esc(A.label)} under '
           f'{esc(B.label)} (red line)</span><span><i style="border-color:var(--line)"></i>baseline, x-height, cap '
           'height</span></p>', '<div class="c9grid">']
    for c in CARDS:
        body = P.why(c["changed"], c["why"], c["num"])
        body += trios(A, B, c["glyphs"])
        t, ws, h = c["rows"]
        body += lines(A, B, t, ws, h)
        if c.get("extra_rows"):
            t, ws, h = c["extra_rows"]
            body += lines(A, B, t, ws, h)
        tx, size, tws, frac = c["text"]
        body += text_rows(A, B, tx, tws, size, frac)
        body += pick(c["key"], A, B)
        out.append(P.card("c92-" + c["key"], c["title"], body))
    so = "".join(f"<li>{esc(t)}</li>" for t in STILL_OPEN)
    out.append(P.card("c92-open", "Still open",
                      '<ul style="margin:0;padding-left:20px;color:var(--ink2);max-width:90ch;font-size:14px;'
                      f'line-height:1.55">{so}</ul>'
                      '<p style="margin:12px 0 0"><button type="button" class="c9-copy" id="c92-copy">Copy my answers'
                      '</button> <small style="color:var(--ink3)">Your answers on the three cards stay in this browser; '
                      'this puts them on the clipboard to paste back.</small></p>'))
    out.append("</div>")
    out.append("""<script>
(function(){
  var root=document.getElementById('""" + SID + """'); if(!root) return;
  var get=function(k){try{return localStorage.getItem('p92.card.'+k);}catch(e){return null;}};
  var set=function(k,v){try{localStorage.setItem('p92.card.'+k,v);}catch(e){}};
  var words={keep:'keep """ + esc(B.label) + """',back:'go back to """ + esc(A.label) + """',change:'change it'};
  var mem={};
  root.querySelectorAll('.c9-pick').forEach(function(box){
    var k=box.getAttribute('data-k'); mem[k]=get(k);
    var paint=function(){ box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v')===mem[k])); }); };
    box.querySelectorAll('button').forEach(function(b){ b.addEventListener('click',function(){ var v=b.getAttribute('data-v'); mem[k]=(mem[k]===v?null:v); set(k,mem[k]||''); paint(); }); });
    paint();
  });
  var copy=document.getElementById('c92-copy');
  copy.addEventListener('click',function(){
    var lines=['Area Serif """ + esc(B.label) + """, what changed:'];
    root.querySelectorAll('.c9-pick').forEach(function(box){ var k=box.getAttribute('data-k'); var h=box.closest('article').querySelector('h3').textContent.trim();
      lines.push('- '+h+': '+(mem[k]?words[mem[k]]:'no answer')); });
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
    a.add_argument("--after-label", default="0.92")
    a.add_argument("--before", required=True)
    a.add_argument("--before-label", default="0.91")
    a.add_argument("--keep", default=None, help="the 0.91 section (p091_changes.py's output), set after this one")
    a.add_argument("--keep-before-family", default="Area Serif t090",
                   help="the embedded family holding the kept section's own before (the tester's 0.90)")
    a.add_argument("--out", required=True)
    o = a.parse_args()
    A, B = P.Build(o.before, o.before_label), P.Build(o.after, o.after_label)
    print(f"before {A.label}: {A.version}; after {B.label}: {B.version}")
    sec = build_section(A, B)
    if o.keep:
        sec += "\n" + kept(o.keep, o.keep_before_family)
    os.makedirs(os.path.dirname(os.path.abspath(o.out)), exist_ok=True)
    with open(o.out, "w", encoding="utf-8") as fh:
        fh.write(sec)
    print(o.out, f"{len(sec.encode()) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
