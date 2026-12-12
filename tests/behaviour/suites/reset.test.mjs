// Focus reset (audit S1, 2026-12-11; docs/CONTRAST.md, Focus). Fixture: fixtures/reset.jsx. Area's reset takes the
// browser's focus ring off only the elements Area draws its own ring for (reset.css). Every element here is focused by
// the keyboard (Tab, so :focus-visible holds). Chromium's own ring is `outline-style: auto`; Area's rings are solid
// outlines, borders or a part's pseudo-element, never `auto`. So the page's own button and links must still show an
// `auto` outline, and no focusable part of an Area family may.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

// Runs in the page: the focused element and what draws on it.
function read() {
  const el = document.activeElement;
  const cs = getComputedStyle(el);
  const pseudo = p => { const s = getComputedStyle(el, p); return { outline: s.outlineStyle === "none" ? "none" : `${s.outlineStyle} ${s.outlineWidth}`, shadow: s.boxShadow, border: s.borderTopStyle === "none" ? "none" : `${s.borderTopStyle} ${s.borderTopWidth} ${s.borderTopColor}` }; };
  return {
    id: el.id || `${el.parentElement?.closest("[class*=area-]")?.className.split(" ")[0] ?? ""} ${el.localName}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/)[0] : ""}${el.getAttribute("role") ? `[role=${el.getAttribute("role")}]` : ""}`,
    region: el.closest("#area") ? "area" : el.closest("#page") ? "page" : el.closest("#area-button") || el.id === "area-button" ? "button" : "other",
    // A native input Area hides under its own part (opacity 0, ringed by the part's :has(:focus-visible)) shows no ring.
    shown: el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    outlineStyle: cs.outlineStyle, outlineWidth: parseFloat(cs.outlineWidth) || 0, shadow: cs.boxShadow,
    before: pseudo("::before"), after: pseudo("::after"),
  };
}

async function tabTo(page, selector) {
  for (let i = 0; i < 40; i++) {
    await page.press("Tab");
    if (await page.eval(s => document.activeElement?.matches(s) ?? false, selector)) { await page.frames(); return page.eval(`(${read})()`); }
  }
  throw new Error(`Tab never reached ${selector}`);
}

behaviour("reset", ({ it }) => {
  it("the page's own button and links keep the browser's focus ring", async page => {
    for (const id of ["#plain-button", "#plain-link", "#card-link"]) {
      const m = await tabTo(page, id);
      assert.equal(m.outlineStyle, "auto", `${id} lost the browser's focus ring (outline ${m.outlineStyle} ${m.outlineWidth}px): Area's reset reached an element Area does not ring`);
      assert.ok(m.outlineWidth > 0, `${id}: the browser's ring has no width`);
    }
  });

  it("an Area Button shows exactly one ring: its own outline, nothing else changes", async page => {
    const rest = await page.eval(() => { const el = document.querySelector("#area-button"); const cs = getComputedStyle(el); return { shadow: cs.boxShadow, before: getComputedStyle(el, "::before").outlineStyle, after: getComputedStyle(el, "::after").outlineStyle }; });
    const m = await tabTo(page, "#area-button");
    assert.notEqual(m.outlineStyle, "auto", "the browser's ring doubles the Button's own");
    assert.ok(m.outlineStyle !== "none" && m.outlineWidth >= 1, `the Button draws no ring of its own (outline ${m.outlineStyle} ${m.outlineWidth}px)`);
    assert.equal(m.shadow, rest.shadow, "a second ring: the Button's box-shadow changes with focus");
    assert.equal(m.before.outline, "none", "a second ring on the Button's ::before");
    assert.equal(m.after.outline, "none", "a second ring on the Button's ::after");
  });

  it("no focusable part of an Area family shows the browser's ring", async page => {
    // From the first part in #area to the last, by Tab alone.
    await tabTo(page, "#area *");
    const seen = [];
    for (let i = 0; i < 120; i++) {
      const m = await page.eval(`(${read})()`);
      if (m.region !== "area") break;
      seen.push(m);
      await page.press("Tab");
      await page.frames();
    }
    must(seen.length >= 25, `Tab reached only ${seen.length} parts in #area`);
    const doubled = seen.filter(m => m.shown && m.outlineStyle === "auto").map(m => m.id);
    assert.deepEqual(doubled, [], `the browser's ring shows on ${doubled.join(", ")}: reset.css must reach every element Area rings`);
    for (const id of ["[role=treeitem]", "a"]) must(seen.some(m => m.id.endsWith(id) || m.id === id), `Tab never reached ${id} in #area`);
  });
});
