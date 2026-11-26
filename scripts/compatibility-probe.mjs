import { readFile, writeFile, mkdir, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const compatibility=JSON.parse(await readFile('compatibility.json','utf8'));
const baseline=JSON.parse(await readFile('maintenance-baseline.json','utf8'));
const headers=process.env.GITHUB_TOKEN?{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`} : {};
async function get(url,json=false) {
 const response=await fetch(url,{headers,signal:AbortSignal.timeout(30_000)});
 if(!response.ok)throw new Error(`Compatibility probe failed (${response.status}): ${url}. Check network/rate limits; do not infer compatibility.`);
 return json?response.json():response.text();
}
const report={observedOn:new Date().toISOString(),releases:{},changes:[],frontendFingerprints:{},providerContractMarkers:{},scope:'Source fingerprints and synthetic-browser compatibility only; no live HA certification.'};
const repos={ironoxx:'Ironoxx/ha-snapmaker-u1-card',homeAssistant:'home-assistant/core',frontend:'home-assistant/frontend'};
try {
 for(const [key,repo]of Object.entries(repos)){const release=await get(`https://api.github.com/repos/${repo}/releases/latest`,true);if(release.prerelease||release.draft)throw new Error(`Expected stable ${repo}`);report.releases[key]=release.tag_name;}
 const provider=report.releases.ironoxx.replace(/^v/,'');
 if(!compatibility.testedProviders.some(p=>p.version===provider))report.changes.push(`New Ironoxx ${provider}: run actual-provider browser tests, compare registry/payload contracts, complete live checks, then explicitly update the manifest.`);
 if(report.releases.homeAssistant!==compatibility.homeAssistant.observedStable)report.changes.push(`New HA ${report.releases.homeAssistant}: review release notes and validate the native create/settings/resource flows on a test instance. The observed baseline is not live certification.`);
 if(report.releases.frontend!==compatibility.homeAssistant.observedFrontend)report.changes.push(`New HA frontend ${report.releases.frontend}: review strategy/editor/helper changes.`);
 for(const [path,expected]of Object.entries(baseline.frontendFiles)){
  const source=await get(`https://raw.githubusercontent.com/home-assistant/frontend/${report.releases.frontend}/${path}`);
  const digest=createHash('sha256').update(source).digest('hex');report.frontendFingerprints[path]=digest;
  if(digest!==expected)report.changes.push(`HA interface source changed: ${path}. Compare with ${baseline.frontendTag}, review documented APIs and rerun UI validation.`);
 }
 // Presence checks are an early warning, not a semantic proof of the complete backend schema.
 for(const [path,markers]of Object.entries(baseline.providerMarkers)){
  const source=await get(`https://raw.githubusercontent.com/Ironoxx/ha-snapmaker-u1-card/${report.releases.ironoxx}/${path}`);
  const missing=markers.filter(marker=>!source.includes(marker));report.providerContractMarkers[path]={missing};
  if(missing.length)report.changes.push(`Provider contract markers changed in ${path}: ${missing.join(', ')}. Review adapter and fixtures.`);
 }
} catch(error) {report.changes.push(String(error));}
await mkdir('artifacts/compatibility',{recursive:true});
await writeFile('artifacts/compatibility/probe.json',JSON.stringify(report,null,2)+'\n');
const summary=`## Compatibility review\n\n${Object.entries(report.releases).map(([name,version])=>`- ${name}: ${version}`).join('\n')}\n\n${report.changes.length?report.changes.map(change=>`- ACTION: ${change}`).join('\n'):'No observed baseline drift. Run results do not certify real HA behavior.'}\n\n${report.scope}\n`;
await writeFile('artifacts/compatibility/summary.md',summary);
if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,summary);
console.log(summary);
// Always leave candidate tests runnable; the workflow applies this review gate after them.
if(process.argv.includes('--gate') && report.changes.length)process.exitCode=1;
