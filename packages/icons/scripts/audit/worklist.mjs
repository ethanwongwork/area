#!/usr/bin/env node
// The fix workers' worklist, from a full audit's findings.json.
//   node packages/icons/scripts/audit/worklist.mjs [--in out/findings.json] [--out dir] [--groups 4]
// Every error and warn (twin duplicates left out; info never) goes to a tier by its rule:
//   1 mechanical, invisible   the drawing moves ≤ ~0.05 anywhere (redundant and duplicate nodes, rescaled arcs, tiny
//                             pieces, number formatting, near-miss numbers off solved geometry, rounding kinks, twins)
//   2 construction            small visible changes (kinks, curvature, radii, arc fits, near-axis, parts, symmetry,
//                             spacing, families)
//   3 optical                 size, centre, density, junctions, counters
// Icons are grouped into units no worker may split (one name-prefix family, as families.consistency builds them, and
// the icons of one deviant part cluster), and the units with tier 2 or 3 work are partitioned into --groups groups of
// similar workload (largest first into the lightest group). Writes worklist.json and worklist.md next to findings.json.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { loadIcons, REPO } from "./core.mjs";
import { ruleKey } from "./runner.mjs";
import { analyse as familyAnalysis } from "./checks/families.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const IN = resolve(opt("--in", join(REPO, "docs/research/icon-audit-2026-11-26/out/findings.json")));
const OUT = resolve(opt("--out", dirname(IN)));
const NGROUPS = Number(opt("--groups", 4));
if (!existsSync(IN)) { console.error(`no ${IN}: run audit.mjs first`); process.exit(2); }
const report = JSON.parse(readFileSync(IN, "utf8"));
const icons = loadIcons(), byName = new Map(icons.map(i => [i.name, i]));
const missing = ["numbers", "points", "segments", "continuity", "radii", "size.box", "families.consistency"].filter(id => !report.checks.some(c => c.id === id));
if (missing.length) console.error(`warning: findings.json lacks ${missing.join(", ")} (run the full audit)`);

