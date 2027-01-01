// Rows and navigation (system review 2026-12-22, the component pass of 2026-12-23). Fixture: fixtures/rows-nav.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const box = (page, sel) => page.eval(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, end: r.right, bottom: r.bottom }; }, sel);
const attr = (page, sel, name) => page.eval((s, n) => document.querySelector(s).getAttribute(n), sel, name);
const log = page => page.eval(() => window.__log ?? []);
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.6, `${why}: ${a} against ${b}`);

behaviour("rows-nav", ({ it }) => {
  it("Setting row: a Button is named by the setting and its own words, and the setting's name doesn't press it (R-02)", async page => {
    assert.match(await page.axTree(), /button "Storage Manage"/);
    assert.match(await page.axTree(), /switch "Sync"/);
    await page.click("#button-row label"); assert.deepEqual(await log(page), []);
    await page.click("#switch-row label");
    assert.match(await page.axTree(), /switch "Sync" \[[^\]]*checked/);
  });

  it("Setting row: whatever draws a button or a link keeps its own words, and the setting's name presses none of them (R3-03)", async page => {
    const tree = await page.axTree();
    for (const named of [/button "Key Copy"/, /button "Token Copy token"/, /button "Plan Change plan"/, /link "Account Open page"/]) assert.match(tree, named);
    // A group is named by the setting, and its buttons keep their words.
    assert.match(tree, /group "Export"/); assert.match(tree, /button "Save"/);
    // A control that holds a value is named by the setting and its value, once.
    assert.match(tree, /button "Start [^"]*2026[^"]*"/); assert.doesNotMatch(tree, /button "Start [^"]*2026[^"]*2026/);
    for (const row of ["copy", "words", "wrapped", "split", "link"]) await page.click(`#${row}-row label`);
    assert.deepEqual(await log(page), []);
    assert.equal(await page.eval(() => location.hash), "");
  });

  it("Nav: a separator runs across a horizontal nav, and is plain in a vertical one (R-12)", async page => {
    assert.equal(await attr(page, "#across", "aria-orientation"), "vertical");
    assert.equal(await attr(page, "#down", "aria-orientation"), null);
  });

  it("Tabs: the last tab's focus ring is whole where the tabs fill the list, and nothing moves (R-10)", async page => {
    const before = await box(page, "#tabs [role=tab]:last-of-type");
    await page.eval(() => document.querySelector("#tabs [role=tab]").focus()); await page.press("End"); await page.frames(3);
    const { ring, clip } = await page.eval(() => { const tab = document.activeElement; return { ring: tab.getBoundingClientRect().right - parseFloat(getComputedStyle(tab, "::before").right), clip: tab.parentElement.getBoundingClientRect().right }; });
    assert.ok(ring <= clip + 0.1, `the ring ends at ${ring}, the list clips at ${clip}`);
    near((await box(page, "#tabs [role=tab]:last-of-type")).x, before.x, "the tab stays");
  });

  it("Tabs: with nothing to show there are no panels, and the strip centres in a Panel's bar (X-05)", async page => {
    assert.equal(await page.eval(() => document.querySelectorAll("#strip [role=tabpanel]").length), 0);
    assert.equal(await attr(page, "#strip [role=tab]", "aria-controls"), null);
    assert.ok(await attr(page, "#tabs [role=tab]", "aria-controls"));
    const tab = await box(page, "#strip [role=tab]"), action = await box(page, "#panel .area-panel__bar > .area-button");
    near(tab.y + tab.h / 2, action.y + action.h / 2, "tab and action");
  });

  it("Panel: Enter on the resize edge puts the starting width back, and every change passes its event (R-16)", async page => {
    await page.eval(() => document.querySelector("#panel .area-panel__resize").focus());
    await page.press("ArrowRight"); await page.settle(); near((await box(page, "#panel")).w, 268, "a step");
    await page.press("Enter"); await page.settle(); near((await box(page, "#panel")).w, 260, "back");
    assert.deepEqual(await log(page), [["width", 268, "keydown"], ["width", 260, "keydown"]]);
  });

  it("onOpenChange passes the press in Nav group, Panel section, Step and Accordion item (R-20)", async page => {
    for (const sel of [".area-nav__toggle", "#section .area-panel__toggle", "button.area-step__row", ".area-accordion-item__trigger"]) await page.click(sel);
    assert.deepEqual(await log(page), [["nav", false, "click"], ["section", false, "click"], ["step", true, "click"], ["accordion", true, "click"]]);
  });

  it("Tree view: row actions stand as far from the end as from the top, concentric with the row, at md and sm, in a panel and out (D-58)", async page => {
    for (const host of ["#side", "#panel"]) for (const size of ["md", "sm"]) {
      const row = `${host} [data-tree=${size}] [role=treeitem]`;
      await page.hover(row);
      const [r, a] = [await box(page, row), await box(page, `${row} .area-button`)];
      near(r.end - a.end, a.y - r.y, `${host} ${size}: end and top`);
      const [plate, corner] = await page.eval(s => { const node = document.querySelector(s); return [getComputedStyle(node, "::after").borderTopRightRadius, getComputedStyle(node.querySelector(".area-button")).borderTopRightRadius].map(parseFloat); }, row);
      near(corner + (a.y - r.y), plate, `${host} ${size}: corner`);
    }
  });

  it("Tree view and Nav in a 200 column: a long name fades, a short one doesn't (SF-27)", async page => {
    const names = await page.eval(() => [...document.querySelectorAll("#side .area-tree-view__label, nav[aria-label=Side] .area-nav__item .area-nav__text")].map(node => [node.textContent, node.scrollWidth > node.clientWidth, getComputedStyle(node).maskImage !== "none"]));
    assert.ok(names.length >= 8);
    for (const [name, cut, fades] of names) assert.deepEqual([cut, fades], name === "Short" ? [false, false] : [true, true], name);
  });

  it("Tree view's box is Checkbox's, on the same columns as a tree of icons (R-14, D-34)", async page => {
    const [own, shared] = [await box(page, "#side .area-tree-view__check"), await box(page, "input#box, #box input")];
    near(own.w, shared.w, "side"); near(own.h, shared.h, "height");
    assert.equal(await page.eval(() => getComputedStyle(document.querySelector("#side .area-tree-view__check svg")).inlineSize), "16px", "the mark's grid");
  });

  it("Steps one after another keep whole lines, 4 apart (X-09)", async page => {
    const rows = await page.eval(() => [...document.querySelectorAll(".run > .area-step__row")].map(node => { const r = node.getBoundingClientRect(); return [r.top, r.bottom]; }));
    near(rows[1][0] - rows[0][1], 4, "first gap"); near(rows[2][0] - rows[1][1], 4, "second gap");
  });

  it("Selection bar: floating, its buttons stand as far from the top as from the end (S8)", async page => {
    const bar = await box(page, "#bar"), clear = await box(page, "#bar .area-selection-bar__clear");
    near(clear.y - bar.y, bar.end - clear.end, "top and end"); near(bar.bottom - clear.bottom, bar.end - clear.end, "bottom and end");
  });

  it("Asset row in a panel starts on the section's text (X-19)", async page => {
    near((await box(page, "#panel .area-asset-row__preview")).x, (await box(page, "#panel #assets .area-panel__heading-text")).x, "preview and heading");
  });

  it("Token row: a refused copy shows Copy failed (D-39)", async page => {
    await page.eval(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("refused")) } }));
    await page.click(".area-token-row"); await page.frames(3);
    assert.equal(await page.eval(() => [...document.querySelectorAll("[popover]:popover-open")].map(node => node.textContent).join()), "Copy failed");
  });

  it("Accordion: a closed item is no region, an open one is (R-25)", async page => {
    assert.equal(await attr(page, ".area-accordion-item__content", "role"), null);
    await page.click(".area-accordion-item__trigger");
    assert.equal(await attr(page, ".area-accordion-item__content", "role"), "region");
  });

  it("Breadcrumb: a press on the plate's end reaches the link (R-24)", async page => {
    await page.eval(() => document.querySelector("a.area-breadcrumb__link").scrollIntoView({ block: "center" }));
    const link = await box(page, "a.area-breadcrumb__link");
    assert.equal(await page.eval((x, y) => !!document.elementFromPoint(x, y)?.closest("a.area-breadcrumb__link"), link.end + 5, link.y + link.h / 2), true);
  });
});
