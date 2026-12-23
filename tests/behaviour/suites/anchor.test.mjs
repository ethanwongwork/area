// Anchored surfaces (system review 2026-12-22): the arrow points at its trigger where the surface had to shift, and a
// surface closes once its trigger has scrolled away (SF-43). Fixture: fixtures/anchor.jsx.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const shown = page => page.eval(() => [...document.querySelectorAll(":popover-open")].length);

behaviour("anchor", ({ it }) => {
  it("a popover's arrow points at its trigger in a corner of the window, clear of the surface's corner", async page => {
    for (const id of ["c1", "c2", "c3", "c4", "c5"]) await page.step(`#${id}`, async () => {
      await page.click(`#${id}`); await page.settle();
      const m = await page.eval(id => {
        const surface = document.querySelector(".area-popover:popover-open"), arrow = surface.querySelector(".area-popover__arrow").getBoundingClientRect();
        const t = document.getElementById(id).getBoundingClientRect(), s = surface.getBoundingClientRect(), across = ["left", "right"].includes(surface.dataset.side);
        const mid = (r, axis) => axis === "x" ? r.x + r.width / 2 : r.y + r.height / 2;
        const axis = across ? "y" : "x", start = across ? s.top : s.left, size = across ? s.height : s.width;
        return { arrow: mid(arrow, axis) - start, trigger: mid(t, axis) - start, size, clear: Math.min(size / 2, parseFloat(getComputedStyle(surface).borderTopLeftRadius) + 16) };
      }, id);
      const wanted = Math.min(Math.max(m.trigger, m.clear), m.size - m.clear);
      assert.ok(Math.abs(m.arrow - wanted) <= 1.5, `the arrow stands at ${m.arrow}, the trigger at ${m.trigger}, of ${m.size}`);
      await page.press("Escape"); await page.settle();
    });
  }, { query: "?view=corners" });

  it("a tooltip's arrow points at its trigger in a corner, in either direction", async page => {
    for (const id of ["t1", "t2"]) await page.step(`#${id}`, async () => {
      await page.hover(`#${id}`); await page.clock.tick(300); await page.settle();
      const m = await page.eval(id => {
        const tip = document.querySelector(".area-tooltip:popover-open"), t = document.getElementById(id).getBoundingClientRect(), s = tip.getBoundingClientRect(), after = getComputedStyle(tip, "::after");
        return { arrow: s.left + tip.clientLeft + parseFloat(after.left) + 4, trigger: t.x + t.width / 2, left: s.left, right: s.right };
      }, id);
      assert.ok(Math.abs(m.arrow - m.trigger) <= 1.5 || m.arrow <= m.left + 13 || m.arrow >= m.right - 13, JSON.stringify(m));
      assert.ok(Math.abs(m.arrow - m.trigger) < 8, JSON.stringify(m));
      await page.move(600, 700); await page.clock.tick(1000); await page.settle();
    });
  }, { query: "?view=corners" });

  it("a popover with an arrow and no body, taller than its room, scrolls whole (SF-29)", async page => {
    await page.click("#c6"); await page.settle();
    const m = await page.eval(() => {
      const s = document.querySelector("#tall"), last = document.querySelector("#tall-end");
      last.scrollIntoView({ block: "nearest" });
      const r = last.getBoundingClientRect(), b = s.getBoundingClientRect();
      return { top: b.top, bottom: b.bottom, last: r.bottom, scrolled: s.scrollTop, arrow: getComputedStyle(s.querySelector(".area-popover__arrow")).display };
    });
    assert.ok(m.top >= 0 && m.bottom <= 800, JSON.stringify(m));
    assert.ok(m.scrolled > 0 && m.last <= m.bottom, JSON.stringify(m));
    assert.equal(m.arrow, "none");
  }, { query: "?view=corners" });

  const OPEN = {
    menu: page => page.click("#menu"), popover: page => page.click("#popover"), select: page => page.click("#select"), combobox: async page => { await page.click("#combobox"); await page.press("ArrowDown"); },
    tags: page => page.click("#tags"), date: page => page.click("#date"), split: page => page.click("#split .area-split-button__trigger, .area-split-button button:last-of-type"),
    toggletip: page => page.click("#toggletip"), hovercard: async page => { await page.hover("#hovercard"); await page.clock.tick(1000); },
  };
  for (const [id, open] of Object.entries(OPEN)) it(`${id}: closes when its trigger scrolls out of its scroller, and the page stays put`, async page => {
    await open(page); await page.settle();
    must(await shown(page) === 1, `${id} opened`);
    await page.step("scroll the trigger a little: still open", async () => {
      await page.eval(() => { document.querySelector("#scroller").scrollTop = 4; }); await page.settle();
      assert.equal(await shown(page), 1);
    });
    await page.step("scroll it away", async () => {
      await page.eval(() => { document.querySelector("#scroller").scrollTop = 700; }); await page.settle();
      assert.equal(await shown(page), 0);
      assert.equal(await page.eval(() => document.querySelector("#scroller").scrollTop), 700, "closing scrolled the trigger back");
    });
  });

  it("closes when the page scrolls its trigger out of the window, and focus returns to the trigger", async page => {
    await page.click("#menu"); await page.settle();
    must(await shown(page) === 1, "the menu opened");
    await page.eval(() => window.scrollTo(0, 900)); await page.settle();
    assert.equal(await shown(page), 0);
    assert.equal((await page.active()).id, "menu");
  });
});
