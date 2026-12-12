// families.consistency: grouped functions reuse their base drawing exactly and change it only by a shared modifier
// (construction-system.md, Families; owner: a note on one icon applies to every icon sharing the shape).
//   families: name prefixes (folder → folder-add …) with ≥ 3 icons; when no icon carries the prefix alone (file-*,
//     square-*), the member whose drawing the most others reuse is the base.
//   base identity: each member is matched to its base, segment by segment, at the best translation (person-* moved
//     the figure left). A member that reuses at least half of the base's length is a copy; a copy's segment lying
//     0.02–0.6 off the base, at an even distance (spread ≤ 0.15) and about the base segment's length (± 0.6), warns with the
//     base's segment. Cut segments (on the base) and departing ones (bites round a mark) are fine.
//   modifiers: + × ✓ − found by geometry in members; within a family the marks share one centre (a ✓ may move 0.25
//     or 0.5 for the lattice); across the set a mark of one kind and size within 0.05–0.6 of a centre used by ≥ 4
//     icons warns.
//   mass: ink area (outline at 1.125) of the base and its copies (no -off); a robust outlier (|z| > 3.5 and ≥ 12% off
//     the median) in a family of ≥ 5 warns.
import { finding, round, median, mad, modifiedZ, inkArea } from "../core.mjs";
import { strokes, marks, signature, compareSig, polyline, groupBy, fmt, pt, dist, sub } from "./_parts-lib.mjs";

const ID = "families.consistency";
const ON = 0.012, NEAR = [0.02, 0.6], COPY = 0.5;
const memo = new WeakMap();

function familiesOf(icons) {
  const byName = new Map(icons.map(i => [i.name, i]));
  const pre = new Map();
  for (const i of icons) { const p = i.name.split("-"); for (let k = 1; k < p.length; k++) { const key = p.slice(0, k).join("-"); (pre.get(key) ?? pre.set(key, []).get(key)).push(i); } }
  const fams = [];
  for (const [key, members] of pre) {
    const base = byName.get(key) ?? null;
    if (members.length + (base ? 1 : 0) < 3) continue;
    // nested prefixes (git-pull-request under git) keep the most specific family with a base
    fams.push({ key, base, members, named: !!base });
  }
  return fams;
}

const samplePts = (g, step) => { const n = Math.max(1, Math.ceil(g.length / step)); return Array.from({ length: n + 1 }, (_, j) => g.pointAt(j / n)); };
/** Live segments of an icon's outline strokes, with sampled points. */
function segsOf(icon) {
  const out = [];
  for (const s of strokes(icon)) s.segs.forEach((g, k) => { if (g.length >= 0.3) out.push({ g, s, k, pts: samplePts(g, 0.1) }); });
  return out;
}
function nearestSeg(P, segs, t) {
  let best = { d: Infinity, seg: null };
  for (const b of segs) for (let k = 0; k + 1 < b.pts.length; k++) {
    const a = [b.pts[k][0] + t[0], b.pts[k][1] + t[1]], c = [b.pts[k + 1][0] + t[0], b.pts[k + 1][1] + t[1]], d = sub(c, a), L2 = d[0] * d[0] + d[1] * d[1];
    let u = L2 > 0 ? ((P[0] - a[0]) * d[0] + (P[1] - a[1]) * d[1]) / L2 : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
    const e = Math.hypot(P[0] - a[0] - u * d[0], P[1] - a[1] - u * d[1]);
    if (e < best.d) best = { d: e, seg: b };
  }
  return best;
}
/** Match a member to a base at translation t: per member segment { min, max, nearest base segment }. */
function matchAt(mSegs, bSegs, t) {
  return mSegs.map(m => {
    const ds = m.pts.map(P => nearestSeg(P, bSegs, t));
    const segCount = groupBy(ds, d => d.seg), main = [...segCount].sort((a, b) => b[1].length - a[1].length)[0]?.[0] ?? null;
    return { m, min: Math.min(...ds.map(d => d.d)), max: Math.max(...ds.map(d => d.d)), base: main };
  });
}
function bboxOfSub(s) { const bb = s.segs.map(g => g.bbox()); return [Math.min(...bb.map(b => b[0])), Math.min(...bb.map(b => b[1]))]; }
/** Candidate translations: identical subpaths (by signature) moved as a whole, plus none. */
function translations(member, base) {
  const out = [[0, 0]];
  const bs = strokes(base).filter(s => s.segs.length), ms = strokes(member).filter(s => s.segs.length);
  for (const b of bs) {
    const sb = signature(b.segs, b.sp.closed);
    for (const m of ms) {
      const sm = signature(m.segs, m.sp.closed);
      if (sm.key !== sb.key || compareSig(sm, sb).d > 0.005) continue;
      const t = sub(bboxOfSub(m), bboxOfSub(b));
      if (Math.hypot(...t) > 4) continue;
      if (!out.some(o => dist(o, t) < 1e-6)) out.push(t);
    }
  }
  return out.slice(0, 12);
}

