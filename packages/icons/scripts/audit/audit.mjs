#!/usr/bin/env node
// Area icon audit runner. README.md in this folder has the contract.
//   node packages/icons/scripts/audit/audit.mjs [--only a,b] [--checks id,id/rule] [--include aliases,explore,cuts,status]
//        [--out dir] [--json] [--per-icon] [--diff <git-ref> [--diff-info]]
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadIcons, REPO } from "./core.mjs";
import { loadChecks, matchFindings, runAudit, ruleKey, weight, WEIGHTS } from "./runner.mjs";

const DEFAULT_OUT = join(REPO, "docs/research/icon-audit-2026-11-26/out");

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const list = name => opt(name)?.split(",").map(s => s.trim()).filter(Boolean) ?? null;
const flag = name => args.includes(name);
if (flag("--help")) { console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 4).join("\n")); process.exit(0); }

let loaded;
try { loaded = await loadChecks(list("--checks")); } catch (e) { console.error(e.message); process.exit(2); }
const { checks, keep } = loaded;
const only = list("--only"), include = list("--include") ?? [];

if (opt("--diff")) { await diff(opt("--diff")); process.exit(0); }

const t0 = performance.now();
// Every icon is loaded: set checks measure the whole set even under --only (runner runAudit); output is filtered to --only.
const loadedAll = loadIcons({ include });
if (only) { const have = new Set(loadedAll.map(i => i.name)); const missing = only.filter(n => !have.has(n)); if (missing.length) console.error(`  not found: ${missing.join(", ")}`); }
const icons = only ? Object.assign(loadedAll.filter(i => only.includes(i.name)), { aliases: loadedAll.aliases, skipped: loadedAll.skipped }) : loadedAll;
const loadMs = performance.now() - t0;
const { findings: all, timing, counts, rules, twins, ctx } = await runAudit(loadedAll, { checks, keep, only });
const totalMs = performance.now() - t0;
console.error(`  ${icons.length} icons loaded in ${(loadMs / 1000).toFixed(2)} s; total ${(totalMs / 1000).toFixed(2)} s; ${twins} twin duplicates marked`);

// ---------------------------------------------------------------- output
const sev = ["error", "warn", "info"];
const live = f => f.duplicateOf === undefined;
const scoreBy = fs => { const m = new Map(); for (const f of fs) if (f.icon) m.set(f.icon, (m.get(f.icon) ?? 0) + weight(f)); return [...m].filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };

const report = {
  generated: new Date().toISOString(),
  icons: icons.length, aliases: icons.aliases, skipped: icons.skipped,
  checks: checks.map(c => ({ id: c.id, title: c.title, scope: c.scope, describe: c.describe, ms: Math.round(timing.find(t => t.id === c.id).ms), counts: counts[c.id] })),
  rules,
  findings: all,
};
if (flag("--json")) { process.stdout.write(JSON.stringify(report, null, 1) + "\n"); }

const out = resolve(opt("--out") ?? DEFAULT_OUT);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "findings.json"), JSON.stringify(report, null, 1) + "\n");

const md = [];
md.push(`# Icon audit summary`, "", `${report.generated} · ${icons.length} icons (${icons.aliases.length} aliases recorded${icons.skipped.length ? `, ${icons.skipped.length} skipped` : ""}) · ${checks.length} checks · ${(totalMs / 1000).toFixed(1)} s`, "");
md.push(`Weights for ranking: error ${WEIGHTS.error}, warn ${WEIGHTS.warn}, info ${WEIGHTS.info}; findings under an exception (exceptions.json) count as info and are listed as excepted. A finding repeated on a twin element (a line copy and a fill copy of one outline, core markTwins) is counted once; the copies are under *twins*.`, "");
md.push("## Counts", "", "Sub-rules (`check/rule`, from data.rule) are listed under their check; `--checks` and exceptions.json take either form.", "",
  "| Check | Title | error | warn | info | excepted | twins | time |", "|---|---|---|---|---|---|---|---|");
for (const c of report.checks) {
  md.push(`| ${c.id} | ${c.title} | ${c.counts.error} | ${c.counts.warn} | ${c.counts.info} | ${c.counts.excepted} | ${c.counts.twins} | ${(c.ms / 1000).toFixed(2)} s |`);
  for (const [k, r] of Object.entries(rules).filter(([k]) => k.startsWith(c.id + "/")).sort()) md.push(`| &nbsp;&nbsp;${k} | | ${r.error} | ${r.warn} | ${r.info} | ${r.excepted} | ${r.twins} | |`);
}
md.push("", "## Worst 25 icons", "", "| Icon | Score | error | warn | Checks |", "|---|---|---|---|---|");
for (const [name, score] of scoreBy(all).slice(0, 25)) {
  const fs = all.filter(f => f.icon === name && !f.exception && live(f));
  md.push(`| ${name} | ${score} | ${fs.filter(f => f.severity === "error").length} | ${fs.filter(f => f.severity === "warn").length} | ${[...new Set(fs.filter(f => f.severity !== "info").map(ruleKey))].join(", ")} |`);
}
md.push("", "## Per check");
for (const c of checks) {
  const fs = all.filter(f => f.check === c.id && live(f));
  md.push("", `### ${c.id}: ${c.title}`, "", c.describe ?? "", "");
  const top = scoreBy(fs).slice(0, 10);
  md.push(top.length ? `Top offenders: ${top.map(([n, s]) => `${n} (${s})`).join(", ")}.` : "No error or warn findings.");
  if (typeof c.summarize === "function") { const extra = c.summarize(fs, ctx); if (extra) md.push("", extra); }
}
writeFileSync(join(out, "summary.md"), md.join("\n") + "\n");

