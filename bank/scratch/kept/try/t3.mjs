// scratch: the spread's heating with no bath, and the heats under baths of several tau
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const pins = JSON.parse(readFileSync(K + 'pins5s.json', 'utf8'));
const H = (n) => BigInt.asIntN(64, BigInt(pins.hashes[n]));
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm'));
const [kind, mode, tau, steps, seed] = [2, 3, 4, 5, 6].map((i) => Number(process.argv[i] ?? [1, 1, 0, 400, 5][i - 2]));
const X = new WebAssembly.Instance(mod, {}).exports;
X.m_boot(); X.k_reset(); X.s_law(7, 0, H('sf7')); X.k_column(1, 29.5, 10.22, 30, H('fnv'));
X.m_set_bath(1, 300, 0.05); X.k_hold(1);
const n = X.m_n();
X.k_steps(300);
X.g_start(kind, seed); X.g_widths(0.000908, 0.02083, 0.00776, 0.01161); X.g_baths(1); X.g_every(0); X.g_mode(mode);
X.k_steps(200);
if (tau === 0) X.m_set_bath(0, 300, 0.05); else X.m_set_bath(1, 300, tau);
const e0 = (X.m_e_pot() + X.m_e_kin()) / n, c0 = X.g_read(13), s0 = [9, 10, 11, 12].map((q) => X.g_read(q));
const t0 = Date.now();
const es = [];
for (let s = 0; s < steps; s += 100) { X.k_steps(100); es.push(((X.m_e_pot() + X.m_e_kin()) / n - e0).toFixed(3)); }
const c = X.g_read(13) - c0;
console.log(`kind ${kind} mode ${mode} tau ${tau} seed ${seed}: E - E0 a molecule`, es.join(' '), '| mean heats',
  c ? [9, 10, 11, 12].map((q, i) => ((X.g_read(q) - s0[i]) / c).toFixed(2)).join(' ') : 'none', '| T', X.m_temp().toFixed(1),
  ((Date.now() - t0) / steps).toFixed(1), 'ms a step');
