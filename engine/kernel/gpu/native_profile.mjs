// Where a point's memory traffic comes from, on the WASM kernel itself (NATIVE.md section 1). A counting copy of
// kernel.wasm (`wasm-tools print`, then one counter after every load, store and call, keyed by the function it sits in
// and, for calls, the callee); nothing else changes. Run on L2G2(b)'s point files of P and d9 (opcount/out/).
// The leaf routines (l1_mmul, l1_madd, ...) do the same loads and stores on every call, so their traffic is attributed to
// their callers exactly: calls(caller -> leaf) x the leaf's loads and stores a call.
// usage: node native_profile.mjs <kernel.wasm> <points.txt> <kind> <mask> <offset> [npoints]
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const [wasmPath, file, kind, mask, off, np] = process.argv.slice(2);
const flat = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString().split('\n');
const keys = []; const kid = new Map();
const K = (k) => { if (!kid.has(k)) { kid.set(k, keys.length); keys.push(k); } return kid.get(k); };
const out = []; let cur = null;
for (const l of flat) {
  const m = l.match(/^  \(func (?:\$(\S+) )?\(;(\d+);\)/);
  if (m) cur = m[1] || 'f' + m[2];
  out.push(l);
  const t = l.trim().replace(/\s*;;.*$/, '');
  const d = l.match(/^(\s*)/)[1];
  let k = null;
  let mm;
  if ((mm = t.match(/^(f64|i32|i64)\.load\b/))) k = `${cur}|ld|${mm[1]}`;
  else if ((mm = t.match(/^(f64|i32|i64)\.store\b/))) k = `${cur}|st|${mm[1]}`;
  else if ((mm = t.match(/^call \$(\S+)/))) k = `${cur}|call|${mm[1]}`;
  if (k !== null && cur) out.push(`${d}global.get $pc${K(k)}`, `${d}i64.const 1`, `${d}i64.add`, `${d}global.set $pc${K(k)}`);
}
let txt = out.join('\n').trimEnd();
txt = txt.slice(0, -1) + keys.map((_, i) => `\n  (global $pc${i} (mut i64) (i64.const 0))`).join('') +
  `\n  (func (export "pc") (param $i i32) (result i64) ${keys.map((_, i) => `(if (i32.eq (local.get $i) (i32.const ${i})) (then (return (global.get $pc${i}))))`).join(' ')} (i64.const 0))\n)\n`;
const dir = mkdtempSync(join(tmpdir(), 'nprof'));
writeFileSync(join(dir, 'p.wat'), txt);
execFileSync('wasm-tools', ['parse', join(dir, 'p.wat'), '-o', join(dir, 'p.wasm')]);
const X = (await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(join(dir, 'p.wasm'))), {})).exports;
X.l2_init(); X.l2_world(+kind, +mask, +off);
const base = keys.map((_, i) => X.pc(i));
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (h) => { bb[0] = BigInt('0x' + h); return ff[0]; };
let pts = readFileSync(file, 'utf8').trim().split('\n').map((l) => l.split(' ').map(F));
if (np) pts = pts.slice(0, +np);
for (const p of pts) X.l2_point(p[0], p[1], p[2]);
const cnt = new Map(keys.map((k, i) => [k, Number(X.pc(i) - base[i]) / pts.length]));
// per function: own loads/stores (words), calls in and out
const own = {}, callsIn = {}, edges = [];
for (const [k, v] of cnt) {
  if (!v) continue;
  const [f, what, x] = k.split('|');
  own[f] ??= { ld: 0, st: 0, ld64: 0, st64: 0 };
  if (what === 'ld' || what === 'st') { own[f][what] += v; if (x !== 'i32') own[f][what + '64'] += v; }
  else { callsIn[x] = (callsIn[x] || 0) + v; edges.push([f, x, v]); }
}
// inclusive words a call (assumes a routine's cost a call is the same from every caller; exact for the leaves)
const incl = {};
const inc = (f, seen = new Set()) => {
  if (incl[f]) return incl[f];
  if (seen.has(f)) return { ld: 0, st: 0 };
  seen.add(f);
  const o = own[f] || { ld: 0, st: 0 };
  const r = { ld: o.ld, st: o.st };
  for (const [a, b, v] of edges) if (a === f) { const s = inc(b, seen); r.ld += v * s.ld / callsIn[b]; r.st += v * s.st / callsIn[b]; }
  // per call
  const c = callsIn[f] || 1;
  return (incl[f] = { ld: r.ld / c, st: r.st / c, calls: c });
};
const total = Object.values(own).reduce((a, o) => ({ ld: a.ld + o.ld, st: a.st + o.st, ld64: a.ld64 + o.ld64, st64: a.st64 + o.st64 }), { ld: 0, st: 0, ld64: 0, st64: 0 });
console.log(`points ${pts.length}; a point: loads ${total.ld.toFixed(0)} (8-byte ${total.ld64.toFixed(0)}), stores ${total.st.toFixed(0)} (8-byte ${total.st64.toFixed(0)})`);
const rows = Object.keys(own).concat(Object.keys(callsIn)).filter((v, i, a) => a.indexOf(v) === i)
  .map((f) => ({ f, ...inc(f) })).filter((r) => r.calls).sort((a, b) => (b.ld + b.st) * b.calls - (a.ld + a.st) * a.calls);
console.log('function                calls/pt   inclusive words/pt (ld+st)   own ld   own st');
for (const r of rows.slice(0, 40)) {
  const o = own[r.f] || { ld: 0, st: 0 };
  console.log(`${r.f.padEnd(22)} ${r.calls.toFixed(1).padStart(9)} ${((r.ld + r.st) * r.calls).toFixed(0).padStart(12)} ${o.ld.toFixed(0).padStart(10)} ${o.st.toFixed(0).padStart(8)}`);
}
console.log('\nleaf traffic by caller (words a point, ld+st):');
const leaves = ['l1_mmul', 'l1_madd', 'l1_msub', 'l1_mcs', 'l1_mcopy', 'l1_mzero', 'b2_keyeq', 'b2_v', 'b2_vset', 'b2_al', 'b2_ax'];
const by = {};
for (const [a, b, v] of edges) if (leaves.includes(b)) { const s = inc(b); by[a] = (by[a] || 0) + v * (s.ld + s.st); }
for (const [a, v] of Object.entries(by).sort((x, y) => y[1] - x[1])) console.log(`  ${a.padEnd(20)} ${v.toFixed(0).padStart(10)}`);
console.log('\ncall edges (a point):');
for (const [a, b, v] of edges.sort((x, y) => y[2] - x[2]).slice(0, 45)) console.log(`  ${a} -> ${b}: ${v.toFixed(1)}`);
