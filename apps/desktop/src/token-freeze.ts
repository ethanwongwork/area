/**
 * Frozen colour tokens (owner, 2026-12-07: the app "feels extremely slow … hover/interaction states for all the
 * components are not very responsive").
 *
 * Why the app was slow. Area derives every colour in CSS from the settings, so a token's value on <html> is not a colour
 * but the whole formula behind it, substituted in full: `--area-fg-subtle` is 62 KB of nested `color-mix()`, `oklch()`
 * and `calc()`, and the root's custom properties add up to 4.7 MB of text. A component that derives its own paints from
 * those (`--_fg`, `--_bg-active`, `--_line`…) re-parses and re-computes that text every time its style is recalculated:
 * measured 2026-12-07, a ghost Button cost 1.8 ms per restyle, a Badge 2.1 ms, a Nav row 0.2 ms, so one hover over a
 * card took 200–580 ms to paint.
 *
 * What this does. Once <html> carries the app's look, every long token that computes to a colour is evaluated in the
 * light and the dark scheme and written back on <html> as that colour (`light-dark(a, b)` where they differ), in an
 * unlayered sheet that wins over the layered formulas. A custom property's formula is already resolved where it is
 * declared, so descendants inherit the same value as before, only short: the same Button now restyles in 0.05 ms.
 * Elements that re-declare tokens (a specimen's scope, a card's tone) still derive theirs from the formulas, unchanged.
 *
 * It re-freezes when <html>'s settings change (the theme, the app's look, a contrast preference), keeps each result for
 * the session, and steps aside under forced colours, where system colours must stay live.
 *
 * This belongs in @area/tokens as resolved output; it is here first because the app is where it was measured.
 */

/** Shorter values are already cheap; a formula is hundreds of characters or more. */
const LONG = 48; /* pick */
/** A colour no token computes to: what a probe shows when its token is not a colour. */
const SENTINEL = "rgb(1, 2, 3)";
/** Root inline properties that are not settings (moveRegions' timing), left out of the signature. */
const TRANSIENT = /--_studio-[\w-]+\s*:[^;]*;?/g;
const MEDIA = ["(prefers-contrast: more)", "(prefers-contrast: less)", "(prefers-reduced-transparency: reduce)", "(forced-colors: active)"];

let sheet: CSSStyleSheet | null = null;
let applied = "";
const kept = new Map<string, string>();

/** What the tokens depend on: <html>'s settings, its own inline properties and the preferences the tokens read. */
function signature(root: HTMLElement): string {
  const attributes = [...root.attributes].filter(entry => entry.name.startsWith("data-area-")).map(entry => `${entry.name}=${entry.value}`).sort().join("|");
  return `${attributes}#${root.style.cssText.replace(TRANSIENT, "")}#${MEDIA.map(query => Number(matchMedia(query).matches)).join("")}`;
}

/** Each named token's colour in one scheme, or the sentinel when it is not a colour. One restyle for all of them. */
function evaluate(names: readonly string[], scheme: "light" | "dark"): string[] {
  const box = document.createElement("div");
  box.style.cssText = `position:fixed;inset:0 auto auto 0;inline-size:0;block-size:0;overflow:hidden;visibility:hidden;contain:strict;color:${SENTINEL};color-scheme:${scheme}`;
  box.innerHTML = names.map(name => `<i style="color:var(${name})"></i>`).join("");
  document.body.append(box);
  const colours = Array.from(box.children, child => getComputedStyle(child).color);
  box.remove();
  return colours;
}

function compute(root: HTMLElement): string {
  const style = getComputedStyle(root);
  const names: string[] = [];
  for (const name of style) {
    if (!name.startsWith("--")) continue;
    const value = style.getPropertyValue(name);
    if (value.length > LONG && !/currentcolor/i.test(value)) names.push(name);
  }
  if (!names.length) return "";
  const light = evaluate(names, "light"), dark = evaluate(names, "dark");
  let css = "";
  names.forEach((name, index) => {
    const a = light[index]!, b = dark[index]!;
    if (a === SENTINEL || b === SENTINEL) return;
    css += `${name}:${a === b ? a : `light-dark(${a},${b})`};`;
  });
  return css ? `:root{${css}}` : "";
}

