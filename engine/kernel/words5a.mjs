// The words of the final law on S5a's rows (briefs/EIGHT.md, part 8): the inner electrons' by S4i's host, the lag by
// S4g's form, and the line of the arms' three words held on the sums of whole slabs.
// usage: node words5a.mjs --inner OUT    every pair's word of the inner electrons, by run4i.mjs rows on law 7's rows
//        node words5a.mjs --lag OUT      every pair's lag, two numbers a pair, by s4g_runs/form.json
//        node words5a.mjs --hold SLABS [--parts PARTS] [--out WORDS] [--told FILE]
//                                        the line on the sums of SLABS. With PARTS the sums are heard here: each word
//                                        is laid alone as a law and the slabs' molecules are asked. --out writes the
//                                        arms' words by that line for map5a.mjs --arms, and --told what was read
//        node words5a.mjs --by a,b,c --parts PARTS --out WORDS     the arms' words by a line that is given
//   --file map5a.json   the rows' file, whose binding, inner and lag are taken; --wasm FILE  the module that forms
//                       and is asked, kernel_s5a.wasm; --shares n  the forming and the slabs in n processes, 4
//
// PARTS is { rows, by, head: { q, bend }, kept, pairs, both, own }, kJ/mol a row: `pairs` of the pairs' rows, `both`,
// a triple's of two pulls, and `own`, its own pull's, of the triples'. `kept` are the numbers of the pairs that keep
// law 7's word of the arms. The arms' word is a x pairs of a pair, and b x both + c x own of a triple.
// SLABS is { slabs: [{ phase, frame, wanted, pairs, both, own }] }: a phase is a file s4s_runs/frames_<phase>.json, a
// frame its number there. Each word and `wanted` is
// [kJ/mol a molecule, its slope in ln V], and `wanted` is what the arms' words have to give there. The line has no
// constant: a law of waters is nothing where the waters stand apart, from steam to ice.
import { fork, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from './map5a.mjs';
import * as M7 from './map5s.mjs';
import * as G from './scripts5g.mjs';
import * as S from './scripts5s.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me), json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const need = (ok, what) => { if (!ok) throw new Error(what); }, sum = (v) => v.reduce((a, b) => a + b, 0.0);
const mean = (v) => sum(v) / v.length, upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const BOHR = 0.529177210903;

// ---- law 7's rows beside this tier's ------------------------------------------------------------------------------
// the same bodies in the same order, or a word would be another row's
const BODY = { pairs: 28, thirds: 56 }, SEVEN = join(here, 'map5s.json');
export function sevens(file) {
  const old = M7.readRows(SEVEN);
  for (const which of M.KINDS) {
    const [a, b] = [file.rows[which], old.rows[which]], [n, m] = [M.BYTES[which], M7.BYTES?.[which] ?? { pairs: 52,
      thirds: 80 }[which]], count = old.counts[which];
    need(file.counts[which] === count, `${file.counts[which]} rows of the ${which} stand, and law 7 has ${count}`);
    for (let i = 0; i < count; i++) {
      need(Buffer.compare(a.subarray(n * i, (n * i) + BODY[which]), b.subarray(m * i, (m * i) + BODY[which])) === 0,
        `row ${i} of the ${which} is not law 7's`);
    }
  }
  return old;
}

// ---- the inner electrons ------------------------------------------------------------------------------------------
export function innerWords(file) {
  sevens(file);
  const to = join(here, 'build', `inner5a_${process.pid}.json`);
  const r = spawnSync(process.execPath, [join(here, 'run4i.mjs'), 'rows', '--map', SEVEN, '--out', to],
    { encoding: 'utf8' });
  need(r.status === 0, `run4i.mjs rows: ${String(r.stdout || r.stderr).trim().split('\n').pop()}`);
  const { rows, by, numbers, solved, pairs } = json(to);
  rmSync(to, { force: true });
  need(rows === createHash('sha256').update(readFileSync(join(here, 'map5s.bin'))).digest('hex'),
    'S4i\'s words are of other rows than map5s.bin\'s');
  return { rows: M.boundOf(file), by, numbers, solved, pairs };
}

// ---- the lag ------------------------------------------------------------------------------------------------------
// S4g's form is of squares over masses of 1 and 16 u, solved with the oxygens 2.4 to 7.5 angstrom apart. Two numbers
// a pair, kJ/mol times u, and nothing where the pair is the wall's or stands past the form's last solve
export const FORM_MASS = { H: 1.0, O: 16.0 }, WALL = 25.0, REACH = 7.5;
export const lagged = (p, c) => p.solve + p.limit + p.step <= WALL
  && Math.hypot(c[9] - c[0], c[10] - c[1], c[11] - c[2]) * BOHR <= REACH;
export function lagWords(file) {
  const F = json(join(here, 's4g_runs', 'form.json'));
  const far = (c, a, b) => Math.hypot(...[0, 1, 2].map((k) => c[(3 * a) + k] - c[(3 * b) + k])) * BOHR;
  const part = (f, c) => {
    let s = 0.0;
    for (const a of [0, 1, 2]) for (const b of [3, 4, 5]) {
      const kind = (a > 0) + (b > 3), r = far(c, a, b);
      s += (f.strengths[kind] * Math.exp(-f.rates[kind] * (r - 2.0))) + (f.far[kind] / r);
    }
    return s;
  };
  const pairs = upTo(file.counts.pairs, (i) => {
    const p = M.rowOf(file, 'pairs', i);
    return lagged(p, p.c) ? [part(F.hydrogens, p.c) * FORM_MASS.H, part(F.oxygens, p.c) * FORM_MASS.O] : [0, 0];
  });
  return { rows: M.boundOf(file), by: `S4g's form, module ${F.module}`, pairs };
}

// ---- the arms' words by a line ------------------------------------------------------------------------------------
export function armsBy(file, parts, [a, b, c]) {
  need(parts.rows === M.boundOf(file), 'the parts are of other rows');
  need(parts.pairs.length === file.counts.pairs && [parts.both, parts.own].every((v) => v.length
    === file.counts.thirds), 'the parts have another count than the rows');
  const kept = new Set(parts.kept), old = M7.readRows(SEVEN);
  return { rows: parts.rows, by: `${parts.by}; the line ${[a, b, c].join(', ')}`, line: [a, b, c],
    head: parts.head,
    pairs: parts.pairs.map((x, i) => (kept.has(i) ? M7.rowOf(old, 'pairs', i).arms : a * x)),
    thirds: parts.both.map((x, i) => (b * x) + (c * parts.own[i])) };
}

// ---- the slabs ----------------------------------------------------------------------------------------------------
export const LN = 0.005, STEP = 6.0 * LN, FRAME = (phase) => join(here, 's4s_runs', `frames_${phase}.json`);
// every water carried whole from the origin by s, its centre by the masses of its nuclei
export function carried(r, s) {
  const { H, O } = M.MASS, all = O + (2.0 * H), to = Float64Array.from(r);
  for (let i = 0; i < r.length; i += 9) for (let k = 0; k < 3; k++) {
    const by = (s - 1.0) * (((O * r[i + k]) + (H * (r[i + 3 + k] + r[i + 6 + k]))) / all);
    for (const a of [0, 3, 6]) to[i + a + k] += by;
  }
  return to;
}
// the law of a record on a slab at the two sides: [kJ/mol a molecule, its slope in ln V]
export function heardOn(mod, record, { side, n }, r) {
  const [low, high] = [-LN, LN].map((ln) => {
    const s = Math.exp(ln), m = S.fresh(mod), { X } = m;
    X.m_boot(); X.k_reset();
    m.u8.set(record, S.SNUM5);
    need(X.s_law(7, 0, X.s_hash()) === 0, `s_law refuses the record, code ${X.s_reason()}`);
    need(n % 120 === 0, `a slab of ${n} molecules is no column of cells of 120`);
    G.column(m, n / 120, 300.0, { side: side * s, head: 60.0 });
    G.lay(m, S.R5, carried(r, s));
    G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m);
    return X.m_e_pot() / n;
  });
  return [0.5 * (low + high), (high - low) / STEP];
}
// the numbers formed of the rows with these words of the arms, null for none but the kept
export function recordBy(mod, file, arms) {
  // the line is the arms' alone, so no word of another file stands in the rows that it is heard on
  const none = { rows: M.boundOf(file), by: 'none' }, zeros = (n, x) => Array(n).fill(x);
  M.armed(file, arms);
  M.innered(file, { ...none, pairs: zeros(file.counts.pairs, 0.0) });
  M.lagged(file, { ...none, pairs: zeros(file.counts.pairs, [0.0, 0.0]) });
  M.passed(file, { ...none, thirds: zeros(file.counts.thirds, 0.0) });
  const m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  M.formed(m, file);
  return m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES);
}

