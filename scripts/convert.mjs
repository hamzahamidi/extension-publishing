import { posix } from 'node:path';
import { ACTIONS, BASE, OWNER } from '../site.config.mjs';

const github = (repo, kind, path) => `https://github.com/${OWNER}/${repo}/${kind}/main/${path}`;
const page = (dir, file, hash) => `${BASE}/${dir}/${file === 'README.md' ? '' : `${file.replace(/\.md$/, '')}/`}${hash}`;

export function rewriteUrl(url, action, files) {
  const own = /^https:\/\/github\.com\/([\w-]+)\/([\w-]+)\/blob\/main\/docs\/([\w-]+\.md)(#.*)?$/.exec(url);
  if (own) {
    const target = ACTIONS.find((each) => each.repo === own[2]);
    return target && own[1] === OWNER ? page(target.dir, own[3], own[4] ?? '') : url;
  }
  if (/^[a-z]+:/i.test(url) || url.startsWith('#')) return url;
  const [path, fragment] = url.split('#');
  const hash = fragment === undefined ? '' : `#${fragment}`;
  const target = posix.normalize(posix.join('docs', path));
  if (target === 'README.md' && (hash === '#inputs' || hash === '#outputs')) return `${BASE}/${action.dir}/reference/${hash}`;
  if (target.startsWith('docs/')) {
    const file = target.slice('docs/'.length);
    if (!files.includes(file)) throw new Error(`${action.repo}: link to a missing page, ${url}`);
    return page(action.dir, file, hash);
  }
  return github(action.repo, 'blob', target) + hash;
}

export function rewriteLinks(markdown, action, files) {
  return markdown
    .split(/(^[ ]*```[\s\S]*?^[ ]*```$)/m)
    .map((part, index) => (index % 2 ? part : part.replace(/\]\(([^)\s]+)\)/g, (_, url) => `](${rewriteUrl(url, action, files)})`)))
    .join('');
}

export function convertPage(source, file, action, files) {
  const match = /^# (.+)\n\n([^\n]+)\n([\s\S]*)$/.exec(source.replace(/\r\n/g, '\n'));
  if (!match) throw new Error(`${action.repo}/docs/${file} must start with a title and a one-line summary`);
  const [, title, lead, rest] = match;
  const description = lead.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  const footer = /\n[^\n]*README\.md#inputs[^\n]*\n*$/;
  const body = file === 'README.md' ? rest.replace(footer, '').trimEnd() + '\n- [Inputs and outputs](../README.md#inputs): every input and output of the newest release\n' : rest;
  const front = { title, description, editUrl: github(action.repo, 'edit', `docs/${file}`) };
  return { title, description, markdown: `${frontmatter(front)}\n${rewriteLinks(`${lead}\n${body}`, action, files)}` };
}

export const frontmatter = (fields) => `---\n${Object.entries(fields).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n')}\n---\n`;

export function pageOrder(index, files) {
  const listed = [...index.matchAll(/^- \[[^\]]+\]\(([\w-]+\.md)\)/gm)].map((match) => match[1]);
  const missing = files.filter((file) => file !== 'README.md' && !listed.includes(file));
  if (missing.length) throw new Error(`docs/README.md does not list ${missing.join(', ')}`);
  return listed;
}

const cell = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().replace(/\\/g, '\\\\').replace(/([|<>{}*_[\]])/g, '\\$1');
const code = (value) => (value === undefined || value === '' ? '' : `\`${value}\``);

export function referenceTables(action) {
  const inputs = Object.entries(action.inputs ?? {}).map(([name, input]) => `| ${code(name)} | ${input.required === true || input.required === 'true' ? 'yes' : 'no'} | ${code(input.default)} | ${cell(input.description)} |`);
  const outputs = Object.entries(action.outputs ?? {}).map(([name, output]) => `| ${code(name)} | ${cell(output.description)} |`);
  return { inputs: ['| Input | Required | Default | Description |', '| --- | --- | --- | --- |', ...inputs].join('\n'), outputs: ['| Output | Description |', '| --- | --- |', ...outputs].join('\n') };
}

export function newestRelease(tags) {
  const versions = tags.map((tag) => /^v(\d+)\.(\d+)\.(\d+)$/.exec(tag)).filter(Boolean);
  versions.sort((a, b) => b[1] - a[1] || b[2] - a[2] || b[3] - a[3]);
  if (!versions[0]) throw new Error('no release tag found');
  return versions[0][0];
}
