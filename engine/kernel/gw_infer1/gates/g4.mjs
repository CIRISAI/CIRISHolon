// gates/g4.mjs: G4 comparers (stake section 8, G4; README 9.7, 3.5).
//   node gates/g4.mjs --session <n> --part E|J1|J2|J3 --out $R
// (a) part E: five planted pairs built from $RUN/g2/K-S/S32/T1.logits (256 steps), under $RUN/g4/E/: equal files
// (0 logits, 0 bits); bit 0 of the logit at step 0, index 0 flipped (1, 1); every bit inverted (65,536, 2,097,152);
// two empty files (an error in both); the first 131 steps against all 256 (an error in both). Both comparers must give
// exactly these; an error is a non-zero exit with a message. Its sector line, through g.note: the five expected counts.
// (b) every real pair of the part in $R/eq/rule1.tsv and rule2.tsv (part E: every pair but B-JS's; parts J: B-JS's
// pairs on the part's cores): `comparers` EXACT or BOTH-REFUSE; a count from either comparer on a pair of unequal
// normalised lengths is red. No engine runs here: the comparers read files.
// Writes $R/gates/g4.<part>.json and .out. Exit 0 green, 1 red, 2 an error.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ENGINE_KEYS } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { gate } from '../lib/gate.mjs';
import { COLUMNS, partCores, runComparer } from '../equality.mjs';

const PKG = join(dirname(fileURLToPath(import.meta.url)), '..');
const STEPS = 256;   // README 9.7: the 256-step S32/T1 file of G2's run
const STEP_BYTES = 1024;

// The five planted pairs (README 9.7 (a)); `expect` null is an error in both comparers.
export const PLANTED = Object.freeze([
  { id: 'equal', a: 'pin.logits', b: 'pin.copy.logits', expect: { logits: 0, bits: 0 } },
  { id: 'one bit', a: 'pin.logits', b: 'onebit.logits', expect: { logits: 1, bits: 1 } },
  { id: 'every bit inverted', a: 'pin.logits', b: 'inverted.logits', expect: { logits: STEPS * 256, bits: STEPS * 256 * 32 } },
  { id: 'two empty files', a: 'empty1.logits', b: 'empty2.logits', expect: null },
  { id: 'the first 131 steps against all 256', a: 'first131.logits', b: 'pin.logits', expect: null },
]);

// The sector line of (a): the five expected counts (README 9.7).
export const sectorLine = () => `G4 (a) planted pairs, expected counts: ${PLANTED.map((p) => `${p.id} ${p.expect
  ? `${p.expect.logits} logits ${p.expect.bits} bits` : 'an error in both'}`).join('; ')}`;

// writePlanted(src, dir): the five pairs' files from the 256-step file `src`, written to `dir` (copies; the source is
// not changed).
export function writePlanted(src, dir) {
  const pin = readFileSync(src);
  if (pin.length !== STEPS * STEP_BYTES) throw new Error(`G4: ${paths.rel(src)} is not ${STEPS} steps`);
  mkdirSync(dir, { recursive: true });
  copyFileSync(src, join(dir, 'pin.logits'));
  copyFileSync(src, join(dir, 'pin.copy.logits'));
  const one = Buffer.from(pin);
  one[0] ^= 1;   // bit 0 of the logit at step 0, index 0 (f32 little-endian: its first byte holds bit 0)
  writeFileSync(join(dir, 'onebit.logits'), one);
  writeFileSync(join(dir, 'inverted.logits'), Buffer.from(pin.map((x) => x ^ 0xff)));
  writeFileSync(join(dir, 'empty1.logits'), Buffer.alloc(0));
  writeFileSync(join(dir, 'empty2.logits'), Buffer.alloc(0));
  writeFileSync(join(dir, 'first131.logits'), pin.subarray(0, 131 * STEP_BYTES));
}

// One comparer's result on a planted pair against its expected counts: a count when one is expected, an error (a
// non-zero exit with a message) when none is.
const meets = (x, expect) => (expect
  ? x.code === 0 && x.result != null && x.result.differing_logits === expect.logits && x.result.differing_bits === expect.bits
  : x.code !== 0 && x.err !== '' && x.result == null);
const shown = (x) => (x.code === 0 && x.result ? `${x.result.differing_logits} logits ${x.result.differing_bits} bits` : `error (exit ${x.code})`);

