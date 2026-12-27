// a first look: the module against pins5c.json, and pins5n.json at a step of zero
import { readFileSync } from 'node:fs';
const K = process.argv[2];
const S = await import(`${K}/scripts5c.mjs`);
const wasm = process.argv[3] ?? `${K}/kernel_s5c.wasm`;
const mod = new WebAssembly.Module(readFileSync(wasm)), at = S.regions(wasm);
let n = 0;
for (const nm of S.NAMES) { const { recs } = S.run(mod, at, nm, S.pins.hashes); n += recs.length; console.log(nm, recs.length, S.apart(nm, recs)); }
for (const nm of Object.keys(S.older.calls)) { const { recs } = S.run(mod, at, nm, S.older.hashes, S.older, true); n += recs.length; console.log('zero', nm, recs.length, S.apart(nm, recs, S.older)); }
console.log(n, 'records');
