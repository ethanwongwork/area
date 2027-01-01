// Form parts in a place too narrow for their words, and four that answer a press (system review phase 5, C5A-01 to C5A-04,
// C5A-06 to C5A-08, C5A-12, C5A-15, C5A-19, C5A-21, C5A-24, C5A-29). Fixture: fixtures/fit.jsx, each part at the default,
// type 16 / Comfortable / pill / stroke 2, type 12 / Compact / no strokes, and right to left.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

// What reaches past each cell, in pixels: every element and run of text as drawn, less what a clipping parent hides.
const SPILL = prefix => [...document.querySelectorAll(`[data-fit^="${prefix}"]`)].flatMap(cell => {
  const room = cell.getBoundingClientRect(), out = [];
  const seen = (box, el) => { let { left, right } = box; for (let a = el; a && a !== cell; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") { const r = a.getBoundingClientRect(); left = Math.max(left, r.left); right = Math.min(right, r.right); } return [left, right]; };
  for (const el of cell.querySelectorAll("*")) {
    if (el.closest("svg, [popover], .area-sr-only, option") || !el.getClientRects().length || getComputedStyle(el).opacity === "0") continue;
    const boxes = [[el.getBoundingClientRect(), el.parentElement]];
    for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) { const r = document.createRange(); r.selectNodeContents(n); boxes.push([r.getBoundingClientRect(), el]); }
    for (const [box, from] of boxes) { const [l, r] = seen(box, from), past = Math.max(room.left - l, r - room.right); if (r > l && past > 1) out.push(`${cell.closest("[data-set]").dataset.set} ${cell.dataset.fit}: ${el.className || el.tagName} +${past.toFixed(1)}`); }
  }
  return out;
});
const none = async (page, prefix) => { must(await page.eval(p => document.querySelectorAll(`[data-fit^="${p}"]`).length >= 4, prefix), `${prefix} is drawn at all four settings`); assert.deepEqual(await page.eval(SPILL, prefix), []); };

behaviour("fit", ({ it }) => {
  it("an Alignment picker is a whole number of pixels tall, and fills the parent that sets a height (C5A-16)", async page => {
    const read = await page.eval(() => [...document.querySelectorAll("[data-align]")].map(at => [at.dataset.align, at.querySelector(".area-alignment-picker").getBoundingClientRect().height]));
    assert.deepEqual(read, [["auto", 56], ["auto", 76], ["auto", 84], ["auto", 127], ["60", 60], ["101", 101], ["60.5", 60]]);
  });

  it("an Input group's long value gives way with an ellipsis and its action stays whole in the group (C5A-01)", async page => {
    await none(page, "input-group");
    const bad = await page.eval(() => [...document.querySelectorAll('[data-fit^="input-group"]')].filter(c => { const g = c.querySelector(".area-input-group").getBoundingClientRect(), b = c.querySelector("button").getBoundingClientRect(), i = c.querySelector("input"); return b.right > g.right || b.left < g.left || i.clientWidth < 24 || i.scrollWidth <= i.clientWidth || getComputedStyle(i).textOverflow !== "ellipsis"; }).map(c => c.dataset.fit));
    assert.deepEqual(bad, []);
    await page.step("in a content-sized place a grouped field still shows its value (F3.2)", async () => assert.ok(await page.eval(() => { const i = document.querySelector("#content-sized input"); return i.clientWidth > 0 && i.scrollWidth <= i.clientWidth; })));
  });

  it("a Field's long label wraps, keeps the control usable and leaves the count clear (C5A-02, C5A-03, C5A-08, C5A-14)", async page => {
    await none(page, "field");
    const read = await page.eval(() => [...document.querySelectorAll('[data-fit^="field"]')].map(c => {
      const text = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; };
      const label = c.querySelector(".area-field__label"), mark = label.querySelector(".area-field__required").getBoundingClientRect(), last = text(label).filter(r => r.width > 0 && r.right <= Math.max(mark.left, 0) + 1 || r.left >= mark.right - 1).at(-1);
      const count = text(c.querySelector(".area-field__count"))[0], over = text(c.querySelector(".area-field__description")).some(r => r.left < count.right - 1 && r.right > count.left + 1 && r.top < count.bottom - 1 && r.bottom > count.top + 1);
      return { id: `${c.closest("[data-set]").dataset.set} ${c.dataset.fit}`, control: c.querySelector("input").getBoundingClientRect().width, over, mark: !last || mark.bottom > last.top && mark.top < last.bottom };
    }));
    assert.deepEqual(read.filter(r => r.control < 60 || r.over || !r.mark), []);
  });

  it("a Slider's long label gives way before its track and value (C5A-04)", async page => {
    await none(page, "slider");
    const short = await page.eval(() => [...document.querySelectorAll('[data-fit^="slider"]')].map(c => [c.dataset.fit, c.querySelector(".area-slider__track").getBoundingClientRect().width]).filter(([, w]) => w < 79));
    assert.deepEqual(short, []);
  });

  it("a Model picker's long name ends in an ellipsis; the effort and the chevron stay (C5A-07)", async page => {
    await none(page, "model-picker");
    const bad = await page.eval(() => [...document.querySelectorAll('[data-fit^="model-picker"]')].filter(c => { const n = c.querySelector(".area-model-picker__name"), e = c.querySelector(".area-model-picker__effort"); return n.scrollWidth <= n.clientWidth || getComputedStyle(n).textOverflow !== "ellipsis" || e.scrollWidth > e.clientWidth + 1; }).length);
    assert.equal(bad, 0);
  });

  it("an unbroken word breaks in a choice, its group and a Link (C5A-08)", async page => { for (const p of ["checkbox", "radio", "link"]) await none(page, p); });

  it("an icon-only part keeps its square beside a long label (C5A-12)", async page => {
    for (const p of ["button-group", "split-button"]) await none(page, p);
    const bad = await page.eval(() => [...document.querySelectorAll('[data-fit^="button-group"], [data-fit^="split-button"]')].map(c => { const b = [...c.querySelectorAll("button")].filter(b => !b.closest("[popover]")).at(-1).getBoundingClientRect(); return [c.dataset.fit, b.width, b.height]; }).filter(([id, w, h]) => id.startsWith("button") ? Math.abs(w - h) > 1 : w < 22));
    assert.deepEqual(bad, []);
  });

  it("a Color picker's values stay whole in a narrow panel (C5A-19)", async page => {
    await none(page, "color-picker");
    const cut = await page.eval(() => [...document.querySelectorAll('[data-fit^="color-picker"] .area-color-picker__fields:has(.area-color-picker__opacity)')].filter(f => { const u = f.querySelector(".area-color-picker__opacity .area-number-field__unit").getBoundingClientRect(), r = f.getBoundingClientRect(); return u.right > r.right - 1 || u.left < r.left + 1; }).map(f => `${f.closest("[data-set]").dataset.set} ${f.dataset.model}`));
    assert.deepEqual(cut, []);
  });

  it("a thumbnail choice answers the pointer and a press, soft as surface (C5A-06)", async page => {
    const edge = sel => page.eval(s => { const v = document.querySelector(`${s} [class*=__visual]`); return getComputedStyle(v, "::after").borderTopColor + getComputedStyle(v, "::after").boxShadow + getComputedStyle(v).borderTopColor + getComputedStyle(v).boxShadow; }, sel);
    const scale = sel => page.eval(s => getComputedStyle(document.querySelector(`${s} :is(.area-checkbox, .area-radio)`)).scale, sel);
    for (const id of await page.eval(() => [...document.querySelectorAll("[data-thumb]")].map(e => e.dataset.thumb))) {
      const at = `[data-thumb="${id}"]`;
      await page.eval(s => document.querySelector(s).scrollIntoView({ block: "center" }), at);
      await page.move(1, 1); await page.settle(); const rest = await edge(at);
      await page.hover(at); await page.settle();
      assert.notEqual(await edge(at), rest, `${id}: the edge steps on hover`);
      if (id.includes("soft")) { await page.down(); await page.settle(); const pressed = await scale(at); await page.move(1, 1); await page.up(); assert.ok(Number(pressed) < 1, `${id}: gives under a press (${pressed})`); }
    }
  });

  it("a media card with no meta has equal room on both sides of its words (C5A-21)", async page => {
    const room = await page.eval(() => { const card = document.querySelector("#media > label, #media label").getBoundingClientRect(), box = document.querySelector("#media input").getBoundingClientRect(), text = document.querySelector("#media .area-choice-label").getBoundingClientRect(); return [box.left - card.left, card.right - text.right]; });
    assert.ok(Math.abs(room[0] - room[1]) <= 1, room.join(" / "));
  });

  it("the size's rule goes with a status that wraps under it (C5A-15)", async page => {
    const rules = await page.eval(() => [...document.querySelectorAll("#upload .area-file-upload-item__separator")].map(e => { const m = e.closest(".area-file-upload-item__meta").getBoundingClientRect(), r = e.getBoundingClientRect(); return r.left >= m.left; }));
    assert.deepEqual(rules, [true, false], "drawn between the size and Complete, clipped before the error");
  });

  it("pressing the Color picker's area leaves the focus on its slider, so an arrow moves it (C5A-29)", async page => {
    await page.click("#area .area-color-picker__area", { offset: [40, 40] });
    must(await page.eval(() => document.activeElement?.matches("#area .area-color-picker__area input") ?? false), "the area's slider has the focus");
    const read = () => page.eval(() => document.querySelector("#area .area-color-picker__fields input").value);
    const before = await read();
    await page.press("ArrowRight");
    assert.notEqual(await read(), before);
  });

  it("a Number field step that moves nothing tells nobody (C5A-24)", async page => {
    await page.click("#number input");
    await page.eval(() => { window.__log.length = 0; });
    await page.press("ArrowUp"); await page.press("ArrowUp"); await page.press("End");
    assert.deepEqual(await page.eval(() => window.__log), ["change 14", "commit 14"]);
  });
});
