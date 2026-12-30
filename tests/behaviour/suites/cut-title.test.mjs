// A row's cut name is read in full under the pointer (system review T-11; DESIGN_SYSTEM.md, "Text that cannot fit").
// Fixture: fixtures/cut-title.jsx. The pointer goes to the name; the title is what the browser would show there.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const NAME = { nav: ".area-nav__text", group: ".area-nav__label span", fold: ".area-nav__toggle span", tree: ".area-tree-view__label", asset: ".area-asset-row__name",
  upload: ".area-file-upload-item__name", edit: ".area-edit-summary__base", table: ".area-table__group-name" };
const shown = async (page, box, row) => {
  const r = await page.rect(`#${box} [data-row=${row}] ${NAME[row]}`);
  await page.move(r.x + 12, r.cy); await page.frames();
  return page.eval((x, y) => document.elementFromPoint(x, y)?.closest("[title]")?.title ?? null, r.x + 12, r.cy);
};
behaviour("cut-title", ({ it }) => {
  it("a cut name shows its whole text, and one that fits shows none", async page => {
    for (const row of Object.keys(NAME)) {
      assert.equal(await shown(page, "long", row), "A name far longer than the row that holds it", row);
      assert.equal(await shown(page, "short", row), null, `${row}, short`);
    }
  });
  it("it goes once the name fits, and a title the page gave stands", async page => {
    assert.ok(await shown(page, "long", "asset"), "cut, it has one"); await page.move(2, 2);
    await page.eval(() => { document.getElementById("long").style.inlineSize = "600px"; });
    assert.equal(await shown(page, "long", "asset"), null);
    assert.equal(await shown(page, "own", "asset"), "The page's own");
  });
});
