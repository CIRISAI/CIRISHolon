import { readFileSync } from 'node:fs';
const m = await WebAssembly.compile(readFileSync(process.argv[2]));
const ex = WebAssembly.Module.exports(m);
const inst = await WebAssembly.instantiate(m, {});
const out = ex.map((e) => e.kind === 'function' ? `${e.name}/${inst.exports[e.name].length}` : `${e.name}:${e.kind}`);
console.log(ex.length, out.join(' '));
