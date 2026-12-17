/**
 * A project's documents (owner, 2026-12-15: "documentation artifacts that can exist as standalone files in projects";
 * 2026-12-16: "Build file saving"; docs/research/doc-blocks-2026-12-15): the `*.area.md` files in the project's folder,
 * listed, read, saved and started. They are Markdown, so the folder's own tools (git, an editor, a review) read them too.
 *
 *   area:docs-list    the folder's documents: [{ path, title }], by path
 *   area:doc-read     one document's text, and when it was last written
 *   area:doc-write    a document written whole; refused when it changed in another app since it was read
 *   area:doc-new      a new document from a name: `docs/<name>.area.md` (the next free name), with a title to start
 *
 * Unlike Technical tools (electron/tools.cjs), this is always on, so it is narrow: only a path that ends `.area.md`, written
 * from the folder with no step out of it, is read or written, and every path is resolved inside the folder with links
 * followed (electron/links.cjs `inside`).
 */
const { existsSync, mkdirSync, readFileSync, statSync } = require("node:fs");
const { join } = require("node:path");
const { inside } = require("./links.cjs");
const { folderFiles } = require("./folder.cjs");
const { readText, writeText } = require("./tools.cjs");

const ENDING = ".area.md";
/** Where a new document goes. */
const HOME = "docs";
const NOT_A_DOCUMENT = "That isn't a document in the project's folder.";

/** A document's path from the folder: forward slashes, no step up or out, ending `.area.md`; or null. */
function docPath(path) {
  if (typeof path !== "string" || path.length > 512) return null;
  const parts = path.split("/");
  if (parts.some(part => !part || part === "." || part === ".." || part.includes("\\") || part.includes("\0"))) return null;
  const name = parts.at(-1);
  return name.toLowerCase().endsWith(ENDING) && name.length > ENDING.length ? parts.join("/") : null;
}

/** A file name from what a person called the document: lower case, words joined by hyphens. */
function fileName(name) {
  const words = String(name ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64).replace(/-+$/, "");
  return words || "untitled";
}

/** A document's title: its first `# ` line, else its file's name in words. */
function titleOf(path, text) {
  const line = /^#\s+(.+?)\s*#*\s*$/m.exec(String(text ?? ""));
  if (line) return line[1];
  const name = path.split("/").at(-1).slice(0, -ENDING.length).replace(/[-_]+/g, " ").trim();
  return name ? name[0].toUpperCase() + name.slice(1) : "Untitled";
}

async function listDocs(folder) {
  const files = await folderFiles(folder);
  const docs = [];
  for (const file of files) {
    const path = docPath(String(file).split("\\").join("/"));
    const at = path && inside(folder, path);
    if (!at) continue;
    // The title is on the first lines; a document that doesn't read is still listed, by its name.
    let start = "";
    try { if (statSync(at).isFile()) start = readFileSync(at, "utf8").slice(0, 4096); else continue; } catch { continue; }
    docs.push({ path, title: titleOf(path, start) });
  }
  return docs.sort((a, b) => a.path.localeCompare(b.path));
}

function readDoc(folder, path) {
  const doc = docPath(path);
  return doc ? readText(folder, doc) : { error: NOT_A_DOCUMENT };
}

function writeDoc(folder, path, text, at) {
  const doc = docPath(path);
  return doc ? writeText(folder, doc, text, at) : { error: NOT_A_DOCUMENT };
}

/** Start a document: `docs/<name>.area.md` in the folder, numbered when that name is taken, never over a file. */
function newDoc(folder, name) {
  const root = inside(folder, folder);
  if (!root || !statSync(root).isDirectory()) return { error: "The project's folder isn't there any more." };
  const home = join(root, HOME);
  if (!existsSync(home)) mkdirSync(home);
  if (!inside(folder, HOME) || !statSync(inside(folder, HOME)).isDirectory()) return { error: "This project's docs folder can't be written to." };
  const title = String(name ?? "").trim().slice(0, 120) || "Untitled";
  const base = fileName(title);
  let path = `${HOME}/${base}${ENDING}`;
  for (let count = 2; existsSync(join(root, path)); count++) path = `${HOME}/${base}-${count}${ENDING}`;
  const text = `# ${title}\n`;
  const written = writeText(folder, path, text);
  return written.error ? written : { path, text, at: written.at };
}

function register() {
  const { ipcMain } = require("electron");
  const safely = run => { try { return run(); } catch (error) { return { error: String(error?.message ?? error) }; } };
  ipcMain.handle("area:docs-list", (_event, folder) => listDocs(folder).catch(() => []));
  ipcMain.handle("area:doc-read", (_event, folder, path) => safely(() => readDoc(folder, path)));
  ipcMain.handle("area:doc-write", (_event, folder, path, text, at) => safely(() => writeDoc(folder, path, text, at)));
  ipcMain.handle("area:doc-new", (_event, folder, name) => safely(() => newDoc(folder, name)));
}

module.exports = { register, docPath, fileName, titleOf, listDocs, readDoc, writeDoc, newDoc };
