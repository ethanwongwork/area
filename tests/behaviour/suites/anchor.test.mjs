// Anchored surfaces (system review 2026-12-22): the arrow points at its trigger where the surface had to shift, and a
// surface closes once its trigger has scrolled away (SF-43). Fixture: fixtures/anchor.jsx.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const shown = page => page.eval(() => [...document.querySelectorAll(":popover-open")].length);
/** An IntersectionObserver closes it, which tells when the browser is ready to: a busy one takes more than two frames. */
const closes = async page => { await page.waitFor(() => !document.querySelector(":popover-open")); await page.settle(); };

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
      await page.eval(() => { document.querySelector("#scroller").scrollTop = 700; });
      await closes(page);
      assert.equal(await page.eval(() => document.querySelector("#scroller").scrollTop), 700, "closing scrolled the trigger back");
    });
  });

  it("closes when the page scrolls its trigger out of the window, and focus returns to the trigger", async page => {
    await page.click("#menu"); await page.settle();
    must(await shown(page) === 1, "the menu opened");
    await page.eval(() => window.scrollTo(0, 900));
    await closes(page);
    assert.equal((await page.active()).id, "menu");
  });

  it("a popover starts on its field, never on the close before it; with only a close, on itself (SF-44)", async page => {
    for (const [trigger, wanted] of [["f1", "name-field"], ["f3", "loose-field"]]) {
      await page.click(`#${trigger}`); await page.settle();
      assert.equal((await page.active()).id, wanted);
      await page.press("Escape"); await page.settle();
      assert.equal((await page.active()).id, trigger);
    }
    await page.click("#f2"); await page.settle();
    assert.equal(await page.eval(() => document.activeElement.matches(".area-popover")), true);
    await page.press("Tab");
    assert.equal((await page.active()).name, "Close");
  }, { query: "?view=focus" });

  it("a hosted menu: Up from the menu lands last, a repeated letter cycles and a longer run stays (SF-44)", async page => {
    const name = async () => (await page.active())?.name;
    await page.eval(() => document.querySelector("#hosted").focus());
    await page.press("ArrowUp"); assert.equal(await name(), "Rename");
    await page.press("n"); assert.equal(await name(), "New file");
    await page.press("n"); assert.equal(await name(), "New folder");
    await page.press("n"); assert.equal(await name(), "New file");
    await page.clock.tick(1100);
    await page.press("n"); await page.press("e"); await page.press("w");
    assert.equal(await name(), "New folder");
  }, { query: "?view=focus" });

  for (const [name, field] of [["Color picker", "[aria-label^='Fill hex'], .area-color-picker__fields input"], ["Color field", "#field"]])
    it(`${name}: Escape cancels a draft and leaves the popover; with no draft it closes it (SF-47)`, async page => {
      await page.click("#d1"); await page.settle();
      const value = () => page.eval(f => document.querySelector(f).value, field);
      const start = await value();
      await page.eval(f => { const el = document.querySelector(f); el.focus(); el.select(); }, field);
      await page.press("End"); await page.press("Backspace");
      must(await value() !== start, "a draft");
      await page.press("Escape"); await page.settle();
      assert.equal(await value(), start);
      assert.equal(await shown(page), 1, "the first Escape is the draft's");
      await page.press("Escape"); await page.settle();
      assert.equal(await shown(page), 0, "with nothing to cancel, Escape closes the popover");
    }, { query: "?view=draft" });

  it("Color picker: an Enter that confirms an input method's text neither commits nor cancels (SF-45)", async page => {
    await page.click("#d1"); await page.settle();
    const field = ".area-color-picker__fields input";
    await page.eval(f => { const el = document.querySelector(f); el.focus(); el.select(); }, field);
    await page.press("End"); await page.press("Backspace"); await page.press("Backspace");
    await page.compose("か"); await page.press("Enter", { keyCode: 229 });
    assert.equal(await page.eval(f => document.querySelector(f).value.includes("か"), field), true);
  }, { query: "?view=draft" });
});
