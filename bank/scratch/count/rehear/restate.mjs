// On trial: the pass's heard rows restated by the step's factor. usage:
//   node restate.mjs --to FOLDER [--fit FILE | --flat X] [--heard FILE] [--shift K] [--lift X] [--bare] [--rows]
// FOLDER is a copy of the pass's folder (row/ and press/ in it), made before this runs. Every heard row of its units
// is restated in place: a and e by the factor on the motions' sums, with the free turning's part P added back, c and
// first by theirs; each part, and each count at another temperature, in the same way. The factor's error, as a share
// of a + P, is added to the row's own in quadrature. --shift K moves every factor by K of its errors at once, for the
// two bounding sheets. --flat X sets every factor to X, a probe of the chain. Each row is marked `restated`.
// --lift X multiplies every factor by 1 + X: the size of what the spring's weight leaves, were it in every row.
// --rows prints each row's place and factors. --heard FILE is factor.json: a row that was heard again takes its own
// factor, right over read on the same walk, and that factor's own error, in place of the function's. --bare adds
// no error of the factor, a probe of the chain's weights.
import fs from 'node:fs';
import { join } from 'node:path';
import { value, REGION } from './basis.mjs';
import { rowsOf } from '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/count5v.mjs';

const argv = process.argv.slice(2), flag = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const TO = flag('--to', null), FLAT = flag('--flat', null), SHIFT = Number(flag('--shift', 0)), LIFT = Number(flag('--lift', 0));
if (!TO) throw new Error('--to FOLDER');
const fit = FLAT === null ? JSON.parse(fs.readFileSync(flag('--fit', null), 'utf8')) : null, P = fit ? fit.P : 0.063533;
const KINDS = ['a', 'e', 'c', 'first'], BARE = argv.includes('--bare');
const HEARD = new Map();
if (flag('--heard', null)) for (const r of JSON.parse(fs.readFileSync(flag('--heard', null), 'utf8')).rows) HEARD.set(`${r.t}|${r.a_read[0]}`, r);
// the four factors and their errors at a row's place, counted at T on a spectrum walked at Tw
function factors(q, T) {
  const h = HEARD.get(`${q.t}|${q.was ? q.was.a[0] : q.a[0]}`);
  if (h && FLAT === null) {
    const x = T === q.t ? { Fa: h.Fa, Fe: h.Fe, Fc: h.Fc, F1: h.F1 } : h.also.find((y) => y.T === T);
    if (x) return { f: { a: x.Fa[0] * (1.0 + LIFT), e: x.Fe[0] * (1.0 + LIFT), c: (x.Fc ?? [NaN])[0] * (1.0 + LIFT), first: (x.F1 ?? [NaN])[0] * (1.0 + LIFT) }, err: { a: x.Fa[1], e: x.Fe[1], c: (x.Fc ?? [0])[1], first: (x.F1 ?? [0])[1] }, heard: true };
  }
  if (FLAT !== null) return { f: Object.fromEntries(KINDS.map((k) => [k, Number(FLAT)])), err: Object.fromEntries(KINDS.map((k) => [k, 0.0])) };
  const of = q.of === 'ice' ? 'ice' : 'fluid', at = { T, Tw: q.t, r: q.rho?.[0], v: q.v }, f = {}, err = {};
  for (const k of KINDS) { const g = fit[of][k], e = (of === 'fluid' ? g.err_by?.[REGION(at.r)] : undefined) ?? g.err; f[k] = (1.0 + value(g, at) + (SHIFT * e)) * (1.0 + LIFT); err[k] = e; }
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
    const { f, err, heard } = factors(q, q.t), was = { a: q.a, e: q.e, c: q.c, first: q.first }; q.was = was;
    q.a = pair(f.a, q.a, P); q.e = pair(f.e, q.e, P); q.c = pair(f.c, q.c, 0.0); q.first = pair(f.first, q.first, 0.0);
    for (const p of q.parts ?? []) {
      p.a = pair(f.a, p.a, P); p.e = pair(f.e, p.e, P); p.c = pair(f.c, p.c, 0.0); p.first = pair(f.first, p.first, 0.0);
      for (const x of p.also ?? []) { const g = factors(q, x.T).f; x.a = pair(g.a, x.a, P); x.e = pair(g.e, x.e, P); }
    }
    for (const x of q.also ?? []) { const g = factors(q, x.T).f; x.a = pair(g.a, x.a, P); x.e = pair(g.e, x.e, P); }
    delete q.was;
    q.restated = { by: heard ? 'the walk\'s step, on trial: this row heard again, right over read on the same walk' : 'the walk\'s step, on trial: right over read as a smooth function', heard: !!heard, factor: f, error: err, shift: SHIFT, lift: LIFT, was };
    all.push({ ...q, unit: j.unit }); n++;
  }
  told.push([file, j]);
}
// rule 3's own error of a row, as the chain forms it, with the factor's error beside it
const own = rowsOf(all).map((r) => r.own);
let k = 0;
for (const [file, j] of told) {
  for (const q of j.counted) { if (!q) continue; q.a[1] = BARE ? own[k] : Math.hypot(own[k], q.restated.error.a * Math.abs(q.a[0] + P)); q.restated.own = own[k]; k++; }
  fs.writeFileSync(file, `${JSON.stringify(j)}\n`);
}
const fa = all.map((q) => q.restated.factor.a), fe = all.map((q) => q.restated.factor.e), fc = all.map((q) => q.restated.factor.c);
const span = (v) => `${(100 * (Math.min(...v) - 1)).toFixed(2)} to ${(100 * (Math.max(...v) - 1)).toFixed(2)}%`;
if (argv.includes('--rows')) for (const q of all) console.log(`${q.unit.padEnd(10)} ${q.restated.heard ? 'heard' : '     '} ${q.of.padEnd(5)} ${q.t.toFixed(0).padStart(4)} K ${q.rho ? `${q.rho[0].toFixed(3)} g/cm3` : `${q.v.toFixed(2)} A3   `}  a ${(100 * (q.restated.factor.a - 1)).toFixed(2)} ± ${(100 * q.restated.error.a).toFixed(2)}%  e ${(100 * (q.restated.factor.e - 1)).toFixed(2)}%  c ${(100 * (q.restated.factor.c - 1)).toFixed(2)}%  first ${(100 * (q.restated.factor.first - 1)).toFixed(2)}%   a ${q.restated.was.a[0].toFixed(4)} -> ${q.a[0].toFixed(4)} ± ${q.a[1].toFixed(4)} (its own ${q.restated.own.toFixed(4)})`);
console.log(`${n} rows of ${told.length} units restated in ${TO}, ${all.filter((q) => q.restated.heard).length} by their own factor${LIFT ? `, every factor lifted by ${(100 * LIFT).toFixed(2)}%` : ''}${SHIFT ? `, every factor moved by ${SHIFT} of its errors` : ''}: a by ${span(fa)}, e by ${span(fe)}, c by ${span(fc)}`);
