// useFormReset listens once (system review PR-15): a control adds its `reset` listener when it joins a form and takes it
// away when it leaves, never as it re-renders. Fixture: fixtures/form-reset.jsx. suites/form-reset.test.mjs runs it on
// React 19, suites/react18-form-reset.test.mjs on 18.3.
import assert from "node:assert/strict";
import { must } from "./suite.mjs";

const calls = page => page.eval(() => structuredClone(window.__calls));
const held = async page => { const { a, b } = await calls(page); return { a: a.added - a.removed, b: b.added - b.removed }; };
const app = async (page, next) => { await page.eval(n => window.__app(n), next); await page.settle(); };
const data = (page, id = "a") => page.eval(id => JSON.stringify([...new FormData(document.getElementById(id))]), id);
const reset = async (page, id = "a", cancel = false) => { await page.eval((id, c) => { window.__cancel = c; document.getElementById(id).reset(); }, id, cancel); await page.settle(); };
const pick = async (page, day) => { await page.click("#date"); await page.settle(); await page.eval(d => [...document.querySelectorAll(".area-calendar button")].find(b => b.textContent.trim() === d).click(), day); await page.settle(); await page.press("Escape"); await page.settle(); };

export function formReset(it, queries) {
  for (const query of queries) {
    const name = query || "plain";
    it(`${name}: one listener a control, however often the page renders`, async page => {
      const first = await calls(page), now = await held(page);
      must(now.a >= 13, `the form hears ${now.a} listeners`); assert.equal(now.b, 0);
      for (let turn = 1; turn <= 5; turn++) await app(page, { turn });
      must(await page.eval(() => document.getElementById("a").dataset.turn) === "5", "the page rendered again");
      assert.deepEqual(await calls(page), first, "re-rendering added or removed a listener");
    }, { query });

    it(`${name}: after re-renders a reset still puts the first values back; a canceled one keeps them`, async page => {
      const before = await data(page);
      await page.click("#a .area-switch"); await page.click(".area-search-field input"); await page.type("words");
      await app(page, { turn: 1 });
      const changed = await data(page); must(changed !== before, "the form changed");
      await reset(page, "a", true); assert.match(await data(page), /words/);
      await reset(page); assert.equal(await data(page), before);
      // The callback is the latest render's: a default given since is the one it goes back to.
      await app(page, { first: "later" }); await reset(page);
      assert.match(await data(page), /"search","later"/);
    }, { query });

    it(`${name}: a control handed another form leaves the first and resets with the second`, async page => {
      const then = await held(page), before = await calls(page);
      await app(page, { form: "b" });
      const after = await calls(page);
      assert.deepEqual(await held(page), { a: then.a - (after.b.added), b: after.b.added });
      assert.equal(after.a.added, before.a.added); assert.equal(after.b.removed, 0);
      await pick(page, "20"); assert.match(await data(page, "b"), /2026-11-20/);
      await reset(page, "a"); assert.match(await data(page, "b"), /2026-11-20/);
      await reset(page, "b"); assert.match(await data(page, "b"), /2026-11-11/);
      await app(page, { form: "a" }); assert.deepEqual(await held(page), then);
    }, { query });

    it(`${name}: controls that leave take their listeners, and hear nothing after`, async page => {
      await app(page, { shown: false }); assert.deepEqual(await held(page), { a: 0, b: 0 });
      await reset(page);
      await app(page, { shown: true }); assert.ok((await held(page)).a >= 13);
    }, { query });
  }
}
