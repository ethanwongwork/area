// A value the page refuses does not stick, show or submit, and a control that goes out of use stops (system review
// phase 7, C7C-01 to C7C-10, C7C-12). Fixture: fixtures/own-value.jsx. Real keys and presses only.
// suites/own-value.test.mjs runs it on React 19, react18-own-value on 18.3.
import assert from "node:assert/strict";

const log = page => page.eval(() => window.__log.splice(0));
const sent = (page, family) => page.eval(f => new FormData(document.getElementById(f)).get("v"), family);
const field = (page, family) => page.eval(f => { const e = document.querySelector(`#${f} :is(input:not([type=hidden]), textarea, [role=spinbutton])`); return e.value ?? e.textContent; }, family);
const focus = async (page, selector) => { await page.eval(s => { const e = document.querySelector(s); e.scrollIntoView({ block: "center" }); e.focus(); e.select?.(); }, selector); await page.frames(3); };
const blur = async page => { await page.eval(() => document.activeElement?.blur()); await page.settle(); };
const more = async (page, family, props) => { await page.eval((f, p) => window.__more(f, p), family, props); await page.settle(); };
const set = async (page, family, value) => { await page.eval((f, v) => window.__set(f, v), family, value); await page.settle(); };
const reset = async (page, family) => { await page.eval(f => document.getElementById(f).reset(), family); await page.settle(); };
const parts = page => page.eval(() => [...document.querySelectorAll("#time [role=spinbutton]")].map(e => e.textContent).join(":"));
const hue = page => page.eval(() => Number(document.querySelector("#picker .area-color-picker__hue").value));
const HEX = "#picker .area-color-picker__fields input";
/** What the picker shows: its hex field and the color its swatch is drawn in. */
const color = page => page.eval(s => [document.querySelector(s).value, document.querySelector("#picker .area-color-picker").style.getPropertyValue("--_swatch-color")], HEX);

