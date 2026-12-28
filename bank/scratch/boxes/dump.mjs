// a module's law 7 record as JSON: node dump.mjs MODULE.wasm OUT.json
import { readFileSync, writeFileSync } from 'node:fs';
const K7 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/k/engine/kernel/';
const G = await import(K7 + 'grow5s.mjs'), S = await import(K7 + 'scripts5s.mjs'); const [mod, out] = process.argv.slice(2);
const m = G.start(new WebAssembly.Module(readFileSync(mod)), 7), l = S.lawOf(m);
writeFileSync(out, JSON.stringify({ head: l.head, C: l.C.map((x) => Array.from(x)), D: l.D.map((x) => Array.from(x)), contacts: l.contacts, turnings: l.turnings, sources: l.sources, pull: l.pull, rs: l.rs, c6: l.c6, c9: l.c9, damp: l.damp, wall: l.wall, digest: l.digest.toString(16) }));
console.log(out, l.digest.toString(16), JSON.stringify(l.head), 'rs', l.rs, 'c6', l.c6, 'c9', l.c9, 'damp', l.damp, 'wall', JSON.stringify(l.wall));
