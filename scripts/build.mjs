import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
await mkdir('dist', { recursive: true });
const result = await build({ entryPoints: ['src/index.ts'], outfile: 'dist/snapmaker-u1-showcase.js', bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', minify: true, legalComments: 'eof', metafile: true,
  banner: { js: `/* Snapmaker U1 Showcase ${pkg.version} | MIT | See THIRD_PARTY_NOTICES.md */` } });
await writeFile('dist/build-inputs.json', JSON.stringify(Object.keys(result.metafile.inputs).sort(), null, 2) + '\n');
const artifact = await readFile('dist/snapmaker-u1-showcase.js');
await writeFile('dist/SHA256SUMS', `${createHash('sha256').update(artifact).digest('hex')}  snapmaker-u1-showcase.js\n`);
console.log(`Showcase ${pkg.version}: ${artifact.length} bytes`);
