import { mkdir, readFile, writeFile, cp, rm, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, relative, sep } from 'node:path';
const pkg=JSON.parse(await readFile('package.json','utf8'));
const target=`artifacts/release/v${pkg.version}`;
await rm(target,{recursive:true,force:true});await mkdir(`${target}/LICENSES`,{recursive:true});
const documents=['README.md','INSTALLATION.md','CONTRIBUTING.md','CHANGELOG.md','LICENSE','THIRD_PARTY_NOTICES.md','compatibility.json','external-assets.json','hacs.json'];
for(const file of documents)await cp(file,`${target}/${file}`);
await mkdir(`${target}/examples`,{recursive:true});
for (const name of ['dashboard.yaml','strategy-options.yaml']) await cp(`examples/${name}`,`${target}/examples/${name}`);
await cp('docs',`${target}/docs`,{recursive:true});
await cp('dist/snapmaker-u1-showcase.js',`${target}/snapmaker-u1-showcase.js`);
await cp('dist/build-inputs.json',`${target}/build-inputs.json`);
for(const file of await readdir('LICENSES'))await cp(`LICENSES/${file}`,`${target}/LICENSES/${file}`);
for(const name of ['lit','lit-html','lit-element','@lit/reactive-element'])await cp(`node_modules/${name}/LICENSE`,`${target}/LICENSES/${name.replaceAll('/','-')}-LICENSE.txt`);
const paths=(await readdir(target,{recursive:true,withFileTypes:true})).filter(entry=>entry.isFile()).map(entry=>relative(target,join(entry.parentPath,entry.name)).split(sep).join('/')).sort();
const sums=[];
for(const path of paths)sums.push(`${createHash('sha256').update(await readFile(`${target}/${path}`)).digest('hex')}  ${path}`);
await writeFile(`${target}/SHA256SUMS`,sums.join('\n')+'\n');
// ZIP_STORED avoids compressor/version variability. All metadata is fixed, paths sorted.
const archive=`artifacts/release/snapmaker-u1-showcase-v${pkg.version}.zip`;
execFileSync('python3',['-c',`
import pathlib, sys, zipfile
root=pathlib.Path(sys.argv[1])
with zipfile.ZipFile(sys.argv[2], 'w', compression=zipfile.ZIP_STORED) as z:
    for path in sorted(p for p in root.rglob('*') if p.is_file()):
        info=zipfile.ZipInfo(path.relative_to(root).as_posix(), (1980,1,1,0,0,0))
        info.create_system=3; info.external_attr=0o100644 << 16
        z.writestr(info, path.read_bytes())
`,target,archive]);
const hash=createHash('sha256').update(await readFile(archive)).digest('hex');
await writeFile(`${archive}.sha256`,`${hash}  ${archive.split('/').at(-1)}\n`);
console.log(`Local release: ${archive}\nSHA-256: ${hash}`);
