// New and gone filled-audit warnings: this folder's data/findings.json against the 2026-12-02 baseline run.
import { readFileSync, writeFileSync } from "node:fs";
const R = new URL("../../", import.meta.url).pathname;
const load = p => JSON.parse(readFileSync(p, "utf8")).findings.filter(f => f.severity !== "info");
const cur = load(new URL("data/findings.json", import.meta.url).pathname), base = load(R + "icon-audit-2026-11-26/filled/data/findings.json");
const key = f => f.icon + " " + f.data.rule, count = l => l.reduce((m, f) => (m[key(f)] = (m[key(f)] ?? 0) + 1, m), {});
const c = count(cur), b = count(base), neu = [], gone = [];
for (const k in c) if ((c[k] ?? 0) > (b[k] ?? 0)) neu.push(k);
for (const k in b) if ((b[k] ?? 0) > (c[k] ?? 0)) gone.push(k);
const byRule = l => l.reduce((m, k) => { const [i, r] = k.split(" "); (m[r] ??= []).push(i); return m; }, {});
const out = { base: base.length, now: cur.length, new: byRule(neu), gone: byRule(gone), messages: Object.fromEntries(cur.filter(f => neu.includes(key(f))).map(f => [key(f), f.message])) };
writeFileSync(new URL("data/diff.json", import.meta.url).pathname, JSON.stringify(out, null, 1));
console.log("base", base.length, "now", cur.length); for (const [r, l] of Object.entries(out.new)) console.log("NEW", r, l.length, l.join(" ")); for (const [r, l] of Object.entries(out.gone)) console.log("GONE", r, l.length, l.join(" "));
