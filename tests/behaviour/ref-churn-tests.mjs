// The ref-churn checks (fixtures/ref-churn.jsx), run by suites/refs.test.mjs on React 19 and suites/react18.test.mjs
// on React 18.3: a merged ref is attached once and stays attached while nothing it merges changes.
import assert from "node:assert/strict";
import { must } from "./suite.mjs";

export function refChurnTests(it) {
  it("a consumer's ref merged with a part's own is attached once and kept across re-renders (A3)", async page => {
    const before = await page.eval(() => JSON.parse(JSON.stringify(window.__refCalls)));
    for (const [name, calls] of Object.entries(before)) assert.deepEqual(calls, { node: 1, null: 0 }, `${name} on mount`);
    must(Object.keys(before).length >= 7, `every part reported a ref (${Object.keys(before)})`);
    for (let i = 0; i < 3; i++) await page.click("#rerender");
    must(await page.eval(() => document.querySelector("#ref-churn").dataset.renders) === "3", "re-rendered three times");
    assert.deepEqual(await page.eval(() => JSON.parse(JSON.stringify(window.__refCalls))), before, "no ref was detached and re-attached");
  });

  it("an indeterminate Checkbox stays indeterminate across re-renders, and the next render puts it back after a click (A3)", async page => {
    const mixed = () => page.eval(() => document.querySelector("#churn-checkbox").indeterminate);
    assert.equal(await mixed(), true, "on mount");
    await page.click("#rerender");
    assert.equal(await mixed(), true, "after a re-render");
    // A click clears the DOM property (the browser's own); the prop still says indeterminate, so the next render sets it.
    await page.click("#churn-checkbox");
    await page.click("#rerender");
    assert.equal(await mixed(), true, "after a click and a re-render");
  });
}
