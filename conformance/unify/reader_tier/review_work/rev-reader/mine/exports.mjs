// Lists the exports of a module, in order, with kinds and signatures (from the printed text).
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const path = process.argv[2];
const bytes = readFileSync(path);
const mod = new WebAssembly.Module(bytes);
const ex = WebAssembly.Module.exports(mod);
const im = WebAssembly.Module.imports(mod);
const printed = execFileSync('wasm-tools', ['print', path], { encoding: 'utf8', maxBuffer: 1 << 28 });
// types
const types = [];
for (const m of printed.matchAll(/^\s*\(type \(;(\d+);\) \(func(.*)\)\)$/gm)) types[+m[1]] = m[2].trim();
// funcs: index -> type
const funcType = [];
let idx = 0;
for (const m of printed.matchAll(/^\s*\(func (\$\S+ )?\(;(\d+);\) \(type (\d+)\)/gm)) funcType[+m[2]] = +m[3];
const expIdx = {};
for (const m of printed.matchAll(/^\s*\(export "([^"]+)" \((func|memory|global|table) (\$?\S+?)\)\)$/gm)) expIdx[m[1]] = [m[2], m[3]];
const funcIndexByName = {};
for (const m of printed.matchAll(/^\s*\(func (\$\S+) \(;(\d+);\)/gm)) funcIndexByName[m[1]] = +m[2];
console.log('imports', im.length, 'exports', ex.length);
let i = 0;
for (const e of ex) {
  let sig = '';
  if (e.kind === 'function') {
    const [, ref] = expIdx[e.name];
    const fi = ref.startsWith('$') ? funcIndexByName[ref] : +ref;
    sig = types[funcType[fi]];
  }
  console.log(String(i++).padStart(2), e.kind.padEnd(8), e.name.padEnd(20), sig);
}
const mem = printed.match(/\(memory .*\)/g);
console.log('memory decls:', mem);
console.log('start:', /\(start /.test(printed), 'table:', /\(table /.test(printed), 'data:', /\(data /.test(printed), 'elem:', /\(elem /.test(printed));
for (const w of ['f64x2.mul', 'f32x4.demote_f64x2_zero', 'memory.copy', 'memory.fill', 'memory.init', 'data.drop', 'relaxed_', 'atomic.', 'f64x2.relaxed', 'fma', 'f64.sqrt', 'f64x2.sqrt', 'f64.nearest', 'f64.min', 'f64.max']) {
  const c = printed.split(w).length - 1; console.log('  count', w, c);
}
