// A forming of law 7's rows with the ice line's rows beside them, on trial (briefs/EIGHT.md, part 6: F1 to F3).
// usage: node form.mjs NAME            forms, reads F1 to F3 and writes NAME.record.bin, NAME.json and NAME.txt
//        node form.mjs NAME --wasm OUT the trial's module: law 7's bytes with NAME.record.bin in its numbers' place
//   --all   holds nothing out
//   --times N   lays ice's rows N times over, a trial of their weight: what the law's form can hold of them
// The rows are ../ice/rows/, as `node ../ice/rows.mjs` writes them. A place is a twin with its place at rest, or a
// row alone, and choice 8 holds it out by its first line's coordinates. The rest join as draws by name, a kind's
// twins counted by the kind: a kind's meets are what a molecule meets over the twins that are laid.
// F2 is read on every held-out row of ice: ice at rest, ice at 240 K, and the water turned and moved in ice at
// rest. It is the rms of the solve less the law, the formed law's over law 7's, the pairs and the triples each and
// together. The liquid's held-out rows stand beside it as the control.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../../map5a.mjs';
import * as S from '../../scripts5s.mjs';
import * as G from '../../grow5s.mjs';
import { held } from './table.mjs';

const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), argv = process.argv.slice(2);
const name = argv[0], RECORD = 25376, lines = [], say = (s) => { console.log(s); lines.push(s); };
const law7 = readFileSync(join(K, 'kernel_s5a.wasm')), sha = (b) => createHash('sha256').update(b).digest('hex');
const sum = (v) => v.reduce((a, x) => a + x, 0.0), rms = (v) => Math.sqrt(sum(v.map((x) => x * x)) / v.length);
const recordIn = (m) => Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + RECORD));
const fresh = () => { const m = S.fresh(new WebAssembly.Module(law7)); m.X.m_boot(); m.X.k_reset(); return m; };
// law 7's module with another record in its numbers' place: one data segment, its length kept
export function moduleOf(record) {
  const own = recordIn(fresh()), at = law7.indexOf(own), out = Buffer.from(law7);
  if (at < 0 || law7.indexOf(own, at + 1) >= 0 || record.length !== RECORD) {
    throw new Error('the record has no one place in the module');
  }
  record.copy(out, at);
  return out;
}
if (argv.includes('--wasm')) {
  const wasm = moduleOf(readFileSync(join(here, `${name}.record.bin`)));
  writeFileSync(resolve(argv[argv.indexOf('--wasm') + 1]), wasm);
  console.log(`sha256=${sha(wasm)}`);
  process.exit(0);
}

// ---- the places, held out and laid --------------------------------------------------------------------------------
const TIMES = argv.includes('--times') ? Number(argv[argv.indexOf('--times') + 1]) : 1;
const FILES = ['ice_rest', 'ice_240', 'spring', 'liquid_300'], LINE = 6, WHOLE = argv.includes('--all');
const file = M.readRows(join(K, 'map5a.json')), out = [], told = [];
for (const f of FILES) {
  const { draw, ...rows } = JSON.parse(readFileSync(join(here, '..', 'ice', 'rows', `${f}.json`), 'utf8'));
  for (const which of M.KINDS) {
    const places = [];
    for (let i = 0; i < rows[which].length; i++) {
      const [flag, meets] = rows[which][i];
      if (flag === 1) { places.push([rows[which][i], rows[which][i + 1]]); i++; }
      else if (flag === 0 && draw.twins > 0 && meets === 0) places.at(-1).push(rows[which][i]);
      else places.push([rows[which][i]]);
    }
    const kept = [], apart = [];
    for (const p of places) (!WHOLE && held(p[0].slice(LINE)) ? apart : kept).push(p);
    // what a molecule meets of a kind, over the twins laid: the places of one kind have one number of meets
    const by = (list) => list.reduce((c, p) => c.set(p[0][1], (c.get(p[0][1]) ?? 0) + 1), new Map());
    const all = by(places), left = by(kept);
    const laid = kept.flatMap((p) => p.map((l) => [l[0], (l[1] * all.get(p[0][1])) / left.get(p[0][1]),
      ...l.slice(2)]));
    const twins = kept.filter((p) => p[0][0] === 1).length;
    const many = Array.from({ length: f === 'liquid_300' ? 1 : TIMES }, () => laid.map(([a, met, ...l]) => (
      [a, met / TIMES, ...l]))).flat();
    if (laid.length) M.laid(file, which, { ...draw, twins: twins * TIMES, ln: twins ? draw.ln : 0.0 }, many);
    for (const [set, list] of [['laid', kept], ['held', apart]]) {
      for (const p of list) out.push({ f, name: draw.name, which, set, twin: p[0][0] === 1, ln: draw.ln, lines: p });
    }
    told.push(`| ${draw.name} | ${which === 'pairs' ? 'pairs' : 'triples'} | ${kept.length}, ${laid.length} rows, `
      + `${twins} twins | ${apart.length}, ${sum(apart.map((p) => p.length))} rows |`);
  }
}
say(`forming ${name}: law 7's rows and the ice line's, ${file.counts.pairs} pairs and ${file.counts.thirds} triples`);
say('| draw | kind | places laid | places held out |'); say('|---|---|---|---|'); told.forEach((t) => say(t));

