// Motion behaviour (docs/MOTION.md; plan A5.1–A5.3, A5.6, 2026-11-11). Fixture: fixtures/motion.jsx. Reads the CSS
// transitions the browser actually starts (Element.getAnimations) and the computed values on the first frame, at the
// shipped defaults: Speed 210 (fast 140, base 210), Easing Subtle, Feedback Subtle.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const FAST = 140, BASE = 210;
const OUT = "cubic-bezier(0.22, 1, 0.36, 1)", EXIT = "cubic-bezier(0.4, 0, 1, 1)";
const probe = (page, sel) => page.eval(s => window.__probe(s), sel);
// The transitions that started on the element since the last clear, as the browser ran them.
const ran = async (page, sel, property) => (await page.eval((s, p) => window.__ran(s, p), sel, property)).at(-1);
const clear = page => page.eval(() => { window.__runs = []; });
const isOpen = (page, sel) => page.eval(s => !!document.querySelector(s)?.matches(":popover-open, [open]"), sel);
const reduced = page => page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const unreduced = page => page.send("Emulation.setEmulatedMedia", { features: [] });

// Opens a surface with a key: focus the trigger, then press.
async function keyOpen(page, trigger, key = "Enter") {
  await page.eval(s => document.querySelector(s).focus(), trigger);
  await page.press(key);
}

// Disclosures and shown marks (SF-39, SF-40, D-59, D-60, 2026-12-22): the body grows and shrinks frame by frame, the fades
// read the fade clock (so reduced motion keeps them, short), and a modal's exit stays where it stood.
const SLOW = 350, MODERATE = 280;
const heights = async (page, sel, act, ms = 480) => {
  const going = page.eval((s, m) => window.__heights(s, m), sel, ms);
  await act();
  return going;
};
const between = list => new Set(list.filter(h => h > Math.min(...list) + 1 && h < Math.max(...list) - 1)).size;

