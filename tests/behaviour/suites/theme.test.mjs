// Theme (audit R3, R4, 2026-12-15). `theme: "system"` follows the device's prefers-color-scheme in CSS alone, while
// Light and Dark stay as they are under either preference; and a Theme whose settings are written inline hands its
// readers the same selection on a re-render with the same settings, a new one only when a setting changes.
// Fixture: fixtures/theme.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const paint = page => page.eval(() => Object.fromEntries(["light", "dark", "system"].map(id => {
  const scope = document.getElementById(id), probe = scope.querySelector(".probe"), style = getComputedStyle(probe);
  return [id, { scheme: getComputedStyle(scope).colorScheme, background: style.backgroundColor, color: style.color, attribute: scope.getAttribute("data-area-theme") }];
})));
const prefer = (page, value) => page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value }] });

behaviour("theme", ({ it }) => {
  for (const scheme of ["light", "dark"]) {
    it(`system follows prefers-color-scheme: ${scheme}; light and dark keep their own`, async page => {
      await prefer(page, scheme);
      await page.frames();
      const m = await paint(page);
      assert.equal(m.system.attribute, "system");
      assert.equal(m.light.scheme, "light");
      assert.equal(m.dark.scheme, "dark");
      assert.equal(m.system.scheme, "light dark");
      assert.notEqual(m.light.background, m.dark.background, "the probe's page colour is not a light/dark pair");
      assert.equal(m.system.background, m[scheme].background, `system's page is not ${scheme}'s under prefers-color-scheme: ${scheme}`);
      assert.equal(m.system.color, m[scheme].color, `system's ink is not ${scheme}'s under prefers-color-scheme: ${scheme}`);
      await prefer(page, "");
    });
  }

  it("system switches with the device, with no reload or script", async page => {
    await prefer(page, "light");
    await page.frames();
    const before = (await paint(page)).system.background;
    await prefer(page, "dark");
    await page.frames();
    const after = await paint(page);
    assert.notEqual(after.system.background, before);
    assert.equal(after.system.background, after.dark.background);
    await prefer(page, "");
  });

  it("a re-render with the same settings re-renders no useTheme reader; a changed setting does", async page => {
    const start = await page.eval(() => ({ ...window.__renders }));
    assert.deepEqual(start, { root: 1, nested: 1 }, "each reader renders once on mount");
    for (let i = 0; i < 3; i++) { await page.click("#rerender"); await page.frames(); }
    assert.equal(await page.eval(() => document.getElementById("rerender").textContent), "Re-render 3", "the App did not re-render");
    assert.deepEqual(await page.eval(() => ({ ...window.__renders })), start, "a Theme written inline handed its readers a new selection with the same settings");
    await page.click("#change");
    await page.frames();
    assert.deepEqual(await page.eval(() => ({ ...window.__renders })), { root: 2, nested: 2 }, "a changed setting did not reach the readers once");
    assert.equal(await page.eval(() => document.getElementById("reader-nested").dataset.density), "32");
  });
});
