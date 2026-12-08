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

/**
 * Keeps the tokens frozen as <html>'s settings change. A mutation's callback is a microtask, so the new freeze is in
 * place before the frame that shows the change.
 */
export function keepTokensFrozen(): void {
  if (typeof CSSStyleSheet === "undefined" || !("replaceSync" in CSSStyleSheet.prototype)) return;
  new MutationObserver(freezeTokens).observe(document.documentElement, { attributes: true });
  for (const query of MEDIA) matchMedia(query).addEventListener("change", freezeTokens);
}
