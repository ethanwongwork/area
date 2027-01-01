// A form reset returns a field to its latest default, as the browser's own fields do (owner, 2026-12-30, C7C-11).
// Fixture: fixtures/later-default.jsx. suites/later-default.test.mjs runs it on React 19, react18-later-default on 18.3.
import assert from "node:assert/strict";
import { must } from "./suite.mjs";

/** Each family's later default, and what makes a control empty again where it can be. */
const LATER = {
  alignment: "top-left", box: [8, 8, 8, 8], boxLink: true, calendar: "2026-10-20", days: ["2026-10-12", "2026-10-20"], checkbox: true, checkboxes: ["b"], color: "#445566", colorAlpha: "#44556680", picker: "#445566",
  swatches: "#3e63dd", combobox: "c", composer: "later", custom: "c", customs: ["b", "c"], date: "2026-10-20", dates: { start: "2026-10-12", end: "2026-10-20" }, input: "later", number: 9, otp: "34", password: "later",
  radios: "b", search: "later", segmented: "c", select: "c", slider: 7, range: [30, 60], switch: true, tags: ["b", "c"], text: "later", time: "11:45", toggles: ["b"],
};
const FIRST = { alignment: "center", box: [1, 1, 1, 1], boxLink: false, calendar: "2026-10-05", days: ["2026-10-05"], checkbox: false, checkboxes: ["a"], color: "#112233", colorAlpha: "#112233FF", picker: "#112233",
  swatches: "#e5484d", combobox: "a", composer: "", custom: "a", customs: ["a"], date: "2026-10-05", dates: { start: "2026-10-05", end: "2026-10-07" }, input: "one", number: 5, otp: "12", password: "one",
  radios: "a", search: "one", segmented: "a", select: "a", slider: 4, range: [20, 80], switch: false, tags: ["a"], text: "one", time: "09:30", toggles: ["a"] };
/** With its default taken away, a reset leaves each of these with nothing. */
const EMPTY = { checkboxes: [], combobox: null, custom: null, customs: [], date: null, dates: null, tags: [], time: null, toggles: [] };

// What a family shows and what it sends.
const state = (page, family) => page.eval(f => JSON.stringify([[...new FormData(document.getElementById(f))], [...document.getElementById(f).querySelectorAll("*")].map(e => [
  ...["aria-pressed", "aria-selected", "aria-checked", "data-selected"].map(name => e.getAttribute(name)), ["INPUT", "TEXTAREA", "SELECT"].includes(e.tagName) ? [e.checked, e.value] : e.children.length ? null : e.textContent])]), family);
const set = async (page, family, value) => { await page.eval((f, v) => window.__set(f, v), family, value); await page.settle(); };
// By the form's Reset button, whose listeners each finish before the browser resets, or from code, where it resets first.
const press = async (page, family) => { await page.eval(f => document.querySelector(`#${f} > [type=reset]`).scrollIntoView({ block: "center" }), family); await page.click(`#${family} > [type=reset]`); await page.settle(); };
const call = async (page, family) => { await page.eval(f => document.getElementById(f).reset(), family); await page.settle(); };
const cancel = (page, on) => page.eval(value => { window.__cancel = value; }, on);
const again = async (page, family) => { await page.eval(f => window.__again(f), family); await page.settle(); };
const quiet = async page => { assert.deepEqual(await page.eval(() => window.__log), [], "a reset tells no change"); assert.deepEqual(await page.eval(() => window.__errors), []); };

