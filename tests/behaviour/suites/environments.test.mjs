// Environments (system review 2026-12-22, SF-24 to SF-29; docs/DESIGN_SYSTEM.md, "Right to left", "Text that cannot fit",
// "Narrow containers", "Floating surfaces fit the window" and "Forced colours"). Every rule is shared CSS, so the fixture
// holds several families per rule and each is measured where a person sees it.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const box = selector => { const r = document.querySelector(selector).getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
/** The left edge of each character of an element's text, in reading order. */
const lefts = selector => {
  const out = []; const walk = document.createTreeWalker(document.querySelector(selector), NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) { if (n.parentElement.closest(".area-sr-only")) continue; for (let i = 0; i < n.length; i++) { if (!n.data[i].trim()) continue; const range = document.createRange(); range.setStart(n, i); range.setEnd(n, i + 1); out.push(range.getBoundingClientRect().left); } }
  return out;
};
const rising = list => list.length > 1 && list.every((x, i) => i === 0 || x > list[i - 1] - 0.5);
const masked = selector => getComputedStyle(document.querySelector(selector)).maskImage !== "none";
const width = (page, id, w) => page.eval((i, v) => { document.getElementById(i).style.inlineSize = `${v}px`; }, id, w);

behaviour("environments", ({ it }) => {
  // Right to left (SF-25)
  it("Segmented's plate is on the chosen option right to left", async page => {
    const seen = await page.eval(() => {
      const track = document.querySelector("#rtl .area-segmented"), item = track.querySelector("[data-selected]"), s = getComputedStyle(track, "::before");
      return { plate: track.getBoundingClientRect().left + track.clientLeft + parseFloat(s.left) + parseFloat(s.translate), item: item.getBoundingClientRect().left };
    });
    assert.ok(Math.abs(seen.plate - seen.item) < 1, JSON.stringify(seen));
  });
  it("a Plan mark's tick stays in its ring right to left", async page => {
    const seen = await page.eval(() => { const s = getComputedStyle(document.querySelector("#rtl-plan .area-plan__item--complete .area-plan__mark, #rtl-plan .area-plan__item--done .area-plan__mark"), "::after"); return { left: s.left, right: s.right, width: s.width, translate: s.translate, mark: document.querySelector("#rtl-plan .area-plan__mark").clientWidth }; });
    assert.ok(Math.abs(parseFloat(seen.left) - seen.mark / 2) < 0.6, JSON.stringify(seen));
  });
  for (const [name, selector] of [["a Count", "#rtl .area-count"], ["a Citation's count", "#rtl .area-citation__count"], ["a token's value", "#rtl-token .area-token-row__value"],
    ["a token's name", "#rtl-token .area-code__label"], ["a time", "#rtl .area-time-field__segments"], ["a one-time code", "#rtl-otp .area-otp-field"], ["a key combination", "#rtl .area-kbd"]])
    it(`${name} reads left to right in Hebrew`, async page => { const at = await page.eval(lefts, selector); assert.ok(rising(at), `${name}: ${at}`); });
  it("a number field's unit follows its number in Hebrew", async page => {
    const [control, unit, shell] = [await page.eval(box, "#rtl .area-number-field__control"), await page.eval(box, "#rtl .area-number-field__unit"), await page.eval(box, "#rtl .area-number-field")];
    const digits = Math.max(...await page.eval(s => { const e = document.querySelector(s), c = document.createElement("canvas").getContext("2d"); c.font = getComputedStyle(e).font; return [e.getBoundingClientRect().width - c.measureText(e.value).width]; }, "#rtl .area-number-field__control"));
    assert.ok(unit.left >= control.right - 8 && unit.left - control.right < 4 && digits < 8, JSON.stringify({ control, unit, digits }));
    assert.ok(shell.right - unit.right < 16, `the pair is not at the start edge: ${JSON.stringify({ unit, shell })}`);
  });
  it("a submenu opens on its row's first line right to left", async page => {
    await page.settle(); // the Plan above unfolds as it mounts, and moves the button
    await page.click("#rtl-menu"); await page.settle();
    await page.eval(() => document.querySelector(".area-menu:popover-open > [aria-haspopup], .area-menu:popover-open [aria-haspopup]").focus());
    await page.press("ArrowLeft"); await page.waitFor(() => document.querySelectorAll(".area-menu:popover-open").length === 2); await page.settle();
    const seen = await page.eval(() => { const menus = [...document.querySelectorAll(".area-menu:popover-open")]; const sub = menus.at(-1); return { menus: menus.length, sub: sub.querySelector("[role=menuitem]").getBoundingClientRect().top, row: menus[0].querySelector("[aria-haspopup]").getBoundingClientRect().top }; });
    assert.equal(seen.menus, 2);
    assert.ok(Math.abs(seen.sub - seen.row) < 6, JSON.stringify(seen));
  });

  // Text that cannot fit (SF-26)
  for (const [id, part] of [["fit-button", ".area-button"], ["fit-chip", ".area-chip"], ["fit-badge", ".area-badge"], ["fit-tag", ".area-tag"], ["fit-segmented", ".area-segmented"], ["fit-segmented", ".area-segmented__item:last-child"],
    ["fit-toggles", ".area-button:last-child"], ["fit-group", ".area-button:last-child"], ["fit-combobox", ".area-input"], ["fit-select", ".area-select"], ["fit-empty", ".area-empty-state__title"]])
    it(`${id.slice(4)}: ${part} stays in its container`, async page => {
      const [holder, inner] = [await page.eval(box, `#${id}`), await page.eval(box, `#${id} ${part}`)];
      assert.ok(inner.right <= holder.right + 0.5 && inner.left >= holder.left - 0.5, JSON.stringify({ holder, inner }));
      assert.ok(await page.eval(s => { const e = document.querySelector(s); return e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).overflowX !== "visible"; }, `#${id}`) , `${id} spills`);
    });
  it("a wrapped setting name grows its row and never covers the description", async page => {
    const [label, description] = [await page.eval(box, "#fit-setting .area-setting-row__label"), await page.eval(box, "#fit-setting .area-setting-row__description")];
    assert.ok(label.height > 30 && label.bottom <= description.top + 1, JSON.stringify({ label, description }));
  });
  it("a long filename is cut before the language", async page => {
    const [title, language] = [await page.eval(box, "#fit-code .area-code-block__title"), await page.eval(box, "#fit-code .area-code-block__language")];
    assert.ok(title.right <= language.left, JSON.stringify({ title, language }));
  });
  it("a long group heading is one line in its row", async page => {
    const seen = await page.eval(() => { const e = document.querySelector("#rows .area-nav__label"); return { scroll: e.scrollHeight, client: e.clientHeight }; });
    assert.ok(seen.scroll <= seen.client + 1, JSON.stringify(seen));
  });

  // The row fade (SF-27, D-47)
  it("only a cut name fades", async page => {
    assert.equal(await page.eval(masked, "#row-long .area-nav__text"), true, "the cut name has no fade");
    assert.equal(await page.eval(masked, "#row-short .area-nav__text"), false, "a name that fits fades");
  });
  it("a tree that hugs its names is as wide as its longest and fades none", async page => {
    const seen = await page.eval(() => [...document.querySelectorAll("#tree .area-tree-view__label")].map(e => ({ over: e.scrollWidth - e.clientWidth, mask: getComputedStyle(e).maskImage })));
    assert.equal(seen.length, 2);
    for (const one of seen) { assert.ok(one.over <= 0, JSON.stringify(seen)); assert.equal(one.mask, "none"); }
  });

  // Narrow containers (SF-28)
  it("Pagination drops its steps' words, then its numbers, and takes them back", async page => {
    const form = () => page.eval(() => { const nav = document.querySelector("#narrow-pages nav"), list = nav.firstElementChild; return { words: !!nav.querySelector(".area-button__label"), pages: nav.querySelectorAll(".area-pagination__page").length, over: list.lastElementChild.getBoundingClientRect().right - nav.getBoundingClientRect().right }; });
    let seen = await form(); assert.ok(seen.words && seen.pages > 3, JSON.stringify(seen));
    await width(page, "narrow-pages", 290); await page.frames(4); seen = await form();
    assert.ok(!seen.words && seen.pages > 3 && seen.over <= 1, `at 290: ${JSON.stringify(seen)}`);
    await width(page, "narrow-pages", 170); await page.frames(4); seen = await form();
    assert.ok(seen.pages === 0 && seen.over <= 1, `at 170: ${JSON.stringify(seen)}`);
    await width(page, "narrow-pages", 600); await page.frames(6); seen = await form();
    assert.ok(seen.words && seen.pages > 3, `back at 600: ${JSON.stringify(seen)}`);
  });
  it("a pager that hugs its content takes its numbers back too", async page => {
    const pages = () => page.eval(() => document.querySelectorAll("#hug-pages .area-pagination__page").length);
    assert.ok(await pages() > 3);
    await width(page, "hug-pages", 170); await page.frames(4); assert.equal(await pages(), 0);
    await width(page, "hug-pages", 600); await page.frames(6); assert.ok(await pages() > 3, "it stayed compact");
  });
  it("a horizontal Stepper stands its steps up without room, and lies down again", async page => {
    const form = () => page.eval(() => { const e = document.querySelector("#narrow-steps .area-stepper"); return { vertical: e.classList.contains("area-stepper--vertical"), over: e.scrollWidth - e.clientWidth }; });
    assert.equal((await form()).vertical, false);
    await width(page, "narrow-steps", 320); await page.frames(4); const seen = await form();
    assert.ok(seen.vertical && seen.over <= 1, JSON.stringify(seen));
    await width(page, "narrow-steps", 600); await page.frames(6);
    assert.equal((await form()).vertical, false);
  });
  it("a Breadcrumb's ancestor shortens before the page does", async page => {
    const seen = await page.eval(() => { const b = document.querySelector("#narrow-crumbs").getBoundingClientRect(), p = document.querySelector("#narrow-crumbs .area-breadcrumb__page"), r = p.getBoundingClientRect(), l = document.querySelector("#narrow-crumbs .area-breadcrumb__link > .area-breadcrumb__text"); return { room: b.right - r.right, page: r.width, cutPage: p.scrollWidth - p.clientWidth, cutLink: l.scrollWidth - l.clientWidth }; });
    assert.ok(seen.room >= -0.5 && seen.cutPage <= 0 && seen.cutLink > 0, JSON.stringify(seen));
  });

  // Floating surfaces fit the window (SF-29)
  it("a menu's long label is cut inside the window", async page => {
    await page.click("#wide-menu"); await page.settle();
    const r = await page.eval(box, ".area-menu:popover-open");
    assert.ok(r.left >= 7.5 && r.right <= 1192.5, JSON.stringify(r));
  });
  it("a tall popover's body scrolls inside the window; a short one's does not", async page => {
    await page.click("#tall-open"); await page.settle();
    const seen = await page.eval(() => { const p = document.querySelector("#tall"), r = p.getBoundingClientRect(), b = p.querySelector(".area-popover__body"); return { top: r.top, bottom: r.bottom, scrolls: b.scrollHeight > b.clientHeight, y: getComputedStyle(b).overflowY }; });
    assert.ok(seen.top >= 0 && seen.bottom <= 800 && seen.scrolls && seen.y === "auto", JSON.stringify(seen));
    await page.press("Escape"); await page.click("#short-open"); await page.settle();
    assert.equal(await page.eval(() => getComputedStyle(document.querySelector("#short .area-popover__body")).overflowY), "visible");
  });

  // Concentric corners (SF-41, D-58)
  it("a Queue row's plate and its action are concentric with the card", async page => {
    const seen = await page.eval(() => { const card = document.querySelector("#queue .area-queue"), row = card.querySelector(".area-queue__item"), action = row.querySelector(".area-button"); const c = card.getBoundingClientRect(), r = row.getBoundingClientRect(), a = [...row.querySelectorAll(".area-button")].at(-1).getBoundingClientRect(); return { card: parseFloat(getComputedStyle(card).borderTopRightRadius), row: parseFloat(getComputedStyle(row).borderTopRightRadius), action: parseFloat(getComputedStyle(action).borderTopRightRadius), rowIn: c.right - r.right, actionIn: r.right - a.right }; });
    assert.ok(Math.abs(seen.card - seen.rowIn - seen.row) <= 2, JSON.stringify(seen));
    assert.ok(Math.abs(seen.row - seen.actionIn - seen.action) <= 1, JSON.stringify(seen));
  });

  // One ring per control (SF-65)
  it("a Time field's segment shows the field's ring and none of its own", async page => {
    await page.eval(() => document.querySelector("#rtl .area-time-field__segment").focus()); await page.press("ArrowUp"); await page.settle();
    const seen = await page.eval(() => { const e = document.querySelector("#rtl .area-time-field__segment"), f = getComputedStyle(e.closest(".area-time-field")); return { own: getComputedStyle(e).outlineStyle, field: f.outlineStyle, width: f.outlineWidth, plate: getComputedStyle(e).backgroundColor }; });
    assert.ok(seen.own === "none" && seen.field === "solid" && parseFloat(seen.width) > 0 && seen.plate !== "rgba(0, 0, 0, 0)", JSON.stringify(seen));
  });

  // Forced colours (SF-24)
  it("everything on the system selection takes its text colour", async page => {
    await page.send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    await page.eval(() => { document.querySelector("#row-short").setAttribute("aria-current", "page"); document.querySelector("#tree [role=treeitem]").setAttribute("aria-selected", "true"); });
    await page.settle();
    const seen = await page.eval(() => {
      const probe = document.createElement("i"); probe.style.cssText = "forced-color-adjust:none;color:HighlightText"; document.body.append(probe); const want = getComputedStyle(probe).color; probe.remove();
      return ["#row-short .area-nav__text", "#tree [role=treeitem] .area-tree-view__label", "#tree [role=treeitem] svg"].map(s => [s, getComputedStyle(document.querySelector(s)).color, want]);
    });
    for (const [s, got, want] of seen) assert.equal(got, want, s);
  });
  it("a one-time code's own input draws nothing in forced colours", async page => {
    await page.send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] }); await page.settle();
    assert.equal(await page.eval(() => getComputedStyle(document.querySelector(".area-otp-field__control")).color), "rgba(0, 0, 0, 0)");
  });
  it("forced colours: a plain Badge has no edge, and a small mark's words hide none (S4-06)", async page => {
    await page.send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] }); await page.settle();
    const seen = await page.eval(() => { const probe = document.createElement("i"); probe.style.cssText = "forced-color-adjust:none;color:Canvas"; document.body.append(probe); const canvas = getComputedStyle(probe).color; probe.remove();
      const get = (s, k) => getComputedStyle(document.querySelector(`#marks ${s}`))[k];
      return { canvas, plain: get(".area-badge--plain", "borderTopColor"), small: get(".area-badge--sm", "borderTopColor"), label: get(".area-badge--sm .area-badge__label", "forcedColorAdjust"), ink: get(".area-badge--sm .area-badge__label", "color"), count: get(".area-count", "forcedColorAdjust"), countEdge: get(".area-count", "borderTopColor") }; });
    assert.equal(seen.plain, seen.canvas); assert.notEqual(seen.small, seen.canvas); assert.notEqual(seen.ink, seen.canvas);
    assert.equal(seen.label, "none"); assert.equal(seen.count, "none"); assert.notEqual(seen.countEdge, seen.canvas);
  });
  it("a material's page image is the window's: one glow, held, over the page's ground (S4-08)", async page => {
    const seen = await page.eval(() => { document.documentElement.setAttribute("data-area-material", "glow"); const r = getComputedStyle(document.documentElement), b = getComputedStyle(document.body); return { repeat: r.backgroundRepeat, hold: r.backgroundAttachment, ground: r.backgroundColor, body: b.backgroundColor }; });
    const clear = color => /, 0\)$/.test(color);
    assert.deepEqual([seen.repeat, seen.hold], ["no-repeat, repeat", "fixed"]);
    assert.ok(clear(seen.body) && !clear(seen.ground), JSON.stringify(seen));
  });
});
