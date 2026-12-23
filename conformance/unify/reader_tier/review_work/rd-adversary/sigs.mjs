// Map each export of a printed WAT to its function signature (by index or by $name).
import fs from 'node:fs';
const txt = fs.readFileSync(process.argv[2], 'utf8');
const types = {};
for (const m of txt.matchAll(/\(type \(;(\d+);\) \(func([^\n]*)\)\)/g)) types[m[1]] = m[2].trim();
const funcType = {};
for (const m of txt.matchAll(/\(func (\$[^\s]+ )?\(;(\d+);\) \(type (\d+)\)/g)) {
  funcType[m[2]] = m[3];
  if (m[1]) funcType[m[1].trim()] = m[3];
}
const out = [];
for (const m of txt.matchAll(/\(export "([^"]+)" \((func|memory) ([^)]+)\)\)/g)) {
  if (m[2] === 'memory') { out.push(m[1] + ' : memory'); continue; }
  out.push(m[1] + ' : ' + types[funcType[m[3]]]);
}
console.log(out.join('\n'));
