// A project's documents as files (electron/docs.cjs): only `*.area.md` inside the folder, never over another app's change.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, utimesSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as joinPath } from "node:path";
import { createRequire } from "node:module";
import { isDocument, saveWords } from "../src/docs/doc-file.ts";

const { docPath, fileName, titleOf, listDocs, readDoc, writeDoc, newDoc } = createRequire(import.meta.url)("../electron/docs.cjs");

test("document files: a path is a document only inside the folder and ending .area.md", () => {
  assert.equal(docPath("docs/button.area.md"), "docs/button.area.md");
  for (const path of ["../x.area.md", "/etc/x.area.md", "docs//x.area.md", "docs/./x.area.md", "notes.md", ".area.md", "docs\\x.area.md", 4]) assert.equal(docPath(path), null, String(path));
  assert.equal(fileName("Button hand-off: Sizes & States!"), "button-hand-off-sizes-states");
  assert.equal(fileName("  "), "untitled");
  assert.equal(titleOf("docs/button-handoff.area.md", "intro\n# Button\n"), "Button");
  assert.equal(titleOf("docs/button-handoff.area.md", "no title"), "Button handoff");
  assert.ok(isDocument("docs/a.area.md") && !isDocument("a.md") && !isDocument(".area.md"));
  assert.deepEqual(["saved", "waiting", "saving", "refused"].map(state => saveWords(state as never)), ["Saved", "Saving", "Saving", "Not saved"]);
});

test("document files: listed, started, read and saved in a folder", async () => {
  const root = mkdtempSync(joinPath(tmpdir(), "area-docs-"));
  const folder = joinPath(root, "shop");
  mkdirSync(joinPath(folder, "node_modules", "x"), { recursive: true });
  writeFileSync(joinPath(folder, "README.md"), "# Shop\n");
  writeFileSync(joinPath(folder, "node_modules", "x", "skip.area.md"), "# Skip\n");
  writeFileSync(joinPath(root, "outside.area.md"), "# Outside\n");
  symlinkSync(joinPath(root, "outside.area.md"), joinPath(folder, "link.area.md"));

  assert.deepEqual(await listDocs(folder), [], "no documents yet: Markdown, dependencies and a link out of the folder aren't listed");
  const made = newDoc(folder, "Button handoff");
  assert.equal(made.path, "docs/button-handoff.area.md");
  assert.equal(readFileSync(joinPath(folder, made.path), "utf8"), "# Button handoff\n");
  assert.equal(newDoc(folder, "Button handoff").path, "docs/button-handoff-2.area.md", "a taken name is numbered, never written over");
  assert.deepEqual((await listDocs(folder)).map(doc => [doc.path, doc.title]), [["docs/button-handoff-2.area.md", "Button handoff"], ["docs/button-handoff.area.md", "Button handoff"]]);

  const read = readDoc(folder, made.path);
  assert.equal(read.text, "# Button handoff\n");
  const saved = writeDoc(folder, made.path, "# Button\n\nSizes.\n", read.at);
  assert.equal(saved.ok, true);
  assert.equal(readDoc(folder, made.path).text, "# Button\n\nSizes.\n");
  assert.equal((await listDocs(folder)).find(doc => doc.path === made.path)!.title, "Button");

  // Another app writes the file: the page's older copy is refused, and a write that says so goes through.
  writeFileSync(joinPath(folder, made.path), "# Elsewhere\n");
  utimesSync(joinPath(folder, made.path), new Date(), new Date(Date.now() + 5000));
  assert.match(writeDoc(folder, made.path, "# Mine\n", saved.at).error, /changed in another app/);
  assert.equal(writeDoc(folder, made.path, "# Mine\n").ok, true);

  for (const path of ["README.md", "../outside.area.md", "link.area.md"]) {
    assert.ok(readDoc(folder, path).error, `${path} isn't read`);
    assert.ok(writeDoc(folder, path, "x").error, `${path} isn't written`);
  }
  assert.equal(readFileSync(joinPath(root, "outside.area.md"), "utf8"), "# Outside\n");
  assert.equal(readFileSync(joinPath(folder, "README.md"), "utf8"), "# Shop\n");
  assert.ok(!existsSync(joinPath(folder, "docs", "button-handoff.area.md.area-tmp")));
  assert.ok(newDoc(joinPath(root, "gone"), "x").error);
});
