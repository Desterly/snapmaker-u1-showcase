import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
await mkdir('dist', { recursive: true });
const licenseNames = ['lit', 'lit-html', 'lit-element', '@lit/reactive-element'];
const projectLicense = (await readFile('LICENSE', 'utf8')).trim();
const adaptationNotice = `/*! Showcase adaptation credits:\nIronoxx: https://github.com/Ironoxx/ha-snapmaker-u1-card\nReaper2507: https://github.com/Reaper2507/snapmaker-u1-homeassistant\n\n${projectLicense}\n*/\n`;
const licenses = [...new Set(await Promise.all(licenseNames.map(name => readFile(`node_modules/${name}/LICENSE`, 'utf8'))))].join('\n');
const result = await build({ entryPoints: ['src/index.ts'], outfile: 'dist/snapmaker-u1-showcase.js', bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', minify: true, legalComments: 'eof', metafile: true,
  banner: { js: `/* Snapmaker U1 Showcase ${pkg.version} | MIT | See THIRD_PARTY_NOTICES.md */\n${adaptationNotice}/*! Bundled Lit runtime licenses (${licenseNames.join(', ')}):\n${licenses}\n*/` } });
await writeFile('dist/build-inputs.json', JSON.stringify(Object.keys(result.metafile.inputs).sort(), null, 2) + '\n');
const artifact = await readFile('dist/snapmaker-u1-showcase.js');
await writeFile('dist/SHA256SUMS', `${createHash('sha256').update(artifact).digest('hex')}  snapmaker-u1-showcase.js\n`);
console.log(`Showcase ${pkg.version}: ${artifact.length} bytes`);
