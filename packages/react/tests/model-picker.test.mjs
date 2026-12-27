import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { ModelPicker, MANIFESTS } from "../dist/modules/index.js";

const models = [{ value: "fast", label: "Fast", description: "Quick replies" }, { value: "deep", label: "Deep", disabled: true }];

// packages/react/src/components/ModelPicker.tsx:34-37,58-70: named trigger/menu, native props, initial selection and disabled row.
test("ModelPicker renders a named menu button and single-choice rows", () => {
  for (const selected of [{}, { defaultValue: "deep" }, { value: "deep" }]) {
    const html = renderToString(h(ModelPicker, { models, label: "Model", heading: "Available models", id: "models", className: "custom", "aria-describedby": "help", ...selected }));
    const root = html.match(/<div[^>]*>/)[0];
    for (const attr of ['id="models"', 'aria-describedby="help"']) assert.ok(root.includes(attr));
    assert.match(root, /class="area-model-picker custom"/);
    const trigger = html.match(/<button[^>]*>/)[0];
    const target = trigger.match(/aria-controls="([^"]+)"/)[1];
    for (const attr of ['aria-haspopup="menu"', 'aria-expanded="false"', `aria-label="Model: ${selected.value || selected.defaultValue ? "Deep" : "Fast"}"`]) assert.ok(trigger.includes(attr));
    const menu = html.match(/<div[^>]*role="menu"[^>]*>/)[0];
    for (const attr of [`id="${target}"`, 'popover="auto"', 'aria-label="Model"']) assert.ok(menu.includes(attr));
    const rows = html.match(/<button[^>]*role="menuitemradio"[^>]*>/g);
    assert.equal(rows.length, 2);
    const checkedIndex = selected.value || selected.defaultValue ? 1 : 0;
    rows.forEach((row, i) => assert.ok(row.includes(`aria-checked="${i === checkedIndex}"`)));
    assert.match(rows[1], /disabled=""[^>]*data-disabled=""/);
    assert.match(html, /area-menu__label"><span class="area-menu__label-text">Available models/);
    assert.match(html, /area-menu__description">Quick replies/);
  }
});

// packages/react/src/components/ModelPicker.tsx:25,60: the trigger accepts the Button size family.
test("ModelPicker forwards every supported trigger size", () => {
  for (const size of MANIFESTS.button.variants.size) {
    const html = renderToString(h(ModelPicker, { models, size }));
    assert.ok(html.match(/<button[^>]*>/)[0].includes(`area-button--${size}`));
  }
});

test("ModelPicker opens and is disabled by its own props, as Menu and the pickers", () => {
  const trigger = props => renderToString(h(ModelPicker, { models, ...props })).match(/<button[^>]*>/)[0];
  assert.match(trigger({}), /aria-expanded="false"/);
  assert.doesNotMatch(trigger({}), /disabled=""/);
  for (const props of [{ open: true }, { defaultOpen: true }]) assert.match(trigger(props), /aria-expanded="true"/);
  assert.match(trigger({ open: false, defaultOpen: true }), /aria-expanded="false"/);
  // Disabled wins over open, and triggerProps.disabled still disables.
  for (const props of [{ disabled: true, open: true }, { disabled: true, defaultOpen: true }, { triggerProps: { disabled: true }, open: true }]) {
    assert.match(trigger(props), / disabled=""/);
    assert.match(trigger(props), /aria-expanded="false"/);
  }
  assert.doesNotMatch(trigger({ disabled: false, triggerProps: { disabled: true } }), / disabled=""/);
  // None of them reaches the wrapper.
  assert.doesNotMatch(renderToString(h(ModelPicker, { models, disabled: true, defaultOpen: true, onOpenChange() {} })).match(/<div[^>]*>/)[0], /open|disabled/i);
});

// No DOM here: the focus rule is read from the anchored menu's source (Overlays.tsx, AnchoredMenu).
test("a keyboard-opened menu lands on its checked radio row, so the picker opens on the current model", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("../src/components/Overlays.tsx", import.meta.url), "utf8");
  assert.match(source, /\[role='menuitemradio'\]\[aria-checked='true'\]/);
  assert.match(source, /entry\.current === "surface" \? surfaceNode\.current : chosen \?\?/);
});
