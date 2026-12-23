import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { Radio, RadioGroup, MANIFESTS } from "../dist/modules/index.js";

for (const [axis, values] of Object.entries(MANIFESTS.radio.variants)) {
  for (const value of values) {
    // packages/styles/src/manifest.ts:245; packages/react/src/components/forms.tsx:287.
    test(`Radio ${axis}=${value} renders its manifest hook`, () => {
      const html = renderToString(h(Radio, { label: "Enable", ...(axis === "layout" ? { variant: "card" } : {}), [axis]: value }));
      const root = html.match(/<label\b[^>]*>/)?.[0];
      assert.ok(root, html);
      assert.ok(root.match(/class="([^"]*)"/)[1].split(" ").includes(`${MANIFESTS.radio.block}--${value}`), root);
    });
  }
}
for (const [axis, values] of Object.entries(MANIFESTS.radioGroup.variants)) {
  for (const value of values) {
    // packages/styles/src/manifest.ts:254; packages/react/src/components/forms.tsx:252.
    test(`RadioGroup ${axis}=${value} renders its manifest hook`, () => {
      const html = renderToString(h(RadioGroup, { label: "Options", [axis]: value }));
      const root = html.match(/<fieldset\b[^>]*>/)?.[0];
      assert.ok(root, html);
      assert.ok(root.match(/class="([^"]*)"/)[1].split(" ").includes(`${MANIFESTS.radioGroup.block}--${value}`), root);
    });
  }
}

