// Words given through `labels`, said or shown after an action (system review 2026-12-22, SF-51). Fixture: fixtures/words.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const said = page => page.eval(() => [...document.querySelectorAll("[aria-live]")].map(node => node.textContent).join(" "));
const heard = async (page, pattern) => { for (let i = 0; i < 20 && !pattern.test(await said(page)); i++) { await page.clock.tick(100); await page.frames(); } assert.match(await said(page), pattern); };

behaviour("words", ({ it }) => {
  it("Tag picker says a tag added and removed, and offers to create one, in the words given", async page => {
    await page.click("#tags"); await page.type("Rouge"); await page.press("Enter"); await heard(page, /Rouge ajouté/);
    await page.press("Enter"); await page.eval(() => document.getElementById("tags").focus()); await page.press("Backspace"); await heard(page, /Rouge retiré/);
    await page.type("Bleu"); await page.settle();
    assert.match(await page.eval(() => document.querySelector(".area-tag-picker__create").textContent), /^Créer/);
  });
  it("Combobox's Create row", async page => {
    await page.click("#combo"); await page.type("Bleu"); await page.settle();
    assert.match(await page.eval(() => document.querySelector(".area-combobox__listbox").textContent), /Créer « Bleu »/);
  });
  it("Table says the new order in the words given", async page => { await page.click("th button"); await heard(page, /Nom, tri croissant/); });
  it("Code block: a held one asks and stays, a free one opens (D-53)", async page => {
    for (const id of ["held", "free"]) await page.click(`#${id} .area-code-block__toggle`);
    assert.deepEqual(await page.eval(() => [window.__log, ...["held", "free"].map(id => document.getElementById(id).hasAttribute("data-collapsed"))]), [[["held", true], ["free", true]], true, false]);
  });
  it("Time field: the letter that tells the locale's two words apart sets the period, and so do A and P", async page => {
    const period = () => page.eval(() => document.getElementById("time-period").textContent);
    await page.eval(() => document.getElementById("time-period").focus());
    const before = await period();
    await page.press("p"); assert.notEqual(await period(), before);
    await page.press("a"); assert.equal(await period(), before);
    await page.press("μ"); assert.notEqual(await period(), before);
    assert.deepEqual(await page.eval(() => window.__log), [["time", "21:00"], ["time", "09:00"], ["time", "21:00"]]);
  });
});
