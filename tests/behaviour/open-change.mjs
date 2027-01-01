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
  model: { at: "#model", ...NATIVE },
  dialog: { at: "#dialog", open: "click", close: "close" }, drawer: { at: "#drawer", open: "click", close: "close" }, side: { at: "#side", open: "click", close: "keydown" },
  confirm: { at: "#confirm", open: "click", close: "close" }, palette: { open: "keydown", close: "keydown" },
  tooltip: { at: "#tooltip", open: "pointerenter", close: "keydown" }, hover: { at: "#hover", open: "pointerenter", close: "keydown" }, toggletip: { at: "#toggletip", open: "click", close: "keydown" },
  context: { at: "#context", open: "contextmenu", close: "keydown" },
  combobox: { at: ".area-combobox .area-input__action-button", open: "click", close: "keydown" }, select: { at: "#select", open: "click", close: "keydown" }, tags: { at: "#tags", open: "click", close: "keydown" },
  date: { at: "#date", ...NATIVE }, range: { at: "#range", ...NATIVE }, time: { at: ".area-time-field__trigger", ...NATIVE },
};
// The key that opens it from its focused control; the hover surfaces open on keyboard focus itself.
const KEYS = { popover: "Enter", menu: "ArrowDown", split: "ArrowDown", zoom: "ArrowDown", model: "ArrowDown", dialog: "Enter", drawer: "Enter", side: "Enter", confirm: "Enter", toggletip: "Enter", context: "ContextMenu", combobox: "ArrowDown", select: "ArrowDown", tags: "ArrowDown", date: "Enter", range: "Enter" };
const MODALS = ["dialog", "drawer", "confirm"];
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
// As shown, less the tooltip a control shows for itself as keyboard focus returns to it.
const up = (page, name) => page.eval(note => [...document.querySelectorAll(":popover-open, dialog[open]")].filter(node => note || !node.matches(".area-tooltip")).length, name === "tooltip" || name === "toggletip");
// What the control says is open: `aria-expanded` on its trigger or field, null where it has none.
export const expanded = (page, name) => page.eval(s => document.querySelector(s)?.getAttribute("aria-expanded") ?? null, name === "combobox" ? "#combobox" : FAMILIES[name].at ?? "#none");
// A list the page opened leaves focus where it was: its keys and its blur need focus in the field.
const enter = async (page, name) => { if (["combobox", "select", "tags"].includes(name)) await page.eval(s => document.querySelector(s).focus(), FOCUS[name] ?? FAMILIES[name].at); };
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

  // A controlled surface is what `open` says: the browser shows or hides a native one by itself, before the page is asked.
  for (const refused of ["?refused", "?refused&strict"]) {
    it(`${refused}: the page refuses an opening: told once, nothing stays shown, and the control says closed`, async page => {
      for (const name of Object.keys(FAMILIES)) {
        for (let i = 0; i < 2; i++) {
          await pressOpen(page, name);
          const told = await log(page);
          assert.ok(told.length === 1 && told[0][1] === true, `${name}: ${JSON.stringify(told)}`);
          assert.equal(await up(page, name), 0, `${name} stays closed, time ${i + 1}`); assert.notEqual(await expanded(page, name), "true", name);
          await rest(page);
        }
        if (KEYS[name]) {
          await page.eval(s => document.querySelector(s).focus(), FOCUS[name] ?? FAMILIES[name].at); await page.press(KEYS[name]); await page.settle();
          assert.equal(await up(page, name), 0, `${name} stays closed by a key`); assert.notEqual(await expanded(page, name), "true", name);
          await rest(page);
        }
        // The page's own change still shows and hides it.
        await set(page, name, true); assert.equal(await up(page, name), 1, `${name} opened by the page`);
        await set(page, name, false); assert.equal(await up(page, name), 0, `${name} closed by the page`);
        await rest(page);
      }
      await clean(page);
    }, { query: refused, timeout: 120000 });

    // Not the modals: a modal whose owner keeps `open` closes and gives the page back (docs/specs/dialog.md, lockPageScroll).
    it(`${refused}: the page refuses a closing: it stays shown, says open, and keeps focus`, async page => {
      for (const name of Object.keys(FAMILIES).filter(name => !MODALS.includes(name))) {
        await set(page, name, true); must(await up(page, name) === 1, `${name} opened by the page`); await log(page);
        await enter(page, name);
        const inside = await page.eval(() => Boolean(document.activeElement?.closest(":popover-open, dialog[open]")));
        for (let i = 0; i < 2; i++) {
          await page.press("Escape"); await page.settle();
          const told = await log(page);
          assert.equal(told.length, 1, `${name}: ${JSON.stringify(told)}`); assert.equal(told[0][1], false);
          assert.equal(await up(page, name), 1, `${name} stays shown, time ${i + 1}`); assert.notEqual(await expanded(page, name), "false", name);
          if (inside) assert.equal(await page.eval(() => Boolean(document.activeElement?.closest(":popover-open, dialog[open]"))), true, `${name} keeps focus`);
        }
        await set(page, name, false); assert.equal(await up(page, name), 0, `${name} closed by the page`); assert.deepEqual(await log(page), [], name);
        await rest(page);
      }
      await clean(page);
    }, { query: refused, timeout: 120000 });

    it(`${refused}: a press elsewhere closes nothing the page holds open`, async page => {
      for (const name of ["popover", "menu", "split", "zoom", "model", "context", "combobox", "select", "tags", "date", "range", "time"]) {
        await set(page, name, true); await enter(page, name); await log(page);
        await page.move(1270, 790); await page.down(); await page.up(); await page.settle();
        const told = await log(page);
        assert.ok(told.length === 1 && told[0][1] === false, `${name}: ${JSON.stringify(told)}`); assert.equal(await up(page, name), 1, `${name} stays shown`); assert.notEqual(await expanded(page, name), "false", name);
        await set(page, name, false); await rest(page);
      }
      await clean(page);
    }, { query: refused, timeout: 60000 });
  }

  it("a page that takes the change later: it shows and goes when the page says so", async page => {
    for (const name of Object.keys(FAMILIES)) {
      await pressOpen(page, name);
      if (name !== "tooltip" && name !== "hover") await page.move(2, 2); // or the pointer shows the pressed control's own tooltip
      await page.clock.tick(200); await page.settle();
      assert.equal(await up(page, name), 1, `${name} shows`); assert.notEqual(await expanded(page, name), "false", name);
      await page.press("Escape"); await page.settle(); await page.clock.tick(200); await page.settle();
      assert.equal(await up(page, name), 0, `${name} is gone`); assert.notEqual(await expanded(page, name), "true", name);
      await rest(page);
    }
    await clean(page);
  }, { query: "?later", timeout: 90000 });

  // Out of use while open: it closes, says so once with no event, and stays closed as it comes back into use.
  const OFF = { split: ["disabled", "loading"], zoom: ["disabled", "inactive", "loading"], model: ["disabled"], context: ["disabled"], combobox: ["disabled", "readOnly"], select: ["disabled", "readOnly"], tags: ["disabled", "readOnly"],
    date: ["disabled", "readOnly"], range: ["disabled", "readOnly"], time: ["disabled", "readOnly"] };
  for (const query of ["", "?held", "?held&strict", "?refused"]) it(`${query || "uncontrolled"}: put out of use while open, it closes and does not come back by itself`, async page => {
    const put = async (name, props) => { await page.eval((n, p) => window.__off(n, p), name, props); await page.settle(); };
    for (const [name, reasons] of Object.entries(OFF)) for (const reason of reasons) {
      if (query === "?refused") await set(page, name, true); else await pressOpen(page, name);
      must(await shown(page) === 1, `${name} opened`); await log(page);
      await put(name, { [reason]: true });
      assert.deepEqual(await log(page), [[name, false, null]], `${name}, ${reason}`); assert.equal(await shown(page), 0, `${name}, ${reason}: closed`);
      await put(name, {});
      // The page that kept `open` has it open again; no other does.
      assert.equal(await shown(page), query === "?refused" ? 1 : 0, `${name}, ${reason}: back in use`); assert.deepEqual(await log(page), [], name);
      if (query === "?refused") await set(page, name, false);
      else { await pressOpen(page, name); assert.equal(await shown(page), 1, `${name} opens again`); await page.press("Escape"); await page.settle(); }
      await rest(page);
    }
    await clean(page);
  }, { query, timeout: 120000 });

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
