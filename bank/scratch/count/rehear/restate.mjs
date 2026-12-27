// On trial: the pass's heard rows restated by the step's factor. usage:
//   node restate.mjs --to FOLDER [--fit FILE | --flat X] [--shift K] [--direct DIR]
// FOLDER is a copy of the pass's folder (row/ and press/ in it), made before this runs. Every heard row of its units
// is restated in place: a and e by the factor on the motions' sums, with the free turning's part P added back, c and
// first by theirs; each part, and each count at another temperature, in the same way. The factor's error, as a share
// of a + P, is added to the row's own in quadrature. --shift K moves every factor by K of its errors at once, for the
// two bounding sheets. --flat X sets every factor to X, a probe of the chain. Each row is marked `restated`.
import fs from 'node:fs';
import { join } from 'node:path';
import { value } from './basis.mjs';
import { rowsOf } from '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/count5v.mjs';

const argv = process.argv.slice(2), flag = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const TO = flag('--to', null), FLAT = flag('--flat', null), SHIFT = Number(flag('--shift', 0));
if (!TO) throw new Error('--to FOLDER');
const fit = FLAT === null ? JSON.parse(fs.readFileSync(flag('--fit', null), 'utf8')) : null, P = fit ? fit.P : 0.063533;
const KINDS = ['a', 'e', 'c', 'first'];
// the four factors and their errors at a row's place, counted at T on a spectrum walked at Tw
function factors(q, T) {
  if (FLAT !== null) return { f: Object.fromEntries(KINDS.map((k) => [k, Number(FLAT)])), err: Object.fromEntries(KINDS.map((k) => [k, 0.0])) };
  const of = q.of === 'ice' ? 'ice' : 'fluid', at = { T, Tw: q.t, r: q.rho?.[0], v: q.v }, f = {}, err = {};
  for (const k of KINDS) { const g = fit[of][k]; f[k] = 1.0 + value(g, at) + (SHIFT * g.err); err[k] = g.err; }
  return { f, err };
}
const pair = (F, x, add) => (Array.isArray(x) ? [(F * (x[0] + add)) - add, Math.abs(F) * x[1]] : (F * (x + add)) - add);
const files = [];
for (const kind of ['press', 'row']) for (const f of fs.readdirSync(join(TO, kind)).filter((x) => /^(W[124]_?.*|R1w?|R2_.*|R3_.*)\.json$/.test(x)).sort()) files.push(join(TO, kind, f));
let n = 0; const all = [], told = [];
for (const file of files) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!j.counted?.length) continue;
  for (const q of j.counted) {
    if (!q) continue;
    if (q.restated) throw new Error(`${file}: a row is restated already`);
    const { f, err } = factors(q, q.t), was = { a: q.a, e: q.e, c: q.c, first: q.first };
    q.a = pair(f.a, q.a, P); q.e = pair(f.e, q.e, P); q.c = pair(f.c, q.c, 0.0); q.first = pair(f.first, q.first, 0.0);
    for (const p of q.parts ?? []) {
      p.a = pair(f.a, p.a, P); p.e = pair(f.e, p.e, P); p.c = pair(f.c, p.c, 0.0); p.first = pair(f.first, p.first, 0.0);
      for (const x of p.also ?? []) { const g = factors(q, x.T).f; x.a = pair(g.a, x.a, P); x.e = pair(g.e, x.e, P); }
    }
    for (const x of q.also ?? []) { const g = factors(q, x.T).f; x.a = pair(g.a, x.a, P); x.e = pair(g.e, x.e, P); }
    q.restated = { by: 'the walk\'s step, on trial: right over read as a smooth function', factor: f, error: err, shift: SHIFT, was };
    all.push({ ...q, unit: j.unit }); n++;
  }
  told.push([file, j]);
}
// rule 3's own error of a row, as the chain forms it, with the factor's error beside it
const own = rowsOf(all).map((r) => r.own);
let k = 0;
for (const [file, j] of told) {
  for (const q of j.counted) { if (!q) continue; q.a[1] = Math.hypot(own[k], q.restated.error.a * Math.abs(q.a[0] + P)); q.restated.own = own[k]; k++; }
  fs.writeFileSync(file, `${JSON.stringify(j)}\n`);
}
const fa = all.map((q) => q.restated.factor.a), fe = all.map((q) => q.restated.factor.e), fc = all.map((q) => q.restated.factor.c);
const span = (v) => `${(100 * (Math.min(...v) - 1)).toFixed(2)} to ${(100 * (Math.max(...v) - 1)).toFixed(2)}%`;
console.log(`${n} rows of ${told.length} units restated in ${TO}${SHIFT ? `, every factor moved by ${SHIFT} of its errors` : ''}: a by ${span(fa)}, e by ${span(fe)}, c by ${span(fc)}`);
