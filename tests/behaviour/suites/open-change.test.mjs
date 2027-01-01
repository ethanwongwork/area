// onOpenChange(open, event) in every overlay and picker (K-10): the scenarios of ../open-change.mjs, and each family's own.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";
import { FAMILIES, FOCUS, log, openChange, pressOpen, rest, set, shown } from "../open-change.mjs";

behaviour("open-change", ({ it }) => {
  openChange(it, ["", "?held", "?strict", "?held&rtl"]);

  it("closed surfaces tell nothing: a pointer passing, a press, focus and blur", async page => {
    await page.hover("#tooltip"); await page.clock.tick(100); await page.move(2, 2); await page.clock.tick(1000);
    await page.hover("#hover"); await page.clock.tick(100); await page.move(2, 2); await page.clock.tick(1000);
    await page.click("#tooltip"); await page.eval(() => document.activeElement.blur());
    await page.eval(() => { const note = document.getElementById("toggletip"); note.dispatchEvent(new FocusEvent("focusin", { bubbles: true })); note.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); });
    await page.settle();
    assert.deepEqual(await log(page), []);
  });

  it("a press elsewhere closes, told once with an event", async page => {
    for (const name of ["popover", "menu", "split", "zoom", "model", "toggletip", "context", "combobox", "select", "tags", "date", "range", "time"]) {
      await pressOpen(page, name); await log(page);
      await page.move(1270, 790); await page.down(); await page.up(); await page.settle();
      const told = await log(page);
      assert.equal(told.length, 1, `${name}: ${JSON.stringify(told)}`); assert.equal(told[0][1], false); assert.ok(told[0][2], `${name} passes an event`);
      await rest(page);
    }
  }, { timeout: 60000 });

  it("a form reset closes a list and passes no event; a canceled one leaves it", async page => {
    for (const name of ["combobox", "select", "tags"]) {
      await pressOpen(page, name); await log(page);
      await page.eval(() => { window.__cancel = true; document.getElementById("form").reset(); }); await page.settle();
      assert.deepEqual(await log(page), [], `${name}, canceled`); assert.equal(await shown(page), 1, name);
      await page.eval(() => { window.__cancel = false; document.getElementById("form").reset(); }); await page.settle();
      assert.deepEqual(await log(page), [[name, false, null]]); assert.equal(await shown(page), 0, name);
      await rest(page);
    }
  });

  it("Confirm dialog: an action that ends closes with its press; one that ends after the dialog is gone tells nothing", async page => {
    const confirm = async () => { await page.eval(() => { window.__pending = true; }); await page.click("#confirm"); await page.settle(); await page.click("dialog[open] .area-dialog__footer .area-button:last-child"); await page.settle(); await log(page); };
    await confirm(); await page.eval(() => window.__settle()); await page.settle();
    assert.deepEqual(await log(page), [["confirm", false, "click"]]);
    await confirm(); await page.eval(() => { window.__unmount("confirm"); }); await page.settle(); await page.eval(() => window.__settle()); await page.settle();
    assert.deepEqual(await log(page), []);
  });

  it("Context menu: taken away between the press and its release, it tells nothing", async page => {
    await page.hover("#context"); await page.down("right");
    await page.eval(() => window.__unmount("context")); await page.up("right"); await page.settle();
    assert.deepEqual(await log(page), []);
  });

  for (const query of ["", "?held", "?later", "?held&rtl"]) it(`${query || "uncontrolled"}: Context menu opens at the pointer, and closing gives focus back`, async page => {
    await page.eval(() => document.getElementById("context").focus());
    const at = await page.rect("#context"); await pressOpen(page, "context"); await page.clock.tick(200); await page.settle();
    const menu = await page.rect(".area-context-menu__menu");
    const edge = query.includes("rtl") ? menu.x + menu.width : menu.x;
    assert.ok(Math.abs(edge - at.cx) <= 1 && Math.abs(menu.y - at.cy) <= 1, `the menu at ${edge}, ${menu.y}; the pointer at ${at.cx}, ${at.cy}`);
    await page.press("Escape"); await page.settle(); await page.clock.tick(200); await page.settle();
    assert.equal(await shown(page), 0); assert.equal(await page.eval(() => document.activeElement.id), "context");
  }, { query });

  for (const off of ["disabled", "readOnly"]) it(`${off}: no picker opens or says it did, by press, key or an open prop`, async page => {
    for (const name of ["combobox", "select", "tags", "date", "range"]) {
      const at = await page.rect(FOCUS[name] ?? FAMILIES[name].at);
      await page.move(at.cx, at.cy); await page.down(); await page.up(); await page.settle();
      await page.eval(s => document.querySelector(s).focus(), FOCUS[name] ?? FAMILIES[name].at); await page.press("ArrowDown"); await page.settle();
      await set(page, name, true);
      assert.deepEqual(await log(page), [], name); assert.equal(await shown(page), 0, name);
      await set(page, name, false);
    }
    assert.equal(await page.eval(() => document.querySelector(".area-time-field__trigger")), null);
  }, { query: `?held&off=${off}` });
});
