import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
if (git('status', '--porcelain', '--untracked-files=all')) {
  throw new Error('Commit the intended source/build changes before packaging the GitHub handoff.');
}
const target = 'artifacts/github';
await mkdir(target, { recursive: true });
const zip = `${target}/snapmaker-u1-showcase-source.zip`;
const bundle = `${target}/snapmaker-u1-showcase.bundle`;
git('archive', '--format=zip', '--prefix=snapmaker-u1-showcase/', `--output=${zip}`, 'HEAD');
await rm(bundle, { force: true });
git('bundle', 'create', bundle, '--branches', '--tags', 'HEAD');
git('bundle', 'verify', bundle);
const sums = [];
for (const file of [zip, bundle]) {
  sums.push(`${createHash('sha256').update(await readFile(file)).digest('hex')}  ${file.split('/').at(-1)}`);
}
await writeFile(`${target}/SHA256SUMS`, sums.join('\n') + '\n');
console.log(`GitHub source packages: ${target}\nCommit: ${git('rev-parse', 'HEAD')}`);
