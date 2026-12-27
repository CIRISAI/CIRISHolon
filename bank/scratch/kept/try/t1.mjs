// scratch: widths of zero give S5s's walk by bits (a first look before the gate)
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const pins = JSON.parse(readFileSync(K + 'pins5s.json', 'utf8'));
const H = (n) => BigInt.asIntN(64, BigInt(pins.hashes[n]));
const fresh = (file) => {
  const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(K + file)), {}).exports;
  return { X, u8: new Uint8Array(X.memory.buffer), d: new DataView(X.memory.buffer) };
};
const R5 = 0x1E90000, V5 = 0x1EAA000, F5 = 0x1EC4000;
function lay(m, nz = 1) {
  const { X } = m;
  X.m_boot(); X.k_reset();
  const a = X.s_law(7, 0, H('sf7'));
  const n = X.k_column(nz, 29.5, 10.22, 30, H('fnv'));
  X.m_set_bath(1, 300, 0.05); X.k_hold(1);
  return [a, n];
}
const same = (a, b, at, n) => {
  for (let i = 0; i < n; i += 8) if (a.d.getBigUint64(at + i, true) !== b.d.getBigUint64(at + i, true)) return i;
  return -1;
};
const [mode, beat] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 0)];
const a = fresh('kernel_s5s.wasm'), b = fresh('kernel_s5g.wasm');
console.log('lay', lay(a), lay(b));
console.log('start', b.X.g_start(1, 12345), 'mode', b.X.g_mode(mode), 'widths', b.X.g_widths(0, 0, 0, 0),
  'every', b.X.g_every(4), 'refusals', b.X.g_refusals(), b.X.g_why());
const n = a.X.m_n();
if (beat) { for (const m of [a, b]) { m.X.m_set_bath(0, 300, 0.05); console.log('beat', m.X.o_beat(0.0025, 4, 2)); } }
let bad = 0;
const t0 = Date.now();
for (let s = 0; s < 40; s++) {
  if (beat) { a.X.o_beats(1); b.X.o_beats(1); } else { a.X.k_steps(1); b.X.k_steps(1); }
  const r = [same(a, b, R5, 72 * n), same(a, b, V5, 72 * n), same(a, b, F5, 72 * n)];
  const e = [a.X.m_e_pot() === b.X.m_e_pot(), a.X.m_e_kin() === b.X.m_e_kin(), a.X.m_steps() === b.X.m_steps()];
  if (r.some((x) => x >= 0) || e.some((x) => !x)) { bad++; if (bad < 4) console.log('step', s, r, e, a.X.m_e_pot(), b.X.m_e_pot()); }
}
console.log('n', n, 'steps', String(a.X.m_steps()), 'apart at', bad, 'of 40;', Date.now() - t0, 'ms; looks', b.X.g_read(0), 'gap', b.X.g_read(1),
  'digest', a.X.m_state_digest() === b.X.m_state_digest(), 'T', a.X.m_temp(), b.X.m_temp());
