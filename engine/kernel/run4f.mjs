// The runs of the triples' own pull on the field's own answer (briefs/OWN.md, B3, B7, B9 and B10).
// usage: node run4f.mjs triple [q]      the demo: a solved triple of ice, its q-th by its middle side, 3 where none
//                                       is named: what the field's four parts pull, the whole own pull, the solve
//        node run4f.mjs field           the constants, and the moved rest in S4r's record and S4m's: three texts of
//                                       src_s4f/; build_s4f.sh follows
//        node run4f.mjs form            the numbers formed on all the solved triples: the same two texts and
//                                       s4f_runs/form4f.json; build_s4f.sh follows
//        node run4f.mjs folds [a/b]     what ten folds of whole draws leave out, slice a of b of the ten, to
//                                       s4f_runs/folds_aofb.json; without a slice the table of what stands there
//        node run4f.mjs slabs a/b       the level and the three words of every water of whole slabs (B10): a of b
//                                       shares of 1,536 units, a line a unit to s4f_runs/slabs_aofb.jsonl. --most n stops
//                                       after n units
//        node run4f.mjs sums            the slabs' sums of the lines that stand: s4f_runs/slabs4f.json and each
//                                       phase's mean and slope
//        node run4f.mjs level a/b       the level's list again: the 48 places' own molecules, and with --spread those
//                                       of the spread walk's frames
//        node run4f.mjs states          how far ten states of the arms stand above twenty on the level's list
//        node run4f.mjs line [--lay]    the four lists and their line; --lay writes the shared answer's record
//        node run4f.mjs words --out FILE [--file MAP.json] [--bind MAP.json] [--apart]   the arms' words of the rows
//                                       of MAP.json, map5s.json's where none is named, bound to the rows of --bind.
//                                       --apart: the three words before the line's numbers
//        node run4f.mjs script          the gate's scripts, s4f_runs/script4f.bin and triples4f.bin
// Every verb passes over what stands in its files. A line that is cut short is left out and read again.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import * as F from './scripts4f.mjs';
import * as R from './scripts4r.mjs';
import * as V from './scripts4s.mjs';
import * as W from './scripts4m.mjs';
import { listsOf } from './run4m.mjs';
import { lined, setsOf } from './run4s.mjs';

const { KJ, upTo, need, rms, mean } = F, cpu = R.cpu, argv = process.argv.slice(2);
const flag = (n, or) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : or);
const slice = () => { const v = /^(\d+)\/(\d+)$/.exec(argv[1] ?? '')?.slice(1).map(Number);
  need(v && v[0] >= 1 && v[0] <= v[1], `${argv[0]} takes a slice a/b`); return v; };
const lay = (which, bytes, what) => writeFileSync(join(F.WAT, F.FILES[which]), F.segment(bytes, F.AT[which][0],
  what));
const TEXT = {
  pulls: ['written by run4f.mjs field: $RNUM4, the record of src_s4r/9n_pulls4.wat with the lone water\'s rest '
    + 'moved by',
    'S4i\'s two moves, words 28 to 30, and sealed again (briefs/OWN.md B2).'],
  summed: ['written by run4f.mjs field and form: $MNUM4, the record of the summed pull (briefs/SUMMED.md B2) with '
    + 'the',
    'moved rest and the own pull\'s numbers as briefs/OWN.md B7 forms them beside the field\'s.'],
  own: ['written by run4f.mjs field and form: $NNUM4, the record of the field\'s own answer (briefs/OWN.md B2): what',
    'stands, 159 constants, 80 numbers, the digest.'],
  shared: ['written by run4f.mjs line --lay: $TNUM4, the record of the shared answer (briefs/SHARED.md B7) as the '
    + 'four',
    'lists are read on the new own pull and the moved rest (briefs/OWN.md B9).'],
};

