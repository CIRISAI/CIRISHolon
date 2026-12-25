// scratch: the column's energy against its side at two heights, so the bulk's part and the two surfaces' part are read apart
// node s10_bulk.mjs <kernel dir> <T> <ps settle> <ps read> <side ...>
import { readFileSync } from 'node:fs';
const [dir, Ts, settleS, readS, ...sideS] = process.argv.slice(2);
const S = await import(dir + '/scripts5k.mjs');
const MOD = new WebAssembly.Module(readFileSync(dir + '/kernel_s5k.wasm'));
const T = Number(Ts), settle = Number(settleS) * 400, read = Number(readS) * 400;
function run(nz, side) {
  const m = S.fresh(MOD); m.X.m_boot(); m.X.k_reset();
  const rise0 = side * Math.sqrt(3) / 5;
  if (m.X.k_column(nz, side, rise0, 40.0, BigInt.asIntN(64, m.env.fnvIce)) !== 1) throw new Error('refused');
  m.X.k_hold(1); m.X.m_set_bath(1, T, 0.5);
  const n = m.X.m_n();
  m.X.k_steps(settle);
  let e = 0, c = 0, sp = 0; const half = [0, 0];
  for (let s = 8; s <= read; s += 8) {
    m.X.k_steps(8); const ee = m.X.m_e_pot() + m.X.m_e_kin(); e += ee; c++; half[s <= read / 2 ? 0 : 1] += ee;
    const cz = new Array(nz).fill(0);
    for (let q = 0; q < n; q++) cz[Math.floor(q / 120)] += m.d.getFloat64(S.R5 + 72 * q + 16, true) / 120;
    sp += (cz[nz - 2] - cz[1]) / (nz - 3);
  }
  // four neighbours inside (end cells left out)
  const p = []; for (let q = 0; q < n; q++) p.push([0, 8, 16].map((o) => m.d.getFloat64(S.R5 + 72 * q + o, true)));
  let four = 0, inner = 0;
  for (let q = 120; q < n - 120; q++) { let nb = 0; for (let o = 0; o < n; o++) { if (o === q) continue; let dx = p[q][0] - p[o][0], dy = p[q][1] - p[o][1]; const dz = p[q][2] - p[o][2]; dx -= side * Math.round(dx / side); dy -= side * Math.round(dy / side); if (dx * dx + dy * dy + dz * dz < 3.3 * 3.3) nb++; } inner++; if (nb === 4) four++; }
  return { E: e / c, n, rise: sp / c, rise0, four: four / inner, drift: (half[1] - half[0]) / (c / 2) };
}
for (const side of sideS.map(Number)) {
  const a = run(5, side), b = run(10, side);
  console.log(`side ${side.toFixed(2)} a ${(side / 5).toFixed(3)}: 5 cells ${(a.E / a.n).toFixed(4)} kJ/mol (rise ${a.rise.toFixed(3)}, ${(a.rise / a.rise0).toFixed(4)} of ideal, four ${a.four.toFixed(3)}, halves differ ${a.drift.toFixed(1)}); 10 cells ${(b.E / b.n).toFixed(4)} (rise ${b.rise.toFixed(3)}, ${(b.rise / b.rise0).toFixed(4)}, four ${b.four.toFixed(3)}, halves differ ${b.drift.toFixed(1)}); bulk ${((b.E - a.E) / 600).toFixed(4)}; two surfaces ${(2 * a.E - b.E).toFixed(1)} kJ/mol, ${((2 * a.E - b.E) / (2 * side * side)).toFixed(4)} a square A`);
}
process.exit(0);
