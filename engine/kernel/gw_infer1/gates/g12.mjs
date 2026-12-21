// gates/g12.mjs: G12 work count (stake section 6, "Work count", and section 8, G12; README 9.12, 9.0).
//   node gates/g12.mjs --session <n> --part E|J1|J2|J3 --out $R
// Per producer and core: the written steps (each record's `written`) summed over T1 to T7, 1,736 EXACT on every core
// but HOT; on HOT at least 1 written step, with the written count and the normalised count (`norm_steps`) printed
// against 1,069. Part E reads K-S, K-J, H-R, R-N, R-W, K-S/C, K-J/C, R-W/C on all 27 cores; parts J read B-JS on the
// part's cores. Plant P12 (part E): a copy of the instrument tree whose kernel_host.mjs loop (`// PLANT-P12`) stops
// after 255 steps, run on T3 of every core as `node $RUN/plants/P12/node/produce.mjs --arm K-S --session <n> --out
// $RUN/plants/P12/out --seqs T3`; its sector, step 255 of T3 on 27 cores (27 steps), printed first; K-S's count is
// taken again with the copy's T3 records, and G12 FAILS when it stays green.
// Writes $R/gates/g12.<part>.json and .out. Exit 0 green, 1 red, 2 an error.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CORES, SEQS, producer as producerRow, seq as seqRow } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { gate } from '../lib/gate.mjs';
import { copy } from '../lib/plant.mjs';
import { state } from '../lib/guard.mjs';
import { partCores, scratchOf } from '../equality.mjs';

const HOT_ROW = 131;   // README 2.1: HOT's wpe row 131; every segment refuses at its position 131

// The marker line of plant P12 (README 9.0, 9.12) and the copy's text in its place.
export const P12_EDIT = Object.freeze({
  file: 'kernel_host.mjs',
  find: 'for (let t = 0; t < n; t++) { // PLANT-P12',
  replace: 'for (let t = 0; t < Math.min(n, 255); t++) { // PLANT-P12 applied: the loop stops after 255 steps',
});

// expectedWritten(seqs) -> the steps of the sequences summed: 1,736 over T1 to T7 (stake section 6).
export const expectedWritten = (seqs) => seqs.reduce((s, t) => s + seqRow(t).steps, 0);
// hotExpected(seqs) -> HOT's normalised steps: in every segment the steps before position 131 (README 2.2, 3.4):
// 1,069 over T1 to T7 (5 x 131, 100 + 100, 131 + 83).
export function hotExpected(seqs) {
  let n = 0;
  for (const t of seqs) {
    const s = seqRow(t);
    const bounds = s.reset == null ? [[0, s.steps]] : [[0, s.reset], [s.reset, s.steps]];
    for (const [a, b] of bounds) n += Math.min(b - a, HOT_ROW);
  }
  return n;
}
// p12Sector(cores) -> step 255 of T3 on each core: one step a core (README 9.12: 27 on the 27 cores).
export const p12Sector = (cores) => cores.length;

// plantP12({runDir, session}) -> the copy's directory, $RUN/plants/P12/ (lib/plant.mjs; README 9.0).
export async function plantP12({ runDir, session }) {
  return copy({ plant: 'P12', session, files: 'tree', edits: [P12_EDIT], root: paths.at(runDir).root() });
}

const recFile = (dir, id, core, seq) => join(dir, core, `${seq}${producerRow(id).refusalBy === 'record' ? '.bjs.json' : '.json'}`);
const eqDir = (runDir, id) => join(paths.at(runDir).root(), 'eq', producerRow(id).dir);
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));

// count(dirOf, id, core, seqs) -> {written, norm, missing}: `dirOf(seq)` the directory holding seq's record.
function count(dirOf, id, core, seqs) {
  let written = 0;
  let norm = 0;
  const missing = [];
  for (const seq of seqs) {
    const f = recFile(dirOf(seq), id, core, seq);
    if (!existsSync(f)) { missing.push(seq); continue; }
    written += readJson(f).written;
    const nf = join(dirOf(seq), core, `${seq}.norm.json`);
    if (existsSync(nf)) norm += readJson(nf).norm_steps;
  }
  return { written, norm, missing };
}

