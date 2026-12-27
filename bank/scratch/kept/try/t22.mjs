// the spread potential of a step beside the two sides' potentials by a pass of their own on a fresh scene:
// the published ice, 600 molecules at 22.0 angstrom (or law 7's liquid with 'seven')
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const [G, U, S, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5g.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm')), map = SU.readMaps(K + 'map5g.json');
const which = process.argv[2] ?? 'ice', cells = Number(process.argv[3] ?? 5), tau = Number(process.argv[4] ?? 5) / 1000;
const W = [0.000908, 0.02083, 0.00776, 0.01161], T = 240, L = 22.0;
const make = () => (which === 'ice' ? U.start(mod, 6, 0, map) : G.start(mod, 7));
const lay = (m) => (which === 'ice' ? G.column(m, cells, L, G.rise(L)) : G.column(m, cells, ...G.MELT));
const m = make(), { X } = m; lay(m);
const n = X.m_n(), base = X.g_base();
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
X.m_set_bath(1, T, G.TAU); X.k_hold(1);
S.spread(m, { kind: 1, seed: 77, widths: W, kelvin: T, hold: 1, every: 20, mode: 1 });
const twin = make(); lay(twin);
for (const steps of [1, 7, 40, 100]) {
  S.need(X.k_steps(steps) === 0, 'k_steps', m);
  const vs = X.m_e_pot() / n, f = S.nine(m, 0x1EC4000);
  const e = [1, -1].map((sg) => {
    S.need(X.g_side(sg, 1.0) === n, 'g_side', m);
    twin.u8.set(m.u8.subarray(base + S.SIDE, base + S.SIDE + (72 * n)), S.R5);
    return G.passAt(twin).X.m_e_pot() / n;
  });
  // the middle's own potential by a fresh pass
  S.need(X.g_side(0, 1.0) === n, 'g_side', m);
  twin.u8.set(m.u8.subarray(base + S.SIDE, base + S.SIDE + (72 * n)), S.R5);
  const v = G.passAt(twin).X.m_e_pot() / n;
  console.log(`after ${X.m_steps()} steps: the kernel's V_s ${vs.toFixed(9)}, the two sides by their own passes ${(0.5 * (e[0] + e[1])).toFixed(9)} (${e.map((x) => x.toFixed(6)).join(', ')}), apart ${(vs - 0.5 * (e[0] + e[1])).toExponential(2)} kJ/mol a molecule; V ${v.toFixed(6)}, the kernel's last V ${(X.g_read(S.READ.v) / n).toFixed(6)}, V_s ${(X.g_read(S.READ.vs) / n).toFixed(6)}`);
}