// ---- the records (B2 and B3) --------------------------------------------------------------------------------------
async function field() {
  const words = F.constants(), old = F.olderRecords(), by = await F.moves(), stood = F.recordsOf();
  const pulls = F.restMoved(old.pulls, by), kept = stood.own && F.wordOf(stood.own, F.NUMBERS) !== 0.0;
  // the own pull's numbers stand where they are formed; before that S4m's do and the field's mark is 1
  const summed = Uint8Array.from(kept ? stood.summed : old.summed), d = new DataView(summed.buffer);
  upTo(3, (k) => d.setFloat64(8 * (W.DEL + k), F.wordOf(pulls, 28 + k), true));
  const own = F.recordBy(words, kept ? upTo(80, (k) => F.wordOf(stood.own, F.NUMBERS + k)) : null);
  mkdirSync(F.WAT, { recursive: true });
  lay('pulls', pulls, TEXT.pulls); lay('summed', W.sealed(summed), TEXT.summed); lay('own', own, TEXT.own);
  if (!stood.shared) lay('shared', old.shared, TEXT.shared);
  console.log(`the rest moves by ${by[0].toFixed(6)} bohr an arm and ${by[1].toFixed(6)} radians, to `
    + `${upTo(3, (k) => F.wordOf(pulls, 28 + k).toFixed(6)).join(', ')}`);
  console.log(`the seven shapes' charges on the hydrogens, e, and bendings along their axes, bohr cubed`);
  for (let n = 0; n < 7; n++) { const o = F.SHAPES - 1 + (21 * n), v = words.slice(o, o + 21);
    console.log(`  ${['at rest', 'arm 1 shorter', 'arm 1 longer', 'arm 2 shorter', 'arm 2 longer', 'angle narrower',
      'angle wider'][n].padEnd(15)} ${v.slice(1, 3).map((x) => x.toFixed(6)).join(' ')}   ${[12, 16, 20].map((k) => (
      v[k].toFixed(4))).join(' ')}`); }
}

// ---- the forming (B7) ---------------------------------------------------------------------------------------------
const rowsNow = (m) => { const triples = F.triplesOf(); return F.rowsOf(m, triples); };
const f3 = (v) => v.map((x) => x.toFixed(3)).join(' ');
function form() {
  const m = F.opened(), rows = rowsNow(m), t0 = cpu();
  console.log(`${rows.length} rows of ${rows.length / 3} triples; a shell ${upTo(7, (s) => rows.filter((r) => r.shell
    === s).length).join(' ')}`);
  const got = F.formed(rows, (w) => console.log(`  ${w}, ${(cpu() - t0).toFixed(0)} s`));
  const summed = W.withOwn(W.recordOf(m), got), own = F.recordBy(upTo(F.CONSTANTS, (k) => m.X.n_number(1 + k)),
    got.flatMap((g) => g.parts));
  lay('summed', summed, TEXT.summed); lay('own', own, TEXT.own);
  const left = rows.map((r) => got.map((g) => r.y[g.t] - F.saidBy(g, r)));
  mkdirSync(F.RUNS, { recursive: true });
  writeFileSync(join(F.RUNS, 'form4f.json'), `${JSON.stringify({ what: 'the own pull of three waters on one of them, '
    + 'formed by run4f.mjs form; what the numbers leave of their own rows\' arms, kJ/mol a bohr, a shell a number',
  triples: rows.length / 3, ridges: F.RIDGES, arms: F.armsBy(rows, left), parts: got.map((g) => g.parts),
  digests: [summed, own].map((b, i) => R.hexOf(W.fnv(b.subarray(0, [W.DIGEST, F.DIGEST][i])))) }, null, 1)}\n`);
  console.log(`what the numbers leave of their own rows' arms, kJ/mol a bohr: ${f3(F.armsBy(rows, left))}`);
  got.forEach((g) => console.log(`target ${g.t}, a line a part: `
    + `${upTo(4, (p) => g.parts.slice(p * (g.parts.length / 4),
    (p + 1) * (g.parts.length / 4)).map((x) => x.toFixed(4)).join(' ')).join(' | ')}`));
}
// ten folds of whole draws: the numbers of the rows outside a fold say the fold's own rows
function folds() {
  const to = (a, b) => join(F.RUNS, `folds_${a}of${b}.json`);
  if (!argv[1]) return foldsTold();
  const [a, b] = slice(), m = F.opened(), rows = rowsNow(m), out = {};
  mkdirSync(F.RUNS, { recursive: true });
  for (const parity of ['even', 'odd']) {
    const J = F.joined(rows, parity), n = J.n;
    for (let f = a - 1; f < 10; f += b) {
      const inn = [], held = [], made = new Map(); rows.forEach((r, i) => (r.group % 10 === f ? held : inn).push(i));
      for (const t of F.OF[parity]) {
        const { L, alpha } = F.alphas(J, rows, t, inn, made.get(F.RIDGES[t])); made.set(F.RIDGES[t], L);
        for (const i of held) { let s = 0.0; for (let k = 0; k < inn.length;
          k++) s += J.K[(i * n) + inn[k]] * alpha[k];
          (out[i] ??= [])[t] = rows[i].y[t] - (s / J.w[i]); }
      }
      console.log(`${parity}, fold ${f}: ${held.length} rows are held out, ${cpu().toFixed(0)} s`);
    }
  }
  writeFileSync(to(a, b), `${JSON.stringify(Object.entries(out).map(([i, miss]) => ({ i: Number(i), miss })))}\n`);
}
export const TRIAL = { form: [0.239, 0.166, 0.098, 0.074, 0.036, 0.019, 0.008],
  s4m: [0.440, 0.295, 0.215, 0.119, 0.119, 0.068, 0.028] };
