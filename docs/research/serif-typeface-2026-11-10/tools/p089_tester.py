"""The type tester, every glyph by section, and "What changed in 0.89" for page_082.py (its --tester options).

Reads fonts only (the project's own variable fonts in snapshot folders); writes nothing. Every cell's text is checked by
shaping it with HarfBuzz in the font it stands for, so a cell shows the glyph it is labelled with; a glyph no text and
feature reaches in a browser is listed by name in the "not shown" note. Weights are read on each font's own axis.
"""
import base64
import io
import json
import os
import unicodedata

import uharfbuzz as hb
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

CGJ = "͏"           # combining grapheme joiner: keeps a mark from composing with its base letter
LANGS = ["tr", "ca", "nl", "ro", "az", "crh", "kk", "mo", "tt"]
ADV_W = list(range(300, 801, 25))

SECTIONS = [("cap", "Capitals"), ("low", "Lowercase"), ("fig", "Figures"), ("punct", "Punctuation"),
            ("math", "Currency and maths"), ("sym", "Symbols and arrows"), ("acap", "Accented capitals"),
            ("alow", "Accented lowercase"), ("other", "Other Latin letters"), ("mark", "Combining marks"),
            ("lig", "Ligatures"), ("alt", "Alternates and stylistic sets")]
FIG_SUBS = ["Lining", "Tabular (tnum)", "Old-style", "Superiors", "Inferiors", "Fractions", "Ordinals", "Other figures"]


# ---------- shaping ----------
class Shaper:
    def __init__(self, path):
        data = open(path, "rb").read()
        self.tt = TTFont(path)
        self.order = self.tt.getGlyphOrder()
        self.cmap = self.tt.getBestCmap()
        self.font = hb.Font(hb.Face(data))
        self.memo = {}

    def shape(self, text, feats=(), lang=None, wght=None):
        k = (text, tuple(sorted(feats)), lang, wght)
        if k not in self.memo:
            b = hb.Buffer()
            b.add_str(text)
            b.guess_segment_properties()
            if lang:
                b.language = lang
            if wght is not None:
                self.font.set_variations({"wght": wght})
            hb.shape(self.font, b, {f.lstrip("-"): not f.startswith("-") for f in feats})
            if wght is not None:
                self.font.set_variations({})
            self.memo[k] = [(self.order[i.codepoint], p.x_advance) for i, p in zip(b.glyph_infos, b.glyph_positions)]
        return self.memo[k]

    def gives(self, g, text, feats=(), lang=None):
        return any(n == g for n, _ in self.shape(text, feats, lang))


def _feature_outputs(tt):
    """glyph -> set of (feature tag, language or None) whose lookups (and the lookups they call) can output it;
    and single / ligature inputs: glyph -> [(input glyphs, tag)]."""
    t = tt["GSUB"].table
    lang_of = {}
    for sr in t.ScriptList.ScriptRecord:
        for ls in sr.Script.LangSysRecord:
            for fi in ls.LangSys.FeatureIndex:
                lang_of.setdefault(fi, set()).add(ls.LangSysTag.strip())
        if sr.Script.DefaultLangSys:
            for fi in sr.Script.DefaultLangSys.FeatureIndex:
                lang_of.setdefault(fi, set()).add(None)
    outs, inputs = {}, {}

    def sub(lk):
        for st in lk.SubTable:
            yield (st.ExtSubTable if lk.LookupType == 7 else st), (st.ExtensionLookupType if lk.LookupType == 7 else lk.LookupType)

    def walk(li, tag, seen):
        if li in seen:
            return
        seen.add(li)
        for st, ty in sub(t.LookupList.Lookup[li]):
            if ty == 1:
                for a, b in st.mapping.items():
                    outs.setdefault(b, set()).add(tag)
                    inputs.setdefault(b, []).append(((a,), tag))
            elif ty == 3:
                for a, bs in st.alternates.items():
                    for b in bs:
                        outs.setdefault(b, set()).add(tag)
                        inputs.setdefault(b, []).append(((a,), tag))
            elif ty == 2:
                for a, bs in st.mapping.items():
                    for b in bs:
                        outs.setdefault(b, set()).add(tag)
            elif ty == 4:
                for first, ligs in st.ligatures.items():
                    for lg in ligs:
                        outs.setdefault(lg.LigGlyph, set()).add(tag)
                        inputs.setdefault(lg.LigGlyph, []).append(((first, *lg.Component), tag))
            elif ty in (5, 6):
                recs = list(getattr(st, "SubstLookupRecord", None) or [])
                for rs in (getattr(st, "ChainSubRuleSet", None) or []) + (getattr(st, "SubRuleSet", None) or []):
                    if rs is None:
                        continue
                    for r in (getattr(rs, "ChainSubRule", None) or getattr(rs, "SubRule", None) or []):
                        recs += r.SubstLookupRecord
                for rs in (getattr(st, "ChainSubClassSet", None) or []) + (getattr(st, "SubClassSet", None) or []):
                    if rs is None:
                        continue
                    for r in (getattr(rs, "ChainSubClassRule", None) or getattr(rs, "SubClassRule", None) or []):
                        recs += r.SubstLookupRecord
                for r in recs:
                    walk(r.LookupListIndex, tag, seen)
    for fi, fr in enumerate(t.FeatureList.FeatureRecord):
        if fr.FeatureTag == "aalt":
            continue
        for lang in lang_of.get(fi, {None}):
            for li in fr.Feature.LookupListIndex:
                walk(li, (fr.FeatureTag, lang), set())
    return outs, inputs


