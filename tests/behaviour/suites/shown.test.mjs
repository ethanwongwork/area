// What measures itself reads the same whether it was displayed from the start or shown later, and never throws while it is
// not (review of phase 5, RV-01, RV-05); parts drawn in the place of others; pictures that can't load (RV-04).
// Fixture: fixtures/shown.jsx.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

// Every element's place in the set and every text the charts draw.
const READ = () => {
  const set = document.querySelector("#set"), at = set.getBoundingClientRect();
  return [...set.querySelectorAll("svg text, svg path.area-chart__mark, .area-table-wrapper, .area-design-card *, .area-card *, .area-tabs__tab")].map(el => {
    const r = el.getBoundingClientRect();
    return [`${el.getAttribute("class")} ${el.tagName === "text" ? el.textContent : ""} ${el.getAttribute("tabindex")}`, r.left - at.left, r.top - at.top, r.width, r.height];
  });
};
const read = async page => { await page.settle(); await page.frames(4); return page.eval(READ); };
const draw = (page, how = {}) => page.eval(how => window.__draw(how), how);
const alive = async page => { assert.equal(await page.eval(() => window.__error ?? null), null); must(await page.eval(() => document.querySelectorAll("#set .area-chart").length === 4), "the page is still drawn"); };

// The same parts in the same places, to a quarter of a pixel (the set may stand on another fraction of one).
const same = (now, was) => {
  assert.deepEqual(now.map(([what]) => what), was.map(([what]) => what));
  assert.deepEqual(now.filter((at, i) => at.some((v, k) => k && Math.abs(v - was[i][k]) > 0.25)).map((at, i) => [at, i]), []);
};

behaviour("shown", ({ it }) => {
  it("mounted under display: none, then shown (RV-01, RV-05)", async page => {
    await draw(page, { fresh: true }); const seen = await read(page);
    must(seen.length > 40, "the set is drawn");
    await draw(page, { fresh: true, hide: true }); await page.settle(); await alive(page);
    await draw(page); await alive(page);
    same(await read(page), seen);
  });

  it("mounted in a tab that is not selected, then selected (RV-01, RV-05)", async page => {
    await draw(page, { fresh: true }); const seen = await read(page);
    await page.eval(() => window.__tabs()); await page.settle(); await alive(page);
    await page.click('#host [role="tab"][aria-selected="false"]'); await alive(page);
    same(await read(page), seen);
  });

  it("hidden, given other data, then shown (RV-01)", async page => {
    await draw(page, { fresh: true, other: true }); const seen = await read(page);
    await draw(page, { fresh: true }); await page.settle();
    await draw(page, { hide: true }); await draw(page, { hide: true, other: true }); await page.settle(); await alive(page);
    await draw(page, { other: true }); await alive(page);
    same(await read(page), seen);
  });

  it("a formatX that returns a space draws the chart with blank labels (RV-01)", async page => {
    await draw(page, { fresh: true, blank: true }); await page.settle(); await alive(page);
    assert.ok(await page.eval(() => document.querySelectorAll("#set path.area-chart__mark").length > 4));
  });

  it("a donut whose total is 0, hidden then shown, draws its empty ring (C5C-16)", async page => {
    await draw(page, { fresh: true, hide: true, zero: true }); await page.settle(); await alive(page);
    await draw(page, { zero: true }); await page.settle(); await alive(page);
    assert.equal(await page.eval(() => document.querySelectorAll("#set path.area-chart__track").length), 1);
  });

  it("a DOM that measures no text still draws a chart (RV-01)", async page => {
    await page.eval(() => { for (const name of ["getSubStringLength", "getNumberOfChars", "getComputedTextLength"]) delete SVGTextContentElement.prototype[name]; });
    await draw(page, { fresh: true }); await page.settle(); await alive(page);
  });

  it("a table's sticky room follows a header and a first cell drawn in the place of others", async page => {
    const room = () => page.eval(() => { const at = document.querySelector("#stuck"), table = at.querySelector("table"); return [parseFloat(at.style.getPropertyValue("--_sticky-block")) - table.tHead.offsetHeight, parseFloat(at.style.getPropertyValue("--_sticky-inline")) - table.rows[0].cells[0].offsetWidth]; });
    await page.eval(() => window.__sticky(1, "A")); await page.settle(); assert.deepEqual(await room(), [0, 0]);
    await page.eval(() => window.__sticky(2, "A considerably longer name")); await page.settle(); await page.frames(4); assert.deepEqual(await room(), [0, 0]);
  });

  it("a picture that can't load gives way to an icon or a drawing; a Chip and a Citation drop it (RV-04)", async page => {
    await page.eval(() => window.__pictures());
    await page.waitFor(() => !document.querySelector("#pictures img"));
    assert.deepEqual(await page.eval(() => [...document.querySelector("#pictures").children].map(el => [el.querySelectorAll("svg").length, el.querySelector("svg")?.getAttribute("aria-label") ?? null, el.querySelectorAll(".area-chip__image, .area-citation__icon").length])),
      [[1, "Words", 0], [1, "Words", 0], [1, null, 0], [0, null, 0], [0, null, 0]]);
  });

  it("a Stack in a heading keeps the heading's text (RV-02)", async page => {
    await page.eval(() => window.__stack());
    assert.deepEqual(await page.eval(() => { const s = getComputedStyle(document.querySelector("#stack span")); return [s.fontSize, s.lineHeight]; }), ["26px", "32px"]);
  });
});