export function foldsRead(rows) {
  const miss = [];
  for (let b = 1; b <= 10; b++) for (let a = 1; a <= b; a++) { const f = join(F.RUNS, `folds_${a}of${b}.json`);
    if (existsSync(f)) JSON.parse(readFileSync(f, 'utf8')).forEach((l) => { miss[l.i] ??= l.miss; }); }
  need(rows.every((_, i) => miss[i]), 'the ten folds do not all stand: run4f.mjs folds a/b');
  return { miss, arms: F.armsBy(rows, miss) };
}
function foldsTold() {
  const rows = rowsNow(F.opened()), { arms, miss } = foldsRead(rows);
  console.log('the arms\' own pull that ten folds of whole draws leave out, kJ/mol a bohr rms, by the middle side to '
    + '2.9, 3.2, 3.6, 4.0, 4.6, 5.6 angstrom and past it');
  console.log(`  this form         ${f3(arms)}\n  on trial          ${f3(TRIAL.form)}\n  S4m's, on trial   `
    + f3(TRIAL.s4m));
  const some = (ok) => { const at = rows.flatMap((r, i) => (ok(r) ? [i] : []));
    return f3(F.armsBy(at.map((i) => rows[i]),
    at.map((i) => miss[i]))); };
  for (const [n, p] of Object.entries(levelMiss(rows, { miss }))) console.log(`  through the level, ${n}, ${p.draws} `
    + `draws: ${p.mean.toFixed(3)} ± ${p.error.toFixed(3)} kJ/mol a molecule, slope in ln V ${p.slope.toFixed(2)} ± `
    + p.slopeError.toFixed(2));
  console.log(`  the 482's rows    ${some((r) => r.fresh < 0)}\n  the fresh draws'  ${some((r) => r.fresh >= 0)}`);
}

// What the folds' numbers leave of the fresh draws through the level (N6), by the rule of the leading session's
// draws.json: a draw is one triple at two volumes; its value is the sum over its three waters of the level's six
// slopes times what is missed of the own pull, over the draw's chance. Kilojoules a mole a molecule, and the slope in
// ln V; a phase's error is the scatter of its draws
export const CHANCES = join(F.OWN_RUNS, 'trial46', 'draws.json'), PHASES = { ice240: 'ice 240 K', liq300:
  'liquid 300 K' };
export function levelMiss(rows, { miss } = foldsRead(rows)) {
  const at = new Map(rows.map((r, i) => [`${r.fresh} ${r.w}`, i])), { draws } = JSON.parse(readFileSync(CHANCES,
    'utf8'));
  return Object.fromEntries(Object.entries(PHASES).map(([name, phase]) => {
    const two = draws.filter((d) => d.phase === phase).map((d) => d.places.map((p, side) => R.sum(upTo(3, (w) => {
      const v = R.pullBy(miss[at.get(`${p} ${w}`)]);
      return (KJ * R.sum(v.map((x, k) => x * d.slopes[side][w][k]))) / d.chance; }))));
    const y = two.map(mean), s = two.map(([a, b]) => (b - a) / 0.09);
    return [name, { draws: two.length, mean: mean(y), error: V.sem(y), slope: mean(s), slopeError: V.sem(s) }];
  }));
}

// ---- whole slabs (B10) --------------------------------------------------------------------------------------------
export const SLABS = { each: 25, waters: 600, ln: [-0.005, 0.005], frames: ['ice240', 'liq300'] };
const framesOf = (name, q = true) => JSON.parse(readFileSync(join(V.RUNS, `frames_${name}${q ? 'q' : ''}.json`),
  'utf8'));
// every water carried whole from the origin by s: its center by the masses of its nuclei (run4s.mjs)
function carried(r, s) {
  const mo = 15.9949146196, mh = 1.00782503223, to = Float64Array.from(r);
  for (let i = 0; i < r.length; i += 9) for (let c = 0; c < 3; c++) {
    const mid = ((mo * r[i + c]) + (mh * (r[i + 3 + c] + r[i + 6 + c]))) / (mo + (2.0 * mh));
    for (const a of [0, 3, 6]) to[i + a + c] += (s - 1.0) * mid;
  }
  return to;
}
// a frame's molecules at a logarithm of the lengths' factor: w -> its pairs and triples
function molecules({ side, frames }, f, ln) {
  const x = Float64Array.from(frames[f].r, (v) => v / V.BOHR), s = Math.exp(ln);
  return listsOf(ln ? carried(x, s) : x, (side * s) / V.BOHR);
}
// one molecule's sum, its three words and the level in its sum (run4s.mjs levelOf)
export function levelOf(m, { pairs, triples }) {
  need(m.X.t_open() === 0, 't_open');
  R.layRows(m, pairs.map((x) => ({ x })));
  pairs.forEach((_, q) => m.X.t_pair(q));
  for (let i = 0; i < triples.length; i += R.ROOM) {
    const some = triples.slice(i, i + R.ROOM);
    R.layRows(m, some);
    some.forEach(({ far }, q) => m.X.t_triple(q, far));
  }
  m.X.t_take();
  const S = V.said(m, 16, 6);
  return { near: pairs.length, triples: triples.length, words: V.said(m, 36, 3), level: m.X.t_state(...S), sum: S };
}
// what a file of lines was read by: the pulls' numbers, the summed pull's and the field's; the line's record is not
// in it, for no word of a level reads the line
export const readBy = (m) => [R.recordOf(m).digest, W.fnv(m.u8.subarray(W.MNUM4, W.MNUM4 + W.DIGEST)),
  BigInt.asUintN(64, m.X.n_hash())].map((x) => R.hexOf(x).slice(2, 10)).join(' ');