// ---- the line -----------------------------------------------------------------------------------------------------
// Plain least squares of the misses over SIZE, what a slab's energy and its slope are known to (choice 13): three
// numbers, their errors by those sizes, and what they leave. `free` joins a constant a molecule as a fourth
export const SIZE = [0.024, 0.15], WORDS = ['pairs', 'both', 'own'];
export function lineOf({ slabs }, free = false) {
  const rows = slabs.flatMap((s) => [0, 1].map((q) => [[...WORDS.map((w) => s[w][q]), ...(free ? [1 - q] : [])],
    s.wanted[q], SIZE[q]])), n = rows[0][0].length;
  // the squares beside the identity, turned to the identity beside their inverse
  const A = upTo(n, (i) => upTo(n + 1 + n, (j) => (j < n ? sum(rows.map(([x, , e]) => (x[i] * x[j]) / (e * e)))
    : j === n ? sum(rows.map(([x, y, e]) => (x[i] * y) / (e * e))) : +(j - n - 1 === i))));
  for (let c = 0; c < n; c++) {                          // the pivots of a sum of squares are over nothing
    const p = A[c][c];
    A[c] = A[c].map((x) => x / p);
    A.forEach((r, k) => { if (k !== c) A[k] = r.map((x, j) => x - (r[c] * A[c][j])); });
  }
  const line = A.map((r) => r[n]), errors = A.map((r, k) => Math.sqrt(r[n + 1 + k]));
  return { line, errors, chi: sum(rows.map(([x, y, e]) => ((sum(x.map((v, k) => v * line[k])) - y) / e) ** 2)),
    numbers: rows.length };
}
// what a law's sums leave of what the slabs ask for, a phase
export function leftBy(slabs, heard) {
  const phases = [...new Set(slabs.map((s) => s.phase))], off = slabs.map((s, i) => s.wanted.map((x, q) =>
    heard[i][q] - x));
  const of = (p, q) => off.filter((_, i) => slabs[i].phase === p).map((x) => x[q]);
  const read = (v) => { const at = mean(v); return [at, Math.sqrt(sum(v.map((x) => (x - at) ** 2)) / (v.length
    * (v.length - 1)))]; };
  return Object.fromEntries(phases.map((p) => [p, { energy: read(of(p, 0)), slope: read(of(p, 1)) }]));
}