OT2BCP = {"TRK": "tr", "CAT": "ca", "NLD": "nl", "ROM": "ro", "AZE": "az", "CRT": "crh", "KAZ": "kk", "MOL": "mo",
          "TAT": "tt"}


def reach(S):
    """glyph -> {"t": text, "f": [features], "l": lang or None}, every recipe checked with HarfBuzz in S's font."""
    rev = {}
    for cp, g in sorted(S.cmap.items()):
        rev.setdefault(g, chr(cp))
    R = {}
    for g, ch in rev.items():
        cat = unicodedata.category(ch)
        if cat == "Mn":
            base = "H" if g.endswith(".case") else "o"
            for t in (base + CGJ + ch, "o" + CGJ + ch, ch):
                if S.gives(g, t):
                    R[g] = {"t": t, "f": [], "l": None}
                    break
        elif S.gives(g, ch):
            R[g] = {"t": ch, "f": [], "l": None}
        elif S.gives(g, ch, ("-ccmp",)):          # decomposed by ccmp in running text: shown with ccmp off
            R[g] = {"t": ch, "f": ["-ccmp"], "l": None}
    outs, inputs = _feature_outputs(S.tt)
    prefixes = ["", "H", "o", "d", "l", "t", "L", "x", "n", "i", "D", "T", "A", "a"]
    extra = [[], ["tnum"], ["case"], ["ss05"], ["zero"], ["ss03"], ["ss04"], ["ss06"]]

    def name_text(g):
        base = g.split(".")[0]
        parts = []
        for p in base.split("_"):
            if p in rev:
                parts.append(rev[p])
            elif p.startswith("uni") and len(p) >= 7 and all(c in "0123456789ABCDEF" for c in p[3:]) and len(p[3:]) % 4 == 0:
                parts += [chr(int(p[3 + i:7 + i], 16)) for i in range(0, len(p) - 3, 4)]
            else:
                return None
        return "".join(parts)

    for _ in range(4):
        todo = [g for g in S.order if g not in R and g != ".notdef"]
        if not todo:
            break
        for g in todo:
            tags = outs.get(g, set())
            cands = []
            nt0 = name_text(g)
            if g.endswith(".case") and nt0 and unicodedata.category(nt0[0]) == "Mn":
                cands.append(("H" + CGJ + nt0, [], None))      # a capital mark as text sets it: after a capital
            langs = [None] + [l for l in LANGS if l in {OT2BCP.get(x) for _, x in tags if x}]
            for comps, (tag, lang) in inputs.get(g, []):
                if all(c in R for c in comps):
                    f0 = set().union(*[R[c]["f"] for c in comps]) | {tag}
                    l0 = OT2BCP.get(lang) if lang else next((R[c]["l"] for c in comps if R[c]["l"]), None)
                    txt = "".join(R[c]["t"] for c in comps)
                    ff = sorted(f0 - {"ccmp", "locl", "liga", "kern"})
                    if unicodedata.category(txt[0]) == "Mn":
                        cands += [(p + CGJ + txt, ff, l0) for p in ("o", "H")]
                    cands.append((txt, ff, l0))
            nt = name_text(g)
            if nt:
                ftags = sorted({tg for tg, _ in tags} - {"ccmp", "locl", "liga"})
                mark = unicodedata.category(nt[0]) == "Mn"
                pres = (["H", "o"] if g.endswith(".case") else ["o", "H"]) + prefixes if mark else prefixes
                for pre in pres:
                    t = pre + (CGJ if pre and mark else "") + nt
                    for lang in langs:
                        for ex in extra:
                            cands.append((t, sorted(set(ftags) | set(ex)), lang))
                            for ft in ftags:
                                cands.append((t, sorted({ft} | set(ex)), lang))
            for t, f, l in cands:
                if S.gives(g, t, f, l):
                    R[g] = {"t": t, "f": f, "l": l}
                    break
    letters = [chr(c) for c in sorted(S.cmap) if unicodedata.category(chr(c)).startswith("L")]
    plain_bad = {r["t"] for r in R.values() if "-ccmp" in r["f"]}
    for g in [g for g in S.order if g not in R and g != ".notdef"]:
        nt = name_text(g)
        if not nt:
            continue
        found, best = None, None
        for lang in LANGS + [None]:
            for pre in letters:
                if pre in plain_bad:
                    continue
                for t in (pre + nt + pre, pre + nt, nt + pre):
                    for ff in ([], ["case"]):
                        if S.gives(g, t, ff, lang):
                            n = len(S.shape(t, ff, lang)) + len(t) + len(ff)
                            if best is None or n < best:
                                found, best = {"t": t, "f": ff, "l": lang}, n
            if found:
                break
        if found:
            R[g] = found
    for g, r in R.items():                       # the first language in LANGS that reaches it (tr before crh)
        if r["l"]:
            r["l"] = next(l for l in LANGS if S.gives(g, r["t"], r["f"], l))
    return R


