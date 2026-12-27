// LINE THREE's one gate (on trial): the bars of REPORT.md read on the runs' files, each with its planted fault, and the
// one table. node gate3.mjs [--no-plants]. Exit 0 when every bar is met and every planted fault turns its test red.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url)), at = (f) => join(D, f), J = (f) => JSON.parse(readFileSync(at(f), 'utf8')), has = (f) => existsSync(at(f));
const PLANTS = !process.argv.includes('--no-plants'), lines = [], say = (s) => { lines.push(s); console.log(s); };
const pm = (v, d = 3) => `${v[0].toFixed(d)} ± ${v[1].toFixed(d)}`, pc = (v, d = 1) => `${(100 * (v[0] - 1)).toFixed(d)} ± ${(100 * v[1]).toFixed(d)}%`;
const tests = []; let notRun = 0; const missing = (t) => { notRun++; say(`NOT RUN ${t}`); };
function test(name, bar, read, pass, plants = []) { tests.push({ name, bar, read, pass, plants }); say(`${pass ? 'MET   ' : 'MISSED'} ${name}: ${read} [bar: ${bar}]`); for (const p of plants) say(`         planted${p.cond ? ' (conditional: "if a pair cannot show it")' : ''}: ${p.what}: ${p.read} -> ${p.red ? 'red, caught' : p.cond ? 'not red: this bar does not tell it from the kept word' : 'NOT CAUGHT'}`); }
// a reading file, formed anew where a plant asks for one
function reading(kind, name, plant = '') {
  const f = `${name}.read${plant ? `.${plant}` : ''}.json`;
  if (!has(`${name}.bin`)) return null;
  execFileSync('node', [at(kind === 'one' ? 'read1.mjs' : 'read3.mjs'), at(name), ...(plant ? ['--plant', plant] : []), '--quiet'], { stdio: 'inherit' });   // formed anew from the rows at every gate
  return J(f);
}

// ---- B0 ----------------------------------------------------------------------------------------------------------------
{
  const ex = J('b0_exact.json'), carried = (d) => { const F = Object.fromEntries(d.P.map((p, i) => [p, d.dF[i][1]])); return [F[32][0] + (F[32][0] - F[16][0]) / 3, Math.hypot((4 / 3) * F[32][1], F[16][1] / 3), F]; };
  const ok = ([c, e]) => Math.abs(c / ex.exactF - 1) <= 0.01 && Math.abs(c - ex.exactF) <= 3 * e;
  const main = J('rc_main.json'), cm = carried(main), plants = [];
  if (has('rc_plant_moments.json')) { const cp = carried(J('rc_plant_moments.json')); plants.push({ what: 'the moments of inertia in the links', read: `${cp[0].toFixed(4)} (${(100 * (cp[0] / ex.exactF - 1)).toFixed(1)}%)`, red: !ok(cp) }); }
  plants.push({ what: 'a ring of 4 read as exact', read: `${cm[2][4][0].toFixed(4)} (${(100 * (cm[2][4][0] / ex.exactF - 1)).toFixed(1)}%)`, red: !ok([cm[2][4][0], cm[2][4][1]]) });
  test('B0 the ring on the exact rotor', 'within 1.0% of exact and within 3 errors', `carried ${cm[0].toFixed(4)} ± ${cm[1].toFixed(4)} against ${ex.exactF.toFixed(4)} kJ/mol: ${(100 * (cm[0] / ex.exactF - 1)).toFixed(2)}%, ${((cm[0] - ex.exactF) / cm[1]).toFixed(1)} errors`, ok(cm), plants);
}

// ---- B0b: the free ring's own widths (added after B0, before any run of parts 1 and 2 was read) ---------------------------
{
  const files = ['rw_2400_16.json', 'rw_2400_32.json'].filter(has).map(J), ok = (list) => list.every((r) => r.ratio.every((x) => Math.abs(x - 1) <= 0.02)), show = (list) => list.map((r) => `ring of ${r.P}: ${r.ratio.map((x, k) => `${['x', 'y', 'z', 'place'][k]} ${x.toFixed(4)} ± ${r.err[k].toFixed(4)}`).join(', ')}`).join('; ');
  if (files.length === 2) { const plants = has('rw_plant.json') ? [{ what: 'the moments of inertia in the links', read: show([J('rw_plant.json')]), red: !ok([J('rw_plant.json')]) }] : []; test('B0b the free ring\'s widths about the body\'s three axes and along a line, 2400 K', 'each width² within 2% of the free top\'s own hbar²/(12 I kT)(1 − 1/P²)', show(files), ok(files), plants); } else missing('B0b: the files of the ring\'s widths are not here');
}

