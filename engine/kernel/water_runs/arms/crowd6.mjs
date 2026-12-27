// The arms in a crowd (a message of the leading session; REPORT.md has its bar): one water among one, two, three and
// four of its bonded neighbours at ice's places, the oxygens 2.65, 2.70, 2.76, 2.83 and 2.90 angstrom apart.
// usage: node crowd6.mjs places     runs/crowd/places.json, the pairs and the triples that run4r.mjs solves
//        node crowd6.mjs read       the arms' lowest level by the solves, by the law's summed pull, and the words
// The water stands rigid with its oxygen at the origin, its bisector along z and its plane that of x and z. Its
// neighbours stand along the four lines of a regular tetrahedron: D1 and D2 in its plane, 54.74 degrees from the
// bisector on the hydrogens' side, each taking a bond from it; A1 and A2 across the plane on the far side, each
// giving it one. A taker turns the line of one of its own far places, 54.74 degrees from its bisector across its
// plane, to the water; a giver turns one arm to it. Of the turns about the bond each has the one that leaves its
// bisector in the plane of the bond and the water's bisector. One neighbour is D1; two D1, A1; three D1, A1, D2.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as R from '../../scripts4r.mjs';
import * as W from '../../scripts4m.mjs';
import * as O from './own6.mjs';
import * as L from './lone6.mjs';

const { KJ, upTo } = R, BOHR = 0.529177210903, DIR = join(O.here, 'runs', 'crowd');
export const APART = [2.65, 2.70, 2.76, 2.83, 2.90], NAMES = ['D1', 'A1', 'D2', 'A2'];
const T = Math.acos(1.0 / Math.sqrt(3.0)), dot = (a, b) => a.reduce((s, x, k) => s + (x * b[k]), 0.0);
const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
const cross = (a, b) => [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])];
// the frame whose first axis is u and whose second is what z has across u
const frame = (u) => { const a = unit(u), z = [0, 0, 1], b = unit(z.map((x, k) => x - (dot(z, a) * a[k])));
  return [a, b, cross(a, b)]; };
export function crowd(head, apart) {
  const { arm, sin, cos } = head, own = [[0, 0, 0], [arm * sin, 0, arm * cos], [-arm * sin, 0, arm * cos]];
  const s = Math.sin(T), c = Math.cos(T), lines = { D1: [s, 0, c], A1: [0, s, -c], D2: [-s, 0, c], A2: [0, -s, -c] };
  const water = (name) => {
    const d = lines[name], gives = name[0] === 'A', from = frame(gives ? [sin, 0, cos] : [0, s, -c]);
    const to = frame(d.map((x) => -x)), at = d.map((x) => (x * apart) / BOHR);
    return own.map((p) => at.map((x, k) => x + [0, 1, 2].reduce((t, i) => t + (dot(p, from[i]) * to[i][k]), 0.0)));
  };
  return { own, ...Object.fromEntries(NAMES.map((n) => [n, water(n)])) };
}
export const PAIRS = NAMES, TRIPLES = [['D1', 'A1'], ['D1', 'D2'], ['A1', 'D2'], ['D1', 'A2'], ['A1', 'A2'],
  ['D2', 'A2']];
const head = () => R.readRows().json.head;
export function places() {
  const h = head(), pairs = [], thirds = [];
  for (const a of APART) {
    const c = crowd(h, a);
    for (const n of PAIRS) pairs.push([...c.own.flat(), ...c[n].flat()]);
    for (const [j, k] of TRIPLES) thirds.push([...c.own.flat(), ...c[j].flat(), ...c[k].flat()]);
  }
  return { pairs, thirds };
}
if (process.argv[2] === 'places') {
  const p = places(), c = crowd(head(), 2.76), far = (a, b) => (BOHR * Math.hypot(...a.map((x, k) => x - b[k])));
  writeFileSync(join(DIR, 'places.json'), `${JSON.stringify(p)}\n`);
  console.log(`${p.pairs.length} pairs and ${p.thirds.length} triples; at 2.76 angstrom the bonds' hydrogens stand `
    + `${[far(c.own[1], c.D1[0]), far(c.A1[1], c.own[0]), far(c.own[2], c.D2[0]), far(c.A2[1], c.own[0])].map((x) => (
      x.toFixed(3))).join(', ')} angstrom from the oxygens that take them; neighbours' oxygens `
    + `${far(c.D1[0], c.A1[0]).toFixed(3)} apart`);
}