/** Freezes the tokens for <html>'s current settings. Cheap when nothing changed. */
export function freezeTokens(): void {
  const root = document.documentElement;
  if (!document.body) return;
  const key = signature(root);
  if (key === applied) return;
  sheet ??= (() => { const made = new CSSStyleSheet(); document.adoptedStyleSheets = [...document.adoptedStyleSheets, made]; return made; })();
  let css = kept.get(key);
  if (css === undefined) {
    if (matchMedia("(forced-colors: active)").matches) css = "";
    else {
      // The formulas are read with the last freeze out of the cascade.
      sheet.replaceSync("");
      css = compute(root);
    }
    kept.set(key, css);
  }
  sheet.replaceSync(css);
  applied = key;
}

/*
 * --- Scopes ---------------------------------------------------------------------------------------------------------
 * An element that carries settings of its own (a card's tone and stroke, a specimen's theme, a stage's ground) re-declares
 * the tokens those settings move, as formulas again. Measured 2026-12-07 on a component's page: one specimen card cost
 * 55–85 ms per style pass (two scopes, 8 elements), so the page's 81 scopes made one pass 500 ms and opening an element
 * 1.3 s of style work for 50 ms of script.
 *
 * The same freeze, per scope: the first element of each kind (its settings, its classes, and those of everything over
 * it, under the root's own settings) has its re-declared colour tokens evaluated once, light and dark, and written as
 * one rule; every element of that kind is marked with the rule's number. The formulas stay in the cascade under the
 * rule, so a scope whose settings change gets a new kind and a new rule. `localStorage.areaFreezeScopes = "0"` turns
 * this part off, for comparing.
 */
/** `data-area-*` attributes that are not settings: marks and hooks no token reads. */
const NOT_SETTINGS = new Set(["data-area-glyph", "data-area-chrome", "data-area-selected", "data-area-toolbar-item", "data-area-toggle-item", "data-area-toaster-host", "data-area-announcer", "data-area-rtl", "data-area-modal"]);
const MARK = "data-frozen";
const PROBE = "data-freeze-probe";
/** Rules kept before the sheet starts over (a slider dragged across a setting makes one per value). */
const MOST_RULES = 400; /* pick */
let scopeSheet: CSSStyleSheet | null = null;
const scopeRules = new Map<string, string>();
/**
 * Reading a kind's formulas costs about a second (every token's formula is substituted to be compared), so it is done
 * only where it pays back: a kind two elements share (a grid's cards), or one that holds a screen of its own. A kind
 * seen once waits here.
 */
const waiting = new Map<string, HTMLElement>();
const HOLDS_A_SCREEN = 40; /* pick: elements inside */
/**
 * A kind is never read while the page is being changed: the change paints first, from the formulas as before, and the
 * read follows in a quiet moment, one kind at a time. What is read is kept between launches (`STORE`), under a stamp of
 * the root's own resolved tokens, so a kind is read once per build and look, not once per session.
 */
let reading = false;
let later = 0;
const STORE = "areaFrozenScopes";
const QUIET = 400; /* pick: ms after the last change before a kind is read */
let stored: { stamp: string; rules: Record<string, string> } | null = null;
let writing = 0;
function hash(text: string): string {
  let a = 5381, b = 52711;
  for (let index = 0; index < text.length; index++) { const code = text.charCodeAt(index); a = (a * 33) ^ code; b = (b * 33) ^ code; }
  return `${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}${text.length.toString(36)}`;
}
function storeOf(): { stamp: string; rules: Record<string, string> } {
  const stamp = hash(kept.get(applied) ?? "");
  if (stored?.stamp === stamp) return stored;
  stored = { stamp, rules: {} };
  try { const saved = JSON.parse(localStorage.getItem(STORE) ?? "null"); if (saved?.stamp === stamp && saved.rules) stored = saved; } catch { /* unreadable: start empty */ }
  return stored!;
}
function keep(key: string, css: string): void {
  storeOf().rules[hash(key)] = css;
  clearTimeout(writing);
  writing = setTimeout(() => { try { localStorage.setItem(STORE, JSON.stringify(stored)); } catch { /* full: this session only */ } }, 1000) as unknown as number;
}
/** Reads one waiting kind once the page has been quiet, then looks again. */
function readLater(): void {
  clearTimeout(later);
  later = setTimeout(() => {
    later = 0;
    reading = true;
    try { if (document.body) freezeScopesIn(document.body); } finally { reading = false; }
  }, QUIET) as unknown as number;
}

