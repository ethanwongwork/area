// The rules material.css keeps so a material never takes a part's fill, edge or lift away (audit C7B, 2026-12-30). What
// they paint is measured in pixels by the behaviour suite `materials`.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../styles/src/material.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim().replace(/\s+/g, ' '), body }));
// Splits on commas outside parentheses.
const split = text => { const out = ['']; let depth = 0; for (const ch of text) { depth += ch === '(' ? 1 : ch === ')' ? -1 : 0; if (ch === ',' && !depth) out.push(''); else out[out.length - 1] += ch; } return out.map(part => part.trim()); };
const value = (body, name) => body.match(new RegExp(`(?:^|[;\\s])${name}:\\s*([^;]+)`))?.[1].trim();
/** The parts named in the one `:is(…)` after `[data-area-material]`. */
const parts = rule => split(rule.selector.match(/\[data-area-material\]\)? :is\((.*)\)$/)[1]);
const strokes = rules.filter(rule => value(rule.body, 'background-clip') && rule.selector.startsWith('[data-area-material] :is('));

test('a state of a Button changes its slots, never its background or border (C7B-01)', () => {
  // The gradient stroke draws a Button's fill and edge as image layers: a state that writes the image, the color or the
  // border itself leaves the label on the page.
  const states = rules.filter(rule => /\.area-button/.test(rule.selector) && /:hover|:active/.test(rule.selector));
  assert.equal(states.length, 2, 'the hover and the press rule');
  for (const { selector, body } of states) {
    assert.doesNotMatch(body, /(?:^|[;\s])(?:background|border)[\w-]*\s*:/, `${selector} paints for itself`);
    assert.match(body, /--_m-raw:/); assert.match(body, /--_m-wash:/);
    assert.match(selector, /\[data-inactive\]/, 'an inactive Button takes no hover or press');
  }
  // A disabled, inactive or loading Button drops the material, so it keeps the fill and edge Button gives it.
  assert.equal(strokes.length, 2);
  for (const rule of strokes) assert.match(parts(rule)[0], /^\.area-button:is\(.*\):not\(:where\(:disabled, \[data-disabled\], \[data-inactive\], \[aria-disabled="true"\]\)\)$/);
});

test('every image layer of the gradient stroke has its own clip (C7B-01)', () => {
  const image = split(value(strokes[0].body, 'background-image'));
  assert.deepEqual(image.slice(0, 2), ['var(--_m-image)', 'var(--_m-wash, none)']);
  // `--_m-image` is four paints (axes/material.ts); a shorter list of clips repeats and moves the edge's onto the fill.
  for (const rule of strokes) assert.equal(split(value(rule.body, 'background-clip')).length, 4 + image.length - 1);
  assert.equal(split(value(rules.find(rule => /:active/.test(rule.selector) && /\.area-button/.test(rule.selector)).body, '--_m-image')).length, 4, 'a press turns all four off');
});

test('the gradient stroke is drawn in the border, over the edge, never under the fill (GLOW-STROKE)', () => {
  const image = split(value(strokes[0].body, 'background-image'));
  assert.deepEqual(image.slice(-2), ['var(--_m-stroke-image)', 'linear-gradient(var(--_m-frame), var(--_m-frame))']);
  assert.deepEqual(strokes.map(rule => split(value(rule.body, 'background-clip')).slice(-3)), [['padding-box', 'border-box', 'border-box'], ['padding-box', 'border-area', 'border-area']]);
});

test('every see-through part steps its quiet words, whatever group it is in (C7B-03)', () => {
  const see = rules.find(rule => rule.body.includes('--_m-see-light:'));
  const listed = see.selector;
  for (const rule of rules.filter(rule => rule.body.includes('--_m-alpha-light: var(--area-material-'))) for (const part of split(rule.selector.match(/^:where\(\[data-area-material\]\) (?::is\((.*)\)|(.*))$/).slice(1).find(Boolean))) assert.ok(listed.includes(part), part);
});

test('the surface Toolbar is a floating surface, not chrome (C7B-02)', () => {
  const group = name => rules.find(rule => rule.body.includes(`--_m-image: var(--area-material-${name}-image)`));
  assert.ok(parts(group('overlays')).includes('.area-toolbar--surface'));
  assert.ok(!group('chrome').selector.includes('.area-toolbar'));
  for (const rule of rules.filter(rule => rule.selector.includes('.area-toolbar--surface'))) assert.equal(value(rule.body, 'box-shadow'), undefined, `${rule.selector} replaces its edge and lift`);
});

test('the gradient stroke lists every overlay with a border, on the group\'s frame (C7B-05)', () => {
  const overlays = parts(rules.find(rule => rule.body.includes('--_m-image: var(--area-material-overlays-image)')));
  // These two draw their edge as an inset ring and have no border.
  const bordered = overlays.filter(part => !['.area-toolbar--surface', '.area-video-player__surface'].includes(part)).sort();
  for (const rule of strokes) assert.deepEqual(parts(rule).filter(part => !/^\.area-(button|card)(?![\w-])/.test(part)).sort(), bordered);
  // A list opened from a field sits inside it, where `--_border` is the field's.
  for (const rule of strokes) assert.equal(value(rule.body, '--_m-frame'), undefined);
});
