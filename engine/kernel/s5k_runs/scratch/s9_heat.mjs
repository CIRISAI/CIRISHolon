// Scratch: the ice column held at T; the share of molecules with four neighbours, by height, as time passes.
//   node s9_heat.mjs <a> <cells up> <T0 settle> <T> <ps> <every ps> [seed]
import { iceSlab } from './ice.mjs';
const a = +process.argv[2], nb = +process.argv[3], T0 = +process.argv[4], T = +process.argv[5], ps = +process.argv[6], every = +process.argv[7], seed = +(process.argv[8] || 1);
const S = iceSlab({ a, reps: [5, nb, 3], column: true, zlo: 0, room: 60, seed }), { X, n, L } = S;
const NZ = 10;
function four() {
  const O = []; for (let m = 0; m < n; m++) O.push([S.pos(m, 0, 0), S.pos(m, 0, 1), S.pos(m, 0, 2)]);
  const nbr = new Int32Array(n);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dz = O[i][2] - O[j][2]; if (dz > 3.3 || dz < -3.3) continue; let dx = O[i][0] - O[j][0], dy = O[i][1] - O[j][1]; dx -= L * Math.round(dx / L); dy -= L * Math.round(dy / L); if (dx * dx + dy * dy + dz * dz < 10.89) { nbr[i]++; nbr[j]++; } }
  const zs = O.map((p) => p[2]).sort((p, q) => p - q), lo = zs[0], hi = zs[n - 1] + 1e-9, f = new Float64Array(NZ), c = new Float64Array(NZ); let all = 0;
  for (let i = 0; i < n; i++) { const b = Math.min(NZ - 1, Math.floor((O[i][2] - lo) / (hi - lo) * NZ)); c[b]++; if (nbr[i] === 4) { f[b]++; all++; } }
  return { all: all / n, by: Array.from(f, (v, b) => (v / Math.max(1, c[b])).toFixed(2)).join(' '), lo, hi };
}
X.m_set_bath(1, T0, 0.5); X.m_advance(2000);
X.m_set_bath(1, T, 0.5);
const ns = Math.round(ps / 0.0025), ev = Math.round(every / 0.0025); let sE = 0, c = 0;
for (let k = 0; k < ns; k += 200) {
  X.m_advance(200); sE += X.m_e_pot() + X.m_e_kin(); c++;
  if ((k + 200) % ev === 0) { const q = four(); console.log(`T ${T} t ${((k + 200) * 0.0025).toFixed(0)} ps: <E>/n ${(sE / c / n).toFixed(3)} (T ${X.m_temp().toFixed(0)}), four neighbours ${q.all.toFixed(3)}; by height ${q.by}; z ${q.lo.toFixed(1)} to ${q.hi.toFixed(1)}`); sE = 0; c = 0; }
}
process.exit(0);
