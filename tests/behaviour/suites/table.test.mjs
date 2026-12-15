// Table keyboard and sort (Interaction pass, 2026-12-15; audit Q17). Fixture: fixtures/table.jsx. Each sort button is a
// Tab stop and presses with Enter and Space; aria-sort marks the sorted column alone, and the new order is said through
// the shared announcer ("Name, sorted ascending"), since the button's name doesn't change.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const said = page => page.eval(() => document.querySelector('[data-area-announcer="polite"]')?.textContent ?? "");
const sorts = page => page.eval(() => [...document.querySelectorAll("#table th")].map(th => th.getAttribute("aria-sort")));

behaviour("table", ({ it }) => {
  it("Tab reaches each sort button in turn, named by its heading", async page => {
    await page.click("#before");
    await page.press("Tab");
    await page.step("Name", async () => assert.deepEqual(await page.active().then(a => [a.role, a.name]), ["button", "Name"]));
    await page.press("Tab");
    await page.step("Size", async () => assert.deepEqual(await page.active().then(a => [a.role, a.name]), ["button", "Size"]));
    await page.press("Tab");
    await page.step("out of the table", async () => assert.equal((await page.active()).id, "after"));
  });

  it("Enter sorts, sets aria-sort on that column alone, and says the new order", async page => {
    await page.click("#before");
    await page.press("Tab");
    await page.press("Enter");
    await page.clock.tick(100);
    await page.step("ascending", async () => {
      assert.deepEqual(await sorts(page), ["ascending", null]);
      assert.equal(await said(page), "Name, sorted ascending");
      assert.deepEqual(await page.eval(() => [...document.querySelectorAll("#table tbody tr td:first-child")].map(td => td.textContent)), ["Item one", "Item three", "Item two"]);
    });
    await page.press("Enter");
    await page.clock.tick(100);
    await page.step("descending", async () => {
      assert.deepEqual(await sorts(page), ["descending", null]);
      assert.equal(await said(page), "Name, sorted descending");
      assert.equal((await page.active()).name, "Name");
    });
  });

  it("Space on another column moves the sort there and says so", async page => {
    await page.click("#before");
    await page.press("Tab"); await page.press("Enter");
    await page.press("Tab"); await page.press(" ");
    await page.clock.tick(100);
    await page.step("Size ascending", async () => {
      assert.deepEqual(await sorts(page), [null, "ascending"]);
      assert.equal(await said(page), "Size, sorted ascending");
      assert.deepEqual(await page.eval(() => window.__log), ["name:ascending", "size:ascending"]);
    });
  });
});
