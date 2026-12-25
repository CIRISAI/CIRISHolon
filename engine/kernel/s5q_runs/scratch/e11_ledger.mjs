// E11: is the whole energy ke what the hand-over books, and is the price's energy kt the translation's part of
// it? Under rule 0 the refresh stands at the start of a step, so the state q_alloc reads is the state the
// hand-over acts on. (a) The first hand-over row of the frame after a call against the sum over the candidates
// that change state: ke of each refined, less ke of each handed up. (b) For every candidate, ke against
// kt + kr, kr the energy of each site's motion about its own molecule's centre, formed here on its own.
import { fresh, fnv1, i32, f64, vel, relv, mol, meanZ, MASS } from './lib.mjs';
import { qAlloc } from './q_emul.mjs';
const LEDGER = 0x10000;
const s = fresh();
s.X.m_boot(); s.X.m_init(1, fnv1); s.X.m_set_bath(0, 300.0, 0.5);
const L = s.X.m_side(), n = s.X.m_n();
s.X.m_set_focus(0.5 * L, 0.5 * L, meanZ(s));
for (let f = 0; f < 12; f++) { s.X.m_frame(1); s.X.m_drain(); }
function rot(c) {   // rule 0: the carriage an object
  let P = [0.0, 0.0, 0.0], mt = 0.0;
  for (const m of c.members) for (let k = 0; k < 3; k++) { const v = vel(s, 3 * m + k); for (let a = 0; a < 3; a++) P[a] += MASS[k] * v[a]; mt += MASS[k]; }
  let kr = 0.0;
  for (const m of c.members) {
    const u = [];
    for (let k = 0; k < 3; k++) { const v = vel(s, 3 * m + k), b = relv(s, 3 * m + k); u.push(c.coarse ? b : [v[0] - P[0] / mt, v[1] - P[1] / mt, v[2] - P[2] / mt]); }
    const mm = MASS[0] + MASS[1] + MASS[2], U = [0, 1, 2].map((a) => (MASS[0] * u[0][a] + MASS[1] * u[1][a] + MASS[2] * u[2][a]) / mm);
    for (let k = 0; k < 3; k++) kr += 0.5 * MASS[k] * ((u[k][0] - U[0]) ** 2 + (u[k][1] - U[1]) ** 2 + (u[k][2] - U[2]) ** 2) / 100.0;
  }
  return kr;
}
let worst = 0, worstTol = 0, rows = 0, kworst = 0, ktol = 0, cands = 0, share = [];
for (let call = 0; call < 12; call++) {
  const a = qAlloc(s, 1, 216);
  if (call === 0) s.X.m_use_alloc();
  let want = 0.0, up = 0, down = 0;
  for (const c of a.rows) {
    const d = Math.abs(c.ke - (c.kt + rot(c))), t = (3 * 3 * c.members.length * 6 + 16) * 2 ** -52 * c.ke;
    cands++; if (d > kworst) { kworst = d; ktol = t; }
    if (d > t) console.log(`  candidate ${c.i}: ke - (kt + kr) = ${d.toExponential(2)} over its bound ${t.toExponential(2)}`);
    if (!c.held && c.members.length > 1) share.push(c.kt / c.ke);
    if (c.coarse && c.take === 1) { want = want + c.ke; down++; }
    if (!c.coarse && c.take === 0 && !c.held) { want = want - c.ke; up++; }
  }
  const ekin = s.X.m_e_kin(), epot = s.X.m_e_pot();
  s.X.m_frame(1);
  const cnt = i32(s, 60);
  let got = null, dir = 0, moved = 0;
  for (let r = 0; r < cnt; r++) { const p = LEDGER + 32 * r, d = i32(s, p + 12); if ((d === 1 || d === 2 || d === 4) && got === null) { got = f64(s, p + 16); dir = d; moved = f64(s, p + 24); } }
  s.X.m_drain();
  if (got === null) { console.log(`call ${String(call).padStart(2)}: no hand-over row (handed up ${up}, refined ${down})`); continue; }
  const tol = (14 * n + 16) * 2 ** -52 * Math.max(Math.abs(ekin), Math.abs(ekin + epot));   // PRICE.md Q3
  const diff = Math.abs(got - want);
  rows++; if (diff > worst) { worst = diff; worstTol = tol; }
  console.log(`call ${String(call).padStart(2)}: handed up ${String(up).padStart(2)} composites, refined ${String(down).padStart(2)}; row dir ${dir}, molecules ${moved}; booked ${got.toFixed(9)} kJ/mol, the sum of ke ${want.toFixed(9)}, difference ${diff.toExponential(2)}, bound ${tol.toExponential(2)}`);
}
share.sort((x, y) => x - y);
console.log(`(a) ${rows} rows: largest difference ${worst.toExponential(2)} kJ/mol, its bound ${worstTol.toExponential(2)}`);
console.log(`(b) ${cands} candidates: largest |ke - (kt + kr)| ${kworst.toExponential(2)} kJ/mol, its bound ${ktol.toExponential(2)}`);
console.log(`kt / ke over the ${share.length} elements priced: least ${share[0].toFixed(3)}, median ${share[share.length >> 1].toFixed(3)}, most ${share[share.length - 1].toFixed(3)}; a price unit is ${(2 ** -20).toExponential(2)} kJ/mol`);
process.exit(0);
