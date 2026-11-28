import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const manifest=JSON.parse(await readFile('external-assets.json','utf8'));
const source=manifest.studio;
const local=process.argv.indexOf('--local');
let bytes;
if(local>=0)bytes=await readFile(process.argv[local+1]);
else{
  const response=await fetch(source.url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw new Error(`External Studio reference unavailable (${response.status}).`);
  bytes=Buffer.from(await response.arrayBuffer());
}
const hash=createHash('sha256').update(bytes).digest('hex');
if(hash!==source.sha256)throw new Error('Studio reference checksum mismatch; review the pinned asset.');
await mkdir('.cache',{recursive:true});await writeFile('.cache/studio-reference.png',bytes);
console.log('External Studio reference verified in ignored test cache only. No raster is bundled.');
