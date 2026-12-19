#!/usr/bin/env node
// Plants of conformance/unify/A9A_LOCAL_STATE_AMEND3.md, section 6: P-A3-TWO, P-A3-THREE, P-A3-LE, P-A3-KEPT,
// P-A3-FRESH. Each mutates one statement of the section Amend3 of lean/CIRISHolon/LocalState.lean in a temporary
// copy (the tree is not written), elaborates the copy with `lake env lean` under nice -n 19, one at a time, and
// reads the errors. CONVICTED: exit nonzero and at least one error on a line inside the mutated theorem, within
// 600 s. NOT CONVICTED otherwise (exit 0, no error inside the theorem, or stopped at 600 s).
// Usage (from lean/): node ../conformance/unify/a9a_local_state/plants_amend3/run_plants.mjs [PLANT ...]
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SRC = 'CIRISHolon/LocalState.lean';
const PLANTS = [
  { id: 'P-A3-TWO', thm: 'walker_kept_not_divisible_minus_two', from: '(Real.pi / 12)', to: '0', count: 2 },
  { id: 'P-A3-THREE', thm: 'walker_kept_not_divisible_minus_three', from: '(Real.pi / 12)', to: '0', count: 2 },
  { id: 'P-A3-LE', thm: 'walker_kept_not_divisible_le', from: 'N ≤ Fintype.card M)', to: 'N ≤ Fintype.card M + 1)', count: 1 },
  { id: 'P-A3-KEPT', thm: 'walker_minus_two_fine_sizes', from: 'walkerFineRho walkerFineF walkerFineG = 0 ∧', to: 'walkerFineRho walkerFineF walkerFineG = -1 / 2 ∧', count: 1 },
  { id: 'P-A3-FRESH', thm: 'walker_minus_two_fine_sizes', from: '= -27 / 128', to: '= -3 / 8', count: 1 },
];
const want = process.argv.slice(2);
const src = readFileSync(SRC, 'utf8');
const lines = src.split('\n');
let convicted = 0;
let ran = 0;
for (const p of PLANTS) {
  if (want.length && !want.includes(p.id)) continue;
  ran++;
  // the theorem's lines: from `theorem NAME ` to the line before the next declaration or `end Amend3`
  const start = lines.findIndex((l) => l.startsWith(`theorem ${p.thm} `));
  if (start < 0) { console.log(`${p.id}: theorem ${p.thm} not found: NOT CONVICTED`); continue; }
  let end = start + 1;
  while (end < lines.length && !/^(theorem|lemma|def|noncomputable def|\/--|\/-!|end Amend3)/.test(lines[end])) end++;
  // the statement: from `theorem` to the line holding `:= by`
  let stEnd = start;
  while (!lines[stEnd].includes(':= by')) stEnd++;
  const stmt = lines.slice(start, stEnd + 1).join('\n');
  const n = stmt.split(p.from).length - 1;
  if (n !== p.count) { console.log(`${p.id}: mutation site found ${n} times, expected ${p.count}: NOT CONVICTED`); continue; }
  const mutated = [...lines.slice(0, start), stmt.split(p.from).join(p.to), ...lines.slice(stEnd + 1)].join('\n');
  const dir = mkdtempSync(join(tmpdir(), 'a9a_amend3_'));
  const file = join(dir, 'LocalStatePlant.lean');
  writeFileSync(file, mutated);
  const t0 = Date.now();
  const r = spawnSync('nice', ['-n', '19', 'lake', 'env', 'lean', file], { encoding: 'utf8', timeout: 600000, maxBuffer: 1 << 28 });
  const wall = Math.round((Date.now() - t0) / 1000);
  rmSync(dir, { recursive: true, force: true });
  const out = (r.stdout || '') + (r.stderr || '');
  const errs = [...out.matchAll(/LocalStatePlant\.lean:(\d+):(\d+): error: ?(.*)/g)].map((m) => ({ line: +m[1], msg: m[3] }));
  // line numbers in the copy: lines up to `end` are the same count (the mutation keeps the line count)
  const inside = errs.filter((e) => e.line >= start + 1 && e.line <= end);
  const timedOut = r.error && r.error.code === 'ETIMEDOUT';
  const ok = !timedOut && r.status !== 0 && inside.length > 0;
  if (ok) convicted++;
  console.log(`${p.id}: ${p.thm} lines ${start + 1}-${end}, '${p.from}' -> '${p.to}' (${p.count}); exit ${r.status}${timedOut ? ' TIMEOUT' : ''}, wall ${wall} s, errors ${errs.length}, inside the theorem ${inside.length}${inside.length ? ` (first at line ${inside[0].line}: ${inside[0].msg.slice(0, 120)})` : ''}: ${ok ? 'CONVICTED' : 'NOT CONVICTED'}`);
}
console.log(`PLANTS: ${convicted} of ${ran} convicted${convicted === ran ? ' (all convicted)' : ''}`);
process.exit(convicted === ran ? 0 : 1);
