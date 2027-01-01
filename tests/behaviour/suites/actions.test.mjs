// Actions: what a press reaches and what a state shows, in Chip, Zoom control, Copy button, Split button and Segmented
// (system review 2026-12-22). Fixture: fixtures/actions.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const log = page => page.eval(() => window.__log.splice(0));
const css = (page, selector, ...props) => page.eval((s, p) => { const c = getComputedStyle(document.querySelector(s)); return p.map(k => c.getPropertyValue(k)); }, selector, props);
const clickAt = async (page, x, y) => { await page.move(x, y); await page.down(); await page.up(); await page.frames(); };

behaviour("actions", ({ it }) => {
  for (const id of ["sm", "md", "lg", "rtl"]) it(`a Chip with a remove (${id}) acts from edge to edge, and only its remove removes (A12)`, async page => {
    const chip = await page.rect(`#chip-${id} .area-chip`), action = await page.rect(`#chip-${id} .area-chip__action`), remove = await page.rect(`#chip-${id} .area-chip__dismiss`);
    const rtl = id === "rtl", start = n => rtl ? chip.x + chip.width - n : chip.x + n;
    // 3 in from the start edge, the top and bottom of the plate, and the gap's first pixel after the words.
    for (const [what, x, y] of [["start", start(3), chip.cy], ["top", action.cx, chip.y + 2], ["bottom", action.cx, chip.y + chip.height - 2], ["gap", rtl ? action.x - 0.5 : action.x + action.width + 0.5, chip.cy]])
      await page.step(what, async () => { await clickAt(page, x, y); assert.deepEqual(await log(page), [`${id} action`]); });
    await clickAt(page, remove.cx, remove.cy);
    assert.deepEqual(await log(page), [`${id} remove`]);
  });

  it("a Chip action's ring is a rounded box inside the chip (D-40)", async page => {
    for (const id of ["sm", "md", "lg"]) {
      await page.eval(s => document.querySelector(s).focus({ focusVisible: true }), `#chip-${id} .area-chip__action`);
      const [radius, offset, width, style] = await css(page, `#chip-${id} .area-chip__action`, "border-top-left-radius", "outline-offset", "outline-width", "outline-style");
      assert.equal(style, "solid"); assert.ok(parseFloat(radius) > 0, radius); assert.equal(parseFloat(offset), 2);
      const chip = await page.rect(`#chip-${id} .area-chip`), action = await page.rect(`#chip-${id} .area-chip__action`), remove = await page.rect(`#chip-${id} .area-chip__dismiss`);
      const reach = parseFloat(offset) + parseFloat(width);
      assert.ok(action.y - reach >= chip.y && action.y + action.height + reach <= chip.y + chip.height, `${id}: the ring leaves the chip's height`);
      assert.ok(action.x - reach >= chip.x && action.x + action.width + reach <= remove.x + 1, `${id}: the ring leaves the chip or crosses the remove`);
    }
  });

  it("a Zoom control is unavailable as one: no part changes the zoom (A7)", async page => {
    const zoom = id => page.eval(s => document.querySelector(s).dataset.zoom, `#${id}`);
    await page.click('#zoom-on [aria-label="Zoom in"]');
    assert.equal(await zoom("zoom-on"), "2", "an available one steps");
    for (const id of ["zoom-disabled", "zoom-inactive", "zoom-loading"]) await page.step(id, async () => {
      const buttons = await page.eval(s => [...document.querySelectorAll(`${s} .area-button`)].map(b => ({ disabled: b.disabled, held: b.getAttribute("aria-disabled") === "true", busy: b.getAttribute("aria-busy") === "true" })), `#${id}`);
      assert.equal(buttons.length, 3);
      for (const b of buttons) assert.ok(id === "zoom-disabled" ? b.disabled : b.held && !b.disabled, JSON.stringify(buttons));
      assert.equal(buttons.filter(b => b.busy).length, id === "zoom-loading" ? 1 : 0, "one spinner at most");
      const steps = await page.eval(s => [...document.querySelectorAll(`${s} .area-zoom-control__step`)].map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), `#${id}`);
      for (const [x, y] of steps) await clickAt(page, x, y);
      await page.eval(s => document.querySelector(s).focus(), `#${id} .area-zoom-control`);
      for (const key of ["Enter", "ArrowDown"]) await page.press(key);
      await page.settle();
      assert.equal(await zoom(id), "1");
      assert.equal(await page.eval(() => document.querySelectorAll("[role=menu]:popover-open").length), 0, "the menu stays shut");
    });
  });

  it("a refused copy says so in sight, keeps focus on the button, and clears (D-39)", async page => {
    const tip = () => page.eval(() => { const t = document.querySelector("#copy .area-tooltip:popover-open"); if (!t) return null; const r = t.getBoundingClientRect(), b = document.querySelector("#copy button").getBoundingClientRect(); return { text: t.textContent, hidden: t.getAttribute("aria-hidden"), below: r.top - b.bottom, centre: Math.abs(r.left + r.width / 2 - b.left - b.width / 2) }; });
    await page.eval(() => document.querySelector("#copy button").focus());
    assert.equal(await tip(), null);
    await page.press("Enter"); await page.frames(4);
    const shown = await tip();
    assert.equal(shown?.text, "Copy failed"); assert.equal(shown.hidden, "true", "the announcer says it once");
    assert.ok(shown.below >= 3 && shown.below <= 5 && shown.centre <= 1, JSON.stringify(shown));
    assert.equal(await page.eval(() => document.activeElement.matches("#copy button")), true);
    await page.clock.tick(2100); await page.settle();
    assert.equal(await tip(), null);
    assert.equal(await page.eval(() => document.activeElement.matches("#copy button")), true);
    await page.eval(() => { window.__allow = true; });
    await page.press("Enter"); await page.frames(4);
    assert.equal(await tip(), null, "a copy that works shows the check alone");
    assert.equal(await page.eval(() => document.querySelector("#copy button").dataset.copyState), "copied");
  });

  it("a loading Split button keeps one fill, and only its chevron dims (D-38)", async page => {
    for (const id of ["solid", "soft", "outline", "danger"]) await page.step(id, async () => {
      const paint = ["background-color", "border-top-color", "opacity"];
      assert.deepEqual(await css(page, `#split-${id} .area-split-button__trigger`, ...paint), await css(page, `#split-${id} .area-split-button__action`, ...paint));
      const [dim] = await css(page, `#split-${id} .area-split-button__trigger .area-button__icon`, "opacity");
      assert.ok(Number(dim) < 1, dim);
    });
  });

  it("a ghost icon-only Split button follows Pills, and keeps a name that is not a string (A6, A13)", async page => {
    for (const part of ["action", "trigger"]) {
      const s = `#split-ghost .area-split-button__${part}`, [radius] = await css(page, s, "border-top-left-radius"), box = await page.rect(s);
      assert.ok(parseFloat(radius) >= Math.min(box.width, box.height) / 2, `${part}: ${radius}`);
    }
    assert.equal(await page.eval(() => document.querySelector("#split-ghost .area-split-button__action").textContent), "Tool");
  }, { query: "?pills" });

  it("icon-only Segmented at full width fills its columns; alone it stays square (X-03)", async page => {
    const boxes = await page.eval(() => [...document.querySelectorAll("#segmented .area-segmented__item")].map(e => e.getBoundingClientRect().width));
    const track = await page.rect("#segmented .area-segmented");
    assert.ok(Math.abs(boxes.reduce((a, b) => a + b, 0) + 4 + 4 - track.width) < 1, JSON.stringify({ boxes, track: track.width }));
    const square = await page.rect("#segmented-square .area-segmented__item");
    assert.equal(square.width, square.height);
  });
});
