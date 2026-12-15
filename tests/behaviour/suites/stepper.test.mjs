// Stepper behaviour (docs/specs/stepper.md, "Behavior and accessibility"; Documentation: navigation.mjs › stepper,
// keyboard and ARIA). Fixture: fixtures/stepper.jsx. The documented keys are Tab (each step that is a button: done steps
// with onStepSelect, every step but the current one with nonLinear) and Enter or Space (go to the focused step). No
// arrow keys are documented, so the suite holds that they do nothing, in both directions.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const button = id => `#${id} .area-stepper-step__button`;
const isButton = (page, id) => page.eval(s => !!document.querySelector(s), button(id));
const current = (page, list) => page.eval(l => [...document.querySelectorAll(`#${l} > li`)].filter(li => li.getAttribute("aria-current") === "step").map(li => li.id), list);
const log = page => page.eval(() => window.__log.slice());
const focusedIs = (page, sel) => page.eval(s => document.activeElement?.matches(s) ?? false, sel);
const reduced = page => page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const unreduced = page => page.send("Emulation.setEmulatedMedia", { features: [] });
const stepOf = page => page.eval(() => (document.activeElement.closest("li") ?? document.activeElement).id);

async function tabTo(page, sel) {
  await page.eval(() => document.querySelector("#before").focus());
  for (let i = 0; i < 20; i++) { await page.press("Tab"); if (await focusedIs(page, sel)) return; }
  throw new Error(`Tab never reached ${sel}`);
}

