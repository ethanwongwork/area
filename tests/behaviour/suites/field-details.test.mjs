// Field and picker details (system review 2026-12-22, the fields and pickers batch). Fixture: fixtures/field-details.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const at = name => `[data-case="${name}"]`;
const log = (page, name) => page.eval(n => window.__log.filter(([who]) => who === n).map(([, value]) => value), name);
const color = (page, selector, prop, pseudo) => page.eval((s, p, e) => getComputedStyle(document.querySelector(s), e)[p], selector, prop, pseudo);

behaviour("field-details", ({ it }) => {
  it("Number field: Shift pressed mid-scrub speeds the drag up from there, and Escape puts the first value back (F-08)", async page => {
    const grip = await page.rect(`${at("scrub")} .area-number-field__scrub`);
    const still = modifiers => page.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...page.mouse, button: "left", buttons: 1, modifiers, pointerType: "mouse" });
    await page.move(grip.cx, grip.cy); await page.down(); await page.move(grip.cx + 40, grip.cy);
    assert.equal((await log(page, "scrub")).at(-1), 105);
    await still(8); await page.frames();
    assert.equal((await log(page, "scrub")).at(-1), 105, "the distance already travelled keeps its speed");
    await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: grip.cx + 56, y: grip.cy, button: "left", buttons: 1, modifiers: 8, pointerType: "mouse" }); await page.frames();
    assert.equal((await log(page, "scrub")).at(-1), 125);
    await page.press("Escape"); await page.up();
    assert.equal((await log(page, "scrub")).at(-1), 100);
    assert.deepEqual(await log(page, "scrub-commit"), []);
  });
  it("OTP field: a required code half typed can't be submitted; a whole one can (F-24)", async page => {
    await page.eval(() => document.querySelector("#code input").focus()); await page.type("12");
    await page.click("#code button"); await page.settle();
    assert.deepEqual(await log(page, "submit"), []);
    assert.match(await page.eval(() => document.querySelector("#code input").validationMessage), /6/);
    await page.eval(() => document.querySelector("#code input").focus()); await page.press("End"); await page.type("3456");
    await page.click("#code button"); await page.settle();
    assert.deepEqual(await log(page, "submit"), ["123456"]);
  });
  it("Time field: AM / PM leads where the locale writes it first, the arrows follow, and a Field doesn't stretch it (F-19, F-20)", async page => {
    const segments = await page.eval(s => [...document.querySelectorAll(`${s} .area-time-field__segment`)].map(e => e.textContent), at("time"));
    assert.deepEqual(segments, ["오전", "9", "30"]);
    await page.eval(s => document.querySelector(`${s} .area-time-field__segment`).focus(), at("time"));
    await page.press("ArrowRight"); await page.press("ArrowUp");
    assert.deepEqual(await log(page, "time"), ["10:30"]);
    assert.ok((await page.rect(`${at("time")} .area-time-field`)).width < 120);
  });
  it("Color swatch picker: a narrow place gets fewer columns, and Down goes to the swatch below (PK-28)", async page => {
    const box = await page.eval(s => { const e = document.querySelector(`${s} .area-color-swatch-picker`); return [e.clientWidth, e.scrollWidth]; }, at("swatches"));
    assert.equal(box[1], box[0]);
    const below = await page.eval(s => { const cells = [...document.querySelectorAll(`${s} label`)].map(c => c.getBoundingClientRect()); return cells.findIndex(c => c.top > cells[0].top); }, at("swatches"));
    await page.eval(s => document.querySelector(`${s} input`).focus(), at("swatches")); await page.press("ArrowDown");
    assert.deepEqual(await log(page, "swatch"), [`hsl(${below * 40} 80% 60%)`]);
  });
  it("Slider and Slider range in a Setting row are as wide as the fields beside them (X-08)", async page => {
    const widths = await page.eval(s => [...document.querySelectorAll(`${s} :is(.area-setting-row__control > *)`)].map(e => Math.round(e.getBoundingClientRect().width)), at("row"));
    assert.equal(widths.length, 3); assert.ok(widths[0] > 200); assert.equal(new Set(widths).size, 1, String(widths));
  });
  it("An invalid Slider, Slider range and Switch wear the fields' error edge; a disabled one drops it (D-11)", async page => {
    const s = at("invalid"), red = await color(page, `${s} .area-input`, "borderTopColor");
    assert.equal(await color(page, `${s} .area-slider__rail`, "outlineColor"), red);
    assert.equal(await color(page, `${s} .area-slider__thumb`, "borderTopColor"), red);
    assert.notEqual(await color(page, `${s} .area-slider[data-disabled] .area-slider__thumb`, "borderTopColor"), red);
    assert.equal(await color(page, `${s} .area-slider-range__track`, "outlineColor", "::after"), red);
    for (const n of [1, 2]) assert.equal(await page.eval((s, n) => getComputedStyle(document.querySelectorAll(`${s} .area-switch__track`)[n - 1]).borderTopColor, s, n), red);
  });
  it("An invalid group's options keep the error edge under the pointer (SW-05)", async page => {
    const s = at("invalid"), red = await color(page, `${s} .area-input`, "borderTopColor");
    for (const control of [".area-checkbox-group .area-checkbox__control", ".area-radio-group .area-radio__control"]) {
      const rest = await color(page, `${s} ${control}`, "backgroundColor");
      await page.hover(`${s} ${control}`); await page.settle();
      assert.equal(await color(page, `${s} ${control}`, "borderTopColor"), red, control);
      assert.notEqual(await color(page, `${s} ${control}`, "backgroundColor"), rest, `${control} answers the pointer`);
    }
  });
  it("Editable text takes a native aria-label (F-27)", async page => {
    assert.equal(await page.eval(s => document.querySelector(`${s} [role="button"]`).getAttribute("aria-label"), at("named")), "Layer name: Title");
  });
  it("A label that carries a mark shows it whole, and its words keep their descenders (S4-02)", async page => {
    const seen = await page.eval(s => { const [marked, plain] = [...document.querySelectorAll(`${s} .area-field__label`)];
      const box = e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, middle: (r.top + r.bottom) / 2 }; };
      const range = document.createRange(); range.selectNodeContents(plain);
      return { label: box(marked), mark: box(marked.querySelector("svg")), action: box(marked.parentElement.querySelector("button")), plain: box(plain), size: parseFloat(getComputedStyle(plain).fontSize), trim: getComputedStyle(plain).textBoxTrim }; }, at("panel"));
    assert.ok(seen.mark.top >= seen.label.top - 0.1 && seen.mark.bottom <= seen.label.bottom + 0.1, JSON.stringify(seen));
    assert.ok(Math.abs(seen.mark.middle - seen.action.middle) <= 1, JSON.stringify(seen));
    assert.equal(seen.trim, "trim-both"); assert.ok(seen.plain.bottom - seen.plain.top >= 1.3 * seen.size, "the words keep their line, so nothing under the baseline is cut");
  });
  it("A Panel heading's Segmented and outline Button end on the fields' column; a ghost Button hangs past it (S4-03)", async page => {
    const seen = await page.eval(s => { const end = q => document.querySelector(`${s} ${q}`).getBoundingClientRect().right; return { field: document.querySelector("#column").closest(".area-input").getBoundingClientRect().right, segmented: end(".area-panel__actions > .area-segmented"), ghost: end(".area-panel__actions > .area-button--ghost"), outline: end(".area-panel__actions > .area-button--outline") }; }, at("panel"));
    assert.ok(Math.abs(seen.segmented - seen.field) <= 0.5 && Math.abs(seen.outline - seen.field) <= 0.5 && seen.ghost > seen.field + 1, JSON.stringify(seen));
  });
  it("A Color picker's track takes a press past its paint, and paints only the track (S4-10)", async page => {
    const track = `${at("tracks")} .area-color-picker__hue`, before = await page.eval(s => document.querySelector(s).value, track);
    const m = await page.eval(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), c = getComputedStyle(e); e.scrollIntoView({ block: "center" }); return { height: r.height, inner: e.clientHeight, clip: c.backgroundClip.split(",").map(v => v.trim()) }; }, track);
    assert.ok(m.height >= 24 && m.inner < 24, JSON.stringify(m)); assert.ok(m.clip.every(v => v === "padding-box"), JSON.stringify(m));
    const at24 = await page.eval(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + r.width * 0.25, y: r.y + 1.5 }; }, track);
    for (const type of ["mousePressed", "mouseReleased"]) await page.send("Input.dispatchMouseEvent", { type, ...at24, button: "left", clickCount: 1 });
    assert.notEqual(await page.eval(s => document.querySelector(s).value, track), before);
  });
});
