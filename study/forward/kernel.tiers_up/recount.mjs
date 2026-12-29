// Forms the numbers of PAST_THREE_RESULTS.md again from the files past_three_*.json in evidence/ beside this script.
//
//   node recount.mjs              prints the tables row by row, and the numbers of the text in their sentences
//   node recount.mjs FILE.md      holds each of them against that file, and ends with 1 where one is not in it
//
// An error is that of the mean over the walks, or over the crowds, where nothing else is said. The script reads the
// seven files and FILE.md. It writes nothing, and it asks no solver and no kernel.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), R = 8.314462618e-3;   // kJ/mol/K
const read = (name) => JSON.parse(readFileSync(join(HERE, 'evidence', `past_three_${name}.json`), 'utf8'));
const CROWDS = read('crowds'), FOURS = read('fours').fours, LIQUID = read('slabs'), SLABS = LIQUID.walks;
const ICE = read('ice').walks, RINGED = read('rings'), RINGS = RINGED.walks, HOT = read('critical');
const GIVEN = read('given'), REAL = GIVEN.real;
const LAW = Object.fromEntries(Object.entries(GIVEN.final_law).map(([k, [m, e]]) => [k, { m, e }]));

// ---- numbers with errors -----------------------------------------------------------------------------------------
const range = (n) => Array.from({ length: n }, (_, i) => i), sum = (v) => v.reduce((a, b) => a + b, 0.0);
const mean = (v) => sum(v) / v.length, square = (x) => x * x, rms = (v) => Math.sqrt(mean(v.map(square)));
const spread = (v) => { const m = mean(v); return Math.sqrt(sum(v.map((x) => square(x - m))) / (v.length - 1)); };
const of = (v) => ({ m: mean(v), e: spread(v) / Math.sqrt(v.length), n: v.length });
const plus = (...q) => ({ m: sum(q.map((x) => x.m)), e: Math.hypot(...q.map((x) => x.e)) });
const times = (q, k) => ({ m: q.m * k, e: Math.abs(q.e * k) }), less = (a, b) => plus(a, times(b, -1));
const over = (q, r) => times({ m: q.m - r, e: q.e }, 100 / r);              // off a number r, in %
const beside = (a, b) => times(less(a, b), 100 / b.m);                      // off a number with an error, in %
// the least-squares line of y on x
function line(x, y) {
  const a = mean(x), b = mean(y), wide = sum(x.map((v) => square(v - a)));
  const k = sum(x.map((v, i) => (v - a) * (y[i] - b))) / wide;
  return { k, a, wide, at: (v) => b + (k * (v - a)), off: y.map((v, i) => v - b - (k * (x[i] - a))) };
}
// the least squares of the rows A on y: the normal equations, the largest pivot first
function solve(A, y) {
  const n = A[0].length, M = range(n).map((i) => [
    ...range(n).map((j) => sum(A.map((r) => r[i] * r[j]))), sum(A.map((r, k) => r[i] * y[k]))]);
  for (const c of range(n)) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (const r of range(n)) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}

// ---- the print, and the file it is held against -------------------------------------------------------------------
const FILE = process.argv[2] ? readFileSync(process.argv[2], 'utf8').split('\n') : null, count = { held: 0, out: 0 };
const flat = (s) => s.replace(/\s+/g, ' ');
const TEXT = FILE ? flat(FILE.filter((l) => !l.startsWith('|')).join(' ')) : '';
function told(s, ok) {
  if (!FILE) { console.log(s); return; }
  count[ok ? 'held' : 'out']++;
  console.log(`${ok ? '    ' : 'NOT '}${s}`);
}
const part = (name) => console.log(`\n${name}`), say = (s) => told(s, TEXT.includes(flat(s)));
const row = (...c) => { const s = `| ${c.join(' | ')} |`.replace(/\|  \|/g, '| |'); told(s, FILE?.includes(s)); };
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five'], word = (n) => WORDS[n] ?? String(n);
const first = (s) => s[0].toUpperCase() + s.slice(1);
function fx(x, digits, sign) {
  const s = Math.abs(x).toFixed(digits), none = Number(s) === 0;
  return `${x < 0 && !none ? '−' : sign && !none ? '+' : ''}${s}`;
}
const pm = (q, digits, sign) => `${fx(q.m, digits, sign)} ± ${q.e.toFixed(digits)}`;
const both = ([energy, slope]) => `${pm(energy, 3, true)}; ${pm(slope, 2, true)}`;
// how far the law stands off real water, as FINAL_WALKS_RESULTS.md has it
const DENSE = over(LAW['liquid 300'], REAL['liquid 300']), LIGHT = over(LAW['ice 240, no faces'], REAL['ice 240']);

