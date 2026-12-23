// An outline Button over content is opaque; on a ground it takes the ground (SF-14; review of Phase 2, PR-02). Fixture:
// fixtures/over-content.jsx. In dark it has no fill of its own, so wherever a component lays it over prose or a picture
// with no plate under it, the words showed through its label.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const alpha = (page, selector) => page.eval(s => { const el = document.querySelector(s), cv = document.createElement("canvas"); cv.width = cv.height = 1; const c = cv.getContext("2d"); c.fillStyle = getComputedStyle(el).backgroundColor; c.fillRect(0, 0, 1, 1); return c.getImageData(0, 0, 1, 1).data[3] / 255; }, selector);

behaviour("over-content", ({ it }) => {
  for (const theme of ["light", "dark"]) {
    it(`${theme}: at rest, hovered and pressed, no content shows through`, async page => {
      const hosts = await page.eval(t => [...document.querySelectorAll(`[data-theme-case=${t}] [data-over]`)].map(e => e.dataset.over), theme);
      assert.ok(hosts.length >= 6);
      for (const host of hosts) {
        const button = `[data-theme-case=${theme}] [data-over="${host}"] .area-button`;
        await page.step(host, async () => {
          assert.equal(await alpha(page, button), 1, "at rest");
          await page.hover(button); await page.settle();
          assert.equal(await alpha(page, button), 1, "hovered");
          await page.down(); await page.settle();
          assert.equal(await alpha(page, button), 1, "pressed");
          await page.up(); await page.move(1, 1); await page.settle();
        });
      }
    });
  }
  it("on a Toast in dark it still takes the Toast's ground", async page => {
    assert.equal(await alpha(page, '[data-theme-case=dark] [data-ground="toast"] .area-button--outline'), 0);
  });
});
