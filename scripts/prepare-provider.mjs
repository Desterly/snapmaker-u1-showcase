import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const compatibility=JSON.parse(await readFile('compatibility.json','utf8'));
const pinned=compatibility.testedProviders[0];
const sourcePath='custom_components/snapmaker_u1_card/frontend/snapmaker-u1-card.js';
const headers=process.env.GITHUB_TOKEN?{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`} : {};
async function get(url,json=false) {
 const response=await fetch(url,{headers,signal:AbortSignal.timeout(30_000)});
 if(!response.ok)throw new Error(`Provider download failed (${response.status}); check GitHub access/rate limits: ${url}`);
 return json?response.json():Buffer.from(await response.arrayBuffer());
}
let version=pinned.version, ref=pinned.commit, bytes;
const local=process.argv.indexOf('--local');
if(local>=0) {
 if(!process.argv[local+1])throw new Error('--local requires the read-only upstream repository path');
 bytes=await readFile(resolve(process.argv[local+1],sourcePath));
} else {
 if(process.argv.includes('--latest')) { const release=await get('https://api.github.com/repos/Ironoxx/ha-snapmaker-u1-card/releases/latest',true);if(release.prerelease||release.draft)throw new Error('Expected stable provider release');ref=release.tag_name;version=ref.replace(/^v/,''); }
 bytes=await get(`https://raw.githubusercontent.com/Ironoxx/ha-snapmaker-u1-card/${encodeURIComponent(ref)}/${sourcePath}`);
}
const sha256=createHash('sha256').update(bytes).digest('hex');
if(!process.argv.includes('--latest') && sha256!==pinned.frontendSha256)throw new Error(`Pinned provider checksum mismatch: ${sha256}. Do not mark it tested; review the source/version.`);
if(process.argv.includes('--latest') && version===pinned.version && sha256!==pinned.frontendSha256)throw new Error('Stable release content changed without a version change. Review provider checksum before continuing.');
await mkdir('.cache',{recursive:true});await writeFile('.cache/ironoxx.js',bytes);
await writeFile('.cache/provider.json',JSON.stringify({version,ref,sha256},null,2)+'\n');
console.log(`External test-only provider cached: ${version} ${sha256}. Excluded from builds/releases.`);
