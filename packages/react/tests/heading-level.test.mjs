// One name for a heading's level, `headingLevel`, with each family's earlier prop kept as an alias (D-50, 2026-12-22).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

const { SectionHeading, Panel, PageHeader, ShortcutList, ReferenceList, LinkGroups } = await import("../dist/modules/index.js");
const cases = [
  ["SectionHeading", SectionHeading, 2, { level: 4 }], ["Panel", Panel, 2, { titleLevel: 4 }],
  ["PageHeader", PageHeader, 1, { titleAs: "h4" }], ["ShortcutList", ShortcutList, 3, { titleAs: "h4" }], ["ReferenceList", ReferenceList, 3, null], ["LinkGroups", LinkGroups, 2, { level: 4 }],
];
const level = html => Number(html.match(/<h([1-6])[ >]/)?.[1] ?? html.match(/aria-level="(\d)"/)?.[1]);
for (const [name, Part, start, alias] of cases) test(`${name}: headingLevel, its default and its alias`, () => {
  const render = props => level(renderToString(h(Part, { title: "Title", ...props })));
  assert.equal(render({}), start);
  assert.equal(render({ headingLevel: 5 }), 5);
  if (alias) { assert.equal(render(alias), 4); assert.equal(render({ ...alias, headingLevel: 5 }), 5); }
});
test("ShortcutList: titleAs p stays out of the outline", () => assert.match(renderToString(h(ShortcutList, { title: "Title", titleAs: "p" })), /<p id=/));