// ---- several laws side by side, each in a process -----------------------------------------------------------------
// a job: a law's words of the arms, formed and heard on every slab
function job({ wasm, from, arms, slabs }) {
  const mod = new WebAssembly.Module(readFileSync(wasm)), record = recordBy(mod, M.readRows(from), arms), at = {};
  return slabs.map(({ phase, frame }) => {
    const f = at[phase] ??= json(FRAME(phase));
    return heardOn(mod, record, f, f.frames[frame].r);
  });
}
export async function heardAll(laws, { wasm, from, slabs, shares = 4 }) {
  const out = [], left = laws.map((arms, i) => [i, arms]), list = slabs.map(({ phase, frame }) => ({ phase, frame }));
  await Promise.all(upTo(Math.min(shares, laws.length), async () => {
    while (left.length) {
      const [i, arms] = left.shift();
      out[i] = await new Promise((done, fail) => {
        const child = fork(me, ['--one'], { serialization: 'advanced' });
        let got = null;
        child.on('message', (m) => { got = m; });
        child.on('exit', (code) => (code || !got ? fail(new Error('a law is not formed or not heard')) : done(got)));
        child.send({ wasm, from, arms, slabs: list });
      });
    }
  }));
  return out;
}
// the three words of the parts heard on the slabs, each laid alone less the law with none, and the law by the
// line
export async function held(slabsFile, parts, { wasm, from, shares }) {
  const at = json(slabsFile), file = M.readRows(from);
  if (!parts) return { ...lineOf(at), free: lineOf(at, true), slabs: at.slabs };
  const opts = { wasm, from, slabs: at.slabs, shares }, laws = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]].map((l) =>
    armsBy(file, parts, l));
  const [none, ...alone] = await heardAll(laws, opts), less = (a, i) => a[i].map((x, q) => x - none[i][q]);
  const slabs = at.slabs.map((s, i) => ({ ...s, ...Object.fromEntries(WORDS.map((w, k) => [w,
    less(alone[k], i)])) }));
  const got = { ...lineOf({ slabs }), free: lineOf({ slabs }, true) }, arms = armsBy(file, parts, got.line);
  const [law] = await heardAll([arms], opts);
  return { ...got, slabs, arms, leaves: leftBy(slabs, law.map((_, i) => less(law, i))) };
}

