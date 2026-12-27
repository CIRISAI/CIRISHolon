// scratch: the four heats' means under baths of several tau, in blocks
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const pins = JSON.parse(readFileSync(K + 'pins5s.json', 'utf8'));
const H = (n) => BigInt.asIntN(64, BigInt(pins.hashes[n]));
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm'));
const [kind, mode, tau, blocks, seed, per] = [2, 3, 4, 5, 6, 7].map((i) => Number(process.argv[i] ?? [1, 1, 0.05, 5, 5, 400][i - 2]));
const X = new WebAssembly.Instance(mod, {}).exports;
X.m_boot(); X.k_reset(); X.s_law(7, 0, H('sf7')); X.k_column(1, 29.5, 10.22, 30, H('fnv'));
X.m_set_bath(1, 300, 0.05); X.k_hold(1);
const n = X.m_n();
X.k_steps(300);
X.g_start(kind, seed); X.g_widths(0.000908, 0.02083, 0.00776, 0.01161); X.g_baths(1, Number(process.argv[8] ?? 1)); X.g_every(0); X.g_mode(mode);
X.m_set_bath(1, 300, tau);
X.k_steps(Number(process.argv[9] ?? 200));
const out = [];
let all = [0, 0, 0, 0], tm = 0;
for (let b = 0; b < blocks; b++) {
  const c0 = X.g_read(13), s0 = [9, 10, 11, 12].map((q) => X.g_read(q));
  let t = 0;
  for (let i = 0; i < per / 10; i++) { X.k_steps(10); t += X.m_temp(); }
  const c = X.g_read(13) - c0, h = [9, 10, 11, 12].map((q, i) => (X.g_read(q) - s0[i]) / c);
  h.forEach((x, i) => { all[i] += x / blocks; }); tm += t / (per / 10) / blocks;
  out.push(h.map((x) => x.toFixed(1)).join(' '));
}
console.log(`kind ${kind} mode ${mode} tau ${tau} seed ${seed}: blocks of ${per}:`, out.join(' | '), '|| mean', all.map((x) => x.toFixed(2)).join(' '), 'm_temp', tm.toFixed(2), 'shifts', [23, 24, 25, 26].map((q) => X.g_read(q).toFixed(2)).join(' '));
