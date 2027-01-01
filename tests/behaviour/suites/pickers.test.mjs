// Pickers (interaction audit 2026-12-11; interaction pass 2026-12-15). Fixture: fixtures/pickers.jsx.
// Q5 loading in Combobox, Tag picker and Custom select; Q14 a listbox owns only options; Q1 and Q2 IME guards; Q11 and
// Q13 right-to-left; Q9 Radio group's state; Q18 Number field's Page keys; Q19 OTP field during a composition.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const LOADING_SHORT = 300; // timing.ts LOADING.short: the loading row's wait
const ANNOUNCE_DELAY = 100; // timing.ts ANNOUNCE.delay
const log = page => page.eval(() => window.__log);
const focus = (page, sel) => page.eval(s => document.querySelector(s).focus(), sel);
const polite = page => page.eval(() => document.querySelector('[data-area-announcer="polite"]')?.textContent ?? "");
// A picker's popup: whether it is open, its listbox's busy state, its status rows, and any text inside the listbox that
// no option or group holds (Q14: a listbox owns only options and groups).
const popup = (page, root) => page.eval(r => {
  const host = document.querySelector(r);
  const list = host.querySelector('[role="listbox"]');
  const surface = host.querySelector(".area-menu[popover]");
  const stray = list ? [...list.querySelectorAll("*")].filter(e => e.children.length === 0 && e.textContent.trim() && !e.closest('[role="option"], [role="group"]')).map(e => e.textContent.trim()) : null;
  const loading = surface?.querySelector(".area-menu__loading");
  return {
    open: surface?.matches(":popover-open") ?? false,
    busy: list?.getAttribute("aria-busy") ?? null,
    loading: loading ? { text: loading.textContent.trim(), waiting: loading.hasAttribute("data-waiting"), inList: !!loading.closest('[role="listbox"]') } : null,
    empty: surface?.querySelector(".area-menu__empty")?.textContent.trim() ?? null,
    stray,
  };
}, root);

