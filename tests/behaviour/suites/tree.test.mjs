// Tree view keyboard (Interaction pass, 2026-12-15; audit Q6, docs/research/quality-2026-12-11/interaction.md). Fixture:
// fixtures/tree.jsx. The tree is one Tab stop; a row's actions leave the Tab order and are reached by → from a leaf or
// an open branch (← in RTL), moved along with → and ←, and left by ← from the first or Escape. A checkbox tree is
// multiselectable (WAI-ARIA tree view): Space checks, Shift with ↓ / ↑ moves and checks, Ctrl+A checks every row, and a
// space inside a typeahead run is typed, not a check.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const focusedId = page => page.eval(() => document.activeElement?.id || document.activeElement?.dataset?.treeId || document.activeElement?.localName);
const checked = page => page.eval(() => [...document.querySelectorAll('#tree [aria-checked="true"]')].map(row => row.dataset.treeId).sort());
async function enterTree(page) {
  await page.click("#before");
  await page.press("Tab");
  must(await page.eval(() => document.activeElement?.getAttribute("role") === "treeitem"), "Tab reached the tree");
}

behaviour("tree", ({ it }) => {
  it("the tree is one Tab stop: its rows' actions are not Tab stops", async page => {
    await enterTree(page);
    await page.step("Tab leaves the tree", async () => { await page.press("Tab"); assert.equal(await focusedId(page), "after"); });
    await page.step("the actions are out of the Tab order", async () => {
      const stops = await page.eval(() => [...document.querySelectorAll("#tree button")].map(button => button.tabIndex));
      assert.ok(stops.length && stops.every(stop => stop === -1), `action tab indexes ${stops}`);
    });
  });

  it("→ on a leaf steps into its actions, → and ← move along them, ← from the first and Escape return to the row", async page => {
    await enterTree(page);
    await page.press("ArrowDown"); // Home, a leaf with actions
    must(await focusedId(page) === "home", "on Home");
    await page.step("→ into the actions", async () => { await page.press("ArrowRight"); assert.equal(await focusedId(page), "home-lock"); });
    await page.step("→ along", async () => { await page.press("ArrowRight"); assert.equal(await focusedId(page), "home-hide"); });
    await page.step("← back along", async () => { await page.press("ArrowLeft"); assert.equal(await focusedId(page), "home-lock"); });
    await page.step("← from the first returns to the row", async () => { await page.press("ArrowLeft"); assert.equal(await focusedId(page), "home"); });
    await page.step("Escape returns to the row", async () => {
      await page.press("ArrowRight"); await page.press("ArrowRight");
      await page.press("Escape");
      assert.equal(await focusedId(page), "home");
    });
  });

  it("Enter on an action presses it and does not activate the row; ↓ from an action moves to the next row", async page => {
    await enterTree(page);
    await page.press("ArrowDown");
    await page.press("ArrowRight");
    await page.step("Enter presses Lock", async () => {
      await page.press("Enter");
      assert.deepEqual(await page.eval(() => window.__log), ["home:lock"]);
      assert.equal(await focusedId(page), "home-lock");
    });
    await page.step("↓ to About us", async () => { await page.press("ArrowDown"); assert.equal(await focusedId(page), "about"); });
  });

  it("→ on an open branch with actions steps into them, then on to its first child", async page => {
    await enterTree(page);
    must(await focusedId(page) === "pages", "on Pages");
    await page.press("ArrowRight");
    await page.step("into Pages' actions", async () => assert.equal(await focusedId(page), "pages-lock"));
    await page.press("ArrowRight");
    await page.press("ArrowRight");
    await page.step("past the last action, the first child", async () => assert.equal(await focusedId(page), "home"));
  });

  it("→ on a closed branch still opens it, and a row with no actions keeps its keys", async page => {
    await enterTree(page);
    await page.press("End"); // Notes
    await page.press("ArrowUp"); // Assets, closed
    must(await focusedId(page) === "assets", "on Assets");
    await page.press("ArrowRight");
    await page.step("Assets opens", async () => {
      assert.equal(await page.eval(() => document.querySelector('[data-tree-id="assets"]').getAttribute("aria-expanded")), "true");
      assert.equal(await focusedId(page), "assets");
    });
  });

  it("in RTL, ← steps into a row's actions and → returns", async page => {
    await enterTree(page);
    await page.press("ArrowDown");
    await page.press("ArrowLeft");
    await page.step("← into the actions", async () => assert.equal(await focusedId(page), "home-lock"));
    await page.press("ArrowRight");
    await page.step("→ back to the row", async () => assert.equal(await focusedId(page), "home"));
  }, { query: "?dir=rtl" });

  it("a checkbox tree is multiselectable and exposes each row's checked state", async page => {
    await page.step("aria-multiselectable", async () => assert.equal(await page.eval(() => document.querySelector("#tree").getAttribute("aria-multiselectable")), "true"));
    await enterTree(page);
    await page.press(" ");
    await page.step("Space checks the row", async () => {
      assert.deepEqual(await checked(page), ["pages"]);
      assert.match(await page.axTree(), /treeitem "Pages[^"]*" \[[^\]]*checked=true/);
    });
    await page.press(" ");
    await page.step("Space again clears it", async () => assert.deepEqual(await checked(page), []));
  }, { query: "?mode=checkbox" });

  it("Shift with ↓ and ↑ moves and checks the row it lands on", async page => {
    await enterTree(page);
    await page.press("ArrowDown", { modifiers: ["Shift"] });
    await page.press("ArrowDown", { modifiers: ["Shift"] });
    await page.step("Home and About us checked", async () => {
      assert.deepEqual(await checked(page), ["about", "home"]);
      assert.equal(await focusedId(page), "about");
    });
    await page.press("ArrowUp", { modifiers: ["Shift"] });
    await page.step("Shift+↑ toggles Home again", async () => assert.deepEqual(await checked(page), ["about"]));
  }, { query: "?mode=checkbox" });

  it("Ctrl+A checks every row, open or not; again clears them", async page => {
    await enterTree(page);
    await page.press("a", { modifiers: ["Control"] });
    await page.step("every row", async () => assert.deepEqual(
      (await page.eval(() => window.__log.at(-1))), "selected:about,assets,home,logo,notes,pages"));
    await page.press("a", { modifiers: ["Control"] });
    await page.step("none", async () => assert.deepEqual(await checked(page), []));
  }, { query: "?mode=checkbox" });

  it("a space inside a typeahead run is typed, not a check", async page => {
    await enterTree(page);
    await page.type("about us");
    await page.step("on About us, nothing checked", async () => {
      assert.equal(await focusedId(page), "about");
      assert.deepEqual(await checked(page), []);
    });
  }, { query: "?mode=checkbox" });

  it("a row with actions is named by its label alone; its actions keep their names, its status is its description", async page => {
    await enterTree(page);
    await page.press("ArrowDown"); // Home
    await page.step("Home is named Home, not Home Lock Hide", async () => {
      const row = await page.active();
      assert.equal(row.role, "treeitem");
      assert.equal(row.name, "Home");
    });
    await page.step("its actions are still named and reachable", async () => {
      await page.press("ArrowRight");
      assert.deepEqual(await page.active().then(a => [a.role, a.name]), ["button", "Lock"]);
      await page.press("ArrowRight");
      assert.deepEqual(await page.active().then(a => [a.role, a.name]), ["button", "Hide"]);
    });
    await page.step("Notes is named Notes and described as unseen and modified", async () => {
      await page.press("End");
      const row = await page.active();
      assert.equal(row.name, "Notes");
      const description = await page.eval(() => {
        const row = document.activeElement;
        return row.getAttribute("aria-describedby").split(" ").map(id => document.getElementById(id)?.textContent).join(" ");
      });
      assert.equal(description, "Unseen Modified");
    });
  });
});