// ---- part 1 ---------------------------------------------------------------------------------------------------------------
const ONE = {}, TS1 = [240, 300];
for (const n of [1, 2, 3, 4]) for (const T of TS1) { const r = reading('one', `one_n${n}_T${T}`); if (r) ONE[`${n}_${T}`] = r; }
const ALONE = {};
for (const j of [1, 2, 3, 4]) for (const T of TS1) { const r = j === 1 ? ONE[`1_${T}`] : reading('one', `one_p${j}_T${T}`); if (r) ALONE[`${j}_${T}`] = r; }
// B1
{
  const got = TS1.map((T) => ONE[`1_${T}`]).filter(Boolean);
  if (got.length === 2) {
    const worst = Math.max(...got.map((r) => Math.abs(r.reads.summed_less_pairs_kept[0]))), plants = [];
    if (PLANTS) { const w = Math.max(...TS1.map((T) => Math.abs(reading('one', `one_n1_T${T}`, 'secondpair').reads.summed_less_pairs_kept[0]))); plants.push({ what: 'a second pair added to the sum at n = 1', read: `${w.toExponential(2)} kJ/mol apart`, red: !(w <= 1e-9) }); }
    test('B1 one pair is its own sum (n = 1)', 'within 1e-9 kJ/mol', `(c) kept and (b2) kept ${worst.toExponential(1)} kJ/mol apart at 240 and 300 K`, worst <= 1e-9, plants);
  } else missing('B1: the files of n = 1 are not here');
}
// B2
{
  const keys = []; for (const n of [2, 3, 4]) for (const T of TS1) keys.push([n, T]);
  if (keys.every(([n, T]) => ONE[`${n}_${T}`])) {
    const rd = (plant) => keys.map(([n, T]) => (plant ? reading('one', `one_n${n}_T${T}`, plant) : ONE[`${n}_${T}`]).reads.whole_kept_over), ok = (list) => list.every((v) => Math.abs(v[0] - 1) <= 0.05);
    const main = rd(''), show = (list) => list.map((v, k) => `n ${keys[k][0]} ${keys[k][1]} K ${pc(v)}`).join('; '), edge = main.filter((v) => Math.abs(Math.abs(v[0] - 1) - 0.05) < v[1]).length, plants = [];
    if (PLANTS) { for (const [pl, what] of [['halfhbar', 'hbar halved in the count\'s weight'], ['pairsum', 'the sum of pairs in the kept word\'s place']]) { const r = rd(pl); plants.push({ what, read: `${show(r)}${pl === 'pairsum' ? ` (${r.filter((v) => Math.abs(v[0] - 1) > 0.05).length} of six outside the bar)` : ''}`, red: !ok(r), cond: pl === 'pairsum' }); } }
    test('B2 the kept word against exact, n = 2, 3, 4', 'each of six within 5%', `${show(main)}${edge ? `; ${edge} of them with the bar's edge inside the error` : ''}`, ok(main), plants);
  } else missing('B2: the files of n = 2, 3, 4 are not all here');
}
// B5 (added after B2 was read, before any run of (b3)): at n = 2 the table of pairs and triples is the whole law's
{
  const got = TS1.map((T) => ONE[`2_${T}`]).filter((r) => r && r.has3);
  if (got.length === 2) {
    const worst = Math.max(...got.map((r) => Math.abs(r.reads.whole_less_triples_kept[0]))), plants = [];
    if (PLANTS && TS1.every((T) => has(`one_n2_T${T}.tri.notriple.bin`))) { const w = Math.max(...TS1.map((T) => Math.abs(reading('one', `one_n2_T${T}`, 'notriple').reads.whole_less_triples_kept[0]))); plants.push({ what: 'the triples\' thirds left out', read: `${w.toExponential(2)} kJ/mol apart`, red: !(w <= 1e-6) }); }
    test('B5 at n = 2 the table of pairs and triples is the whole law\'s', 'kept words within 1e-6 kJ/mol', `(b3) kept and (b) kept ${worst.toExponential(1)} kJ/mol apart at 240 and 300 K`, worst <= 1e-6, plants);
  } else missing('B5: the triples\' files of n = 2 are not here');
}

// ---- part 2 -----------------------------------------------------------------------------------------------------------------
const FREE = {}, TS3 = [300, 400];
for (const N of [2, 3]) for (const T of TS3) { const r = reading('free', `free${N}_T${T}`); if (r) FREE[`${N}_${T}`] = r; }
{
  if (TS3.every((T) => FREE[`3_${T}`])) {
    const rd = (plant) => TS3.map((T) => (plant ? reading('free', `free3_T${T}`, plant) : FREE[`3_${T}`]).reads.own_kept_over), ok = (list) => list.every((v) => Math.abs(v[0] - 1) <= 0.05), show = (list) => list.map((v, k) => `${TS3[k]} K ${pc(v)}`).join('; ');
    const main = rd(''), edge = main.filter((v) => Math.abs(Math.abs(v[0] - 1) - 0.05) < v[1]).length, plants = [];
    if (PLANTS) for (const [pl, what] of [['halfhbar', 'hbar halved in the count\'s weight'], ['pairsum', 'the sum of the three pairs\' words in the kept word\'s place']]) { const r = rd(pl); plants.push({ what, read: `${show(r)}${pl === 'pairsum' ? ` by each pair's own springs; by each pair's whole table ${show(TS3.map((T) => FREE[`3_${T}`].reads.pall_kept_over))}` : ''}`, red: !ok(r), cond: pl === 'pairsum' }); }
    test('B3 three free waters, the kept word against exact', 'each of two within 5%', `${show(main)}${edge ? `; ${edge} with the bar's edge inside the error` : ''}`, ok(main), plants);
  } else missing('B3: the files of three free waters are not here');
}
// B4
{
  const all = [...Object.entries(ONE).map(([k, r]) => [`n ${k.replace('_', ' at ')} K`, r]), ...Object.entries(ALONE).filter(([k]) => k[0] !== '1').map(([k, r]) => [`neighbour ${k[0]} alone at ${k.slice(2)} K`, r]), ...Object.entries(FREE).map(([k, r]) => [`${k[0]} free at ${k.slice(2)} K`, r])];
  if (all.length) {
    const worst = all.reduce((w, [k, r]) => (Math.abs(r.reads.step[0]) > Math.abs(w[1].reads.step[0]) ? [k, r] : w), all[0]), ok = (list, key = 'step') => list.every(([, r]) => Math.abs(r.reads[key][0]) < 0.03), plants = [];
    // planted: rings of 4 and 8 copies in the place of 16 and 32, on B0's rotor, where both were walked
    { const d = J('rc_main.json'), F = Object.fromEntries(d.P.map((q, k) => [q, d.dF[k][1][0]])), st = (F[8] - F[4]) / F[8]; plants.push({ what: 'rings of 4 and 8 copies in the place of 16 and 32 (B0\'s rotor)', read: `${(100 * st).toFixed(1)}% apart`, red: !(Math.abs(st) < 0.03) }); }
    const s8 = all.map(([, r]) => Math.abs((r.reads.F16[0] - r.reads.F8[0]) / r.reads.F16[0]));
    const edge4 = all.filter(([, r]) => Math.abs(r.reads.step[0]) < 0.03 && Math.abs(r.reads.step[0]) + r.reads.step[1] >= 0.03), second = all.filter((x) => x[0] !== worst[0]).reduce((w, x) => (Math.abs(x[1].reads.step[0]) > Math.abs(w[1].reads.step[0]) ? x : w));
    test('B4 rings of 16 and 32 copies', 'under 3% apart in every run', `largest ${(100 * worst[1].reads.step[0]).toFixed(2)} ± ${(100 * worst[1].reads.step[1]).toFixed(2)}% (${worst[0]}), the next ${(100 * second[1].reads.step[0]).toFixed(2)} ± ${(100 * second[1].reads.step[1]).toFixed(2)}% (${second[0]}), of ${all.length} runs; ${edge4.length} of them with the bar's edge inside the error; their rings of 8 and 16 copies are up to ${(100 * Math.max(...s8)).toFixed(2)}% apart`, ok(all), plants);
  }
}

// ---- the tables -------------------------------------------------------------------------------------------------------------
const SP = {};
for (const n of [1, 2, 3, 4]) for (const T of TS1) if (has(`one_n${n}_T${T}.spread.json`)) SP[`${n}_${T}`] = J(`one_n${n}_T${T}.spread.json`);
const rel = (v, ex) => `${(100 * (v[0] / ex[0] - 1)).toFixed(1)} ± ${(100 * Math.hypot(v[1], v[0] * ex[1] / ex[0]) / ex[0]).toFixed(1)}%`;
say('');
say('TABLE 1. One water of law 7 among n fixed neighbours of law 7\'s ice. Free energy less the classical, kJ/mol; the columns after "exact" are each less exact, in % of exact.');
say('| n | T, K | ring of 16 | ring of 32 | exact (carried) | (a) count read | (b) kept, whole law | (b2) kept, pairs\' tables summed | (b3) kept, pairs\' and triples\' tables | (c) kept, sum of pairs\' words | (c1) pairs alone, kept | (c1) pairs alone, exact | (d) coins | (d) three values | first order in hbar², read | rings about its rest | mean of two ends |');
say('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const REST = has('rest.json') ? J('rest.json') : [];
const sumAlone = (n, T, key) => { let s = 0, e = 0; for (let j = 1; j <= n; j++) { const r = ALONE[`${j}_${T}`]; if (!r) return null; s += r.reads[key][0]; e += r.reads[key][1] ** 2; } return [s, Math.sqrt(e)]; };
for (const n of [1, 2, 3, 4]) for (const T of TS1) {
  const r = ONE[`${n}_${T}`]; if (!r) continue; const R = r.reads, ex = R.F, sp = SP[`${n}_${T}`], ak = sumAlone(n, T, 'whole_kept'), ae = sumAlone(n, T, 'F');
  say(`| ${n} | ${T} | ${pm(R.F16)} | ${pm(R.F32)} | ${pm(ex)} | ${pc(R.whole_read_over)} | ${pc(R.whole_kept_over)} | ${pc(R.summed_kept_over)} | ${n === 1 ? 'no triple' : r.has3 ? pc(R.triples_kept_over) : 'not run'} | ${pc(R.pairs_kept_over)} | ${ak ? rel(ak, ex) : 'not run'} | ${ae ? rel(ae, ex) : 'not run'} | ${sp ? rel(sp.coins.F, ex) : 'not run'} | ${sp ? rel(sp.three.F, ex) : 'not run'} | ${pc(R.first_read_over)} | ${(() => { const q = REST.find((x) => x.n === n); return q && n > 1 ? rel([q[`word${T}`], 0], ex) : 'outside the hold'; })()} | ${pc(R.whole_ends_over)} |`);
}
say('');
say('TABLE 2. The same water: energy less the classical, kJ/mol, and the place.');
say('| n | T, K | energy, ring of 16 | ring of 32 | exact (carried) | (a) read | (b) kept | (d) coins | (d) three | place moved, A: exact | (b) kept | (d) coins | (b) from exact, A |');
say('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const n of [1, 2, 3, 4]) for (const T of TS1) {
  const r = ONE[`${n}_${T}`]; if (!r) continue; const R = r.reads, sp = SP[`${n}_${T}`];
  say(`| ${n} | ${T} | ${pm(R.E16)} | ${pm(R.E32)} | ${pm(R.E)} | ${rel(R.whole_read_E, R.E)} | ${pc(R.whole_kept_E_over)} | ${sp ? rel(sp.coins.E, R.E) : 'not run'} | ${sp ? rel(sp.three.E, R.E) : 'not run'} | ${pm(R.shift, 4)} | ${pm(R.whole_kept_shift, 4)} | ${sp ? pm(sp.coins.shift, 4) : 'not run'} | ${pm(R.whole_kept_from_exact, 4)} |`);
}
say('');
say('TABLE 3. What a pair cannot show. kJ/mol. The words are kept words; each difference of two words is read on the same places, so its error is small.');
say('| case | exact | (b) kept, whole law, less exact | (c) sum of pairs\' words, less exact | (b) − (c) | of it, what a pair\'s table lacks: (b) − (b2) | of it, the weight bends: (b2) − (c) | what the triples do not hold: (b) − (b3) | each pair alone on its own walk: exact words summed, less exact |');
say('|---|---|---|---|---|---|---|---|---|');
const less = (v, ex) => [v[0] - ex[0], Math.hypot(v[1], ex[1])];
for (const n of [1, 2, 3, 4]) for (const T of TS1) {
  const r = ONE[`${n}_${T}`]; if (!r) continue; const R = r.reads, ae = sumAlone(n, T, 'F');
  const kl = R.whole_kept_less, pl = R.pairs_kept_less;
  say(`| one water, ${n} neighbour${n > 1 ? 's' : ''}, ${T} K | ${pm(R.F)} | ${pm(kl)} | ${pm(pl)} | ${pm(R.whole_less_pairs_kept, 4)} | ${pm(R.whole_less_summed_kept, 4)} | ${pm(R.summed_less_pairs_kept, 4)} | ${n === 1 ? 'no triple' : r.has3 ? (n === 2 ? `${R.whole_less_triples_kept[0].toExponential(1)} (the same table)` : pm(R.whole_less_triples_kept, 6)) : 'not run'} | ${n === 1 ? '0 (the same walk)' : ae ? pm(less(ae, R.F)) : 'not run'} |`);
}
for (const T of TS3) {
  const r = FREE[`3_${T}`]; if (!r) continue; const R = r.reads, two = FREE[`2_${T}`];
  const own2 = [R.own_less_own2_kept[0], R.own_less_own2_kept[1]], curve = R.own2_less_pown_kept;
  say(`| three free waters, ${T} K | ${pm(R.F)} | ${pm(R.own_kept_less)} | ${pm(R.pown_kept_less)} | ${pm(R.own_less_pown_kept, 4)} | ${pm(own2, 4)} | ${pm(curve, 4)} | 0 (three waters are one triple) | ${two ? pm(less([3 * two.reads.F[0], 3 * two.reads.F[1]], R.F)) : 'not run'} |`);
}
say('');
say('TABLE 4. Three free waters held within 4 A of their centre (and two in the same hold). Free energy less the classical, kJ/mol for all the waters; words in % from exact.');
say('| waters | T, K | exact | exact energy | count read (own) | kept, own tables, whole law | kept, own tables, pairs alone | kept, sum of pairs\' words (own) | kept, sum of pairs\' words (nine springs) | kept, whole table | kept energy (own) | mean O-O classical, exact, kept, A |');
say('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const N of [3, 2]) for (const T of TS3) {
  const r = FREE[`${N}_${T}`]; if (!r) continue; const R = r.reads;
  say(`| ${N} | ${T} | ${pm(R.F)} | ${pm(R.E)} | ${pc(R.own_read_over)} | ${pc(R.own_kept_over)} | ${pc(R.own2_kept_over)} | ${pc(R.pown_kept_over)} | ${pc(R.pall_kept_over)} | ${pc(R.all_kept_over)} | ${pc(R.own_kept_E_over)} | ${R.oo_classical[0].toFixed(3)}, ${R.oo_exact_mean[0].toFixed(3)} ± ${R.oo_exact_mean[1].toFixed(3)}, ${R.own_kept_oo[0].toFixed(3)} |`);
}
for (const T of TS3) { const a = FREE[`3_${T}`], b = FREE[`2_${T}`]; if (a && b) say(`three free waters at ${T} K: the three's exact word ${pm(a.reads.F)}; three times a pair's own exact word ${pm([3 * b.reads.F[0], 3 * b.reads.F[1]])}; the factor on the weight Z(quantum)/Z(classical) ${pm(a.reads.w, 4)} against the pair's cubed ${(b.reads.w[0] ** 3).toFixed(4)} ± ${(3 * b.reads.w[0] ** 2 * b.reads.w[1]).toFixed(4)}`); }
const bad = tests.filter((t) => !t.pass).length, allPl = tests.flatMap((t) => t.plants), must = allPl.filter((p) => !p.cond), cond = allPl.filter((p) => p.cond), loose = must.filter((p) => !p.red).length;
say('');
say(`GATE: ${tests.length} bars read, ${bad} missed, ${notRun} not run; ${must.length} planted faults, ${loose} not caught; the conditional plant (the sum of pairs in the kept word's place) turns ${cond.filter((p) => p.red).length} of ${cond.length} bars red`);
writeFileSync(at('gate3.out.json'), `${JSON.stringify({ tests, ONE, ALONE, FREE, SP })}\n`);
writeFileSync(at('gate3.out.txt'), `${lines.join('\n')}\n`);
process.exit(bad || loose || notRun ? 1 : 0);
