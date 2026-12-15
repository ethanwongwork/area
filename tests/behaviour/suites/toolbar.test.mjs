// Toolbar keyboard (Interaction pass, 2026-12-15; audit Q8). Fixture: fixtures/toolbar.jsx. A toolbar is one Tab stop
// and the arrows rove its items (Home and End to the ends, the vertical one on ↑ / ↓, mirrored in RTL); a text field in
// it keeps its caret keys: Home and End always, an arrow until the caret reaches the field's edge in its direction.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const focusedId = page => page.eval(() => document.activeElement?.id);
const caret = page => page.eval(() => [document.activeElement.selectionStart, document.activeElement.selectionEnd]);
const setCaret = (page, start, end = start) => page.eval((s, e) => document.activeElement.setSelectionRange(s, e), start, end);
async function toField(page) {
  await page.click("#before");
  await page.press("Tab");
  await page.press("ArrowRight"); await page.press("ArrowRight");
  must(await focusedId(page) === "find", "the arrows reached the field");
}

behaviour("toolbar", ({ it }) => {
  it("is one Tab stop; the arrows, Home and End rove its items", async page => {
    await page.click("#before");
    await page.press("Tab");
    await page.step("Tab enters on the first item", async () => assert.equal(await focusedId(page), "bold"));
    await page.press("ArrowRight");
    await page.step("→ Italic", async () => assert.equal(await focusedId(page), "italic"));
    await page.press("End");
    await page.step("End Share", async () => assert.equal(await focusedId(page), "share"));
    await page.press("Home");
    await page.step("Home Bold", async () => assert.equal(await focusedId(page), "bold"));
    await page.press("ArrowLeft");
    await page.step("← wraps to Share", async () => assert.equal(await focusedId(page), "share"));
    await page.press("Tab");
    await page.step("Tab leaves for the next toolbar", async () => assert.equal(await focusedId(page), "move"));
    await page.press("ArrowDown");
    await page.step("↓ in the vertical toolbar", async () => assert.equal(await focusedId(page), "frame"));
    await page.press("Tab", { modifiers: ["Shift"] });
    await page.step("Shift+Tab back returns to the last item", async () => assert.equal(await focusedId(page), "share"));
  });

  it("a text field keeps ← and → for its caret until the caret is at its edge", async page => {
    await toField(page);
    await setCaret(page, 2);
    await page.press("ArrowRight");
    await page.step("→ moves the caret", async () => { assert.equal(await focusedId(page), "find"); assert.deepEqual(await caret(page), [3, 3]); });
    await page.press("ArrowLeft"); await page.press("ArrowLeft");
    await page.step("← moves the caret", async () => { assert.equal(await focusedId(page), "find"); assert.deepEqual(await caret(page), [1, 1]); });
    await setCaret(page, 0);
    await page.press("ArrowLeft");
    await page.step("← at the start roves back", async () => assert.equal(await focusedId(page), "italic"));
    await page.press("ArrowRight");
    await setCaret(page, 5);
    await page.press("ArrowRight");
    await page.step("→ at the end roves on", async () => assert.equal(await focusedId(page), "share"));
  });

  it("a text field keeps Home and End, a selection keeps its arrows, and typing types", async page => {
    await toField(page);
    await setCaret(page, 2);
    await page.press("Home");
    await page.step("Home moves the caret", async () => { assert.equal(await focusedId(page), "find"); assert.deepEqual(await caret(page), [0, 0]); });
    await page.press("End");
    await page.step("End moves the caret", async () => { assert.equal(await focusedId(page), "find"); assert.deepEqual(await caret(page), [5, 5]); });
    await setCaret(page, 0, 5);
    await page.press("ArrowLeft");
    await page.step("← collapses the selection", async () => { assert.equal(await focusedId(page), "find"); assert.deepEqual(await caret(page), [0, 0]); });
    await page.press("End");
    await page.type("s");
    await page.step("typed", async () => assert.equal(await page.eval(() => document.querySelector("#find").value), "Drafts"));
  });

  it("in RTL, ← moves forward along the items", async page => {
    await page.click("#before");
    await page.press("Tab");
    await page.press("ArrowLeft");
    await page.step("← Italic", async () => assert.equal(await focusedId(page), "italic"));
    await page.press("ArrowRight");
    await page.step("→ Bold", async () => assert.equal(await focusedId(page), "bold"));
  }, { query: "?dir=rtl" });
});
