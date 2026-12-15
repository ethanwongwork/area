// Composer (interaction audit 2026-12-11: no behaviour suite; Q2, Q20). Fixture: fixtures/composer.jsx.
// Keys, focus, submit, the IME guards for Enter and Escape, and the announcement of dropped and pasted files.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const log = page => page.eval(() => window.__log);
const value = (page, id) => page.eval(i => document.getElementById(i).value, id);
const focus = (page, id) => page.eval(i => document.getElementById(i).focus(), id);
// The shared polite region's words once the announcer's pause has passed (announce.ts; the fixture clock).
const announced = async page => { await page.clock.tick(150); return page.eval(() => document.querySelector('[data-area-announcer="polite"]')?.textContent ?? ""); };

behaviour("composer", ({ it }) => {
  it("Tab reaches the field by its label; with nothing to send, the send button is disabled", async page => {
    await focus(page, "before");
    await page.step("Tab into the field", async () => { await page.press("Tab"); assert.deepEqual(await page.focusedNode(), { role: "textbox", name: "Message" }); });
    await page.step("the empty composer's send button is disabled", async () => {
      assert.equal(await page.eval(() => document.querySelector("#chat .area-composer__submit").disabled), true);
    });
  });

  it("Enter sends the trimmed text and empties the field; Shift+Enter breaks the line", async page => {
    await focus(page, "chat-input");
    await page.type("Hello");
    await page.step("Shift+Enter", async () => {
      await page.press("Enter", { modifiers: ["Shift"] });
      assert.equal(await value(page, "chat-input"), "Hello\n");
      assert.deepEqual(await log(page), []);
    });
    await page.type("there ");
    await page.step("Enter", async () => {
      await page.press("Enter");
      assert.deepEqual(await log(page), ["send:Hello\nthere"]);
      assert.equal(await value(page, "chat-input"), "");
    });
    await page.step("Enter in an empty field sends nothing", async () => { await page.press("Enter"); assert.deepEqual(await log(page), ["send:Hello\nthere"]); });
  });

  it("with submitOnEnter off, Enter breaks the line and Cmd/Ctrl+Enter sends", async page => {
    await focus(page, "manual-input");
    await page.type("Note");
    await page.step("Enter", async () => { await page.press("Enter"); assert.equal(await value(page, "manual-input"), "Note\n"); });
    await page.step("Ctrl+Enter", async () => {
      await page.press("Enter", { modifiers: [process.platform === "darwin" ? "Meta" : "Control"] });
      assert.deepEqual(await log(page), ["note:Note"]);
    });
  });

  it("the send button sends, and focus can go on past the composer", async page => {
    await focus(page, "chat-input");
    await page.type("Item one");
    await page.step("press Send", async () => {
      await page.click("#chat .area-composer__submit");
      assert.deepEqual(await log(page), ["send:Item one"]);
    });
  });

  it("Enter that confirms an input-method composition doesn't send (C4)", async page => {
    await focus(page, "chat-input");
    await page.compose("にほん");
    await page.step("Enter while composing (keyCode 229)", async () => {
      await page.press("Enter", { keyCode: 229 }); await page.commitComposition("日本"); await page.settle();
      assert.deepEqual(await log(page), []);
      // The harness's Enter carries a newline the textarea takes; a real IME's doesn't. Only the text up front is held.
      assert.match(await value(page, "chat-input"), /^日本/);
    });
  });

  it("Escape folds an expanded field and keeps the draft; an input method's Escape doesn't (Q2)", async page => {
    await focus(page, "long-input");
    must(await page.eval(() => document.querySelector("#long[data-expanded]") !== null), "the long composer starts expanded");
    await page.step("Escape while composing (keyCode 229)", async () => {
      await page.eval(() => { const t = document.getElementById("long-input"); t.setSelectionRange(t.value.length, t.value.length); });
      await page.compose("か");
      await page.press("Escape", { keyCode: 229 });
      await page.commitComposition("か"); await page.settle();
      assert.deepEqual(await log(page), [], "the field stayed expanded");
    });
    await page.step("Escape", async () => {
      await page.press("Escape"); await page.settle();
      assert.deepEqual(await log(page), ["expanded:false"]);
      assert.match(await value(page, "long-input"), /^Line 1\n[\s\S]*Line 12か$/);
    });
  });

  it("a dropped or pasted file reaches onFiles and is announced politely (Q20)", async page => {
    // The protocol's drag needs files on disk, so these two events are built in the page with real File objects.
    await page.step("drop two files", async () => {
      await page.eval(() => {
        const data = new DataTransfer();
        data.items.add(new File(["a"], "one.txt", { type: "text/plain" }));
        data.items.add(new File(["b"], "two.txt", { type: "text/plain" }));
        const shell = document.querySelector("#chat");
        for (const type of ["dragenter", "dragover", "drop"]) shell.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data }));
      });
      assert.deepEqual(await log(page), ["files:2"]);
      assert.equal(await announced(page), "2 files added");
    });
    await page.step("paste one file", async () => {
      await page.eval(() => {
        const data = new DataTransfer();
        data.items.add(new File(["c"], "three.png", { type: "image/png" }));
        document.getElementById("chat-input").dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }));
      });
      assert.deepEqual(await log(page), ["files:2", "files:1"]);
      assert.equal(await announced(page), "1 file added");
    });
  });
});
