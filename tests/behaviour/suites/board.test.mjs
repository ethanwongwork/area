// Board behaviour (docs/specs/board.md, "Behavior and accessibility"; Documentation: content.mjs › board, keyboard and
// ARIA). Fixture: fixtures/board.jsx. The documented keys are Tab (each column's header actions, each card's link and
// actions, then Add new), Enter (opens the focused card) and Enter or Space (Add new). Moving cards is documented as
// the app's ("Dragging is not built in"), so there is no drag, by pointer or by keyboard, to test; the suite holds that
// no key on a card moves it. No arrow keys are documented.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const link = id => `#${id}`; // the card's title link carries the id; its list item the same class
const card = id => `.${id}`;
const actions = id => `.${id} .area-board-card__actions`;
const log = page => page.eval(() => window.__log.slice());
const focusedIs = (page, sel) => page.eval(s => document.activeElement?.matches(s) ?? false, sel);
const reduced = page => page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const unreduced = page => page.send("Emulation.setEmulatedMedia", { features: [] });
const where = page => page.eval(() => { const a = document.activeElement; return a.id || a.className.split(" ")[0]; });
const cards = page => page.eval(() => [...document.querySelectorAll(".area-board-column")].map(c => [...c.querySelectorAll(":scope > ul > li")].map(li => li.classList[1])));

async function tabTo(page, sel) {
  await page.eval(() => document.querySelector("#before").focus());
  for (let i = 0; i < 20; i++) { await page.press("Tab"); if (await focusedIs(page, sel)) return; }
  throw new Error(`Tab never reached ${sel}`);
}

