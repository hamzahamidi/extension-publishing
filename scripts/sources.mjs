import { execFile } from 'node:child_process';
import { appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { ACTIONS, BASE, ORIGIN, OWNER } from '../site.config.mjs';
import { newestRelease } from './convert.mjs';

const run = promisify(execFile);

export function parseRefs(output) {
  const refs = new Map(output.trim().split('\n').map((line) => line.split('\t').reverse()));
  const commit = refs.get('refs/heads/main');
  if (!commit) throw new Error('no main branch found');
  return { commit, release: newestRelease([...refs.keys()].filter((ref) => ref.startsWith('refs/tags/')).map((ref) => ref.slice('refs/tags/'.length))) };
}

export function changedSources(current, published) {
  return Object.keys(current).filter((repo) => current[repo].commit !== published?.[repo]?.commit || current[repo].release !== published[repo].release);
}

async function readCurrent() {
  return Object.fromEntries(
    await Promise.all(ACTIONS.map(async ({ repo }) => [repo, parseRefs((await run('git', ['ls-remote', '--refs', `https://github.com/${OWNER}/${repo}.git`, 'refs/heads/main', 'refs/tags/*'])).stdout)])),
  );
}

async function readPublished() {
  const response = await fetch(`${ORIGIN}${BASE}/sources.json?check=${Date.now()}`, { signal: AbortSignal.timeout(30_000) });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`the published sources.json answered HTTP ${response.status}`);
  return response.json();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [current, published] = await Promise.all([readCurrent(), readPublished()]);
  const changed = changedSources(current, published);
  console.log(changed.length ? `Changed since the last build: ${changed.join(', ')}` : 'The site is up to date.');
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed.length > 0}\n`);
}
