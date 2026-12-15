// Interaction pass, 2026-12-15 (docs/research/quality-2026-12-11/interaction.md: C3, Q5, Q11, Q14, Q20). What the
// server renders; the behaviour in a browser is held by tests/behaviour/suites/forms, pickers, composer and
// editable-text.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { Combobox, CustomSelect, DatePicker, DateRangePicker, TagPicker, TimeField, ToggleGroup, ToggleGroupItem } from "../dist/modules/index.js";

const ITEMS = [{ value: "a", label: "Item one" }, { value: "b", label: "Item two" }];

test("Q5: Combobox, Tag picker and Custom select take one `loading` API: a busy listbox and a waiting loading row beside it", () => {
  const pickers = {
    combobox: h(Combobox, { "aria-label": "Person", items: ITEMS, loading: true, loadingText: "Searching", defaultOpen: true }),
    "tag picker": h(TagPicker, { "aria-label": "Tags", items: ITEMS, loading: true, loadingText: "Searching", defaultOpen: true }),
    "custom select": h(CustomSelect, { "aria-label": "Team", items: ITEMS, loading: true, loadingText: "Searching", defaultOpen: true }),
  };
  for (const [name, element] of Object.entries(pickers)) {
    const html = renderToString(element);
    assert.match(html, /<div[^>]*role="listbox"[^>]*aria-busy="true"/, `${name}: the listbox is busy`);
    // Menu's loading row: Spinner in the icon column, the words, waiting its short beat first (server and first render).
    assert.match(html, /<div class="area-menu__loading" role="presentation" data-waiting=""><span class="area-menu__icon" aria-hidden="true"><span[^>]*area-spinner[^>]*>[\s\S]*?<\/span><\/span><span class="area-menu__text">Searching<\/span><\/div>/, `${name}: the loading row`);
    // The row is not the listbox's: it comes before the listbox opens.
    assert.ok(html.indexOf("area-menu__loading") < html.indexOf('role="listbox"'), `${name}: the row sits before, outside, the listbox`);
    // The options it has stay listed.
    assert.equal((html.match(/role="option"/g) ?? []).length, 2, `${name}: options stay`);
  }
  // Not loading: no row, no busy state, the same markup as before for a select that never loads.
  for (const element of [h(Combobox, { "aria-label": "Person", items: ITEMS }), h(TagPicker, { "aria-label": "Tags", items: ITEMS }), h(CustomSelect, { "aria-label": "Team", items: ITEMS })]) {
    const html = renderToString(element);
    assert.doesNotMatch(html, /area-menu__loading|aria-busy/);
  }
  assert.match(renderToString(h(CustomSelect, { "aria-label": "Team", items: ITEMS })), /role="listbox"[^>]*popover="manual"/, "a select that never loads keeps its listbox as the popover");
  // While loading, the empty words wait.
  const empty = renderToString(h(Combobox, { "aria-label": "Person", items: [], loading: true, emptyText: "No people" }));
  assert.doesNotMatch(empty, /No people/);
  // The field keeps Input's own loading Spinner (Combobox passed `loading` to Input before the list had a row).
  assert.match(empty, /<div class="area-input[^"]*"[^>]*data-loading=""/);
});

test("Q14: Tag picker's hint sits beside its listbox and describes the field; the use's own description is kept", () => {
  const html = renderToString(h(TagPicker, { "aria-label": "Tags", items: ITEMS, hint: "Select a tag", "aria-describedby": "help" }));
  const input = html.match(/<input[^>]*role="combobox"[^>]*>/)[0];
  const ids = input.match(/aria-describedby="([^"]+)"/)[1].split(" ");
  assert.equal(ids[0], "help");
  assert.match(html, new RegExp(`<div id="${ids[1]}" class="area-menu__label area-tag-picker__hint" role="presentation"><span class="area-menu__label-text">Select a tag</span></div><div id="[^"]+" role="listbox"`));
  const none = renderToString(h(TagPicker, { "aria-label": "Tags", items: ITEMS, hint: null }));
  assert.doesNotMatch(none.match(/<input[^>]*role="combobox"[^>]*>/)[0], /aria-describedby/);
});