function compare(member, base) {
  const mSegs = segsOf(member), bSegs = segsOf(base);
  const baseLen = bSegs.reduce((t, b) => t + b.g.length, 0);
  let best = null;
  for (const t of translations(member, base)) {
    const res = matchAt(mSegs, bSegs, t);
    const onLen = res.filter(r => r.max <= ON).reduce((s, r) => s + r.m.g.length, 0);
    if (!best || onLen > best.onLen + 1e-9) best = { t, res, onLen };
  }
  return { ...best, share: baseLen ? Math.min(1, best.onLen / baseLen) : 0, baseLen };   // overlapping member strokes can cover a base segment twice
}

/** + × ✓ − marks of an icon not drawn in its base. */
function modifiers(icon, base) {
  const ms = marks(icon).filter(m => ["plus", "x", "check"].includes(m.kind)).map(m => ({ kind: m.kind, size: m.size, centre: m.centre, where: m.where }));
  if (/-(remove|minus)$/.test(icon.name)) {
    for (const s of strokes(icon)) {
      if (s.segs.length !== 1 || s.segs[0].type !== "L" || s.sp.closed) continue;
      const g = s.segs[0];
      if (Math.abs(g.p0[1] - g.p1[1]) > 1e-9 || g.length < 2.5 || g.length > 11) continue;
      if (base && segsOf(base).some(b => b.g.type === "L" && dist(b.g.p0, g.p0) + dist(b.g.p1, g.p1) < 0.02)) continue;
      ms.push({ kind: "minus", size: g.length, centre: [(g.p0[0] + g.p1[0]) / 2, g.p0[1]], where: { element: s.ei, subpath: s.si, segment: 0, point: g.p0 } });
    }
  }
  return ms;
}

export function analyse(icons, ctx) {
  if (memo.has(icons)) return memo.get(icons);
  const fams = familiesOf(icons);
  for (const f of fams) {
    if (!f.base) {
      // the member the most others reuse (by matched share) becomes the base
      let best = null;
      for (const cand of f.members) {
        let score = 0; for (const o of f.members) if (o !== cand) score += Math.min(1, compare(o, cand).share);
        if (!best || score > best.score) best = { cand, score };
      }
      f.base = best.cand; f.members = f.members.filter(m => m !== best.cand); f.inferred = true;
    }
    f.results = f.members.map(m => ({ icon: m, ...compare(m, f.base) }));
    f.copies = f.results.filter(r => r.share >= COPY);
  }
  const res = { fams };
  memo.set(icons, res);
  return res;
}