const settingsOf = (element: Element) => {
  let out = "";
  for (const entry of element.attributes) if (entry.name.startsWith("data-area-") && !NOT_SETTINGS.has(entry.name)) out += `${entry.name}=${entry.value};`;
  return out;
};
const isScope = (element: Element): element is HTMLElement =>
  element instanceof HTMLElement && element !== document.documentElement && !element.hasAttribute(PROBE) && settingsOf(element) !== "";
/** The custom properties an element sets inline (a transform or a size in its style is not a setting). */
function inlineTokens(element: HTMLElement): string {
  let out = "";
  const style = element.style;
  // Area's own tokens only: a component's private properties (`--_design-color`, one per card) are read by no token.
  for (let index = 0; index < style.length; index++) { const name = style.item(index); if (name.startsWith("--area-")) out += `${name}:${style.getPropertyValue(name)};`; }
  return out;
}
/** What a scope's tokens depend on: itself and everything over it, under the root's settings. */
function scopeSignature(element: HTMLElement): string {
  // Its own classes, and the settings and inline tokens of everything over it. Classes over it are left out: they
  // change as cards come into view, and a new kind costs a second of style work to read (below).
  /*
   * Only the elements over it that set something: a line for each element, empty or not, made its depth part of the
   * kind (2026-12-14). An opened Overview section draws its cards one element deeper (in a group) than a closed one, so
   * every card, frame and view in it was a new kind, unfrozen until a quiet moment read it, one kind at a time; the
   * rendered checks, which never leave the page quiet, restyled an open Badge section's 1,064 elements from the formulas
   * (3.2 s at 1x against 0.13 s frozen) until the page stopped answering on the CI runner.
   */
  let out = `${applied}\n${element.className}`;
  for (let at: HTMLElement | null = element; at && at !== document.documentElement; at = at.parentElement) {
    const settings = settingsOf(at), tokens = inlineTokens(at);
    if (settings || tokens) out += `\n${settings}|${tokens}`;
  }
  return out;
}

/** The scope's re-declared colour tokens as declarations, evaluated in the element itself. */
function computeScope(element: HTMLElement): string {
  const parent = element.parentElement;
  if (!parent) return "";
  const own = getComputedStyle(element), over = getComputedStyle(parent);
  const names: string[] = [];
  for (const name of own) {
    if (!name.startsWith("--")) continue;
    const value = own.getPropertyValue(name);
    if (value.length > LONG && !/currentcolor/i.test(value) && value !== over.getPropertyValue(name)) names.push(name);
  }
  if (!names.length) return "";
  const read = (scheme: "light" | "dark") => {
    const box = document.createElement("div");
    box.setAttribute(PROBE, "");
    box.style.cssText = `position:fixed;inset:0 auto auto 0;inline-size:0;block-size:0;overflow:hidden;visibility:hidden;contain:strict;color:${SENTINEL};color-scheme:${scheme}`;
    box.innerHTML = names.map(name => `<i style="color:var(${name})"></i>`).join("");
    element.append(box);
    const colours = Array.from(box.children, child => getComputedStyle(child).color);
    box.remove();
    return colours;
  };
  const light = read("light"), dark = read("dark");
  let css = "";
  names.forEach((name, index) => {
    const a = light[index]!, b = dark[index]!;
    if (a === SENTINEL || b === SENTINEL) return;
    css += `${name}:${a === b ? a : `light-dark(${a},${b})`};`;
  });
  return css;
}