// ---- the reading --------------------------------------------------------------------------------------------------
// The water's pull by the solves: of each neighbour, the pair's gain at the water's six moves by second order in
// aug-cc-pVDZ (p_solve of kernel_s4b.wasm) less the lone water's own, with what S4r's forms say of CCSD(T)'s step and
// of the limit's part; of each two neighbours, the third's gain at the same moves (l_third of kernel_s4l.wasm). No
// module solves four waters or five: what three and four neighbours do that no two of them do is left out.
//   solved   the lowest level under the sum of those pulls, on all 343 states of the lone water
//   formed   the same with every pull by the forms: S4r's of a pair, own6.mjs's of a triple
//   summed   the answer to the law's summed pull by kernel_s4m.wasm, on twenty states
//   word     what S4r's words of the pairs and the triples hold of it, as law 7's rows have them
async function read() {
  const { f64 } = await import('../../run4b.mjs'), { listsOf, missOf } = await import('../../run4m.mjs');
  const rows = R.readRows().json, step = rows.water.step, own = rows.lone['second order'];
  const lines = (verb) => readdirSync(DIR).filter((f) => f.startsWith(`${verb}_`) && f.endsWith('.jsonl')).flatMap((f) => (
    readFileSync(join(DIR, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)))).filter((l) => l.why === 0);
  const by = (list, pick) => { const m = new Map(); for (const l of list) m.set(`${l.i}.${l.move}`, pick(l.said.map(f64)));
    return (i) => upTo(7, (mv) => { const v = m.get(`${i}.${mv}`); if (v === undefined) throw new Error(`no line ${i}.${mv}`);
      return v; }); };
  const pairOf = by(lines('pairs'), (s) => s[1]), thirdOf = by(lines('triples'), (s) => s[0]);
  const s4r = R.FRESH(new WebAssembly.Module(readFileSync(join(O.KERNEL, 'kernel_s4r.wasm'))));
  s4r.X.m_boot(); s4r.X.k_reset();
  const record = R.recordOf(s4r), rest = [28, 29, 30].map((i) => record.word(i)), law = R.lawOf(rows);
  const lone = L.loneStates(), said = O.reader(O.readForm()), m4 = W.opened(), plus = (a, b) => a.map((x, i) => x + b[i]);
  const level = (p) => KJ * L.pulled(lone, p, rest).a, out = [];
  const h = rows.head, off = { pair: [], third: [] };
  APART.forEach((apart, ai) => {
    const c = crowd(h, apart), x = (names) => [c.own, ...names.map((n) => c[n])].flat(2);
    const pull = {}, formed = {};
    PAIRS.forEach((n, k) => {
      const e = pairOf((PAIRS.length * ai) + k), gain = upTo(6, (q) => (e[1 + q] - e[0]) - (own[q] / KJ));
      const parts = R.partsBy(record, R.columnsOf(law, x([n])));
      pull[n] = plus(plus(R.pullOf(step, gain), parts[1]), parts[2]);
      formed[n] = plus(plus(parts[0], parts[1]), parts[2]);
      off.pair.push(level(pull[n]) - level(formed[n]));
    });
    TRIPLES.forEach(([j, k], t) => {
      const e = thirdOf((TRIPLES.length * ai) + t), r = x([j, k]);
      pull[`${j}${k}`] = R.pullOf(step, upTo(6, (q) => e[1 + q] - e[0]));
      formed[`${j}${k}`] = said(O.gathers(law, r).of, 0, 1, 2);
    });
    for (let n = 1; n <= 4; n++) {
      const names = NAMES.slice(0, n), three = TRIPLES.filter(([j, k]) => names.includes(j) && names.includes(k));
      const sum = (of) => [...names, ...three.map(([j, k]) => `${j}${k}`)].reduce((s, key) => plus(s, of[key]),
        [0, 0, 0, 0, 0, 0]);
      const two = names.reduce((s, key) => plus(s, pull[key]), [0, 0, 0, 0, 0, 0]);
      const { level: summed, held } = missOf(m4, listsOf(x(names), 0.0)(0));
      out.push({ n, apart, solved: level(sum(pull)), formed: level(sum(formed)), pairs: level(two), summed, word: held,
        g: sum(pull).slice(0, 3).map((v) => KJ * v) });
    }
  });
  // the slope of the least line through the five distances, kJ/mol an angstrom
  const slope = (v) => { const mx = APART.reduce((a, b) => a + b) / 5, my = v.reduce((a, b) => a + b) / 5;
    return APART.reduce((s, a, i) => s + ((a - mx) * (v[i] - my)), 0) / APART.reduce((s, a) => s + ((a - mx) ** 2), 0); };
  const f = (v, d = 3) => v.toFixed(d).padStart(8);
  for (let n = 1; n <= 4; n++) {
    const of = out.filter((r) => r.n === n), keys = ['solved', 'formed', 'pairs', 'summed', 'word'];
    console.log(`${n} of ${NAMES.slice(0, n).join(', ')}; kJ/mol: apart, ${keys.join(', ')}`);
    for (const r of of) console.log(`  ${r.apart.toFixed(2)} ${keys.map((k) => f(r[k])).join(' ')}`);
    const s = Object.fromEntries(keys.map((k) => [k, slope(of.map((r) => r[k]))]));
    console.log(`  slope, kJ/mol an angstrom: ${keys.map((k) => f(s[k])).join(' ')}`);
    console.log(`  over the word's: solved ${(s.solved / s.word).toFixed(3)}, formed ${(s.formed / s.word).toFixed(3)}, `
      + `summed ${(s.summed / s.word).toFixed(3)}; at 2.76 the solved level over the word ${(of[2].solved / of[2].word).toFixed(3)}`);
  }
  writeFileSync(join(DIR, 'read.json'), `${JSON.stringify(out, null, 1)}\n`);
}
if (process.argv[2] === 'read') await read();
