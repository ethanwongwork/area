// Theme as a scope (audit R3, 2026-12-15): `theme: "system"` follows the device's prefers-color-scheme with no script,
// by `color-scheme: light dark` over the light/dark pairs every colour already is; Light and Dark are as they were.
// The browser side (the system scope taking each preference's paint, and R4's kept selection) is the `theme` behaviour
// suite (tests/behaviour/suites/theme.test.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { Theme } from "../dist/modules/index.js";
import { AXIS_PRESETS, mergeAxes, themeAttributes } from "@area/tokens/config";

const css = readFileSync(new URL("../../styles/dist/area.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const axes = readFileSync(new URL("../../tokens/dist/css/axes.css", import.meta.url), "utf8");
const blocks = selector => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter(([, s]) => s.split(",").map(part => part.trim()).includes(selector)).map(([, s, body]) => ({ selectors: s.split(",").map(part => part.trim()), body }));
const scheme = body => /(?:^|;)\s*color-scheme:\s*([^;]+);/.exec(body)?.[1].trim();

test("R3: the theme setting takes light, dark and system", () => {
  assert.deepEqual([...AXIS_PRESETS.theme], ["light", "dark", "system"]);
  assert.equal(mergeAxes(undefined, { theme: "system" }).theme, "system");
  assert.equal(themeAttributes({ theme: "system" })["data-area-theme"], "system");
  assert.equal(mergeAxes(mergeAxes(undefined, { theme: "system" }), { accent: "teal" }).theme, "system", "a nested scope inherits system");
});

test("R3: Light, Dark and System share one block of paired colours, and each adds only its color-scheme", () => {
  const ids = ["light", "dark", "system"], schemes = { light: "light", dark: "dark", system: "light dark" };
  const of = Object.fromEntries(ids.map(id => [id, blocks(`[data-area-theme="${id}"]`)]));
  const shared = of.light[0];
  assert.deepEqual(shared.selectors, ids.map(id => `[data-area-theme="${id}"]`), "the three themes share the block of pairs");
  assert.equal(scheme(shared.body), undefined, "the shared block sets no color-scheme");
  assert.ok(shared.body.split(";").filter(d => d.trim().startsWith("--")).length > 1000, "the shared block holds the paired colours");
  // One block each beside the shared one, so none repeats the pairs (Dark did, 68 kB, until 2026-12-23).
  for (const id of ids) {
    assert.equal(of[id].length, 2, `${id}: the shared block and its own`);
    const own = of[id][1];
    assert.deepEqual(own.selectors, [`[data-area-theme="${id}"]`]);
    assert.deepEqual(own.body.split(";").map(d => d.trim()).filter(Boolean), [`color-scheme: ${schemes[id]}`], `${id}'s own rule sets only color-scheme`);
  }
  assert.doesNotMatch(css, /prefers-color-scheme/, "following the system needs no media query: color-scheme picks the side");
  assert.match(axes, /\[data-area-theme="light"\],\s*\[data-area-theme="dark"\],\s*\[data-area-theme="system"\] \{/);
});

test("R3: Theme writes data-area-theme=\"system\"", () => {
  const html = renderToString(h(Theme, { value: { theme: "system" } }, "Label"));
  assert.match(html, /data-area-theme="system"/);
  assert.throws(() => renderToString(h(Theme, { value: { theme: "auto" } })), /Unknown Area preset: theme=auto/);
});

test("R4: an inline value with the same settings gives the same scope; undefined axes are ignored", () => {
  const a = renderToString(h(Theme, { value: { theme: "dark", accent: "teal" } }));
  const b = renderToString(h(Theme, { value: { accent: "teal", theme: "dark", density: undefined } }));
  assert.equal(a, b);
  assert.equal(renderToString(h(Theme, {})), renderToString(h(Theme, { value: {} })));
});
