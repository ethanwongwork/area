// A scroll region is a Tab stop only while it has something to scroll, and it has a name (system review 2026-12-22,
// SF-49). Fixture: fixtures/scroll.jsx. Real Tab presses from the first button to the last.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

behaviour("scroll", ({ it }) => {
  it("Tab stops at what scrolls, each named, and at nothing that doesn't", async page => {
    await page.eval(() => document.querySelector("#start").focus());
    const seen = [];
    for (let i = 0; i < 20; i++) {
      await page.press("Tab");
      const at = await page.active();
      if (at.id === "end") break;
      // The page's own copy buttons and the chart's plot are stops of their own.
      if (at.tag === "button") continue;
      const size = await page.eval(() => { const r = document.activeElement.getBoundingClientRect(); return Math.min(r.width, r.height); });
      seen.push([at.name, at.role, size > 2]);
    }
    assert.deepEqual(seen.map(([name]) => name).filter(name => !/^Visits/.test(name)), ["Long area", "long.ts", "Deliveries 12", "Long diff"]);
    assert.ok(seen.filter(([name]) => /^Visits/.test(name)).length <= 1, JSON.stringify(seen));
    for (const [name, role, visible] of seen) { assert.ok(role && role !== "generic" && role !== "none", `${name}: ${role}`); assert.ok(visible, `${name} can be seen`); }
  });

  it("a region that starts to scroll becomes a stop, and one that stops stays focused until focus leaves", async page => {
    const area = "[aria-label='Short area']";
    const tab = () => page.eval(s => document.querySelector(s).getAttribute("tabindex"), area);
    assert.equal(await tab(), null);
    await page.eval(s => { document.querySelector(s).firstElementChild.style.blockSize = "300px"; }, area); await page.frames(4);
    assert.equal(await tab(), "0");
    await page.eval(s => { document.querySelector(s).focus(); document.querySelector(s).firstElementChild.style.blockSize = ""; }, area); await page.frames(4);
    assert.equal((await page.active()).name, "Short area");
    await page.press("Tab"); await page.frames(4);
    assert.equal(await tab(), null);
  });
});
