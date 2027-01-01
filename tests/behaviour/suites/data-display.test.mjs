// Data display, the refinement pass of 2026-12-23 (docs/research/system-review-2026-12-22: DA-07, DA-17, DA-18, DA-23,
// DA-30, CD-22, D-28). Fixture: fixtures/data-display.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

behaviour("data-display", ({ it }) => {
  // A test per type: read in one call, the five took 18 to 27 s on a busy machine, past the call's own limit.
  for (const type of [12, 13, 14, 15, 16]) it(`a mark in a cell stands on the row's line (its words on their baseline, a wordless one on their capitals) and never makes the row taller, at type ${type}`, async page => {
    const cases = await page.eval(type => document.querySelectorAll(`[data-case^="${type}/"]`).length, type);
    assert.equal(cases, 3);
    const off = await page.eval(type => [...document.querySelectorAll(`[data-case^="${type}/"]`)].flatMap(at => {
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
    }), type);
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

  // The same rows twice: each named by a plain cell, then by a row's heading (`scope="row"`).
  const twin = (page, row, read) => page.eval(([row, read]) => ["td", "th"].map(at => {
    const tr = document.querySelector(`[data-heading="${at}"] [data-row="${row}"]`), of = new Function("el", `return ${read}`);
    return [...tr.children].map(cell => of(cell));
  }), [row, read]);
  const same = async (page, row, read, say) => { const [td, th] = await twin(page, row, read); assert.deepEqual(th, td, say); return td; };

  it("a row's heading looks like the cell it stands in: the flush plate's overhang at rest, selected, hovered and pressed (DA-24, R3-01)", async page => {
    // Read off the screen (C5C-05c, 2026-12-27): the overhang was a cell's shadow, computed but never painted in a table with
    // collapsed borders. Each end of the row, near its top and so above the words, 4 outside its cells and 1 inside, against the page beside it.
    const painted = async at => {
      await page.settle();
      const box = await page.eval(at => { const t = document.querySelector(at), r = t.getBoundingClientRect(); if (r.top < 40 || r.bottom > innerHeight) t.scrollIntoView({ block: "center" }); const b = t.getBoundingClientRect(); return [b.left, b.top + 5, b.right]; }, at);
      const { data } = await page.send("Page.captureScreenshot", { format: "png" });
      return page.eval(async (data, [l, y, r]) => {
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob()), k = bitmap.width / innerWidth;
        const ctx = Object.assign(document.createElement("canvas"), { width: bitmap.width, height: bitmap.height }).getContext("2d", { willReadFrequently: true }); ctx.drawImage(bitmap, 0, 0);
        const px = x => [...ctx.getImageData(Math.floor(x * k), Math.floor(y * k), 1, 1).data.slice(0, 3)].join();
        return { start: px(l - 4), first: px(l + 1), last: px(r - 2), end: px(r + 4), ground: px(l - 14) };
      }, data, box);
    };
    const whole = (seen, say) => {
      assert.equal(seen.start, seen.first, `${say}: the start overhang is the row's plate`);
      assert.equal(seen.end, seen.last, `${say}: the end overhang is the row's plate`);
      assert.notEqual(seen.start, seen.ground, `${say}: the plate reads against the page`);
    };
    for (const at of ["td", "th"]) whole(await painted(`[data-heading="${at}"] [data-row="selected"]`), `selected ${at}`);
    await same(page, "selected", "getComputedStyle(el).transition", "the overhang fades with the fill");
    const read = async at => { await page.settle(); return page.eval(at => [...document.querySelector(`[data-heading="${at}"] [data-row="rest"]`).children].map(el => getComputedStyle(el).backgroundColor), at); };
    for (const state of ["hovered", "pressed"]) {
      const seen = {};
      for (const at of ["td", "th"]) {
        // In the middle first: a row brought only to the window's edge was scrolled again to be read, from under the pointer.
        await page.eval(at => document.querySelector(at).scrollIntoView({ block: "center" }), `[data-heading="${at}"] [data-row="rest"]`);
        await page.hover(`[data-heading="${at}"] [data-row="rest"] td:last-child`);
        if (state === "pressed") await page.down();
        seen[at] = await read(at);
        whole(await painted(`[data-heading="${at}"] [data-row="rest"]`), `${state} ${at}`);
        if (state === "pressed") await page.up();
      }
      assert.deepEqual(seen.th, seen.td, state);
    }
    await page.move(0, 0);
  });

  it("a row's heading keeps its row's rule, padding, baseline and controls as a cell does (R3-02)", async page => {
    const rule = await same(page, "last", "getComputedStyle(el).borderBlockEndWidth", "a group's last row");
    assert.ok(rule.every(width => parseFloat(width) > 0), `the rule under a group runs the whole row (${rule})`);
    await same(page, "choice", "getComputedStyle(el).paddingBlockEnd", "a last row with a Checkbox");
    await same(page, "baseline", "getComputedStyle(el).verticalAlign", "baseline");
    await same(page, "control", "el.firstElementChild ? getComputedStyle(el.firstElementChild).marginBlock + el.getBoundingClientRect().height : ''", "a Button");
  }, { fresh: false });

  it("a Citation's \"+2\" stands on its name's baseline at every type", async page => {
    const off = await page.eval(() => [...document.querySelectorAll("[data-more]")].map(at => {
      const foot = el => { const i = Object.assign(document.createElement("span"), { style: "display:inline-block;inline-size:0;block-size:0;vertical-align:baseline" }); el.prepend(i); const y = i.getBoundingClientRect().bottom; i.remove(); return y; };
      return [at.dataset.more, Math.round((foot(at.querySelector(".area-citation__count")) - foot(at.querySelector(".area-citation__label"))) * 100) / 100];
    }));
    assert.deepEqual(off.filter(([, by]) => Math.abs(by) > 0.1), []);
    assert.equal(off.length, 5);
  }, { fresh: false });
  it("a token's value stands on its name's baseline at every type", async page => {
    const off = await page.eval(() => [...document.querySelectorAll("[data-token]")].map(at => {
      const foot = el => { const i = Object.assign(document.createElement("span"), { style: "display:inline-block;inline-size:0;block-size:0;vertical-align:baseline" }); el.prepend(i); const y = i.getBoundingClientRect().bottom; i.remove(); return y; };
      return [at.dataset.token, Math.round((foot(at.querySelector(".area-token-row__value")) - foot(at.querySelector(".area-code__label"))) * 100) / 100];
    }));
    assert.deepEqual(off.filter(([, by]) => Math.abs(by) > 0.1), []);
    assert.equal(off.length, 5);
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
