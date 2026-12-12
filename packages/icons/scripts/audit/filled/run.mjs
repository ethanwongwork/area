#!/usr/bin/env node
// The filled-variant audit as a report: measures the BUILT filled SVGs, writes the data, the sheets, the worklist and
// REPORT.md into docs/research/icon-audit-2026-11-26/filled/.
//   npm run build -w @area/icons                                   # first: the audit reads dist/svg/16 and 24
//   node packages/icons/scripts/audit/filled/run.mjs [--dist dir] [--sources dir] [--out dir] [--no-sheets] [--groups 4]
// --dist / --sources point at a snapshot (dist/svg and sources copied at one moment) when another session is building.
import { mkdirSync, readFileSync, existsSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { REPO, round } from "../core.mjs";
import { analyse, CLASSES, DEFAULT_DIST, loadBuilt } from "./analyse.mjs";
import { classSheet, flaggedSheet } from "./sheets.mjs";

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const dist = opt("--dist") ?? DEFAULT_DIST, sources = opt("--sources") ?? undefined;
const OUT = opt("--out") ?? join(REPO, "docs/research/icon-audit-2026-11-26/filled");
const GROUPS = Number(opt("--groups") ?? 4);
mkdirSync(join(OUT, "data"), { recursive: true });
const t0 = performance.now();
const res = analyse({ dist, sources, log: s => console.error(s) });
const { icons: M, findings, set } = res;
const byName = new Map(M.map(m => [m.name, m]));

// eye findings (by-eye defects the checks miss), kept by hand in eye.json
const eyeFile = join(OUT, "eye.json");
const eye = existsSync(eyeFile) ? JSON.parse(readFileSync(eyeFile, "utf8")).findings : [];
for (const e of eye) findings.push({ icon: e.icon, check: "filled", severity: e.severity ?? "warn", message: e.message, value: null, expected: null, where: e.point ? { point: e.point } : null, fix: e.fix, data: { rule: "eye" } });

const live = findings.filter(f => f.severity !== "info");
const rules = {}; for (const f of findings) { const k = f.data.rule; rules[k] ??= { error: 0, warn: 0, info: 0, icons: new Set() }; rules[k][f.severity]++; rules[k].icons.add(f.icon); }

// ---------------------------------------------------------------- data
const fam = name => { const p = name.split("-"); return p.length > 1 && M.some(m => m.name.startsWith(p[0] + "-") && m.name !== name) ? p[0] : name.split("-")[0]; };
writeFileSync(join(OUT, "data/measures.json"), JSON.stringify(M.map(m => ({ name: m.name, cls: m.cls, features: m.features, lineGlyph: m.lineGlyph, areaO: round(m.areaO, 3), areaF: round(m.areaF, 3), ratio: round(m.ratio, 3), density: round(m.density, 3), solidFrac: round(m.solidFrac, 3), whiteFrac: m.whiteFrac !== undefined ? round(m.whiteFrac, 3) : null, boxO: m.boxO?.map(v => round(v, 3)), boxF: m.boxF?.map(v => round(v, 3)), cO: m.cO?.map(v => round(v, 3)), cF: m.cF?.map(v => round(v, 3)), shift: round(m.shift ?? 0, 3), apparent: round(Math.sqrt(m.dil2), 3), z: m.z, widths: m.widths?.map(w => ({ ...w, median: round(w.median, 3), p10: round(w.p10, 3) })), dots: m.dotRadii }))) + "\n");
writeFileSync(join(OUT, "data/findings.json"), JSON.stringify({ generated: new Date().toISOString(), dist, icons: M.length, rules: Object.fromEntries(Object.entries(rules).map(([k, v]) => [k, { ...v, icons: v.icons.size }])), findings }, null, 1) + "\n");
writeFileSync(join(OUT, "data/set.json"), JSON.stringify({ modifiers: set.modSummary, parts: set.partSummary, slashes: set.slashes, dots: set.dotLadder, balance: set.balance }, null, 1) + "\n");

// channel widths: every negative element's median width inside the solid
const widths = M.flatMap(m => (m.widths ?? []).map(w => ({ icon: m.name, ...w })));
const hist = {}; for (const w of widths) { const b = (Math.round(w.median * 16) / 16).toFixed(3); hist[b] = (hist[b] ?? 0) + 1; }

// ---------------------------------------------------------------- worklist (families never split)
const famKey = name => { const base = name.split("-")[0]; return base; };
const units = new Map();
for (const f of live) { const k = famKey(f.icon); (units.get(k) ?? units.set(k, new Map()).get(k)); const u = units.get(k); (u.get(f.icon) ?? u.set(f.icon, []).get(f.icon)).push(f); }
const load = u => [...u.values()].reduce((a, fs) => a + new Set(fs.map(f => f.data.rule + f.message.slice(0, 40))).size, 0);
const groups = Array.from({ length: GROUPS }, (_, k) => ({ group: k + 1, load: 0, families: [] }));
for (const [k, u] of [...units].sort((a, b) => load(b[1]) - load(a[1]))) {
  const g = groups.reduce((a, b) => b.load < a.load ? b : a);
  g.load += load(u);
  g.families.push({ family: k, icons: [...u].map(([icon, fs]) => ({ icon, cls: byName.get(icon)?.cls ?? null, findings: fs.map(f => ({ rule: f.data.rule, severity: f.severity, message: f.message, fix: f.fix, where: f.where })) })) });
}
writeFileSync(join(OUT, "worklist.json"), JSON.stringify({ generated: new Date().toISOString(), note: "Filled-variant findings (warn and above, plus eye) by family; a family is never split between groups. Fix in the source per generate.mjs's derivation (data-filled roles, data-halo, data-ends), then rebuild and rerun run.mjs.", groups }, null, 1) + "\n");

// ---------------------------------------------------------------- sheets
if (!args.includes("--no-sheets")) {
  const sheetDir = join(OUT, "sheets"); mkdirSync(sheetDir, { recursive: true });
  for (const f of readdirSync(sheetDir)) if (f.endsWith(".png")) rmSync(join(sheetDir, f));
  const flaggedIcons = new Set(live.map(f => f.icon));
  const entry = name => { const a = loadBuilt(dist, name, 16), b = loadBuilt(dist, name, 24); return a && b ? { name, o16: a.o, f16: a.f, o24: b.o, f24: b.f, flagged: flaggedIcons.has(name) } : null; };
  for (const cls of Object.keys(CLASSES)) {
    const list = M.filter(m => m.cls === cls).map(m => m.name).sort();
    for (let k = 0; k * 60 < list.length; k++) {
      const part = list.slice(k * 60, k * 60 + 60).map(entry).filter(Boolean);
      writeFileSync(join(sheetDir, `class-${cls.replace(/\+/g, "-")}-${String(k + 1).padStart(2, "0")}.png`), classSheet(part, { title: `${cls} (${list.length}) sheet ${k + 1}: outline 16, filled 16, outline 32, filled 32; red name = flagged` }).png(2));
    }
  }
  const flagged = [...flaggedIcons].sort();
  for (let k = 0; k * 32 < flagged.length; k++) {
    const part = flagged.slice(k * 32, k * 32 + 32).map(name => {
      const e = entry(name); if (!e) return null;
      const fs = live.filter(f => f.icon === name);
      e.label = [...new Set(fs.map(f => f.data.rule))].join(" ");
      e.marks = fs.map(f => ({ point: f.where?.point ?? null }));
      return e;
    }).filter(Boolean);
    writeFileSync(join(sheetDir, `flagged-${String(k + 1).padStart(2, "0")}.png`), flaggedSheet(part, { title: `flagged ${k * 32 + 1}-${k * 32 + part.length} of ${flagged.length}: outline / filled at 16, 32, 48; red ring = the finding's point (48)` }).png(2));
  }
}

// ---------------------------------------------------------------- REPORT.md
const md = [];
const intro = existsSync(join(OUT, "intro.md")) ? readFileSync(join(OUT, "intro.md"), "utf8").trim() : "# Filled-variant audit";
md.push(intro, "");
md.push("## Treatments", "", "| Class | What it is | Icons |", "|---|---|---|");
for (const [cls, what] of Object.entries(CLASSES)) md.push(`| ${cls} | ${what} | ${M.filter(m => m.cls === cls).length} |`);
md.push("", `Every icon's class and features: \`data/measures.json\` (cls, features). Sheets: \`sheets/class-<name>-NN.png\`.`, "");
md.push("## Findings per rule", "", "| Rule | warn | info | icons |", "|---|---|---|---|");
for (const [k, v] of Object.entries(rules).sort()) md.push(`| filled/${k} | ${v.warn + v.error} | ${v.info} | ${v.icons.size} |`);
md.push("", "### Knockout channel widths", "", "Median width of every negative element (knockout, inset, cut, gap) measured inside the solid, to 1/16:", "", "| width | elements |", "|---|---|");
for (const [b, n] of Object.entries(hist).sort((a, b) => a[0] - b[0])) md.push(`| ${b} | ${n} |`);
const nearMiss = widths.filter(w => Math.abs(w.median - 1.125) > 0.09 && w.median > 0.6 && w.median < 1.7);
md.push("", `Canonical: 1.125 (one line; samples where another cut crosses are left out). Off it by more than 0.09 (median 0.6–1.7): ${nearMiss.length ? nearMiss.map(w => `${w.icon} element ${w.ei}${w.si ? ` subpath ${w.si}` : ""} (${w.role}) ${round(w.median, 3)}`).join("; ") : "none"}.`, "");
const famOf = f => f.icon.split("-")[0];
const sections = [["Defects", ["silhouette", "lost-detail", "buried-detail", "sliver", "hairline-space", "island", "knockout-width", "knockout-end", "closed-gap", "counter", "negative", "eye"]], ["Inconsistencies", ["family", "part-treatment", "modifier", "slash", "dot-ladder"]], ["Balance", ["balance", "weight-ratio", "centroid-shift"]]];
for (const [title, rs] of sections) {
  md.push(`## ${title}`, "");
  const L = live.filter(f => rs.includes(f.data.rule));
  if (!L.length) { md.push("None.", ""); continue; }
  const fams = new Map(); for (const f of L) (fams.get(famOf(f)) ?? fams.set(famOf(f), []).get(famOf(f))).push(f);
  for (const [k, fs] of [...fams].sort()) {
    md.push(`**${k}**`, "");
    for (const f of fs) md.push(`- ${f.icon} · filled/${f.data.rule}: ${f.message}.${f.fix ? ` *Fix:* ${f.fix}` : ""}`);
    md.push("");
  }
}
md.push("## Set summaries", "", "Modifiers (majority treatment per placement):", "", "| Modifier | Placement | Icons | Majority | All |", "|---|---|---|---|---|");
for (const s of set.modSummary) md.push(`| -${s.modifier} | ${s.placement} | ${s.n} | ${s.majority} | ${Object.entries(s.tally).map(([k, v]) => `${k}: ${v}`).join("; ")} |`);
md.push("", "Parts over or beside a solid:", "", "| Part | Icons | Treatments |", "|---|---|---|");
for (const s of set.partSummary.sort((a, b) => b.n - a.n)) md.push(`| ${s.part} | ${s.n} | ${Object.entries(s.tally).map(([k, v]) => `${k}: ${v}`).join("; ")} |`);
md.push("", "Filled dot radii (built files):", "", set.dotLadder.map(d => `r ${d.r}: ${d.n}${d.icons ? ` (${d.icons.join(", ")})` : ""}`).join(" · "), "");
md.push("Balance by class (medians):", "", "| Class | Icons | filled/outline ink | density | √(dilated by 2) | centroid off 8,8 |", "|---|---|---|---|---|---|");
for (const b of set.balance) md.push(`| ${b.cls} | ${b.n} | ${b.ratio} | ${b.density} | ${b.apparent} | ${b.centroidOff} |`);
md.push("", `Generated by \`packages/icons/scripts/audit/filled/run.mjs\` in ${((performance.now() - t0) / 1000).toFixed(0)} s from ${dist === DEFAULT_DIST ? "packages/icons/dist/svg" : "a snapshot of dist/svg (--dist)"}.`);
writeFileSync(join(OUT, "REPORT.md"), md.join("\n") + "\n");
console.error(`  ${findings.length} findings (${live.length} warn + eye) in ${((performance.now() - t0) / 1000).toFixed(1)} s → ${OUT}`);
