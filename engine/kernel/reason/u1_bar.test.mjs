// Tests of u1_bar.mjs on made-up lines: the two counts, English's cost and the ranges formed here, the refusals.
//   node u1_bar.test.mjs   (exit 0: every test green)
import assert from 'node:assert/strict';
import { parse, judge, report, SCRIPTS } from './u1_bar.mjs';

let n = 0;
const test = (name, f) => { f(); n++; console.log(`ok ${name}`); };

// made-up bits: arm k on script i
const BITS = {
  'utf8 a': [1.50, 2.00, 2.10, 2.20, 2.30, 2.40, 4.00],
  'utf8 f': [1.40, 1.90, 2.00, 2.10, 2.20, 2.30, 3.90],
  'code3 f': [1.55, 1.90, 2.20, 2.15, 2.25, 2.35, 3.50],
  'code3 a': [1.60, 1.95, 2.25, 2.10, 2.30, 2.40, 3.60],
};
const CHARS = [97799, 98863, 80304, 58847, 61878, 92174, 26987];
function lines(bits = BITS, chars = CHARS, seed = 1, steps = 1500) {
  const out = [];
  for (const [k, v] of Object.entries(bits)) {
    const [code, arm] = k.split(' ');
    SCRIPTS.forEach((s, i) => out.push(`U1 ${code} ${arm} s${seed} step ${steps} ${s}: chars ${chars[i]} windows ${100 + i} bits ${v[i].toFixed(6)} se 0.010000`));
    out.push(`U1 ${code} ${arm} s${seed} step ${steps} all: chars 1 windows 1 bits 1.000000 se 0.010000`);
  }
  return out.join('\n');
}

test('the counts, formed here', () => {
  const { arms } = parse(lines());
  const j = judge(arms);
  // code3 f under utf8 a on the six wide scripts: Greek 1.90<2.00 yes, Russian 2.20<2.10 no, Hebrew 2.15<2.20 yes,
  // Arabic 2.25<2.30 yes, Hindi 2.35<2.40 yes, Chinese 3.50<4.00 yes: five
  assert.deepEqual(j.under8, ['Greek', 'Hebrew', 'Arabic', 'Hindi', 'Chinese']);
  // code3 f under code3 a: English 1.55<1.60 yes, Greek yes, Russian yes, Hebrew 2.15<2.10 no, Arabic yes, Hindi yes, Chinese yes: six
  assert.deepEqual(j.under3, ['English', 'Greek', 'Russian', 'Arabic', 'Hindi', 'Chinese']);
  assert.ok(Math.abs(j.english - 0.05) < 1e-12, 'English costs 1.55 - 1.50');
  assert.ok(Math.abs(j.range['utf8 a'].max - j.range['utf8 a'].min - 2.5) < 1e-12);
  assert.equal(j.met, true);
});

test('one fewer under in either clause misses', () => {
  const b = structuredClone(BITS);
  b['code3 f'][1] = 2.01; // Greek no longer under utf8 a, still under code3 a? 2.01 > 1.95: no
  const j = judge(parse(lines(b)).arms);
  assert.equal(j.under8.length, 4);
  assert.equal(j.met, false);
  const c = structuredClone(BITS);
  c['code3 a'][0] = 1.55; // level on English is not under
  const k = judge(parse(lines(c)).arms);
  assert.equal(k.under3.length, 5);
  assert.equal(k.met, false);
});

test('English is not one of the six', () => {
  const b = structuredClone(BITS);
  b['code3 f'][0] = 1.0; // English under utf8 a changes no count of the six
  assert.equal(judge(parse(lines(b)).arms).under8.length, 5);
});

test('the report', () => {
  const out = report(parse(lines()));
  assert.equal(out.at(-1), 'U1 bar: MET');
  assert.ok(out.includes("U1 bar: English's cost, code3 f less utf8 a: +0.050000 bits a character"));
  assert.ok(out.includes('U1 bar: code3 f under utf8 a on 5 of the 6 scripts of two or three bytes (Greek, Hebrew, Arabic, Hindi, Chinese); bar (at least five)'));
  assert.ok(out.some((l) => l.startsWith('U1 bar: Greek: ') && l.includes('code3 f less utf8 a -0.100000 +- 0.014142')));
});

test('refusals', () => {
  const c = [...CHARS];
  c[3] += 1;
  const mixed = lines().split('\n').filter((l) => !l.startsWith('U1 code3 a')).join('\n') + '\n' +
    lines(BITS, c).split('\n').filter((l) => l.startsWith('U1 code3 a')).join('\n');
  assert.throws(() => parse(mixed), /chars/);
  assert.throws(() => parse(lines().split('\n').filter((l) => !l.startsWith('U1 utf8 f')).join('\n')), /utf8 f/);
  assert.throws(() => parse(lines().split('\n').filter((l) => !l.includes(' Hindi:')).join('\n')), /Hindi/);
  assert.throws(() => parse(lines() + '\n' + lines().split('\n')[0]), /twice/);
  const other = lines().split('\n').map((l) => (l.startsWith('U1 code3 a') ? l.replace(' s1 ', ' s2 ') : l)).join('\n');
  assert.throws(() => parse(other), /seed/);
});

test('the bar is judged at 1,500 steps alone', () => {
  const out = report(parse(lines(BITS, CHARS, 1, 25)));
  assert.equal(out.at(-1), "U1 bar: not judged: lines of step 25; the row's bar is read on its runs of 1500 steps");
  assert.ok(!out.some((l) => /MET|MISSED/.test(l)), 'a 25-step line judged');
  assert.equal(report(parse(lines(BITS, CHARS, 1, 1500))).at(-1), 'U1 bar: MET');
});

test('beside the bar: code3 f less utf8 f, and each arm\'s symbols and characters drawn, formed here', () => {
  const out = report(parse(lines()));
  // Greek: code3 f 1.90 less utf8 f 1.90 = 0; Chinese: 3.50 - 3.90 = -0.40; se sqrt(2) * 0.01
  assert.ok(out.some((l) => l.startsWith('U1 bar: Greek: ') && l.endsWith('beside the bar, code3 f less utf8 f +0.000000 +- 0.014142')));
  assert.ok(out.some((l) => l.startsWith('U1 bar: Chinese: ') && l.endsWith('beside the bar, code3 f less utf8 f -0.400000 +- 0.014142')));
  // 16 windows a step, 1,500 steps: (a) 16 * 1500 * 128 = 3,072,000 symbols, (f) 9,216,000; code3 a third of them;
  // utf8 times 7,069,653 / 13,809,438: 3,072,000 -> 1,572,691.4, 9,216,000 -> 4,718,072.2
  for (const [k, sy, ch] of [['utf8 a', 3072000, 1572691], ['utf8 f', 9216000, 4718072], ['code3 f', 9216000, 3072000], ['code3 a', 3072000, 1024000]]) {
    assert.ok(out.some((l) => l.startsWith(`U1 bar: ${k} drew 16 x 1500 windows of `) && l.includes(`: ${sy} symbols, ${ch} characters (`)), k);
  }
});

console.log(`${n} of 7 tests green`);
if (n !== 7) process.exit(1);