function readRows(file) {
  if (!existsSync(file)) return [];
  const lines = readFileSync(file, 'utf8').split('\n').filter((l) => l !== '');
  if (lines.length === 0) return [];
  if (lines[0] !== COLUMNS.rule.join('\t')) throw new Error(`G4: ${paths.rel(file)} does not start with its columns`);
  return lines.slice(1).map((l) => Object.fromEntries(COLUMNS.rule.map((c, i) => [c, l.split('\t')[i]])));
}

// main(opts) -> exit code. opts: {session, part, out, runDir, instCmp?, blindCmp?}.
export async function main(opts) {
  const { session, part, out, runDir } = opts;
  const g = gate({ name: 'G4', session, part, out, exit: false });
  try {
    const instCmp = opts.instCmp ?? join(PKG, 'cmp.mjs');
    const blindCmp = opts.blindCmp ?? join(paths.repo(), ENGINE_KEYS.find((k) => k.key === 'blind/cmp.mjs').file);
    if (!['E', 'J1', 'J2', 'J3'].includes(part)) throw new Error(`G4: part ${part} is not E, J1, J2 or J3`);

    // (a) part E only (README 2.6: the J parts read G4 (b)).
    if (part === 'E') {
      const src = join(paths.at(runDir).root(), 'g2', 'K-S', 'S32', 'T1.logits');
      const dir = join(paths.at(runDir).root(), 'g4', part);
      writePlanted(src, dir);
      g.note(sectorLine());
      for (const p of PLANTED) {
        const base = join(dir, p.id.replace(/ /g, '_'));
        const inst = runComparer(instCmp, join(dir, p.a), join(dir, p.b), `${base}.inst.json`);
        const blind = runComparer(blindCmp, join(dir, p.a), join(dir, p.b), `${base}.blind.json`);
        const ok = meets(inst, p.expect) && meets(blind, p.expect)
          && (p.expect == null || JSON.stringify(inst.result) === JSON.stringify(blind.result));
        g.row(`a/${p.id}`, ok, `(a) ${p.id}: instrument ${shown(inst)}, blind ${shown(blind)}`);
      }
    }

    // (b) every real pair of the part.
    const eq = join(paths.record(out), 'eq');
    const cores = new Set(partCores(part));
    let n = 0;
    for (const rule of [1, 2]) {
      if (rule === 2 && part !== 'E') continue;
      for (const r of readRows(join(eq, `rule${rule}.tsv`))) {
        if (Number(r.session) !== session || !cores.has(r.core)) continue;
        const bjs = r.a === 'B-JS' || r.b === 'B-JS';
        if ((part === 'E') === bjs) continue;
        n++;
        const unequal = r.norm_steps_a !== r.norm_steps_b;
        const counted = r.inst_logits !== '-' || r.blind_logits !== '-';
        const ok = (r.comparers === 'EXACT' || r.comparers === 'BOTH-REFUSE') && !(unequal && counted);
        g.row(`b/rule${rule}/${r.core}/${r.seq}/${r.a}:${r.b}`, ok,
          `(b) rule ${rule} ${r.core} ${r.seq} ${r.a}:${r.b} norm steps ${r.norm_steps_a}/${r.norm_steps_b}: ${r.comparers}`
          + ` (instrument ${r.inst_logits} logits ${r.inst_bits} bits, blind ${r.blind_logits} logits ${r.blind_bits} bits)`);
      }
    }
    // A gate that compared nothing is red (stake M-VACUOUS-SUCCESS).
    g.row('b/pairs', n > 0, `(b) ${n} real pairs read`);
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

export function parse(argv) {
  const o = { session: null, part: null, out: null };
  const val = (i) => { if (i + 1 >= argv.length) throw new Error('usage: node gates/g4.mjs --session <n> --part E|J1|J2|J3 --out $R'); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--session') o.session = Number(val(i++));
    else if (a === '--part') o.part = val(i++);
    else if (a === '--out') o.out = val(i++);
    else throw new Error(`usage: node gates/g4.mjs --session <n> --part E|J1|J2|J3 --out $R (at ${a})`);
  }
  if (o.session == null || o.part == null || o.out == null) throw new Error('usage: node gates/g4.mjs --session <n> --part E|J1|J2|J3 --out $R');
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