behaviour("pickers", ({ it }) => {
  /* --- Q5: loading -------------------------------------------------------------------------------------------- */
  const OPEN = {
    "#cb-load": async page => { await focus(page, "#cb-load"); await page.press("ArrowDown"); },
    "#tp-load": async page => { await page.click("#tp-load"); },
    "#cs-load": async page => { await page.click("#cs-load"); },
  };
  const EMPTY = { "#cb-load": "No people", "#tp-load": "No labels" };
  for (const [root, open] of Object.entries(OPEN)) {
    const host = root === "#cb-load" ? ".area-combobox:has(> * > #cb-load, > #cb-load)" : root === "#tp-load" ? ".area-tag-picker:has(#tp-load)" : ".area-custom-select:has(> #cs-load)";
    it(`${root}: while loading the list is busy and shows the loading row after a short wait, beside the listbox (Q5)`, async page => {
      await open(page); await page.settle();
      await page.step("open, before the wait", async () => {
        const state = await popup(page, host);
        must(state.open, "the list is open");
        assert.equal(state.busy, "true");
        assert.deepEqual(state.loading, { text: "Loading", waiting: true, inList: false });
        assert.equal(state.empty, null, "the empty words wait while loading");
      });
      await page.step("after the short wait", async () => {
        await page.clock.tick(LOADING_SHORT); await page.clock.tick(ANNOUNCE_DELAY);
        assert.deepEqual((await popup(page, host)).loading, { text: "Loading", waiting: false, inList: false });
        assert.equal(await polite(page), "Loading");
      });
      if (EMPTY[root]) await page.step("loading ends: the empty words show and are said where the family says them", async () => {
        await page.eval(() => document.querySelector("#done").click()); await page.frames(2);
        const state = await popup(page, host);
        assert.equal(state.busy, null);
        assert.equal(state.loading, null);
        assert.equal(state.empty, EMPTY[root]);
        assert.deepEqual(state.stray, []);
      });
    });
  }

  it("Combobox: the empty words are said once loading ends, not while it runs (Q5)", async page => {
    await OPEN["#cb-load"](page); await page.settle();
    await page.clock.tick(ANNOUNCE_DELAY);
    assert.notEqual(await polite(page), "No people");
    await page.eval(() => document.querySelector("#done").click()); await page.frames(2);
    await page.clock.tick(ANNOUNCE_DELAY);
    assert.equal(await polite(page), "No people");
  });

  it("Custom select: with nothing to choose it says so, beside the listbox, and Escape closes it (SF-32)", async page => {
    await page.click("#cs-none"); await page.settle();
    const state = await popup(page, ".area-custom-select:has(> #cs-none)");
    must(state.open, "the list is open");
    assert.equal(state.empty, "No projects");
    assert.deepEqual(state.stray, []);
    const box = await page.eval(() => { const m = document.querySelector(".area-custom-select:has(> #cs-none) .area-menu[popover]"); const r = m.querySelector(".area-menu__empty").getBoundingClientRect(), o = m.getBoundingClientRect(); return [r.top - o.top, o.bottom - r.bottom]; });
    assert.equal(box[0], box[1], "the words are not even in the popup");
    await page.press("Escape"); await page.settle();
    assert.equal((await popup(page, ".area-custom-select:has(> #cs-none)")).open, false);
  });

  /* --- Q14: a listbox owns only options ------------------------------------------------------------------------ */
  it("Combobox: with nothing matching, the empty words sit beside the listbox, which is still exposed (Q14)", async page => {
    await page.click("#cb"); await page.type("zz"); await page.settle();
    const state = await popup(page, ".area-combobox:has(#cb)");
    must(state.open, "the list is open");
    assert.equal(state.empty, "No paints");
    assert.deepEqual(state.stray, []);
    assert.match(await page.axTree(), /listbox "Paint"/);
  });

  it("Tag picker: the hint sits beside the listbox and describes the field (Q14)", async page => {
    await page.click("#tp"); await page.settle();
    const state = await popup(page, ".area-tag-picker:has(#tp)");
    must(state.open, "the list is open");
    assert.deepEqual(state.stray, []);
    assert.equal(await page.eval(() => document.getElementById(document.querySelector("#tp").getAttribute("aria-describedby"))?.textContent), "Select a tag");
    assert.match(await page.axTree(), /listbox "Tags"/);
  });

  /* --- Q1, Q2: IME guards -------------------------------------------------------------------------------------- */
  it("Custom select: Enter and Escape that belong to an input-method composition leave the filtered list open (Q1, Q2)", async page => {
    await page.click("#cs-filter"); await page.settle();
    must(await page.eval(() => document.activeElement?.closest(".area-custom-select__header") !== null), "focus is in the filter");
    await page.compose("にほん"); await page.settle();
    const expanded = () => page.eval(() => document.querySelector("#cs-filter").getAttribute("aria-expanded"));
    await page.step("Enter while composing (keyCode 229)", async () => {
      await page.press("Enter", { keyCode: 229 }); await page.settle();
      assert.deepEqual(await log(page), []);
      assert.equal(await expanded(), "true");
    });
    await page.step("Escape while composing (keyCode 229)", async () => {
      await page.press("Escape", { keyCode: 229 }); await page.commitComposition("にほん"); await page.settle();
      assert.equal(await expanded(), "true");
    });
    await page.step("Enter after the composition picks the highlighted option", async () => {
      await page.press("Enter"); await page.settle();
      assert.deepEqual(await log(page), ["cs:nihongo"]);
    });
  });

  it("Command palette: an input method's Escape neither clears the query nor steps back (Q2)", async page => {
    await page.click(".area-command-palette input"); await page.press("Enter"); await page.settle();
    const back = () => page.eval(() => !!document.querySelector(".area-command-palette__back"));
    must(await back(), "the Move step is open");
    await page.compose("にほん");
    await page.step("Escape while composing (keyCode 229)", async () => {
      await page.press("Escape", { keyCode: 229 }); await page.commitComposition("にほん"); await page.settle();
      assert.equal(await back(), true, "still in the step");
      assert.equal(await page.eval(() => document.querySelector(".area-command-palette input").value), "にほん");
    });
    await page.step("Escape clears the query, then steps back", async () => {
      await page.press("Escape"); assert.equal(await page.eval(() => document.querySelector(".area-command-palette input").value), "");
      await page.press("Escape"); assert.equal(await back(), false);
    });
  });

  /* --- Q11, Q13: right to left --------------------------------------------------------------------------------- */
  it("Command palette: the step chevron and Back mirror in a right-to-left page (Q11)", async page => {
    const more = await page.eval(() => getComputedStyle(document.querySelector(".area-command-palette__more > svg")).scale);
    assert.equal(more, "-1 1");
    await page.click(".area-command-palette input"); await page.press("Enter"); await page.settle();
    assert.equal(await page.eval(() => getComputedStyle(document.querySelector(".area-command-palette__back > svg")).scale), "-1 1");
  });

  it("Tag picker: in a right-to-left field → reaches the tags from the field's start and ← / → follow the reading order (Q13)", async page => {
    await focus(page, "#tp-rtl");
    await page.step("← at the field's start stays in the field", async () => {
      await page.press("ArrowLeft");
      assert.equal(await page.eval(() => document.activeElement.id), "tp-rtl");
    });
    await page.step("→ from the field's start focuses the last tag", async () => { await page.press("ArrowRight"); assert.match((await page.active()).name, /Remove .*Green/i); });
    await page.step("→ moves to the previous tag", async () => { await page.press("ArrowRight"); assert.match((await page.active()).name, /Remove .*Blue/i); });
    await page.step("← moves back toward the field", async () => { await page.press("ArrowLeft"); assert.match((await page.active()).name, /Remove .*Green/i); });
    await page.step("← past the last tag returns to the field", async () => { await page.press("ArrowLeft"); assert.equal(await page.eval(() => document.activeElement.id), "tp-rtl"); });
  });

  /* --- Q9, Q18, Q19 -------------------------------------------------------------------------------------------- */
  it("Radio group: a radiogroup named by its legend, exposing its error and requirement (Q9)", async page => {
    assert.match(await page.axTree(), /radiogroup "Plan"/);
    const group = await page.eval(() => { const g = document.querySelector("#rg"); return { invalid: g.getAttribute("aria-invalid"), required: g.getAttribute("aria-required"), described: document.getElementById(g.getAttribute("aria-describedby"))?.textContent }; });
    assert.deepEqual(group, { invalid: "true", required: "true", described: "Choose a plan" });
    assert.deepEqual(await page.eval(() => [...document.querySelectorAll("#rg input")].map(i => i.required)), [true, true]);
  });

  it("Number field: PageUp and PageDown step by ten (Q18)", async page => {
    await focus(page, "#nf");
    const value = () => page.eval(() => document.querySelector("#nf").value);
    await page.step("PageUp", async () => { await page.press("PageUp"); assert.equal(await value(), "30"); });
    await page.step("PageDown twice", async () => { await page.press("PageDown"); await page.press("PageDown"); assert.equal(await value(), "10"); });
  });

  it("OTP field: a composition keeps its text until it ends, then the code is cleaned once (Q19)", async page => {
    await focus(page, "#otp");
    await page.step("composing full-width letters", async () => {
      await page.compose("ａｂ");
      assert.equal(await page.eval(() => document.querySelector("#otp").value), "ａｂ");
      assert.deepEqual(await log(page), []);
    });
    await page.step("the composition ends", async () => {
      await page.commitComposition("ａｂ"); await page.frames(2);
      assert.equal(await page.eval(() => document.querySelector("#otp").value), "ab");
      assert.deepEqual(await log(page), ["otp:ab"]);
    });
  });
});