behaviour("stepper", ({ it, gap }) => {
  it("Tab reaches only the steps that are buttons: done steps, and every step but the current one with nonLinear", async page => {
    await page.eval(() => document.querySelector("#before").focus());
    const order = [];
    for (let i = 0; i < 5; i++) { await page.press("Tab"); order.push(await stepOf(page)); }
    // l1 is done but disabled, l2 is current, l3 is still to come; f0 is current; the read-only Stepper has no buttons.
    assert.deepEqual(order, ["l0", "next", "f1", "f2", "after"]);
    assert.ok(!(await isButton(page, "l1")) && !(await isButton(page, "l2")) && !(await isButton(page, "l3")));
    assert.equal(await page.eval(() => document.querySelectorAll("#static button").length), 0);
  });

  it("the list is named, the current step is aria-current=\"step\", and each step's status is read after its title", async page => {
    const tree = await page.axTree();
    assert.match(tree, /list "Label"/);
    assert.deepEqual(await current(page, "linear"), ["l2"]);
    assert.deepEqual(await current(page, "free"), ["f0"]);
    assert.equal(await page.eval(() => document.querySelector("#linear").localName), "ol");
    assert.equal(await page.eval(() => [...document.querySelectorAll(".area-stepper-step__marker")].every(m => m.getAttribute("aria-hidden") === "true")), true);
    // The hidden word is its own (visually hidden) box, so the computed name carries a space before the comma; the
    // words are compared without it here, and the gap below holds the exact name.
    const tidy = n => ({ ...n, name: n.name.replace(/\s+,/g, ",") });
    await tabTo(page, button("l0"));
    assert.deepEqual(tidy(await page.focusedNode()), { role: "button", name: "Item one, completed" });
    await tabTo(page, button("f1"));
    assert.deepEqual(tidy(await page.focusedNode()), { role: "button", name: "Option two, has a problem" });
    const words = id => page.eval(i => document.querySelector(`#${i} .area-stepper-step__title`).textContent, id);
    assert.equal(await words("l2"), "Item three, current step");
    assert.equal(await words("l3"), "Item four, not started");
  }, { fresh: false });

  // Interaction pass 2026-12-15: the hidden status word sits in .area-sr-only, an absolutely positioned box, so the
  // browser's name computation puts a space before its comma ("Item one , completed"). The shared sr-only class is
  // outside this family; reported, not fixed here.
  gap("stepper-name", "a step's name reads its title and status word with no space before the comma", async page => {
    await tabTo(page, button("l0"));
    assert.equal((await page.focusedNode()).name, "Item one, completed");
  });

  it("Enter goes back to a done step: it becomes current and the steps after it are still to come", async page => {
    await tabTo(page, button("l0"));
    await page.press("Enter");
    assert.deepEqual(await log(page), ["linear:0"]);
    assert.deepEqual(await current(page, "linear"), ["l0"]);
    assert.ok(!(await isButton(page, "l0")), "the current step is not a button");
    await page.step("moving forward makes the left step a button again", async () => {
      await page.click("#next");
      assert.deepEqual(await current(page, "linear"), ["l1"]);
      assert.ok(await isButton(page, "l0"));
      assert.ok(!(await isButton(page, "l1")));
    });
  });

  it("Space goes to any other step in a nonLinear Stepper, the error step included", async page => {
    await tabTo(page, button("f2"));
    await page.press(" ");
    assert.deepEqual(await current(page, "free"), ["f2"]);
    must(await isButton(page, "f0"), "the old current step became a button");
    await tabTo(page, button("f1"));
    await page.press(" ");
    assert.deepEqual(await current(page, "free"), ["f1"], "the error step keeps aria-current when it is current");
    assert.deepEqual(await log(page), ["free:2", "free:1"]);
  });

  it("a pointer click goes to a done step; a disabled, current or pending step does nothing", async page => {
    await page.click("#l1"); await page.click("#l2"); await page.click("#l3");
    assert.deepEqual(await log(page), []);
    assert.deepEqual(await current(page, "linear"), ["l2"]);
    assert.equal(await page.eval(() => document.querySelector("#l1").hasAttribute("data-disabled")), true);
    await page.click(button("l0"));
    assert.deepEqual(await log(page), ["linear:0"]);
    assert.deepEqual(await current(page, "linear"), ["l0"]);
  });

  it("arrow, Home and End keys are not documented and do nothing", async page => {
    await tabTo(page, button("f1"));
    for (const key of ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"]) {
      await page.press(key);
      assert.ok(await focusedIs(page, button("f1")), `${key} moved focus`);
    }
    assert.deepEqual(await log(page), []);
    assert.deepEqual(await current(page, "free"), ["f0"]);
  });

  it("keyboard focus rings the step's plate; a pointer press does not", async page => {
    await tabTo(page, button("l0"));
    const ring = await page.eval(s => { const el = document.querySelector(s), cs = getComputedStyle(el, "::before"); return { visible: el.matches(":focus-visible"), style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) }; }, button("l0"));
    assert.ok(ring.visible);
    assert.notEqual(ring.style, "none");
    assert.ok(ring.width >= 2, `outline ${ring.width}`);
    await page.click(button("f1"));
    assert.equal(await page.eval(s => getComputedStyle(document.querySelector(s), "::before").outlineStyle, button("f2")), "none");
  });

  it("a press gives on the plate; reduced motion: the plate stays still and the step is still taken", async page => {
    const plate = page => page.eval(s => getComputedStyle(document.querySelector(s), "::before").scale, button("l0"));
    await page.step("at the default the plate gives under a press", async () => {
      await page.hover(button("l0")); await page.settle();
      await page.down(); await page.settle();
      const scale = await plate(page);
      await page.move(0, 0); await page.up(); await page.settle();
      assert.ok(scale !== "none" && parseFloat(scale) < 1, `scale ${scale}`);
    });
    await page.reload();
    await reduced(page);
    try {
      await page.hover(button("l0")); await page.down(); await page.frames();
      assert.ok(["none", "1"].includes(await plate(page)), `scale under reduced motion ${await plate(page)}`);
      await page.up(); await page.frames();
      assert.deepEqual(await log(page), ["linear:0"]);
      assert.deepEqual(await current(page, "linear"), ["l0"]);
    } finally { await unreduced(page); }
  });

  it("right to left: the steps run from the right, Tab keeps the list's order and arrows do nothing", async page => {
    const [first, last] = [await page.rect("#l0"), await page.rect("#l3")];
    assert.ok(first.x > last.x, `the first step sits right of the last (${first.x} vs ${last.x})`);
    await page.eval(() => document.querySelector("#before").focus());
    const order = [];
    for (let i = 0; i < 4; i++) { await page.press("Tab"); order.push(await stepOf(page)); }
    assert.deepEqual(order, ["l0", "next", "f1", "f2"]);
    for (const key of ["ArrowLeft", "ArrowRight"]) { await page.press(key); assert.ok(await focusedIs(page, button("f2")), key); }
    await page.press("Enter");
    assert.deepEqual(await current(page, "free"), ["f2"]);
  }, { query: "?rtl" });

  it("vertical: the steps stack in order and the same keys work", async page => {
    const [a, b] = [await page.rect("#l0"), await page.rect("#l1")];
    assert.ok(b.y > a.y && Math.abs(b.x - a.x) < 1, "steps stack in one column");
    await tabTo(page, button("l0"));
    await page.press("Enter");
    assert.deepEqual(await current(page, "linear"), ["l0"]);
  }, { query: "?vertical" });
});
