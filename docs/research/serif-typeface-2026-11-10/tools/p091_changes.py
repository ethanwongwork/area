"""'What changed in 0.91' for the review page: one HTML <section> (page_082.py --intro), set right under the type tester,
with the 0.90 section (p090_changes.py's output) kept below it.

Every figure is drawn from the project's own builds, read here (p090_changes.py's readers and panels): glyph outlines from
the variable fonts (AreaSerif[wght].ttf) of the snapshot folders, and live text in the page's embedded fonts ("Area Serif
now" is --after, "Area Serif before" is --before). No reference typeface is read. Writes only OUT.

    typefaces/area-serif/.venv/bin/python docs/research/serif-typeface-2026-11-10/tools/p091_changes.py \\
        --after typefaces/area-serif/build/r091/I/snap --before typefaces/area-serif/build/r090/E/snap \\
        --keep typefaces/area-serif/build/r091/I/page/intro-090.html --out typefaces/area-serif/build/r091/I/page/intro-091.html

--keep: the 0.90 section, written for 0.89 > 0.90. On this page "Area Serif now" is 0.91 and "Area Serif before" 0.90, so
its live text is moved to the families that hold its own builds: now > before (0.90), before > --keep-before-family (the
tester's 0.89, "Area Serif t089").

Cards (the round's record: docs/research/serif-typeface-2026-11-10/axis-0.81.md, "Refinement round (0.91)"): the section
sign, the @, arches and joins, a's bowl, B's lower bowl, tails and ends; each with keep / go back / change buttons (the
answers stay in this browser and can be copied), then what was not done this round.
"""
import argparse
import os

import p090_changes as P
from p090_changes import esc

SID = "changed-091"
CSS = P.CSS.replace("#changed-090", "#" + SID)
TEXT_SIZE = 16


def text_rows(A, B, text, weights=(400, 800), size=TEXT_SIZE):
    h = ""
    for w in weights:
        for b, cls in ((A, "bef"), (B, "now")):
            h += (f'<div class="c9-tx"><i>{w}</i><i>{esc(b.label)}</i><div class="t {cls}" style="font-size:{size}px;'
                  f'font-weight:{w}">{esc(text)}</div></div>')
    return f'<div class="eyebrow" style="margin-top:10px">{size} px</div>' + h


def trios(A, B, items):
    """items: [(character, weight)], each as before | after | after over before."""
    return ('<div class="c9-trios">' + "".join('<div class="c9-trio">' + "".join(P.three(A, B, ch, w)) + "</div>"
                                               for ch, w in items if B.name(ch) and A.name(ch)) + "</div>")


def pick(key, A, B):
    return ('<div class="c9-pick" role="group" aria-label="Your answer" data-k="' + key + '">'
            f'<button type="button" data-v="keep" aria-pressed="false">Keep {esc(B.label)}</button>'
            f'<button type="button" data-v="back" aria-pressed="false">Go back to {esc(A.label)}</button>'
            '<button type="button" data-v="change" aria-pressed="false">Change it</button><small></small></div>')