export function ownValue(it, modes) {
  for (const strict of modes) {
    const refused = { query: `?mode=refused${strict}` }, held = { query: `?mode=held${strict}` }, own = { query: `?mode=own${strict}` };
    const named = name => `${name}${strict ? " (StrictMode)" : ""}`;

    it(named("Combobox: a refused option gives the page's text back and is told once (C7C-01)"), async page => {
      await focus(page, "#combobox input"); await page.press("ArrowDown"); await page.press("ArrowDown"); await page.press("Enter"); await page.settle();
      assert.deepEqual(await log(page), [["combobox", "b", "keydown"]]);
      assert.equal(await field(page, "combobox"), "Alpha");
      for (let i = 0; i < 2; i++) { await blur(page); await focus(page, "#combobox input"); }
      assert.deepEqual(await log(page), [], "a later blur tells nothing");
      await page.press("Escape"); await page.settle();
      assert.deepEqual(await log(page), [["combobox", null, "keydown"]]);
      assert.equal(await field(page, "combobox"), "Alpha"); assert.equal(await sent(page, "combobox"), "a");
      await set(page, "combobox", "c"); assert.equal(await field(page, "combobox"), "Gamma");
    }, refused);

    it(named("Combobox: typed text of one's own that the page takes stays (C7C-01)"), async page => {
      await focus(page, "#custom input"); await page.type("Teal"); await blur(page);
      assert.deepEqual(await log(page), [["custom", null, "blur"]]);
      assert.equal(await field(page, "custom"), "Teal");
      assert.equal(await sent(page, "custom"), "Teal");
      // Cleared from outside after that, an old text does not come back.
      await set(page, "custom", "b"); await set(page, "custom", null); assert.equal(await field(page, "custom"), "");
    }, held);

    it(named("Combobox: typed text of one's own that the page refuses goes (C7C-01)"), async page => {
      await focus(page, "#custom input"); await page.type("Teal"); await blur(page);
      assert.deepEqual(await log(page), [["custom", null, "blur"]]);
      assert.equal(await field(page, "custom"), "Alpha"); assert.equal(await sent(page, "custom"), "a");
    }, refused);

    it(named("Combobox: a taken option and text being typed are left alone"), async page => {
      await focus(page, "#combobox input"); await page.press("ArrowDown"); await page.press("ArrowDown"); await page.press("Enter"); await page.settle();
      assert.equal(await field(page, "combobox"), "Beta"); assert.equal(await sent(page, "combobox"), "b");
      await focus(page, "#combobox input"); await page.type("Ga"); await page.settle();
      assert.equal(await field(page, "combobox"), "Ga");
    }, held);

    for (const [mode, options] of Object.entries({ own, held }))
      it(named(`Combobox, ${mode}: Escape and a blur change nothing in a read-only one (C7C-05)`), async page => {
        await more(page, "combobox", { readOnly: true }); await focus(page, "#combobox input");
        for (const key of ["Escape", "ArrowDown", "Enter", "x"]) await page.press(key);
        await blur(page);
        assert.deepEqual(await log(page), []); assert.equal(await field(page, "combobox"), "Alpha"); assert.equal(await sent(page, "combobox"), "a");
      }, options);

    it(named("Time field: a refused time is not shown or submitted, from the keys or the list (C7C-02)"), async page => {
      await focus(page, "#time [role=spinbutton]"); await page.press("ArrowUp"); await page.press("ArrowUp"); await page.settle();
      assert.deepEqual(await log(page), [["time", "10:30", "keydown"], ["time", "10:30", "keydown"]]);
      assert.equal(await parts(page), "09:30"); assert.equal(await sent(page, "time"), "09:30");
      await page.click("#time .area-time-field__trigger"); await page.settle();
      await page.eval(() => [...document.querySelectorAll("#time [role=menuitemradio]")].find(e => /11:00/.test(e.textContent)).click()); await page.settle();
      assert.deepEqual((await log(page)).map(([, value]) => value), ["11:00"]);
      assert.equal(await parts(page), "09:30"); assert.equal(await sent(page, "time"), "09:30");
      await set(page, "time", "12:15"); assert.equal(await parts(page), "12:15");
    }, refused);

    for (const [mode, options] of Object.entries({ own, held, refused }))
      it(named(`Time field, ${mode}: an emptied part stays empty until it is typed again (C7C-02)`), async page => {
        await focus(page, "#time [role=spinbutton]"); await page.press("Backspace"); await page.settle();
        assert.deepEqual(await log(page), [["time", null, "keydown"]]); assert.equal(await parts(page), "––:30");
        assert.equal(await sent(page, "time"), mode === "refused" ? "09:30" : "", "what is sent is the value");
        await page.type("08"); await page.settle();
        assert.deepEqual((await log(page)).at(-1), ["time", "08:30", "keydown"]);
        assert.equal(await parts(page), mode === "refused" ? "09:30" : "08:30"); assert.equal(await sent(page, "time"), mode === "refused" ? "09:30" : "08:30");
      }, options);

    it(named("Color picker: a refused color goes back, and the next change counts from the page's (C7C-03)"), async page => {
      const before = await color(page);
      await focus(page, "#picker .area-color-picker__channel");
      for (let i = 0; i < 3; i++) { await page.press("ArrowUp", { modifiers: ["Shift"] }); await page.settle(); assert.deepEqual(await color(page), before); }
      const told = await log(page); assert.equal(told.length, 3); assert.equal(new Set(told.map(([, value]) => value)).size, 1, "each is told from the same color");
      await focus(page, HEX); await page.type("ABCDEF"); await page.press("Enter"); await page.settle();
      assert.deepEqual(await log(page), [["picker", "#ABCDEF", "keydown"]]); assert.deepEqual(await color(page), before);
      assert.equal(await sent(page, "picker"), "#112233");
      await set(page, "picker", "#445566"); assert.equal((await color(page))[0], "445566");
    }, refused);

    it(named("Color picker: a gray the page takes keeps its hue (C7C-03)"), async page => {
      const was = await hue(page); assert.equal(was, 210);
      await focus(page, "#picker .area-color-picker__channel");
      for (let i = 0; i < 8; i++) await page.press("ArrowLeft", { modifiers: ["Shift"] });
      await page.settle(); assert.match((await log(page)).at(-1)[1], /^#(..)\1\1$/); assert.equal(await hue(page), was);
    }, held);

    it(named("Color picker: every change passes its event (C7C-12)"), async page => {
      await focus(page, HEX); await page.type("ABCDEF"); await blur(page);
      await focus(page, "#rgb .area-color-picker__fields input"); await page.type("90"); await page.press("Enter"); await page.settle();
      await focus(page, "#rgb .area-color-picker__slider"); await page.press("ArrowRight"); await page.settle();
      await focus(page, "#gamut .area-color-picker__fields input"); await page.type("50"); await page.press("Enter"); await page.settle();
      const told = await log(page);
      assert.deepEqual(told.map(([family, , event]) => [family, event]), [["picker", "blur"], ["rgb", "keydown"], ["rgb", "change"], ["gamut", "keydown"]]);
    }, own);

    for (const [mode, options] of Object.entries({ held, refused }))
      it(named(`Date picker, ${mode}: a date typed, then Tab, is told once (C7C-04)`), async page => {
        await page.click("#date button"); await page.settle();
        const typed = ".area-date-picker__panel input"; const before = await page.eval(s => document.querySelector(s).value, typed);
        await focus(page, typed); await page.type("October 14, 2026"); await page.press("Tab"); await page.settle();
        assert.deepEqual(await log(page), [["date", "2026-10-14", "blur"]]);
        const shown = await page.eval(s => document.querySelector(s).value, typed);
        assert.equal(shown, mode === "held" ? "October 14, 2026" : before); assert.equal(await sent(page, "date"), mode === "held" ? "2026-10-14" : "2026-10-05");
        await focus(page, typed); await page.press("Tab"); await page.settle(); assert.deepEqual(await log(page), []);
      }, options);

    it(named("Slider: a drag keeps its input in one mode and lands where it did (C7C-06)"), async page => {
      for (const family of ["slider", "slow"]) {
        await page.eval(f => document.getElementById(f).scrollIntoView({ block: "center" }), family);
        const r = await page.rect(`#${family} .area-slider__track`);
        await page.move(r.x + r.width * 0.4, r.cy); await page.down(); await page.move(r.x + r.width * 0.7, r.cy, { steps: 8 }); await page.up(); await page.settle();
        const value = await field(page, family); assert.ok(Math.abs(value / (family === "slow" ? 10 : 1) - 7) <= 0.5, `${family} at ${value}`);
        assert.equal((await log(page)).at(-1)[1], Number(value)); assert.equal(await sent(page, family), value);
      }
      assert.deepEqual(await page.eval(() => window.__errors), []);
    }, own);

    const scrub = async page => { await page.eval(() => document.getElementById("number").scrollIntoView({ block: "center" })); const r = await page.rect("#number .area-number-field__scrub"); await page.move(r.cx, r.cy); await page.down(); return r; };
    for (const off of ["disabled", "readOnly"])
      it(named(`Number field: a scrub ends when the field is ${off} (C7C-07)`), async page => {
        const r = await scrub(page); await page.move(r.cx + 25, r.cy); await page.settle();
        assert.deepEqual((await log(page)).at(-1).slice(0, 2), ["number", 8]);
        await more(page, "number", { [off]: true });
        assert.deepEqual(await log(page), [["commit", 8, null]], "what it had reached is final");
        await page.move(r.cx + 60, r.cy); await page.up(); await page.settle();
        assert.deepEqual(await log(page), []); assert.equal(await page.eval(() => document.querySelector("#number [data-scrubbing]")), null);
      }, own);

    it(named("Number field: a value that is no change is not told (C7C-08), nor a press on the handle (C7C-09)"), async page => {
      await more(page, "number", { max: 5 }); await focus(page, "#number input"); await page.type("50"); await page.press("Enter"); await page.settle();
      assert.deepEqual(await log(page), []); assert.equal(await field(page, "number"), "5");
      await scrub(page); await page.up(); await page.settle(); assert.deepEqual(await log(page), []);
      await focus(page, "#number input"); await page.type("3"); await page.press("Enter"); await page.settle();
      assert.deepEqual(await log(page), [["number", 3, "keydown"], ["commit", 3, null]]);
    }, own);

    for (const [mode, options] of Object.entries({ own, held }))
      it(named(`Password field, ${mode}: a shown password hides when the field is disabled, and is told (C7C-10)`), async page => {
        await page.click("#password button"); await page.settle();
        const type = () => page.eval(() => document.querySelector("#password input").type);
        assert.equal(await type(), "text"); await log(page);
        await more(page, "password", { disabled: true }); assert.equal(await type(), "password"); assert.deepEqual(await log(page), [["password", false, null]]);
        await more(page, "password", {}); assert.equal(await type(), "password", "it stays hidden");
      }, options);
    it(named("Password field: one the page keeps shown is still hidden while disabled (C7C-10)"), async page => {
      await set(page, "password", true); await more(page, "password", { disabled: true });
      assert.equal(await page.eval(() => document.querySelector("#password input").type), "password");
    }, refused);

    it(named("a default given later changes nothing shown or sent, as `defaultX` is read once"), async page => {
      const later = { combobox: "c", time: "11:45", picker: "#445566", rgb: "#445566", gamut: { l: 0.5, c: 0.05, h: 30 }, color: "#445566", date: "2026-10-20", number: 9, slider: 7, slow: 70,
        alignment: "top-left", swatches: "#3e63dd", composer: "later", otp: "34" };
      for (const [family, value] of Object.entries(later)) {
        const before = [await sent(page, family), await field(page, family)];
        await set(page, family, value); assert.deepEqual([await sent(page, family), await field(page, family)], before, `${family}: a later default changes nothing`);
      }
      assert.deepEqual(await log(page), []);
    }, own);

    it(named("a reset after a change goes back too"), async page => {
      await focus(page, "#slider input"); await page.press("ArrowRight"); await page.settle(); assert.equal(await sent(page, "slider"), "5");
      await reset(page, "slider"); assert.equal(await sent(page, "slider"), "4"); assert.equal(await page.eval(() => document.querySelector("#slider .area-slider").style.getPropertyValue("--_pct")), "40%");
      await focus(page, "#number input"); await page.type("8"); await page.press("Enter"); await reset(page, "number"); assert.equal(await sent(page, "number"), "5");
      await focus(page, HEX); await page.type("ABCDEF"); await page.press("Enter"); await reset(page, "picker"); assert.equal((await color(page))[0], "112233");
    }, own);
  }}