export default {
  id: ID,
  title: "Family consistency",
  scope: "set",
  describe: "Families by name prefix (base = the prefix's icon, or the member the most others reuse). Members that reuse ≥ 50% "
    + "of the base are copies; a copy's segment 0.02–0.6 off the base at an even distance warns. + × ✓ − modifiers share one centre "
    + "within a family, and near-miss centres across the set (≥ 4 icons) warn. Ink mass outliers (robust z > 3.5, ≥ 12%) among a base's copies warn.",
  run(icons, ctx) {
    const { fams } = analyse(icons, ctx), out = [];
    const seen = new Set();
    for (const f of fams) for (const r of f.copies) {
      for (const x of r.res) {
        if (!(x.min >= NEAR[0] && x.max <= NEAR[1]) || !x.base) continue;
        const b = x.base.g, m = x.m.g;
        // the base's own segment moved a hair: same type, about the same length, an even offset along it (a bite
        // or a detail that departs from the base runs at a changing distance)
        if (b.type !== m.type || x.max - x.min > 0.15 || Math.abs(b.length - m.length) > 0.6) continue;
        const key = `${r.icon.name}|${x.m.s.ei}|${x.m.s.si}|${x.m.k}`; if (seen.has(key)) continue; seen.add(key);
        const tb = p => pt([p[0] + r.t[0], p[1] + r.t[1]]);
        out.push(finding({ icon: r.icon, check: ID, severity: "warn",
          message: `family ${f.key} (base ${f.base.name}${f.inferred ? ", inferred" : ""}, ${fmt(r.share * 100, 0)}% reused${r.t[0] || r.t[1] ? `, moved ${fmt(r.t[0])},${fmt(r.t[1])}` : ""}): ${m.type} ${pt(m.p0)} → ${pt(m.p1)} runs ${fmt(x.min)}–${fmt(x.max)} off the base's ${b.type} ${tb(b.p0)} → ${tb(b.p1)}`,
          value: round(x.max, 4), expected: 0, where: { element: x.m.s.ei, subpath: x.m.s.si, segment: x.m.k, point: m.p0 },
          fix: `copy ${f.base.name}'s segment exactly (${tb(b.p0)} → ${tb(b.p1)}${b.type === "A" ? `, r ${fmt(b.r)}` : ""}), or cut it from the base where the modifier needs room`,
          data: { family: f.key, base: f.base.name, translation: r.t } }));
      }
    }
    // modifiers: within a family, one centre
    const allMods = [];
    for (const f of fams) {
      const mods = [{ icon: f.base, ms: modifiers(f.base, null) }, ...f.members.map(m => ({ icon: m, ms: modifiers(m, f.base) }))].filter(x => x.ms.length === 1);
      for (const x of mods) allMods.push({ icon: x.icon, fam: f.key, ...x.ms[0] });
      const nonCheck = mods.filter(x => x.ms[0].kind !== "check");
      const centres = groupBy(nonCheck, x => pt(x.ms[0].centre)), ref = [...centres].sort((a, b) => b[1].length - a[1].length)[0];
      if (!ref || ref[1].length < 2) continue;
      const rc = ref[1][0].ms[0].centre;
      for (const x of mods) {
        const m = x.ms[0], d = [m.centre[0] - rc[0], m.centre[1] - rc[1]];
        const okAxis = v => Math.abs(v) < 0.05 || (m.kind === "check" && [0.25, 0.5].some(a => Math.abs(Math.abs(v) - a) < 1e-6)) || Math.abs(v) > 0.45;
        if (d.every(okAxis)) continue;
        out.push(finding({ icon: x.icon, check: ID, severity: "warn",
          message: `family ${f.key}: the ${m.kind} sits at ${pt(m.centre)}; ${ref[1].length} members (${ref[1].map(y => y.icon.name).slice(0, 4).join(", ")}) centre their mark at ${pt(rc)}`,
          value: m.centre.map(v => round(v, 3)), expected: rc, where: m.where, fix: `centre the ${m.kind} on ${pt(rc)}${m.kind === "check" ? " (or 0.25 / 0.5 off it where the lattice needs)" : ""}` }));
      }
    }
    // across the set: one kind and size, centres within 0.05–0.6 of a centre used by ≥ 3 icons
    const uniq = [...new Map(allMods.map(m => [m.icon.name + m.kind, m])).values()];
    for (const [, grp] of groupBy(uniq, m => `${m.kind}|${fmt(m.size, 2)}`)) {
      const cs = [...groupBy(grp, m => pt(m.centre))].map(([k, l]) => ({ k, l, c: l[0].centre })).sort((a, b) => b.l.length - a.l.length);
      const steps = cs.filter(c => c.l.length >= 4);
      for (const c of cs) {
        if (steps.includes(c)) continue;
        const near = steps.map(s => ({ s, d: Math.max(Math.abs(s.c[0] - c.c[0]), Math.abs(s.c[1] - c.c[1])) })).filter(x => x.d >= 0.05 && x.d <= 0.6).sort((a, b) => a.d - b.d)[0];
        if (!near) continue;
        for (const m of c.l) {
          if (m.kind === "check" && [0.25, 0.5].some(a => Math.abs(Math.abs(m.centre[0] - near.s.c[0]) - a) < 1e-6 || Math.abs(m.centre[0] - near.s.c[0]) < 1e-6) && [0.25, 0.5].some(a => Math.abs(Math.abs(m.centre[1] - near.s.c[1]) - a) < 1e-6 || Math.abs(m.centre[1] - near.s.c[1]) < 1e-6)) continue;
          out.push(finding({ icon: m.icon, check: ID, severity: "warn",
            message: `the ${fmt(m.size)} ${m.kind} is at ${pt(m.centre)}; in ${near.s.l.length} icons (${near.s.l.map(y => y.icon.name).slice(0, 4).join(", ")}) the same mark is at ${near.s.k}`,
            value: m.centre.map(v => round(v, 3)), expected: near.s.c, where: m.where, fix: `place the ${m.kind} at ${near.s.k} unless its container's free interior centres it elsewhere` }));
        }
      }
    }
    // mass outliers within families of ≥ 5
    for (const f of fams) {
      // construction families only (members that reuse the base), without the off slash's added length
      const all = [f.base, ...f.copies.map(r => r.icon)].filter(i => !i.name.endsWith("-off")); if (all.length < 5) continue;
      const mass = all.map(i => ({ i, m: inkArea(ctx.raster(i, { stroke: 1.125 })) }));
      const logs = mass.map(x => Math.log(x.m)), med = median(logs), md = mad(logs, med);
      if (!md) continue;
      for (const x of mass) {
        const z = modifiedZ(Math.log(x.m), med, md);
        if (Math.abs(z) <= 3.5 || Math.abs(x.m / Math.exp(med) - 1) < 0.12) continue;   // and at least 12% off: tight families have tiny MADs
        out.push(finding({ icon: x.i, check: ID, severity: "warn",
          message: `family ${f.key}: ink ${fmt(x.m, 2)} u² is a mass outlier (robust z ${fmt(z, 2)}; family median ${fmt(Math.exp(med), 2)})`,
          value: round(x.m, 3), expected: round(Math.exp(med), 3), fix: `bring the member's weight toward its family: check the base is reused whole and the modifier is the family's size`, data: { family: f.key, z: round(z, 2) } }));
      }
    }
    return out;
  },
  summarize(findings, ctx) {
    const { fams } = analyse(ctx.icons, ctx);
    const md = ["**Families** (copies = members reusing ≥ 50% of the base's length at the best translation)", "", "| Family | Base | Members | Copies | Median reuse | Warnings |", "|---|---|---|---|---|---|"];
    for (const f of fams.filter(f => f.members.length >= 2).sort((a, b) => b.members.length - a.members.length))
      md.push(`| ${f.key} | ${f.base.name}${f.inferred ? " (inferred)" : ""} | ${f.members.length} | ${f.copies.length} | ${fmt(median(f.results.map(r => r.share)) * 100, 0)}% | ${findings.filter(x => x.data?.family === f.key || x.message.includes(`family ${f.key}:`) || x.message.includes(`family ${f.key} (`)).length} |`);
    return md.join("\n");
  },
};
