// Press: a held mouse always deepens what its hover shows, once, on a chosen item too (DESIGN_SYSTEM.md, "Shared state
// paint"; system review 2026-12-22, SF-22). Real pointer input, so the press is read where a person sees it: with the
// mouse, and so the hover, still on the element.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

/** The element's painted fill over the page, as a colour: its background colour and its flat washes, composited on a
 *  canvas in paint order. */
const fill = selector => {
  const s = getComputedStyle(document.querySelector(selector));
  const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }), ctx = canvas.getContext("2d", { willReadFrequently: true });
  const washes = s.backgroundImage === "none" ? [] : [...s.backgroundImage.matchAll(/linear-gradient\(((?:[^()]|\([^()]*\))*)\)/g)].map(m => m[1].match(/(?:color|oklab|oklch|rgba?|hsla?|color-mix)\((?:[^()]|\([^()]*\))*\)/)?.[0]).filter(Boolean).reverse();
  for (const c of ["#fff", s.backgroundColor, ...washes]) { ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); }
  return { rgb: [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3), washes: washes.length };
};
const dark = f => 765 - f.rgb.reduce((a, b) => a + b, 0);
const states = async (page, target, paint = target) => {
  await page.move(1190, 790); await page.settle();
  const rest = await page.eval(fill, paint);
  await page.hover(target); await page.settle();
  const hover = await page.eval(fill, paint);
  await page.down(); await page.settle();
  const press = await page.eval(fill, paint);
  await page.move(1190, 790); await page.up(); await page.settle();
  return { rest, hover, press };
};

behaviour("press", ({ it }) => {
  for (const [name, target, paint] of [
    ["a Table row", "#table-cell", "#table-cell"], ["a plate Tab", "#tabs-plate-off"], ["the chosen plate Tab", "#tabs-plate-on"],
    ["a Mention link", "#mention"], ["a Split button's action", "#split-main"], ["a Split button's menu", "#split-menu"],
    ["a solid Button in a group", "#group-off"], ["an on Button in a group", "#group-on"], ["Alert's close", "#alert-close"],
    ["a Segmented option", "#segmented-off"], ["the chosen Segmented option", "#segmented-on"],
    ["a marker Nav row", "#nav-off"], ["the current marker Nav row", "#nav-on"],
    ["a Table of contents row", "#toc-off"], ["the current Table of contents row", "#toc-on"],
    ["an Alignment picker cell", "#align-off"], ["the chosen Alignment picker cell", "#align-on"],
    ["a Toggle group item", "#toggle-off"], ["an on Toggle group item", "#toggle-on"], ["Board's add row", "#board-add"],
  ]) it(`${name} presses past its hover, painted once`, async page => {
    const { rest, hover, press } = await states(page, target, paint);
    const seen = JSON.stringify({ rest, hover, press });
    assert.ok(dark(hover) >= dark(rest), `hover is lighter than rest: ${seen}`);
    assert.ok(dark(press) > dark(hover), `the press does not deepen the hover: ${seen}`);
    assert.ok(hover.washes <= 1 && press.washes <= 1, `a state is painted twice: ${seen}`);
  });

  it("a Table row does not press with the control inside it", async page => {
    const { hover, press } = await states(page, "#table-button", "#table-cell");
    assert.deepEqual(press.rgb, hover.rgb);
  });
  it("a disabled Mention keeps its fill", async page => {
    const { rest, hover, press } = await states(page, "#mention-off");
    assert.deepEqual([hover.rgb, press.rgb], [rest.rgb, rest.rgb]);
  });
});
