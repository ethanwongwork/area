// LinkProvider (quality 2026-12-11, A1): every navigating part draws its anchor through one LinkAnchor, so an app's
// router link stands in for <a> for every in-app address, with exactly the props <a> gets. Without a provider the
// markup is unchanged; links that leave the app (a new tab, a download, a scheme or host, a place on the page, no
// address) stay a plain <a> whatever the provider.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h, forwardRef } from "react";
import { renderToString as render } from "react-dom/server";
import {
  Badge, BoardCard, BreadcrumbEllipsis, BreadcrumbLink, CardAction, CardLink, ChipLink, Citation, CodeBlock, Link,
  LinkProvider, Mention, NavItem, Pagination, ReferenceListItem, TableLink, TableOfContents, useLinkComponent,
} from "../dist/modules/index.js";

// A router's link as an app writes one: it renders an anchor, marked so the test can tell it from Area's own <a>.
const RouterLink = forwardRef(function RouterLink(props, ref) { return h("a", { "data-router": "", ...props, ref }); });
const routed = element => render(h(LinkProvider, { component: RouterLink }, element));
const count = html => (html.match(/<a data-router=""/g) ?? []).length;

// [name, element, how many of its anchors are in-app addresses]
const CASES = [
  ["Link", h(Link, { href: "/guide", title: "Guide" }, "Guide"), 1],
  ["Link standalone with a ref", h(Link, { href: "/guide", variant: "standalone", ref: () => {} }, "Guide"), 1],
  ["Nav item", h(NavItem, { href: "/home", current: true }, "Home"), 1],
  ["Breadcrumb link", h(BreadcrumbLink, { href: "/projects" }, "Projects"), 1],
  ["Breadcrumb's hidden pages", h(BreadcrumbEllipsis, { items: [{ label: "Two", href: "/two" }, { label: "Three", href: "/three" }] }), 2],
  ["Card link", h(CardLink, { href: "/item" }, "Item"), 1],
  ["Card action", h(CardAction, { href: "/item/edit" }, "Edit"), 1],
  ["Board card", h(BoardCard, { href: "/task/1", title: "Task" }), 1],
  ["Chip link", h(ChipLink, { href: "/topic" }, "Topic"), 1],
  ["Citation footnote", h(Citation, { variant: "footnote", label: "1", href: "/sources/1" }), 1],
  ["Mention", h(Mention, { kind: "page", href: "/docs/plan" }, "Plan"), 1],
  ["Badge link", h(Badge, { as: "a", href: "/status" }, "Live"), 1],
  // Previous is disabled on page 1 (no href); five pages and Next are addresses.
  ["Pagination", h(Pagination, { pageCount: 5, defaultPage: 1, getHref: n => `/page/${n}` }), 6],
  ["Table link", h(TableLink, { href: "/row/1" }, "Row"), 1],
  // Leaving the app, or staying on the page: always <a>.
  ["Link external", h(Link, { href: "https://example.com", external: true }, "Help"), 0],
  ["Link mailto", h(Link, { href: "mailto:team@example.com" }, "Mail"), 0],
  ["Link tel", h(Link, { href: "tel:+100" }, "Call"), 0],
  ["Link to another host", h(Link, { href: "//cdn.example.com/a" }, "File"), 0],
  ["Link download", h(Link, { href: "/report.pdf", download: true }, "Report"), 0],
  ["Link new tab", h(Link, { href: "/guide", target: "_blank" }, "Guide"), 0],
  ["Link on the page", h(Link, { href: "#usage" }, "Usage"), 0],
  ["Citation pill (new tab)", h(Citation, { label: "Source", href: "/sources/1" }), 0],
  ["Nav item disabled (no href)", h(NavItem, { href: "/home", disabled: true }, "Home"), 0],
  ["Nav item inactive (no href)", h(NavItem, { href: "/home", inactive: true }, "Home"), 0],
  ["Table of contents", h(TableOfContents, { items: [{ id: "intro", label: "Intro" }] }), 0],
  ["Code block line links", h(CodeBlock, { code: "one\ntwo", linkLines: true }), 0],
  ["Reference list item", h(ReferenceListItem, { id: "ref-1", title: "Work", href: "https://example.com", backlinks: ["cite-1"] }), 0],
];

test("without a provider every navigating part renders the same <a> as with the default \"a\"", () => {
  for (const [name, element] of CASES) {
    const html = render(element);
    assert.equal(render(h(LinkProvider, { component: "a" }, element)), html, name);
    assert.doesNotMatch(html, /data-router/, name);
  }
});

test("with a provider each in-app anchor is the router's link, with exactly the props <a> had", () => {
  for (const [name, element, expected] of CASES) {
    const plain = render(element);
    const html = routed(element);
    assert.equal(count(html), expected, `${name}: ${html}`);
    // Take the router's mark away and the markup is the plain one: same attributes, same order, same children.
    assert.equal(html.replace(/<a data-router=""/g, "<a"), plain, name);
  }
});

test("a ref reaches the router's component", () => {
  const seen = [];
  const Recording = forwardRef(function Recording(props, ref) { seen.push(ref); return h("a", props); });
  const ref = { current: null };
  render(h(LinkProvider, { component: Recording }, h(NavItem, { href: "/a", ref }, "A"), h(Link, { href: "/b", ref }, "B"), h(CardLink, { href: "/c", ref }, "C")));
  assert.deepEqual(seen, [ref, ref, ref]);
});

test("useLinkComponent reads the provider, \"a\" without one", () => {
  const read = [];
  const Probe = () => { read.push(useLinkComponent()); return null; };
  render(h(Probe));
  render(h(LinkProvider, { component: RouterLink }, h(Probe)));
  assert.deepEqual(read, ["a", RouterLink]);
});
