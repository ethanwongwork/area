// Slider range and File upload (system review 2026-12-22, fields/F-01, F-02, F-03, SF-46). Fixture: fixtures/range-file.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const pair = (page, name) => page.eval(n => window.__pair(n), name);
const log = page => page.eval(() => window.__log);
const files = page => page.eval(() => window.__files());
const give = (page, how, list) => page.eval((h, l) => window.__give(h, l), how, list);
const select = (page, id, end) => page.eval((i, e) => { const input = document.querySelectorAll(`#${i} input[type=number]`)[e]; input.focus(); input.select(); }, id, end);
const thumb = (page, id, end) => page.rect(`#${id} .area-slider-range__${end} .area-slider__thumb`);

behaviour("range-file", ({ it }) => {
  it("a number typed in one end moves only that end, once, on Enter or on leaving (F-01)", async page => {
    await select(page, "typed", 1); await page.type("90");
    assert.deepEqual(await pair(page, "typed"), [20, 80], "a draft moves nothing");
    await page.press("Enter"); await page.frames();
    assert.deepEqual(await pair(page, "typed"), [20, 90]);
    await select(page, "typed", 0); await page.type("95"); await page.press("Tab"); await page.frames();
    assert.deepEqual(await pair(page, "typed"), [90, 90], "the start stops at the end");
    assert.deepEqual((await log(page)).filter(([what]) => what !== "submit"), [["change", [20, 90]], ["commit", [20, 90]], ["change", [90, 90]], ["commit", [90, 90]]]);
  });

  it("Escape puts the end back; an empty field does too; the arrow keys step it at once (F-01)", async page => {
    await select(page, "typed", 1); await page.type("4"); await page.press("Escape"); await page.frames();
    assert.equal(await page.eval(() => document.querySelectorAll("#typed input[type=number]")[1].value), "80");
    await select(page, "typed", 1); await page.press("Backspace"); await page.press("Tab"); await page.frames();
    assert.deepEqual(await log(page), []);
    await select(page, "typed", 1); await page.press("ArrowUp"); await page.frames();
    assert.deepEqual(await pair(page, "typed"), [20, 81]);
  });

  it("the pair reported is the pair the inputs hold: steps from min, no floating tail (F-02)", async page => {
    for (const [id, values] of [["offset", [5, 15, 25, 35, 45, 55, 65, 75, 85, 95]], ["fraction", [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]]]) {
      const r = await page.rect(`#${id} .area-slider-range__track`), t = await thumb(page, id, "start");
      await page.move(t.cx, t.cy); await page.down();
      for (let x = r.x; x <= r.x + r.width * 0.6; x += 13) await page.move(x, r.cy);
      await page.up(); await page.frames();
      const seen = (await log(page)).map(([, value]) => value);
      assert.ok(seen.length > 3, id);
      for (const [start, end] of seen) assert.ok(values.includes(start) && values.includes(end), `${id}: ${start}, ${end}`);
      assert.deepEqual(await pair(page, id), seen.at(-1), id);
      await page.eval(() => { window.__log.length = 0; });
    }
  });

  it("a press on a resting thumb moves nothing, and the thumb keeps its place under the pointer (F-02)", async page => {
    const t = await thumb(page, "typed", "start");
    for (const x of [t.x + 2, t.x + t.width - 2]) { await page.click({ x, y: t.cy }); await page.frames(); assert.deepEqual(await pair(page, "typed"), [20, 80]); }
    assert.deepEqual(await log(page), []);
    await page.move(t.x + 2, t.cy); await page.down(); await page.move(t.x + 42, t.cy, { steps: 5 }); await page.frames(3);
    const now = await thumb(page, "typed", "start");
    assert.ok(Math.abs(now.x - t.x - 40) <= 3, `moved ${now.x - t.x}`);
    await page.up();
  });

  it("another mouse button moves neither end (F-02)", async page => {
    const r = await page.rect("#typed .area-slider-range__track");
    for (const type of ["mousePressed", "mouseReleased"]) await page.send("Input.dispatchMouseEvent", { type, x: r.x + r.width / 2, y: r.cy, button: "right", buttons: 2, clickCount: 1 });
    await page.frames();
    assert.deepEqual(await log(page), []);
  });

  it("a form submits the files that were accepted, chosen or dropped, and no other (F-03)", async page => {
    await give(page, "drop", ["a.pdf"]); assert.deepEqual(await files(page), ["a.pdf"], "dropped");
    await give(page, "pick", ["b.pdf"]); assert.deepEqual(await files(page), ["b.pdf"], "chosen");
    await give(page, "drop", ["c.pdf", "d.pdf"]); assert.deepEqual(await files(page), ["c.pdf"], "one of two");
    await give(page, "pick", ["e.txt"]); assert.deepEqual(await files(page), [""], "a rejected file, as an empty input");
    assert.deepEqual(await log(page), [["files", ["a.pdf"]], ["files", ["b.pdf"]], ["files", ["c.pdf"]], ["reject", ["d.pdf"]], ["reject", ["e.txt"]]]);
  });

  it("the picker opens on an empty input, so the same file can be chosen again; closing it keeps the file (F-03)", async page => {
    await give(page, "pick", ["a.pdf"]);
    const seen = await page.eval(() => {
      const input = document.querySelector("input[name=files]"), open = HTMLInputElement.prototype.click, out = [];
      HTMLInputElement.prototype.click = function () { out.push(this.files.length); };
      try { input.closest(".area-file-upload").querySelector("button").click(); } finally { HTMLInputElement.prototype.click = open; }
      input.dispatchEvent(new Event("cancel", { bubbles: true }));
      return [...out, window.__files()];
    });
    assert.deepEqual(seen, [0, ["a.pdf"]]);
  });

  it("a Field names, describes and marks both; a required upload holds the submit until a file is accepted (SF-46)", async page => {
    const tree = await page.axTree();
    assert.match(tree, /group "Price"/, "a range named by aria-label");
    assert.match(tree, /group "Budget"/, "a range named by its Field");
    assert.match(tree, /button "Attachments\W* Click to upload"/, "the upload's button");
    const state = await page.eval(() => {
      const text = (node, name) => (node.getAttribute(name) ?? "").split(" ").filter(Boolean).map(id => document.getElementById(id)?.textContent).join("|");
      const upload = document.querySelector("input[name=files]").closest(".area-file-upload").querySelector("button"), group = document.getElementById("field"), photo = document.getElementById("photo");
      return { upload: text(upload, "aria-describedby"), group: text(group, "aria-describedby"), ends: [...group.querySelectorAll("input")].map(input => input.getAttribute("aria-invalid")),
        photo: [photo.tagName, photo.getAttribute("aria-invalid"), photo.closest(".area-file-upload").hasAttribute("data-invalid")] };
    });
    assert.deepEqual(state, { upload: "PDF|One contract", group: "In dollars|Too wide", ends: ["true", "true", "true", "true"], photo: ["BUTTON", "true", true] });
    await page.click("#send"); await page.frames();
    assert.deepEqual(await log(page), [], "held");
    assert.match((await page.active()).name, /Click to upload/);
    await give(page, "drop", ["a.pdf"]); await page.frames(); await page.click("#send"); await page.frames();
    assert.deepEqual((await log(page)).at(-1), ["submit"]);
  });
});
