// Chat and design cards, the refinement pass of 2026-12-23 (docs/research/system-review-2026-12-22: CD-2, CD-3, CD-10,
// CD-14, CD-25, CD-30, D-01, D-52, X-17). Fixture: fixtures/chat-design.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

/** The contrast of two painted colours, read back from a canvas so any colour syntax works. In the page. */
const contrast = pairs => {
  const at = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = color => { at.clearRect(0, 0, 1, 1); at.fillStyle = color; at.fillRect(0, 0, 1, 1); return [...at.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const light = color => { const [r, g, b] = rgb(color).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  return [...document.querySelectorAll(pairs)].map(el => { const s = getComputedStyle(el), [a, b] = [light(s.color), light(s.backgroundColor)].sort((x, y) => y - x); return { at: el.dataset.status ?? el.id, ratio: (a + 0.05) / (b + 0.05) }; });
};

behaviour("chat-design", ({ it }) => {
  it("a file row's focus ring is drawn over its own actions", async page => {
    await page.eval(() => document.querySelector("#file .area-edit-summary__name").focus());
    const ring = await page.eval(() => {
      const row = document.querySelector("#file"), s = getComputedStyle(row, "::after"), acts = row.querySelector(".area-edit-summary__actions");
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth), inset: s.inset, position: s.position, last: acts === row.lastElementChild, z: getComputedStyle(acts).zIndex };
    });
    assert.deepEqual({ ...ring, width: ring.width > 0 }, { style: "solid", width: true, inset: "0px", position: "absolute", last: true, z: "auto" });
  });

  it("a file's name opens its diff and says how; one with no diff and no handlers holds no control", async page => {
    await page.click("#file .area-edit-summary__name");
    assert.equal(await page.eval(() => document.querySelector("#events").textContent), "true click");
    assert.equal(await page.eval(() => document.querySelectorAll("#words button").length), 0);
  });

  it("a pictured answer's label takes two lines, then an ellipsis, its number on the first (P3-08)", async page => {
    const read = await page.eval(() => [...document.querySelectorAll("#pictured .area-approval__label")].map(label => { const s = getComputedStyle(label), line = parseFloat(s.lineHeight), b = label.getBoundingClientRect(), words = document.createRange(), k = label.parentElement.querySelector(".area-approval__key").getBoundingClientRect(); words.selectNodeContents(label); const first = words.getClientRects()[0]; const lines = Math.round((b.bottom - first.top) / line); return { foot: first.top + first.height / 2 - b.top + (Math.min(lines, 2) - 0.5) * line, tall: b.height, lines, cut: label.scrollHeight - label.clientHeight > line / 2, wide: label.scrollWidth - label.clientWidth, off: Math.abs(k.top + k.height / 2 - first.top - first.height / 2) }; }));
    assert.deepEqual(read.map(r => [r.lines, r.cut]).slice(0, 3), [[1, false], [2, false], [2, true]]);
    // It ends where its last line does: a browser makes a clamped box a whole number tall, so exactly that, rounded up.
    for (const r of read) { assert.equal(r.tall, Math.ceil(r.foot - 0.01), `the label is ${r.tall} tall, its last line ends at ${r.foot}`); assert.ok(r.wide <= 1, `${r.wide} past its width`); assert.ok(r.off <= 1, `the number is ${r.off} off the first line`); }
  });

  it("an attachment holds two lines and its badge, 8 in, at every type, and shows none of the line it cuts", async page => {
    const read = await page.eval(() => [...document.querySelectorAll("[data-tiles]")].flatMap(at => [...at.querySelectorAll(".area-attachment")].map(tile => {
      const words = tile.querySelector(".area-attachment__name, .area-attachment__text"), t = tile.getBoundingClientRect(), b = tile.querySelector(".area-badge").getBoundingClientRect(), w = words.getBoundingClientRect(), s = getComputedStyle(words);
      return { at: `${at.dataset.tiles} ${tile.className.match(/--(file|quote)/)[1]}`, foot: t.bottom - b.bottom, gap: b.top - w.bottom, under: parseFloat(s.paddingBottom), tall: t.height };
    })));
    assert.equal(read.length, 10);
    for (const r of read) {
      assert.ok(r.foot >= 7.5, `${r.at}: the badge stands ${r.foot} from the edge`);
      assert.ok(r.gap >= 0, `${r.at}: the words run ${-r.gap} into the badge`);
      assert.equal(r.under, 0, `${r.at}: room under the last line shows the next one`);
    }
    assert.equal(read.find(r => r.at === "13 file").tall, 64, "the default tile is unchanged");
  }, { fresh: false });

  it("Box model's values never cross, at any type, in a narrow figure", async page => {
    const crossed = await page.eval(() => [...document.querySelectorAll("[data-box]")].flatMap(box => {
      const ink = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
      const row = [...box.querySelectorAll(".area-box-model__value")].map(el => ({ text: el.textContent, r: ink(el) }));
      // A name that did not fit wraps under its ring's row, out of sight.
      const names = [...box.querySelectorAll(".area-box-model__label, .area-box-model__caption")].map(el => ({ text: el.textContent, r: ink(el), clip: el.getBoundingClientRect() })).filter(n => n.r.top < n.clip.bottom - 1);
      const all = [...row, ...names], out = [];
      all.forEach((a, i) => all.slice(i + 1).forEach(b => {
        if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 0.5 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 0.5) out.push(`${box.dataset.box}: ${a.text} over ${b.text}`);
      }));
      if (box.getBoundingClientRect().width > box.parentElement.clientWidth + 0.5) out.push(`${box.dataset.box}: wider than its place`);
      return out;
    }));
    assert.deepEqual(crossed, []);
  }, { fresh: false });

  it("a reply's bare link reads in its text's ink, and its quote has a rule and no indent", async page => {
    const read = await page.eval(() => {
      const link = getComputedStyle(document.querySelector("#bare")), quote = document.querySelector("#quote"), s = getComputedStyle(quote);
      return { same: link.color === getComputedStyle(document.querySelector("#reply p")).color, line: link.textDecorationLine, margin: s.marginInlineStart, rule: getComputedStyle(quote, "::before").inlineSize };
    });
    assert.deepEqual(read, { same: true, line: "underline", margin: "0px", rule: "3px" });
  }, { fresh: false });

  it("a plan item's meta keeps its order in a right-to-left page", async page => {
    const { first, last } = await page.eval(() => {
      const text = document.querySelector("#plan .area-plan__meta").firstChild, at = (from, to) => { const r = document.createRange(); r.setStart(text, from); r.setEnd(text, to); return r.getBoundingClientRect().left; };
      return { first: at(0, 1), last: at(5, 6) };
    });
    assert.ok(first < last, "0 of 2, not of 2 0");
  }, { fresh: false });

  it("a press on the composer's empty row goes to its field; fullWidth fills the column", async page => {
    const row = await page.rect("#composer .area-composer__footer");
    await page.move(row.cx, row.cy); await page.down(); await page.up();
    assert.equal(await page.eval(() => document.activeElement.tagName), "TEXTAREA");
    assert.equal(await page.eval(() => document.querySelector("#wide").getBoundingClientRect().width), 600);
  });

  for (const query of ["", "?dark"]) it(`a design card's status words read at 4.5:1 and a solid tool keeps its own pair${query ? ", dark too" : ""}`, async page => {
    const words = await page.eval(contrast, "[data-status]");
    assert.equal(words.length, 4);
    for (const { at, ratio } of words) assert.ok(ratio >= 4.5, `${at}: ${ratio.toFixed(2)}:1`);
    for (const { at, ratio } of await page.eval(contrast, "#solid-success, #solid-info")) assert.ok(ratio >= 4.5, `${at}: ${ratio.toFixed(2)}:1`);
  }, { query });

  // Owner, 2026-12-23: the dark edge had fallen from 1.64:1 to 1.26:1 on the page; light stays the chat cards'.
  for (const query of ["", "?dark"]) it(`Composer and Approval draw one edge${query ? ", 1.6:1 in dark" : ", the chat cards', in light"}`, async page => {
    const [composer, approval, blocks] = await page.eval(() => {
      const at = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const paint = (...colors) => { at.clearRect(0, 0, 1, 1); for (const color of colors) { at.fillStyle = color; at.fillRect(0, 0, 1, 1); } return [...at.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const light = rgb => { const [r, g, b] = rgb.map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const fill = getComputedStyle(document.querySelector("#composer")).backgroundColor;
      return [["#composer", "borderTopColor"], ["#approval", "borderTopColor"], ["#blocks", "color"]].map(([id, key]) => {
        const edge = paint(fill, getComputedStyle(document.querySelector(id))[key]), [a, b] = [light(edge), light(paint(fill))].sort((x, y) => y - x);
        return { edge: edge.join(), ratio: (a + 0.05) / (b + 0.05) };
      });
    });
    assert.equal(composer.edge, approval.edge);
    if (query) assert.ok(composer.ratio >= 1.6, `${composer.ratio.toFixed(2)}:1`); else assert.equal(composer.edge, blocks.edge);
  }, { query });

  it("a Design card that is another card's design keeps its own room, caption and controls (R3-04)", async page => {
    await page.waitFor(() => [...document.querySelectorAll("[data-card]")].every(card => card.hasAttribute("data-placed")));
    const read = await page.eval(() => Object.fromEntries([...document.querySelectorAll("[data-cards]")].map(at => [at.dataset.cards, [...at.querySelectorAll("[data-card]")].map(card => {
      const o = card.getBoundingClientRect(), r2 = v => Math.round(v * 10) / 10 + 0;
      return [card.dataset.card, ...[...card.querySelectorAll('[class*="area-design-card__"]')].map(part => {
        const r = part.getBoundingClientRect(), s = getComputedStyle(part);
        return [part.className, r2(r.x - o.x), r2(r.y - o.y), r2(r.width), r2(r.height), s.position, s.opacity, s.backgroundColor, s.fontWeight, s.color].join(" ");
      })];
    })])));
    assert.equal(read.alone.length, 5);
    assert.deepEqual(read.head, read.alone, "in a head card's room");
    assert.deepEqual(read.stack, read.alone, "in a stack card's room");
  });
});
