// React 18 (quality 2026-12-11, R2): the trigger families and inert content work on React 18.3, where a consumer's
// ref lives on element.ref and React doesn't know `inert` or `popoverTarget`. Fixture: fixtures/react18.jsx, bundled
// against tests/react18/node_modules (npm run test:react18 installs it).
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";
import { refChurnTests } from "../ref-churn-tests.mjs";

const TRIGGERS = { menu: ["#menu-trigger", '[role="menu"]'], popover: ["#popover-trigger", '[role="dialog"].area-popover'], tooltip: ["#tooltip-trigger", '[role="tooltip"]'] };
const openSurface = selector => `document.querySelector(${JSON.stringify(selector)})?.matches(":popover-open")`;
// The surface sits beside its trigger: their boxes don't overlap, and the gap between them is at most 24 px.
const beside = (t, s) => {
  const dx = Math.max(s.left - t.right, t.left - s.right, 0), dy = Math.max(s.top - t.bottom, t.top - s.bottom, 0);
  return dx + dy > 0 && dx + dy <= 24;
};

behaviour("react18", ({ it }) => {
  refChurnTests(it);

  it("runs on React 18.3", async page => {
    assert.match(await page.eval(() => window.__react), /^18\.3\./);
    console.log(`react18 fixture: React ${await page.eval(() => window.__react)}`);
  });

  it("each consumer ref on a trigger receives its button", async page => {
    assert.deepEqual(await page.eval(() => window.__refs), { menu: "menu-trigger", popover: "popover-trigger", tooltip: "tooltip-trigger", dialog: "dialog-trigger" });
  });

  for (const [name, [trigger, surface]] of Object.entries(TRIGGERS)) {
    it(`${name}: opens from its trigger and is placed beside it`, async page => {
      if (name === "tooltip") { await page.hover(trigger); await page.clock.tick(1000); }
      else await page.click(trigger);
      await page.settle();
      must(await page.eval(new Function(`return ${openSurface(surface)}`)), `${name} opened`);
      const [t, s] = await page.eval((a, b) => [a, b].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }), trigger, surface);
      assert.ok(beside(t, s), `${name} surface ${JSON.stringify(s)} sits beside its trigger ${JSON.stringify(t)}`);
    });
  }

  it("menu and popover triggers point at their surfaces with popovertarget", async page => {
    const pairs = await page.eval(() => ["#menu-trigger", "#popover-trigger"].map(q => { const b = document.querySelector(q); return b.popoverTargetElement?.id === b.getAttribute("aria-controls"); }));
    assert.deepEqual(pairs, [true, true]);
  });

  it("dialog: opens modal and Tab never reaches the page behind", async page => {
    await page.click("#dialog-trigger");
    await page.settle();
    must(await page.eval(() => !!document.querySelector("dialog:modal")), "dialog opened");
    for (let i = 0; i < 6; i++) {
      await page.press("Tab");
      const where = await page.eval(() => { const a = document.activeElement; return !a || a === document.body ? "chrome" : a.closest("dialog:modal") ? "inside" : a.id || a.localName; });
      assert.ok(where === "chrome" || where === "inside", `Tab ${i + 1} reached ${where} behind the modal`);
    }
  });

  it("Skeleton's placeholder content is inert: never focused by Tab", async page => {
    assert.equal(await page.eval(() => document.querySelector("#placeholder").closest(".area-skeleton").inert), true);
    await page.eval(() => document.querySelector("#dialog-trigger").focus());
    await page.press("Tab");
    assert.equal(await page.eval(() => document.activeElement?.id), "after");
  });

  it("context menu: an outside press closes it and it says so (the popover's toggle event)", async page => {
    await page.eval(() => document.querySelector("#context-area").focus());
    await page.press("F10", { modifiers: ["Shift"] });
    await page.settle();
    must(await page.eval(() => !!document.querySelector("[role='menu']:popover-open")), "Shift+F10 opened the context menu");
    await page.click("#after");
    await page.settle();
    assert.equal(await page.eval(() => !!document.querySelector("[role='menu']:popover-open")), false);
    assert.deepEqual(await page.eval(() => window.__log), ["context:true", "context:false"]);
  });

  it("React gives no warning", async page => {
    await page.click("#menu-trigger");
    await page.settle();
    assert.deepEqual(await page.eval(() => window.__warnings), []);
  });
});