// ---- the call -----------------------------------------------------------------------------------------------------
const f = (x, d = 4) => x.toFixed(d), pm = ([x, e], d) => `${f(x, d)} ± ${f(e, d)}`;
async function main(args) {
  const after = (name, or) => (args.includes(name) ? args[args.indexOf(name) + 1] : or), say = (s) => console.log(s);
  const from = resolve(after('--file', join(here, 'map5a.json'))), wasm = resolve(after('--wasm', join(here,
    'kernel_s5a.wasm'))), out = after('--out'), t0 = performance.now();
  const lay = (to, words) => { writeFileSync(to, `${JSON.stringify(words)}\n`); say(`${basename(to)}: `
    + `${words.pairs.length} pairs${words.thirds ? ` and ${words.thirds.length} triples` : ''}, by ${words.by}`); };
  if (args.includes('--inner')) lay(after('--inner'), innerWords(M.readRows(from)));
  else if (args.includes('--lag')) {
    const words = lagWords(M.readRows(from));
    lay(after('--lag'), words);
    say(`${words.pairs.filter(([h, o]) => h === 0 && o === 0).length} pairs of the wall or past ${REACH} angstrom `
      + 'have no lag');
  } else if (args.includes('--by')) {
    const line = after('--by').split(',').map(Number);
    need(line.length === 3 && line.every(Number.isFinite) && out && after('--parts'), '--by takes a,b,c with --parts '
      + 'and --out');
    lay(out, armsBy(M.readRows(from), json(after('--parts')), line));
  } else if (args.includes('--hold')) {
    const file = after('--hold'), partsFile = after('--parts');
    need(existsSync(file), `${file} is absent`);
    const got = await held(file, partsFile ? json(partsFile) : null, { wasm, from, shares: +after('--shares', 4) });
    say(`${basename(file)}: ${got.slabs.length} slabs, their words ${partsFile ? 'heard here' : 'by the file'}`);
    say(`the line: ${got.line.map((x, k) => pm([x, got.errors[k]])).join(', ')} of the pairs' words, the triples' of `
      + 'two pulls and their own');
    say(`it leaves ${f(got.chi, 1)} of ${got.numbers} numbers; a constant left free comes to `
      + `${pm([got.free.line[3], got.free.errors[3]], 3)} kJ/mol a molecule`);
    for (const [p, { energy, slope }] of Object.entries(got.leaves ?? {})) say(`  ${p}: the formed law less what the `
      + `slabs ask for, ${pm(energy)} kJ/mol a molecule, its slope in ln V ${pm(slope, 3)}`);
    if (out) { need(got.arms, '--out asks for --parts'); lay(out, got.arms); }
    const { line, errors, chi, free, numbers, leaves } = got;
    if (after('--told')) writeFileSync(after('--told'), `${JSON.stringify({ by: basename(file), line, errors,
      chi, free: free.line, numbers, leaves, slabs: got.slabs })}\n`);
    say(`${((performance.now() - t0) / 1000).toFixed(0)} s`);
  } else throw new Error('one of --inner, --lag, --hold and --by is asked');
}
if (process.argv[1] === me) {
  if (process.argv[2] === '--one') process.on('message', (m) => { process.send(job(m), () => process.exit(0)); });
  else main(process.argv.slice(2)).catch((e) => { console.log(`words5a: ${e.message ?? e}`); process.exit(1); });
}
