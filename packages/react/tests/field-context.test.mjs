import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h, forwardRef } from 'react';
import { renderToString as render } from 'react-dom/server';
import { Combobox, Field, fieldControl, Input, Tooltip, useFieldControl } from '../dist/modules/index.js';

// quality 2026-12-11, A2: Field reaches Area's controls through a context (field-context.ts), and clones only a child
// that doesn't read it. Every existing Field demo renders the same HTML as with the clone (checked when it was built).
const ids = html => [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);

test('an Area control reads its field from context and renders as the clone did', () => {
  const html = render(h(Field, { label: 'Label', description: 'Description', error: 'Error', required: true }, h(Input, { 'aria-describedby': 'own' })));
  assert.match(html, /<input[^>]* aria-describedby="own area-field-[^"]*-description area-field-[^"]*-validation"/);
  assert.match(html, /<input[^>]* aria-invalid="true"/);
  assert.match(html, /<input[^>]* required=""/);
  assert.match(html, /<input[^>]* id="(area-field-[^"]+)"[^>]* aria-labelledby="\1-label"/);
});

test('a control inside a Tooltip is still named by the label; the Tooltip gets none of it', () => {
  const html = render(h(Field, { label: 'Label', description: 'Description' }, h(Tooltip, { trigger: h(Input, {}) }, 'Tip')));
  const [, input] = html.match(/(<input[^>]*>)/);
  assert.match(input, /id="(area-field-[^"]+)"/);
  assert.match(input, /aria-labelledby="area-field-[^"]+-label"/);
  assert.match(input, /aria-describedby="[^"]*area-field-[^"]+-description/);
  assert.doesNotMatch(html.match(/<div[^>]*role="tooltip"[^>]*>/)[0], /area-field/);
});

test('a second control of the same kind beside it is not the field\'s control', () => {
  const html = render(h(Field, { label: 'Label' }, h(Input, {}), h(Input, { placeholder: 'Other' })));
  assert.equal(ids(html).filter(id => /^area-field-[^-]+$/.test(id) || /^area-field-_[^"]*_$/.test(id)).length, 1);
  assert.doesNotMatch(html.match(/<input[^>]*placeholder="Other"[^>]*>/)[0], /aria-labelledby/);
});

test('a control\'s own inner controls never take the field\'s id too (Combobox renders an Input)', () => {
  const html = render(h(Field, { label: 'Label' }, h(Combobox, { items: [{ value: 'a', label: 'Option' }] })));
  const all = ids(html);
  assert.equal(new Set(all).size, all.length, `duplicate ids: ${all}`);
  assert.match(html, /<input[^>]* id="(area-field-[^"]+)"[^>]* aria-labelledby="\1-label"|<input[^>]* aria-labelledby="(area-field-[^"]+)-label"[^>]* id="\2"/);
});

test('a child that does not read the context is cloned, as before', () => {
  const html = render(h(Field, { label: 'Label', error: 'Error' }, h('select', {}, h('option', {}, 'Option'))));
  assert.match(html, /<select id="(area-field-[^"]+)" aria-labelledby="\1-label" aria-describedby="\1-validation" aria-errormessage="\1-validation" aria-invalid="true" data-validation-status="error">/);
});

test('an app\'s own control opts in with fieldControl and useFieldControl', () => {
  const Mine = fieldControl(forwardRef(function Mine(props, ref) {
    const merged = useFieldControl(Mine, props);
    return h('span', { ref, 'data-mine': '' }, h('input', merged));
  }));
  const html = render(h(Field, { label: 'Label', disabled: true }, h(Mine, {})));
  assert.match(html, /<span data-mine=""><input id="(area-field-[^"]+)" aria-labelledby="\1-label" disabled=""/);
});
