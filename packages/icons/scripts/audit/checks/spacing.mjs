// spacing.parallel: even rhythm (research.md C.10, construction-system.md: bars at 3px spacing, standard gaps
// between parallel strokes; owner: even spacing outranks 1× crispness).
//   rows: straight single-segment strokes (and rect bars, by their centre line) grouped by direction (≤ 0.5°) and
//         by overlap of their projections (≥ 50% of the shorter); within a group, sorted by offset, the
//         centre-to-centre pitches. ≥ 3 rows with pitches differing by 0.05–0.75 warn, unless the pitches are a
//         steady progression (equal steps).
//   arcs: concentric circular arcs (signal, wi-fi: one centre within 0.05) by radius: the same rule on radial pitch.
//   set:  the pitch histogram of every row run (lists should share one pitch); a run of ≥ 3 rows at a pitch used by
//         ≤ 2 icons and 0.05–0.35 off a pitch used by ≥ 5 icons warns (a minority pitch).
//   marks: a + × ✓ inside a ring, or inside a rect frame below its header line, centred on the free interior:
//         offset 0.05–0.5 warns (✓ may sit 0.25 off on the lattice: centring rule).
import { finding, round, median } from "../core.mjs";
import { strokes, marks, rings, groupBy, fmt, pt, sub, dot, len, unit } from "./_parts-lib.mjs";

const ID = "spacing.parallel";
const RHYTHM = [0.05, 0.75], MINORITY = [0.05, 0.35], CENTRE = [0.05, 0.5], DOMINANT = 5, FEW = 2;
const memo = new WeakMap();

/** Rows of an icon: { p0, p1, dir (unit, x ≥ 0), off (signed offset along the normal), span [a, b] along dir, ei, si, kind }. */
function rowsOf(icon) {
  const rows = [];
  for (const s of strokes(icon)) {
    if (s.el.tag === "rect") {
      const [x, y, w, h] = ["x", "y", "width", "height"].map(k => Number(s.el.attrs[k] ?? 0));
      if (Math.max(w, h) < 2 * Math.min(w, h)) continue;   // a bar is at least twice as long as it is tall
      const horiz = w >= h, c = [x + w / 2, y + h / 2];
      rows.push(mk(horiz ? [x, c[1]] : [c[0], y], horiz ? [x + w, c[1]] : [c[0], y + h], s, "bar"));
      continue;
    }
    if (s.sp.closed || s.segs.length !== 1 || s.segs[0].type !== "L" || s.segs[0].length < 1) continue;
    rows.push(mk(s.segs[0].p0, s.segs[0].p1, s, "line"));
  }
  return rows;
  function mk(p0, p1, s, kind) {
    let d = unit(sub(p1, p0)); if (d[0] < -1e-9 || (Math.abs(d[0]) < 1e-9 && d[1] < 0)) { d = [-d[0], -d[1]]; [p0, p1] = [p1, p0]; }
    const n = [-d[1], d[0]], a = dot(p0, d), b = dot(p1, d);
    return { p0, p1, dir: d, angle: Math.atan2(d[1], d[0]) * 180 / Math.PI, off: dot(p0, n), span: [Math.min(a, b), Math.max(a, b)], ei: s.ei, si: s.si, kind, len: Math.abs(b - a) };
  }
}

/** Runs of parallel overlapping rows: [{ rows (sorted by offset, collinear rows merged), pitches, dir }]. */
export function runsOf(icon) {
  const rows = rowsOf(icon), out = [];
  for (const [, grp] of groupBy(rows, r => Math.round(((r.angle % 180) + 180) % 180 / 0.5))) {
    if (grp.length < 2) continue;
    const kinds = groupBy(grp, r => r.kind);
    for (const [, rs] of kinds) {
      // connected components of the overlap graph
      const seen = new Set();
      for (const r0 of rs) {
        if (seen.has(r0)) continue;
        const comp = [], stack = [r0]; seen.add(r0);
        while (stack.length) {
          const r = stack.pop(); comp.push(r);
          for (const q of rs) if (!seen.has(q)) {
            const ov = Math.min(r.span[1], q.span[1]) - Math.max(r.span[0], q.span[0]);
            if (ov >= 0.5 * Math.min(r.len, q.len) && Math.abs(r.off - q.off) > 0.01) { seen.add(q); stack.push(q); }
          }
        }
        if (comp.length < 2) continue;
        comp.sort((a, b) => a.off - b.off);
        const merged = [];
        for (const r of comp) { const last = merged.at(-1); if (last && Math.abs(last.off - r.off) < 0.01) last.members.push(r); else merged.push({ off: r.off, members: [r], rep: r }); }
        if (merged.length < 2) continue;
        out.push({ kind: comp[0].kind, angle: comp[0].angle, rows: merged, pitches: merged.slice(1).map((r, k) => r.off - merged[k].off) });
      }
    }
  }
  return out;
}

