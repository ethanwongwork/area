// With a popup open in a modal, a press on the backdrop closes the popup alone and the next one the modal, one at a time
// as Escape does, and leaves focus where Escape does (owner, 2026-12-30, C7B-09). Fixture: fixtures/modal-popups.jsx.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const key = (...keys) => async (page, id) => { await page.eval(i => document.getElementById(i).focus(), id); for (const k of keys) await page.press(k); };
const click = selector => async (page, id) => page.click(selector ?? `#${id}`);
/** How each opens, and whether it is told (the browser's own select is not). */
const POPUPS = {
  popover: click(), menu: click(), context: async page => page.click("#context", { button: "right" }), custom: click(), filter: click(), combobox: key("ArrowDown"), tags: click(), date: click(), dates: click(),
  time: click("#time .area-time-field__trigger"), note: click(), native: click(),
};
const OPEN = ":is([popover]:popover-open, select:open)";
const shown = page => page.eval(s => ({ modal: !!document.querySelector("dialog:modal"), popups: document.querySelectorAll(`dialog ${s}`).length }), OPEN);
const focus = page => page.eval(() => { const a = document.activeElement; return a?.id || a?.closest("[id]")?.id || a?.localName; });
const outside = async page => { await page.click({ x: 12, y: 12 }); await page.settle(); };
const start = async (page, id) => {
  await page.click("#open"); await page.settle(); await POPUPS[id](page, id); await page.settle();
  must((await shown(page)).popups === 1, `${id} opened`); await page.eval(() => window.__log.splice(0));
};

behaviour("modal-popups", ({ it }) => {
  for (const family of ["dialog", "drawer", "confirm"]) {
    const options = { query: `?family=${family}` };
    for (const id of Object.keys(POPUPS))
      it(`${family}, ${id}: one press closes it alone, with focus where Escape leaves it; the next closes the modal`, async page => {
        await start(page, id); await page.press("Escape"); await page.settle();
        assert.deepEqual(await shown(page), { modal: true, popups: 0 }, "Escape closes it alone"); const left = await focus(page);
        await page.press("Escape"); await page.settle(); if ((await shown(page)).modal) await page.press("Escape"); await page.settle();
        must(!(await shown(page)).modal, "the modal closed");
        await start(page, id); await outside(page);
        assert.deepEqual(await shown(page), { modal: true, popups: 0 }); assert.equal(await focus(page), left);
        assert.deepEqual(await page.eval(() => window.__log), id === "native" ? [] : [[id, false]], "told once, and the modal not at all");
        await outside(page); assert.equal((await shown(page)).modal, family === "confirm");
        assert.deepEqual(await page.eval(() => window.__log.filter(([what]) => what === "modal")), family === "confirm" ? [] : [["modal", false]]);
      }, options);

    if (family !== "confirm") for (const [id, open] of Object.entries({ tip: page => page.eval(() => document.getElementById("tip").focus()), card: page => page.hover("#card") }))
      it(`${family}: a ${id === "tip" ? "Tooltip" : "Hover card"}, which a press doesn't open, is not in the way`, async page => {
        await page.click("#open"); await page.settle(); await page.press("Tab"); await open(page); await page.clock.tick(1000); await page.settle();
        must((await shown(page)).popups === 1, "it shows");
        await outside(page); assert.equal((await shown(page)).modal, false);
      }, options);
  }

  it("a popup closed by a press inside doesn't hold the next press on the backdrop", async page => {
    await start(page, "popover"); await page.click("#first"); await page.settle();
    assert.deepEqual(await shown(page), { modal: true, popups: 0 }); assert.equal(await focus(page), "first");
    await outside(page); assert.equal((await shown(page)).modal, false);
  });

  it("a press that ends in the modal, or began there, closes only the popup", async page => {
    await start(page, "popover");
    const inside = await page.rect("#first");
    await page.move(12, 12); await page.down(); await page.move(inside.cx, inside.cy); await page.up(); await page.settle(); assert.equal((await shown(page)).modal, true);
    await page.move(inside.cx, inside.cy); await page.down(); await page.move(12, 12); await page.up(); await page.settle(); assert.equal((await shown(page)).modal, true);
  });

  it("a list no press closes, opened by the page with focus elsewhere, doesn't hold the modal open", async page => {
    await page.click("#open"); await page.settle(); must((await shown(page)).popups === 1, "the list shows"); await outside(page); assert.equal((await shown(page)).modal, false);
  }, { query: "?shown" });
});