const slabsOf = (name) => framesOf(name).frames.flatMap((_, f) => (f % 4 < 2 ? [f] : []));
export const unitsOf = () => SLABS.frames.flatMap((name) => slabsOf(name).flatMap((f) => SLABS.ln.flatMap((ln) => (
  upTo(SLABS.waters / SLABS.each, (k) => ({ name, f, ln, from: k * SLABS.each }))))));
const keyOf = (u) => `${u.name} ${u.f} ${u.ln} ${u.from}`;
export const slabLines = (by) => { const at = new Map(); for (const l of V.linesOf(F.RUNS,
  'slabs')) if (l.by === by) {
  if (!at.has(keyOf(l))) at.set(keyOf(l), l); } return at; };
function slabs() {
  const [a, b] = slice(), m = F.opened(), by = readBy(m), frames = {}, most = Number(flag('--most', Infinity));
  need(F.wordOf(F.recordsOf().own, F.NUMBERS) !== 0.0, 'no numbers stand: run4f.mjs form and build_s4f.sh');
  mkdirSync(F.RUNS, { recursive: true });
  const all = unitsOf().filter((_, i) => i % b === a - 1), stand = slabLines(by);
  const left = all.filter((u) => !stand.has(keyOf(u))).slice(0, most), to = join(F.RUNS, `slabs_${a}of${b}.jsonl`);
  if (existsSync(to) && !readFileSync(to, 'utf8').endsWith('\n')) appendFileSync(to, '\n');
  console.log(`share ${a} of ${b}: ${all.length} units of ${SLABS.each} waters, ${left.length} to read`);
  for (const u of left) {
    const t0 = cpu(), of = molecules(frames[u.name] ??= framesOf(u.name), u.f, u.ln);
    const said = upTo(SLABS.each, (k) => { const g = levelOf(m, of(u.from + k)); return [g.level, ...g.words]; });
    need(m.X.s_refused() === 0, `${m.X.s_refused()} calls are refused, code ${m.X.s_reason()}`);
    appendFileSync(to, `${JSON.stringify({ ...u, by, said, seconds: +(cpu() - t0).toFixed(2) })}\n`);
    console.log(`${u.name} slab ${u.f}, ln ${u.ln}, waters ${u.from} to ${u.from + SLABS.each - 1}: the level `
      + `${(KJ * mean(said.map((s) => s[0]))).toFixed(3)} kJ/mol a molecule, ${(cpu() - t0).toFixed(1)} s`);
  }
}
// The sums of the slabs whose units all stand: a row a slab and volume, kJ/mol a molecule; and a phase's mean over
// the two volumes and its slope in ln V, 3 ln of the side, each with its error over the slabs
export function sumsOf(by) {
  const at = slabLines(by), rows = [];
  for (const name of SLABS.frames) for (const f of slabsOf(name)) for (const ln of SLABS.ln) {
    const units = upTo(SLABS.waters / SLABS.each, (k) => at.get(keyOf({ name, f, ln, from: k * SLABS.each })));
    if (units.some((u) => !u)) continue;
    const v = units.flatMap((u) => u.said), [level, pairs, both, own] = upTo(4, (k) => KJ * mean(v.map((x) => x[k])));
    rows.push({ name, slab: f, ln, level, pairs, both, own });
  }
  return rows;
}
export function phasesOf(rows, y) {
  return Object.fromEntries(SLABS.frames.map((name) => {
    const two = [...new Set(rows.filter((r) => r.name === name).map((r) => r.slab))].map((f) => SLABS.ln.map((ln) => (
      rows.find((r) => r.name === name && r.slab === f && r.ln === ln)))).filter((p) => p.every(Boolean));
    const at = two.map((p) => mean(p.map(y))), slope = two.map(([p, q]) => (y(q) - y(p)) / (3.0 * (q.ln - p.ln)));
    return [name, { slabs: two.length, ...(two.length ? { mean: mean(at), slope: mean(slope) } : {}),
      ...(two.length > 1 ? { error: V.sem(at), slopeError: V.sem(slope) } : {}) }];
  }));
}
function sums() {
  const m = F.opened(), by = readBy(m), rows = sumsOf(by), stand = slabLines(by).size, N = upTo(4, (k) => (
    m.X.t_number(1 + k)));
  console.log(`${stand} of ${unitsOf().length} units stand, ${rows.length} of 64 sums are whole; kJ/mol a `
    + `molecule, the `
    + 'slope in ln V');
  const pm = (a, b) => `${a.toFixed(3)} ± ${(b ?? NaN).toFixed(3)}`;
  const tell = (what, y) => { const p = phasesOf(rows, y);
    console.log(`  ${what.padEnd(28)}${SLABS.frames.filter((n) => (
    p[n].slabs)).map((n) => `${n}: ${pm(p[n].mean, p[n].error)}, slope ${pm(p[n].slope, p[n].slopeError)}`)
    .join('; ')}`); };
  tell('the level', (r) => r.level); tell('the pairs\' words', (r) => r.pairs);
  tell('the triples\' of two pulls', (r) => r.both); tell('the triples\' own', (r) => r.own);
  if (N[0] !== 0.0) tell('what the lists\' line leaves', (r) => {
    const T = upTo(20, (k) => m.X.t_number(1 + k)); return wantedOf(T, r) - ((KJ * T[0]) + (T[1] * r.pairs)
      + (T[2] * r.both) + (T[3] * r.own)); });
  if (rows.length < 64 || N[0] === 0.0) return;
  // a line a slab: each number's mean over the two volumes and its slope in ln V. `wanted` is the level and what the
  // shared answer, the turning and the spread ask for on the slab's own words
  const T = upTo(20, (k) => m.X.t_number(1 + k)), names = ['pairs', 'both', 'own'];
  const two = (name, f, y) => { const [p, q] = SLABS.ln.map((ln) => y(rows.find((r) => r.name === name && r.slab === f
    && r.ln === ln))); return [mean([p, q]), (q - p) / (3.0 * (SLABS.ln[1] - SLABS.ln[0]))]; };
  const list = SLABS.frames.flatMap((name) => slabsOf(name).map((f) => ({ phase: `${name}q`, frame: f,
    ...Object.fromEntries(names.map((k) => [k, two(name, f, (r) => r[k])])), level: two(name, f, (r) => r.level),
    wanted: two(name, f, (r) => wantedOf(T, r)) })));
  writeFileSync(join(F.RUNS, 'slabs4f.json'), `${JSON.stringify({ what: 'the words of the arms and the level by the '
    + 'kernel\'s own calls on every one of the 600 waters of 16 slabs a phase, each [kJ/mol a molecule, its slope in '
    + 'ln V]; wanted is the level with what the shared answer, the turning and the spread ask for by their own '
    + 'lines on '
    + 'the slab\'s words; by run4f.mjs slabs and sums', by, lists_line: [KJ * T[0], ...T.slice(1, 4)], slabs: list },
  null, 1).replace(/\[\s+(-?[\d.e-]+),\s+(-?[\d.e-]+)\s+\]/g, '[$1, $2]')}\n`);
  console.log('slabs4f.json is written');
}

