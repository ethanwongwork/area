// The room fields, sliders and toasts give their parts (docs/specs/slider.md, field.md, textarea.md and toast.md,
// 2026-12-30). Fixture: fixtures/field-room.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const SETTINGS = [["type 12, Compact", "?type=12&density=28&radius=0"], ["the defaults", ""], ["type 14, right to left", "?type=14&dir=rtl"], ["type 16, Comfortable, pill", "?type=16&density=36&radius=pill"]];
const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, not ${b}`);
const lines = page => page.eval(() => {
  // Where an element's first words start, on the line box, so a pad or a trim counts.
  const words = el => { const node = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode(), range = document.createRange(); range.setStart(node, 0); range.setEnd(node, 1); return range.getBoundingClientRect(); };
  return [...document.querySelectorAll("[data-lines]")].map(cell => {
    const area = cell.querySelector("textarea"), s = getComputedStyle(area), copy = document.createElement("div"), box = area.getBoundingClientRect(), label = cell.querySelector(".area-field__label");
    copy.style.cssText = `position:absolute;top:0;left:0;padding-top:${s.paddingTop};border-top:${s.borderTopWidth} solid;font:${s.font}`; copy.textContent = "V"; document.body.append(copy);
    const value = box.top + words(copy).bottom - copy.getBoundingClientRect().top; copy.remove();
    const description = cell.querySelector(".area-field__description").getBoundingClientRect(), count = cell.querySelector(".area-field__count").getBoundingClientRect();
    const run = document.createRange(); run.selectNodeContents(cell.querySelector(".area-field__description"));
    const last = [...run.getClientRects()].at(-1); run.selectNodeContents(cell.querySelector(".area-field__count"));
    const number = run.getBoundingClientRect(), clear = document.documentElement.dir === "rtl" ? last.left - number.right : number.left - last.right;
    return { cell: cell.dataset.lines, line: words(label).bottom - value, top: label.getBoundingClientRect().top - cell.getBoundingClientRect().top, stacked: box.top >= label.getBoundingClientRect().bottom, bottom: count.bottom - description.bottom, clear };
  });
});

behaviour("field-room", ({ it }) => {
  for (const [name, query] of SETTINGS) {
    it(`Slider range's number fields hold every number of their range: ${name} (C7A-04)`, async page => {
      await page.eval(() => document.fonts.ready.then(() => true));
      const seen = await page.eval(() => [...document.querySelectorAll("[data-range]")].map(cell => [cell.dataset.range, [...cell.querySelectorAll("input[type=number]")].map(input => {
        const over = () => input.scrollWidth - input.clientWidth, value = input.value, out = [over()];
        // A step's value beside each end too, the longest a drag can leave.
        const step = Number(input.step), all = [Number(input.min), Number(input.max)]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        for (const number of [all[0], all[1], +(all[0] + step).toFixed(2), +(all[1] - step).toFixed(2)]) { set.call(input, String(number)); out.push(over()); }
        set.call(input, value); return Math.max(...out);
      }), cell.firstElementChild.scrollWidth - cell.clientWidth]));
      assert.equal(seen.length, 45);
      for (const [range, cut, over] of seen) { assert.deepEqual(cut, [0, 0], `${range}: cut by ${cut}`); assert.ok(over <= 0, `${range}: ${over} past its room`); }
    }, { query });

    it(`a Field's label is on the first line of a Textarea beside it: ${name} (C7A-06)`, async page => {
      for (const m of await lines(page)) {
        if (/^vertical| 160$/.test(m.cell)) { assert.ok(m.stacked, m.cell); near(m.top, 0, 0.5, `${m.cell}: nothing over a label on its own line`); }
        else { assert.ok(!m.stacked, m.cell); near(m.line, 0, 1, m.cell); }
      }
    }, { query });

    it(`the count ends the description's last line in every layout: ${name} (C7A-07)`, async page => {
      for (const m of await lines(page)) { near(m.bottom, 0, 0.5, m.cell); assert.ok(m.clear >= 0, `${m.cell}: the words run under the count by ${-m.clear}`); }
    }, { query });
  }

  it("a Slider without a readout reaches its own end, and so does its end label (C7A-03)", async page => {
    const seen = await page.eval(() => [...document.querySelectorAll("[data-ends]")].map(cell => {
      const slider = cell.firstElementChild, end = part => part?.getClientRects().length ? slider.getBoundingClientRect().right - part.getBoundingClientRect().right : 0;
      return [cell.dataset.ends, end(slider.querySelector(".area-slider__track")), end(slider.querySelector(".area-slider__ends")), slider.querySelector(".area-slider__label") && slider.matches(".area-slider--top") ? end(slider.querySelector(".area-slider__label")) : 0];
    }));
    assert.equal(seen.length, 54);
    for (const [slider, ...ends] of seen) for (const end of ends) near(end, 0, 0.1, slider);
  });

  it("Slider range's fill answers the pointer as Slider's does, a bar's ends with it (C7A-09)", async page => {
    for (const variant of ["rail", "track", "bar"]) {
      const cell = `[data-range="${variant} md thousands"]`, read = () => page.eval(s => { const track = document.querySelector(`${s} .area-slider-range__track`); return [getComputedStyle(track, "::before").backgroundColor, ...[...track.querySelectorAll(".area-slider__thumb")].map(thumb => getComputedStyle(thumb).backgroundColor)]; }, cell);
      const hover = await page.eval(s => { const probe = document.createElement("i"); probe.style.backgroundColor = "var(--area-selection-solid-hover)"; document.querySelector(s).append(probe); const color = getComputedStyle(probe).backgroundColor; probe.remove(); return color; }, cell);
      await page.eval(s => document.querySelector(s).scrollIntoView({ block: "center" }), cell); await page.move(2, 2); await page.settle();
      const rest = await read(); await page.hover(`${cell} .area-slider-range__track`); await page.settle(); const [fill, ...thumbs] = await read();
      assert.notEqual(rest[0], hover); assert.equal(fill, hover, variant);
      if (variant === "bar") assert.deepEqual(thumbs, [hover, hover]); else assert.deepEqual(thumbs, rest.slice(1), "a knob keeps its paint");
    }
  });

  it("a Textarea dragged narrow keeps room for its words, and never outgrows a narrow column (C7A-10)", async page => {
    for (const id of ["horizontal", "both"]) {
      await page.eval(i => document.getElementById(i).scrollIntoView({ block: "center" }), id);
      const from = await page.rect(`#${id}`); await page.move(from.x + from.width - 5, from.y + from.height - 5); await page.down(); await page.move(from.x - 10, from.y + from.height - 5); await page.up(); await page.frames();
      assert.equal((await page.rect(`#${id}`)).width, 80, id);
    }
    assert.equal((await page.rect("#narrow")).width, 40);
  });

  it("options beside a label under auto start on its line", async page => {
    const [label, stack] = await page.eval(() => [".area-field__label", ".area-stack"].map(part => document.querySelector(`#options ${part}`).getBoundingClientRect().top));
    near(label, stack, 0.5, "both start at the row's top");
  });

  it("a toast with a title alone is one line, a bar as a message alone is (C7A-13)", async page => {
    const read = id => page.eval(i => { const toast = document.querySelector(`#${i} .area-toast`), s = getComputedStyle(toast); return { height: toast.offsetHeight, corner: s.borderTopLeftRadius, lines: toast.querySelector(".area-toast__content").childElementCount }; }, id);
    const [title, message, pair] = [await read("title"), await read("message"), await read("pair")];
    assert.deepEqual(title, message); assert.equal(title.lines, 1);
    assert.ok(pair.height > title.height && pair.lines === 2 && parseFloat(pair.corner) > parseFloat(title.corner), JSON.stringify(pair));
  });
});
