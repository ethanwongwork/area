// Field and picker details that show in the markup or the sheets (system review 2026-12-22, the fields and pickers batch).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString as render } from "react-dom/server";
import { ColorPicker, DateRangePicker, ListBox, ListBoxItem, NumberField, TimeField } from "../dist/modules/index.js";
import { glyphs } from "../src/components/glyphs.ts";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("Select's chevron and check are Glyph's paths at Glyph's line, at every type (PK-1, D-35)", () => {
  const css = read("../../styles/src/components/select.css"), axes = read("../../tokens/dist/css/axes.css");
  const masks = [...css.matchAll(/--_(chevron|checkmark|chevron-fallback):[^;]*?stroke-width='([\d.]+)'[^;]*?d='([^']+)'|--_(chevron|checkmark|chevron-fallback):[^;]*?d='([^']+)'[^;]*?stroke-width='([\d.]+)'/g)]
    .map(m => ({ at: m.index, name: m[1] ?? m[4], line: Number(m[2] ?? m[6]), d: m[3] ?? m[5] }));
  assert.equal(masks.length, 15, "three masks at five type sizes");
  for (const mask of masks) {
    const type = css.slice(0, mask.at).match(/--area-type-base: (\d+)\)/g)?.at(-1).match(/\d+/)[0] ?? "13";
    const block = axes.match(new RegExp(`\\[data-area-type="${type}"\\]\\s*\\{([^}]*)\\}`))[1];
    const want = Number(block.match(/--area-weight-icon:\s*([\d.]+)px/)[1]) * Number(block.match(/--area-type-icon-line:\s*([\d.]+)/)[1]);
    assert.equal(mask.d, glyphs[mask.name === "checkmark" ? "check" : "chevron-down"][0], mask.name);
    assert.ok(Math.abs(mask.line - want) < 0.002, `${mask.name} at type ${type}: ${mask.line}, Glyph draws ${want}`);
  }
});

test("Time field puts AM / PM where the locale does", () => {
  const order = locale => [...render(h(TimeField, { "aria-label": "t", hourCycle: 12, defaultValue: "21:30", locale })).matchAll(/role="spinbutton"[^>]*>([^<]*)</g)].map(m => m[1]);
  assert.deepEqual(order("en-US"), ["9", "30", "PM"]);
  assert.deepEqual(order("ko-KR"), ["오후", "9", "30"]);
  assert.equal(order("zh-TW")[1], "9");
});

test("Color picker's words take their translation (PK-22)", () => {
  const labels = { views: { grid: "Grille" }, view: "affichage", channels: { hue: "teinte", opacity: "opacité", saturation: "saturation", brightness: "luminosité" }, part: (picker, part) => `${part} de ${picker}`,
    area: (x, y) => `${x} et ${y}`, model: "modèle", restore: color => `Rétablir ${color}`, plane: "curseur 2D" };
  const html = render(h(ColorPicker, { label: "Fond", labels, views: ["spectrum", "grid"], preview: true }));
  for (const name of ["teinte de Fond", "opacité de Fond", "saturation et luminosité de Fond", "modèle de Fond", "affichage de Fond", "Rétablir #8D4DF3"]) assert.ok(html.includes(`aria-label="${name}"`), name);
  assert.ok(html.includes("Grille") && html.includes("Spectrum") && html.includes('aria-roledescription="curseur 2D"'));
  assert.ok(render(h(ColorPicker, { label: "Fill" })).includes('aria-label="Fill saturation and brightness" aria-valuetext="Saturation '), "the defaults read as before");
});

test("a chosen Date range preset wears the selected plate as well as the check (D-12)", () => {
  const week = { start: "2026-10-04", end: "2026-10-10" };
  const html = render(h(DateRangePicker, { "aria-label": "Trip", today: "2026-10-05", defaultValue: week, presets: [{ label: "This week", value: week }, { label: "Today", value: { start: "2026-10-05", end: "2026-10-05" } }] }));
  assert.match(html, /aria-pressed="true" data-selected=""/); assert.match(html, /aria-pressed="false"(?! data-selected)/);
});

test("List box draws an option's icon in Menu's slot (X-18); Number field's scrub is the grip glyph (I-05)", () => {
  assert.match(render(h(ListBox, { "aria-label": "l" }, h(ListBoxItem, { value: "a", icon: h("svg") }, "Option one"))), /<span class="area-menu__icon" aria-hidden="true"><svg><\/svg><\/span><span class="area-menu__text">Option one/);
  assert.match(render(h(NumberField, { "aria-label": "n", scrub: true })), /data-area-glyph="grip"/);
});