// ---- the lists, the line and the script (B9) ----------------------------------------------------------------------
// the molecules that S4s's level reads of a frame, ten of ice and nine of the liquid (run4s.mjs inside)
function inside(r, n, ice) {
  let list;
  if (ice) list = upTo(n, (i) => i).filter((i) => i >= 120 && i < n - 120);
  else {
    const z = Float64Array.from({ length: n }, (_, i) => r[(9 * i) + 2]).sort();
    const at = (t) => z[Math.round(t * (n - 1))];
    const tall = (at(0.95) - at(0.05)) / 0.9, mid = 0.5 * (at(0.95) + at(0.05));
    list = upTo(n, (i) => i).filter((i) => Math.abs(r[(9 * i) + 2] - mid) < 0.25 * tall);
  }
  const each = ice ? 10 : 9;
  return upTo(each, (q) => list[Math.floor((q + 0.5) * (list.length / each))]);
}
function level() {
  const [a, b] = slice(), q = argv.includes('--spread'), m = F.opened(), by = readBy(m), jobs = [];
  for (const name of V.FRAMES) {
    const file = framesOf(name, q);
    if (q) file.frames.forEach((f, frame) => V.SPREADS.forEach((ln) => jobs.push({ name, frame, ln, file,
      picks: inside(Float64Array.from(f.r, (x) => x / V.BOHR), file.n, file.ice).map((w) => ({ w, at: -1 })) })));
    else V.placesOf().forEach((p, at) => { if (p.name === name) jobs.push({ name, frame: p.frame, ln: p.ln, file,
      picks: [{ w: p.w, at }] }); });
  }
  mkdirSync(F.RUNS, { recursive: true });
  const verb = q ? 'levelq' : 'level', to = join(F.RUNS, `${verb}_${a}of${b}.jsonl`);
  const done = new Set(V.linesOf(F.RUNS, verb).filter((l) => l.by === by).map((l) => `${V.keyOf(l)} ${l.at}`));
  let n = 0;
  jobs.filter((_, i) => i % b === a - 1).forEach(({ name, frame, ln, file, picks }) => {
    const of = molecules(file, frame, ln);
    for (const { w, at } of picks) {
      if (done.has(`${V.keyOf({ name, frame, w, ln })} ${at}`)) continue;
      appendFileSync(to, `${JSON.stringify({ name, frame, w, ln, at, by, ...levelOf(m, of(w)) })}\n`); n += 1;
    }
  });
  need(m.X.s_refused() === 0, `${m.X.s_refused()} calls are refused, code ${m.X.s_reason()}`);
  console.log(`${verb} ${a}/${b}: ${n} molecules, ${cpu().toFixed(0)} s`);
}
const SORT = (p, q) => (p.name < q.name ? -1 : p.name > q.name ? 1 : (p.frame - q.frame) || (p.w - q.w)
  || (p.ln - q.ln));
