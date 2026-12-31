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
const HELD = [[0, n => 16 * n], [1, n => 16 * n], [2, n => 4 * n], [3, n => 4 * n], [4, n => n], [5, n => n], [71, () => 64 * 384], [53, (n, nc) => 8 * nc], [75, () => 96]];
const state = k => { const n = k.w_num(0), nc = k.w_num(24), h = createHash('sha256'), m = new Uint8Array(k.memory.buffer); for (const [a, size] of HELD) { const p = k.w_at(a) >>> 0; h.update(m.subarray(p, p + size(n, nc))); } h.update(String(k.w_num(18))); return h.digest('hex'); };
// with --calls a step is made call by call, and the first call that differs is named with the arrays it left other
const CALLS = process.argv.includes('--calls'); let call8 = 0, where = '';
const NAMES = { 0: 'px', 1: 'pv', 2: 'ph', 3: 'pt', 4: 'pk', 5: 'pl', 71: 'mv', 53: 'hq', 75: 'books' };
const differ = (a, b) => { const n = a.w_num(0), nc = a.w_num(24), x = new Uint8Array(a.memory.buffer), y = new Uint8Array(b.memory.buffer), out = []; if (n !== b.w_num(0)) return `${n} parcels and ${b.w_num(0)}`; for (const [k, size] of HELD) { const p = a.w_at(k) >>> 0, q = b.w_at(k) >>> 0, len = size(n, nc); for (let i = 0; i < len; i++) if (x[p + i] !== y[q + i]) { const per = len / ({ 71: 64, 53: nc, 75: 12 }[k] ?? n); const at = i - i % 4, word = (m, o) => new DataView(m.buffer).getInt32(o + at, true), e = Math.floor(i / per), kind = k < 6 ? `, kind ${x[(a.w_at(4) >>> 0) + e]}` : ''; out.push(`${NAMES[k]}[${e}] byte ${i % per} (the referee's ${word(x, p)}, the kernel's ${word(y, q)}${kind})`); break; } } if (a.w_num(18) !== b.w_num(18)) out.push('the die'); return out.join(', '); };
const [kernel, ...files] = process.argv.slice(2).filter(a => a !== '--calls');
if (!kernel) { console.error('usage: node gate8b.mjs <kernel.wasm> [scripts.txt ...]'); process.exit(2); }
const a = await load(REF), b = await load(kernel); let scripts = 0, lines = 0, steps = 0, name = '', begun = false, bad = 0;
for (const file of files.length ? files : [here + 'scripts8a.txt']) for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
  const line = raw.trim(); if (!line || line[0] === '#') continue; const [call, ...rest] = line.split(/\s+/);
  if (call === 'script') { name = rest[0]; scripts++; begun = false; continue; }
  if (name === null) continue; // a script that left the referee is not played on
  if (call === 'say') continue;
  // `go n` is n steps of 1/60 s, each held
  if (call === 'go') { let k = 0; for (; k < +rest[0]; k++) { if (CALLS) { for (call8 = 0; call8 < 18; call8++) { a.w_call(call8, 1 / 60); b.w_call(call8, 1 / 60); if (state(a) !== state(b)) break; } if (call8 < 18) { where = `, call ${call8}: ${differ(a, b)}`; break; } } else { a.w_step(1 / 60); b.w_step(1 / 60); if (state(a) !== state(b)) break; } steps++; } if (k < +rest[0]) { console.log(`FAIL  ${name}: the kernel leaves the referee at step ${k} of \`${line}\`${where} (line ${lines} of the run)`); bad++; name = null; } else lines++; continue; }
  const f = 'w_' + call, args = rest.map(Number);
  if (!a[f] || !b[f]) { console.log(`FAIL  ${name}: no call ${f} in ${a[f] ? 'the kernel' : 'the referee'}`); bad++; name = null; continue; }
  const p = Number(a[f](...args) ?? 0), q = Number(b[f](...args) ?? 0); if (call === 'begin') begun = p === 1 && q === 1;
  if (p !== q || (begun && state(a) !== state(b))) { console.log(`FAIL  ${name}: the kernel leaves the referee at \`${line.slice(0, 80)}\` (line ${lines} of the run; it gives ${q}, the referee ${p})`); bad++; name = null; continue; }
  lines++;
}
console.log(bad ? `S8b: ${bad} of ${scripts} scripts leave the referee` : `S8b: the kernel is the referee after each of ${lines} lines and ${steps} steps of ${scripts} scripts`); process.exit(bad ? 1 : 0);
