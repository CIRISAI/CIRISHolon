// The gate of the summed pull (briefs/SUMMED.md, part 5): M0 to M6.
// usage: node gate4m.mjs [kernel_s4m.wasm] [--no-cost] [--no-older]
//   the module is the first argument that is no flag
//   --no-cost leaves FM3's time unread; --no-older leaves S4r's own gate on this module out of M0
//   M0 bits         the pins of the summed pull, the record, and S4r's pins on this module
//   M1 the level    the answer on twenty states against this file's own levels by another way, and against S4r's
//   M2 the columns  an own pull's columns and the pull against this file's own lines on the module's gatherings
//   M3 a molecule   what the words miss against this file's own sums; a triple with its others exchanged
//   M4 alone        a triple whose third water is 60 bohr off
//   M5 the forming  the record's own pull against the solved triples that it is formed on
//   M6 the rest     the refusals, the exports, the memory and the regions
// The levels, the columns and the sums stand here and in scripts4m.mjs in the gate's own lines. No number of the
// module's stands in them but its records. A test runs in a guard: a trap in the module is that test's red, and the
// tests after it still run.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './scripts4r.mjs';
import * as W from './scripts4m.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me), args = process.argv.slice(2);
const { KJ, upTo, need, rms } = W, cost = !args.includes('--no-cost'), older = !args.includes('--no-older');
const wasmPath = resolve(args.find((a) => !a.startsWith('--')) ?? W.WASM);
if (!existsSync(wasmPath)) { console.log(`gate4m: ${wasmPath} is absent`); process.exit(1); }
const pins = JSON.parse(readFileSync(join(here, 'pins4m.json'), 'utf8')), record = W.readRecord();
const bits = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x);
  return `0x${b.getBigUint64(0).toString(16).padStart(16, '0')}`; };
const digest = (v) => R.hexOf(W.fnv(new Uint8Array(Float64Array.from(v).buffer)));
const GA = 0xFC20000 + 0x566000;
// the script's rows (run4m.mjs script)
const script = (() => { const b = readFileSync(join(W.RUNS, 'script4m.bin'));
  const w = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), molecules = []; let at = 1;
  for (let q = 0; q < w[0]; q++) {
    const np = w[at], nt = w[at + 1]; at += 2;
    const pairs = upTo(np, (i) => Array.from(w.subarray(at + (18 * i), at + (18 * i) + 18))); at += 18 * np;
    const triples = upTo(nt, (i) => ({ x: Array.from(w.subarray(at + (28 * i), at + (28 * i) + 27)),
      far: w[at + (28 * i) + 27] })); at += 28 * nt;
    molecules.push({ pairs, triples });
  }
  return { molecules, six: upTo(w[at], (i) => Array.from(w.subarray(at + 1 + (6 * i), at + 7 + (6 * i)))) }; })();
const fresh = (rec = null) => W.opened(wasmPath, rec);
const said = (m, from, n) => upTo(n, (k) => m.X.a_said(from + k));
// a molecule's calls in their order: what each gives, and a_level
function calls(m, { pairs, triples }) {
  const out = [];
  need(m.X.a_open() === 0, 'a_open');
  R.layRows(m, pairs.map((x) => ({ x })));
  pairs.forEach((_, i) => out.push(m.X.a_pair(i)));
  R.layRows(m, triples);
  triples.forEach(({ far }, i) => out.push(m.X.a_triple(i, far)));
  return { out, level: m.X.a_level() };
}
// the six gatherings of the triple that the module has laid, a to f of sum4.rs part 2
const gatherings = (m) => { const g = upTo(6, (s) => new Float64Array(m.u8.slice(GA + (544 * s), GA + (544 * (s + 1)))
  .buffer)); return [g[0], g[2], g[1], g[3], g[4], g[5]]; };
const pullOf = (m, i, w, j) => { m.X.r_pull(i, w, j); return upTo(6, (k) => m.X.r_said(k)); };
const ten = (m, p) => m.X.r_answer(p[0], p[1], p[2], p[3], p[4], p[5]);
const plus = (...v) => v[0].map((_, k) => v.reduce((s, x) => s + x[k], 0.0));

