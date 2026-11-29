import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
const pkg = JSON.parse(await readFile('package.json','utf8'));
const manifest = JSON.parse(await readFile('compatibility.json','utf8'));
const hacs = JSON.parse(await readFile('hacs.json','utf8'));
const inputs = JSON.parse(await readFile('dist/build-inputs.json','utf8'));
const runtime = /^node_modules\/(lit|lit-element|lit-html|@lit\/reactive-element)\//;
assert(inputs.length > 10);
for (const input of inputs) assert(['compatibility.json','external-assets.json'].includes(input) || input.startsWith('src/') || runtime.test(input), `Unexpected build input: ${input}`);
const artifact = await readFile('dist/snapmaker-u1-showcase.js','utf8');
assert(artifact.includes(`Showcase ${pkg.version}`));
assert(artifact.includes((await readFile('LICENSE','utf8')).trim()), 'Standalone resource must retain the complete project MIT notice');
for (const upstream of ['Ironoxx/ha-snapmaker-u1-card','Reaper2507/snapmaker-u1-homeassistant']) assert(artifact.includes(`https://github.com/${upstream}`), `Missing upstream adaptation credit: ${upstream}`);
assert(!artifact.includes('sourceMappingURL='));
assert(Buffer.byteLength(artifact) < 250_000, 'Review unexpected artifact size; do not bundle the provider');
for (const signature of ['class SnapmakerU1Card', '_tickCamera()', '_resolveEntities()', 'send_gcode', 'printer/gcode/script', 'u1-fusion-showcase-ironoxx']) assert(!artifact.includes(signature), `Forbidden embedded provider/control signature: ${signature}`);
assert.equal(hacs.filename,'snapmaker-u1-showcase.js');
assert.equal(hacs.homeassistant,manifest.homeAssistant.minimum);
assert.equal(JSON.parse(await readFile('package-lock.json','utf8')).version,pkg.version);
assert((await readdir('dist')).every(n=>['snapmaker-u1-showcase.js','SHA256SUMS','build-inputs.json'].includes(n)), 'Unexpected dist content');
// The independent adapter legitimately names the provider; imports/private methods are forbidden.
const files = await readdir('src',{recursive:true});
for(const file of files.filter(f=>f.endsWith('.ts'))) {
  const source=await readFile(`src/${file}`,'utf8');
  assert(!/\bfetch\s*\(|XMLHttpRequest|WebSocket\s*\(|\._(?:cfg|ents|collect|command|tickCamera)\b/.test(source), `Review forbidden network/private-provider access: ${file}`);
  assert(!/from\s*['"][^'"]*(?:ha-snapmaker|\.cache|frontend\/src)/.test(source),`Provider import: ${file}`);
}
console.log(`Distribution verified: ${inputs.length} allowlisted build inputs; only Showcase source, product metadata and Lit. No provider bundle or control implementation.`);
