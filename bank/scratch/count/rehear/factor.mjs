// On trial: the units heard again (rehear/row, rehear/press) against the pass's own files, and the factor right over
// read. usage: node factor.mjs [--pass DIR] [--out FILE]
//   1. each unit heard again is the pass's by its calls, steps, digests, and its S5n rows by bits
//   2. a row's factors: the count under the walk's step over the count at a step of zero, on the motions' sums (the
//      free turning's part P added back to the free energy and the energy), for a, e, c and first, each with its
//      error over the parts; the same at the temperatures of `also`
//   3. the factors as smooth functions: the fluid's of density and temperature, ice's of volume and temperature
import fs from 'node:fs';
import { join } from 'node:path';

const S = '/tmp/claude-0/s/584917408965/scratchpad', W = `${S}/tmp/gap/build/count`, argv = process.argv.slice(2);
const flag = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const PASS = flag('--pass', `${S}/tmp/sheet8/now`), FROM = flag('--from', `${W}/rehear`), OUT = flag('--out', `${FROM}/factor.json`);
const KB = 0.0083144626, ACCEL = 100.0, MOL = JSON.parse(fs.readFileSync(`${W}/rehear/molecule.json`, 'utf8'));
const mean = (v) => v.reduce((a, b) => a + b, 0.0) / v.length;
const sem = (v) => (v.length < 2 ? null : Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0.0) / (v.length - 1) / v.length));
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
// rule 1's table of the chain, [t, c, error] by lines: the walk's own temperature is c t
const COOL = JSON.parse(fs.readFileSync(`${PASS}/press/readings.json`, 'utf8')).cool;
const cool = (t) => { const k = COOL.findIndex((q) => t <= q[0]), [a, b] = k < 0 ? [COOL.at(-1), COOL.at(-1)] : [COOL[Math.max(0, k - 1)], COOL[k]]; return a === b ? a[1] : a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1])); };
const rowsIn = (j) => (j.counted ?? (j.row?.counted ? [j.row.counted] : [])).filter(Boolean);

// ---- 1. the units ---------------------------------------------------------------------------------------------------
const units = [];
for (const kind of ['row', 'press']) {
  const dir = join(FROM, kind);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => /^(W[124]_?.*|R1w?_.*|R2_.*|R3_.*)\.json$/.test(x)).sort()) {
    const mine = load(join(dir, f)), was = load(join(PASS, kind, f)), bad = [];
    for (const k of ['calls', 'steps', 'ops_fnv', 'state_digest', 'k_digest', 'n']) if (mine[k] !== was[k]) bad.push(`${k} ${mine[k]} against ${was[k]}`);
    const a = rowsIn(mine), b = rowsIn(was);
    if (a.length !== b.length) bad.push(`${a.length} rows against ${b.length}`);
    let words = 0;
    a.forEach((r, i) => {
      const q = b[i]; if (!q) return;
      for (const k of ['a', 'e', 'c', 'first']) { words += 2; if (r[k][0] !== q[k][0] || r[k][1] !== q[k][1]) bad.push(`row ${i} ${k}: ${r[k]} against ${q[k]}`); }
      words += 1; if (r.t !== q.t) bad.push(`row ${i} t`);
      r.parts.forEach((p, n) => { for (const k of ['t', 'a', 'e', 'c', 'first']) { words++; if (p[k] !== q.parts[n][k]) bad.push(`row ${i} part ${n} ${k}`); } });
      (r.also ?? []).forEach((x, n) => { for (const k of ['a', 'e']) { words += 2; if (x[k][0] !== q.also[n][k][0]) bad.push(`row ${i} also ${n} ${k}`); } });
    });
    units.push({ unit: mine.unit, kind, file: f, rows: a, bad, words });
    console.log(`${mine.unit}: ${a.length} rows, ${mine.steps} steps, ${mine.calls} calls; ${bad.length ? `NOT the pass's: ${bad.slice(0, 4).join('; ')}` : `the pass's by its calls, steps and digests, and ${words} numbers of its rows by bits`}`);
  }
}

