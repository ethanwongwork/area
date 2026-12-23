// Floating surfaces and status (system review, 2026-12-23). Fixture: fixtures/floating-status.jsx. An inactive Menu
// trigger ignores the arrows as it ignores a click (A7); a wrapped Turn notice keeps its action on the first line in every
// status (ST-13); a Code chip with a swatch keeps its line's height (ST-09).
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const isOpen = (page, sel) => page.eval(s => !!document.querySelector(s)?.matches(":popover-open"), sel);

behaviour("floating-status", ({ it }) => {
  it("an inactive Menu trigger stays closed on ArrowDown and ArrowUp", async page => {
    await page.eval(() => document.querySelector("#inactive").focus());
    for (const key of ["ArrowDown", "ArrowUp"]) {
      await page.press(key);
      await page.step(key, async () => assert.equal(await isOpen(page, "#inactive-menu"), false));
    }
    await page.eval(() => document.querySelector("#active").focus());
    await page.press("ArrowDown");
    await page.step("an active one opens", async () => assert.equal(await isOpen(page, "#active-menu"), true));
  });

  it("a wrapped Turn notice keeps its action on the first line", async page => {
    for (const status of ["stopped", "compacted", "error"]) {
      const off = await page.eval(s => {
        const words = document.querySelector(`#${s} .area-turn-notice__text`), range = document.createRange();
        range.selectNodeContents(words);
        const line = range.getClientRects()[0], button = document.querySelector(`#${s} button`).getBoundingClientRect();
        return Math.abs(line.top + line.height / 2 - (button.top + button.height / 2));
      }, status);
      await page.step(status, async () => assert.ok(off < 1, `${off}px from the first line's middle`));
    }
  });

  it("a Code chip with a swatch leaves its line as tall as a plain one", async page => {
    const height = sel => page.eval(s => document.querySelector(s).getBoundingClientRect().height, sel);
    const [plain, swatch] = [await height("#plain-line"), await height("#swatch-line")];
    await page.step("line height", async () => assert.ok(Math.abs(swatch - plain) < 0.1, `${swatch} against ${plain}`));
  });
});
