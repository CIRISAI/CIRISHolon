// gates/g3.mjs: G3 generators, with plant P3 (README 9.6; stake section 8, G3; Amendment 1, items 2 and 6). Node
// only. Package A2.
//
//   node gates/g3.mjs --session 1 --out $R
//
// It runs the blind generator here, a generator and no engine, into an empty $S/blind/gen/ (an existing one moved
// aside to $S/blind/gen.prev.<k>, never deleted), and takes the sha256 of every file it reads itself: no digest file
// is trusted for the bytes. Seven rows (README 9.6): blind scripts, blind run here, blind returned, cores, sequences,
// resets, lists. Beside, deciding nothing: the ZEROS counts of cores.mjs and of the blind run. Plant P3: cores.mjs
// with --only GI_7_61 --seed-gi-plus-one into $RUN/plants/P3; its sector is printed before row 4 is read, and G3 is
// red when the planted core's digest still matches the blind run's B_7_61.core. The JSON keeps every digest G3 took.

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { main as coresMain } from '../cores.mjs';
import { gate } from '../lib/gate.mjs';
import { CORES, SEQS, SHEET_MAP, core as coreRow } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { parseSums } from '../provenance.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');

// README 9.6 and 1 (the blind directory): the three scripts SCRIPTS.sha256 lists, and the returned gen.sha256's 30
// lines (21 cores, the six K cores absent from the author's own run, 7 sequences, 2 reset files; README 1).
export const BLIND_DIR = 'conformance/omega/gw_infer1_blind';
export const LISTS_FILE = 'conformance/omega/gw_infer1_runs/lists/cores.sha256';
export const SCRIPTS = Object.freeze(['cmp.mjs', 'eval.mjs', 'gen.mjs']);
export const RETURNED_LINES = 30;
// README 9.6, plant P3.
export const P3_CORE = 'GI_7_61';
const SKELETON_REL = 'docs/kindscope/workbench/model.safetensors';
const RESET_SEQS = SEQS.filter((s) => s.reset != null);
const thousands = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// digestDir(dir) -> Map(name -> sha256) of every file directly under dir (README 9.6: G3 takes the sha256 itself).
export function digestDir(dir) {
  const m = new Map();
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isFile()) m.set(name, sha(readFileSync(p)));
  }
  return m;
}

// dataDigests(data) -> Map(name -> sha256) of the instrument's 27 cores, 7 sequences and 2 reset files under
// <data>/cores/ and <data>/seq/, named as cores.sha256 names them (README 3.1, 3.8).
export function dataDigests(data) {
  const m = new Map();
  const file = (sub, name) => {
    const p = join(data, sub, name);
    if (!existsSync(p)) throw new Error(`g3: no file ${sub}/${name} in the data directory`);
    m.set(name, sha(readFileSync(p)));
  };
  for (const c of CORES) file('cores', `${c.name}.core`);
  for (const s of SEQS) file('seq', `${s.name}.seq`);
  for (const s of RESET_SEQS) file('seq', `${s.name}.reset`);
  return m;
}

// moveAside(dir) -> the path an existing directory was moved to, <dir>.prev.<k> with k the first free from 1, or null.
export function moveAside(dir) {
  if (!existsSync(dir)) return null;
  let k = 1;
  while (existsSync(`${dir}.prev.${k}`)) k++;
  renameSync(dir, `${dir}.prev.${k}`);
  return `${dir}.prev.${k}`;
}

