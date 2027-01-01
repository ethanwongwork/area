// A group doesn't render its items for a change they don't read (system review K-14). Fixture: fixtures/renders.jsx, four
// items a group, the same elements on every render, each counted.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

// Checkbox group and Property list aren't here: a Checkbox puts its `indeterminate` back as it renders, after a click has
// cleared it, and a Property list keys its rows afresh each time.
const ITEMS = ["AccordionItem", "Radio", "ToggleGroupItem", "AssetGridItem", "FileGridItem"];
const renders = page => page.eval(() => { const now = window.__renders; window.__renders = {}; return now; });
const told = page => page.eval(() => window.__told.splice(0));
const count = (seen, name) => seen[name] ?? 0;

behaviour("renders", ({ it }) => {
  it("the page rendering again renders no item", async page => {
    await renders(page);
    for (let i = 0; i < 3; i++) { await page.eval(() => window.__page()); await page.frames(); }
    const seen = await renders(page);
    assert.ok(count(seen, "ToggleGroup") >= 3, "the groups themselves rendered");
    assert.deepEqual(ITEMS.filter(item => count(seen, item)).map(item => `${item} ${seen[item]}`), []);
  });

  it("after that each still tells the page's latest callback, and shows its change", async page => {
    for (let i = 0; i < 2; i++) { await page.eval(() => window.__page()); await page.frames(); }
    await page.click("#accordion button"); await page.settle(); // its panel opens and moves the rest
    await page.click("#checkboxes label:has([value=b])"); await page.click("#radios label:has([value=b])");
    await page.click("#toggles button:nth-of-type(2)"); await page.click("#toggles button:nth-of-type(3)"); await page.settle();
    assert.deepEqual(await told(page), [["accordion", ["a"], 2], ["checkboxes", ["b"], 2], ["radios", "b", 2], ["toggles", ["b"], 2], ["toggles", ["b", "c"], 2]]);
    assert.deepEqual(await page.eval(() => [document.querySelector("#accordion button").ariaExpanded, document.querySelector("#checkboxes [value=b]").checked, document.querySelector("#radios [value=b]").checked,
      [...document.querySelectorAll("#toggles button")].map(button => button.getAttribute("aria-pressed"))]), ["true", true, true, ["false", "true", "true", "false"]]);
    await page.eval(() => document.querySelector("#files [data-value=b]").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })));
    assert.deepEqual(await told(page), [["files", "b"]]);
    await page.eval(() => document.querySelector("#rows button").focus()); await page.press("ArrowDown"); await page.settle();
    assert.deepEqual(await told(page), [["rows", 0, 1, 2]]);
  });

  it("focus entering and leaving a Toggle group renders no toggle", async page => {
    await page.eval(() => document.querySelector("#toggles").scrollIntoView({ block: "center" })); await page.settle(); await renders(page);
    await page.eval(() => document.querySelector("#toggles button").focus()); await page.settle();
    assert.equal(await page.eval(() => document.querySelector("#toggles").tabIndex), -1);
    await page.eval(() => document.activeElement.blur()); await page.settle();
    assert.equal(await page.eval(() => document.querySelector("#toggles").tabIndex), 0);
    assert.equal(count(await renders(page), "ToggleGroupItem"), 0);
  });

  it("a dragged row renders the rows once a place it reaches, not once a move", async page => {
    await page.eval(() => document.querySelector("#rows").scrollIntoView({ block: "center" })); await page.settle();
    const handle = await page.rect("#rows button");
    await page.move(handle.cx, handle.cy); await page.down(); await page.settle(); await renders(page);
    const last = await page.rect("#rows li:nth-of-type(4)");
    // Down past the three places on the way, then twelve moves over the last row's lower half, which are one.
    for (let i = 0; i < 12; i++) await page.move(handle.cx + i, last.y + last.height - 6 + (i % 3));
    await page.settle();
    assert.ok(count(await renders(page), "PropertyListItem") <= 4 * 4, "a move within a place rendered the rows");
    assert.ok(await page.eval(() => Boolean(document.querySelector("#rows .area-property-list__indicator"))));
    await page.up(); await page.settle();
    assert.deepEqual(await told(page), [["rows", 0, 3, 0]]);
  });
});
