// Reveals fixture (D-58; review of Phase 2): every rule in the shipped stylesheet that shows a part at full opacity
// because its host is hovered, built from its own selector: a box per compound, with its classes and attributes, nested as
// the selector nests them. So a family that starts revealing an action is in the suite without being added to it, and one
// that fades in fails. window.__reveals lists the selectors in the order of the hosts, `[data-reveal="0"]` on.
import "@area/styles/area.css";

const split = (text, at) => { const out = []; let depth = 0, from = 0; for (let i = 0; i <= text.length; i++) { const c = text[i]; if (c === "(" || c === "[") depth++; else if (c === ")" || c === "]") depth--; else if (i === text.length || (depth === 0 && at.test(c))) { out.push(text.slice(from, i)); from = i + 1; } } return out.map(s => s.trim()).filter(Boolean); };
// `:is(a, b)` gives its hovered option, or its first; `:not()` and `:has()` say nothing to build.
const plain = s => { for (let i; (i = s.search(/:(is|where|not|has)\(/)) >= 0;) { let depth = 0, end = i; do { if (s[end] === "(") depth++; if (s[end] === ")") depth--; end++; } while (depth || s[end - 1] !== ")"); const body = s.slice(s.indexOf("(", i) + 1, end - 1), options = split(body, /,/); s = s.slice(0, i) + (/^:(is|where)/.test(s.slice(i)) ? options.find(o => o.includes(":hover")) ?? options[0] : "") + s.slice(end); } return s; };

const found = [];
const walk = (list, hover) => { for (const rule of list) {
  if (rule.selectorText && hover && rule.style.opacity === "1") for (const s of split(rule.selectorText, /,/)) if (s.includes(":hover") && !s.includes("::")) found.push(s);
  if (rule.cssRules?.length) walk(rule.cssRules, hover || /hover: hover/.test(rule.media?.mediaText ?? ""));
} };
for (const sheet of document.styleSheets) walk(sheet.cssRules, false);

window.__reveals = [];
for (const selector of found) {
  const compounds = split(plain(selector), /[\s>+~]/);
  if (compounds.at(-1).includes(":hover")) continue; // the part paints itself; nothing is revealed
  const slot = document.createElement("div"); let at = slot;
  slot.style.cssText = "position: relative; padding: 8px";
  for (const c of compounds) {
    const el = document.createElement(/^[a-z]+/.exec(c)?.[0] ?? "div");
    for (const [, name] of c.matchAll(/\.([\w-]+)/g)) el.classList.add(name);
    for (const [, name, value = ""] of c.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)) el.setAttribute(name, value);
    el.style.minInlineSize = "48px"; el.style.minBlockSize = "24px";
    if (c.includes(":hover")) el.dataset.reveal = window.__reveals.length;
    at.append(el); at = el;
  }
  at.dataset.revealed = window.__reveals.length;
  document.getElementById("root").append(slot);
  window.__reveals.push(selector);
}
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