CARDS = [
    dict(key="section", title="1. The section sign",
         changed="The § is rebuilt as one S-shaped half, turned half round to make the other half, so both halves are "
                 "the same drawing. Its ends are the $'s round end, its spines the weight of o's round side, its crotches "
                 "sharp, and it stands on the capitals' lines.",
         why="You said the § did not look correct: its halves differed, it stood too tall, and it was narrow and dark.",
         num="Difference between the two halves 0.222 &gt; 0.013; top and bottom 1.077 / -0.223 &gt; 1.015 / -0.199 of "
             "the cap height; width over height 0.435 &gt; 0.487; spines 98 / 102 &gt; 83 / 83; ends 92 &gt; 88 (the $'s "
             "88); curve faults in the Bold 20 &gt; 0.",
         glyphs=[("§", 400), ("§", 800)], lines=["§¶$S"], text="See § 4.2 and §§ 12 to 15 of the agreement."),
    dict(key="at", title="2. The @",
         changed="The @ is redrawn around the single-storey a with its spur, slanted 10 degrees and centred by its ink. "
                 "The ring's right side is the capital hairline, and its tail runs further round and tapers to the thin "
                 "diagonal before a square end.",
         why="You said the @ looked better but could be redesigned to read more like the common @.",
         num="Tail end 288.5 &gt; 303.5 degrees round the ring, tapering to 48; a's slant 0 &gt; 10 degrees; whites "
             "round the a 26% &gt; 12% apart; ring's right side 64 &gt; 58; curve faults 0 in every master; no crossing "
             "along the weight axis.",
         glyphs=[("@", 400), ("@", 800)], lines=["@aɑ"], text="Write to hello@example.com or @area before noon."),
    dict(key="arches", title="3. Arches and joins",
         changed="The arches of a n h m u are one quarter each, from a level top down to an upright node, and are no "
                 "wider just before the stem than the stem itself. Where a counter meets a stem it now eases in. B and "
                 "D's inner foot is a small round corner on a level floor, and the sides of B D P R are solved together.",
         why="You said some arcs did not look round or smooth enough.",
         num="Widest place before the stem, n 1.084 &gt; 1.003 stems, a 1.063 &gt; 0.997; counter joins into the stem, "
             "n h 0.91 &gt; 0.43, m 0.87 &gt; 0.41, u 0.87 &gt; 0.41; B and D's foot corner 1.00 &gt; 0.35 / 0.43, its "
             "height 0.65 of the stem; a's straight top 0.38 &gt; 0.17 of the x-height.",
         glyphs=[("n", 400), ("m", 400), ("D", 400), ("R", 400)], lines=["anhmu", "BDPR"],
         text="The human hand drew a minimum of round arches."),
    dict(key="abowl", title="4. a's bowl",
         changed="a's bowl has a real left side and a round, upright counter in place of a teardrop. The top is one arc "
                 "from the stem, and the stroke swells once, on the left, then thins evenly to both joins.",
         why="You said the a's curve did not look smooth in its thick-to-thin change and should look rounder.",
         num="Bowl's left extreme 0.338 &gt; 0.413 of the bowl's height, the counter's 0.255 &gt; 0.379; upper quarter "
             "squareness 0.735 &gt; 0.817; thickest place 0.09 &gt; 0.23 of the height; the top leaves the stem at "
             "11 &gt; 17 degrees.",
         glyphs=[("a", 400), ("a", 300), ("a", 800)], lines=["aæª"],
         text="A banana, an avocado and a flat salad for a casual lunch."),
    dict(key="blower", title="5. B's lower bowl",
         changed="B's lower bowl is widest higher up, near its middle, and its foot corner is smaller, so the bottom "
                 "stroke no longer runs heavy into the stem.",
         why="You said you were not a fan of the bottom part of the B.",
         num="Widest place 0.475 &gt; 0.511 of the bowl's height; foot corner 0.46 &gt; 0.23 of the bowl; bottom stroke "
             "along its run 1.69 / 1.37 / 1.16 &gt; 1.35 / 1.04 / 1.00 stems.",
         glyphs=[("B", 400), ("B", 800)], lines=["BßƁ"], text="Bob Brown's Big Book of Boats, Bristol."),
    dict(key="tails", title="6. Tails and ends",
         changed="Every hanging ball is one size (j, ȷ, ŋ, ɲ, ɋ, g's alternate, J), the hooks over ɓ ɗ ɦ ƈ ƭ ƙ share "
                 "one curl, a and t end in one cut, ß's lower end is s's, and the comma accent is the comma at one "
                 "share in every weight.",
         why="You said there were inconsistencies with the tails.",
         num="Hanging balls 81 / 88 / 89-91 / 97-104 &gt; 81 at 400 (J 97 &gt; 81); top hooks one curl, 89.6 on all six "
             "(ɓ's curl evened 1.45 &gt; 1.19); a's and t's end one cut 37 across; comma accent the comma at 0.72 "
             "(0.68 on capitals), moved up to 18 units.",
         glyphs=[("J", 400), ("ŋ", 400), ("t", 400), ("ß", 400)], lines=["jȷŋɲɋJ", "ɓɗɦƈƭƙ", "atßș"],
         text="Join Jasper on the jetty; Straße, ȘȚ and ɓɗ, a cat at the gate."),
]

