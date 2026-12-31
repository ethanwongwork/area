// A Color field's code shows whole in a narrow panel: its opacity goes under it, only where the two don't fit (SS-13,
// owner 2026-12-30). Fixture: fixtures/color-stack.jsx.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const near = (a, b, what) => assert.ok(Math.abs(a - b) <= 0.05, `${what}: ${a}, not ${b}`);
const read = page => page.eval(() => document.fonts.ready.then(() => [...document.querySelectorAll("[data-case]")].map(input => {
  const group = input.closest(".area-input-group"), code = input.closest(".area-input"), opacity = group.querySelector(".area-color-field__opacity"), percent = opacity.querySelector("input"), unit = opacity.querySelector(".area-number-field__unit");
  const box = el => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
  const style = getComputedStyle(group), px = name => parseFloat(style[name]);
  // What the two ask for: the code between its insets, and the opacity's own width in a line of its own.
  const copy = group.cloneNode(true); copy.style.cssText = "position:absolute;inline-size:max-content;max-inline-size:none"; group.after(copy);
  const asks = copy.getBoundingClientRect().width; copy.remove();
  return { name: input.dataset.case, cut: input.scrollWidth - input.clientWidth, percentCut: percent.scrollWidth - percent.clientWidth, asks, group: box(group), code: box(code), opacity: box(opacity), unit: box(unit), edge: px("borderTopWidth"), height: parseFloat(style.getPropertyValue("--_height")) || null,
    rtl: getComputedStyle(group).direction === "rtl", actions: group.closest("li")?.querySelector(".area-property-list__actions") ? box(group.closest("li").querySelector(".area-property-list__actions")) : null };
})));

behaviour("color-stack", ({ it }) => {
  for (const type of [12, 13, 14, 15, 16]) for (const density of [28, 32, 36]) for (const more of type === 16 ? ["", "&radius=pill&dir=rtl"] : [""])
    it(`the code is whole, stacked only where it must be: type ${type}, density ${density}${more}`, async page => {
      const seen = await read(page); assert.equal(seen.length, 21);
      for (const c of seen) {
        assert.ok(c.cut <= 0, `${c.name}: the code is cut by ${c.cut}`); assert.ok(c.percentCut <= 0, `${c.name}: the opacity is cut by ${c.percentCut}`);
        const stacked = c.opacity.top > c.code.top + 4;
        assert.equal(stacked, c.asks > c.group.width + 0.05, `${c.name}: asks ${c.asks} of ${c.group.width}`);
        // At its own width it holds both, but for the largest type at the roomiest density, sm.
        if (c.name.startsWith("alone")) assert.ok(!stacked || (type === 16 && density === 36 && c.name === "alone sm"), c.name);
        const line = c.code.height, inside = c.group.height - 2 * c.edge;
        near(inside, stacked ? 2 * line : line, `${c.name}: its height`);
        // The seam is over the opacity's own edge: at its start in a line, over it in two; the other is clipped.
        near(c.opacity.top, stacked ? c.code.bottom - c.edge : c.code.top - c.edge, `${c.name}: the opacity's line`);
        const [start, end] = c.rtl ? [c.group.right - c.opacity.right, c.opacity.left - c.group.left] : [c.opacity.left - c.group.left, c.group.right - c.opacity.right];
        near(end, c.edge, `${c.name}: the opacity ends with the field`); if (stacked) near(start, 0, `${c.name}: it takes the line`);
      }
      // Down a list every row takes one arrangement, whatever its code, and "%" stands at one place.
      for (const kind of ["soft list", "outline list"]) for (const count of [1, 2]) {
        const rows = seen.filter(c => c.name.startsWith(kind) && c.name.endsWith(` ${count}`));
        for (const row of rows) near(row.group.height, rows[0].group.height, `${row.name}: its height beside the others`);
        const ends = rows.map(c => c.group[c.rtl ? "left" : "right"] - c.unit[c.rtl ? "left" : "right"]);
        for (const end of ends) near(end, ends[0], `${kind}: the unit`);
      }
    }, { query: `?type=${type}&density=${density}${more}` });

  it("a code typed over keeps the opacity where it was, and Tab goes from one to the other", async page => {
    const at = () => read(page).then(all => all.find(c => c.name === "soft list #8D4DF3FF 2")).then(c => c.opacity.top - c.code.top);
    const input = '[data-case="soft list #8D4DF3FF 2"]', before = await at(); must(before > 4, "stacked");
    await page.eval(s => { const e = document.querySelector(s); e.focus(); e.select(); }, input);
    for (const key of ["1", "2", "3", "4", "5", "6"]) { await page.press(key); await page.frames(); assert.equal(await at(), before, `after ${key}`); }
    await page.press("Tab"); await page.settle(); assert.equal(await page.eval(() => document.activeElement.getAttribute("aria-label")), "Opacity");
    assert.equal(await page.eval(s => document.querySelector(s).value, input), "123456"); assert.equal(await at(), before);
  }, { query: "?type=16&density=36" });
});