// ---------------------------------------------------------------- tiers
const T1 = 1, T2 = 2, T3 = 3;
const OPTICAL = new Set(["size.box", "size.apparent", "centre.optical", "density.ink", "junctions.darkness", "gaps.counters", "gaps.scale"]);
/** Would snapping this number break a construction? An arc or curve meets its point, or it is a radius. */
function needsSolve(f) {
  const kind = f.data?.kind, icon = byName.get(f.icon), el = icon?.elements[f.where?.element];
  if (kind === "radius") return true;
  if (!el || kind !== "end" || el.tag !== "path") return false;
  const sp = el.subpaths[f.where.subpath]; if (!sp) return false;
  const segs = sp.segments, k = f.where.segment;
  const touching = k === null ? [segs[0], sp.closed ? segs.at(-1) : null] : [segs[k], segs[k + 1] ?? (sp.closed && k === segs.length - 1 ? segs[0] : null)];
  return touching.some(s => s && s.type !== "L");
}
/** [tier, note] for an error or warn finding. */
function tierOf(f) {
  const rule = ruleKey(f), d = f.data ?? {};
  if (OPTICAL.has(f.check)) return [T3, null];
  switch (rule) {
    case "points/redundant-node": return d.kind === "collinear" && d.offChord > 0.05 ? [T2, "a real bend: straighten or keep as a corner"] : [T1, null];
    case "points/near-duplicate": return [T1, null];
    case "points/degenerate-curve": return [T1, null];
    case "points/near-end": return [T2, null];
    case "segments/arc-scaled": return /\(checked: the drawing moves/.test(f.fix ?? "") ? [T1, null] : [T2, "the written radius cannot just round up: move the ends"];
    case "segments/tiny": return [T1, null];
    case "segments/elliptic": return (d.diff ?? 1) <= 0.05 ? [T1, null] : [T2, null];
    case "segments/arc-flags": return d.kind === "sliver-arc" ? [T1, null] : [T2, null];
    case "syntax/winding": return [T2, null];
    case "twins/miss": return [T1, null];
    case "continuity/kink": return d.rounding ? [T1, "rounding: write the solved values with more decimals"] : [T2, d.candidate ? "candidate deliberate corner: fix or record an exception" : null];
    case "numbers": return [T1, needsSolve(f) ? "needs-solve" : null];
  }
  if (f.check === "syntax") return [T1, null];
  return [T2, null];   // continuity/curvature, radii/*, curves/*, angles/*, parts.*, symmetry, spacing, families
}

// ---------------------------------------------------------------- per icon
const work = report.findings.filter(f => f.icon && f.severity !== "info" && f.duplicateOf === undefined);
const per = new Map();
for (const f of work) {
  const [tier, note] = tierOf(f);
  const e = per.get(f.icon) ?? per.set(f.icon, { t1: [], t2: [], t3: [] }).get(f.icon);
  e[`t${tier}`].push({ rule: ruleKey(f), severity: f.severity, message: f.message, fix: f.fix ?? null, where: f.where ?? null, ...(note ? { note } : {}) });
}

// ---------------------------------------------------------------- units: families and part clusters
const parent = new Map();
const find = x => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x); } return x; };
const union = (a, b) => { for (const x of [a, b]) if (!parent.has(x)) parent.set(x, x); const ra = find(a), rb = find(b); if (ra !== rb) parent.set(ra < rb ? rb : ra, ra < rb ? ra : rb); };
for (const i of icons) union(i.name, i.name);
const { fams } = familyAnalysis(icons, { raster: () => { throw new Error("unused"); } });
const familyOf = new Map();   // the most specific family an icon belongs to (as base or member)
for (const f of [...fams].sort((a, b) => a.key.length - b.key.length)) {
  for (const m of [f.base, ...f.members]) { union(f.base.name, m.name); familyOf.set(m.name, { key: f.key, base: f.base.name, inferred: !!f.inferred, copy: m === f.base || f.copies.some(c => c.icon === m) }); }
}
// part clusters: icons whose copies of one part deviate are redrawn to one step together
const partKey = f => f.data?.part ? `part:${f.data.part}` : f.message.startsWith("magnifier") ? "magnifier" : /^(\S+ \([^)]*\)) is /.test(f.message) ? `mark:${f.message.match(/^(\S+ \([^)]*\))/)[1]}` : null;
const clusters = new Map();
for (const f of work.filter(f => f.check === "parts.identity")) { const k = partKey(f); if (k) (clusters.get(k) ?? clusters.set(k, new Set()).get(k)).add(f.icon); }
for (const set of clusters.values()) { const [a, ...rest] = set; for (const b of rest) union(a, b); }

// ---------------------------------------------------------------- partition
const sig = it => `${it.rule}|${it.where?.point ? it.where.point.map(v => v.toFixed(2)).join(",") : it.message.replace(/[\d.]+/g, "#")}`;
const units = new Map();
for (const [name, e] of per) {
  if (!e.t2.length && !e.t3.length) continue;
  const root = find(name);
  (units.get(root) ?? units.set(root, []).get(root)).push(name);
}
// workload: a fault repeated across a unit's copies (same rule, same place) is drawn once and propagated
const load = names => {
  const seen = new Map();
  for (const n of names) for (const [t, w] of [["t2", 1], ["t3", 2]]) for (const it of per.get(n)[t]) seen.set(sig(it), w);
  return [...seen.values()].reduce((a, b) => a + b, 0) + 0.5 * names.length;
};
const unitList = [...units].map(([root, names]) => ({ root, names: names.sort(), load: load(names), families: [...new Set(names.map(n => familyOf.get(n)?.key.split("-")[0] ?? n))] })).sort((a, b) => b.load - a.load || a.root.localeCompare(b.root));
const groups = Array.from({ length: NGROUPS }, (_, k) => ({ id: k + 1, units: [], load: 0, icons: 0 }));
for (const u of unitList) { const g = groups.reduce((a, b) => b.load < a.load || (b.load === a.load && b.icons < a.icons) ? b : a); g.units.push(u); g.load += u.load; g.icons += u.names.length; }
const groupOf = new Map(); for (const g of groups) for (const u of g.units) for (const n of u.names) groupOf.set(n, g.id);
for (const g of groups) g.name = `group-${g.id}`;