# ---------- sections ----------
def section_of(g, rec, ch_of, adv0):
    """(section key, subheading) for glyph g reached by rec."""
    t, f, l = rec["t"], rec["f"], rec["l"]
    ch = ch_of.get(g)
    if ch is not None:
        cp = ord(ch)
        cat = unicodedata.category(ch)
        nm = unicodedata.name(ch, "")
        dec = unicodedata.decomposition(ch)
        canon = dec and not dec.startswith("<")
        if cat in ("Zs", "Zl", "Zp"):
            return "punct", "Spaces"
        if 0x41 <= cp <= 0x5A:
            return "cap", ""
        if 0x61 <= cp <= 0x7A:
            return "low", ""
        if cat == "Nd":
            return "fig", "Lining"
        if cat in ("No", "Nl"):
            if "SUPERSCRIPT" in nm:
                return "fig", "Superiors"
            if "SUBSCRIPT" in nm:
                return "fig", "Inferiors"
            if "FRACTION" in nm:
                return "fig", "Fractions"
            return "fig", "Other figures"
        if cp in (0xAA, 0xBA):
            return "fig", "Ordinals"
        if cat.startswith("P"):
            return "punct", ""
        if 0x2190 <= cp <= 0x21FF or 0x2300 <= cp <= 0x23FF or 0x25A0 <= cp <= 0x27BF or 0x2B00 <= cp <= 0x2BFF:
            return "sym", "Arrows, keys and shapes"
        if cat in ("Sc", "Sm"):
            return "math", "Currency" if cat == "Sc" else "Maths"
        if cat == "Mn":
            return "mark", "Combining"
        if cat in ("Sk", "Lm"):
            return "mark", "Spacing accents and modifier letters"
        if cat in ("Lu", "Lt") and canon:
            return "acap", ""
        if cat == "Ll" and canon:
            return "alow", ""
        if cat.startswith("L"):
            return "other", "Capitals" if cat in ("Lu", "Lt") else ("Lowercase" if cat == "Ll" else "Other")
        return "sym", "Symbols"
    # unencoded: by the feature that reaches it
    styl = [x for x in f if x.startswith("ss") or x == "zero"]
    if styl:
        return "alt", " + ".join(f)
    if l:
        return "alt", "locl (lang=" + l + ")" + (" + " + " + ".join(f) if f else "")
    if f == ["tnum"]:
        return "fig", "Tabular (tnum)"
    if any(x in f for x in ("sups", "subs", "sinf", "ordn", "frac")):
        return "fig", "Other figures"
    if adv0 == 0:
        return "mark", ("Capital forms (after a capital" + (", case" if "case" in f else "") + ")") if g.endswith(".case") \
            else "Stacked and contextual"
    if "case" in f:
        return "alt", "case"
    if f in ([], ["liga"], ["dlig"]) and len(t) >= 2:
        return "lig", "dlig (discretionary)" if "dlig" in f else "liga (on by default)"
    return "alt", " + ".join(f) or "contextual"


