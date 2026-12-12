// The audit runner as functions, shared by audit.mjs (the CLI, --diff) and worklist.mjs. README.md has the contract.
//   loadChecks(wanted)            check modules from checks/, filtered by id or id/rule
//   runAudit(icons, opts)         { findings, timing, counts } with exceptions applied and twin copies marked
//   ruleKey(f)                    "check/rule" when the finding carries data.rule, else "check"
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { rasterize } from "./core.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const WEIGHTS = { error: 5, warn: 1, info: 0 };
const SEV = { error: 3, warn: 2, info: 1 };

/** A finding's sub-rule key: modules emit one check id with the rule in data.rule. */
export const ruleKey = f => f.data?.rule ? `${f.check}/${f.data.rule}` : f.check;

/** Check modules (every checks/*.mjs not starting with "_"). wanted: ids or id/rule keys ("radii", "radii/ladder");
 *  returns { checks, keep(f) } where keep filters findings to the wanted rules. */
export async function loadChecks(wanted = null) {
  const dir = join(HERE, "checks"), checks = [];
  const mods = [];
  for (const f of readdirSync(dir).filter(f => f.endsWith(".mjs") && !f.startsWith("_")).sort()) {
    const mod = (await import(pathToFileURL(join(dir, f)).href)).default;
    if (!mod?.id || typeof mod.run !== "function" || !["icon", "set"].includes(mod.scope)) throw new Error(`${f}: default export needs { id, title, scope: 'icon' | 'set', describe, run }`);
    mods.push(mod);
  }
  // optIn checks (filled: it needs a build) run only when --checks names them
  if (!wanted) return { checks: mods.filter(m => !m.optIn), keep: () => true };
  const sel = wanted.map(w => {
    const mod = mods.find(m => m.id === w) ?? mods.find(m => w.startsWith(m.id + "/"));
    if (!mod) throw new Error(`no check with id ${w}`);
    return { mod, rule: w === mod.id ? null : w.slice(mod.id.length + 1) };
  });
  for (const s of sel) if (!checks.includes(s.mod)) checks.push(s.mod);
  const whole = new Set(sel.filter(s => !s.rule).map(s => s.mod.id)), rules = new Set(sel.filter(s => s.rule).map(s => `${s.mod.id}/${s.rule}`));
  return { checks, keep: f => whole.has(f.check) || rules.has(ruleKey(f)) };
}

/** Exceptions: { "<check-id>" | "<check-id>/<rule>": { "<icon or pattern>": reason | { reason, values?, at? } } }; keys
 *  starting with $ are comments. An icon key may be a pattern: "*" for any run of characters ("shield*", "file-*"; "*"
 *  alone is every icon). An object entry narrows the exception to findings whose value is one of `values` (±1e-6) or
 *  whose point is within 0.01 of one of `at`, so a family-wide exception (the fold's 2.4 in every page icon) never hides
 *  another finding of the same rule in those icons. */
export function loadExceptions(file = join(HERE, "exceptions.json")) {
  const raw = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const glob = k => new RegExp("^" + k.split("*").map(x => x.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$");
  const entries = key => {
    if (key.startsWith("$") || !raw[key] || typeof raw[key] !== "object") return [];
    return Object.entries(raw[key]).filter(([k]) => !k.startsWith("$")).map(([k, v]) => ({ k, re: k.includes("*") ? glob(k) : null, v }));
  };
  const reasonOf = (e, f) => {
    if (typeof e.v === "string") return e.v;
    const { reason, values, at } = e.v ?? {};
    if (!values && !at) return reason ?? null;
    const val = typeof f?.value === "number" ? f.value : null, p = f?.where?.point;
    if (values && val !== null && values.some(x => Math.abs(x - val) < 1e-6)) return reason;
    if (at && p && at.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) <= 0.01)) return reason;
    return null;
  };
  const at = (key, icon, f) => {
    const es = entries(key);
    for (const e of es) if (!e.re && e.k === icon) { const r = reasonOf(e, f); if (r) return r; }
    for (const e of es) if (e.re && e.re.test(icon)) { const r = reasonOf(e, f); if (r) return r; }
    return null;
  };
  return {
    raw,
    /** The recorded reason for check (or check/rule) on icon, or null. get(check, icon, rule, finding) also tries
     *  check/rule; pass the finding so value- or point-scoped entries can match. */
    get: (check, icon, rule = null, f = null) => (rule ? at(`${check}/${rule}`, icon, f) : null) ?? (check.includes("/") ? at(check, icon, f) ?? at(check.split("/")[0], icon, f) : at(check, icon, f)),
  };
}

const r3 = v => Math.round(v * 1000) / 1000;
const valueKey = v => JSON.stringify(v, (k, x) => typeof x === "number" ? r3(x) : x);
/** Mark findings repeated on twin elements (core markTwins: a line copy and a fill copy of one outline). Findings of
 *  one rule at the same point with the same value on an element and its twin are one fault: the most severe is kept,
 *  the others get duplicateOf (the kept finding's index in `all`) and are left out of counts and ranking. */