// ==== sets of more than three waters ===============================================================================
const PLACES = ['liq300', 'liq260', 'ice240'], places = (f) => PLACES.map(f);
const crowds = (n, place) => CROWDS[`crowds of ${n}`].filter((r) => r.phase === place);
// two volumes, the logarithm −0.03 and +0.03: the energy is their mean, and the slope their difference over 0.06
const read2 = (v) => [(v[0] + v[1]) / 2, (v[1] - v[0]) / 0.06], off = (a, b) => read2([a[0] - b[0], a[1] - b[1]]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], two = (rows, f) => [0, 1].map((q) => of(rows.map((r) => f(r)[q])));
const solvedLess = (r) => off(add(r.mean_field, r.second_order), r.rounds_law);
// solved less the law in its three parts: the form on every crowd of the mean field, the strength on all 120, and
// second order on its line through the strength, read at the mean strength of the 120
function whole(place) {
  const all = crowds(17, place), field = all.filter((r) => r.mean_field), more = field.filter((r) => r.second_order);
  const change = (r) => off(r.rounds, r.rounds_law), strength = two(all, change);
  const form = two(field, (r) => off(r.mean_field, r.rounds)), second = [0, 1].map((q) => {
    const l = line(more.map((r) => change(r)[q]), more.map((r) => read2(r.second_order)[q]));
    return { m: l.at(strength[q].m), e: Math.sqrt(sum(l.off.map(square)) / (more.length - 2) / more.length) };
  });
  return {
    n: [all, field, more].map((v) => v.length), law: two(all, (r) => read2(r.rounds_law)), form, strength, second,
    sum: [0, 1].map((q) => plus(form[q], strength[q], second[q])), alone: two(more, solvedLess),
  };
}
const W = Object.fromEntries(places((p) => [p, whole(p)]));
const STIFF = { liq300: GIVEN.by_hand.liquid, ice240: GIVEN.by_hand.ice };
const byHand = (p) => times(W[p].sum[1], 100 / 4 / STIFF[p]);
const lighter = (p) => `${pm(times(byHand(p), -1), 2)}% lighter`;
part('Sets of more than three waters: crowds of 17');
row('crowds in the list', ...places((p) => W[p].n[0]));
row('crowds solved by the mean field', ...places((p) => W[p].n[1]));
row('crowds solved to second order too', ...places((p) => W[p].n[2]));
row('the law\'s own answer', ...places((p) => both(W[p].law)));
row('the form', ...places((p) => both(W[p].form)));
row('the strength', ...places((p) => both(W[p].strength)));
row('second order', ...places((p) => both(W[p].second)));
row('**solved less the law**', ...places((p) => `**${both(W[p].sum)}**`));
row('a molecule\'s share, a quarter', ...places((p) => both(W[p].sum.map((q) => times(q, 0.25)))));
row('the density by hand', ...places((p) => (STIFF[p] ? lighter(p) : 'not formed')));
const [N, NF, N2] = range(3).map((k) => sum(places((p) => W[p].n[k]))), slope = (p) => pm(W[p].sum[1], 2, true);
const [ALONE, TOLD] = [places((p) => pm(W[p].alone[1], 2, true)), CROWDS.forms.strength];
say(`The list has ${N} crowds, ${W.liq300.n[0]} of each of three places.`);
say(`${NF} of the ${N} are done`);
say(`${first(word(CROWDS.crowds.one_volume_alone.length))} more stand solved at one volume alone`);
say(`The mean field stands on all ${NF}, and second order beside it on ${N2} of them.`);
say(`The solves give a lone water a dipole of ${TOLD.solves.dipole.toFixed(3)} atomic units, and the law has `
  + `${TOLD.law.dipole.toFixed(3)}.`);
say(`The ${N2} crowds solved to both orders`);
say(`Their slopes are ${ALONE[0]} at 300 K, ${ALONE[1]} at 260 K and ${ALONE[2]} in ice.`);
say(`part by a slope of ${slope('liq300')} kJ/mol a middle water`);
say(`By hand that makes the liquid ${lighter('liq300')}, and the law's liquid is ${pm(DENSE, 1)}% too dense there.`);
say(`At 260 K the slope is ${slope('liq260')}.`);
say(`At 240 K the slope is ${slope('ice240')}, and by hand it makes ice ${lighter('ice240')}.`);
say(`The law's ice is ${fx(-LIGHT.m, 1)}% too light already`);
say(`${N - NF} of the ${N} crowds of 17 are not solved, and ${N2} alone are solved to second order.`);
say(`over ${STIFF.liq300} kJ/mol for the liquid and over ${STIFF.ice240} for ice`);

part('the crowd\'s size');
for (const n of [5, 9]) row(`${n} waters`, ...places((p) => both(two(crowds(n, p), solvedLess))));
row('17 waters', ...places((p) => both(W[p].sum)));

part('the forms tried');
const solved = (n, p) => crowds(n, p).filter((r) => r.mean_field);
const slopeOf = (rows, f) => pm(two(rows, f)[1], 2, true);
const leaves = (key) => rms(FOURS.map((r) => off(r.mean_field, r[key])[1]));
for (const [name, key, law] of [['the law\'s two rounds', 'rounds', 'rounds_law'],
  ['the rounds to their end', 'end', 'end_law'], ['three atoms bend, to the end', 'atoms', 'atoms_law']]) {
  const cells = [17, 5].flatMap((n) => places((p) => slopeOf(solved(n, p), (r) => off(r.mean_field, r[key]))));
  row(name, ...cells, fx(leaves(law), 3));
}
say(`On ${FOURS.length} sets of four each has the law's`);
say(`where the slope itself has ${fx(rms(FOURS.map((r) => read2(r.mean_field)[1])), 3)}`);
// the crowding of three contacts: one number on what the two rounds leave, its error by leaving one crowd out in turn
function crowding(rows, key) {
  const a = rows.map((r) => sum(r.crowding.map((c, k) => c * (r.mean_field[k] - r[key][k]))));
  const b = rows.map((r) => sum(r.crowding.map(square))), n = rows.length, [A, B] = [sum(a), sum(b)];
  const each = rows.map((_, i) => (A - a[i]) / (B - b[i])), m = mean(each);
  return { m: A / B, e: Math.sqrt(((n - 1) / n) * sum(each.map((x) => square(x - m)))) };
}
const all17 = PLACES.flatMap((p) => solved(17, p)), asked = crowding(all17, 'rounds_law');
const gone = (c) => (r) => off(r.mean_field, r.rounds_law.map((x, k) => x + (c * r.crowding[k])));
const left = (p, c) => slopeOf(solved(17, p), gone(c));
say(`the crowds of 17 ask for ${pm(asked, 4, true)} kJ/mol of it`);
say(`from ${left('liq300', 0)} to ${left('liq300', asked.m)} at 300 K and leaves ${left('ice240', asked.m)} of ice's `
  + `${left('ice240', 0)}`);
say(`At the solves' own strength the same crowds ask for ${pm(crowding(all17, 'rounds'), 4, true)}, which is none.`);
const after4 = rms(FOURS.map((r) => gone(crowding(FOURS, 'rounds_law').m)(r)[1]));
if (after4 < leaves('rounds_law') - 5e-4) throw new Error('on the sets of four the crowding takes something off');
say('On the sets of four it takes nothing off.');
const field4 = FOURS.flatMap((r) => r.mean_field), both4 = FOURS.flatMap((r) => add(r.mean_field, r.second_order));
const adds = (sum(field4.map((x, i) => x * both4[i])) / sum(field4.map(square))) - 1;
say(`second order adds ${fx(100 * adds, 0)}% to what the mean field gives them`);

// ==== the walk's own error =========================================================================================
const inside = (w, a, b = Infinity) => w.lines.filter((l) => l[0] > a && l[0] <= b);
const cut = (w, a, b) => { const v = inside(w, a, b); return w.lines[0].map((_, c) => mean(v.map((l) => l[c]))); };
const group = (walks, name, kelvin) => walks.filter((w) => w.group === name && w.kelvin === kelvin);
const HOTTHIN = 'thin, begun at 500 K', LAIDTHIN = 'thin, loose waters laid back';
const LAIDTHICK = 'thick, loose waters laid back', BIG = 'thick, begun at 500 K';
const BEGUN = 'begun at 500 K', LAID = 'loose waters laid back', INNER = (n) => `${LAID}, ${n} inner steps`;
// a ring's whole energy is U and K, and the spread walk's V_s, the gap and 3RT
const energy = (w, a, b) => { const v = cut(w, a, b); return v[2] + v[3] + (w.copies ? 0.0 : 3 * R * w.kelvin); };
const seen = (v, a, b) => ({ n: v.length, a, b, rho: of(v.map((w) => cut(w, a, b)[1])),
  E: of(v.map((w) => energy(w, a, b))) });