# ---------- fonts ----------
def blank_font_b64():
    """A tiny font whose one empty glyph stands for every code point (a format 13 cmap, written as raw bytes), so
    nothing falls back to a system font: a character a version lacks shows as nothing."""
    import struct
    from fontTools.ttLib.tables.DefaultTable import DefaultTable
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder([".notdef", "blank"])
    fb.setupGlyf({".notdef": TTGlyphPen(None).glyph(), "blank": TTGlyphPen(None).glyph()})
    fb.setupHorizontalMetrics({".notdef": (0, 0), "blank": (0, 0)})
    fb.setupHorizontalHeader(ascent=800, descent=-200)
    fb.setupCharacterMap({0x41: "blank"})
    fb.setupNameTable({"familyName": "Area Blank", "styleName": "Regular"})
    fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200)
    fb.setupPost()
    fb.setupMaxp()
    groups = [(0x0020, 0xD7FF), (0xE000, 0xFFFD), (0x10000, 0x10FFFF)]
    sub = struct.pack(">HHLLL", 13, 0, 16 + 12 * len(groups), 0, len(groups))
    for a, b in groups:
        sub += struct.pack(">LLL", a, b, 1)
    raw = DefaultTable("cmap")
    raw.data = struct.pack(">HHHHL", 0, 1, 3, 10, 12) + sub
    fb.font["cmap"] = raw
    out = io.BytesIO()
    fb.font.save(out)
    return base64.b64encode(out.getvalue()).decode()


def woff2_b64(path):
    f = TTFont(path)
    f.flavor = "woff2"
    out = io.BytesIO()
    f.save(out)
    return base64.b64encode(out.getvalue()).decode()


# ---------- what moved in each pass ----------
def _pts(gs, g):
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    pen = DecomposingRecordingPen(gs)
    gs[g].draw(pen)
    pts = []
    for op, args in pen.value:
        for a in args:
            if a is not None:
                pts.append((round(a[0]), round(a[1])))
    return round(gs[g].width), pts


def moved(fa, fb, weights=(300, 800), tol=2.0):
    """{glyph: largest move in units} between two snapshot folders' variable fonts at the weights, read as the outline's
    distance (p082_fonts.deviation: the furthest point of either outline from the other, so a re-pointed but
    identical curve reads 0) and the advance change; only glyphs that moved by more than tol. And {weight: count}."""
    from p082_fonts import Snap, deviation
    A, B = Snap(fa, "a", "a"), Snap(fb, "b", "b")
    out, per = {}, {}
    for w in weights:
        n = 0
        for g in A.font.getGlyphOrder():
            if g not in B.order:
                continue
            pa, pb = A.points(g, w), B.points(g, w)
            if pa == pb:
                continue
            d = max(abs(pa[0] - pb[0]), deviation(pa, pb) if pa[1] != pb[1] else 0.0)
            if d > tol:
                n += 1
                out[g] = max(out.get(g, 0), d)
        per[w] = n
    return out, per


