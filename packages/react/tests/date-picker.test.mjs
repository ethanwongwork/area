import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { DatePicker } from '../dist/modules/index.js';

// quality 2026-12-11, R5: the server render never reads today's date, so a server and a browser on either side of
// midnight or a time zone render the same markup and hydration holds (Calendar's pattern: today is read after mount).
const RealDate = Date;
const renderOn = (iso, props) => {
  const fixed = new RealDate(`${iso}T12:00:00`).getTime();
  globalThis.Date = class extends RealDate { constructor(...args) { super(...(args.length ? args : [fixed])); } static now() { return fixed; } };
  try { return renderToString(h(DatePicker, { 'aria-label': 'Date', defaultOpen: false, ...props })); } finally { globalThis.Date = RealDate; }
};

test('Date picker renders the same markup whatever the date', () => {
  const before = renderOn('2026-12-31');
  assert.equal(renderOn('2027-01-01'), before);
  // The typed field's example date waits for the browser: no placeholder on the server.
  assert.match(before, /<input class="area-input__control" aria-label="Date" value=""\/>/);
});

test('a given today still names the typed field\'s example date', () => {
  assert.match(renderOn('2027-01-01', { today: '2026-10-05' }), /placeholder="October 5, 2026"/);
});
