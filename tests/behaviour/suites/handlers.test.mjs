// A family's own handlers and the ones given to it both run (system review 2026-12-22, SF-54, floating/F-17 to F-19).
// Fixture: fixtures/handlers.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const log = page => page.eval(() => window.__log);
const open = (page, name) => page.eval(n => document.querySelector(`[data-surface="${n}"]`).matches(":popover-open"), name);
const wait = async (page, ms) => { await page.clock.tick(ms); await page.settle(); };

behaviour("handlers", ({ it }) => {
  for (const name of ["tip", "card"]) it(`${name}: the surface's pointer handlers run, and it still stays open under the pointer and closes after`, async page => {
    await page.press("Escape"); await page.eval(() => document.getElementById("note").blur());
    await page.hover(`#${name}`); await wait(page, 1000);
    assert.equal(await open(page, name), true);
    await page.hover(`[data-surface="${name}"]`); await wait(page, 1000);
    assert.equal(await open(page, name), true, "held under the pointer");
    await page.move(2, 2); await wait(page, 1000);
    assert.equal(await open(page, name), false);
    assert.deepEqual(await log(page), [`${name}-enter`, `${name}-leave`]);
  });
  it("a trigger's own handler can keep a Hover card from opening", async page => {
    await page.hover("#held"); await wait(page, 1000);
    assert.equal(await open(page, "held"), false);
  });
  it("Popover: a key and a blur in the surface reach the handlers given", async page => {
    await page.click("#pop"); await page.settle(); await page.press("a"); await page.press("Escape"); await page.settle();
    assert.equal(await open(page, "pop"), false);
    const seen = await log(page);
    assert.ok(seen.includes("pop-key") && seen.includes("pop-blur"), JSON.stringify(seen));
  });
  it("Toggletip: opened from outside it says expanded, and one press closes it (F-18)", async page => {
    const expanded = () => page.eval(() => document.getElementById("note").getAttribute("aria-expanded"));
    assert.equal(await expanded(), "true");
    await page.click("#note"); await page.settle();
    assert.equal(await expanded(), "false");
    await page.click("#note"); await page.settle();
    assert.equal(await expanded(), "true");
    await page.click("#note"); await page.settle(); await page.move(2, 2); await wait(page, 1000);
    await page.hover("#note"); await wait(page, 1000);
    assert.equal(await expanded(), "false", "a preview on hover pins nothing");
  });
  it("Confirm dialog: id, data attributes, style, name and handlers reach the dialog (F-17)", async page => {
    await page.click("#ask"); await page.settle();
    assert.deepEqual(await page.eval(() => { const node = document.getElementById("confirm"); return [node.dataset.kind, node.style.outlineOffset, node.closest("dialog").getAttribute("aria-label"), node.closest("dialog").getAttribute("role")]; }), ["delete", "3px", "Delete", "alertdialog"]);
    await page.press("a");
    assert.deepEqual(await log(page), ["confirm-key"]);
  });
});
