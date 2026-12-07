// Counting copy of the kernel for SPEC_L2_AMEND1 section 10: after every f64.add/sub/mul/div/sqrt in the flat text of a
// built kernel (`wasm-tools print`), one counter increment; nothing else changes. Exports fc0..fc4 (add, sub, mul, div, sqrt).
// usage: node instrument.mjs <flat.wat> <out.wat>
import { readFileSync, writeFileSync } from 'node:fs';
const ops = ['add', 'sub', 'mul', 'div', 'sqrt'], out = [];
for (const l of readFileSync(process.argv[2], 'utf8').split('\n')) {
  out.push(l);
  const m = /^(\s*)f64\.(add|sub|mul|div|sqrt)\s*$/.exec(l);
  if (m) { const i = ops.indexOf(m[2]), d = m[1]; out.push(`${d}global.get $fc${i}`, `${d}i64.const 1`, `${d}i64.add`, `${d}global.set $fc${i}`); }
}
let t = out.join('\n').trimEnd(); if (!t.endsWith(')')) throw new Error('not a module');
t = t.slice(0, -1) + ops.map((_, i) => `\n  (global $fc${i} (mut i64) (i64.const 0))\n  (func (export "fc${i}") (result i64) global.get $fc${i})`).join('') + '\n)\n';
writeFileSync(process.argv[3], t);
