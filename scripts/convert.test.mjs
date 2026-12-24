import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACTIONS } from '../site.config.mjs';
import { convertPage, newestRelease, pageOrder, referenceTables, rewriteLinks, rewriteUrl } from './convert.mjs';

const chrome = ACTIONS[0];
const files = ['README.md', 'publish.md', 'faq.md'];
const url = (value) => rewriteUrl(value, chrome, files);

test('links between pages stay on the site', () => {
  assert.equal(url('publish.md#before-you-start'), '/extension-publishing/chrome/publish/#before-you-start');
  assert.equal(url('README.md'), '/extension-publishing/chrome/');
  assert.equal(url('../README.md#inputs'), '/extension-publishing/chrome/reference/#inputs');
  assert.equal(url('https://github.com/hamzahamidi/publish-to-edge-add-ons/blob/main/docs/credentials.md#storing-them'), '/extension-publishing/edge/credentials/#storing-them');
});

test('links to code and other sites leave the site', () => {
  assert.equal(url('../src/main.ts'), 'https://github.com/hamzahamidi/publish-to-chrome-web-store/blob/main/src/main.ts');
  assert.equal(url('../README.md#development'), 'https://github.com/hamzahamidi/publish-to-chrome-web-store/blob/main/README.md#development');
  assert.equal(url('https://example.com/a'), 'https://example.com/a');
});

test('a link to a missing page stops the build', () => assert.throws(() => url('gone.md'), /missing page/));

test('code blocks are left alone', () => {
  const block = '```yaml\n# [x](publish.md)\n```';
  assert.equal(rewriteLinks(`[x](publish.md)\n\n${block}`, chrome, files), `[x](/extension-publishing/chrome/publish/)\n\n${block}`);
});

test('the title and summary become frontmatter', () => {
  const page = convertPage('# Title: one\n\nA [linked](faq.md) summary.\n\nBody.\n', 'publish.md', chrome, files);
  assert.equal(page.description, 'A linked summary.');
  assert.match(page.markdown, /^---\ntitle: "Title: one"\n/);
  assert.match(page.markdown, /\nA \[linked\]\(\/extension-publishing\/chrome\/faq\/\) summary\.\n\nBody\.\n$/);
});

test('every page must be listed in docs/README.md', () => {
  assert.deepEqual(pageOrder('- [B](faq.md): b\n- [A](publish.md): a\n', files), ['faq.md', 'publish.md']);
  assert.throws(() => pageOrder('- [B](faq.md): b\n', files), /publish\.md/);
});

test('the newest stable release is chosen by number', () => {
  assert.equal(newestRelease(['v1', 'v1.9.0', 'v1.10.0', 'v2.0.0-rc.1']), 'v1.10.0');
});

test('reference tables escape cell and HTML syntax', () => {
  const { inputs } = referenceTables({ inputs: { zip: { required: true, description: 'a | b <c>\nnext' } } });
  assert.match(inputs, /\| `zip` \| yes \|  \| a \\\| b \\<c\\> next \|/);
});