/** Concentric arc groups: [{ centre, radii (sorted, distinct), pitches, arcs }]. */
function concentricOf(icon) {
  const arcs = [];
  for (const s of strokes(icon)) for (const g of s.segs) if (g.type === "A" && g.circular && Math.abs(g.delta) >= 45) arcs.push({ g, s });
  const groups = [];
  for (const a of arcs) { const grp = groups.find(G => Math.hypot(G.centre[0] - a.g.centre[0], G.centre[1] - a.g.centre[1]) < 0.05); if (grp) grp.arcs.push(a); else groups.push({ centre: a.g.centre, arcs: [a] }); }
  return groups.map(G => {
    const radii = [...new Set(G.arcs.map(a => round(a.g.r, 3)))].sort((p, q) => p - q);
    return { ...G, radii, pitches: radii.slice(1).map((r, k) => r - radii[k]) };
  }).filter(G => G.radii.length >= 3);
}

/** Rows and columns of ≥ 3 equal solid dots on one line: [{ axis, dots, pitches }]. */
function dotRowsOf(icon) {
  const ds = icon.elements.map((el, ei) => ({ el, ei })).filter(({ el }) => el.dot && el.inOutline).map(({ el, ei }) => ({ c: [Number(el.attrs.cx), Number(el.attrs.cy)], r: Number(el.attrs.r), ei }));
  const out = [];
  for (const [k, along] of [[1, 0], [0, 1]]) for (const [, line] of groupBy(ds, d => `${round(d.r, 4)}|${round(d.c[k], 3)}`)) {
    if (line.length < 3) continue;
    line.sort((a, b) => a.c[along] - b.c[along]);
    out.push({ axis: along === 0 ? "row" : "column", dots: line, pitches: line.slice(1).map((d, j) => d.c[along] - line[j].c[along]) });
  }
  return out;
}

const progression = ps => { if (ps.length < 2) return false; const d = ps.slice(1).map((p, k) => p - ps[k]); return d.every(x => Math.abs(x - d[0]) < 0.02) && Math.abs(d[0]) > 0.02; };

function analyse(icons) {
  if (memo.has(icons)) return memo.get(icons);
  const runs = icons.flatMap(icon => runsOf(icon).map(r => ({ ...r, icon: icon.name })));
  const conc = icons.flatMap(icon => concentricOf(icon).map(g => ({ ...g, icon: icon.name })));
  const axisRun = r => Math.abs(r.angle % 90) < 0.5 || Math.abs(Math.abs(r.angle % 90) - 90) < 0.5;
  const lists = runs.filter(r => r.rows.length >= 3 && r.kind === "line" && axisRun(r));
  const pitchIcons = new Map();
  for (const r of lists) for (const p of r.pitches) { const k = round(p, 2); (pitchIcons.get(k) ?? pitchIcons.set(k, new Set()).get(k)).add(r.icon); }
  const hist = [...pitchIcons].map(([p, s]) => ({ pitch: p, icons: [...s], n: s.size })).sort((a, b) => b.n - a.n);
  const res = { runs, conc, lists, hist, dominant: hist.filter(h => h.n >= DOMINANT).map(h => h.pitch) };
  memo.set(icons, res);
  return res;
}

