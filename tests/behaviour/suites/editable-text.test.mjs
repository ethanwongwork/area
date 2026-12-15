// Editable text (interaction audit 2026-12-11: no behaviour suite; Q2). Fixture: fixtures/editable-text.jsx.
// Keys that start, commit and cancel an edit, where focus goes after each, and the IME guards for Enter and Escape.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const log = page => page.eval(() => window.__log);
const field = page => page.eval(() => { const f = document.activeElement; return f?.localName === "input" ? { value: f.value, selected: f.selectionEnd - f.selectionStart } : null; });
const shown = (page, id) => page.eval(i => document.querySelector(`#${i} .area-editable-text__preview`).textContent, id);
const focus = (page, sel) => page.eval(s => document.querySelector(s).focus(), sel);

behaviour("editable-text", ({ it }) => {
  it("the text is one Tab stop, a button named by its label and value; a disabled one is skipped", async page => {
    await focus(page, "#before");
    await page.step("Tab", async () => { await page.press("Tab"); assert.deepEqual(await page.focusedNode(), { role: "button", name: "Layer name: Item one" }); });
    await page.step("Tab", async () => { await page.press("Tab"); assert.deepEqual(await page.focusedNode(), { role: "button", name: "Page title: Item two" }); });
    await page.step("Tab skips the disabled text", async () => { await page.press("Tab"); assert.equal((await page.active()).name, "After"); });
  });

  it("Enter starts an edit with the whole text selected; Enter commits and focus returns to the text", async page => {
    await focus(page, "#name .area-editable-text__preview");
    await page.step("Enter", async () => {
      await page.press("Enter"); await page.frames(2);
      assert.deepEqual(await field(page), { value: "Item one", selected: 8 });
      assert.deepEqual(await page.focusedNode(), { role: "textbox", name: "Layer name" });
    });
    await page.type("Item four");
    await page.step("Enter commits", async () => {
      await page.press("Enter"); await page.frames(2);
      assert.deepEqual(await log(page), ["editing:true", "editing:false", "value:Item four"]);
      assert.equal(await shown(page, "name"), "Item four");
      assert.deepEqual(await page.focusedNode(), { role: "button", name: "Layer name: Item four" });
    });
  });

  it("F2 starts an edit; Escape cancels it, keeps the old text and returns focus", async page => {
    await focus(page, "#name .area-editable-text__preview");
    await page.press("F2"); await page.frames(2);
    must((await field(page))?.value === "Item one", "F2 opened the field");
    await page.type("Changed");
    await page.step("Escape", async () => {
      await page.press("Escape"); await page.frames(2);
      assert.deepEqual(await log(page), ["editing:true", "editing:false"]);
      assert.equal(await shown(page, "name"), "Item one");
      assert.deepEqual(await page.focusedNode(), { role: "button", name: "Layer name: Item one" });
    });
  });

  it("leaving the field commits the edit; focus goes where it was sent", async page => {
    await page.click("#click .area-editable-text__preview"); await page.frames(2);
    must((await field(page))?.value === "Item two", "a click opened the field");
    await page.type("Item five");
    await page.step("click elsewhere", async () => {
      await page.click("#after"); await page.frames(2);
      assert.deepEqual(await log(page), ["title:Item five"]);
      assert.equal(await shown(page, "click"), "Item five");
      assert.equal((await page.active()).name, "After");
    });
  });

  it("Enter that confirms an input-method composition doesn't commit (C4)", async page => {
    await focus(page, "#name .area-editable-text__preview");
    await page.press("Enter"); await page.frames(2);
    await page.press("End");
    await page.compose("にほん");
    await page.step("Enter while composing (keyCode 229)", async () => {
      await page.press("Enter", { keyCode: 229 }); await page.commitComposition("日本"); await page.frames(2);
      assert.deepEqual(await log(page), ["editing:true"]);
      assert.equal((await field(page))?.value, "Item one日本");
    });
  });

  it("Escape that dismisses an input method's candidates doesn't cancel the edit (Q2)", async page => {
    await focus(page, "#name .area-editable-text__preview");
    await page.press("Enter"); await page.frames(2);
    await page.press("End");
    await page.compose("か");
    await page.step("Escape while composing (keyCode 229)", async () => {
      await page.press("Escape", { keyCode: 229 }); await page.commitComposition("か"); await page.frames(2);
      assert.deepEqual(await log(page), ["editing:true"], "the edit is still open");
      assert.equal((await field(page))?.value, "Item oneか");
    });
    await page.step("Enter commits the composed text", async () => {
      await page.press("Enter"); await page.frames(2);
      assert.deepEqual(await log(page), ["editing:true", "editing:false", "value:Item oneか"]);
    });
  });
});
