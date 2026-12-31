// Choice cards (docs/specs/checkbox.md and radio.md, 2026-12-30). Fixture: fixtures/choice-cards.jsx. Held: a focused card
// draws one ring, whatever its variant and layout, in forced colors too (C7A-01); a media row's words fill it from the
// card's inset (C7A-02); a chosen card has a chosen edge in forced colors (C7A-08);
// a preview card that is not chosen steps from the ground under it as the soft card does (C7A-05).
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const forced = page => page.send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
/** Every card focused in turn: the parts of it that draw a ring. */
const rings = page => page.eval(() => [...document.querySelectorAll("[data-card]")].map(cell => {
  const input = cell.querySelector("input"); input.focus({ focusVisible: true });
  const drawn = [...cell.querySelectorAll("*")].filter(part => { const s = getComputedStyle(part); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0; });
  return [cell.dataset.card, input.matches(":focus-visible"), drawn.map(part => part.className.split(" ")[0]).join()];
}));

behaviour("choice-cards", ({ it }) => {
  for (const [name, query, setup] of [["light", ""], ["dark, right to left", "?theme=dark&dir=rtl"], ["forced colors", "", forced]]) it(`a focused card draws one ring, on the card or its picture: ${name}`, async page => {
    await setup?.(page); await page.press("Tab");
    const seen = await rings(page);
    assert.equal(seen.length, 80);
    for (const [card, visible, parts] of seen) {
      assert.ok(visible, card);
      assert.equal(parts, card.includes("thumbnail") ? `area-${card.split(" ")[0]}__visual` : `area-${card.split(" ")[0]}`, card);
    }
  }, { query });

  it("a media row's words, taller than the picture, start at the card's inset and leave as much under them", async page => {
    const seen = await page.eval(() => [...document.querySelectorAll("[data-tall]")].map(cell => {
      const box = part => part.getBoundingClientRect(), card = cell.firstElementChild, words = box(card.querySelector(".area-choice-label")), at = box(card), control = box(card.querySelector("input"));
      return { card: cell.dataset.tall, height: words.height, picture: box(card.querySelector("[class$=__visual]")).height, over: control.top - at.top, under: at.bottom - words.bottom, inset: parseFloat(getComputedStyle(card).paddingTop) + card.clientTop };
    }));
    assert.equal(seen.length, 8);
    for (const m of seen) {
      assert.ok(m.height > m.picture, `the words are the taller: ${JSON.stringify(m)}`);
      assert.ok(Math.abs(m.over - m.inset) <= 1 && Math.abs(m.under - m.inset) <= 1, JSON.stringify(m));
    }
  });

  it("a chosen card's edge is the highlight in forced colors, and the others' isn't", async page => {
    await forced(page);
    const seen = await page.eval(() => {
      const probe = document.createElement("i"); probe.style.cssText = "color:Highlight;forced-color-adjust:none"; document.body.append(probe); const highlight = getComputedStyle(probe).color;
      return [...document.querySelectorAll("[data-card]")].map(cell => {
        const card = cell.firstElementChild, s = cell.dataset.card.includes("thumbnail") ? getComputedStyle(card.querySelector("[class$=__visual]"), "::after") : getComputedStyle(card);
        return [cell.dataset.card, parseFloat(s.borderTopWidth) > 0 && s.borderTopColor === highlight];
      });
    });
    for (const [card, chosen] of seen) assert.equal(chosen, !card.includes("not chosen"), card);
  });

  for (const theme of ["light", "dark"]) it(`a preview card that is not chosen is the soft card's step from its ground, with no edge of its own: ${theme}`, async page => {
    await page.send("Emulation.setEmulatedMedia", { features: [] }); await page.settle();
    const seen = await page.eval(() => [...document.querySelectorAll("[data-area-ground]")].map(ground => {
      const of = part => getComputedStyle(part).backgroundColor, card = name => ground.querySelector(`[data-on="${name}"]`).firstElementChild;
      return { ground: ground.dataset.areaGround, fill: of(ground), cards: ["checkbox", "radio"].map(family => ({ off: of(card(`${family} surface not chosen`)), on: of(card(`${family} surface chosen`)), soft: of(card(`${family} soft not chosen`)), edge: getComputedStyle(card(`${family} surface not chosen`)).borderTopColor })) };
    }));
    assert.equal(seen.length, 5);
    for (const { ground, fill, cards } of seen) for (const { off, soft, edge } of cards) {
      assert.notEqual(off, fill, `on ${ground} it has the ground's own fill`);
      assert.equal(off, soft, ground);
      assert.equal(edge, "rgba(0, 0, 0, 0)", ground);
    }
  }, { query: `?theme=${theme}` });
});
