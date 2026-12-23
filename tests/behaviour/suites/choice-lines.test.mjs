// Options in one group share one top line and one gap (review of Phase 2, PR-04). Fixture: fixtures/choice-lines.jsx.
// Read on the words, from the last baseline of one option to the capitals of the next, for Checkbox and Radio groups of
// plain, described, wrapped and mixed options.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const MEASURE = () => {
  const cv = document.createElement("canvas").getContext("2d");
  const lines = el => { const s = getComputedStyle(el); cv.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = cv.measureText("H"), r = document.createRange(); r.selectNodeContents(el);
    return [...r.getClientRects()].map(b => { const base = b.top + (b.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent; return { cap: base - m.actualBoundingBoxAscent, base }; }); };
  const out = {};
  for (const root of document.querySelectorAll("[data-case]")) {
    const legend = lines(root.querySelector("legend, [class$=__legend]")).at(-1).base;
    const options = [...root.querySelectorAll(".area-checkbox, .area-radio")].map(o => {
      const title = lines(o.querySelector(".area-choice-label__title")), note = o.querySelector(".area-choice-label__description");
      const box = o.querySelector("input").getBoundingClientRect();
      return { box: box.top, first: title[0].cap, last: (note ? lines(note) : title).at(-1).base, height: o.getBoundingClientRect().height };
    });
    const message = lines(root.querySelector("[class$=__validation]"))[0].cap;
    (out[root.dataset.case] ??= {})[root.dataset.set] = { top: options[0].box - legend, gaps: options.slice(1).map((o, i) => o.first - options[i].last), end: message - options.at(-1).last, least: Math.min(...options.map(o => o.height)) };
  }
  return out;
};
const spread = list => Math.max(...list) - Math.min(...list);

behaviour("choice-lines", ({ it }) => {
  it("every group's first option starts the same distance under its label", async page => {
    for (const [at, sets] of Object.entries(await page.eval(MEASURE))) assert.ok(spread(Object.values(sets).map(s => s.top)) < 0.5, `${at}: ${JSON.stringify(Object.fromEntries(Object.entries(sets).map(([k, s]) => [k, s.top])))}`);
  });
  it("one gap stands between any two options, plain, described or wrapped", async page => {
    for (const [at, sets] of Object.entries(await page.eval(MEASURE))) assert.ok(spread(Object.values(sets).flatMap(s => s.gaps)) < 0.5, `${at}: ${JSON.stringify(Object.fromEntries(Object.entries(sets).map(([k, s]) => [k, s.gaps.map(g => +g.toFixed(2))])))}`);
  });
  it("the message stands the same distance under the last option, and every option keeps its 24 target", async page => {
    for (const [at, sets] of Object.entries(await page.eval(MEASURE))) {
      assert.ok(spread(Object.values(sets).map(s => s.end)) < 0.5, `${at}: ${JSON.stringify(Object.values(sets).map(s => s.end))}`);
      assert.ok(Math.min(...Object.values(sets).map(s => s.least)) >= 24, `${at}: an option under 24`);
    }
  });
});