const GATES = [
  ['M0', 'bits', () => {
    const m = fresh(), bad = [];
    if (R.hexOf(m.X.a_hash()) !== pins.record) bad.push('the record\'s digest');
    if (Buffer.compare(Buffer.from(W.recordOf(m)), Buffer.from(record))) bad.push('the record is not record4m.bin');
    script.molecules.forEach((mol, q) => {
      const { out, level } = calls(m, mol), p = pins.molecules[q];
      if (digest(out) !== p.answers) bad.push(`molecule ${q}'s answers`);
      if (bits(level) !== p.level) bad.push(`molecule ${q}'s level`);
      if (said(m, 0, 15).some((x, k) => bits(x) !== p.said[k])) bad.push(`molecule ${q}'s a_said`);
      R.layRows(m, mol.triples.slice(0, 4));
      for (let i = 0; i < 4; i++) { const { even, odd } = W.columnsOf(m, i);
        if (digest([...even, ...odd]) !== pins.columns[(4 * q) + i]) bad.push(`molecule ${q}'s columns ${i}`); }
    });
    script.six.forEach((p, i) => { if (bits(m.X.a_answer(...p)) !== pins.answers[i]) bad.push(`a_answer ${i}`); });
    [0, 1, 4, 23, 24, 2423, 2424, 16689].forEach((i, k) => {
      if (bits(m.X.a_number(i)) !== pins.numbers[k]) bad.push(`a_number ${i}`); });
    if (m.X.s_refused() !== 0) bad.push(`${m.X.s_refused()} calls refused`);
    let old = 'S4r\'s gate is not run';
    if (older) {
      const g = spawnSync(process.execPath, [join(here, 'gate4r.mjs'), wasmPath, '--no-cost', '--no-whole', '--part',
        'a'], { encoding: 'utf8', cwd: here });
      const r0 = /^R0 [^\n]*$/m.exec(g.stdout ?? '')?.[0] ?? 'R0 is not read';
      if (!/: PASS/.test(r0)) bad.push(`S4r's own bits on this module: ${r0}`);
      old = 'S4r\'s R0 is green on this module';
    }
    return { ok: !bad.length, say: bad.length ? bad.join('; ') : `${script.molecules.length} molecules, 8 triples' `
      + `columns, ${script.six.length} answers and 8 numbers are the pins'; ${old}` };
  }],
  ['M1', 'the level', () => {
    const m = fresh(), sums = script.molecules.map((mol) => { calls(m, mol); return said(m, 0, 6); });
    // 200 pulls: the script's, the two molecules' sums by 0.1 to 2, and a spread about them by a fixed rule
    const pulls = [...script.six];
    for (const s of sums) for (let q = 1; q <= 97; q++) {
      pulls.push(s.map((v, k) => v * (0.1 + (0.0196 * q)) * (1.0 + (0.4 * Math.sin((7 * q) + (3 * k))))));
    }
    let off = 0.0, over = 0.0, tied = 0.0;
    for (const p of pulls) {
      const a = m.X.a_answer(...p);
      off = Math.max(off, Math.abs(a - W.answerBy(record, p)));
      over = Math.max(over, a - ten(m, p));
      tied = Math.max(tied, Math.abs(W.answerBy(record, p, 10) - ten(m, p)));
    }
    const ok = off < 1e-13 && over < 1e-13 && KJ * tied < 1e-9;
    return { ok, say: `${pulls.length} pulls: the turns miss this file's levels by ${off.toExponential(1)} hartree at `
      + `the most, bar 1e-13; twenty states stand over ten by ${over.toExponential(1)} at the most, bar 1e-13; the `
      + `record's first ten states miss S4r's answer by ${(KJ * tied).toExponential(1)} kJ/mol, bar 1e-9` };
  }],
  ['M2', 'the columns', () => {
    const m = fresh(); let wrong = 0, far = 0.0;
    for (const mol of script.molecules) {
      const some = mol.triples.filter((_, i) => i % 40 === 0);
      R.layRows(m, some);
      some.forEach(({ far: f }, i) => {
        const z = W.columnsOf(m, i), mine = W.columnsBy(gatherings(m));
        if (z.even.length !== mine.even.length || z.odd.length !== mine.odd.length) { wrong += 1; return; }
        if (mine.even.some((v, j) => !Object.is(v, z.even[j])) || mine.odd.some((v, j) => !Object.is(v, z.odd[j]))) {
          wrong += 1; }
        m.X.a_open(); m.X.a_triple(i, f);
        const o = said(m, 9, 6), own = W.ownBy(record, mine);
        far = Math.max(far, ...o.map((v, k) => Math.abs(v - own[k])));
      });
    }
    return { ok: wrong === 0 && far < 1e-15, say: `30 triples: ${wrong} have a column that is not this file's by `
      + `bits; the own pull misses this file's by ${far.toExponential(1)} hartree a bohr at the most, bar 1e-15` };
  }],
  ['M3', 'a molecule', () => {
    const m = fresh(); let off = 0.0, turned = 0.0; const told = [];
    script.molecules.forEach((mol) => {
      const { level } = calls(m, mol);
      let S = [0, 0, 0, 0, 0, 0], acc = 0.0;
      R.layRows(m, mol.pairs.map((x) => ({ x })));
      mol.pairs.forEach((_, i) => { const p = pullOf(m, i, 0, 0); S = plus(S, p); acc += ten(m, p); });
      R.layRows(m, mol.triples);
      mol.triples.forEach(({ far }, i) => {
        const p1 = pullOf(m, i, 0, 0), p2 = pullOf(m, i, 0, 1);
        W.columnsOf(m, i);
        const o = W.ownBy(record, W.columnsBy(gatherings(m)));
        acc += far ? ten(m, plus(p1, o)) - ten(m, p1) : (ten(m, plus(p1, p2, o)) - ten(m, p1)) - ten(m, p2);
        S = plus(S, o);
      });
      const mine = W.answerBy(record, S) - acc;
      off = Math.max(off, Math.abs(mine - level));
      told.push((KJ * level).toFixed(4));
      // the two others exchanged
      const some = mol.triples.filter((_, i) => i % 60 === 0), other = some.map(({ x, far }) => ({
        x: [...x.slice(0, 9), ...x.slice(18, 27), ...x.slice(9, 18)], far }));
      R.layRows(m, [...some, ...other]);
      m.X.a_open();
      some.forEach(({ far }, i) => { if (far) return;
        turned = Math.max(turned, Math.abs(m.X.a_triple(i, 0) - m.X.a_triple(some.length + i, 0))); });
    });
    const ok = KJ * off < 1e-9 && KJ * turned < 1e-9;
    return { ok, say: `the words miss ${told.join(' and ')} kJ/mol of the two molecules' rows; this file's own sums `
      + `miss that by ${(KJ * off).toExponential(1)} kJ/mol at the most, bar 1e-9; a triple with its others exchanged `
      + `moves by ${(KJ * turned).toExponential(1)}, bar 1e-9` };
  }],
  ['M4', 'alone', () => {
    const m = fresh(), some = script.molecules.flatMap((mol) => mol.triples.filter((t, i) => !t.far && i % 50 === 0));
    R.layRows(m, some.map(({ x }) => ({ x: x.map((v, k) => (k >= 18 && k % 3 === 2 ? v + 60.0 : v)) })));
    m.X.a_open();
    let most = 0.0, pull = 0.0;
    some.forEach((_, i) => { most = Math.max(most, Math.abs(m.X.a_triple(i, 1)));
      pull = Math.max(pull, ...said(m, 9, 6).map(Math.abs)); });
    // the plain words of a gathering do not end at a distance, so the bar is S4r's R5's and not 0
    return { ok: KJ * most < 1e-3 && KJ * pull < 1e-3, say: `${some.length} triples with the third water 60 bohr `
      + `off: the own pull is ${(KJ * pull).toExponential(1)} kJ/mol a bohr at the most and the triple's word `
      + `${(KJ * most).toExponential(1)} kJ/mol, bar 1e-3 each` };
  }],
  ['M5', 'the forming', () => {
    const m = fresh(), rows = R.readRows(), list = W.rowsOf(m, rows), form = JSON.parse(readFileSync(join(W.RUNS,
      'form4m.json'), 'utf8'));
    const miss = list.map((r) => { const y = R.targetsOf(W.ownBy(record, r)); return y.map((v, t) => v - r.y[t]); });
    let worst = 0.0, where = '';
    for (let t = 0; t < W.TARGETS; t++) for (let s = 0; s < 7; s++) {
      const fit = rms(miss.filter((_, i) => list[i].shell === s).map((v) => v[t])), q = fit / form.targets[t].left[s];
      if (q > worst) { worst = q; where = `target ${t}, shell ${s}`; }
    }
    return { ok: worst < 1.0 && form.digest === R.hexOf(W.fnv(record.subarray(0, W.DIGEST))), say: `${list.length} `
      + `rows of ${rows.own.length} solved triples: what the record's own pull misses of a shell's rows is `
      + `${worst.toFixed(2)} of what the folds leave out at the most (${where}), bar 1; the form's digest is the `
      + 'record\'s' };
  }],
  ['M6', 'the rest', () => {
    const bad = [], mod = new WebAssembly.Module(readFileSync(wasmPath));
    if (WebAssembly.Module.imports(mod).length) bad.push('imports');
    const names = WebAssembly.Module.exports(mod).map((e) => e.name);
    for (const n of ['a_open', 'a_pair', 'a_triple', 'a_level', 'a_answer', 'a_said', 'a_columns', 'a_number',
      'a_hash']) if (!names.includes(n)) bad.push(`no export ${n}`);
    const m0 = fresh();
    if (m0.X.memory.buffer.byteLength !== W.PAGES * 65536) bad.push('the memory\'s pages');
    try { m0.X.memory.grow(1); bad.push('the memory grows'); } catch { /* its minimum is its maximum */ }
    const pair = script.molecules[0].pairs[0], triple = script.molecules[0].triples[0].x;
    const none = new Uint8Array(W.RECORD), head = Uint8Array.from(record); head[0] = 1;
    const act = { 'no record: a_level': [none, (m) => m.X.a_level()],
      'no record: a_answer': [none, (m) => m.X.a_answer(0, 0, 0, 0, 0, 0)],
      'no record: a_pair': [none, (m) => m.X.a_pair(0)], 'no record: a_triple': [none, (m) => m.X.a_triple(1, 0)],
      'the head alone: a_pair': [head, (m) => m.X.a_pair(0)],
      'the head alone: a_triple': [head, (m) => m.X.a_triple(1, 0)],
      'a row past the room: a_pair': [record, (m) => m.X.a_pair(2048)],
      'a row past the room: a_triple': [record, (m) => m.X.a_triple(2048, 0)],
      'a triple\'s row: a_pair': [record, (m) => m.X.a_pair(1)],
      'a pair\'s row: a_triple': [record, (m) => m.X.a_triple(0, 0)],
      'a pair\'s row: a_columns': [record, (m) => (m.X.a_columns(0) ? 1.0 : 0.0)],
      'past the list: a_said': [record, (m) => m.X.a_said(15)],
      'past the record: a_number': [record, (m) => m.X.a_number(16690)] };
    for (const [name, answer, count, code] of pins.refused) {
      const [rec, call] = act[name] ?? [];
      if (!call) { bad.push(`no act for ${name}`); continue; }
      const m = fresh(rec);
      R.layRows(m, [{ x: pair }, { x: triple }]);
      const a = call(m);
      if (bits(a) !== answer || m.X.s_refused() !== count || m.X.s_reason() !== code) bad.push(name);
    }
    return { ok: !bad.length, say: bad.length ? bad.join('; ') : `${pins.refused.length} calls answer as the pins `
      + `have them, refused or not; no import; ${W.PAGES} pages, the least and the most` };
  }],
];
let green = 0;
for (const [id, name, run] of GATES) {
  let got;
  try { got = run(); } catch (e) { got = { ok: false, say: `trap or fault: ${e.message ?? e}` }; }
  green += got.ok ? 1 : 0;
  console.log(`${id} ${name}: ${got.ok ? 'PASS' : 'FAIL'}: ${got.say}`);
}
if (cost) {
  // FM3: a molecule of the ice's script whole, the median of five instances
  const times = upTo(5, () => { const m = fresh(), t = R.cpu(); calls(m, script.molecules[1]); return R.cpu() - t; });
  times.sort((a, b) => a - b);
  console.log(`FM3 a molecule's ${script.molecules[1].pairs.length} pairs and ${script.molecules[1].triples.length} `
    + `triples: ${(1e3 * times[2]).toFixed(0)} ms of a processor, the median of five`);
}
console.log(`S4m kernel gates: ${green}/${GATES.length}`);
process.exit(green === GATES.length ? 0 : 1);
