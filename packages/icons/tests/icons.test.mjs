// @area/icons after `npm run build -w @area/icons`: the entries split by review status, every component draws
// exactly what the docs' pilot component draws, and the static files cover every icon.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { build } from "esbuild";

const dist = new URL("../dist/", import.meta.url).pathname;
const { icons } = await import(dist + "modules/meta.js");
const main = await import(dist + "modules/index.js");
const review = await import(dist + "modules/review.js");
const pilotSrc = new URL("../../../apps/docs/src/pilot-icons.tsx", import.meta.url).pathname;
// Bundled inside the package (gitignored .cache) so the bundle resolves the workspace's react.
const out = new URL("../.cache/pilot-icons.mjs", import.meta.url).pathname;
await build({ entryPoints: [pilotSrc], bundle: true, format: "esm", platform: "node", outfile: out, external: ["react", "react-dom"], jsx: "automatic", logLevel: "error" });
const { PILOT_ICONS } = await import(out);

test("one record per pilot icon, names unique", () => {
  assert.equal(icons.length, PILOT_ICONS.length);
  assert.deepEqual(icons.map(i => i.name).sort(), PILOT_ICONS.map(i => i.name).sort());
  assert.equal(new Set(icons.map(i => i.component)).size, icons.length);
});

test("the main entry has the approved icons and approved drawings under re-review (redrawn), review the rest", () => {
  const inMain = i => i.status === "approved" || i.redrawn === true;
  assert.ok(icons.filter(inMain).length > 0);
  for (const i of icons.filter(i => i.redrawn)) assert.notEqual(i.status, "approved", `${i.name}: redrawn is only for icons in review`);
  assert.deepEqual(Object.keys(main).sort(), icons.filter(inMain).flatMap(i => [i.component, i.filledComponent]).sort());
  assert.deepEqual(Object.keys(review).sort(), icons.filter(i => !inMain(i)).flatMap(i => [i.component, i.filledComponent]).sort());
  const batches = JSON.parse(readFileSync(new URL("../sources/batches.json", import.meta.url), "utf8"));
  const status = Object.fromEntries(batches.batches.flatMap(b => Object.entries(b.icons)));
  for (const name of batches.redraws ?? []) assert.ok(status[name], `redraws: ${name} has a batch status`);
});

test("turns follow their base, aliases the icon they copy", () => {
  const by = Object.fromEntries(icons.map(i => [i.name, i]));
  for (const i of icons) {
    if (i.derivedFrom) assert.ok(by[i.derivedFrom], `${i.name}: base ${i.derivedFrom}`);
    if (i.aliasOf) assert.ok(by[i.aliasOf], `${i.name}: alias of ${i.aliasOf}`);
  }
});

test("every component draws what the docs' pilot component draws", async () => {
  const strip = s => s.replace(/area-icon-[A-Za-z0-9]+/g, "ID");
  for (const p of PILOT_ICONS) {
    const meta = icons.find(i => i.name === p.name), mod = await import(`${dist}modules/generated/icons/${p.name}.js`);
    for (const props of [{}, { size: 12 }, { weight: 1.125, size: 12 }, { size: 24 }, { weight: 1.125, size: 20 }]) {
      assert.equal(strip(renderToStaticMarkup(createElement(mod[meta.component], props))), strip(renderToStaticMarkup(createElement(p.Icon, props))), `${p.name} outline`);
      assert.equal(strip(renderToStaticMarkup(createElement(mod[meta.filledComponent], props))), strip(renderToStaticMarkup(createElement(p.Filled, props))), `${p.name} filled`);
    }
  }
});

