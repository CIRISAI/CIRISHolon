// PARTNER-SCALE, printed beside: on the finite boundary at s = 1/3, the stop mixing x and Eq. (9)'s m_h as the
// stop scale Q moves (tan beta, M_t, alpha_s(M_Z) held at HIGGS-1's staked cell), the tree-level m_A at each Q, and
// the Q where m_h first reaches 125.25 GeV. Committed before it is run.
// usage: node partner_scale_reach.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
// reuse partner_scale.mjs's functions without its printing: take the source up to the first console.log
const src = readFileSync(join(here, 'partner_scale.mjs'), 'utf8');
const body = src.slice(0, src.indexOf('const { mt } = eq9(')).replace('const MSTAR = 1.3529e16, Q = 808.31482597,', 'const MSTAR = 1.3529e16,');
const make = new Function('Q', body + '\nreturn { rk4, boundary, eq9, TB, MT_POLE, A3MZ, MZ };');
function at(Q) {
  const { rk4, boundary, eq9, TB, MT_POLE, A3MZ, MZ } = make(Q);
  const { mt } = eq9(Q, TB, MT_POLE, A3MZ, 0);
  const e = rk4(boundary(1 / 3), Math.log(1.3529e16), Math.log(Q), 4000);
  const [, , , , , , , , M3, At, , , mHu, mHd, mQ, mU] = e;
  const u = Q / Math.sqrt(Math.sqrt(mQ * mU));
  const tb2 = TB * TB;
  const mu2 = (mHd - mHu * tb2) / (tb2 - 1) * u * u - MZ * MZ / 2;
  const mu = Math.sqrt(Math.max(mu2, 0));
  const mA2 = (mHu + mHd) * u * u + 2 * mu2;
  const x = Math.abs(At * u - mu / TB) / Math.sqrt(Q * Q + mt * mt);
  return { x, mh: Math.sqrt(eq9(Q, TB, MT_POLE, A3MZ, Math.min(x, Math.sqrt(6))).mh2), mA: Math.sign(mA2) * Math.sqrt(Math.abs(mA2)), M: u, gl: M3 * u };
}
console.log('Q (GeV) | x | m_h (GeV) | m_A tree (GeV) | M (GeV) | M3(Q) (GeV)');
for (const Q of [808.31482597, 1000, 1500, 2000, 3000, 5000, 8000]) {
  const r = at(Q);
  console.log([Q.toFixed(2), r.x.toFixed(6), r.mh.toFixed(4), r.mA.toFixed(2), r.M.toFixed(2), r.gl.toFixed(2)].join(' | '));
}
let lo = 808.31482597, hi = 1e5;
for (let i = 0; i < 200; i++) { const m = Math.sqrt(lo * hi); if (at(m).mh < 125.25) lo = m; else hi = m; }
const r = at(hi);
console.log(`m_h reaches 125.25 GeV at Q = ${hi.toFixed(2)} GeV (x = ${r.x.toFixed(6)}, M = ${r.M.toFixed(2)} GeV)`);
let lo3 = 808.31482597, hi3 = 1e5;
for (let i = 0; i < 200; i++) { const m = Math.sqrt(lo3 * hi3); if (at(m).mh < 122.25) lo3 = m; else hi3 = m; }
console.log(`m_h reaches 122.25 GeV (125.25 less the formula's 3) at Q = ${hi3.toFixed(2)} GeV`);
console.log('DONE');
