// Floating surfaces and status, the 2026-12-23 pass: names shared with the other families, counts that fit their disc,
// and paints that read their role (system review; docs/specs/{popover,composer-menu,avatar,badge,meter}.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

const { Avatar, AvatarGroup, ComposerMenu, EmptyState, Meter, Popover, PopoverTitle, Presence, Toggletip } = await import("../dist/modules/index.js");
const css = name => readFileSync(new URL(`../../styles/src/components/${name}.css`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

test("PopoverTitle and EmptyState: headingLevel, its default and the earlier names (D-50)", () => {
  const title = props => renderToString(h(Popover, {}, h(PopoverTitle, props, "Title")));
  assert.match(title({}), /<h2 /); assert.match(title({ headingLevel: 4 }), /<h4 /); assert.match(title({ level: 3 }), /<h3 /);
  assert.match(title({ level: 3, headingLevel: 5 }), /<h5 /);
  assert.doesNotMatch(title({ headingLevel: false }), /<h\d/); assert.doesNotMatch(title({ level: false }), /<h\d/);
  const empty = props => renderToString(h(EmptyState, { title: "No results", ...props }));
  assert.match(empty({}), /<h2 /); assert.match(empty({ headingLevel: 4 }), /<h4 /); assert.match(empty({ titleAs: "h3" }), /<h3 /);
  assert.match(empty({ titleAs: "p" }), /<p class="area-empty-state__title"/);
});

test("ComposerMenu: emptyText, with emptyLabel as its alias (D-54)", () => {
  const menu = props => renderToString(h(ComposerMenu, { "aria-label": "Files", items: [], onSelect() {}, ...props }));
  assert.match(menu({}), />No results</); assert.match(menu({ emptyText: "No files" }), />No files</);
  assert.match(menu({ emptyLabel: "Old" }), />Old</); assert.match(menu({ emptyLabel: "Old", emptyText: "New" }), />New</);
});

test("AvatarGroup: the overflow draws at most +99 (+9 at xs), names the whole count and takes its avatars' size (D-49, ST-19)", () => {
  const group = (size, count, props = {}) => renderToString(h(AvatarGroup, { max: 2, ...props }, Array.from({ length: count + 2 }, (_, i) => h(Avatar, { key: i, size, fallback: "DT" }))));
  assert.match(group("md", 127), /127 more avatars/); assert.match(group("md", 127), />\+99</);
  assert.match(group("md", 99), />\+99</); assert.match(group("md", 12), />\+12</);
  assert.match(group("xs", 12), />\+9</); assert.match(group("xs", 12), /12 more avatars/);
  const overflow = html => html.match(/class="([^"]*area-avatar-group__overflow[^"]*)"/)[1];
  assert.match(overflow(group("sm", 3)), /area-avatar--sm/); assert.match(overflow(group(undefined, 3)), /area-avatar--md/);
  assert.match(overflow(group("sm", 3, { size: "lg" })), /area-avatar--lg/);
});

test("Presence: busy and out of office draws the return arrow, not Unknown's mark (ST-16)", () => {
  const mark = props => renderToString(h(Presence, props)).replace(/^<span[^>]*>/, "");
  assert.equal(mark({ status: "busy", outOfOffice: true }), mark({ status: "away", outOfOffice: true }));
  assert.notEqual(mark({ status: "busy", outOfOffice: true }), mark({ status: "unknown" }));
});

test("Meter: a listed part under half a percent reads <1%, and its name has its full text (ST-27)", () => {
  const html = renderToString(h(Meter, { label: "Storage", segments: [{ label: "Notes", value: 1 }, { label: "Files", value: 1e6 }] }));
  assert.match(html, /&lt;1%/); assert.doesNotMatch(html, />0%/); assert.match(html, /title="Notes"/);
});

test("Toggletip: open from the first render, its button says expanded (F-18)", () => {
  assert.match(renderToString(h(Toggletip, { content: "Note", open: true })), /aria-expanded="true"/);
  assert.match(renderToString(h(Toggletip, { content: "Note" })), /aria-expanded="false"/);
});

test("Badge presses on its paint's pressed role, and Modern's shadow draws no second edge (C-09, C-10, SF-13)", () => {
  const badge = css("badge");
  assert.match(badge, /:active:not\(:has\(\.area-badge__dismiss:active\)\) \{ background: var\(--_bg-pressed\)/);
  for (const tone of ["info", "success", "warning", "caution", "danger", "discovery"]) {
    assert.match(badge, new RegExp(`--_solid-pressed: var\\(--area-${tone}-solid-pressed\\)`));
    assert.match(badge, new RegExp(`--_surface-pressed: var\\(--area-${tone}-surface-active\\)`));
  }
  assert.match(badge, /--_surface-pressed: var\(--area-bg-mark-pressed\)/);
  // A gray link's muted words were 4.22:1 on its pressed plate in light: they take the text ink there (P3-12).
  assert.match(badge, /\.area-badge--color:where\(\.area-badge--neutral\) \{ --_fg-pressed: light-dark\(var\(--area-fg-default\), var\(--_fg\)\)/);
  assert.match(badge, /color: var\(--_fg-pressed, var\(--_fg\)\)/);
  assert.match(badge, /var\(--area-shadow-control-framed\)/); assert.doesNotMatch(badge, /var\(--area-shadow-control\)/);
  assert.doesNotMatch(badge, /currentColor (12|20)%/);
});