def kern_changes(Sa, Sb, weights=(300, 800), limit=200):
    """Pairs whose kerning changed between two fonts (HarfBuzz, kerning only), largest first."""
    chars = [chr(c) for c in range(0x21, 0x7F)] + list("«»‹›“”‘’—–…¿¡ÀÉÎÕÜçéñßøæœ")
    chars = [c for c in chars if ord(c) in Sa.cmap]
    res = {}
    for w in weights:
        for A, B in ((Sa, "a"), (Sb, "b")):
            A.font.set_variations({"wght": w})
        for x in chars:
            for y in chars:
                ka = Sa.shape(x + y, ("kern",), None, w)
                kb = Sb.shape(x + y, ("kern",), None, w)
                sa, sb = Sa.shape(x, (), None, w), Sb.shape(x, (), None, w)
                if len(ka) != 2 or len(kb) != 2 or len(sa) != 1 or len(sb) != 1:
                    continue
                va, vb = ka[0][1] - sa[0][1], kb[0][1] - sb[0][1]
                if va != vb:
                    k = x + y
                    r = res.setdefault(k, {"p": k, "d": 0})
                    r[str(w)] = [va, vb]
                    r["d"] = max(r["d"], abs(va - vb))
    for S in (Sa, Sb):
        S.font.set_variations({})
    return sorted(res.values(), key=lambda r: (-r["d"], r["p"]))[:limit], len(res), len(chars) ** 2


PASS_TEXT = {
    "W3": ("Marks",
           "The accents now thicken and thin by one rule across the weights and sit centred on their letters at every "
           "weight; the apostrophe caron follows the comma, the capital breve keeps its cup, and the dot below keeps "
           "its white."),
    "W4": ("Small figures and signs",
           "Small figures and ordinals grow on one rule; daggers and guillemets follow the signs' rule, brackets and "
           "braces the fences' rule; the glottal stops grow with the letters, and the middle tilde of the barred l "
           "follows the marks."),
    "W56": ("Light thins and figures",
            "In the Light, serif tips, bars, arms and thin strokes now follow the hairline rule; the 7's diagonal and the "
            "8's spine keep their share of the stem; the Light 7 and 2 are no wider than the Regular's; the slashed zero "
            "is built on each weight's own zero."),
    "W78": ("Advances, A's bar, dots below, kerning",
            "Widths never shrink as the weight goes up (the N, and the dotted b and d and the h with cedilla now match "
            "their base letters); the A's bar keeps its top so the Bold counter stays open; the dots below keep a white "
            "between them; a kerning pair that turned by less than 8 units goes back to the Regular's value."),
}
ADV_WORDS = ["NINE NANA ANNA", "Nn NAN ŃŇÑ", "ḃb ḋd ḃḋ", "Ḩ H ḩ h", "№ 1"]


def pick(movedmap, R, ch_of, n=24):
    """About n representative glyphs, largest move first, one per base letter where possible."""
    order = sorted(movedmap, key=lambda g: (-movedmap[g], g))
    seen, out = set(), []
    for g in order:
        if g not in R:
            continue
        ch = ch_of.get(g)
        base = g.split(".")[0]
        if ch:
            d = unicodedata.normalize("NFD", ch)[0]
            base = d
        if base in seen:
            continue
        seen.add(base)
        out.append(g)
        if len(out) >= n:
            break
    return out


# ---------- the whole build ----------
def fpath(folder):
    """A snapshot folder's variable font, or a font file given directly (a static trial)."""
    return folder if folder.lower().endswith((".ttf", ".otf")) else os.path.join(folder, "AreaSerif[wght].ttf")


def trial_table(report):
    """The trials' stroke table from the worker's report (the block that starts with "  step"): {column: {row: value}}."""
    rows, cols = {}, None
    for line in open(report, encoding="utf-8"):
        if line.startswith("  step "):
            cols = [c.split(" (")[0] for c in __import__("re").split(r"\s{2,}", line.strip())[1:]]
            continue
        if cols is not None:
            if not line.startswith("  ") or not line.strip():
                break
            parts = __import__("re").split(r"\s{2,}", line.strip())
            if len(parts) >= 2:
                rows[parts[0]] = dict(zip(cols, parts[1:]))
    if not rows:
        raise SystemExit(f"no stroke table in {report}")
    return {c: {r: v[c] for r, v in rows.items() if c in v} for c in cols}


