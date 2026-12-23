// Data display, the refinement pass of 2026-12-23 (docs/research/system-review-2026-12-22: DA-07, DA-17, DA-18, DA-23,
// DA-30, CD-22, D-28). Fixture: fixtures/data-display.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

behaviour("data-display", ({ it }) => {
  it("a mark in a cell stands on the row's line (its words on their baseline, a wordless one on their capitals) and never makes the row taller", async page => {
    const off = await page.eval(() => [...document.querySelectorAll("[data-case]")].flatMap(at => {
      const rows = [...at.querySelectorAll("tr[data-row]")], plain = rows[0].getBoundingClientRect().height;
      return rows.slice(1).flatMap(row => {
        const [first, cell] = row.children, name = `${at.dataset.case} ${row.dataset.row}`;
        if (name.endsWith("sm avatar sm")) return []; // as tall as the small table's row, which grows for it
        const grew = row.getBoundingClientRect().height - plain;
        // The foot of a line's words, and their capitals' middle: an empty inline box a capital tall stands on the baseline.
        const cap = el => { const i = Object.assign(document.createElement("span"), { style: "display:inline-block;inline-size:0;block-size:1cap;vertical-align:baseline" }); el.prepend(i); const r = i.getBoundingClientRect(); i.remove(); return r; };
        const mark = cell.querySelector(".area-switch__track") ?? cell.firstElementChild, words = cap(first);
        const text = [mark, ...mark.querySelectorAll("*")].find(el => el.childNodes.length === 1 && el.firstChild.nodeType === 3 && el.textContent === "Text");
        const m = mark.getBoundingClientRect(), by = text && !/flex|grid/.test(getComputedStyle(text).display) ? cap(text).bottom - words.bottom : m.top + m.height / 2 - words.top - words.height / 2;
        return Math.abs(by) > 1 || grew > 0.6 ? [`${name}: ${by.toFixed(2)} off, ${grew.toFixed(2)} taller`] : [];
      });
    }));
    assert.deepEqual(off, []);
  }, { fresh: false });

  it("a number column's sort arrow leads its words, which end where a plain heading's do and stand on its line", async page => {
    const read = await page.eval(() => [...document.querySelectorAll("[data-case]")].map(at => {
      const [, plain, sort] = at.querySelectorAll("thead th"), text = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
      const label = sort.querySelector(".area-button__label"), arrow = sort.querySelector(".area-button__icon").getBoundingClientRect(), a = text(plain), b = text(label);
      const end = (cell, r) => cell.getBoundingClientRect().right - parseFloat(getComputedStyle(cell).paddingRight) - r.right;
      return { at: at.dataset.case, leads: arrow.right <= b.left, end: end(sort, b) - end(plain, a), line: b.top - a.top, arrow: arrow.height,
        same: getComputedStyle(label).color === getComputedStyle(plain).color && getComputedStyle(label).fontWeight === getComputedStyle(plain).fontWeight };
    }));
    for (const r of read) {
      assert.ok(r.leads, `${r.at}: the arrow leads`);
      assert.ok(Math.abs(r.end) <= 0.5, `${r.at}: the words end ${r.end} off`);
      assert.ok(Math.abs(r.line) <= 0.5, `${r.at}: the words stand ${r.line} off`);
      assert.ok(r.arrow <= 16, `${r.at}: the arrow is the small one`);
      assert.ok(r.same, `${r.at}: a sortable heading reads as a plain one`);
    }
  }, { fresh: false });

  const copy = () => [...document.querySelectorAll("[data-code]")].map(at => {
    const box = el => at.querySelector(el).getBoundingClientRect(), line = box(".area-code-block__line"), button = box(".area-code-block__actions .area-button"), block = box(".area-code-block");
    const ground = getComputedStyle(at.querySelector(".area-code-block__actions"), "::before");
    return { at: at.dataset.code, off: button.top + button.height / 2 - line.top - line.height / 2, end: block.right - button.right, top: button.top - block.top, ground: ground.content !== "none", tall: parseFloat(ground.height) - line.height };
  });
  for (const query of ["", "?rtl"]) it(`the floating copy centres on the first line, over the line's own ground, at the code's end${query ? ", right to left too" : ""}`, async page => {
    for (const r of await page.eval(copy)) {
      assert.ok(Math.abs(r.off) <= 0.5, `${r.at}: ${r.off} off the line`);
      assert.ok(Math.abs(r.end - r.top) <= 0.5, `${r.at}: ${r.end} from the end, ${r.top} from the top`);
      assert.ok(r.ground && Math.abs(r.tall) <= 0.5, `${r.at}: the ground is the line tall (${r.tall})`);
    }
  }, query ? { query } : { fresh: false });

  it("a press on a Button in a linked card presses the Button alone; a press on the card gives", async page => {
    await page.hover("#action"); await page.down(); await page.settle();
    assert.equal(await page.style("#card", "scale"), "none");
    await page.move(0, 0); await page.up();
    const box = await page.rect("#card");
    await page.move(box.x + 8, box.y + 8); await page.down(); await page.settle();
    assert.notEqual(await page.style("#card", "scale"), "none");
    await page.move(0, 0); await page.up();
  });

  it("the last series shown says it can't be hidden, and pressing it hides nothing", async page => {
    const state = () => page.eval(() => [...document.querySelectorAll("#chart .area-chart__legend-item")].map(b => [b.getAttribute("aria-pressed"), b.getAttribute("aria-disabled")]));
    assert.deepEqual(await state(), [["true", null], ["true", null]]);
    await page.click("#chart .area-chart__legend-item");
    assert.deepEqual(await state(), [["false", null], ["true", "true"]]);
    await page.click("#chart .area-chart__legend-item:nth-child(2)");
    assert.deepEqual(await state(), [["false", null], ["true", "true"]]);
  });

  it("a video that can't load says so in place of its controls, and announces it", async page => {
    for (const [at, words] of [["#video", "Failed"], ["#sources", "Couldn't load the video"]]) {
      await page.waitFor(s => Boolean(document.querySelector(`${s} .area-video-player__notice`)), { args: [at], timeout: 5000 });
      assert.equal(await page.eval(s => document.querySelector(`${s} .area-video-player__notice`).textContent, at), words);
      assert.equal(await page.eval(s => document.querySelectorAll(`${s} button`).length, at), 0);
    }
  });
});