export function markDuplicates(all, byName) {
  const groups = new Map();
  all.forEach((f, i) => {
    const el = f.where?.element, icon = byName.get(f.icon);
    if (el === null || el === undefined || !icon?.elements[el] || !f.where.point) return;
    const canon = icon.elements[el].twinOf ?? el;
    if (canon === el && !icon.elements.some(e => e.twinOf === el)) return;   // no twin involved
    const key = [f.icon, ruleKey(f), canon, f.where.point.map(r3).join(","), valueKey(f.value)].join("|");
    (groups.get(key) ?? groups.set(key, []).get(key)).push(i);
  });
  let n = 0;
  for (const idx of groups.values()) {
    if (new Set(idx.map(i => all[i].where.element)).size < 2) continue;
    const keepI = idx.reduce((a, b) => SEV[all[b].severity] > SEV[all[a].severity] ? b : a);
    const keptEl = all[keepI].where.element;
    for (const i of idx) if (i !== keepI && all[i].where.element !== keptEl) { all[i].duplicateOf = keepI; n++; }
  }
  return n;
}

/** Run checks over icons. Returns { findings, timing, counts, rules } (counts per check id, rules per check/rule; a
 *  twin duplicate counts only under `twins`). log: a function for progress lines (stderr by default). */
/*  only: icon names to report on. Set-scope checks still run over every icon passed (their medians, classes, families and
 *  set-level findings need the whole set: under --only they used to compare within the subset and invent findings, e.g.
 *  chat-pen "sits high", shield-plus's part identity); their findings are then filtered to `only`, and set-level findings
 *  (icon null) are dropped. Icon-scope checks run on `only` alone. */
export async function runAudit(icons, { checks, keep = () => true, exceptions = loadExceptions(), log = s => console.error(s), only = null } = {}) {
  const rasterCache = new Map();
  const byName = new Map(icons.map(i => [i.name, i]));
  const wanted = only ? new Set(only) : null;
  const subset = wanted ? icons.filter(i => wanted.has(i.name)) : icons;
  const ctx = {
    icons, byName, exceptions,
    /** Lazily cached rasterize(icon, opts). */
    raster(icon, opts = {}) {
      const key = `${icon.name}|${opts.scale ?? 8}|${opts.stroke ?? 1.25}|${opts.variant ?? "outline"}`;
      if (!rasterCache.has(key)) rasterCache.set(key, rasterize(icon, opts));
      return rasterCache.get(key);
    },
  };
  const all = [], timing = [];
  for (const check of checks) {
    const t = performance.now(), found = [];
    const add = (fs, iconName) => {
      for (const f of [fs].flat().filter(Boolean)) {
        if (!f.check) f.check = check.id;
        if (!f.icon && iconName) f.icon = iconName;
        if (!keep(f)) continue;
        if (wanted && !wanted.has(f.icon)) continue;
        const reason = f.icon ? exceptions.get(f.check, f.icon, f.data?.rule ?? null, f) : null;
        if (reason && f.severity !== "info") { f.originalSeverity = f.severity; f.severity = "info"; f.exception = reason; }
        found.push(f);
      }
    };
    if (check.scope === "icon") for (const icon of subset) add(await check.run(icon, ctx), icon.name);
    else add(await check.run(icons, ctx));
    const ms = performance.now() - t;
    timing.push({ id: check.id, ms });
    log?.(`  ${check.id.padEnd(20)} ${String(found.length).padStart(6)} findings  ${(ms / 1000).toFixed(2)} s`);
    all.push(...found);
  }
  const twins = markDuplicates(all, byName);
  const blank = () => ({ error: 0, warn: 0, info: 0, excepted: 0, twins: 0 });
  const counts = Object.fromEntries(checks.map(c => [c.id, blank()])), rules = {};
  for (const f of all) {
    const c = counts[f.check] ??= blank(), r = rules[ruleKey(f)] ??= blank();
    for (const x of [c, r]) { if (f.duplicateOf !== undefined) { x.twins++; continue; } x[f.severity]++; if (f.exception) x.excepted++; }
  }
  return { findings: all, timing, counts, rules, twins, ctx };
}

/** Weight of a finding for ranking (0 for excepted and twin duplicates). */
export const weight = f => f.exception || f.duplicateOf !== undefined ? 0 : WEIGHTS[f.severity];

/** Multiset match of two finding lists by icon + check/rule + position rounded to 0.01 ("-" without one):
 *  { fixed (only before), added (only after), same: [[before, after]] }. */
export function matchFindings(before, after) {
  const key = f => `${f.icon}|${ruleKey(f)}|${f.where?.point ? f.where.point.map(v => (Math.round(v * 100) / 100).toFixed(2)).join(",") : "-"}`;
  const pool = new Map();
  for (const f of before) (pool.get(key(f)) ?? pool.set(key(f), []).get(key(f))).push(f);
  const added = [], same = [];
  for (const f of after) { const p = pool.get(key(f)); if (p?.length) same.push([p.shift(), f]); else added.push(f); }
  return { fixed: [...pool.values()].flat(), added, same };
}
