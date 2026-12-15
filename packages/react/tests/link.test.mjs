import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString as render } from "react-dom/server";
import { readFileSync } from "node:fs";
import { Link, linkVariants } from "../dist/modules/index.js";

test("defaults to an inline link in the surrounding ink, with native anchor props", () => {
  const html = render(h(Link, { href: "/guide", title: "Guide" }, "usage guide"));
  assert.equal(html, '<a class="area-link area-link--inline area-link--inherit" href="/guide" title="Guide">usage guide</a>');
});

test("variant and ink map to modifiers; linkVariants serves a router's own anchor", () => {
  assert.match(render(h(Link, { href: "#", variant: "standalone", ink: "muted" }, "x")), /class="area-link area-link--standalone area-link--muted"/);
  assert.equal(linkVariants({ ink: "action" }, "extra"), "area-link area-link--inline area-link--action extra");
  assert.throws(() => linkVariants({ ink: "accent" }), /invalid ink=accent/);
});

test("external opens a new tab safely, shows the mark and announces it", () => {
  const html = render(h(Link, { href: "https://example.com", external: true }, "Help"));
  assert.match(html, /target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /Help<span class="area-sr-only"> \(opens in a new tab\)<\/span><span class="area-link__icon" aria-hidden="true"><svg[^>]*data-area-glyph="open" data-area-glyph-size="12"/);
});

test("an explicit target or rel wins over external's defaults; the label is renamable", () => {
  const html = render(h(Link, { href: "/x", external: true, target: "docs", rel: "noopener", newTabLabel: "(nouvel onglet)" }, "Docs"));
  assert.match(html, /target="docs" rel="noopener"/);
  assert.match(html, /\(nouvel onglet\)/);
});

test("ink blue: the link blue of product UI, with the variant's underline", () => {
  assert.match(render(h(Link, { href: "#", ink: "blue" }, "Learn more")), /class="area-link area-link--inline area-link--blue"/);
  assert.equal(linkVariants({ ink: "blue", variant: "standalone" }), "area-link area-link--standalone area-link--blue");
});

test("the 12px mark carries its 16px drawing and its 12px cut; base.css shows the cut where the xs slot is 12", () => {
  const svg = render(h(Link, { href: "https://example.com", external: true }, "Help")).match(/<svg[\s\S]*<\/svg>/)[0];
  assert.match(svg, /^<svg viewBox="0 0 16 16"/);
  assert.match(svg, /<g data-area-glyph-drawing="16"><path d="M7.5 2.5H3.5A1 /);
  assert.match(svg, /<g data-area-glyph-drawing="12" transform="scale\(1.3333333333333333\)"><path d="M5.5 2.5H3.5A1/);
  const css = readFileSync(new URL("../../styles/src/base.css", import.meta.url), "utf8");
  assert.match(css, /\[data-area-glyph-drawing="12"\] \{ opacity: var\(--_glyph-cut, var\(--area-type-icon-xs-cut, 1\)\); \}/);
});

test("as=\"button\": the same text as a native button, for a place with no address", () => {
  const html = render(h(Link, { as: "button", variant: "standalone", onClick() {} }, "Show all 12"));
  assert.equal(html, '<button type="button" class="area-link area-link--standalone area-link--inherit">Show all 12</button>');
  // Always a plain button: it never submits a form it sits in, and it keeps native props.
  assert.match(render(h(Link, { as: "button", type: "submit", disabled: true, "aria-expanded": false }, "More")), /<button type="button" disabled="" aria-expanded="false" class="area-link/);
});
