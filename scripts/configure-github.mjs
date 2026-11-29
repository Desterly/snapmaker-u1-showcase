import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const repository = new URL(pkg.repository.url).pathname.replace(/^\//, '').replace(/\.git$/, '');
const args = ['repo', 'edit', repository, '--description', pkg.description, '--enable-issues', '--add-topic', pkg.keywords.join(',')];
if (process.argv.includes('--apply')) execFileSync('gh', args, { stdio: 'inherit' });
else console.log(JSON.stringify({ repository, description: pkg.description, topics: pkg.keywords, issues: true, apply: 'npm run github:configure -- --apply' }, null, 2));
