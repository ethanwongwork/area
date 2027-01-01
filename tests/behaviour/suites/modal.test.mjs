// Modal surfaces (ref-behaviour.md 2.16, 2.17, 2.18; interaction.md I3, I14, I15; plan C5.1, C5.3, C5.4).
// Fixture: fixtures/modal.jsx. The page is taller than the window, with a classic 15 px scrollbar.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const FAMILIES = {
  dialog: { trigger: "#open-dialog", first: { role: "textbox", name: "Name" } },
  drawer: { trigger: "#open-drawer", first: { role: "textbox", name: "Name" } },
  confirm: { trigger: "#open-confirm", first: { role: "button", name: "Cancel" } }, // the least destructive action
  palette: { trigger: "#open-palette", first: { role: "combobox", name: "Commands" } },
};
const modalOpen = page => page.eval(() => !!document.querySelector("dialog:modal"));
// A point on the backdrop: inside the window, outside the visible surface.
const backdropPoint = page => page.eval(() => {
  const d = document.querySelector("dialog:modal");
  const box = [...d.querySelectorAll(":scope > *")].map(e => e.getBoundingClientRect()).find(r => r.width > 0) ?? d.getBoundingClientRect();
  const surface = box.width >= innerWidth - 1 ? d.getBoundingClientRect() : box;
  const cands = [[12, innerHeight - 12], [innerWidth - 30, innerHeight - 12], [12, 12]];
  const out = cands.find(([x, y]) => x < surface.left || x > surface.right || y < surface.top || y > surface.bottom);
  // A drawer's <dialog> fills the window: its surface is the panel inside.
  const panel = d.querySelector(".area-drawer, .area-dialog, .area-command-palette")?.getBoundingClientRect();
  const free = cands.find(([x, y]) => !panel || x < panel.left || x > panel.right || y < panel.top || y > panel.bottom);
  const [x, y] = free ?? out; return { x, y };
});
async function openBy(page, fam, how = "click") {
  if (how === "click") await page.click(FAMILIES[fam].trigger);
  else { await page.eval(s => document.querySelector(s).focus(), FAMILIES[fam].trigger); await page.press("Enter"); }
  await page.settle();
  must(await modalOpen(page), `${fam} opened`);
}

