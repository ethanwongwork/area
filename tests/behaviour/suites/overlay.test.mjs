// Overlay behaviour (quality 2026-12-11): a Tooltip closes when what holds its trigger scrolls under a still pointer
// (Q10), and a Drawer closes by a swipe toward its edge on touch (Q16). Fixture: fixtures/overlay.jsx.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const sleep = ms => new Promise(r => setTimeout(r, ms));
const tipOpen = page => page.eval(() => {
  const id = document.querySelector("#tip-trigger").getAttribute("aria-describedby");
  return !!document.getElementById(id)?.matches(":popover-open");
});

async function withTouch(page, fn) {
  await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  try { await fn(); } finally { await page.send("Emulation.setTouchEmulationEnabled", { enabled: false }); }
}
const touch = (page, type, points = []) => page.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y]) => ({ x, y })) });
/** A one-finger drag from (x, y) by (dx, dy) in `steps` moves, `pause` ms of real time apart. */
async function drag(page, x, y, dx, dy, { steps = 10, pause = 0, lift = true } = {}) {
  await touch(page, "touchStart", [[x, y]]);
  for (let i = 1; i <= steps; i++) { await touch(page, "touchMove", [[x + dx * i / steps, y + dy * i / steps]]); if (pause) await sleep(pause); }
  if (lift) { await touch(page, "touchEnd"); await page.frames(); }
}
const drawer = page => page.eval(() => {
  const dialog = [...document.querySelectorAll("dialog.area-drawer__modal")].find(d => d.open);
  const surface = dialog?.querySelector(".area-drawer");
  const r = surface?.getBoundingClientRect();
  const body = surface?.querySelector(".area-drawer__body .area-scroll-area__viewport, .area-drawer__body");
  return dialog ? { open: true, x: r.x, y: r.y, width: r.width, height: r.height, translate: getComputedStyle(surface).translate, scrolled: body?.scrollTop ?? 0 } : { open: false };
});
async function openDrawer(page, id) {
  await page.click(id); await page.settle();
  const d = await drawer(page);
  must(d.open, `${id} opens a drawer`);
  return d;
}

