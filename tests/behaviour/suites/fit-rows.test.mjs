// Rows, floating surfaces and status in a place too narrow or too short for them, and what the keys do there (system
// review phase 5, C5B). Fixture: fixtures/fit-rows.jsx, its still cells at the default, type 16 / Comfortable / pill /
// stroke 2, type 12 / Compact / no strokes, and right to left; its live parts one at a time (`?live=`).
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

// What reaches past each cell, in pixels: every element and run of text as drawn, less what a clipping parent hides; and
// what a part that clips without an ellipsis or a fade cuts off.
const SPILL = prefix => [...document.querySelectorAll(`[data-fit^="${prefix}"]`)].flatMap(cell => {
  const room = cell.getBoundingClientRect(), out = [], id = `${cell.closest("[data-set]").dataset.set} ${cell.dataset.fit}`;
  const seen = (box, el) => { let { left, right } = box; for (let a = el; a && a !== cell; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") { const r = a.getBoundingClientRect(); left = Math.max(left, r.left); right = Math.min(right, r.right); } return [left, right]; };
  // A Step's row starts 4 before its words, room for its ring (step.css); nothing is painted there.
  for (const el of cell.querySelectorAll("*")) {
    if (el.closest("svg, [popover], .area-sr-only") || !el.getClientRects().length) continue;
    const s = getComputedStyle(el);
    if (s.opacity === "0" || s.visibility === "hidden") continue;
    if (/hidden|clip|auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1 && s.textOverflow !== "ellipsis" && s.animationName !== "area-cut-name" && !el.matches("input, .area-tabs__reserve")) out.push(`${id}: ${el.className} cuts ${el.scrollWidth - el.clientWidth}`);
    const boxes = [[el.getBoundingClientRect(), el.parentElement]];
    for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) {
      // Where spaces are kept, the one a line breaks at hangs past its end with nothing to see: there each word is read.
      const runs = s.whiteSpace === "pre-wrap" ? [...n.data.matchAll(/\S+/g)].map(w => [w.index, w.index + w[0].length]) : [[0, n.length]];
      for (const [from, to] of runs) { const r = document.createRange(); r.setStart(n, from); r.setEnd(n, to); boxes.push([r.getBoundingClientRect(), el]); }
    }
    for (const [box, from] of boxes) { const [l, r] = seen(box, from), past = Math.max(room.left - l, r - room.right); if (r > l && past > 1 && !(from === el.parentElement && el.matches(".area-step__row") && past <= 4)) out.push(`${id}: ${el.className || el.tagName} +${past.toFixed(1)}`); }
  }
  return out;
});
const none = async (page, prefix) => { must(await page.eval(p => document.querySelectorAll(`[data-fit^="${p}"]`).length >= 4, prefix), `${prefix} is drawn at all four settings`); assert.deepEqual(await page.eval(SPILL, prefix), []); };
const size = async (page, width, height) => { await page.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }); await page.frames(); };
const box = (page, selector) => page.eval(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), t = document.querySelector("#t")?.getBoundingClientRect(); return { shown: e.matches(":popover-open"), side: e.dataset.side, left: r.left, top: r.top, right: innerWidth - r.right, bottom: innerHeight - r.bottom, covers: !!t && r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top }; }, selector);
const inside = (b, name) => { assert.ok(b.shown, `${name} is open`); for (const k of ["left", "top", "right", "bottom"]) assert.ok(b[k] >= 7.5, `${name}: ${k} ${b[k]}`); };

