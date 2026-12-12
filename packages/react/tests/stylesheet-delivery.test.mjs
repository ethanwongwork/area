// The published stylesheet as a consumer meets it (docs/research/quality-2026-12-11/technical.md, S1, S2, C7.2):
// Area's reset keeps off the page's own elements, the fonts ship in the package, and a minified copy sits beside it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';

const dist = new URL('../../styles/dist/', import.meta.url);
const raw = readFileSync(new URL('area.css', dist), 'utf8');
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
const pkg = JSON.parse(readFileSync(new URL('../../styles/package.json', import.meta.url), 'utf8'));

// Every rule whose body takes the outline off, with its selector list split.
const outlineNone = [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)]
  .filter(([, , body]) => /(^|;)\s*outline\s*:\s*(none|0)\s*(;|$)/.test(body))
  .flatMap(([, selector]) => selector.split(/,(?![^(]*\))/).map(s => s.trim().replace(/\s+/g, ' ')));

test('S1: no page-wide :focus-visible reset; the outline comes off only elements Area rings', () => {
  const unscoped = outlineNone.filter(s => /^(\*|:root|html|body)?\s*:focus-visible$|^:where\(\s*\*\s*\):focus-visible$|^\*:focus-visible$/.test(s));
  assert.deepEqual(unscoped, [], 'a page-wide `:focus-visible { outline: none }` hides the focus ring of every consumer element (WCAG 2.4.7)');
  // Any rule that drops the outline on :focus-visible names an Area class in its subject or its :where() scope.
  const loose = outlineNone.filter(s => s.includes(':focus-visible') && !/area-/.test(s));
  assert.deepEqual(loose, [], `rules take the outline off focused elements that carry no Area class: ${loose.join(' | ')}`);
  const reset = outlineNone.find(s => s.startsWith(':where(') && s.endsWith(':focus-visible'));
  assert.ok(reset, 'the reset keeps a scoped :focus-visible rule, so Area parts do not double their ring');
  assert.match(reset, /\[class\^="area-"\]/, 'the scoped reset reaches elements whose class list starts with an Area class');
  assert.match(reset, /\[class\*=" area-"\]/, 'the scoped reset reaches elements with an Area class later in the list');
  assert.doesNotMatch(reset, /\[class\*="area-"\]/, 'an unanchored [class*="area-"] would match a page class such as "my-area-x"');
});

test('S2: Geist ships in the package; the stylesheet makes no third-party request', () => {
  assert.doesNotMatch(raw, /jsdelivr|fonts\.googleapis|fonts\.gstatic/, 'dist/area.css names a font CDN');
  assert.doesNotMatch(css, /url\(\s*["']?(https?:)?\/\//i, 'dist/area.css has a remote url()');
  const urls = [...css.matchAll(/@font-face\s*\{[^}]*?url\(\s*["']?([^"')]+)["']?\s*\)/g)].map(m => m[1]);
  assert.deepEqual(urls.sort(), ['./fonts/geist/Geist-Variable.woff2', './fonts/geist/GeistMono-Variable.woff2']);
  for (const url of urls) {
    const file = new URL(url, dist);
    assert.ok(existsSync(file), `${url} is not in dist`);
    assert.equal(readFileSync(file).subarray(0, 4).toString('latin1'), 'wOF2', `${url} is not a woff2 file`);
  }
  assert.match(readFileSync(new URL('fonts/geist/LICENSE.txt', dist), 'utf8'), /SIL OPEN FONT LICENSE/i, 'the OFL travels with the fonts');
  assert.equal(pkg.exports['./fonts/*'], './dist/fonts/*');
  assert.ok(pkg.files.includes('dist'), 'dist (and its fonts) is published');
});

test('C7.2: a minified area.min.css sits beside area.css with the same features', () => {
  assert.equal(pkg.exports['./area.min.css'], './dist/area.min.css');
  const min = readFileSync(new URL('area.min.css', dist), 'utf8');
  assert.ok(statSync(new URL('area.min.css', dist)).size < statSync(new URL('area.css', dist)).size * 0.85, 'area.min.css is not smaller');
  const count = (s, re) => (s.match(re) ?? []).length;
  for (const re of [/@layer\b/g, /@scope\b/g, /@property\b/g, /@supports\b/g, /@media\b/g, /@container\b/g, /@keyframes\b/g, /@font-face\b/g, /light-dark\(/g, /text-box(-trim|-edge)?\s*:/g, /:focus-visible/g])
    assert.equal(count(min, re), count(css, re), `area.min.css changed the count of ${re.source}`);
  assert.ok(min.startsWith('@layer area.reset,area.tokens,'), 'the layer order statement comes first');
});
