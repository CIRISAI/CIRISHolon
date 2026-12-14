// HIGGS-1 G-NODE (conformance/unify/HIGGS1_STAKE.md, frozen at 3d92eb7b): a second implementation of Eqs. (8) to (11)
// and (9) of hep-ph/9504316, read against the Rust's EV lines. Each EV line carries m_S, tan beta, M_t, alpha_3(M_Z), x
// and the Rust's m_h^2, at 17 significant figures. Green when |m_h^2(Rust) - m_h^2(Node)| <= 64 eps m_h^2, eps = 2^-53,
// at every line.
// usage: node higgs1_eq9.mjs <read output file>
import { readFileSync } from 'node:fs';

const MZ = 91.1876, V = 174.1, NF = 5, EPS = 2 ** -53;

function eq9(ms, tb, Mt, a3mz, x) {
  const b3 = 11 - 2 * NF / 3;
  const a3 = a3mz / (1 + b3 / (4 * Math.PI) * a3mz * Math.log(Mt * Mt / (MZ * MZ)));
  const mt = Mt / (1 + 4 / (3 * Math.PI) * a3);
  const msusy2 = ms * ms + mt * mt;
  const t = Math.log(msusy2 / (Mt * Mt));
  const x2 = x * x;
  const X = 2 * x2 * (1 - x2 / 12);
  const c2b = (1 - tb * tb) / (1 + tb * tb);
  const r = mt * mt / (V * V);
  const k2 = 1.5 * r - 32 * Math.PI * a3;
  return MZ * MZ * c2b * c2b * (1 - 3 / (8 * Math.PI * Math.PI) * r * t)
    + 3 / (4 * Math.PI * Math.PI) * mt ** 4 / (V * V) * (X / 2 + t + k2 / (16 * Math.PI * Math.PI) * (X * t + t * t));
}

const lines = readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l.startsWith('EV '));
let worst = 0, worstLine = '', bad = 0;
for (const l of lines) {
  const [, nums] = l.split(' | ');
  const [ms, tb, Mt, a3mz, x, mh2r] = nums.trim().split(/\s+/).map(Number);
  const mh2n = eq9(ms, tb, Mt, a3mz, x);
  const rel = Math.abs(mh2r - mh2n) / (EPS * Math.abs(mh2n));
  if (rel > worst) { worst = rel; worstLine = l.split(' | ')[0]; }
  if (rel > 64) bad++;
}
console.log(`G-NODE: ${lines.length} EV lines; worst |difference| = ${worst.toFixed(3)} eps m_h^2 at "${worstLine}"; bound 64; ${bad} over the bound`);
console.log(`G-NODE: ${lines.length > 0 && bad === 0 ? 'GREEN' : 'RED'}`);
console.log('DONE');
