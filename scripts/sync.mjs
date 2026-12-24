import { execFile } from 'node:child_process';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { parse } from 'yaml';
import { ACTIONS, BASE, ORIGIN, OWNER } from '../site.config.mjs';
import { convertPage, frontmatter, newestRelease, pageOrder, referenceTables } from './convert.mjs';

const run = promisify(execFile);
const root = new URL('..', import.meta.url).pathname;
const ref = process.env.DOCS_REF || 'main';
const local = process.env.DOCS_SOURCES;
const git = async (...args) => (await run('git', args)).stdout;

async function sync(action) {
  const url = `https://github.com/${OWNER}/${action.repo}.git`;
  const checkout = local ? join(local, action.repo) : join(root, '.sources', action.repo);
  if (!local) {
    await rm(checkout, { recursive: true, force: true });
    await git('clone', '--quiet', '--depth', '1', '--branch', ref, url, checkout);
  }
  const tags = (await git('ls-remote', '--tags', '--refs', url)).trim().split('\n').map((line) => line.split('refs/tags/')[1]);
  const release = newestRelease(tags);
  await git('-C', checkout, 'fetch', '--quiet', '--depth', '1', url, `refs/tags/${release}`);
  const released = async (path) => parse(await git('-C', checkout, 'show', `FETCH_HEAD:${path}`));

  const commit = (await git('-C', checkout, 'rev-parse', 'HEAD')).trim();

  const files = (await readdir(join(checkout, 'docs'))).filter((file) => file.endsWith('.md'));
  const read = (file) => readFile(join(checkout, 'docs', file), 'utf8');
  const order = pageOrder(await read('README.md'), files);
  const out = join(root, 'src/content/docs', action.dir);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });

  const pages = [];
  for (const file of ['README.md', ...order]) {
    const page = convertPage(await read(file), file, action, files);
    const slug = file === 'README.md' ? action.dir : `${action.dir}/${file.replace(/\.md$/, '')}`;
    await writeFile(join(out, file === 'README.md' ? 'index.md' : file), page.markdown);
    pages.push({ slug, ...page });
  }

  const main = referenceTables(await released('action.yml'));
  const title = `${action.label} inputs and outputs`;
  const description = `Every input and output of ${action.repo} ${release}.`;
  let markdown = `Read from \`action.yml\` of [${release}](https://github.com/${OWNER}/${action.repo}/releases/tag/${release}), the newest release.\n\n## Inputs\n\n${main.inputs}\n\n## Outputs\n\n${main.outputs}\n`;
  for (const name of action.extra) {
    const extra = referenceTables(await released(`${name}/action.yml`));
    markdown += `\n## The ${name} action: inputs\n\n${extra.inputs}\n\n## The ${name} action: outputs\n\n${extra.outputs}\n`;
  }
  const reference = `${frontmatter({ title, description, editUrl: false, tableOfContents: { maxHeadingLevel: 2 } })}\n${markdown}`;
  await writeFile(join(out, 'reference.md'), reference);
  pages.push({ slug: `${action.dir}/reference`, title, description, markdown: reference });
  return { action, commit, release, pages };
}

const results = await Promise.all(ACTIONS.map(sync));
await mkdir(join(root, 'src/generated'), { recursive: true });
await writeFile(
  join(root, 'src/generated/sidebar.json'),
  JSON.stringify(results.map(({ action, pages }) => ({ label: action.label, collapsed: true, items: pages.map((page, index) => ({ slug: page.slug, label: index === 0 ? 'Overview' : page.slug.endsWith('/reference') ? 'Inputs and outputs' : page.title })) })), null, 2),
);

await writeFile(join(root, 'public/sources.json'), `${JSON.stringify(Object.fromEntries(results.map(({ action, commit, release }) => [action.repo, { commit, release }])), null, 2)}\n`);

const intro = '# Browser extension publishing with GitHub Actions\n\n> Documentation for four GitHub Actions that publish extension updates to the Chrome Web Store, Firefox Add-ons and Microsoft Edge Add-ons.\n\nChrome accepts a short-lived token through GitHub OIDC. Firefox and Edge accept only stored API credentials.\n';
const link = (page) => `${ORIGIN}${BASE}/${page.slug}/`;
await writeFile(join(root, 'public/llms.txt'), `${intro}\n${results.map(({ action, pages }) => `## ${action.label}\n\n${pages.map((page) => `- [${page.title}](${link(page)}): ${page.description}`).join('\n')}\n`).join('\n')}\n## Full text\n\n- [llms-full.txt](${ORIGIN}${BASE}/llms-full.txt): every page in one file\n`);
await writeFile(join(root, 'public/llms-full.txt'), `${intro}\n${results.flatMap(({ pages }) => pages.map((page) => `# ${page.title}\n\nSource: ${link(page)}\n\n${page.markdown.replace(/^---\n[\s\S]*?\n---\n+/, '').replaceAll(`](${BASE}/`, `](${ORIGIN}${BASE}/`)}`)).join('\n\n')}`);
for (const { action, release, pages } of results) console.log(`${action.repo}: ${pages.length} pages, inputs from ${release}`);
