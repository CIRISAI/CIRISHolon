import {readFileSync} from 'node:fs';
const f=process.argv[2];
const txt=readFileSync(f,'utf8').split('\n');
const funcs=[]; // index -> header
const byName=new Map();
let idx=0;
// count imported funcs (none)
for(const line of txt){
  const m=line.match(/^\s*\(func (\$[\w.]+ )?\(;(\d+);\) \(type (\d+)\)(.*)$/);
  if(m){ const hdr=m[4].replace(/\(local .*$/,'').trim(); funcs[+m[2]]=hdr; if(m[1]) byName.set(m[1].trim(),+m[2]); }
}
for(const line of txt){
  const m=line.match(/\(export "([^"]+)" \(func (\$?[\w.]+)\)\)/);
  if(m){ const id=m[2].startsWith('$')?byName.get(m[2]):+m[2]; console.log(m[1].padEnd(18), (funcs[id]||'()').replace(/\s+/g,' ')); }
}