// ---- F1, the forming ----------------------------------------------------------------------------------------------
const m7 = G.opened(new WebAssembly.Module(law7)), m = fresh();
const cost = sum(Object.values(M.formed(m, file)));
const record = recordIn(m), wasm = moduleOf(record), digest = S.recordOf(m).digest.toString(16).padStart(16, '0');
writeFileSync(join(here, `${name}.record.bin`), record);
say(`the formed record 0x${digest}, the trial's module sha256 ${sha(wasm)}; the forming ${cost.toFixed(1)} s of `
  + 'processor');
say('| what the folds leave out, kJ/mol rms | law 7 | formed |'); say('|---|---|---|');
const was = M.readRows(join(K, 'map5a.json')).json.left;
const shells = (v) => v.map((x) => x.toFixed(3)).join(' ');
for (const w of ['pairs', 'thirds', 'wide']) say(`| ${w}, a shell | ${shells(was[w].shells)} | `
  + `${shells(M.leftOf(m, w).shells)} |`);

// ---- the miss of a law on lines -----------------------------------------------------------------------------------
const m8 = G.opened(new WebAssembly.Module(wasm)), LAWS = [m7, m8];
// a line's solve: a pair's words or a triple's third, arms and wider space
const lineOf = (which, l) => (which === 'pairs' ? ((l[2] + l[3]) + l[4]) + l[5] : (l[2] + l[3]) + (l[4] ?? 0.0));
for (const which of M.KINDS) {
  const ls = out.filter((p) => p.which === which).flatMap((p) => p.lines.map((l) => ({ p, l })));
  LAWS.forEach((law, k) => {
    const e = (which === 'pairs' ? G.pairsBy : G.thirdsBy)(law, ls.map(({ l }) => ({ c: l.slice(LINE) })));
    ls.forEach(({ p, l }, i) => { ((p.miss ??= [[], []])[k]).push(lineOf(which, l) - (M.KJ * e[i])); });
  });
}
// ---- F2 -----------------------------------------------------------------------------------------------------------
say('| rows | kind | n | law 7\'s miss, kJ/mol rms | the formed law\'s | the ratio |');
say('|---|---|---|---|---|---|');
const F2 = {}, ICE = ['ice_rest', 'ice_240', 'spring'], boot = I2();
function I2() { let s = 31; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function ratio(list, what, kind) {
  if (!list.length) return null;
  const of = (v, k) => rms(v.flatMap((p) => p.miss[k])), a = of(list, 0), b = of(list, 1);
  const again = Array.from({ length: 400 }, () => { const v = list.map(() => list[Math.floor(boot() * list.length)]);
    return of(v, 1) / of(v, 0); }), mid = sum(again) / 400;
  const err = Math.sqrt(sum(again.map((x) => (x - mid) ** 2)) / 399);
  say(`| ${what} | ${kind} | ${sum(list.map((p) => p.lines.length))} | ${a.toFixed(4)} | ${b.toFixed(4)} | `
    + `${(b / a).toFixed(3)} ± ${err.toFixed(3)} |`);
  return { law7: a, formed: b, ratio: b / a, err };
}
const SETS = [['held out, ice whole', 'held', ICE], ...FILES.map((f) => [`held out, ${f}`, 'held', [f]]),
  ['laid, ice whole', 'laid', ICE], ['laid, liquid_300', 'laid', ['liquid_300']]];
for (const [what, set, fs] of SETS) for (const [kind, ws] of [['pairs', ['pairs']], ['triples', ['thirds']],
  ['together', M.KINDS]]) {
  F2[`${what}, ${kind}`] = ratio(out.filter((p) => p.set === set && fs.includes(p.f) && ws.includes(p.which)), what,
    kind);
}
// by kind of row: a pair of ice is a bond or a second neighbour, its oxygens nearer or further than 3.5 angstrom. A
// triple of ice here is one water with two bonded neighbours, near ones all, told by the bonds that the middle gives
const BOND = 3.5 / 0.529177210903, GIVEN = 2.45 / 0.529177210903;
const apartBy = (x, i, j) => Math.hypot(x[j] - x[i], x[j + 1] - x[i + 1], x[j + 2] - x[i + 2]);
function kindOf(p) {
  const x = p.lines[0].slice(LINE);
  if (p.which === 'pairs') return apartBy(x, 0, 9) < BOND ? 'pairs near, a bond' : 'pairs far, a second neighbour';
  const mid = [0, 1, 2].filter((w) => [0, 1, 2].every((o) => o === w || apartBy(x, 9 * w, 9 * o) < BOND));
  if (mid.length !== 1) return 'triples, no one middle';
  const gives = [0, 1, 2].filter((o) => o !== mid[0] && [3, 6].some((h) => apartBy(x, (9 * mid[0]) + h, 9 * o) < GIVEN));
  return ['triples, both taken', 'triples, one given, one taken', 'triples, both given'][gives.length];
}
const TWINS = ['ice_rest', 'ice_240'], KINDS5 = ['pairs near, a bond', 'pairs far, a second neighbour',
  'triples, both given', 'triples, both taken', 'triples, one given, one taken', 'triples, no one middle'];
for (const [what, fs] of [["held out, ice's twins", TWINS], ['held out, ice whole', ICE]]) {
  const mine = out.filter((p) => p.set === 'held' && fs.includes(p.f));
  if (fs === TWINS) for (const [kind, ws] of [['pairs', ['pairs']], ['triples', ['thirds']], ['together', M.KINDS]]) {
    F2[`${what}, ${kind}`] = ratio(mine.filter((p) => ws.includes(p.which)), what, kind);
  }
  for (const kind of KINDS5) {
    F2[`${what}, ${kind}`] = ratio(mine.filter((p) => kindOf(p) === kind), what, kind);
  }
}
// ---- each draw's energy and push, before and after ----------------------------------------------------------------
// over a draw's twins that stand, laid and held together: the sum of what a molecule meets times the miss, and 19.6
// MPa a kJ/mol of the miss's slope in the logarithm. The error is each kind of place's scatter
say('| a draw\'s twins, laid and held | law | energy, kJ/mol a molecule | push, MPa |'); say('|---|---|---|---|');
const sums = {};
for (const f of ['ice_rest', 'ice_240']) for (const [k, law] of ['law 7', 'formed'].entries()) {
  const twins = out.filter((p) => p.f === f && p.twin), kinds = new Map();
  for (const p of twins) {
    const key = `${p.which} ${p.lines[0][1]}`, [lo, hi] = p.miss[k], c = p.lines[0][1];
    if (!kinds.has(key)) kinds.set(key, []);
    kinds.get(key).push([0.5 * c * (lo + hi), (-19.6 * c * (hi - lo)) / p.ln]);
  }
  const over = (w) => { const v = [...kinds.values()].map((g) => g.map((x) => x[w])); return [sum(v.map(sum)),
    Math.sqrt(sum(v.map((g) => { const a = sum(g) / g.length; return g.length > 1 ? (g.length
      * sum(g.map((x) => (x - a) ** 2))) / (g.length - 1) : 0.0; })))]; };
  const [e, p] = [over(0), over(1)];
  sums[`${f} ${law}`] = { e, p };
  say(`| ${f}, ${twins.length} | ${law} | ${e[0].toFixed(3)} ± ${e[1].toFixed(3)} | `
    + `${p[0].toFixed(0)} ± ${p[1].toFixed(0)} |`);
}
// ---- F3: the liquid's fresh twins, the rows that S5 reads --------------------------------------------------------
const KT = 0.0083144626 * 293.0, F3 = {}, lists = [JSON.parse(readFileSync(join(K, 's5s_runs', 'fresh.json'),
  'utf8'))].flat();
say('| the liquid\'s fresh twins, the rows that S5 reads | n | law 7\'s miss, kJ/mol rms | the formed law\'s | F3 |');
say('|---|---|---|---|---|');
for (const which of M.KINDS) {
  const ls = lists.flatMap((l) => l[which] ?? []).filter((l) => which === 'thirds' || lineOf(which, l) < 4.0 * KT);
  const [a, b] = LAWS.map((law) => { const e = (which === 'pairs' ? G.pairsBy : G.thirdsBy)(law, ls.map((l) => ({
    c: l.slice(LINE) }))); return rms(ls.map((l, i) => lineOf(which, l) - (M.KJ * e[i]))); });
  F3[which] = { n: ls.length, law7: a, formed: b, ratio: b / a };
  say(`| ${which === 'pairs' ? 'pairs' : 'triples'} | ${ls.length} | ${a.toFixed(4)} | ${b.toFixed(4)} | `
    + `${(b / a).toFixed(3)} |`);
}
writeFileSync(join(here, `${name}.json`), `${JSON.stringify({ name, record: digest, module: sha(wasm),
  counts: file.counts, cost, F2, sums, F3 }, null, 1)}\n`);
writeFileSync(join(here, `${name}.txt`), `${lines.join('\n')}\n`);