export default {
  id: ID,
  title: "Parallel rhythm and centred marks",
  scope: "set",
  describe: "Equal centre-to-centre pitch in runs of ≥ 3 parallel strokes or bars, and in concentric arcs (unequal by 0.05–0.75 "
    + "and not a steady progression warns), and in rows of ≥ 3 equal dots; set-wide axis row pitches (a pitch used by ≤ 2 icons, 0.05–0.35 off one used by ≥ 5, warns); "
    + "a + × ✓ in a ring or below a rect frame's header centred on its free interior (0.05–0.5 off warns).",
  run(icons) {
    const { runs, conc, dominant } = analyse(icons), out = [];
    for (const r of runs) {
      if (r.rows.length < 3) continue;
      const ps = r.pitches, R = Math.max(...ps) - Math.min(...ps);
      if (R < RHYTHM[0] || R > RHYTHM[1] || progression(ps)) continue;
      // equal inner pitches with equal, different end pitches: a frame's margins round a run of rows, not a rhythm
      const inner = ps.slice(1, -1);
      if (ps.length >= 3 && Math.abs(ps[0] - ps.at(-1)) < 0.01 && inner.every(p => Math.abs(p - inner[0]) < 0.01)) continue;
      const m = median(ps), worst = ps.reduce((b, p, k) => Math.abs(p - m) > Math.abs(ps[b] - m) ? k : b, 0), row = r.rows[worst + 1].rep;
      out.push(finding({ icon: r.icon, check: ID, severity: "warn",
        message: `${r.rows.length} parallel ${r.kind === "bar" ? "bars" : "strokes"} at ${fmt(r.angle, 1)}° have pitches ${ps.map(p => fmt(p)).join(", ")} (spread ${fmt(R)})`,
        value: ps.map(p => round(p, 3)), expected: round(m, 3), where: { element: row.ei, subpath: row.si, point: row.p0 },
        fix: `space the rows at one pitch (${fmt(m)}, the median): offsets ${r.rows.map((x, k) => fmt(r.rows[0].off + k * m)).join(", ")} from the first`,
        data: { pitches: ps, angle: r.angle } }));
    }
    for (const g of conc) {
      const ps = g.pitches, R = Math.max(...ps) - Math.min(...ps);
      if (R < RHYTHM[0] || R > RHYTHM[1] || progression(ps)) continue;
      const m = median(ps);
      out.push(finding({ icon: g.icon, check: ID, severity: "warn",
        message: `concentric arcs about ${pt(g.centre)}: radii ${g.radii.join(", ")} step ${ps.map(p => fmt(p)).join(", ")}`, value: ps.map(p => round(p, 3)), expected: round(m, 3),
        where: { element: g.arcs[0].s.ei, subpath: g.arcs[0].s.si, point: g.centre }, fix: `radii ${g.radii.map((_, k) => fmt(g.radii[0] + k * m)).join(", ")} (one step ${fmt(m)})` }));
    }
    for (const icon of icons) for (const g of dotRowsOf(icon)) {
      const ps = g.pitches, R = Math.max(...ps) - Math.min(...ps);
      if (R < RHYTHM[0] || R > RHYTHM[1] || progression(ps)) continue;
      const m = median(ps);
      out.push(finding({ icon, check: ID, severity: "warn",
        message: `a ${g.axis} of ${g.dots.length} dots has pitches ${ps.map(p => fmt(p)).join(", ")}`, value: ps.map(p => round(p, 3)), expected: round(m, 3),
        where: { element: g.dots[0].ei, point: g.dots[0].c }, fix: `space the dots ${fmt(m)} apart` }));
    }
    // minority pitches in list runs
    for (const r of analyse(icons).lists) {
      const ps = r.pitches; if (Math.max(...ps) - Math.min(...ps) > 0.01) continue;   // uneven runs are reported above
      const p = ps[0], d = dominant.map(q => ({ q, d: Math.abs(q - p) })).sort((a, b) => a.d - b.d)[0];
      if ((analyse(icons).hist.find(h => Math.abs(h.pitch - round(p, 2)) < 1e-9)?.n ?? 0) > FEW) continue;   // an established pitch of its own
      if (!d || d.d < MINORITY[0] || d.d > MINORITY[1]) continue;
      out.push(finding({ icon: r.icon, check: ID, severity: "warn",
        message: `${r.rows.length} rows at pitch ${fmt(p)}; the set's rows use ${fmt(d.q)} (${analyse(icons).hist.find(h => h.pitch === d.q).n} icons)`, value: round(p, 3), expected: d.q,
        where: { element: r.rows[0].rep.ei, subpath: r.rows[0].rep.si, point: r.rows[0].rep.p0 }, fix: `space the rows ${fmt(d.q)} apart` }));
    }
    // marks centred in rings and rect frames
    for (const icon of icons) {
      const M = marks(icon).filter(m => ["plus", "x", "check"].includes(m.kind));
      if (!M.length) continue;
      const frames = [];
      for (const r of rings(icon).filter(r => r.full)) frames.push({ kind: "ring", box: [r.centre[0] - r.r, r.centre[1] - r.r, r.centre[0] + r.r, r.centre[1] + r.r], ei: r.ei });
      for (const s of strokes(icon)) if (s.el.tag === "rect") {
        const [x, y, w, h] = ["x", "y", "width", "height"].map(k => Number(s.el.attrs[k] ?? 0));
        // a header: a horizontal single line spanning the rect inside its top half
        const header = strokes(icon).filter(t => t !== s && t.segs.length === 1 && t.segs[0].type === "L" && Math.abs(t.segs[0].p0[1] - t.segs[0].p1[1]) < 1e-9)
          .map(t => t.segs[0]).filter(g => g.p0[1] > y && g.p0[1] < y + h / 2 && Math.min(g.p0[0], g.p1[0]) <= x + 0.01 && Math.max(g.p0[0], g.p1[0]) >= x + w - 0.01).sort((a, b) => b.p0[1] - a.p0[1])[0];
        frames.push({ kind: header ? "frame below its header" : "frame", box: [x, header ? header.p0[1] : y, x + w, y + h], ei: s.ei });
      }
      for (const m of M) {
        const inside = frames.filter(f => f.box[0] < m.box[0] && f.box[2] > m.box[2] && f.box[1] < m.box[1] && f.box[3] > m.box[3]);
        const f = inside.sort((a, b) => (a.box[2] - a.box[0]) * (a.box[3] - a.box[1]) - (b.box[2] - b.box[0]) * (b.box[3] - b.box[1]))[0];
        if (!f) continue;
        if (M.filter(o => o !== m && f.box[0] < o.box[0] && f.box[2] > o.box[2] && f.box[1] < o.box[1] && f.box[3] > o.box[3]).length) continue;   // several marks share it (diff's + and −)
        const c = [(f.box[0] + f.box[2]) / 2, (f.box[1] + f.box[3]) / 2], off = [m.centre[0] - c[0], m.centre[1] - c[1]];
        const bad = off.map(o => Math.abs(o) >= CENTRE[0] && Math.abs(o) <= CENTRE[1] && !(m.kind === "check" && Math.abs(Math.abs(o) - 0.25) < 1e-6));
        if (!bad.some(Boolean)) continue;
        out.push(finding({ icon, check: ID, severity: "warn",
          message: `${m.kind} centred at ${pt(m.centre)}, ${fmt(off[0])}, ${fmt(off[1])} off the centre ${pt(c)} of its ${f.kind} (element ${f.ei})`, value: off.map(v => round(v, 3)), expected: [0, 0], where: m.where,
          fix: `move the ${m.kind} to ${pt(c)}` }));
      }
    }
    return out;
  },
  summarize(findings, ctx) {
    const { runs, conc, hist } = analyse(ctx.icons);
    const md = [`Runs of ≥ 3 parallel rows: ${runs.filter(r => r.rows.length >= 3).length} in ${new Set(runs.filter(r => r.rows.length >= 3).map(r => r.icon)).size} icons; concentric arc groups: ${conc.length}.`, "",
      "**Row pitch histogram** (runs of ≥ 3 straight rows):", "", "| Pitch | Icons | Examples |", "|---|---|---|"];
    for (const h of hist.slice(0, 15)) md.push(`| ${fmt(h.pitch)} | ${h.n} | ${h.icons.slice(0, 6).join(", ")} |`);
    return md.join("\n");
  },
};