// runGen({blindDir, genOut, skeleton}) -> {exit, stdout, stderr}: `node <blind>/gen.mjs --out <genOut> --skeleton
// <file>` (README 9.6; sheet section 0).
export function runGen({ blindDir, genOut, skeleton }) {
  const r = spawnSync(process.execPath, [join(blindDir, 'gen.mjs'), '--out', genOut, '--skeleton', skeleton],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
  return { exit: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

// ---------------------------------------------------------------------------------------------------------------
// The seven rows, each a function of the digests G3 took (README 9.6).
// ---------------------------------------------------------------------------------------------------------------

// Row 1: the three scripts against SCRIPTS.sha256 (EXACT); SCRIPTS.sha256 lists exactly the three.
export function rowScripts(scriptsText, blindDigests) {
  const listed = parseSums(scriptsText);
  const bad = [];
  for (const s of SCRIPTS) if (listed.get(s) !== blindDigests.get(s)) bad.push(s);
  const extra = [...listed.keys()].filter((n) => !SCRIPTS.includes(n));
  const ok = bad.length === 0 && extra.length === 0;
  return { id: 'blind scripts', ok, what: `blind scripts: ${SCRIPTS.length - bad.length} of ${SCRIPTS.length} equal to SCRIPTS.sha256${bad.length ? ` (differ: ${bad.join(', ')})` : ''}${extra.length ? ` (listed beyond the three: ${extra.join(', ')})` : ''}` };
}

// Row 2: every line of the gen.sha256 this run wrote equals the digest G3 took of that file, and the lines name every
// core, sequence and reset file the run wrote (sheet section 0: gen.sha256 lists every one).
export function rowRunHere(genText, genDigests) {
  const listed = parseSums(genText);
  const bad = [...listed].filter(([n, h]) => genDigests.get(n) !== h).map(([n]) => n);
  const written = [...genDigests.keys()].filter((n) => /\.(core|seq|reset)$/.test(n));
  const unlisted = written.filter((n) => !listed.has(n));
  const ok = bad.length === 0 && unlisted.length === 0 && listed.size > 0;
  return { id: 'blind run here', ok, what: `blind run here: ${listed.size - bad.length} of ${listed.size} lines of this run's gen.sha256 equal to the files' digests${bad.length ? ` (differ: ${bad.join(', ')})` : ''}${unlisted.length ? ` (files not listed: ${unlisted.join(', ')})` : ''}` };
}

// Row 3: each of the 30 lines of the returned gen.sha256 equals this run's digest of the file of that name.
export function rowReturned(returnedText, genDigests) {
  const listed = parseSums(returnedText);
  const bad = [...listed].filter(([n, h]) => genDigests.get(n) !== h).map(([n]) => n);
  const ok = bad.length === 0 && listed.size === RETURNED_LINES;
  return { id: 'blind returned', ok, what: `blind returned: ${listed.size - bad.length} of ${listed.size} lines of the returned gen.sha256 equal to this run's digests${listed.size === RETURNED_LINES ? '' : ` (${RETURNED_LINES} lines expected)`}${bad.length ? ` (differ: ${bad.join(', ')})` : ''}` };
}

// Row 4: the 27 cores through SHEET_MAP (EXACT by sha256).
export function rowCores(dataD, genD) {
  const bad = CORES.filter((c) => !genD.has(`${SHEET_MAP[c.name]}.core`) || dataD.get(`${c.name}.core`) !== genD.get(`${SHEET_MAP[c.name]}.core`)).map((c) => c.name);
  return { id: 'cores', ok: bad.length === 0, what: `cores: ${CORES.length - bad.length} of ${CORES.length} equal by sha256${bad.length ? ` (differ: ${bad.join(', ')})` : ''}` };
}

// Row 5: the 7 sequences through SHEET_MAP (EXACT by sha256).
export function rowSeqs(dataD, genD) {
  const bad = SEQS.filter((s) => !genD.has(`${SHEET_MAP[s.name]}.seq`) || dataD.get(`${s.name}.seq`) !== genD.get(`${SHEET_MAP[s.name]}.seq`)).map((s) => s.name);
  return { id: 'sequences', ok: bad.length === 0, what: `sequences: ${SEQS.length - bad.length} of ${SEQS.length} equal by sha256${bad.length ? ` (differ: ${bad.join(', ')})` : ''}` };
}

// resetValue(bytes) -> the integer a reset file holds: decimal digits, a line feed after them or none (README 9.6: the
// sheet does not fix their bytes; cores.mjs writes one line feed, README 3.1), else null.
export function resetValue(bytes) {
  const m = /^(\d+)\n?$/.exec(Buffer.from(bytes).toString('latin1'));
  return m ? Number(m[1]) : null;
}

// Row 6: the two reset files by their integer, each equal to the sequence table's (100, 173).
export function rowResets(data, genOut) {
  const parts = [];
  let ok = true;
  for (const s of RESET_SEQS) {
    const mine = join(data, 'seq', `${s.name}.reset`);
    const theirs = join(genOut, `${SHEET_MAP[s.name]}.reset`);
    const a = existsSync(mine) ? resetValue(readFileSync(mine)) : null;
    const b = existsSync(theirs) ? resetValue(readFileSync(theirs)) : null;
    const good = a === s.reset && b === s.reset;
    ok = ok && good;
    parts.push(`${s.name} ${a ?? 'none'} and ${SHEET_MAP[s.name]} ${b ?? 'none'}${good ? '' : ` (${s.reset} expected)`}`);
  }
  return { id: 'resets', ok, what: `resets: ${parts.join('; ')}` };
}

// Row 7: $S/data/cores.sha256 equal to the committed lists/cores.sha256 byte for byte, and every line of it equal to
// G3's own digest of the data file of that name (rows 4 and 5 took them), every one of the 36 files listed.
export function rowLists(dataListBytes, committedBytes, dataD) {
  const same = committedBytes != null && Buffer.compare(Buffer.from(dataListBytes), Buffer.from(committedBytes)) === 0;
  const listed = parseSums(Buffer.from(dataListBytes).toString('utf8'));
  const bad = [...dataD].filter(([n, h]) => listed.get(n) !== h).map(([n]) => n);
  const extra = [...listed.keys()].filter((n) => !dataD.has(n));
  const ok = same && bad.length === 0 && extra.length === 0;
  return { id: 'lists', ok, what: `lists: $S/data/cores.sha256 ${committedBytes == null ? 'has no committed lists/cores.sha256 to equal' : same ? 'equal byte for byte to' : 'differs from'}${committedBytes == null ? '' : ' lists/cores.sha256'}; ${dataD.size - bad.length} of ${dataD.size} lines agree with G3's digests${bad.length ? ` (differ: ${bad.join(', ')})` : ''}${extra.length ? ` (listed beyond the files: ${extra.join(', ')})` : ''}` };
}

// zerosBeside(data, genOut) -> the line printed beside (README 9.6), deciding nothing.
export function zerosBeside(data, genOut) {
  const read = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null);
  const mine = read(join(data, 'cores.counts.json'))?.ZEROS ?? null;
  const theirs = read(join(genOut, 'gen.counts.json'));
  const a = mine ? `set_pos_zero ${mine.set_pos_zero}, set_neg_zero ${mine.set_neg_zero}` : 'no cores.counts.json';
  const b = theirs ? `Z_set_pos_zero ${theirs.Z_set_pos_zero}, Z_set_neg_zero ${theirs.Z_set_neg_zero}` : 'no gen.counts.json';
  return { line: `G3 beside: ZEROS counts: cores.mjs ${a}; blind gen.counts.json ${b}`, mine, theirs };
}

// ---------------------------------------------------------------------------------------------------------------

// main(opts) -> exit code. opts: {session, out, runDir, blindDir?, genOut?, skeleton?, data?, listsFile?}. Defaults:
// the committed blind directory, $S/blind/gen, GW_INFER1_RATCHET's model.safetensors, $S/data, the committed
// lists/cores.sha256. A development test gives its own stand-in blind directory, genOut, data and lists file under
// $S/dev/ (README 12, row A2).
export async function main(opts) {
  const g = gate({ name: 'G3', session: opts.session, out: opts.out, exit: false });
  try {
    paths.S();
    if (typeof opts.runDir !== 'string') throw new Error('g3: runDir is required');
    const blindDir = paths.record(opts.blindDir ?? BLIND_DIR);
    const genOut = opts.genOut != null ? paths.record(opts.genOut) : join(paths.S(), 'blind', 'gen');
    const data = opts.data != null ? paths.record(opts.data) : join(paths.S(), 'data');
    const listsFile = paths.record(opts.listsFile ?? LISTS_FILE);
    let skeleton = opts.skeleton;
    if (skeleton == null) {
      if (!process.env.GW_INFER1_RATCHET) throw new Error('g3: GW_INFER1_RATCHET is unset; gen.mjs takes the skeleton file');
      skeleton = join(process.env.GW_INFER1_RATCHET, SKELETON_REL);
    }

    // The blind run, into an empty directory (README 9.6).
    const moved = moveAside(genOut);
    const gen = runGen({ blindDir, genOut, skeleton });
    g.set('gen_run', { exit: gen.exit, moved_aside: moved == null ? null : paths.rel(moved), stdout: gen.stdout, stderr: gen.stderr });
    if (gen.exit !== 0) throw new Error(`g3: the blind gen.mjs exited ${gen.exit}: ${gen.stderr.trim().split('\n').pop() ?? ''}`);

    const blindD = new Map(SCRIPTS.map((s) => [s, existsSync(join(blindDir, s)) ? sha(readFileSync(join(blindDir, s))) : null]));
    const genD = digestDir(genOut);
    const dataD = dataDigests(data);
    const read = (f) => (existsSync(f) ? readFileSync(f) : null);
    const scriptsText = read(join(blindDir, 'SCRIPTS.sha256'));
    const genText = read(join(genOut, 'gen.sha256'));
    const returnedText = read(join(blindDir, 'gen.sha256'));
    if (scriptsText == null) throw new Error('g3: the blind directory holds no SCRIPTS.sha256');
    if (genText == null) throw new Error('g3: the blind run wrote no gen.sha256');
    if (returnedText == null) throw new Error('g3: the blind directory holds no returned gen.sha256');

    const show = (r) => g.row(r.id, r.ok, r.what);
    show(rowScripts(scriptsText.toString('utf8'), blindD));
    show(rowRunHere(genText.toString('utf8'), genD));
    show(rowReturned(returnedText.toString('utf8'), genD));

    // Plant P3 (README 9.6): its sector before row 4 is read.
    const p3 = coreRow(P3_CORE);
    g.sector('P3', `every drawn entry of ${P3_CORE}`, p3.floats);
    const p3Dir = join(paths.at(opts.runDir).root(), 'plants', 'P3');
    const code = await coresMain({ out: p3Dir, only: P3_CORE, seedGiPlusOne: true });
    if (code !== 0) throw new Error(`g3: cores.mjs for P3 exited ${code}`);
    const p3Sha = sha(readFileSync(join(p3Dir, 'cores', `${P3_CORE}.core`)));

    show(rowCores(dataD, genD));
    show(rowSeqs(dataD, genD));
    show(rowResets(data, genOut));
    const dataList = read(join(data, 'cores.sha256'));
    if (dataList == null) throw new Error('g3: the data directory holds no cores.sha256');
    show(rowLists(dataList, read(listsFile), dataD));

    const blind761 = genD.get(`${SHEET_MAP[P3_CORE]}.core`) ?? null;
    if (blind761 == null) throw new Error(`g3: the blind run wrote no ${SHEET_MAP[P3_CORE]}.core`);
    const p3Moved = p3Sha !== blind761;
    g.plantRow('P3', 'digest', p3Moved, `the planted ${P3_CORE}.core's sha256 ${p3Moved ? 'differs from' : 'equals'} the blind run's ${SHEET_MAP[P3_CORE]}.core`);
    g.plant('P3', p3Moved);

    const z = zerosBeside(data, genOut);
    g.note(z.line);
    g.set('zeros', { cores_mjs: z.mine, gen_counts: z.theirs });
    g.set('digests', {
      blind_scripts: Object.fromEntries(blindD),
      blind_gen: Object.fromEntries(genD),
      data: Object.fromEntries(dataD),
      p3: { file: paths.rel(join(p3Dir, 'cores', `${P3_CORE}.core`)), sha256: p3Sha },
    });
    g.set('p3_sector', `every drawn entry of ${P3_CORE}: ${thousands(p3.floats)}`);
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

const usage = 'usage: node gates/g3.mjs --session 1 --out $R';

export function parseArgs(argv) {
  const o = { session: null, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (i + 1 >= argv.length) throw new Error(usage);
    if (a === '--session') o.session = Number(argv[++i]);
    else if (a === '--out') o.out = argv[++i];
    else throw new Error(`${usage} (at ${a})`);
  }
  if (!Number.isInteger(o.session) || o.session < 1 || o.out == null) throw new Error(usage);
  o.runDir = paths.run(o.session);
  return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.log(e.message); process.exit(2); }
  main(opts).then((c) => process.exit(c));
}
