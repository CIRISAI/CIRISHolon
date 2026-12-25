// Tests of d1_share.mjs on made-up lines: S formed here by its own arithmetic, the bar's two clauses, the refusals.
//   node d1_share.test.mjs   (exit 0: every test green)
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTable, parseSplit, shares, bar, report } from './d1_share.mjs';

const here = dirname(fileURLToPath(import.meta.url));
let n = 0;
const test = (name, f) => { f(); n++; console.log(`ok ${name}`); };

const table = (i, s, o) => `table K0 counted on the whole training text, 1 pairs; read on the 400 scoring windows of x\n` +
  `  byte table: 4.4613 bits a character (4.461300000) over 51200; inside 4.1 (100), start 4.2 (40), other 4.3 (60)\n` +
  `  pair table: 3.3000 bits a character (3.300000000) over 51200; inside ${i} (100), start ${s} (40), other ${o} (60)\n`;
const split = (i, s, o, ni = 100) => `split dir N 400: overall 1.6000 bits a character over 51200 predictions\n` +
  `  inside       ${ni} predictions ${i} bits a character\n  start         40 predictions ${s} bits a character\n` +
  `  other         60 predictions ${o} bits a character\n`;

test('parse', () => {
  const p = parseTable(table(3.3806, 4.4726, 2.2945));
  assert.deepEqual(p.bits, { inside: 3.3806, start: 4.4726, other: 2.2945 });
  assert.deepEqual(p.count, { inside: 100, start: 40, other: 60 });
  const r = parseSplit(split(1.25, 2.5, 1.0));
  assert.deepEqual(r.bits, { inside: 1.25, start: 2.5, other: 1.0 });
});

test('S is (P - D) / (P - R), formed here', () => {
  const P = parseTable(table(3.0, 4.0, 2.0));
  const R = parseSplit(split(1.0, 2.0, 1.5));
  const D = parseSplit(split(2.0, 3.5, 1.9));
  const s = shares(P, R, D);
  // inside: (3 - 2) / (3 - 1) = 0.5; start: (4 - 3.5) / (4 - 2) = 0.25; other: (2 - 1.9) / (2 - 1.5) = 0.2
  assert.ok(Math.abs(s.inside - 0.5) < 1e-15);
  assert.ok(Math.abs(s.start - 0.25) < 1e-15);
  assert.ok(Math.abs(s.other - 0.2) < 1e-12);
});

test('the bar: S inside at or over 1/2 and the start share under it', () => {
  assert.equal(bar({ inside: 0.5, start: 0.49 }), true);
  assert.equal(bar({ inside: 0.5, start: 0.5 }), false, 'level shares miss');
  assert.equal(bar({ inside: 0.4999, start: 0.1 }), false, 'under one half misses');
  assert.equal(bar({ inside: 0.9, start: 0.95 }), false);
});

test('the report: one bar line an arm, on the whole-file P, both Ps printed', () => {
  const P = parseTable(table(3.0, 4.0, 2.0));
  const Pw = parseTable(table(3.1, 4.1, 2.1));
  const R = { a: parseSplit(split(1.0, 2.0, 1.5)), b: parseSplit(split(1.2, 2.2, 1.6)) };
  const D = { a: parseSplit(split(2.0, 3.5, 1.9)), b: parseSplit(split(1.9, 2.4, 1.7)) };
  const out = report({ P, Pw, R, D });
  const bars = out.filter((l) => l.startsWith('D1 bar:'));
  assert.equal(bars.length, 2);
  assert.equal(bars[0], "D1 bar: arm (a): S inside 0.5000, S at a word's start 0.2500; bar (S inside at or over 1/2, and the share at a start under the share inside): MET");
  // arm (b): inside (3 - 1.9) / (3 - 1.2) = 0.6111; start (4 - 2.4) / (4 - 2.2) = 0.8889: the start share over the inside one
  assert.equal(bars[1], "D1 bar: arm (b): S inside 0.6111, S at a word's start 0.8889; bar (S inside at or over 1/2, and the share at a start under the share inside): MISSED");
  assert.ok(out.some((l) => l.includes("seed 1's 24,000 windows")));
  // the printed S lines, each arm against its own R and D: on the whole-file P arm (b)'s inside is 0.6111 as above;
  // on the windows' P (3.1, 4.1, 2.1): inside (3.1 - 1.9) / (3.1 - 1.2) = 0.6316, start (4.1 - 2.4) / (4.1 - 2.2) = 0.8947,
  // other (2 - 1.7) / (2 - 1.6) = 0.75 and (2.1 - 1.7) / (2.1 - 1.6) = 0.8
  const sl = out.filter((l) => l.startsWith('  arm (b):'));
  assert.equal(sl.length, 2);
  assert.match(sl[0], /S inside 0\.6111, start 0\.8889, other 0\.7500$/);
  assert.match(sl[1], /S inside 0\.6316, start 0\.8947, other 0\.8000$/);
});

test('refusals: other windows, a missing class', () => {
  const P = parseTable(table(3.0, 4.0, 2.0));
  const R = { a: parseSplit(split(1.0, 2.0, 1.5)), b: parseSplit(split(1.2, 2.2, 1.6)) };
  const D = { a: parseSplit(split(2.0, 3.5, 1.9, 101)), b: parseSplit(split(1.9, 2.4, 1.7)) };
  assert.throws(() => report({ P, Pw: null, R, D }), /counts/);
  assert.throws(() => parseSplit('  inside 1 predictions 1.0 bits a character\n'), /start/);
  assert.throws(() => parseTable('byte table: 1'), /pair table/);
});

test('the command line', () => {
  const d = mkdtempSync(join(tmpdir(), 'd1share-'));
  const f = (name, t) => { writeFileSync(join(d, name), t); return join(d, name); };
  const out = execFileSync('node', [join(here, 'd1_share.mjs'), '--p', f('p', table(3.0, 4.0, 2.0)),
    '--r-a', f('ra', split(1.0, 2.0, 1.5)), '--r-b', f('rb', split(1.2, 2.2, 1.6)),
    '--d-a', f('da', split(2.0, 3.5, 1.9)), '--d-b', f('db', split(1.9, 2.4, 1.7))], { encoding: 'utf8' });
  assert.match(out, /D1 bar: arm \(a\): S inside 0\.5000, S at a word's start 0\.2500; .*: MET/);
});

console.log(`${n} of 6 tests green`);
if (n !== 6) process.exit(1);
