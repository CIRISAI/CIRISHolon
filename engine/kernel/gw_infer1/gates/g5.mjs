// gates/g5.mjs: G5 reset (stake section 8, G5; README 9.10, 9.0).
//   node gates/g5.mjs --session <n> --part E|J1|J2|J3 --out $R
// On every core outside the four pinned (23 in part E; the part's in J), on every producer with a reset (part E:
// K-S, K-J, H-R, R-W, K-S/C, K-J/C, R-W/C; parts J: B-JS): T4's steps 100 to 199 equal T1's 0 to 99 and T7's 173 to
// 255 equal T2's 0 to 82, bit for bit, from the written files indexed by step through each record (a step refused in
// both counts as equal; written in one and refused in the other as unequal). R-N rows (part E): the split check,
// `split.tail_equals_seq_from_reset` and the second process's step count, stated as "a check of the split; cannot
// fail by a skipped reset". Plant P5 (part E): a copy of the instrument tree whose kernel_host.mjs skips the gw_reset
// marked `// PLANT-P5`, run as `node $RUN/plants/P5/node/produce.mjs --arm K-S --session <n> --out
// $RUN/plants/P5/out --cores S32 --seqs T7`; its sector, every logit of steps 173 .. 255 (21,248), printed first; G5
// FAILS when the tail still equals K-S's S32/T2 steps 0 to 82.
// Writes $R/gates/g5.<part>.json and .out. Exit 0 green, 1 red, 2 an error.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CORES, producer as producerRow, seq as seqRow } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { gate } from '../lib/gate.mjs';
import { copy } from '../lib/plant.mjs';
import { state } from '../lib/guard.mjs';
import { partCores, scratchOf } from '../equality.mjs';

const STEP_BYTES = 1024;
const LOGITS = 256;
// README 9.10: each check is [sequence with a reset, its tail's first step, the sequence the tail equals].
export const CHECKS = Object.freeze({ T4: ['T4', 100, 'T1'], T7: ['T7', 173, 'T2'] });

// The marker line of plant P5 (README 9.0, 9.10) and the copy's text in its place.
export const P5_EDIT = Object.freeze({
  file: 'kernel_host.mjs',
  find: 'if (t === resetAt) x.gw_reset(); // PLANT-P5',
  replace: '// PLANT-P5 applied: no gw_reset before the reset step',
});

// p5Sector() -> every logit of T7's steps from its reset to its end: 83 x 256 = 21,248 (README 9.10).
export function p5Sector() {
  const s = seqRow('T7');
  return (s.steps - s.reset) * LOGITS;
}

// stepFiles(prefix, id) -> {get(t): the 1,024 bytes of step t or null when not written}: the producer's logits file
// indexed by step through its record (README 3.2, 3.3: K-S, K-J, H-R and their page twins write nothing for a refused
// step, B-JS by its own .json's `refused`; R-N and R-W write every step).
export function stepFiles(prefix, id) {
  const p = producerRow(id);
  const rec = JSON.parse(readFileSync(p.refusalBy === 'record' ? `${prefix}.bjs.json` : `${prefix}.json`, 'utf8'));
  const refused = new Set(p.refusalBy === 'record' ? JSON.parse(readFileSync(`${prefix}.json`, 'utf8')).refused
    : p.refusalBy === 'nonfinite' ? [] : rec.refused ?? []);
  const logits = readFileSync(`${prefix}.logits`);
  const steps = rec.steps;
  const index = new Int32Array(steps).fill(-1);
  let r = 0;
  for (let t = 0; t < steps; t++) if (!refused.has(t)) index[t] = r++;
  if (logits.length !== r * STEP_BYTES) throw new Error(`G5: ${paths.rel(prefix)}.logits holds ${logits.length / STEP_BYTES} steps, its record ${r}`);
  return { rec, get: (t) => (index[t] < 0 ? null : logits.subarray(index[t] * STEP_BYTES, (index[t] + 1) * STEP_BYTES)) };
}

// tailCheck(withReset, base, from, n) -> {compared, unequal, firstUnequal}: steps from .. from+n-1 of `withReset`
// against steps 0 .. n-1 of `base`.
export function tailCheck(withReset, base, from, n) {
  let unequal = 0;
  let firstUnequal = null;
  for (let t = 0; t < n; t++) {
    const x = withReset.get(from + t);
    const y = base.get(t);
    const eq = x === null ? y === null : y !== null && x.equals(y);
    if (!eq) { unequal++; if (firstUnequal === null) firstUnequal = from + t; }
  }
  return { compared: n, unequal, firstUnequal };
}

