// Accept the built filled drawings as the baseline the parity test protects (owner, 2026-12-07: "yes accept it").
// Copies packages/icons/dist/svg/{16,24}/*-filled.svg to filled/baseline/. Run after a build; `--only a,b` re-accepts
// just those icons (after an owner-approved redraw).
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
const HERE = new URL(".", import.meta.url).pathname, DIST = join(HERE, "../../../../packages/icons/dist/svg");
const only = (i => i >= 0 ? process.argv[i + 1].split(",") : null)(process.argv.indexOf("--only"));
let n = 0;
for (const s of ["16", "24"]) { mkdirSync(join(HERE, "baseline", s), { recursive: true });
  for (const f of readdirSync(join(DIST, s)).filter(f => f.endsWith("-filled.svg") && (!only || only.includes(f.replace("-filled.svg", ""))))) { copyFileSync(join(DIST, s, f), join(HERE, "baseline", s, f)); n++; } }
console.log(`accepted ${n} drawings`);