// the level's list in one order whatever slice wrote it, and the places' own lines, of the records that stand
export function lists(by) {
  const seen = new Set(), once = (l) => !seen.has(V.keyOf(l)) && seen.add(V.keyOf(l));
  const at = V.linesOf(F.RUNS, 'level').filter((l) => l.by === by);
  return { list: V.linesOf(F.RUNS, 'levelq').filter((l) => l.by === by).filter(once).sort(SORT),
    own: V.placesOf().map((_, p) => at.find((l) => l.at === p)) };
}
// The trial of this tier answers a molecule's summed pull on ten states of the arms, S4r's r_answer, and the level here
// is t_state's, on twenty. How far the ten stand above the twenty on the level's list, by this module's records: a
// phase's mean at each logarithm of the lengths' factor, and its slope in ln V, three of that logarithm
function states() {
  const m = F.opened(), { list } = lists(readBy(m));
  need(list.length === 1824, `${list.length} rows stand: run4f.mjs level --spread`);
  need(list.every((l) => Object.is(m.X.t_state(...l.sum), l.level)), 'a level of the list is not t_state\'s');
  console.log('ten states of the arms less twenty on one summed pull, kJ/mol a molecule, by ln of the lengths\' '
    + 'factor');
  for (const n of V.FRAMES) {
    const at = V.SPREADS.map((ln) => list.filter((l) => l.name === n && l.ln === ln));
    const by = at.map((v) => KJ * mean(v.map((l) => m.X.r_answer(...l.sum) - l.level)));
    console.log(`  ${n}, ${at[1].length} molecules: ${by.map((x, k) => (
      `${x.toFixed(4)} at ${V.SPREADS[k]}`)).join(', ')}; the slope in ln V ${((by[2] - by[0]) / 0.09).toFixed(3)}`);
  }
  need(m.X.s_refused() === 0, `${m.X.s_refused()} calls are refused, code ${m.X.s_reason()}`);
}
// script4f.bin has the form of S4s's script (scripts4s.mjs readScript). The triples are the 20 nearest and 20 far
// ones, by their middle sides, of the fresh places
export const SCRIPT = join(F.RUNS, 'script4f.bin'), TRIPLES = join(F.RUNS, 'triples4f.bin');
function script() {
  const m = F.opened(), { list, own } = lists(readBy(m)), places = V.placesOf(), words = [];
  const units = V.solvesOf(V.linesOf(V.RUNS, 'solve')), old = V.readScript();
  need(own.every(Boolean) && list.length === 1824,
    `${own.filter(Boolean).length} places and ${list.length} rows stand: `
    + 'run4f.mjs level');
  words.push(V.SPREAD.r2, V.SPREAD.r3, V.SPREAD.v, places.length);
  places.forEach((place, p) => {
    const sets = setsOf(place).filter((s) => s.length), e = sets.map((s) => V.tenOf(units.get(p), s));
    need(e.every(Boolean), `place ${p} lacks solves`);
    words.push(...own[p].sum, ...own[p].words, V.grownOf(place), sets.filter((s) => s.length === 1).length,
      sets.filter((s) => s.length === 2).length, ...e.flat());
  });
  words.push(list.length, ...list.flatMap((l) => [l.level, ...l.words]));
  const { pairs, triples } = old.molecule, rows = old.rows;
  words.push(pairs.length, triples.length, ...pairs.flat(), ...triples.flatMap(({ x, far }) => [...x, far]));
  words.push(rows.length, ...rows.flatMap((r) => [...r.x, r.words[27]]));
  const fresh = F.triplesOf().filter((r) => r.fresh >= 0).sort((p, q) => R.middle(p.x) - R.middle(q.x));
  const some = [...fresh.slice(0, 20), ...upTo(20, (k) => fresh[Math.floor((k + 0.5) * (fresh.length / 20))])];
  const put = (f, v) => writeFileSync(f, new Uint8Array(Float64Array.from(v).buffer));
  put(SCRIPT, words); put(TRIPLES, some.flatMap((r) => r.x));
  console.log(`script4f.bin holds ${words.length} words, ${list.length} rows of the level's list; triples4f.bin `
    + `${some.length} triples`);
}
function line() {
  const m = F.opened(), at = V.readScript(SCRIPT), got = lined(m, at), N = got.line, places = V.placesOf();
  const four = (o) => `${(KJ * N[o]).toFixed(4)} kJ/mol, `
    + `${N.slice(o + 1, o + 4).map((x) => x.toFixed(4)).join(', ')}`;
  console.log('the constant, and the numbers of the pairs\' words, the triples\' of two pulls, their own');
  ['the line', 'the level', 'the shared answer', 'the turning', 'the spread'].forEach((w, i) => console.log(
    `  ${w.padEnd(18)} ${four(4 * i)}`));
  const on = (o, w) => N[o] + (N[o + 1] * w[0]) + (N[o + 2] * w[1]) + (N[o + 3] * w[2]);
  const tell = (what, f) => { const v = got.places.map((p) => KJ * f(p)), ph = V.phases(places, v);
    console.log(`  ${what.padEnd(34)} ${rms(v).toFixed(4)} kJ/mol rms; the means ${V.FRAMES.map((n) => `${n} `
      + ph[n].mean.toFixed(4)).join(', ')}`); };
  console.log('left by the line at the 48 places');
  tell('the shared answer', (p) => p.G - on(8, p.words)); tell('the turning', (p) => p.turn - on(12, p.words));
  tell('the two, with the spread', (p) => (p.G + p.turn + p.still) - on(8, p.words) - on(12, p.words) - on(16,
    p.words));
  tell('all with the level', (p) => (p.level + p.G + p.turn + p.still) - on(0, p.words));
  // the level's list: its own line's leavings, and how the level moves from S4s's reading of the same molecules
  const { list } = lists(readBy(m)), old = new Map(V.levelsOf(V.RUNS, true).map((l) => [V.keyOf(l), l]));
  for (const n of V.FRAMES) {
    const l = list.filter((x) => x.name === n), y = (x) => KJ * (x.level - old.get(V.keyOf(x)).level);
    const at0 = l.filter((x) => x.ln === 0), side = (x, ln) => l.find((z) => z.frame === x.frame && z.w === x.w
      && z.ln === ln), pm = (v) => `${mean(v).toFixed(3)} ± ${V.sem(v).toFixed(3)}`;
    const slopes = (g) => pm(at0.map((x) => (g(side(x, 0.015)) - g(side(x, -0.015))) / 0.09));
    const off = (x) => KJ * (x.level - on(4, x.words));
    console.log(`  ${n}, ${at0.length} molecules: the level moves by ${pm(at0.map(y))} kJ/mol, its slope in ln V by `
      + `${slopes(y)}; the level's own line leaves ${pm(at0.map(off))}, slope ${slopes(off)}`);
  }
  if (!argv.includes('--lay')) return;
  const b = V.recordOf(m);
  lay('shared', b, TEXT.shared);
  console.log(`the record stands in 9m_shared4.wat, the digest ${R.hexOf(m.X.t_hash())}; build_s4f.sh follows`);
}
// what the line that stands leaves of the slabs' sums, by the line's four numbers on the slabs' words
export const wantedOf = (N, r) => { const on = (o) => (KJ * N[o]) + (N[o + 1] * r.pairs) + (N[o + 2] * r.both)
  + (N[o + 3] * r.own); return r.level + on(8) + on(12) + on(16); };

