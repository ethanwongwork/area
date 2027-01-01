// Focus after a row is removed (system review 2026-12-22, SF-48). Fixture: fixtures/rows.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const name = async page => (await page.active())?.name;
// Presses the control called `label` in a list, by keyboard as its reader would.
async function press(page, list, label) {
  await page.eval((list, label) => {
    const control = [...document.querySelectorAll(`[data-list="${list}"] button`)].find(node => (node.getAttribute("aria-label") ?? node.textContent).trim() === label);
    control.focus();
  }, list, label);
  await page.press("Enter"); await page.settle(); await page.frames(3);
}

const LISTS = {
  queue: { of: row => `Remove “${row}”`, last: async page => assert.deepEqual(await page.eval(() => [document.querySelectorAll(".area-queue").length, document.activeElement.closest("[data-list]")?.dataset.list]), [0, "prompts"]) },
  prompts: { of: row => `Dismiss “${row}”`, last: async page => assert.equal((await page.active()).tag, "ul") },
  attachments: { of: row => `Remove ${row}`, last: async page => assert.equal((await page.active()).tag, "textarea") },
  uploads: { of: row => `Remove ${row}`, last: async page => assert.equal((await page.active()).tag, "ul") },
  chips: { of: row => `Remove ${row}`, last: async () => {} },
  edits: { of: row => `Keep ${row}`, last: async page => assert.match(await name(page), /^Three/) },
};

behaviour("rows", ({ it }) => {
  for (const [list, { of, last }] of Object.entries(LISTS)) for (const wait of [false, true])
    it(`${list}: removing a row moves focus to the next one's same control, else the one before, never the page${wait ? ", also when the removal waits" : ""}`, async page => {
      const go = async (row, wanted) => { await press(page, list, of(row)); if (wait) { await new Promise(done => setTimeout(done, 60)); await page.frames(3); } if (wanted) assert.equal(await name(page), of(wanted)); };
      await page.step("the first: the second takes focus", () => go("One", "Two"));
      await page.step("the last: the one before takes focus", () => list === "edits" ? go("Two", "Three") : go("Three", "Two"));
      await page.step("the only one left", async () => { await go(list === "edits" ? "Three" : "Two"); await last(page); });
      if (list !== "chips") assert.notEqual((await page.active()).tag, "body");
    }, { query: wait ? "?wait=1" : "" });

  it("queue: Send now moves focus to the next message's Send now", async page => {
    await press(page, "queue", "Send now “One”");
    assert.equal(await name(page), "Send now “Two”");
  });

  it("queue: the last message gives focus to the composer's field, past its Add button (C5C-28, RV2-09)", async page => {
    await press(page, "queue", "Remove “One”");
    assert.deepEqual(await page.eval(() => [document.querySelectorAll(".area-queue").length, document.activeElement.tagName]), [0, "TEXTAREA"]);
  }, { query: "?composer" });

  it("Video player: the first play keeps focus: Play / Pause after a key, the player after a pointer (CD-4)", async page => {
    const start = ".area-video-player [aria-label='Play']";
    await page.eval(() => { document.querySelector("video").play = function () { this.dispatchEvent(new Event("play")); return Promise.resolve(); }; });
    await page.eval(s => document.querySelector(s).focus(), start);
    await page.press("Enter"); await page.frames(3);
    assert.match(await name(page), /^(Play|Pause)$/);
    await page.reload("?pointer=1");
    await page.eval(() => { document.querySelector("video").play = function () { this.dispatchEvent(new Event("play")); return Promise.resolve(); }; document.querySelector(".area-video-player").scrollIntoView({ block: "center" }); });
    await page.click(start); await page.frames(3);
    assert.equal(await page.eval(() => document.activeElement.matches(".area-video-player")), true);
  });
});
