// Is every character intentional (syntax): how the sources are written, compared across the whole set.
// The set's majority style is the convention; a minority is info unless it can change a result.
// Rules (data.rule):
//   root-attrs     the <svg> attributes: the set's attributes present in ≥ 95% of files, in the majority order
//                  (info when the order differs), with the majority value where one value covers ≥ 95% (warn
//                  when it differs; data-keyline must be a known keyline); optional flags in their usual place (info)
//   element-attrs  stroked and filled elements: attribute order (info) and values (stroke currentColor, the set's
//                  stroke-width, round caps and joins, fill none; filled: fill currentColor, stroke none): warn for
//                  an outline element, info for a filled-only one (a gap with butt ends is drawn that way on purpose)
//   numbers        exponent, "-0", a "+" sign, leading zeros (01), trailing zeros (1.50, 2.0): warn; a missing
//                  leading zero (.5) against the set: info; more than 3 decimals off the 1/32 grid: info
//   commands       relative commands: warn; H/V written as L (or the reverse, whichever is the set's minority):
//                  info; implicit repeated commands and separator styles in the minority: info
//   closure        a subpath that returns to its start without Z: warn (two free ends: the filled variant
//                  retracts them, and the join is two caps); Z after an explicit line back to the start: info
//   winding        filled shapes (fill paint, solid or fill role) with an inner subpath winding the same way as
//                  the one around it under nonzero: warn (the inner one fills instead of cutting a hole);
//                  the set's distribution of directions goes to the summary
// Start points of closed subpaths are reported as a distribution only (mid-edge starts are points' redundant-node).
import { finding, gridOf, KEYLINES, round } from "../core.mjs";
import { dist, elLabel, fmt, inside, live, polygonOf, pt, ruleTable, signedArea, sourceText, table, tokenize, turnBetween, writtenAttrs } from "./_points-lib.mjs";

