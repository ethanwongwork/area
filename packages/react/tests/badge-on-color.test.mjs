import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToString as render } from 'react-dom/server';
import { Badge, Button, Code, Token } from '../dist/modules/index.js';

// docs/specs/badge.md (2026-10-15): Badge overColor is Code's on-colour chip. `onColor` is its
// deprecated alias in all four families (D-51, 2026-12-22).
test('overColor adds the on-color modifier beside the variant', () => {
  assert.match(render(h(Badge, { overColor: true, size: 'sm' }, 'AA · 4.61')), /class="area-badge area-badge--soft area-badge--neutral area-badge--sm area-badge--on-color"/);
  assert.doesNotMatch(render(h(Badge, null, 'Draft')), /on-color/);
});
for (const [name, Part] of Object.entries({ Badge, Button, Code, Token })) test(`${name}: overColor, and onColor as its alias`, () => {
  const on = props => /--on-color/.test(render(h(Part, props, 'x')).match(/class="[^"]*"/)[0]);
  assert.ok(on({ overColor: true }) && on({ onColor: true }));
  assert.ok(!on({ onColor: true, overColor: false }) && !on({}));
});
test("an on-color Button's plates darken under a light ink and keep a dark one's (C7B-04)", () => {
  const css = readFileSync(new URL('../../styles/dist/area.css', import.meta.url), 'utf8');
  const rule = css.match(/\.area-button\.area-button--on-color \{([^}]*)\}/)?.[1] ?? '';
  for (const [slot, alpha] of [['hover', '0.12'], ['active', '0.2']]) {
    const plate = rule.match(new RegExp(`--_bg-${slot}: oklch\\(from currentcolor (.*) h / ([\\d.]+)\\);`));
    assert.equal(plate?.[2], alpha);
    // Lightness and chroma times 0 for an ink lighter than 0.6, so white gets black; times 1 for a darker one.
    assert.equal(plate[1], ['l', 'c'].map(channel => `calc(${channel} * clamp(0, (0.6 - l) * 100, 1))`).join(' '));
  }
});
test('the on-color paint is one colour: the ink, and a line of it with no plate', () => {
  const css = readFileSync(new URL('../../styles/dist/area.css', import.meta.url), 'utf8');
  const rule = css.match(/\.area-badge--on-color \{([^}]*)\}/)?.[1] ?? '';
  assert.match(rule, /--_fg: currentcolor/);
  assert.match(rule, /--_bg: transparent/);
  assert.match(rule, /--_bg-hover: transparent/);
  // 20% of the ink, 80% under increased contrast (C5B-31).
  assert.match(rule, /--_border: color-mix\(in oklab, currentcolor calc\(20% \+ 60% \* var\(--area-contrast-more\)\), transparent\)/);
});