const rings360 = group(RINGS, BEGUN, 360), inner = [8, 16].map((n) => group(RINGS, INNER(n), 360));
const [long360, more360] = [100, 60].map((ps) => rings360.filter((w) => w.ps === ps));
const S = {
  r280: seen(group(RINGS, BEGUN, 280), 40, 100), h280: seen(group(SLABS, HOTTHIN, 280), 40, 100),
  l280: seen(group(SLABS, LAIDTHIN, 280), 40, 100),
  r300: seen(group(RINGS, BEGUN, 300), 40, 100), h300: seen(group(SLABS, HOTTHIN, 300), 40, 100),
  q300: seen(group(RINGS, LAID, 300), 20, 60), l300: seen(group(SLABS, LAIDTHIN, 300), 40, 100),
  r360: seen(long360, 40, 100), s360: seen(more360, 20, 60), q360: seen(inner.flat(), 20, 60),
  l360: seen(group(SLABS, LAIDTHIN, 360), 40, 100),
};
part('The walk\'s own error: rings beside the spread walk');
for (const [name, key] of [['280 K, the ring', 'r280'], ['280 K, the spread walk', 'h280'],
  ['280 K, the spread walk, laid back', 'l280'], ['300 K, the ring', 'r300'], ['300 K, the spread walk', 'h300'],
  ['300 K, the ring, laid back', 'q300'], ['300 K, the spread walk, laid back', 'l300'], ['360 K, the ring', 'r360'],
  ['360 K, the ring, four more', 's360'], ['360 K, the ring, laid back', 'q360'],
  ['360 K, the spread walk, laid back', 'l360']]) {
  const s = S[key];
  row(name, s.n, `${s.a} to ${s.b}`, pm(s.rho, 4), pm(s.E, 2));
}
function ends(v, key) {
  const n = v.map((w) => w[key]).filter(Number.isFinite);
  return [Math.min(...n), Math.max(...n)];
}
const melted = ends(SLABS, 'hot_ps'), few = ends(SLABS.filter((w) => w.waters === 600), 'loose_at_start');
const ringed = ends(RINGS, 'loose_at_start');
if (ringed[0] !== ringed[1]) throw new Error('the rings begin with different counts of loose waters');
say(`begins with ${melted[0]} to ${melted[1]} ps at 500 K, and a ring's with ${RINGED.start.hot_ps}`);
say(`begins with ${few[0]} to ${few[1]} of 600 waters loose, and a ring's with ${ringed[0]} where they are counted`);
const eight280 = of([...group(SLABS, HOTTHIN, 280), ...group(SLABS, LAIDTHIN, 280)].map((w) => cut(w, 40, 100)[1]));
const D280 = beside(S.r280.rho, eight280), D300 = beside(S.r300.rho, S.h300.rho);
const D360 = beside(S.q360.rho, S.l360.rho);
say(`by ${pm(D300, 1)}% at 300 K, and by ${pm(D280, 1)}% at 280 K beside all eight spread walks there`);
say(`by ${pm(D300, 1)}% at 300 K and by ${pm(D280, 1)}% at 280 K`);
say(`At 360 K, laid back in both, it stands ${pm(D360, 1)}% over the spread walk.`);

// What eight copies lack, by springs: one for the travel and one for each turning, each of the spread that the walk's
// own width has. The whole energy of a spring by P copies stands under that by endless ones, in closed form. The
// masses, the arm and the angle are those that the module's step holds for both walks. The widths stand near those of
// no spring at all, so the masses count: 15.9994 and 1.008 in their place would take a tenth off the lack at 300 K
const HBAR = 0.0635077992885752, ARM = 1.826444257670242 * 0.529177210903;  // kJ/mol ps; Å
const [HX, HZ] = [ARM * 0.78766998466527, ARM * 0.6160973910490234], MO = 16, MH = 1, MW = MO + (2 * MH);
const OZ = (-2 * MH * HZ) / MW, IX = (MO * OZ * OZ) + (2 * MH * square(OZ + HZ)), IZ = 2 * MH * HX * HX;
const MOVES = [[MW, 3], [IX, 1], [IX + IZ, 1], [IZ, 1]];                     // a mass or a moment, and its ways
function lacks(widths, T, P = 8) {
  const x = (w, t) => (HBAR * w) / (2 * R * t), sine = (k) => 2 * P * Math.sin((Math.PI * k) / P);
  const free = (w, t) => {                      // the free energy by P copies less that by endless ones, over kT
    const y = 2 * x(w, t), modes = sum(range(P - 1).map((k) => Math.log(1 + square(y / sine(k + 1)))));
    return (modes / 2) + Math.log(y) - Math.log(2 * Math.sinh(y / 2));
  };
  return sum(widths.map((s, i) => {
    const [mass, ways] = MOVES[i], wide = (w) => (x(w, T) / Math.tanh(x(w, T))) - 1;
    let [lo, hi] = [1.0, 300.0];                // the spring's frequency, by halves
    for (const _ of range(80)) {
      const w = (lo + hi) / 2;
      if (((100 * R * T) / (mass * w * w)) * wide(w) > s * s) lo = w; else hi = w;
    }
    const h = 1e-4, by = (free(lo, T * (1 + h)) - free(lo, T * (1 - h))) / (2 * T * h);
    return ways * R * T * T * by;              // an energy is −RT² of that by the temperature: so much is lacking
  }));
}
const widths = (v) => range(4).map((k) => mean(v.map((w) => w.widths[k])));
const iceOf = (name) => ICE.filter((w) => w.group === name), iceWalks = iceOf('240 K, a slab of 600');
const iceRings = RINGS.filter((w) => w.group === 'ice'), COPIES = { 240: lacks(widths(iceWalks), 240) };
for (const T of [280, 300, 360]) COPIES[T] = lacks(widths(group(SLABS, HOTTHIN, T)), T);
const high = (d, T, by = COPIES) => ({ m: -d.m - by[T], e: d.e });
// The same by the count: the share that eight copies lack of what the motion adds, on law 7's classical walks. On
// this law's walks the motion adds twice the gap
const SEVEN = { 240: GIVEN.eight_copies.places['ice 240'], 300: GIVEN.eight_copies.places['liquid 300'] };
const lack8 = (T) => sum(SEVEN[T].lacking.map((q) => q[0])) / sum(SEVEN[T].energy.map((q) => q[0]));
const adds2 = (walks, past) => 2 * mean(walks.map((w) => cut(w, past)[3]));
const BYCOUNT = { 240: lack8(240) * adds2(iceWalks, 10), 300: lack8(300) * adds2(group(SLABS, LAIDTHIN, 300), 40) };
part('the split at 300 K');
const raw = less(S.r300.E, S.h300.E), laid300 = less(S.q300.E, S.l300.E), H300 = high(laid300, 300);
row('the ring less the spread walk, both begun hot', pm(raw, 2));
row('the same with loose waters laid back in both', pm(laid300, 2));
row('so the loose waters hold', pm(less(laid300, raw), 2));
row('what eight copies lack beside endless ones, by springs', fx(COPIES[300], 2));
row('so the spread walk stands too high by', pm(H300, 2));
const N300 = high(laid300, 300, BYCOUNT);
row(`the same with what they lack by the count, ${fx(BYCOUNT[300], 2)}`, pm(N300, 2));
say(`eight copies lack ${lack8(240).toFixed(3)} of what the motion adds to the energy in ice at 240 K, and `
  + `${lack8(300).toFixed(3)} in the liquid at 300 K`);
