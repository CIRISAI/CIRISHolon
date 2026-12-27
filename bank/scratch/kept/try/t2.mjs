// scratch: a first spread walk of 120 waters of law 7, the four heats and the potential
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const pins = JSON.parse(readFileSync(K + 'pins5s.json', 'utf8'));
const H = (n) => BigInt.asIntN(64, BigInt(pins.hashes[n]));
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm')), {}).exports;
const [kind, mode, baths, steps, own] = [2, 3, 4, 5, 6].map((i) => Number(process.argv[i] ?? [1, 1, 1, 400, 0][i - 2]));
X.m_boot(); X.k_reset(); X.s_law(7, 0, H('sf7')); X.k_column(1, 29.5, 10.22, 30, H('fnv'));
X.m_set_bath(1, 300, 0.05); X.k_hold(1);
const n = X.m_n();
X.k_steps(200);
console.log('settled classical: T', X.m_temp().toFixed(1), 'U', (X.m_e_pot() / n).toFixed(3));
console.log('start', X.g_start(kind, 777), X.g_widths(0.000908, 0.02083, 0.00776, 0.01161), X.g_baths(baths), X.g_every(20),
  own ? X.g_own(1, 300, 200) : 0, X.g_mode(mode), 'refusals', X.g_refusals(), X.g_why());
console.log('hbar', X.g_read(18), 'moments', X.g_read(19), X.g_read(20), X.g_read(21), 'mass', X.g_read(22),
  'free widths^2', [22, 19, 20, 21].map((k) => X.g_wide(0, X.g_read(k), 300).toExponential(4)).join(' '));
const t0 = Date.now();
let sum = [0, 0, 0, 0], su = 0, k = 0;
for (let s = 0; s < steps; s += 50) {
  X.k_steps(50);
  const h = [5, 6, 7, 8].map((q) => X.g_read(q));
  if (s >= steps / 2) { k++; su += X.m_e_pot() / n; }
  console.log(s + 50, 'T', X.m_temp().toFixed(1), 'heats', h.map((x) => x.toFixed(1)).join(' '), 'U', (X.m_e_pot() / n).toFixed(3),
    'E', ((X.m_e_pot() + X.m_e_kin()) / n).toFixed(3), 'looks', X.g_read(0), 'gap/n', (X.g_read(1) / Math.max(1, X.g_read(0)) / n).toFixed(4),
    own ? 'w ' + [0, 1, 2, 3].map((q) => X.g_width(7, q).toFixed(4)).join(' ') : '');
}
const c = X.g_read(13);
console.log('mean heats', [9, 10, 11, 12].map((q) => (X.g_read(q) / c).toFixed(2)).join(' '), 'over', c, 'steps;', ((Date.now() - t0) / steps).toFixed(1), 'ms a step; mean U', (su / k).toFixed(3));
if (own) {
  const w = [0, 1, 2, 3].map((q) => { let s = 0; for (let m = 0; m < n; m++) s += X.g_width(m, q) ** 2; return (s / n).toExponential(4); });
  console.log('mean own widths^2', w.join(' '));
}
