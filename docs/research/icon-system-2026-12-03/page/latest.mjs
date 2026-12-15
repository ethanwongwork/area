// Builds page/index.html: what changed since the last commit, what was removed, and the whole set as it stands.
// node docs/research/icon-system-2026-12-03/page/latest.mjs      (the long round-by-round page is build.mjs)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { outline } from "../tools/outline.mjs";
const H = new URL("..", import.meta.url).pathname, ROOT = new URL("../../../../", import.meta.url).pathname;
const SRC = ROOT + "packages/icons/sources/", DIST = ROOT + "packages/icons/dist/svg/16/";
const cls = (s) => s.replace(/<svg [^>]*>/, (m) => m.replace(/\s(width|height)="[^"]*"/g, "").replace("<svg ", '<svg class="i" aria-hidden="true" '));
const out = (text) => text ? cls(outline(text)) : "";
const file = (f) => existsSync(f) ? readFileSync(f, "utf8") : "";
const git = (c) => execSync(c, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
const changed = git("git diff --name-only HEAD -- packages/icons/sources").split("\n").filter((f) => f.endsWith(".svg") && existsSync(ROOT + f)).map((f) => f.split("/").pop().replace(".svg", ""));
const beforeFilled = (n) => file(H + "rollout/r21-before-filled/" + n + "-filled.svg") || file(H + "rollout/r22-before-filled/" + n + "-filled.svg") || file(H + "rollout/r24-before-filled/" + n + "-filled.svg");
const WHY = {
  "database-add": "The cut follows the plus at one even distance all round. The body carries on past it.",
  "database-search": "The cut follows the lens and its handle all round, the same way as the folder and calendar.",
  "mail-check": "The cut follows the check all round.",
  "package-check": "The cut follows the check all round; the box is whole again on the right.",
  "file-question": "The cut follows the mark. The stem under the hook is 0.25 longer.",
  "file-alert": "The cut follows the mark.",
  "person-add": "The body is whole and the cut follows the plus. Before, it ended in a straight edge.",
  "person-check": "The body is whole and the cut follows the check.",
  "person-dismiss": "The body is whole and the cut follows the x.",
  "person-remove": "The body is whole and the cut follows the minus.",
  "person-alert": "The body is whole; the mark stands clear of it.",
  "person-search": "The body runs on under the lens, and the cut follows the lens.",
  "smile-add": "The cut follows the plus all round.",
  "clock-alert": "The cut follows the mark. Before, it was one wide arc.",
  "help": "The stem under the hook is 0.375 longer; the dot moved down with it.",
  "square-help": "The stem under the hook is 0.375 longer; the dot moved down with it.",
  "shield-question": "The stem under the hook is 0.375 longer; the dot moved down with it.",
  "globe-clock": "Every section of the globe is filled in; only the space round the clock is cut. One loose speck at the lower left is removed.",
  "bug-off": "The upper left leg is drawn. The right middle leg starts clear of the slash.",
  "location-off": "The sliver of white left of the slash is filled.",
  "flask-off": "The thin spike right of the slash is gone.",
  "translate": "Filled only: the two stroke ends at the foot of the letter no longer almost touch.",
};
const FINAL = {
  "info": "The dot sits one line above the stem, the same space as every exclamation mark. It was further away.",
  "alert-circle": "Same change as info: this icon is info turned over.",
  "square-info": "The dot sits one line above the stem.",
  "clock-check": "The check sits at the lower right, where clock-alert and every other container put their sign. It was at the upper right.",
  "sunrise": "Drawn as sunset with the arrow pointing up. Before, it had no arrow and its ground line sat higher.",
  "panel-left-text": "The frame is the panel family's: 12 wide with corner 1. It was 11 wide with a rounder corner.",
  "autocorrect": "Moved up 1 so it sits in the middle of the box.",
  "person-add": "Filled: the body ends in a straight drop under the cut. It had a pointed tail.",
  "person-remove": "Filled: the body ends in a straight drop under the cut. It had a pointed tail.",
  "person-check": "Filled: the body ends in a straight drop under the cut.",
  "person-dismiss": "Filled: the body ends in a straight drop. The horn between the arms of the x is gone.",
  "turtle": "The legs run smoothly into the rounded feet. Before, each met its foot at a slight corner.",
};
const ORDER = Object.keys(WHY);
const list = [...ORDER.filter((n) => changed.includes(n))];
const TIDY = changed.filter((n) => !ORDER.includes(n) && !(n in FINAL)).sort();
const b24 = (n, f) => file(H + "rollout/r24-before" + (f ? "-filled/" + n + "-filled.svg" : "/" + n + ".svg"));
const fcard = (n) => `<figure class="pair r8"><div class="row"><span class="b">${cls(b24(n))}</span>${cls(b24(n, 1))}<span class="a">${cls(file(DIST + n + ".svg"))}</span>${cls(file(DIST + n + "-filled.svg"))}</div><figcaption>${n}<span class="what">${FINAL[n]}</span></figcaption></figure>`;
const card = (n) => `<figure class="pair r8"><div class="row"><span class="b">${out(git(`git show HEAD:packages/icons/sources/${n}.svg`))}</span>${cls(beforeFilled(n))}<span class="a">${out(file(SRC + n + ".svg"))}</span>${cls(file(DIST + n + "-filled.svg"))}</div><figcaption>${n}<span class="what">${WHY[n] ?? ""}</span></figcaption></figure>`;
const REMOVED = ["database-alert", "database-check", "database-dismiss", "database-flash", "database-settings", "mail-alert", "mail-add"];
const gone = (n) => `<figure class="duo"><div class="row">${out(file(H + "rollout/r22-removed/" + n + ".svg"))}${cls(file(H + "rollout/r22-removed/" + n + "-filled.svg"))}</div><figcaption>${n}</figcaption></figure>`;
const duo = (n) => `<figure class="duo"><div class="row">${cls(file(DIST + n + ".svg"))}${cls(file(DIST + n + "-filled.svg"))}</div><figcaption>${n}</figcaption></figure>`;
const KEPT = ["database", "database-add", "database-search", "mail", "mail-open", "mail-dot", "mail-check", "mail-dismiss", "mail-off"];
const RESTORED = ["globe", "globe-off", "book", "pen-tool", "archive-restore", "bike"];
const ICONS = JSON.parse(readFileSync(ROOT + "packages/icons/dist/icons.json", "utf8")), ALL = Array.isArray(ICONS) ? ICONS : Object.values(ICONS.icons ?? ICONS);
const CATS = [...new Set(ALL.map((i) => i.category))].sort(), cap = (t) => t === "ai" ? "AI" : t[0].toUpperCase() + t.slice(1);
const css = readFileSync(H + "page/page.css", "utf8");
const body = `<main><header><h1>Area icons</h1><p class="lede">The final pass comes first, then the earlier changes since the last saved state, what was removed, and the whole set as it stands now. Updated 15 December 2026.</p></header>
<div class="bar" role="toolbar" aria-label="View"><span class="seg" id="sizes"><button type="button" data-s="16">16</button><button type="button" data-s="24">24</button><button type="button" data-s="32" aria-pressed="true">32</button><button type="button" data-s="48">48</button></span><a href="#final">Final pass</a><a href="#changed">Earlier changes</a><a href="#restored">Put back</a><a href="#removed">Removed</a><a href="#set">Whole set</a></div>
<section id="final"><h2>Final pass <small>${Object.keys(FINAL).length}</small></h2><p class="lede">Every icon was measured and looked at, outline and filled. These are the ones whose drawing changed. Each card: before (outline, filled), then now (outline, filled).</p><div class="grid wide">${Object.keys(FINAL).map(fcard).join("")}</div>
<h3>Tidied with no visible change <small>${TIDY.length}</small></h3><p class="lede">Curves written exactly, doubled points merged and joins made smooth. Nothing moves by more than a twentieth of a unit.</p><div class="grid duos">${TIDY.map(duo).join("")}</div></section>
<section id="changed"><h2>Earlier changes <small>${list.length}</small></h2><p class="lede">Each card: before (outline, filled), then now (outline, filled).</p><div class="grid wide">${list.map(card).join("")}</div></section>
<section id="restored"><h2>Put back as they were <small>${RESTORED.length}</small></h2><p class="lede">These had been changed to remove thin points. They are back exactly as they were.</p><div class="grid duos">${RESTORED.map(duo).join("")}</div></section>
<section id="removed"><h2>Removed <small>${REMOVED.length}</small></h2><p class="lede">Variants of database and mail that a plain database or mail icon covers. They are kept in the project folder and can come back.</p><div class="grid duos">${REMOVED.map(gone).join("")}</div><h3>Database and mail now <small>${KEPT.length}</small></h3><div class="grid duos">${KEPT.map(duo).join("")}</div></section>
<section id="set"><h2>Whole set <small>${ALL.length}</small></h2><p class="lede">Every icon as it stands now, outline and filled, in ${CATS.length} groups.</p><p class="jump">${CATS.map((c) => `<a href="#set-${c}">${cap(c)}</a>`).join("")}</p>
${CATS.map((c) => { const ns = ALL.filter((i) => i.category === c).map((i) => i.name).sort(); return `<h3 id="set-${c}">${cap(c)} <small>${ns.length}</small></h3><div class="grid duos">${ns.map(duo).join("")}</div>`; }).join("\n")}</section></main>`;
const js = `document.querySelectorAll("#sizes button").forEach((b) => b.addEventListener("click", () => { document.documentElement.style.setProperty("--s", b.dataset.s + "px"); document.querySelectorAll("#sizes button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));`;
const html = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Area Outline System</title>\n<style>*{box-sizing:border-box}body{margin:0}${css}</style></head><body>\n${body}\n<script>${js}</script></body></html>`;
writeFileSync(H + "page/index.html", html); console.log(list.length + " changed, " + (html.length / 1024).toFixed(0) + " KB");
