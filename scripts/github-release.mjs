import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
assert(/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/.test(pkg.version), 'Invalid release version');
const repository = new URL(pkg.repository.url).pathname.replace(/^\//, '').replace(/\.git$/, '');
const tag = `v${pkg.version}`;
const index = process.argv.indexOf('--artifacts-root');
if (index >= 0) assert(process.argv[index + 1], '--artifacts-root requires a directory');
const root = resolve(index >= 0 ? process.argv[index + 1] : '.');
const file = path => resolve(root, path);
const js = file('dist/snapmaker-u1-showcase.js');
const archive = file(`artifacts/release/snapmaker-u1-showcase-${tag}.zip`);
const notes = `docs/releases/${tag}.md`;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const runtime = await readFile(js);
assert.deepEqual(runtime, await readFile('dist/snapmaker-u1-showcase.js'), 'Artifact JS differs from the committed resource');
assert.equal((await readFile(file('dist/SHA256SUMS'), 'utf8')).trim(), `${hash(runtime)}  snapmaker-u1-showcase.js`);
assert.equal((await readFile(`${archive}.sha256`, 'utf8')).trim(), `${hash(await readFile(archive))}  snapmaker-u1-showcase-${tag}.zip`);
assert(runtime.includes(Buffer.from(`Showcase ${pkg.version}`)), 'Artifact version mismatch');
assert(runtime.includes(Buffer.from((await readFile('LICENSE', 'utf8')).trim())), 'Missing project license');
assert((await readFile('src/config.ts', 'utf8')).includes(`VERSION = '${pkg.version}'`), 'Runtime version mismatch');
await readFile(notes);
for (const name of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) {
  assert.deepEqual(await readFile(file(`artifacts/release/${tag}/${name}`)), await readFile(name));
}
const assets = [js, file('dist/SHA256SUMS'), archive, `${archive}.sha256`, 'LICENSE', 'THIRD_PARTY_NOTICES.md'];
const manifest = { repository, tag, prerelease: pkg.version.includes('-'), notes, assets };
await mkdir('artifacts', { recursive: true });
await writeFile('artifacts/github-release.json', JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify(manifest, null, 2));
if (process.argv.includes('--publish')) {
  assert.equal(process.env.GITHUB_ACTIONS, 'true', 'Publish through the gated GitHub workflow');
  assert.equal(process.env.GITHUB_REPOSITORY, repository, 'Release repository mismatch');
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  assert.equal(commit, process.env.GITHUB_SHA, 'Workflow commit mismatch');
  execFileSync('git', ['diff', '--quiet', 'HEAD']);
  // Existing version tags are immutable. The first release creates a new tag.
  const refs = execFileSync('git', ['ls-remote', '--tags', 'origin', `refs/tags/${tag}`], { encoding: 'utf8' });
  assert.equal(refs.trim(), '', `Tag ${tag} already exists; bump the version instead of replacing it`);
  const args = ['release', 'create', tag, '--repo', repository, '--target', commit, '--title', `Snapmaker U1 Showcase ${pkg.version}`, '--notes-file', notes, ...assets];
  if (manifest.prerelease) args.push('--prerelease');
  execFileSync('gh', args, { stdio: 'inherit' });
}
