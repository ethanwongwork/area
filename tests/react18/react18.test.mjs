// npm run test:react18 (quality 2026-12-11, R2). @area/react declares React "^18.3 || ^19"; the workspace installs 19.
// render.mjs server-renders every export (no props) plus the trigger families with a consumer's ref, once on React
// 18.3 (tests/react18/node_modules, through hooks.mjs) and once on the workspace's 19. On 18 each must render what it
// renders on 19, with no warning 19 doesn't also give; the version helpers must answer in 18's own terms.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../..", import.meta.url));
const run = major => JSON.parse(execFileSync(process.execPath, ["--import", "./tests/react18/hooks.mjs", "tests/react18/render.mjs"], {
  cwd: repo, encoding: "utf8", env: { ...process.env, AREA_REACT: major, NODE_ENV: "development" }, maxBuffer: 64 * 1024 * 1024,
}));
const on18 = run("18");
const on19 = run("19");
console.log(`react18: rendered ${Object.keys(on18.results).length} cases on React ${on18.version}, compared with React ${on19.version}`);

// useId's form differs by major (":R0:", "_R_0_", "«R0»", and "R0" where Area strips the colons); attribute order and
// case may differ (19 writes popoverTarget, 18 popovertarget; HTML reads both the same); 18 prefixes some errors with
// the API's name. Everything else must match.
const ids = /:[Rr][0-9A-Za-z]*:|_[Rr]_[0-9A-Za-z]*_|«[Rr][0-9A-Za-z]*»|(?<=["\s-])[Rr][0-9a-z]+(?=["\s-])/g;
const tags = html => html.replace(/<([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>/g, (_, tag, attrs, self) =>
  `<${tag}${[...attrs.matchAll(/\s+([^\s=>/]+)(?:="([^"]*)")?/g)].map(([, name, value = ""]) => ` ${name.toLowerCase()}="${value}"`).sort().join("")}${self}>`);
const normal = result => result.error ? { error: result.error.replace(/^React\.\w+\(\.\.\.\): /, "") } : { html: tags(result.html.replace(ids, "ID")) };
const warning = text => text.replace(/^Warning: /, "").replace(/%s/g, "").replace(/\s+/g, " ").trim();

test("resolves React 18.3 apart from the workspace's React 19", () => {
  assert.match(on18.version, /^18\.3\./);
  assert.match(on19.version, /^19\./);
});

test("every export and trigger case renders on 18 as on 19", () => {
  assert.ok(Object.keys(on18.results).length > 200, "expected every component export");
  const differ = Object.keys(on19.results).filter(name => JSON.stringify(normal(on18.results[name])) !== JSON.stringify(normal(on19.results[name])));
  assert.deepEqual(differ.map(name => ({ name, on18: normal(on18.results[name]), on19: normal(on19.results[name]) })), []);
  for (const name of ["Popover+trigger", "Menu+trigger", "Tooltip+trigger", "Toggletip+trigger", "HoverCard+trigger", "Dialog+trigger", "Drawer+trigger", "Skeleton+children"])
    assert.ok(on18.results[name].html, `${name} renders on 18: ${on18.results[name].error}`);
});

test("18 gives no warning that 19 doesn't (inert, popovertarget, refs, layout effects)", () => {
  const known = new Set(on19.warnings.map(warning));
  assert.deepEqual([...new Set(on18.warnings.map(warning))].filter(text => !known.has(text)), []);
});

test("the trigger and the background keep 18's attributes", () => {
  const skeleton = on18.results["Skeleton+children"].html;
  assert.match(skeleton, / inert=""/, "Skeleton's placeholder content is inert on 18");
  assert.match(on18.results["Menu+trigger"].html, / popovertarget="/, "Menu's trigger points at its menu on 18");
  assert.match(on18.results["Popover+trigger"].html, / popovertarget="/, "Popover's trigger points at its surface on 18");
  const routed = on18.results["LinkProvider+router"].html;
  assert.equal((routed.match(/<a data-router=""/g) ?? []).length, 2, "LinkProvider hands Nav item and Breadcrumb link to the router on 18");
  assert.match(routed, /<a class="area-link[^"]*" target="_blank"/, "an external Link stays <a> on 18");
});

test("childRef, inertProp and popoverTargetProp answer in each major's terms", () => {
  for (const { refs } of [on18, on19]) {
    assert.equal(refs.dom, true, "a DOM element's ref");
    assert.equal(refs.component, true, "a forwardRef component's ref");
    assert.equal(refs.none, true, "no ref");
    assert.equal(refs.inertOff, "{}");
  }
  assert.equal(on18.refs.inert, '{"inert":""}');
  assert.equal(on19.refs.inert, '{"inert":true}');
  assert.equal(on18.refs.popoverTarget, '{"popovertarget":"menu"}');
  assert.equal(on19.refs.popoverTarget, '{"popoverTarget":"menu"}');
});