// plantP5({runDir, session}) -> the copy's directory, $RUN/plants/P5/ (lib/plant.mjs; README 9.0).
export async function plantP5({ runDir, session }) {
  return copy({ plant: 'P5', session, files: 'tree', edits: [P5_EDIT], root: paths.at(runDir).root() });
}

const dirOf = (runDir, id, core, seq) => paths.at(runDir).eqFile(producerRow(id).dir, core, seq, 'logits').replace(/\.logits$/, '');

// main(opts) -> exit code. opts: {session, part, out, runDir, producers?, cores?, checks?, noPlant?}. noPlant (a
// development run: P5's T7 is refused by the closed guard) is refused while the guard is open.
export async function main(opts) {
  const { session, part, out, runDir, noPlant = false } = opts;
  const g = gate({ name: 'G5', session, part, out, exit: false });
  try {
    if (!['E', 'J1', 'J2', 'J3'].includes(part)) throw new Error(`G5: part ${part} is not E, J1, J2 or J3`);
    if (noPlant && state().open) throw new Error('G5: noPlant is a development option, refused while the guard is open');
    const pinned = new Set(CORES.filter((c) => c.pinned).map((c) => c.name));
    const cores = opts.cores ?? partCores(part).filter((c) => !pinned.has(c));
    const producers = opts.producers ?? (part === 'E' ? ['K-S', 'K-J', 'H-R', 'R-N', 'R-W', 'K-S/C', 'K-J/C', 'R-W/C'] : ['B-JS']);
    const checks = (opts.checks ?? ['T4', 'T7']).map((c) => CHECKS[c]);
    const plant = part === 'E' && !noPlant;
    if (plant) g.sector('P5', 'every logit of steps 173 .. 255', p5Sector());

    for (const id of producers) {
      for (const core of cores) {
        for (const [withReset, from, base] of checks) {
          const s = seqRow(withReset);
          const n = s.steps - from;
          const where = `${id} ${core} ${withReset} steps ${from} .. ${s.steps - 1} against ${base} steps 0 .. ${n - 1}`;
          const prefix = dirOf(runDir, id, core, withReset);
          if (!existsSync(`${prefix}.logits`)) { g.row(`${id}/${core}/${withReset}`, false, `${where}: no run`); continue; }
          if (id === 'R-N') {
            // README 5.2, 9.10: R-N runs the two segments as two processes; its row checks the split only.
            const rec = JSON.parse(readFileSync(`${prefix}.json`, 'utf8'));
            const ok = rec.split?.tail_equals_seq_from_reset === true && rec.split?.reset_step === from
              && rec.processes?.[1]?.steps === n;
            g.row(`${id}/${core}/${withReset}`, ok, `R-N ${core} ${withReset}: tail equals the sequence from step ${from}: `
              + `${rec.split?.tail_equals_seq_from_reset}, second process ${rec.processes?.[1]?.steps} steps: a check of the split; cannot fail by a skipped reset`);
            continue;
          }
          const r = tailCheck(stepFiles(prefix, id), stepFiles(dirOf(runDir, id, core, base), id), from, n);
          g.row(`${id}/${core}/${withReset}`, r.unequal === 0,
            `${where}: ${r.compared} steps, ${r.unequal} unequal${r.firstUnequal === null ? '' : ` from step ${r.firstUnequal}`}`);
        }
      }
    }

    if (plant) {
      const dir = await plantP5({ runDir, session });
      const outDir = join(dir, 'out');
      const r = spawnSync(process.execPath, [join(dir, 'node', 'produce.mjs'), '--arm', 'K-S', '--session', String(session),
        '--out', outDir, '--cores', 'S32', '--seqs', 'T7'], { cwd: paths.repo(), encoding: 'utf8',
        env: { ...process.env, GW_INFER1_SCRATCH: scratchOf(runDir, session) }, stdio: ['ignore', 'pipe', 'pipe'] });
      if (r.status !== 0) throw new Error(`G5: plant P5's run exited ${r.status ?? r.signal}: ${(r.stderr ?? '').trim()}`);
      const t = tailCheck(stepFiles(join(outDir, 'S32', 'T7'), 'K-S'), stepFiles(dirOf(runDir, 'K-S', 'S32', 'T2'), 'K-S'), 173, 83);
      g.plantRow('P5', 'tail', t.unequal > 0, `K-S S32 T7 steps 173 .. 255 of the copy against T2 steps 0 .. 82: ${t.unequal} unequal steps`);
      g.plant('P5', t.unequal > 0);
    }
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

const usage = 'usage: node gates/g5.mjs --session <n> --part E|J1|J2|J3 --out $R';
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