say(`The ring stands ${fx(-raw.m, 2)} kJ/mol a molecule under the spread walk where both begin hot.`);
const same = less(S.q300.E, seen(group(SLABS, LAIDTHIN, 300), 20, 60).E);
say(`Over that stretch in both the difference is ${pm(same, 2)}.`);
part('four places');
const at = (walks, side) => walks.filter((w) => w.side === side);
const iceLess = times(plus(...[22.2, 22.35].map((s) => less(of(at(iceRings, s).map((w) => energy(w, w.ps / 3))),
  of(at(iceWalks, s).map((w) => energy(w, 10)))))), 0.5);
const laid280 = less(S.r280.E, S.l280.E), laid360 = less(S.q360.E, S.l360.E);
const boxes = [...new Set([...iceRings, ...iceWalks].map((w) => w.side))];
const pairsOf = (walks) => boxes.every((s) => at(walks, s).length === 2);
if (!pairsOf(iceRings) || !pairsOf(iceWalks)) throw new Error('a side of the ice has not two walks each way');
say(`at two sides of its box, ${boxes.join(' and ')} Å, by two walks each way at each side`);
const H240 = high(iceLess, 240), H360 = high(laid360, 360), N240 = high(iceLess, 240, BYCOUNT);
row('ice at 240 K', pm(iceLess, 2), fx(COPIES[240], 2), fx(BYCOUNT[240], 2), pm(H240, 2), pm(N240, 2));
row('the liquid at 280 K', pm(laid280, 2), fx(COPIES[280], 2), '', `${pm(high(laid280, 280), 2)} or more`, '');
row('the liquid at 300 K', pm(laid300, 2), fx(COPIES[300], 2), fx(BYCOUNT[300], 2), pm(H300, 2), pm(N300, 2));
row('the liquid at 360 K', pm(laid360, 2), fx(COPIES[360], 2), '', pm(H360, 2), '');
say(`by ${pm(H300, 2)} kJ/mol a molecule in the liquid at 300 K and by ${pm(H240, 2)} in ice at 240 K`);
say(`With the lack counted another way the two are ${pm(N300, 2)} and ${pm(N240, 2)}.`);
say(`the walk's potential stands ${GIVEN.wells.over_the_exact.join(' and ')} kJ/mol over them`);

// Half the step. A loose water has no gap, so the mean gap tells how many stand loose, between the walks that are
// counted and those that have none. The energy by the gap is a line through the sixteen walks at 5 fs
part('the step');
const half = group(SLABS, `${HOTTHIN}, half the step`, 300), H = seen(half, 40, 100);
const counted = group(SLABS, `${HOTTHIN}, loose waters counted`, 300), clean300 = group(SLABS, LAIDTHIN, 300);
const gapOf = (w) => cut(w, 40, 100)[3], enOf = (w) => energy(w, 40, 100), gapIn = (v) => mean(v.map(gapOf));
const hot12 = group(SLABS, HOTTHIN, 300), sixteen = [...hot12, ...clean300];
const byGap = line(sixteen.map(gapOf), sixteen.map(enOf)), under = of(half.map((w) => byGap.at(gapOf(w)) - enOf(w)));
const scatter = Math.sqrt(sum(byGap.off.map(square)) / (sixteen.length - 2)), far = gapIn(half) - byGap.a;
under.e = Math.hypot(under.e, scatter * Math.sqrt((1 / sixteen.length) + (square(far) / byGap.wide)));
const each = mean(counted.map((w) => cut(w, 40, 100)[4])) / (gapIn(clean300) - gapIn(counted));
const looseIn = (v) => (each * (gapIn(clean300) - gapIn(v))).toFixed(1);
say(`Eight spread walks at 300 K with half the step read ${pm(H.rho, 4)} g/cm³, where the twelve at 5 fs read `
  + `${pm(S.h300.rho, 4)}.`);
say(`Their energy is deeper by ${pm(less(S.h300.E, H.E), 2)} kJ/mol`);
say(`By it the eight hold ${looseIn(half)} loose waters in the mean and the twelve ${looseIn(hot12)}.`);
say(`the eight stand ${pm(under, 2)} under it`);
const [dense, deep] = [0, 1].map((k) => inner.map((v) => of(v.map((w) => w.own[k]))));
say(`read ${pm(dense[1], 4)} g/cm³ beside ${pm(dense[0], 4)}, and ${pm(deep[1], 2)} kJ/mol of potential beside `
  + `${pm(deep[0], 2)}`);

