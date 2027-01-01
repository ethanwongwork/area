// Accordion behaviour (docs/specs/accordion.md, "Behavior and accessibility"; Documentation: content.mjs › accordion,
// keyboard and ARIA). Fixture: fixtures/accordion.jsx. The documented keys are Tab (each trigger in turn) and Enter or
// Space (toggle; without `multiple` opening one closes the others). No arrow, Home or End keys are documented (the WAI
// accordion pattern makes them optional), so the suite holds that they do nothing rather than inventing a map.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const trigger = item => `#${item} .area-accordion-item__trigger`;
const content = item => `#${item} .area-accordion-item__content`;
const expanded = (page, item) => page.eval(s => document.querySelector(s).getAttribute("aria-expanded"), trigger(item));
const shown = (page, item) => page.eval(s => !document.querySelector(s).hasAttribute("hidden"), content(item));
const log = page => page.eval(() => window.__log.slice());
const focusedIs = (page, sel) => page.eval(s => document.activeElement?.matches(s) ?? false, sel);
const reduced = page => page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const unreduced = page => page.send("Emulation.setEmulatedMedia", { features: [] });
// Every running, finite animation or transition inside the fixture's accordions whose duration is above zero.
const moving = page => page.eval(() => document.getAnimations()
  .filter(a => a.effect?.target?.closest?.(".area-accordion-item") && a.effect.getComputedTiming().endTime !== Infinity && a.effect.getTiming().duration > 0)
  .map(a => `${a.transitionProperty ?? a.animationName}:${a.effect.getTiming().duration}`));

async function tabTo(page, sel) {
  await page.eval(() => document.querySelector("#before").focus());
  for (let i = 0; i < 20; i++) { await page.press("Tab"); if (await focusedIs(page, sel)) return; }
  throw new Error(`Tab never reached ${sel}`);
}