function freezeScope(element: HTMLElement): void {
  if (!scopeSheet || !element.isConnected) return;
  const key = scopeSignature(element);
  let mark = scopeRules.get(key);
  if (mark === undefined) {
    const first = waiting.get(key);
    let css = storeOf().rules[hash(key)];
    if (css === undefined) {
      const pays = (first && first !== element && first.isConnected) || element.getElementsByTagName("*").length >= HOLDS_A_SCREEN;
      if (!pays || !reading) {
        if (!first?.isConnected) waiting.set(key, element);
        if (element.hasAttribute(MARK)) element.removeAttribute(MARK);
        if (pays) readLater();
        return;
      }
      // One kind per quiet moment; the formulas are read with the element's last rule out of the way.
      reading = false;
      readLater();
      element.removeAttribute(MARK);
      css = computeScope(element);
      keep(key, css);
    }
    mark = css ? String(scopeRules.size + 1) : "";
    if (css) scopeSheet.insertRule(`[${MARK}="${mark}"]{${css}}`, scopeSheet.cssRules.length);
    scopeRules.set(key, mark);
    waiting.delete(key);
    if (mark && first?.isConnected && first !== element) first.setAttribute(MARK, mark);
  }
  if (mark) { if (element.getAttribute(MARK) !== mark) element.setAttribute(MARK, mark); }
  else if (element.hasAttribute(MARK)) element.removeAttribute(MARK);
}

/** Freezes every scope in `root`, outermost first (a scope reads what the scope over it resolved). */
function freezeScopesIn(root: Element): void {
  if (isScope(root)) freezeScope(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) if (isScope(node as Element)) freezeScope(node as HTMLElement);
}

function startScopes(): void {
  scopeSheet?.replaceSync("");
  scopeRules.clear();
  waiting.clear();
  for (const element of document.querySelectorAll(`[${MARK}]`)) element.removeAttribute(MARK);
  if (document.body && !matchMedia("(forced-colors: active)").matches) freezeScopesIn(document.body);
}

function keepScopesFrozen(): void {
  try { if (localStorage.getItem("areaFreezeScopes") === "0") return; } catch { /* no storage: on */ }
  scopeSheet = new CSSStyleSheet();
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, scopeSheet];
  let rootKey = applied;
  const onChange = (records: MutationRecord[]) => {
    if (matchMedia("(forced-colors: active)").matches) return;
    // The root's settings changed (its own freeze ran first), or the sheet is full: every scope starts over.
    if (applied !== rootKey || scopeRules.size > MOST_RULES) { rootKey = applied; startScopes(); return; }
    // Still changing: a waiting read keeps waiting.
    if (later) readLater();
    const again = new Set<Element>();
    for (const record of records) {
      if (record.type === "childList") { for (const node of record.addedNodes) if (node instanceof Element && !node.hasAttribute(PROBE)) again.add(node); }
      else {
        // Only what a kind is made of: a setting, a class, or inline tokens on a scope or over one.
        const name = record.attributeName ?? "", target = record.target;
        if (!(target instanceof Element) || !(name === "class" || name === "style" || (name.startsWith("data-area-") && !NOT_SETTINGS.has(name)))) continue;
        if (name.startsWith("data-area-") || target.hasAttribute(MARK) || target.querySelector(`[${MARK}]`)) again.add(target);
      }
    }
    for (const element of again) if (element.isConnected) freezeScopesIn(element);
  };
  const start = () => {
    freezeTokens();
    rootKey = applied;
    startScopes();
    new MutationObserver(onChange).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeOldValue: false });
  };
  if (document.body) start(); else addEventListener("DOMContentLoaded", start, { once: true });
}

/**
 * Keeps the tokens frozen as <html>'s settings change. A mutation's callback is a microtask, so the new freeze is in
 * place before the frame that shows the change.
 */
export function keepTokensFrozen(): void {
  if (typeof CSSStyleSheet === "undefined" || !("replaceSync" in CSSStyleSheet.prototype)) return;
  new MutationObserver(freezeTokens).observe(document.documentElement, { attributes: true });
  for (const query of MEDIA) matchMedia(query).addEventListener("change", freezeTokens);
  keepScopesFrozen();
}