NOT_DONE = [
    "ƒ, ʋ, ƴ and ɠ keep their own tails and hooks; they need a construction of their own before they can join their families.",
    "The cedilla and ogonek are not yet one end form.",
    "r's ball reads 98 against an aim of 94; ? and ʔ keep the capitals' 96.8 while J is now 81. Should capital balls share one size?",
    "a's and t's new cut end flares slightly at the Light; is t's leaning cut wanted?",
    "The hanging balls spread 4.3% at 300 (ɋ is the low one).",
    "The § is darker than aimed (1.49 against 1.30 of H's gray) and dense at the Bold; the @ is a little darker (1.167 "
    "against 1.146) and its tail opening is 18.5 degrees against about 25.",
    "a's upper quarters are 0.817 square against 0.84; B's outer lower corner 0.73 against 0.70.",
    "Later rounds: s against S squareness, 3 against 5, g's lower loop, the slashed zero's oval, Ʋ and ɥ's node jumps, "
    "the neck reading for every glyph, and a few path warnings at the t's cut (64 &gt; 69).",
]


def build_section(A, B):
    out = [CSS, f'<section id="{SID}">', '<div class="sec-head"><h2>What changed in 0.91</h2>'
           '<p class="lede">The second refinement round, from your notes on the B, the a, the §, the @, the arcs and '
           'the tails. Each card says what changed, why, and the measured number, then shows '
           f'{esc(A.label)} beside {esc(B.label)}: every drawing is the glyph\'s own outline from the built fonts, and in '
           f'the third column {esc(B.label)} is filled with {esc(A.label)} as a red line, so red shows where it moved. '
           'Each card ends with a line of text at text size and your answer.</p></div>',
           f'<p class="c9-key"><span><i style="border-color:var(--ink)"></i>{esc(B.label)} (or {esc(A.label)} in its own '
           f'column), grey with a dark edge</span><span><i style="border-color:var(--ref)"></i>{esc(A.label)} under '
           f'{esc(B.label)} (red line)</span><span><i style="border-color:var(--line)"></i>baseline, x-height, cap '
           'height</span></p>', '<div class="c9grid">']
    for c in CARDS:
        body = P.why(c["changed"], c["why"], c["num"])
        body += trios(A, B, c["glyphs"])
        for t in c["lines"]:
            body += P.line_rows(A, B, t, 400, h=84)
        body += text_rows(A, B, c["text"])
        body += pick(c["key"], A, B)
        out.append(P.card("c91-" + c["key"], c["title"], body))
    nd = "".join(f"<li>{t if '&gt;' in t else esc(t)}</li>" for t in NOT_DONE)
    out.append(P.card("c91-notdone", "Not done this round",
                      '<ul style="margin:0;padding-left:20px;color:var(--ink2);max-width:90ch;font-size:14px;'
                      f'line-height:1.55">{nd}</ul>'
                      '<p style="margin:12px 0 0"><button type="button" class="c9-copy" id="c91-copy">Copy my answers'
                      '</button> <small style="color:var(--ink3)">Your answers on the six cards stay in this browser; '
                      'this puts them on the clipboard to paste back.</small></p>'))
    out.append("</div>")
    out.append("""<script>
(function(){
  var root=document.getElementById('""" + SID + """'); if(!root) return;
  var get=function(k){try{return localStorage.getItem('p91.card.'+k);}catch(e){return null;}};
  var set=function(k,v){try{localStorage.setItem('p91.card.'+k,v);}catch(e){}};
  var words={keep:'keep """ + esc(B.label) + """',back:'go back to """ + esc(A.label) + """',change:'change it'};
  var mem={};
  root.querySelectorAll('.c9-pick').forEach(function(box){
    var k=box.getAttribute('data-k'); mem[k]=get(k);
    var paint=function(){ box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v')===mem[k])); }); };
    box.querySelectorAll('button').forEach(function(b){ b.addEventListener('click',function(){ var v=b.getAttribute('data-v'); mem[k]=(mem[k]===v?null:v); set(k,mem[k]||''); paint(); }); });
    paint();
  });
  var copy=document.getElementById('c91-copy');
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


def kept(path, before_family):
    """The 0.90 section with its live text moved to the families that hold its own builds on this page."""
    s = open(path, encoding="utf-8").read()
    s = s.replace('"Area Serif before"', '"\x00"').replace('"Area Serif now"', '"Area Serif before"')
    return s.replace('"\x00"', '"' + before_family + '"')


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--after", required=True)
    a.add_argument("--after-label", default="0.91")
    a.add_argument("--before", required=True)
    a.add_argument("--before-label", default="0.90")
    a.add_argument("--keep", default=None, help="the 0.90 section (p090_changes.py's output), set after this one")
    a.add_argument("--keep-before-family", default="Area Serif t089",
                   help="the embedded family holding the kept section's own before (the tester's 0.89)")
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