behaviour("fit-rows", ({ it }) => {
  const live = (name, query, fn) => it(name, async page => { try { await fn(page); } finally { await size(page, 1200, 800); } }, { query: `?live=${query}` });
  const still = (name, prefixes, more) => it(name, async page => { await page.settle(); /* a part still opening clips what it holds */ for (const p of prefixes) await none(page, p); await more?.(page); }, { fresh: false });

  // --- P1 ---
  const ROWS = s => { const menu = document.querySelector(s), row = parseFloat(getComputedStyle(menu).getPropertyValue("--area-ui-row")) || 30; return { rows: [...new Set([...menu.querySelectorAll(":scope .area-menu__item:not(:has(.area-menu__description))")].filter(r => r.closest("[role=menu]") === menu).map(r => r.offsetHeight))], row, scrolls: menu.scrollHeight > menu.clientHeight + 1, height: menu.offsetHeight }; };
  live("a long Context menu and its submenu scroll with whole rows (C5B-01)", "context&n=40", async page => {
    await page.click("#t", { button: "right" });
    await page.waitFor(() => document.querySelector(".area-context-menu__menu").matches(":popover-open"));
    const menu = await page.eval(ROWS, ".area-context-menu__menu");
    assert.equal(menu.rows.length, 1); assert.ok(menu.rows[0] >= 28, `rows ${menu.rows}`); assert.ok(menu.scrolls);
    await page.press("ArrowDown"); await page.press("ArrowRight");
    await page.waitFor(() => document.querySelector("#sub").matches(":popover-open"));
    const sub = await page.eval(ROWS, "#sub");
    assert.equal(sub.rows.length, 1); assert.ok(sub.rows[0] >= 28, `submenu rows ${sub.rows}`); assert.ok(sub.scrolls);
    inside(await box(page, "#sub"), "submenu");
  });

  for (const [w, h] of [[375, 700], [320, 700], [700, 500], [375, 400]]) for (const [kind, text] of [["popover", "one"], ["popover", "long"], ["hover", "long"]]) for (const side of ["left", "right"])
    live(`a ${kind} with ${text} words asked for on the ${side} stays in a ${w} × ${h} window, clear of its trigger (C5B-02)`, `${kind}&side=${side}&text=${text}`, async page => {
      await size(page, w, h);
      if (kind === "hover") { await page.hover("#t"); await page.clock.tick(1000); } else await page.click("#t");
      await page.waitFor(() => document.querySelector("#x").matches(":popover-open")); await page.settle();
      const at = await box(page, "#x");
      inside(at, kind); assert.equal(at.covers, false, "it leaves its trigger in view");
    });
  live("right to left, a popover fallen below its trigger lines up with its start, the right (C5B-02)", "popover&side=right&align=start&text=one", async page => {
    await page.eval(() => { document.documentElement.dir = "rtl"; }); await size(page, 375, 700);
    await page.click("#t"); await page.waitFor(() => document.querySelector("#x").matches(":popover-open")); await page.settle();
    const at = await box(page, "#x"); inside(at, "popover");
    assert.ok(["bottom", "top"].includes(at.side), at.side);
    assert.ok(await page.eval(() => Math.abs(document.querySelector("#x").getBoundingClientRect().right - document.querySelector("#t").getBoundingClientRect().right) < 1 || document.querySelector("#x").getBoundingClientRect().left < 9), "its right edge on the trigger's, or as near as the window lets it");
  });
  for (const [w, text] of [[375, "one"], [320, "one"], [700, "long"]]) live(`a submenu stays in a ${w} wide window with ${text} words (C5B-02)`, `menu&n=3&text=${text}`, async page => {
    await size(page, w, 700);
    await page.click("#t"); await page.press("ArrowDown"); await page.press("ArrowDown"); await page.press("ArrowDown"); await page.press("ArrowRight");
    await page.waitFor(() => document.querySelector("#sub").matches(":popover-open")); await page.settle();
    inside(await box(page, "#sub"), "submenu");
    assert.equal(await page.eval(() => { const s = document.querySelector("#sub").getBoundingClientRect(), r = document.querySelector("[aria-controls=sub]").getBoundingClientRect(); return s.left < r.right && s.right > r.left && s.top < r.bottom - 1 && s.bottom > r.top + 1; }), false, "it leaves its own row in view");
  });
  live("the pointer reaches a submenu that opened below its row (C5B-02)", "menu&n=3", async page => {
    await size(page, 320, 700);
    await page.click("#t"); const row = await page.hover("[aria-controls=sub]"); await page.clock.tick(1000);
    await page.waitFor(() => document.querySelector("#sub").matches(":popover-open")); await page.settle();
    const sub = await page.rect("#sub");
    await page.path([[row.cx, sub.y + 40]], { steps: 12 }); await page.clock.tick(1000);
    assert.ok(await page.eval(() => document.querySelector("#sub").matches(":popover-open")), "still open under the pointer");
  });

  for (const mode of ["navigation", "checkbox"]) live(`a disabled ${mode} row takes neither focus nor Enter and Space, and the arrows pass it (C5B-03)`, `tree&side=${mode}`, async page => {
    const active = () => page.eval(() => document.activeElement.dataset.treeId ?? document.activeElement.localName);
    await page.click('[data-tree-id="g"]'); await page.press("Enter"); await page.press(" ");
    assert.deepEqual(await page.eval(() => window.__log), []); assert.notEqual(await active(), "g");
    await page.click('[data-tree-id="a"]'); await page.eval(() => { window.__log.length = 0; });
    await page.click('[data-tree-id="g"]'); assert.equal(await active(), "a", "a press on it leaves focus where it was");
    await page.press("ArrowDown"); assert.equal(await active(), "c");
    await page.press("ArrowLeft"); assert.equal(await active(), "c", "its only parent is disabled");
    await page.press("ArrowDown"); assert.equal(await active(), "z");
    assert.deepEqual(await page.eval(() => window.__log), []);
  });

  still("a justified Description list breaks no word its row can hold (C5B-04)", ["list"], async page => {
    const [read, bad] = await page.eval(() => { let read = 0; const bad = [];
      for (const row of document.querySelectorAll('[data-fit^="list justified"] .area-description-list__item')) { const s = getComputedStyle(row), room = row.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        for (const at of row.querySelectorAll(".area-description-list__label, .area-description-list__value")) for (const n of at.childNodes) if (n.nodeType === 3) for (const word of n.data.matchAll(/\S+/g)) {
          const r = document.createRange(); r.setStart(n, word.index); r.setEnd(n, word.index + word[0].length); read++;
          const lines = [...r.getClientRects()], wide = lines.reduce((sum, l) => sum + l.width, 0) + 24; // the term's icon and its gap
          if (new Set(lines.map(l => Math.round(l.top))).size > 1 && wide < room) bad.push(`${row.closest("[data-fit]").dataset.fit}: ${word[0]}`);
        } }
      return [read, bad]; });
    must(read > 40, "words were read"); assert.deepEqual(bad, []);
  });

  still("a Tree view row's name gives way before its trailing text (C5B-05)", ["tree"], async page => {
    const bad = await page.eval(() => [...document.querySelectorAll('[data-fit^="tree"]')].filter(c => { const t = c.querySelector('[data-tree-id="a"] .area-tree-view__trailing'); return t.scrollWidth > t.clientWidth; }).map(c => c.dataset.fit));
    assert.deepEqual(bad, [], "12 is whole beside a long name");
  });

  const PARTS = () => { const x = document.querySelector("#x"), r = x.getBoundingClientRect(), b = x.querySelector(".area-popover__body"), f = x.querySelector(".area-popover__footer").getBoundingClientRect(); return { capped: x.dataset.capped, body: b.clientHeight, whole: b.scrollHeight <= b.clientHeight + 1, footerIn: f.bottom <= r.bottom, scrolls: x.scrollHeight > x.clientHeight + 1, line: parseFloat(getComputedStyle(b).lineHeight) }; };
  for (const [name, query, w, h] of [["a five-line header", "popover&side=top&arrow&text=long&n=1", 700, 500], ["two-line copy", "popover&text=long&n=1", 700, 360], ["little room at all", "popover&text=long&n=6", 375, 400]])
    live(`a Popover with ${name} and no room for its body scrolls whole, the footer in its frame (C5B-06)`, query, async page => {
      await size(page, w, h);
      await page.click("#t"); await page.waitFor(() => document.querySelector("#x").matches(":popover-open")); await page.settle();
      const at = await page.eval(PARTS); inside(await box(page, "#x"), "popover");
      if (at.capped === "surface") { assert.ok(at.scrolls); assert.ok(at.whole, "the body is whole, reached by scrolling"); }
      else { assert.ok(at.whole || at.body >= 3 * at.line - 1, `body ${at.body}`); assert.ok(at.footerIn); }
      await page.eval(() => { document.querySelector("#x").scrollTop = 1e4; });
      assert.ok((await page.eval(PARTS)).footerIn, "the footer is reached inside the frame");
    });
  live("with room for three lines only the body scrolls, and room given back shows it whole (C5B-06)", "popover&text=one&n=40", async page => {
    await size(page, 700, 600);
    await page.click("#t"); await page.waitFor(() => document.querySelector("#x").matches(":popover-open")); await page.settle();
    const at = await page.eval(PARTS); assert.equal(at.capped, "body"); assert.ok(at.footerIn && !at.scrolls);
    await size(page, 700, 2400); await page.frames(4);
    const roomy = await page.eval(PARTS); assert.equal(roomy.capped, undefined); assert.ok(roomy.whole);
  });

  const SEEN = id => { const list = document.querySelector(`#${id} [role=tablist]`).getBoundingClientRect(), tab = document.querySelector(`#${id} [aria-selected=true]`).getBoundingClientRect(); return { by: Math.max(list.left - tab.left, tab.right - list.right), page: scrollX + scrollY }; };
  for (const look of ["marker", "plate"]) for (const dir of ["ltr", "rtl"]) live(`the selected tab is in view at first and when the page changes it: ${look}, ${dir} (C5B-07)`, `tabs&side=${look}`, async page => {
    if (dir === "ltr") assert.ok((await page.eval(SEEN, "strip")).by <= 0.5, "at first");
    await page.eval(d => { document.documentElement.dir = d; }, dir);
    await page.click("#set"); await page.frames();
    const at = await page.eval(SEEN, "strip"); assert.ok(at.by <= 0.5, `after a change: ${at.by}`); assert.equal(at.page, 0, "the page stays put");
  });

  for (const router of ["", "router"]) live(`Pagination's links keep focus at the last page${router && " through a router"} (C5B-08, C5B-20)`, `pagination&side=${router}`, async page => {
    const focus = () => page.eval(() => { const a = document.activeElement; return [a.textContent, a.getAttribute("role"), a.getAttribute("aria-disabled"), a.hasAttribute("href")]; });
    await page.eval(() => document.querySelector("[rel=next]").focus());
    await page.press("Enter"); await page.press("Enter"); await page.frames();
    assert.deepEqual(await page.eval(() => window.__log), ["page 2", "page 3"]);
    assert.deepEqual(await focus(), ["Next", "link", "true", false]);
    await page.press("Tab"); assert.equal(await page.eval(() => document.activeElement.id), "after");
    await page.press("Tab", { modifiers: ["Shift"] });
    assert.equal(await page.eval(() => document.activeElement.textContent), "3", "an ended link is not a Tab stop again");
    const r = await page.rect("[rel=prev]"); await page.move(r.cx, r.cy);
    for (const type of ["mousePressed", "mouseReleased"]) await page.send("Input.dispatchMouseEvent", { type, x: r.cx, y: r.cy, button: "left", clickCount: 1, modifiers: 1 });
    assert.equal((await page.eval(() => window.__log)).length, 2, "a modified click leaves this page");
  });

  // --- P2, P3 ---
  still("words that cannot fit stay in their part (C5B-09 to C5B-11, C5B-21)", ["menu", "tabs", "stepper", "inline", "property", "meter", "reasoning", "dialog", "drawer", "palette"], async page => {
    const over = await page.eval(() => [...document.querySelectorAll('[data-fit^="meter"]')].filter(c => { const r = e => { const g = document.createRange(); g.selectNodeContents(c.querySelector(e)); return g.getBoundingClientRect(); }; const a = r(".area-meter__label"), b = c.querySelector(".area-meter__value")?.textContent ? r(".area-meter__value") : null; return b && a.left < b.right - 1 && a.right > b.left + 1; }).map(c => c.dataset.fit));
    assert.deepEqual(over, [], "a Meter's value never lies on its label");
  });
  live("a Tooltip's unbroken word breaks in its plate (C5B-12)", "tooltip&side=right&text=word", async page => {
    await page.hover("#t"); await page.clock.tick(1000); await page.settle();
    assert.equal(await page.eval(() => { const x = document.querySelector("#x"), g = document.createRange(); g.selectNodeContents(x); return g.getBoundingClientRect().right <= x.getBoundingClientRect().right; }), true);
  });
  it("a term's icon is its first line's, however long the term (C5B-13); no rule under the last row shown (C5B-14)", async page => {
    const off = await page.eval(() => [...document.querySelectorAll('[data-fit^="list"] .area-description-list__icon')].flatMap(i => { const g = document.createRange(), l = i.nextElementSibling; if (!l.textContent) return []; g.selectNodeContents(l); const a = i.firstElementChild.getBoundingClientRect(), b = g.getClientRects()[0], d = (a.top + a.bottom - b.top - b.bottom) / 2; return Math.abs(d) > 1 ? [d] : []; }));
    assert.deepEqual(off, []);
    assert.deepEqual(await page.eval(() => [...document.querySelectorAll('[data-set="default"] [data-fit="folded"] .area-description-list__item:not([hidden])')].map(i => getComputedStyle(i, "::after").content)), ['""', "none"]);
  }, { fresh: false });
  it("a Titlebar's bare text starts where wrapped text does (C5B-15)", async page => {
    const at = await page.eval(() => [...document.querySelectorAll('[data-fit^="titlebar"]')].map(c => [c.closest("[data-set]").dataset.set + c.dataset.fit.slice(0, 11), getComputedStyle(c.querySelector(".area-titlebar")).paddingInlineStart]));
    for (let i = 0; i < at.length; i += 2) assert.deepEqual(at[i], at[i + 1]);
  }, { fresh: false });
  live("the ring on a colored ground is the ground's ink (C5B-17)", "oncolor", async page => {
    for (const s of ["a.area-badge", ".area-badge__dismiss"]) { await page.press("Tab"); assert.deepEqual(await page.eval(s => { const e = document.querySelector(s); return [e.matches(":focus-visible"), getComputedStyle(e).outlineColor]; }, s), [true, "rgb(255, 255, 255)"]); }
  });
  const media = async (page, features) => { await page.send("Emulation.setEmulatedMedia", { features }); await page.frames(); };
  live("a floating Titlebar keeps an edge in forced colors (C5B-16)", "floating", async page => {
    try { await media(page, [{ name: "forced-colors", value: "active" }]); assert.deepEqual(await page.eval(() => { const s = getComputedStyle(document.querySelector(".area-titlebar")); return [s.outlineStyle, s.outlineWidth]; }), ["solid", "1px"]); }
    finally { await media(page, []); }
  });
  for (const theme of ["light", "dark"]) live(`a held Badge link on a colored ground keeps the ground's ink at 4.5:1 (P3-12, RV2-02, ${theme})`, "pressed", async page => {
    await page.eval(theme => { document.documentElement.dataset.areaTheme = theme; }, theme); await page.settle();
    for (let i = 0; i < await page.eval(() => document.querySelectorAll("a.area-badge").length); i++) {
      const at = await page.eval(i => { const b = document.querySelectorAll("a.area-badge")[i].getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, i);
      await page.move(...at); await page.down(); await page.settle();
      const seen = await page.eval(i => {
        const el = document.querySelectorAll("a.area-badge")[i], g = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const over = (...paints) => { g.clearRect(0, 0, 1, 1); for (const paint of paints) { g.fillStyle = paint; g.fillRect(0, 0, 1, 1); } return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
        const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const ground = getComputedStyle(el.parentElement), held = getComputedStyle(el), plate = over(ground.backgroundColor, held.backgroundColor), [x, y] = [lum(over(held.color)), lum(plate)].sort((a, b) => b - a);
        return { name: `${el.className} on ${ground.backgroundColor}`, active: el.matches(":active"), ink: String(over(held.color)) === String(over(ground.color)), plate: String(plate) !== String(over(ground.backgroundColor)), ratio: (x + 0.05) / (y + 0.05) };
      }, i);
      await page.up();
      assert.deepEqual([seen.active, seen.ink, seen.plate], [true, true, true], seen.name);
      assert.ok(seen.ratio >= 4.5, `${seen.name}: ${seen.ratio.toFixed(2)}:1`);
    }
  });
  live("a Badge's line on a colored ground firms up under increased contrast (C5B-31)", "oncolor", async page => {
    const alpha = () => page.eval(() => Number(getComputedStyle(document.querySelector("span.area-badge")).borderTopColor.match(/\/ ([\d.]+)/)?.[1]));
    try { assert.equal(await alpha(), 0.2); await media(page, [{ name: "prefers-contrast", value: "more" }]); await page.settle(); assert.equal(await alpha(), 0.8); }
    finally { await media(page, []); }
  });
  live("a Step's ring stands clear of its first letter (C5B-18)", "reasoning", async page => {
    await page.press("Tab");
    assert.ok(await page.eval(() => { const row = document.querySelector(".area-step__row"), s = getComputedStyle(row), g = document.createRange(); g.selectNodeContents(row.querySelector(".area-step__verb")); return row.matches(":focus-visible") && g.getBoundingClientRect().left - row.getBoundingClientRect().left >= parseFloat(s.outlineWidth) - (parseFloat(s.outlineOffset) + parseFloat(s.outlineWidth)) + 1; }));
  });
  live("Tab from a submenu's row closes every level (C5B-21b); Right lands on its first row, inactive or not (C5B-25)", "menu&n=2", async page => {
    await page.click("#t"); for (const k of ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowRight"]) await page.press(k);
    await page.waitFor(() => document.querySelector("#sub").matches(":popover-open"));
    assert.ok(await page.eval(() => document.activeElement.hasAttribute("data-inactive")), "the first row");
    await page.press("Tab"); await page.frames();
    assert.equal(await page.eval(() => document.querySelectorAll(":popover-open").length), 0);
    assert.equal(await page.eval(() => document.activeElement.id), "after");
  });
  live("with manual activation Tab goes from the focused tab to the panel (C5B-23)", "tabs", async page => {
    await page.click("#manual [role=tab]"); await page.press("ArrowRight");
    assert.equal(await page.eval(() => document.activeElement.textContent.slice(0, 5)), "Tab 2");
    await page.press("Tab"); assert.equal(await page.eval(() => document.activeElement.getAttribute("role")), "tabpanel");
    await page.press("Tab", { modifiers: ["Shift"] }); assert.equal(await page.eval(() => document.activeElement.getAttribute("aria-selected")), "true", "back on the selected tab");
  });
  live("Escape on the palette's Back button puts focus in the field (C5B-27)", "palette", async page => {
    await page.press("Enter"); await page.press("Tab", { modifiers: ["Shift"] });
    must(await page.eval(() => document.activeElement.matches(".area-command-palette__back")), "Back has focus");
    await page.press("Escape"); await page.frames();
    assert.equal(await page.eval(() => document.activeElement.getAttribute("role")), "combobox");
  });
  live("a non-modal Drawer's trigger says it is open, and pressed again closes it (C5B-28)", "drawer&side=none", async page => {
    assert.equal(await page.eval(() => document.querySelector("#t").getAttribute("aria-expanded")), "false");
    await page.click("#t"); await page.settle();
    assert.equal(await page.eval(() => document.querySelector("#t").getAttribute("aria-expanded")), "true");
    await page.click("#t"); await page.settle();
    assert.equal(await page.eval(() => document.querySelector("#t").getAttribute("aria-expanded")), "false");
    assert.deepEqual(await page.eval(() => window.__log), ["drawer true", "drawer false"]);
  });
});
