import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeRefs, setRef } from '../dist/modules/components/merge-refs.js';

// quality 2026-12-11, A3: one merge for every component, function and object refs, React 18.3 and 19 semantics.
test('mergeRefs sets object and function refs, and null on detach (React 18.3)', () => {
  const object = { current: null };
  const calls = [];
  const merged = mergeRefs(object, node => { calls.push(node); }, null, undefined);
  const node = { id: 'n' };
  assert.equal(merged(node), undefined, 'no cleanup when no ref returns one: React 18.3 and 19 call it with null');
  assert.equal(object.current, node);
  merged(null);
  assert.equal(object.current, null);
  assert.deepEqual(calls, [node, null]);
});

test('a React 19 cleanup from a callback ref is returned and runs; the other refs are set to null', () => {
  const object = { current: null };
  const log = [];
  const merged = mergeRefs(object, node => { log.push(['set', node?.id]); return () => log.push(['cleanup']); }, node => { log.push(['plain', node?.id]); });
  const cleanup = merged({ id: 'n' });
  assert.equal(typeof cleanup, 'function');
  cleanup();
  assert.equal(object.current, null);
  assert.deepEqual(log, [['set', 'n'], ['plain', 'n'], ['cleanup'], ['plain', undefined]]);
});

test('setRef ignores an empty ref and returns only a function cleanup', () => {
  assert.equal(setRef(null, 1), undefined);
  assert.equal(setRef(() => 5, 1), undefined);
});
