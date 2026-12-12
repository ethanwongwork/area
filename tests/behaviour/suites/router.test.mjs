// Router (quality 2026-12-11, A1): inside a LinkProvider, a click on a Nav item or a Breadcrumb link goes through the
// app's router link and the page is not loaded again. Fixture: fixtures/router.jsx.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

behaviour("router", ({ it }) => {
  for (const [name, selector, href] of [["Nav item", "#nav-projects", "/projects"], ["Breadcrumb link", "#crumb-projects", "/projects"], ["Nav item", "#nav-home", "/home"]]) {
    it(`${name} ${href}: the router's link navigates, the page doesn't reload`, async page => {
      must(await page.eval(s => document.querySelector(s)?.hasAttribute("data-router"), selector), `${selector} is the router's link`);
      const token = await page.eval(() => window.__token);
      await page.click(selector);
      await page.frames();
      assert.equal(await page.eval(() => window.__token), token, "the page was not loaded again");
      assert.deepEqual(await page.eval(() => window.__log), [href]);
      assert.equal(await page.eval(() => location.pathname), href);
      assert.equal(await page.eval(() => document.querySelector("#path").textContent), href);
    });
  }

  it("the current Nav item follows the router", async page => {
    await page.click("#nav-home");
    await page.frames();
    assert.equal(await page.eval(() => document.querySelector("#nav-home").getAttribute("aria-current")), "page");
  });
});
