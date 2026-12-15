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

// The body of the block that opens at `at` (the index of its `{`), its braces balanced.
const blockAt = (text, at) => { let depth = 0; for (let i = at; i < text.length; i++) { if (text[i] === '{') depth++; else if (text[i] === '}' && --depth === 0) return text.slice(at + 1, i); } throw new Error('unbalanced block'); };
const squash = text => text.replace(/\s+/g, ' ').trim();

test('S3: every @scope block has an unscoped copy, so a browser without @scope keeps the ground', () => {
  const scopes = [...css.matchAll(/@scope\s*\(([^{]*)\)\s*\{/g)].map(m => ({ prelude: squash(m[1]), body: squash(blockAt(css, m.index + m[0].length - 1)) }));
  assert.equal(scopes.length, 7, 'the seven grounds of layers.css');
  for (const scope of scopes) {
    // The copy: the same selector list under :where(), so it adds no weight, holding the same settings and declarations.
    const copies = [...css.matchAll(/:where\(([^{]*)\)\s*\{/g)].filter(m => squash(m[1]) === scope.prelude)
      .map(m => squash(blockAt(css, m.index + m[0].length - 1)));
    assert.ok(copies.includes(scope.body), `@scope (${scope.prelude.slice(0, 60)}…) has no unscoped :where() copy with the same rules`);
  }
  // No @scope outside those: one with a `to` limit or inside another at-rule would need its own copy.
  assert.equal((css.match(/@scope\b/g) ?? []).length, scopes.length);
  assert.doesNotMatch(css, /@scope[^{]*\)\s*to\s*\(/, 'a scope limit has no unscoped equivalent');
});

test('S3: the support floor is stated once and repeated in the packages', () => {
  const architecture = readFileSync(new URL('../../../docs/ARCHITECTURE.md', import.meta.url), 'utf8');
  assert.match(architecture, /### Browser support[\s\S]*?\| Chrome, Edge \| 125 \|[\s\S]*?\| Safari, iOS Safari \| 18 \|[\s\S]*?\| Firefox \| 146 \|/);
  for (const name of ['tokens', 'styles', 'react']) {
    const manifest = JSON.parse(readFileSync(new URL(`../../${name}/package.json`, import.meta.url), 'utf8'));
    assert.deepEqual(manifest.browserslist, ['chrome >= 125', 'edge >= 125', 'safari >= 18', 'ios_saf >= 18', 'firefox >= 146'], `@area/${name} browserslist`);
    const readme = readFileSync(new URL(`../../${name}/README.md`, import.meta.url), 'utf8');
    assert.match(readme, /Chrome and Edge 125, Safari 18 and Firefox 146/, `@area/${name} README states the floor`);
  }
});

test('S4: print rules, in their own layer, only under @media print', () => {
  const order = /^@layer ([^;]+);/m.exec(raw)?.[1].split(',').map(s => s.trim());
  assert.ok(order.indexOf('area.print') > order.indexOf('area.utilities') && order.indexOf('area.print') < order.indexOf('area.overrides'), `area.print sits after utilities and before overrides: ${order}`);
  const layers = [...css.matchAll(/@layer area\.print\s*\{/g)];
  assert.equal(layers.length, 1, 'one area.print block');
  const print = blockAt(css, layers[0].index + layers[0][0].length - 1);
  assert.match(print.trim(), /^@media print\s*\{/, 'the print layer holds only @media print');
  assert.equal(squash(print).replace(/^@media print \{/, '').includes('@media'), false);
  const rules = [...print.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: squash(selector), body: squash(body) }));
  const find = (re, decl) => rules.find(rule => re.test(rule.selector) && rule.body.includes(decl));
  assert.ok(find(/\[data-area-theme\]/, 'color-scheme: light'), 'every theme scope prints light');
  assert.ok(find(/body/, 'background-color: #fff') && find(/body/, 'color: #000'), 'the page prints black on white');
  const hidden = rules.find(rule => rule.body === 'display: none;');
  for (const part of ['.area-tooltip', '.area-popover', '.area-menu', '.area-dialog', '.area-toast', '.area-toaster', '.area-scroll-area__scrollbar', '.area-scroll-to-latest'])
    assert.ok(hidden?.selector.includes(part + ',') || hidden?.selector.includes(part + ')'), `${part} is not hidden on paper`);
  assert.ok(find(/\[class\^="area-"\]/, 'box-shadow: none'), 'surfaces keep their shadows on paper');
  assert.ok(find(/\.area-scroll-area__viewport/, 'overflow: visible'), 'a scroll area is cut at its edge on paper');
  assert.ok(find(/a\.area-link\[href\^="http"\]/, 'content: " (" attr(href) ")"'), 'a link to another address loses it on paper');
  // Every selector has no weight, so a page's own print rules win without a fight.
  for (const rule of rules) for (const part of rule.selector.split(/,(?![^(]*\))/)) assert.match(part.trim(), /^:where\(/, `${part.trim()} adds weight`);
  // Nothing in it reaches the screen: outside the layer, no rule of Area's mentions print.
  assert.equal((css.match(/@media print/g) ?? []).length, 1, 'print rules outside area.print');
});