test("C3: pickers whose value no native control holds carry an unnamed hidden required value, only with `required`", () => {
  const cases = {
    "custom select": [h(CustomSelect, { "aria-label": "Team", items: ITEMS, required: true }), ""],
    "custom select, chosen": [h(CustomSelect, { "aria-label": "Team", items: ITEMS, required: true, defaultValue: "a" }), "a"],
    "tag picker": [h(TagPicker, { "aria-label": "Tags", items: ITEMS, required: true, defaultValue: ["a", "b"] }), "a b"],
    "date picker": [h(DatePicker, { "aria-label": "Date", required: true, defaultValue: "2026-12-15" }), "2026-12-15"],
    "date range picker": [h(DateRangePicker, { "aria-label": "Dates", required: true, defaultValue: { start: "2026-12-01", end: "2026-12-05" } }), "2026-12-01/2026-12-05"],
    "time field": [h(TimeField, { "aria-label": "Time", required: true, hourCycle: 24, defaultValue: "09:30" }), "09:30"],
    "toggle group": [h(ToggleGroup, { "aria-label": "Style", required: true, defaultValue: ["bold"] }, h(ToggleGroupItem, { value: "bold" }, "Bold")), "bold"],
  };
  for (const [name, [element, value]] of Object.entries(cases)) {
    const html = renderToString(element);
    const proxy = html.match(/<input class="area-required-value"[^>]*>/)?.[0];
    assert.ok(proxy, `${name}: has a hidden required value`);
    for (const attr of ['tabindex="-1"', 'aria-hidden="true"', 'required=""', `value="${value}"`]) assert.ok(proxy.includes(attr), `${name}: ${attr}`);
    assert.doesNotMatch(proxy, /name=/, `${name}: submits nothing itself`);
  }
  for (const element of [h(CustomSelect, { "aria-label": "Team", items: ITEMS }), h(DatePicker, { "aria-label": "Date" }), h(ToggleGroup, { "aria-label": "Style" }, h(ToggleGroupItem, { value: "bold" }, "Bold"))])
    assert.doesNotMatch(renderToString(element), /area-required-value/);
  // The tag picker's text field is no longer `required` itself (it held no tags, so a filled picker never submitted).
  assert.doesNotMatch(renderToString(h(TagPicker, { "aria-label": "Tags", items: ITEMS, required: true })).match(/<input[^>]*role="combobox"[^>]*>/)[0], /required=""/);
  // The hidden value takes no room and draws nothing.
  const css = readFileSync(new URL("../../styles/src/base.css", import.meta.url), "utf8");
  const rule = css.match(/\.area-required-value \{([^}]*)\}/)?.[1] ?? "";
  for (const declaration of ["position: absolute", "opacity: 0", "pointer-events: none"]) assert.ok(rule.includes(declaration), declaration);
});

test("C3: Toggle group submits each pressed value under its name, and nothing without one", () => {
  const html = renderToString(h(ToggleGroup, { "aria-label": "Style", name: "style", defaultValue: ["bold", "italic"] },
    h(ToggleGroupItem, { value: "bold" }, "Bold"), h(ToggleGroupItem, { value: "italic" }, "Italic")));
  assert.deepEqual([...html.matchAll(/<input type="hidden" name="style" value="([^"]+)"\/?>/g)].map(m => m[1]), ["bold", "italic"]);
  assert.doesNotMatch(renderToString(h(ToggleGroup, { "aria-label": "Style", defaultValue: ["bold"] }, h(ToggleGroupItem, { value: "bold" }, "Bold"))), /<input/);
});

test("Q11: Command palette's step chevron and Back mirror in right-to-left", () => {
  const css = readFileSync(new URL("../../styles/src/components/command-palette.css", import.meta.url), "utf8");
  assert.match(css, /\.area-command-palette:dir\(rtl\) :is\(\.area-command-palette__more, \.area-command-palette__back\) > svg \{ scale: -1 1; \}/);
});

test("Q20: Composer says how many files a drop or a paste added", () => {
  const source = readFileSync(new URL("../src/components/Composer.tsx", import.meta.url), "utf8");
  assert.match(source, /announce\(`\$\{count\} \$\{count === 1 \? "file" : "files"\} added`\)/);
  assert.equal((source.match(/announceFiles\(files\.length\)/g) ?? []).length, 2, "both the drop and the paste");
});
