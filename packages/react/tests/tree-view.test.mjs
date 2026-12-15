import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { TreeView } from "../dist/modules/index.js";

// Audit D-28: Tree view had no test file. Keyboard roving needs a DOM runner; these guard the
// ARIA tree the keys move through and the paint rules the audit found drifting.
const css = readFileSync(new URL("../../styles/dist/area.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const items = [{ id: "src", label: "src", children: [{ id: "a", label: "Item one" }] }, { id: "b", label: "Item two", disabled: true }];

test("Tree view is an ARIA tree with levels, positions and one tab stop", () => {
  const html = renderToString(h(TreeView, { "aria-label": "Files", items, defaultExpandedIds: ["src"], defaultSelectedIds: ["a"] }));
  assert.match(html, /role="tree"/);
  assert.match(html, /data-tree-id="src" aria-level="1" aria-posinset="1" aria-setsize="2" aria-expanded="true"/);
  assert.match(html, /data-tree-id="a" aria-level="2" aria-posinset="1" aria-setsize="1" aria-selected="true"/);
  assert.equal((html.match(/tabindex="0"/g) ?? []).length, 1);
});

test("a collapsed branch hides its children and reports aria-expanded=false", () => {
  const html = renderToString(h(TreeView, { "aria-label": "Files", items }));
  assert.match(html, /data-tree-id="src"[^>]*aria-expanded="false"/);
  assert.doesNotMatch(html, /data-tree-id="a"/);
});

test("rows rest in body ink, chevrons mirror in RTL, and selection outranks hover (audit D-3, D-4, D-13)", () => {
  assert.match(css, /\.area-tree-view \{[^}]*color: var\(--area-fg-default\)/);
  assert.match(css, /\[aria-expanded="false"\]:dir\(rtl\) \.area-tree-view__chevron svg \{ rotate: 90deg; \}/);
  assert.match(css, /\.area-tree-view \[role="treeitem"\]:hover:not\(\[data-disabled\], \[aria-current="page"\], \[aria-selected="true"\]\)/);
});

// File-tree density (owner 2026-10-30): size and guides on the root, a status letter that reads as its word.
test("TreeView size sm, guides and a row's status in the shared change words (components audit D6)", () => {
  const html = renderToString(h(TreeView, { "aria-label": "Files", size: "sm", guides: true, items: [
    { id: "a", label: "One", status: "added" }, { id: "m", label: "Two", status: "modified" }, { id: "d", label: "Three", status: "deleted" },
    { id: "u", label: "Four", status: "untracked" }, { id: "r", label: "Five", status: "renamed" },
  ] }));
  assert.match(html, /class="area-tree-view area-tree-view--navigation area-tree-view--sm area-tree-view--guides"/);
  for (const [status, letter, word] of [["added", "A", "Added"], ["modified", "M", "Modified"], ["deleted", "D", "Deleted"], ["untracked", "U", "Untracked"], ["renamed", "R", "Renamed"]]) {
    assert.match(html, new RegExp(`<span class="area-tree-view__status" data-status="${status}"><span aria-hidden="true">${letter}</span><span class="area-sr-only">${word}</span></span>`));
  }
  assert.doesNotMatch(renderToString(h(TreeView, { "aria-label": "Files", items: [{ id: "x", label: "X" }] })), /area-tree-view__status|--guides/);
  // `removed`, the deprecated spelling, arrives as `deleted`.
  assert.match(renderToString(h(TreeView, { "aria-label": "Files", items: [{ id: "x", label: "X", status: "removed" }] })), /data-status="deleted"><span aria-hidden="true">D<\/span><span class="area-sr-only">Deleted<\/span>/);
  for (const status of ["added", "modified", "deleted", "untracked", "renamed"]) assert.match(css, new RegExp(`\\.area-tree-view__status\\[data-status="${status}"\\]\\s*\\{\\s*color:\\s*var\\(--area-fg-change-${status}\\)`));
});

test("unseen is a dot apart from the status: the status keeps its ink (components audit D6)", () => {
  const html = renderToString(h(TreeView, { "aria-label": "Files", items: [{ id: "x", label: "X", status: "modified", unseen: true }] }));
  assert.match(html, /<span class="area-tree-view__unseen"><span class="area-sr-only">Unseen<\/span><\/span><span class="area-tree-view__status" data-status="modified">/);
  assert.match(css, /\.area-tree-view__unseen\s*\{[^}]*background-color:\s*var\(--area-accent-indicator\)/);
});

// TreeView.tsx stickyBranches (2026-11-01): a pinned box for the eye, ahead of the rows, hidden from assistive tech.
test("Sticky branches add a hidden pinned box and keep the rows a tree", () => {
  const html = renderToString(h(TreeView, { "aria-label": "Files", items, stickyBranches: true, defaultExpandedIds: ["src"] }));
  assert.match(html, /role="tree"[^>]*><div class="area-tree-view__pinned" aria-hidden="true"><\/div><div role="treeitem"/);
  assert.equal(renderToString(h(TreeView, { "aria-label": "Files", items })).includes("area-tree-view__pinned"), false);
  assert.match(css, /\.area-tree-view__pinned\s*\{[^}]*position:\s*sticky/);
});

// Interaction pass, 2026-12-15 (audit Q6): a checkbox tree is multiselectable; a navigation tree is not.
test("a checkbox tree is aria-multiselectable and exposes aria-checked", () => {
  const html = renderToString(h(TreeView, { "aria-label": "Layers", selectionMode: "checkbox", items, defaultSelectedIds: ["src"] }));
  assert.match(html, /role="tree" aria-multiselectable="true"/);
  assert.match(html, /data-tree-id="src"[^>]*aria-checked="true"/);
  assert.doesNotMatch(renderToString(h(TreeView, { "aria-label": "Files", items })), /aria-multiselectable/);
});

test("a row with actions is named by its label, described by its status, and its actions are not in its name", () => {
  // Interaction pass, 2026-12-15 (docs/specs/tree-view.md): the name was "Home Lock Hide"; the browser suite
  // tests/behaviour/suites/tree.test.mjs reads the computed name.
  const actions = h("button", { type: "button" }, "Lock");
  const html = renderToString(h(TreeView, { "aria-label": "Layers", items: [{ id: "home", label: "Home", actions, unseen: true, status: "modified" }, { id: "about", label: "About us" }] }));
  const [row] = html.match(/<div role="treeitem" data-tree-id="home"[^>]*>/);
  const [, labelId] = row.match(/aria-labelledby="([^"]+)"/);
  assert.match(html, new RegExp(`<span class="area-tree-view__label" id="${labelId}">Home</span>`));
  const described = row.match(/aria-describedby="([^"]+)"/)[1].split(" ");
  assert.deepEqual(described.map(id => html.match(new RegExp(`id="${id}">([^<]*)<`))[1]), ["Unseen", "Modified"]);
  assert.doesNotMatch(html.match(/<div role="treeitem" data-tree-id="about"[^>]*>/)[0], /aria-labelledby/, "a row without actions keeps its content as its name");
});
