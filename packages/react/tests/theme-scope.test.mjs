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

test("R3: system writes color-scheme: light dark and shares Light's colours; Light and Dark keep theirs", () => {
  const light = blocks('[data-area-theme="light"]'), dark = blocks('[data-area-theme="dark"]'), system = blocks('[data-area-theme="system"]');
  assert.equal(light.length, 1, "one Light block");
  assert.ok(light[0].selectors.includes('[data-area-theme="system"]'), "System shares Light's block of paired colours");
  assert.equal(scheme(light[0].body), "light");
  assert.equal(dark.length, 1, "one Dark block");
  assert.equal(scheme(dark[0].body), "dark");
  // Light's and Dark's colours are the same pairs, so System, which reads Light's, paints Dark's under a dark preference.
  const pairs = body => body.split(";").map(d => d.trim()).filter(d => d.startsWith("--")).sort();
  assert.deepEqual(pairs(light[0].body), pairs(dark[0].body), "Light and Dark no longer write the same light/dark pairs");
  const own = system.filter(block => block.selectors.length === 1);
  assert.equal(own.length, 1, "System has one rule of its own");
  assert.equal(scheme(own[0].body), "light dark");
  assert.deepEqual(own[0].body.split(";").map(d => d.trim()).filter(Boolean), ["color-scheme: light dark"], "System's own rule sets only color-scheme");
  assert.ok(css.indexOf(own[0].body) > css.indexOf(dark[0].body), "System's color-scheme comes after Dark's, so it wins over Light's in the shared block");
  assert.doesNotMatch(css, /prefers-color-scheme/, "following the system needs no media query: color-scheme picks the side");
  assert.match(axes, /\[data-area-theme="light"\],\s*\[data-area-theme="system"\] \{/);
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
