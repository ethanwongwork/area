// The owner's picks of 2026-12-28 (docs/research/system-review-2026-12-22, section 7) on floating surfaces, marks and rows.
// Fixture: fixtures/surfaces-rows.jsx. Held: a Command palette's search is empty after every close unless the page holds it
// (C5B-19); Escape in an inline one clears it, then is the page's (C5B-26); a non-modal Drawer's trigger closes it again
// (C5B-28); a Drawer's header takes a rule once its body scrolls (C5B-22); a Toast's tone has an icon (P3-05); a small Badge's
// avatar has no letter and the badge keeps its name (RV-09); a mark's capitals are centered (P3-19); code never makes a
// table's row taller (P3-16); a justified value is on its term's first line (C5B-13); a list's plates stand 2 in from a small
// Panel's edge at every density (P3-15).
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const field = page => page.eval(() => { const el = document.querySelector("dialog[open] .area-command-palette__input"); return el && { value: el.value, step: !!document.querySelector("dialog[open] .area-command-palette__step") }; });
const show = async (page, which, on = true) => { await page.eval((w, on) => window[w](on), which, on); await page.settle(); };
const log = page => page.eval(() => window.__log.splice(0));

behaviour("surfaces-rows", ({ it }) => {
  for (const [name, close] of [
    ["the backdrop", page => page.click({ x: 5, y: 5 })],
    ["the hotkey", page => page.press("y", { modifiers: ["Control"] })],
    ["the page", page => show(page, "__palette", false)],
    ["a chosen row", page => page.press("Enter")],
  ]) it(`Command palette: closed by ${name}, it opens with an empty search (C5B-19)`, async page => {
    await show(page, "__palette");
    await page.type("se");
    assert.equal((await field(page)).value, "se");
    await log(page);
    await close(page); await page.settle();
    assert.equal(await field(page), null, "it closed");
    assert.deepEqual((await log(page)).filter(entry => entry.startsWith("own:")), ["own:"], "the page hears the cleared search once");
    await show(page, "__palette");
    assert.equal((await field(page)).value, "");
    assert.equal(await page.eval(() => document.querySelectorAll("dialog[open] [role=option]").length), 3, "every row is back");
  });
  it("Command palette: a search the page holds stays through a close (C5B-19)", async page => {
    await show(page, "__held");
    await page.type("se");
    await page.click({ x: 5, y: 5 }); await page.settle();
    assert.equal(await field(page), null);
    await show(page, "__held");
    assert.equal((await field(page)).value, "se");
  });

  it("Command palette, inline: Escape clears the search, then is the page's (C5B-26)", async page => {
    await page.click("#inline .area-command-palette__input");
    await page.type("se");
    await log(page);
    await page.press("Escape");
    const value = () => page.eval(() => document.querySelector("#inline .area-command-palette__input").value);
    assert.equal(await value(), "");
    assert.deepEqual(await log(page), [], "the page never saw that Escape");
    assert.equal(await page.eval(() => document.activeElement.matches("#inline input")), true, "focus stays in the field");
    await page.press("Escape");
    assert.deepEqual(await log(page), ["page escape"]);
  });

  it("Drawer, not modal: its trigger opens it, says so, and closes it (C5B-28)", async page => {
    const expanded = () => page.eval(() => document.querySelector("#side-trigger").getAttribute("aria-expanded"));
    const shown = () => page.eval(() => !!document.querySelector(".area-drawer__modal:popover-open"));
    assert.equal(await expanded(), "false");
    await page.click("#side-trigger"); await page.settle();
    assert.deepEqual([await expanded(), await shown()], ["true", true]);
    await page.click("#side-trigger"); await page.settle();
    assert.deepEqual([await expanded(), await shown()], ["false", false]);
    assert.equal(await page.eval(() => document.activeElement.id), "side-trigger", "focus stays on the trigger");
    await page.press("Enter"); await page.settle();
    assert.deepEqual([await expanded(), await shown()], ["true", true], "and by the keyboard");
    assert.deepEqual(await log(page), ["side:true", "side:false", "side:true"]);
    assert.equal(await page.eval(() => document.querySelector("#modal-trigger").hasAttribute("aria-expanded")), false, "a modal drawer's trigger is out of reach while it is open");
  });

  for (const which of ["side", "modal"]) it(`Drawer (${which}): a rule under its header while its body is scrolled (C5B-22)`, async page => {
    await page.click(`#${which}-trigger`); await page.settle();
    const rule = () => page.eval(sel => {
      const surface = document.querySelector(sel), header = surface.querySelector(".area-drawer__header"), s = getComputedStyle(header, "::after");
      return { opacity: s.opacity, width: Math.round(parseFloat(s.width)), surface: Math.round(surface.getBoundingClientRect().width), scrolled: surface.hasAttribute("data-scrolled") };
    }, `#${which}.area-drawer`);
    const scroll = async top => { await page.eval((sel, top) => { document.querySelector(sel).scrollTop = top; }, `#${which} .area-drawer__body .area-scroll-area__viewport`, top); await page.frames(); await page.settle(); };
    assert.equal((await rule()).opacity, "0");
    await scroll(200);
    const on = await rule();
    assert.equal(on.opacity, "1"); assert.equal(on.scrolled, true);
    assert.ok(Math.abs(on.width - on.surface) <= 1, `edge to edge: ${JSON.stringify(on)}`);
    await scroll(0);
    assert.equal((await rule()).opacity, "0");
  });

  it("Toast: every tone but neutral shows its icon; `icon` replaces it and null removes it (P3-05), caution its own (RV2-16)", async page => {
    const glyph = await page.eval(() => Object.fromEntries([...document.querySelectorAll("[data-tone]")].map(el => [el.dataset.tone, el.querySelector(".area-toast__icon svg")?.dataset.areaGlyph ?? null])));
    assert.deepEqual(glyph, { neutral: null, info: "info", success: "check", warning: "warning", caution: "octagon-alert", danger: "error", discovery: "sparkle" });
    const colors = await page.eval(() => [...document.querySelectorAll("[data-tone] .area-toast__icon")].map(el => getComputedStyle(el).color));
    assert.equal(new Set(colors).size, colors.length, "each in its own tone's color");
    assert.equal(await page.eval(() => document.querySelector("#no-icon .area-toast__icon")), null);
    assert.equal(await page.eval(() => document.querySelector("#own-icon .area-toast__icon").innerHTML), "<i></i>");
  }, { fresh: false });

  it("Badge: a small avatar has no letter, and every size keeps its name (RV-09)", async page => {
    const letters = await page.eval(() => ["sm", "md", "lg"].map(size => document.querySelector(`#badge-${size} .area-avatar`).innerText.trim()));
    assert.deepEqual(letters, ["", "D", "D"]);
    const tree = await page.axTree();
    assert.equal(tree.match(/link "David Tee"/g)?.length, 3, tree);
  }, { fresh: false });

  for (const type of [12, 13, 14, 15, 16]) for (const density of [28, 32, 36]) it(`Marks and rows at type ${type}, density ${density} (P3-15, P3-16, P3-19, C5B-13)`, async page => {
    await page.eval(() => document.fonts.ready.then(() => true));
    const m = await page.eval(() => {
      const ctx = document.createElement("canvas").getContext("2d");
      const cap = el => { // the middle of the capitals of the first line of the element's own text
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode()) && (!n.data.trim() || n.parentElement.closest(".area-sr-only")));
        const range = document.createRange(); range.selectNodeContents(n); const s = getComputedStyle(n.parentElement);
        const font = size => { ctx.font = `${s.fontWeight} ${size}px ${s.fontFamily}`; return ctx.measureText("H"); }, size = parseFloat(s.fontSize);
        // An H's ink is rounded out to a whole pixel on Linux (9 for 8.5 at 12), so it is read large, at every size from
        // 200 to the 256 past which the browser scales a small one up, and the least of them is the one rounding added least to.
        // A keycap is in the system's face, whose letters a hinting platform draws on whole pixels: there the font says how tall, at its size.
        let tall = Math.min(...Array.from({ length: 57 }, (_, i) => font(200 + i).actualBoundingBoxAscent / (200 + i))) * size;
        if (!/^"?Geist/.test(s.fontFamily)) { const probe = Object.assign(document.createElement("span"), { style: "position:absolute;block-size:1cap" }); n.parentElement.append(probe); tall = probe.getBoundingClientRect().height; probe.remove(); }
        return range.getClientRects()[0].y + font(size).fontBoundingBoxAscent - tall / 2;
      };
      const box = el => el.getBoundingClientRect();
      const panel = document.querySelector("#panel"), row = panel.querySelector(".area-nav__item");
      return {
        marks: [...document.querySelectorAll("[data-mark]")].map(el => [el.className, cap(el) - box(el).y - box(el).height / 2]),
        rows: [...document.querySelectorAll("[data-code]")].map(el => [...el.tBodies[0].rows].slice(0, 3).map(r => box(r).height)),
        facts: [...document.querySelectorAll("#facts .area-description-list__item")].slice(0, 3).map(el => cap(el.querySelector("dd")) - cap(el.querySelector("dt"))),
        toggle: (el => { const s = box(el.querySelector(".area-switch")); return s.y + s.height / 2 - cap(el.querySelector("dt")); })(document.querySelector("#facts .area-description-list__item:last-child")),
        room: [box(row).x - box(panel).x, box(panel).right - box(row).right],
      };
    });
    assert.deepEqual(m.marks.filter(([, off]) => !(Math.abs(off) <= 0.05)), [], "marks off center");
    for (const heights of m.rows) assert.equal(new Set(heights).size, 1, `rows ${heights}`);
    for (const off of m.facts) assert.ok(Math.abs(off) <= 0.75, `a value ${off} from its term's first line`); // a mark's smaller words share the baseline, not the middle
    assert.ok(Math.abs(m.toggle) <= 0.1, `a Switch ${m.toggle} from its term's capitals`);
    for (const room of m.room) assert.ok(room >= 2, `plates ${room} from the edge`);
  }, { query: `?type=${type}&density=${density}`, fresh: false });
});
