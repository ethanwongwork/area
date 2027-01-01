// The owner's picks of 2026-12-28 (docs/research/system-review-2026-12-22, section 7) on fields. Fixture:
// fixtures/field-widths.jsx. Held: a Select on its own is as wide as its longest option whichever is chosen, and keeps the
// field's width in a Field (P3-04); two Number fields in a Panel row stack only when a value would be cut (P3-01); an Input
// group's action is as wide as its words, an icon-only one a square (C5A-11); Input's spinner is its icons' size (C5A-13);
// a unit closes up to its number (P3-03); a chosen file has no fill (P3-09); a surface preview card shows in dark (C5A-05).
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, not ${b}`);

behaviour("field-widths", ({ it }) => {
  for (const [type, density, stacked] of [[13, 32, false], [16, 36, true]]) it(`type ${type}, density ${density}`, async page => {
    await page.eval(() => document.fonts.ready.then(() => true));
    const m = await page.eval(() => {
      const box = el => el.getBoundingClientRect(), width = id => { const el = document.getElementById(id); return box(el.matches("select") ? el : el.closest(".area-custom-select").querySelector(".area-custom-select__trigger")).width; };
      const cut = id => { const el = document.getElementById(id), input = el.matches("input") ? el : el.querySelector("input"); return input.scrollWidth - input.clientWidth; };
      const field = id => box(document.getElementById(id).closest(".area-number-field"));
      const opacity = document.querySelector(".area-color-field__opacity"), input = opacity.querySelector("input"), style = getComputedStyle(input);
      const probe = document.createElement("span"); probe.style.cssText = `position:absolute;font:${style.font};font-variant-numeric:tabular-nums`; probe.textContent = input.value; document.body.append(probe);
      return {
        widths: Object.fromEntries(["native", "native-long", "native-short", "custom", "custom-long", "custom-short", "native-field", "custom-field"].map(id => [id, width(id)])),
        cut: [cut("w"), cut("h")], tops: [field("w").top, field("h").top],
        actions: [...document.querySelectorAll("[data-size] .area-input-group > .area-button")].map(el => { const label = el.querySelector(".area-button__label"); return { icon: el.matches(".area-button--icon-only"), width: box(el).width, height: box(el).height, cut: label ? label.scrollWidth - label.clientWidth : 0 }; }),
        spinners: [...document.querySelectorAll("[data-size] .area-input .area-spinner")].map(el => [box(el).width, box(el.closest(".area-input__icon")).width]),
        gap: box(opacity.querySelector(".area-number-field__unit")).left - box(input).right, slack: style.textAlign, value: input.value, text: box(probe).width,
      };
    });
    const w = m.widths;
    near(w.native, w["native-long"], 0.1, "the choice does not move a Select's width");
    near(w.custom, w["custom-long"], 0.1, "the choice does not move a Custom select's width");
    near(w.native, w.custom, 0.1, "both kinds agree");
    for (const kind of ["native", "custom"]) {
      assert.ok(w[`${kind}-short`] < w[kind] / 2, `${kind}: a short list is narrow (${w[`${kind}-short`]} beside ${w[kind]})`);
      assert.equal(w[`${kind}-field`], 256, `${kind}: a Field's control keeps the field's width`);
    }
    for (const over of m.cut) assert.ok(over <= 0, `a number is cut by ${over}`);
    assert.equal(m.tops[1] > m.tops[0], stacked, stacked ? "the pair stacks" : "the pair stays side by side");
    for (const action of m.actions) action.icon ? near(action.width, action.height, 2, "an icon-only action is a square, its seam counted") : assert.ok(action.width > action.height && action.cut <= 0, `words cut by ${action.cut} in ${action.width}`);
    for (const [spinner, slot] of m.spinners) { assert.equal(spinner, slot); assert.equal(spinner, m.spinners[0][0], "one size at every field size"); }
    assert.equal(m.value, "8"); assert.equal(m.slack, "right"); near(m.gap, 0, 0.5, "the % stands right after the number");
  }, { query: `?type=${type}&density=${density}` });

  it("a Select and a Custom select in a Setting row or a Panel row keep the row's control width (X-08, RV2-01, RV2-07)", async page => {
    const m = await page.eval(() => {
      const wide = el => Math.round(el.getBoundingClientRect().width), rows = [...document.querySelectorAll("#panel-rows .area-panel__row-controls")];
      return { setting: [...document.querySelectorAll("#rows .area-setting-row__control > *")].map(el => wide(el.querySelector(".area-custom-select__trigger") ?? el)), row: rows.map(wide), gap: parseFloat(getComputedStyle(rows[1]).columnGap), panel: rows.map(row => [...row.querySelectorAll(".area-select, .area-custom-select__trigger")].map(wide)) };
    });
    assert.deepEqual(m.setting, [256, 256, 256]);
    assert.deepEqual(m.panel[0], [m.row[0]]);
    assert.equal(m.panel[1][0], m.panel[1][1]); near(m.panel[1][0] * 2, m.row[1] - m.gap, 1, "two share the row");
  });

  it("a chosen file is the edge alone, and a surface preview card shows in dark", async page => {
    const read = () => page.eval(() => {
      const fill = el => getComputedStyle(el).backgroundColor;
      return { file: fill(document.querySelector(".area-file-grid__item[aria-selected=true]")), page: fill(document.querySelector("#root > div")), cards: [...document.querySelectorAll(".area-checkbox--preview")].map(fill) };
    });
    const at = await read();
    assert.equal(at.file, "rgba(0, 0, 0, 0)");
    assert.equal(at.cards.length, 2);
    assert.notEqual(at.cards[0], at.page);
    assert.equal(at.cards[0], at.cards[1], "as the soft card");
    await page.click(".area-file-grid__item[aria-selected=true]"); await page.settle();
    assert.equal((await read()).file, "rgba(0, 0, 0, 0)");
  }, { query: "?theme=dark" });
});