behaviour("motion", ({ it }) => {
  it("a pointer-opened menu grows from the overlay scale on fast, ease-out, and leaves on fast, ease-exit", async page => {
    await page.step("click File", () => page.click("#menu-trigger"));
    await page.step("the enter runs on fast", async () => {
      const scale = await ran(page, "#menu", "scale");
      assert.equal(scale?.duration, FAST, JSON.stringify(scale));
      assert.equal(scale?.easing, OUT);
      assert.equal((await ran(page, "#menu", "opacity"))?.duration, FAST);
    });
    await page.settle();
    await page.step("Escape closes on fast, ease-exit", async () => {
      await clear(page);
      await page.press("Escape"); await page.frames();
      const fade = await ran(page, "#menu", "opacity"), scale = await ran(page, "#menu", "scale");
      assert.equal(fade?.duration, FAST, JSON.stringify(fade));
      assert.equal(fade?.easing, EXIT);
      assert.equal(scale?.easing, EXIT);
    });
  });

  it("a menu opened with a key is at its final size on the first frame and only fades", async page => {
    await keyOpen(page, "#menu-trigger", "Enter");
    await page.step("first frame: scale 1, no scale transition, a fast fade", async () => {
      must(await isOpen(page, "#menu"), "the menu opened");
      const p = await probe(page, "#menu");
      assert.ok(p.scale === "none" || p.scale === "1", `scale ${p.scale}`);
      assert.equal(await ran(page, "#menu", "scale"), undefined);
      assert.equal((await ran(page, "#menu", "opacity"))?.duration, FAST);
      assert.equal(await page.eval(() => document.querySelector("#menu").dataset.openedBy), "keyboard");
    });
  });

  it("the Command palette opened by its shortcut appears at its size; by a click it scales on fast", async page => {
    await page.step("⌘K", () => page.press("k", { modifiers: ["Meta"] }));
    await page.step("first frame: no scale", async () => {
      must(await isOpen(page, ".area-command-palette__modal"), "the palette opened");
      const p = await probe(page, ".area-command-palette__modal");
      assert.equal(await ran(page, ".area-command-palette__modal", "scale"), undefined);
      assert.ok(p.scale === "none" || p.scale === "1", `scale ${p.scale}`);
      assert.equal((await ran(page, ".area-command-palette__modal", "opacity"))?.duration, FAST);
    });
    await page.press("Escape"); await page.settle();
    await page.step("a click opens it with the anchored scale", async () => {
      await clear(page);
      await page.click("#palette-trigger");
      assert.equal((await ran(page, ".area-command-palette__modal", "scale"))?.duration, FAST);
    });
  });

  it("a dialog enters on base and leaves on fast, ease-exit", async page => {
    await page.click("#dialog-trigger");
    assert.equal((await ran(page, ".area-dialog__modal", "scale"))?.duration, BASE);
    await page.settle(); await clear(page);
    await page.press("Escape"); await page.frames();
    const exit = await ran(page, ".area-dialog__modal", "opacity");
    assert.equal(exit?.duration, FAST, JSON.stringify(exit));
    assert.equal(exit?.easing, EXIT);
  });

  it("a highlight moving through a menu lands and leaves at once", async page => {
    await page.click("#menu-trigger"); await page.settle();
    await page.step("hover New file: painted at once, no transition", async () => {
      await page.hover("#row-new");
      const p = await probe(page, "#row-new");
      assert.notEqual(p.background, "rgba(0, 0, 0, 0)");
      assert.deepEqual(p.transitions, []);
    });
    await page.step("move to Open: New file is clear at once", async () => {
      await page.hover("#row-open");
      const p = await probe(page, "#row-new");
      assert.equal(p.background, "rgba(0, 0, 0, 0)");
      assert.deepEqual(p.transitions, []);
    });
  });

  it("a press gives on the plate; the label keeps its size (solid and ghost)", async page => {
    for (const id of ["#press-solid", "#press-ghost"]) {
      await page.step(`press ${id}`, async () => {
        await page.hover(id); await page.settle();
        const label = `${id} .area-button__label`;
        const before = await page.rect(label);
        await page.down();
        const frames = await page.eval((b, l) => new Promise(r => { const out = []; const t0 = performance.now(); const f = () => { out.push({ button: document.querySelector(b).getBoundingClientRect().width, label: document.querySelector(l).getBoundingClientRect().width }); performance.now() - t0 < 200 ? requestAnimationFrame(f) : r(out); }; f(); }), id, label);
        await page.up(); await page.settle();
        const button = Math.min(...frames.map(f => f.button)), widths = frames.map(f => f.label);
        assert.ok(button < (await page.rect(id)).width - 1, `the plate did not give: ${button}`);
        assert.ok(Math.max(...widths) - Math.min(...widths) < 0.1, `the label resized: ${Math.min(...widths)}–${Math.max(...widths)} (rest ${before.width})`);
      });
    }
  });

  it("a small plate button a family draws gives as Button does; its glyph keeps its size (Tag's remove)", async page => {
    const plate = "#press-tag .area-tag__dismiss", glyph = `${plate} > svg`;
    await page.hover(plate); await page.settle();
    const rest = await page.rect(plate), before = await page.rect(glyph);
    await page.down();
    const frames = await page.eval((b, l) => new Promise(r => { const out = []; const t0 = performance.now(); const f = () => { out.push({ plate: document.querySelector(b).getBoundingClientRect().width, glyph: document.querySelector(l).getBoundingClientRect().width }); performance.now() - t0 < 300 ? requestAnimationFrame(f) : r(out); }; f(); }), plate, glyph);
    await page.up(); await page.settle();
    const least = Math.min(...frames.map(f => f.plate)), widths = frames.map(f => f.glyph);
    assert.ok(least < rest.width - 0.3, `the plate did not give: ${least} of ${rest.width}`);
    assert.ok(Math.max(...widths) - Math.min(...widths) < 0.1, `the glyph resized: ${Math.min(...widths)}–${Math.max(...widths)} (rest ${before.width})`);
    assert.equal((await page.rect(plate)).width, rest.width, "the plate did not come back to rest");
  });

  it("Toggletip's button gives as a small Button does; its mark keeps its size, its note its place, and a key does not give (C7B-12)", async page => {
    const read = () => page.eval(() => { const b = document.querySelector("#press-tip"), box = el => el.getBoundingClientRect(); return { scale: getComputedStyle(b).scale, box: box(b).width, mark: box(b.firstElementChild).width, note: box(document.getElementById(b.getAttribute("aria-controls"))).toJSON() }; });
    await page.hover("#press-tip"); await page.clock.tick(400); await page.settle();
    const rest = await read();
    await clear(page); await page.down(); await page.settle();
    const held = await read();
    assert.equal(held.scale, "0.96");
    assert.ok(Math.abs(held.box - rest.box * 0.96) < 0.05 && Math.abs(held.mark - rest.mark) < 0.05, JSON.stringify({ rest, held }));
    await page.up(); await page.settle();
    assert.deepEqual(await read(), rest);
    const release = await ran(page, "#press-tip", "scale");
    assert.ok(release?.duration > 0 && release.easing === OUT, `the release: ${JSON.stringify(release)}`);
    await reduced(page); await page.down(); await page.settle(); assert.equal((await read()).box, rest.box, "reduced motion"); await page.up(); await unreduced(page);
    await page.move(0, 0); await page.eval(() => document.querySelector("#press-tip").focus({ focusVisible: true }));
    const space = type => page.send("Input.dispatchKeyEvent", { type, key: " ", code: "Space", windowsVirtualKeyCode: 32 });
    await space("keyDown"); await page.settle(); assert.equal((await read()).box, rest.box, "a key press"); await space("keyUp");
  });

  it("a plate with words gives and the words keep their size; the current page stays still (Pagination)", async page => {
    const plate = '#press-pages .area-pagination__page[aria-label="Page 4"]', words = `${plate} > .area-pagination__label`;
    const watch = (b, l) => new Promise(r => { const out = []; const t0 = performance.now(); const f = () => { out.push({ plate: document.querySelector(b).getBoundingClientRect().width, words: document.querySelector(l).getBoundingClientRect().width }); performance.now() - t0 < 300 ? requestAnimationFrame(f) : r(out); }; f(); });
    await page.hover(plate); await page.settle();
    const rest = await page.rect(plate);
    await page.down();
    const frames = await page.eval(watch, plate, words);
    await page.up(); await page.settle();
    const least = Math.min(...frames.map(f => f.plate)), widths = frames.map(f => f.words);
    assert.ok(least < rest.width - 0.3, `the plate did not give: ${least} of ${rest.width}`);
    assert.ok(Math.max(...widths) - Math.min(...widths) < 0.1, `the number resized: ${Math.min(...widths)}–${Math.max(...widths)}`);
    assert.equal((await page.rect(plate)).width, rest.width, "the plate did not come back to rest");
    const current = '#press-pages .area-pagination__page[aria-current="page"]';
    await page.hover(current); await page.settle();
    const still = await page.rect(current);
    await page.down();
    const held = await page.eval(watch, current, `${current} > .area-pagination__label`);
    await page.up(); await page.settle();
    assert.ok(Math.min(...held.map(f => f.plate)) > still.width - 0.05, "the current page gave");
  });

  it("reduced motion: nothing moves, the fades stay", async page => {
    await reduced(page);
    try {
      await clear(page);
      await page.click("#menu-trigger");
      assert.equal(await ran(page, "#menu", "scale"), undefined);
      assert.equal((await ran(page, "#menu", "opacity"))?.duration, 100);
      await page.press("Escape"); await page.settle(); await clear(page);
      await page.click("#dialog-trigger");
      assert.equal(await ran(page, ".area-dialog__modal", "scale"), undefined);
      assert.equal((await ran(page, ".area-dialog__modal", "opacity"))?.duration, 160);
      await page.press("Escape"); await page.settle();
      await page.hover("#press-solid"); await page.down();
      assert.equal(await page.style("#press-solid", "scale"), "1");
      await page.up();
    } finally { await unreduced(page); }
  });

  for (const [name, box, press] of [
    ["Accordion", "#fold-accordion .area-accordion-item__content", "#fold-accordion button"],
    ["Edit summary's Show code", "#fold-edits .area-edit-summary__files", "#fold-edits .area-edit-summary__code-toggle"],
    ["Description list's Show more", "#fold-list", ".area-description-list__more"],
  ]) it(`${name} opens and closes through its heights, never in one step`, async page => {
    for (const way of ["opens", "closes"]) await page.step(way, async () => {
      const seen = await heights(page, box, () => page.click(press));
      assert.ok(between(seen) >= 4, `${between(seen)} heights between rest and rest: ${[...new Set(seen)].join(", ")}`);
      await page.settle();
    });
  });

  it("reduced motion: disclosures land at once and their content still fades", async page => {
    await reduced(page);
    try {
      const seen = await heights(page, "#fold-list", () => page.click(".area-description-list__more"));
      assert.equal(between(seen), 0, `the list moved: ${[...new Set(seen)].join(", ")}`);
      assert.equal((await ran(page, "#fold-list > :last-child", "opacity"))?.duration, 160);
      await clear(page); await page.click("#fold-accordion button");
      assert.equal((await ran(page, "#fold-accordion .area-accordion-item__content", "opacity"))?.duration, 160);
    } finally { await unreduced(page); }
  });

  it("reduced motion: a drawer, a mark and Scroll to latest fade where they stand", async page => {
    await reduced(page);
    try {
      await clear(page); await page.eval(() => document.querySelector("#mark-toggle").click()); await page.frames();
      assert.equal((await ran(page, "#mark .area-indicator-anchor__indicator", "opacity"))?.duration, 100);
      assert.equal(await ran(page, "#mark .area-indicator-anchor__indicator", "scale"), undefined);
      await page.eval(() => { document.querySelector("#latest-scroll").scrollTop = 800; });
      await page.frames(3); await page.settle();
      assert.equal(await page.style("#latest", "visibility"), "hidden");
      await clear(page); await page.eval(() => { document.querySelector("#latest-scroll").scrollTop = 0; });
      await page.frames(3);
      assert.equal((await ran(page, "#latest", "opacity"))?.duration, 160);
      await clear(page); await page.click("#drawer-trigger");
      assert.equal((await ran(page, "#drawer", "opacity"))?.duration, 160);
      assert.equal(await ran(page, "#drawer", "translate"), undefined);
      await page.settle(); await clear(page);
      await page.press("Escape"); await page.frames();
      assert.equal((await ran(page, "#drawer", "opacity"))?.duration, 160);
      assert.equal(await page.style("#drawer", "translate"), "none");
    } finally { await unreduced(page); }
  });

  it("a dialog opened with a key only fades; a drawer keeps its slide (D-60)", async page => {
    await keyOpen(page, "#dialog-trigger");
    assert.equal(await ran(page, ".area-dialog__modal", "scale"), undefined);
    assert.equal((await ran(page, ".area-dialog__modal", "opacity"))?.duration, BASE);
    await page.press("Escape"); await page.settle(); await clear(page);
    await keyOpen(page, "#drawer-trigger");
    assert.equal((await ran(page, "#drawer", "translate"))?.duration, SLOW);
    await page.settle(); await clear(page);
    await page.press("Escape"); await page.frames();
    assert.equal((await ran(page, "#drawer", "translate"))?.duration, MODERATE);
  });
});