test("raw SVGs at 12, 16, 20 and 24, and a sprite symbol for each icon", () => {
  const sprite = readFileSync(dist + "sprite.svg", "utf8");
  assert.doesNotMatch(sprite.slice(0, 200), /display:\s*none/, "the sprite hides by size, not display:none");
  for (const s of [12, 16, 20, 24]) assert.equal(readdirSync(`${dist}svg/${s}`).length, icons.length * 2);
  for (const { name } of icons) for (const suffix of ["", "-filled"]) {
    const file = readFileSync(`${dist}svg/16/${name}${suffix}.svg`, "utf8");
    assert.match(file, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
    assert.match(file, /^<svg [^>]*aria-hidden="true"/);
    assert.doesNotMatch(file, /area-icon-|focusable/);
    assert.ok(sprite.includes(`<symbol id="area-${name}${suffix}" `), `sprite: ${name}${suffix}`);
  }
  assert.ok(existsSync(dist + "icons.json"));
});

test("decorative by default; title, aria-label or aria-labelledby name it as an image", () => {
  const { SearchIcon } = main;
  const html = props => renderToStaticMarkup(createElement(SearchIcon, props)).match(/^<svg[^>]*>/)[0];
  assert.match(html({}), /aria-hidden="true"/);
  assert.doesNotMatch(html({}), /role=/);
  assert.match(html({}), /focusable="false"/);
  for (const [props, name] of [[{ title: "Search" }, 'aria-label="Search"'], [{ "aria-label": "Find" }, 'aria-label="Find"'], [{ "aria-labelledby": "l" }, 'aria-labelledby="l"']]) {
    const tag = html(props);
    assert.match(tag, /role="img"/);
    assert.doesNotMatch(tag, /aria-hidden/);
    assert.ok(tag.includes(name), tag);
  }
  assert.doesNotMatch(renderToStaticMarkup(createElement(SearchIcon, { title: "Search" })), /<title>/, "no native tooltip");
  assert.match(html({ tabIndex: 0, title: "Search" }), /focusable="true"/);
});

test("icons tied to reading direction mirror in right-to-left text; mirrored overrides", () => {
  const rtl = icons.filter(i => i.rtl === "mirror").map(i => i.name);
  assert.ok(rtl.includes("reply") && rtl.includes("undo") && rtl.includes("indent"));
  for (const literal of ["arrow-left", "chevron-right", "rotate", "check", "search"]) assert.ok(!rtl.includes(literal), literal);
  const tag = (C, props = {}) => renderToStaticMarkup(createElement(C, props)).match(/^<svg[^>]*>/)[0];
  for (const meta of icons) {
    const mod = review[meta.component] ? review : main;
    for (const C of [mod[meta.component], mod[meta.filledComponent]])
      assert.equal(/data-area-rtl="mirror"/.test(tag(C)), meta.rtl === "mirror", meta.name);
  }
  const { ReplyIcon, SearchIcon } = main;
  assert.doesNotMatch(tag(ReplyIcon, { mirrored: false }), /data-area-rtl|scale/);
  assert.match(tag(ReplyIcon, { mirrored: true }), /style="scale:-1 1"/);
  assert.match(tag(SearchIcon, { mirrored: true, style: { color: "red" } }), /style="scale:-1 1;color:red"/);
  assert.match(readFileSync(new URL("../rtl.css", import.meta.url), "utf8"), /\[data-area-rtl="mirror"\]:dir\(rtl\) \{ scale: -1 1; \}/);
});

test("every icon has search keywords, never its own name or another icon's", () => {
  for (const i of icons) {
    assert.ok(i.keywords.length > 0, `${i.name}: keywords`);
    assert.ok(!i.keywords.includes(i.name), `${i.name}: its own name`);
  }
  const by = Object.fromEntries(icons.map(i => [i.name, i]));
  assert.ok(by["person-search"].names.lucide === "user-search");
  assert.ok(by.dismiss.keywords.includes("close") && by.add.names.lucide === "plus");
  assert.ok(!by.undo.keywords.includes("redo"), "a tag naming another icon is dropped");
});

test("a 12px cut draws on the 12px grid at size 12, turned with its base; other sizes scale the 16px drawing", () => {
  const by = Object.fromEntries(icons.map(i => [i.name, i]));
  for (const name of ["chevron-down", "chevron-right", "open", "bell"]) assert.deepEqual(by[name].cuts, [12], name);
  for (const name of ["info", "add", "check", "link", "arrow-up", "arrow-left", "globe"]) assert.deepEqual(by[name].cuts, [10, 12], name);
  for (const name of ["search", "help"]) assert.equal(by[name].cuts, undefined, name);
  const { ChevronRightIcon, InfoIcon, SearchIcon } = main;
  const html = (C, props) => renderToStaticMarkup(createElement(C, props));
  // A numeric weight is an explicit 12px icon: the cut alone, in its own grid.
  assert.match(html(InfoIcon, { size: 12, weight: 1.125 }), /^<svg[^>]*viewBox="0 0 12 12" width="12" height="12"/);
  assert.match(html(ChevronRightIcon, { size: 12, weight: 1 }), /rotate\(270 6 6\)/);
  // The token line is the xs slot: both drawings, the cut shown where the slot is 12 (bell has no 10px cut).
  const slot = html(main.BellIcon, { size: 12 });
  assert.match(slot, /^<svg[^>]*viewBox="0 0 16 16" width="12" height="12"/);
  assert.match(slot, /<g style="opacity:calc\(1 - var\(--_glyph-cut, var\(--area-type-icon-xs-cut, 1\)\)\)"><path d="M/);
  assert.match(slot, /<g transform="scale\(1.333333\)" style="opacity:var\(--_glyph-cut, var\(--area-type-icon-xs-cut, 1\)\)"><path d="M2.5 5A3.5[^>]*stroke-width:calc\(var\(--area-weight-icon, 1\.0625px\) \* 0\.8786\)/);
  assert.match(html(InfoIcon, { size: 16 }), /viewBox="0 0 16 16"/);
  assert.doesNotMatch(html(InfoIcon, {}), /opacity/);
  assert.doesNotMatch(html(SearchIcon, { size: 12 }), /opacity|0 0 12 12/);
  assert.match(readFileSync(`${dist}svg/12/info.svg`, "utf8"), /viewBox="0 0 12 12"/);
  assert.match(readFileSync(`${dist}svg/12/info-filled.svg`, "utf8"), /viewBox="0 0 16 16"/, "filled at 12 scales the 16px drawing");
});

test("a 10px cut draws at size 10 and, at the xs slot, where a mark's --_glyph-cut10 is 1 (docs/specs/icons.md, \"10px cuts\")", () => {
  const by = Object.fromEntries(icons.map(i => [i.name, i]));
  for (const name of ["dismiss", "book"]) assert.deepEqual(by[name].cuts, [10], name);
  const { InfoIcon, DismissIcon, ArrowRightIcon } = main;
  const html = (C, props) => renderToStaticMarkup(createElement(C, props));
  assert.match(html(InfoIcon, { size: 10 }), /^<svg[^>]*viewBox="0 0 10 10" width="10" height="10"/);
  assert.match(html(ArrowRightIcon, { size: 10 }), /rotate\(90 5 5\)/);
  // At the xs slot: the 16px drawing and the 12px cut give way to the 10px cut where --_glyph-cut10 is 1.
  const slot = html(InfoIcon, { size: 12 });
  assert.match(slot, /opacity:calc\(\(1 - var\(--_glyph-cut, var\(--area-type-icon-xs-cut, 1\)\)\) \* \(1 - var\(--_glyph-cut10, 0\)\)\)/);
  assert.match(slot, /<g transform="scale\(1.600000\)" style="opacity:var\(--_glyph-cut10, 0\)"><circle cx="4.5"[^>]*stroke-width:calc\(var\(--area-weight-icon, 1\.0625px\) \* 0\.8094\)/);
  // An icon with only a 10px cut: the 16px drawing and the cut.
  assert.match(html(DismissIcon, { size: 12 }), /opacity:calc\(1 - var\(--_glyph-cut10, 0\)\)/);
});

test("third-party ink is credited: source in the metadata, its library's licence in THIRD_PARTY_NOTICES.md", () => {
  const notices = readFileSync(new URL("../THIRD_PARTY_NOTICES.md", import.meta.url), "utf8");
  const credited = icons.filter(i => i.source);
  assert.deepEqual(credited.map(i => i.name).sort(), ["globe", "globe-off"]);
  for (const i of credited) {
    assert.ok(notices.includes(`## ${i.source.library}`), i.name);
    assert.match(notices, new RegExp(`\\| ${i.name} \\|`), `${i.name} listed`);
  }
  assert.deepEqual(icons.find(i => i.name === "globe").source, { library: "fluent", names: ["globe_16_regular", "globe_16_filled", "globe_12_regular"] });
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(pkg.files.includes("THIRD_PARTY_NOTICES.md") && pkg.files.includes("CHANGELOG.md"));
});

test("raw SVGs are plain files: shared stroke on the root, no inline style, no transform, at most 4 decimals, ids unique per file and size", () => {
  const ids = new Map();
  for (const s of [12, 16, 20, 24]) for (const f of readdirSync(`${dist}svg/${s}`)) {
    const file = readFileSync(`${dist}svg/${s}/${f}`, "utf8");
    assert.doesNotMatch(file, /style=|transform=/, `${s}/${f}`);
    assert.doesNotMatch(file, /\d\.\d{5,}/, `${s}/${f}: more than 4 decimals`);
    for (const [, id] of file.matchAll(/ id="([^"]+)"/g)) { assert.ok(!ids.has(id), `${s}/${f}: id ${id} also in ${ids.get(id)}`); ids.set(id, `${s}/${f}`); }
  }
  assert.match(readFileSync(`${dist}svg/16/search.svg`, "utf8"), /^<svg [^>]*stroke="currentColor" stroke-width="1.0625" stroke-linecap="round" stroke-linejoin="round"[^>]*><path d="[^"]+"\/>/);
  assert.match(readFileSync(`${dist}svg/16/arrow-down.svg`, "utf8"), /<path d="M8 2V14M13 9L8 14L3 9"\/>/, "a turn is baked into the path");
});

test("without Area's CSS the outline's line falls back to the token's default, 1.0625px at 16", () => {
  const { SearchIcon } = main;
  assert.match(renderToStaticMarkup(createElement(SearchIcon, { size: 16 })), /stroke-width:var\(--area-weight-icon, 1\.0625px\)/);
});

// filled3/RULES.md rule 1: a filled icon is closed geometry, one nonzero path per line width (filled-geometry.mjs).
const paths = html => [...html.matchAll(/<path d="([^"]+)" fill="currentColor"(?: style="opacity:([^"]+)")?><\/path>/g)].map(m => ({ d: m[1], opacity: m[2] }));
// an opacity switch on --area-type-step, evaluated at a step (max() and calc() as JavaScript)
const shownAt = (opacity, step) => opacity === undefined ? 1 : Function(`return ${opacity.replaceAll("var(--area-type-step, 2)", String(step)).replaceAll("calc(", "(").replaceAll("max(", "Math.max(")}`)();
test("a filled icon is closed geometry: one path with a numeric weight, one per needed line with the token line; no mask, clip path, stroke, transform or id", () => {
  for (const meta of icons) {
    const mod = review[meta.filledComponent] ? review : main;
    for (const props of [{}, { size: 12 }, { size: 20 }, { size: 24 }, { size: 48 }, { weight: 1.5, size: 16 }, { weight: 1.125, size: 20 }]) {
      const html = renderToStaticMarkup(createElement(mod[meta.filledComponent], props)), ps = paths(html);
      assert.match(html, /^<svg [^>]*>(<path d="[^"]+" fill="currentColor"( style="opacity:[^"]+")?><\/path>)+<\/svg>$/, `${meta.name} ${JSON.stringify(props)}`);
      assert.doesNotMatch(html, /mask|clip|stroke|transform| id=|fill-rule/, `${meta.name} ${JSON.stringify(props)}`);
      if (props.weight !== undefined) assert.equal(ps.length, 1, `${meta.name} ${JSON.stringify(props)}: one path`);
      for (let step = 0; step <= 4; step++) assert.equal(ps.reduce((a, p) => a + shownAt(p.opacity, step), 0), 1, `${meta.name} ${JSON.stringify(props)}: one path shown at step ${step}`);
    }
    for (const s of [12, 16, 20, 24]) {
      const file = readFileSync(`${dist}svg/${s}/${meta.name}-filled.svg`, "utf8").trim();
      assert.match(file, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 16 16" width="\d+" height="\d+" fill="none"[^>]*><path d="[^"]+" fill="currentColor"\/><\/svg>$/, `${s}/${meta.name}-filled`);
      assert.doesNotMatch(file, /\.\d{4,}/, `${s}/${meta.name}-filled: at most 3 decimals`);
    }
  }
});
test("a numeric weight draws the master nearest its line; the raw SVGs are Area's 1.0625 line at 12, 16, 20 and 24", () => {
  const { InfoFilledIcon } = main;
  const d = props => paths(renderToStaticMarkup(createElement(InfoFilledIcon, props)))[0].d;
  const file = s => readFileSync(`${dist}svg/${s}/info-filled.svg`, "utf8").match(/ d="([^"]+)"/)[1];
  for (const s of [12, 16, 20, 24]) assert.equal(d({ size: s, weight: 1.0625 }), file(s), `size ${s}`);
  assert.equal(d({ size: 16, weight: 1.245 }), file(12), "a heavier weight takes the master with the nearest line");
});
// The Stroke weight a filled icon follows is the Type size's --area-weight-icon (packages/tokens axes/type-size.ts): at
// every type size, and at the slot and 12–24 px, the path shown draws that line within 5% (measured on the raster; 3.3% by construction).
test("with the token line, the filled path shown at each type size draws --area-weight-icon's line (within 5%)", async () => {
  const { renderSvg } = await import("../scripts/audit/filled/raster.mjs");
  const css = readFileSync(new URL("../../tokens/dist/css/axes.css", import.meta.url), "utf8");
  const typeTokens = [12, 13, 14, 15, 16].map(t => { const block = css.slice(css.indexOf(`[data-area-type="${t}"] {`)); const at = k => block.match(new RegExp(`--area-${k}: ([^;]+);`))[1];
    return { weight: parseFloat(at("weight-icon")), line: Number(at("type-icon-line")), cut: Number(at("type-icon-xs-cut")), step: Number(at("type-step")) }; });
  const { AddCircleFilledIcon } = main;
  const sizeFactor = s => s <= 24 ? Math.pow(s / 16, -0.55) : 0;
  for (const [i, t] of typeTokens.entries()) {
    assert.equal(t.step, i, "type step");
    for (const size of [undefined, 12, 16, 20, 24]) {
      const want = t.weight * (size === undefined ? t.line : size === 12 ? 1 + 0.1717 * t.cut : sizeFactor(size));
      const shown = paths(renderToStaticMarkup(createElement(AddCircleFilledIcon, size ? { size } : {}))).filter(p => shownAt(p.opacity, t.step) === 1);
      assert.equal(shown.length, 1);
      // the plus knockout's vertical arm, across row y 6.5: its white run is the line
      const r = renderSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="${shown[0].d}" fill="currentColor"/></svg>`, { scale: 64 });
      const row = Math.round(6.5 * 64), cov = i => r.data[row * r.w + i];
      let white = 0; for (let x = Math.round(6 * 64); x < Math.round(10 * 64); x++) white += 1 - cov(x);
      const line = white / 64;
      assert.ok(Math.abs(line - want) / want <= 0.05, `type ${12 + i} size ${size}: the knockout is ${line.toFixed(3)}, the line ${want.toFixed(3)}`);
    }
  }
});

test("a ref reaches the svg element (forwardRef, React 18.3 and 19)", () => {
  const { SearchIcon, InfoIcon } = main;
  for (const [C, props] of [[SearchIcon, {}], [InfoIcon, { size: 12 }], [InfoIcon, { size: 10 }]]) {
    let seen = null;
    const ref = { set current(v) { seen = v; }, get current() { return seen; } };
    assert.equal(typeof C.render, "function", "a forwardRef component");
    const el = C.render({ ...props }, ref);
    assert.equal(el.type, "svg");
    assert.equal(el.props.ref ?? el.ref, ref);
  }
});