behaviour("accordion", ({ it }) => {
  it("Tab reaches each enabled trigger in turn, skips the disabled one and closed content", async page => {
    await page.eval(() => document.querySelector("#before").focus());
    const order = [];
    for (let i = 0; i < 7; i++) { await page.press("Tab"); order.push(await page.eval(() => (document.activeElement.closest(".area-accordion-item") ?? document.activeElement).id)); }
    assert.deepEqual(order, ["item-one", "item-three", "item-four", "multi-one", "multi-two", "toggle", "after"]);
    must(await shown(page, "item-one"), "Item one starts open");
    await page.step("the closed item's Action is not a Tab stop", async () => assert.ok(!order.includes("inside")));
  });

  it("Enter opens the focused item and closes the other in a single Accordion; Enter again closes it", async page => {
    await tabTo(page, trigger("item-three"));
    await page.step("Enter opens Item three", async () => {
      await page.press("Enter");
      assert.equal(await expanded(page, "item-three"), "true");
      assert.ok(await shown(page, "item-three"));
      assert.equal(await expanded(page, "item-one"), "false", "opening one closes the others");
      assert.ok(!(await shown(page, "item-one")));
      assert.ok(await focusedIs(page, trigger("item-three")), "focus stays on the trigger");
    });
    await page.step("its content's Action is now the next Tab stop", async () => {
      await page.press("Tab");
      assert.ok(await focusedIs(page, "#inside"));
      await page.press("Tab", { modifiers: ["Shift"] });
    });
    await page.step("Enter again closes it", async () => {
      await page.press("Enter");
      assert.equal(await expanded(page, "item-three"), "false");
      assert.ok(!(await shown(page, "item-three")));
    });
    assert.deepEqual(await log(page), ["single:three", "single:"]);
  });

  it("Space toggles, and multiple keeps several open", async page => {
    await tabTo(page, trigger("multi-one"));
    await page.press(" ");
    await page.press("Tab");
    must(await focusedIs(page, trigger("multi-two")), "Tab reached Option two");
    await page.press(" ");
    assert.equal(await expanded(page, "multi-one"), "true");
    assert.equal(await expanded(page, "multi-two"), "true");
    await page.press(" ");
    assert.equal(await expanded(page, "multi-two"), "false");
    assert.equal(await expanded(page, "multi-one"), "true", "closing one leaves the other open");
    await page.step("the standalone toggle takes Space too", async () => {
      await page.press("Tab"); must(await focusedIs(page, trigger("toggle")), "Tab reached the toggle");
      await page.press(" ");
      assert.equal(await expanded(page, "toggle"), "true");
    });
    assert.deepEqual(await log(page), ["multi:one", "multi:one,two", "multi:one", "toggle:true"]);
  });

  it("arrow, Home and End keys are not documented and do nothing", async page => {
    await tabTo(page, trigger("item-three"));
    for (const key of ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"]) {
      await page.press(key);
      assert.ok(await focusedIs(page, trigger("item-three")), `${key} moved focus`);
      assert.equal(await expanded(page, "item-three"), "false", `${key} toggled the item`);
    }
    assert.deepEqual(await log(page), []);
  });

  it("the trigger is a button in an h3 that controls a region named by it while open; closed (R-25) or standalone content is no region", async page => {
    const facts = await page.eval(() => [...document.querySelectorAll(".area-accordion-item")].map(item => {
      const t = item.querySelector(".area-accordion-item__trigger"), c = document.getElementById(t.getAttribute("aria-controls"));
      return { id: item.id, heading: t.parentElement.localName, controls: c === item.querySelector(".area-accordion-item__content"),
        role: c.getAttribute("role"), labelledby: c.getAttribute("aria-labelledby") === t.id, chevron: item.querySelector(".area-accordion-item__chevron").getAttribute("aria-hidden"), disabled: t.disabled, open: t.getAttribute("aria-expanded") === "true" };
    }));
    for (const f of facts) {
      assert.ok(f.controls, `${f.id}: aria-controls names its content`);
      assert.equal(f.chevron, "true", `${f.id}: the chevron is hidden`);
      if (f.id === "toggle") { assert.equal(f.heading, "div"); assert.equal(f.role, null); }
      else { assert.equal(f.heading, "h3", `${f.id} heading`); assert.equal(f.role, f.open ? "region" : null, `${f.id} role`); assert.equal(f.labelledby, f.open, `${f.id}: an open region is named by its trigger`); }
    }
    assert.ok(facts.some(f => f.id !== "toggle" && f.open) && facts.some(f => f.id !== "toggle" && !f.open), "both states are here");
    assert.deepEqual(facts.filter(f => f.disabled).map(f => f.id), ["item-two"]);
    await page.step("closed content is hidden until found", async () =>
      assert.equal(await page.eval(s => document.querySelector(s).getAttribute("hidden"), content("item-four")), "until-found"));
    await page.step("the accessibility tree reads the trigger as an expanded button named by its title", async () => {
      await tabTo(page, trigger("item-one"));
      assert.deepEqual(await page.focusedNode(), { role: "button", name: "Item one" });
      const tree = await page.axTree();
      assert.match(tree, /button "Item one" \[focused, expanded\]/);
      assert.match(tree, /region "Item one"/);
    });
  }, { fresh: false });

  it("a pointer click toggles; a click on the disabled item changes nothing", async page => {
    // Each click lands on a trigger at rest: the one before it opens or closes a panel, which moves the rows below.
    await page.click(trigger("item-four")); await page.settle();
    assert.equal(await expanded(page, "item-four"), "true");
    assert.equal(await expanded(page, "item-one"), "false");
    await page.click(trigger("item-two")); await page.settle();
    assert.equal(await expanded(page, "item-two"), "false");
    assert.equal(await expanded(page, "item-four"), "true", "the disabled click closed nothing");
    await page.click(trigger("item-four")); await page.settle();
    assert.equal(await expanded(page, "item-four"), "false");
    assert.deepEqual(await log(page), ["single:four", "single:"]);
  });

  it("keyboard focus draws a visible ring on the trigger; a pointer click does not", async page => {
    await tabTo(page, trigger("item-three"));
    const ring = await page.eval(s => { const cs = getComputedStyle(document.querySelector(s)); return { visible: document.querySelector(s).matches(":focus-visible"), style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) }; }, trigger("item-three"));
    assert.ok(ring.visible);
    assert.notEqual(ring.style, "none");
    assert.ok(ring.width >= 2, `outline ${ring.width}`);
    await page.click(trigger("item-four"));
    assert.equal(await page.style(trigger("item-four"), "outline-style"), "none");
  });

  it("the chevron turns and the body opens with motion; reduced motion: nothing moves, the state still changes", async page => {
    await page.step("at the default, opening runs transitions", async () => {
      await page.click(trigger("item-four"));
      assert.ok((await moving(page)).length > 0, "nothing moved at the default");
      await page.settle();
    });
    await reduced(page);
    try {
      await page.step("reduced: Enter and a click toggle with no motion", async () => {
        await page.eval(s => document.querySelector(s).focus(), trigger("item-three"));
        await page.press("Enter");
        assert.deepEqual((await moving(page)).filter(one => !/^(opacity|content-visibility):160$/.test(one)), []); // fades stay under reduced motion (MOTION.md)
        assert.equal(await expanded(page, "item-three"), "true");
        assert.equal(await expanded(page, "item-four"), "false");
        await page.click(trigger("multi-one"));
        assert.deepEqual((await moving(page)).filter(one => !/^(opacity|content-visibility):160$/.test(one)), []); // fades stay under reduced motion (MOTION.md)
        assert.equal(await expanded(page, "multi-one"), "true");
        assert.equal(await page.style(`${trigger("multi-one")} .area-accordion-item__chevron svg`, "transition-duration"), "0s");
      });
    } finally { await unreduced(page); }
  });

  it("right to left: the closed chevron points along the reading direction; keys still toggle and arrows do nothing", async page => {
    const rotate = item => page.style(`${trigger(item)} .area-accordion-item__chevron svg`, "rotate");
    assert.equal(await rotate("toggle"), "90deg", "a closed plain chevron points left in RTL");
    await tabTo(page, trigger("toggle"));
    for (const key of ["ArrowLeft", "ArrowRight"]) { await page.press(key); assert.ok(await focusedIs(page, trigger("toggle")), key); }
    await page.press("Enter");
    assert.equal(await expanded(page, "toggle"), "true");
    await page.settle();
    assert.ok(["0deg", "none"].includes(await rotate("toggle")), "open points down");
  }, { query: "?rtl" });

  it("left to right: the closed plain chevron points right", async page => {
    assert.equal(await page.style(`${trigger("toggle")} .area-accordion-item__chevron svg`, "rotate"), "-90deg");
  }, { fresh: false });
});