behaviour("modal", ({ it }) => {
  it("a centred modal rests on whole pixels in a window of an odd width, at its cap and under it (C7B-11, RV3-03)", async page => {
    for (const width of [375, 513, 641, 1201]) for (const fam of ["dialog", "confirm", "palette"]) await page.step(`${fam} at ${width}`, async () => {
      await page.send("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 1, mobile: false }); await page.frames();
      await openBy(page, fam);
      const r = await page.rect("dialog:modal > :is(.area-dialog, .area-command-palette)");
      assert.deepEqual([r.x % 1, r.width % 1], [0, 0], `${r.x}, ${r.width} wide`);
      assert.ok(r.x >= 16 && width - r.x - r.width >= 16, `${r.x} before it, ${width - r.x - r.width} after`);
      await page.press("Escape"); await page.settle();
    });
    await page.send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false });
  }, { timeout: 90000 });

  for (const [fam, { first }] of Object.entries(FAMILIES)) {
    it(`${fam}: a keyboard open puts focus on ${first.role} "${first.name}", never the close button (I15)`, async page => {
      await openBy(page, fam, "keys");
      await page.step("initial focus", async () => assert.deepEqual(await page.focusedNode(), first));
    });

    it(`${fam}: Tab stays inside the modal; the page behind is never reached`, async page => {
      await openBy(page, fam);
      await page.step("Tab ten times", async () => {
        for (let i = 0; i < 10; i++) {
          await page.press("Tab");
          const where = await page.eval(() => { const a = document.activeElement; return !a || a === document.body ? "chrome" : a.closest("dialog:modal") ? "inside" : a.id || a.localName; });
          assert.ok(where === "chrome" || where === "inside", `Tab ${i + 1} reached ${where} behind the modal`);
        }
      });
    });

    it(`${fam}: Escape closes it and focus returns to the trigger`, async page => {
      await openBy(page, fam, "keys");
      await page.step("Escape", async () => {
        await page.press("Escape"); await page.settle();
        assert.equal(await modalOpen(page), false);
        assert.equal(await page.eval(s => document.activeElement === document.querySelector(s), FAMILIES[fam].trigger), true, JSON.stringify(await page.active()));
      });
    });

    // Confirm dialog is a forced choice: its backdrop does nothing (owner, plan C5.4).
    const closes = fam !== "confirm";
    it(`${fam}: a press on the backdrop ${closes ? "closes it" : "leaves it open (C5.4)"}`, async page => {
      await openBy(page, fam);
      const p = await backdropPoint(page);
      await page.step(`press the backdrop at ${p.x},${p.y}`, async () => {
        await page.click(p); await page.settle();
        assert.equal(await modalOpen(page), !closes);
      });
    });

    it(`${fam}: a press that starts inside and is released on the backdrop doesn't close it (I14)`, async page => {
      await openBy(page, fam);
      const inside = await page.eval(() => { const el = document.querySelector("dialog:modal input, dialog:modal button:not([aria-label])"); const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
      const p = await backdropPoint(page);
      await page.step("press inside, drag out, release on the backdrop", async () => {
        await page.move(inside.x, inside.y); await page.down(); await page.move(p.x, p.y, { steps: 8 }); await page.up(); await page.frames(); await page.settle();
        assert.equal(await modalOpen(page), true);
      });
    });

    it(`${fam}: the page behind doesn't scroll while it is open`, async page => {
      await openBy(page, fam);
      const p = await backdropPoint(page);
      await page.step("wheel over the backdrop", async () => {
        await page.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: p.x, y: p.y, deltaX: 0, deltaY: 400 });
        await page.frames(4);
        assert.equal(await page.eval(() => scrollY), 0);
      });
    });

    it(`${fam}: opening it doesn't shift the page by the scrollbar's width (I14)`, async page => {
      // What the person sees: the page's content keeps its place and width when the bar goes away.
      const content = () => page.eval(() => { const b = document.querySelector("#root > *").getBoundingClientRect(); return { x: b.x, width: b.width }; });
      must(await page.eval(() => document.documentElement.clientWidth < innerWidth), "the page shows a classic scrollbar");
      const before = await content();
      await openBy(page, fam);
      await page.step("the content with the modal open", async () => {
        const locked = await page.eval(() => getComputedStyle(document.documentElement).overflowY === "hidden" || getComputedStyle(document.body).overflowY === "hidden");
        assert.ok(locked, "the page isn't locked at all");
        assert.deepEqual(await content(), before, "the content moved or changed width");
      });
    });
  }

  for (const fam of ["dialog", "drawer", "palette"]) {
    it(`${fam}: leaving, it stays where it stood as the page's scrollbar comes back (M-15)`, async page => {
      must(await page.eval(() => document.documentElement.clientWidth < innerWidth), "the page shows a classic scrollbar");
      await openBy(page, fam);
      // Started before the key goes: sent side by side, a busy browser can take the key first.
      await page.eval(() => { window.__places = new Promise(done => {
        const box = document.querySelector("dialog:modal"), out = [], from = performance.now();
        // The box's own place: the exit's scale is about its centre, and a drawer's slide is its child's.
        const read = () => { const r = box.getBoundingClientRect(); if (r.width) out.push(Math.round((r.x + r.width / 2) * 2) / 2); if (performance.now() - from < 500) requestAnimationFrame(read); else done(out); };
        read();
      }); });
      await page.press("Escape");
      const places = [...new Set(await page.eval(() => window.__places))];
      assert.equal(places.length, 1, `its centre moved: ${places.join(", ")}`);
    });
  }

  for (const fam of ["dialog", "drawer"]) {
    it( `${fam}: a toast raised while it is open is on top and its action can be pressed (I3)`, async page => {
      await openBy(page, fam);
      await page.click(`#${fam}-toast`); await page.settle();
      must(await page.eval(() => !!document.querySelector("#undo")), "the toast rendered");
      await page.step("press Undo", async () => {
        const r = await page.rect("#undo");
        assert.equal((await page.hit(r.cx, r.cy, "#undo")).inside, true, "something covers Undo");
        await page.click({ x: r.cx, y: r.cy });
        assert.deepEqual(await page.eval(() => window.__log), ["undo"]);
      });
    });
  }

  it("confirm: Cancel and Delete both close it; Delete runs onConfirm", async page => {
    await openBy(page, "confirm", "keys");
    await page.step("Enter on the focused Cancel", async () => { await page.press("Enter"); await page.settle(); assert.equal(await modalOpen(page), false); assert.deepEqual(await page.eval(() => window.__log), ["confirm:cancel"]); });
    await openBy(page, "confirm", "keys");
    await page.step("Tab to Delete, Enter", async () => { await page.press("Tab"); await page.press("Enter"); await page.settle(); assert.equal(await modalOpen(page), false); assert.ok((await page.eval(() => window.__log)).includes("confirm:delete")); });
  });
});