// ---- the words of a file of rows (B9) -----------------------------------------------------------------------------
// `kept` are the pairs that take their word by no number of the line: those solved past 30 kJ/mol, whose word is 0 in
// law 7's rows and here, and those past 14 bohr. Every pair's word in map5s.json is S4r's own, so no other is kept
async function words() {
  const from = resolve(flag('--file', F.LAW)), to = flag('--out'), bind = flag('--bind'), apart = argv.includes(
    '--apart');
  need(to, 'words takes --out FILE');
  const M = await import('./map5s.mjs'), file = M.readRows(from), m = F.opened(), t0 = cpu();
  const kept = [];
  const out = { pairs: [], ...(apart ? { both: [], own: [] } : { thirds: [] }) };
  need(m.X.t_number(0) !== 0.0, 'the module holds no line: run4f.mjs line --lay and build_s4f.sh');
  for (const which of ['pairs', 'thirds']) {
    const n = file.counts[which], list = upTo(n, (i) => M.rowOf(file, which, i)), moved = [];
    for (let i = 0; i < n; i += R.ROOM) {
      const some = list.slice(i, i + R.ROOM), at = (k, w) => KJ * m.d.getFloat64(m.X.s_room() + (R.ROW * k) + (8 * w),
        true), rows = some.map((p) => ({ x: p.c,
          words: { 27: which === 'pairs' ? (p.solve + p.limit) / KJ : 0.0 } }));
      R.layRows(m, rows);
      need(m.X.t_words(rows.length, 0) === 0, `t_words is refused, code ${m.X.s_reason()}`);
      some.forEach((p, k) => {
        const [a, two, own] = [28, 29, 30].map((w) => at(k, w));
        if (which === 'pairs' && two === a) kept.push(i + k);
        moved.push({ x: p.c, by: a - p.arms });
        if (which === 'pairs') out.pairs.push(apart ? two : a);
        else if (apart) { out.both.push(two); out.own.push(own); } else out.thirds.push(a);
      });
    }
    const by = M.SHELLS[which].map(() => []);
    moved.forEach(({ x, by: d }) => by[R.shellOf(x)].push(d));
    console.log(`${n} ${which}: the arms' word moves by ${rms(moved.map((x) => x.by)).toFixed(4)} kJ/mol rms, a `
      + `shell `
      + `${by.map((v) => rms(v).toFixed(3)).join(' ')}${which === 'pairs' ? `; ${kept.length} take theirs `
      + 'whole' : ''}`);
  }
  need(m.X.s_refused() === 0, 'a word is refused');
  const { sha256 } = file.json, record = R.recordOf(m), N = upTo(4, (k) => m.X.t_number(1 + k));
  writeFileSync(to, `${JSON.stringify({ rows: bind ? JSON.parse(readFileSync(bind, 'utf8')).bound : sha256,
    by: `kernel_s4f.wasm on the records `
      + `${readBy(m)}${apart ? '' : `, the digest ${R.hexOf(m.X.t_hash())} of its line`}`,
    head: { q: record.word(33), bend: [34, 35, 36].map((i) => record.word(i)) },
      ...(apart ? { what: 'the words before '
      + 'the line\'s numbers, kJ/mol: a row\'s word is the number of its kind times its word. A pair of `kept` '
      + 'takes its '
      + 'word whole, by no number: it is solved past 30 kJ/mol and its word is 0, or it stands past 14 bohr',
        lists_line: [KJ * N[0], ...N.slice(1)],
    kept } : {}), ...out })}\n`);
  console.log(`the constant, a molecule's, is ${(KJ * N[0]).toFixed(4)} kJ/mol and stands in no word; the words `
    + `are in `
    + `${basename(to)}; ${(cpu() - t0).toFixed(0)} s`);
}