part('two sets of rings at 360 K, and the rings\' own means');
const early = of(long360.map((w) => cut(w, 20, 60)[1])), late = of(long360.map((w) => cut(w, 60, 100)[1]));
say(`Four walks of 100 ps read ${pm(S.r360.rho, 4)} g/cm³ and four of 60 ps ${pm(S.s360.rho, 4)}.`);
say(`From 20 to 60 ps the first four read ${pm(early, 4)}, and past 60 ps ${pm(late, 4)}.`);
const own = (v) => [pm(of(v.map((w) => w.own[0])), 4), pm(of(v.map((w) => w.own[1])), 2)];
const [own300, own280] = [300, 280].map((T) => own(group(RINGS, BEGUN, T)));
const [ownLong, ownMore] = [long360, more360].map(own);
say(`These are ${own300[0]} g/cm³ and ${own300[1]} kJ/mol of potential at 300 K, and ${own280.join(' and ')} `
  + 'at 280 K.');
say(`At 360 K the two sets have ${ownLong[0]} and ${ownMore[0]}.`);

// ==== slabs with no loose water ====================================================================================
part('Slabs with no loose water');
const T3 = [280, 300, 360], clean = (name, T, f) => of(group(SLABS, name, T).map((w) => f(cut(w, 40))));
const cells = (name, c, digits) => T3.map((T) => pm(clean(name, T, (v) => v[c]), digits));
row('density, a slab of 1,200', ...cells(LAIDTHICK, 1, 4));
row('density, a slab of 600', ...cells(LAIDTHIN, 1, 4));
row('potential, a slab of 1,200', ...cells(LAIDTHICK, 2, 3));
row('potential, a slab of 600', ...cells(LAIDTHIN, 2, 3));
// no faces is twice the thick slab less the thin one; a heat of leaving is RT less the potential and the gap
const held = (name, T) => clean(name, T, (v) => v[2] + v[3]);
const bare = T3.map((T) => less(times(held(LAIDTHICK, T), 2), held(LAIDTHIN, T)));
const heat = T3.map((T, i) => ({ m: (R * T) - bare[i].m, e: bare[i].e }));
const before = T3.map((T) => LAW[`heat of leaving ${T}`]), realHeat = T3.map((T) => REAL[`heat of leaving ${T}`]);
row('the heat of leaving, no faces', ...heat.map((q) => pm(q, 2)));
row('the same in `FINAL_WALKS_RESULTS.md`', ...before.map((q) => pm(q, 2)));
row('the same, real water', ...realHeat.map((x) => x.toFixed(2)));
const moved = Math.max(...heat.map((q, i) => Math.abs(q.m - before[i].m)));
say(`The heats of leaving move by no more than ${moved.toFixed(2)} kJ/mol`);
// the heat capacity: the slope from 280 to 360 K, 3R, and 0.25 J/(mol K) for the heat of the molecules' own bend
const MOLE = 18.01528e-3, ten = (x) => 10 * Math.round(x / 10), tens = (x) => ten(x).toLocaleString('en-US');
const rise = times(less(bare[2], bare[0]), 1e3 / 80 / MOLE), CP = plus(rise, { m: ((3e3 * R) + 0.25) / MOLE, e: 0 });
const tenPm = (q) => `${tens(q.m)} ± ${tens(q.e)}`, realCP = REAL['heat capacity'];
say(`The heat capacity from 280 to 360 K is ${tenPm(CP)} J/(kg K), where that file has `
  + `${tenPm(LAW['heat capacity'])} and real water ${realCP.toLocaleString('en-US')}.`);
const [thin360, thick360] = [LAIDTHIN, LAIDTHICK].map((n) => clean(n, 360, (v) => v[4]).m.toFixed(2));
say(`in the mean ${thin360} of 600 and ${thick360} of 1,200 stand loose`);
const [, short300, short360] = heat.map((q, i) => (realHeat[i] - Number(q.m.toFixed(2))).toFixed(2));
say(`With no loose water it lacks ${short300} kJ/mol at 300 K, and the walk's part is ${pm(H300, 2)}.`);
say(`At 360 K it lacks ${short360}, and the walk's part is ${pm(H360, 2)}.`);
say(`A fall of 0.1 kJ/mol takes ${(100 / 80 / MOLE).toFixed(0)} J/(kg K) from it, and the liquid's lacks `
  + `${realCP - ten(CP.m)}.`);
say(`The heat of leaving the liquid at 300 K lacks ${short300} kJ/mol`);

// ==== the densest place ============================================================================================
part('The densest place');
const FROM = { 240: 200, 250: 150, 260: 100, 270: 90, 280: 60, 300: 60, 320: 60, 340: 50, 360: 50 };
const TS = Object.keys(FROM).map(Number), D = {};
for (const T of TS) {
  const v = group(SLABS, BIG, T), walked = v.map((w) => cut(w, FROM[T])[1]), last = new Set(v.map((w) => w.ps));
  if (last.size !== 1) throw new Error(`the walks at ${T} K end at different times`);
  const rises = (l) => 10 * line(l.map((x) => x[0]), l.map((x) => x[1])).k;
  const climb = of(v.map((w) => rises(inside(w, FROM[T]))));
  D[T] = { ...of(walked), walked };
  row(`${T} K`, v.length, `${FROM[T]} to ${[...last][0]}`, pm(D[T], 4), pm(climb, 4, true),
    REAL[`liquid ${T}`]?.toFixed(4) ?? '');
}
const cold = [240, 250, 260, 270, 280].map((T) => D[T].m), fall = less(D[260], D[240]);
const [lowest, highest] = [Math.min(...cold), Math.max(...cold)].map((x) => x.toFixed(3));
say(`From 240 to 280 K the density stays between ${lowest} and ${highest} g/cm³.`);
say(`from 260 to 240 K it is ${pm(fall, 4)} g/cm³, ${(fall.m / fall.e).toFixed(1)} errors`);
const lastBy = of(group(SLABS, BIG, 240).map((w) => cut(w, 300)[1] - cut(w, 200, 300)[1]));
say(`its last 100 ps stand ${pm(lastBy, 4)} g/cm³ over the 100 before them`);
say(`the density at 260 K reads ${pm(LAW['liquid 260'], 4)} and at 270 K ${pm(LAW['liquid 270'], 4)}`);

