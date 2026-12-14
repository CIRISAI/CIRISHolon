// The L2 kernel gates run on the kernel itself (SPEC_L2.md sections 8, 9): L2G1 bits against pinsl2.json (written by the
// referee in kernel mode, holon-kernel-ref examples/pinl2.rs) and the kernel's half of L2G4 (empty imports, 1786 pages
// before and after, no memory.grow in the module text is checked by plantsl2/regime in shell).
// usage: node gatel2.mjs [path/to/kernel.wasm] [--only script,script]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel.wasm');
const oi = args.indexOf('--only');
const only = oi >= 0 ? new Set(args[oi + 1].split(',')) : null;
const pins = JSON.parse(readFileSync(join(here, 'pinsl2.json'), 'utf8'));

const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };

let module, inst;
try {
  module = new WebAssembly.Module(readFileSync(wasmPath));
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`L2G4 regime: FAIL (instantiate with empty imports: ${e.message})`);
  process.exit(1);
}
const X = inst.exports;
const REQUIRED = ['memory', 'l2_init', 'l2_world', 'l2_level', 'l2_rule', 'l2_ndir', 'l2_nrad', 'l2_sigma', 'l2_point',
  'l2_fold_dir', 'l2_vol_dir', 'l2_dir', 'l2_asin', 'l2_atan2', 'l2_refusals'];
const missing = REQUIRED.filter((n) => !(n in X));
const imports = WebAssembly.Module.imports(module).length;
const pagesBefore = X.memory.buffer.byteLength / 65536;
if (missing.length) { console.log(`L2G4 regime: FAIL (missing exports ${missing.join(', ')})`); process.exit(1); }

const H2 = 0x1F10000, OUT = H2 + 0x100, PART = H2 + 0x200, LIST = H2 + 0x300;
const dv = () => new DataView(X.memory.buffer);
const rd = (addr, k) => { const d = dv(), r = []; for (let i = 0; i < k; i++) r.push(hex(d.getFloat64(addr + 8 * i, true))); return r; };
const snap = () => new Uint8Array(X.memory.buffer.slice(H2 + 0x1000, H2 + 0x7400));

X.l2_init();
const bad = {}, seen = {}, badWorlds = new Set();
let world = '';
let snaps = [];
const fail = (s, msg) => { bad[s] = (bad[s] ?? 0) + 1; badWorlds.add(`${s}:${world}`); if (bad[s] <= 5) console.log(`  ${s}: ${msg}`); };
for (const c of pins.calls) {
  const s = c.s;
  if (only && !only.has(s) && !['l2_world', 'l2_level'].includes(c.op)) continue;
  seen[s] = (seen[s] ?? 0) + 1;
  const a = c.a.map((v) => (typeof v === 'string' ? F(v) : v));
  if (c.op === 'list') {
    const d = dv();
    const n = d.getInt32(H2 + 12, true);
    const got = [String(n), String(d.getInt32(H2 + 16, true)), String(d.getInt32(H2 + 20, true)), String(d.getInt32(H2 + 24, true)),
      hex(d.getFloat64(H2 + 32, true))];
    for (let t = 0; t < n; t++) {
      got.push(String(d.getInt32(LIST + 16 * t, true)), String(d.getInt32(LIST + 16 * t + 4, true)), hex(d.getFloat64(LIST + 16 * t + 8, true)));
    }
    if (JSON.stringify(got) !== JSON.stringify(c.out)) fail(s, `list differs: ${JSON.stringify(got).slice(0, 200)}`);
    continue;
  }
  if (c.op === 'rule_eq') {
    const [p, q] = snaps.slice(-2);
    let eq = p && q && p.length === q.length;
    if (eq) for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) { eq = false; break; }
    if (!eq) fail(s, 'UW, RIN, ED bytes differ between l2_rule(level 2 settings) and l2_level(2)');
    continue;
  }
  if (c.op === 'l2_world' && c.s === 'list') world = c.a.join('/');
  const r = X[c.op](...a);
  if (c.op === 'l2_rule' || c.op === 'l2_level') snaps.push(snap());
  if ('ret' in c) {
    const want = c.ret;
    const got = typeof want === 'string' ? hex(r) : r;
    if (got !== want) fail(s, `${c.op}(${c.a.join(',')}) returned ${got}, pinned ${want}`);
  }
  if ('out' in c) {
    const got = c.op === 'l2_dir' ? rd(PART, 24) : rd(OUT, c.out.length);
    for (let i = 0; i < c.out.length; i++) {
      if (got[i] !== c.out[i]) { fail(s, `${c.op}(${c.a.join(',')}) value ${i}: ${got[i]} pinned ${c.out[i]}`); break; }
    }
  }
  if ('refusals' in c && X.l2_refusals() !== c.refusals) fail(s, `refusals ${X.l2_refusals()} pinned ${c.refusals}`);
}
const pagesAfter = X.memory.buffer.byteLength / 65536;
for (const s of Object.keys(seen)) console.log(`L2G1 ${s.padEnd(6)} ${bad[s] ? 'FAIL' : 'PASS'}  ${seen[s]} calls${bad[s] ? `, ${bad[s]} differ` : ''}`);
const g1 = Object.keys(bad).length === 0;
if (!g1) console.log(`  failing (script:kind/mask/offset): ${[...badWorlds].join(' ')}`);
const g4 = imports === 0 && pagesBefore === 1786 && pagesAfter === 1786;
console.log(`GATE L2G1 ${g1 ? 'PASS' : 'FAIL'}`);
console.log(`L2G4 regime (kernel side): ${g4 ? 'PASS' : 'FAIL'} imports ${imports}, pages ${pagesBefore} before, ${pagesAfter} after`);
process.exit(g1 && g4 ? 0 : 1);