// ---- the demo -----------------------------------------------------------------------------------------------------
function triple() {
  const m = F.opened(), step = R.readRows().json.water.step, q = Number(argv[1] ?? 3);
  const list = F.triplesOf().filter((r) => r.fresh >= 0).sort((a, b) => R.middle(a.x) - R.middle(b.x));
  const r = list[q]; need(r, `${argv[1]} is no triple of ${list.length}`);
  R.layRows(m, [{ x: r.x }]);
  const p = F.partsOf(m, 0), o = F.pullOf(m, 0), two = (v) => v.slice(0,
    2).map((x) => (KJ * x).toFixed(3)).join(' and ');
  console.log(`three waters, the oxygens ${[[0, 1], [0, 2], [1, 2]].map(([a, b]) => (R.oxygens(r.x, a, b)
    * V.BOHR).toFixed(2)).join(', ')} angstrom apart; what they pull on the first one's arms past each pair's, `
    + 'kJ/mol a bohr');
  ['the first bent by one in the other\'s field', 'a neighbour bent by the other',
    'what all orders hold past these', 'the second by how near'].forEach((n, k) => console.log(`  ${n.padEnd(44)}`
    + two(p[k])));
  console.log(`  ${'the whole own pull by the module'.padEnd(44)}${two(o)}`);
  console.log(`  ${'the solve, second order'.padEnd(44)}${two(R.pullOf(step, r.third[0]))}`);
}

if (process.argv[1]?.endsWith('run4f.mjs')) {
  const verbs = { triple, field, form, folds, slabs, sums, level, states, script, line, words };
  need(verbs[argv[0]], `one of ${Object.keys(verbs).join(', ')} is asked`);
  await verbs[argv[0]]();
}