const ID = "syntax";
const majority = values => { const m = new Map(); for (const v of values) m.set(v, (m.get(v) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
const NUMERIC_ATTRS = ["cx", "cy", "r", "x", "y", "width", "height", "rx", "ry", "stroke-width"];
const on32 = v => Math.abs(v * 32 - Math.round(v * 32)) < 1e-9;

function numberIssues(text) {
  const out = [];
  if (/[eE]/.test(text)) out.push(["exponent", "warn"]);
  if (/^-0*\.?0*$/.test(text)) out.push(["negative-zero", "warn"]);
  if (text.startsWith("+")) out.push(["plus-sign", "warn"]);
  if (/^[+-]?0\d/.test(text)) out.push(["leading-zeros", "warn"]);
  if (/\.\d*0$/.test(text) || /\.$/.test(text)) out.push(["trailing-zeros", "warn"]);
  if (/^[+-]?\./.test(text)) out.push(["no-leading-zero", "info"]);
  const dec = (text.split(".")[1] ?? "").replace(/[eE].*/, "").length;
  if (dec > 3 && !on32(Number(text))) out.push(["precision", "info"]);
  return out;
}
const clean = text => { const v = Number(text); return String(Object.is(v, -0) ? 0 : v); };

export default {
  id: ID,
  title: "Syntax: attributes, number formatting, commands, closure, winding",
  scope: "set",
  describe: "How every source is written, against the set's own majority: root and element attributes (order and values), number formatting, relative and implicit commands, H/V vs L, closure without Z, and fill winding where it changes the fill (an inner subpath that fills instead of cutting a hole).",
  run(icons) {
    const out = [], stats = { starts: {}, winding: { cw: 0, ccw: 0 }, axisL: 0, hv: 0, implicit: 0, explicitRepeat: 0, sep: { afterCmd: { none: 0, space: 0 }, between: { space: 0, comma: 0, none: 0 } }, leadingZero: { with: 0, without: 0 } };
    const parsed = icons.map(icon => ({ icon, w: writtenAttrs(sourceText(icon)) }));

    // ---- root attributes
    const n = icons.length, rootNames = majority(parsed.flatMap(p => [...new Set(p.w.root.map(a => a.name))]));
    const core = rootNames.filter(([, c]) => c >= 0.95 * n).map(([k]) => k);
    const orderOf = p => p.w.root.map(a => a.name).filter(k => core.includes(k)).join(" ");
    const [[coreOrder]] = majority(parsed.map(orderOf));
    const fixed = {};
    for (const k of core) { const [[v, c]] = majority(parsed.map(p => p.w.root.find(a => a.name === k)?.value).filter(v => v !== undefined)); if (c >= 0.95 * n) fixed[k] = v; }
    // where optional flags sit: the core attribute written just before each
    const before = new Map();
    for (const p of parsed) p.w.root.forEach((a, i) => { if (core.includes(a.name)) return; const prev = p.w.root.slice(0, i).reverse().find(b => core.includes(b.name))?.name ?? "(first)"; (before.get(a.name) ?? before.set(a.name, []).get(a.name)).push(prev); });
    const usualBefore = Object.fromEntries([...before].map(([k, v]) => [k, majority(v)[0][0]]));
    this._root = { core: coreOrder, fixed, usualBefore };
    for (const { icon, w } of parsed) {
      const order = orderOf({ w });
      if (order !== coreOrder) out.push(finding({ icon, check: ID, severity: "info", message: `root attributes in the order "${order}" (the set: "${coreOrder}")`, value: order, expected: coreOrder, fix: `reorder the <svg> attributes to ${coreOrder}`, data: { rule: "root-attrs", kind: "order" } }));
      for (const k of core) if (!w.root.some(a => a.name === k)) out.push(finding({ icon, check: ID, severity: "warn", message: `root has no ${k} (every other source does)`, fix: `add ${k}${fixed[k] ? `="${fixed[k]}"` : ""}`, data: { rule: "root-attrs", kind: "missing" } }));
      for (const [k, v] of Object.entries(fixed)) { const a = w.root.find(b => b.name === k); if (a && a.value !== v && !(["viewBox", "width", "height"].includes(k) && icon.kind.startsWith("cut"))) out.push(finding({ icon, check: ID, severity: "warn", message: `root ${k}="${a.value}" (the set: "${v}")`, value: a.value, expected: v, fix: `${k}="${v}"`, data: { rule: "root-attrs", kind: "value" } })); }
      const kl = w.root.find(a => a.name === "data-keyline");
      if (kl && !(kl.value in KEYLINES)) out.push(finding({ icon, check: ID, severity: "warn", message: `data-keyline="${kl.value}" is not a keyline (${Object.keys(KEYLINES).join(", ")})`, fix: "use one of the keylines", data: { rule: "root-attrs", kind: "keyline" } }));
      w.root.forEach((a, i) => {
        if (core.includes(a.name)) return;
        const prev = w.root.slice(0, i).reverse().find(b => core.includes(b.name))?.name ?? "(first)";
        if (prev !== usualBefore[a.name]) out.push(finding({ icon, check: ID, severity: "info", message: `root ${a.name} written after ${prev} (usually after ${usualBefore[a.name]})`, fix: `move ${a.name} to just after ${usualBefore[a.name]}`, data: { rule: "root-attrs", kind: "flag-place" } }));
      });
    }

    // ---- element attributes
    const kindOf = a => (a.some(x => x.name === "stroke" && x.value !== "none") ? "stroked" : "filled");
    // order = the non-data attributes in written order; data-* attributes are judged only on coming first
    const sig = attrs => attrs.filter(a => !a.name.startsWith("data-")).map(a => a.name).join(" ");
    const dataFirst = attrs => { const k = attrs.findIndex(a => !a.name.startsWith("data-")); return attrs.slice(k < 0 ? attrs.length : k).every(a => !a.name.startsWith("data-")); };
    const els = parsed.flatMap(({ icon, w }) => w.elements.map((e, i) => ({ icon, e, i, kind: kindOf(e.attrs), model: icon.elements[i] })));
    const sigMajor = {};
    for (const key of new Set(els.map(x => `${x.e.tag}|${x.kind}`))) sigMajor[key] = majority(els.filter(x => `${x.e.tag}|${x.kind}` === key).map(x => sig(x.e.attrs)))[0][0];
    const [[strokeWidth]] = majority(els.filter(x => x.kind === "stroked" && x.icon.kind === "source").map(x => x.e.attrs.find(a => a.name === "stroke-width")?.value));
    const wantStroked = { stroke: "currentColor", "stroke-width": strokeWidth, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" };
    const wantFilled = { fill: "currentColor" };
    this._elements = { sigMajor, strokeWidth };
    const elFindings = new Map();   // one finding per icon per kind, listing the elements
    const note = (icon, key, severity, el, text, fix) => { const k = `${icon.name}|${key}|${severity}`; const e = elFindings.get(k) ?? { icon, key, severity, items: [], fix }; e.items.push(`element ${el}: ${text}`); elFindings.set(k, e); };
    for (const { icon, e, i, kind, model } of els) {
      const s = sig(e.attrs), want = sigMajor[`${e.tag}|${kind}`];
      if (s !== want) note(icon, "order", "info", i, `"${s}"`, `write ${e.tag} attributes as "${want}" (data-* first)`);
      if (!dataFirst(e.attrs)) note(icon, "order", "info", i, `data-* attributes after ${e.attrs.find(a => !a.name.startsWith("data-")).name}`, `write data-* attributes first, then "${want}"`);
      const wantV = kind === "stroked" ? wantStroked : wantFilled;
      for (const [k, v] of Object.entries(wantV)) {
        if (icon.kind !== "source" && k === "stroke-width") continue;
        const a = e.attrs.find(b => b.name === k);
        if ((a?.value ?? null) !== v) note(icon, "value", model?.filledOnly ? "info" : "warn", i, `${k}=${a ? `"${a.value}"` : "missing"} (the set: "${v}")${model?.filledOnly ? ` on a filled-only ${model.role}` : ""}`, `set ${k}="${v}" unless the difference is the point`);
      }
    }
    for (const e of elFindings.values()) out.push(finding({ icon: e.icon, check: ID, severity: e.severity, message: `element attribute ${e.key}: ${e.items.join("; ")}`, fix: e.fix, data: { rule: "element-attrs", kind: e.key, count: e.items.length } }));

    // ---- numbers and commands
    const perIcon = [];
    for (const { icon, w } of parsed) {
      const issues = new Map(), add = (kind, sev, text) => { const x = issues.get(kind) ?? { sev, examples: [] }; if (x.examples.length < 4 && !x.examples.includes(text)) x.examples.push(text); x.count = (x.count ?? 0) + 1; issues.set(kind, x); };
      const cmdStyle = { rel: [], axisL: [], hv: 0, implicit: [], sepAfter: { none: 0, space: 0 }, sepBetween: { space: 0, comma: 0, none: 0 } };
      w.elements.forEach((e, ei) => {
        for (const a of e.attrs) if (NUMERIC_ATTRS.includes(a.name)) for (const [k, sev] of numberIssues(a.value)) add(k, sev, `${a.name}="${a.value}"`);
        for (const a of e.attrs) if (NUMERIC_ATTRS.includes(a.name)) stats.leadingZero[/^[+-]?\./.test(a.value) ? "without" : "with"] += /\./.test(a.value) && Math.abs(Number(a.value)) < 1 ? 1 : 0;
        const d = e.attrs.find(a => a.name === "d")?.value;
        if (!d) return;
        const { toks, seps } = tokenize(d);
        for (const k of ["none", "space"]) cmdStyle.sepAfter[k] += seps.afterCmd[k];
        for (const k of ["space", "comma", "none"]) cmdStyle.sepBetween[k] += seps.between[k];
        for (const t of toks) {
          if (t.cmd && /[a-z]/.test(t.cmd)) cmdStyle.rel.push(`${t.cmd} in element ${ei}`);
          if (t.text === undefined) continue;
          for (const [k, sev] of numberIssues(t.text)) add(k, sev, `${t.text} in element ${ei}`);
          if (/\./.test(t.text) && Math.abs(Number(t.text)) < 1) stats.leadingZero[/^[+-]?\./.test(t.text) ? "without" : "with"]++;
          if (t.implicit) cmdStyle.implicit.push(`${t.cmd} repeated in element ${ei}`);
        }
        const model = icon.elements[ei];
        model?.subpaths.forEach((sp, si) => sp.segments.forEach((s, k) => {
          if (s.cmd === "L" && live(s) && (s.p0[0] === s.p1[0] || s.p0[1] === s.p1[1])) cmdStyle.axisL.push({ ei, si, k, s });
          if (s.cmd === "H" || s.cmd === "V") cmdStyle.hv++;
        }));
      });
      for (const [kind, x] of issues) out.push(finding({ icon, check: ID, severity: x.sev, message: `number ${kind}: ${x.examples.join(", ")}${x.count > x.examples.length ? ` (+${x.count - x.examples.length})` : ""}`,
        value: x.count, fix: kind === "precision" ? "round to 3 decimals unless the value is solved (check the construction first)" : kind === "no-leading-zero" ? "write 0.5, not .5" : `write ${x.examples.map(e => { const t = e.match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/)[0]; return `${t} as ${clean(t)}`; }).join(", ")}`,
        data: { rule: "numbers", kind } }));
      if (cmdStyle.rel.length) out.push(finding({ icon, check: ID, severity: "warn", message: `relative commands: ${cmdStyle.rel.slice(0, 4).join(", ")}`, value: cmdStyle.rel.length, fix: "write absolute commands (the set's rule)", data: { rule: "commands", kind: "relative" } }));
      stats.axisL += cmdStyle.axisL.length; stats.hv += cmdStyle.hv; stats.implicit += cmdStyle.implicit.length;
      for (const k of ["none", "space"]) stats.sep.afterCmd[k] += cmdStyle.sepAfter[k];
      for (const k of ["space", "comma", "none"]) stats.sep.between[k] += cmdStyle.sepBetween[k];
      perIcon.push({ icon, cmdStyle });

      // ---- closure and winding (from the model)
      for (const el of icon.elements) el.subpaths.forEach((sp, si) => {
        // In a line glyph the filled variant retracts free ends (generate.mjs retractFreeEnds skips only paths with Z,
        // and does not count a subpath's own start as something its end touches): the loop opens by 2 × 0.167.
        const retracted = icon.lineGlyph && el.inOutline && el.paint === "stroke" && !/[Zz]/.test(el.d ?? "");
        if (!sp.closed && sp.segments.length > 1 && dist(sp.start, sp.end) < 1e-6)
          out.push(finding({ icon, check: ID, severity: retracted ? "warn" : "info", message: `${elLabel(el)}: subpath ${si} returns to its start ${pt(sp.start)} without Z${retracted ? " (a line glyph: the filled variant retracts both ends and opens the loop)" : ""}`, where: { element: el.index, subpath: si, segment: sp.segments.length - 1, point: sp.start },
            fix: `end subpath ${si} with Z${sp.segments.at(-1).type === "L" ? ` (and drop the last line ${pt(sp.segments.at(-1).p0)}→${pt(sp.start)}: Z draws it)` : ""}`, data: { rule: "closure", kind: "no-z" } }));
        const last = sp.segments.at(-1);
        if (sp.closed && last && last.cmd !== "Z" && last.type === "L" && ["L", "H", "V"].includes(last.cmd) && dist(last.p1, sp.start) < 1e-9 && sp.segments.length > 2)
          out.push(finding({ icon, check: ID, severity: "info", message: `${elLabel(el)}: subpath ${si} draws its last line back to the start ${pt(sp.start)} and then Z`, where: { element: el.index, subpath: si, segment: sp.segments.length - 1, point: sp.start },
            fix: `drop the ${last.cmd} before Z: Z draws that line`, data: { rule: "closure", kind: "line-then-z" } }));
        // start-point convention (summary only)
        if (sp.closed && sp.segments.length > 2 && !["circle", "rect"].includes(sp.segments[0].cmd)) {
          const liveSegs = sp.segments.filter(live), a = liveSegs.at(-1), b = liveSegs[0];
          if (a && b) {
            const t = Math.abs(turnBetween(a, b)), cls = t > 25 ? "corner" : t < 0.5 ? (a.type === "L" && b.type === "L" ? "mid-straight" : "tangent") : "kink";
            stats.starts[cls] = (stats.starts[cls] ?? 0) + 1;
          }
        }
      });
      for (const el of icon.elements) {
        const filled = el.paint === "fill" || el.paint === "both" || el.solid;
        if (!filled) continue;
        const shapes = el.subpaths.filter(sp => sp.segments.length > 1).map((sp, k) => ({ sp, si: el.subpaths.indexOf(sp), area: signedArea(sp), poly: polygonOf(sp) }));
        for (const s of shapes) if (Math.abs(s.area) > 1e-6) stats.winding[s.area > 0 ? "cw" : "ccw"]++;
        if (el.fillRule === "evenodd" || shapes.length < 2) continue;
        for (const inner of shapes) for (const outer of shapes) {
          if (inner === outer || Math.abs(inner.area) >= Math.abs(outer.area)) continue;
          if (!inner.poly.every(p => inside(p, outer.poly))) continue;
          if (Math.sign(inner.area) === Math.sign(outer.area))
            out.push(finding({ icon, check: ID, severity: "warn", message: `${elLabel(el)}: subpath ${inner.si} lies inside subpath ${outer.si} and winds the same way (${inner.area > 0 ? "clockwise" : "anticlockwise"}): under nonzero it fills instead of cutting a hole`,
              where: { element: el.index, subpath: inner.si, segment: 0, point: inner.sp.start }, fix: `reverse subpath ${inner.si} if it is a hole, or drop it if it is not (it adds nothing inside ${outer.si})`, data: { rule: "winding", kind: "nested-same" } }));
        }
      }
    }
    // H/V vs L, implicit commands, separators: the minority is info
    const hvMajor = stats.hv >= stats.axisL ? "H/V" : "L";
    const sepAfterMajor = stats.sep.afterCmd.none >= stats.sep.afterCmd.space ? "none" : "space";
    const sepBetweenMajor = majority(Object.entries(stats.sep.between).flatMap(([k, v]) => Array(v).fill(k)))[0]?.[0] ?? "space";
    const lzMajor = stats.leadingZero.with >= stats.leadingZero.without ? "with" : "without";
    for (const { icon, cmdStyle } of perIcon) {
      if (hvMajor === "H/V" && cmdStyle.axisL.length) {
        const ex = cmdStyle.axisL[0], s = ex.s, hv = s.p0[1] === s.p1[1] ? `H${fmt(s.p1[0])}` : `V${fmt(s.p1[1])}`;
        out.push(finding({ icon, check: ID, severity: "info", message: `${cmdStyle.axisL.length} axis line${cmdStyle.axisL.length > 1 ? "s" : ""} written as L (the set mostly writes H/V: ${stats.hv} vs ${stats.axisL})`, value: cmdStyle.axisL.length,
          where: { element: ex.ei, subpath: ex.si, segment: ex.k, point: s.p0 }, fix: `e.g. element ${ex.ei} segment ${ex.k}: L${fmt(s.p1[0])} ${fmt(s.p1[1])} → ${hv}`, data: { rule: "commands", kind: "axis-as-L" } }));
      }
      if (hvMajor === "L" && cmdStyle.hv) out.push(finding({ icon, check: ID, severity: "info", message: `${cmdStyle.hv} H/V commands (the set mostly writes L)`, value: cmdStyle.hv, fix: "write axis lines as L", data: { rule: "commands", kind: "hv-minority" } }));
      if (cmdStyle.implicit.length) out.push(finding({ icon, check: ID, severity: "info", message: `implicit repeated commands: ${cmdStyle.implicit.slice(0, 3).join(", ")}`, value: cmdStyle.implicit.length, fix: "write the command letter before every segment", data: { rule: "commands", kind: "implicit" } }));
      const after = cmdStyle.sepAfter[sepAfterMajor === "none" ? "space" : "none"];
      if (after) out.push(finding({ icon, check: ID, severity: "info", message: `${after} command letter${after > 1 ? "s" : ""} ${sepAfterMajor === "none" ? "followed by a space" : "run into their numbers"} (the set: ${sepAfterMajor === "none" ? "M2 2" : "M 2 2"})`, value: after, fix: sepAfterMajor === "none" ? "drop the space after each command letter" : "add a space after each command letter", data: { rule: "commands", kind: "separator-after-command" } }));
      const odd = Object.entries(cmdStyle.sepBetween).filter(([k, v]) => k !== sepBetweenMajor && v);
      if (odd.length) out.push(finding({ icon, check: ID, severity: "info", message: `number separators ${odd.map(([k, v]) => `${k} × ${v}`).join(", ")} (the set: ${sepBetweenMajor})`, value: odd.reduce((a, [, v]) => a + v, 0), fix: `separate numbers with a ${sepBetweenMajor === "comma" ? "comma" : "space"}`, data: { rule: "commands", kind: "separator-between" } }));
    }
    // the numbers' leading-zero finding is info only when it is the minority
    if (lzMajor === "without") for (const f of out) if (f.data?.kind === "no-leading-zero") f.message += " (the set's majority omits it: kept as info)";
    this._stats = { ...stats, hvMajor, sepAfterMajor, sepBetweenMajor, lzMajor };
    return out;
  },
  summarize(findings) {
    const s = this._stats, lines = [ruleTable(findings)];
    if (!s) return lines.join("\n");
    lines.push("", `Root attributes (≥ 95% of sources, majority order): \`${this._root.core}\`; fixed values: ${Object.entries(this._root.fixed).map(([k, v]) => `${k}="${v}"`).join(", ")}.`);
    lines.push("", `Element attribute order: ${Object.entries(this._elements.sigMajor).map(([k, v]) => `${k.replace("|", " ")}: \`${v}\``).join("; ")}. Stroke width ${this._elements.strokeWidth}.`);
    lines.push("", table(["Convention", "counts", "majority"], [
      ["axis lines", `H/V ${s.hv}, L ${s.axisL}`, s.hvMajor],
      ["separator after a command letter", `none ${s.sep.afterCmd.none}, space ${s.sep.afterCmd.space}`, s.sepAfterMajor],
      ["separator between numbers", `space ${s.sep.between.space}, comma ${s.sep.between.comma}, none ${s.sep.between.none}`, s.sepBetweenMajor],
      ["leading zero (|v| < 1)", `with ${s.leadingZero.with}, without ${s.leadingZero.without}`, s.lzMajor],
      ["implicit repeated commands", String(s.implicit), "explicit"],
      ["closed-subpath start", Object.entries(s.starts).map(([k, v]) => `${k} ${v}`).join(", "), "corner"],
      ["filled subpath winding", `clockwise ${s.winding.cw}, anticlockwise ${s.winding.ccw}`, "—"],
    ]));
    return lines.join("\n");
  },
};