// ---- 2. a row's factors ---------------------------------------------------------------------------------------------
// P, the free turning's own part: the motions' sum less the whole, read 0, times kT
const rows = [];
for (const u of units) for (const [i, r] of u.rows.entries()) {
  const per = r.parts.map((p) => {
    const s = p.s5c, kT = KB * p.t, sum = (x, k) => x.r[k].slice(0, 4).reduce((a, b) => a + b, 0.0);
    const P = (sum(s.read, 0) - s.read.r[0][4]) * kT;
    const f = { a: sum(s.right, 0) / sum(s.read, 0), e: sum(s.right, 1) / sum(s.read, 1), c: s.right.r[2][4] / s.read.r[2][4], first: sum(s.right, 3) / sum(s.read, 3) };
    const frees = [0, 1, 3].flatMap((k) => [(sum(s.read, k) - s.read.r[k][4]) * kT, (sum(s.right, k) - s.right.r[k][4]) * kT]);
    const also = (s.more ?? []).map((m, n) => { const kTa = KB * m.T, Pa = P / kTa, a0 = p.also[n].a / kTa, e0 = p.also[n].e / kTa; return { T: m.T, a: sum(m, 0) / (a0 + Pa), e: sum(m, 1) / (e0 + Pa) }; });
    // the count at the walk's own temperature, direct, against rule 1's form from the three at t
    const To = s.own.T, direct = s.own.r[0][4] * KB * To, a = s.right.r[0][4] * kT, e = s.right.r[1][4] * kT, c = s.right.r[2][4] * KB;
    const moved = a + (((a - e) * (To - p.t)) / p.t) - ((c * ((To - p.t) ** 2)) / (2.0 * p.t));
    // each motion's own heat of speeds, from row 0 of the sums: travel, and the turnings by the take's own form
    const q = s.squares, sq = q ? q.sums.map((x) => x / (q.count * q.named)) : null;
    const Tq = sq ? [(MOL.mass * sq[0]) / (3 * KB * ACCEL), ...MOL.moments.map((x, k) => (x * sq[1 + k]) / (KB * ACCEL))] : null;
    return { t: p.t, P, frees, f, also, Tq, heat: s.right.heat, own: To, direct, moved, a_read: p.a, a_right: a, e_read: p.e, e_right: e, pushed: s.right.r[5][4] * kT, first_right: s.right.r[3][4] * kT, apart: s.apart };
  });
  const of = (g) => [mean(per.map(g)), sem(per.map(g))];
  const row = { unit: u.unit, i, of: r.of, T: r.T, t: r.t, rho: r.rho?.[0] ?? null, v: r.v ?? null, side: r.side ?? null, parts: per.length,
    P: mean(per.map((p) => p.P)), frees: [0, 1, 2, 3, 4, 5].map((k) => mean(per.map((p) => p.frees[k]))), Fa: of((p) => p.f.a), Fe: of((p) => p.f.e), Fc: of((p) => p.f.c), F1: of((p) => p.f.first),
    heat: [0, 1, 2, 3, 4].map((q) => mean(per.map((p) => p.heat[q]))), Tq: per[0].Tq ? [0, 1, 2, 3].map((q) => mean(per.map((p) => p.Tq[q] / p.t))) : null, own: of((p) => p.own), a_read: of((p) => p.a_read), a_right: of((p) => p.a_right),
    e_read: of((p) => p.e_read), e_right: of((p) => p.e_right), direct: of((p) => p.direct), moved: of((p) => p.moved),
    rule1: cool(r.t), moved_off: of((p) => (p.direct / p.moved) - 1),
    also: (per[0].also ?? []).map((_, n) => ({ T: mean(per.map((p) => p.also[n].T)), Fa: of((p) => p.also[n].a), Fe: of((p) => p.also[n].e) })), apart: per[0].apart };
  rows.push(row);
}
const pc = (x) => `${(100 * (x - 1)).toFixed(2)}`, pm = ([x, dx]) => `${pc(x)} ± ${dx === null ? 'none' : (100 * dx).toFixed(2)}`;
console.log('\nrow: T, density or volume; right over read less 1, %, for a, e, c, first (on the motions\' sums); the whole\'s heat; the places\' T by the count; a as read and right, kJ/mol');
for (const r of rows) {
  console.log(`${r.unit.padEnd(9)} ${r.of.padEnd(5)} ${String(r.T).padStart(4)} K ${(r.rho !== null ? `${r.rho.toFixed(3)} g/cm3` : `${r.v.toFixed(2)} A3`).padEnd(12)} a ${pm(r.Fa)}  e ${pm(r.Fe)}  c ${pm(r.Fc)}  first ${pm(r.F1)}  heat ${r.heat[4].toFixed(4)}  T' ${r.own[0].toFixed(2)} (${(r.own[0] / r.t).toFixed(4)} t; rule 1's ${cool(r.t).toFixed(4)} t)  a ${r.a_read[0].toFixed(4)} -> ${r.a_right[0].toFixed(4)}`
    + `${r.Tq ? `  speeds' heat over t, travel and turnings: ${r.Tq.map((x) => x.toFixed(3)).join(' ')}; S5c's heats over the whole's: ${r.heat.slice(0, 4).map((x) => (x / r.heat[4]).toFixed(3)).join(' ')}` : ''}`
    + `${r.also.length ? `  also ${r.also.map((x) => `${x.T.toFixed(0)} K a ${pm(x.Fa)} e ${pm(x.Fe)}`).join('; ')}` : ''}`);
}
fs.writeFileSync(OUT, `${JSON.stringify({ rows })}\n`);
const fr = rows.flatMap((r) => r.frees);
if (fr.length) console.log(`\nthe free turning's part, the motions' sum less the whole, of a, e and first under both counts: ${Math.min(...fr).toFixed(6)} to ${Math.max(...fr).toFixed(6)} kJ/mol`);
console.log(`${rows.length} rows of ${units.length} units -> ${OUT}`);
