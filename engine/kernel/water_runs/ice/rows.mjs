// What stands of the list as rows for a map, in the form of an --add file of map5s.mjs (its head has the form).
// usage: node rows.mjs       rows/ice_rest.json, rows/ice_240.json, rows/liquid_300.json, rows/spring.json and
//                            rows/README's table on the screen
// Lengths are bohr and words kJ/mol. A pair is [flag, meets, solve, limit, step, arms, x 18] and a triple
// [flag, meets, third, arms, wide, deep, x 27].
//   a pair's words    solve 0; limit, the second order's limit in the pair's functions, whole (h_pair); step,
//                     CCSD(T) less second order in the wider space, whole (d_pair); arms, the arms' word. Their sum
//                     is the pair's line as law 7's map has it: the map's solve, limit and step sum to the same two
//   a triple's words  third, second order in the three's own functions; wide, the wider space's shift of it
//                     (w_third); arms; deep, what stands past second order, where the deep solve stands, else null
//   a twin            a place at -2% and at +2% in volume, flag 1 and 2 side by side. The oxygens are scaled about
//                     the first water's, each water rigid, so the oxygens go apart by ln = ln(1.02 / 0.98) / 3. The
//                     waters' centers of mass go apart by a logarithm that differs from it a twin: the file's
//                     "centers" has its least and its most. The place at rest follows a twin, flag 0, meets 0
//   meets             what a molecule of the source meets of the kind, over the twins of the kind that stand in the
//                     file, so the sum of meets times the mean of a twin's two lines is a molecule's energy of the
//                     kinds that stand. twins is the count of twins in the file
// A pair stands in a file when its limit and its step stand, a triple when its third stands; a twin when both do.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as I from './ice9.mjs';

const here = dirname(fileURLToPath(import.meta.url)), KJ = 2625.499639479163, LN = Math.log(1.02 / 0.98) / 3.0;
const json = (f) => JSON.parse(readFileSync(f, 'utf8')), MO = 15.9949146196, MH = 1.00782503223;
const pairKind = (k) => k === 'bond' || k === 'second';
const center = (x, w) => [0, 1, 2].map((k) => ((MO * x[(9 * w) + k]) + (MH * (x[(9 * w) + 3 + k] + x[(9 * w) + 6 + k])))
  / (MO + (2.0 * MH)));
const far = (x) => Math.hypot(...center(x, 1).map((v, k) => v - center(x, 0)[k]));
const { places: read, meets } = await I.readings(here);
const said = new Map();
for (const l of I.linesOf()) if (l.why === 0) said.set(`${l.id} ${l.tier}`, l.said);
// a place's line of words, or null where its solves do not stand
function wordsOf(p) {
  if (pairKind(p.kind) || p.kind === 'bond') {
    return p.limit === null || p.step === null ? null : [0.0, p.limit, p.step, p.arms];
  }
  const w = said.get(`${p.id} w`), c = said.get(`${p.id} c`);
  return w ? [KJ * w[2], p.arms, KJ * w[0], c ? KJ * (c[3] - c[1]) : null] : null;
}
mkdirSync(join(here, 'rows'), { recursive: true });
const NAMES = { rest: ['ice_rest', 'ice Ih at rest, at -2% and +2% in volume'], i240: ['ice_240',
  'ice Ih at 240 K, at -2% and +2% in volume'], l300: ['liquid_300', 'the liquid at 300 K, the ice line\'s control'] };
