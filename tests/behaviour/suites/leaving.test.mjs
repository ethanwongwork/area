// A surface that took focus gives it back when it closes with focus on nothing (C5A-27); a list that closes forgets the
// letters typed in it, and the chosen option chosen again calls nobody (C5A-22); a name is read once (C5A-28).
// Fixture: fixtures/leaving.jsx.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const TRIGGER = { zoom: "#zoom button", time: "#time .area-time-field__trigger", split: "#split .area-split-button__trigger", filter: "#filter button", date: "#date button", range: "#range button", menu: "#menu button", popover: "#popover button" };
const opened = page => page.eval(() => document.querySelectorAll(":popover-open").length);
const on = (page, sel) => page.eval(sel => document.activeElement === document.querySelector(sel), sel);

behaviour("leaving", ({ it }) => {
  for (const [id, trigger] of Object.entries(TRIGGER)) it(`${id}: a press on an empty part of the page gives focus back to the trigger; one on another control keeps it (C5A-27)`, async page => {
    await page.click(trigger); await page.settle();
    must(await opened(page) === 1, "it is open");
    must(!await on(page, trigger), "focus went in");
    await page.click({ x: 700, y: 700 }); await page.settle(); await page.frames(2);
    assert.equal(await opened(page), 0);
    assert.ok(await on(page, trigger), await page.eval(() => document.activeElement.outerHTML.slice(0, 80)));
    await page.click(trigger); await page.settle();
    await page.eval(() => document.querySelector("#other").scrollIntoView({ block: "nearest" }));
    const at = await page.eval(() => { const el = document.querySelector("#other"); el.style.cssText = "position:fixed;left:700px;top:20px"; const r = el.getBoundingClientRect(); return { x: r.x + 5, y: r.y + 5 }; });
    await page.click(at); await page.settle(); await page.frames(2);
    assert.ok(await on(page, "#other"), "another control keeps the focus pressed into it");
  });

  it("a Context menu closed by a press on nothing gives focus back where it was (C5A-27)", async page => {
    await page.eval(() => document.querySelector("#context").focus());
    await page.click("#context", { button: "right" }); await page.settle();
    must(await opened(page) === 1, "it is open");
    await page.click({ x: 700, y: 700 }); await page.settle();
    assert.ok(await on(page, "#context"));
  });

  for (const id of ["combo", "tags"]) it(`${id}: a field whose focus never left it is simply left (C5A-27)`, async page => {
    await page.click(`#${id} input`); await page.press("ArrowDown"); await page.settle();
    await page.click({ x: 700, y: 700 }); await page.settle(); await page.frames(2);
    assert.ok(await page.eval(() => document.activeElement === document.body));
  });

  it("a list that closed starts the next run of letters afresh (C5A-22)", async page => {
    await page.eval(() => document.querySelector("#select button").focus());
    for (const key of ["b", "b", "Escape", "d"]) await page.press(key);
    assert.deepEqual(await page.eval(() => [document.querySelector("#select button").getAttribute("aria-expanded"), document.querySelector("#select [data-highlighted]")?.textContent]), ["true", "Delta"]);
    for (const trigger of [TRIGGER.menu, TRIGGER.split]) {
      await page.eval(sel => document.querySelector(sel).focus(), trigger);
      await page.press("ArrowDown"); await page.settle(); await page.press("b"); await page.press("Escape");
      await page.press("ArrowDown"); await page.settle(); await page.press("d");
      assert.equal(await page.eval(() => document.activeElement.textContent), "Delta", trigger);
      await page.press("Escape");
    }
  });

  it("the chosen option chosen again changes nothing and calls nobody (C5A-22)", async page => {
    await page.click("#select button"); await page.press("Enter");
    await page.click("#combo input"); await page.press("ArrowDown"); await page.press("Enter");
    assert.deepEqual(await page.eval(() => [window.__calls, document.querySelector("#combo input").value]), [[], "Alpha"]);
    await page.press("ArrowDown"); await page.press("ArrowDown"); await page.press("Enter");
    assert.deepEqual(await page.eval(() => window.__calls), ["beta"]);
  });

  it("a Time field's list button is named and not described by its own name (C5A-28)", async page => {
    assert.deepEqual(await page.eval(() => { const at = document.querySelector("#time .area-time-field__trigger"); return [at.getAttribute("aria-label"), at.getAttribute("aria-describedby")]; }), ["Choose a time", null]);
  });
});