behaviour("overlay", ({ it }) => {
  it("a tooltip closes when its scroller scrolls under a still pointer (Q10)", async page => {
    await page.hover("#tip-trigger"); await page.clock.tick(300); await page.settle();
    must(await tipOpen(page), "the tooltip opens on a rest");
    await page.step("wheel the scroller 8 px with the pointer still on the trigger", async () => {
      await page.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: page.mouse.x, y: page.mouse.y, deltaX: 0, deltaY: 8, pointerType: "mouse" });
      await page.waitFor(() => document.querySelector("#scroller").scrollTop > 0);
      await page.frames();
      must(await page.eval((x, y) => !!document.elementFromPoint(x, y)?.closest("#tip-trigger"), page.mouse.x, page.mouse.y), "the pointer is still on the trigger");
      assert.equal(await tipOpen(page), false);
    });
  });

  it("a scroll elsewhere leaves the tooltip open; a keyboard-focused trigger keeps it through a scroll (Q10)", async page => {
    await page.hover("#tip-trigger"); await page.clock.tick(300); await page.settle();
    must(await tipOpen(page), "the tooltip opens on a rest");
    await page.step("scroll an unrelated scroller", async () => {
      await page.eval(() => { document.querySelector("#elsewhere").scrollTop = 40; });
      await page.frames();
      assert.ok(await tipOpen(page));
    });
    await page.reload();
    await page.press("Tab");
    must((await page.active()).id === "tip-trigger" && await tipOpen(page), "Tab focuses the trigger and shows the tooltip");
    await page.step("scroll the trigger's scroller", async () => {
      await page.eval(() => { document.querySelector("#scroller").scrollTop = 8; });
      await page.frames();
      assert.ok(await tipOpen(page));
    });
  });

  it("a swipe toward its edge closes a drawer on touch (Q16)", async page => {
    await withTouch(page, async () => {
      const d = await openDrawer(page, "#open-end");
      await page.step("swipe 200 px right, toward the end edge", async () => {
        await drag(page, d.x + d.width / 2, d.y + 200, 200, 0); await page.settle();
        assert.equal((await drawer(page)).open, false);
        assert.deepEqual(await page.eval(() => window.__log), ["end:open", "end:closed"]);
      });
    });
  });

  it("the drawer follows the finger, and a short slow swipe slides it back (Q16)", async page => {
    await withTouch(page, async () => {
      const d = await openDrawer(page, "#open-end");
      await page.step("drag 60 px and hold", async () => {
        await drag(page, d.x + d.width / 2, d.y + 200, 60, 0, { steps: 6, pause: 40, lift: false });
        assert.equal((await drawer(page)).translate, "60px");
      });
      await page.step("lift slowly", async () => {
        await sleep(60); await touch(page, "touchEnd"); await page.frames(); await page.settle();
        const after = await drawer(page);
        assert.ok(after.open, "a short slow swipe closed the drawer");
        assert.equal(after.translate, "none");
      });
    });
  });

  it("a quick short fling closes the drawer (Q16)", async page => {
    await withTouch(page, async () => {
      const d = await openDrawer(page, "#open-end");
      await drag(page, d.x + d.width / 2, d.y + 200, 60, 0, { steps: 3 }); await page.settle();
      await page.step("closed", async () => assert.equal((await drawer(page)).open, false));
    });
  });

  it("in right to left the end drawer swipes left; a swipe away from the edge does nothing (Q16)", async page => {
    await withTouch(page, async () => {
      const d = await openDrawer(page, "#open-rtl");
      await page.step("swipe right, away from its edge", async () => {
        await drag(page, d.x + d.width / 2, d.y + 200, 200, 0); await page.settle();
        assert.ok((await drawer(page)).open);
      });
      await page.step("swipe left, toward its edge", async () => {
        await drag(page, d.x + d.width / 2, d.y + 200, -200, 0); await page.settle();
        assert.equal((await drawer(page)).open, false);
      });
    });
  });

  it("a vertical drag scrolls the drawer's body and leaves it open (Q16)", async page => {
    await withTouch(page, async () => {
      const d = await openDrawer(page, "#open-end");
      await page.step("drag 200 px up on the body", async () => {
        await drag(page, d.x + d.width / 2, d.y + 400, 0, -200, { steps: 10, pause: 16 });
        await page.waitFor(() => (document.querySelector("dialog[open] .area-drawer__body .area-scroll-area__viewport")?.scrollTop ?? 0) > 0);
        await page.settle();
        const after = await drawer(page);
        assert.ok(after.open);
        assert.equal(after.translate, "none");
      });
    });
  });

  it("a bottom drawer swipes down by its header (Q16)", async page => {
    await withTouch(page, async () => {
      const d = await openDrawer(page, "#open-bottom");
      await page.step("swipe the header 300 px down", async () => {
        await drag(page, d.x + d.width / 2, d.y + 20, 0, 300); await page.settle();
        assert.equal((await drawer(page)).open, false);
      });
    });
  });

  it("under reduced motion the drawer doesn't follow the finger, and the swipe still closes it (Q16)", async page => {
    await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    try {
      await withTouch(page, async () => {
        const d = await openDrawer(page, "#open-end");
        await page.step("drag 200 px and hold", async () => {
          await drag(page, d.x + d.width / 2, d.y + 200, 200, 0, { lift: false });
          assert.equal((await drawer(page)).translate, "none");
        });
        await page.step("lift", async () => {
          await touch(page, "touchEnd"); await page.frames(); await page.settle();
          assert.equal((await drawer(page)).open, false);
        });
      });
    } finally {
      await page.send("Emulation.setEmulatedMedia", { features: [] });
    }
  });
});
