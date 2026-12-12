// Filled parity: the baseline is docs/research/icon-system-2026-12-03/filled/baseline (the owner accepted the filled
// set on 2026-12-07; before that it was HEAD 8d1149ef's drawings in icon-audit-2026-11-26/filled4/head). Every icon in
// the baseline must build, as one flat path, to that drawing at 16 and 24: mean absolute coverage difference ≤ 0.004
// and no connected differing region over 0.15 u² (raster.mjs at 16 samples per unit). A redraw the owner approves is
// re-accepted with filled/accept-baseline.mjs --only <names>. Needs a build (dist/svg).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { compare, passes } from "../scripts/audit/filled/parity.mjs";

const ROOT = new URL("..", import.meta.url).pathname, BASE = join(ROOT, "../../docs/research/icon-system-2026-12-03/filled/baseline");
const DIST = join(ROOT, "dist/svg");
const read = p => readFileSync(p, "utf8");
test("filled parity: every icon draws the accepted filled drawing, flat", { skip: (!existsSync(join(DIST, "16")) || !existsSync(join(BASE, "16"))) && "no build or no baseline" }, () => {
  const fails = [];
  let n = 0;
  for (const s of [16, 24]) for (const f of readdirSync(join(BASE, String(s))).filter(f => f.endsWith("-filled.svg"))) {
    const cur = join(DIST, String(s), f), name = f.replace("-filled.svg", "");
    if (!existsSync(cur)) { fails.push(`${name} at ${s}: no built filled file`); continue; }
    const text = read(cur);
    assert.ok(!/<mask|<clipPath|stroke=/.test(text), `${name} at ${s}: the built filled file is one flat path`);
    const r = compare(text, read(join(BASE, String(s), f))); n++;
    if (!passes(r)) fails.push(`${name} at ${s}: mad ${r.mad.toFixed(4)}, largest differing region ${r.region.toFixed(3)} u² at ${r.regionAt}`);
  }
  assert.ok(n > 1000, `compared ${n} drawings`);
  assert.deepEqual(fails, []);
});
