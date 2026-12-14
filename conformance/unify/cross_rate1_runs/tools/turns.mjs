// CROSS-RATE-1 (conformance/unify/CROSS_RATE1_STAKE.md, section 2): the turns at equal chi, by bisection on the referee's
// own levels and spin vectors, before any lane job. chi_L(eps) is the median over the mirror modes of |E_+2 - E_0| / theta,
// theta the angle between u_1 and u_-1, both from br3ref mirror's .ref (refonly=1: no request is written).
//   node turns.mjs <br3ref> <work dir> <out turns.txt> [plant=chi]
// turns.txt: `L j eps-bits eps chi target` a line. plant=chi: box 27 at box 21's turns (P-CHI), written to <out> as given.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [BIN, W, OUT] = process.argv.slice(2), PLANT = process.argv.includes('plant=chi');
mkdirSync(W, { recursive: true });
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const hx = (x) => { dv.setFloat64(0, x); return dv.getBigUint64(0).toString(16); };
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const chi = (L, eps) => {
  writeFileSync(`${W}/sched_${L}.txt`, 'AS1 ' + Array.from({ length: 512 }, (_, b) => (54 * b) % (2 * L)).join(' ') + '\n');
  execFileSync(BIN, ['mirror', String(L), `${W}/sched_${L}.txt`, hx(Math.log(2)), hx(0.14), hx(eps), 'T', `${W}/t.req`, 'refonly=1'], { stdio: 'ignore' });
  const r = readFileSync(`${W}/t.req.ref`, 'utf8').split('\n').filter(Boolean).map((l) => l.split(' ').slice(2).map(fx));
  // fields after tag and key: eps gamma dm(6) ev(2) angle rates(6); dm[5] is E_+2 - E_0 (copy +2 against the middle copy)
  return median(r.map((v) => Math.abs(v[2 + 5]) / v[10]));
};
const out = [];
const targets = [0, 1, 2].map((j) => { const e = 2 ** j / 1024, x = chi(21, e); out.push(`21 ${j} ${hx(e)} ${e.toExponential(9)} ${x.toExponential(12)} ${x.toExponential(12)}`); return x; });
for (const L of [15, 27]) for (const j of [0, 1, 2]) {
  if (PLANT && L === 27) { const e = 2 ** j / 1024; out.push(`27 ${j} ${hx(e)} ${e.toExponential(9)} ${chi(27, e).toExponential(12)} ${targets[j].toExponential(12)}`); continue; }
  let lo = (2 ** j / 1024) / 4, hi = (2 ** j / 1024) * 4, n = 0;
  while (chi(L, lo) > targets[j]) lo /= 2; while (chi(L, hi) < targets[j]) hi *= 2;
  let e = Math.sqrt(lo * hi), x = chi(L, e);
  while (Math.abs(x / targets[j] - 1) > 1e-10 && hi / lo - 1 > 1e-14 && n < 200) { if (x < targets[j]) lo = e; else hi = e; e = Math.sqrt(lo * hi); x = chi(L, e); n++; }
  out.push(`${L} ${j} ${hx(e)} ${e.toExponential(9)} ${x.toExponential(12)} ${targets[j].toExponential(12)}`);
  console.log(`turns: box ${L}, j ${j}: eps ${e.toExponential(9)}, chi ${x.toExponential(12)} against ${targets[j].toExponential(12)}, ${n} steps`);
}
writeFileSync(OUT, out.join('\n') + '\n');
console.log(`DONE turns ${OUT}`);
