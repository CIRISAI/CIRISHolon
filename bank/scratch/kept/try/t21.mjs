// the same places under the trial's module and under this kernel: the potential of the published water's map, a
// molecule, at the frame that the trial's spread walk left at 22.3 angstrom
import { readFileSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/b_kept/engine/kernel/`;
const [G, U, S, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5g.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const map = SU.readMaps(K + 'map5g.json'), fr = JSON.parse(readFileSync(`${S0}tmp/gap/walk/${process.argv[2] ?? 'sp_22.3'}.frame.json`, 'utf8'));
const n = fr.R.length / 3, MO = 15.9994, MH = 1.008, M = MO + 2 * MH;
const out = [];
for (const [nm, file] of [['the trial\'s module', `${S0}tmp/fine7w/count7.wasm`], ['this kernel', K + 'kernel_s5g.wasm']]) {
  const mod = new WebAssembly.Module(readFileSync(file)), m = U.start(mod, 6, 0, map), { X } = m;
  G.column(m, n / 120, fr.side, G.rise(fr.side));
  const r0 = S.nine(m, S.R5), d = (i, j) => Math.hypot(...[0, 1, 2].map((k) => r0[3 * i + k] - r0[3 * j + k]));
  const oh = d(0, 1), hh = d(1, 2), x = hh / 2, z = Math.sqrt(oh * oh - x * x), c = 2 * MH * z / M, g = { x, zo: -c, zh: z - c };
  const r = new Float64Array(9 * n);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const o = fr.R[3 * i + k], Xa = fr.A[9 * i + k], Za = fr.A[9 * i + 6 + k];
    r[9 * i + k] = o + g.zo * Za; r[9 * i + 3 + k] = o + g.zh * Za + g.x * Xa; r[9 * i + 6 + k] = o + g.zh * Za - g.x * Xa;
  }
  S.lay(m, S.R5, r);
  G.passAt(m);
  const e = X.m_e_pot() / n, f = S.nine(m, S.F5 ?? 0x1EC4000);
  out.push({ e, f });
  console.log(`${nm}: ${n} molecules, side ${fr.side}: the potential ${e.toFixed(6)} kJ/mol a molecule, the density by its cells ${G.crystal({ side: fr.side, r }, n / 120).toFixed(4)} g/cm3`);
  const cell = (j) => { let s = 0; for (let i = 0; i < 120; i++) s += r[9 * (120 * j + i) + 2]; return s / 120; };
  console.log('   the cells\' mean heights:', Array.from({ length: n / 120 }, (_, j) => cell(j).toFixed(3)).join(' '), ' rises:', Array.from({ length: n / 120 - 1 }, (_, j) => (cell(j + 1) - cell(j)).toFixed(3)).join(' '));
}
let worst = 0; for (let i = 0; i < out[0].f.length; i++) worst = Math.max(worst, Math.abs(out[0].f[i] - out[1].f[i]));
console.log(`the two potentials stand ${Math.abs(out[0].e - out[1].e).toExponential(2)} kJ/mol apart, the pushes ${worst.toExponential(2)}`);
