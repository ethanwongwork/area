// What a hover reveals lands at once, in every family (docs/MOTION.md, "Hover-revealed actions"; owner, D-58; review of
// Phase 2, which could prove it for Queue alone). Fixture: fixtures/reveals.jsx, one host for every rule in the shipped
// stylesheet that reveals a part on hover. A real pointer enters each; the part is hidden before it, and at full opacity
// with no opacity transition running once it is in.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

// The families that revealed an action on 2026-12-23. One may leave the list only with its reveal.
const FAMILIES = ["asset-card", "attachment", "board-card", "card", "code-block", "design-card", "edit-summary", "diff", "message", "nav", "panel", "prompt-suggestions", "property-list", "queue", "scroll-area", "setting-row", "step", "table", "toolbar", "tree-view"];

behaviour("reveals", ({ it }) => {
  it("the stylesheet's reveals cover every family that has one", async page => {
    const selectors = await page.eval(() => window.__reveals);
    for (const family of FAMILIES) assert.ok(selectors.some(s => s.includes(`.area-${family}`)), `${family} reveals nothing on hover now`);
  });
  it("each is hidden at rest and at full opacity, with no fade running, as the pointer enters", async page => {
    const late = [];
    for (const [i, selector] of (await page.eval(() => window.__reveals)).entries()) {
      const read = () => page.eval(i => { const el = document.querySelector(`[data-revealed="${i}"]`), s = getComputedStyle(el), names = s.transitionProperty.split(", "), times = s.transitionDuration.split(", ");
        return { opacity: +s.opacity, fading: el.getAnimations().filter(a => a.transitionProperty === "opacity" && a.playState === "running").length, time: Math.max(0, ...names.map((n, k) => n === "opacity" || n === "all" ? parseFloat(times[k % times.length]) : 0)) }; }, i);
      await page.eval(i => document.querySelector(`[data-reveal="${i}"]`).scrollIntoView({ block: "center" }), i);
      await page.move(1, 1); await page.settle();
      const rest = await read(), r = await page.eval(i => { const b = document.querySelector(`[data-reveal="${i}"]`).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, i);
      await page.move(r.x, r.y, { steps: 1 });
      const shown = await read();
      if (rest.opacity > 0.9 || shown.opacity !== 1 || shown.fading || shown.time !== 0) late.push(`${selector}: ${JSON.stringify({ rest, shown })}`);
    }
    assert.deepEqual(late, []);
  }, { timeout: 90000 });
});