// ---------------------------------------------------------------- candidate exceptions and info-only rules
const candidates = [];
for (const f of report.findings.filter(f => f.duplicateOf === undefined)) {
  if (f.check === "continuity" && f.data?.candidate) candidates.push({ icon: f.icon, rule: ruleKey(f), severity: f.severity, where: f.where?.point ?? null, why: f.data.documented ?? (f.data.junction ? `junction (${f.data.junction} other ends meet)` : f.data.peak ? "mirror-symmetric peak" : "candidate"), source: "finding data.candidate" });
  if (f.check === "parts.identity" && /data-off="own"/.test(f.fix ?? "")) candidates.push({ icon: f.icon, rule: ruleKey(f), severity: f.severity, where: f.where?.point ?? null, why: "an off slash that is not M2 2L14 14: record data-off=\"own\" if the owner chose this form", source: "parts.identity fix" });
}
// named in the check authors' comments (recorded deliberate forms the checks already report as info, or name as candidates)
const NAMED = [
  { rule: "continuity/kink", icons: "shield* (the top), book* (the spine at x 8)", why: "SKILL.md 2026-10-07 names them deliberate corners; continuity reports them as candidates" },
  { rule: "radii/cusp", icons: "bell base, flash notches, pencil shoulders", why: "r 0.5 kept as documented (info)" },
  { rule: "parts.dots-rings", icons: "blend (its ring pair)", why: "rings sized to fit a composition sit a quarter step off by design (0.15–0.3: info)" },
  { rule: "parts.arrowheads", icons: "reset (its corner head)", why: "the recorded model for curved-shaft skew (info)" },
  { rule: "gaps.counters", icons: "clapper cup, clip, fold pockets", why: "tight satellite pockets 1.5–1.75 allowed by construction-system (info)" },
  { rule: "junctions.darkness", icons: "crossings on the shared off slash", why: "lies on top with no gap by rule (info)" },
  { rule: "centre.optical", icons: "triangles, badges, asymmetric objects", why: "box-centred by rule; land in 'optical-shift candidate' info by design" },
  { rule: "points/near-end", icons: "data-part pieces (the fold's sliding pieces), cuts, ends kept on the 1/4 grid", why: "explained near ends (info)" },
];
const infoOnly = {};
for (const [k, r] of Object.entries(report.rules ?? {})) if (!r.error && !r.warn && r.info) infoOnly[k] = r.info;
for (const c of report.checks) if (!c.counts.error && !c.counts.warn && c.counts.info && !Object.keys(report.rules ?? {}).some(k => k.startsWith(c.id + "/"))) infoOnly[c.id] = c.counts.info;

// ---------------------------------------------------------------- write
const tierTotals = [1, 2, 3].map(t => ({ tier: t, findings: [...per.values()].reduce((s, e) => s + e[`t${t}`].length, 0), icons: [...per.values()].filter(e => e[`t${t}`].length).length }));
const byRule = {};
for (const [name, e] of per) for (const t of [1, 2, 3]) for (const it of e[`t${t}`]) { const k = `${t}|${it.rule}${it.note === "needs-solve" ? " (needs-solve)" : ""}`; byRule[k] = (byRule[k] ?? 0) + 1; }
const iconRecords = [...per].sort((a, b) => a[0].localeCompare(b[0])).map(([name, e]) => {
  const icon = byName.get(name);
  return { name, keyline: icon?.keyline ?? null, status: icon?.status ?? null, batch: icon?.batch ?? null, family: familyOf.get(name) ?? null, unit: find(name), group: groupOf.get(name) ?? null, tier1: e.t1, tier2: e.t2, tier3: e.t3 };
});
const json = {
  generated: new Date().toISOString(), from: relative(REPO, IN), findingsGenerated: report.generated,
  tiers: tierTotals, byRule, groups: groups.map(g => ({ id: g.id, load: g.load, icons: g.units.flatMap(u => u.names), units: g.units.map(u => ({ root: u.root, load: u.load, icons: u.names })) })),
  tier1Only: iconRecords.filter(r => !r.tier2.length && !r.tier3.length).map(r => r.name),
  candidates, namedCandidates: NAMED, infoOnly, icons: iconRecords,
};
writeFileSync(join(OUT, "worklist.json"), JSON.stringify(json, null, 1) + "\n");

