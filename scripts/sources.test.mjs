import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changedSources, parseRefs } from './sources.mjs';

const refs = (commit, ...tags) => [`${commit}\trefs/heads/main`, ...tags.map((tag) => `f00\trefs/tags/${tag}`)].join('\n') + '\n';

test('reads the main commit and the newest release', () => {
  assert.deepEqual(parseRefs(refs('abc', 'v1', 'v1.2.0', 'v1.10.0')), { commit: 'abc', release: 'v1.10.0' });
  assert.throws(() => parseRefs('f00\trefs/tags/v1.0.0\n'), /no main branch/);
});

test('a new commit, a new release or a first build counts as a change', () => {
  const published = { a: { commit: '1', release: 'v1.0.0' }, b: { commit: '2', release: 'v1.0.0' } };
  assert.deepEqual(changedSources(published, published), []);
  assert.deepEqual(changedSources({ ...published, a: { commit: '9', release: 'v1.0.0' } }, published), ['a']);
  assert.deepEqual(changedSources({ ...published, b: { commit: '2', release: 'v1.1.0' } }, published), ['b']);
  assert.deepEqual(changedSources(published, undefined), ['a', 'b']);
});
