// The date pickers' accessible names and typed dates (system review 2026-12-22, SF-50). Fixture: fixtures/dates.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const nameOf = async (page, id) => { await page.eval(id => document.getElementById(id).focus(), id); return (await page.active()).name; };
const field = () => document.querySelector(".area-date-picker__panel:popover-open input");
async function type(page, id, text) {
  await page.click(`#${id}`); await page.settle();
  await page.eval(`(${field})().focus()`); await page.frames(2);
  if (text !== null) { await page.press("a", { modifiers: ["Meta"] }); await page.eval(`(${field})().select()`); await page.type(text); }
  await page.press("Enter"); await page.settle();
  return page.eval(() => ({ open: !!document.querySelector(".area-date-picker__panel:popover-open"), invalid: document.querySelector(".area-date-picker__panel input[aria-invalid='true']") !== null, changes: window.__changes }));
}

behaviour("dates", ({ it }) => {
  it("the accessible name holds the label and the date, from an aria-label or a Field", async page => {
    assert.equal(await nameOf(page, "labelled"), "Start date October 4, 2026");
    assert.equal(await nameOf(page, "field"), "Due date October 4, 2026");
    assert.match(await nameOf(page, "range"), /^Trip Oct 4\s–\s10, 2026$/);
    assert.equal(await nameOf(page, "empty"), "End date Pick a date");
  });

  it("German: the field's own text, left as it is, is the date it holds", async page => {
    assert.deepEqual(await type(page, "de", null), { open: false, invalid: false, changes: [] });
  });
  it("German: a date typed in German", async page => assert.deepEqual(await type(page, "de", "5. Dezember 2026"), { open: false, invalid: false, changes: ["2026-12-05"] }));
  it("British: 4/12/2026 is 4 December, never April 12", async page => assert.deepEqual(await type(page, "gb", "4/12/2026"), { open: false, invalid: false, changes: ["2026-12-04"] }));
  it("text without a day, a month and a year is refused, and nothing is stored", async page => {
    assert.deepEqual(await type(page, "gb", "5"), { open: true, invalid: true, changes: [] });
  });
});