// One row's verdict and text (README 9.12).
function judge(id, core, c, seqs) {
  const exp = expectedWritten(seqs);
  if (c.missing.length) return { ok: false, what: `${id} ${core}: no record of ${c.missing.join(', ')}` };
  if (core === 'HOT') {
    return { ok: c.written >= 1, what: `${id} HOT: written ${c.written}, normalised ${c.norm}, against ${hotExpected(seqs)}; at least 1 written` };
  }
  return { ok: c.written === exp, what: `${id} ${core}: written ${c.written} of ${exp}` };
}

// main(opts) -> exit code. opts: {session, part, out, runDir, producers?, cores?, seqs?, noPlant?}. noPlant (a
// development run: the copy's T3 on cores outside the pinned four is refused by the closed guard) is refused while the
// guard is open.
export async function main(opts) {
  const { session, part, out, runDir, noPlant = false } = opts;
  const g = gate({ name: 'G12', session, part, out, exit: false });
  try {
    if (!['E', 'J1', 'J2', 'J3'].includes(part)) throw new Error(`G12: part ${part} is not E, J1, J2 or J3`);
    if (noPlant && state().open) throw new Error('G12: noPlant is a development option, refused while the guard is open');
    const cores = opts.cores ?? partCores(part);
    const seqs = opts.seqs ?? SEQS.map((s) => s.name);
    const producers = opts.producers ?? (part === 'E' ? ['K-S', 'K-J', 'H-R', 'R-N', 'R-W', 'K-S/C', 'K-J/C', 'R-W/C'] : ['B-JS']);
    const plant = part === 'E' && !noPlant;
    if (plant) g.sector('P12', 'step 255 of T3 on 27 cores', p12Sector(CORES));

    for (const id of producers) {
      for (const core of cores) {
        const j = judge(id, core, count(() => eqDir(runDir, id), id, core, seqs), seqs);
        g.row(`${id}/${core}`, j.ok, j.what);
      }
    }

    if (plant) {
      const dir = await plantP12({ runDir, session });
      const outDir = join(dir, 'out');
      const all = CORES.map((c) => c.name);
      const r = spawnSync(process.execPath, [join(dir, 'node', 'produce.mjs'), '--arm', 'K-S', '--session', String(session),
        '--out', outDir, '--cores', all.join(','), '--seqs', 'T3'], { cwd: paths.repo(), encoding: 'utf8',
        env: { ...process.env, GW_INFER1_SCRATCH: scratchOf(runDir, session) }, stdio: ['ignore', 'pipe', 'pipe'] });
      if (r.status !== 0) throw new Error(`G12: plant P12's run exited ${r.status ?? r.signal}: ${(r.stderr ?? '').trim()}`);
      // K-S's count again over T1 to T7, T3's records the copy's.
      let red = 0;
      for (const core of all) {
        const j = judge('K-S', core, count((seq) => (seq === 'T3' ? outDir : eqDir(runDir, 'K-S')), 'K-S', core,
          SEQS.map((s) => s.name)), SEQS.map((s) => s.name));
        if (!j.ok) red++;
      }
      g.plantRow('P12', 'count', red > 0, `K-S's work count with the copy's T3: ${red} of ${all.length} cores red`);
      g.plant('P12', red > 0);
    }
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

const usage = 'usage: node gates/g12.mjs --session <n> --part E|J1|J2|J3 --out $R';
export function parse(argv) {
  const o = { session: null, part: null, out: null };
  const val = (i) => { if (i + 1 >= argv.length) throw new Error(usage); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--session') o.session = Number(val(i++));
    else if (a === '--part') o.part = val(i++);
    else if (a === '--out') o.out = val(i++);
    else throw new Error(`${usage} (at ${a})`);
  }
  if (o.session == null || o.part == null || o.out == null) throw new Error(usage);
  o.runDir = paths.run(o.session);
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exitCode = await main(parse(process.argv.slice(2)));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
