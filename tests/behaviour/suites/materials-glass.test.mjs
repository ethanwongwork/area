// Quiet words on Glass over a page that contrasts with the theme (owner, 2026-12-30, C7B-03), in rendered pixels. Fixture:
// fixtures/materials-glass.jsx: every surface that takes Glass, with each quiet ink it can hold.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";
import { labels, set } from "../pixels.mjs";

const ground = (page, color) => page.eval(color => document.body.style.setProperty("--_ground", color), color);

behaviour("materials-glass", ({ it }) => {
  for (const [theme, grounds] of [["light", ["#1c1c1e", "#000"]], ["dark", ["#f2f2f2", "#fff"]]]) {
    it(`${theme}: every word on Glass reads at 4.5:1 over a contrasting page`, async page => {
      await set(page, theme, "glass");
      const row = await page.rect("[data-hover]"); await page.move(row.cx, row.cy);
      for (const color of grounds) await page.step(color, async () => {
        await ground(page, color);
        const read = await labels(page);
        assert.ok(read.size > 60, `${read.size} words`);
        assert.deepEqual([...read].filter(([, { ratio }]) => ratio < 4.5).map(([name, { ratio }]) => `${name} ${ratio.toFixed(2)}`), []);
      });
    });

    it(`${theme}: an opaque part's quiet words keep their ink`, async page => {
      await set(page, theme, null);
      const plain = await labels(page);
      for (const material of ["none", "tactile", "aero", "glow"]) {
        await set(page, theme, material);
        for (const [name, { ink }] of await labels(page)) assert.deepEqual(ink, plain.get(name).ink, `${name} on ${material}`);
      }
    });
  }
});
