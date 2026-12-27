// onOpenChange(open, event) in every overlay and picker (K-10, R-20; GOVERNANCE.md, section 4). Fixture:
// fixtures/open-change.jsx; suites/open-change.test.mjs runs it on React 19 and suites/react18-open-change.test.mjs on 18.3. Each opening and each closing is told once, with the event that did it; a change the page
// makes itself, a form reset and an unmount carry none.
import assert from "node:assert/strict";
import { must } from "./suite.mjs";

// What opens it, and the event each way of opening and closing hands over. A trigger that names its popover
// (`popovertarget`) is toggled by the browser, so the browser's `toggle` is the event; so is a modal's `close`.
const NATIVE = { open: "toggle", close: "toggle" };
export const FAMILIES = {
  popover: { at: "#popover", ...NATIVE }, menu: { at: "#menu", ...NATIVE }, split: { at: "#split .area-split-button__trigger", ...NATIVE }, zoom: { at: "#zoom", ...NATIVE },
  dialog: { at: "#dialog", open: "click", close: "close" }, drawer: { at: "#drawer", open: "click", close: "close" }, side: { at: "#side", open: "click", close: "keydown" },
  confirm: { at: "#confirm", open: "click", close: "close" }, palette: { open: "keydown", close: "keydown" },
  tooltip: { at: "#tooltip", open: "pointerenter", close: "keydown" }, hover: { at: "#hover", open: "pointerenter", close: "keydown" }, toggletip: { at: "#toggletip", open: "click", close: "keydown" },
  context: { at: "#context", open: "contextmenu", close: "keydown" },
  combobox: { at: ".area-combobox .area-input__action-button", open: "click", close: "keydown" }, select: { at: "#select", open: "click", close: "keydown" }, tags: { at: "#tags", open: "click", close: "keydown" },
  date: { at: "#date", ...NATIVE }, range: { at: "#range", ...NATIVE }, time: { at: ".area-time-field__trigger", ...NATIVE },
};
// The key that opens it from its focused control; the hover surfaces open on keyboard focus itself.
const KEYS = { popover: "Enter", menu: "ArrowDown", split: "ArrowDown", zoom: "ArrowDown", dialog: "Enter", drawer: "Enter", side: "Enter", confirm: "Enter", toggletip: "Enter", context: "ContextMenu", combobox: "ArrowDown", select: "ArrowDown", tags: "ArrowDown", date: "Enter", range: "Enter" };
export const FOCUS = { combobox: "#combobox" };
export const log = page => page.eval(() => window.__log.splice(0));
export const shown = page => page.eval(() => document.querySelectorAll(":popover-open, dialog[open]").length);
export const pressOpen = async (page, name) => {
  const { at } = FAMILIES[name];
  if (name === "palette") await page.press("k", { modifiers: ["Control"] });
  else if (name === "tooltip" || name === "hover") { await page.hover(at); await page.clock.tick(1000); }
  else await page.click(at, name === "context" ? { button: "right" } : {});
  await page.settle();
};
// Focus and the pointer leave, so the next family starts from a page at rest.
export const rest = async page => { await page.eval(() => document.activeElement?.blur()); await page.move(2, 2); await page.clock.tick(1000); await page.settle(); await log(page); };
export const set = async (page, name, open) => { await page.eval((n, o) => window.__set(n, o), name, open); await page.settle(); };
const clean = async page => assert.deepEqual(await page.eval(() => window.__errors), []);

/** What holds on both Reacts: `queries` are the ways the page is set up (the fixture lists them). */
export function openChange(it, queries) {
  for (const query of queries) {
    it(`${query || "uncontrolled"}: a press opens and Escape closes, each told once with its event`, async page => {
      for (const [name, { open, close }] of Object.entries(FAMILIES)) {
        await pressOpen(page, name);
        assert.deepEqual(await log(page), [[name, true, open]]); assert.equal(await shown(page), 1, `${name} shows`);
        await page.press("Escape"); await page.settle();
        assert.deepEqual(await log(page), [[name, false, close]]); assert.equal(await shown(page), 0, `${name} is gone`);
        await rest(page);
      }
      await clean(page);
    }, { query, timeout: 90000 });

    it(`${query || "uncontrolled"}: a key opens, told once with an event`, async page => {
      for (const [name, key] of Object.entries(KEYS)) {
        await page.eval(s => document.querySelector(s).focus(), FOCUS[name] ?? FAMILIES[name].at); await page.press("Shift"); await page.clock.tick(1000); await page.settle();
        if (name === "toggletip") { await page.press("Escape"); await page.settle(); await log(page); }
        await page.press(key); await page.settle();
        const told = await log(page);
        assert.equal(told.length, 1, `${name}: ${JSON.stringify(told)}`); assert.deepEqual(told[0].slice(0, 2), [name, true]); assert.ok(told[0][2], `${name} passes an event`);
        await page.press("Escape"); await page.settle(); await rest(page);
      }
      await clean(page);
    }, { query, timeout: 90000 });
  }

  const query = "?held&strict";
  it("the page opening or closing one tells nothing back, also in the middle of its use", async page => {
    for (const name of Object.keys(FAMILIES)) {
      await set(page, name, true); assert.equal(await shown(page), 1, `${name} opened by the page`);
      await set(page, name, false); assert.equal(await shown(page), 0, `${name} closed by the page`);
      assert.deepEqual(await log(page), [], name);
      await rest(page);
      // Opened by a press, closed by the page: the press alone is told, and it opens again.
      for (let i = 0; i < 2; i++) {
        await pressOpen(page, name); await set(page, name, false);
        assert.deepEqual(await log(page), [[name, true, FAMILIES[name].open]], `${name}, time ${i + 1}`); assert.equal(await shown(page), 0, name);
        await rest(page);
      }
    }
    await clean(page);
  }, { query, timeout: 90000 });

  it("taken away while open it tells nothing, and leaves the page scrolling and pressable", async page => {
    for (const name of Object.keys(FAMILIES)) {
      await set(page, name, true); must(await shown(page) === 1, `${name} opened`);
      await page.eval(n => window.__unmount(n), name); await page.clock.tick(1000); await page.settle();
      assert.deepEqual(await log(page), [], name); assert.equal(await shown(page), 0, name);
    }
    assert.notEqual(await page.eval(() => getComputedStyle(document.documentElement).overflow), "hidden");
    await page.eval(() => document.getElementById("after").addEventListener("click", () => { window.__pressed = true; })); await page.click("#after");
    assert.equal(await page.eval(() => window.__pressed), true);
    await clean(page);
  }, { query, timeout: 60000 });
}
