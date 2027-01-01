// Toast and Toaster keyboard, focus and touch (Interaction pass, 2026-12-15; audit Q4). Fixture: fixtures/toast.jsx.
// F8 moves focus to the region and Escape there goes back; Escape on a focused toast dismisses it; focus in a dismissed
// toast goes to the next toast, else back where it was before the region, never to the page; a touch swipe toward the
// toaster's edge (the inline end) past 50 px dismisses a toast, a shorter or vertical one doesn't, and under reduced
// motion the toast stays in place while the finger moves.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const live = page => page.eval(() => document.querySelectorAll(".area-toaster__list > li:not([data-leaving])").length);
const focusInfo = page => page.eval(() => {
  const el = document.activeElement;
  const items = [...document.querySelectorAll(".area-toaster__list > li")];
  return { id: el?.id || el?.localName, label: el?.getAttribute("aria-label"), toast: items.indexOf(el?.closest("li")), leaving: !!el?.closest("li[data-leaving]") };
});
async function raise(page, ...messages) {
  for (const message of messages) await page.eval(m => window.__raise(m), message);
  await page.settle();
}
async function f8FromField(page) {
  await page.click("#field");
  await page.press("F8");
  must(await page.eval(() => document.activeElement?.matches(".area-toaster")), "F8 reached the region");
}
async function swipe(page, selector, dx, dy = 0, { mid } = {}) {
  const r = await page.rect(selector);
  const at = (x, y) => [{ x, y, id: 1, radiusX: 1, radiusY: 1, force: 1 }];
  await page.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(r.cx, r.cy) });
  for (let s = 1; s <= 8; s++) await page.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(r.cx + dx * s / 8, r.cy + dy * s / 8) });
  await page.frames(1);
  const during = mid ? await mid() : undefined;
  await page.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.frames();
  return during;
}