def build(versions, passes, now_label, log=print, trial_report=None):
    """versions: [(key, label, folder or font file, family, embed: bool, note)], the first is the font the cells are
    read from; a static font (no fvar) is a Regular-only trial. passes: [(key, from folder, to folder)].
    Returns (css, data dict, report dict)."""
    S0 = Shaper(fpath(versions[0][2]))
    R = reach(S0)
    rev = {}
    cps = {}
    for cp, g in sorted(S0.cmap.items()):
        rev.setdefault(g, chr(cp))
        cps.setdefault(g, []).append(cp)
    total = len(S0.order)
    adv400 = {g: S0.tt["hmtx"][g][0] for g in S0.order}
    cells, notshown = [], []
    for g in S0.order:
        if g not in R:
            notshown.append([g, "no text and feature reaches it in a browser (a part used inside other glyphs)"
                             if g != ".notdef" else "the font's fallback box, never set by text"])
            continue
        ch = rev.get(g)
        if ch and unicodedata.category(ch) in ("Zl", "Zp"):
            notshown.append([g, "a line or paragraph separator: the browser breaks the line instead of drawing it"])
            continue
        sec, sub = section_of(g, R[g], rev, adv400[g])
        un = unicodedata.name(ch, "") if ch else ""
        cells.append({"g": g, "t": R[g]["t"], "f": R[g]["f"], "l": R[g]["l"], "s": sec, "b": sub,
                      "u": " ".join(f"U+{c:04X}" for c in cps.get(g, [])), "n": un.lower()})
    log(f"tester: {total} glyphs; {len(cells)} cells, {len(notshown)} not shown"
        + (": " + " ".join(n for n, _ in notshown) if notshown else ""))
    # order: sections, then subheadings in a fixed order, then glyph order within
    sec_i = {k: i for i, (k, _) in enumerate(SECTIONS)}
    gi = {g: i for i, g in enumerate(S0.order)}

    def sub_key(c):
        if c["s"] == "fig":
            return FIG_SUBS.index(c["b"]) if c["b"] in FIG_SUBS else 99
        return 0 if c["b"] == "" else (1 if not c["b"].startswith(("Spac", "Capital", "Stack")) else 2)
    cells.sort(key=lambda c: (sec_i[c["s"]], sub_key(c), c["b"], (int(c["u"][2:7], 16) if c["u"] else 10 ** 7), gi[c["g"]]))

    # per version: missing glyphs (not in the font, or the cell's text does not reach it), advances at ADV_W
    vdata = []
    adv0 = None
    for key, label, folder, fam, embed, note in versions:
        path = fpath(folder)
        S = S0 if folder == versions[0][2] else Shaper(path)
        trial = "fvar" not in S.tt
        if trial:
            class ax:                                   # a static Regular: the axis is the one weight, 400
                minValue = maxValue = 400.0
        else:
            ax = next(a for a in S.tt["fvar"].axes if a.axisTag == "wght")
        miss = [i for i, c in enumerate(cells) if c["g"] not in S.tt.getGlyphOrder()
                or not S.gives(c["g"], c["t"], c["f"], c["l"])]
        adv = {}
        for w in ([400] if trial else ADV_W):
            if not (ax.minValue <= w <= ax.maxValue):
                continue
            gs = S.tt.getGlyphSet() if trial else S.tt.getGlyphSet(location={"wght": w})
            for c in cells:
                if c["g"] in gs:
                    adv.setdefault(c["g"], []).append(round(gs[c["g"]].width))
        if adv0 is None:
            adv0 = adv
            advd = adv
        else:
            advd = adv if trial else {g: v for g, v in adv.items() if adv0.get(g) != v}
        ver = S.tt["name"].getDebugName(5)
        vdata.append({"k": key, "label": label, "fam": fam, "axis": [ax.minValue, ax.maxValue], "miss": miss,
                      "adv": advd, "name": ver, "note": note, "folder": folder, "trial": trial,
                      "fname": S.tt["name"].getDebugName(1)})
        log(f"tester version {label}: {fam}, name table '{ver}', axis {ax.minValue:g}-{ax.maxValue:g}, "
            f"{len(miss)} cells missing, {len(advd)} advance rows")

    # passes
    pdata = []
    ch_of = rev
    for key, fa, fb in passes:
        mv, per = moved(fa, fb)
        reg, _ = moved(fa, fb, weights=(400,))
        title, text = PASS_TEXT.get(key, (key, ""))
        top = pick(mv, R, ch_of)
        rest = sorted((g for g in mv if g in R and g not in top), key=lambda g: gi[g])
        unreached = sorted(g for g in mv if g not in R)
        item = {"k": key, "title": title, "text": text, "n": len(mv), "per": per, "reg": len(reg),
                "top": top, "rest": rest, "unreached": unreached}
        if key == "W78":
            SA, SB = Shaper(os.path.join(fa, "AreaSerif[wght].ttf")), Shaper(os.path.join(fb, "AreaSerif[wght].ttf"))
            kc, nk, ntested = kern_changes(SA, SB)
            item["kern"], item["nkern"], item["ntested"] = kc, nk, ntested
            item["words"] = ADV_WORDS
            log(f"pass {key}: kerning changed on {nk} of {ntested} pairs tested ({len(kc)} kept)")
        pdata.append(item)
        log(f"pass {key} ({os.path.relpath(fa)} > {os.path.relpath(fb)}): {len(mv)} glyphs moved "
            f"(300: {per[300]}, 800: {per[800]}; 400: {len(reg)}); {len(top)} shown first, {len(rest)} more, "
            f"{len(unreached)} not reachable")

    rec = {g: R[g] for p in pdata for g in p["top"] + p["rest"]}
    data = {"now": now_label, "cells": [[c["g"], c["t"], " ".join(c["f"]), c["l"] or "", c["s"], c["b"], c["u"], c["n"]]
                                        for c in cells],
            "sections": SECTIONS, "advW": ADV_W, "versions": [{k: v for k, v in d.items() if k != "folder"} for d in vdata],
            "notshown": notshown, "total": total, "passes": pdata,
            "rec": {g: [r["t"], " ".join(r["f"]), r["l"] or ""] for g, r in rec.items()}}
    if trial_report:
        data["table"] = trial_table(trial_report)
        log(f"tester: trial stroke table from {os.path.relpath(trial_report)}: columns {', '.join(data['table'])}")
    css = []
    for key, label, folder, fam, embed, note in versions:
        vd = next(v for v in vdata if v["k"] == key)
        if embed and vd["trial"]:                       # the trials are embedded as they are (TTF, nothing subset)
            b64 = base64.b64encode(open(fpath(folder), "rb").read()).decode()
            css.append(f'@font-face{{font-family:"{fam}";src:url(data:font/ttf;base64,{b64}) format("truetype");'
                       f'font-weight:400;font-display:block}}')
            log(f"tester font {fam} (trial, TTF): {len(b64) // 1024} KB")
            continue
        if embed:
            b64 = woff2_b64(fpath(folder))
            ax = vd["axis"]
            css.append(f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{b64}) format("woff2");'
                       f'font-weight:{ax[0]:g} {ax[1]:g};font-display:block}}')
            log(f"tester font {fam}: {len(b64) // 1024} KB")
    blank = blank_font_b64()
    css.append(f'@font-face{{font-family:"Area Blank";src:url(data:font/ttf;base64,{blank}) format("truetype");'
               f'font-display:block}}')
    report = {"total": total, "cells": len(cells), "notshown": len(notshown)}
    return "\n".join(css), data, report


def fragment(here, css, data):
    ui = open(os.path.join(here, "p089_tester.html"), encoding="utf-8").read()
    if not data["passes"]:                    # no passes: the tester's own "What changed" is left out (0.90 has its own)
        import re
        ui = re.sub(r'<section id="changed-089".*?</section>\n?', "", ui, count=1, flags=re.S)
        ui = ui.replace(' <a href="#changed-089">What changed in __NOW__</a> follows the glyphs.', "")
    blob = json.dumps(data, separators=(",", ":"), ensure_ascii=True).replace("</", "<\\/")
    return ui.replace("/*__TFONTS__*/", css).replace("__TDATA__", blob).replace("__NOW__", data["now"])