if (flag("--per-icon")) {
  const dir = join(out, "per-icon");
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const group = new Map(); for (const f of all) if (f.icon && live(f)) (group.get(f.icon) ?? group.set(f.icon, []).get(f.icon)).push(f);
  for (const [name, fs] of group) {
    const icon = ctx.byName.get(name), lines = [`# ${name}`, "", icon ? `keyline ${icon.keyline} · angles ${icon.angles} · ${icon.status ?? "no status"} · ${icon.batch ?? "no batch"} · ${icon.elements.length} elements` : "", ""];
    for (const s of sev) for (const f of fs.filter(f => f.severity === s)) lines.push(`- ${line(f)}`);
    writeFileSync(join(dir, `${name}.md`), lines.join("\n") + "\n");
  }
}
console.error(`  wrote ${join(out, "findings.json")} and summary.md${flag("--per-icon") ? " and per-icon/" : ""}`);

function line(f) {
  return `**${f.severity}** ${ruleKey(f)}: ${f.message}${f.where ? ` (element ${f.where.element}${f.where.subpath !== null ? `, subpath ${f.where.subpath}` : ""}${f.where.segment !== null ? `, segment ${f.where.segment}` : ""}${f.where.point ? `, at ${f.where.point.map(v => +v.toFixed(4)).join(",")}` : ""})` : ""}${f.fix ? ` — fix: ${f.fix}` : ""}${f.exception ? ` — excepted: ${f.exception}` : ""}`;
}

// ---------------------------------------------------------------- --diff
/** Findings at a git ref against the working tree, matched by icon + check/rule + position rounded to 0.01 (findings
 *  without a position by icon + check/rule, in order). Error and warn only unless --diff-info. */
async function diff(ref) {
  const t = performance.now();
  const tmp = mkdtempSync(join(tmpdir(), "icon-audit-"));
  try {
    const tar = execFileSync("git", ["-C", REPO, "archive", ref, "packages/icons/sources"], { maxBuffer: 1 << 28 });
    execFileSync("tar", ["-x", "-C", tmp], { input: tar });
    const quiet = { checks, keep, log: null, only };
    const before = (await runAudit(loadIcons({ include, dir: join(tmp, "packages/icons/sources") }), quiet)).findings;
    const after = (await runAudit(loadIcons({ include }), quiet)).findings;
    const withInfo = flag("--diff-info");
    const use = fs => fs.filter(f => f.duplicateOf === undefined && (withInfo || f.severity !== "info"));
    const r = matchFindings(use(before), use(after));
    const by = new Map();
    const bump = (k, what) => { const e = by.get(k) ?? by.set(k, { fixed: 0, new: 0, unchanged: 0 }).get(k); e[what]++; };
    for (const f of r.fixed) bump(ruleKey(f), "fixed");
    for (const f of r.added) bump(ruleKey(f), "new");
    for (const [, f] of r.same) bump(ruleKey(f), "unchanged");
    const L = [`# Audit diff: ${ref} → working tree${only ? ` (only ${only.length} icons; set checks still measure the whole set)` : ""}`, "",
      `${r.fixed.length} fixed, ${r.added.length} new, ${r.same.length} unchanged (${withInfo ? "all severities" : "error and warn"}; ${((performance.now() - t) / 1000).toFixed(1)} s)`, "",
      "| Check/rule | fixed | new | unchanged |", "|---|---|---|---|"];
    for (const [k, e] of [...by].sort()) L.push(`| ${k} | ${e.fixed} | ${e.new} | ${e.unchanged} |`);
    const icons = new Map();
    const at = n => icons.get(n) ?? icons.set(n, { fixed: [], added: [], same: 0, changed: [] }).get(n);
    for (const f of r.fixed) at(f.icon ?? "(set)").fixed.push(f);
    for (const f of r.added) at(f.icon ?? "(set)").added.push(f);
    for (const [b, a] of r.same) { const e = at(a.icon ?? "(set)"); e.same++; if (a.severity !== b.severity) e.changed.push([b, a]); }
    const moved = [...icons].filter(([, e]) => e.fixed.length || e.added.length || e.changed.length).sort((a, b) => a[0].localeCompare(b[0]));
    L.push("", `## Icons with changes (${moved.length})`);
    for (const [name, e] of moved) {
      L.push("", `**${name}**: ${e.fixed.length} fixed, ${e.added.length} new, ${e.same} unchanged`);
      for (const f of e.fixed) L.push(`- fixed: ${line(f)}`);
      for (const f of e.added) L.push(`- NEW: ${line(f)}`);
      for (const [b, a] of e.changed) L.push(`- severity ${b.severity} → ${a.severity}: ${ruleKey(a)}: ${a.message}`);
    }
    console.log(L.join("\n"));
    if (flag("--json")) writeFileSync(join(resolve(opt("--out") ?? tmpdir()), "diff.json"), JSON.stringify({ ref, fixed: r.fixed, added: r.added, unchanged: r.same.length }, null, 1));
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}
