// The static half of @area/icons, rendered from the compiled components (dist/modules): raw SVGs at 12 (the 12px
// cut where an icon has one, docs/specs/icons.md "12px cuts") and at the size curve's masters (16, 20 and 24; larger
// sizes scale the 24 master, "Sizes"), a 16px sprite
// and icons.json. The line is Geist's --area-weight-icon (1.0625px at 16) as a number, since a file can't read the token.
// svg-clean.mjs makes each file plain: stroke attributes on the root, no inline styles, no transforms, at most 4
// decimals, aria-hidden (a file is decorative; name it where it is used, README "Accessibility").
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanSvg } from "./svg-clean.mjs";

const dist = new URL("../dist/", import.meta.url).pathname;
const { icons } = await import(dist + "modules/meta.js");
const WEIGHT = 1.0625, SIZES = [12, 16, 20, 24];
// Ids (none are drawn now: a filled file is one path, an outline has no mask) would be per file and size
// (area-<name>[-filled]-<size>…; the sprite's -m), so no two inlined files share one.
// A filled file is one closed path (filled-geometry.mjs) whose data is kept as the generator wrote it (keepD).
const svg = (C, size, id, keepD = false) => cleanSvg(renderToStaticMarkup(createElement(C, { weight: WEIGHT, size })), { id, keepD });
rmSync(dist + "svg", { recursive: true, force: true });
for (const s of SIZES) mkdirSync(`${dist}svg/${s}`, { recursive: true });
const symbols = [];
for (const meta of icons) {
  const mod = await import(`${dist}modules/generated/icons/${meta.name}.js`);
  const variants = [["", mod[meta.component]], ["-filled", mod[meta.filledComponent]]];
  for (const [suffix, C] of variants) {
    for (const s of SIZES) writeFileSync(`${dist}svg/${s}/${meta.name}${suffix}.svg`, svg(C, s, `area-${meta.name}${suffix}-${s}`, suffix === "-filled") + "\n");
    const one = svg(C, 16, `area-${meta.name}${suffix}-m`, suffix === "-filled");
    // The file's root attributes (fill and the shared stroke) move to the symbol, which its children inherit from.
    const rootAttrs = one.match(/^<svg([^>]*)>/)[1].replace(/ (xmlns|viewBox|width|height|aria-hidden|data-area-rtl)="[^"]*"/g, "");
    symbols.push(`<symbol id="area-${meta.name}${suffix}" viewBox="0 0 16 16"${rootAttrs}>${one.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</symbol>`);
  }
}
// Hidden by size, not display:none (kept from when filled symbols cut with masks, which a display:none tree drops; a
// filled symbol is now one closed path, and an outline 12px cut still switches layers).
writeFileSync(dist + "sprite.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true">\n${symbols.join("\n")}\n</svg>\n`);
writeFileSync(dist + "icons.json", JSON.stringify(icons, null, 2) + "\n");
console.log(`  wrote ${icons.length * 2 * SIZES.length} SVGs, sprite.svg (${symbols.length} symbols), icons.json`);
