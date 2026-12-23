import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { glyphs } from '../src/components/glyphs.ts';

// A mark drawn in CSS is the icon it stands for (review of 2026-12-22, I-01, I-02, I-14; SF-55). A data-URI can't import a
// glyph, so its path is a copy, and Select's check stayed on an old drawing after the set moved. icon-weight.test.mjs holds
// the line's steps between types; this holds the drawing itself and its line at type 13.
const css = file => readFileSync(new URL(`../../styles/src/components/${file}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const axes = readFileSync(new URL('../../tokens/dist/css/axes.css', import.meta.url), 'utf8');
const WEIGHT = Number(axes.match(/\[data-area-type="13"\]\s*\{[^}]*?--area-weight-icon:\s*([\d.]+)px/)[1]);

/** Every drawing of a private property, in sheet order (the first is type 13's): its box, path and line. */
const marks = (file, prop) => [...css(file).matchAll(new RegExp(`${prop}:\\s*url\\("([^"]+)"\\)`, 'g'))].map(([, svg]) => ({
  box: Number(svg.match(/viewBox='0 0 (\d+) /)[1]), d: svg.match(/ d='([^']+)'/)[1], line: Number(svg.match(/stroke-width='([\d.]+)'/)[1]),
}));

for (const [prop, glyph] of [['--_checkmark', 'check'], ['--_chevron', 'chevron-down']]) {
  test(`Select's ${prop} is Area's ${glyph}, at the icon weight`, () => {
    const drawn = marks('select.css', prop);
    assert.ok(drawn.length >= 5, 'one drawing per type step');
    for (const mark of drawn) assert.deepEqual([mark.d], [...glyphs[glyph]], 'copy the path from glyphs.ts');
    assert.equal(drawn[0].line, WEIGHT, 'the line at type 13 is --area-weight-icon');
  });
}

// The check inside a box is one mark: Checkbox's, measured (D-34, owner 2026-12-22), heavier than Area's icons because a
// boxed check at the icon weight has about a quarter less ink at 1×. The larger box draws the same mark a step up.
const BOXED = { box: 16, d: 'M5 8.5l2 2 4-5', line: 1.5 };

test('Checkbox draws the boxed check', () => {
  const drawn = marks('choice.css', '--_check');
  assert.deepEqual(drawn[0], BOXED);
  for (const mark of drawn) assert.equal(mark.d, mark.box === 16 ? BOXED.d : 'M6.5 10.5l2.5 2.5 4.5-6');
});

// Waiting: asked for in the owner's decision D-34 and needs an edit to plan.css. Drop the `todo` with the fix.
test("Plan's done step draws the boxed check", { todo: "plan.css still draws M5.5 8.25l1.75 1.75 3.25-4 at 1.25 (I-02, D-34)" }, () => {
  assert.deepEqual(marks('plan.css', '--_plan-tick')[0], BOXED);
});
test("Tree view's checkbox draws the boxed check", () => {
  const source = readFileSync(new URL('../src/components/TreeView.tsx', import.meta.url), 'utf8');
  assert.ok(!source.includes('name="check-inset"'));
  assert.ok(source.includes(`viewBox="0 0 ${BOXED.box} ${BOXED.box}"`) && source.includes(`d="${BOXED.d}"`));
  const [, weight, times, over] = css('tree-view.css').match(/stroke-width: calc\(var\((--area-weight-icon)\) \* (\d+) \/ (\d+)\)/);
  assert.equal(weight, '--area-weight-icon');
  assert.equal(WEIGHT * times / over, BOXED.line, 'the line at type 13');
});
