// The one hook for a value held here or by the page (system review K-03). Fixture: fixtures/controllable.jsx, one form
// a family. The same press is made on each family in three modes: it holds its value (own), the page does (held), and the
// page does and refuses the change (refused). suites/controllable.test.mjs runs it on React 19, react18-controllable on 18.3.
import assert from "node:assert/strict";

const click = (selector, extra) => ({ click: selector, event: "click", ...extra });
const type = (selector, text, event = "change") => ({ click: selector, type: text, event });
// What is done to each, the value it tells, and the event it passes (`null`: the family's callback takes none).
const FAMILIES = {
  accordion: [click("button"), ["a"]], alignment: [click("label:first-child", { event: "change" }), "top-left"], boxLink: [click("button", { event: null }), true],
  button: [click("button"), true], chartKeys: [click(".area-chart__legend-item"), ["one"]], chartView: [click(".area-chart__view"), "table"],
  checkboxes: [click("label:has([value=b])", { event: "change" }), ["a", "b"]], chip: [click("button"), true], code: [click("[role=tab]:last-of-type"), "css"],
  swatches: [click("label:last-child", { event: "change" }), "#3e63dd"], palette: [type("input", "y", null), "y"], composer: [type("textarea", "h"), "h"],
  composerGrow: [click("[aria-label=Collapse]"), false], mic: [click("button"), true], list: [click("button"), true], file: [click("button"), true],
  fileCode: [click("button", { event: null }), true], editable: [{ click: ".area-editable-text__preview", type: "New", press: "Enter", event: "keydown" }, "New"],
  nav: [click("button"), false], otp: [type("input", "4"), "4"], pagination: [click("[aria-label='Page 2']"), 2], section: [click("button"), true], plan: [click("button"), true],
  queue: [click("button"), true], radios: [click("label:has([value=b])", { event: "change" }), "b"], search: [type("input", "w"), "w"], segmented: [click("button:last-of-type"), "b"], segmentedPlain: [click("button:last-of-type"), "b"],
  step: [click("button"), true], switch: [click(".area-switch", { event: "change" }), true], table: [click("button"), false], tabs: [click("[role=tab]:last-of-type"), "b"],
  tags: [click(".area-tag__dismiss", { event: null }), []], toggles: [click("button:last-of-type"), ["a", "b"]], treeOpen: [click(".area-tree-view__chevron"), ["a"]], treePick: [click(".area-tree-view__label"), ["a"]],
};
// Those a form's reset puts back.
const RESETS = ["alignment", "boxLink", "checkboxes", "swatches", "composer", "otp", "radios", "search", "segmented", "segmentedPlain", "switch", "tags", "toggles"];

const log = page => page.eval(() => window.__log.splice(0));
// All that shows or says a family's value.
const state = (page, family) => page.eval(f => JSON.stringify([...document.getElementById(f).querySelectorAll("*")].map(e => [e.localName,
  ...["aria-expanded", "aria-pressed", "aria-selected", "aria-checked", "aria-current", "data-open", "data-selected", "data-collapsed", "hidden"].map(name => e.getAttribute(name)),
  ["INPUT", "TEXTAREA"].includes(e.tagName) ? [e.checked, e.value] : e.children.length ? null : e.textContent])), family);
const act = async (page, family, does) => {
  await page.eval(s => document.querySelector(s).scrollIntoView({ block: "center" }), `#${family}`);
  await page.click(`#${family} ${does.click}`); await page.settle();
  if (does.type) await page.type(does.type);
  if (does.press) await page.press(does.press);
  await page.settle(); await page.eval(() => document.activeElement?.blur()); await page.settle();
};
const reset = async (page, family) => { await page.eval(f => document.getElementById(f).reset(), family); await page.settle(); };

export function controllable(it, query = "") {
  it("holding its own value, each takes a change, tells it once with its event, keeps it through a canceled reset, and a reset puts the first back silently", async page => {
    for (const [family, [does, value]] of Object.entries(FAMILIES)) {
      const before = await state(page, family);
      await act(page, family, does);
      assert.deepEqual(await log(page), [[family, value, does.event]]);
      assert.notEqual(await state(page, family), before, `${family} shows the change`);
      if (RESETS.includes(family)) {
        const after = await state(page, family);
        await page.eval(f => document.getElementById(f).addEventListener("reset", event => event.preventDefault(), { once: true }), family);
        await reset(page, family); assert.equal(await state(page, family), after, `${family} after a canceled reset`);
        await reset(page, family); assert.deepEqual(await log(page), [], family); assert.equal(await state(page, family), before, `${family} after a reset`);
      }
    }
    assert.deepEqual(await page.eval(() => window.__errors), []);
  }, { query: `?mode=own${query}`, timeout: 90000 });

  it("held by the page, each shows what it is given: the change it told, then one from outside, and a reset tells nothing", async page => {
    for (const [family, [does, value]] of Object.entries(FAMILIES)) {
      const before = await state(page, family);
      await act(page, family, does);
      assert.deepEqual(await log(page), [[family, value, does.event]]);
      const after = await state(page, family); assert.notEqual(after, before, `${family} shows the change`);
      await page.eval((f, v) => window.__set(f, v), family, value); await page.settle(); assert.equal(await state(page, family), after, family);
      if (RESETS.includes(family)) { await reset(page, family); assert.deepEqual(await log(page), [], `${family}, reset`); }
    }
    assert.deepEqual(await page.eval(() => window.__errors), []);
  }, { query: `?mode=held${query}`, timeout: 90000 });

  it("held by a page that refuses the change, each tells it and shows the page's value", async page => {
    for (const [family, [does, value]] of Object.entries(FAMILIES)) {
      const before = await state(page, family);
      await act(page, family, does);
      assert.deepEqual(await log(page), [[family, value, does.event]]);
      assert.equal(await state(page, family), before, `${family} keeps the page's value`);
      // Set from outside after that, it follows.
      await page.eval((f, v) => window.__set(f, v), family, value); await page.settle();
      assert.notEqual(await state(page, family), before, `${family} follows the page`); assert.deepEqual(await log(page), [], family);
    }
    assert.deepEqual(await page.eval(() => window.__errors), []);
  }, { query: `?mode=refused${query}`, timeout: 90000 });
}