const table = [];
for (const src of ['rest', 'i240', 'l300']) {
  const mine = [...read.values()].filter((p) => p.src === src), out = { pairs: [], thirds: [] }, logs = [];
  const count = {}, twins = { pairs: 0, thirds: 0 }, lines = [];
  for (const p of mine.filter((q) => q.strain === 0)) {
    const which = pairKind(p.kind) ? 'pairs' : 'thirds', stem = p.id.slice(0, -2);
    const [m, z, q] = ['m', '0', 'p'].map((s) => read.get(`${stem}:${s}`)), [wm, wz, wq] = [m, z, q].map((r) => r
      && wordsOf(r));
    if (m && q && wm && wq) lines.push({ which, kind: p.kind, twin: [[m, wm], [q, wq]], rest: wz ? [z, wz] : null });
    else if (wz) lines.push({ which, kind: p.kind, twin: null, rest: [z, wz] });
  }
  const strainedSource = lines.some((l) => l.twin);
  for (const l of lines) if (strainedSource ? l.twin : l.rest) count[l.kind] = (count[l.kind] ?? 0) + 1;
  for (const l of lines) {
    const share = meets[src][l.kind] / count[l.kind];
    if (l.twin) {
      // a twin's wide and deep stand at both rows or at neither
      const deep = l.twin.every(([, w]) => l.which === 'pairs' || w[3] !== null);
      l.twin.forEach(([p, w], i) => out[l.which].push([i + 1, share, ...(l.which === 'thirds' && !deep ? [w[0], w[1], w[2],
        null] : w), ...p.x]));
      twins[l.which]++;
      logs.push(Math.log(far(l.twin[1][0].x) / far(l.twin[0][0].x)));
      if (l.rest) out[l.which].push([0, 0.0, ...l.rest[1], ...l.rest[0].x]);
    } else if (!strainedSource) out[l.which].push([0, share, ...l.rest[1], ...l.rest[0].x]);
  }
  const draw = { name: NAMES[src][1], twins: Math.max(twins.pairs, twins.thirds), ln: strainedSource ? LN : 0.0,
    ...(strainedSource ? { of: 'oxygens' } : {}) };   // what goes apart by ln: map5a.mjs reads this word
  const file = { draw, scaled: 'the oxygens, about the first water\'s', centers: logs.length ? [Math.min(...logs),
    Math.max(...logs)] : null, stand: count, twinsOf: twins, ...out };
  writeFileSync(join(here, 'rows', `${NAMES[src][0]}.json`), JSON.stringify(file) + '\n');
  table.push(`rows/${NAMES[src][0]}.json: ${out.pairs.length} pair rows, ${out.thirds.length} triple rows; twins `
    + `${twins.pairs} and ${twins.thirds}; by kind ${JSON.stringify(count)}`
    + (logs.length ? `; ln ${LN.toFixed(9)}, the centers' ${Math.min(...logs).toFixed(6)} to ${Math.max(...logs).toFixed(6)}`
      : ''));
}
// the turning's spring: every place whose solves stand, a row alone that is no part of a draw
{
  const R = await import(join(here, '..', '..', 'scripts4r.mjs'));
  const r = R.FRESH(new WebAssembly.Module(readFileSync(join(here, '..', '..', 'kernel_s4r.wasm'))));
  r.X.m_boot(); r.X.k_reset();
  const { places } = json(join(here, 'spring.json')), arms = R.wordsOf(r, places.map((p) => ({ x: p.x })));
  const out = { pairs: [], thirds: [] };
  places.forEach((p, i) => {
    const h = said.get(`${p.id} h`), n = said.get(`${p.id} n`), w = said.get(`${p.id} w`);
    if (p.kind === 'bond' && h && n) out.pairs.push([0, 0.0, 0.0, KJ * I.limitOf(h), KJ * I.stepOf(n), arms[i], ...p.x]);
    if (p.kind === 'triple' && w) out.thirds.push([0, 0.0, KJ * w[2], arms[i], KJ * w[0], null, ...p.x]);
  });
  writeFileSync(join(here, 'rows', 'spring.json'), JSON.stringify({ draw: { name: 'a water of ice at rest turned and '
    + 'moved among its four neighbours', twins: 0, ln: 0.0 }, ...out }) + '\n');
  table.push(`rows/spring.json: ${out.pairs.length} pair rows, ${out.thirds.length} triple rows, each a row alone`);
}
for (const t of table) console.log(t);