// Nested modals (system review 2026-12-22, SF-02, floating/F-01): React delivers a dialog's `close` to every ancestor's
// handler, so closing the inner one also closed the outer. Only the top one closes, however it is closed.
const OUTER = { dialog: "Dialog", drawer: "Drawer", side: "non-modal Drawer" };
const INNER = {
  dialog: { Escape: page => page.press("Escape"), "its close control": page => page.click("dialog:modal dialog[open] .area-dialog__dismiss, dialog:popover-open dialog[open] .area-dialog__dismiss"),
    "its backdrop": async page => page.click({ x: 12, y: 12 }) },
  drawer: { Escape: page => page.press("Escape"), "its close control": page => page.click("dialog:modal dialog[open] .area-drawer__dismiss, dialog:popover-open dialog[open] .area-drawer__dismiss") },
  confirm: { Escape: page => page.press("Escape"), Cancel: page => page.click("dialog dialog[open] .area-dialog__footer button:first-child") },
};
const shown = page => page.eval(() => [...document.querySelectorAll("dialog")].filter(d => d.matches(":modal, :popover-open")).length);
behaviour("modal", ({ it }) => {
  for (const [outer, outerName] of Object.entries(OUTER)) for (const [inner, ways] of Object.entries(INNER)) for (const [how, close] of Object.entries(ways)) {
    it(`a ${inner} inside a ${outerName}: ${how} closes the inner one alone and focus returns inside the outer`, async page => {
      await page.click(`#outer-${outer}`); await page.settle();
      const trigger = `#${outer}-open-${inner}`;
      await page.eval(s => document.querySelector(s).focus(), trigger);
      await page.press("Enter"); await page.settle();
      must(await shown(page) === 2, "both are open");
      await page.step(how, async () => {
        await close(page); await page.settle();
        assert.equal(await shown(page), 1, "one stays open");
        assert.deepEqual(await page.eval(() => window.__log), [`${outer}:true`, `${outer}-${inner}:true`, `${outer}-${inner}:false`]);
        assert.equal(await page.eval(s => document.activeElement === document.querySelector(s), trigger), true, JSON.stringify(await page.active()));
      });
      await page.step("a second Escape closes the outer one", async () => {
        await page.press("Escape"); await page.settle();
        assert.equal(await shown(page), 0);
        assert.equal(await page.eval(() => document.documentElement.hasAttribute("data-area-modal")), false, "the page scrolls again");
      });
    });
  }

  // A running confirm holds (floating/F-07): Escape reported a cancel while the action went on.
  for (const outer of [null, ...Object.keys(OUTER)]) {
    const id = outer ? `${outer}-pending` : "pending", base = outer ? 1 : 0;
    it(`confirm${outer ? ` inside a ${OUTER[outer]}` : ""}: while its action runs Escape and the backdrop do nothing, focus stays, and it closes once when the action is done`, async page => {
      if (outer) { await page.click(`#outer-${outer}`); await page.settle(); }
      await page.click(`#open-${id}`); await page.settle();
      await page.press("Tab"); await page.press("Enter"); await page.frames();
      const busy = () => page.eval(() => document.activeElement?.getAttribute("aria-busy") === "true");
      must(await busy(), "the action runs and holds focus");
      await page.step("Escape three times, then a press on the backdrop", async () => {
        for (let i = 0; i < 3; i++) { await page.press("Escape"); await page.settle(); }
        await page.click({ x: 12, y: 12 }); await page.settle();
        assert.equal(await shown(page), base + 1);
        await page.press("Escape"); await page.settle();
        assert.equal(await shown(page), base + 1);
        assert.deepEqual((await page.eval(() => window.__log)).filter(l => l.startsWith(id + ":")), [`${id}:true`]);
      });
      await page.step("the action finishes", async () => {
        await page.eval(() => { window.__settle(true); }); await page.frames(); await page.settle();
        assert.equal(await shown(page), base);
        assert.deepEqual((await page.eval(() => window.__log)).filter(l => l.startsWith(id + ":")), [`${id}:true`, `${id}:false`]);
      });
    });
  }

  it("confirm: an action that fails leaves it open, and Escape then cancels", async page => {
    await page.click("#open-pending"); await page.settle();
    await page.press("Tab"); await page.press("Enter"); await page.frames();
    await page.press("Escape");
    await page.eval(() => { addEventListener("unhandledrejection", e => e.preventDefault()); window.__settle(false); }); await page.frames(); await page.settle();
    must(await shown(page) === 1, "still open");
    await page.press("Escape"); await page.settle();
    assert.equal(await shown(page), 0);
    assert.deepEqual(await page.eval(() => window.__log), ["pending:true", "pending:cancel", "pending:false"]);
  });
}, { query: "?nested" });