// A curve through the densities, each weighed by its walks, and its top on a grid of 0.025 K from 235 to 310 K. The
// range is that of the middle two thirds of 2,000 draws of the densities within their errors, by a seeded generator
let seed = 20261229;
function chance() {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const normal = () => Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(2 * Math.PI * chance());
const X = (T) => (T - 290) / 50, GRID = range(3001).map((i) => 235 + (0.025 * i));
function top(Ts, y, e, degree) {
  const A = Ts.map((T, i) => range(degree + 1).map((k) => (X(T) ** k) / e[i]));
  const c = solve(A, y.map((v, i) => v / e[i]));
  const v = GRID.map((T) => c.reduceRight((s, a) => (s * X(T)) + a, 0.0));
  let k = -1;
  for (let i = 1; i < 3000; i++) if (v[i] > v[i - 1] && v[i] >= v[i + 1] && (k < 0 || v[i] > v[k])) k = i;
  return k < 0 ? null : { T: GRID[k], rho: v[k] };
}
function share(v, p) {
  const i = p * (v.length - 1), k = Math.floor(i);
  return v[k] + ((i - k) * (v[Math.min(k + 1, v.length - 1)] - v[k]));
}
const aWalk = rms(TS.map((T) => spread(D[T].walked))), tops = [];
say(`one walk scatters by ${aWalk.toFixed(4)} g/cm³`);
for (const to of [300, 320, 360]) {
  const Ts = TS.filter((T) => T <= to), y = Ts.map((T) => D[T].m), e = Ts.map((T) => aWalk / Math.sqrt(D[T].n));
  row(`240 to ${to} K`, ...[2, 3, 4].map((degree) => {
    const t = top(Ts, y, e, degree);
    const drawn = range(2000).map(() => top(Ts, y.map((v, i) => v + (e[i] * normal())), e, degree));
    const v = drawn.filter(Boolean).map((x) => x.T).sort((a, b) => a - b);
    tops.push(t);
    return `${t.T.toFixed(0)} K (${share(v, 0.16).toFixed(0)} to ${share(v, 0.84).toFixed(0)})`;
  }));
}
const where = tops.map((t) => t.T).sort((a, b) => a - b).map((T) => T.toFixed(0)), tall = tops.map((t) => t.rho);
say(`have their tops between ${where[0]} and ${where[8]} K, and the middle one stands at ${where[4]} K`);
say(`The tops stand at ${Math.min(...tall).toFixed(3)} to ${Math.max(...tall).toFixed(3)} g/cm³.`);
say(`Real water is densest near ${REAL['densest near']} K.`);
say(`By the middle curve the law's place is ${REAL['densest near'] - Number(where[4])} K too cold.`);
const sound = [[320, 2], [320, 3], [360, 2], [360, 3], [360, 4]].map(([to, degree]) => {
  const Ts = TS.filter((T) => T <= to && REAL[`liquid ${T}`]);
  return top(Ts, Ts.map((T) => REAL[`liquid ${T}`]), Ts.map(() => 1e-3), degree).T;
});
const [least, most] = [Math.min(...sound), Math.max(...sound)].map((T) => T.toFixed(0));
say(`real water's seven densities have their tops from ${least} to ${most} K`);
say(`So a curve finds the place within ${Math.max(REAL['densest near'] - least, most - REAL['densest near'])} K`);

// ==== ice where nothing pushes =====================================================================================
// Each side of the box has its walks' means. The density, the potential and the gap stand on their lines through the
// sides, and are read where the line of the push is none. The error is the scatter of two walks at one side, over the
// pairs of a set, with the ties between a walk's four numbers, carried through the lines
const sides = (walks, f) => [...new Set(walks.map((w) => w.side))].sort((a, b) => a - b)
  .map((s) => ({ s, v: at(walks, s).map(f) }));
const four = (past) => (w) => { const v = cut(w, past); return [v[1], v[2], v[3], v[4]]; };
function ties(sets) {
  const d = sets.flat().map(({ v }) => v[0].map((y, q) => y - v[1][q]));
  return range(4).map((i) => range(4).map((j) => sum(d.map((r) => r[i] * r[j])) / 2 / d.length));
}
function atRest(set, tied) {
  const s = set.map((x) => x.s), M = set.map(({ v }) => range(4).map((q) => mean(v.map((r) => r[q]))));
  const value = (m) => {
    const push = m.map((r) => r[3]), rest = mean(s) - (mean(push) / line(s, push).k);
    return range(3).map((q) => line(s, m.map((r) => r[q])).at(rest));
  };
  const e2 = [0, 0, 0];
  M.forEach((_, j) => {
    const by = range(4).map((q) => {            // how the three move with the number q of the side j
      const h = Math.sqrt(tied[q][q]) / 10, step = (r, i, d) => r.map((y, k) => (i === j && k === q ? y + d : y));
      const [a, b] = [h, -h].map((d) => value(M.map((r, i) => step(r, i, d))));
      return a.map((x, k) => (x - b[k]) / 2 / h);
    });
    range(3).forEach((k) => {
      e2[k] += sum(by.flatMap((x, a) => by.map((y, b) => x[k] * y[k] * tied[a][b]))) / set[j].v.length;
    });
  });
  return value(M).map((m, k) => ({ m, e: Math.sqrt(e2[k]) }));
}
const alone = (set) => atRest(set, ties([set]))[0];
const ringIce = alone(sides(iceRings, (w) => w.own)), walkIce = alone(sides(iceWalks, four(10)));
const DICE = beside(ringIce, walkIce);
part('ice at 240 K by the ring and by the spread walk');
say(`the ring reads ${pm(ringIce, 4)} g/cm³ and the spread walk ${pm(walkIce, 4)}, ${pm(DICE, 2)}% apart`);
// Endless copies hold more motion than eight, and motion makes water lighter. What it takes off law 7's density, by
// four copies read whole, times the share that eight copies lack, carries a ring of eight to endless copies
function takes(T) {
  const [[c, dc], [w, dw]] = [SEVEN[T].density_classical, SEVEN[T].density_whole];
  return { m: 100 * (1 - (w / c)), e: 100 * (w / c) * Math.hypot(dw / w, dc / c) };
}
const carried = (d, T) => ({ m: d.m - (lack8(T) * takes(T).m), e: d.e });
const [E300, EICE] = [carried(D300, 300), carried(DICE, 240)];
say(`It takes ${pm(takes(240), 1)}% off law 7's ice at 240 K and ${pm(takes(300), 1)}% off its liquid at 300 K`);
say(`eight copies lack ${lack8(240).toFixed(3)} and ${lack8(300).toFixed(3)} of it`);
say(`That is ${fx(lack8(240) * takes(240).m, 2)}% and ${fx(lack8(300) * takes(300).m, 2)}%.`);
say(`Carried so, the ring stands ${pm(E300, 2)}% over the spread walk in the liquid at 300 K, and `
  + `${pm(times(EICE, -1), 2)}% under it in ice.`);

part('Ice toward 0 K');
const COLD = {
  t120: ['120 K, a slab of 600, its own widths', 10], T120: ['120 K, a slab of 1200, its own widths', 20],
  g120: ['120 K, a slab of 600, widths given', 10], t50: ['50 K, a slab of 600, widths given', 10],
  T50: ['50 K, a slab of 1200, widths given', 20],
};
const each5 = (f) => (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
const sets = each5(([name, past]) => sides(iceOf(name), four(past)))(COLD), pooled = ties(Object.values(sets));
const C = each5((set) => atRest(set, pooled))(sets);
const bulk = (thin, thick) => thin.map((q, k) => less(times(thick[k], 2), q));
const N120 = bulk(C.t120, C.T120), N50 = bulk(C.t50, C.T50), [real120, real50] = [REAL['ice 120'], REAL['ice 50']];
row('density, no faces', pm(N120[0], 4), pm(N50[0], 4));
row('density, real ice', real120.toFixed(4), real50.toFixed(4));
row('density, a slab of 1,200', pm(C.T120[0], 4), pm(C.T50[0], 4));
row('density, a slab of 600', pm(C.t120[0], 4), pm(C.t50[0], 4));
row('density, a slab of 600, widths given', pm(C.g120[0], 4), pm(C.t50[0], 4));
row('potential, no faces', pm(N120[1], 3), pm(N50[1], 3));
row('the gap, no faces', pm(N120[2], 3), pm(N50[2], 3));
const light = (q, r) => pm(times(over(q, r), -1), 2), pairs = Object.values(sets).flat().length;
if (pairs !== 11) throw new Error(`${pairs} pairs of walks stand in the ice toward 0 K, and the text has eleven`);
say(`With no faces it reads ${pm(N120[0], 4)} g/cm³ at 120 K and ${pm(N50[0], 4)} at 50 K.`);
say(`Real ice has ${real120.toFixed(4)} and ${real50.toFixed(4)}.`);
say(`The ice is ${light(N120[0], real120)}% too light at 120 K, as at 240 K, where it is `
  + `${pm(times(LIGHT, -1), 2)}%.`);
say(`At 50 K it is ${light(N50[0], real50)}% too light.`);
say(`From 120 to 50 K it loses ${pm(less(N120[0], N50[0]), 4)} g/cm³, and real ice gains `
  + `${fx(real50 - real120, 4)}.`);
say(`slabs of 600 lose ${pm(less(C.g120[0], C.t50[0]), 4)} g/cm³`);
const [E120, E50] = [[N120, 120], [N50, 50]].map(([q, T]) => plus(q[1], q[2], { m: 3 * R * T, e: 0 }));
say(`the whole energy is ${pm(E120, 2)} kJ/mol at 120 K and ${pm(E50, 2)} at 50 K`);
say(`errs by more than the one at 120 K, by ${pm(less(E50, E120), 2)} kJ/mol at the least`);
// what given widths cost, walk beside walk: the same side and the same seed
const [byGiven, byOwn] = ['g120', 't120'].map((k) => iceOf(COLD[k][0]));
const twin = (w) => byOwn.find((o) => o.side === w.side && o.seed === w.seed);
const costs = byGiven.map((w) => energy(w, 10) - energy(twin(w), 10));
say(`lift the energy of a slab of 600 at 120 K by ${mean(costs).toFixed(2)} kJ/mol`);
// the coldest place at which the free widths of the three turnings have squares that sum to the module's bound
const [ONE, OF] = GIVEN.own_widths.turnings_at_most, turns = sum(MOVES.slice(1).map(([moment]) => 1 / moment));
const coldest = (((100 * HBAR * HBAR * turns) / 12 / R) / (ONE / OF)).toFixed(1);
say(`only down to ${coldest} K`);
say(`No walk with a molecule's own widths stands under ${coldest} K.`);

// ==== the critical point ===========================================================================================
part('The critical point');
// a mean over parts: its error is the largest of those by parts, by threes and by sixes, where four such stand
function parted(v) {
  const by = (k) => of(range(Math.floor(v.length / k)).map((i) => mean(v.slice(k * i, k * (i + 1))))).e;
  return { m: mean(v), e: Math.max(...[1, 3, 6].filter((k) => k === 1 || v.length >= 4 * k).map(by)) };
}
// a line by the errors' squares, its two numbers taken where they have no tie
function weighed(x, y, s) {
  const w = s.map((v) => 1 / square(v)), all = sum(w), by = (v) => sum(v.map((q, i) => q * w[i]));
  const x0 = by(x) / all, a = by(y) / all, q = by(x.map((v) => square(v - x0)));
  const b = by(x.map((v, i) => (v - x0) * (y[i] - a))) / q;
  const chi = by(x.map((v, i) => square(y[i] - a - (b * (v - x0))))) / (x.length - 2);
  const wide = Math.max(1, Math.sqrt(chi));      // an error grows where the line is missed by more
  return { x0, a, b, ea: wide / Math.sqrt(all), eb: wide / Math.sqrt(q) };
}
function critical(rows) {
  const T = rows.map((r) => r.T), eg = rows.map((r) => Math.hypot(r.l.e, r.v.e)), B = HOT.exponent;
  const gap = rows.map((r) => r.l.m - r.v.m), y = gap.map((g) => g ** (1 / B));
  const L = weighed(T, y, y.map((v, i) => (v / B / gap[i]) * eg[i]));
  const Tc = { m: L.x0 - (L.a / L.b), e: Math.hypot(L.ea / L.b, (L.a * L.eb) / square(L.b)) };
  const M = weighed(T, rows.map((r) => (r.l.m + r.v.m) / 2), eg.map((e) => e / 2));
  const P = weighed(T.map((t) => 1 / t), rows.map((r) => Math.log(r.p.m)), rows.map((r) => r.p.e / r.p.m));
  const p = Math.exp(P.a + (P.b * ((1 / Tc.m) - P.x0)));
  return { T: Tc, rho: { m: M.a + (M.b * (Tc.m - M.x0)), e: Math.hypot(M.ea, M.eb * (Tc.m - M.x0), M.b * Tc.e) },
    p: { m: p, e: p * Math.hypot(P.ea, P.eb * ((1 / Tc.m) - P.x0), (P.b * Tc.e) / square(Tc.m)) } };
}
function slab(T, ...walks) {
  const v = HOT.parts.filter((p) => p.kelvin === T && walks.includes(p.walk));
  const by = (key) => parted(v.map((p) => p[key]));
  return { T, n: v.length, l: by('liquid'), v: by('steam'), p: by('push') };
}
const [FIRST, SECOND] = ['first walk', 'second walk'], HOTS = [590, 610, 625, 635];
const hot = HOTS.map((T) => slab(T, FIRST, SECOND));
const six = [...[530, 570].map((T) => slab(T, 'the sheet\'s')), ...hot], point = critical(six);
six.forEach((r) => row(`${r.T} K`, r.n, pm(r.l, 3), pm(r.v, 3), pm(r.p, 1)));
const [rT, rp, rr] = REAL.critical, errors = (q, r) => ((q.m - r) / q.e).toFixed(1);
row('**the law\'s critical point**', `**${pm(point.T, 1)} K**`, `**${pm(point.p, 1)} MPa**`,
  `**${pm(point.rho, 3)} g/cm³**`);
row('real water\'s', `${rT} K`, `${rp} MPa`, `${rr} g/cm³`);
say(`Slabs put it at ${pm(point.T, 1)} K, ${pm(point.p, 1)} MPa and ${pm(point.rho, 3)} g/cm³.`);
say(`Real water has ${rT} K, ${rp} MPa and ${rr} g/cm³.`);
say(`The three are ${errors(point.T, rT)}, ${errors(point.p, rp)} and ${errors(point.rho, rr)} errors over.`);
say(`falls as the power ${HOT.exponent}`);
say(`is left out, ${hot.filter((r) => r.n < 8).map((r) => `${word(8 - r.n)} at ${r.T} K`).join(' and ')}.`);
const h1 = critical([590, 610, 635].map((T) => slab(T, FIRST))), h2 = critical(HOTS.map((T) => slab(T, SECOND)));
const lone = slab(625, FIRST).n;
say(`At 625 K the first walk has ${word(lone)} part${lone === 1 ? '' : 's'} left, so its line goes without it.`);
const hot4 = critical(hot), without = six.map((r) => critical(six.filter((q) => q !== r)).T.m);
say(`The first walks alone put the place at ${pm(h1.T, 1)} K and the second at ${pm(h2.T, 1)} K, `
  + `${(Math.abs(h1.T.m - h2.T.m) / Math.hypot(h1.T.e, h2.T.e)).toFixed(1)} joint errors apart.`);
say(`put it at ${pm(hot4.T, 1)} K, ${pm(hot4.p, 1)} MPa and ${pm(hot4.rho, 3)} g/cm³`);
const [under1, over1] = [Math.min(...without), Math.max(...without)].map((x) => x.toFixed(1));
say(`With any one temperature left out it stands from ${under1} to ${over1} K.`);
const [sT, sp, sr] = GIVEN.sheet_critical.map((v) => v.join(' ± '));
say(`The sheet's function has ${sT} K, ${sp} MPa and ${sr} g/cm³`);

// ==== the next form of the law, on trial ===========================================================================
part('A next form of the law, on trial');
const { numbers_formed_again: again, triples_of_the_cold_liquid: triples } = LIQUID.trial;
say(`a map of ${again} numbers`);
say(`has the ${again} formed again on every triple that is solved, ${triples.toLocaleString('en-US')} of the `
  + 'cold liquid');
const TI = [200, 240, 260], lawIce = TI.map((T) => LAW[`ice ${T}, a slab of 600`]);
const nextSets = TI.map((T) => sides(iceOf(`the law on trial, ${T} K, a slab of 600`), four(10)));
const nextIce = nextSets.map((set) => atRest(set, ties(nextSets))[0]);
const next = {}, now = {};
for (const [T, past] of [[260, 100], [280, 60], [300, 40]]) {
  const walked = (name) => of(group(SLABS, name, T).map((w) => cut(w, past)[1]));
  [next[T], now[T]] = [walked('the law on trial, thick'), walked(BIG)];
  row(`the liquid at ${T} K, a slab of 1,200, past ${past} ps`,
    ...[next[T], now[T]].map((q) => `${pm(q, 4)} (${q.n} walks)`), REAL[`liquid ${T}`].toFixed(4));
}
TI.forEach((T, i) => {
  row(`ice at ${T} K, a slab of 600`, pm(nextIce[i], 4), pm(lawIce[i], 4), REAL[`ice ${T}`].toFixed(4));
});
const above = (q, T) => `${pm(over(q[T], REAL[`liquid ${T}`]), 1)}%`;
const lost = nextIce.map((q, i) => 100 * (1 - (q.m / lawIce[i].m)));
say(`Its liquid is ${above(next, 300)} too dense at 300 K and ${above(next, 260)} at 260 K, where the final law's is `
  + `${above(now, 300)} and ${above(now, 260)} over the same stretches.`);
say(`by ${above(next, 300)} at 300 K, ${above(next, 280)} at 280 K and ${above(next, 260)} at 260 K`);
say(`Its density still grows from 280 to 260 K, by ${pm(less(next[260], next[280]), 4)} g/cm³`);
const [little, much] = [Math.min(...lost), Math.max(...lost)].map((x) => x.toFixed(2));
say(`Its ice is lighter than the final law's by ${little} to ${much}%.`);
say(`The new numbers take ${pm(times(beside(next[300], now[300]), -1), 2)}% off the liquid at 300 K.`);

// ==== what the misses are made of ==================================================================================
part('What the misses are made of, by hand');
const given = (v) => ({ m: v[0], e: v[1] ?? 0 }), pct = (q) => (q.e ? pm(q, 2, true) : fx(q.m, 2, true));
const PARTS = [['sets of more than three waters', byHand('liq300'), byHand('ice240')],
  ...GIVEN.remainders.map((r) => [r.what, given(r.liquid), given(r.ice)]), ['the walk\'s own error', E300, EICE]];
PARTS.forEach(([name, a, b]) => row(name, pct(a), pct(b)));
const total = [1, 2].map((k) => plus(...PARTS.map((p) => p[k])));
const noise = times(given(GIVEN.remainders[0].liquid), -1);
row('all of them', ...total.map(pct));
row('the final law beside real water', pct(DENSE), pct(LIGHT));
const rests = [plus(DENSE, total[0]), plus(LIGHT, total[1])];
row('what they leave', ...rests.map(pct));
say(`within an error of ${rests[0].e.toFixed(2)}%. In ice they add ${pm(times(total[1], -1), 2)}% to the miss`);
say(`has ${pm(noise, 1)}% for the noise of the solved triples there`);
if (FILE) {
  console.log(`\n${count.held} stand in the file, ${count.out} do not`);
  process.exit(count.out ? 1 : 0);
}