behaviour("toast", ({ it }) => {
  it("F8 moves focus to the region and Escape there returns it", async page => {
    await raise(page, "Saved");
    await f8FromField(page);
    await page.press("Escape");
    await page.step("back on the field", async () => assert.equal((await focusInfo(page)).id, "field"));
  });

  it("Escape on a focused toast dismisses it and focus goes to the next toast", async page => {
    await raise(page, "One", "Two", "Three");
    await f8FromField(page);
    await page.press("Tab");
    must((await focusInfo(page)).toast === 0, "on the first toast");
    await page.press("Escape");
    await page.step("the first leaves", async () => assert.equal(await live(page), 2));
    await page.step("focus on the next toast's dismiss button", async () => {
      const f = await focusInfo(page);
      assert.equal(f.label, "Dismiss notification");
      assert.equal(f.toast, 1);
      assert.equal(f.leaving, false);
    });
    await page.settle();
    await page.step("still there once the first is gone", async () => assert.equal((await focusInfo(page)).label, "Dismiss notification"));
  });

  it("dismissing the last toast returns focus where F8 was pressed, never to the page", async page => {
    await raise(page, "Saved");
    await f8FromField(page);
    await page.press("Tab");
    await page.press("Enter");
    await page.settle();
    await page.step("on the field", async () => assert.equal((await focusInfo(page)).id, "field"));
  });

  it("dismissing the newest toast moves focus to the one before it", async page => {
    await raise(page, "One", "Two");
    await f8FromField(page);
    await page.press("Tab"); await page.press("Tab");
    must((await focusInfo(page)).toast === 1, "on the second toast");
    await page.press("Escape");
    await page.step("on the first toast", async () => { const f = await focusInfo(page); assert.equal(f.toast, 0); assert.equal(f.label, "Dismiss notification"); });
  });

  it("Escape on a toast's action dismisses the toast without pressing the action", async page => {
    await page.click("#raise-action");
    await page.settle();
    await page.press("F8");
    await page.press("Tab");
    must((await focusInfo(page)).id === "undo", "on Undo");
    await page.press("Escape");
    await page.settle();
    await page.step("gone, focus back on the button that raised it", async () => {
      assert.equal(await live(page), 0);
      assert.equal((await focusInfo(page)).id, "raise-action");
      assert.deepEqual(await page.eval(() => window.__log), []);
    });
  });

  it("a touch swipe toward the edge dismisses a toast; a short or vertical one doesn't", async page => {
    await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    try {
      await raise(page, "One");
      const sel = ".area-toaster__list > li:not([data-leaving]) .area-toast__content";
      await swipe(page, sel, -80);
      await page.step("toward the start: stays", async () => assert.equal(await live(page), 1));
      await swipe(page, sel, 30);
      await page.step("30 px: stays", async () => assert.equal(await live(page), 1));
      await swipe(page, sel, 0, -80);
      await page.step("vertical: stays", async () => assert.equal(await live(page), 1));
      await page.settle();
      const moved = await swipe(page, sel, 80, 0, { mid: () => page.eval(() => document.querySelector(".area-toaster__list > li > .area-toast").style.translate) });
      await page.step("the toast follows the finger", async () => assert.match(moved, /^\d+px/));
      await page.step("80 px toward the end: dismissed", async () => assert.equal(await live(page), 0));
    } finally { await page.send("Emulation.setTouchEmulationEnabled", { enabled: false }); }
  });

  it("in RTL the swipe goes toward the left edge", async page => {
    await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    try {
      await raise(page, "One");
      const sel = ".area-toaster__list > li:not([data-leaving]) .area-toast__content";
      await swipe(page, sel, 80);
      await page.step("rightward: stays", async () => assert.equal(await live(page), 1));
      await page.settle();
      await swipe(page, sel, -80);
      await page.step("leftward: dismissed", async () => assert.equal(await live(page), 0));
    } finally { await page.send("Emulation.setTouchEmulationEnabled", { enabled: false }); }
  }, { query: "?dir=rtl" });

  it("under reduced motion the toast stays in place while swiped, and still leaves", async page => {
    await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    try {
      await raise(page, "One");
      const sel = ".area-toaster__list > li:not([data-leaving]) .area-toast__content";
      const moved = await swipe(page, sel, 80, 0, { mid: () => page.eval(() => getComputedStyle(document.querySelector(".area-toaster__list > li > .area-toast")).translate) });
      await page.step("no movement", async () => assert.equal(moved, "none"));
      await page.step("dismissed", async () => assert.equal(await live(page), 0));
    } finally {
      await page.send("Emulation.setTouchEmulationEnabled", { enabled: false });
      await page.send("Emulation.setEmulatedMedia", { features: [] });
    }
  });

  it("a toast enters once: a dialog opening or closing doesn't replay it (M-03)", async page => {
    await raise(page, "One", "Two");
    await page.eval(() => { window.__ran = []; document.addEventListener("transitionrun", e => { if (e.target.matches(".area-toast")) window.__ran.push(e.target.textContent); }, true); });
    const ran = () => page.eval(() => window.__ran.splice(0).length);
    await page.eval(() => window.__dialog(true));
    await page.settle();
    must(await page.eval(() => !!document.querySelector("dialog .area-toaster")), "the region is in the dialog");
    await page.step("opening", async () => assert.equal(await ran(), 0));
    await page.eval(() => window.__dialog(false));
    await page.settle();
    await page.step("closing", async () => assert.equal(await ran(), 0));
    await raise(page, "Three");
    await page.step("a new toast enters, alone", async () => assert.ok(await page.eval(() => window.__ran.length > 0 && window.__ran.every(text => text.includes("Three")))));
  });

  it("a stack taller than the window scrolls, from the newest toast (F-14)", async page => {
    const read = () => page.eval(() => {
      const region = document.querySelector(".area-toaster"), items = region.querySelectorAll("li"), last = items[items.length - 1].getBoundingClientRect();
      return { top: region.getBoundingClientRect().top, first: items[0].getBoundingClientRect().top, right: innerWidth - last.right, bottom: innerHeight - last.bottom };
    });
    await page.move(8, 8);
    await raise(page, "One");
    const one = await read();
    await raise(page, ...Array.from({ length: 29 }, (_, i) => `Toast ${i + 2}`));
    await page.step("the newest stays in its place", async () => { const now = await read(); assert.deepEqual([now.right, now.bottom], [one.right, one.bottom]); assert.ok(now.top >= 0 && now.first < 0); });
    await page.eval(() => { document.querySelector(".area-toaster").scrollTop = 0; });
    await page.step("the first can be reached", async () => assert.ok((await read()).first >= 0));
    const r = await page.rect(".area-toaster__list > li");
    await page.move(r.cx, r.cy);
    await raise(page, "Late");
    await page.step("under the pointer it keeps its place", async () => assert.ok((await read()).first >= 0));
  });
});