behaviour("board", ({ it }) => {
  it("Tab moves through the header actions, each card's link and actions, then Add new, column by column", async page => {
    await page.eval(() => document.querySelector("#before").focus());
    const order = [];
    for (let i = 0; i < 9; i++) { await page.press("Tab"); order.push(await where(page)); }
    assert.deepEqual(order, ["col-add", "col-more", "card-one", "card-edit", "card-more",
      "card-two", "area-board-column__add", "card-three", "after"]);
    await page.step("Shift+Tab walks back", async () => {
      await page.press("Tab", { modifiers: ["Shift"] });
      assert.ok(await focusedIs(page, link("card-three")));
    });
  });

  it("Enter on a card's link opens it; Enter and Space activate Add new and the column's actions", async page => {
    await tabTo(page, link("card-two"));
    await page.press("Enter");
    await page.press("Tab");
    assert.ok(await focusedIs(page, ".area-board-column__add"));
    await page.press("Enter");
    await page.press(" ");
    await tabTo(page, "#col-more");
    await page.press(" ");
    await tabTo(page, "#card-edit");
    await page.press("Enter");
    assert.deepEqual(await log(page), ["open:two", "add:one", "add:one", "col-more", "card-edit"]);
  });

  it("a card's actions are hidden at rest and show while the card is hovered or anything in it has focus", async page => {
    const state = page => page.eval(s => { const cs = getComputedStyle(document.querySelector(s)); return { opacity: cs.opacity, events: cs.pointerEvents }; }, actions("card-one"));
    assert.deepEqual(await state(page), { opacity: "0", events: "none" });
    await tabTo(page, link("card-one"));
    assert.deepEqual(await state(page), { opacity: "1", events: "auto" }, "focus on the link shows them");
    await page.press("Tab");
    assert.ok(await focusedIs(page, "#card-edit"));
    assert.deepEqual(await state(page), { opacity: "1", events: "auto" }, "focus on an action keeps them");
    await page.press("Tab"); await page.press("Tab");
    assert.ok(await focusedIs(page, link("card-two")));
    await page.settle();
    assert.equal((await state(page)).opacity, "0", "leaving the card hides them");
    await page.hover(card("card-one")); await page.settle();
    assert.equal((await state(page)).opacity, "1", "hover shows them");
  });

  it("keyboard focus on a card's link rings the whole card; a column's actions and Add new ring themselves", async page => {
    await tabTo(page, link("card-one"));
    const ring = await page.eval(() => { const cs = getComputedStyle(document.querySelector(".card-one")); return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) }; });
    assert.notEqual(ring.style, "none");
    assert.ok(ring.width >= 2, `card ring ${ring.width}`);
    assert.ok(await page.eval(() => document.activeElement.matches(":focus-visible")));
    await tabTo(page, ".area-board-column__add");
    assert.notEqual(await page.style(".area-board-column__add", "outline-style"), "none");
    await page.step("a pointer press on a card does not ring it", async () => {
      await page.click(card("card-two"), { offset: [0, 4] });
      assert.equal(await page.style(card("card-two"), "outline-style"), "none");
    });
  });

  it("each column is a section named by its title; cards are list items whose link is named by the card's title", async page => {
    const tree = await page.axTree();
    assert.match(tree, /region "Label one"/);
    assert.match(tree, /region "Label two"/);
    assert.match(tree, /link "Item one"/);
    assert.match(tree, /button "Add new"/);
    assert.match(tree, /button "Edit title"/);
    assert.deepEqual(await cards(page), [["card-one", "card-two"], ["card-three"]]);
    assert.equal(await page.eval(() => document.querySelector(".area-board-column__add-icon").getAttribute("aria-hidden")), "true");
    assert.equal(await page.eval(() => document.querySelector("#col-two .area-board-column__add")), null, "no add row without onAdd");
  }, { fresh: false });

  // Interaction pass 2026-12-15: the board's aria-label sat on a div with no role, so it was dropped.
  it("the board is a group named by its aria-label, holding its columns' regions", async page => {
    const tree = await page.axTree();
    assert.match(tree, /group "Label"/);
    assert.equal(await page.eval(() => document.querySelector("#board").getAttribute("role")), "group");
    assert.equal(await page.eval(() => document.querySelector("#board").getAttribute("aria-label")), "Label");
    const [, group, region] = tree.match(/^( *)group "Label"\n( *)region "Label one"/m) ?? [];
    assert.ok(group !== undefined && region.length > group.length, "a column's region sits in the board's group");
  }, { fresh: false });

  it("a click anywhere on a card opens it; a click on its action runs the action alone", async page => {
    const box = await page.rect(card("card-one"));
    await page.click({ x: box.x + 8, y: box.y + box.height - 4 });
    assert.deepEqual(await log(page), ["open:one"], "the link covers the card");
    await page.hover(card("card-one")); await page.settle();
    await page.click("#card-more");
    assert.deepEqual(await log(page), ["open:one", "card-more"]);
    await page.click(".area-board-column__add");
    assert.deepEqual(await log(page), ["open:one", "card-more", "add:one"]);
  });

  it("no key moves a card (moving is the app's) and arrow keys do nothing", async page => {
    await tabTo(page, link("card-one"));
    const before = await cards(page);
    for (const [key, modifiers] of [["ArrowRight", []], ["ArrowLeft", []], ["ArrowDown", []], ["ArrowUp", []], [" ", []], ["ArrowRight", ["Alt"]], ["ArrowDown", ["Alt"]]]) {
      await page.press(key, { modifiers });
      assert.ok(await focusedIs(page, link("card-one")), `${modifiers.join("+")}${key} moved focus`);
    }
    assert.deepEqual(await cards(page), before);
    assert.deepEqual(await log(page), []);
  });

  it("Add new gives under a press; reduced motion: it stays still and still adds", async page => {
    const scale = page => page.style(".area-board-column__add", "scale");
    await page.step("at the default the plate gives", async () => {
      await page.hover(".area-board-column__add"); await page.down(); await page.settle();
      const s = await scale(page);
      await page.move(0, 0); await page.up(); await page.settle();
      assert.ok(s !== "none" && parseFloat(s) < 1, `scale ${s}`);
    });
    await page.reload();
    await reduced(page);
    try {
      await page.hover(".area-board-column__add"); await page.down(); await page.frames();
      assert.ok(["none", "1"].includes(await scale(page)), `scale under reduced motion ${await scale(page)}`);
      await page.up(); await page.frames();
      assert.deepEqual(await log(page), ["add:one"]);
    } finally { await unreduced(page); }
  });

  it("right to left: the first column sits on the right, a card's actions at its left, and Tab keeps the order", async page => {
    const [one, two] = [await page.rect("#col-one"), await page.rect("#col-two")];
    assert.ok(one.x > two.x, `the first column is on the right (${one.x} vs ${two.x})`);
    await tabTo(page, "#card-edit");
    const [title, edit] = [await page.rect(link("card-one")), await page.rect("#card-edit")];
    assert.ok(edit.x < title.x + title.width / 2, "the actions sit at the card's inline end, on the left");
    await page.press("Tab");
    assert.ok(await focusedIs(page, "#card-more"));
    await page.press("ArrowLeft");
    assert.ok(await focusedIs(page, "#card-more"));
  }, { query: "?rtl" });
});
