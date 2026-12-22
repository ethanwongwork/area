// Slider under a pointer (system review 2026-12-22, SF-01, M-01: a label's hit box covered the range input, so a press or
// a drag anywhere on a single Slider did nothing while its keys worked). Fixture: fixtures/slider.jsx. Real presses and
// moves only; the value read is the native input's own.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const SINGLE = [...["rail", "track", "bar"].flatMap(variant => ["sm", "md", "lg"].map(size => `${variant}-${size}`)),
  "inside", "top", "inline", "ends", "steps", "origin", "vertical", "vertical-bar", "rtl"];
const scope = name => `[data-slider="${name}"]`;
const values = (page, name) => page.eval(s => [...document.querySelectorAll(`${s} input[type=range]`)].map(i => i.valueAsNumber), scope(name));
const logged = (page, name) => page.eval(n => window.__log.filter(([who]) => who === n).map(([, what, value]) => [what, value]), name);
/** The track's box and a point at `ratio` of the way along it, in the direction the value grows. */
async function track(page, name) {
  const r = await page.rect(`${scope(name)} :is(.area-slider-range__track, .area-slider__track)`);
  const vertical = r.height > r.width;
  return ratio => vertical ? { x: r.cx, y: r.y + r.height * (1 - ratio) }
    : { x: r.x + r.width * (name === "rtl" ? 1 - ratio : ratio), y: r.cy };
}
const near = (value, want, what) => assert.ok(Math.abs(value - want) <= 6, `${what}: ${value}, expected about ${want}`);

behaviour("slider", ({ it }) => {
  for (const name of SINGLE) {
    it(`${name}: a press on the track moves the value there, and a drag of the thumb follows the pointer`, async page => {
      const at = await track(page, name);
      await page.step("press at 80%", async () => {
        await page.click(at(0.8)); await page.settle();
        near((await values(page, name))[0], 80, "after the press");
      });
      await page.step("drag the thumb to 30%", async () => {
        const thumb = await page.rect(`${scope(name)} .area-slider__thumb`);
        const to = at(0.3);
        await page.move(thumb.cx, thumb.cy); await page.down(); await page.move(to.x, to.y, { steps: 10 });
        near((await values(page, name))[0], 30, "during the drag");
        await page.up(); await page.frames();
        near((await values(page, name))[0], 30, "after the drag");
      });
      const log = await logged(page, name);
      assert.equal(log.filter(([what]) => what === "commit").length, 2, `one commit per gesture: ${JSON.stringify(log)}`);
    });

    it(`${name}: the range input is on top along the whole track, at the thumb and at both ends`, async page => {
      const at = await track(page, name);
      const thumb = await page.rect(`${scope(name)} .area-slider__thumb`);
      for (const p of [{ x: thumb.cx, y: thumb.cy }, at(0.03), at(0.25), at(0.5), at(0.75), at(0.97)])
        assert.equal((await page.hit(p.x, p.y, `${scope(name)} input`)).inside, true, `${JSON.stringify(p)}: ${JSON.stringify(await page.hit(p.x, p.y))}`);
    }, { fresh: false });
  }

  it("disabled: a press and a drag leave the value alone", async page => {
    const at = await track(page, "disabled");
    await page.click(at(0.8));
    await page.move(at(0.4).x, at(0.4).y); await page.down(); await page.move(at(0.1).x, at(0.1).y); await page.up();
    assert.deepEqual(await values(page, "disabled"), [40]);
  });

  it("range: a press moves the nearer end and a drag follows (unchanged)", async page => {
    const at = await track(page, "range");
    await page.click(at(0.8)); await page.settle();
    near((await values(page, "range"))[1], 80, "the end after a press");
    await page.move(at(0.2).x, at(0.2).y); await page.down(); await page.move(at(0.4).x, at(0.4).y, { steps: 10 }); await page.up(); await page.frames();
    near((await values(page, "range"))[0], 40, "the start after a drag");
  });

  it("touch: a tap 20 off the rail still sets the value (44 under a coarse pointer)", async page => {
    await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    try {
      await page.reload();
      must(await page.eval(() => matchMedia("(pointer: coarse)").matches), "the page reads a coarse pointer");
      for (const name of ["rail-sm", "bar-md"]) {
        const { x, y } = (await track(page, name))(0.8);
        await page.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y + 20 }] });
        await page.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await page.frames();
        near((await values(page, name))[0], 80, `${name} after a tap`);
      }
    } finally { await page.send("Emulation.setTouchEmulationEnabled", { enabled: false }); }
  });
});
