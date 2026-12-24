// Scratch: the ice column (5 x 3 cells across, the lattice's b upward), held cold, then melted, then read.
//   node s8_column.mjs <a> <cells up> <T list> <ps each>
import { iceSlab, fromSites } from './ice.mjs';
const a = +process.argv[2], nb = +process.argv[3], Ts = process.argv[4].split(',').map(Number), ps = +process.argv[5];
const S = iceSlab({ a, reps: [5, nb, 3], column: true, zlo: 0, room: 40 }), { X, n, L } = S;
console.log(`column: side ${L.toFixed(3)} A, ${n} molecules, start height ${S.thick.toFixed(2)} A, x scaled ${S.sx.toFixed(4)}, y scaled ${S.sy.toFixed(4)}`);
function profile() { const z = []; for (let m = 0; m < n; m++) z.push(S.pos(m, 0, 2)); z.sort((p, q) => p - q); return `z ${z[0].toFixed(1)}, 5% ${z[Math.floor(0.05 * n)].toFixed(1)}, 50% ${z[Math.floor(0.5 * n)].toFixed(1)}, 95% ${z[Math.floor(0.95 * n)].toFixed(1)}, top ${z[n - 1].toFixed(1)}`; }
for (const T of Ts) {
  X.m_set_bath(1, T, 0.5);
  const ns = Math.round(ps / 0.0025); let sE = 0, c = 0; const t0 = performance.now();
  for (let k = 0; k < ns; k += 200) { X.m_advance(200); if (k >= ns / 2) { sE += X.m_e_pot() + X.m_e_kin(); c++; } }
  const f = fromSites(S);
  console.log(`${ps} ps at ${T} K: <E>/n ${(sE / c / n).toFixed(3)}, T ${X.m_temp().toFixed(1)}; order ${f.order.toFixed(3)}, from sites ${f.msd.toFixed(2)} A^2, past 1.5 A ${f.far}; ${profile()}; ${((performance.now() - t0) / ns).toFixed(2)} ms a step`);
}
process.exit(0);