export function laterDefault(it, modes) {
  for (const strict of modes) {
    const name = strict ? " (StrictMode)" : "";
    it(`every family is here${name}`, async page => assert.deepEqual(await page.eval(() => window.__families.toSorted()), Object.keys(LATER).toSorted()), { query: `?${strict}` });
    for (const [family, later] of Object.entries(LATER)) {
      it(`${family}: a default given later shows nothing until a reset, which returns to it${name}`, async page => {
        const before = await state(page, family);
        await set(page, family, later); assert.equal(await state(page, family), before, "nothing changes yet");
        await cancel(page, true);
        for (const reset of [press, call]) { await reset(page, family); assert.equal(await state(page, family), before, "nor on a canceled reset"); }
        await cancel(page, false);
        await press(page, family); const after = await state(page, family); assert.notEqual(after, before, "it kept its first default");
        await call(page, family); assert.equal(await state(page, family), after, "a second reset changes nothing");
        await again(page, family); assert.equal(after, await state(page, family), "as one that starts with that default");
        // The other way about: the first default again, by a reset from code.
        await set(page, family, FIRST[family]); await call(page, family); assert.equal(await state(page, family), before); await quiet(page);
      }, { query: `?${strict}`, fresh: false });

      it(`${family}: a value the page holds stays through a reset${name}`, async page => {
        await set(page, family, later); const before = await state(page, family);
        for (const reset of [press, call]) { await reset(page, family); assert.equal(await state(page, family), before); }
        await quiet(page);
      }, { query: `?held&${strict}`, fresh: false });
    }
    for (const [family, none] of Object.entries(EMPTY))
      it(`${family}: with its default taken away, a reset empties it${name}`, async page => {
        await page.eval(f => window.__set(f, undefined), family); await page.settle(); await press(page, family); const after = await state(page, family);
        await again(page, family); assert.equal(after, await state(page, family));
        await set(page, family, none); await again(page, family); must(after === await state(page, family), "empty is what an empty default shows"); await quiet(page);
      }, { query: `?${strict}` });

    // With no default a Radio group holds nothing, so its radios are the browser's own again.
    it(`radios: with its default taken away, a reset chooses none${name}`, async page => {
      await page.eval(() => window.__set("radios", undefined)); await page.settle();
      await page.click("#radios input[value=b]"); await page.settle(); await press(page, "radios");
      assert.equal(await page.eval(() => document.querySelectorAll("#radios input:checked").length), 0);
    }, { query: `?${strict}` });

    // The one chosen by hand is the later default, so React has nothing to draw: the browser's own reset must land on it.
    for (const [family, pick] of Object.entries({ radios: "input[value=b]", checkboxes: null, swatches: "input[value='#3e63dd']", alignment: "input[value=top-left]", switch: "input" }))
      it(`${family}: a reset keeps a choice that is already the later default${name}`, async page => {
        await set(page, family, LATER[family]);
        for (const part of pick ? [pick] : ["input[value=a]", "input[value=b]"]) await page.eval(s => document.querySelector(s).click(), `#${family} ${part}`);
        await page.settle(); const chosen = await state(page, family);
        for (const reset of [press, call]) { await reset(page, family); assert.equal(await state(page, family), chosen); }
      }, { query: `?${strict}` });

    // The browser's own reset puts a mark back by itself, so these keep it at the value held: a change the page refuses must
    // stick neither at once nor by a reset, and a value it accepts after that must.
    for (const [family, pick] of Object.entries({ checkbox: "input", checkboxes: "input[value=b]", radios: "input[value=b]", switch: "input", swatches: "input[value='#3e63dd']", alignment: "input[value=top-left]", select: "select" }))
      it(`${family}: a change the page refuses doesn't stick, before a reset or after one${name}`, async page => {
        const before = await state(page, family);
        const change = () => page.eval(s => { const node = document.querySelector(s); if (node.localName === "select") { node.value = "c"; node.dispatchEvent(new Event("change", { bubbles: true })); } else node.click(); }, `#${family} ${pick}`);
        for (const reset of [press, call]) {
          await change(); await page.settle(); must((await page.eval(() => window.__log.splice(0))).includes(family), "the page was told");
          assert.equal(await state(page, family), before, "refused"); await reset(page, family); assert.equal(await state(page, family), before, "after a reset");
        }
        await set(page, family, LATER[family]); const taken = await state(page, family); assert.notEqual(taken, before);
        for (const reset of [press, call]) { await reset(page, family); assert.equal(await state(page, family), taken); }
        await quiet(page);
      }, { query: `?held&${strict}` });
  }
}
