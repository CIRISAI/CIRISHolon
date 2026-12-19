// SPEC_GOLDWORM GW4, the module half: on the printed module (wasm-tools print), no import, no memory.grow anywhere, the memory
// line (1206 1206 joined, 126 126 standalone), and every instruction of GW's functions (g0_goldworm.wat's, and the
// 01_splitmix.wat functions they call) in section 6's admitted list. Prints every row and every red row; f32 constants of
// section 3's table checked by their bits.
//   node gw4.mjs <module.wasm> [--standalone]
import { execFileSync } from 'child_process';
import fs from 'fs';
const [wasm] = process.argv.slice(2);
const standalone = process.argv.includes('--standalone');
const pages = standalone ? 126 : 1206;
const txt = execFileSync('wasm-tools', ['print', wasm], { encoding: 'utf8', maxBuffer: 1 << 28 });
const red = [];
const row = (ok, w) => { console.log(`GW4 ${ok ? 'row' : 'RED row'}: ${w}`); if (!ok) red.push(w); };
const imports = (txt.match(/^\s*\(import /gm) || []).length;
row(imports === 0, `imports ${imports}`);
const grows = (txt.match(/memory\.grow/g) || []).length;
row(grows === 0, `memory.grow ${grows}`);
const mem = (txt.match(/\(memory \(;0;\) (\d+) (\d+)\)/) || []).slice(1).map(Number);
row(mem[0] === pages && mem[1] === pages, `memory line ${mem.join(' ')} (want ${pages} ${pages})`);
const GW = new Set(['osum_dot_f32', 'read_axis_f32', 'exp_f32', 'tanh_f32', 'gelu_f32', 'trace_term_f32', 'sm64_mix', 'sm64_at']);
const isGW = (n) => GW.has(n) || n.startsWith('gw_');
const ALLOWED = new Set([
  ...['add', 'sub', 'mul', 'div', 'sqrt', 'neg', 'floor', 'const', 'load', 'store', 'eq', 'ne', 'lt', 'gt', 'le', 'ge', 'reinterpret_i32'].map((o) => `f32.${o}`),
  'i32.reinterpret_f32', 'i32.trunc_f32_s', 'i64.extend_i32_u', 'i32.wrap_i64', 'i32.load', 'i32.store',
  ...['i32', 'i64'].flatMap((t) => ['const', 'add', 'sub', 'mul', 'div_s', 'div_u', 'rem_s', 'rem_u', 'and', 'or', 'xor', 'shl', 'shr_s', 'shr_u',
    'rotl', 'rotr', 'eqz', 'eq', 'ne', 'lt_s', 'lt_u', 'gt_s', 'gt_u', 'le_s', 'le_u', 'ge_s', 'ge_u'].map((o) => `${t}.${o}`)),
  'local.get', 'local.set', 'local.tee', 'global.get', 'select', 'block', 'loop', 'if', 'else', 'end', 'br', 'br_if', 'return', 'call',
]);
let fn = null, nfn = 0, nins = 0;
const bad = new Map();
const seen = new Set();
for (const line of txt.split('\n')) {
  const m = line.match(/^  \(func \$([A-Za-z0-9_.]+)/);
  if (m) { fn = isGW(m[1]) ? m[1] : null; if (fn) { nfn++; seen.add(fn); } continue; }
  if (/^  \S/.test(line)) { fn = null; continue; }
  if (!fn) continue;
  const t = line.trim();
  if (!t || t.startsWith('(') || t === ')') continue;
  const op = t.split(/\s+/)[0];
  nins++;
  if (!ALLOWED.has(op)) bad.set(`${fn}: ${op}`, (bad.get(`${fn}: ${op}`) || 0) + 1);
}
for (const n of GW) row(seen.has(n), `GW function $${n} present`);
row(bad.size === 0, `${nfn} GW functions, ${nins} instructions, ${bad.size} outside section 6's list${bad.size ? ': ' + [...bad].map(([k, v]) => `${k} x${v}`).join(', ') : ''}`);
const consts = { '0x1.715476p+0': '3fb8aa3b', '0x1.62e4p-1': '3f317200', '0x1.7f7d1cp-20': '35bfbe8e', '0x1.555556p-3': '3e2aaaab',
  '0x1.555556p-5': '3d2aaaab', '0x1.111112p-7': '3c088889', '0x1.6c16c2p-10': '3ab60b61', '0x1.a01a02p-13': '39500d01',
  '-0x1.5d3334p+6': 'c2ae999a', '0x1.62ccccp+6': '42b16666', '0x1.4f8b58p-17': '3727c5ac', '0x1.988454p-1': '3f4c422a', '0x1.6e4e26p-5': '3d372713' };
let cbad = 0;
for (const [lit, bits] of Object.entries(consts)) {
  const present = txt.includes(`f32.const ${lit} `);
  const b = new Uint32Array(new Float32Array([Number.parseFloat(String(hexf(lit)))]).buffer)[0].toString(16).padStart(8, '0');
  if (!present || b !== bits) { cbad++; console.log(`GW4 RED row: constant ${lit} present ${present}, bits ${b}, want ${bits}`); }
}
row(cbad === 0, `section 3's 13 f32 constants printed with their bits`);
function hexf(s) { const m = s.match(/^(-?)0x1\.([0-9a-f]*)p([+-]\d+)$/); const frac = parseInt(m[2] || '0', 16) / 16 ** m[2].length; return (m[1] ? -1 : 1) * (1 + frac) * 2 ** Number(m[3]); }
console.log(red.length ? 'GW4 module RED' : 'GW4 module EXACT');
process.exit(red.length ? 1 : 0);
