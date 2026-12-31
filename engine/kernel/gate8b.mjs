// The gate of kernel tier S8b (briefs/STUFF.md): a kernel is held to the referee after every line and every step of every script.
// The referee is holon-stuff-ref built as WebAssembly; the two have the same calls, and what a pin holds is read from
// each by w_at and w_num: the parcels, the movers, the heat in the cells, the books and the die.
//   cd engine && cargo build --release -p holon-stuff-ref --target wasm32-unknown-unknown
//   node kernel/gate8b.mjs <kernel.wasm> [scripts.txt ...]        (the scripts of S8a where none is named)
import fs from 'fs';
import { createHash } from 'crypto';
import { fileURLToPath } from 'url';
const here = fileURLToPath(new URL('.', import.meta.url));
const REF = here + '../target/wasm32-unknown-unknown/release/holon_stuff_ref.wasm';
const load = async f => (await WebAssembly.instantiate(fs.readFileSync(f), {})).instance.exports;
// what a pin holds: the array's number for w_at, and its bytes for n parcels and nc cells
const HELD = [[0, n => 16 * n], [1, n => 16 * n], [2, n => 4 * n], [3, n => 4 * n], [4, n => n], [5, n => n], [71, () => 64 * 384], [53, (n, nc) => 8 * nc], [75, () => 80]];
const state = k => { const n = k.w_num(0), nc = k.w_num(24), h = createHash('sha256'), m = new Uint8Array(k.memory.buffer); for (const [a, size] of HELD) { const p = k.w_at(a) >>> 0; h.update(m.subarray(p, p + size(n, nc))); } h.update(String(k.w_num(18))); return h.digest('hex'); };
const [kernel, ...files] = process.argv.slice(2);
if (!kernel) { console.error('usage: node gate8b.mjs <kernel.wasm> [scripts.txt ...]'); process.exit(2); }
const a = await load(REF), b = await load(kernel); let scripts = 0, lines = 0, steps = 0, name = '', begun = false, bad = 0;
for (const file of files.length ? files : [here + 'scripts8a.txt']) for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
  const line = raw.trim(); if (!line || line[0] === '#') continue; const [call, ...rest] = line.split(/\s+/);
  if (call === 'script') { name = rest[0]; scripts++; begun = false; continue; }
  if (name === null) continue; // a script that left the referee is not played on
  if (call === 'say') continue;
  // `go n` is n steps of 1/60 s, each held
  if (call === 'go') { let k = 0; for (; k < +rest[0]; k++) { a.w_step(1 / 60); b.w_step(1 / 60); steps++; if (state(a) !== state(b)) break; } if (k < +rest[0]) { console.log(`FAIL  ${name}: the kernel leaves the referee at step ${k} of \`${line}\` (line ${lines} of the run)`); bad++; name = null; } else lines++; continue; }
  const f = 'w_' + call, args = rest.map(Number);
  if (!a[f] || !b[f]) { console.log(`FAIL  ${name}: no call ${f} in ${a[f] ? 'the kernel' : 'the referee'}`); bad++; name = null; continue; }
  const p = Number(a[f](...args) ?? 0), q = Number(b[f](...args) ?? 0); if (call === 'begin') begun = p === 1 && q === 1;
  if (p !== q || (begun && state(a) !== state(b))) { console.log(`FAIL  ${name}: the kernel leaves the referee at \`${line.slice(0, 80)}\` (line ${lines} of the run; it gives ${q}, the referee ${p})`); bad++; name = null; continue; }
  lines++;
}
console.log(bad ? `S8b: ${bad} of ${scripts} scripts leave the referee` : `S8b: the kernel is the referee after each of ${lines} lines and ${steps} steps of ${scripts} scripts`); process.exit(bad ? 1 : 0);
