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

// P, R, D from bits alone (counts unused by bar())
const cls = (i, s, o = 2.0) => ({ bits: { inside: i, start: s, other: o } });

test('the bar: S inside at or over 1/2 and the start share under it', () => {
  // P (3, 4), R (1, 2): S inside = (3 - d_i) / 2, S start = (4 - d_s) / 2
  const P = cls(3.0, 4.0), R = cls(1.0, 2.0);
  assert.equal(bar(P, R, cls(2.0, 3.02)), true, 'inside 0.5, start 0.49');
  assert.equal(bar(P, R, cls(2.0, 3.0)), false, 'level shares miss');
  assert.equal(bar(P, R, cls(2.0002, 3.9)), false, 'under one half misses (0.4999)');
  assert.equal(bar(P, R, cls(1.2, 1.9)), false, 'inside 0.9, start 1.05: the start share over');
  assert.throws(() => bar(P, R, cls(2.00001, 3.5)), /four decimals/);
  assert.throws(() => bar(cls(1.0, 4.0), R, cls(2.0, 3.5)), /no sign/);
});

test('a share of exactly 1/2 is at 1/2: this machine\'s P against R (b)', () => {
  // P inside 3.3806, R (b) inside 1.3960: D inside 2.3883 gives (3.3806 - 2.3883) / (3.3806 - 1.3960) = 0.9923 / 1.9846
  // = 1/2 exactly, which doubles form as 0.4999999999999999. Starts: P 4.4726, R (b) 3.4839, D 4.4000: S start
  // (0.0726 / 0.9887) = 0.0734, under 1/2.
  const P = cls(3.3806, 4.4726), R = cls(1.3960, 3.4839);
  assert.ok((3.3806 - 2.3883) / (3.3806 - 1.3960) < 0.5, 'the doubles\' quotient is under one half: the case tests nothing');
  assert.equal(bar(P, R, cls(2.3883, 4.4)), true, 'S inside exactly 1/2 missed');
  assert.equal(bar(P, R, cls(2.3884, 4.4)), false, 'one unit over D: under 1/2');
  // the start share level with the inside share at exactly 1/2: R start 3.4726 (P - R 1.0000), D start 3.9726
  assert.equal(bar(P, cls(1.3960, 3.4726), cls(2.3883, 3.9726)), false, 'level shares at exactly 1/2 miss');
  assert.equal(bar(P, cls(1.3960, 3.4726), cls(2.3883, 3.9727)), true, 'the start share one unit under');
});

test('every exact half on a grid is MET, one unit of D over it MISSED', () => {
  // P inside p / 1e4, R inside r / 1e4 with p - r even, D inside (p + r) / 2; the start share held far under
  let n = 0, under = 0;
  for (let p = 30000; p < 46000; p += 37) {
    for (let r = 9000 + (p % 2); r < p - 2; r += 2 * 53) {
      const d = (p + r) / 2;
      const P = cls(p / 1e4, 4.4726), R = cls(r / 1e4, 3.4839);
      if ((P.bits.inside - d / 1e4) / (P.bits.inside - R.bits.inside) < 0.5) under++;
      assert.equal(bar(P, R, cls(d / 1e4, 4.47)), true, `p ${p} r ${r}`);
      assert.equal(bar(P, R, cls((d + 1) / 1e4, 4.47)), false, `p ${p} r ${r} d + 1`);
      n++;
    }
  }
  assert.ok(n > 10000 && under > 100, `${n} cases, ${under} under 1/2 in doubles: the grid tests nothing`);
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

console.log(`${n} of 8 tests green`);
if (n !== 8) process.exit(1);