const md = [`# Icon audit worklist`, "", `${json.generated} from ${report.generated} findings (${report.icons} icons). Every error and warn, twin duplicates left out; info never. Tier 1 is mechanical (the drawing moves ≤ ~0.05), tier 2 construction (small visible changes), tier 3 optical. \`needs-solve\`: a near-miss number an arc or curve meets, so snapping it alone would break tangency: solve the construction instead.`, "",
  "## Tiers", "", "| Tier | Findings | Icons |", "|---|---|---|", ...tierTotals.map(t => `| ${t.tier} | ${t.findings} | ${t.icons} |`), "",
  "| Tier | Rule | Findings |", "|---|---|---|", ...Object.entries(byRule).sort().map(([k, n]) => { const [t, r] = k.split("|"); return `| ${t} | ${r} | ${n} |`; }), "",
  `## Groups (${NGROUPS}, icons with tier 2 or 3 work; a unit is a family or a part cluster and is never split)`, ""];
for (const g of groups) {
  md.push(`### ${g.name}: ${g.icons} icons, workload ${g.load.toFixed(1)}`, "");
  const fam = new Map(); for (const u of g.units) for (const f of u.families) fam.set(f, (fam.get(f) ?? 0) + u.names.filter(n => (familyOf.get(n)?.key.split("-")[0] ?? n) === f).length);
  md.push(`Main families: ${[...fam].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, n]) => `${f} (${n})`).join(", ") || "none (single icons)"}.`, "");
  md.push(g.units.map(u => u.names.length > 1 ? `[${u.names.join(", ")}]` : u.names[0]).join(", "), "");
}
md.push(`Tier 1 only (any worker, mechanical): ${json.tier1Only.length} icons: ${json.tier1Only.join(", ")}.`, "");
md.push("## Candidate exceptions", "", "From findings (data.candidate / documented, and slash deviants that may be recorded forms):", "", "| Icon | Rule | Severity | At | Why |", "|---|---|---|---|---|",
  ...candidates.map(c => `| ${c.icon} | ${c.rule} | ${c.severity} | ${c.where ? c.where.map(v => +v.toFixed(3)).join(",") : ""} | ${c.why} |`), "",
  "Named in the check modules' comments (already info, or candidates the owner may record):", "", "| Rule | Icons | Why |", "|---|---|---|", ...NAMED.map(n => `| ${n.rule} | ${n.icons} | ${n.why} |`), "",
  "## Info-only rules", "", "| Rule | info |", "|---|---|", ...Object.entries(infoOnly).sort().map(([k, n]) => `| ${k} | ${n} |`), "",
  "## Per icon", "");
for (const r of iconRecords) {
  md.push(`### ${r.name}`, "", `keyline ${r.keyline ?? "–"} · ${r.status ?? "no status"} · batch ${r.batch ?? "–"} · family ${r.family ? `${r.family.key} (base ${r.family.base}${r.family.copy ? ", copy" : ""})` : "–"} · unit ${r.unit} · group ${r.group ?? "tier 1 only"}`, "");
  for (const t of [1, 2, 3]) for (const it of r[`tier${t}`]) md.push(`- T${t} ${it.severity} ${it.rule}${it.note ? ` [${it.note}]` : ""}: ${it.message}${it.fix ? ` — fix: ${it.fix}` : ""}`);
  md.push("");
}
writeFileSync(join(OUT, "worklist.md"), md.join("\n"));
console.error(`  ${iconRecords.length} icons with work; tiers ${tierTotals.map(t => `${t.tier}: ${t.findings} in ${t.icons}`).join(", ")}; groups ${groups.map(g => `${g.icons} icons / ${g.load.toFixed(1)}`).join(", ")}`);
console.error(`  wrote ${join(OUT, "worklist.json")} and worklist.md`);
