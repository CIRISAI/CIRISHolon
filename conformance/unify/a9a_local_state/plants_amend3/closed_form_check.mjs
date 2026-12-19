#!/usr/bin/env node
// The independent check of conformance/unify/A9A_LOCAL_STATE_AMEND3.md, section 6. The second instrument printed,
// blind to the amendment and before it (logs/g5_run3_gate.log, the OBSERVATION outside the stake), per walker, still
// regime, fine cell, N = 2, minus sector, sigma_z, the HS^2 of kept minus fresh on the input P|0,1><0,1|P at its
// turns T1 = (4/5, 3/5) and T2 = (12/13, 5/13). This recomputes both from the closed forms keptW_still and
// freshW_still (LocalState.lean) in exact rationals: the input's only off-diagonal entries are -1/4 at (01,10) and
// (10,01); the diagonal is unchanged by both beats; kept multiplies the coherence by cos(6 t)^2, fresh by cos(2 t)^6
// (per occupant the phase difference is 2 t a frame, 6 t a beat). So HS^2 = 2 (1/4)^2 (cos^2 6t - cos^6 2t)^2.
// EXACT: FAILS if either value differs from the printed one in any digit. Usage: node closed_form_check.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { const g = gcd(n, d) || 1n; const s = d < 0n ? -1n : 1n; return [s * n / g, s * d / g]; };
const add = (x, y) => Q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const sub = (x, y) => Q(x[0] * y[1] - y[0] * x[1], x[1] * y[1]);
const mul = (x, y) => Q(x[0] * y[0], x[1] * y[1]);
const pow = (x, k) => { let r = Q(1n); for (let i = 0; i < k; i++) r = mul(r, x); return r; };
const str = (x) => `${x[0]}/${x[1]}`;

const here = dirname(fileURLToPath(import.meta.url));
const log = readFileSync(join(here, '..', 'logs', 'g5_run3_gate.log'), 'utf8');
const obs = log.slice(log.indexOf('OBSERVATION outside the stake'));
const m1 = obs.match(/HS\^2 (\d+\/\d+) at T1/);
const m2 = obs.match(/and\s+(\d+\/\d+) at T2/);
let fail = 0;
for (const [name, c, s, printed] of [['T1', Q(4n, 5n), Q(3n, 5n), m1 && m1[1]], ['T2', Q(12n, 13n), Q(5n, 13n), m2 && m2[1]]]) {
  const c2 = sub(mul(c, c), mul(s, s)); // cos 2t
  const c6 = sub(mul(Q(4n), pow(c2, 3)), mul(Q(3n), c2)); // cos 6t = 4 cos^3 2t - 3 cos 2t
  const kept = mul(c6, c6);
  const fresh = pow(c2, 6);
  const d = mul(Q(-1n, 4n), sub(kept, fresh)); // the coherence's difference, kept minus fresh
  const hs2 = mul(Q(2n), mul(d, d));
  const same = printed === str(hs2);
  if (!same) fail++;
  console.log(`${name}: cos 2t ${str(c2)}, kept factor ${str(kept)}, fresh factor ${str(fresh)}, HS^2 closed form ${str(hs2)}, printed ${printed}: ${same ? 'EQUAL' : 'DIFFERS'}`);
}
console.log(fail ? `CHECK: FAILS (${fail} differ)` : 'CHECK: both equal (EXACT)');
process.exit(fail ? 1 : 0);
