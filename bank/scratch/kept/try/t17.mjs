// the coins' heating on the published ice: a cell of 120 molecules at 22.0 angstrom, 240 K. The spread walk with its
// baths for 2 ps, then every bath off: the energy's growth a ps, at a step of 5 fs and of 2.5 fs; and the four
// baths' shifts while they hold. usage: node t17.mjs [kind]
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const [G, U, S, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5g.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm')), map = SU.readMaps(K + 'map5g.json');
const kind = Number(process.argv[2] ?? 1), W = [0.000908, 0.02083, 0.00776, 0.01161], T = 240;
for (const tau of [0.005, 0.0025]) {
  const m = U.start(mod, 6, 0, map), { X } = m;
  G.column(m, 1, 22.0, G.rise(22.0));
  const n = X.m_n();
  S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
  X.m_set_bath(1, T, G.TAU); X.k_hold(1);
  S.spread(m, { kind, seed: 77, widths: W, kelvin: T, hold: 0.25, every: 0, mode: 1 });
  S.need(X.k_steps(Math.round(2 / tau)) === 0, 'k_steps', m);
  const from = S.marks(m);
  S.need(X.k_steps(Math.round(2 / tau)) === 0, 'k_steps', m);
  const heats = S.heats(m, from), shifts = S.READ.shifts.map((k) => X.g_read(k));
  // every bath off
  X.m_set_bath(0, T, G.TAU);
  const e0 = (X.m_e_pot() + X.m_e_kin()) / n, t0 = X.m_temp();
  const N = Math.round(0.5 / tau);
  S.need(X.k_steps(N) === 0, 'k_steps', m);
  const e1 = (X.m_e_pot() + X.m_e_kin()) / n, t1 = X.m_temp();
  console.log(`${(1000 * tau).toFixed(1)} fs, kind ${kind}: heats ${heats.map((x) => x.toFixed(1)).join(' ')} K, shifts ${shifts.map((x) => x.toFixed(1)).join(' ')} K, `
    + `bath time ${G.TAU} ps; with no bath the energy gains ${((e1 - e0) / 0.5).toFixed(2)} kJ/mol a molecule a ps, `
    + `the temperature ${t0.toFixed(1)} to ${t1.toFixed(1)} K in 0.5 ps`);
}