// packages/react/src/components/forms.tsx:287: label wraps native input; description appends to aria-describedby.
test("Radio preserves native checked, disabled, form and naming props", () => {
  for (const checked of [false, true]) {
    const html = renderToString(h(Radio, { label: "Enable", description: "Optional", id: "option", className: "custom", "aria-label": "Enable feature", "aria-describedby": "help", "aria-invalid": true, disabled: true, name: "feature", value: "enabled", defaultChecked: checked }));
    const input = html.match(/<input[^>]*>/)[0];
    for (const attr of ['type="radio"', 'id="option"', 'aria-label="Enable feature"', 'aria-invalid="true"', 'disabled=""', 'name="feature"', 'value="enabled"']) assert.ok(input.includes(attr), attr);
    assert.equal(input.includes('checked=""'), checked);
    assert.match(html, /<label class="[^"]* custom" data-disabled=""/);
    const description = html.match(/area-choice-label__description" id="([^"]+)"/)[1];
    assert.ok(input.includes(`aria-describedby="help ${description}"`));
    assert.match(html, /area-choice-label__title">Enable<\/span>/);
  }
});

// packages/react/src/components/forms.tsx:235: native fieldset/legend and described validation slots.
test("RadioGroup names the fieldset and connects descriptions and errors", () => {
  const html = renderToString(h(RadioGroup, { label: "Options", description: "Choose", error: "Required", disabled: true, id: "options", className: "custom", "aria-label": "Feature options", "aria-describedby": "help" }, h(Radio, { label: "Enable" })));
  const fieldset = html.match(/<fieldset[^>]*>/)[0];
  for (const attr of ['id="options"', 'aria-label="Feature options"', 'disabled=""', 'aria-invalid="true"', 'data-invalid=""']) assert.ok(fieldset.includes(attr), attr);
  assert.match(fieldset, /class="[^"]* custom"/);
  // Always a radiogroup (Q9, interaction pass 2026-12-15); the use's own aria-label names it, not the legend.
  assert.match(fieldset, /role="radiogroup"/);
  assert.doesNotMatch(fieldset, /aria-labelledby/);
  assert.match(html, /<legend class="area-radio-group__legend" id="[^"]+">Options<\/legend>/);
  const ids = [...html.matchAll(/class="area-radio-group__(?:description|validation)" id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, 2);
  assert.ok(fieldset.includes(`aria-describedby="help ${ids.join(" ")}"`));
  assert.match(html, /area-radio-group__options"><label/);
});

// packages/react/src/components/forms.tsx:239-296: group selected value/name/disabled and explicit child overrides.
test("RadioGroup selects one native value and allows individual name and disabled overrides", () => {
  for (const selection of [{ defaultValue: "design" }, { value: "design" }]) {
    const html = renderToString(h(RadioGroup, { label: "Team", name: "team", disabled: true, ...selection }, h(Radio, { value: "design", label: "Design team" }), h(Radio, { value: "engineering", label: "Engineering team", name: "override", disabled: false })));
    const inputs = html.match(/<input[^>]*>/g);
    assert.equal(inputs.length, 2);
    for (const attr of ['name="team"', 'checked=""', 'disabled=""', 'value="design"']) assert.ok(inputs[0].includes(attr));
    assert.match(inputs[1], /name="override"/);
    assert.doesNotMatch(inputs[1], /disabled=|checked=/);
  }
});

test("Radio soft list puts its meta at the end, after the label", () => {
  const html = renderToString(h(Radio, { variant: "soft", layout: "list", label: "Essentials", caption: "The choices that change the most", meta: "14 questions" }));
  assert.match(html, /class="area-radio area-radio--soft area-radio--list area-radio--md"/);
  assert.match(html, /area-choice-label__title">Essentials[^]*<span[^>]*class="area-radio__meta">14 questions<\/span><\/label>/);
  // No meta, no element; layout only with a variant.
  assert.doesNotMatch(renderToString(h(Radio, { label: "One" })), /__meta/);
  assert.doesNotMatch(renderToString(h(Radio, { label: "One", layout: "list" })), /--list/);
});

test('a read-only RadioGroup is a radiogroup named by its legend, with aria-readonly and the read-only hook', () => {
  const html = renderToString(h(RadioGroup, { label: 'Answer', readOnly: true, value: 'a' }, h(Radio, { value: 'a', label: 'Item one', variant: 'soft', layout: 'list' })));
  // The shared spelling, data-read-only (2026-11-07, O2); the options carry it too. data-readonly is CSS-only now.
  assert.match(html, /<fieldset[^>]*role="radiogroup"[^>]*aria-readonly="true"[^>]*aria-labelledby="([^"]+)"[^>]*data-read-only=""/);
  assert.match(html, /<label class="area-radio[^"]*" data-read-only="">/);
  assert.doesNotMatch(html, /data-readonly/);
  const id = html.match(/aria-labelledby="([^"]+)"/)[1];
  assert.match(html, new RegExp(`<legend class="area-radio-group__legend" id="${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  assert.match(html, /<input[^>]*checked=""/);
  // Not read-only: still a radiogroup named by its legend (Q9, interaction pass 2026-12-15: aria-invalid and aria-required
  // aren't supported on a fieldset's group role), with no aria-readonly and no read-only hook.
  const plain = renderToString(h(RadioGroup, { label: 'Answer', value: 'a' }, h(Radio, { value: 'a', label: 'Item one' })));
  const plainId = plain.match(/<fieldset[^>]*role="radiogroup"[^>]*aria-labelledby="([^"]+)"/)[1];
  assert.match(plain, new RegExp(`<legend class="area-radio-group__legend" id="${plainId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  assert.doesNotMatch(plain, /aria-readonly|data-read-only/);
});

// Owner 2026-10-26, picture answers: "fix the text and radio alignment of the cards". inset.css sets the label and meta
// down to the control's centre, so a media card's row must align to its start: centring the items too dropped the text.
test("media cards keep a list row's alignment and draw the picture in a concentric 8px mat", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../../styles/src/components/choice.css", import.meta.url), "utf8");
  const block = css.slice(css.indexOf("Media: a picture choice"), css.indexOf("A group of previews or media cards"));
  assert.match(block, /\.area-radio--media-row\) \{[^}]*align-items: start;/);
  assert.doesNotMatch(block, /align-items: center/);
  assert.match(block, /--_media-mat: var\(--area-space-8\)/);
  assert.match(block, /border-radius: max\(var\(--area-radius-min\), calc\(var\(--area-radius-container\) - var\(--_media-mat\) \* var\(--area-radius-concentric\)\)\)/);
});

// Plan B1.1: the one frame prop. `surface` is the contained option; `card` stays a deprecated alias for one release.
test("Radio variant surface is the contained option, and the deprecated card draws the same class", () => {
  const html = renderToString(h(RadioGroup, { label: "Label", defaultValue: "a" }, h(Radio, { variant: "card", value: "a", label: "A" }), h(Radio, { variant: "surface", value: "b", label: "B" })));
  assert.equal((html.match(/area-radio--surface/g) || []).length, 2);
  assert.doesNotMatch(html, /area-radio--card/);
});

// Q9 (interaction audit 2026-12-11; interaction pass 2026-12-15): the group exposes its error and its requirement, and
// `required` reaches each native radio, so the browser's own check stops an empty submit.
test('RadioGroup exposes aria-invalid and aria-required on its radiogroup, and required on each radio', () => {
  const html = renderToString(h(RadioGroup, { label: 'Plan', error: 'Choose a plan', required: true, name: 'plan' }, h(Radio, { value: 'a', label: 'Item one' }), h(Radio, { value: 'b', label: 'Item two' })));
  const group = html.match(/<fieldset[^>]*>/)[0];
  for (const attr of ['role="radiogroup"', 'aria-invalid="true"', 'aria-required="true"', 'aria-labelledby="', 'aria-describedby="']) assert.ok(group.includes(attr), attr);
  const radios = html.match(/<input[^>]*type="radio"[^>]*>/g);
  assert.equal(radios.length, 2);
  for (const radio of radios) assert.match(radio, /required=""/);
  const plain = renderToString(h(RadioGroup, { label: 'Plan' }, h(Radio, { value: 'a', label: 'Item one' })));
  assert.doesNotMatch(plain, /aria-required|aria-invalid|required=""/);
});

test("Radio with a description is named by its title and described by the description, once (SF-34)", () => {
  const html = renderToString(h(Radio, { label: "Comments", description: "When someone comments", value: "c", meta: "3" }));
  const id = html.match(/area-choice-label__description" id="([^"]+)"/)[1];
  assert.ok(html.includes(`aria-labelledby="${id}-title ${id}-meta"`) && html.includes(`aria-describedby="${id}"`));
  assert.ok(html.includes(`<span id="${id}-title" class="area-choice-label__title">Comments`) && html.includes(`<span id="${id}-meta"`));
  assert.doesNotMatch(renderToString(h(Radio, { label: "Comments", value: "c" })), /aria-labelledby/, "a plain option keeps its native name");
  assert.doesNotMatch(renderToString(h(Radio, { label: "Comments", description: "x", "aria-label": "Mine", value: "c" })), /aria-labelledby/, "a name of its own is outranked");
});
