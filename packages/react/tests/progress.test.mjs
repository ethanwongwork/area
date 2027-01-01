import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { readFileSync } from "node:fs";
import { Meter, Progress, Spinner, MANIFESTS } from "../dist/modules/index.js";

for (const [axis, values] of Object.entries(MANIFESTS.progress.variants)) {
  for (const value of values) {
    // packages/styles/src/manifest.ts:418; packages/react/src/components/primitives.tsx:416.
    test(`Progress ${axis}=${value} renders its manifest hook`, () => {
      const html = renderToString(h(Progress, { label: "Upload", value: 25, [axis]: value }));
      const root = html.match(/<div\b[^>]*>/)?.[0];
      assert.ok(root, html);
      assert.ok(root.match(/class="([^"]*)"/)[1].split(" ").includes(`${MANIFESTS.progress.block}--${value}`), root);
    });
  }
}

// packages/react/src/components/primitives.tsx:416-440: named progressbar, value bounds and bar child.
test("Progress serializes determinate value and native caller props", () => {
  const html = renderToString(h(Progress, { label: "Upload", value: 5, max: 20, id: "upload", className: "custom", "aria-describedby": "help", "aria-valuetext": "5 files" }));
  const root = html.match(/<div[^>]*>/)[0];
  for (const attr of ['role="progressbar"', 'aria-label="Upload"', 'aria-valuemin="0"', 'aria-valuemax="20"', 'aria-valuenow="5"', 'id="upload"', 'aria-describedby="help"', 'aria-valuetext="5 files"']) assert.ok(root.includes(attr));
  assert.match(root, /class="[^"]* custom"/);
  // The bar receives its percentage as --_progress-value (0-100); CSS translates it on the pixel grid (display.css).
  assert.match(html, /<div class="area-progress__bar" style="--_progress-value:25"><\/div><\/div>$/);
});

// packages/react/src/components/primitives.tsx:420-438: indeterminate omits current value and inline bar sizing.
test("Progress distinguishes indeterminate state from zero progress", () => {
  const pending = renderToString(h(Progress, { label: "Loading" }));
  assert.match(pending, /data-indeterminate=""/);
  assert.doesNotMatch(pending, /aria-valuenow|style=/);
  const zero = renderToString(h(Progress, { label: "Loading", value: 0 }));
  assert.match(zero, /aria-valuenow="0"/);
  assert.match(zero, /--_progress-value:0"/);
  assert.doesNotMatch(zero, /data-indeterminate/);
});

test("a bar with no range is empty, never full, and 0 draws nothing (SF-52)", () => {
  for (const props of [{ value: 0, max: 0 }, { value: 5, max: 0 }]) assert.match(renderToString(h(Progress, { label: "Upload", ...props })), /--_progress-value:0"/, JSON.stringify(props));
  assert.match(renderToString(h(Meter, { value: 3, min: 5, max: 5, "aria-label": "Seats" })), /--_progress-value:0"/);
  assert.match(renderToString(h(Spinner, { value: 0, max: 0, label: "Upload" })), /stroke-dasharray="0 200"/i);
  // The offset rounds away from the full bar, so a bar of a fractional width leaves no sliver at 0.
  assert.match(readFileSync(new URL("../../styles/src/components/progress.css", import.meta.url), "utf8"), /translate: calc\([^;]*round\(up, calc\(\(100 - var\(--_progress-value, 100\)\) \* 1%\), 1px\)\)/);
});
